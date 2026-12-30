"""Render lapisan rangkaian: komponen jatuh terpasang, kabel tumbuh, layar LCD, flash, dan jalur kabel 2D.
pakai: anim_rangkaian.py TEX KELUAR MODE   (MODE: pasang A B | layar | jalur)"""
import bpy, sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rangkaian as R, komponen as k, layar
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view as wcv
W, H = 1080, 840; NF = {'benda': 9, 'kabel': 14}
GRUP = {}; JALUR = {}
def bungkus(modul, nama, ambil):
    asli = getattr(modul, nama)
    def f(*a, **q):
        ada = set(bpy.data.objects); h = asli(*a, **q); GRUP.setdefault(ambil(a), []).extend([o for o in bpy.data.objects if o not in ada]); return h
    setattr(modul, nama, f)
def pasang_pembungkus():
    bungkus(k, 'lcd', lambda a: 'lcd'); bungkus(k, 'hcsr04', lambda a: a[0]); bungkus(k, 'breadboard', lambda a: 'breadboard'); bungkus(k, 'espcam', lambda a: 'esp'); bungkus(k, 'dudukan_baterai', lambda a: 'baterai'); bungkus(k, 'stepdown', lambda a: 'stepdown'); bungkus(k, 'kapasitor', lambda a: 'kecil'); bungkus(k, 'resistor', lambda a: 'kecil')
    asli = R.kabel
    def kb(nama, pts, *a, **q): JALUR[nama] = [tuple(p) for p in k.belok(pts, q.get('r', 3.0))]; return asli(nama, pts, *a, **q)
    R.kabel = kb; bungkus(R, 'kabel', lambda a: 'k:'+a[0])
# urutan pemasangan: (nama tahap, jenis, anggota)
KB = lambda *n: ['k:'+x for x in n]
TAHAP = [('breadboard', 'benda', ['breadboard']), ('esp', 'benda', ['esp']), ('lcd', 'benda', ['lcd']), ('sensor', 'benda', ['sensor1', 'sensor2']), ('kecil', 'benda', ['kecil']), ('baterai', 'benda', ['baterai']), ('stepdown', 'benda', ['stepdown']),
    ('daya', 'kabel', KB('BAT+', 'BAT-', 'OUT+', 'OUT-', 'GND', '5V')), ('klcd', 'kabel', KB('LCD GND', 'LCD VCC', 'LCD SDA', 'LCD SCL')), ('ks1', 'kabel', KB('S1 VCC', 'S1 GND', 'S1 TRIG', 'S1 ECHO', 'ECHO1 ke IO2')), ('ks2', 'kabel', KB('S2 VCC', 'S2 GND', 'S2 TRIG', 'S2 ECHO', 'ECHO2 ke IO12', 'TRIG ke IO13'))]
def px(p):
    s = bpy.context.scene; q = wcv(s, s.camera, Vector(p)); return q.x*W, (1-q.y)*H
def kotak(objs, tepi=26):
    P = []
    dg = bpy.context.evaluated_depsgraph_get()
    for o in objs:
        if o.type in ('MESH', 'CURVE'): e = o.evaluated_get(dg); P += [px(e.matrix_world @ Vector(c)) for c in e.bound_box]
    x, y = [p[0] for p in P], [p[1] for p in P]; return [max(0, int(min(x)-tepi)), max(0, int(min(y)-tepi)), min(W, int(max(x)+tepi*1.6)), min(H, int(max(y)+tepi*1.6))]
def gabung(a, b): return [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])]
def potong(b):
    r = bpy.context.scene.render; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = b[0]/W, b[2]/W, 1-b[3]/H, 1-b[1]/H
def simpan(p): r = bpy.context.scene.render; r.image_settings.color_mode = 'RGB'; r.image_settings.compression = 30; r.filepath = p; bpy.ops.render.render(write_still=True)
def lcd(tex, a, b, mati=False):
    p = f'{tex}/layar_r_{os.getpid()}_{len(bpy.data.images)}.png'; layar.layar([a, b], p); k._m['layar'].node_tree.nodes['GAMBAR'].image = bpy.data.images.load(p)   # gambar baru, sebab Cycles menyimpan yang lama
    k._m['layar'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .012 if mati else .95
    n = k._m['layar'].node_tree; h = n.nodes.get('GELAP') or n.nodes.new('ShaderNodeHueSaturation'); h.name = 'GELAP'; h.inputs['Value'].default_value = .10 if mati else 1; b = n.nodes['Principled BSDF']; g = n.nodes['GAMBAR']; n.links.new(g.outputs[0], h.inputs['Color']); n.links.new(h.outputs[0], b.inputs['Base Color'])
def siap(tex, sampel):
    bpy.ops.wm.read_factory_settings(use_empty=True); pasang_pembungkus(); R.bangun(tex); R.periksa(); R.panggung((W, H), sampel); bpy.context.view_layer.update()
def lihat(nama, ya):
    for o in GRUP[nama]: o.hide_render = not ya
if __name__ == '__main__':
    tex, out, mode = sys.argv[1:4]; siap(tex, 12); semua = [o for g in GRUP.values() for o in g]
    if mode == 'jalur':
        T = {n: [px(k.V(*p)) for p in v] for n, v in JALUR.items()}; x5 = R.kolom(22)+4.6-20.25; YB = R.YB
        titik = {'flash': (x5-9.35, YB-11.4, 13), 'esp': (x5, YB, 14), 'lcd': (0, 42, 20), 'sensor1': (R.S1, R.YS+12, 12), 'sensor2': (R.S2, R.YS+12, 12), 'breadboard': (0, YB-26, 8.5), 'baterai': (R.XB, R.YH, 20), 'stepdown': (R.XS, R.YD, 12), 'kecil': (R.kolom(11), YB+21, 20), 's1T': (R.S1-13, R.YS+.6, 18), 's1R': (R.S1+13, R.YS+.6, 18), 's2T': (R.S2-13, R.YS+.6, 18), 's2R': (R.S2+13, R.YS+.6, 18), 'r1': (R.kolom(4), YB+3.81, 11), 'r2': (R.kolom(28), YB+3.81, 11)}
        json.dump({'jalur': T, 'titik': {n: px(k.V(*p)) for n, p in titik.items()}}, open(out+'/jalur.json', 'w'))
    elif mode == 'layar':
        lcd(tex, '', '', True); bpy.context.scene.cycles.samples = 40; simpan(out+'/akhir.png'); bpy.context.scene.cycles.samples = 24; b = [300, 20, 785, 260]; potong(b)
        for q, a, c in (('kosong', '', ''), ('siaga', 'Tidak ada mobil', 'Batas 30 km/jam'), ('25', 'Laju: 25 km/jam', 'NORMAL'), ('60', 'Laju: 60 km/jam', 'NGEBUT! DIFOTO')): lcd(tex, a, c); simpan(f'{out}/lcd_{q}.png')
        json.dump(b, open(out+'/lcd.json', 'w'))
    else:
        a, b = int(sys.argv[4]), int(sys.argv[5]); lcd(tex, '', '', True); info = {}
        for o in semua: o.hide_render = True
        if a == 0: simpan(out+'/kosong.png')
        for i, (nm, jenis, ang) in enumerate(TAHAP):
            O = [o for g in ang for o in GRUP[g]]
            if i >= b: break
            for g in ang: lihat(g, True)
            if i < a: continue
            akar = [o for o in O if o.parent is None]; n = NF[jenis]
            if jenis == 'benda':
                asal = {o: o.location.z for o in akar}; kt = kotak(O)
                for o in akar: o.location.z += 11
                bpy.context.view_layer.update(); kt = gabung(kt, kotak(O))
            else: kt = kotak(O, 14); C = [o for o in O if o.type == 'CURVE' and not o.name.startswith('kawat')]; K = [o for o in O if o.name.startswith('kawat')]
            potong(kt)
            for f in range(n):
                t = (f+1)/n
                if jenis == 'benda':
                    z = 11*(1-t)**2 if t < 1 else 0
                    for o in akar: o.location.z = asal[o]+z
                else:
                    for o in C: o.data.bevel_factor_mapping_end = 'SPLINE'; o.data.bevel_factor_end = 1-(1-t)**1.6
                    for o in K: o.hide_render = f < n-1
                bpy.context.scene.cycles.samples = 28 if f == n-1 else 10; simpan(f'{out}/p{i:02d}_{f:02d}.png'); print('PASANG', nm, f, flush=True)
            info[nm] = dict(i=i, n=n, kotak=kt)
        json.dump(info, open(f'{out}/pasang_{a}.json', 'w'))
