"""Penyusun video 1080x1920. pakai: video.py REPO LAPISAN KELUAR.mp4 [bagian jumlah] | video.py REPO LAPISAN gambar.png --t 12.3"""
import sys, os, json, math, re, subprocess, functools
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from susun import Gambar, W, H, YA, HA, HB, YB, YK, NAVY, KUNING, LANGIT
REPO, LP = sys.argv[1], sys.argv[2]; FPS = 30; MERAH, HIJAU, BIRU = (214, 34, 40), (22, 150, 84), (36, 104, 196)
JF = '/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-%s.ttf'
G0 = Gambar(REPO)
@functools.lru_cache(None)
def F(n, w=700): return G0.f(n, w)
@functools.lru_cache(None)
def FM(n, w='Medium'): return ImageFont.truetype(JF % w, n)
@functools.lru_cache(600)
def buka(p, mode='RGB'): return Image.open(f'{LP}/{p}').convert(mode)
klem = lambda x, a=0, b=1: max(a, min(b, x)); ramp = lambda t, a, b: klem((t-a)/(b-a)); halus = lambda x: x*x*(3-2*x)
def keluar(x): x = klem(x); return 1-(1-x)**3
def pantul(x, s=1.7): x = klem(x); return 1+(s+1)*(x-1)**3+s*(x-1)**2
def koma(x, n=2): return f'{x:.{n}f}'.replace('.', ',')

# ================= garis waktu (detik) =================
WT = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio', 'waktu.json'))); T, C, KATA = WT['T'], WT['C'], WT['kata']   # dari narasi.py
def kapan(kata, sejak): return next(a for k, a, _ in KATA if a >= sejak-.01 and k.strip('.,!?:').lower() == kata)
LANGKAH = {'kuning': 25/3.6*.5/FPS, 'merah': 60/3.6*.5/FPS}; X0 = -8.7; NFR = {'kuning': 151, 'merah': 63}
F_S1 = {w: (-2.5-2.06-X0)/v for w, v in LANGKAH.items()}; F_S2 = {w: (2.5-2.06-X0)/v for w, v in LANGKAH.items()}   # frame saat moncong tepat di sensor
F_FOTO = 37                                                                                                            # mobil merah dipotret
TAHAP = [('breadboard', 9, 'Breadboard'), ('esp', 9, 'ESP32-CAM: otak + kamera'), ('lcd', 9, 'LCD 16x2: menampilkan laju'), ('sensor', 9, '2 sensor ultrasonik HC-SR04'), ('kecil', 9, 'Resistor + kapasitor'), ('baterai', 9, '2 baterai 18650 = 7,4 V'), ('stepdown', 9, 'Step-down: 7,4 V jadi 5 V'),
    ('daya', 14, 'Kabel 5 V dan GND'), ('klcd', 14, 'LCD: SDA ke IO14, SCL ke IO15'), ('ks1', 14, 'Sensor 1: TRIG IO13, ECHO IO2'), ('ks2', 14, 'Sensor 2: TRIG IO13, ECHO IO12')]
MULAI = [C[n]-d for n, d in (('pertama', -.5), ('esp', .1), ('lcd', .1), ('sensor', .1), ('kecil', .1), ('baterai', .1), ('stepdown', .1), ('daya', .12), ('klcd', .12), ('ks1', .12), ('ks2', .12))]   # tiap komponen masuk saat namanya disebut
BUKA_LAGI = C['unggah']+.12+2.35-.1             # pop-up kode selesai, jalan tampak lagi (sama dengan gerak_maskot.py)
MOBIL = {'kait': -.52, 'kuning': kapan('stop', C['dua'])+.05-F_S2['kuning']/FPS, 'merah': C['nah']+.42}   # detik mobil masuk layar

MENDARAT = dict(breadboard=[290, 390, 800, 740], esp=[420, 465, 670, 640], lcd=[300, 25, 785, 255], sensor=[35, 40, 1045, 200], kecil=[340, 380, 750, 570], baterai=[0, 325, 290, 810], stepdown=[865, 450, 1020, 725])   # letak akhir di panel

# ================= lapisan =================
@functools.lru_cache(None)
def bulu(w, h, kiri, atas, kanan, bawah, r=8):
    a = np.ones((h, w), np.float32); u = np.linspace(0, 1, r+2)[1:-1]
    if kiri: a[:, :r] *= u
    if kanan: a[:, -r:] *= u[::-1]
    if atas: a[:r] *= u[:, None]
    if bawah: a[-r:] *= u[::-1][:, None]
    return Image.fromarray((a*255).astype('uint8'))
def tempel(im, p, x, y, batas):
    q = buka(p) if isinstance(p, str) else p; im.paste(q, (x, y), bulu(q.width, q.height, x > 0, y > 0, x+q.width < batas[0], y+q.height < batas[1]))
@functools.lru_cache(None)
def pasang_info():
    d = {}
    for a in (0, 7): d.update(json.load(open(f'{LP}/rkt/pasang_{a}.json')))
    return d
@functools.lru_cache(None)
def dasar_rakit(i):
    """panel rangkaian setelah i tahap selesai"""
    if i == 0: return buka('rkt/kosong.png').copy()
    im = dasar_rakit(i-1).copy(); n = TAHAP[i-1]; k = pasang_info()[n[0]]['kotak']; tempel(im, f'rkt/p{i-1:02d}_{n[1]-1:02d}.png', k[0], k[1], (W, HB)); return im
JL = json.load(open(f'{LP}/rkt/jalur.json')); LB = json.load(open(f'{LP}/rkt/lcd.json')) if os.path.exists(f'{LP}/rkt/lcd.json') else [300, 20, 785, 260]
WK = {'TRIG': (255, 214, 60), 'ECHO1': (70, 240, 120), 'ECHO2': (90, 170, 255), 'LCD': (226, 150, 255), 'DAYA': (255, 120, 110)}
RUTE = {'TRIG': [[('TRIG ke IO13', -1), ('S1 TRIG', -1)], [('TRIG ke IO13', -1), ('S2 TRIG', -1)]], 'ECHO1': [[('S1 ECHO', 1), ('ECHO1 ke IO2', 1)]], 'ECHO2': [[('S2 ECHO', 1), ('ECHO2 ke IO12', 1)]], 'LCD': [[('LCD SDA', -1)], [('LCD SCL', -1)]], 'DAYA': [[('BAT+', 1)], [('OUT+', 1)]]}
@functools.lru_cache(None)
def garis(nama, i):
    P = []
    for n, a in RUTE[nama][i]: P += [tuple(q) for q in (JL['jalur'][n] if a > 0 else JL['jalur'][n][::-1])]
    P = np.array(P); L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))]); return P, L
@functools.lru_cache(None)
def pendar(nama):
    im = Image.new('RGB', (W, HB)); d = ImageDraw.Draw(im)
    for r in RUTE[nama]:
        for n, _ in r: d.line([tuple(q) for q in JL['jalur'][n]], fill=WK[nama], width=11, joint='curve')
    a = im.filter(ImageFilter.GaussianBlur(9)); return ImageChops.add(a, im.filter(ImageFilter.GaussianBlur(2)).point(lambda v: int(v*.45)))
def nyala(im, nama, kuat, t, laju=520, jarak=150):
    """kabel berpendar dan titik sinyal berjalan"""
    if kuat <= 0: return im
    im = ImageChops.add(im, pendar(nama).point(lambda v: int(v*kuat*.75))); d = ImageDraw.Draw(im)
    for i in range(len(RUTE[nama])):
        P, L = garis(nama, i); s = (t*laju) % jarak
        while s < L[-1]: x, y = np.interp(s, L, P[:, 0]), np.interp(s, L, P[:, 1]); r = 6.5*min(1, kuat*1.5); d.ellipse((x-r-2, y-r-2, x+r+2, y+r+2), fill=WK[nama]); d.ellipse((x-r+1, y-r+1, x+r-1, y+r-1), fill=(255, 255, 255)); s += jarak
    return im
def cincin(im, titik, t, warna, kuat=1, per=.55):
    o = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(o); x, y = JL['titik'][titik]
    for k in range(2): u = ((t/per)+k/2) % 1; r = 44+46*u; d.ellipse((x-r, y-r*.97, x+r, y+r*.97), outline=(*warna, int(230*kuat*(1-u)**1.3)), width=6)
    im.paste(o, (0, 0), o); return im
@functools.lru_cache(None)
def bintang(r):
    n = int(r*3.6); yy, xx = np.mgrid[-n:n+1, -n:n+1]/r; q = np.hypot(xx, yy); L = 1.1*np.exp(-(q/.34)**2)+.42*np.exp(-(q/1.05)**2)
    for i, a in enumerate(np.arange(4)*np.pi/4+.2): u, v = xx*np.cos(a)+yy*np.sin(a), -xx*np.sin(a)+yy*np.cos(a); L += (.8, .5)[i % 2]*np.exp(-np.abs(v)/.035)*np.exp(-np.abs(u)/.55)
    return np.clip(L*np.clip((3.5-q)/1, 0, 1), 0, 1)
def samar(im, k):
    """peralihan putih lembut, hanya di antara kepala dan kaki supaya logo + @santrifisika selalu tampak"""
    s = im.crop((0, YA, W, YK)); im.paste(Image.blend(s, Image.new('RGB', s.size, (226, 240, 250)), .85*k), (0, YA))
def kilat(im, x, y, r, kuat):
    if kuat <= .02: return
    a = bintang(r); n = a.shape[0]//2; m = Image.fromarray((a*klem(kuat)*255).astype('uint8')); im.paste(Image.new('RGB', m.size, (255, 253, 244)), (int(x)-n, int(y)-n), m)

# ================= panel =================
PT = json.load(open(f'{LP}/jalan/titik.json'))
DEPAN = WT['depan']                              # lama thumbnail di awal video (detik)
@functools.lru_cache(40)
def aktor(berkas):
    """gambar maskot atau santri; saat pratinjau memakai gambar terdekat yang sudah dirender"""
    p = f'{LP}/aktor/{berkas}.png'
    if not os.path.exists(p) and '--t' in sys.argv: d, n = berkas.split('/'); a = [q[:-4] for q in os.listdir(f'{LP}/aktor/{d}') if q.endswith('.png')]; p = f'{LP}/aktor/{d}/'+min(a, key=lambda q: abs(int(q)-int(n)))+'.png'
    return Image.open(p).convert('RGBA')
nomor = lambda t: f'{int(t*15+1e-6):04d}'           # gambar tokoh: 15 per detik, bernomor menurut waktu narasi
tengah = lambda t: (int(t*15+1e-6)+.5)/15          # batas jeda dihitung dari tengah gambar, sama dengan gerak_maskot.py dan santri.py
SANTRI = (360, 230)
@functools.lru_cache(80)
def badan_mobil(warna, f):
    """topeng mobil di daerah santri, supaya santri yang menunggu di seberang tertutup mobil yang lewat"""
    from scipy import ndimage as nd
    k = (SANTRI[0], 354, SANTRI[0]+500, 585); a = np.asarray(buka(f'jalan/{warna}_{f:03d}.png').crop((k[0], 0, k[2], 231))).astype(int); b = np.asarray(buka('jalan/latar.png').crop(k)).astype(int); m = nd.binary_opening(np.abs(a-b).sum(2) > 42, iterations=2); m = nd.binary_fill_holes(nd.binary_closing(np.pad(m, 9), iterations=7))[9:-9, 9:-9]; e, n = nd.label(m)
    if n: u = nd.sum(m, e, range(1, n+1)); m = np.isin(e, [i+1 for i in range(n) if u[i] > 1500])
    o = Image.new('L', (500, 470), 0); o.paste(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1)), (0, 354-SANTRI[1])); return o
def santri(im, t, mobil):
    if T['rakit']+10.4 < tengah(t) < BUKA_LAGI: return
    m = aktor('santri/'+nomor(t))
    if mobil and 0 <= mobil[1] < NFR[mobil[0]] and (t < T['rakit'] or t < T['merah']): m = m.copy(); m.putalpha(ImageChops.multiply(m.getchannel('A'), ImageChops.invert(badan_mobil(mobil[0], int(mobil[1])))))
    im.paste(m, SANTRI, m)
def kecil(im, t):
    if not T['kode']+.55 < tengah(t) < BUKA_LAGI: m = aktor('jalan/'+nomor(t)); im.paste(m, (0, 340), m)
def panel_jalan(t, lcd=None, mobil=None):
    """mobil = (warna, frame)"""
    im = buka('jalan/latar.png').copy()
    if lcd: tempel(im, f'jalan/lcd_{lcd}.png', 850, 270, (W, HA))
    else: m = Image.new('L', (400, 320), 0); ImageDraw.Draw(m).polygon([(x*4-3480, y*4-1260) for x, y in ((880.8, 327), (954.6, 333), (952.8, 350.3), (879.3, 344.5))], fill=235); im.paste(Image.new('RGB', (100, 80), (14, 22, 62)), (870, 315), m.resize((100, 80), Image.LANCZOS))   # belum ada daya: layar gelap
    if mobil and 0 <= mobil[1] < NFR[mobil[0]]: tempel(im, f'jalan/{mobil[0]}_{int(mobil[1]):03d}.png', 0, 354, (W, HA))
    elif mobil != 0: tempel(im, f'jalan/siaga_{int(t*15) % 12:02d}.png', 0, 354, (W, HA))
    santri(im, t, mobil); kecil(im, t); return im
def label_jalan(g, a=1.0):
    P = lambda n: (PT[n][0]*W, YA+PT[n][1]*HA); a, b = P('s1'), P('s2'); y = a[1]-56; x0, x1 = a[0]+66, b[0]-66; g.d.line((x0, y, x1, y), fill=KUNING, width=5)
    for x, q in ((x0, 1), (x1, -1)): g.d.polygon([(x, y), (x+q*18, y-11), (x+q*18, y+11)], fill=KUNING)
    g.pil((x0+x1)/2, y, '5 meter', 27, KUNING, NAVY)
    for n, s in (('s1', 'Sensor 1'), ('s2', 'Sensor 2'), ('kam', 'Kamera + LCD')): x, y = P(n); g.pil(min(x, W-112), y-(24 if n == 'kam' else 56), s, 25)   # cukup tinggi supaya tidak menutupi kepala santri
def panel_rkt(t, lcd='siaga', daya=.35, trig=.8, e1=0, e2=0, tl=0):
    im = dasar_rakit(11).copy()
    if lcd: tempel(im, f'rkt/lcd_{lcd}.png', LB[0], LB[1], (W, HB))
    im = nyala(im, 'DAYA', daya, t, 260, 110); im = nyala(im, 'TRIG', trig, t); im = nyala(im, 'ECHO1', e1, t); im = nyala(im, 'ECHO2', e2, t); im = nyala(im, 'LCD', tl, t)
    if trig > 0:
        for s, e in (('s1', e1), ('s2', e2)): im = cincin(im, s+'T', t, (255, 150, 40) if e > 0 else (90, 200, 255), .9); im = cincin(im, s+'R', t+.2, (255, 150, 40) if e > 0 else (90, 200, 255), .9 if e > 0 else .35)
    return im
_kp = {}
def rangka(judul=None):
    if 'a' not in _kp: g = Gambar(REPO); g.kepala(); g.kaki(); _kp['a'] = g.im
    g = Gambar(REPO); g.im = _kp['a'].copy(); g.d = ImageDraw.Draw(g.im); return g
def susun(g, a, b, label=True):
    g.im.paste(a, (0, YA)); g.im.paste(b.crop((0, 0, W, YK-YB)), (0, YB)); g.d = ImageDraw.Draw(g.im); g.d.rectangle((0, YB-5, W, YB+5), fill=KUNING); g.d.rectangle((0, YA-7, W, YA), fill=KUNING)
    if label: label_jalan(g)
def besar(im, isi, x, y, n, warna='white', tepi=NAVY, lebar=9, skala=1.0, putar=0, w=800):
    """teks besar bergaris tepi, bisa diskala dan diputar"""
    if skala <= .02: return
    f = F(n, w); b = f.getbbox(isi, stroke_width=lebar); m = Image.new('RGBA', (b[2]-b[0]+20, b[3]-b[1]+20), (0, 0, 0, 0)); ImageDraw.Draw(m).text((10-b[0], 10-b[1]), isi, font=f, fill=warna, stroke_width=lebar, stroke_fill=tepi)
    if skala != 1: m = m.resize((max(1, int(m.width*skala)), max(1, int(m.height*skala))), Image.BICUBIC)
    if putar: m = m.rotate(putar, expand=True, resample=Image.BICUBIC)
    im.paste(m, (int(x-m.width/2), int(y-m.height/2)), m)
def tag(g, x, y, t, n, latar, skala=1.0, warna='white'):
    if skala <= .02: return
    f = F(n, 800); w = int(g.d.textlength(t, font=f)+n*1.3); h = int(n*1.62); m = Image.new('RGBA', (w+10, h+10), (0, 0, 0, 0)); d = ImageDraw.Draw(m); d.rounded_rectangle((3, 3, w+6, h+6), 18, fill=(*latar, 255), outline=(255, 255, 255, 255), width=4); d.text((w/2+5, h/2+5), t, font=f, fill=warna, anchor='mm')
    if skala != 1: m = m.resize((max(1, int(m.width*skala)), max(1, int(m.height*skala))), Image.BICUBIC)
    g.im.paste(m, (int(x-m.width/2), int(y-m.height/2)), m); g.d = ImageDraw.Draw(g.im)
def lapis(im, m, x, y, bayang=26):
    """tempel RGBA dengan bayangan lembut"""
    if bayang:
        s = Image.new('L', (m.width+bayang*4, m.height+bayang*4), 0); s.paste(m.getchannel('A').point(lambda v: int(v*.55)), (bayang*2, bayang*2)); s = s.filter(ImageFilter.GaussianBlur(bayang*.6)); im.paste(Image.new('RGB', s.size, (6, 14, 30)), (int(x)-bayang*2+4, int(y)-bayang*2+14), s)
    im.paste(m, (int(x), int(y)), m)

# ================= foto =================
@functools.lru_cache(None)
def foto(): 
    im = buka('jalan/foto.png').crop((40, 30, 800, 600)).resize((800, 600), Image.LANCZOS); a = np.asarray(im).astype(float); r = np.random.default_rng(3); a = a*1.04+r.normal(0, 5, a.shape); yy, xx = np.mgrid[-1:1:600j, -1:1:800j]; a *= (1-.28*(xx**2+yy**2)/2)[..., None]; return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
@functools.lru_cache(None)
def polaroid():
    w, h = 640, 480; m = Image.new('RGBA', (w+40, h+116), (250, 250, 247, 255)); m.paste(foto().resize((w, h), Image.LANCZOS), (20, 20)); d = ImageDraw.Draw(m); d.text((m.width/2, h+64), 'Terfoto: 60 km/jam!', font=F(46, 800), fill=MERAH, anchor='mm'); return m
@functools.lru_cache(None)
def hp():
    """HP: hanya foto, persis yang dikirim program. Kartu pelat di bawahnya adalah keterangan video."""
    w, h = 470, 690; m = Image.new('RGBA', (540, 900), (0, 0, 0, 0)); d = ImageDraw.Draw(m); x = 35; d.rounded_rectangle((x, 0, x+w-1, h-1), 58, fill=(18, 20, 26, 255), outline=(96, 104, 118, 255), width=4); d.rounded_rectangle((x+16, 16, x+w-17, h-17), 44, fill=(8, 10, 14, 255)); d.rounded_rectangle((x+w/2-56, 28, x+w/2+56, 52), 12, fill=(38, 42, 50, 255))
    d.text((x+44, 44), '13.05', font=F(22, 700), fill='white', anchor='lm'); d.rounded_rectangle((x+36, 74, x+w-36, 122), 24, fill=(44, 50, 62, 255)); d.text((x+w/2, 99), '192.168.4.1', font=F(27, 700), fill='white', anchor='mm'); fw = w-34; fh = int(fw*.75); m.paste(foto().resize((fw, fh), Image.LANCZOS), (x+17, 176))
    y = 560; d.rounded_rectangle((0, y, 539, 899), 30, fill=(252, 253, 255, 255), outline=(*KUNING, 255), width=8); d.text((270, y+46), 'Pelatnya terbaca!', font=F(42, 800), fill=NAVY, anchor='mm'); q = pelat_zoom().resize((484, 184), Image.LANCZOS); m.paste(q, (28, y+84)); d.rectangle((28, y+84, 511, y+267), outline=NAVY, width=4); d.text((270, y+302), 'foto diperbesar', font=F(28, 600), fill=(84, 100, 128), anchor='mm'); return m
SUDUT_PELAT = [(270, 330), (270, 377), (364, 415), (364, 366)]    # kiri atas, kiri bawah, kanan bawah, kanan atas pada foto asli
def pelat_zoom(): return foto().transform((820, 300), Image.QUAD, [q for x, y in SUDUT_PELAT for q in ((x-40)*800/760, (y-30)*600/570)], Image.BICUBIC)

# ================= pop-up kode =================
KODE = open(REPO+'/kamera-kecepatan/kode/kamera_kecepatan/kamera_kecepatan.ino').read().split('\n'); PW, PH, LH, FS = 1020, 1130, 33, 21; UKURAN = 1051334   # byte, hasil kompilasi core 3.3.13
TK, KN = 118, 250   # tinggi bilah atas, konsol
WARNA = [(r'//.*', (118, 142, 128)), (r'"[^"]*"', (240, 190, 120)), (r'#\w+', (214, 140, 240)), (r'<[\w./]+>', (240, 190, 120)), (r'\b(const|int|float|bool|void|unsigned|long|char|volatile|static|if|else|return|while|true|false|nullptr|IRAM_ATTR|HIGH|LOW|OUTPUT|INPUT|CHANGE|uint8_t|size_t)\b', (96, 180, 255)), (r'\b\d+(\.\d+)?f?\b', (180, 230, 140)), (r'\b\w+(?=\()', (255, 216, 110))]
@functools.lru_cache(None)
def kode_gambar():
    im = Image.new('RGB', (PW, LH*len(KODE)+20), (24, 29, 40)); d = ImageDraw.Draw(im); cw = FM(FS).getlength('0')
    for i, b in enumerate(KODE):
        y = i*LH+10; d.text((44, y), str(i+1), font=FM(17), fill=(92, 104, 126), anchor='ra'); c = [(214, 222, 235)]*len(b); isi = [False]*len(b)
        for p, w in WARNA:
            for m in re.finditer(p, b):
                if not isi[m.start()]:
                    for k in range(*m.span()): c[k] = w; isi[k] = True
        k = 0
        while k < len(b):
            e = k
            while e < len(b) and c[e] == c[k]: e += 1
            d.text((56+k*cw, y), b[k:e], font=FM(FS), fill=c[k]); k = e
    return im
def baris(cari): return next(i for i, b in enumerate(KODE) if cari in b)
_k = lambda n, d=.08: C[n]-T['kode']-d
SOROT = [(_k('pin'), baris('PIN_TRIG  ='), baris('PIN_SDA'), 'Pin sesuai rangkaian'), (_k('gema'), baris('float jarak ='), baris('mobil[i] ='), 'Gema jadi jarak: s = v × t ÷ 2'), (_k('hitung'), baris('float waktu ='), baris('float laju'), 'Laju: v = s ÷ t'), (_k('kalau'), baris('if (laju > BATAS'), baris('else                    tulis'), 'Ngebut? Ambil foto!')]
UNGGAH = _k('unggah', -.12)                                 # detik tombol upload ditekan
def popup(u):
    """jendela IDE pada waktu lokal u"""
    m = Image.new('RGBA', (PW, PH), (0, 0, 0, 0)); d = ImageDraw.Draw(m); d.rounded_rectangle((0, 0, PW-1, PH-1), 26, fill=(24, 29, 40, 255)); d.rounded_rectangle((0, 0, PW-1, TK), 26, fill=(0, 122, 128, 255)); d.rectangle((0, TK-26, PW-1, TK), fill=(0, 122, 128, 255))
    for i, c in enumerate(((255, 95, 87), (254, 188, 46), (40, 200, 64))): d.ellipse((24+i*30, 16, 42+i*30, 34), fill=c)
    d.text((PW/2, 26), 'kamera_kecepatan.ino', font=F(25, 700), fill='white', anchor='mm'); tekan = 0 < u-UNGGAH < .25; up = u >= UNGGAH
    d.ellipse((22, 54, 74, 106), fill=(70, 160, 165, 255)); d.line([(36, 81), (45, 90), (61, 70)], fill='white', width=6, joint='curve'); q = 4 if tekan else 0; d.ellipse((90-q, 54-q, 142+q, 106+q), fill=KUNING if up else (70, 160, 165, 255)); c = NAVY if up else 'white'; d.line((102, 80, 126, 80), fill=c, width=6); d.polygon([(120, 68), (134, 80), (120, 92)], fill=c)
    d.rounded_rectangle((166, 56, 640, 104), 24, fill=(255, 255, 255, 255)); d.text((190, 81), 'AI Thinker ESP32-CAM', font=F(27, 700), fill=(0, 96, 102), anchor='lm'); d.text((666, 81), 'lewat ESP32-CAM-MB', font=F(25, 600), fill=(214, 244, 244), anchor='lm')
    ht = PH-TK-KN; pos = 0; sl = None
    for i, (a, b0, b1, ket) in enumerate(SOROT):
        tuju = klem((b0+b1)/2*LH-ht/2+30, 0, kode_gambar().height-ht); k = halus(ramp(u, a-.32, a+.1)) if i else 0; pos = pos+(tuju-pos)*k if i else tuju
        if u >= a+.05 and (i == len(SOROT)-1 or u < SOROT[i+1][0]-.3): sl = (a, b0, b1, ket)
    m.paste(kode_gambar().crop((0, int(pos), PW, int(pos)+ht)), (0, TK))
    if sl:
        a, b0, b1, ket = sl; k = keluar(ramp(u, a+.05, a+.35)); y0, y1 = TK+b0*LH-pos+4, TK+(b1+1)*LH-pos+8; o = Image.new('RGBA', m.size, (0, 0, 0, 0)); e = ImageDraw.Draw(o); e.rounded_rectangle((50, y0, 50+(PW-62)*k, y1), 9, fill=(255, 205, 40, 46), outline=(*KUNING, 255), width=4); m.alpha_composite(o)
        if k > .6: f = F(37, 800); w = d.textlength(ket, font=f)+44; yy = y1+16; d.rounded_rectangle((PW-28-w, yy, PW-28, yy+62), 18, fill=KUNING); d.text((PW-28-w/2, yy+31), ket, font=f, fill=NAVY, anchor='mm')
    # konsol
    y = PH-KN; d.rectangle((0, y, PW-1, PH-30), fill=(12, 15, 22)); d.rounded_rectangle((0, PH-60, PW-1, PH-1), 26, fill=(12, 15, 22)); d.line((0, y, PW, y), fill=(0, 122, 128), width=4); v = u-UNGGAH; ps = klem(ramp(v, .5, 1.95))
    if v < 0: d.text((26, y+24), f'Sketch uses {UKURAN} bytes (33%) of program storage space.', font=FM(21), fill=(150, 162, 182)); d.text((26, y+56), 'Kompilasi berhasil. Tekan tombol Upload.', font=FM(21), fill=(150, 230, 170))
    else:
        L = ['esptool: ESP32-CAM', 'Connecting' + '.'*int(klem(v/.4)*8)]
        if v > .5: L = L[1:]+[f'Writing at 0x{0x10000+int(ps*UKURAN):08x}... ({int(ps*100)} %)']
        if v > 2.0: L = L[1:]+['Hard resetting via RTS pin...']
        for i, s in enumerate(L): d.text((26, y+20+i*32), s, font=FM(21), fill=(190, 202, 220))
        x0, x1, yb = 26, PW-26, y+132; d.rounded_rectangle((x0, yb, x1, yb+38), 19, fill=(44, 54, 74)); d.rounded_rectangle((x0, yb, x0+max(38, (x1-x0)*ps), yb+38), 19, fill=HIJAU if ps >= 1 else KUNING)
        if ps < 1: d.text((26, yb+72), 'Mengunggah program...', font=F(34, 700), fill='white', anchor='lm'); d.text((PW-26, yb+72), f'{int(ps*100)}%', font=F(40, 800), fill=KUNING, anchor='rm')
        else: d.line([(32, yb+72), (44, yb+84), (66, yb+58)], fill=(80, 230, 140), width=8, joint='curve'); d.text((82, yb+72), 'Selesai diunggah!', font=F(38, 800), fill=(120, 240, 165), anchor='lm')
    a = Image.new('L', m.size, 0); ImageDraw.Draw(a).rounded_rectangle((0, 0, PW-1, PH-1), 26, fill=255); m.putalpha(ImageChops.multiply(m.getchannel('A'), a)); return m

# ================= papan rumus =================
@functools.lru_cache(None)
def latar_rumus():
    a = buka('jalan/latar.png'); k = H/HA*1.02; a = a.resize((int(W*k), int(HA*k)), Image.BICUBIC); x = int(a.width*.5-W/2); a = a.crop((x, 10, x+W, 10+H)).filter(ImageFilter.GaussianBlur(17)); n = np.asarray(a).astype(float); g = np.linspace(.62, .30, H)[:, None, None]; return Image.fromarray((n*(1-g)+np.array(NAVY)*g).astype('uint8'))
@functools.lru_cache(None)
def bingkai(judul, sub):
    g = Gambar(REPO); g.kepala(judul, sub); g.kaki(); return g.im.crop((0, 0, W, YA)), g.im.crop((0, YK, W, H))
def berbingkai(im, judul, sub): a, b = bingkai(judul, sub); im.paste(a, (0, 0)); im.paste(b, (0, YK)); return im
TAPAK = 1090; PUSAT = 451                        # baris sandal dan sumbu badan pada gambar maskot besar skala 1
def maskot_besar(im, klip, t, x, y, sk):
    """(x, y) = titik di antara kedua sandal; gambarnya sudah dirender pada skala sk"""
    s = Image.new('L', (int(460*sk), int(120*sk)), 0); ImageDraw.Draw(s).ellipse((60*sk, 34*sk, 400*sk, 86*sk), fill=150); s = s.filter(ImageFilter.GaussianBlur(15*sk)); im.paste(Image.new('RGB', s.size, (8, 18, 38)), (int(x-230*sk), int(y-66*sk)), s)
    m = aktor(f'{klip}/{nomor(t)}'); im.paste(m, (int(x-PUSAT*sk), int(y-TAPAK*sk)), m)
def adegan_rumus(u):
    im = latar_rumus().copy(); g = Gambar(REPO); g.im = im; g.d = ImageDraw.Draw(im); k = pantul(ramp(u, 0, .45), 1.1); x0, y0, x1, y1 = 50, 200, 1030, 950; m = Image.new('RGBA', (x1-x0, y1-y0), (0, 0, 0, 0)); d = ImageDraw.Draw(m); w, h = m.size
    d.rounded_rectangle((0, 0, w-1, h-1), 34, fill=(252, 253, 255, 255), outline=(*KUNING, 255), width=9); d.rounded_rectangle((40, 34, w-40, 118), 22, fill=NAVY); d.text((w/2, 77), 'Dari mana alat tahu lajunya?', font=F(50, 800), fill='white', anchor='mm')
    def muncul(a): return keluar(ramp(u, a, a+.35))
    R = lambda n, d=.1: C[n]-T['rumus']-d; a = muncul(R('rumusnya'))
    if a > 0:
        dx = (1-a)*60; c = tuple(int(255+(q-255)*a) for q in NAVY); d.text((250-dx, 236), 'v  =', font=F(120, 800), fill=c, anchor='mm'); d.text((452-dx, 182), 's', font=F(112, 800), fill=tuple(int(255+(q-255)*a) for q in BIRU), anchor='mm'); d.line((396-dx, 240, 508-dx, 240), fill=c, width=9); d.text((452-dx, 296), 't', font=F(112, 800), fill=tuple(int(255+(q-255)*a) for q in MERAH), anchor='mm'); d.text((560-dx, 214), 'laju =', font=F(44, 700), fill=c, anchor='lm'); d.text((560-dx, 266), 'jarak ÷ waktu', font=F(44, 700), fill=c, anchor='lm')
    for a0, y, hr, isi, ket, c in ((R('jarak'), 408, 's', '= 5 m', 'jarak dua sensor', BIRU), (R('waktunya'), 494, 't', '= 0,30 s', 'waktu tempuh', MERAH)):
        a = muncul(a0)
        if a > 0: d.rounded_rectangle((60, y-40, 60+(w-120)*a, y+38), 18, fill=(230, 240, 252)); 
        if a > .5: d.text((96, y-2), hr, font=F(62, 800), fill=c, anchor='lm'); d.text((146, y), isi, font=F(56, 800), fill=NAVY, anchor='lm'); d.text((w-92, y), ket, font=F(38, 600), fill=(76, 94, 124), anchor='rm')
    a = muncul(R('hasil'))
    if a > 0: d.text((w/2, 584), 'v  =  5 m ÷ 0,30 s  =  16,7 m/s', font=F(50, 800), fill=tuple(int(255+(q-255)*a) for q in NAVY), anchor='mm')
    j = kapan('jadi', C['kali'])-T['rumus']-.05; s = pantul(ramp(u, R('kali'), R('kali')+.35)); q = pantul(ramp(u, j, j+.4))
    if s > .02:
        s *= .92+.08*q; f = F(int(58*s)+1, 800); hw, hh = 395*s, 47*s; d.rounded_rectangle((w/2-hw, 668-hh, w/2+hw, 668+hh), 26*s, fill=MERAH if u >= j else NAVY); kiri, kanan = '16,7 × 3,6', '60 km/jam' if u >= j else '?'; e = 74*s; lw = d.textlength(kiri, font=f); x = w/2-(lw+e+d.textlength(kanan, font=f))/2; d.text((x, 668), kiri, font=f, fill='white', anchor='lm'); d.text((x+lw+e, 668), kanan, font=f, fill='white', anchor='lm')
        for y in (-9, 9): d.line([(x+lw+e/2+v*19*s, 668+y*s-(4*s*math.sin(v*math.pi) if u >= j else 0)) for v in np.linspace(-1, 1, 17)], fill='white', width=max(1, int(7*s)), joint='curve')   # font tidak punya tanda 'kira-kira sama', jadi digambar
    if k < .999: m = m.resize((max(2, int(w*k)), max(2, int(h*k))), Image.BICUBIC)
    lapis(im, m, (x0+x1)/2-m.width/2, (y0+y1)/2-m.height/2, 24); maskot_besar(im, 'rumus', u+T['rumus'], 430-(1-keluar(ramp(u, 0, .5)))*800, YK-14, .67); return berbingkai(im, 'Rumus di Balik Alatnya', 'laju, jarak, dan waktu')
def pudar(im, m, x, y, k):
    if k > .01: im.paste(m, (int(x), int(y)), m.getchannel('A').point(lambda v: int(v*klem(k))))
@functools.lru_cache(None)
def kartu(berkas, akhir, judul, ket):
    """bagian kartu ayat/hadis: bingkai + judul, teks Arab, terjemah, sumber. Teksnya dari 3d/ayat/*.json lewat kartu.js"""
    A = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ayat', berkas))); ar, tr = buka(f'ayat/arab{akhir}.png', 'RGBA'), buka(f'ayat/terjemah{akhir}.png', 'RGBA'); w = 980; ya = 112+(44 if ket else 0); yt = ya+ar.height+34; h = yt+tr.height+62
    p = Image.new('RGBA', (w, h+40), (0, 0, 0, 0)); d = ImageDraw.Draw(p); d.rounded_rectangle((0, 0, w-1, h-1), 38, fill=(13, 31, 64, 244), outline=(*KUNING, 255), width=5); d.rounded_rectangle((13, 13, w-14, h-14), 29, outline=(*KUNING, 96), width=2)
    for x, y in ((40, 40), (w-40, 40), (40, h-40), (w-40, h-40)):                                     # bintang delapan di tiap sudut
        for q in (0, math.pi/4): d.polygon([(x+15*math.cos(q+k*math.pi/2+math.pi/4), y+15*math.sin(q+k*math.pi/2+math.pi/4)) for k in range(4)], fill=(*KUNING, 255))
    d.text((w/2, 66), judul, font=F(50, 800), fill=KUNING, anchor='mm')
    if ket: d.text((w/2, 122), ket, font=F(35, 600), fill=(214, 230, 248), anchor='mm')
    y = yt-14; d.line((w/2-230, y, w/2-30, y), fill=(*KUNING, 255), width=3); d.line((w/2+30, y, w/2+230, y), fill=(*KUNING, 255), width=3); d.polygon([(w/2, y-12), (w/2+12, y), (w/2, y+12), (w/2-12, y)], fill=(*KUNING, 255))
    s = Image.new('RGBA', (w, 84), (0, 0, 0, 0)); d = ImageDraw.Draw(s); f = F(40, 800); q = d.textlength(A['sumber'], font=f)/2+36; d.rounded_rectangle((w/2-q, 4, w/2+q, 76), 36, fill=(*KUNING, 255), outline=(13, 31, 64, 255), width=5); d.text((w/2, 40), A['sumber'], font=f, fill=NAVY, anchor='mm'); return p, ar, tr, s, ya, yt, h
@functools.lru_cache(None)
def balon():
    """balon ucapan maskot: pesan video, sengaja di luar kartu ayat dan hadis"""
    m = Image.new('RGBA', (560, 300), (0, 0, 0, 0)); d = ImageDraw.Draw(m); d.polygon([(50, 150), (4, 214), (90, 196)], fill=(255, 255, 255, 255)); d.rounded_rectangle((40, 10, 555, 235), 40, fill=(255, 255, 255, 255)); d.text((298, 62), 'Di jalan raya pun begitu:', font=F(39, 700), fill=(70, 88, 120), anchor='mm'); d.text((298, 122), 'wajar saja,', font=F(56, 800), fill=NAVY, anchor='mm'); d.text((298, 184), 'jangan ngebut!', font=F(56, 800), fill=MERAH, anchor='mm'); return m
def adegan_renungan(t):
    """ayat lalu hadis. Tenang: hanya memudar, tanpa pantulan"""
    im = Image.blend(latar_rumus(), Image.new('RGB', (W, H), (10, 24, 50)), .42); u = t-T['ayat']; naik = lambda a, b=.6: halus(ramp(t, a, a+b))
    for k, awal, usai, tr0, sm0, y0 in ((kartu('luqman-19.json', '', 'Allah SWT berfirman', None), T['ayat'], T['hadis']-.1, C['ayat:Dan'], C['ayat:Surah'], 208), (kartu('bukhari-1671.json', '-hadis', 'Rasulullah SAW bersabda', 'saat rombongan memacu untanya'), T['hadis'], 1e9, C['hadis:Wahai'], C['hadis:Hadis'], 212)):
        q = naik(awal, .5)*(1-halus(ramp(t, usai-.35, usai)))
        if q <= .01: continue
        p, ar, tr, s, ya, yt, h = k; x = (W-p.width)//2; y = y0+int((1-naik(awal, .5))*36); pudar(im, p, x, y, q); pudar(im, ar, (W-ar.width)//2, y+ya, q*naik(awal+.35, .8)); pudar(im, tr, (W-tr.width)//2, y+yt, q*naik(tr0-.2)); pudar(im, s, x, y+h-42, q*naik(sm0-.1, .45))
    maskot_besar(im, 'ayat', t, 250-(1-keluar(ramp(u, 0, .6)))*600, YK-14, .64); q = naik(C['jalan0']-.12, .4); pudar(im, balon(), 392, 1036+int((1-q)*24), q); return berbingkai(im, 'Renungan', 'ayat dan hadis')
def tombol(im, x, y, sk, sudah, tekan):
    """tombol Follow yang berubah jadi Mengikuti"""
    if sk <= .02: return
    w, h = 560, 128; m = Image.new('RGBA', (w+20, h+20), (0, 0, 0, 0)); d = ImageDraw.Draw(m); L, c = ((22, 150, 84), 'white') if sudah else (KUNING, NAVY); d.rounded_rectangle((8, 8, w+12, h+12), 68, fill=(*L, 255), outline=(255, 255, 255, 255), width=6); f = F(60, 800); t = 'Mengikuti' if sudah else 'Follow'; tw = d.textlength(t, font=f); a = w/2+10-(tw+66)/2; yy = h/2+10
    if sudah: d.line([(a, yy+2), (a+16, yy+18), (a+44, yy-16)], fill=c, width=11, joint='curve')
    else: d.line((a+2, yy, a+42, yy), fill=c, width=11); d.line((a+22, yy-20, a+22, yy+20), fill=c, width=11)
    d.text((a+66, yy+1), t, font=f, fill=c, anchor='lm'); sk *= 1-.07*tekan; m = m.resize((max(2, int(m.width*sk)), max(2, int(m.height*sk))), Image.BICUBIC); lapis(im, m, x-m.width/2, y-m.height/2, 18)
def adegan_tutup(u):
    t = u+T['tutup']; im = latar_rumus().copy(); s = pantul(ramp(u, 0, .4)); q = max(2, int(300*s)); g = Gambar(REPO); g.im = im; g.d = ImageDraw.Draw(im); g.logo(W/2, 232, q) if q > 12 else None
    besar(im, '@santrifisika', W/2, 462, 98, 'white', NAVY, 10, pantul(ramp(u, .15, .55))); klik = C['tutup:Fisika']+.42-T['tutup']; f0 = C['tutup:follow']-T['tutup']-.12; tombol(im, W/2, 716, pantul(ramp(u, f0, f0+.4), 1.3)*(1+.03*math.sin(u*9)*(u < klik)), u >= klik, math.exp(-((u-klik)/.09)**2)); b0 = C['tutup:Belajar']-T['tutup']-.1
    besar(im, 'Belajar fisika, makin mengenal Sang Pencipta', W/2, 588, 45, KUNING, NAVY, 7, pantul(ramp(u, b0, b0+.4)))
    if klik-.55 < u < klik+.5:                                                # ujung jari mengetuk tombol
        k = keluar(ramp(u, klik-.55, klik-.05)); x, y = W/2+150+(1-k)*170, 742+(1-k)*150; o = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(o); a = 1-ramp(u, klik+.2, klik+.5); r = 34-7*math.exp(-((u-klik)/.09)**2); d.ellipse((x-r, y-r, x+r, y+r), fill=(255, 255, 255, int(215*a)), outline=(*NAVY, int(255*a)), width=6)
        if u > klik: v = ramp(u, klik, klik+.45); e = 34+90*v; d.ellipse((x-e, y-e, x+e, y+e), outline=(255, 255, 255, int(230*(1-v))), width=8)
        im.paste(o, (0, 0), o)
    maskot_besar(im, 'tutup', t, 500, 1872, 1.0); return im

# ================= frame =================
def lewat(g, t, u, warna):
    """satu mobil lewat; u detik lokal. Kembalikan panel atas+bawah siap label"""
    f = u*FPS; ft = None
    if warna == 'merah':
        TF = F_FOTO/FPS; TAHAN = 4.4
        if u > TF: ft = u-TF; f = F_FOTO if ft < TAHAN else F_FOTO+(ft-TAHAN)*FPS
    s1, s2 = F_S1[warna], F_S2[warna]; fl = {'kuning': 25, 'merah': 60}[warna]; total = 5/(fl/3.6); lewat2 = f >= s2; tt = klem((f-s1)/(s2-s1))*total; ada = lambda s: s <= f <= s+4.1/LANGKAH[warna]
    lcd = str(fl) if f >= s2+1.5 else 'siaga'; sejak = (f-s2)/FPS if ft is None else (F_FOTO-s2)/FPS+ft
    a = panel_jalan(t, lcd, (warna, f)); b = panel_rkt(t, lcd, e1=1 if ada(s1) else 0, e2=1 if ada(s2) else 0, tl=1 if 0 <= sejak < .7 else 0); susun(g, a, b); return f, ft, lewat2, tt, sejak, total, fl
def hud(g, u, tt, lewat2, sejak, fl, total, aktif):
    if not aktif: return
    x, y = W/2, YA+52; k = keluar(ramp(sejak, 0, .3)) if lewat2 else 0
    if not lewat2: tag(g, x, y, f'Waktu tempuh  {koma(tt)} s', 42, NAVY)
    else: tag(g, x, y, f'v = 5 m ÷ {koma(total)} s = {fl} km/jam', 42, NAVY, .7+.3*pantul(k))
def gambar(t):
    """video utuh: thumbnail dahulu, lalu adegan"""
    if t >= DEPAN:
        im = frame(t-DEPAN); k = 1-ramp(t, DEPAN, DEPAN+.2)
        if k > 0: samar(im, k)
        return im
    import sampul; return sampul.gerak(sys.modules[__name__], t)
def frame(t):
    if t >= T['tutup']: return adegan_tutup(t-T['tutup'])
    if t >= T['ayat']: return adegan_renungan(t)
    if t >= T['rumus']: return adegan_rumus(t-T['rumus'])
    g = rangka()
    if t < T['rakit']:                                                       # kait: langsung aksi
        u = t-MOBIL['kait']; f, ft, l2, tt, sj, tot, fl = lewat(g, t, u, 'merah') 
        if ft is not None: efek_foto(g, ft); s = pantul(ramp(ft, .28, .62)); r = 5; q = polaroid(); 
        if ft is not None and s > .02: m = q.resize((int(q.width*s), int(q.height*s)), Image.BICUBIC).rotate(r, expand=True, resample=Image.BICUBIC); lapis(g.im, m, W/2-m.width/2, 1290-m.height/2)
        if ft is not None: besar(g.im, 'Ngebut?', W/2, 880, 118, 'white', NAVY, 13, pantul(ramp(ft, .7, 1.0)), 3); besar(g.im, 'Langsung kefoto!', W/2, 985, 96, KUNING, NAVY, 12, pantul(ramp(t, C['langsung']-.1, C['langsung']+.2)), 3)
        k = ramp(t, T['rakit']-.18, T['rakit'])
        if k > 0: samar(g.im, k)
    elif t < T['kode']:                                                      # merakit
        i = max([j for j in range(11) if t >= MULAI[j]], default=-1); a = panel_jalan(t, None, 0)
        if i < 0: b = dasar_rakit(0).copy()
        else:
            n, nf, ket = TAHAP[i]; fr = int((t-MULAI[i])*FPS)
            if fr < nf: b = dasar_rakit(i).copy(); k = pasang_info()[n]['kotak']; tempel(b, f'rkt/p{i:02d}_{fr:02d}.png', k[0], k[1], (W, HB))
            else: b = dasar_rakit(i+1).copy()
        susun(g, a, b)
        if i >= 0:
            u = t-MULAI[i]
            if TAHAP[i][1] == 9 and .28 < u < .75:                            # riak saat komponen mendarat
                q = (u-.28)/.47; k = MENDARAT[n]; o = Image.new('RGBA', g.im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(o); e = 26*q; d.rounded_rectangle((k[0]+10-e, YB+k[1]+14-e, k[2]-14+e, YB+k[3]-14+e), 30, outline=(255, 205, 40, int(235*(1-q))), width=7); g.im.paste(o, (0, 0), o)
            if n in ('sensor', 'ks1', 'ks2', 'esp', 'lcd', 'klcd'):           # tunjukkan letaknya di jalan
                d = ImageDraw.Draw(g.im); q = .5+.5*math.sin(u*14)
                for s in {'sensor': ('s1', 's2'), 'ks1': ('s1',), 'ks2': ('s2',)}.get(n, ('kam',)): x, y = PT[s][0]*W, YA+PT[s][1]*HA+(26 if s != 'kam' else 62); r = (46 if s != 'kam' else 74)+7*q; d.ellipse((x-r, y-r, x+r, y+r), outline=KUNING, width=7)
            g.d = ImageDraw.Draw(g.im); tag(g, W/2, YB+2, ket, 46, KUNING, .75+.25*pantul(ramp(u, 0, .22)), NAVY)
        else: tag(g, W/2, YB+2, 'Yuk, rakit alatnya!', 50, KUNING, pantul(ramp(t, T['rakit']+.02, T['rakit']+.25)), NAVY)
        k = 1-ramp(t, T['rakit'], T['rakit']+.25)
        if k > 0: samar(g.im, k)
    elif t < T['kuning']:                                                    # unggah kode
        u = t-T['kode']; tutup = UNGGAH+2.35; hidup = u > tutup+.1; a = panel_jalan(t, 'siaga' if hidup else None, None if hidup else 0)
        if hidup: b = panel_rkt(t, 'siaga', .35, .8 if u > tutup+.35 else 0, tl=1 if u < tutup+.6 else 0)
        else: b = dasar_rakit(11).copy()
        susun(g, a, b); ex, ey = JL['titik']['esp'][0], YB+JL['titik']['esp'][1]; k = pantul(ramp(u, .0, .4), .9) if u < tutup else 1-halus(ramp(u, tutup, tutup+.3))
        if 0 < u-UNGGAH-.5 < 1.5:                                            # aliran data ke ESP32-CAM
            for j in range(14): q = ((u*1.5+j/14) % 1); y = 1345+(ey-1345)*q; x = ex+math.sin(j*2.4)*34*(1-q); g.d.text((x, y), '01'[j % 2], font=FM(30, 'Bold'), fill=KUNING, stroke_width=4, stroke_fill=NAVY, anchor='mm')
        if k > .02:
            m = popup(u); cx, cy = W/2, 205+PH/2; m = m if k == 1 else m.resize((max(2, int(PW*k)), max(2, int(PH*k))), Image.BICUBIC); c = klem(k); lapis(g.im, m, ex+(cx-ex)*c-m.width/2, ey+(cy-ey)*c-m.height/2, 28)
        if hidup: g.d = ImageDraw.Draw(g.im); tag(g, W/2, YB+2, 'Alat siap!', 50, HIJAU, pantul(ramp(u, tutup+.25, tutup+.5)))
    elif t < T['merah']:                                                     # mobil 25 km/jam
        u = t-MOBIL['kuning']; f, ft, l2, tt, sj, tot, fl = lewat(g, t, u, 'kuning'); hud(g, u, tt, l2, sj, fl, tot, f >= F_S1['kuning']); pelan(g)
        if l2: tag(g, W/2, YB+2, 'NORMAL', 58, HIJAU, pantul(ramp(sj, .15, .45)))
    else:                                                                    # mobil 60 km/jam
        u = t-MOBIL['merah']; f, ft, l2, tt, sj, tot, fl = lewat(g, t, u, 'merah'); hud(g, u, tt, l2, sj, fl, tot, f >= F_S1['merah']); pelan(g)
        if ft is not None:
            efek_foto(g, ft); tag(g, 360, YB+2, 'NGEBUT! DIFOTO', 41, MERAH, pantul(ramp(ft, .15, .45))); k = pantul(ramp(t, C['foto']-.15, C['foto']+.3), .8); k *= 1-halus(ramp(t, T['rumus']-.35, T['rumus']-.05))
            if k > .01: m = hp(); lapis(g.im, m, W+20-(m.width+50)*k, 764, 26)
    return g.im
def pelan(g): g.pil(W-112, YA+110, 'gerak lambat', 22, (70, 86, 112))
def efek_foto(g, ft):
    q = math.exp(-ft/.16) if ft < 1 else 0
    if q > .04: kilat(g.im, PT['flash'][0]*W, YA+PT['flash'][1]*HA, 62, q*1.3); kilat(g.im, JL['titik']['flash'][0], YB+JL['titik']['flash'][1], 96, q*1.3); a = Image.new('RGB', (W, HA), 'white'); s = g.im.crop((0, YA, W, YA+HA)); g.im.paste(Image.blend(s, a, min(.55, q*.55)), (0, YA)); g.d = ImageDraw.Draw(g.im)
if __name__ == '__main__':
    out = sys.argv[3]
    if '--t' in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index('--t')+1].split(',')]; ims = [(gambar if '--utuh' in sys.argv else frame)(x) for x in ts]
        if len(ims) == 1: ims[0].save(out)
        else: k = .42; n = len(ims); kol = min(5, n); br = -(-n//kol); c = Image.new('RGB', (int(W*k)*kol, int(H*k)*br)); [c.paste(m.resize((int(W*k), int(H*k)), Image.LANCZOS), (int(W*k)*(i % kol), int(H*k)*(i//kol))) for i, m in enumerate(ims)]; c.save(out)
        sys.exit()
    b, n = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (0, 1); tot = int(round((T['akhir']+DEPAN)*FPS)); a0, a1 = tot*b//n, tot*(b+1)//n
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-g', '60', out], stdin=subprocess.PIPE)
    for i in range(a0, a1): p.stdin.write(gambar(i/FPS).tobytes())
    p.stdin.close(); p.wait(); print('BAGIAN', b, a1-a0)
