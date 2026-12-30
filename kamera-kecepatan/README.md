# Kamera Deteksi Kecepatan (ESP32-CAM + 2 ultrasonik)

| Langkah | Isi | Status |
|---|---|---|
| 1 | Rangkaian 3D dan kode program | Disetujui |
| 2 | Adegan jalan 3D di bagian atas dan maskot 3D | Disetujui |
| 3 | Animasi mobil, LCD, arus di kabel, pop-up kode saat upload | Disetujui |
| 4 | Narasi, musik, efek suara, gerak bibir dan tangan maskot, santri menyeberang, ayat + hadis, thumbnail, bingkai merek | Menunggu persetujuan |
| 5 | Render akhir 1080×1920 dan sampul | Belum |

## Berkas
- `kode/kamera_kecepatan/`: program Arduino. Papan "AI Thinker ESP32-CAM", pustaka LiquidCrystal I2C.
- `3d/`: model dan render Blender. `rangkaian.py` memeriksa kecocokan kabel dengan pin sebelum merender.
- `3d/video.py`: menyusun lapisan 3D menjadi video (urutan adegan, pop-up kode, arus di kabel, papan rumus).
- `3d/gerak_maskot.py`: koreografi maskot. Tiap isyarat tangan, tolehan, dan bentuk mulut ditambatkan ke kata di `waktu.json`.
- `3d/santri.py`: santri yang menyeberang di depan pesantren (model, jalur, dan waktunya).
- `3d/sampul.py`: thumbnail di awal video, sekaligus bahan sampul.
- `pratinjau/`: gambar dan video untuk persetujuan tiap langkah.

## Catu daya
Dua baterai 18650 disusun **seri**: 2 × 3,7 V = 7,4 V (penuh 8,4 V). Modul step-down LM2596 menurunkannya menjadi 5 V.
- Atur sekrup step-down sampai multimeter menunjukkan 5,0 V **sebelum** menyambungkan ESP32-CAM.
- Pakai dudukan seri, bukan paralel. Kalau paralel, tegangannya hanya 3,7 V dan LM2596 tidak bisa menghasilkan 5 V.
- Isi ulang saat total baterai mendekati 6,8 V. LM2596 butuh masukan sekitar 1,5–2 V di atas keluarannya.

## Cara kerja
Mobil lewat sensor 1 lalu sensor 2 yang berjarak 5 m. Laju v = s / t. Di atas 30 km/jam, flash menyala dan kamera memotret. Foto terakhir dibuka lewat WiFi `KameraSantri` di 192.168.4.1.

Ini alat peraga, bukan alat tilang. Sensor membaca tiap 25–50 ms, jadi hasilnya makin meleset saat mobil makin kencang. Di simulasi, mobil 60 km/jam terbaca 58–67 km/jam.

## Ayat dan hadis
- **QS. Luqman [31]: 19**, satu ayat penuh di `3d/ayat/luqman-19.json`. Teks Arab dicocokkan di dua sumber data, terjemahnya dari Kemenag. Ayat ini tentang berjalan secara wajar.
- **HR. Bukhari no. 1671**, di `3d/ayat/bukhari-1671.json`. Yang ditampilkan adalah sabda Nabi, tanpa sanad dan cerita pengantar. Konteksnya: saat bertolak dari Arafah, beliau mendengar unta dibentak dan dipukul supaya cepat. Teks Arab sama di dua kumpulan data, terjemahnya dari hadits.id (di sana bernomor 1559).
- "Wajar saja, jangan ngebut" adalah pesan video, jadi ditaruh di balon ucapan maskot, di luar kartu ayat dan hadis.
- Suara AI hanya membacakan terjemah. Tidak ada efek suara di adegan ini dan musiknya hampir hilang.

## Suara
Narasi, musik, dan efek mobil/kamera dari ElevenLabs (suara "Bangnik - Indonesia"). Bunyi lain dibuat di `3d/suara.py`.
- `audio/`: rekaman asli, waktu tiap kata, dan `waktu.json`.
- `3d/narasi.py`: naskah + potongan narasi. Menghasilkan `waktu.json`, yang menentukan awal adegan, kemunculan tiap komponen, dan bentuk mulut maskot. Ubah jeda di sini, lalu gambar dan efek ikut menyesuaikan. `depan` adalah lama thumbnail di awal video.
- `3d/selaras_huruf.py`: mencari letak tiap huruf dalam rekaman (`audio/huruf.json`), supaya potongan tidak memotong kata dan mulut maskot cocok. Hanya perlu dijalankan lagi kalau rekamannya diganti.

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

## Merender video
`L` adalah folder lapisan dengan subfolder `jalan`, `rkt`, `aktor`, `sampul`, dan `ayat`. Gambar mobil, maskot, dan santri yang sudah ada dilewati, jadi hapus dulu kalau geraknya berubah. Baris maskot dan santri bisa dibagi ke beberapa proses dengan menambah `0 4`, `1 4`, `2 4`, `3 4` di belakangnya.
```
A=kamera-kecepatan/3d
mkdir -p L/vo L/aktor L/sampul && python $A/narasi.py L/vo
for m in latar "kuning 0 999" "merah 0 999" foto; do python $A/anim_jalan.py TEX L/jalan $m; done
for m in jalur layar "pasang 0 7" "pasang 7 11"; do python $A/anim_rangkaian.py TEX L/rkt $m; done
python $A/anim_maskot.py TEX siapkan L/aktor
python $A/gerak_maskot.py L/aktor
for n in jalan rumus ayat tutup; do python $A/anim_maskot.py L/aktor L/aktor/$n L/aktor/$n.json; done
python $A/santri.py TEX siapkan L/aktor
python $A/santri.py gerak L/aktor
python $A/santri.py L/aktor L/aktor/santri L/aktor/santri.json
python $A/sampul.py mobil TEX L/sampul/mobil.png
python $A/sampul.py esp TEX L/sampul/esp.png
python $A/anim_maskot.py L/aktor L/sampul L/aktor/sampul.json
node $A/ayat/kartu.js . L/ayat
$A/render_video.sh . L bisu.mp4
python $A/suara.py . L L/vo L/vo/mix.wav
$A/gabung.sh bisu.mp4 L/vo/mix.wav hasil.mp4
```
Satu gambar pada detik tertentu: `python $A/video.py . L cek.png --t 12.5`. Thumbnail saja: `python $A/video.py . L sampul.png --utuh --t 0`.
