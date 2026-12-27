# Template Video Santri Fisika

Mesin animasi 9:16 (1080×1920, 30 fps) untuk TikTok, Reels, dan Shorts. Gaya kartun garis tebal, latar cerah, maskot Santri Fisika.

| Berkas | Isi |
|---|---|
| `lib/core.mjs` | Font, easing, garis tinta, chip, panah, teks bergaris tepi |
| `lib/mascot.mjs` | Maskot: pose, ekspresi, gerak mulut, `pal` (warna baju), `noPeci`, `foam`, `towel` |
| `lib/chicken.mjs` | Ayam figuran |
| `lib/latar.mjs` | Latar cerah: koridor, kamar mandi, halaman, tempat wudu, fajar, papan, sinar |
| `lib/air.mjs` | Air, aliran, keran, pancuran, botol, tandon, pompa, bebek |
| `lib/botol.mjs` | Botol besar tampak potong (glug, pusaran, sedotan, dipencet), molekul udara, manometer, wajah kartun |
| `lib/motor.mjs` | Motor matic berwajah, tangki dan nozel SPBU tampak potong, latar jalan desa, SPBU, panggung, strip perjalanan |
| `lib/elektronik.mjs` | Kabel berarus, LED, resistor, transistor, Arduino, ESP32, relai, sensor, HP |
| `lib/overlays.mjs` | Subtitle per kata |
| `lib/apparatus.mjs`, `lib/background.mjs` | Alat dan latar dari video lama |

## Video baru
1. Salin folder `air-asrama/` atau `botol-sesak-napas/` (±3 dan ±4 menit) sebagai contoh, lalu ganti isi `audio/` dan daftar adegan di `prep_vo.py`.
2. Tulis adegan di `adegan/`. Pakai `cue(adegan, kata, urutan)` supaya gambar muncul tepat saat kata diucapkan.
3. Cek dengan `node render.mjs lembar cek.png 5 1 2 3 4 5` (lembar kontak) atau `still`.
4. Ikuti langkah "Membuat ulang video" di `air-asrama/NASKAH.md`.

## Patokan
- Gambar penting: y 180–1300. Hindari x > 940 pada y 850–1500 (tombol TikTok). Subtitle: y 1440.
- Sampul: isi di y 240–1680 supaya aman saat dipotong 3:4.
- Video: gambar dan tulisan penting berhenti di y ±1660. Di bawahnya tertutup nama akun dan caption TikTok/Reels/Shorts, jadi cukup diisi latar (lihat `stripJalan`).
- Suara akhir sekitar −14 LUFS, puncak di bawah −1 dBFS.
- Ayat dengan font Amiri Quran: tulis tanwin berurutan dengan U+08F0/08F1/08F2. Kode U+0657/065E/0656 dari sebagian teks digital tampil sebagai tanda lain di font ini.
