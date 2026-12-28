#!/bin/bash
# Builds the F-35A's cockpit, as tools/pit.sh does for the F-16. usage: BL=python3 tools/pit35.sh workdir [samples] [bake size]; the dev server must run
T=$1; cd "$(dirname "$0")/.."; mkdir -p $T; node tools/pit35.mjs > $T/layout.json
(${BL:-/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P} tools/pit35.py -- $T/layout.json $T/pit.glb $T/ao.png ${2:-8} ${3:-1024} > $T/pit.log 2>&1; grep -E "BUILT|BAKED|PART|EXPORTED|Error|error" $T/pit.log; node tools/pit_pack.mjs $T/pit.glb public/models/pit35.bin; ffmpeg -v error -y -i $T/ao.png -frames:v 1 -c:v libwebp -quality 82 public/tex/pit35_ao.webp) &
(node tools/pit35_paint.mjs $T/sheet.png; ffmpeg -v error -y -i $T/sheet.png -frames:v 1 -c:v libwebp -quality 88 public/tex/pit35.webp) & wait; ls -la public/models/pit35.bin public/tex/pit35*.webp
