# Kamera Deteksi Kecepatan (ESP32-CAM + 2 ultrasonik)

| Langkah | Isi | Status |
|---|---|---|
| 1 | Rangkaian 3D dan kode program | Disetujui |
| 2 | Adegan jalan 3D di bagian atas dan maskot 3D | Menunggu persetujuan |
| 3 | Animasi mobil, LCD, arus di kabel, pop-up kode saat upload | Belum |
| 4 | Narasi, musik, efek suara | Belum |
| 5 | Render akhir 1080×1920 dan sampul | Belum |

## Berkas
- `kode/kamera_kecepatan/`: program Arduino. Papan "AI Thinker ESP32-CAM", pustaka LiquidCrystal I2C.
- `3d/`: model dan render Blender. `rangkaian.py` memeriksa kecocokan kabel dengan pin sebelum merender.
- `pratinjau/`: gambar untuk persetujuan tiap langkah.

## Catu daya
Dua baterai 18650 disusun **seri**: 2 × 3,7 V = 7,4 V (penuh 8,4 V). Modul step-down LM2596 menurunkannya menjadi 5 V.
- Atur sekrup step-down sampai multimeter menunjukkan 5,0 V **sebelum** menyambungkan ESP32-CAM.
- Pakai dudukan seri, bukan paralel. Kalau paralel, tegangannya hanya 3,7 V dan LM2596 tidak bisa menghasilkan 5 V.
- Isi ulang saat total baterai mendekati 6,8 V. LM2596 butuh masukan sekitar 1,5–2 V di atas keluarannya.

## Cara kerja
Mobil lewat sensor 1 lalu sensor 2 yang berjarak 5 m. Laju v = s / t. Di atas 30 km/jam, flash menyala dan kamera memotret. Foto terakhir dibuka lewat WiFi `KameraSantri` di 192.168.4.1.

Ini alat peraga, bukan alat tilang. Sensor membaca tiap 25–50 ms, jadi hasilnya makin meleset saat mobil makin kencang. Di simulasi, mobil 60 km/jam terbaca 58–67 km/jam.

## Merender ulang
```
pip install bpy pillow scikit-image
(cd template && npm ci)
python kamera-kecepatan/3d/tekstur.py TEX
python kamera-kecepatan/3d/layar.py TEX/layar.png "Tidak ada mobil" "Batas 30 km/jam"
python kamera-kecepatan/3d/rangkaian.py TEX hasil 2160 1680 20
python kamera-kecepatan/3d/poster_langkah1.py . hasil poster.png
python kamera-kecepatan/3d/jalan.py TEX jalan 1620 1050 14
python kamera-kecepatan/3d/susun.py . jalan hasil tampilan.png
```
