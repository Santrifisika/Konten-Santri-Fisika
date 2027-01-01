# Template Video Santri Fisika

Mesin animasi 9:16 (1080×1920, 30 fps) untuk TikTok, Reels, dan Shorts. Gaya kartun garis tebal, latar cerah, maskot Santri Fisika.

| Berkas | Isi |
|---|---|
| `lib/core.mjs` | Font, easing, garis tinta, chip, panah, teks bergaris tepi |
| `lib/maskot3.mjs` | **Maskot versi baru (pakai ini untuk video baru).** Santri putra yang muda dan ceria, mengikuti logo. Kepala bisa menoleh dan mengangguk, rahang dan bibir bergerak terpisah, gerak berpegas, 4 tokoh |
| `lib/bibir.mjs` | Gerak bibir dan penekanan kata dari waktu tiap bunyi (`audio/fonem.json`) |
| `lib/mascot.mjs` | Maskot versi lama: pose, ekspresi, gerak mulut, `pal` (warna baju), `noPeci`, `foam`, `towel` |
| `lib/chicken.mjs` | Ayam figuran |
| `lib/latar.mjs` | Latar cerah: koridor, kamar mandi, halaman, tempat wudu, fajar, papan, sinar |
| `lib/air.mjs` | Air, aliran, keran, pancuran, botol, tandon, pompa, bebek |
| `lib/elektronik.mjs` | Kabel berarus, LED, resistor, transistor, Arduino, ESP32, relai, sensor, HP |
| `lib/overlays.mjs` | Subtitle per kata, logo + @santrifisika (`watermark(g, 1, { pos: 'bawah' })` = bawah tengah) |
| `lib/apparatus.mjs`, `lib/background.mjs` | Alat dan latar dari video lama |

## Maskot versi baru
```js
import { aktor, gambarMaskot } from '../template/lib/maskot3.mjs';
import { buatUcap } from '../template/lib/bibir.mjs';
const ucap = buatUcap(JSON.parse(fs.readFileSync('audio/fonem.json')));                   // dibuat oleh selaras.py
const KUNCI = [[0, 'santai', 'senang'], [1.2, 'tunjukAtas', 'girang', { toleh: .3 }]];   // [detik, pose, ekspresi, {penyesuaian}]
const A = aktor(t, KUNCI, { ucap });
const r = gambarMaskot(g, A, { x: 540, y: 1330, s: 2, tokoh: 'santri' });                  // r.R dan r.L = posisi tangan
```
- Tulis `KUNCI` sebagai konstanta di luar fungsi gambar. Perpindahan pose dihitung otomatis, termasuk ancang-ancang dan ayunan susulannya.
- `ucap` menggerakkan bibir, anggukan, alis, dan hentakan tangan pada suku kata yang ditekan. Tokoh yang sedang diam tidak diberi `ucap`.
- Cocokkan pose dengan kata. Di `sandal-akting/umum.mjs`, `saat(adegan, kata)` memberi waktu sedikit sebelum kata itu diucapkan.
- Tokoh: `santri` (maskot utama), `ucup`, `dul`, `ipin`. Daftar pose ada di `POSE`, ekspresi di `EKSPRESI`.

## Benda 3D
`sandal-akting/model3d/` memakai three.js di browser tanpa layar. Bingkai dirender sekali ke `build/3d/`, lalu ditempel di adegan 2D dengan `foto()`. Titik pada model bisa dipakai untuk label lewat `titik(nama)`.

## Video baru
1. Salin folder `sandal-akting/` (ada 3D) atau `air-asrama/` (2D saja) sebagai contoh, lalu ganti isi `audio/` dan daftar adegan di `prep_vo.py`.
2. Tulis adegan di `adegan/`. Pakai `cue(adegan, kata, urutan)` supaya gambar muncul tepat saat kata diucapkan.
3. Cek dengan `node render.mjs lembar cek.png 5 1 2 3 4 5` (lembar kontak) atau `still`.
4. Ikuti langkah "Membuat ulang video" di `NASKAH.md` folder tersebut.

## Patokan
- Gambar penting: y 180–1300. Hindari x > 940 pada y 850–1500 (tombol TikTok). Subtitle: y 1440.
- Sampul: isi di y 240–1680 supaya aman saat dipotong 3:4.
- Suara akhir sekitar −14 LUFS, puncak di bawah −1 dBFS.
