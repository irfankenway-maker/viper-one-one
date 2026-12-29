#!/bin/bash
# Everything for the enemy gunship, from the measurements to public/models/gunship.glb and public/tex/gunship_*.webp. Needs only Blender 4.2 or later (BLENDER=path to it).
cd "$(dirname "$0")/.."; B=${1:-$(mktemp -d)}; set -e; R="${BLENDER:-blender} -b --factory-startup -P"
$R tools/gunship.py -- "$B"
$R tools/export.py -- "$B/gunship.blend" public/models/gunship.glb & $R tools/bake.py -- "$B/gunship.blend" "$B" pos 2048 & $R tools/bake.py -- "$B/gunship.blend" "$B" ao 1024 & $R tools/bake.py -- "$B/gunship.blend" "$B" nrm 1024 & wait
$R tools/paint_gunship.py -- "$B" public/tex 2048 gunship
