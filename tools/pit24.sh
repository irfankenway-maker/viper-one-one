#!/bin/bash
# The pilot's seat of the Mi-24, from the measurements to public/models/pit24.glb. Needs Blender 4.2 or later (BLENDER=path to it), or PY=python3 with the bpy package.
cd "$(dirname "$0")/.."; B=${1:-$(mktemp -d)}; set -e; R="${BLENDER:-blender} -b --factory-startup -P"; [ -n "$PY" ] && R="$PY"
$R tools/pit24.py -- "$B"; $R tools/export.py -- "$B/pit24.blend" public/models/pit24.glb
