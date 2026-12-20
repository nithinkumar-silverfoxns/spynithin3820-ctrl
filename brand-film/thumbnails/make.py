# Cover images (1280x720) for each YouTube video: a frame from the video with a caption band.
import subprocess, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); LES = os.path.join(HERE, '..', 'lesson', 'youtube'); EXP = os.path.join(HERE, '..', 'explainer', 'out')
FONT = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'; FONT_SM = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'
JOBS = [
 ('silverfoxns-lesson-spot-the-fake-email-16x9.mp4', 'Spot the fake email', 'Five levels to catch phishing', 34),
 ('silverfoxns-lesson-passwords-16x9.mp4', 'Build a password that holds', 'Long, unique and protected', 34),
 ('silverfoxns-lesson-wifi-16x9.mp4', 'Safer on public Wi-Fi', 'Five levels to stay safe on the go', 34),
 ('silverfoxns-lesson-backups-16x9.mp4', 'Backups that save you', 'Protect your files from ransomware', 34),
 ('silverfoxns-lesson-oversharing-16x9.mp4', 'Share less, stay safer', 'What not to post online', 34),
 ('silverfoxns-lesson-phone-calls-16x9.mp4', 'Hang up on fake calls', 'Spot scam calls in five levels', 34),
 ('silverfoxns-lesson-qr-codes-16x9.mp4', 'Scan with care', 'QR codes can hide bad links', 34),
 ('silverfoxns-lesson-updates-16x9.mp4', 'Update before it bites', 'Close the gaps attackers use', 34),
 ('silverfoxns-lesson-usb-16x9.mp4', 'Never plug in a found drive', 'Protect your devices', 34),
 ('silverfoxns-lesson-smart-home-16x9.mp4', 'Secure your smart home', 'Five steps for connected gadgets', 34),
 ('silverfoxns-lesson-app-stores-16x9.mp4', 'Install apps with care', 'Avoid fake and risky apps', 34),
 ('silverfoxns-lesson-shopping-16x9.mp4', 'Shop online safely', 'Spot fake shops and deals', 34),
 ('silverfoxns-lesson-deepfake-16x9.mp4', 'Hear the fake voice', 'Protect your family from voice scams', 34),
 ('silverfoxns-lesson-downloads-16x9.mp4', 'Download without the trap', 'Safe downloads and extensions', 34),
 ('how-hacking-works-15min-subscribe.mp4', 'How Hacking Works', 'A 15-minute guide to how attacks happen', 200),
]
def frame(src, t, out):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(t), '-i', src, '-frames:v', '1', '-vf', 'scale=1280:720', out], check=True)
def wrap(draw, text, font, maxw):
    lines, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if draw.textlength(t, font=font) > maxw and cur: lines.append(cur); cur = w
        else: cur = t
    lines.append(cur); return lines
for name, title, sub, t in JOBS:
    src = os.path.join(EXP if name.startswith('how') else LES, name)
    slug = name.replace('-16x9.mp4', '').replace('.mp4', '')
    tmp = os.path.join(HERE, slug + '-frame.png'); frame(src, t, tmp)
    img = Image.open(tmp).convert('RGB').filter(ImageFilter.GaussianBlur(0.5))
    shade = Image.new('RGBA', img.size, (0, 0, 0, 0)); d0 = ImageDraw.Draw(shade)
    for y in range(720):
        a = int(230 * max(0, (y - 260) / 460)); d0.line([(0, y), (1280, y)], fill=(3, 6, 12, a))
    img = Image.alpha_composite(img.convert('RGBA'), shade); d = ImageDraw.Draw(img)
    f = ImageFont.truetype(FONT, 92); fs = ImageFont.truetype(FONT_SM, 36); ft = ImageFont.truetype(FONT_SM, 30)
    lines = wrap(d, title, f, 1120); y = 420
    for ln in lines:
        d.text((80, y), ln, font=f, fill=(242, 246, 249)); y += 104
    d.text((80, y + 6), sub, font=fs, fill=(124, 196, 255))
    d.text((80, 40), 'SILVERFOXNS', font=ft, fill=(242, 246, 249))
    os.remove(tmp); img.convert('RGB').save(os.path.join(HERE, slug + '.png'), optimize=True)
    print('wrote', slug + '.png', len(lines), 'line(s)')
