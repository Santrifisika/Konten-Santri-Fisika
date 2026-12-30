"""Santri figuran yang menyeberang di depan pesantren: koko putih, peci putih, sarung hijau, membawa kitab. Memakai badan yang sama dengan maskot.
pakai: santri.py TEX siapkan FOLDER            -> FOLDER/santri.blend (kamera dan cahaya adegan jalan)
       santri.py gerak FOLDER                  -> FOLDER/santri.json, tambatan waktu dari waktu.json
       santri.py FOLDER KELUAR GERAK.json [bagian jumlah]"""
import sys, os, math, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
SS = .0178                                       # skala: tinggi 1,75 m termasuk peci
DAERAH = (360, 230, 860, 700)                    # bagian gambar jalan yang dirender
rad = math.radians; MULUT = [(0, .05, 4.3, 0), (3.6, 0, 2.7, 1), (2.6, .066, 4.5, 0)]   # senyum, kaget, tertawa
SN = ((4, 7, 0), (-18, 0, 0), (0, 0, 0)); KITAB = ((-16, 12, 0), (-104, 0, -48), (0, 0, -60)); JULUR = ((-12, 78, 0), (0, 8, 0), (-70, 0, 0)); KAGET = ((-10, 74, 0), (0, 104, 0), (0, 0, 0)); DADA = ((-22, 10, 0), (-122, 0, -52), (0, 0, -70)); JEMPOL = ((-18, 10, 0), (-98, 0, -10), (0, 0, -90)); LAMBAI = ((-14, 40, 0), (0, 122, 0), (0, 0, 0))
# ================= model =================
def tekstur(d):
    import numpy as np; from PIL import Image, ImageDraw
    os.makedirs(d, exist_ok=True); n = 1024; im = Image.new('RGB', (n, n), (18, 92, 62)); g = ImageDraw.Draw(im, 'RGBA')
    for a in (0, 1):
        def garis(x, w, c): g.rectangle((x, 0, x+w, n) if a else (0, x, n, x+w), fill=c)
        for k in range(4): x = k*256; garis(x+16, 88, (6, 44, 34, 130)); garis(x+54, 9, (244, 226, 160, 170)); garis(x+140, 64, (40, 134, 92, 120)); garis(x+168, 6, (240, 236, 220, 170)); garis(x+186, 5, (240, 236, 220, 160)); garis(x+232, 8, (8, 30, 40, 150))
    r = np.random.default_rng(4).normal(0, 5, (n, n, 1)); Image.fromarray(np.clip(np.asarray(im)+r, 0, 255).astype('uint8')).save(d+'/sarung.png')
    im = Image.new('RGB', (4096, 300), (232, 232, 226)); g = ImageDraw.Draw(im); [g.rectangle((0, y, 4096, y+10), fill=(196, 170, 96)) for y in (26, 264)]; [g.line([(x, 60), (x+32, 240), (x+64, 60)], fill=(206, 200, 180), width=9) for x in range(0, 4096, 64)]; im.save(d+'/peci.png')
    im = Image.new('RGB', (400, 560), (18, 70, 48)); g = ImageDraw.Draw(im); e = (222, 178, 84); g.rectangle((22, 22, 377, 537), outline=e, width=9); g.rectangle((40, 40, 359, 519), outline=e, width=3); g.ellipse((120, 190, 280, 370), outline=e, width=9); g.polygon([(200, 215), (255, 280), (200, 345), (145, 280)], fill=e); [g.polygon([(x, y), (x+sx*70, y), (x, y+sy*70)], fill=e) for x, y, sx, sy in ((40, 40, 1, 1), (359, 40, -1, 1), (40, 519, 1, -1), (359, 519, -1, -1))]; im.save(d+'/kitab.png')
def santri(tex):
    """bangun santri; bahan bernama sama dengan maskot, jadi jangan dipakai bersama mk.maskot dalam satu berkas .blend"""
    import bpy, numpy as np, maskot as mk
    from mathutils import Matrix, Vector
    d = tex+'/santri'; tekstur(d); mk.bahan('kemeja', (.80, .80, .77), .74, kain=7, bulu=.2); mk.bahan('kemeja muda', (.86, .86, .83), .7, kain=7); mk.bahan('beludru', (.80, .80, .76), .85, bulu=.3, kain=5); mk.bahan('kancing', mk.L(196, 176, 120), .3, lapis=.4)
    jg, mk.JENGGOT = mk.JENGGOT, 0.0; m = mk.maskot(d, 'santai', 'santai', buka=0, senyum=.05); r = [o for o in m['kepala'].children][0]; N = {}
    for o in list(r.children_recursive)+list(m['badan'].children):
        if o.name.split('.')[0] in ('bingkai', 'kaca', 'gagang', 'jembatan', 'pena', 'jepit') or o.name.startswith('lensa'): bpy.data.objects.remove(o)
    N['mulut'] = [[o.name for o in r.children if o.name.startswith('muka')]]+[[o.name for o in mk.wajah(r, *q)] for q in MULUT[1:]]
    mk.JENGGOT = jg
    for k, s in (('kanan', -1), ('kiri', 1)):
        w = m[k][2]; N[k] = [o.name for o in m[k]]; N['jari '+k] = {'santai': [o.name for o in w.children if o.name.startswith('telapak')]}
        for j in ('buka', 'jempol'): a = set(bpy.data.objects); mk.mesh('telapak '+j, mk.tangan_sdf(j, -s), ((-8.5, 8.5), (-5, 3), (-11, 3.5)), .15, mk._m['kulit tangan'], None, w); N['jari '+k][j] = [o.name for o in bpy.data.objects if o not in a]
    for o in list(m['kiri'][1].children):
        if 'jam' in o.name: bpy.data.objects.remove(o)
    # kaki berayun dari pinggul; sarung mengikuti
    for s in (-1, 1): N['kaki%+d' % s] = mk.kosong('pinggul%+d' % s, (s*5, 0, 38), m['badan']).name
    for i, n in enumerate(('kaki', 'sol', 'tali')):
        for j, o in enumerate(sorted([o for o in m['badan'].children if o.name.split('.')[0] == n], key=lambda o: o.name)): s = (-1, 1)[j]; o.parent = bpy.data.objects[N['kaki%+d' % s]]; o.matrix_parent_inverse = Matrix.Translation((-s*5, 0, -38))
    N['sarung'] = next(o.name for o in m['badan'].children if o.name.startswith('sarung')); me = bpy.data.objects[N['sarung']].data; q = np.empty(len(me.vertices)*3, np.float32); me.vertices.foreach_get('co', q); me['asal'] = q.tolist()
    # kitab didekap tangan kiri
    k = mk.kosong('kitab', (0, 0, 0), m['badan']); kt = mk.bahan('kitab', kasar=.45, tex=d+'/kitab.png', lapis=.3); kr = mk.bahan('kertas', (.80, .70, .48), .8); N['kitab'] = k.name
    for nm, y, h, t, bh in (('isi kitab', 0, 6.4, 1.25, kr), ('sampul a', -1.4, 6.8, .22, kt), ('sampul b', 1.4, 6.8, .22, kt)):
        v = [(a*4.9*(1 if bh is kt else .95), y+b*t, c*h) for c in (-1, 1) for b in (-1, 1) for a in (-1, 1)]; me = bpy.data.meshes.new(nm); me.from_pydata(v, [], [(0, 1, 5, 4), (3, 2, 6, 7), (2, 0, 4, 6), (1, 3, 7, 5), (4, 5, 7, 6), (2, 3, 1, 0)]); u = me.uv_layers.new(name='uv'); [setattr(u.data[l.index], 'uv', (.5+v[l.vertex_index][0]/9.8, .5+v[l.vertex_index][2]/13.6)) for l in me.loops]; me.materials.append(bh); o = bpy.data.objects.new(nm, me); bpy.context.scene.collection.objects.link(o); o.parent = k
    q = m['kepala'].children_recursive; N.update(kepala=m['kepala'].name, badan=m['badan'].name, akar=m['akar'].name, lid=[o.name for o in q if o.name.startswith(('kelopak atas', 'bulu mata'))], bola=[o.name for o in q if o.name.startswith('bola mata')], alis=[o.name for o in r.children if o.name.startswith('alis')])
    m['kepala'].scale = (1.05,)*3; bpy.context.scene['santri'] = json.dumps(N); return N
def pose(N, q):
    """q: p (x,y,z), h arah badan, f fase langkah (rad), a ayunan 0-1, ka, ba tangan kanan, kp kepala, m mulut, k kedip, al alis, g mata, c condong"""
    import bpy, numpy as np
    O = bpy.data.objects; a = O[N['akar']]; a.scale = (q.get('s', SS),)*3; a.location = q['p']; a.rotation_euler[2] = rad(q.get('h', 0)); f, ay = q.get('f', 0), q.get('a', 0)
    for i, g in enumerate(N['mulut']):
        for n in g: O[n].hide_render = i != q.get('m', 0)
    for n in N['lid']: O[n].rotation_euler[0] = rad(67*q.get('k', 0))
    for n in N['bola']: O[n].rotation_euler = (rad(q.get('g', [0, 0])[0]), 0, rad(q.get('g', [0, 0])[1]))
    for n in N['alis']: O[n].location.z = q.get('al', 0)
    t, h, r = q.get('kp', [0, 0, 0]); O[N['kepala']].rotation_euler = (rad(t), rad(r), rad(h)); b = O[N['badan']]; b.location.z = ay*1.1*abs(math.sin(f)); b.rotation_euler = (rad(q.get('c', 0)+3*ay), rad(2.2*ay*math.sin(f)), rad(4*ay*math.cos(f)))
    sd = {}
    for s in (-1, 1): e = O[N['kaki%+d' % s]]; w = 17*ay*math.cos(f)*s; naik = max(0, -math.sin(f)*s)*ay; e.rotation_euler[0] = rad(w-8*naik); e.location.z = 38+3.2*naik; sd[s] = 34*math.sin(rad(w-6*naik))
    me = O[N['sarung']].data; v = N.setdefault('_asal', np.array(me['asal'], np.float32).reshape(-1, 3)); T = np.clip((41-v[:, 2])/36.8, 0, 1); u = np.clip(v[:, 0]/9*.5+.5, 0, 1); u = u*u*(3-2*u); v = v.copy(); v[:, 1] += T**1.25*.72*(sd[-1]*(1-u)+sd[1]*u); v[:, 1] += T*np.abs(sd[1]-sd[-1])*.05*np.sign(v[:, 1]); me.vertices.foreach_set('co', v.ravel()); me.update()
    ka = [list(z) for z in q.get('ka', SN)]
    for k, sdt, sudut, jari in (('kanan', -1, ka, q.get('ba', 'santai')), ('kiri', 1, q.get('ki', KITAB), q.get('bi', 'santai'))):
        for n, z in zip(N[k], sudut): O[n].rotation_euler = (rad(z[0]), -sdt*rad(z[1]), sdt*rad(z[2]))
        for j, L in N['jari '+k].items():
            for n in L: O[n].hide_render = j != jari
    K = O[N['kitab']]; K.location = (4.2, -10.6, 50.5); K.rotation_euler = (rad(-6), rad(-12), rad(8))
# ================= gerak =================
def tinggi(y): h = lambda a, b: max(0, min(1, (y-a)/(b-a))); return .14*h(1.72, 1.98)+.14*(1-h(-2.36, -2.10))
def garis_waktu():
    from gerak_maskot import T, C, w, halus, lerp, FPS
    kun, mer = w('stop', C['dua'])+.05-(2.5-2.06+8.7)/(25/3.6*.5/30)/30, C['nah']+.42                                     # mobil masuk layar, sama dengan MOBIL di video.py
    mobil = lambda t: (-8.7+(t-kun)*25/3.6*.5) if t < T['merah'] else (-8.7+min(t-mer, 37/30)*60/3.6*.5) if t > mer else -9
    tj, dekat, r = (-.95, 2.45), (-.55, -2.95), T['rakit']; nyeb = kun+151/30+.05; lewat = mer+15/30                      # mulai menyeberang; mobil merah hampir di zebra
    # jalan: (mulai, selesai, dari, ke)
    J = [(.14, .42, tj, (-.95, 2.80)), (r+.35, r+.8, (-.95, 2.80), tj), (r+1.0, r+5.4, tj, (-.35, -2.7)), (r+5.4, r+10.4, (-.35, -2.7), (1.35, -7.8)), (nyeb, lewat-.05, tj, dekat), (lewat+.02, lewat+.32, dekat, (-.45, -3.35))]
    S = lambda ka=SN, ba='santai', kp=(0, 0, 0), m=0, al=.15, g=(0, 0), c=0, h=None: dict(ka=ka, ba=ba, kp=kp, m=m, al=al, g=g, c=c, h=h)
    j = lambda **k: S(JULUR, 'buka', **k); kg = lambda **k: S(KAGET, 'buka', m=1, al=.9, c=-7, **k)
    P = [(-1, j(kp=(0, -38, 0), g=(0, -14))), (.12, kg(kp=(-3, -34, 0), g=(0, -14))), (.42, kg(kp=(-3, 34, 0), g=(0, 14))), (1.75, S(DADA, kp=(5, 14, 3), al=.4, g=(4, 8))), (3.0, S(DADA, kp=(3, -14, 5), al=.3)), (r+.2, S(kp=(0, -36, 0), g=(0, -12))), (r+.62, S(kp=(0, 34, 0), g=(0, 12))), (r+1.0, j(kp=(0, -28, 0), g=(0, -10))), (r+2.1, j(kp=(2, 4, 0), m=2)), (r+3.1, j(kp=(0, -30, 0), g=(0, -10))),
        (r+4.2, j(kp=(2, 0, 0))), (r+5.2, S(LAMBAI, 'buka', kp=(0, -34, 5), m=2, al=.6, g=(0, -10))), (r+7.4, S(kp=(2, 6, 0), al=.3)),
        (20, S(kp=(0, 20, 0), g=(0, 6))), (34.9, S(kp=(0, -30, 0), g=(0, -10))), (kun+.3, S(kp='mobil')), (kun+2.6, S(LAMBAI, 'buka', kp='mobil', m=2, al=.5)), (kun+4.2, S(kp='mobil')), (nyeb-.35, S(kp=(0, -34, 0), g=(0, -12))), (nyeb, j(kp=(0, -28, 0), g=(0, -10))), (nyeb+1.0, j(kp=(2, 4, 0), m=2)), (nyeb+2.0, S(JEMPOL, 'jempol', kp=(2, -16, 4), m=2, al=.5)), (nyeb+3.1, S(kp=(0, -26, 0), g=(0, -8))),
        (lewat-.1, kg(kp=(-3, -52, 0), g=(0, -16), h=-14)), (lewat+.28, kg(kp=(-3, 40, 0), g=(0, 14), h=24)), (mer+2.5, S(DADA, kp=(5, 26, 3), al=.4, g=(4, 10), h=20)), (mer+3.6, S(DADA, kp=(3, -20, 5), al=.3, h=8)), (C['hp'], S(kp=(0, 34, 0), al=.5, g=(0, 12), h=26)), (w('terbaca', C['hp'])+.15, S(JEMPOL, 'jempol', kp=(3, 6, 5), m=2, al=.5, h=6))]
    P.sort(key=lambda q: q[0]); buka = C['unggah']+.12+2.35-.1; G = []
    def kepala(z, t): a = max(-52, min(52, math.degrees(math.atan2(mobil(t)+.95, 3.2)))); return ((0, a, 0), (0, a*.3)) if z['kp'] == 'mobil' else (z['kp'], z['g'])
    for i in range(int(T['rumus']*FPS)+1):
        t = (i+.5)/FPS
        if r+10.4 < t < buka: continue
        x, y = tj if t < 20 and t < .14 else (tj if 20 < t < nyeb else J[0][2]); h = 0; jr = 0; a = 0
        for n, (t0, t1, p, q) in enumerate(J):
            if t < t0 or (n < 4) != (t < 20): continue
            v = min(1, (t-t0)/(t1-t0)); nyambung = n in (2, 3); s = halus(v) if t1-t0 < 1 else (v if nyambung else v); x, y = lerp(p, q, s); L = math.dist(p, q); jr = L*s+(math.dist(J[2][2], J[2][3]) if n == 3 else 0)
            if t1-t0 >= 1: a = min(1, (t-t0)/.3 if n != 3 else 1, max(0, (t1-t)/.25) if n != 2 else 1) if t < t1 else 0; h = math.degrees(math.atan2(q[0]-p[0], p[1]-q[1])) if t < t1+.2 else 0
            else: a = .7*math.sin(math.pi*v) if v < 1 else 0; h = 0
        k = max(n for n, q in enumerate(P) if t >= q[0]-.1); q, p = P[k][1], P[max(0, k-1)][1]; u = halus(min(1, (t-(P[k][0]-.1))/.28)) if k else 1; (k1, g1), (k0, g0) = kepala(q, t), kepala(p, t); hb = [h if z['h'] is None else z['h'] for z in (p, q)]; s = lambda per, f=0: math.sin(2*math.pi*(t/per+f)); kd = {0: .7, 1: 1, 2: .45}.get(int((t+1.1) % 2.7*FPS), 0) if q['m'] != 1 else 0
        ka = [list(z) for z in lerp(p['ka'], q['ka'], u)]; f = math.pi*jr/.40
        if q['ka'] == LAMBAI: ka[1][1] += 16*math.sin(t*11)
        elif q['ka'] == SN: ka[0][0] += 20*a*math.cos(f); ka[1][0] -= 8*a
        elif q['ka'] == KAGET: ka[1][1] += 4*math.sin(t*19)
        kp = [a0+b0 for a0, b0 in zip(lerp(k0, k1, u), (.9*s(3.3), 1.6*s(4.1, .3), 1.1*s(2.9, .1)))]
        G.append(dict(n=f'{i:04d}', p=[round(x, 3), round(y, 3), round(tinggi(y), 3)], h=round(lerp(hb[0], hb[1], u), 2), f=round(f, 3), a=round(a, 3), m=(q if u > .5 else p)['m'], k=kd, kp=[round(z, 2) for z in kp], ka=[[round(z, 2) for z in l] for l in ka], ba=(q if u > .5 else p)['ba'], al=round(lerp(p['al'], q['al'], u), 2), g=[round(z, 2) for z in lerp(g0, g1, u)], c=round(lerp(p['c'], q['c'], u)+.5*s(2.1), 2)))
    return G
def siapkan(tex, out):
    import bpy, maskot as mk, jalan as J
    bpy.ops.wm.read_factory_settings(use_empty=True); mk.SKALA = SS; J.panggung((1080, 700), 7); santri(tex)
    for y0, y1, z in ((1.98, 5.0, .14), (-2.2, 1.98, .002), (-9.0, -2.2, .14)):                                                                         # trotoar, aspal, trotoar: hanya menangkap bayangan
        bpy.ops.mesh.primitive_plane_add(size=1, location=(0, (y0+y1)/2, z)); p = bpy.context.object; p.scale = (12, y1-y0, 1); p.is_shadow_catcher = True
    from anim_maskot import setelan
    setelan(bpy.context.scene); r = bpy.context.scene.render; r.use_border = r.use_crop_to_border = True; x0, y0, x1, y1 = DAERAH; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0/1080, x1/1080, 1-y1/700, 1-y0/700; bpy.ops.wm.save_as_mainfile(filepath=out+'/santri.blend')
if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) > 1 and a[1] == 'siapkan': siapkan(a[0], a[2]); sys.exit()
    if a[0] == 'gerak': G = garis_waktu(); json.dump(dict(gambar=G), open(a[1]+'/santri.json', 'w')); print('santri', len(G)); sys.exit()
    import bpy
    bg, jb = (int(a[3]), int(a[4])) if len(a) > 4 else (0, 1); os.makedirs(a[1], exist_ok=True); bpy.ops.wm.open_mainfile(filepath=a[0]+'/santri.blend'); N = json.loads(bpy.context.scene['santri']); r = bpy.context.scene.render; r.threads_mode = 'FIXED'; r.threads = max(1, (os.cpu_count() or 4)//jb); c = bpy.context.scene.cycles; c.denoising_prefilter = 'FAST'; c.denoising_quality = 'BALANCED'
    for q in json.load(open(a[2]))['gambar'][bg::jb]:
        p = f"{a[1]}/{q['n']}.png"
        if os.path.exists(p): continue
        t = time.time(); pose(N, q); r.filepath = p; bpy.ops.render.render(write_still=True); print('SANTRI', q['n'], round(time.time()-t, 2), flush=True)
