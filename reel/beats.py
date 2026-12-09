"""Numpy-only beat/hit detection for the reel generator.

Decodes the soundtrack with ffmpeg, builds a spectral-flux onset envelope
(low end weighted, so drums count most) and returns its peaks: the moments
a listener hears as hits. Works better than a fixed tempo grid on songs
with a loose rhythm.
"""
import subprocess

import numpy as np

SR = 22050
HOP = 512
NFFT = 2048


def load_mono(path, sr=SR, dur=None):
    cmd = ["ffmpeg", "-v", "error"]
    if dur:
        cmd += ["-t", str(dur)]
    cmd += ["-i", path, "-vn", "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"]
    raw = subprocess.run(cmd, stdout=subprocess.PIPE, check=True).stdout
    return np.frombuffer(raw, np.float32)


def onset_envelope(y):
    n = 1 + max(0, (len(y) - NFFT) // HOP)
    idx = np.arange(NFFT)[None, :] + HOP * np.arange(n)[:, None]
    frames = y[idx] * np.hanning(NFFT)[None, :]
    mag = np.log1p(10 * np.abs(np.fft.rfft(frames, axis=1)))
    freqs = np.fft.rfftfreq(NFFT, 1 / SR)
    w = np.where(freqs < 200, 2.0, 1.0)
    flux = np.maximum(0, np.diff(mag, axis=0)) * w
    env = np.concatenate([[0], flux.sum(1)])
    env -= np.convolve(env, np.ones(16) / 16, "same")   # remove slow trend
    env = np.maximum(env, 0)
    return env / (env.max() + 1e-9)


def detect_hits(path, dur=None, threshold=0.15, min_gap=0.22):
    """Return (times_seconds, strengths 0..1) of the audible hits."""
    env = onset_envelope(load_mono(path, dur=dur))
    fps = SR / HOP
    peaks = [i for i in range(1, len(env) - 1)
             if env[i] > env[i - 1] and env[i] >= env[i + 1] and env[i] > threshold]
    hits = []
    for i in peaks:                       # keep the stronger of two close peaks
        if hits and (i - hits[-1]) / fps < min_gap:
            if env[i] > env[hits[-1]]:
                hits[-1] = i
            continue
        hits.append(i)
    times = np.array(hits) / fps
    s = env[hits] if hits else np.zeros(0)
    if len(s):
        s = np.clip(s / np.percentile(s, 85), 0.35, 1.0)
    return times, s


def pulse(t, times, strengths, decay=0.16, attack=0.03):
    """Envelope at time t: jumps up on each hit, then decays exponentially."""
    v = 0.0
    for bt, st in zip(times, strengths):
        dt = t - bt
        if -attack < dt < 0:
            v = max(v, st * (1 + dt / attack))
        elif 0 <= dt < decay * 6:
            v = max(v, st * np.exp(-dt / decay))
    return v


if __name__ == "__main__":
    import sys
    tm, st = detect_hits(sys.argv[1])
    print(f"{len(tm)} hits")
    for a, b in zip(tm, st):
        print(f"{a:6.2f}s  {'#' * int(b * 30)}")
