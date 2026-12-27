#!/bin/bash
# sheet.sh dir a b c d : four pictures on one sheet, s.jpg
cd "$1"; ffmpeg -v error -y -i $2.png -i $3.png -i $4.png -i $5.png -filter_complex "[0][1]hstack[a];[2][3]hstack[b];[a][b]vstack" -frames:v 1 s.jpg
