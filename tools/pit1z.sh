#!/bin/bash
# The rear seat of the AH-1Z, from the measurements to public/models/pit1z.glb. Needs Blender 4.2 or later (BLENDER=path to it), or PY=python3 with the bpy package.
cd "$(dirname "$0")/.."; B=${1:-$(mktemp -d)}; set -e; R="${BLENDER:-blender} -b --factory-startup -P"; [ -n "$PY" ] && R="$PY"
$R tools/pit1z.py -- "$B"; $R tools/export.py -- "$B/pit1z.blend" public/models/pit1z.glb
