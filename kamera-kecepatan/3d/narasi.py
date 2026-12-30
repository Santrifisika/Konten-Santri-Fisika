"""Susun narasi dan garis waktu video. pakai: narasi.py FOLDER_KELUAR
Keluaran: FOLDER/vo.f32 (48 kHz mono) dan ../audio/waktu.json {T: awal adegan, C: isyarat, kata: [kata, awal, akhir], mulut: bentuk mulut tiap 1/15 detik}.
Letak tiap huruf di rekaman ada di ../audio/huruf.json (dari selaras_huruf.py); tepi potongan dan bentuk mulut dihitung dari situ.
Semua gerak di video.py dan semua efek di suara.py membaca waktu.json, jadi gambar selalu mengikuti kata."""
import json, os, re, subprocess, sys
import numpy as np
SR = 48000; AU = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio')
def muat(n): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{AU}/{n}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
def tempo(x, k): return x if k == 1 else np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={k}', '-f', 'f32le', '-'], input=x.tobytes(), capture_output=True, check=True).stdout, np.float32).copy()
K1 = 1.17   # tempo narasi utama
# (isyarat, jeda sebelum, awal, akhir di rekaman, teks). Awal/akhir = tepi jeda hening, urutannya sudah dicek dengan pengenal suara per potongan.
UTAMA = [('#rakit', .42, None, None, ''), ('yuk', 0, 3.95, 4.95, 'Yuk, rakit alatnya!'), ('pertama', .22, 5.45, 6.76, 'Pertama, breadboard.'), ('lalu', .2, 7.06, 7.51, 'Lalu'), ('esp', .06, 7.64, 8.90, 'ESP tiga puluh dua,'), ('otak', .12, 9.12, 10.53, 'otak sekaligus kameranya.'),
    ('lcd', .2, 10.82, 11.68, 'Layar LCD,'), ('laju', .08, 11.80, 12.99, 'buat menampilkan laju.'), ('sensor', .2, 13.24, 14.54, 'Dua sensor ultrasonik.'), ('kecil', .22, 14.92, 16.38, 'Resistor dan kapasitor.'), ('baterai', .22, 16.64, 17.37, 'Dua baterai,'), ('volt7', .08, 17.47, 18.55, 'tujuh koma empat volt.'),
    ('stepdown', .2, 18.87, 21.08, 'Step-down menurunkannya jadi lima volt.'), ('kabel', .22, 21.41, 22.46, 'Tinggal sambung kabelnya:'), ('daya', .14, 22.62, 23.19, 'daya,'), ('klcd', .46, 23.34, 23.87, 'layar,'), ('ks1', .48, 23.98, 24.79, 'sensor satu,'), ('ks2', .36, 24.83, 25.56, 'sensor dua.'),
    ('#kode', .45, None, None, ''), ('program', .1, 25.80, 27.03, 'Sekarang programnya!'), ('pin', .3, 27.28, 27.99, 'Atur pin-nya.'), ('gema', .75, 28.20, 29.88, 'Gema bunyi diubah jadi jarak.'), ('hitung', .5, 30.19, 31.01, 'Hitung lajunya.'), ('kalau', .62, 31.19, 31.69, 'Kalau ngebut,'), ('ambil', .1, 31.92, 32.72, 'ambil foto!'),
    ('unggah', .5, 32.90, 33.39, 'Upload...'), ('siap', 2.15, 33.75, 34.36, 'Alat siap!'),
    ('#kuning', .5, None, None, ''), ('pertamalewat', .15, 34.80, 35.74, 'Mobil pertama lewat.'), ('satu', .22, 36.12, 36.79, 'Sensor satu,'), ('mulai', .08, 36.92, 37.31, 'mulai!'), ('dua', .39, 37.60, 38.64, 'Sensor dua, stop!'), ('tujuhdua', .3, 39.00, 40.32, 'Nol koma tujuh dua detik,'), ('berarti', .1, 40.45, 42.70, 'berarti >kmj25 dua puluh lima kilometer per jam.'), ('batas', .25, 42.93, 44.75, 'Batasnya tiga puluh, jadi aman.'),
    ('#merah', .35, None, None, ''), ('nah', .1, 44.95, 46.07, 'Nah, yang ini ngebut!'), ('cuma', .85, 46.35, 47.63, 'Cuma nol koma tiga detik,'), ('kmj60', .18, 47.88, 49.46, 'enam puluh kilometer per jam!'), ('foto', .3, 49.63, 53.22, 'Fotonya bisa dibuka di >hp HP lewat WiFi, dan pelatnya terbaca!'),
    ('#rumus', .5, None, None, ''), ('darimana', .15, 53.41, 54.88, 'Dari mana alat tahu lajunya?'), ('rumusnya', .22, 55.10, 56.15, 'Rumusnya gampang:'), ('lajusama', .1, 56.26, 57.66, 'laju sama dengan jarak'), ('dibagi', .06, 57.76, 58.54, 'dibagi waktu.'), ('jarak', .22, 58.70, 60.46, 'Jarak dua sensor, lima meter.'),
    ('waktunya', .2, 60.64, 62.29, 'Waktunya, nol koma tiga detik.'), ('hasil', .22, 62.58, 63.21, 'Hasilnya,'), ('ms', .08, 63.30, 65.13, 'enam belas koma tujuh meter per detik.'), ('kali', .24, 65.42, 68.67, 'Kali tiga koma enam, jadi enam puluh kilometer per jam!')]
# blok dari rekaman kedua: (adegan, jeda, kata pertama, kata terakhir (indeks), tempo)
KA = json.load(open(f'{AU}/kata-ayat-hadis.json')); KB = json.load(open(f'{AU}/kata-buka.json')); ix = lambda w, n=0: [i for i, k in enumerate(KA) if k[0] == w][n]
AYAT = [('#ayat', .55, 0, ix('belas.'), 1.04), ('#hadis', .55, ix('Saat'), ix('Bukhari.'), 1.04), ('jalan', .4, ix('Di'), ix('ngebut!'), 1.08), ('#tutup', .5, ix('Jangan'), ix('Pencipta.'), 1.08)]
EKOR = 1.7
# bentuk mulut (urutan = MULUT di anim_maskot.py): 0 senyum tutup, 1 M/B/P, 2 konsonan, 3 I, 4 A, 5 A keras, 6 O, 7 U/W, 8 F/V, 9 E, 10 senyum buka
VIS = dict(a=4, i=3, y=3, e=9, o=6, u=7, w=7, m=1, b=1, p=1, f=8, v=8)
def tepi(x, a, b, sblm, ssdh):
    """perlebar potongan sampai suaranya benar-benar habis, tanpa menyentuh huruf tetangga"""
    r = lambda t: np.sqrt((x[int(t*SR):int((t+.01)*SR)]**2).mean()+1e-12) > .006
    while a-.01 > sblm+.03 and r(a-.01): a -= .01
    while b+.01 < min(ssdh-.05, len(x)/SR) and r(b): b += .01
    return a, b
def main(out):
    P = []; T = dict(kait=0.0); C = {}; kata = []; t = .12
    HR = json.load(open(f'{AU}/huruf.json'))
    def taruh(nm, x, i, n, k):
        """letakkan kata ke-i sampai i+n-1 dari rekaman nm di t dengan tempo k"""
        nonlocal t
        H = HR[nm]; a, b = H[i][1][0][1], H[i+n-1][1][-1][2]; a, b = tepi(x, a, b, H[i-1][1][-1][2] if i else 0, H[i+n][1][0][1] if i+n < len(H) else 1e9); p0, p1 = max(0, a-.02), min(len(x)/SR, b+.03); z = x[int(p0*SR):int(p1*SR)].copy(); m = int(.02*SR); z[:m] *= np.linspace(0, 1, m); z[-m:] *= np.linspace(1, 0, m); z = tempo(z, k); P.append((t-(a-p0)/k, z)); f = lambda s: round(t+(s-a)/k, 3)
        for w, h in H[i:i+n]: kata.append([w, f(h[0][1]), f(h[-1][2]), [[c, f(s)] for c, s, *_ in h]])
        t += (b-a)/k
    taruh('narasi-buka', muat('narasi-buka'), 0, len(KB), 1.08); C['langsung'] = kata[[k[0] for k in kata].index('langsung')][1]
    x = muat('narasi-utama'); n0 = 0
    for id_, j, a, b, teks in UTAMA:
        t += j
        if id_[0] == '#': T[id_[1:]] = round(t*30)/30; continue
        C[id_] = round(t, 3); ws = [w for w in teks.split() if w[0] != '>']; assert [w for w, _ in HR['narasi-utama'][n0:n0+len(ws)]] == ws, ws; taruh('narasi-utama', x, n0, len(ws), K1); C[id_+'_'] = round(t, 3)
        for q, w in enumerate(teks.split()):
            if w[0] == '>': C[w[1:]] = kata[len(kata)-len(ws)+q][1]; C[w[1:]+'_'] = round(t, 3)
        n0 += len(ws)
    y = muat('narasi-ayat-hadis')
    for id_, j, i, k, tp in AYAT:
        t += j
        if id_[0] == '#': T[id_[1:]] = round(t*30)/30; t += .35
        C[id_.strip('#')+'0'] = round(t, 3); m0 = len(kata); taruh('narasi-ayat-hadis', y, i, k+1-i, tp)
        for w, s, *_ in kata[m0:]: C.setdefault(id_.strip('#')+':'+w.strip('.,:!?'), s)
    T['akhir'] = round((t+EKOR)*30)/30; N = int(T['akhir']*SR); vo = np.zeros(N+SR, np.float32)
    for s, z in P: i = int(s*SR); vo[i:i+len(z)] += z
    vo = vo[:N]; vo.tofile(f'{out}/vo.f32')
    # mulut: tiap huruf punya bentuk sendiri; M/B/P dan F/V selalu ditampilkan karena paling terlihat
    h = SR//60; e = np.sqrt((vo[:N//h*h].reshape(-1, h)**2).mean(1)); e = np.convolve(e, [.25, .5, .25], 'same'); e /= np.percentile(e[e > .01], 85); keras = lambda s: e[min(len(e)-1, max(0, int(s*60)))]
    SG = []; HF = [(c, s) for w in kata for c, s in w[3]]; AK = [w[2] for w in kata for _ in w[3]]
    for i, (c, s) in enumerate(HF): u = HF[i+1][1] if i+1 < len(HF) else s+.2; SG.append((c, s-.03, min(u-.03, max(AK[i], s+.05)+.07)))
    n = int(T['akhir']*15)+2; M = [0]*n
    for c, a, b in SG:                                                       # vokal dan konsonan biasa: huruf yang sedang berbunyi
        for i in range(max(0, int(a*15-.5)), min(n, int(b*15)+2)):
            if a <= (i+.5)/15 < b: v = VIS.get(c, 2); M[i] = 5 if v == 4 and keras((i+.5)/15) > .95 else v
    for c, a, b in SG:                                                       # vokal singkat yang terlewat oleh kisi 15 per detik
        i = int((a+b)/2*15); v = VIS.get(c, 2)
        if c in 'aiueo' and i < n and M[i] == 2: M[i] = v
    for c, a, b in SG:
        i = int((a+min(b, a+.08))/2*15)
        if VIS.get(c) in (1, 8) and i < n: M[i] = VIS[c]
    json.dump(dict(depan=1.3, T=T, C=C, kata=[w[:3] for w in kata], huruf=[w[3] for w in kata], mulut=M), open(f'{AU}/waktu.json', 'w'), ensure_ascii=False, indent=0)
    print({k: round(v, 2) for k, v in T.items()}); print('mulut', np.bincount(M), 'kata', len(kata))
if __name__ == '__main__': main(sys.argv[1])
