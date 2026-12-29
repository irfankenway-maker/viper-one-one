#!/bin/bash
# Everything for the Mi-24, from the measurements to public/models/mi24.glb and public/tex/mi24_*.webp. Needs Blender 4.2 or later (BLENDER=path to it), or PY=python3 with the bpy package.
cd "$(dirname "$0")/.."; B=${1:-$(mktemp -d)}; set -e; R="${BLENDER:-blender} -b --factory-startup -P"; [ -n "$PY" ] && R="$PY"
$R tools/mi24.py -- "$B"
$R tools/export.py -- "$B/mi24.blend" public/models/mi24.glb & $R tools/bake.py -- "$B/mi24.blend" "$B" pos 2048 & $R tools/bake.py -- "$B/mi24.blend" "$B" ao 1024 & $R tools/bake.py -- "$B/mi24.blend" "$B" nrm 1024 & wait
$R tools/paint_mi24.py -- "$B" public/tex 2048 mi24
