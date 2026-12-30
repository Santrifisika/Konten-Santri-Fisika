"""Adegan penerapan: jalan depan gerbang pesantren, 2 tiang ultrasonik berjarak 5 m, kamera + LCD, maskot. Satuan meter."""
import bpy, math, sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import maskot as mk, mobil as mb, komponen as k
from pahat import *
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont
X1, X2, YT, ZS = -2.5, 2.5, 2.45, 1.12          # posisi sensor 1, sensor 2, garis tiang, tinggi sensor
XK, JALUR = 5.55, -.55                          # tiang kamera, lajur mobil
B = mk.bahan; SM = .0245                         # skala maskot (tinggi 2,4 m)
def kotak(nama, c, u, m, induk=None, bevel=.01):
    """pusat c, ukuran u (meter)"""
    x, y, z = [v/2 for v in u]; v = [(i*x, j*y, l*z) for l in (-1, 1) for j in (-1, 1) for i in (-1, 1)]; me = bpy.data.meshes.new(nama)
    me.from_pydata(v, [], [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]); me.materials.append(m); o = bpy.data.objects.new(nama, me); bpy.context.scene.collection.objects.link(o); o.location = c
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3; me.polygons.foreach_set('use_smooth', [True]*6); o.modifiers.new('w', 'WEIGHTED_NORMAL')
    if induk: o.parent = induk
    return o
def silinder(nama, a, b, r, m, induk=None, r2=None): 
    o = mk.kurva(nama, [a, b], r, m, induk); 
    if r2: o.data.splines[0].points[1].radius = r2/r
    return o
def prosedural(nama, f):
    m = bpy.data.materials.new(nama); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; f(nt, b, lambda t, **i: _node(nt, t, i)); mk._m[nama] = m; return m
def _node(nt, t, i):
    n = nt.nodes.new('ShaderNode'+t)
    for a, v in i.items():
        if a in ('operation', 'data_type', 'offset', 'feature'): setattr(n, a, v)
        else: s = n.inputs[a.replace('_', ' ')]; nt.links.new(v, s) if hasattr(v, 'links') else setattr(s, 'default_value', v)
    return n
def campur(N, f, a, b):
    n = N('Mix', data_type='RGBA'); nt = n.id_data; s = [i for i in n.inputs if i.type == 'RGBA']
    for q, v in ((n.inputs[0], f), (s[0], a), (s[1], b)): nt.links.new(v, q) if hasattr(v, 'links') else setattr(q, 'default_value', v)
    return [o for o in n.outputs if o.type == 'RGBA'][0]
def aspal(nt, b, N):
    c = N('TexCoord').outputs['Object']; n1 = N('TexNoise', Vector=c, Scale=140., Detail=4.); n2 = N('TexNoise', Vector=c, Scale=1.3, Detail=6.); v = N('TexVoronoi', Vector=c, Scale=95.)
    a = campur(N, n1.outputs[0], (.030, .031, .034, 1), (.105, .107, .112, 1)); r = N('MapRange', Value=n2.outputs[0], From_Min=.35, From_Max=.7); a = campur(N, N('Math', operation='MULTIPLY', Value=r.outputs[0]).outputs[0], a, (.085, .086, .088, 1)); nt.links.new(a, b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .82; u = N('Bump', Height=v.outputs[0], Strength=.35, Distance=.006); nt.links.new(u.outputs[0], b.inputs['Normal'])
def paving(nt, b, N):
    c = N('TexCoord').outputs['Object']; t = N('TexBrick', Vector=c, Scale=1., offset=.5, Brick_Width=.21, Row_Height=.105, Mortar_Size=.006, Mortar_Smooth=.4, Color1=(.36, .30, .27, 1), Color2=(.46, .39, .34, 1), Mortar=(.13, .12, .11, 1)); n = N('TexNoise', Vector=c, Scale=1.1, Detail=5.)
    a = campur(N, N('MapRange', Value=n.outputs[0], From_Min=.4, From_Max=.75, To_Max=.55).outputs[0], t.outputs[0], (.27, .25, .23, 1)); nt.links.new(a, b.inputs['Base Color']); b.inputs['Roughness'].default_value = .85
    u = N('Bump', Height=t.outputs[1], Strength=.5, Distance=.006); u.invert = True; nt.links.new(u.outputs[0], b.inputs['Normal'])
def rumput(nt, b, N):
    c = N('TexCoord').outputs['Object']; n = N('TexNoise', Vector=c, Scale=26., Detail=6.); nt.links.new(campur(N, n.outputs[0], (.030, .085, .012, 1), (.12, .22, .035, 1)), b.inputs['Base Color']); b.inputs['Roughness'].default_value = .9; u = N('Bump', Height=n.outputs[0], Strength=.9, Distance=.05); nt.links.new(u.outputs[0], b.inputs['Normal'])
def tembok(nt, b, N):
    c = N('TexCoord').outputs['Object']; n = N('TexNoise', Vector=c, Scale=2.2, Detail=8.); nt.links.new(campur(N, N('MapRange', Value=n.outputs[0], From_Min=.45, From_Max=.8, To_Max=.5).outputs[0], (.80, .80, .76, 1), (.62, .61, .56, 1)), b.inputs['Base Color']); b.inputs['Roughness'].default_value = .85; u = N('Bump', Height=N('TexNoise', Vector=c, Scale=60.).outputs[0], Strength=.15, Distance=.01); nt.links.new(u.outputs[0], b.inputs['Normal'])
def genteng(nt, b, N):
    c = N('TexCoord').outputs['Object']; t = N('TexBrick', Vector=c, Scale=1., offset=.5, Brick_Width=.24, Row_Height=.30, Mortar_Size=.018, Mortar_Smooth=1., Color1=(.40, .10, .045, 1), Color2=(.52, .15, .07, 1), Mortar=(.14, .035, .02, 1)); nt.links.new(t.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .7; u = N('Bump', Height=t.outputs[1], Strength=.8, Distance=.03); u.invert = True; nt.links.new(u.outputs[0], b.inputs['Normal'])
def daun(nama, titik, uk, warna, seed=0):
    """banyak helai daun menjadi satu mesh; titik: [n,3]"""
    r = np.random.default_rng(seed); n = len(titik); a = r.normal(size=(n, 3)); a /= np.linalg.norm(a, axis=1)[:, None]; c = np.cross(a, r.normal(size=(n, 3))); c /= np.linalg.norm(c, axis=1)[:, None]; s = uk*r.uniform(.6, 1.3, (n, 1))
    v = np.stack([titik-a*s, titik+c*s*.42, titik+a*s, titik-c*s*.42], 1).reshape(-1, 3); q = np.arange(n)[:, None]*4; t = np.concatenate([q+np.array([[0, 1, 2]]), q+np.array([[0, 2, 3]])]); col = np.repeat(np.array(warna)*r.uniform(.45, 1.5, (n, 1))*np.array([[1, 1, 1]])+r.uniform(0, .02, (n, 1))*np.array([[1, .6, 0]]), 4, 0)
    m = B('daun', kasar=.55, attr=True); m.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = .0
    return dari_array(nama, v, t, m, lambda P: col)
def pohon(x, y, h, r, seed):
    R = np.random.default_rng(seed); kt = B('kulit pohon', (.10, .065, .04), .9); silinder('batang', (x, y, 0), (x+.1, y, h*.62), .13, kt, None, .08)
    P = []
    for i in range(15):
        a = R.uniform(0, 6.28); e = R.uniform(-.35, 1); q = R.uniform(.45, .85)*r; c = np.array([x+math.cos(a)*q*math.cos(e), y+math.sin(a)*q*math.cos(e), h*.78+math.sin(e)*r*.75]); mk.kurva('dahan', [(x+.08, y, h*.5), tuple(c)], .035, kt, None)
        d = R.normal(size=(1500, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; P.append(c+d*R.uniform(.55, 1.05, (1500, 1))*r*.42*np.array([1, 1, .75]))
    return daun('tajuk', np.concatenate(P), .075, (.055, .15, .022), seed)
def pagar_tanaman(x0, x1, y, h, seed):
    R = np.random.default_rng(seed); n = int((x1-x0)*2600); return daun('perdu', np.stack([R.uniform(x0, x1, n), y+R.normal(0, .14, n), .1+h*np.sqrt(R.uniform(0, 1, n))+.05*np.sin(R.uniform(0, 1, n)*9)], 1), .045, (.045, .16, .03), seed)
def teks3d(t, pos, uk, m, tebal=.012, rot=(90, 0, 0)):
    c = bpy.data.curves.new('teks', 'FONT'); c.body = t; c.size = uk; c.extrude = tebal; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.font = bpy.data.fonts.load('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', check_existing=True); c.materials.append(m)
    o = bpy.data.objects.new('teks', c); bpy.context.scene.collection.objects.link(o); o.location = pos; o.rotation_euler = [math.radians(a) for a in rot]; return o

def lingkungan(tex):
    kotak('aspal', (0, -.15, -.05), (70, 4.1, .1), prosedural('aspal', aspal), bevel=0); pv = prosedural('paving', paving); kotak('trotoar jauh', (0, 3.05, .02), (70, 1.9, .24), pv, bevel=0); kotak('trotoar dekat', (0, -6.4, .02), (70, 8, .24), pv, bevel=0)
    kotak('halaman', (0, 10.5, .04), (4.2, 11, .1), pv, bevel=0); kotak('tanah', (0, 24, -.02), (120, 40, .2), prosedural('rumput', rumput), bevel=0); pt, ht = B('kanstin putih', (.72, .72, .69), .7), B('kanstin hitam', (.018, .018, .02), .7)
    for i in range(-28, 29):
        for y in (2.0, -2.3): kotak('kanstin', (i*.6, y, .04), (.594, .2, .30), pt if i % 2 else ht, bevel=.02)
    pu = B('marka', (.78, .78, .76), .6)
    for y in (1.72, -2.02): kotak('garis', (0, y, .001), (70, .09, .006), pu, bevel=0)
    for i in range(6): kotak('zebra', (0, -1.62+i*.60, .001), (2.2, .32, .007), pu, bevel=0)
    # pagar, gerbang, gedung
    tb = prosedural('tembok', tembok); hj = B('hijau', (.012, .19, .085), .5); em = B('emas huruf', (.80, .55, .12), .28, logam=.8); yw = 5.1
    for s in (-1, 1):
        kotak('pagar', (s*16.4, yw, .85), (28, .18, 1.7), tb); kotak('lis', (s*16.4, yw, 1.76), (28.1, .30, .12), hj, bevel=.03)
        for i in range(7): kotak('tiang pagar', (s*(4.6+i*2.6), yw-.04, .95), (.30, .30, 1.95), tb, bevel=.02); kotak('topi', (s*(4.6+i*2.6), yw-.04, 1.98), (.40, .40, .10), hj, bevel=.03)
        kotak('pilar', (s*2.15, yw-.05, 1.65), (.55, .55, 3.3), tb, bevel=.03); kotak('lis pilar', (s*2.15, yw-.05, .30), (.62, .62, .5), hj, bevel=.03); kotak('kepala pilar', (s*2.15, yw-.05, 3.33), (.70, .70, .14), hj, bevel=.03)
        for i in range(8): silinder('jeruji', (s*(.12+i*.24), yw, .2), (s*(.12+i*.24), yw, 2.0+.25*math.sin(i/7*math.pi)), .016, B('besi', (.02, .10, .055), .4, logam=.4))
        for z in (.35, 1.1, 1.85): silinder('palang', (0, yw, z), (s*1.9, yw, z), .02, B('besi'))
    kotak('papan nama', (0, yw-.1, 2.95), (3.9, .30, .62), hj, bevel=.04); kotak('lis papan', (0, yw-.1, 3.30), (4.1, .36, .08), tb, bevel=.02); teks3d('PESANTREN SANTRI FISIKA', (0, yw-.27, 2.95), .262, em)
    kc = B('kaca gedung', (.03, .06, .08), .08, lapis=1); gt = prosedural('genteng', genteng)
    for x0, w, h, y0 in ((-9.5, 11, 5.6, 13), (9.5, 11, 5.6, 13)):
        kotak('gedung', (x0, y0+2, h/2), (w, 4, h), tb, bevel=0)
        for lt in (0, 1):
            for i in range(5): x = x0-w/2+1.15+i*2.17; kotak('kusen', (x, y0-.02, 1.55+lt*2.7), (1.15, .10, 1.35), hj, bevel=.02); kotak('kaca', (x, y0-.06, 1.55+lt*2.7), (.98, .06, 1.18), kc, bevel=0); kotak('palang', (x, y0-.1, 1.55+lt*2.7), (.05, .04, 1.18), hj, bevel=0)
            kotak('lis lantai', (x0, y0-.1, 2.85+lt*2.7), (w+.2, .3, .12), hj, bevel=.02)
        a = kotak('atap', (x0, y0+.9, h+.75), (w+1.2, 3.4, .12), gt, bevel=0); a.rotation_euler[0] = math.radians(28)
    # masjid
    kotak('masjid', (0, 19, 2.4), (7, 6, 4.8), tb, bevel=0); th = np.linspace(0, 2*math.pi, 72, endpoint=False); pr = [(1.95, 4.8), (2.0, 5.3), (2.25, 5.7), (2.3, 6.2), (2.05, 6.9), (1.5, 7.6), (.8, 8.1), (.25, 8.5), (.06, 8.9), (.03, 9.4)]
    loft('kubah', [[(r*math.cos(t), 18+r*math.sin(t), z) for t in th] for r, z in mk.halus([(a, b, 0) for a, b in pr], 5) for r, z in [(r, z)]] if False else [[(q[0]*math.cos(t), 18+q[0]*math.sin(t), q[1]) for t in th] for q in mk.halus([(a, b, 0) for a, b in pr], 5)], B('kubah', (.05, .42, .22), .25, logam=.5, lapis=.6))
    for i in range(3): kotak('jendela masjid', (-2+i*2, 15.96, 2.6), (1.1, .1, 2.4), kc, bevel=.02)
    for a in ((-6.8, 7.6, 4.6, 1.9, 3), (6.6, 7.9, 4.9, 2.0, 5), (-12.0, 8.6, 5.2, 2.2, 7), (12.4, 8.2, 4.8, 2.1, 8), (3.9, 11.5, 5.6, 1.9, 9), (-3.6, 11.8, 5.4, 1.8, 10)): pohon(*a)
    for s, sd in ((-1, 1), (1, 2)): pagar_tanaman(*sorted((s*2.7, s*13)), 4.62, .55, sd)
    # rambu 30
    r30 = Image.new('RGB', (512, 512), (240, 240, 238)); d = ImageDraw.Draw(r30); d.ellipse((6, 6, 505, 505), fill=(196, 16, 24)); d.ellipse((66, 66, 445, 445), fill=(246, 246, 244)); d.text((256, 262), '30', font=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', 250), fill=(14, 14, 16), anchor='mm'); r30.save(tex+'/rambu.png')
    xr = -4.35; silinder('tiang rambu', (xr, 2.75, 0), (xr, 2.75, 2.75), .032, B('galvanis', (.45, .46, .48), .4, logam=.8)); n = 64; me = bpy.data.meshes.new('rambu'); me.from_pydata([(xr+.42*math.cos(6.2832*i/n), 2.70, 2.45+.42*math.sin(6.2832*i/n)) for i in range(n)], [], [tuple(range(n))]); u = me.uv_layers.new(name='uv')
    for l in me.loops: i = l.vertex_index; u.data[l.index].uv = (.5+.5*math.cos(6.2832*i/n), .5+.5*math.sin(6.2832*i/n))
    me.materials.append(B('rambu', kasar=.35, tex=tex+'/rambu.png')); bpy.context.scene.collection.objects.link(bpy.data.objects.new('rambu', me))

def pasang(komp, pos, skala, induk=None):
    """komponen (menghadap +z, cm) dipasang tegak menghadap -y"""
    e = mk.kosong('pasang', pos, induk); e.scale = (skala,)*3; e.rotation_euler[0] = math.pi/2; komp.parent = e; return e
def alat(tex):
    gv = B('galvanis'); nv = B('kotak alat', (.018, .055, .16), .38, lapis=.5); pt = B('putih alat', (.78, .80, .82), .4, lapis=.3); kn = B('kuning', (.85, .48, .01), .45)
    for i, x in ((1, X1), (2, X2)):
        ada = set(bpy.data.objects)
        silinder('tiang', (x, YT, .1), (x, YT, ZS-.1), .04, gv); kotak('tapak', (x, YT, .16), (.26, .26, .04), gv); kotak('kotak sensor', (x, YT, ZS+.02), (.62, .20, .46), nv, bevel=.04); kotak('muka', (x, YT-.085, ZS-.03), (.55, .06, .27), pt, bevel=.02)
        pasang(k.hcsr04('hc%d' % i, 0, 0, False), (x, YT-.075, ZS-.03), .118); teks3d('SENSOR %d' % i, (x, YT-.102, ZS+.175), .092, B('putih teks', (.9, .9, .9), .5), .004)
        o = kotak('topi hujan', (x, YT-.05, ZS+.275), (.70, .36, .03), nv, bevel=.012); o.rotation_euler[0] = math.radians(6); bpy.context.view_layer.update()
        q = mk.kosong('SENSOR%d' % i, (x, YT, ZS))                          # perbesar 1,5x supaya terbaca di layar HP
        for o in set(bpy.data.objects)-ada-{q}:
            if o.parent is None and o.name.split('.')[0] not in ('tiang', 'tapak'): o.parent = q; o.matrix_parent_inverse = q.matrix_world.inverted() if False else __import__('mathutils').Matrix.Translation((-x, -YT, -ZS))
        q.scale = (1.5,)*3
    g = mk.kosong('KAMERA', (XK, YT, 0)); silinder('tiang', (0, 0, .1), (0, 0, 2.0), .05, gv, g); kotak('tapak', (0, 0, .16), (.32, .32, .05), gv, g); h = mk.kosong('kepala kamera', (0, 0, 2.15), g); h.rotation_euler[2] = math.radians(-20); h.scale = (1.3,)*3
    kotak('kotak', (0, 0, 0), (1.06, .36, 1.02), nv, h, .05); kotak('muka', (0, -.17, 0), (.98, .05, .94), pt, h, .03); o = kotak('atap', (0, -.08, .55), (1.18, .62, .04), nv, h, .015); o.rotation_euler[0] = math.radians(8)
    pasang(k.lcd('lcd jalan', 0, 0), (0, -.10, -.20), .113, h)
    n = 48; th = np.linspace(0, 2*math.pi, n, endpoint=False); hm = B('hitam kamera', (.012, .012, .014), .3, lapis=.5); kotak('dudukan lensa', (-.12, -.20, .27), (.36, .10, .34), hm, h, .03)
    def putar(nm, pr, m, cx, cz): return loft(nm, [[(cx+r*math.cos(t), -y, cz+r*math.sin(t)) for t in th] for r, y in pr], m, h)
    putar('laras', [(.135, .22), (.135, .40), (.125, .415), (.10, .415), (.09, .38), (.06, .34)], hm, -.12, .27); putar('lensa', [(.092, .355), (.07, .375), (.04, .388), (.001, .392)], B('lensa kamera', (.06, .012, .07), .03, lapis=1, logam=.3), -.12, .27)
    kotak('rumah flash', (.26, -.20, .27), (.24, .06, .24), B('putih flash', (.85, .85, .82), .4), h, .02); fl = kotak('flash', (.26, -.235, .27), (.17, .02, .17), B('fosfor flash', (.85, .78, .20), .4), h, .02)
    return dict(kamera=h, flash=fl)
def sinar(x, y1, kuat=1.0, warna=(.02, .50, 1.0)):
    """kerucut bunyi dari sensor (YT) ke badan mobil (y1)"""
    m = bpy.data.materials.new('sinar'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = lambda t, **i: _node(nt, t, i); at = N('VertexColor'); at.layer_name = 'Col'; e = N('Emission', Color=(*warna, 1), Strength=2.6*kuat); s = N('MixShader'); nt.links.new(at.outputs[0], s.inputs[0]); nt.links.new(N('BsdfTransparent').outputs[0], s.inputs[1]); nt.links.new(e.outputs[0], s.inputs[2]); nt.links.new(s.outputs[0], N('OutputMaterial').inputs[0])
    y0 = YT-.36; n = 48; M = 90; v = []; c = []; pj = y0-y1
    for i in range(M+1):
        t = i/M; r = .11+.30*t; a = .22*(1-.35*t)+.75*max(0, math.cos((t*pj)/.26*2*math.pi))**14*(1-.4*t)
        for j in range(n): v.append((x+r*math.cos(6.2832*j/n), y0-pj*t, ZS-.03-.16*t+r*.8*math.sin(6.2832*j/n))); c.append((a*kuat,)*3)
    t = [q for i in range(M) for j in range(n) for q in ((i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n), (i*n+j, (i+1)*n+(j+1) % n, (i+1)*n+j))]
    o = dari_array('sinar', np.array(v), np.array(t), m, lambda P: np.array(c)); o.visible_shadow = False; o.visible_glossy = False; return o

def panggung(res=(1080, 700), sampel=24):
    s = bpy.context.scene; r = s.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = res; c = s.cycles; c.samples = sampel; c.use_denoising = True; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.max_bounces = 5; c.transparent_max_bounces = 12; r.use_persistent_data = True
    W = bpy.data.worlds.new('w'); s.world = W; W.use_nodes = True; n = W.node_tree; b = n.nodes['Background']; t = n.nodes.new('ShaderNodeTexSky'); t.sun_disc = False; t.sun_elevation = math.radians(46); t.sun_rotation = math.radians(215); n.links.new(t.outputs[0], b.inputs[0]); b.inputs[1].default_value = .135
    l = bpy.data.lights.new('matahari', 'SUN'); l.energy = 5.0; l.angle = math.radians(1.2); l.color = (1, .94, .84); o = bpy.data.objects.new('matahari', l); s.collection.objects.link(o); o.rotation_euler = (math.radians(46), 0, math.radians(-34))
    c = bpy.data.cameras.new('kam'); o = bpy.data.objects.new('kam', c); s.collection.objects.link(o); s.camera = o; c.lens = 35.5; c.sensor_width = 36; c.shift_y = .062; o.location = (0, -13, 5.0); o.rotation_euler = (Vector((0, 0, 1.28))-o.location).to_track_quat('-Z', 'Y').to_euler(); s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; return o
def tempatkan(m): m['akar'].scale = (SM,)*3; m['akar'].location = (-3.52, -4.35, .14); m['akar'].rotation_euler[2] = math.radians(14); bpy.context.view_layer.update()
def bangun(tex, warna='merah', teks_plat='SF 60 GAS'):
    k.TEX = tex; mk.SKALA = SM; lingkungan(tex); a = alat(tex); v = mb.mobil(warna, {'merah': (.42, .006, .008), 'kuning': (.80, .30, .008)}[warna], tex, teks_plat); v['akar'].location = (0, JALUR, 0)
    m = mk.maskot(tex, 'santai', 'tunjuk'); tempatkan(m); return dict(alat=a, mobil=v, maskot=m)
def proyeksi(T):
    from bpy_extras.object_utils import world_to_camera_view as w
    s = bpy.context.scene; bpy.context.view_layer.update(); return {n: [q.x, 1-q.y] for n, p in T.items() for q in [w(s, s.camera, Vector(p))]}
if __name__ == '__main__':
    tex, out, w, h, n = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6]); bpy.ops.wm.read_factory_settings(use_empty=True); A = bangun(tex); panggung((w, h), n)
    x = float(sys.argv[6]) if len(sys.argv) > 6 else .95; A['mobil']['akar'].location.x = x; [setattr(r, 'rotation_euler', (0, x/.315, 0)) for r in A['mobil']['roda']]; sinar(X2, JALUR+.86)
    bpy.context.view_layer.update(); fl = tuple(A['alat']['flash'].matrix_world.translation)
    json.dump(proyeksi({'flash': fl, 's1': (X1, YT, ZS+.35), 's2': (X2, YT, ZS+.35), 'kam': (XK, YT, 2.7), 'm1': (X1, YT, .15), 'm2': (X2, YT, .15)}), open(out+'.json', 'w')); bpy.context.scene.render.filepath = out+'.png'; bpy.ops.render.render(write_still=True)
