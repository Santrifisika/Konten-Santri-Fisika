# Ada Tamu Tak Diundang?! Rakit Alatnya Yuk!

Video 9:16 (1080×1920, 30 fps), 1 menit 59,5 detik, brand @santrifisika.
Berkas: `hasil/tamu-tak-diundang-santrifisika.mp4`, sampul `hasil/sampul.png`.

Inti video: merakit dua alat dari rangkaian lampiran, yaitu **papan kisi nyamuk** (D882 + trafo step up + pengganda tegangan) dan **perangkap tikus laser** (BC547 + LDR + relai).

## Judul dan caption

**Judul:** Ada Tamu Tak Diundang?! Rakit Alatnya Yuk! ⚡🦟
**Alternatif:** 3,7 Volt Kok Bisa Jadi 2.000 Volt? 🤔 / Nyamuk 1, Kamu 0. Untung Ada Fisika!

**Caption:**
> Kamar sudah rapi, doa sudah dibaca... eh, ada tamu tak diundang! 🦟
> Dikejar pakai tangan kalah terus, akhirnya fisika turun tangan: baterai 3,7 volt disulap jadi 2.000 volt, lalu dijaga laser ⚡
> Merakitnya wajib didampingi guru, ya. Tamu yang paling susah diusir menurutmu siapa? 👇

**Hashtag:** #santrifisika #fisika #belajarfisika #listrik #pesantren

## Narasi

| Waktu | Adegan | Narasi |
|---|---|---|
| 0:00 | Kamar rapi, tamu datang | Kamar asrama sudah rapi, doa sudah dibaca, tinggal mimpi indah. Eh, ada tamu tak diundang! Ngiiing... PLAK! Nyamuknya kabur, pipi temanmu yang kena! |
| 0:10 | Merakit alat 1: papan kisi nyamuk | Tenang, kita rakit perangkap nyamuk! Baterai tiga koma tujuh volt, trafo step up, transistor, resistor, dioda, kapasitor, dan papan kisi. Transistornya nyala-mati ribuan kali per detik, medan magnet di trafo berubah terus, muncullah tegangan induksi. Lilitan keduanya jauh lebih banyak, tegangannya melonjak! Dioda dan kapasitor menggandakannya jadi dua ribu volt. Nyamuk hinggap di kisi, udaranya terionisasi, dan... CETAR! |
| 0:31 | Kecoak, cicak, laba-laba, lipan, ular | Eh, bangkainya mengundang kecoak. Kejar pakai sandal... dia malah TERBANG! Ada cicak, dapat ekornya doang! Di balik peci, laba-laba! Di dalam sandal, LIPAN! Bubar semua! Yang berbisa jangan dipegang. Tutup pakai wadah, selipkan karton, antar keluar. Kalau ular, panggil damkar! |
| 0:48 | Kejar-kejaran dengan tikus | Belum kelar, sarungmu digigit tikus! Kejar ke kasur, kejar ke lemari, keluar-keluar dia pakai pecimu! |
| 0:54 | Merakit alat 2: perangkap tikus laser | Rakit alat kedua: perangkap tikus laser! Selama laser kena sensor LDR, hambatannya kecil, tegangan basis rendah, transistornya tidur. Begitu tikus lewat, cahayanya terputus. Hambatan LDR melonjak, arus dari resistor satu kilo berbelok ke basis, transistornya bangun! Kumparan relai jadi magnet, kontaknya menutup, tegangan tinggi dari alat pertama masuk ke kisi, dan... CETAR! |
| 1:15 | Pengembangan supaya lebih aman | Tapi yang antre umpannya, kucing pondok! Makanya, lubang kotaknya cuma seukuran tikus. Tutupnya dibuka, sakelar memutus baterai. Resistor besar membuang sisa muatan. Relainya dipindah ke sisi baterai, jadi tegangan tinggi baru muncul saat tikus masuk. Dan jangan pernah pakai listrik PLN! |
| 1:31 | Biang keroknya | Terus, kenapa mereka semua datang? Ternyata... ada gorengan di bawah kasurmu! |
| 1:36 | Ayat | Buat ngalahin seekor nyamuk saja, kita butuh dua ribu volt. Padahal, makhluk sekecil itu pun Allah sebut dalam Al-Qur'an. Sesungguhnya Allah tidak segan membuat perumpamaan seekor nyamuk, atau yang lebih kecil dari itu. |
| 1:49 | Penutup dan follow | Jadi, jaga kebersihan, dan merakitnya wajib didampingi guru. Follow Santri Fisika, belajar fisika, makin dekat dengan Sang Pencipta! |

## Alat 1: papan kisi nyamuk
Bahan: baterai 18650 3,7 V, trafo step up kecil (trafo raket nyamuk), transistor D882, resistor 1 kΩ, 2 dioda tegangan tinggi, 2 kapasitor 101/3KV, dan papan kisi (dua sisir logam yang tidak bersentuhan).

| Dari | Ke |
|---|---|
| Baterai + | kolektor (C) D882 dan kaki bawah tengah trafo |
| Baterai − | kaki atas kiri trafo |
| Kaki bawah kiri trafo (hijau) | emitor (E) D882 |
| Kaki bawah kanan trafo (biru) | resistor 1 kΩ, lalu basis (B) D882 |
| Kaki atas tengah trafo (biru) | kapasitor 1, kaki bawah |
| Kapasitor 1, kaki atas | anoda dioda atas dan katoda dioda bawah |
| Katoda dioda atas | kapasitor 2, kaki atas, lalu kisi + (biru) |
| Kaki atas kanan trafo | anoda dioda bawah, kapasitor 2 kaki bawah, lalu kisi − (merah) |

- Kaki D882 dilihat dari depan pada gambar: B – C – E. Urutan kaki trafo bisa berbeda tiap merek, jadi cek dulu dengan multimeter.
- Pada gambar lampiran, kabel **biru** menuju kisi adalah kutub + dan kabel **merah** kutub −. Kebalikan dari kebiasaan, tetapi tidak memengaruhi kerja kisi.
- Dioda harus tipe tegangan tinggi. Dioda biasa seperti 1N4007 hanya tahan 1.000 V, sedangkan tiap dioda di sini bisa menahan sekitar 2.000 V.

### Cara kerjanya
1. **Sakelar cepat.** D882, resistor 1 kΩ, dan lilitan umpan balik membuat arus lilitan primer hidup-mati ribuan kali per detik.
2. **Induksi Faraday.** ε = −N·ΔΦ/Δt. Arus baterai yang rata tidak menghasilkan tegangan di lilitan sekunder. Medan magnetnya harus berubah.
3. **Trafo penaik.** V_s / V_p = N_s / N_p. Dengan lilitan sekitar 270 kali lebih banyak: 3,7 V × 270 ≈ **1.000 V**.
4. **Pengganda tegangan.** Saat arah tegangan trafo pertama, kapasitor 1 terisi 1.000 V lewat dioda bawah. Saat arahnya berbalik, tegangan trafo dan kapasitor 1 menumpuk, lalu mengisi kapasitor 2 lewat dioda atas: 1.000 + 1.000 = **2.000 V**.
5. **Udara jebol.** Udara mulai menghantar pada medan sekitar 3.000 V tiap 1 mm. Tubuh nyamuk mempersempit sela antar sisir, elektron tercabut dari molekul udara (ionisasi), lalu terjadi percikan.

Tegangan naik, tetapi energi tidak bertambah: P = V × I, jadi arus di sisi tinggi jauh lebih kecil. Energi yang tersimpan di satu kapasitor 100 pF pada 2.000 V: E = ½·C·V² = **0,2 mJ**.

## Alat 2: perangkap tikus laser
Bahan: baterai 3,7 V, transistor BC547, resistor 1 kΩ, LDR, relai, dioda, modul laser dengan baterai sendiri, alat 1 sebagai sumber tegangan tinggi, dan papan kisi.

| Dari | Ke |
|---|---|
| Baterai + | kumparan relai (kaki 1), garis putih (katoda) dioda, dan resistor 1 kΩ |
| Ujung lain resistor 1 kΩ | basis (B) BC547 dan satu kaki LDR |
| Kolektor (C) BC547 | kumparan relai (kaki 2) dan anoda dioda |
| Emitor (E) BC547 | kaki LDR lainnya dan baterai − |
| Tegangan tinggi alat 1 | COM relai |
| NO relai | satu sisir papan kisi |
| Kutub lain alat 1 | sisir papan kisi yang satu lagi |
| Laser | baterai 3,7 V sendiri, diarahkan ke LDR |

- Kaki BC547 dilihat dari sisi datar: C – B – E.

### Cara kerjanya
- **Laser kena LDR** (contoh 100 Ω). Resistor dan LDR membentuk pembagi tegangan: V_B = 3,7 × 100 ÷ 1.100 = **0,34 V**, di bawah 0,6 V. BC547 tidur, relai lepas.
- **Tikus memotong cahaya** (LDR sekitar 1 MΩ). Arus resistor 1 kΩ berbelok ke basis: I_B = (3,7 − 0,7) ÷ 1.000 = **3 mA**. BC547 bangun.
- **Relai.** Arus kolektor membuat kumparan jadi magnet, lidah besi tertarik, dan kontak COM–NO menutup. Tegangan tinggi alat 1 masuk ke kisi.
- **Dioda sejajar kumparan** menyalurkan lonjakan tegangan saat relai mati supaya BC547 tidak rusak.

## Pengembangan supaya lebih aman
| Masalah | Perbaikan di video | Fisikanya |
|---|---|---|
| Kucing ikut antre umpan | Lubang kotak seukuran tikus (± 5 cm) | Kisi tidak bisa membedakan tikus, kucing, atau tangan |
| Tutup dibuka saat alat menyala | Sakelar tutup memutus baterai | Rangkaian terbuka, trafo berhenti |
| Kapasitor masih menyimpan muatan | Resistor 10 MΩ sejajar kapasitor | τ = R·C = 10 MΩ × 100 pF = **1 ms**. Setelah 5τ sisa muatan di bawah 1% |
| 2.000 V siaga terus di kontak relai | Relai dipindah ke sisi baterai alat 1 | Tegangan tinggi baru muncul saat tikus masuk |
| Tergoda memakai listrik rumah | Jangan pernah pakai PLN | 220 V dari PLN tidak dibatasi baterai kecil dan bisa mematikan |

Catatan merakit:
- **Relai.** Rangkaian lampiran menulis relai 5 V, sedangkan baterainya 3,7 V. Relai 5 V umumnya baru menutup di sekitar 3,75 V, jadi bisa gagal saat baterai turun. Pilih relai 3 V yang peka (arus kumparan di bawah 80 mA, karena batas BC547 100 mA).
- **Kontak relai kecil** umumnya tidak dirancang untuk 2.000 V dan bisa memercik. Ini alasan utama relai dipindah ke sisi baterai.
- **Resistor 10 MΩ** harus tipe tegangan tinggi, atau beberapa resistor yang dipasang seri. Resistor ini juga membebani alat (2.000² ÷ 10 juta = 0,4 W), jadi tegangan kisi bisa turun. Kalau turun terlalu banyak, pakai nilai yang lebih besar, misalnya 50 MΩ (τ = 5 ms).
- Masukkan LDR ke tabung hitam kecil supaya cahaya lampu tidak ikut terbaca.
- Laser harus menyala sebelum alat 1 dipasang. Saat laser mati, rangkaian menganggap ada tikus.

## Keselamatan
- **Wajib didampingi guru.** Pakai baterai kecil, jangan menyentuh rangkaian saat alat menyala, dan lepas baterai sebelum mengubah apa pun.
- Walau baterai sudah lepas, sambungkan dulu kedua sisir kisi dengan obeng bergagang isolasi supaya muatannya habis.
- Jangan dipakai oleh atau di dekat orang dengan alat pacu jantung, dan jauhkan dari anak-anak, air, serta bahan mudah terbakar.
- Pakai laser kelas 2 (di bawah 1 mW) dan jangan pernah arahkan ke mata.
- Periksa kotak tiap pagi. Pakai sarung tangan karena tikus bisa membawa penyakit.
- **Laba-laba, lipan, kalajengking:** jangan dipegang. Tutup dengan wadah, selipkan karton, lalu antar keluar. Kalau tergigit dan nyerinya berat atau sesak napas, segera ke fasilitas kesehatan.
- **Ular:** jangan ditangkap sendiri. Menjauh, awasi dari jarak aman, lalu hubungi damkar atau 112. Layanan 112 belum tersedia di semua daerah, jadi simpan nomor damkar setempat.

Semua angka di video adalah **contoh hitungan**, bukan hasil pengukuran. Rangkaiannya digambar ulang dari lampiran dan **belum dicoba di alat sungguhan** untuk video ini.

## Kenapa mereka semua datang
Sisa makanan menarik kecoak dan tikus, kecoak menarik cicak, laba-laba, dan lipan, lalu tikus menarik ular. Menghilangkan makanannya lebih ampuh daripada alat apa pun. Cicak melepas ekornya untuk mengalihkan pemangsa (autotomi).

## Sumber
- Rangkaian kedua alat: gambar dan video lampiran.
- QS. Al-Baqarah [2]: 26 (potongan awal ayat), teks dan terjemah Kemenag dari paket `quran-json` 3.1.2. Cocokkan lagi di https://quran.kemenag.go.id sebelum tayang.
- Rangkaian raket nyamuk: https://www.homemade-circuits.com/mosquito-swatter-bat-circuit/
- Perangkap tikus laser dan LDR: https://www.electricaltechnology.org/?p=62621
- Perangkap listrik: https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/3935662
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
