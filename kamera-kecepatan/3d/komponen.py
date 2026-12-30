"""Model 3D komponen elektronik (satuan: 1 unit Blender = 1 cm, masukan dalam mm)."""
import bpy, math, random
from mathutils import Vector, Matrix
K = .1; TEX = ''
def V(x, y, z=0): return Vector((x*K, y*K, z*K))

# ---------- material ----------
_m = {}
def mat(nama, warna=(.8, .8, .8), kasar=.5, logam=0, **k):
    if nama in _m: return _m[nama]
    m = bpy.data.materials.new(nama); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*warna, 1); b.inputs['Roughness'].default_value = kasar; b.inputs['Metallic'].default_value = logam
    if 'lapis' in k: b.inputs['Coat Weight'].default_value = k['lapis']; b.inputs['Coat Roughness'].default_value = .08
    if 'pancar' in k: b.inputs['Emission Color'].default_value = (*k['pancar'], 1); b.inputs['Emission Strength'].default_value = k.get('kuat', 1)
    _m[nama] = m; return m
def mat_tex(nama, berkas, kasar=.45, tinggi=None, bump=.25, pancar=0, lapis=0, logam=0):
    if nama in _m: return _m[nama]
    m = mat(nama, kasar=kasar, logam=logam, lapis=lapis); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{TEX}/{berkas}.png'); t.extension = 'EXTEND'; t.name = 'GAMBAR'
    nt.links.new(t.outputs[0], b.inputs['Base Color'])
    if pancar: nt.links.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = pancar
    if tinggi:
        h = nt.nodes.new('ShaderNodeTexImage'); h.image = bpy.data.images.load(f'{TEX}/{tinggi}.png'); h.image.colorspace_settings.name = 'Non-Color'; h.extension = 'EXTEND'
        u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .01
        nt.links.new(h.outputs[0], u.inputs['Height']); nt.links.new(u.outputs[0], b.inputs['Normal'])
    return m
HITAM = lambda: mat('plastik hitam', (.012, .012, .013), .42)
LOGAM = lambda: mat('logam', (.72, .73, .74), .28, 1)
TIMAH = lambda: mat('timah', (.80, .81, .83), .22, 1)
EMAS = lambda: mat('emas', (.83, .62, .28), .25, 1)

# ---------- geometri ----------
def obj(nama, v, f, m, induk=None, halus=False, bevel=0, seg=3):
    me = bpy.data.meshes.new(nama); me.from_pydata([tuple(a) for a in v], [], f); me.validate(); me.update()
    o = bpy.data.objects.new(nama, me); bpy.context.scene.collection.objects.link(o)
    for x in (m if isinstance(m, (list, tuple)) else [m]): me.materials.append(x)
    if halus: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel*K; b.segments = seg; b.limit_method = 'ANGLE'
        me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True
    if induk: o.parent = induk
    return o
def kotak(nama, x, y, z, w, h, t, m, induk=None, bevel=.15, uv=None):
    """pusat (x,y), alas z, ukuran w x h x t"""
    a, b = w/2, h/2; v = [V(x+i*a, y+j*b, z+k*t) for k in (0, 1) for j in (-1, 1) for i in (-1, 1)]
    f = [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]
    o = obj(nama, v, f, m, induk, bevel=bevel)
    if uv: petakan(o, x-a, y-b, w, h)
    return o
def petakan(o, x0, y0, w, h):
    me = o.data; u = me.uv_layers.new(name='uv')
    for l in me.loops: c = me.vertices[l.vertex_index].co; u.data[l.index].uv = ((c.x/K-x0)/w, (c.y/K-y0)/h)
def papan(nama, w, h, t, m_atas, m_sisi, induk, r=1.2, z=0):
    """papan sirkuit bersudut bulat, tekstur di sisi atas"""
    n = 8; p = []
    for cx, cy, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(n+1): a = math.radians(a0+90*i/n); p.append((cx+r*math.cos(a), cy+r*math.sin(a)))
    N = len(p); v = [V(x, y, z) for x, y in p]+[V(x, y, z+t) for x, y in p]
    f = [tuple(range(N, 2*N)), tuple(reversed(range(N)))]+[(i, (i+1) % N, N+(i+1) % N, N+i) for i in range(N)]
    o = obj(nama, v, f, [m_atas, m_sisi], induk); petakan(o, -w/2, -h/2, w, h)
    for q in o.data.polygons[1:]: q.material_index = 1
    b = o.modifiers.new('b', 'BEVEL'); b.width = .012; b.segments = 2; b.limit_method = 'ANGLE'; b.angle_limit = 1.0
    return o
def putar(nama, profil, m, x=0, y=0, z=0, induk=None, n=64, sudut=None):
    """benda putar dari profil [(r, z)] ; m boleh fungsi indeks ruas"""
    v = []; f = []
    for i in range(n):
        a = 2*math.pi*i/n; v += [V(x+r*math.cos(a), y+r*math.sin(a), z+h) for r, h in profil]
    P = len(profil)
    for i in range(n):
        j = (i+1) % n
        for k in range(P-1): f.append((i*P+k, j*P+k, j*P+k+1, i*P+k+1))
    o = obj(nama, v, f, m, induk, halus=True); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(38); return o
def cakram(nama, r, m, x, y, z, induk=None, n=64):
    v = [V(x+r*math.cos(2*math.pi*i/n), y+r*math.sin(2*math.pi*i/n), z) for i in range(n)]
    o = obj(nama, v, [tuple(range(n))], m, induk); petakan(o, x-r, y-r, 2*r, 2*r); return o
def belok(pts, r=2.5, n=8):
    """poligaris dengan sudut dibulatkan"""
    P = [Vector(p) for p in pts]; out = [P[0]]
    for i in range(1, len(P)-1):
        a, b, c = P[i-1], P[i], P[i+1]; u, w = (a-b), (c-b); q = min(r, u.length*.49, w.length*.49)
        s, e = b+u.normalized()*q, b+w.normalized()*q
        for k in range(n+1): t = k/n; out.append(s*(1-t)**2+b*2*t*(1-t)+e*t*t)
    return out+[P[-1]]
def tabung(nama, pts, jari, m, induk=None, r=2.5):
    c = bpy.data.curves.new(nama, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = jari*K; c.bevel_resolution = 5; c.use_fill_caps = True
    q = belok(pts, r); s = c.splines.new('POLY'); s.points.add(len(q)-1)
    for a, b in zip(s.points, q): a.co = (*(b*K), 1)
    s.use_smooth = True; o = bpy.data.objects.new(nama, c); bpy.context.scene.collection.objects.link(o); c.materials.append(m)
    if induk: o.parent = induk
    return o
def kosong(nama, x, y, z=0, rot=0):
    o = bpy.data.objects.new(nama, None); bpy.context.scene.collection.objects.link(o); o.location = V(x, y, z); o.rotation_euler[2] = math.radians(rot); return o
def smd(x, y, w, h, induk, z, badan=(.03, .028, .026), t=.5, tegak=False):
    n = 'smd%.2f' % badan[0]; m = mat(n, badan, .35)
    if tegak: kotak('smd', x, y, z, w, h*.56, t, m, induk, .04); [kotak('t', x, y+s*h*.39, z, w*1.02, h*.22, t*1.05, TIMAH(), induk, .05) for s in (-1, 1)]
    else: kotak('smd', x, y, z, w*.56, h, t, m, induk, .04); [kotak('t', x+s*w*.39, y, z, w*.22, h*1.02, t*1.05, TIMAH(), induk, .05) for s in (-1, 1)]

# ---------- komponen ----------
def hcsr04(nama, x, y, konektor=True):
    g = kosong(nama, x, y); z = 5.0
    papan(nama+' pcb', 45, 20, 1.6, mat_tex('hc', 'hcsr04', .38, 'hcsr04_t', .35, lapis=.25), mat('sisi biru', (.03, .10, .19), .6), g, .6, z)
    zt = z+1.6
    al = mat('aluminium', (.80, .81, .82), .30, 1)
    for s in (-1, 1):
        putar('tabung', [(8.15, 0), (8.15, .5), (8.0, .7), (8.0, 11.2), (7.85, 11.8), (7.5, 12.05), (7.15, 11.9), (7.0, 11.5), (7.0, 10.6)], al, s*13, .6, zt, g, 96)
        cakram('kasa', 7.02, mat_tex('kasa', 'kasa', .35, 'kasa_t', .8, logam=.55), s*13, .6, zt+10.7, g)
    # kristal 4 MHz
    kr = kotak('kristal', 0, 7.2, zt, 10.6, 4.5, 3.4, LOGAM(), g, 1.6); kotak('kristal alas', 0, 7.2, zt, 11.4, 5.1, .5, LOGAM(), g, .25)
    for i in range(4):
        px = (i-1.5)*2.54; putar('solder', [(0, 1.25), (.22, 1.2), (.35, .75), (.55, .28), (.85, .02)], TIMAH(), px, -8, zt, g, 24)
        kotak('pin', px, -11.6, z-1.6, .64, 6, .64, EMAS(), g, .08)
    kotak('header', 0, -9.0, z-2.6, 10.16, 2.5, 2.5, HITAM(), g, .2)
    for i in range(4 if konektor else 0): dupont((i-1.5)*2.54, -11.2, z-1.28, g)
    return g
def dupont(x, y, z, induk, pj=14):
    """rumah konektor betina, menghadap -y"""
    kotak('dupont', x, y-pj/2, z-1.24, 2.46, pj, 2.48, HITAM(), induk, .16); kotak('kunci', x, y-pj*.42, z+1.2, 1.0, 3.6, .1, mat('dlm', (.03, .03, .03), .7), induk, .02)

def lcd(nama, x, y):
    g = kosong(nama, x, y); z = 11
    papan(nama+' pcb', 80, 36, 1.6, mat_tex('lcdpcb', 'lcd', .4, 'lcd_t', .35, lapis=.25), mat('sisi hijau', (.05, .16, .07), .6), g, .5, z); zt = z+1.6
    bz = mat('bezel', (.010, .010, .011), .30, .4, lapis=.3); W, H, w, h, cy, T = 71.5, 25.2, 65, 15.4, -.9, 7
    for a, b, c, d in ((0, cy+(H+h)/4, W, (H-h)/2), (0, cy-(H+h)/4, W, (H-h)/2), (-(W+w)/4, cy, (W-w)/2, h+.4), ((W+w)/4, cy, (W-w)/2, h+.4)): kotak('bezel', a, b, zt, c, d, T, bz, g, .28)
    for s in (-1, 1): kotak('alur', 0, cy+s*10.3, zt+T-.02, 64, .9, .22, mat('alur', (.09, .09, .095), .25, .8), g, .1)
    k = obj('layar', [V(-w/2, cy-h/2, zt+T-1.1), V(w/2, cy-h/2, zt+T-1.1), V(w/2, cy+h/2, zt+T-1.1), V(-w/2, cy+h/2, zt+T-1.1)], [(0, 1, 2, 3)], mat_tex('layar', 'layar', .12, pancar=.95), g); petakan(k, -w/2, cy-h/2, w, h)
    kotak('lampu', 37.2, cy, zt, 3.6, 9, 4.2, mat('putih susu', (.8, .8, .78), .5), g, .5)
    for i in range(16): putar('solder', [(0, 1.5), (.24, 1.45), (.36, .8), (.6, .3), (.95, .02)], TIMAH(), -32+i*2.54, 16.15, zt, g, 20)
    for sx in (-1, 1):
        for sy in (-1, 1): putar('tiang', [(2.6, -11), (2.6, 0)], EMAS(), sx*37.5, sy*15.5, z, g, 6); putar('baut', [(0, 1.5), (1.6, 1.4), (2.3, .8), (2.45, 0)], TIMAH(), sx*37.5, sy*15.5, zt, g, 32); kotak('alur baut', sx*37.5, sy*15.5, zt+1.36, 3, .5, .16, HITAM(), g, .05)
    kotak('ransel i2c', 0, 9, z-5, 41, 15, 1.6, mat('pcb i2c', (.01, .03, .09), .45), g, .1)
    return g

BB = dict(lubang=[])
def kolom(c): return (c-15.5)*2.54
BARIS = {**{r: -13.97+i*2.54 for i, r in enumerate('abcde')}, **{r: 3.81+i*2.54 for i, r in enumerate('fghij')}, 'B-': -20.57, 'B+': -23.11, 'A-': 20.57, 'A+': 23.11}
def breadboard(nama, x, y):
    g = kosong(nama, x, y); W, H, T = 83, 55, 8.5
    L = [(kolom(c), BARIS[r]) for c in range(1, 31) for r in 'abcdefghij'] + [(kolom(c), BARIS[r]) for c in range(3, 32) if (c-3) % 6 != 5 for r in ('A+', 'A-', 'B+', 'B-')]
    a, b, d = .85, .52, 4  # talang, lubang, dalam
    xs = sorted({round(px+s*a, 3) for px, _ in L for s in (-1, 1)} | {-W/2+.6, W/2-.6}); ys = sorted({round(py+s*a, 3) for _, py in L for s in (-1, 1)} | {-H/2+.6, H/2-.6, -1.4, 1.4})
    lub = {(round(px-a, 3), round(py-a, 3)) for px, py in L}; v, f, mi = [], [], []
    idx = {}
    def t(X, Y, Z):
        k = (round(X, 3), round(Y, 3), Z)
        if k not in idx: idx[k] = len(v); v.append(V(X, Y, Z))
        return idx[k]
    for i in range(len(xs)-1):
        for j in range(len(ys)-1):
            x0, x1, y0, y1 = xs[i], xs[i+1], ys[j], ys[j+1]; q = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
            if (x0, y0) in lub:
                cx, cy = (x0+x1)/2, (y0+y1)/2; r = [(cx-b, cy-b), (cx+b, cy-b), (cx+b, cy+b), (cx-b, cy+b)]
                for k in range(4):
                    n = (k+1) % 4; f.append((t(*q[k], T), t(*q[n], T), t(*r[n], T-.4), t(*r[k], T-.4))); mi.append(0)
                    f.append((t(*r[k], T-.4), t(*r[n], T-.4), t(*r[n], T-d), t(*r[k], T-d))); mi.append(1)
                f.append(tuple(t(*p, T-d) for p in r)); mi.append(1)
            else:
                parit = y0 >= -1.41 and y1 <= 1.41; f.append(tuple(t(*p, T-(2.2 if parit else 0)) for p in q)); mi.append(0)
                if parit: f.append((t(x0, y0, T-2.2), t(x1, y0, T-2.2), t(x1, y0, T), t(x0, y0, T))); f.append((t(x1, y1, T-2.2), t(x0, y1, T-2.2), t(x0, y1, T), t(x1, y1, T))); mi += [0, 0]
    for sx in (-1, 1): # tutup ujung parit
        x = sx*(W/2-.6); f.append((t(x, -1.4, T-2.2), t(x, 1.4, T-2.2), t(x, 1.4, T), t(x, -1.4, T))); mi.append(0)
    # tepi miring + sisi
    e = [(-W/2+.6, -H/2+.6), (W/2-.6, -H/2+.6), (W/2-.6, H/2-.6), (-W/2+.6, H/2-.6)]; s = [(-W/2, -H/2), (W/2, -H/2), (W/2, H/2), (-W/2, H/2)]
    for k in range(4):
        n = (k+1) % 4; f.append((t(*s[k], T-.6), t(*s[n], T-.6), t(*e[n], T), t(*e[k], T))); f.append((t(*s[k], 0), t(*s[n], 0), t(*s[n], T-.6), t(*s[k], T-.6))); mi += [0, 0]
    o = obj(nama, v, f, [mat_tex('bb', 'breadboard', .5, None, lapis=.1), mat('lubang', (.05, .05, .05), .6)], g); petakan(o, -W/2, -H/2, W, H)
    o.data.polygons.foreach_set('material_index', mi); return g

def espcam(nama, x, y, z, rot=0):
    """papan 27 x 40,5; pin 5V di kiri atas saat rot=0"""
    g = kosong(nama, x, y, z, rot); P = lambda px, py: (px-13.5, 20.25-py)
    papan(nama+' pcb', 27, 40.5, 1.2, mat_tex('esp', 'espcam', .42, 'espcam_t', .4, lapis=.3), mat('sisi hitam', (.015, .014, .012), .6), g, 1.6); t = 1.2
    for px in (1.95, 25.05):
        a, b = P(px, 4.6+3.5*2.54); kotak('header', a, b, -2.6, 2.5, 20.32, 2.6, HITAM(), g, .2)
        for i in range(8):
            a, b = P(px, 4.6+i*2.54); putar('solder', [(0, 1.35), (.25, 1.3), (.36, .75), (.6, .25), (.92, .02)], TIMAH(), a, b, t, g, 24); kotak('pin', a, b, -8.6, .64, .64, 6.2, EMAS(), g, .05)
    a, b = P(13.4, 27); kotak('modul esp32', a, b, -3.4, 16, 16, 3.2, LOGAM(), g, .3)
    # slot microSD
    baja = mat('baja', (.70, .70, .69), .33, 1); a, b = P(13.6, 7.7); kotak('slot', a, b, t, 15.2, 14.6, 1.8, baja, g, .22)
    for px, py, w, h in ((7.0, 4.4, .9, 4.2), (20.9, 11.2, .55, 4.6)): a, b = P(px, py); kotak('celah', a, b, t+1.74, w, h, .1, HITAM(), g, .02)
    for px, py in ((5.3, 4.6), (22, 4.6), (6.1, 14.6), (21.9, 14.6)): a, b = P(px, py); kotak('kaki', a, b, t, 1.3, 2.0, .35, TIMAH(), g, .1)
    # konektor FPC
    a, b = P(14.4, 26.5); kotak('fpc', a, b, t, 15.8, 3.4, 2.0, mat('fpc', (.78, .77, .72), .5), g, .15); a, b = P(14.4, 24.1); kotak('fpc tutup', a, b, t+.5, 16.6, 1.9, 1.6, HITAM(), g, .15)
    for i in range(24):
        a, b = P(8.65+i*.5, 28.75); kotak('kaki fpc', a, b, t, .22, 1.3, .3, EMAS() if i % 2 else TIMAH(), g, .02); a, b = P(8.65+i*.5, 25.2); kotak('gigi', a, b, t+1.95, .22, .7, .08, TIMAH(), g, .01)
    for px in (6.3, 22.5): a, b = P(px, 25.8); kotak('telinga', a, b, t, 1.0, 3.6, 1.5, TIMAH(), g, .15)
    # pita
    a = P(14.2, 0)[0]; ys = [12, 14.4, 16.2, 18.5, 21, 23, 24.2]; zs = [4.2, 4.0, 3.5, 3.0, 2.9, 2.8, 2.6]; w = 3.2; v = []; f = []
    for py, pz in zip(ys, zs): yy = P(0, py)[1]; v += [V(a-w, yy, t+pz), V(a+w, yy, t+pz)]
    for i in range(len(ys)-1): f.append((2*i+2, 2*i+3, 2*i+1, 2*i))
    q = obj('pita', v, f, mat_tex('pita', 'pita', .3, 'pita_t', .5, lapis=.4), g, halus=True); petakan(q, a-w, P(0, 24.2)[1], 2*w, 12.2); so = q.modifiers.new('s', 'SOLIDIFY'); so.thickness = .015; su = q.modifiers.new('u', 'SUBSURF'); su.levels = su.render_levels = 2
    # kamera OV2640
    a, b = P(14.2, 9.3); hp = mat('hitam doff', (.014, .014, .015), .5); kotak('kamera', a, b, t+1.8, 8.5, 8.5, 2.6, hp, g, .35)
    putar('laras', [(4.05, 0), (4.05, 2.6), (3.8, 2.9), (2.3, 2.9), (1.9, 2.5), (1.55, 1.9), (1.45, 1.5)], hp, a, b, t+4.4, g, 72)
    putar('gerigi', [(3.55, 2.92), (3.45, 3.02), (3.35, 2.92)], hp, a, b, t+4.4, g, 72)
    putar('lensa', [(1.75, 1.6), (1.3, 1.95), (.8, 2.12), (.35, 2.2), (0.001, 2.22)], mat('lensa', (.05, .012, .045), .03, .2, lapis=1), a, b, t+4.4, g, 48); putar('iris', [(.7, 2.16), (.01, 2.245)], mat('iris', (.35, .06, .22), .05, .3, lapis=1), a, b, t+4.4, g, 32)
    # lampu flash
    a, b = P(24.9, 29.6); kotak('flash', a, b, t, 3.6, 3.6, .9, mat('rumah led', (.82, .82, .8), .45), g, .15); cakram('fosfor', 1.25, mat('fosfor', (.80, .74, .10), .35, pancar=(1, .95, .8), kuat=0), a, b, t+.93, g)
    # komponen kecil
    for x0, y0, n, br in ((21.5, 16.4, 6, 1), (10.6, 16.4, 1, 1), (17.6, 16.4, 2, 0), (7.2, 30.9, 6, 0), (1.9, 28.7, 2, 1), (15.9, 30.8, 1, 0)):
        for i in range(n):
            if br: a, b = P(x0+1, y0+.5+i); smd(a, b, 1.6, .75, g, t)
            else: a, b = P(x0+.55+i*1.12, y0+1.15); smd(a, b, .8, 1.7, g, t, (.03, .028, .026) if i % 3 else (.32, .22, .13), tegak=True)
    for px in (5.45, 19.15): a, b = P(px, 20.6); smd(a, b, 1.1, 2.3, g, t, (.30, .21, .13), .8, True)
    a, b = P(9.2, 20.8); kotak('regulator', a, b, t, 3.0, 3.2, 1.3, HITAM(), g, .15); [kotak('kaki', a+2.1, b+s, t, 1.2, .7, .35, TIMAH(), g, .1) for s in (-1.0, 1.0)]
    for px in (3.1, 25.4):
        a, b = P(px, 26.5); kotak('sot', a, b, t, 2.8, 1.3, 1.0, HITAM(), g, .12); kotak('k', a, b+1.0, t, .6, .8, .25, TIMAH(), g, .05); [kotak('k', a+s*.9, b-1.0, t, .6, .8, .25, TIMAH(), g, .05) for s in (-1, 1)]
    return g

PITA = {'hitam': (.01, .01, .01), 'coklat': (.12, .035, .01), 'merah': (.55, .015, .01), 'emas': (.55, .33, .07)}
def resistor(p, q, z, pita, induk=None):
    """resistor 1/4 W dari titik p ke q (mm), papan setinggi z"""
    p, q = Vector((*p, 0)), Vector((*q, 0)); d = q-p; L = d.length; g = kosong('R', 0, 0); m = mat('badan resistor', (.55, .36, .17), .38, lapis=.4)
    bd = putar('badan', [(.001, -3.2), (.6, -3.15), (1.0, -2.95), (1.18, -2.5), (1.18, -2.0), (1.0, -1.6), (.96, 0), (1.0, 1.6), (1.18, 2.0), (1.18, 2.5), (1.0, 2.95), (.6, 3.15), (.001, 3.2)], m, n=40)
    ps = [bd]
    for zz, w in zip((-2.25, -1.05, 0, 2.25), pita): r = 1.2 if abs(zz) > 2 else 1.0; ps.append(putar('pita', [(r, zz-.32), (r, zz+.32)], mat('p '+w, PITA[w], .35, lapis=.4), n=40))
    M = Matrix.Translation((p+d/2)*K+Vector((0, 0, (z+1.6)*K))) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    for o in ps: o.matrix_world = M; o.parent = g
    for a, s in ((p, 1), (q, -1)): u = d.normalized()*s; tabung('kaki', [(a.x, a.y, z-2), (a.x, a.y, z+1.6), tuple(a+u*(L/2-3)+Vector((0, 0, z+1.6)))], .28, TIMAH(), g, .9)
    if induk: g.parent = induk
    return g
def kapasitor(x, y, z):
    g = kosong('C', x, y, z); m = mat('selongsong', (.012, .02, .055), .3, lapis=.5)
    putar('badan', [(3.6, 0), (4, .3), (4, 1.2), (3.75, 1.6), (4, 2.0), (4, 11.3), (3.8, 11.8), (3.3, 12)], m, induk=g); putar('atas', [(3.3, 12), (3.2, 11.85), (.001, 11.85)], LOGAM(), induk=g)
    for r in (0, 60, 120): o = kotak('alur', 0, 0, 11.84, 5.4, .3, .05, mat('gelap', (.12, .12, .12), .5, 1), g, .01); o.rotation_euler[2] = math.radians(r)
    n = 14; v = []; f = []
    for i in range(n+1): a = math.radians(-115+50*i/n); v += [V(4.03*math.cos(a), 4.03*math.sin(a), h) for h in (2.2, 11.2)]
    for i in range(n): f.append((2*i, 2*i+2, 2*i+3, 2*i+1))
    obj('strip', v, f, mat('strip', (.62, .66, .72), .4), g, True); return g
def baterai(x, y, z, balik, induk):
    """sel 18650 rebah sepanjang sumbu y; kutub + di atas (balik=False)"""
    g = kosong('18650', x, y, z); g.parent = induk; n = 96; R = 9.15; v = []; f = []
    prof = [(-32.5, R-.7), (-32.1, R-.15), (-31.6, R), (31.0, R), (31.6, R-.1), (32.2, R-.6), (32.4, R-1.5)]
    for a in range(n+1):
        t = 2*math.pi*a/n
        for h, r in prof: v.append(V(-r*math.sin(t), h, -r*math.cos(t)))
    Q = len(prof)
    for a in range(n):
        for k in range(Q-1): f.append((a*Q+k, a*Q+k+1, (a+1)*Q+k+1, (a+1)*Q+k))
    o = obj('bungkus', v, f, mat_tex('baterai', 'baterai', .3, None, lapis=.5), g, halus=True); u = o.data.uv_layers.new(name='uv')
    for p in o.data.polygons:
        for l in p.loop_indices: w = o.data.loops[l].vertex_index; u.data[l].uv = (w//Q/n, (v[w].y/K+32.5)/65)
    def rebah(nm, pr, m, arah): q = putar(nm, pr, m, induk=g, n=48); q.rotation_euler[0] = -math.pi/2*arah; return q
    rebah('cincin', [(R-1.5, 32.4), (4.4, 32.45)], mat('cincin putih', (.8, .8, .78), .5), 1); rebah('kutub +', [(4.4, 32.4), (4.0, 33.6), (3.4, 34.0), (.001, 34.0)], LOGAM(), 1); rebah('kutub -', [(R-.7, 32.5), (.001, 32.5)], LOGAM(), -1)
    if balik: g.rotation_euler[2] = math.pi
    return g
def dudukan_baterai(x, y):
    """dudukan 2 x 18650 seri, 41 x 77 mm; kedua kabel keluar di kanan bawah"""
    g = kosong('dudukan', x, y); m = mat('abs hitam', (.018, .018, .020), .48); W, H = 41, 77
    kotak('dasar', 0, 0, .3, W-1.2, H-1.2, 2.2, m, g, .2)
    for s in (-1, 1): kotak('dinding', s*(W/2-1.1), 0, .15, 1.8, H-.8, 12.5, m, g, .4); kotak('ujung', 0, s*(H/2-1), 0, W, 2, 15.5, m, g, .5)
    kotak('sekat', 0, 0, 0, 1.4, H-3, 9, m, g, .3)
    for i, b in ((-1, False), (1, True)):
        a = 1 if b else -1; baterai(i*9.9, -a*2.2, 2.4+9.15, b, g)          # sel kiri + di atas, sel kanan + di bawah: seri
        kotak('plat', i*9.9, -a*(H/2-2.2), 4, 9, .5, 9, LOGAM(), g, .1)
        p = []; 
        for q in range(0, 91): t = q/90; w = t*2*math.pi*4; r = 5.6-2.6*t; p.append((i*9.9+r*math.cos(w), a*(H/2-2.3-5.6*min(1, t/.76)), 11.5+r*math.sin(w)))
        tabung('pegas', p, .45, LOGAM(), g, .1)
    return g
def stepdown(x, y, rot=0):
    """modul LM2596 43,6 x 21,3 mm; IN di kiri, OUT di kanan saat rot=0"""
    g = kosong('lm2596', x, y, 0, rot); z = 3.0; t = z+1.6; P = lambda px, py: (px-21.8, 10.65-py)
    papan('lm pcb', 43.6, 21.3, 1.6, mat_tex('lm', 'lm2596', .4, 'lm2596_t', .35, lapis=.25), mat('sisi biru'), g, .5, z)
    for px in (2.3, 41.3):
        for py in (2.6, 18.7): a, b = P(px, py); putar('solder', [(0, 1.5), (.5, 1.35), (.9, .7), (1.4, .02)], TIMAH(), a, b, t, g, 24)
    al = mat('aluminium')
    for px, py in ((8.6, 10.6), (35.6, 10.8)):
        a, b = P(px, py); kotak('alas elko', a, b, t, 8.3, 8.3, 1.2, HITAM(), g, .5); putar('elko', [(4, 1.0), (4, 1.9), (3.75, 2.3), (4, 2.7), (4, 9.6), (3.7, 10.1)], al, a, b, t, g, 64)
        q = cakram('atas elko', 3.72, mat_tex('elko', 'elko', .4), a, b, t+10.1, g)
    a, b = P(25.4, 12.8); q = kotak('induktor', a, b, t, 12, 12, 6.8, mat_tex('induktor', 'induktor', .55, 'induktor_t', .4), g, .7, uv=True)
    a, b = P(15.6, 13.2); kotak('ic', a, b, t+.2, 8.8, 7.6, 4.2, mat_tex('ic', 'ic', .5), g, .25, uv=True); kotak('sirip', a, b+4.6, t, 9.6, 2.6, 1.2, TIMAH(), g, .15)
    for i in range(5): kotak('kaki ic', a+(i-2)*1.6, b-4.7, t, .8, 2.4, .5, TIMAH(), g, .1)
    a, b = P(20.6, 3.0); kotak('potensio', a, b, t, 9.5, 4.7, 9.6, mat('biru potensio', (.02, .13, .55), .35), g, .3); putar('sekrup', [(1.2, 0), (1.2, 1.3), (1.05, 1.5), (.001, 1.5)], mat('kuningan', (.80, .55, .20), .3, 1), a-3.2, b, t+9.6, g, 32); kotak('alur sekrup', a-3.2, b, t+11.02, 2.2, .35, .1, HITAM(), g, .01)
    a, b = P(28.6, 3.6); kotak('dioda', a, b, t, 4.4, 2.8, 2.1, HITAM(), g, .2); [kotak('k', a+s*2.6, b, t, 1.1, 1.6, .5, TIMAH(), g, .1) for s in (-1, 1)]
    for px, py in ((12.2, 4.6), (14.4, 4.6)): a, b = P(px, py); smd(a, b, 1, 2, g, t, tegak=True)
    return g
WARNA = {'merah': (.62, .012, .012), 'hitam': (.012, .012, .013), 'kuning': (.80, .50, .01), 'hijau': (.01, .36, .07), 'biru': (.012, .10, .62), 'oranye': (.80, .17, .01), 'ungu': (.23, .04, .50), 'putih': (.7, .7, .7)}
def kabel(nama, pts, warna, jari=.75, r=3.0, ujung=(0, 0)):
    """kabel tunggal; ujung=1 berarti kawat telanjang masuk lubang breadboard"""
    m = mat('kabel '+warna, WARNA[warna], .34, lapis=.25); p = [Vector(a) for a in pts]
    for k, i, j in ((ujung[0], 0, 1), (ujung[1], -1, -2)):
        if k: b = p[i].copy(); tabung('kawat', [tuple(b-Vector((0, 0, 3))), tuple(b+Vector((0, 0, .2)))], .32, TIMAH()); 
    return tabung(nama, [tuple(a) for a in p], jari, m, r=r)
