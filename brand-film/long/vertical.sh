#!/usr/bin/env bash
# Instagram Reels / Stories: 1080x1920 (9:16). The 16:9 film sits centred over a blurred copy of itself.
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p instagram
for f in silverfoxns-1min-*.mp4; do
  out="instagram/${f%.mp4}-9x16.mp4"
  ffmpeg -loglevel error -y -i "$f" -filter_complex \
    "[0:v]split=2[bg][fg];[bg]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=28:6,eq=brightness=-0.12[b];[fg]scale=1080:-2[f];[b][f]overlay=(W-w)/2:(H-h)/2,format=yuv420p[v]" \
    -map "[v]" -map 0:a -c:v libx264 -preset slow -crf 19 -c:a aac -b:a 192k -movflags +faststart "$out"
  echo "wrote $out"
done
