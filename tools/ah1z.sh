#!/bin/bash
# Everything for the AH-1Z, from the measurements to public/models/ah1z.glb and public/tex/ah1z_*.webp. Needs Blender 4.2 or later (BLENDER=path to it), or PY=python3 with the bpy package.
cd "$(dirname "$0")/.."; B=${1:-$(mktemp -d)}; set -e; R="${BLENDER:-blender} -b --factory-startup -P"; [ -n "$PY" ] && R="$PY"
$R tools/ah1z.py -- "$B"
$R tools/export.py -- "$B/ah1z.blend" public/models/ah1z.glb & $R tools/bake.py -- "$B/ah1z.blend" "$B" pos 2048 & $R tools/bake.py -- "$B/ah1z.blend" "$B" ao 1024 & $R tools/bake.py -- "$B/ah1z.blend" "$B" nrm 1024 & wait
$R tools/paint_ah1z.py -- "$B" public/tex 2048 ah1z
