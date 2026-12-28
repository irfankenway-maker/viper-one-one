#!/bin/bash
# Builds the whole cockpit: shapes, soft shadow, printed labels. usage: tools/pit.sh workdir [samples] [bake size]; the dev server must run
# without the Blender app: pip install bpy, then BL="python3" tools/pit.sh ...
T=$1; cd "$(dirname "$0")/.."; mkdir -p $T; node tools/pit.mjs > $T/layout.json
(${BL:-/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P} tools/pit.py -- $T/layout.json $T/pit.glb $T/ao.png ${2:-8} ${3:-1024} > $T/pit.log 2>&1; grep -E "BUILT|BAKED|PART|EXPORTED|Error|error" $T/pit.log; node tools/pit_pack.mjs $T/pit.glb public/models/pit.bin; ffmpeg -v error -y -i $T/ao.png -frames:v 1 -c:v libwebp -quality 82 public/tex/pit_ao.webp) &
(node tools/pit_paint.mjs $T/sheet.png; ffmpeg -v error -y -i $T/sheet.png -frames:v 1 -c:v libwebp -quality 88 public/tex/pit.webp) & wait; ls -la public/models/pit.bin public/tex/pit*.webp
