#!/usr/bin/env bash
# Gabungkan gambar + suara menjadi video akhir (kenyaringan sekitar -14 LUFS, puncak di bawah -1 dBFS)
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p hasil
ffmpeg -v error -y -i build/video_noaudio.mp4 -f f32le -ar 48000 -ac 2 -i build/mix.f32 -map 0:v -map 1:a -c:v copy \
  -af "volume=${GAIN:-0}dB,alimiter=limit=0.8:attack=5:release=80:level=false" -c:a aac -b:a 192k -movflags +faststart -shortest hasil/sandal-akting-santrifisika.mp4
