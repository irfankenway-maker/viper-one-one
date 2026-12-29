#!/bin/bash
# Builds the F-14A's cockpit: shapes, soft shadow, printed labels. usage: tools/pit14.sh workdir [samples] [bake size]; the dev server must run (PORT)
# without the Blender app: pip install bpy, then BL="python3" tools/pit14.sh ...
T=$1; cd "$(dirname "$0")/.."; mkdir -p $T; node tools/pit14.mjs > $T/layout.json
(${BL:-/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P} tools/pit14.py -- $T/layout.json $T/pit14.glb $T/ao.png ${2:-8} ${3:-1024} > $T/pit.log 2>&1; grep -E "BUILT|BAKED|PART|EXPORTED|Error|error|line" $T/pit.log; node tools/pit_pack.mjs $T/pit14.glb public/models/pit14.bin; ffmpeg -v error -y -i $T/ao.png -frames:v 1 -c:v libwebp -quality 82 public/tex/pit14_ao.webp) &
(node tools/pit_paint.mjs $T/sheet.png pit14_layout.js; ffmpeg -v error -y -i $T/sheet.png -frames:v 1 -c:v libwebp -quality 88 public/tex/pit14.webp) & wait; ls -la public/models/pit14.bin public/tex/pit14*.webp
