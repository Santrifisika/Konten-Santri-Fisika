#!/usr/bin/env bash
# Gabungkan gambar + suara menjadi video akhir
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p hasil
# TNS/PNS/IS dimatikan: pada campuran ini penyandi AAC bawaan ffmpeg menaikkan puncak sampai +2,4 dBFS
ffmpeg -v error -y -i build/video_noaudio.mp4 -f f32le -ar 48000 -ac 2 -i build/mix.f32 -map 0:v -map 1:a -c:v copy \
  -af "volume=0.7dB,alimiter=limit=0.75:attack=5:release=80:level=false" -c:a aac -aac_tns 0 -aac_pns 0 -aac_is 0 -b:a 192k -movflags +faststart -shortest hasil/tv-ngambek-santrifisika.mp4
