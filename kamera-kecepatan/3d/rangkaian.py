"""Rangkaian kamera kecepatan: ESP32-CAM + 2 HC-SR04 + LCD I2C + pembagi tegangan."""
import bpy, sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import komponen as k
from komponen import kolom, BARIS, kabel
YB, ZB = -32, 8.5; S1, S2, YS = -65.5, 65.5, 47
def L(c, r): return kolom(c), YB+BARIS[r]           # posisi lubang breadboard

SAMBUNG = []                                          # daftar sambungan untuk diperiksa
def bangun(tex):
    k.TEX = tex
    k.lcd('lcd', 0, 42); k.hcsr04('sensor1', S1, YS); k.hcsr04('sensor2', S2, YS); k.breadboard('bb', 0, YB)
    x5v = kolom(22); k.espcam('esp', x5v+4.6-20.25, YB, ZB+2.6, -90)
    k.modul_usb(-62, -36); k.kapasitor(kolom(11), YB+21.84, ZB+.2)
    # pembagi tegangan: 1k seri, 2k ke GND
    a, b, m = ['coklat', 'hitam', 'merah', 'emas'], ['merah', 'hitam', 'merah', 'emas'], ZB
    k.resistor(L(2, 'f'), L(6, 'f'), m, a); k.resistor(L(6, 'i'), L(4, 'A-'), m, b)
    k.resistor(L(30, 'f'), L(26, 'f'), m, a); k.resistor(L(26, 'i'), L(28, 'A-'), m, b)
    SAMBUNG.extend([((2, 'f'), (6, 'f'), 1000), ((6, 'i'), (4, 'A-'), 2000), ((30, 'f'), (26, 'f'), 1000), ((26, 'i'), (28, 'A-'), 2000)])
    for i, n in enumerate('IO4 IO2 IO14 IO15 IO13 IO12 GND 5V'.split()): SAMBUNG.append(('ESP '+n, (15+i, 'i')))
    ys, zs = YS-25.2, 3.72; px = lambda s, i: s+(i-1.5)*2.54   # keluaran dupont: 0 VCC, 1 TRIG, 2 ECHO, 3 GND
    def turun(c, r, z): x, y = L(c, r); return [(x, y, z), (x, y, ZB)]
    def dari(s, i, lv, c, r, z, warna, nama, zl=None):
        SAMBUNG.append((nama, (c, r)))
        x = px(s, i); zl = z if zl is None else zl
        kabel(nama, [(x, ys+2, zs), (x, ys-1.5, zs), (x, lv, zl), (L(c, r)[0], lv, z)]+turun(c, r, z), warna, ujung=(0, 1))
    dari(S1, 0, 3, 4, 'A+', 11.5, 'merah', 'S1 VCC', 2); dari(S1, 3, 12, 5, 'A-', 11.5, 'hitam', 'S1 GND', 3)
    dari(S1, 2, 7.5, 2, 'j', 15, 'hijau', 'S1 ECHO', 6); dari(S1, 1, 16.5, 25, 'i', 17, 'kuning', 'S1 TRIG', 8)
    dari(S2, 0, 12, 23, 'A+', 11.5, 'merah', 'S2 VCC', 3); dari(S2, 3, 0.5, 31, 'A-', 11.5, 'hitam', 'S2 GND', 2)
    dari(S2, 1, 8, 25, 'h', 15, 'kuning', 'S2 TRIG', 4); dari(S2, 2, 4.2, 30, 'j', 13, 'biru', 'S2 ECHO', 3)
    for i, (n, c, r, w) in enumerate((('LCD GND', 15, 'A-', 'hitam'), ('LCD VCC', 16, 'A+', 'merah'), ('LCD SDA', 17, 'j', 'ungu'), ('LCD SCL', 18, 'j', 'oranye'))):
        SAMBUNG.append((n, (c, r))); x, y = L(c, r); kabel(n, [(x, 34, 4), (x, 20, 4), (x, 4, 9), (x, y, 13), (x, y, ZB)], w, r=4, ujung=(0, 1))
    def lompat(nama, c0, c1, lane, z, warna, r='j'):
        SAMBUNG.append(((c0, r), (c1, r)))
        (x0, y0), (x1, y1) = L(c0, r), L(c1, r); kabel(nama, [(x0, y0, ZB), (x0, y0, z), (x0, y0+lane, z), (x1, y0+lane, z), (x1, y1, z), (x1, y1, ZB)], warna, r=1.6, ujung=(1, 1))
    lompat('ECHO1 ke IO2', 6, 16, 2.6, ZB+1.8, 'hijau'); lompat('ECHO2 ke IO12', 26, 20, 4.4, ZB+4.6, 'biru'); lompat('TRIG ke IO13', 25, 19, 2.4, ZB+2.4, 'kuning')
    for n, c, r, w in (('GND', 21, 'A-', 'hitam'), ('5V', 22, 'A+', 'merah')):
        SAMBUNG.append(((c, 'j'), (c, r))); (x, y0), (_, y1) = L(c, 'j'), L(c, r); kabel(n, [(x, y0, ZB), (x, y0, ZB+1.1), (x, y1, ZB+1.1), (x, y1, ZB)], w, r=1, ujung=(1, 1))
    for n, s, r, c, w, xb in (('IN 5V', 3.2, 'A+', 3, 'merah', -47.5), ('IN GND', -3.2, 'A-', 3, 'hitam', -44.5)):
        x, y = L(c, r); SAMBUNG.append((n, (c, r)))
        kabel(n, [(-56, -36+s, 4), (-56, -36+s, 6), (xb, -36+s, 6), (xb, y, 7), (-42.5, y, 11), (x, y, 11), (x, y, ZB)], w, r=2.2, ujung=(0, 1))
    k.tabung('kabel usb', [(-92, -36, 5), (-120, -36, 5), (-150, -50, 3)], 2.0, k.mat('kabel usb', (.7, .71, .73), .5), r=8)

def periksa():
    """telusuri jalur breadboard dan pastikan sama dengan pin di kode program"""
    ind = {}
    def cari(a):
        ind.setdefault(a, a)
        while ind[a] != a: a = ind[a]
        return a
    def titik(t): return t if isinstance(t, str) else (('rel', t[1]) if t[1][0] in 'AB' else (t[0], 'atas' if t[1] in 'fghij' else 'bawah'))
    for q in SAMBUNG:
        if len(q) == 2: ind[cari(titik(q[0]))] = cari(titik(q[1]))
    sama = lambda *a: len({cari(x) for x in a}) == 1
    assert sama('IN 5V', 'ESP 5V', 'S1 VCC', 'S2 VCC', 'LCD VCC') and sama('IN GND', 'ESP GND', 'S1 GND', 'S2 GND', 'LCD GND')
    assert sama('S1 TRIG', 'S2 TRIG', 'ESP IO13') and sama('LCD SDA', 'ESP IO14') and sama('LCD SCL', 'ESP IO15')
    R = {frozenset((cari(titik(a)), cari(titik(b)))): o for a, b, o in (q for q in SAMBUNG if len(q) == 3)}
    for e, p in (('S1 ECHO', 'ESP IO2'), ('S2 ECHO', 'ESP IO12')):
        assert R[frozenset((cari(e), cari(p)))] == 1000 and R[frozenset((cari(p), cari('IN GND')))] == 2000
    n = len({cari(x) for x in ('IN 5V', 'IN GND', 'ESP IO13', 'ESP IO14', 'ESP IO15', 'ESP IO2', 'ESP IO12', 'ESP IO4', 'S1 ECHO', 'S2 ECHO')})
    assert n == 10, 'ada jalur yang korslet'
    print('RANGKAIAN COCOK: 5V, GND, TRIG->IO13, ECHO1->1k->IO2, ECHO2->1k->IO12, SDA->IO14, SCL->IO15, tanpa korslet')

def panggung(res=(1080, 780), sampel=48, miring=15, lebar=189):
    s = bpy.context.scene; r = s.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = res; s.cycles.samples = sampel; s.cycles.use_denoising = True
    s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .02; s.cycles.max_bounces = 6; r.use_persistent_data = True
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    # alas: matras kerja biru muda bergaris
    m = k.mat('alas', (.38, .60, .72), .62); nt = m.node_tree; b = nt.nodes['Principled BSDF']; g = nt.nodes.new('ShaderNodeTexCoord'); prev = None
    def garis(sk, tebal, kuat, masuk):
        t = nt.nodes.new('ShaderNodeTexBrick'); t.offset = 0; t.inputs['Scale'].default_value = 1; t.inputs['Brick Width'].default_value = sk; t.inputs['Row Height'].default_value = sk; t.inputs['Mortar Size'].default_value = tebal; t.inputs['Mortar Smooth'].default_value = .3
        nt.links.new(g.outputs['Object'], t.inputs['Vector']); x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; mt = nt.nodes.new('ShaderNodeMath'); mt.operation = 'MULTIPLY'; mt.inputs[1].default_value = kuat
        nt.links.new(t.outputs['Fac'], mt.inputs[0]); nt.links.new(mt.outputs[0], x.inputs['Factor']); x.inputs['B'].default_value = (.80, .92, .97, 1)
        if masuk is None: x.inputs['A'].default_value = (.30, .54, .69, 1)
        else: nt.links.new(masuk, x.inputs['A'])
        return x.outputs['Result']
    nt.links.new(garis(5, .02, .55, garis(1, .008, .28, None)), b.inputs['Base Color'])
    k.obj('alas', [(-40, -40, 0), (40, -40, 0), (40, 40, 0), (-40, 40, 0)], [(0, 1, 2, 3)], m)
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.75, .87, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .42
    def area(n, pos, uk, kuat, warna, ke=(0, 0, 0)):
        l = bpy.data.lights.new(n, 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = uk; l.energy = kuat; l.color = warna; o = bpy.data.objects.new(n, l); s.collection.objects.link(o); o.location = pos
        o.rotation_euler = (k.Vector(ke)-k.Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); return o
    area('utama', (-13, 13, 21), (9, 9), 3300, (1, .96, .90)); area('isi', (18, 3, 16), (12, 8), 900, (.86, .93, 1)); area('garis', (0, 24, 9), (26, 3), 900, (1, 1, 1))
    c = bpy.data.cameras.new('kam'); o = bpy.data.objects.new('kam', c); s.collection.objects.link(o); s.camera = o; c.lens = 85; c.sensor_width = 36
    d = lebar*k.K/36*85; a = math.radians(miring); o.location = (0, -d*math.sin(a), d*math.cos(a)); o.rotation_euler = (a, 0, 0); c.dof.use_dof = False
    return o

def proyeksi(titik):
    from bpy_extras.object_utils import world_to_camera_view as w
    s = bpy.context.scene; bpy.context.view_layer.update(); h = {}
    for n, p in titik.items(): q = w(s, s.camera, k.V(*p)); h[n] = [q.x, 1-q.y]
    return h

if __name__ == '__main__':
    a = sys.argv; tex, out = a[1], a[2]; w, h, n = int(a[3]), int(a[4]), int(a[5])
    bpy.ops.wm.read_factory_settings(use_empty=True); bangun(tex); periksa(); panggung((w, h), n)
    if len(a) > 6: x, y, z = map(float, a[6].split(',')); o = bpy.context.scene.camera; f = 1/z; dz = o.location.z*(1-f); o.location = (x*.1, y*.1+o.location.y*f, o.location.z*f)
    T = {'lcd': (0, 61, 14), 'sensor1': (S1, 58.5, 8), 'sensor2': (S2, 58.5, 8), 'esp': (-1, YB-14, 12), 'r1k_a': (kolom(4), YB+3.81, 10), 'r1k_b': (kolom(28), YB+3.81, 10), 'r2k_a': (kolom(5), YB+16, 10), 'r2k_b': (kolom(27), YB+16, 10), 'c': (kolom(11), YB+22, 20), 'usb': (-66, -36, 6)}
    json.dump(proyeksi(T), open(out+'.json', 'w')); bpy.context.scene.render.filepath = out+'.png'; bpy.ops.render.render(write_still=True)
