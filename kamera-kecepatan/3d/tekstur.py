"""Tekstur komponen (warna + tinggi) untuk model 3D. Skala 40 px per mm."""
import os, random, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
S = 40
F = '/usr/share/fonts/truetype/'
def font(mm, bold=True):
    for p in ('liberation/LiberationSans-Bold.ttf' if bold else 'liberation/LiberationSans-Regular.ttf', 'dejavu/DejaVuSans-Bold.ttf'):
        if os.path.exists(F + p): return ImageFont.truetype(F + p, int(mm * S))
class Papan:
    """Kanvas warna + kanvas tinggi, koordinat mm dari pojok kiri atas."""
    def __init__(s, w, h, dasar):
        s.w, s.h, s.dasar = w, h, dasar
        s.c = Image.new('RGB', (int(w*S), int(h*S)), dasar); s.t = Image.new('L', s.c.size, 90)
        s.dc, s.dt = ImageDraw.Draw(s.c), ImageDraw.Draw(s.t)
    def p(s, *a): return [int(round(v*S)) for v in a]
    def jalur(s, pts, w=.25, warna=None):
        warna = warna or tuple(min(255, int(v*1.28+7)) for v in s.dasar)
        q = [tuple(s.p(*a)) for a in pts]
        for d, c in ((s.dc, warna), (s.dt, 130)):
            d.line(q, fill=c, width=int(w*S), joint='curve')
    def via(s, x, y, r=.32):
        warna = tuple(min(255, int(v*1.35+10)) for v in s.dasar)
        for d, c, h in ((s.dc, warna, (12, 12, 12)), (s.dt, 140, 0)):
            d.ellipse(s.p(x-r, y-r, x+r, y+r), fill=c); d.ellipse(s.p(x-r*.45, y-r*.45, x+r*.45, y+r*.45), fill=h)
    def kotak(s, x0, y0, x1, y1, isi=None, garis=None, w=.18, r=0, tinggi=150):
        s.dc.rounded_rectangle(s.p(x0, y0, x1, y1), int(r*S), fill=isi, outline=garis, width=int(w*S))
        s.dt.rounded_rectangle(s.p(x0, y0, x1, y1), int(r*S), fill=tinggi if isi else None, outline=tinggi if garis else None, width=int(w*S))
    def bulat(s, x, y, r, isi, tinggi=160): 
        s.dc.ellipse(s.p(x-r, y-r, x+r, y+r), fill=isi); s.dt.ellipse(s.p(x-r, y-r, x+r, y+r), fill=tinggi)
    def teks(s, x, y, t, mm=1.4, warna=(238, 240, 240), putar=0, bold=True, jangkar='mm'):
        f = font(mm, bold); b = f.getbbox(t); w, h = b[2]-b[0]+12, b[3]-b[1]+12
        m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).text((6-b[0], 6-b[1]), t, 255, font=f)
        if putar: m = m.rotate(putar, expand=True, resample=Image.BICUBIC)
        X, Y = s.p(x, y); ax = {'l': 0, 'm': m.width//2, 'r': m.width}[jangkar[0]]
        s.c.paste(Image.new('RGB', m.size, warna), (X-ax, Y-m.height//2), m); s.t.paste(150, (X-ax, Y-m.height//2), m)
    def simpan(s, d, n):
        s.c.save(f'{d}/{n}.png'); s.t.filter(ImageFilter.GaussianBlur(1.6)).save(f'{d}/{n}_t.png')

SILK = (236, 239, 240); TIMAH = (190, 194, 198); EMAS = (205, 170, 95)

def acak_jalur(P, n, seed, hindar=(), w=.22):
    R = random.Random(seed)
    for _ in range(n):
        x, y = R.uniform(1, P.w-1), R.uniform(1, P.h-1); pts = [(x, y)]
        for _ in range(R.randint(2, 4)):
            a = R.choice([(1, 0), (0, 1), (-1, 0), (0, -1), (.7, .7), (-.7, .7), (.7, -.7)]); L = R.uniform(1.5, 7)
            u, v = x+a[0]*L, y+a[1]*L
            if .8 < u < P.w-.8 and .8 < v < P.h-.8: x, y = u, v; pts.append((x, y))
        if len(pts) < 2: continue
        P.jalur(pts, w); P.via(*pts[0]); P.via(*pts[-1])

def hcsr04(d):
    P = Papan(45, 20, (14, 70, 140)); acak_jalur(P, 34, 4)
    for x in (1.9, 43.1):
        for y in (1.9, 18.1): P.bulat(x, y, 1.35, (180, 186, 190)); P.bulat(x, y, .95, (8, 8, 8), 0)
    P.teks(22.5, 9.4, 'HC-SR04', 1.75); P.teks(22.5, 1.0, 'Y1', .9)
    for i, t in enumerate(('Vcc', 'Trig', 'Echo', 'Gnd')):
        x = 22.5 + (i-1.5)*2.54; P.teks(x, 13.4, t, 1.5, putar=90)
        P.kotak(x-.85, 17.15, x+.85, 18.85, TIMAH, r=.25, tinggi=190)
    P.kotak(17.2, 16.4, 27.8, 19.6, None, SILK, .2)
    P.teks(4.6, 18.3, 'T', 2.0); P.teks(40.6, 18.3, 'R', 2.0); P.teks(30.2, 18.2, 'J1', 1.0)
    P.simpan(d, 'hcsr04')

def lcd(d):
    P = Papan(80, 36, (8, 88, 48)); acak_jalur(P, 60, 9, w=.3)
    for x in (2.5, 77.5):
        for y in (2.5, 33.5): P.bulat(x, y, 2.3, (176, 150, 105)); P.bulat(x, y, 1.6, (150, 200, 220), 0)
    for i, t in enumerate('VSS VDD V0 RS RW E D0 D1 D2 D3 D4 D5 D6 D7 A K'.split()):
        x = 8 + i*2.54; P.teks(x, 4.15, t, .95)
        P.kotak(x-.85, .8, x+.85, 2.9, TIMAH, r=.3, tinggi=200)
    P.teks(5.9, 1.8, '1', 1.5); P.teks(48.8, 1.8, '16', 1.5); P.teks(65, 34.2, '1602A  I2C', 1.5)
    P.simpan(d, 'lcd')

def espcam(d):
    # koordinat mengikuti foto papan AI Thinker (27 x 40,5 mm)
    P = Papan(27, 40.5, (19, 19, 22)); G = (44, 44, 50)
    for k in range(7):
        P.jalur([(3.2, 10.6+k*.75), (4.3+k*.12, 10.6+k*.75), (5.4+k*.1, 11.6+k*.75), (9.5, 11.6+k*.75)], .16, G)
        P.jalur([(24, 11+k*.7), (22.8, 11+k*.7), (21.4, 9.8+k*.7), (18, 9.8+k*.7)], .16, G)
    acak_jalur(P, 26, 12, w=.16)
    kiri = '5V GND IO12 IO13 IO15 IO14 IO2 IO4'.split(); kanan = '3V3 IO16 IO0 GND VCC UOR UOT GND'.split()
    for i in range(8):
        y = 4.6 + i*2.54
        for x, t, r in ((1.95, kiri[i], 90), (25.05, kanan[i], -90)):
            P.bulat(x, y, .92, TIMAH, 190)
            P.teks(.52 if x < 9 else 26.48, y, t, .82, putar=r)
    for x0, y0, n, br in ((21.5, 16.4, 6, 1), (10.6, 16.4, 1, 1), (17.6, 16.4, 2, 0), (7.2, 30.9, 6, 0), (1.9, 28.7, 2, 1), (15.9, 30.8, 1, 0)):
        if br: P.kotak(x0-.15, y0-.15, x0+2.15, y0+n*1.0+.15, None, SILK, .13)
        else: P.kotak(x0-.15, y0-.15, x0+n*1.12+.1, y0+2.45, None, SILK, .13, r=.3)
    P.kotak(4.6, 18.9, 6.3, 22.3, None, SILK, .13, r=.7); P.kotak(18.3, 18.9, 20, 22.3, None, SILK, .13, r=.7)
    P.jalur([(5.4, 28.2), (5.4, 29.3), (7.1, 29.3), (7.1, 30.4), (21.5, 30.4), (21.5, 29.3), (23, 29.3), (23, 28.2)], .16, SILK)
    P.teks(24.4, 33.1, '-', 1.7); P.teks(26, 33.1, '+', 1.5); P.teks(11.5, 37.6, 'ESP32-CAM', 1.9)
    P.simpan(d, 'espcam')
    # pita kamera
    Q = Papan(6.4, 9, (196, 104, 22)); 
    for k in range(-20, 40):
        Q.jalur([(k*.42, 0), (k*.42+9, 9)], .1, (150, 70, 12)); Q.jalur([(k*.42+4, 0), (k*.42-5, 9)], .1, (150, 70, 12))
    for x in (1.2, 1.7, 2.2, 5.2): Q.jalur([(x, 0), (x, 9)], .2, (222, 134, 44))
    Q.kotak(.5, 3.9, 5.9, 5.5, (190, 98, 20)); Q.teks(3.2, 4.7, 'OV2640', 1.35); Q.simpan(d, 'pita')

def breadboard(d):
    W, H = 83, 55; P = Papan(W, H, (240, 239, 233)); X = lambda c: W/2 + (c-15.5)*2.54; ab = (120, 120, 118)
    for sy in (1, -1):
        for off, c, t in ((25.0, (205, 35, 38), '+'), (18.7, (36, 74, 190), '–')):
            y = H/2 - sy*off; P.kotak(4.5, y-.2, W-4.5, y+.2, c)
            for x in (2.4,): P.teks(x, H/2 - sy*(23.11 if t == '+' else 20.57), t, 2.4, c)
    for i, r in enumerate('abcde'): 
        for x in (2.6, W-2.6): P.teks(x, H/2+13.97-i*2.54, r, 1.7, ab, 90, False); P.teks(x, H/2-3.81-i*2.54, 'fghij'[i], 1.7, ab, 90, False)
    for c in [1]+list(range(5, 31, 5)):
        for y in (H/2-16.1, H/2+16.1): P.teks(X(c), y, str(c), 1.5, ab, 0, False)
    P.kotak(3, H/2-1.5, W-3, H/2+1.5, (214, 213, 207), r=.4, tinggi=40); P.simpan(d, 'breadboard')

def kasa(d):
    n = 760; im = Image.new('RGB', (n, n), (12, 12, 13)); g = ImageDraw.Draw(im)
    for r, c in ((n*.30, 34), (n*.27, 48), (n*.13, 22), (n*.10, 62)): g.ellipse((n/2-r, n/2-r, n/2+r, n/2+r), fill=(c, c, c+2))
    im = im.filter(ImageFilter.GaussianBlur(9)); g = ImageDraw.Draw(im); t = Image.new('L', (n, n), 0); h = ImageDraw.Draw(t)
    for k in range(0, n, 19):
        g.line((k, 0, k, n), fill=(122, 124, 126), width=5); h.line((k, 0, k, n), fill=200, width=6)
    for k in range(0, n, 19):
        g.line((0, k, n, k), fill=(140, 142, 144), width=5); h.line((0, k, n, k), fill=255, width=6)
    im.save(f'{d}/kasa.png'); t.filter(ImageFilter.GaussianBlur(1.2)).save(f'{d}/kasa_t.png')

def baterai(d):
    # bungkus sel 18650: lebar = keliling 57,5 mm, tinggi = 65 mm
    P = Papan(57.5, 65, (14, 112, 74))
    for x in (28.75,):   # sisi yang menghadap kamera
        P.teks(x-2.0, 32.5, '18650  Li-ion', 5.6, (244, 250, 246), 90); P.teks(x+3.6, 32.5, '3,7 V   2600 mAh', 3.3, (214, 236, 224), 90)
        P.teks(x, 6.2, '+', 6, (255, 226, 90), 90); P.teks(x, 59.2, '–', 6, (244, 250, 246), 90)
    P.kotak(0, 0, 57.5, 1.0, (8, 70, 46)); P.kotak(0, 64, 57.5, 65, (8, 70, 46)); P.simpan(d, 'baterai')

def lm2596(d):
    P = Papan(43.6, 21.3, (12, 58, 128)); acak_jalur(P, 22, 21, w=.3)
    for x, y, t, tx, a in ((2.3, 2.6, 'IN+', 4.4, 'lm'), (2.3, 18.7, 'IN-', 4.4, 'lm'), (41.3, 2.6, 'OUT+', 39.2, 'rm'), (41.3, 18.7, 'OUT-', 39.2, 'rm')):
        P.kotak(x-1.5, y-1.5, x+1.5, y+1.5, TIMAH, r=.3, tinggi=190); P.teks(tx, y, t, 1.75, jangkar=a)
    for x, y in ((8.6, 18.9), (35, 2.4)): P.bulat(x, y, 1.75, (190, 194, 198)); P.bulat(x, y, 1.35, (10, 12, 14), 0)
    P.teks(17.6, 20.2, 'LM2596  DC-DC', 1.35); P.simpan(d, 'lm2596')
    for n, w, h, L, dasar in (('induktor', 12, 12, [('470', 6, 6, 3.6)], (30, 30, 32)), ('ic', 10.2, 8.8, [('LM2596S', 5.1, 3.4, 1.9), ('ADJ', 5.1, 6, 1.6)], (17, 17, 18)), ('elko', 8, 8, [('100', 4, 3.3, 2.0), ('35V', 4, 5.6, 1.7)], (176, 178, 182))):
        Q = Papan(w, h, dasar)
        if n == 'induktor': Q.bulat(6, 6, 5.2, (52, 52, 55), 120)
        if n == 'elko': Q.dc.pieslice(Q.p(0, 0, 8, 8), 150, 210, fill=(24, 24, 28))
        for t, x, y, m in L: Q.teks(x, y, t, m, (24, 24, 28) if n == 'elko' else (205, 205, 208))
        Q.simpan(d, n)

if __name__ == '__main__':
    d = sys.argv[1]; os.makedirs(d, exist_ok=True)
    for f in (hcsr04, lcd, espcam, breadboard, kasa, baterai, lm2596): f(d)
