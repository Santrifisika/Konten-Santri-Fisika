#!/bin/bash
# Susun video dari lapisan yang sudah dirender, 4 bagian paralel lalu disambung tanpa kompresi ulang.
# pakai: render_video.sh REPO LAPISAN KELUAR.mp4   (PY = python yang punya pillow + numpy)
set -e
PY=${PY:-python3}; D=$(dirname "$(readlink -f "$0")"); T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
P=(); for i in 0 1 2 3; do $PY "$D/video.py" "$1" "$2" "$T/b$i.mp4" $i 4 & P+=($!); echo "file '$T/b$i.mp4'" >> "$T/daftar.txt"; done
for p in "${P[@]}"; do wait "$p"; done
ffmpeg -v error -y -f concat -safe 0 -i "$T/daftar.txt" -c copy -movflags +faststart "$3"
