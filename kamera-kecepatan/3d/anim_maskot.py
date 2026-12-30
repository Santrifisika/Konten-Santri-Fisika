"""Render maskot yang bergerak dan berbicara mengikuti narasi (RGBA, 15 gambar per detik).
pakai: anim_maskot.py TEX siapkan FOLDER            -> FOLDER/aktor_kecil.blend, aktor_besar.blend (cukup sekali)
       anim_maskot.py FOLDER KELUAR GERAK.json [bagian jumlahbagian]
GERAK.json (dari gerak_maskot.py): {"ukuran": kecil|besar, "skala": s, "gambar": [{"n": nama, "m": bentuk mulut, "k": kedip, "kp": [angguk, toleh, miring],
"ka"/"ki": [sudut bahu, siku, pergelangan] tangan kanan/kiri maskot, "ba"/"bi": bentuk jari, "al": alis, "g": arah mata, "b": badan}]}"""
import bpy, sys, os, math, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import maskot as mk
# (buka, senyum, setengah lebar, bulat). Urutannya dipakai narasi.py
MULUT = [(0, .045, 4.3, 0), (0, .008, 3.4, 0), (1.15, .05, 3.9, 0), (1.75, .078, 4.6, 0), (3.2, .05, 4.1, .1), (4.0, .045, 4.4, .12), (3.1, 0, 2.55, 1), (1.7, 0, 1.6, 1), (.95, .03, 3.7, 0), (2.1, .05, 3.7, .15), (2.0, .066, 4.4, 0)]
JARI = ('santai', 'buka', 'tunjuk', 'dua', 'jempol')
KECIL = (0, 340, 440, 700); BESAR = (960, 1140)  # daerah gambar jalan yang dirender (termasuk bayangan); ukuran gambar maskot besar pada skala 1
rad = math.radians
def bangun(tex):
    """model dengan semua bentuk mulut dan jari; namanya dicatat supaya bisa dimuat ulang dari .blend"""
    m = mk.maskot(tex, 'santai', 'santai', buka=0, senyum=.045); r = [o for o in m['kepala'].children][0]; N = {}
    N['mulut'] = [[o.name for o in r.children if o.name.startswith('muka')]]+[[o.name for o in mk.wajah(r, *q)] for q in MULUT[1:]]
    for k, s in (('kanan', -1), ('kiri', 1)):
        w = m[k][2]; N[k] = [o.name for o in m[k]]; N['jari '+k] = {'santai': [o.name for o in w.children if o.name.startswith('telapak')]}
        for j in JARI[1:]: ada = set(bpy.data.objects); mk.mesh('telapak '+j, mk.tangan_sdf(j, -s), ((-8.5, 8.5), (-5, 3), (-11, 3.5)), .15, mk._m['kulit tangan'], None, w); N['jari '+k][j] = [o.name for o in bpy.data.objects if o not in ada]
    q = m['kepala'].children_recursive; N.update(kepala=m['kepala'].name, badan=m['badan'].name, akar=m['akar'].name, lid=[o.name for o in q if o.name.startswith(('kelopak atas', 'bulu mata'))], bola=[o.name for o in q if o.name.startswith('bola mata')], alis=[o.name for o in r.children if o.name.startswith('alis')])
    bpy.context.scene['nama'] = json.dumps(N); return m
def siapkan(tex, out):
    # besar: latar polos, tiga lampu
    bpy.ops.wm.read_factory_settings(use_empty=True); bangun(tex); sc = bpy.context.scene; r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = BESAR; sc.cycles.samples = 7; sc.view_settings.look = 'AgX - Medium High Contrast'
    W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; b = W.node_tree.nodes['Background']; b.inputs[0].default_value = (.70, .86, 1, 1); b.inputs[1].default_value = .62
    from mathutils import Vector
    def area(p, uk, e, c, ke): l = bpy.data.lights.new('a', 'AREA'); l.size = uk; l.energy = e; l.color = c; o = bpy.data.objects.new('a', l); sc.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(ke)-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    area((-90, -120, 170), 70, 470000, (1, .95, .88), (0, 0, 65)); area((120, -90, 90), 90, 130000, (.82, .92, 1), (0, 0, 60)); area((40, 130, 150), 60, 330000, (1, 1, 1), (0, 0, 75))
    c = bpy.data.cameras.new('k'); o = bpy.data.objects.new('k', c); sc.collection.objects.link(o); sc.camera = o; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36*BESAR[1]/896; c.shift_y = -92/BESAR[1]; c.lens = 80; o.location = (3, -92/36*80, 62); o.rotation_euler = (math.pi/2, 0, 0); c.clip_end = 5000
    setelan(sc); bpy.ops.wm.save_as_mainfile(filepath=out+'/aktor_besar.blend')
    # kecil: kamera, matahari, dan langit dari adegan jalan; trotoar hanya menangkap bayangan
    import jalan as J
    bpy.ops.wm.read_factory_settings(use_empty=True); mk._m.clear(); mk.SKALA = J.SM; J.panggung((1080, 700), 6); m = bangun(tex); J.tempatkan(m); bpy.ops.mesh.primitive_plane_add(size=1, location=(-1.5, -3.55, .14)); p = bpy.context.object; p.scale = (9, 4.7, 1); p.is_shadow_catcher = True; mt = bpy.data.materials.new('trotoar'); mt.use_nodes = True; mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.42, .40, .38, 1); p.data.materials.append(mt)
    setelan(bpy.context.scene); r = bpy.context.scene.render; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = KECIL[0]/1080, KECIL[2]/1080, 1-KECIL[3]/700, 1-KECIL[1]/700; bpy.ops.wm.save_as_mainfile(filepath=out+'/aktor_kecil.blend')
def setelan(sc):
    r, c = sc.render, sc.cycles; r.use_persistent_data = True; c.use_denoising = True; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.max_bounces = 3; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.image_settings.compression = 25
class Aktor:
    def __init__(s, berkas):
        bpy.ops.wm.open_mainfile(filepath=berkas); s.N = N = json.loads(bpy.context.scene['nama']); O = bpy.data.objects; s.o = O
    def pose(s, q):
        O, N = s.o, s.N
        for i, g in enumerate(N['mulut']):
            for n in g: O[n].hide_render = i != q.get('m', 0)
        for n in N['lid']: O[n].rotation_euler[0] = rad(67*q.get('k', 0))
        g = q.get('g', [0, 0])
        for n in N['bola']: O[n].rotation_euler = (rad(g[0]), 0, rad(g[1]))
        for n in N['alis']: O[n].location.z = q.get('al', 0)
        a, t, r = q.get('kp', [0, 0, 0]); O[N['kepala']].rotation_euler = (rad(a), rad(r), rad(t)); b = q.get('b', [0, 0, 0]); O[N['badan']].rotation_euler = (rad(b[2] if len(b) > 2 else 0), rad(b[0]), rad(b[1]))
        for k, sd, sudut, jari in (('kanan', -1, q['ka'], q.get('ba', 'santai')), ('kiri', 1, q['ki'], q.get('bi', 'santai'))):
            for n, v in zip(N[k], sudut): O[n].rotation_euler = (rad(v[0]), -sd*rad(v[1]), sd*rad(v[2]))
            for j, L in N['jari '+k].items():
                for n in L: O[n].hide_render = j != jari
    def simpan(s, p): bpy.context.scene.render.filepath = p; bpy.ops.render.render(write_still=True)
if __name__ == '__main__':
    if sys.argv[2] == 'siapkan': siapkan(sys.argv[1], sys.argv[3]); sys.exit()
    fol, out, daftar = sys.argv[1:4]; D = json.load(open(daftar)); bg, jb = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (0, 1); os.makedirs(out, exist_ok=True)
    A = Aktor(f"{fol}/aktor_{D['ukuran']}.blend"); r = bpy.context.scene.render; r.resolution_percentage = round(100*D.get('skala', 1)); r.threads_mode = 'FIXED'; r.threads = max(1, (os.cpu_count() or 4)//jb)
    c = bpy.context.scene.cycles; c.denoising_prefilter = 'FAST'; c.denoising_quality = 'BALANCED'                                                   # separuh waktu, tanpa beda yang terlihat
    if 'sampel' in D: bpy.context.scene.cycles.samples = D['sampel']
    for q in D['gambar'][bg::jb]:
        p = f"{out}/{q['n']}.png"
        if os.path.exists(p): continue
        t = time.time(); A.pose(q); A.simpan(p); print('MASKOT', q['n'], round(time.time()-t, 2), flush=True)
