#!/usr/bin/env bash
# Makes 16:9 (1920x1080) YouTube versions of the 9:16 lessons: the vertical picture sits centred over a blurred copy of itself.
set -euo pipefail
cd "$(dirname "$0")"
for f in out/silverfoxns-lesson-*-9x16.mp4; do
  name=$(basename "$f" -9x16.mp4)
  ffmpeg -loglevel error -y -i "$f" -filter_complex \
    "[0:v]split=2[bg][fg];[bg]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,boxblur=40:10,eq=brightness=-0.12[b];[fg]scale=-2:1080[f];[b][f]overlay=(W-w)/2:0,format=yuv420p[v]" \
    -map "[v]" -map 0:a -c:v libx264 -preset veryfast -crf 19 -c:a aac -b:a 192k -movflags +faststart "youtube/${name}-16x9.mp4"
  echo "wrote youtube/${name}-16x9.mp4"
done
echo ALL DONE
