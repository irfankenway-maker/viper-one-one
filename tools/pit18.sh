#!/bin/bash
# Builds the F/A-18E's cockpit: shapes, soft shadow, printed labels. usage: tools/pit18.sh workdir [samples] [bake size]; the dev server must run (PORT)
# without the Blender app: pip install bpy, then BL="python3" tools/pit18.sh ...
T=$1; cd "$(dirname "$0")/.."; mkdir -p $T; node tools/pit18.mjs > $T/layout.json
(${BL:-/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P} tools/pit18.py -- $T/layout.json $T/pit18.glb $T/ao.png ${2:-8} ${3:-1024} > $T/pit.log 2>&1; grep -E "BUILT|BAKED|PART|EXPORTED|Error|error|line" $T/pit.log; node tools/pit_pack.mjs $T/pit18.glb public/models/pit18.bin; ffmpeg -v error -y -i $T/ao.png -frames:v 1 -c:v libwebp -quality 82 public/tex/pit18_ao.webp) &
(node tools/pit_paint.mjs $T/sheet.png pit18_layout.js; ffmpeg -v error -y -i $T/sheet.png -frames:v 1 -c:v libwebp -quality 88 public/tex/pit18.webp) & wait; ls -la public/models/pit18.bin public/tex/pit18*.webp
