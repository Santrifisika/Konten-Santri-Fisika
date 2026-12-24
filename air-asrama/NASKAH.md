# Air Asrama Habis Lagi?! Ditolong Botol Bekas!

Video 9:16 (1080×1920, 30 fps), 2 menit 59 detik, brand @santrifisika.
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
| 0:17 | Botol penjaga bak | Mulai dari bak mandi. Luber semalaman. Kasih penjaga yang nggak pernah tidur: botol bekas! Tempel tutupnya ke gagang keran putar. Air surut, botol menggantung, keran terbuka. Air naik, botol terangkat gaya apung, sambil memutar gagangnya. Begitu botol rebah sejajar air, keran tertutup rapat! Tiga newton dikali lengan dua belas senti, itulah momen gaya. Air dipakai, botol turun, keran terbuka lagi. Tanpa listrik! |
| 0:39 | Otovalv | Eh, besoknya botolnya hilang. Dipakai bekal minum! Ya sudah, pasang yang jadi: otovalv. Air masuk, karet terdorong turun, keran terbuka. Sedikit air merembes lewat lubang jarum, lalu keluar lewat lubang bawah. Begitu pelampung naik, lubang bawah tersumbat, air terjebak. Tekanannya sama, tapi luas di bawah lebih besar, jadi karet terdorong naik. Jadi, yang nutup keran... ya airnya sendiri! |
| 1:01 | Keran wudu | Bak aman, pindah ke tempat wudu. Kerannya ngocor, orangnya ngobrol! Ganti keran sensor. LED inframerah menembakkan cahaya yang nggak kelihatan mata. Ada tangan, cahayanya memantul ke fotodioda, jadi sinyal listrik. Relai menyambung, pompa nyala. Tangan pergi, air berhenti. Rasulullah saja berwudu cukup satu mud, nggak sampai satu liter! |
| 1:21 | Saklar pelampung | Bawah sudah hemat, eh, malah hujan dari atap! Pompanya lupa dimatikan. Pasang saklar pelampung: dua pemberat di satu tali. Tandon kosong, dua-duanya menarik saklar, pompa nyala. Air naik, yang bawah mengapung, yang atas masih menarik: tetap nyala. Begitu yang atas ikut mengapung, tali kendur, pegas menang. KLIK! Pompa mati. Nyala lagi nanti, kalau air turun sampai pemberat bawah. Jadi pompanya nggak kedap-kedip kayak lampu disko! |
| 1:44 | Lampu isi tandon | Tapi, tandonnya nggak tembus pandang. Tiap jam ada yang manjat cuma buat ngintip! Sini, kasih lampu. Air sumur mengandung ion, jadi bisa menghantarkan arus. Kabel positif di dasar, empat kabel lain beda ketinggian. Begitu air menyentuh kabel, arus mikroampere masuk ke basis transistor, lalu transistor membuka jalan buat arus ratusan kali lebih besar. LED-nya nyala! Merah, kuning, biru, hijau... penuh! |
| 2:05 | Ultrasonik + ESP32 | Tapi kabel di dalam air lama-lama karatan. Ya sudah, ukur air tanpa nyentuh air! Sensor ultrasonik menembakkan bunyi, lalu menunggu gemanya. Jaraknya: cepat rambat bunyi kali waktu, dibagi dua, karena bunyinya pulang pergi. ESP tiga puluh dua menghitung isi tandon, menyalakan LED, dan mematikan pompa lewat relai. Ditambah sensor aliran, semuanya tampil di HP kamu. Hari ini enam ribu liter, buat seratus santri, jadi enam puluh liter per orang. Ketahuan deh, siapa yang mandinya sambil konser! |
| 2:33 | Berhasil | Selamat! Kamu berhasil bikin asrama anti kehabisan air! Antre lancar, ayamnya pun wangi. |
| 2:38 | Ayat | Tapi ingat, alat kita cuma mengatur. Yang mendatangkan air itu Allah. (terjemah QS. Al-Mulk [67]: 30) |
| 2:52 | Penutup | Hemat air itu tanda syukur. Follow Santri Fisika, belajar fisika, makin dekat dengan Sang Pencipta! |

## Penjelasan fisika

Semua angka di video adalah **contoh hitungan**, bukan hasil pengukuran.

### 1. Botol penutup keran
- Tutup botol ditempel kuat pada gagang keran putar seperempat putaran. Botol dan gagang berputar bersama.
- **Air surut:** botol menggantung, lubang di dalam keran searah pipa, air mengalir.
- **Air naik:** gaya apung mengangkat botol, gagang ikut berputar. **Saat botol rebah sejajar air**, lubangnya melintang dan keran tertutup.
- Botol 600 mL tercelup setengah memindahkan 0,3 L air: F = ρ·g·V = 1000 × 10 × 0,0003 = **3 N**.
- Jarak poros gagang ke tengah botol 12 cm, jadi momen gaya τ = F × l = 3 N × 12 cm = **36 N·cm** (0,36 N·m). Nilainya terbesar tepat saat botol rebah, karena gaya tegak lurus dengan lengan.
- Kalau keran agak seret, air naik sedikit lagi. Botol makin tercelup, gaya apungnya bisa mendekati 6 N.
- Pilih keran yang ringan diputar dan pastikan arah putarnya benar: menggantung = terbuka, rebah = tertutup. Beri ruang supaya botol tidak menyentuh dinding bak.

### 2. Otovalv (keran pelampung bermembran)
- **Terbuka:** air masuk dari atas menekan karet (membran) turun, lalu mengalir ke lubang keluar. Sedikit air merembes lewat lubang jarum ke ruang bawah karet, tetapi langsung keluar lewat lubang bawah, jadi tekanan di bawah tetap rendah.
- **Menutup:** air bak naik, pelampung mengangkat tuas, dan karet kecil di tuas menyumbat lubang bawah. Air terjebak di bawah karet sampai tekanannya sama dengan di atas.
- Tekanan sama, luas berbeda. Contoh 50 kPa: atas 5 cm² → **25 N**, bawah 8 cm² → **40 N**. Bagian tengah atas tidak ikut ditekan karena berada tepat di lubang keluar. Selisih 15 N, dibantu pegas, mendorong karet naik menutup lubang keluar.
- **Terbuka lagi:** air bak turun, pelampung turun, lubang bawah terbuka, tekanan di bawah karet hilang.
- Lubang jarum harus lebih kecil daripada lubang bawah. Kalau tersumbat kotoran, keran tidak bisa menutup, jadi bersihkan saringannya secara berkala.
- Gambar di video mengikuti gambar potongan yang dilampirkan. Ukuran dan luasnya hanya contoh.

### 3. Keran sensor
- LED inframerah modul memancarkan cahaya sekitar 940 nm. Mata manusia hanya sampai sekitar 750 nm.
- Pantulan dari tangan mengenai fotodioda. Komparator LM393 di modul sensor mengubahnya menjadi sinyal LOW di pin OUT.
- OUT langsung masuk ke pin IN relai. Kumparan menarik kontak, COM tersambung ke NO, dan pompa menyala. Tidak perlu Arduino atau program.
- Tangan pergi, OUT kembali HIGH, kontak lepas, dan air berhenti.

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

### Keran sensor wudu (tanpa mikrokontroler)
Bahan: 1 modul sensor inframerah LM393, 1 modul relai 5 V **low level trigger**, 1 pompa air mini 5 V, selang, dan adaptor 5 V minimal 2 A.

| Dari | Ke |
|---|---|
| Adaptor +5 V | VCC sensor, VCC relai, dan COM relai |
| Adaptor − (GND) | GND sensor, GND relai, dan − pompa |
| OUT sensor | IN relai |
| NO relai | + pompa |

- **Pilih relai low level trigger.** Sensor memberi sinyal LOW saat ada tangan. Dengan relai high level trigger, pompa justru menyala saat tidak ada tangan.
- Putar trimpot di sensor sampai lampunya menyala pada jarak tangan sekitar 5–10 cm.
- Lindungi sensor dan relai dari cipratan air, dan jauhkan sensor dari sinar matahari langsung karena mengandung inframerah.
- `kode/wudu_uno/` hanya pilihan lanjutan dengan Arduino, misalnya untuk membatasi lama air menyala. Tidak dipakai di video.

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
node render.mjs all 4          # sekitar 3 menit dengan 4 proses
python3 mix.py                 # narasi + musik + efek
bash gabung.sh                 # hasil/air-asrama-santrifisika.mp4
node render.mjs sampul hasil/sampul.png
```
