# 2027 comeback reel generator

Renders a 720×1280, 16-second vertical reel with:

- an animated fireworks background
- a red "2027" headline and a yellow caption
- a centre box showing a photo (slow zoom) or a video clip
- an end card with a round photo in a gradient ring, a name and a tagline

```bash
# Photo in the centre box, soundtrack taken from another video
python3 make_reel.py --photo me.jpg --audio song.mp4 --out reel.mp4

# Video clip in the centre box (its own audio is used), photo on the end card
python3 make_reel.py --clip clip.mp4 --photo me.jpg --out reel.mp4

# Change the text
python3 make_reel.py --photo me.jpg --caption "me comeback pakka" \
  --name "NITHIN KUMAR" --tagline "SEE YOU IN 2027" --out reel.mp4
```

Needs Python 3 with numpy and Pillow, and ffmpeg. The fonts (Playfair Display, Bebas Neue and Poppins)
are under the SIL Open Font License; see `fonts/`.
