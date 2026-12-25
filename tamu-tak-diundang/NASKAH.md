# Ada Tamu Tak Diundang?! Diusir Pakai Fisika!

Video 9:16 (1080×1920, 30 fps), 1 menit 58,5 detik, brand @santrifisika.
Berkas: `hasil/tamu-tak-diundang-santrifisika.mp4`, sampul `hasil/sampul.png`.

## Judul dan caption

**Judul:** Ada Tamu Tak Diundang?! Diusir Pakai Fisika! ⚡🦟
**Alternatif:** 3,7 Volt Kok Bisa Nyetrum Nyamuk? 🤔 / Nyamuk 1, Kamu 0. Untung Ada Fisika!

**Caption:**
> Kamar sudah rapi, doa sudah dibaca... eh, ada tamu tak diundang! 🦟
> Dikejar pakai tangan kalah terus, akhirnya fisika turun tangan: dari raket 2.000 volt sampai perangkap laser yang cuma 5 volt ⚡
> Tamu yang paling susah diusir menurutmu siapa? Tulis di komentar! 👇

**Hashtag:** #santrifisika #fisika #belajarfisika #listrik #pesantren

## Narasi

| Waktu | Adegan | Narasi |
|---|---|---|
| 0:00 | Kamar rapi, tamu datang | Kamar asrama sudah rapi, doa sudah dibaca, tinggal mimpi indah. Eh, ada tamu tak diundang! Ngiiing... PLAK! Nyamuknya kabur, pipi temanmu yang kena! |
| 0:10 | Raket listrik | Ya udah, pakai raket listrik. Baterainya cuma tiga koma tujuh volt, kok bisa nyetrum? Transistornya nyala-mati ribuan kali per detik, jadi medan magnet di trafo berubah terus, dan muncullah tegangan induksi. Lilitan keduanya jauh lebih banyak, tegangannya melonjak! Dioda dan kapasitor menumpuknya sampai dua ribu volt. Begitu nyamuk masuk sela kawat, udaranya terionisasi, dan... CETAR! |
| 0:30 | Kecoak dan jempol | Eh, bangkai nyamuknya mengundang kecoak. Kamu kejar pakai sandal... dia malah TERBANG! Bubar semua! Raketnya kamu gelar di lantai, yang kena malah jempol sendiri! Tombolnya sudah mati, tapi kapasitornya masih menyimpan muatan. |
| 0:43 | Cicak | Belum kelar, ada cicak. Kamu lompat... dapat ekornya doang! |
| 0:48 | Tikus, perangkap listrik, kucing | Eh, sarungmu digigit tikus! Kejar ke kasur, kejar ke lemari, keluar-keluar dia pakai pecimu! Pasang perangkap listrik: tikus menginjak dua pelat logam, tubuhnya menyambung rangkaian. Tapi yang antre umpannya, kucing pondok! Bahaya! Tegangan tingginya kita pensiunkan. |
| 1:02 | Perangkap laser 5 V | Ganti pakai laser! Selama laser kena sensor LDR, hambatannya kecil, tegangan basis rendah, transistornya tidur. Begitu tikus lewat, cahayanya terputus. Hambatan LDR melonjak, tegangan basis naik ke nol koma tujuh volt, transistornya bangun! Arus masuk ke relai, relai menyalakan solenoid, pengunci tertarik, pintu jatuh dalam nol koma dua detik. CEKLEK! Cuma lima volt, tikusnya selamat, kucingnya aman. |
| 1:24 | Ular dan biang keroknya | Kalau yang masuk ular? Jangan sok jago, panggil damkar! Terus, kenapa mereka semua datang? Ternyata... ada gorengan di bawah kasurmu, dari minggu lalu! |
| 1:34 | Ayat | Buat ngalahin seekor nyamuk saja, kita butuh dua ribu volt. Padahal, makhluk sekecil itu pun Allah sebut dalam Al-Qur'an. Sesungguhnya Allah tidak segan membuat perumpamaan seekor nyamuk, atau yang lebih kecil dari itu. |
| 1:48 | Penutup | Jadi, jaga kebersihan, dan jangan bongkar alat tegangan tinggi sendiri. Follow Santri Fisika, belajar fisika, makin dekat dengan Sang Pencipta! |

## Penjelasan fisika

Semua angka di video adalah **contoh hitungan**, bukan hasil pengukuran.

### 1. Raket listrik: dari 3,7 V ke 2.000 V
1. **Sakelar cepat.** Transistor D882, resistor 1 kΩ, dan lilitan umpan balik membuat arus lilitan primer hidup-mati ribuan kali per detik.
2. **Induksi Faraday.** ε = −N·ΔΦ/Δt. Trafo butuh medan magnet yang berubah. Arus baterai yang rata tidak akan menghasilkan tegangan di lilitan sekunder.
3. **Trafo penaik.** V_s / V_p = N_s / N_p. Dengan lilitan sekitar 270 kali lebih banyak: 3,7 V × 270 ≈ **1.000 V**.
4. **Pengganda tegangan.** Dioda hanya melewatkan arus satu arah dan kapasitor menampung muatan. Dua tahap: 1.000 V + 1.000 V = **2.000 V**.
5. **Udara jebol.** Udara mulai menghantar pada medan sekitar 3.000 V tiap 1 mm. Tubuh nyamuk mempersempit sela antar kawat. Elektron tercabut dari molekul udara (ionisasi), lalu terjadi percikan.

Tegangannya naik, tetapi energinya tidak bertambah: P = V × I, jadi arus di sisi tinggi jauh lebih kecil.

### 2. Kenapa raket yang sudah mati masih menyengat
Kapasitor masih menyimpan energi E = ½·C·V². Karena V dikuadratkan, tegangan yang dua kali lebih tinggi menyimpan energi empat kali lebih besar.

### 3. Perangkap listrik dua pelat
Rangkaian terbuka selama tidak ada yang menginjak kedua pelat. Tubuh hewan menyambung keduanya dan arus mengalir. Alat ini **tidak bisa membedakan** tikus, kucing, atau tangan manusia. Itu alasan tegangan tingginya "dipensiunkan" di cerita.

### 4. Perangkap laser 5 V
- **Pembagi tegangan:** V_B = 5 V × R_LDR ÷ (1 kΩ + R_LDR).
- **Laser kena LDR** (contoh 100 Ω): V_B = 5 × 100 ÷ 1.100 = **0,45 V**, di bawah 0,6 V. BC547 tidur, relai mati.
- **Tikus memotong cahaya** (LDR lebih dari 100 kΩ): arus dari resistor 1 kΩ berbelok ke basis. V_B tertahan di sekitar **0,7 V**, dengan I_B ≈ (5 − 0,7) ÷ 1.000 = 4,3 mA. BC547 bangun.
- Arus kolektor menyalakan **relai**, relai menyalakan **solenoid** (elektromagnet), dan pengunci pintu tertarik.
- **Pintu jatuh bebas** dari 20 cm: t = √(2h/g) = √(2 × 0,2 ÷ 10) = **0,2 detik**.

### 5. Ekor cicak dan rantai makanan
Cicak melepas ekornya untuk mengalihkan pemangsa (autotomi). Sisa makanan menarik kecoak dan tikus, kecoak menarik cicak, dan tikus menarik ular. Jadi, menghilangkan makanannya lebih ampuh daripada alat apa pun.

## Rangkaian perangkap laser 5 V
Bahan: modul laser 5 V, LDR, resistor 1 kΩ, transistor BC547, relai 5 V, solenoid tarik 5 V, 2 dioda 1N4007, dan adaptor 5 V minimal 2 A.

| Dari | Ke |
|---|---|
| Adaptor +5 V | + laser, resistor 1 kΩ, kumparan relai, dan COM relai |
| Ujung lain resistor 1 kΩ | basis (B) BC547 dan satu kaki LDR |
| Kaki LDR lainnya | − (GND) |
| Kolektor (C) BC547 | ujung lain kumparan relai |
| Emitor (E) BC547 | − (GND) |
| NO relai | + solenoid |
| − solenoid dan − laser | − (GND) |
| Dioda pengaman | sejajar kumparan relai, garis perak (katoda) ke +5 V |

- Kaki BC547 dilihat dari sisi datar: C – B – E. Beberapa tipe lain urutannya berbeda, jadi cek datasheet.
- Pasang dioda kedua sejajar solenoid, garis perak ke sisi +. Dioda ini tidak digambar di video.
- Masukkan LDR ke tabung hitam kecil supaya cahaya lampu tidak ikut terbaca. Kalau V_B saat laser menyala masih di atas 0,5 V, dekatkan laser atau kecilkan cahaya sekitar.
- Laser harus menyala sebelum pintu dipasang. Saat laser mati, rangkaian menganggap ada tikus.
- Pilih solenoid yang arusnya sanggup dilayani adaptor dan kontak relai.
- Pakai laser kelas 2 (di bawah 1 mW), arahkan ke dalam kandang, dan jangan pernah ke mata.
- Periksa kandang tiap pagi. Pakai sarung tangan karena tikus bisa membawa penyakit.
- Rangkaian ini dihitung di atas kertas dan **belum dicoba di alat sungguhan**.

## Keselamatan
- **Rangkaian raket dan perangkap listrik di video hanya untuk memahami prinsipnya, bukan panduan merakit.** Jangan membuat atau memodifikasi alat tegangan tinggi sendiri. Pakai produk jadi dan ikuti petunjuknya.
- Jangan sentuh kisi raket walau tombolnya sudah dilepas. Lepas dari pengisi daya sebelum dipakai, jauhkan dari anak-anak, cairan mudah terbakar, dan air.
- **Ular:** menjauh, tutup pintu ruangan, awasi dari jarak aman, lalu hubungi damkar atau 112. Layanan 112 belum tersedia di semua daerah, jadi simpan nomor damkar setempat.

## Sumber
- QS. Al-Baqarah [2]: 26 (potongan awal ayat), teks dan terjemah Kemenag dari paket `quran-json` 3.1.2. Cocokkan lagi di https://quran.kemenag.go.id sebelum tayang.
- Rangkaian raket nyamuk: https://www.homemade-circuits.com/mosquito-swatter-bat-circuit/ dan video lampiran.
- Perangkap tikus laser dan LDR: https://www.electricaltechnology.org/?p=62621 dan video lampiran.
- Perangkap listrik dua pelat: https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/3935662
- Ular dan damkar 112: https://www.detik.com/properti/tips-dan-panduan/d-7472807/jangan-panik-saat-temukan-ular-di-sekitar-rumah-segera-lapor-ke-nomor-ini dan https://jabar.antaranews.com/berita/325929/damkar-kota-depok-siapkan-layanan-112-evakuasi-ular-dan-hewan-liar

## Kredit produksi
- Narasi, musik, dan efek suara: ElevenLabs
- Animasi: template Santri Fisika (`template/`)

## Membuat ulang video
```bash
cd template && npm install && cd ../tamu-tak-diundang
python3 prep_vo.py             # potong narasi, waktu tiap kata, gerak mulut
node render.mjs all 4          # sekitar 2 menit dengan 4 proses
python3 mix.py                 # narasi + musik + efek
bash gabung.sh                 # hasil/tamu-tak-diundang-santrifisika.mp4
node render.mjs sampul hasil/sampul.png
```
