"""Mobil kota 3D (satuan meter, menghadap +x, roda di z=0). Bodi dipahat, material dibagi menurut posisi."""
import bpy, math, sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pahat import *
import maskot as mk
from PIL import Image, ImageDraw, ImageFont
def poligon(x, z, P):
    """jarak bertanda ke poligon 2D"""
    P = np.array(P, float); d = np.full(x.shape, 1e9); s = np.ones(x.shape)
    for i in range(len(P)):
        a, b = P[i], P[i-1]; ex, ez = b-a; wx, wz = x-a[0], z-a[1]; t = np.clip((wx*ex+wz*ez)/(ex*ex+ez*ez), 0, 1); d = np.minimum(d, (wx-ex*t)**2+(wz-ez*t)**2)
        c1, c2, c3 = z >= a[1], z < b[1], ex*wz > ez*wx; s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
    return s*np.sqrt(d)
XR, XF, RB = -1.27, 1.30, .315      # sumbu roda belakang, depan, jari-jari
PROFIL = [(-1.98, .30), (-2.05, .42), (-2.06, .66), (-2.00, .92), (-1.93, 1.02), (-1.70, 1.38), (-1.52, 1.475), (-.9, 1.52), (-.1, 1.515), (.30, 1.45), (1.02, 1.03), (1.50, .955), (1.86, .84), (2.02, .68), (2.06, .48), (2.02, .30), (1.9, .22), (-1.86, .22)]
KENDALI = PROFIL; PROFIL = [tuple(p) for p in mk.halus(KENDALI[:-1], 6)]+KENDALI[-1:]
_peta = None                          # peta jarak profil halus, diisi perhalus()
def profil(x, z):
    if _peta is None: return poligon(x, z, PROFIL)
    from scipy.ndimage import map_coordinates
    a, x0, z0, h = _peta; return map_coordinates(a, [(np.asarray(x)-x0)/h, (np.asarray(z)-z0)/h], order=1, mode='nearest', prefilter=False)
KACA_S = [(-1.52, 1.035), (-1.45, 1.27), (-1.22, 1.405), (-.1, 1.43), (.27, 1.375), (.86, 1.035)]
def bodi_sdf(p):
    x, y, z = p; a = np.abs(y); d1 = profil(x, z)-.03
    w = np.where(z < .98, .845-.16*np.clip((.45-z)/.3, 0, 1)**2-.03*np.clip((z-.72)/.26, 0, 1)**2, .815-.235*np.clip((z-.98)/.5, 0, 1)**1.15)
    w = w+.016*np.exp(-((z-.80)/.035)**2)-.012*np.exp(-((z-.56)/.10)**2)*np.exp(-(x/1.0)**4); u = np.clip(np.abs(x+.02)/2.06, 0, 1); w = w*(1-.20*u**6-.05*u**3)
    for cx in (XR, XF): w = w+.028*np.exp(-((np.sqrt((x-cx)**2+(z-RB)**2)-.395)/.05)**2)*(z < .85)          # bibir spatbor
    d = smax(d1, a-w, .075)
    for cx in (XR, XF): d = smax(d, -np.maximum(np.sqrt((x-cx)**2+(z-RB)**2)-.372, .5-a), .02)
    d = smax(d, -np.maximum(poligon(x, z, [(1.8, .36), (1.8, .50), (2.3, .52), (2.3, .34)]), a-.52), .02)      # lubang udara depan
    return d
def bagian(P, me):
    """0 cat, 1 kaca, 2 hitam, 3 lampu depan, 4 lampu belakang, 5 garis pintu, 6 krom"""
    x, y, z = P; a = np.abs(y); n = np.empty(len(me.polygons)*3, np.float32); me.polygons.foreach_get('normal', n); n = n.reshape(-1, 3); m = np.zeros(len(x), int); samping = np.abs(n[:, 1]) > .55
    m[z < .285] = 2; q = poligon(x, z, KACA_S); m[samping & (q < 0) & (z > 1.0)] = 1; m[samping & (np.abs(x+.36) < .035) & (q < 0)] = 2; m[samping & (np.abs(q) < .012)] = 2; m[samping & (np.abs(x+1.17) < .02) & (q < 0)] = 2
    dp = (x > .30) & (x < 1.0) & (z > 1.03) & (~samping) & (a < .60+.16*(1.45-z)/.42) & (z < 1.44); m[dp] = 1; m[(x > .98) & (x < 1.06) & (a < .74) & ~samping & (z > .98)] = 2
    bl = (x < -1.60) & (z > 1.07) & (z < 1.40) & (~samping) & (a < .60); m[bl] = 1; m[(x > 1.5) & (z > .33) & (z < .53) & (a < .54)] = 2; m[(x > 1.8) & (np.abs(z-.62) < .035) & (a < .50)] = 2; m[(x > 1.8) & (np.abs(z-.665) < .008) & (a < .52)] = 6
    ld = poligon(x, z, [(1.56, .80), (1.72, .855), (2.2, .80), (2.2, .66), (1.90, .665)]); m[(ld < 0) & (a > .47)] = 3; m[(np.abs(ld) < .009) & (a > .46) & (x > 1.5)] = 2
    lb = poligon(x, z, [(-1.70, .97), (-1.76, .78), (-2.2, .74), (-2.2, .97)]); m[(lb < 0) & (a > .50)] = 4; m[(np.abs(lb) < .008) & (a > .49) & (x < -1.6)] = 2
    for gx in (.92, -.36, -1.17): xx = gx+(.10*np.clip((.7-z)/.4, 0, 1) if gx == .92 else (-.0 if gx > -1 else .22*np.clip((.75-z)/.35, 0, 1))); m[samping & (np.abs(x-xx) < .0065) & (z > .34) & (z < 1.035) & (m == 0)] = 5
    m[samping & (np.abs(z-.335) < .006) & (x > -.95) & (x < 1.0)] = 5; m[(np.abs(x-1.52+.10*(a/.8)**2) < .007) & (a < .7) & (z > .85) & ~samping & (m == 0)] = 5; return m
def pelat(berkas, teks):
    im = Image.new('RGB', (860, 270), (244, 244, 242)); d = ImageDraw.Draw(im); d.rounded_rectangle((8, 8, 851, 261), 22, outline=(14, 14, 16), width=9)
    f = ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', 138); d.text((430, 112), teks, font=f, fill=(14, 14, 16), anchor='mm'); d.text((430, 222), '12 . 30', font=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', 48), fill=(14, 14, 16), anchor='mm'); im.save(berkas)
def bidang(nama, tengah, u, v, m, induk):
    c, u, v = map(np.array, (tengah, u, v)); me = bpy.data.meshes.new(nama); me.from_pydata([tuple(c-u-v), tuple(c+u-v), tuple(c+u+v), tuple(c-u+v)], [], [(0, 1, 2, 3)]); l = me.uv_layers.new(name='uv')
    for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): l.data[i].uv = q
    me.materials.append(m); o = bpy.data.objects.new(nama, me); bpy.context.scene.collection.objects.link(o); o.parent = induk; return o
def roda(x, y, s, induk):
    g = mk.kosong('roda', (x, y, RB), induk); n = 72; ban = mk.bahan('ban', (.012, .012, .012), .75); vl = mk.bahan('velg', (.62, .63, .65), .28, logam=1, lapis=.4); gl = mk.bahan('gelap', (.02, .02, .022), .5)
    def lathe(nm, pr, m): return loft(nm, [[(r*math.cos(2*math.pi*j/n), s*h, r*math.sin(2*math.pi*j/n)) for j in range(n)] for r, h in pr], m, g)
    lathe('ban', [(.205, .085), (.225, .098), (.27, .102), (.300, .092), (.313, .070), (.315, 0), (.313, -.08), (.29, -.10), (.2, -.10)], ban); lathe('bibir velg', [(.212, .078), (.206, .092), (.196, .088), (.188, .055), (.186, -.05)], vl); lathe('dalam', [(.19, .0), (.001, .0)], gl); lathe('cakram', [(.13, .02), (.13, .03), (.05, .035)], mk.bahan('rem', (.35, .35, .36), .35, logam=1)); lathe('dop', [(.045, .05), (.042, .078), (.03, .084), (.001, .084)], vl)
    for i in range(5):
        a = i*2*math.pi/5; P = []
        for rr, w, h in ((.03, .030, .072), (.10, .024, .078), (.17, .032, .080), (.192, .040, .074)):
            P.append([(rr*math.cos(a)-q*w*math.sin(a), s*(h-dz), rr*math.sin(a)+q*w*math.cos(a)) for q, dz in ((-1, .03), (-.75, 0), (.75, 0), (1, .03))])
        o = loft('jari', P, vl, g, tutup=False)
    return g
def perhalus(g, xmin=-.2, kali=2):
    """bagi segitiga bodi di depan xmin menjadi lebih kecil lalu paskan ke bentuk asli; untuk foto dari dekat"""
    o = next(c for c in g.children if c.name.startswith('bodi')); me = o.data; n = len(me.vertices); v = np.empty(n*3, np.float32); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3).astype(float); t = np.empty(len(me.polygons)*3, np.int32); me.loops.foreach_get('vertex_index', t); t = t.reshape(-1, 3)
    for _ in range(kali):
        pilih = v[t].mean(1)[:, 0] > xmin; f = t[pilih]; e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); u, inv = np.unique(e, axis=0, return_inverse=True); a, b, c = inv.reshape(3, -1)+len(v); v = np.concatenate([v, v[u].mean(1)])
        t = np.concatenate([t[~pilih], np.stack([f[:, 0], a, c], 1), np.stack([a, f[:, 1], b], 1), np.stack([c, b, f[:, 2]], 1), np.stack([a, b, c], 1)])
    global _peta; hh = .005; gx, gz = np.meshgrid(np.arange(xmin-.1, 2.3, hh), np.arange(.05, 1.7, hh), indexing='ij'); _peta = (poligon(gx, gz, [tuple(q) for q in mk.halus(KENDALI[:-1], 40)]+KENDALI[-1:]), xmin-.1, .05, hh)
    k = np.where(v[:, 0] > xmin+.03)[0]; p = v[k].T; h = .002; d = bodi_sdf(p); G = np.stack([bodi_sdf(p+h*q[:, None])-bodi_sdf(p-h*q[:, None]) for q in np.eye(3)])/(2*h); v[k] = (p-np.clip(d/np.maximum((G**2).sum(0), .2), -.006, .006)*G).T
    _peta = None; b = dari_array('bodi halus', v, t, [m for m in me.materials], None, g, bagian); bpy.data.objects.remove(o); return b
_mesh = {}
def mobil(nama, warna, tex, plat, res=.012):
    g = mk.kosong(nama, (0, 0, 0)); cat = mk.bahan('cat '+nama, warna, .32, logam=.25, lapis=1); kc = mk.bahan('kaca mobil', (.010, .014, .018), .06, lapis=1); ht = mk.bahan('hitam mobil', (.010, .010, .011), .4)
    ms = [cat, kc, ht, mk.bahan('lampu depan', (.75, .80, .85), .08, logam=.6, lapis=1), mk.bahan('lampu belakang', (.45, .006, .006), .12, lapis=1), mk.bahan('celah', (.004, .004, .004), .8), mk.bahan('krom', (.8, .8, .82), .1, logam=1)]
    if 'bodi' not in _mesh: o = mesh('bodi', bodi_sdf, ((-2.14, 2.14), (-.95, .95), (.16, 1.6)), res, ms, None, g, bagian); _mesh['bodi'] = o.data
    else: me = _mesh['bodi'].copy(); me.materials[0] = cat; o = bpy.data.objects.new('bodi', me); bpy.context.scene.collection.objects.link(o); o.parent = g
    R = [roda(x, s*.735, s, g) for x in (XR, XF) for s in (-1, 1)]
    dl = mk.bahan('dalam roda', (.006, .006, .006), .9); me = bpy.data.meshes.new('kolong'); v = [(x, y, z) for x in (-1.85, 1.85) for y in (-.5, .5) for z in (.2, .8)]; me.from_pydata(v, [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]); me.materials.append(dl); o = bpy.data.objects.new('kolong', me); bpy.context.scene.collection.objects.link(o); o.parent = g
    for s in (-1, 1):
        mesh('spion', lambda p: smin(ell(p, (.70, s*.925, 1.06), (.075, .10, .07)), kapsul(p, (.72, s*.78, 1.02), (.70, s*.9, 1.03), .022), .03), ((.55, .85), (min(s*.75, s*1.05), max(s*.75, s*1.05)), (.95, 1.16)), .008, cat, None, g)
        for hx in (-.22, -1.02): mk.kurva('gagang', mk.halus([(hx-.085, s*.838, .905), (hx-.07, s*.862, .908), (hx+.07, s*.866, .908), (hx+.085, s*.842, .905)], 5), .013, cat, g)
    pelat(f'{tex}/pelat_{nama}.png', plat); pm = mk.bahan('pelat '+nama, kasar=.4, tex=f'{tex}/pelat_{nama}.png')
    bidang('pelat depan', (2.105, 0, .435), (0, .215, 0), (0, 0, .0675), pm, g); bidang('pelat belakang', (-2.105, 0, .60), (0, -.215, 0), (0, 0, .0675), pm, g)
    return dict(akar=g, roda=R)
