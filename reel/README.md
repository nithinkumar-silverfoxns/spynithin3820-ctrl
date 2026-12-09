# 2027 comeback reel generator

Renders a 720×1280, 16-second vertical reel with:

- an animated fireworks background
- a red "2027" headline and a yellow caption
- a centre box showing a photo (slow zoom) or a video clip
- beat sync: the box punches in, flashes and glows on each hit in the soundtrack, "2027" bumps,
  and strong hits shake the frame and fire an extra firework (`--no-beats` turns it off;
  `python3 beats.py song.mp4` lists the detected hits)
- an optional end card (`--end-card`) with a round photo in a gradient ring, a name and a tagline

Without an end card the reel simply fades to black at the end. In clip mode it stops at 11.9s by
default, before the source clip's own outro; change that with `--duration`.

```bash
# Photo in the centre box, soundtrack taken from another video
python3 make_reel.py --photo me.jpg --audio song.mp4 --out reel.mp4

# Video clip in the centre box (its own audio is used)
python3 make_reel.py --clip clip.mp4 --out reel.mp4

# Add the name card at the end
python3 make_reel.py --clip clip.mp4 --photo me.jpg --end-card --out reel.mp4

# Change the text
python3 make_reel.py --photo me.jpg --caption "me comeback pakka" \
  --end-card --name "NITHIN KUMAR" --tagline "SEE YOU IN 2027" --out reel.mp4
```

Needs Python 3 with numpy and Pillow, and ffmpeg. The fonts (Playfair Display, Bebas Neue and Poppins)
are under the SIL Open Font License; see `fonts/`.
