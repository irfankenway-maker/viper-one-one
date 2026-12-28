#!/bin/bash
# Everything for the Su-37, from the measurements to public/models/su37.glb and public/tex/su37_*.webp. Needs Python with bpy, numpy, scipy and pillow (PY=... if that is not python3).
cd "$(dirname "$0")/.."; B=${1:-$(mktemp -d)}; set -e
${PY:-python3} tools/su37.py -- "$B"
${PY:-python3} tools/export.py -- "$B/su37.blend" public/models/su37.glb & ${PY:-python3} tools/bake.py -- "$B/su37.blend" "$B" pos 2048 & ${PY:-python3} tools/bake.py -- "$B/su37.blend" "$B" ao 1024 & wait
${PY:-python3} tools/paint_su37.py "$B" public/tex 2048
