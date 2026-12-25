# Template Video Santri Fisika

Mesin animasi 9:16 (1080×1920, 30 fps) untuk TikTok, Reels, dan Shorts. Gaya kartun garis tebal, latar cerah, maskot Santri Fisika.

| Berkas | Isi |
|---|---|
| `lib/core.mjs` | Font, easing, garis tinta, chip, panah, teks bergaris tepi |
| `lib/mascot.mjs` | Maskot: pose, ekspresi, gerak mulut, `pal` (warna baju), `noPeci`, `foam`, `towel` |
| `lib/chicken.mjs` | Ayam figuran |
| `lib/latar.mjs` | Latar cerah: koridor, kamar mandi, halaman, tempat wudu, fajar, papan, sinar |
| `lib/air.mjs` | Air, aliran, keran, pancuran, botol, tandon, pompa, bebek |
| `lib/elektronik.mjs` | Kabel berarus, LED, resistor, transistor, Arduino, ESP32, relai, sensor, HP |
| `lib/hewan.mjs` | Nyamuk, kecoak, cicak, tikus, kucing, ular, laba-laba, lipan, kalajengking (ekspresi, lari, terbang, properti) |
| `lib/tegangan.mjs` | Raket listrik, petir, baterai, trafo, dioda, kapasitor, LDR, laser, solenoid, kandang |
| `lib/alat.mjs` | Raindrop sensor, tetes air, pembangkit 2.000 V, trafo EE, D882, BC547, relai, LDR, laser, dan dua rangkaian lengkap: `rangkaianNyamuk`, `rangkaianTikus` |
| `lib/kamar.mjs` | Kamar asrama, ranjang susun, lemari, jadwal piket, panorama untuk adegan kejar-kejaran |
| `lib/overlays.mjs` | Subtitle per kata |
| `lib/apparatus.mjs`, `lib/background.mjs` | Alat dan latar dari video lama |

## Video baru
1. Salin folder `air-asrama/` sebagai contoh, lalu ganti isi `audio/` dan daftar adegan di `prep_vo.py`.
2. Tulis adegan di `adegan/`. Pakai `cue(adegan, kata, urutan)` supaya gambar muncul tepat saat kata diucapkan.
3. Cek dengan `node render.mjs lembar cek.png 5 1 2 3 4 5` (lembar kontak) atau `still`.
4. Ikuti langkah "Membuat ulang video" di `air-asrama/NASKAH.md`.

## Patokan
- Gambar penting: y 180–1300. Hindari x > 940 pada y 850–1500 (tombol TikTok). Subtitle: y 1440.
- Sampul: isi di y 240–1680 supaya aman saat dipotong 3:4.
- Suara akhir sekitar −14 LUFS, puncak di bawah −1 dBFS.
