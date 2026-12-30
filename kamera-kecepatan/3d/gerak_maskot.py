"""Koreografi maskot: tiap gerak tangan, kepala, dan mulut ditambatkan ke kata di waktu.json (15 gambar per detik).
pakai: gerak_maskot.py FOLDER -> jalan.json, rumus.json, ayat.json, tutup.json, sampul.json (dibaca anim_maskot.py)"""
import json, math, os, sys
W = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio', 'waktu.json'))); T, C, KATA, M = W['T'], W['C'], W['kata'], W['mulut']; FPS = 15
bersih = lambda k: k.strip('.,!?:').lower()
def w(kata, sejak): return next(a for k, a, _ in KATA if a >= sejak-.02 and bersih(k) == kata)
# sudut [bahu, siku, pergelangan] satu lengan
SN = ((4, 7, 0), (-18, 0, 0), (0, 0, 0)); JELAS = ((-16, 16, 0), (-86, 14, 0), (0, 0, 0)); ANGKAT = ((0, 30, 0), (0, 132, 0), (0, 0, 0)); STOP = ((-34, 30, 0), (0, 130, 0), (0, 0, 0)); DADA = ((-22, 10, 0), (-122, 0, -52), (0, 0, -70)); PELIPIS = ((-10, 112, 0), (0, 114, 0), (0, 0, 0))
BIBIR = ((-76, 0, 0), (-96, 0, -38), (10, 0, 0)); JAM = ((-34, 14, 0), (-24, 158, 0), (0, 0, 0)); TURUN = ((-14, 18, 0), (-62, 10, 0), (0, 0, 180)); TAHAN = ((-30, 16, 0), (-96, 0, 0), (0, 0, 180)); LEBAR = ((-8, 30, 0), (-66, 30, 0), (0, 0, 0)); JEMPOL = ((-18, 10, 0), (-98, 0, -10), (0, 0, -90))
ATAS = ((-6, 128, 0), (0, 16, 0), (0, 0, 0)); RAMBU = ((0, 104, 0), (0, 14, 0), (0, 0, 0)); LANGIT = ((-20, 150, 0), (0, 20, 0), (0, 0, 0)); BAWAH = ((-24, 34, 0), (-8, 6, 0), (0, 0, 0)); SAMPING = ((8, 80, 0), (0, 12, 0), (0, 0, 0)); KAGET = ((0, 60, 0), (0, 120, 0), (0, 0, 0)); AJAK = ((-30, 14, 0), (-112, 0, 0), (0, 0, 0)); TELINGA = ((-20, 100, 0), (-10, 100, 0), (0, 0, 60)); KARTU = ((-14, 96, 0), (0, 40, 0), (0, 0, 0)); HP = ((-20, 52, 0), (-10, 10, 0), (0, 0, 0))
D = lambda ka=SN, ba='santai', ki=SN, bi='santai', kp=(1, 8, 0), al=.15, g=(0, 4), goyang=0, geleng=0: dict(ka=ka, ba=ba, ki=ki, bi=bi, kp=kp, al=al, g=g, goyang=goyang, geleng=geleng)
SATU = lambda **k: D(ANGKAT, 'tunjuk', **k); DUA = lambda **k: D(ANGKAT, 'dua', **k)
KE_BAWAH = lambda **k: D(ki=BAWAH, bi='tunjuk', **{'kp': (9, 14, 2), 'g': (10, 10), **k}); KE_JALAN = lambda **k: D(ki=SAMPING, bi='tunjuk', **{'kp': (-1, 26, 0), 'g': (0, 12), 'al': .35, **k})
OKE = lambda **k: D(JEMPOL, 'jempol', **{'kp': (3, 5, 6), 'al': .5, **k})
def jalan():
    k, r, n, m = T['kait'], T['rakit'], T['kuning'], T['merah']; d = w('daya', r)
    return [(k, KE_JALAN(al=.6)), (w('hati-hati', k), SATU(kp=(4, 4, -4), al=-.35, goyang=1)), (C['langsung'], KE_BAWAH(al=.4)),
        (w('yuk', r), D(AJAK, 'buka', AJAK, 'buka', kp=(-2, 5, 4), al=.5)), (w('pertama', r), SATU()), (w('breadboard', r), KE_BAWAH()), (w('esp', r), KE_BAWAH(al=.4, kp=(6, 12, -3))), (w('otak', r), D(PELIPIS, 'tunjuk', kp=(0, 2, -6), al=.5)), (w('kameranya', r), KE_BAWAH()),
        (w('layar', r), KE_JALAN()), (w('menampilkan', r), D(JELAS, 'buka')), (w('dua', w('laju', r)), DUA()), (w('ultrasonik', r), KE_JALAN()), (w('resistor', r), KE_BAWAH()), (w('kapasitor', r), KE_BAWAH(kp=(7, 10, -3), al=.35)), (w('dua', w('kapasitor', r)), DUA()), (w('tujuh', C['baterai']), D(JELAS, 'buka')),
        (w('step-down', r), D(TAHAN, 'buka', TAHAN, 'buka', al=.3)), (w('menurunkannya', r)+.25, D(TURUN, 'buka', TURUN, 'buka', kp=(7, 6, 0))), (w('lima', r), D(STOP, 'buka', al=.45)), (w('tinggal', r), D(AJAK, 'buka', AJAK, 'buka')), (w('sambung', r)+.1, D(TURUN, 'buka', TURUN, 'buka', kp=(6, 10, 0))),
        (d, KE_BAWAH(al=.35)), (C['klcd'], KE_JALAN(al=.2)), (C['ks1'], SATU(al=.4)), (C['ks2'], DUA(al=.4)), (T['kode']-.1, KE_BAWAH()),
        (C['siap']-.15, D(JEMPOL, 'jempol', JEMPOL, 'jempol', kp=(2, 4, 5), al=.6)), (n+.1, KE_JALAN(kp=(1, -4, 0), g=(0, -14))), (n+.8, KE_JALAN(kp=(0, 6, 0))), (w('satu', C['satu'])-.3, SATU(kp=(1, 16, 0))), (C['mulai'], KE_JALAN(kp=(2, 22, 0), al=.5)), (C['dua']+.05, DUA(kp=(1, 28, 0))), (w('stop', C['dua']), D(STOP, 'buka', kp=(3, 24, -3), al=.6)),
        (C['tujuhdua'], D(ki=JAM, kp=(9, 26, 6), g=(12, 12), al=.1)), (C['berarti'], D(JELAS, 'buka')), (C['kmj25'], D(ki=ATAS, bi='tunjuk', kp=(-8, 12, 0), g=(-10, 8), al=.4)), (C['batas'], D(ki=RAMBU, bi='tunjuk', kp=(-5, 24, 0), g=(-8, 12))), (w('jadi', C['batas']), OKE()),
        (m+.12, KE_JALAN(kp=(1, -4, 0), g=(0, -16), al=.6)), (w('ini', C['nah']), KE_JALAN(kp=(0, 20, 0), al=.7)), (w('ngebut', C['nah']), D(KAGET, 'buka', KAGET, 'buka', kp=(-5, 24, 4), al=.9)), (C['cuma'], D(ki=JAM, kp=(9, 26, 6), g=(12, 12), al=.5)), (C['kmj60'], D(ki=ATAS, bi='tunjuk', kp=(-8, 12, 0), g=(-10, 8), al=.8)),
        (C['foto'], D(JELAS, 'buka', kp=(2, 14, 0))), (C['hp'], D(ki=HP, bi='tunjuk', kp=(4, 24, 0), g=(6, 12), al=.4)), (w('pelatnya', C['hp']), KE_BAWAH(kp=(9, 24, 0), al=.5)), (w('terbaca', C['hp'])+.15, OKE())]
def rumus():
    r = T['rumus']; h = C['hasil']
    return [(r, D(LEBAR, 'buka', LEBAR, 'buka', kp=(-3, 4, 8), al=.8)), (C['rumusnya'], SATU(al=.4)), (w('gampang', r), OKE()), (C['lajusama'], D(ki=ATAS, bi='tunjuk', kp=(-9, 10, 0), g=(-12, 8), al=.4)), (C['dibagi'], D(TURUN, 'buka', ki=ATAS, bi='tunjuk', kp=(0, 6, 0))), (C['jarak'], D(TAHAN, 'buka', TAHAN, 'buka', kp=(1, 2, 0))), (w('dua', C['jarak']), DUA()), (w('lima', C['jarak']), D(STOP, 'buka', al=.4)),
        (C['waktunya'], D(ki=JAM, kp=(9, 24, 6), g=(12, 12), al=.2)), (h, D(LEBAR, 'buka', LEBAR, 'buka', al=.4)), (C['ms'], D(ki=ATAS, bi='tunjuk', kp=(-9, 10, 0), g=(-12, 8), al=.4)), (C['kali'], SATU(kp=(2, 4, -3))), (w('jadi', C['kali']), D(AJAK, 'buka', ki=ATAS, bi='tunjuk', kp=(-6, 8, 4), g=(-8, 6), al=.8))]
def ayat():
    a, h, j = T['ayat'], T['hadis'], C['jalan0']; tn = dict(al=.1, g=(0, 3))
    return [(a, D(DADA, kp=(9, 3, 0), **tn)), (w('dan', a)-.1, D(JELAS, 'buka', kp=(2, 4, 0), **tn)), (w('dalam', a), D(TAHAN, 'buka', TAHAN, 'buka', kp=(2, 4, 0), **tn)), (w('berjalan', a), D(TURUN, 'buka', TURUN, 'buka', kp=(6, 4, 0), **tn)), (w('lunakkanlah', a), D(BIBIR, 'tunjuk', kp=(4, 6, -3), **tn)), (w('sesungguhnya', a), D(JELAS, 'buka', kp=(2, 4, 0), **tn)), (w('seburuk-buruk', a), D(TELINGA, 'buka', kp=(3, -4, -7), al=-.2, g=(0, -4))), (w('ialah', a), D(TELINGA, 'buka', kp=(4, -2, -7), al=-.3, g=(0, 0), geleng=1)),
        (w('surah', a), D(ki=KARTU, bi='buka', kp=(-6, 10, 0), g=(-10, 8), al=.3)), (h, D(JELAS, 'buka', kp=(1, 4, 0), **tn)), (w('memacu', h), D(ki=SAMPING, bi='buka', kp=(0, 16, 0), g=(0, 8), al=.2)), (w('rasulullah', h), D(DADA, kp=(8, 3, 0), **tn)), (w('wahai', h), D(LEBAR, 'buka', LEBAR, 'buka', kp=(0, 3, 0), al=.35, g=(0, 3))), (w('kalian', h), D(TAHAN, 'buka', TAHAN, 'buka', kp=(1, 3, 0), **tn)), (w('tenang', h), D(TURUN, 'buka', TURUN, 'buka', kp=(6, 3, 0), **tn)),
        (w('karena', h), D(JELAS, 'buka', kp=(2, 4, 0), **tn)), (w('bukan', h), SATU(kp=(2, 4, 0), al=-.1, goyang=.7, geleng=1)), (w('hadis', w('tergesa-gesa', h)), D(ki=KARTU, bi='buka', kp=(-6, 10, 0), g=(-10, 8), al=.3)),
        (w('di', j), D(JELAS, 'buka', kp=(1, 8, 0))), (w('wajar', j), D(TURUN, 'buka', TURUN, 'buka', kp=(4, 6, 3), al=.4)), (w('jangan', j), D(STOP, 'buka', kp=(4, 5, -3), al=-.2, geleng=1)), (w('ngebut', j)+.75, OKE())]
def tutup():
    u = T['tutup']; p = w('pencipta', u)
    return [(u, D(STOP, 'buka', kp=(0, 3, 5), al=.5, goyang=1)), (w('jangan', u), SATU(kp=(2, 3, -4), al=.3, goyang=.8)), (w('follow', u)-.05, D(ki=LANGIT, bi='tunjuk', kp=(-7, 6, 3), g=(-12, 4), al=.7)), (w('belajar', u), D(PELIPIS, 'tunjuk', kp=(0, 2, -5), al=.4)), (w('makin', u), D(DADA, kp=(4, 3, 0), al=.2)), (w('sang', u)-.05, D(LANGIT, 'tunjuk', kp=(-10, -4, 0), g=(-14, -4), al=.5)), (p+1.0, D(STOP, 'buka', kp=(0, 3, 6), al=.6, goyang=1.4))]
halus = lambda x: x*x*(3-2*x)
def lerp(a, b, k): return [lerp(x, y, k) for x, y in zip(a, b)] if isinstance(a, (list, tuple)) else a+(b-a)*k
def rakit(ukuran, skala, L, awal, akhir, lama=.30, tenang=(1e9, 1e9), lewati=(1e9, 1e9)):
    """lama = detik perpindahan pose; selama tenang gerakannya lebih pelan dan tanpa hentakan"""
    G = []; L = sorted(L, key=lambda q: q[0]); assert all(b[0]-a[0] > .12 for a, b in zip(L, L[1:])), [(a[0], b[0]) for a, b in zip(L, L[1:]) if b[0]-a[0] <= .12]
    on = [(a, bersih(k)) for k, a, _ in KATA]
    for i in range(int(awal*FPS), int(math.ceil(akhir*FPS))+1):
        t = (i+.5)/FPS
        if lewati[0] < t < lewati[1]: continue
        tn = tenang[0] <= t < tenang[1]; dr = .62 if tn else lama; j = max([k for k, q in enumerate(L) if t >= q[0]-dr*.45] or [0]); q = L[j][1]; p = L[j-1][1] if j else q; jd = (L[j+1][0]-L[j][0]) if j+1 < len(L) else 9; dr = min(dr, jd*.9)
        x = min(1, max(0, (t-(L[j][0]-dr*.45))/dr)); k = halus(x); o = k if tn else k+.09*math.sin(math.pi*x)*(x > .5)                      # sedikit melampaui lalu kembali
        z = {n: lerp(p[n], q[n], o if n in ('ka', 'ki') else k) for n in ('ka', 'ki', 'kp', 'al', 'g')}; z['ba'], z['bi'] = [(q if k > .5 else p)[n] for n in ('ba', 'bi')]
        hd = [t-a for a, _ in on if 0 <= t-a < .5]; tk = (math.exp(-hd[-1]/.11) if hd else 0)*(.35 if tn else 1)                                      # hentakan kecil di awal tiap kata
        s = lambda per, f=0: math.sin(2*math.pi*(t/per+f)); gy = lerp(p['goyang'], q['goyang'], k); gl = lerp(p['geleng'], q['geleng'], k)
        ka, ki = [[list(r) for r in z[n]] for n in ('ka', 'ki')]
        if q['ka'] != SN: ka[1][0] += -5*tk; ka[1][1] += 3*tk+15*gy*math.sin(t*11); ka[0][1] += 1.5*s(2.3)
        else: ka[0][0] += 2*s(3.1); ka[1][0] += -3*tk
        if q['ki'] != SN: ki[1][0] += -5*tk; ki[1][1] += 4*tk; ki[0][1] += 1.8*s(2.6, .3)
        else: ki[0][0] += 2*s(2.9, .4); ki[1][0] += -3*tk
        bicara = M[min(len(M)-1, i)] != 0; kp = [z['kp'][0]+2.6*tk+.8*s(3.7), z['kp'][1]+1.5*s(4.3, .2)+7*gl*math.sin(t*8), z['kp'][2]+1.2*s(3.3, .1)]; q3 = t % 3.1; kd = {0: .7, 1: 1, 2: .45}.get(int(q3*FPS), 0)
        G.append(dict(n=f'{i:04d}', m=M[min(len(M)-1, i)], k=kd, kp=[round(v, 2) for v in kp], ka=[[round(v, 2) for v in r] for r in ka], ki=[[round(v, 2) for v in r] for r in ki], ba=z['ba'], bi=z['bi'], al=round(z['al']+.12*tk, 3), g=[round(v, 2) for v in z['g']], b=[round(.7*s(4.1), 2), round(1.3*s(5.3, .3)+.12*z['kp'][1], 2), round((.5 if bicara else .2)*s(1.9), 2)]))
    return dict(ukuran=ukuran, skala=skala, gambar=G)
if __name__ == '__main__':
    o = sys.argv[1]; buka = C['unggah']+.12+2.35-.1                                                                                                    # pop-up kode menutup jalan sampai saat ini
    a = T['akhir']; L = tutup(); ujung = L[-1][0]
    F = dict(jalan=rakit('kecil', 1, jalan(), 0, T['rumus'], lewati=(T['kode']+.55, buka)), rumus=rakit('besar', .67, rumus(), T['rumus'], T['ayat']), ayat=rakit('besar', .64, ayat(), T['ayat'], T['tutup'], tenang=(T['ayat'], C['jalan0']-.1)), tutup=rakit('besar', 1, L, T['tutup'], a))
    for q in F['tutup']['gambar']:
        if (int(q['n'])+.5)/FPS > ujung-.1: q['m'] = 10                                                                                               # tersenyum lebar di akhir
    F['sampul'] = {'ukuran': 'besar', 'skala': 0.62, 'sampel': 40, 'gambar': [{'n': 'maskot', 'm': 5, 'k': 0, 'kp': [-3, -14, 5], 'ka': [[-4, 96, 0], [0, 10, 0], [0, 0, 0]], 'ba': 'tunjuk', 'ki': [[0, 60, 0], [0, 118, 0], [0, 0, 0]], 'bi': 'buka', 'al': 0.9, 'g': [-4, -12], 'b': [0, -3, 0]}]}   # pose di thumbnail
    for n, d in F.items(): json.dump(d, open(f'{o}/{n}.json', 'w')); print(n, len(d['gambar']))
