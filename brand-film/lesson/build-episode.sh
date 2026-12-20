#!/usr/bin/env bash
# Usage: build-episode.sh <episode-dir> <slug>  — narration, silent render, mux into out/
set -euo pipefail
cd "$(dirname "$0")"; EP=$1; SLUG=$2; JEN="$PWD/voices/en_GB-jenny_dioco-medium.onnx"
mkdir -p "$EP/out"
{ printf 'window.LESSON_SCRIPT = '; cat "$EP/script.json"; echo ';'; } > script.js
SCRIPT="$EP/script.json" OUTDIR="$EP/vo" VOICE="$JEN" python3 voice.py >/dev/null
node render-lesson.js "$EP/out/silent.mp4"
VO="$EP/vo" SILENT="$EP/out/silent.mp4" OUTF="out/silverfoxns-lesson-$SLUG-9x16.mp4" ./mux-lesson.sh
