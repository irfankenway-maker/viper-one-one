#!/bin/bash
# builds the three unit models at the same time
B=/Applications/Blender.app/Contents/MacOS/Blender; T=$1; cd "$(dirname "$0")/.."
one() { $B -b --factory-startup -P tools/units.py -- $1 $T/$1.blend > $T/$1.log 2>&1 && $B -b --factory-startup -P tools/export.py -- $T/$1.blend public/models/$1.glb >> $T/$1.log 2>&1; grep -E "TRIS|EXPORTED|Error" $T/$1.log; }
one bandit & one tank & one apc & wait
