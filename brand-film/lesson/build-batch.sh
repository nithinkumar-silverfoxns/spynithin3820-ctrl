#!/usr/bin/env bash
# Builds every eps/<slug> sequentially (shared script.js and browser), logs progress to build-batch.log
cd "$(dirname "$0")"
for s in "$@"; do echo "start $s $(date +%T)"; ./build-episode.sh "eps/$s" "$s" && echo "done $s $(date +%T)"; done
echo ALL DONE
