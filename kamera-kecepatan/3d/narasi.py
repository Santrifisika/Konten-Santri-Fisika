"""Susun narasi dan garis waktu video. pakai: narasi.py FOLDER_KELUAR
Keluaran: FOLDER/vo.f32 (48 kHz mono) dan ../audio/waktu.json {T: awal adegan, C: isyarat, kata: [kata, awal, akhir], mulut: bentuk mulut 0-4 tiap 1/15 detik}.
Semua gerak di video.py dan semua efek di suara.py membaca waktu.json, jadi gambar selalu mengikuti kata."""
import json, os, re, subprocess, sys
import numpy as np
SR = 48000; AU = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio')
def muat(n): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{AU}/{n}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
def tempo(x, k): return x if k == 1 else np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={k}', '-f', 'f32le', '-'], input=x.tobytes(), capture_output=True, check=True).stdout, np.float32).copy()
SUKU = {'esp': 3, 'lcd': 3, 'hp': 2, 'wifi': 2, 'step-down': 2, 'breadboard': 2, 'upload': 2}
def suku(w): k = re.sub(r'[^a-z-]', '', w.lower()); return SUKU.get(k) or max(1, len(re.findall('[aiueo]', k)))
K1 = 1.17   # tempo narasi utama
# (isyarat, jeda sebelum, awal, akhir di rekaman, teks). Awal/akhir = tepi jeda hening, urutannya sudah dicek dengan pengenal suara per potongan.
UTAMA = [('#rakit', .42, None, None, ''), ('yuk', 0, 3.95, 4.95, 'Yuk, rakit alatnya!'), ('pertama', .22, 5.45, 6.76, 'Pertama, breadboard.'), ('lalu', .2, 7.06, 7.51, 'Lalu'), ('esp', .06, 7.64, 8.90, 'ESP tiga puluh dua,'), ('otak', .12, 9.12, 10.53, 'otak sekaligus kameranya.'),
    ('lcd', .2, 10.82, 11.68, 'Layar LCD,'), ('laju', .08, 11.80, 12.99, 'buat menampilkan laju.'), ('sensor', .2, 13.24, 14.54, 'Dua sensor ultrasonik.'), ('kecil', .22, 14.92, 16.38, 'Resistor dan kapasitor.'), ('baterai', .22, 16.64, 17.37, 'Dua baterai,'), ('volt7', .08, 17.47, 18.55, 'tujuh koma empat volt.'),
    ('stepdown', .2, 18.87, 21.08, 'Step-down menurunkannya jadi lima volt.'), ('kabel', .22, 21.41, 22.46, 'Tinggal sambung kabelnya:'), ('daya', .14, 22.62, 23.19, 'daya,'), ('klcd', .46, 23.34, 23.87, 'layar,'), ('ks1', .48, 23.98, 24.46, 'sensor satu,'), ('ks2', .5, 24.55, 25.51, 'sensor dua.'),
    ('#kode', .45, None, None, ''), ('program', .1, 25.80, 27.03, 'Sekarang programnya!'), ('pin', .3, 27.28, 27.99, 'Atur pin-nya.'), ('gema', .75, 28.20, 29.88, 'Gema bunyi diubah jadi jarak.'), ('hitung', .5, 30.19, 31.01, 'Hitung lajunya.'), ('kalau', .62, 31.19, 31.69, 'Kalau ngebut,'), ('ambil', .1, 31.92, 32.72, 'ambil foto!'),
    ('unggah', .5, 32.90, 33.39, 'Upload...'), ('siap', 2.15, 33.75, 34.36, 'Alat siap!'),
    ('#kuning', .5, None, None, ''), ('pertamalewat', .15, 34.80, 35.74, 'Mobil pertama lewat.'), ('satu', .22, 36.12, 36.79, 'Sensor satu,'), ('mulai', .08, 36.92, 37.31, 'mulai!'), ('dua', .39, 37.60, 38.64, 'Sensor dua, stop!'), ('tujuhdua', .3, 39.00, 40.32, 'Nol koma tujuh dua detik,'), ('berarti', .1, 40.45, 40.76, 'berarti'),
    ('kmj25', .05, 40.87, 42.70, 'dua puluh lima kilometer per jam.'), ('batas', .25, 42.93, 44.75, 'Batasnya tiga puluh, jadi aman.'),
    ('#merah', .35, None, None, ''), ('nah', .1, 44.95, 46.07, 'Nah, yang ini ngebut!'), ('cuma', .85, 46.35, 47.63, 'Cuma nol koma tiga detik,'), ('kmj60', .18, 47.88, 49.46, 'enam puluh kilometer per jam!'), ('foto', .3, 49.63, 50.90, 'Fotonya bisa dibuka di'), ('hp', .04, 51.00, 53.22, 'HP lewat WiFi, dan pelatnya terbaca!'),
    ('#rumus', .5, None, None, ''), ('darimana', .15, 53.41, 54.88, 'Dari mana alat tahu lajunya?'), ('rumusnya', .22, 55.10, 56.15, 'Rumusnya gampang:'), ('lajusama', .1, 56.26, 57.66, 'laju sama dengan jarak'), ('dibagi', .06, 57.76, 58.54, 'dibagi waktu.'), ('jarak', .22, 58.70, 60.46, 'Jarak dua sensor, lima meter.'),
    ('waktunya', .2, 60.64, 62.29, 'Waktunya, nol koma tiga detik.'), ('hasil', .22, 62.58, 63.21, 'Hasilnya,'), ('ms', .08, 63.30, 65.13, 'enam belas koma tujuh meter per detik.'), ('kali', .24, 65.42, 68.67, 'Kali tiga koma enam, jadi enam puluh kilometer per jam!')]
# blok dari rekaman kedua: (adegan, jeda, kata pertama, kata terakhir (indeks), tempo)
KA = json.load(open(f'{AU}/kata-ayat-hadis.json')); KB = json.load(open(f'{AU}/kata-buka.json')); ix = lambda w, n=0: [i for i, k in enumerate(KA) if k[0] == w][n]
AYAT = [('#ayat', .55, 0, ix('belas.'), 1.04), ('#hadis', .55, ix('Saat'), ix('Bukhari.'), 1.04), ('jalan', .4, ix('Di'), ix('ngebut!'), 1.08), ('#tutup', .5, ix('Jangan'), ix('Pencipta.'), 1.08)]
EKOR = 1.7
VIS = dict(a=3, e=2, i=1, o=3, u=2, m=0, b=0, p=0, f=1, v=1)
def main(out):
    P = []; T = dict(kait=0.0); C = {}; kata = []; t = .12
    def taruh(x, a, b, k, W):
        """potong x[a:b], ubah tempo, letakkan di t; W = [kata, awal, akhir] waktu rekaman"""
        nonlocal t
        p0, p1 = max(0, a-.03), min(len(x)/SR, b+.09); z = x[int(p0*SR):int(p1*SR)].copy(); n = int(.012*SR); z[:n] *= np.linspace(0, 1, n); m = int(.06*SR); z[-m:] *= np.linspace(1, 0, m); z = tempo(z, k); P.append((t-(a-p0)/k, z))
        for w, s, e in W: kata.append([w, round(t+(s-a)/k, 3), round(t+(e-a)/k, 3)])
        t += (b-a)/k
    kb = 1.08; taruh(muat('narasi-buka'), KB[0][1], KB[-1][2], kb, KB); C['langsung'] = kata[[k[0] for k in kata].index('langsung')][1]
    x = muat('narasi-utama')
    for id_, j, a, b, teks in UTAMA:
        t += j
        if id_[0] == '#': T[id_[1:]] = round(t*30)/30; continue
        C[id_] = round(t, 3); ws = teks.split(); q = np.concatenate([[0], np.cumsum([suku(w) for w in ws])]); q = a+(b-a)*q/q[-1]; taruh(x, a, b, K1, [[w, q[i], q[i+1]] for i, w in enumerate(ws)]); C[id_+'_'] = round(t, 3)
    y = muat('narasi-ayat-hadis')
    for id_, j, i, k, tp in AYAT:
        t += j
        if id_[0] == '#': T[id_[1:]] = round(t*30)/30; t += .35
        C[id_.strip('#')+'0'] = round(t, 3); n0 = len(kata); taruh(y, KA[i][1], KA[k][2], tp, KA[i:k+1])
        for w, s, e in kata[n0:]: C.setdefault(id_.strip('#')+':'+w.strip('.,:!?'), s)
    T['akhir'] = round((t+EKOR)*30)/30; N = int(T['akhir']*SR); vo = np.zeros(N+SR, np.float32)
    for s, z in P: i = int(s*SR); vo[i:i+len(z)] += z
    vo = vo[:N]; vo.tofile(f'{out}/vo.f32')
    # mulut: huruf menentukan bentuk, kerasnya suara menentukan besar bukaan
    h = SR//60; e = np.sqrt((vo[:N//h*h].reshape(-1, h)**2).mean(1)); e = np.convolve(e, [.25, .5, .25], 'same'); e /= np.percentile(e[e > .01], 85); M = []
    for i in range(int(T['akhir']*15)+2):
        s = (i+.5)/15; j = min(len(e)-1, int(s*60)); k = max(e[max(0, j-1):j+2]); w = next((w for w in kata if w[1]-.02 <= s < w[2]+.04), None)
        if w is None or k < .10: M.append(0); continue
        hr = re.sub('[^a-z]', '', w[0].lower()) or 'a'; b = np.cumsum([1.5 if c in 'aiueo' else .7 for c in hr]); u = np.clip((s-w[1])/(w[2]-w[1]), 0, .999)*b[-1]; c = hr[int(np.searchsorted(b, u, side='right'))]; v = VIS.get(c, 1)
        if c == 'a' and k > .85: v = 4
        if k < .3: v = min(v, 1)
        M.append(int(v))
    json.dump(dict(T=T, C=C, kata=kata, mulut=M), open(f'{AU}/waktu.json', 'w'), ensure_ascii=False, indent=0)
    print({k: round(v, 2) for k, v in T.items()}); print('mulut', np.bincount(M), 'kata', len(kata))
if __name__ == '__main__': main(sys.argv[1])
