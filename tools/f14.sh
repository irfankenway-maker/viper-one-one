#!/bin/bash
# Everything for the F-14, from the measurements to public/models/f14.glb and public/tex/f14_*.webp. Needs Python with bpy, numpy, scipy and pillow (PY=... if that is not python3).
cd "$(dirname "$0")/.."; B=${1:-$(mktemp -d)}; set -e
${PY:-python3} tools/f14.py -- "$B"
${PY:-python3} tools/export.py -- "$B/f14.blend" public/models/f14.glb & ${PY:-python3} tools/bake.py -- "$B/f14.blend" "$B" pos 2048 & ${PY:-python3} tools/bake.py -- "$B/f14.blend" "$B" ao 1024 & wait
${PY:-python3} tools/paint_f14.py "$B" public/tex 2048
