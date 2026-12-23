# Air Asrama Habis Lagi?! Ditolong Botol Bekas!

Video 9:16 (1080×1920, 30 fps), 2 menit 57 detik, brand @santrifisika.
Berkas: `hasil/air-asrama-santrifisika.mp4`, sampul `hasil/sampul.png`.

## Judul dan caption

**Judul:** Air Asrama Habis Lagi?! Ditolong Botol Bekas! 💧
**Alternatif:** Antre Mandi Nomor 37, Airnya Habis! 😭 / Keran yang Ditutup oleh Airnya Sendiri

**Caption:**
> Antrean nomor 37, kepala penuh busa, airnya HABIS! 😭 Padahal semalam tandonnya luber.
> Ternyata airnya bukan kurang, cuma nggak diatur. Dari botol bekas sampai ESP32, semuanya pakai fisika 💧
> Di asramamu, siapa yang mandinya paling lama? Tag orangnya! 👇

**Hashtag:** #santrifisika #fisika #belajarfisika #hematair #pesantren

## Narasi

| Waktu | Adegan | Narasi |
|---|---|---|
| 0:00 | Antre mandi | Kalau kamu mandi jam empat subuh di asrama, selamat! Kamu antrean nomor tiga puluh tujuh, tepat di depan ayam. Giliranmu tiba, kepala penuh busa... airnya HABIS! Padahal semalam, tandonnya luber sampai banjir. |
| 0:13 | Inti masalah | Berarti airnya bukan kurang, tapi nggak diatur. Yuk, kita atur pakai fisika! |
| 0:18 | Botol penjaga bak | Mulai dari bak mandi. Keran lupa ditutup, luber semalaman. Kasih penjaga yang nggak pernah tidur: botol bekas! Air naik, botol terdorong gaya apung Archimedes. Tercelup setengah, dorongannya tiga newton. Dikali tuas sepuluh banding satu, jadi tiga puluh newton! Cukup buat menjepit klep sampai rapat. Air dipakai, botol turun, keran terbuka lagi. Tanpa listrik! |
| 0:37 | Pelampung jadi | Eh, besoknya botolnya hilang. Dipakai bekal minum! Ya sudah, pasang yang jadi: pelampung biru. Air naik, pelampung menutup lubang kecil, tekanan air menumpuk di atas karet. Tekanannya sama, tapi luas di atas lebih besar, jadi gaya ke bawah menang. Jadi, yang nutup keran... ya airnya sendiri! |
| 0:55 | Keran wudu | Bak aman, pindah ke tempat wudu. Kerannya ngocor, orangnya ngobrol! Ganti keran sensor. LED inframerah menembakkan cahaya yang nggak kelihatan mata. Ada tangan, cahayanya memantul ke fotodioda, jadi sinyal listrik. Arduino membaca, relai menyambung, pompa nyala. Tangan pergi, air berhenti. Rasulullah saja berwudu cukup satu mud, nggak sampai satu liter! |
| 1:16 | Saklar pelampung | Bawah sudah hemat, eh, malah hujan dari atap! Pompanya lupa dimatikan. Pasang saklar pelampung: dua pemberat di satu tali. Tandon kosong, dua-duanya menarik saklar, pompa nyala. Air naik, yang bawah mengapung, yang atas masih menarik: tetap nyala. Begitu yang atas ikut mengapung, tali kendur, pegas menang. KLIK! Pompa mati. Nyala lagi nanti, kalau air turun sampai pemberat bawah. Jadi pompanya nggak kedap-kedip kayak lampu disko! |
| 1:40 | Lampu isi tandon | Tapi, tandonnya nggak tembus pandang. Tiap jam ada yang manjat cuma buat ngintip! Sini, kasih lampu. Air sumur mengandung ion, jadi bisa menghantarkan arus. Kabel positif di dasar, empat kabel lain beda ketinggian. Begitu air menyentuh kabel, arus mikroampere masuk ke basis transistor, lalu transistor membuka jalan buat arus ratusan kali lebih besar. LED-nya nyala! Merah, kuning, biru, hijau... penuh! |
| 2:01 | Ultrasonik + ESP32 | Tapi kabel di dalam air lama-lama karatan. Ya sudah, ukur air tanpa nyentuh air! Sensor ultrasonik menembakkan bunyi, lalu menunggu gemanya. Jaraknya: cepat rambat bunyi kali waktu, dibagi dua, karena bunyinya pulang pergi. ESP tiga puluh dua menghitung isi tandon, menyalakan LED, dan mematikan pompa lewat relai. Ditambah sensor aliran, semuanya tampil di HP kamu. Hari ini enam ribu liter, buat seratus santri, jadi enam puluh liter per orang. Ketahuan deh, siapa yang mandinya sambil konser! |
| 2:30 | Berhasil | Selamat! Kamu berhasil bikin asrama anti kehabisan air! Antre lancar, ayamnya pun wangi. |
| 2:36 | Ayat | Tapi ingat, alat kita cuma mengatur. Yang mendatangkan air itu Allah. (terjemah QS. Al-Mulk [67]: 30) |
| 2:49 | Penutup | Hemat air itu tanda syukur. Follow Santri Fisika, belajar fisika, makin dekat dengan Sang Pencipta! |

## Penjelasan fisika

Semua angka di video adalah **contoh hitungan**, bukan hasil pengukuran.

### 1. Botol penutup keran
- Botol 600 mL tercelup setengah memindahkan 0,3 L air: F = ρ·g·V = 1000 × 10 × 0,0003 = **3 N**.
- Lengan botol 20 cm dan lengan klep 2 cm: 3 N × 20 cm = F × 2 cm, jadi F = **30 N**.
- Dorongan air di lubang keran, misalnya tandon 2 m di atasnya: P = ρ·g·h = 20 kPa. Pada lubang 0,7 cm², F = P × A ≈ **1,4 N**. Karena 30 N jauh lebih besar, klep tertutup rapat.

### 2. Pelampung jadi (membran karet)
- Air masuk ke atas membran lewat lubang kecil. Selama lubang pilot terbuka, tekanannya bocor keluar dan membran terangkat.
- Saat pelampung menutup lubang pilot, tekanan atas dan bawah sama, tetapi luasnya berbeda. Contoh 50 kPa: atas 8 cm² → **40 N**, bawah 3 cm² → **15 N**. Selisih 25 N menekan membran turun.
- Bentuk di video adalah skema. Susunan di dalam tiap merek bisa berbeda.

### 3. Keran sensor
- LED inframerah modul memancarkan cahaya sekitar 940 nm. Mata manusia hanya sampai sekitar 750 nm.
- Pantulan dari tangan mengenai fotodioda. Komparator LM393 mengubahnya menjadi sinyal LOW, lalu Arduino menyalakan relai.

### 4. Saklar pelampung tandon
- Tarikan tali: T = W − F_A untuk tiap pemberat.
- Dua pemberat menggantung: **2W**, saklar tertarik, pompa nyala.
- Satu mengapung: **W**, belum cukup untuk mengubah posisi saklar.
- Dua mengapung: **0**, pegas menang, pompa mati.
- Jarak antara dua batas ini disebut histeresis. Tanpa itu, riak kecil membuat pompa menyala dan mati terus.

### 5. LED penunjuk isi
- Arus basis: I_B = (5 − 0,7) V ÷ 50 kΩ ≈ **86 µA** (50 kΩ = contoh hambatan air).
- Arus LED: I = (5 − 2 − 0,2) V ÷ 300 Ω ≈ **9,3 mA**, sekitar 100 kali arus basis.
- LED biru dan hijau terang biasanya butuh sekitar 3 V, jadi arusnya lebih kecil, sekitar 6 mA.

### 6. Ultrasonik dan sensor aliran
- s = v × t ÷ 2 = 340 × 0,0035 ÷ 2 ≈ **0,6 m**. Pada tandon setinggi 1,5 m, isinya 60%.
- YF-S201 menghasilkan sekitar 450 pulsa per liter. Kalibrasi dengan ember berukuran.
- 6.000 L ÷ 100 santri = **60 L per santri per hari** (data contoh).

## Rangkaian

### Keran sensor wudu (Arduino Uno, `kode/wudu_uno/`)

| Dari | Ke |
|---|---|
| Sensor IR VCC / GND | 5 V / GND |
| Sensor IR OUT | D2 |
| Relai VCC / GND | 5 V / GND |
| Relai IN | D7 |
| Adaptor +5 V | COM relai |
| NO relai | + pompa mini 5 V |
| − pompa | GND adaptor |

### LED penunjuk isi (tanpa mikrokontroler)
Bahan: 4 transistor BC547, 4 resistor 300 Ω, 4 LED, kabel, baterai atau adaptor USB 5 V.

| Dari | Ke |
|---|---|
| +5 V | kabel di dasar tandon, dan kaki + semua LED |
| Kabel ketinggian 10 / 40 / 70 / 100% | basis (B) transistor 1 / 2 / 3 / 4 |
| Kaki − LED | resistor 300 Ω, lalu kolektor (C) |
| Emitor (E) semua transistor | − (GND) |

Tambahkan resistor 1 kΩ di tiap basis agar transistor aman kalau dua kabel bersentuhan langsung. Resistor ini tidak digambar di video.

### Tandon ESP32 (`kode/tandon_esp32/`)

| Bagian | Pin ESP32 |
|---|---|
| Ultrasonik VCC / GND | 5V / GND |
| Ultrasonik TRIG | G5 |
| Ultrasonik ECHO | G18, lewat pembagi 1 kΩ : 2 kΩ (5 V → 3,3 V) |
| LED hijau / biru / kuning / merah | G25 / G26 / G27 / G33, masing-masing lewat 220 Ω |
| Relai pompa IN | G23 |
| Sensor aliran YF-S201 | G19. VCC ke 5V, dan sinyalnya juga lewat pembagi 1 kΩ : 2 kΩ |

- Untuk tandon, pilih sensor ultrasonik kedap air (JSN-SR04T atau sejenis). Pasang minimal 25 cm di atas batas penuh karena jarak yang terlalu dekat tidak terbaca.
- Pompa mati pada 95% dan menyala lagi pada 40%. Kalau sensor gagal membaca tiga kali, pompa dimatikan.
- Buka alamat IP yang muncul di Serial Monitor dari HP di jaringan WiFi yang sama.
- Halaman contoh menampilkan isi tandon, pompa, pemakaian, dan liter per santri. Grafik 7 hari dan pesan "kamar mandi 3" di video adalah gambaran pengembangan dan belum ada di kode.
- Kedua kode sudah diuji logikanya dengan simulasi, tetapi **belum dicoba di alat sungguhan**.

## Keselamatan
- **Jalur PLN 220 V (saklar pelampung dan relai pompa) hanya boleh dipasang oleh teknisi atau orang dewasa yang paham kelistrikan.** Matikan MCB, pakai kotak kedap air, pembumian, dan pengaman arus bocor (ELCB/RCBO).
- Pompa air biasanya butuh relai atau kontaktor yang sesuai arus startnya. Modul relai kecil sering tidak cukup.
- Kabel LED di dalam air hanya untuk 5 V dari baterai atau adaptor, jangan pernah PLN. Untuk air minum, pakai batang stainless atau langsung sensor ultrasonik.

## Sumber
- QS. Al-Mulk [67]: 30, terjemah Kemenag: https://www.liputan6.com/quran/al-mulk/30. Cocokkan lagi di https://quran.kemenag.go.id sebelum tayang.
- Wudu dengan satu mud: HR. Bukhari no. 201 dan Muslim no. 325. Satu mud kira-kira 0,6–0,75 liter, tergantung pendapat.

## Kredit produksi
- Narasi, musik, dan efek suara: ElevenLabs
- Animasi: template Santri Fisika (`template/`)

## Membuat ulang video
```bash
cd template && npm install && cd ../air-asrama
python3 prep_vo.py             # potong narasi, waktu tiap kata, gerak mulut
node render.mjs all 4          # sekitar 2,5 menit dengan 4 proses
python3 mix.py                 # narasi + musik + efek
bash gabung.sh                 # hasil/air-asrama-santrifisika.mp4
node render.mjs sampul hasil/sampul.png
```
