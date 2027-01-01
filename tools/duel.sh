#!/bin/bash
# Finishes the Spanish guitar score for listening: a little more air on top, -14 LUFS for listening (LUFS=16 for the game), peaks held. usage: tools/duel.sh wavdir outdir
for f in "$1"/*.wav; do ( A="treble=g=4:f=3200:t=q:w=.5"; I=$(ffmpeg -hide_banner -nostats -i "$f" -af "$A,ebur128" -f null - 2>&1 | grep -E '^ +I:' | tail -1 | grep -oE '\-[0-9.]+')
  ffmpeg -v error -y -i "$f" -af "$A,volume=$(python3 -c "print(-${LUFS:-14}-($I))")dB,alimiter=limit=.89:level=0:latency=1:release=120" -map_metadata -1 -c:a libmp3lame -b:a 160k "$2/$(basename "$f" .wav).mp3" ) & done; wait
