"""Susunan layar 9:16: judul, adegan jalan (atas), rangkaian (bawah), kaki."""
import sys, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
W, H, YA, HA, HB = 1080, 1920, 170, 700, 840; YB = YA+HA; YK = 1680; NAVY, KUNING, LANGIT = (20, 44, 84), (255, 205, 40), (232, 245, 252)   # YK = awal bilah kaki, tepat di bawah kotak baterai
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
    def bilah(s, y0, y1):
        """bilah navy bermotif bintang delapan, dipakai kepala dan kaki di semua adegan"""
        h = y1-y0; u = np.linspace(0, 1, W)[None, :, None]; n = np.array([15, 34, 70])*(1-u)+np.array([30, 66, 122])*u; m = Image.fromarray(np.broadcast_to(n, (h, W, 3)).astype('uint8').copy()); o = Image.new('L', (W*2, h*2), 0); d = ImageDraw.Draw(o); r, k = 46, 132
        for b in range(-1, h*2//k+2):
            for c in range(-1, W*2//k+2):
                x, y = c*k+(k//2 if b % 2 else 0), b*k+20
                for q in (0, np.pi/4): p = [(x+r*np.cos(q+t*np.pi/2+np.pi/4), y+r*np.sin(q+t*np.pi/2+np.pi/4)) for t in range(4)]; d.line(p+p[:2], fill=30, width=3)
        m.paste(Image.new('RGB', (W, h), 'white'), (0, 0), o.resize((W, h), Image.LANCZOS)); s.im.paste(m, (0, y0)); s.d = ImageDraw.Draw(s.im)
    def logo(s, x, y, n):
        """logo bulat bercincin kuning, (x, y) = pusat"""
        c = Image.new('L', (n*4, n*4), 0); ImageDraw.Draw(c).ellipse((0, 0, n*4-1, n*4-1), fill=255); s.im.paste(Image.new('RGB', (n, n), KUNING), (int(x-n/2), int(y-n/2)), c.resize((n, n), Image.LANCZOS)); q = n-10; l = Image.open(s.repo+'/template/assets/logo-santri-fisika.png').convert('RGBA').resize((q, q), Image.LANCZOS); s.im.paste(l, (int(x-q/2), int(y-q/2)), l); s.d = ImageDraw.Draw(s.im)
    def kepala(s, a='Kamera Deteksi Kecepatan', b='ESP32-CAM + 2 ultrasonik'):
        s.bilah(0, YA); s.d.rectangle((0, YA-7, W, YA), fill=KUNING); s.logo(94, 82, 142); s.d.text((188, 54), a, font=s.f(56, 800), fill='white', anchor='lm'); F = s.f(35, 800); w = s.d.textlength('@santrifisika', font=F)+40; s.d.rounded_rectangle((188, 92, 188+w, 146), 27, fill=KUNING); s.d.text((188+w/2, 119), '@santrifisika', font=F, fill=NAVY, anchor='mm'); s.d.text((188+w+22, 119), b, font=s.f(33, 600), fill=(214, 230, 248), anchor='lm')
    def kaki(s, t='@santrifisika', b='Belajar fisika, makin mengenal Sang Pencipta'):
        """tanpa logo (sudah ada di kepala). Tulisan dirapatkan ke atas supaya tidak terpotong atau tertutup tombol di tepi bawah layar"""
        s.bilah(YK, H); s.d.rectangle((0, YK, W, YK+7), fill=KUNING); s.d.text((W/2, YK+47), t, font=s.f(50, 800), fill='white', anchor='mm'); s.d.text((W/2, YK+101), b, font=s.f(38, 700), fill=KUNING, anchor='mm')
if __name__ == '__main__':
    repo, atas, bawah, out = sys.argv[1:5]; g = Gambar(repo); g.kepala(); g.im.paste(Image.open(atas+'.png').convert('RGB').resize((W, HA), Image.LANCZOS), (0, YA)); g.im.paste(Image.open(bawah+'.png').convert('RGB').resize((W, HB), Image.LANCZOS), (0, YB)); J = json.load(open(atas+'.json')); P = lambda n: (J[n][0]*W, YA+J[n][1]*HA)
    Jb = json.load(open(bawah+'.json')); g.kilat(*P('flash'), 58); g.kilat(Jb['flash'][0]*W, YB+Jb['flash'][1]*HB, 95)
    a, b = P('s1'), P('s2'); y = a[1]-24; x0, x1 = a[0]+66, b[0]-66; g.d.line((x0, y, x1, y), fill=KUNING, width=5)
    for x, q in ((x0, 1), (x1, -1)): g.d.polygon([(x, y), (x+q*18, y-11), (x+q*18, y+11)], fill=KUNING)
    g.pil((x0+x1)/2, y, '5 meter', 27, KUNING, NAVY)
    for n, t in (('s1', 'Sensor 1'), ('s2', 'Sensor 2'), ('kam', 'Kamera + LCD')): x, y = P(n); g.pil(min(x, W-112), y-24, t, 25)
    g.d.rectangle((0, YB-5, W, YB+5), fill=KUNING); g.kaki(); g.im.save(out)
