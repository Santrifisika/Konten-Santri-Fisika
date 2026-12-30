"""Poster pemeriksaan rangkaian: render 3D + label + tabel sambungan."""
import sys, json
from PIL import Image, ImageDraw, ImageFont
R, gbr, out = sys.argv[1:4]; FD = R+'/template/node_modules/@fontsource/baloo-2/files/baloo-2-latin-%d-normal.woff2'
k = 2; f = lambda n, w=700: ImageFont.truetype(FD % w, int(n*k)); W, H = 1080, 1920
NAVY, BIRU, KUNING = (20, 44, 84), (31, 98, 178), (255, 205, 40)
im = Image.new('RGB', (W*k, H*k), (232, 245, 252)); d = ImageDraw.Draw(im); q = lambda *a: [v*k for v in a]
FY = R+'/template/node_modules/@fontsource/m-plus-rounded-1c/files/m-plus-rounded-1c-greek-800-normal.woff2'
def potong(t, F): return [(a, ImageFont.truetype(FY, int(F.size*.86)) if a == 'Ω' else F) for a in __import__('re').split('(Ω)', t) if a]
def lebar(t, F): return sum(d.textlength(a, font=g) for a, g in potong(t, F))
def tulis(x, y, t, F, fill, tengah=False):
    """teks rata tengah vertikal; simbol Ω memakai font cadangan"""
    x = x*k-(lebar(t, F)/2 if tengah else 0); y = y*k+F.size*.32
    for a, g in potong(t, F): d.text((x, y), a, font=g, fill=fill, anchor='ls'); x += d.textlength(a, font=g)
d.rectangle(q(0, 0, W, 232), fill=NAVY); lg = Image.open(R+'/template/assets/logo-santri-fisika.png').convert('RGBA').resize((190*k, 190*k), Image.LANCZOS); im.paste(lg, (28*k, 21*k), lg)
d.text(q(244, 48), 'Kamera Deteksi Kecepatan', font=f(58, 800), fill='white'); d.text(q(246, 128), 'Langkah 1: rangkaian, 2 sensor ultrasonik', font=f(35, 600), fill=KUNING)
Y0 = 232; r = Image.open(gbr+'.png').convert('RGB').resize((W*k, 840*k), Image.LANCZOS); im.paste(r, (0, Y0*k)); J = json.load(open(gbr+'.json'))
def label(kunci, t, x, y, garis=True, n=25):
    a, b = J[kunci]; a *= W; b = b*840+Y0; F = f(n); w = lebar(t, F)/k+28; h = n*1.5
    if garis: d.line(q(a, b, x, y), fill='white', width=3*k); d.ellipse(q(a-4.5, b-4.5, a+4.5, b+4.5), fill=KUNING, outline=NAVY, width=2*k)
    d.rounded_rectangle(q(x-w/2, y-h/2, x+w/2, y+h/2), 10*k, fill=NAVY, outline='white', width=2*k); tulis(x, y, t, F, 'white', True)
label('sensor1', 'Ultrasonik 1', 150, 264, False); label('lcd', 'LCD 16x2 I2C', 540, 258, False); label('sensor2', 'Ultrasonik 2', 925, 264, False)
J['esp'] = [.415, .735]; label('esp', 'ESP32-CAM', 470, 932); label('baterai', '2 baterai 18650 seri = 7,4 V', 205, 1048, False); label('stepdown', 'Step-down LM2596: 5 V', 905, 1048, False); label('c', '470 µF', 455, 572); label('r1k_a', '1 kΩ', 318, 836); label('r1k_b', '1 kΩ', 826, 836); label('r2k_a', '2 kΩ', 318, 764); label('r2k_b', '2 kΩ', 640, 606)
T = [((190, 20, 20), 'Baterai 7,4 V', 'IN+ dan IN- step-down'), ((190, 20, 20), 'OUT+ (5 V)', 'VCC sensor 1, sensor 2, LCD, ESP32-CAM'), ((15, 15, 15), 'OUT- (GND)', 'semua GND jadi satu'), ((235, 180, 20), 'TRIG 1 + TRIG 2', 'IO13'), ((20, 150, 60), 'ECHO 1', '1 kΩ, lalu IO2 (dan 2 kΩ ke GND)'), ((25, 90, 210), 'ECHO 2', '1 kΩ, lalu IO12 (dan 2 kΩ ke GND)'), ((130, 60, 200), 'SDA LCD', 'IO14'), ((240, 120, 20), 'SCL LCD', 'IO15')]
y = 1090; d.text(q(48, y-10), 'Sambungan kabel', font=f(42, 800), fill=NAVY); y += 58
for i, (c, a, b) in enumerate(T):
    d.rounded_rectangle(q(40, y, 1040, y+66), 14*k, fill='white'); d.rounded_rectangle(q(60, y+26, 132, y+40), 7*k, fill=c); i or d.rounded_rectangle(q(96, y+26, 132, y+40), 7*k, fill=(15, 15, 15)); d.text(q(156, y+33), a, font=f(31, 800), fill=NAVY, anchor='lm'); tulis(430, y+33, b, f(29, 600), (40, 60, 90)); y += 74
tulis(48, y+24, 'Putar sekrup step-down sampai keluarannya 5,0 V dulu, baru sambungkan.', f(28, 700), (180, 30, 30)); tulis(48, y+62, 'Resistor 1 kΩ dan 2 kΩ menurunkan ECHO 5 V menjadi 3,3 V.', f(28, 600), NAVY); im.save(out)
