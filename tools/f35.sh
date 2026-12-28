#!/bin/sh
# Builds, bakes, paints and exports the F-35A. Needs Python with bpy, numpy, scipy, pillow. usage: tools/f35.sh [work folder]
set -e; cd "$(dirname "$0")/.."; T=${1:-/tmp/f35}; PY=${PY:-python3}; mkdir -p "$T"
$PY tools/f35.py -- "$T" | grep -E "TRIS|HINGES|STAB"
for w in pos nrm; do $PY tools/bake.py -- "$T/f35.blend" "$T" $w 2048 | grep BAKED; done; $PY tools/bake.py -- "$T/f35.blend" "$T" ao 1024 | grep BAKED
$PY tools/paint_f35.py "$T" public/tex 2048 & $PY tools/export.py -- "$T/f35.blend" public/models/f35.glb | grep EXPORTED; wait
