#!/bin/bash
# Turns the rendered tracks into the files the game loads. usage: tools/music.sh wavdir
cd "$(dirname "$0")/.."; mkdir -p public/music; python3 - "$1" <<'P'
import json,glob,os,sys
json.dump({os.path.basename(f)[:-5]:(lambda j:{'a':j['a'],'b':j['b']})(json.load(open(f))) for f in sorted(glob.glob(sys.argv[1]+'/*.json'))},open('public/music/index.json','w'))
P
for f in "$1"/*.wav; do n=$(basename "$f" .wav); ffmpeg -v error -y -i "$f" -map_metadata -1 -c:a libmp3lame -b:a 128k -joint_stereo 1 "public/music/$n.mp3" & done; wait; ls -la public/music
