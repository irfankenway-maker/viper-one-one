#!/bin/bash
# The pilot's seat of the AH-64, from the measurements to public/models/pit64.glb. Needs only Blender 4.2 or later (BLENDER=path to it).
cd "$(dirname "$0")/.."; B=${1:-$(mktemp -d)}; set -e; R="${BLENDER:-blender} -b --factory-startup -P"
$R tools/pit64.py -- "$B"; $R tools/export.py -- "$B/pit64.blend" public/models/pit64.glb
