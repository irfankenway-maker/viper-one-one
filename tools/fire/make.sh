#!/bin/bash
# Works out the blast that src/fx/blast.js plays back. usage: bash tools/fire/make.sh [detail, 192] [seed, 1]   needs clang and ffmpeg; about a quarter of an hour at 192, under a minute at 96
set -e; cd "$(dirname "$0")"; N=${1:-192}; T=$(mktemp -d); for f in sim bake pack; do clang -O3 -ffast-math -march=native $f.c -o "$T/$f"; done; mkdir "$T/v"
nice "$T/sim" "$N" "$T/v" "${2:-1}"; nice "$T/bake" "$T/v" "$T/b.bin" 12; "$T/pack" "$T/b.bin" "$T/b.pgm"
ffmpeg -v error -y -i "$T/b.pgm" -c:v libwebp -pix_fmt yuv420p -quality 85 -compression_level 6 ../../public/tex/blast.webp; echo "preview: $T/b.bin.ppm"
