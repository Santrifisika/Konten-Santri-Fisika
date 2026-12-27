#!/usr/bin/env bash
# Gabungkan gambar + suara menjadi video akhir
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p hasil
ffmpeg -v error -y -i build/video_noaudio.mp4 -f f32le -ar 48000 -ac 2 -i build/mix.f32 -map 0:v -map 1:a -c:v copy \
  -af "volume=-0.7dB,alimiter=limit=0.69:attack=5:release=80:level=false" -c:a aac -b:a 192k -movflags +faststart -shortest hasil/botol-sesak-napas-santrifisika.mp4
