#!/bin/bash
# Gabungkan video tanpa suara + campuran suara, kerasnya disamakan ke -14 LUFS (dua tahap). pakai: gabung.sh VIDEO.mp4 SUARA.wav KELUAR.mp4 [CRF]
set -e
J=$(ffmpeg -hide_banner -i "$2" -af loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
v() { echo "$J" | sed -n "s/.*\"$1\" : \"\([^\"]*\)\".*/\1/p"; }
A="loudnorm=I=-14:TP=-1.5:LRA=9:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset):linear=true,aresample=48000"
if [ -n "$4" ]; then C=(-c:v libx264 -preset medium -crf "$4" -pix_fmt yuv420p); else C=(-c:v copy); fi
ffmpeg -v error -y -i "$1" -i "$2" -map 0:v -map 1:a "${C[@]}" -af "$A" -c:a aac -b:a 192k -movflags +faststart -shortest "$3"
