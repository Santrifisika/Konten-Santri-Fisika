"""Render lapisan adegan jalan: latar, layar LCD, gelombang siaga, mobil lewat, maskot (RGBA).
pakai: anim_jalan.py TEX KELUAR MODE [awal akhir]"""
import bpy, sys, os, math, json, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import jalan as J, maskot as mk, mobil as mb, komponen as k, layar
W, H = 1080, 700; FPS = 30; LAMBAT = .5; X0 = -8.7
LAJU = {'kuning': 25/3.6, 'merah': 60/3.6}
def posisi(warna, i): return X0+LAJU[warna]*LAMBAT/FPS*i
def jumlah(warna): return int(math.ceil(-2*X0/(LAJU[warna]*LAMBAT/FPS)))
def potong(x0, y0, x1, y1):
    r = bpy.context.scene.render; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0/W, x1/W, 1-y1/H, 1-y0/H
def simpan(p, rgba=False):
    r = bpy.context.scene.render; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA' if rgba else 'RGB'; r.image_settings.compression = 30; r.filepath = p; bpy.ops.render.render(write_still=True)
class Sinar:
    """kerucut gelombang bunyi yang berjalan; biru saat siaga, jingga saat ada mobil"""
    N, M = 40, 80
    def __init__(s, x):
        s.x = x; i = np.arange(s.M+1)[:, None]/s.M; a = np.arange(s.N)[None]*2*math.pi/s.N; s.t = np.broadcast_to(i, (s.M+1, s.N)); y0 = J.YT-.36
        v = np.stack([x+(.11+.30*s.t)*np.cos(a), y0-2.05*s.t, J.ZS-.03-.22*s.t+(.09+.24*s.t)*np.sin(a)], -1).reshape(-1, 3); q = []
        for u in range(s.M):
            for w in range(s.N): n = (w+1) % s.N; q += [(u*s.N+w, u*s.N+n, (u+1)*s.N+n), (u*s.N+w, (u+1)*s.N+n, (u+1)*s.N+w)]
        m = bpy.data.materials.new('sinar'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = lambda t, **i: J._node(nt, t, i); at = N('VertexColor'); at.layer_name = 'Col'; sp = N('SeparateColor'); nt.links.new(at.outputs[0], sp.inputs[0]); s.em = N('Emission', Strength=2.6); mx = N('MixShader'); nt.links.new(sp.outputs[0], mx.inputs[0]); nt.links.new(N('BsdfTransparent').outputs[0], mx.inputs[1]); nt.links.new(s.em.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], N('OutputMaterial').inputs[0])
        s.o = J.dari_array('sinar', v, np.array(q), m, lambda P: np.zeros((len(v), 3))); s.o.visible_shadow = s.o.visible_glossy = s.o.visible_diffuse = False
    def atur(s, fase, kena):
        pj = 2.05*s.t; ujung = (J.YT-.36)-(J.JALUR+.84); a = .16*(1-.35*s.t)+.78*np.maximum(0, np.cos((pj/.30-fase)*2*math.pi))**12*(1-.45*s.t); a = np.where(pj > ujung, 0, a) if kena else a*np.clip((2.05-pj)/.7, 0, 1)
        s.em.inputs['Color'].default_value = (1, .30, .01, 1) if kena else (.02, .50, 1, 1); c = np.ones((a.size, 4), np.float32); c[:, :3] = np.clip(a, 0, 1).reshape(-1, 1); s.o.data.color_attributes['Col'].data.foreach_set('color', c.ravel()); s.o.data.update()
def lcd(tex, a, b):
    p = f'{tex}/layar_jalan_{len(bpy.data.images)}.png'; layar.layar([a, b], p); k._m['layar'].node_tree.nodes['GAMBAR'].image = bpy.data.images.load(p)   # gambar baru, sebab Cycles menyimpan yang lama
def lcd_semua(tex, out):
    potong(850, 270, 1000, 380)
    for q, a, b in (('siaga', 'Tidak ada mobil', 'Batas 30 km/jam'), ('25', 'Laju: 25 km/jam', 'NORMAL'), ('60', 'Laju: 60 km/jam', 'NGEBUT! DIFOTO')): lcd(tex, a, b); simpan(f'{out}/lcd_{q}.png')
def siap(tex, sampel):
    bpy.ops.wm.read_factory_settings(use_empty=True); k.TEX = tex; mk.SKALA = J.SM; J.lingkungan(tex); a = J.alat(tex); J.panggung((W, H), sampel); return a
BAYANG = (0, 500, 640, 700)                      # daerah bayangan maskot
PITA = (0, 354, W, 585)                          # pita layar yang dilalui mobil
def sensor(S, fase, x=None):
    for s in S: s.atur(fase, x is not None and x-2.0 < s.x < x+2.04)
def mode_mobil(tex, out, warna, a, b, sampel=10):
    siap(tex, sampel); v = mb.mobil(warna, {'merah': (.42, .006, .008), 'kuning': (.80, .30, .008)}[warna], tex, {'merah': 'SF 60 GAS', 'kuning': 'SF 25 OK'}[warna]); S = [Sinar(J.X1), Sinar(J.X2)]; g = v['akar']; g.location.y = J.JALUR; r = bpy.context.scene.render
    for i in (0, 1000):
        x = posisi(warna, i); g.location.x = x; g.keyframe_insert('location', frame=i)
        for w in v['roda']: w.rotation_euler = (0, x/mb.RB, 0); w.keyframe_insert('rotation_euler', frame=i)
    for o in [g]+v['roda']:
        for f in o.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
            for p in f.keyframe_points: p.interpolation = 'LINEAR'
    r.use_motion_blur = True; r.motion_blur_shutter = .45; potong(*PITA)
    for i in range(a, min(b, jumlah(warna))):
        p = f'{out}/{warna}_{i:03d}.png'
        if os.path.exists(p): continue
        bpy.context.scene.frame_set(i); sensor(S, i*.13, posisi(warna, i)); t = time.time(); simpan(p); print('FRAME', i, round(time.time()-t, 1), flush=True)
if __name__ == '__main__':
    tex, out, mode = sys.argv[1:4]; n = [int(q) for q in sys.argv[4:6]]
    if mode in LAJU: mode_mobil(tex, out, mode, *n)
    elif mode == 'foto':                          # hasil jepretan ESP32-CAM dari sudut kotak kamera
        siap(tex, 24); v = mb.mobil('merah', (.42, .006, .008), tex, 'SF 60 GAS'); mb.perhalus(v['akar']); v['akar'].location = (float(sys.argv[4]) if len(sys.argv) > 4 else 1.35, J.JALUR, 0); s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = 800, 600; o = s.camera; o.data.lens = 46; o.data.shift_y = 0; o.location = (J.XK-.1, J.YT-.75, 2.0); q = J.Vector((v['akar'].location.x+1.72, J.JALUR+.02, .58)); o.rotation_euler = (q-o.location).to_track_quat('-Z', 'Y').to_euler()
        l = bpy.data.lights.new('kilat', 'POINT'); l.energy = 260; l.shadow_soft_size = .08; p = bpy.data.objects.new('kilat', l); s.collection.objects.link(p); p.location = o.location+J.Vector((.25, -.1, .1)); simpan(out+'/foto.png')
    elif mode == 'lcd': siap(tex, 48); lcd_semua(tex, out)
    elif mode == 'bayangan':                      # bayangan maskot di trotoar: gambar pengali, dipasang di atas latar dan mobil
        from PIL import Image, ImageFilter
        siap(tex, 48); potong(*BAYANG); simpan(out+'/_a.png'); m = mk.maskot(tex, 'santai', 'tunjuk'); J.tempatkan(m); [setattr(o, 'visible_camera', False) for o in m['akar'].children_recursive]; simpan(out+'/_b.png')
        a, b = [np.asarray(Image.open(f'{out}/_{q}.png').convert('RGB').filter(ImageFilter.GaussianBlur(.8))).astype(float) for q in 'ab']; q = np.clip((b+4)/(a+4), 0, 1); q = np.clip(1-(1-q-.03)/.97, 0, 1); Image.fromarray((q*255).round().astype('uint8')).save(out+'/bayang.png'); [os.remove(f'{out}/_{q}.png') for q in 'ab']
    elif mode == 'latar':
        siap(tex, 48); lcd(tex, '', ''); simpan(out+'/latar.png')
        json.dump(J.proyeksi({'s1': (J.X1, J.YT, J.ZS+.35), 's2': (J.X2, J.YT, J.ZS+.35), 'kam': (J.XK, J.YT, 2.7), 'flash': tuple(bpy.data.objects['flash'].matrix_world.translation)}), open(out+'/titik.json', 'w'))
        lcd_semua(tex, out)
        potong(*PITA); S = [Sinar(J.X1), Sinar(J.X2)]; bpy.context.scene.cycles.samples = 24
        for i in range(12): sensor(S, i/12); simpan(f'{out}/siaga_{i:02d}.png')
