#!/bin/bash
# Everything for the AH-64, from the measurements to public/models/apache.glb and public/tex/apache_*.webp. Needs only Blender 4.2 or later (BLENDER=path to it).
cd "$(dirname "$0")/.."; B=${1:-$(mktemp -d)}; set -e; R="${BLENDER:-blender} -b --factory-startup -P"
$R tools/apache.py -- "$B"
$R tools/export.py -- "$B/apache.blend" public/models/apache.glb & $R tools/bake.py -- "$B/apache.blend" "$B" pos 2048 & $R tools/bake.py -- "$B/apache.blend" "$B" ao 1024 & $R tools/bake.py -- "$B/apache.blend" "$B" nrm 1024 & wait
$R tools/paint_apache.py -- "$B" public/tex 2048 apache
