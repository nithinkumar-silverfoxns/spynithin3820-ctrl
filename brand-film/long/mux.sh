#!/usr/bin/env bash
# Adds narration (vo/<theme>-<scene>.wav at each scene's 12 s slot) and a soft ambient bed ducked under the voice.
set -euo pipefail
cd "$(dirname "$0")"
declare -A NAME=( [wifi]=silverfoxns-1min-public-wifi [backup]=silverfoxns-1min-backups-ransomware [social]=silverfoxns-1min-social-oversharing )
for th in wifi backup social; do
  inputs=(-i "out/$th.silent.mp4"); fc=""; labels=""
  for i in 0 1 2 3 4; do
    inputs+=(-i "vo/$th-$i.wav"); d=$((i*12000)); idx=$((i+1))
    fc+="[$idx:a]adelay=${d}|${d},volume=1.0[v$i];"; labels+="[v$i]"
  done
  fc+="${labels}amix=inputs=5:normalize=0,volume=1.6,asplit=2[voice][vkey];"
  fc+="aevalsrc=0.05*sin(2*PI*110*t)*(0.6+0.4*sin(2*PI*0.2*t))+0.03*sin(2*PI*165*t):s=48000:d=60[bed];"
  fc+="[bed][vkey]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=400[ducked];"
  fc+="[ducked][voice]amix=inputs=2:weights=0.35 1:normalize=0,afade=t=out:st=58.5:d=1.5,loudnorm=I=-16:TP=-1.5[aout]"
  ffmpeg -loglevel error -y "${inputs[@]}" -filter_complex "$fc" -map 0:v -map "[aout]" -c:v copy -c:a aac -b:a 192k -t 60 -movflags +faststart "${NAME[$th]}.mp4"
  echo "wrote ${NAME[$th]}.mp4"
done
