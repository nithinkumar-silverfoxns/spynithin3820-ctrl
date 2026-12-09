#!/usr/bin/env python3
"""Render a 9:16 "2027 comeback" reel: animated fireworks background,
red "2027" headline, yellow caption, a centre media box (photo or video
clip) and a closing name card.

Usage:
  python3 make_reel.py --photo me.jpg --out reel_photo.mp4 [--audio song.mp4]
  python3 make_reel.py --clip clip.mp4 --photo me.jpg --out reel_clip.mp4

Requires: numpy, Pillow, ffmpeg on PATH, and the fonts in --fonts.
"""
import argparse
import math
import os
import subprocess

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

from beats import detect_hits, pulse

W, H, FPS = 720, 1280, 30
DUR = 16.2                          # default length with an end card or photo

# Layout (matches the reference proportions)
BOX = (140, 415, 580, 985)          # centre media box x0, y0, x1, y1
BW, BH = BOX[2] - BOX[0], BOX[3] - BOX[1]
CONTENT_END = 12.0                  # main section ends, end card begins
FADE = 0.6

GOLD = np.array([255, 196, 90], np.float32)
PALETTE = np.array([
    [255, 200, 110], [255, 170, 60], [255, 225, 160],   # golds
    [255, 80, 60], [240, 40, 50],                       # reds
    [255, 250, 235],                                    # white sparkle
], np.float32)


def ease_out(x):
    x = min(max(x, 0.0), 1.0)
    return 1 - (1 - x) ** 3


def clamp01(x):
    return min(max(x, 0.0), 1.0)


# --------------------------------------------------------------- fireworks
class Fireworks:
    def __init__(self, seed=7):
        self.rng = np.random.default_rng(seed)
        self.buf = np.zeros((H, W, 3), np.float32)
        self.p = np.zeros((0, 8), np.float32)  # x y vx vy life maxlife ci size
        self.rockets = []                       # [x, y, vy, target_y]
        self.next_burst = 0.0
        self.next_rocket = 0.2
        self.smoke = self._make_smoke()

    def _make_smoke(self):
        # Soft dark-red / amber haze for depth
        rng = np.random.default_rng(3)
        small = rng.random((20, 12)).astype(np.float32)
        img = Image.fromarray((small * 255).astype(np.uint8)).resize(
            (W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(40))
        a = np.asarray(img, np.float32) / 255.0
        yy = np.linspace(0, 1, H)[:, None]
        tint = np.stack([a * 38, a * 10, a * 8], -1) * (0.4 + 0.6 * yy[..., None])
        return tint

    def burst(self, x, y, n=None, big=False):
        rng = self.rng
        n = n or int(rng.integers(260, 460))
        ang = rng.uniform(0, 2 * math.pi, n)
        spd = rng.uniform(0.6, 1.0, n) ** 0.5 * rng.uniform(7.0, 12.0) * (1.3 if big else 1)
        ci = rng.integers(0, len(PALETTE), n) if rng.random() < 0.5 else \
            np.full(n, rng.integers(0, len(PALETTE)))
        life = rng.uniform(1.4, 2.6, n) * FPS
        new = np.stack([
            np.full(n, x), np.full(n, y),
            np.cos(ang) * spd, np.sin(ang) * spd,
            life, life, ci, rng.uniform(1.0, 2.2, n)], 1).astype(np.float32)
        self.p = np.concatenate([self.p, new])

    def step(self, t):
        rng = self.rng
        if t >= self.next_rocket:
            x = rng.uniform(60, W - 60)
            self.rockets.append([x, H + 10, rng.uniform(-24, -17), rng.uniform(120, 700)])
            self.next_rocket = t + rng.uniform(0.25, 0.6)
        if t >= self.next_burst:
            self.burst(rng.uniform(40, W - 40), rng.uniform(60, H - 200))
            self.next_burst = t + rng.uniform(0.18, 0.45)

        self.buf *= 0.86                       # trails
        # rockets: bright streaks rising from the bottom
        alive = []
        for r in self.rockets:
            r[1] += r[2]
            r[2] *= 0.985
            y0 = int(r[1])
            for k in range(26):
                yy = y0 + k * 2
                if 0 <= yy < H:
                    f = (1 - k / 26) * 1.6
                    xi = int(r[0])
                    self.buf[yy, max(xi - 1, 0):xi + 2] += GOLD * f
            if r[1] <= r[3]:
                self.burst(r[0], r[1])
            else:
                alive.append(r)
        self.rockets = alive

        p = self.p
        if len(p):
            p[:, 0] += p[:, 2]
            p[:, 1] += p[:, 3]
            p[:, 2] *= 0.955
            p[:, 3] = p[:, 3] * 0.955 + 0.07   # drag + gravity
            p[:, 4] -= 1
            p = p[p[:, 4] > 0]
            fade = (p[:, 4] / p[:, 5]) ** 1.4
            twinkle = 0.65 + 0.35 * rng.random(len(p))
            col = PALETTE[p[:, 6].astype(int)] * (fade * twinkle * 1.1)[:, None]
            xi = p[:, 0].astype(int)
            yi = p[:, 1].astype(int)
            for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)):
                m = (xi + dx >= 0) & (xi + dx < W) & (yi + dy >= 0) & (yi + dy < H)
                np.add.at(self.buf, (yi[m] + dy, xi[m] + dx), col[m])
            self.p = p

    def frame(self):
        core = np.clip(self.buf, 0, 255).astype(np.uint8)
        small = Image.fromarray(core).resize((W // 4, H // 4), Image.BILINEAR)
        glow = np.asarray(small.filter(ImageFilter.GaussianBlur(4)).resize((W, H), Image.BILINEAR), np.float32)
        out = self.smoke + self.buf + glow * 2.4
        return np.clip(out, 0, 255).astype(np.uint8)


# ------------------------------------------------------------------ text
def text_layer(text, font, fill, shadow=(60, 0, 0), stroke=None, glow=None):
    """Return an RGBA image of text with drop shadow (and optional glow)."""
    pad = 40
    bbox = font.getbbox(text)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    img = Image.new("RGBA", (tw + pad * 2, th + pad * 2), (0, 0, 0, 0))
    org = (pad - bbox[0], pad - bbox[1])
    if glow:
        g = Image.new("RGBA", img.size, (0, 0, 0, 0))
        ImageDraw.Draw(g).text(org, text, font=font, fill=glow)
        img = Image.alpha_composite(img, g.filter(ImageFilter.GaussianBlur(14)))
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((org[0] + 4, org[1] + 6), text, font=font, fill=shadow + (230,))
    img = Image.alpha_composite(img, sh.filter(ImageFilter.GaussianBlur(3)))
    d = ImageDraw.Draw(img)
    if stroke:
        d.text(org, text, font=font, fill=fill, stroke_width=stroke[0], stroke_fill=stroke[1])
    else:
        d.text(org, text, font=font, fill=fill)
    return img


def gradient_text(text, font, top, bottom, **kw):
    """Text filled with a vertical gradient."""
    base = text_layer(text, font, (255, 255, 255), **kw)
    mask = Image.new("L", base.size, 0)
    bbox = font.getbbox(text)
    pad = 40
    ImageDraw.Draw(mask).text((pad - bbox[0], pad - bbox[1]), text, font=font, fill=255)
    grad = Image.new("RGBA", base.size)
    gh = base.size[1]
    arr = np.zeros((gh, base.size[0], 4), np.uint8)
    for c in range(3):
        arr[..., c] = np.linspace(top[c], bottom[c], gh)[:, None]
    arr[..., 3] = 255
    grad = Image.fromarray(arr)
    base.paste(grad, (0, 0), mask)
    return base


def with_alpha(img, a):
    if a >= 0.999:
        return img
    out = img.copy()
    out.putalpha(img.getchannel("A").point(lambda v: int(v * a)))
    return out


def paste_center(canvas, layer, cx, cy, alpha=1.0, scale=1.0):
    if alpha <= 0.003:
        return
    if abs(scale - 1) > 1e-3:
        layer = layer.resize((max(1, int(layer.width * scale)), max(1, int(layer.height * scale))), Image.BICUBIC)
    layer = with_alpha(layer, alpha)
    canvas.alpha_composite(layer, (int(cx - layer.width / 2), int(cy - layer.height / 2)))


# ----------------------------------------------------------------- media
def cover_crop(img, w, h, focus_y=0.4):
    """Scale/crop a PIL image to exactly w x h (like CSS object-fit: cover)."""
    s = max(w / img.width, h / img.height)
    im = img.resize((math.ceil(img.width * s), math.ceil(img.height * s)), Image.LANCZOS)
    x = (im.width - w) // 2
    y = int((im.height - h) * focus_y)
    return im.crop((x, y, x + w, y + h))


def clip_frames(path, w, h, crop_top, crop_h, dur):
    """Yield RGB frames from a video: crop full width from crop_top, scale to w x h."""
    vf = f"fps={FPS},crop=iw:{crop_h}:0:{crop_top},scale={w}:{h}:flags=lanczos"
    proc = subprocess.Popen(["ffmpeg", "-v", "error", "-t", f"{dur + 0.5}", "-i", path, "-vf", vf,
                             "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                            stdout=subprocess.PIPE)
    size = w * h * 3
    last = None
    try:
        while True:
            b = proc.stdout.read(size)
            if len(b) < size:
                break
            last = Image.frombytes("RGB", (w, h), b)
            yield last
        while True:           # hold last frame if the clip is short
            yield last
    finally:                  # stop the decoder once we have enough frames
        proc.kill()
        proc.wait()


def framed(img, glow=0.0):
    """Add a thin gold border and soft shadow (plus a gold glow on beats)."""
    pad = 30
    out = Image.new("RGBA", (img.width + pad * 2, img.height + pad * 2), (0, 0, 0, 0))
    sh = Image.new("RGBA", out.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rectangle((pad, pad + 8, pad + img.width, pad + img.height + 8), fill=(0, 0, 0, 200))
    out = Image.alpha_composite(out, sh.filter(ImageFilter.GaussianBlur(12)))
    if glow > 0.02:
        g = Image.new("RGBA", out.size, (0, 0, 0, 0))
        ImageDraw.Draw(g).rectangle((pad - 8, pad - 8, pad + img.width + 8, pad + img.height + 8),
                                    fill=(255, 190, 80, int(255 * min(glow, 1))))
        out = Image.alpha_composite(out, g.filter(ImageFilter.GaussianBlur(12)))
    out.paste(img.convert("RGB"), (pad, pad))
    ImageDraw.Draw(out).rectangle((pad - 2, pad - 2, pad + img.width + 1, pad + img.height + 1),
                                  outline=(232, 186, 92, 255), width=3)
    return out


def circle_avatar(photo, d):
    img = cover_crop(photo, d, d, focus_y=0.30).convert("RGBA")
    mask = Image.new("L", (d * 4, d * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, d * 4 - 1, d * 4 - 1), fill=255)
    img.putalpha(mask.resize((d, d), Image.LANCZOS))
    return img


def ring(d, width, t):
    """Gradient ring (gold -> red -> magenta), rotating with t."""
    s = d * 2
    yy, xx = np.mgrid[0:s, 0:s].astype(np.float32) - s / 2 + 0.5
    r = np.hypot(xx, yy)
    ang = (np.arctan2(yy, xx) / (2 * math.pi) + 0.5 + t * 0.25) % 1.0
    stops = np.array([[255, 205, 90], [255, 90, 50], [220, 30, 120], [255, 205, 90]], np.float32)
    pos = ang * 3
    i = np.minimum(pos.astype(int), 2)
    f = (pos - i)[..., None]
    col = stops[i] * (1 - f) + stops[i + 1] * f
    outer, inner = s / 2, s / 2 - width * 2
    a = np.clip(outer - r, 0, 1) * np.clip(r - inner, 0, 1) * 255
    arr = np.dstack([col, a]).astype(np.uint8)
    return Image.fromarray(arr, "RGBA").resize((d, d), Image.LANCZOS)


# ------------------------------------------------------------------ main
def main():
    here = os.path.dirname(os.path.abspath(__file__))
    ap = argparse.ArgumentParser()
    ap.add_argument("--photo", help="portrait photo for the centre box (if no --clip) and the end card")
    ap.add_argument("--clip", help="video for the centre box; omit to show the photo there")
    ap.add_argument("--clip-crop-top", type=int, default=280)
    ap.add_argument("--clip-crop-h", type=int, default=933)
    ap.add_argument("--audio", help="file to take the soundtrack from (defaults to --clip)")
    ap.add_argument("--year", default="2027")
    ap.add_argument("--caption", default="me comeback pkaa")
    ap.add_argument("--name", default="NITHIN KUMAR")
    ap.add_argument("--tagline", default="SEE YOU IN 2027")
    ap.add_argument("--end-card", action="store_true",
                    help="finish with a name card (round photo, name, tagline)")
    ap.add_argument("--duration", type=float,
                    help="length in seconds (default: 16.2 with a photo; 11.9 with a clip, "
                         "which stops before the clip's own outro)")
    ap.add_argument("--no-beats", action="store_true",
                    help="don't pulse the photo/clip to the music's beats")
    ap.add_argument("--fonts", default=os.path.join(here, "fonts"))
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    if not a.clip and not a.photo:
        ap.error("give --photo, --clip, or both")
    if a.end_card and not a.photo:
        ap.error("--end-card needs --photo")

    dur = a.duration or (DUR if a.end_card or not a.clip else 11.9)
    n_frames = int(dur * FPS)
    # With an end card the main content fades out at CONTENT_END; without
    # one it stays up and the whole frame fades to black at the very end.
    content_end = min(CONTENT_END, dur) if a.end_card else dur

    F = lambda n, s: ImageFont.truetype(os.path.join(a.fonts, n), s)
    year = gradient_text(a.year, F("playfair-display-latin-900-normal.woff", 170),
                         (255, 45, 45), (205, 0, 12), shadow=(40, 0, 0), glow=(255, 30, 20, 120))
    cap = text_layer(a.caption, F("playfair-display-latin-700-normal.woff", 62),
                     (255, 222, 40), shadow=(50, 30, 0))
    name = text_layer(a.name, F("bebas-neue-latin-400-normal.woff", 74), (255, 255, 255), shadow=(0, 0, 0))
    tag = text_layer(a.tagline, F("poppins-latin-700-normal.woff", 26), (255, 214, 120), shadow=(0, 0, 0))

    photo = Image.open(a.photo).convert("RGB") if a.photo else None
    avatar = circle_avatar(photo, 236) if a.end_card else None
    if a.clip:
        frames = clip_frames(a.clip, BW, BH, a.clip_crop_top, a.clip_crop_h, dur)
        big_photo = None
    else:
        frames = None
        big_photo = cover_crop(photo, int(BW * 1.12), int(BH * 1.12), focus_y=0.25)

    audio = a.audio or a.clip
    if audio and not a.no_beats:
        hit_t, hit_s = detect_hits(audio, dur=dur)
        print(f"beat sync: {len(hit_t)} hits")
    else:
        hit_t, hit_s = np.zeros(0), np.zeros(0)
    white = Image.new("RGB", (BW, BH), (255, 244, 225))
    rng = np.random.default_rng(11)
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
    if audio:
        cmd += ["-i", audio, "-map", "0:v", "-map", "1:a?", "-c:a", "aac", "-b:a", "192k",
                "-af", f"afade=t=out:st={dur - 1.5}:d=1.5,apad", "-t", str(dur)]
    cmd += ["-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
            "-movflags", "+faststart", a.out]
    enc = subprocess.Popen(cmd, stdin=subprocess.PIPE)

    fw = Fireworks()
    for _ in range(45):            # pre-roll so the sky is already lit at t=0
        fw.step(-1.0)
    fw.next_burst = fw.next_rocket = 0.0

    for i in range(n_frames):
        t = i / FPS
        fw.step(t)
        b = pulse(t, hit_t, hit_s) * (1 - clamp01((t - content_end) / FADE))
        for ht, hs in zip(hit_t, hit_s):          # strong hit -> extra firework
            if t <= ht < t + 1 / FPS and hs > 0.8:
                fw.burst(rng.uniform(80, W - 80), rng.uniform(120, H - 300), big=True)
        canvas = Image.fromarray(fw.frame()).convert("RGBA")

        out_k = clamp01((t - content_end) / FADE)          # 0 during content, 1 after
        intro = ease_out(t / 0.7)

        # centre media
        if frames is not None:
            media = next(frames)
        else:
            z = 1.0 + 0.10 * (t / content_end) + 0.09 * b   # slow push-in + punch on beats
            sw, sh = int(BW * 1.12 / z), int(BH * 1.12 / z)
            ox = (big_photo.width - sw) // 2
            oy = int((big_photo.height - sh) * 0.3)
            media = big_photo.crop((ox, oy, ox + sw, oy + sh)).resize((BW, BH), Image.LANCZOS)
        if out_k < 1:
            if b > 0.02:
                media = Image.blend(media.convert("RGB"), white, 0.30 * b)   # beat flash
            box = framed(media, glow=0.9 * b)
            paste_center(canvas, box, (BOX[0] + BOX[2]) / 2, (BOX[1] + BOX[3]) / 2,
                         alpha=intro * (1 - out_k), scale=0.92 + 0.08 * intro + 0.08 * b)

        # headline + caption
        bob = math.sin(t * 2.2) * 3
        paste_center(canvas, year, W / 2, 190 + bob, alpha=intro * (1 - 0.7 * out_k),
                     scale=1.25 - 0.25 * ease_out(t / 0.5) + 0.05 * b)
        paste_center(canvas, cap, W / 2, 318, alpha=clamp01((t - 0.25) / 0.5) * (1 - out_k))

        # end card
        e = clamp01((t - content_end - 0.3) / 0.6) if a.end_card else 0
        if e > 0:
            ee = ease_out(e)
            cy = 690
            paste_center(canvas, ring(264, 7, t), W / 2, cy, alpha=ee, scale=0.7 + 0.3 * ee)
            paste_center(canvas, avatar, W / 2, cy, alpha=ee, scale=0.7 + 0.3 * ee)
            n = ease_out(clamp01((t - content_end - 0.6) / 0.6))
            paste_center(canvas, name, W / 2, cy + 190 + 20 * (1 - n), alpha=n)
            g = ease_out(clamp01((t - content_end - 0.9) / 0.6))
            paste_center(canvas, tag, W / 2, cy + 250 + 20 * (1 - g), alpha=g)

        frame = canvas.convert("RGB")
        if b > 0.6:                                         # small shake on big hits
            amp = 6 * (b - 0.6) / 0.4
            frame = ImageChops.offset(frame, int(rng.uniform(-amp, amp)), int(rng.uniform(-amp, amp)))
        k = clamp01((dur - t) / 0.5)                        # fade to black at the end
        if k < 1:
            frame = Image.fromarray((np.asarray(frame, np.float32) * k).astype(np.uint8))
        enc.stdin.write(frame.tobytes())
        if i % 60 == 0:
            print(f"frame {i}/{n_frames}", flush=True)

    if frames is not None:
        frames.close()
    enc.stdin.close()
    enc.wait()
    print("wrote", a.out)


if __name__ == "__main__":
    main()
