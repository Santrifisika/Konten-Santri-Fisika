"""Render maskot bergerak (RGBA). pakai: anim_maskot.py TEX KELUAR kecil|besar DAFTAR.json [bagian jumlahbagian] [mulut|kaki]
"kaki" di akhir (hanya besar) = sambungan sarung sampai sandal -> KELUAR/kaki/<nama>.png
"mulut" di akhir = render hanya daerah mulut, 5 bentuk per pose -> KELUAR/mulut/<nama>_<0-4>.png + .json (letak), untuk gerak bibir mengikuti narasi.
DAFTAR: [{"n": nama berkas, "m": mulut 0-4, "k": kedip 0-1, "kp": [angguk, toleh, miring] derajat, "a": [pose kanan, pose kiri, campuran 0-1, pose kiri tujuan], "al": alis,
"e": ayunan siku kanan, "kx": geser kamera}]"""
import bpy, sys, os, math, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import maskot as mk
MULUT = [(0, .045), (1.0, .055), (2.0, .065), (3.0, .07), (3.9, .062)]
P = dict(mk.POSE); P.update({'bawah': ((-24, 34, 0), (-8, 6, 0), (0, 0, 0)), 'atas': ((-6, 128, 0), (0, 16, 0), (0, 0, 0)), 'jelas': ((-16, 16, 0), (-86, 14, 0), (0, 0, 0)), 'jelas2': ((-24, 26, 0), (-70, -8, 0), (0, 0, 0))})
def campur(a, b, t): return [[u+(v-u)*t for u, v in zip(x, y)] for x, y in zip(P[a], P[b])]
def atur(sendi, s, rot):
    for o, r in zip(sendi, rot): o.rotation_euler = (math.radians(r[0]), -s*math.radians(r[1]), s*math.radians(r[2]))
class Boneka:
    def __init__(s, tex, kecil):
        if kecil: mk.SKALA = __import__('jalan').SM
        s.m = m = mk.maskot(tex, 'jelas' if False else 'santai', 'tunjuk', buka=0, senyum=MULUT[0][1]); r = [o for o in m['kepala'].children][0]
        s.mulut = [[o for o in r.children if o.name.startswith('muka')]]+[mk.wajah(r, *q) for q in MULUT[1:]]
        s.lid = [o for o in m['kepala'].children_recursive if o.name.startswith(('kelopak atas', 'bulu mata'))]; s.bola = [o for o in m['kepala'].children_recursive if o.name.startswith('bola mata')]; s.alis = [o for o in r.children if o.name.startswith('alis')]
        ada = set(bpy.data.objects); mk.mesh('telapak buka', mk.tangan_sdf('buka', 1), ((-6, 6), (-5, 3), (-11, 3.5)), .15, mk._m['kulit tangan'], None, m['kanan'][2]); s.buka = [o for o in bpy.data.objects if o not in ada]; s.rapat = [o for o in m['kanan'][2].children if o not in s.buka]; s.tunjuk = [o for o in m['kiri'][2].children if o.name.startswith('telapak')]; ada = set(bpy.data.objects); mk.mesh('telapak rileks', mk.tangan_sdf('santai', -1), ((-6, 6), (-5, 3), (-11, 3.5)), .15, mk._m['kulit tangan'], None, m['kiri'][2]); s.rileks = [o for o in bpy.data.objects if o not in ada]
    def pose(s, q):
        for i, g in enumerate(s.mulut):
            for o in g: o.hide_render = i != q.get('m', 0)
        for o in s.lid: o.rotation_euler[0] = math.radians(67*q.get('k', 0))
        g = q.get('g', [0, 0])
        for o in s.bola: o.rotation_euler = (math.radians(g[0]), 0, math.radians(g[1]))
        for o in s.alis: o.location.z = q.get('al', 0)
        a, t, r = q.get('kp', [0, 0, 0]); s.m['kepala'].rotation_euler = (math.radians(a), math.radians(r), math.radians(t)); kn, kr, c, kr2 = q.get('a', ['santai', 'tunjuk', 0, 'tunjuk']); w = q.get('w', [0, 0])
        R = campur('santai', kn, q.get('ck', 1)); R[1][0] += w[0]; R[0][1] += w[1]*.4; e = q.get('e', 0); R[1][1] += e; R[2][1] += e*.6; atur(s.m['kanan'], -1, R); L = campur(kr, kr2, c); L[1][1] += w[1]; L[0][0] += w[0]*.3; atur(s.m['kiri'], 1, L); b = q.get('b', [0, 0]); s.m['badan'].rotation_euler = (0, math.radians(b[0]), math.radians(b[1]))
        op = kn.startswith(('jelas', 'sapa')) and q.get('ck', 1) > .35
        for o in s.buka: o.hide_render = not op
        rl = 'santai' in (kr, kr2)
        for o in s.rileks: o.hide_render = not rl
        for o in s.tunjuk: o.hide_render = rl
        for o in s.rapat: o.hide_render = op
def kotak_mulut(B, w, h, tepi=5):
    """persegi piksel (x0, y0, x1, y1) yang memuat mulut + dagu pada pose sekarang"""
    from bpy_extras.object_utils import world_to_camera_view as wc
    from mathutils import Vector
    sc = bpy.context.scene; bpy.context.view_layer.update(); r = [o for o in B.m['kepala'].children][0]; q = [wc(sc, sc.camera, r.matrix_world @ Vector((x, y, z))) for x in (-7, 7) for y in (-10.5, -4) for z in (61.5, 78)]
    X = [v.x*w for v in q]; Y = [(1-v.y)*h for v in q]; return int(min(X))-tepi, int(min(Y))-tepi, int(max(X))+tepi, int(max(Y))+tepi
def simpan(p): r = bpy.context.scene.render; r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; r.image_settings.compression = 30; r.filepath = p; bpy.ops.render.render(write_still=True)
KECIL = (24, 372, 330, 700); BESAR = (720, 896); KAKI = (880, 1104)   # KAKI: baris gambar besar untuk sambungan sarung + sandal
if __name__ == '__main__':
    tex, out, ukuran, daftar = sys.argv[1:5]; D = json.load(open(daftar)); bg, jb = (int(sys.argv[5]), int(sys.argv[6])) if len(sys.argv) > 6 else (0, 1); D = D[bg::jb]
    if ukuran == 'kecil':
        import anim_jalan as A, jalan as J
        A.siap(tex, 12); luar = list(bpy.data.objects); B = Boneka(tex, True); J.tempatkan(B.m); A.potong(*KECIL)
        for o in luar: o.visible_camera = False
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True); B = Boneka(tex, False); sc = bpy.context.scene; r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = BESAR; r.use_persistent_data = True; sc.cycles.samples = 8; sc.cycles.use_denoising = True; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .03; sc.cycles.max_bounces = 5; sc.view_settings.look = 'AgX - Medium High Contrast'
        W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; b = W.node_tree.nodes['Background']; b.inputs[0].default_value = (.70, .86, 1, 1); b.inputs[1].default_value = .62
        from mathutils import Vector
        def area(p, uk, e, c, ke): l = bpy.data.lights.new('a', 'AREA'); l.size = uk; l.energy = e; l.color = c; o = bpy.data.objects.new('a', l); sc.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(ke)-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
        area((-90, -120, 170), 70, 470000, (1, .95, .88), (0, 0, 65)); area((120, -90, 90), 90, 130000, (.82, .92, 1), (0, 0, 60)); area((40, 130, 150), 60, 330000, (1, 1, 1), (0, 0, 75))
        c = bpy.data.cameras.new('k'); o = bpy.data.objects.new('k', c); sc.collection.objects.link(o); sc.camera = o; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; c.lens = 80; o.location = (12, -92/36*80, 62); o.rotation_euler = (math.pi/2, 0, 0); c.clip_end = 5000
    if sys.argv[-1] == 'kaki':                    # sambungan bawah: kamera sama, bidang gambar diperpanjang ke bawah
        r = bpy.context.scene.render; w, h = BESAR[0], KAKI[1]; r.resolution_y = h; c.sensor_height = 36*h/BESAR[1]; c.shift_y = -(h-BESAR[1])/2/h; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = 0, 1, 0, 1-KAKI[0]/h; os.makedirs(out+'/kaki', exist_ok=True)
        for q in D:
            p = f"{out}/kaki/{q['n']}.png"
            if os.path.exists(p): continue
            t = time.time(); B.pose(q); o.location.x = 12+q.get('kx', 0); simpan(p); print('KAKI', q['n'], round(time.time()-t, 1), flush=True)
        sys.exit()
    if sys.argv[-1] == 'mulut':
        w, h, ox, oy = (1080, 700, KECIL[0], KECIL[1]) if ukuran == 'kecil' else (*BESAR, 0, 0); r = bpy.context.scene.render; r.use_border = r.use_crop_to_border = True; os.makedirs(out+'/mulut', exist_ok=True)
        for q in D:
            f = f"{out}/mulut/{q['n']}"
            if os.path.exists(f+'.json'): continue
            t = time.time(); B.pose(q)
            if ukuran == 'besar': o.location.x = 12+q.get('kx', 0)
            k = kotak_mulut(B, w, h); r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = (k[0]+.01)/w, (k[2]+.01)/w, 1-(k[3]-.01)/h, 1-(k[1]-.01)/h
            for m in range(5): B.pose(dict(q, m=m)); simpan(f'{f}_{m}.png')
            json.dump([k[0]-ox, k[1]-oy], open(f+'.json', 'w')); print('MULUT', q['n'], round(time.time()-t, 1), flush=True)
        sys.exit()
    for q in D:
        p = f"{out}/{q['n']}.png"
        if os.path.exists(p): continue
        t = time.time(); B.pose(q)
        if ukuran == 'besar': o.location.x = 12+q.get('kx', 0)
        simpan(p); print('MASKOT', q['n'], round(time.time()-t, 1), flush=True)
