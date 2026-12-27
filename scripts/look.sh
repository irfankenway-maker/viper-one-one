#!/bin/bash
# look.sh name '{json}' x4 : four lab pictures on one sheet
O=${OUT:-./out}; mkdir -p "$O"; P=${PAGE:-lab}; cd "$(dirname "$0")/.."
node scripts/shoot.mjs $P $O/1.png "$1" $O/2.png "$2" $O/3.png "$3" $O/4.png "$4" 2>&1 | grep -v 404 | sed "s#$O/##"
cd $O && ffmpeg -v error -y -i 1.png -i 2.png -i 3.png -i 4.png -filter_complex "[0][1]hstack[a];[2][3]hstack[b];[a][b]vstack" -frames:v 1 s.jpg
