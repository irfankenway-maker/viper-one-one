#!/bin/bash
# Turns the rendered retro tracks into the files the game loads, and notes their loop points. usage: tools/retro.sh wavdir
cd "$(dirname "$0")/.."; python3 - "$1" <<'P'
import json, glob, os, sys
p = 'src/game/loops.json'; L = json.load(open(p))
for f in sorted(glob.glob(sys.argv[1] + '/retro_*.json')): j = json.load(open(f)); L[os.path.basename(f)[:-5]] = {'a': j['a'], 'b': j['b']}
json.dump(L, open(p, 'w'))
P
for f in "$1"/retro_*.wav; do ffmpeg -v error -y -i "$f" -map_metadata -1 -c:a libmp3lame -b:a 112k -joint_stereo 1 "public/music/$(basename "$f" .wav).mp3" & done; wait
