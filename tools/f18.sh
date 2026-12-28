#!/bin/bash
# Everything for the F/A-18E, from the measurements to public/models/f18.glb and public/tex/f18_*.webp. Needs Python with bpy, numpy, scipy and pillow.
cd "$(dirname "$0")/.."; B=${1:-$(mktemp -d)}; set -e
python3 tools/f18.py -- "$B"
python3 tools/export.py -- "$B/f18.blend" public/models/f18.glb & python3 tools/bake.py -- "$B/f18.blend" "$B" pos 2048 & python3 tools/bake.py -- "$B/f18.blend" "$B" ao 1024 & wait
python3 tools/paint_f18.py "$B" public/tex 2048
