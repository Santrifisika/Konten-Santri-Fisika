"""Maskot Santri Fisika 3D. Tinggi 100 satuan, wajah menghadap -y."""
import bpy, math, sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pahat import *
from PIL import Image, ImageDraw, ImageFilter
def L(r, g, b): f = lambda c: (c/255/12.92 if c <= 10 else ((c/255+.055)/1.055)**2.4); return (f(r), f(g), f(b))
KULIT, MERAH, BIRU, MUDA = L(240, 180, 136), L(224, 128, 104), L(38, 84, 168), L(92, 142, 220)
_m = {}; SKALA = 1.0          # isi dengan skala objek supaya kusut kain dan kulit tidak berlebihan
def bahan(nama, warna=(1, 1, 1), kasar=.5, attr=False, tex=None, kain=0, **k):
    if nama in _m: return _m[nama]
    m = bpy.data.materials.new(nama); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; I = b.inputs
    I['Base Color'].default_value = (*warna, 1); I['Roughness'].default_value = kasar; I['Metallic'].default_value = k.get('logam', 0)
    if attr: a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; nt.links.new(a.outputs[0], I['Base Color'])
    if tex: t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(tex); nt.links.new(t.outputs[0], I['Base Color'])
    if 'sss' in k: I['Subsurface Weight'].default_value = k['sss']; I['Subsurface Radius'].default_value = (1, .35, .2); I['Subsurface Scale'].default_value = k.get('skala', 1.2)*SKALA
    if 'lapis' in k: I['Coat Weight'].default_value = k['lapis']; I['Coat Roughness'].default_value = .04
    if 'bulu' in k: I['Sheen Weight'].default_value = k['bulu']; I['Sheen Roughness'].default_value = .4
    if kain:  # tenunan halus + kusut
        c = nt.nodes.new('ShaderNodeTexCoord'); prev = None
        for sk, ku, jr in ((kain, .12, .05), (.16, .55, .9)):
            n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sk; n.inputs['Detail'].default_value = 3; nt.links.new(c.outputs['Object'], n.inputs['Vector'])
            u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = ku; u.inputs['Distance'].default_value = jr*SKALA; nt.links.new(n.outputs[0], u.inputs['Height'])
            if prev: nt.links.new(prev, u.inputs['Normal'])
            prev = u.outputs[0]
        nt.links.new(prev, I['Normal'])
    _m[nama] = m; return m
def kosong(nama, pos, induk=None):
    o = bpy.data.objects.new(nama, None); bpy.context.scene.collection.objects.link(o); o.location = pos; o.empty_display_size = 1
    if induk: o.parent = induk
    return o
def kurva(nama, pts, jari, m, induk, tertutup=False, radius=None):
    c = bpy.data.curves.new(nama, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = jari; c.bevel_resolution = 6; c.use_fill_caps = True; s = c.splines.new('POLY'); s.points.add(len(pts)-1)
    for i, (a, p) in enumerate(zip(s.points, pts)): a.co = (*p, 1); a.radius = radius[i] if radius else 1
    s.use_cyclic_u = tertutup; s.use_smooth = True; c.materials.append(m); o = bpy.data.objects.new(nama, c); bpy.context.scene.collection.objects.link(o); o.parent = induk; return o
def halus(pts, n=8):
    """Catmull-Rom"""
    P = [np.array(p, float) for p in pts]; P = [2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; out = []
    for i in range(1, len(P)-2):
        for k in range(n): t = k/n; out.append(.5*(2*P[i]+(P[i+1]-P[i-1])*t+(2*P[i-1]-5*P[i]+4*P[i+1]-P[i+2])*t*t+(3*P[i]-P[i-1]-3*P[i+1]+P[i+2])*t**3))
    return out+[P[-2]]

# ---------- tekstur ----------
def tekstur(d):
    n = 1024; im = Image.new('RGB', (n, n), (128, 22, 38)); g = ImageDraw.Draw(im, 'RGBA')
    for a in (0, 1):
        def garis(x, w, c): g.rectangle((x, 0, x+w, n) if a else (0, x, n, x+w), fill=c)
        for k in range(4):
            x = k*256; garis(x+20, 96, (70, 8, 20, 120)); garis(x+60, 10, (240, 214, 208, 150)); garis(x+150, 60, (166, 40, 54, 120)); garis(x+176, 5, (238, 206, 200, 170)); garis(x+190, 5, (238, 206, 200, 170)); garis(x+236, 8, (24, 20, 50, 160))
    r = np.random.default_rng(1).normal(0, 5, (n, n, 1)); im = Image.fromarray(np.clip(np.asarray(im)+r, 0, 255).astype('uint8')); im.save(d+'/sarung.png')
    w, h = 4096, 300; im = Image.new('RGB', (w, h), (44, 24, 14)); g = ImageDraw.Draw(im); e = (212, 152, 58); t = (246, 208, 120)
    for y in (10, 262): g.rectangle((0, y, w, y+26), fill=e); g.rectangle((0, y+9, w, y+15), fill=t)
    s = w//32
    for i in range(33):
        x = i*s; g.polygon([(x-s//2, 150), (x, 60), (x+s//2, 150), (x, 240)], outline=e, width=13); g.polygon([(x-24, 150), (x, 108), (x+24, 150), (x, 192)], fill=t)
        x += s//2; g.polygon([(x-22, 52), (x+22, 52), (x, 92)], fill=e); g.polygon([(x-22, 248), (x+22, 248), (x, 208)], fill=e)
    im.save(d+'/peci.png')

# ---------- kepala ----------
CX, CZ, ME = 4.4, 80.4, 4.3
def dasar_kepala(p):
    x, y, z = p; a = np.abs(x); q = [a, y, z]
    d = smin(ell(p, (0, .6, 83), (11.0, 11.6, 11.2)), ell(p, (0, -1.9, 75.8), (9.3, 8.9, 8.9)), 5)
    d = smin(d, ell(p, (0, -7.6, 69.3), (3.6, 2.9, 2.5)), 3.2); d = smin(d, ell(q, (5.5, -7.3, 75.6), (3.3, 2.7, 2.8)), 2.4)
    return d
JENGGOT = 1.0                                    # 0 = dagu bersih (dipakai santri.py)
LEBAR, BULAT = ME, 0.0                           # setengah lebar mulut; bulat 0 = senyum D, 1 = lonjong (O, U). Diatur oleh wajah()
def mulut2d(p, buka, senyum):
    x, z = p[0], p[2]; t = np.sqrt(np.clip(1-(x/LEBAR)**2, 0, 1)); g = 73.0+senyum*x*x; atas = g+BULAT*.36*buka*t; bawah = g-(1-BULAT*.36)*buka*t
    return np.maximum(np.maximum(z-atas, bawah-z)*.85, np.abs(x)-LEBAR)
def kepala_sdf(p, buka=3.0, senyum=.07):
    x, y, z = p; a = np.abs(x); q = [a, y, z]; d = dasar_kepala(p)
    d = smin(d, kapsul(p, (0, 1.6, 74), (0, 2.2, 58), 5.3), 2.2)
    t = ell(q, (11.3, 1.6, 79), (1.35, 2.9, 3.9)); t = smax(t, -ell(q, (12.7, .7, 79.4), (1.0, 1.8, 2.7)), .6); d = smin(d, t, .9)
    d = smax(d, -ell(q, (CX, -13.0, CZ), (3.5, 2.7, 2.7)), 1.8)
    h = smin(kapsul(p, (0, -10.3, 82), (0, -12.3, 77.8), .95, 1.35), ell(p, (0, -12.9, 77.0), (1.95, 1.75, 1.6)), 1.0); h = smin(h, ell(q, (1.75, -11.7, 76.6), (1.05, 1.35, 1.05)), .7)
    d = smin(d, h, 1.5); d = smax(d, -ell(q, (.85, -12.6, 75.45), (.5, .7, .35)), .3)
    m = mulut2d(p, max(buka, .12), senyum); d0 = d
    if buka > .3 and BULAT > .4: d = smin(d, ell(p, (0, -9.4, 73-.14*buka), (LEBAR+1.3, 2.0+.5*BULAT, buka*.55+1.2)), 1.6); d0 = d   # bibir maju saat O dan U
    if buka > .3: bibir = np.sqrt(m*m+(d0+.05)**2)-(.52+.16*BULAT); d = smin(d, bibir, .7); return smax(d, -np.maximum(m, y+7.2), .22)
    return smax(d, -(np.sqrt(np.maximum(m, 0)**2+d0*d0)-.3), .3)
def permukaan(x, z, luar=0):
    """y permukaan muka pada (x, z)"""
    y = np.linspace(-16, 0, 1601); d = kepala_sdf([np.full_like(y, x), y, np.full_like(y, z)], 0.1); return float(y[np.argmax(d <= luar)])
def warna_kepala(buka, senyum):
    def f(P):
        x, y, z = P; a = np.abs(x); n = len(x); c = np.tile(np.array(KULIT), (n, 1)); mer = np.array(MERAH)
        def campur(w, t): w = np.clip(w, 0, 1)[:, None]; c[:] = c*(1-w)+np.array(t)*w
        campur(.50*np.exp(-(((a-6.3)/2.4)**2+((z-75.8)/1.9)**2))*(y < -4), mer); campur(.42*np.exp(-((x/2)**2+((z-76.8)/1.6)**2))*(y < -11), mer); campur(.45*(a > 11.0), mer)
        m = mulut2d(P, max(buka, .12), senyum); d = dasar_kepala(P); campur(np.where((y < -7) & (d > -.7), np.clip((1.0-m)/(.45 if buka > .3 else 1.0), 0, 1), 0)*(.75 if buka > .3 else .5*np.exp(-(x/3.7)**6)), L(198, 92, 84)); campur(np.where((m < .08) & (d < -.45) & (y > -12.5-BULAT), 1, 0) if buka > .3 else 0*x, L(92, 18, 26))
        jg = np.exp(-((x/2.3)**4+((z-68.6)/1.7)**4))*(y < -5.5)+.8*np.exp(-((x/.9)**2+((z-(73-max(buka, .7)-.95))/.45)**2))*(y < -8); rb = np.sin(x*23+z*3)*np.sin(z*17+x*5)*.12+.62; campur(jg*rb*JENGGOT, L(52, 36, 30)); return c
    return f
def wajah(r, buka, senyum, lebar=ME, bulat=0.0):
    """kulit muka + gigi + lidah untuk satu bentuk mulut; dipakai lagi untuk gerak bicara"""
    global LEBAR, BULAT
    LEBAR, BULAT = lebar, bulat
    kl = _m['kulit']; ada = set(bpy.data.objects)
    mesh('muka', lambda p: kepala_sdf(p, buka, senyum), ((-14, 14), (-15.5, 13.2), (58, 95)), .17, kl, warna_kepala(buka, senyum), r)
    if buka > .8 and bulat < .8:
        mesh('gigi', lambda p: smax(smax(np.abs(np.sqrt(p[0]**2*.9+(p[1]+1.2)**2)-8.35)-.35, np.maximum(p[2]-74.6-.05*p[0]**2, 71.75+senyum*p[0]**2-p[2]), .25), np.maximum(np.abs(p[0])-4.4, p[1]+4), .2), ((-5, 5), (-11, -4), (70, 77)), .12, bahan('gigi', L(250, 248, 242), .2, lapis=.6), None, r)
        if buka > 1.5: mesh('lidah', lambda p: ell(p, (0, -7.6, 73-buka+.15), (2.7, 2.6, .95)), ((-3.5, 3.5), (-11, -4), (66, 75)), .16, bahan('lidah', L(226, 104, 106), .35, sss=.2), None, r)
    LEBAR, BULAT = ME, 0.0; return [o for o in bpy.data.objects if o not in ada]
def kepala(d, buka=3.0, senyum=.07, alis=0, kelopak=.0):
    g = kosong('kepala', (0, 1.8, 66)); r = kosong('isi kepala', (0, -1.8, -64.5), g); kl = bahan('kulit', KULIT, .46, attr=True, sss=.28, skala=1.4, lapis=.06)
    wajah(r, buka, senyum)
    # mata
    mt = bahan('mata', (1, 1, 1), .18, attr=True, lapis=1); R = 2.85; yc = -8.55
    for s in (-1, 1):
        e = kosong('mata%+d' % s, (s*CX, yc, CZ), r); n = 72; ring = []; col = []
        for i in range(61):
            a = math.pi*(i/60)*.62; ring.append([(R*math.sin(a)*math.cos(2*math.pi*j/n), -R*math.cos(a), R*math.sin(a)*math.sin(2*math.pi*j/n)) for j in range(n)])
        v = np.array(ring).reshape(-1, 3); t = np.array([q for i in range(60) for j in range(n) for q in ((i*n+j, (i+1)*n+j, (i+1)*n+(j+1) % n), (i*n+j, (i+1)*n+(j+1) % n, i*n+(j+1) % n))])
        def wm(P):
            a = np.degrees(np.arccos(np.clip(-P[1]/R, -1, 1))); th = np.arctan2(P[2], P[0]); c = np.tile(np.array(L(248, 246, 243)), (len(a), 1))
            ir = np.array(L(92, 52, 26))*(1+.35*np.sin(th*19)*np.sin(th*7+1))[:, None]*np.clip(.55+(a-13)/22, .5, 1.15)[:, None]; k = np.clip((32-a)/1.6, 0, 1)[:, None]; c = c*(1-k)+ir*k
            k = (np.clip(1-np.abs(a-31)/2.6, 0, 1)*.8)[:, None]; c = c*(1-k)+np.array(L(30, 16, 10))*k; k = np.clip((15-a)/1.4, 0, 1)[:, None]; return c*(1-k)+.004*k
        dari_array('bola mata', v, t, mt, wm, e)
        for nm, a0, a1, rr in (('atas', 33-kelopak*60, 118, 3.02), ('bawah', -118, -36, 2.98)):   # kelopak = potongan bola
            q = [[(rr*math.sin(b)*1.0, -rr*math.cos(b)*math.cos(math.radians(a)), rr*math.cos(b)*math.sin(math.radians(a))) for b in np.linspace(-math.pi/2, math.pi/2, 40)] for a in np.linspace(a0, a1, 24)]
            k = loft('kelopak '+nm, q, bahan('kulit kelopak', L(228, 168, 128), .5, sss=.2), e, tutup=False, tebal=.22); k.name = f'kelopak {nm}{s:+d}'
        w = [(3.12*math.sin(b), -3.12*math.cos(b)*math.cos(math.radians(33-kelopak*60)), 3.12*math.cos(b)*math.sin(math.radians(33-kelopak*60))) for b in np.linspace(-1.15, 1.15, 24)]; kurva('bulu mata', w, .17, bahan('rambut', L(20, 15, 14), .55), e)
        # alis
        pt = [(s*x, permukaan(s*x, z)-.12, z) for x, z in halus([(1.9, 84.3+alis*.6), (3.6, 85.2+alis), (5.6, 85.3+alis), (7.7, 84.0+alis*.7)], 7)]
        kurva('alis%+d' % s, pt, .62, bahan('rambut'), r, radius=[.75, .85, .95, 1, 1, 1, 1, 1, 1, 1, 1, 1, .95, .9, .85, .8, .75, .68, .6, .5, .4, .3][:len(pt)])
    # rambut
    def rambut(p):
        x, y, z = p; h = ell(p, (0, .6, 83), (11.45, 12.05, 11.6)); lt = np.where(y > 4, 73.5, np.where(y > -1.2, 82.6, 78.6)); k = np.clip((y-1.5)/3, 0, 1); lt = np.where(y > -1.2, 82.6-9.4*k, 78.4); lt = np.where(y < -4.2, 86.5, lt)
        return smax(np.maximum(h, -(h+1.6)), lt-z, .8)
    mesh('rambut', rambut, ((-13, 13), (-13, 14), (71, 95)), .2, bahan('rambut'), None, r)
    # kacamata
    hk = bahan('bingkai', (.006, .006, .007), .16, lapis=.8); yk = -13.35
    for s in (-1, 1):
        k = kosong('lensa%+d' % s, (s*4.65, yk, 80.3), r); k.rotation_euler[2] = s*math.radians(9); hw, hh, rc = 3.95, 3.05, 1.35; P = []
        for cx, cz, a0 in ((hw-rc, hh-rc, 0), (-hw+rc, hh-rc, 90), (-hw+rc, -hh+rc, 180), (hw-rc, -hh+rc, 270)): P += [(cx+rc*math.cos(math.radians(a0+q*9)), 0, cz+rc*math.sin(math.radians(a0+q*9))) for q in range(11)]
        kurva('bingkai', P, .46, hk, k, True); me = bpy.data.meshes.new('kaca'); me.from_pydata(P, [], [tuple(range(len(P)))]); me.materials.append(kaca()); o = bpy.data.objects.new('kaca', me); bpy.context.scene.collection.objects.link(o); o.parent = k
        kurva('gagang', halus([(s*8.45, -12.75, 81.4), (s*10.2, -10.6, 81.6), (s*11.75, -4, 81.7), (s*11.75, 1.5, 81.5), (s*11.6, 4, 79.2)], 6), .36, hk, r)
    kurva('jembatan', halus([(-.95, yk+.05, 80.9), (0, yk-.25, 81.35), (.95, yk+.05, 80.9)], 6), .4, hk, r)
    # peci
    N = 160; th = np.linspace(0, 2*math.pi, N, endpoint=False)
    def cincin(rx, ry, z, m=2.25): c, s = np.cos(th), np.sin(th); return np.stack([rx*np.sign(c)*np.abs(c)**(2/m), .6+ry*np.sign(s)*np.abs(s)**(2/m), np.full(N, z)], 1)
    pr = [(11.55, 12.15, 87.2), (11.75, 12.35, 87.1), (11.8, 12.4, 87.4), (11.7, 12.3, 90), (11.4, 12.1, 94), (11.1, 11.9, 97.2), (10.9, 11.75, 98.1), (10.5, 11.3, 98.7), (9.7, 10.5, 98.95), (6, 7, 98.75), (2, 4, 98.35), (.01, 2.5, 98.2)]
    loft('peci', [cincin(*a) for a in pr], bahan('beludru', (.007, .007, .008), .85, bulu=.5, kain=5), r)
    b = loft('pita peci', [cincin(11.86, 12.46, 87.25), cincin(11.98, 12.58, 87.4), cincin(11.9, 12.5, 90.9), cincin(11.76, 12.36, 91.05)], bahan('pita peci', kasar=.42, tex=d+'/peci.png', kain=6), r, uv=lambda a, u: (u*1.0, a)); b.data.update()
    return g
def kaca():
    if 'kaca' in _m: return _m['kaca']
    m = bpy.data.materials.new('kaca'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); x = nt.nodes.new('ShaderNodeMixShader'); t = nt.nodes.new('ShaderNodeBsdfTransparent'); g = nt.nodes.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .02
    x.inputs[0].default_value = .03; nt.links.new(t.outputs[0], x.inputs[1]); nt.links.new(g.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], o.inputs[0]); _m['kaca'] = m; return m

# ---------- badan ----------
def torso_sdf(p):
    x, y, z = p; a = np.abs(x)
    d = smin(ell(p, (0, .8, 55), (12.6, 8.3, 12)), ell(p, (0, .4, 45), (12.1, 8.9, 15)), 4); d = smin(d, smax(np.sqrt((x/12.5)**2+((y-.4)/9.5)**2)*10.6-10.6, np.abs(z-41)-6, 1), 3); d = smin(d, kapsul([a, y, z], (0, 1.2, 60.4), (11.0, 1.0, 58.6), 3.3, 4.1), 4.0)
    d += .16*np.sin(z*.85+a*.55+np.sin(a*.9)*1.3)*np.exp(-((z-43)/7)**2)*(a/12)+.13*np.sin(z*1.1-a*1.4)*np.exp(-((z-56)/4)**2)*np.clip(a-7, 0, 4)/4
    d = np.where(y < 0, d-.16*np.clip((1.25-a)/.12, 0, 1), d)                         # lajur kancing
    ks = np.maximum(np.abs(x-6.1)-2.6, np.abs(z-54.6)-2.9); d = np.where(y < 0, d-.17*np.clip(-ks/.1, 0, 1), d)   # saku
    return smax(d, 37.2-z, .5)
def depan(x, z):
    y = np.linspace(-14, 0, 1401); return float(y[np.argmax(torso_sdf([np.full_like(y, x), y, np.full_like(y, z)]) <= 0)])
def badan(d):
    g = kosong('badan', (0, 0, 0)); km = bahan('kemeja', BIRU, .72, kain=7, bulu=.25)
    mesh('kemeja', torso_sdf, ((-17, 17), (-10.5, 11.5), (36, 68)), .2, km, None, g)
    kc = bahan('kancing', L(236, 240, 246), .25, lapis=.4)
    for z in (59.8, 54.4, 49, 43.6, 39.0):
        y = depan(0, z); n = 28; o = loft('kancing', [[(r*math.cos(2*math.pi*j/n), y+h, z+r*math.sin(2*math.pi*j/n)) for j in range(n)] for r, h in ((.62, .1), (.62, -.1), (.5, -.2), (.36, -.15), (.01, -.14))], kc, g)
    y = depan(4.9, 57.4)-.2; kurva('pena', [(4.9, y, 55.5), (4.9, y-.05, 60.2)], .42, bahan('pena', L(40, 200, 226), .25, lapis=.6), g); kurva('jepit', [(4.9, y-.5, 57.0), (4.9, y-.52, 59.6)], .14, bahan('perak', (.8, .8, .82), .25, logam=1), g)
    # kerah: berdiri mengelilingi leher, daunnya rebah mengikuti bahu, ujung depan runcing
    def dorong(q, jarak):
        q = np.array(q, float); f = lambda v: float(torso_sdf([np.array([c]) for c in v])[0])
        for _ in range(25):
            e = f(q)
            if e >= jarak-.01: break
            gr = np.array([f(q+np.eye(3)[k]*.05)-e for k in range(3)])/.05; q += gr/max(np.linalg.norm(gr), .2)*(jarak-e)
        return q
    for s in (-1, 1):
        ring = []
        for a in np.linspace(math.radians(9), math.radians(180), 60):
            u = math.degrees(a); f = max(0, 1-abs(u-21)/(13 if u < 21 else 30))**1.3; dp = max(0, math.cos(a)); sn, cs = s*math.sin(a), -math.cos(a); zt = 66.9-2.6*dp**2
            A = np.array((5.75*sn, 1.9+6.1*cs, zt-2.6)); B = np.array((6.1*sn, 1.9+6.5*cs, zt-.25)); T = np.array((6.6*sn, 1.9+7.0*cs, zt)); M = np.array((7.5*sn, 1.8+7.9*cs, zt-1.7-.8*f)); C = np.array(((8.9+.6*f)*sn, 1.6+(9.0+.8*f)*cs, 62.3-5.0*f-.4*dp))
            ring.append([A, B, T, dorong(M, .5), dorong((M+C)/2, .42), dorong(C, .34)])
        o = loft('kerah', ring, km, g, tutup=False, tebal=.4); q = o.modifiers.new('u', 'SUBSURF'); q.levels = q.render_levels = 1
    # sarung
    N = 200; ring = []; th = np.linspace(0, 2*math.pi, N, endpoint=False)
    for z in np.linspace(41, 4.2, 46):
        t = (41-z)/36.8; f = -np.cos(th); lip = np.clip((np.sin(th-.30)*8), -1, 1)*np.exp(-((((th-math.pi*1.5+.25+math.pi) % (2*math.pi))-math.pi)/.55)**2)*.55; gel = (np.sin(th*7+1)+.6*np.sin(th*11))*.32*t**1.5
        ms = min(1, (41-z)/5); rx, ry = 10.6+.9*ms+1.2*t+lip*1.7+gel*1.5, 7.8+.8*ms+1.7*t+lip*1.7+gel*1.5; ring.append(np.stack([rx*np.cos(th), .4+ry*np.sin(th), np.full(N, z)+(np.sin(th*3)*.12*t)], 1))
    o = loft('sarung', ring, bahan('sarung', kasar=.8, tex=d+'/sarung.png', kain=7, bulu=.2), g, uv=lambda a, u: (u*3.0, 1-a*1.5), tebal=.35)
    kt = bahan('kulit kaki', L(222, 164, 124), .5, sss=.2); sd = bahan('sandal', L(84, 48, 26), .55)
    for s in (-1, 1):
        mesh('kaki', lambda p: smin(ell(p, (s*5, -5.2, 2.6), (2.5, 6.2, 1.7)), kapsul(p, (s*5, 0, 2.6), (s*5, 0, 8), 2.2), 2), ((s*5-3.5, s*5+3.5), (-12, 4), (.4, 8)), .22, kt, None, g)
        mesh('sol', lambda p: smax(ell(p, (s*5, -4.6, .5), (3.2, 7.6, 3)), np.abs(p[2]-.65)-.65, .3), ((s*5-4, s*5+4), (-13, 4), (-.4, 2)), .2, sd, None, g)
        kurva('tali', halus([(s*5-2.75, -5.4, 1.2), (s*5-1.9, -5.8, 3.6), (s*5, -6.1, 4.55), (s*5+1.9, -5.8, 3.6), (s*5+2.75, -5.4, 1.2)], 6), .75, sd, g)
    return g

# ---------- lengan ----------
def tangan_sdf(pose, s):
    J = [(-1.72, 4.1, .66), (-.55, 4.6, .68), (.62, 4.3, .66), (1.72, 3.4, .58)]     # telunjuk di sisi -x (dibalik oleh s)
    def f(p):
        x = p[0]*s; q = [x, p[1], p[2]]; d = balok(q, (0, 0, -2.9), (2.15, .85, 2.3), .8); d = smin(d, kapsul(q, (0, 0, 1.5), (0, 0, -1.2), 1.75, 1.6), 1.2)
        jr = 99
        for i, (jx, pj, r) in enumerate(J):
            a = (jx, 0, -4.8); lurus = pose == 'buka' or (pose == 'tunjuk' and i == 0) or (pose == 'dua' and i < 2)
            k = (0, 1.5)[i > 0]*(1 if i else -1) if pose == 'dua' else 0
            if lurus: b = (jx*1.18+(k-.6)*.5*(pose == 'dua'), -.1, -4.8-pj*.55); c = (jx*1.28+(k-.6)*(pose == 'dua'), -.2, -4.8-pj)
            elif pose == 'santai': b = (jx*1.05, -.5, -4.8-pj*.5); c = (jx*.98, -1.6, -4.8-pj*.88)
            else: b = (jx, -1.9, -5.5); c = (jx*.95, -2.4, -3.7)
            jr = np.minimum(jr, np.minimum(kapsul(q, a, b, r*1.04, r), kapsul(q, b, c, r, r*.84)))
        d = smin(d, jr, .4)
        if pose == 'jempol': t = ((-1.9, -.3, -1.2), (-3.9, -.6, -1.6), (-6.6, -.7, -1.2))
        elif pose in ('tunjuk', 'dua'): t = ((-1.9, -.5, -1.8), (-1.9, -2.3, -3.6), (-.3, -3.1, -4.6))
        elif pose == 'buka': t = ((-1.8, -.2, -1.6), (-3.4, -.6, -3.2), (-4.3, -.8, -4.8))
        else: t = ((-1.8, -.3, -1.6), (-2.9, -1.0, -3.4), (-2.9, -1.5, -5.0))
        return smin(d, np.minimum(kapsul(q, t[0], t[1], .95, .82), kapsul(q, t[1], t[2], .82, .7)), .6)
    return f
def lengan(s, induk, pose='santai'):
    """s=-1 tangan kanan maskot (kiri layar). Kembalikan (bahu, siku, pergelangan)"""
    km, mu, kl = bahan('kemeja'), bahan('kemeja muda', MUDA, .7, kain=7), bahan('kulit tangan', L(232, 176, 136), .48, sss=.25)
    b = kosong('bahu%+d' % s, (s*11.7, 1.0, 58.7), induk); e = kosong('siku%+d' % s, (0, 0, -12.6), b); w = kosong('tangan%+d' % s, (0, 0, -12.2), e)
    ker = lambda p, u: .13*np.sin(p[2]*.9+p[0]*.5+u)*np.sin(p[1]*.7+p[2]*.31+u)
    mesh('lengan atas', lambda p: kapsul(p, (0, 0, 0), (0, 0, -12.6), 4.05, 3.45)+ker(p, 0), ((-5, 5), (-5, 5), (-17, 5)), .22, km, None, b)
    mesh('lengan bawah', lambda p: smax(kapsul(p, (0, 0, 0), (0, 0, -9), 3.45, 3.2)+ker(p, 2), -6.0-p[2], .4), ((-5, 5), (-5, 5), (-8, 5)), .22, km, None, e)
    r = lambda p: np.sqrt(p[0]**2+p[1]**2)
    mesh('gulungan', lambda p: smax(np.abs(r(p)-3.15)-.55, np.abs(p[2]+6.4)-1.5, .5)+.06*np.sin(p[2]*4+p[0]), ((-5, 5), (-5, 5), (-9, -4)), .18, mu, None, e)
    mesh('kulit lengan', lambda p: kapsul(p, (0, 0, -4), (0, 0, -12.4), 2.65, 1.75), ((-4, 4), (-4, 4), (-15, -1)), .22, kl, None, e)
    mesh('telapak', tangan_sdf(pose, -s), ((-6, 6), (-5, 3), (-11, 3.5)), .15, kl, None, w)
    if s > 0:
        jm = bahan('jam', (.01, .01, .012), .35, lapis=.5); mesh('tali jam', lambda p: smax(np.abs(r(p)-2.1)-.28, np.abs(p[2]+11.2)-.95, .2), ((-3, 3), (-3, 3), (-13, -9.5)), .14, jm, None, e)
        n = 40; loft('muka jam', [[(q*math.cos(2*math.pi*j/n), h, -11.2+q*math.sin(2*math.pi*j/n)) for j in range(n)] for q, h in ((1.45, -1.9), (1.45, -2.7), (1.25, -2.85), (1.15, -2.7), (.01, -2.7))], jm, e)
    return b, e, w
POSE = {'santai': ((4, 7, 0), (-18, 0, 0), (0, 0, 0)), 'tunjuk': ((8, 80, 0), (0, 12, 0), (0, 0, 0)), 'sapa': ((0, 128, 0), (0, 34, 0), (0, 0, 0)), 'pinggang': ((14, 46, 0), (-30, -98, 0), (0, 40, 0))}
def atur(sendi, s, pose):
    for o, r in zip(sendi, POSE[pose]): o.rotation_euler = (math.radians(r[0]), -s*math.radians(r[1]), s*math.radians(r[2]))
def maskot(d, kanan='tunjuk', kiri='santai', **kw):
    if not os.path.exists(d+'/peci.png'): tekstur(d)
    g = kosong('MASKOT', (0, 0, 0)); b = badan(d); b.parent = g; k = kepala(d, **kw); k.parent = b
    bentuk = {'tunjuk': 'tunjuk', 'sapa': 'buka'}; R = lengan(-1, b, bentuk.get(kanan, 'santai')); K = lengan(1, b, bentuk.get(kiri, 'santai')); atur(R, -1, kanan); atur(K, 1, kiri)
    return dict(akar=g, badan=b, kepala=k, kanan=R, kiri=K)

if __name__ == '__main__':
    d, out, w, h, n = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6]); mode = sys.argv[6] if len(sys.argv) > 6 else 'badan'
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; tekstur(d); M = maskot(d, 'sapa' if mode == 'badan' else 'santai', 'santai')
    if mode == 'miring': M['akar'].rotation_euler[2] = math.radians(35)
    r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = w, h; sc.cycles.samples = n; sc.cycles.use_denoising = True; r.filepath = out; sc.view_settings.look = 'AgX - Medium High Contrast'
    W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; B = W.node_tree.nodes['Background']; B.inputs[0].default_value = (.62, .82, 1, 1); B.inputs[1].default_value = .55
    def area(p, uk, e, c, ke):
        l = bpy.data.lights.new('a', 'AREA'); l.size = uk; l.energy = e; l.color = c; o = bpy.data.objects.new('a', l); sc.collection.objects.link(o); o.location = p
        from mathutils import Vector; o.rotation_euler = (Vector(ke)-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    area((-90, -120, 170), 70, 420000, (1, .95, .88), (0, 0, 65)); area((120, -90, 90), 90, 110000, (.82, .92, 1), (0, 0, 60)); area((40, 130, 150), 60, 300000, (1, 1, 1), (0, 0, 75))
    c = bpy.data.cameras.new('k'); o = bpy.data.objects.new('k', c); sc.collection.objects.link(o); sc.camera = o; c.lens = 80; t, z = ((62, 81) if mode != 'badan' else (128, 53)); t = t*max(1, h/w) if mode == 'badan' else t
    dist = t/36*80*(w/h if mode == 'badan' else 1); o.location = (0, -dist, z); o.rotation_euler = (math.pi/2, 0, 0); c.clip_end = 5000
    bpy.ops.render.render(write_still=True)
