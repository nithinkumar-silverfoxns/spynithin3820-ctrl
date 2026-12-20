#!/usr/bin/env bash
# Places vo/0..7.wav at each 7.5 s scene start, ducks a soft bed under the voice, loudness-normalises to -16 LUFS.
# Override with env: VO (narration dir), SILENT (silent video), OUTF (output file).
set -euo pipefail
cd "$(dirname "$0")"
VO=${VO:-vo}; SILENT=${SILENT:-out/lesson.silent.mp4}; OUTF=${OUTF:-out/silverfoxns-lesson-spot-the-fake-email-9x16.mp4}
inputs=(-i "$SILENT"); fc=""; labels=""
for i in 0 1 2 3 4 5 6 7; do
  inputs+=(-i "$VO/$i.wav"); d=$(( i * 7500 )); idx=$(( i + 1 ))
  fc+="[$idx:a]adelay=${d}|${d},volume=1.0[v$i];"; labels+="[v$i]"
done
fc+="${labels}amix=inputs=8:normalize=0,apad=pad_dur=4,volume=1.6,asplit=2[voice][vkey];"
fc+="aevalsrc=0.05*sin(2*PI*110*t)*(0.6+0.4*sin(2*PI*0.2*t))+0.03*sin(2*PI*165*t):s=48000:d=60[bed];"
fc+="[bed][vkey]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=400[ducked];"
fc+="[ducked][voice]amix=inputs=2:weights=0.35 1:normalize=0,afade=t=out:st=58.5:d=1.5,loudnorm=I=-16:TP=-1.5[aout]"
ffmpeg -loglevel error -y "${inputs[@]}" -filter_complex "$fc" -map 0:v -map "[aout]" -c:v copy -c:a aac -b:a 192k -t 60 -movflags +faststart "$OUTF"
echo "wrote $OUTF"
