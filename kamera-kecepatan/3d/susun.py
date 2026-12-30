"""Susunan layar 9:16: judul, adegan jalan (atas), rangkaian (bawah), kaki."""
import sys, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
W, H, YA, HA, HB = 1080, 1920, 170, 700, 840; YB = YA+HA; NAVY, KUNING, LANGIT = (20, 44, 84), (255, 205, 40), (232, 245, 252)
class Gambar:
    def __init__(s, repo): s.F = repo+'/template/node_modules/@fontsource/baloo-2/files/baloo-2-latin-%d-normal.woff2'; s.repo = repo; s.im = Image.new('RGB', (W, H), LANGIT); s.d = ImageDraw.Draw(s.im)
    def f(s, n, w=700): return ImageFont.truetype(s.F % w, n)
    def pil(s, x, y, t, n=26, latar=NAVY, warna='white', ke=None):
        F = s.f(n); w = s.d.textlength(t, font=F)+n*1.15; h = n*1.5
        if ke: s.d.line((x, y, *ke), fill='white', width=4); s.d.ellipse((ke[0]-6, ke[1]-6, ke[0]+6, ke[1]+6), fill=KUNING, outline=NAVY, width=2)
        s.d.rounded_rectangle((x-w/2, y-h/2, x+w/2, y+h/2), 11, fill=latar, outline='white', width=3); s.d.text((x, y), t, font=F, fill=warna, anchor='mm')
    def kilat(s, x, y, r, kuat=1.0):
        """kilatan lampu flash"""
        n = int(r*4); yy, xx = np.mgrid[-n:n+1, -n:n+1]/r; q = np.hypot(xx, yy); L = 1.1*np.exp(-(q/.34)**2)+.40*np.exp(-(q/1.0)**2)
        for a in np.arange(4)*np.pi/4+.2: u, v = xx*np.cos(a)+yy*np.sin(a), -xx*np.sin(a)+yy*np.cos(a); L += (.8 if a < 2 else .5)*np.exp(-np.abs(v)/.035)*np.exp(-np.abs(u)/.55)
        x, y = int(x), int(y); A = np.zeros((H, W)); y0, y1, x0, x1 = max(0, y-n), min(H, y+n+1), max(0, x-n), min(W, x+n+1); A[y0:y1, x0:x1] = L[y0-y+n:y1-y+n, x0-x+n:x1-x+n]; A = np.clip(A*kuat, 0, 1)[..., None]
        s.im = Image.fromarray((np.asarray(s.im)*(1-A)+np.array([255, 253, 244])*A).astype('uint8')); s.d = ImageDraw.Draw(s.im)
    def kepala(s, a='Kamera Deteksi Kecepatan', b='ESP32-CAM + 2 sensor ultrasonik'):
        s.d.rectangle((0, 0, W, YA), fill=NAVY); l = Image.open(s.repo+'/template/assets/logo-santri-fisika.png').convert('RGBA').resize((146, 146), Image.LANCZOS); s.im.paste(l, (20, 12), l); s.d.text((190, 62), a, font=s.f(60, 800), fill='white', anchor='lm'); s.d.text((192, 124), b, font=s.f(36, 600), fill=KUNING, anchor='lm')
    def kaki(s, t='@santrifisika', b='Belajar fisika, makin dekat dengan Sang Pencipta'): s.d.rectangle((0, YB+HB, W, H), fill=NAVY); s.d.text((W/2, YB+HB+62), t, font=s.f(52, 800), fill='white', anchor='mm'); s.d.text((W/2, YB+HB+122), b, font=s.f(30, 600), fill=KUNING, anchor='mm')
if __name__ == '__main__':
    repo, atas, bawah, out = sys.argv[1:5]; g = Gambar(repo); g.kepala(); g.im.paste(Image.open(atas+'.png').convert('RGB').resize((W, HA), Image.LANCZOS), (0, YA)); g.im.paste(Image.open(bawah+'.png').convert('RGB').resize((W, HB), Image.LANCZOS), (0, YB)); J = json.load(open(atas+'.json')); P = lambda n: (J[n][0]*W, YA+J[n][1]*HA)
    Jb = json.load(open(bawah+'.json')); g.kilat(*P('flash'), 58); g.kilat(Jb['flash'][0]*W, YB+Jb['flash'][1]*HB, 95)
    a, b = P('s1'), P('s2'); y = a[1]-24; x0, x1 = a[0]+66, b[0]-66; g.d.line((x0, y, x1, y), fill=KUNING, width=5)
    for x, q in ((x0, 1), (x1, -1)): g.d.polygon([(x, y), (x+q*18, y-11), (x+q*18, y+11)], fill=KUNING)
    g.pil((x0+x1)/2, y, '5 meter', 27, KUNING, NAVY)
    for n, t in (('s1', 'Sensor 1'), ('s2', 'Sensor 2'), ('kam', 'Kamera + LCD')): x, y = P(n); g.pil(min(x, W-112), y-24, t, 25)
    g.d.rectangle((0, YB-5, W, YB+5), fill=KUNING); g.kaki(); g.im.save(out)
