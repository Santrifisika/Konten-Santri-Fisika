# TV-nya Bisa NGAMBEK! Gara-gara Ucup Nonton 0 cm

Video 9:16 (1080×1920, 30 fps), 1 menit 29 detik, brand @santrifisika.
Berkas: `hasil/tv-ngambek-santrifisika.mp4`, sampul `hasil/sampul.png`.

## Judul dan caption

**Judul:** TV-nya Bisa NGAMBEK! 😤📺
**Alternatif:** Nonton TV 0 cm, Hidungnya Offside! / Sensor vs Ninja Sarung, Siapa Menang?

**Caption:**
> Ucup kalau nonton TV jaraknya NOL senti. Disuruh mundur, mundurnya satu ubin 🙃
> Ya sudah, TV-nya saya ajari NGAMBEK! Pakai inframerah, eh datang ninja. Pakai ultrasonik, eh ayam lewat 🐔
> Alat memang bisa diakali. Tapi ada satu "sensor" yang nggak bisa 🤍
> Siapa di rumahmu yang nontonnya kayak Ucup? Tag orangnya! 👇

**Hashtag:** #santrifisika #fisika #belajarfisika #arduino #pesantren

## Narasi

| Waktu | Adegan | Narasi |
|---|---|---|
| 0:00 | Hidung nempel di kaca | Ini Ucup. Kalau nonton TV, jaraknya NOL senti! Hidungnya saja sudah offside! Disuruh mundur... **[Ucup: Udah mundur, Kak!]** Satu ubin. Lima detik kemudian, maju dua ubin. |
| 0:11 | TV diajari ngambek | Ya sudah, TV-nya saya ajari NGAMBEK! LED inframerah menembakkan cahaya yang nggak kelihatan mata. Ada wajah terlalu dekat, cahayanya memantul ke fotodioda. Relai... KLIK! Arusnya putus, TV-nya ngambek! Ucup mundur, TV-nya senyum lagi. |
| 0:24 | Ninja sarung | Beres? Belum. Besoknya, datang ninja. Sarung hitam, dari kepala sampai kaki. TV-nya diam saja! Kain hitamnya menyerap inframerah. Nggak ada pantulan, **[Ucup: Nggak ada orang...]** |
| 0:34 | Ultrasonik | Oke. Cahaya bisa ditipu warna. Tapi bunyi nggak peduli kamu pakai baju apa! Pasang ultrasonik. Tembakkan bunyi, tunggu gemanya. Jarak sama dengan cepat rambat kali waktu, dibagi dua, karena bunyinya pulang pergi. Ketahuan! Lima puluh senti. |
| 0:47 | Ayam lewat | Eh, pas mau GOL... ayam lewat. KLIK! Satu asrama ikut ngambek! Arduino-nya saya ajari sabar. Harus dekat lima detik berturut-turut, baru mati. Ayam? Lolos. Ucup? Maju empat detik, mundur sedetik. Malah jadi senam! |
| 1:01 | Pindah ke HP | Akhirnya dia menyerah. Duduk manis, jauh dari TV. Sambil main HP... lima senti. **[Ucup: Kan udah jauh dari TV, Kak!]** |
| 1:10 | Ayat dan hadis | Alat memang bisa diakali. Sensor paling canggih itu, dipasang di hati. Tidakkah dia mengetahui, bahwa sesungguhnya Allah melihat? Dan kata Rasulullah, matamu punya hak atasmu. |
| 1:22 | Penutup | Jadi, sama layar, jaga jarak. Sama Sang Pencipta, makin dekat! Follow Santri Fisika, ya! |

## Dalil

**QS. Al-'Alaq [96]: 14** (di layar dan dibacakan terjemahnya)
> أَلَمۡ يَعۡلَم بِأَنَّ ٱللَّهَ يَرَىٰ
> "Tidakkah dia mengetahui bahwa sesungguhnya Allah melihat (segala perbuatannya)?"

Ayat ini turun sebagai teguran keras bagi orang yang melarang Nabi ﷺ salat (Abu Jahal). Di video, yang diambil adalah pesan umumnya: Allah selalu melihat, jadi berbuat benar walaupun tidak ada yang mengawasi. Kalau ada yang bertanya di komentar, jelaskan konteks ini.

**HR. Bukhari no. 1975**, dari Abdullah bin Amr
> وَإِنَّ لِعَيْنِكَ عَلَيْكَ حَقًّا
> "Sesungguhnya matamu punya hak atasmu."

Potongan ini berasal dari nasihat Nabi ﷺ kepada Abdullah bin Amr yang berpuasa dan salat malam terus-menerus. Beliau mengingatkan bahwa badan, mata, istri, dan tamu juga punya hak. Terjemahan Inggris di sebagian situs tidak mencantumkan bagian "mata", padahal ada di teks Arabnya. Di video dipakai untuk pesan yang sejalan: jaga dan istirahatkan mata.

Teks Arab sudah dicocokkan dengan dua sumber data digital. **Cocokkan sekali lagi di https://quran.kemenag.go.id sebelum tayang.**

## Penjelasan fisika

Angka di video adalah **contoh hitungan**, bukan hasil pengukuran.

### 1. Sensor inframerah
- LED memancarkan inframerah. Wajah memantulkannya ke fotodioda, lalu komparator LM393 membuat pin OUT menjadi LOW.
- Jangkauan modul ini sekitar 2–30 cm dan diatur dengan trimpot.
- Permukaan hitam memantulkan lebih sedikit inframerah, jadi jarak deteksinya lebih pendek.
- **Tidak semua kain hitam menyerap inframerah.** Sebagian pewarna hitam justru memantulkannya. Coba dulu beberapa kain, ini bisa jadi percobaan yang seru.

### 2. Relai memutus arus
- Arus TV lewat kontak **COM–NC** yang tersambung saat relai diam, jadi TV menyala seperti biasa.
- OUT menjadi LOW, kumparan menarik kontak, NC lepas, arus putus, dan TV mati.
- "0 cm" di awal hanya bercanda. Sensor jarak umumnya tidak bisa membaca benda yang benar-benar menempel.

### 3. Ultrasonik
- s = v × t ÷ 2 = 340 m/s × 0,0029 s ÷ 2 ≈ **0,5 m**. Dibagi dua karena waktu yang terukur adalah waktu pulang pergi.
- Pantulan bunyi tidak bergantung warna. **Kain yang tebal dan lembut tetap bisa melemahkan gema**, jadi "nggak peduli baju apa" maksudnya soal warna.
- HC-SR04 membaca sekitar 2–400 cm dengan bunyi 40 kHz, di atas batas pendengaran manusia (sekitar 20 kHz).

### 4. Arduino yang sabar
- Aturannya: jarak kurang dari 60 cm selama **5 detik berturut-turut**, baru TV mati. Kalau sempat mundur, hitungan mulai lagi dari 0.
- Ayam hanya lewat sebentar, jadi lolos. Ucup maju 4 detik lalu mundur 1 detik, jadi lolos juga. Ini celah yang memang disengaja di cerita.
- Tantangan untuk penonton: ubah programnya supaya waktu dekat dijumlahkan, sehingga trik senam Ucup gagal.

### 5. Jarak ke layar
- Terlalu lama menatap layar dari dekat bisa membuat mata cepat lelah. Video ini tidak menyebut kerusakan permanen.

## Rangkaian

### Versi inframerah (tanpa mikrokontroler)
Bahan: modul sensor inframerah LM393, modul relai 5 V **low level trigger**, 4 baterai AA NiMH (4 × 1,2 V = 4,8 V), TV atau monitor kecil **12 V DC** beserta adaptornya.

| Dari | Ke |
|---|---|
| Baterai (+) | VCC sensor dan VCC relai |
| Baterai (−) | GND sensor dan GND relai |
| OUT sensor | IN relai |
| Adaptor 12 V (+) | COM relai |
| NC relai | TV (+) |
| Adaptor 12 V (−) | TV (−) |

### Versi ultrasonik (`kode/tv_ngambek/`)

| Dari | Ke |
|---|---|
| Arduino 5V | VCC HC-SR04 dan VCC relai |
| Arduino GND | GND HC-SR04, GND relai, adaptor (−) |
| Arduino D9 | TRIG |
| Arduino D10 | ECHO |
| Arduino D12 | IN relai |
| Adaptor 12 V (+) | VIN Arduino dan COM relai |
| NC relai | TV (+) |
| Adaptor 12 V (−) | TV (−) |

- Pastikan arus TV tidak melebihi kemampuan kontak relai dan adaptor.
- Kode sudah diuji logikanya dengan simulasi (dekat terus, ayam lewat, maju 4 detik mundur 1 detik, bacaan meleset, tanpa gema), tetapi **belum dicoba di alat sungguhan**.

## Keselamatan
- Rangkaian ini untuk TV atau monitor **12 V DC**. **Jangan memotong kabel TV 220 V.** Pekerjaan listrik PLN hanya untuk teknisi atau orang dewasa yang paham kelistrikan.
- Memutus daya mendadak berulang kali bisa mengganggu perangkat. Pakai monitor bekas untuk percobaan.
- Kalau meniru ninja sarung, pakai kain yang longgar, mudah dilepas, dan tidak menghalangi napas. Dampingi anak kecil.

## Sumber
- QS. Al-'Alaq [96]: 14: https://www.liputan6.com/quran/al-alaq/14 dan https://qurano.com/id/96-al-alaq/ayat-14/
- Tafsir QS. Al-'Alaq ayat 13–14: https://nu.or.id/tafsir/tafsir-surat-al-alaq-ayat-13-dan-14-berani-melarang-ibadah-CvPVt
- HR. Bukhari no. 1975 (bab hak badan dalam berpuasa): https://sunnah.com/bukhari:1975 dan https://hadithprophet.com/hadith-32792.html
- HC-SR04: https://www.sparkfun.com/ultrasonic-distance-sensor-hc-sr04.html dan https://randomnerdtutorials.com/complete-guide-for-ultrasonic-sensor-hc-sr04/
- Sensor inframerah: https://www.waveshare.com/infrared-proximity-sensor.htm dan https://docs.sunfounder.com/projects/zeus-car/en/latest/hardware/cpn_ir_obstacle_module.html

## Kredit produksi
- Narasi (suara Alqis), suara Ucup (Cempaka), musik, dan sebagian efek suara: ElevenLabs. Efek lainnya dibuat di `mix.py`.
- Animasi: template Santri Fisika (`template/`) dengan maskot versi 2.

## Membuat ulang video
```bash
cd template && npm install && cd ../tv-ngambek
python3 prep_vo.py             # potong narasi, waktu tiap kata, gerak mulut
node render.mjs all 4          # sekitar 3 menit dengan 4 proses
node render.mjs waktu          # waktu kejadian di gambar, dipakai mix.py
python3 mix.py                 # narasi + musik + efek
bash gabung.sh                 # hasil/tv-ngambek-santrifisika.mp4
node render.mjs sampul hasil/sampul.png
```
