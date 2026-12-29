# Template Video Santri Fisika

Mesin animasi 9:16 (1080×1920, 30 fps) untuk TikTok, Reels, dan Shorts. Gaya kartun garis tebal, latar cerah, maskot Santri Fisika.

| Berkas | Isi |
|---|---|
| `lib/core.mjs` | Font, easing, garis tinta, chip, panah, teks bergaris tepi |
| `lib/mascot.mjs` | Maskot versi 1: pose, ekspresi, gerak mulut, `pal` (warna baju), `noPeci`, `foam`, `towel` |
| `lib/gerak.mjs` | **Baru.** Rangka gerak berpegas: `Aktor` (pose, langkah, lirikan, lompat, kedip, napas), `Kamera`, `pegas` |
| `lib/tokoh.mjs` | **Baru.** Maskot versi 2: Kak Santri, Ucup, teman-teman, jari tangan, menoleh ke samping, sarung bergoyang, ninja |
| `lib/komponen.mjs` | **Baru.** Rangkaian gaya garis tebal: kabel berarus, pil label, ukuran jarak, relai, baterai, adaptor, Arduino, sensor |
| `lib/komponen_nyata.mjs` | **Baru.** Komponen mirip aslinya dengan ukuran sebanding (1 satuan = 0,1 mm): Arduino Nano, breadboard, HC-SR04, sensor inframerah, relai (bisa tembus pandang), kotak baterai AA, adaptor, kepala jumper, obeng. Titik pin tersedia lewat `pinNano`, `lubang`, `titikRelai`, `HC`, `MIR`, `BAT`, `ADP`. Contoh pakai: `tv-ngambek/skema.mjs` |
| `lib/televisi.mjs` | **Baru.** TV dengan wajah, tangan, dan perspektif |
| `lib/chicken.mjs` | Ayam figuran |
| `lib/latar.mjs` | Latar cerah: koridor, kamar mandi, halaman, tempat wudu, fajar, papan, sinar |
| `lib/air.mjs` | Air, aliran, keran, pancuran, botol, tandon, pompa, bebek |
| `lib/elektronik.mjs` | Kabel berarus, LED, resistor, transistor, Arduino, ESP32, relai, sensor, HP |
| `lib/overlays.mjs` | Subtitle per kata |
| `lib/apparatus.mjs`, `lib/background.mjs` | Alat dan latar dari video lama |

## Video baru
1. Salin folder `air-asrama/` sebagai contoh, lalu ganti isi `audio/` dan daftar adegan di `prep_vo.py`.
2. Tulis adegan di `adegan/`. Pakai `cue(adegan, kata, urutan)` supaya gambar muncul tepat saat kata diucapkan.
3. Cek dengan `node render.mjs lembar cek.png 5 1 2 3 4 5` (lembar kontak) atau `still`.
4. Ikuti langkah "Membuat ulang video" di `air-asrama/NASKAH.md`.

**Untuk maskot versi 2, salin folder `tv-ngambek/`.** Bentuk dan posenya ada di `assets/referensi-maskot-v2.png`. Gerak ditulis di `gerakan.mjs`, gambar di `scenes.mjs`:

```js
const U = new Aktor({ x: 500, y: 830 });
U.pose(2.5, UP.kaca).wajah(2.5, 'senang').lihat(4, 0.8, 0).jalan(6, 7, 640);
U.panggang(TOTAL);                       // hitung pegasnya sekali
gambarTokoh(g, UCUP, U.di(t), { s: 1.3 });
```

## Patokan
- Gambar penting: y 180–1300. Hindari x > 940 pada y 850–1500 (tombol TikTok). Subtitle: y 1440.
- **Awal video = sampul.** Frame pertama harus sampul utuh, tampil sekitar 1 detik, lalu langsung masuk cerita (lihat `SAMPUL` di `tv-ngambek/umum.mjs`).
- **Penunjuk durasi di bawah layar** (y sekitar 1820), dengan tokoh kecil yang sesuai tema videonya, misalnya TV mini di `tv-ngambek`.
- Sampul: semua tulisan, tokoh, dan rangkaian di **y 290–1630, x 80–1000**, supaya utuh saat aplikasi memotongnya jadi 3:4 atau 4:5. Judul utama dan wajah di y 420–1500 supaya tetap terbaca di potongan 1:1. Di luar itu hanya latar, tanpa benda yang terpenggal (contoh: `thumbnail` di `tv-ngambek/scenes.mjs`).
- Suara akhir sekitar −14 LUFS, puncak di bawah −1 dBFS. Ukur dari **berkas MP4 akhir**, karena penyandi AAC bisa menaikkan puncak. Pakai opsi `-aac_tns 0 -aac_pns 0 -aac_is 0` seperti di `tv-ngambek/gabung.sh`.
