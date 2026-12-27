#!/bin/bash
# builds the models of tools/fleet.py, four at a time. usage: tools/fleet.sh TEMPDIR [names]
export B=/Applications/Blender.app/Contents/MacOS/Blender T=$1; shift; cd "$(dirname "$0")/.."; mkdir -p "$T"
one() { "$B" -b --factory-startup -P tools/fleet.py -- $1 "$T/$1.blend" > "$T/$1.log" 2>&1 && "$B" -b --factory-startup -P tools/export.py -- "$T/$1.blend" public/models/$1.glb >> "$T/$1.log" 2>&1; echo "$1: $(grep -E 'TRIS|EXPORTED|Error' "$T/$1.log" | tr '\n' ' ')"; }; export -f one
printf '%s\n' ${@:-sam radar aa tech fuel ammo medic heli boat cargo camp cover gbu cbu arm samm rkt} | xargs -P 4 -I{} bash -c 'one {}'
