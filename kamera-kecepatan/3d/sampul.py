"""Thumbnail (sampul) video. pakai:
  sampul.py mobil TEX KELUAR.png [LEBAR SAMPEL]   mobil ngebut dari sudut rendah di depan pesantren (Blender)
  sampul.py esp TEX KELUAR.png [LEBAR SAMPEL]     ESP32-CAM besar, latar tembus (Blender)
Penyusunannya (susun, gerak) dipanggil video.py; gambar sampul: video.py REPO LAPISAN sampul.png --utuh --t 0"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
def mobil(tex, out, lebar=1080, sampel=64, kam=(3.2, -4.7, .95), ke=(-1.35, .1, 1.24), lensa=26.5, xm=-3.4, ps=(.38, -1.05), hs=36, potong=None):
    """mobil ngebut menuju zebra cross, santri menyeberang di depannya"""
    import bpy, anim_jalan as A, jalan as J, mobil as mb, maskot as mk, santri as S
    from mathutils import Vector
    A.siap(tex, sampel); v = mb.mobil('merah', (.42, .006, .008), tex, 'SF 60 GAS'); mb.perhalus(v['akar']); g = v['akar']; g.location = (xm, J.JALUR, 0); s = bpy.context.scene; r = s.render; r.resolution_x, r.resolution_y = 1080, 1920; r.resolution_percentage = round(lebar/10.8)
    mk.SKALA = S.SS; N = S.santri(tex); S.pose(N, dict(p=(ps[0], ps[1], 0), s=.0186, h=hs, f=.35, a=1, ka=S.JULUR, ba='buka', kp=(-2, -16, -5), m=1, al=1.0, g=(0, -13), c=-5))
    for i, x in ((0, 0), (10, .55)):                                          # roda berputar + kabur gerak pada mobil saja
        g.location.x = xm+x*.10; g.keyframe_insert('location', frame=i)
        for w in v['roda']: w.rotation_euler = (0, x*6, 0); w.keyframe_insert('rotation_euler', frame=i)
    s.frame_set(5); r.use_motion_blur = True; r.motion_blur_shutter = .8; o = s.camera; o.data.sensor_fit = 'VERTICAL'; o.data.sensor_height = 36; o.data.lens = lensa; o.data.shift_y = 0; o.location = kam; o.rotation_euler = (Vector(ke)-Vector(kam)).to_track_quat('-Z', 'Y').to_euler(); r.filepath = out
    if potong: r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = potong[0]/1080, potong[2]/1080, 1-potong[3]/1920, 1-potong[1]/1920
    bpy.ops.render.render(write_still=True)
def esp(tex, out, lebar=760, sampel=64):
    """ESP32-CAM dan dua HC-SR04, latar tembus"""
    import bpy, math, komponen as k
    from mathutils import Vector
    bpy.ops.wm.read_factory_settings(use_empty=True); k.TEX = tex; s = bpy.context.scene; r = s.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = 760, 520; r.resolution_percentage = round(lebar/7.6); r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; s.cycles.samples = sampel; s.cycles.use_denoising = True; s.view_settings.look = 'AgX - Medium High Contrast'
    for i, (x, z, a) in enumerate(((-2.95, .8, 12), (2.95, .6, -14))): g = k.hcsr04('h%d' % i, 0, 0, False); e = k.kosong('e%d' % i, 0, 0); g.parent = e; e.location = (x, 1.0, z+.5); e.rotation_euler = (math.radians(84), 0, math.radians(a)); e.scale = (.86,)*3
    g = k.espcam('esp', 0, 0, 0); e = k.kosong('e', 0, 0); g.parent = e; e.location = (0, -1.2, .75); e.rotation_euler = (math.radians(72), 0, math.radians(-7)); e.scale = (1.02,)*3
    W = bpy.data.worlds.new('w'); s.world = W; W.use_nodes = True; b = W.node_tree.nodes['Background']; b.inputs[0].default_value = (.75, .87, 1, 1); b.inputs[1].default_value = .8
    for p, u, n, c in (((-5, -9, 9), 4, 1500, (1, .95, .88)), ((8, -6, 5), 5, 700, (.85, .93, 1)), ((0, 8, 8), 5, 900, (1, 1, 1))): l = bpy.data.lights.new('a', 'AREA'); l.size = u; l.energy = n; l.color = c; o = bpy.data.objects.new('a', l); s.collection.objects.link(o); o.location = p; o.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    c = bpy.data.cameras.new('k'); o = bpy.data.objects.new('k', c); s.collection.objects.link(o); s.camera = o; c.lens = 64; o.location = (0, -17, 3.6); o.rotation_euler = (Vector((0, 0, .75))-o.location).to_track_quat('-Z', 'Y').to_euler(); r.filepath = out; bpy.ops.render.render(write_still=True)
def susun(V):
    """lapisan sampul: (latar, depan tembus). Isi penting di y 240-1680 supaya aman saat dipotong 3:4"""
    from PIL import Image, ImageDraw, ImageFilter
    W, H, NAVY, KUNING = V.W, V.H, V.NAVY, V.KUNING; L = f'{V.LP}/sampul/'; latar = Image.open(L+'mobil.png').convert('RGB'); m = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(m)
    # bingkai bidik kamera di mobil
    x0, y0, x1, y1 = BIDIK; q = 74
    for lb, c in ((19, (*NAVY, 255)), (10, (255, 255, 255, 255))):
        for x, y, sx, sy in ((x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)): d.line([(x+sx*q, y), (x, y), (x, y+sy*q)], fill=c, width=lb, joint='curve')
    e = Image.open(L+'esp.png').convert('RGBA'); e = e.crop(e.getbbox()); k = 560/e.width; e = e.resize((560, int(e.height*k)), Image.LANCZOS); b = Image.new('L', (700, 130), 0); ImageDraw.Draw(b).ellipse((60, 40, 640, 95), fill=150); b = b.filter(ImageFilter.GaussianBlur(16)); m.paste(Image.new('RGBA', b.size, (8, 16, 32, 150)), (5, 1575), b); V.lapis(m, e, 58, 1656-e.height, 20)
    a = Image.open(L+'maskot.png').convert('RGBA'); s = .53; a = a.resize((int(a.width*s/.62), int(a.height*s/.62)), Image.LANCZOS); x, y = 914, 1664; b = Image.new('L', (380, 110), 0); ImageDraw.Draw(b).ellipse((50, 30, 330, 80), fill=165); b = b.filter(ImageFilter.GaussianBlur(11)); m.paste(Image.new('RGBA', b.size, (8, 16, 32, 160)), (int(x-190), int(y-62)), b); m.alpha_composite(a, (int(x-V.PUSAT*s), int(y-V.TAPAK*s))); return latar, m
BIDIK = (26, 905, 560, 1262)
_c = {}
def gerak(V, t):
    """satu gambar thumbnail. Gambar pertama sudah lengkap, sebab sering dipakai otomatis sebagai sampul"""
    from PIL import Image, ImageDraw
    if 's' not in _c: _c['s'] = susun(V)
    W, H, NAVY, KUNING, YA, YK = V.W, V.H, V.NAVY, V.KUNING, V.YA, V.YK; latar, depan = _c['s']; u = t/V.DEPAN; k = 1+.05*u; cx, cy = 430, 1080
    g = V.Gambar(V.REPO); g.im = latar.transform((W, H), Image.AFFINE, (1/k, 0, cx-cx/k, 0, 1/k, cy-cy/k), Image.BICUBIC); g.im.paste(depan, (0, 0), depan); d = ImageDraw.Draw(g.im); g.d = d
    if int(t*5) % 2 == 0: d.ellipse((BIDIK[0]+26, BIDIK[1]+24, BIDIK[0]+52, BIDIK[1]+50), fill=(232, 30, 36), outline='white', width=3)
    d.text((BIDIK[0]+62, BIDIK[1]+38), 'REC', font=V.F(34, 800), fill='white', stroke_width=5, stroke_fill=NAVY, anchor='lm'); V.tag(g, 226, BIDIK[1]-44, '60 km/jam!', 62, V.MERAH, 1+.05*math.sin(t*15))
    V.besar(g.im, 'NGEBUT?', W/2, 350, 206, NAVY, NAVY, 20, 1+.02*u, 3); V.besar(g.im, 'NGEBUT?', W/2, 350, 206, 'white', NAVY, 17, 1+.02*u, 3); p = Image.new('RGBA', (1000, 190), (0, 0, 0, 0)); q = ImageDraw.Draw(p); q.rounded_rectangle((8, 14, 991, 175), 26, fill=(*V.MERAH, 255), outline=(255, 255, 255, 255), width=8); q.text((500, 97), 'LANGSUNG KEFOTO!', font=V.F(99, 800), fill=KUNING, stroke_width=5, stroke_fill=(90, 8, 14), anchor='mm'); V.lapis(g.im, p.rotate(3, expand=True, resample=Image.BICUBIC), W/2-505, 444, 18)
    g.d = ImageDraw.Draw(g.im); V.tag(g, 338, 1346, 'Rakit sendiri alatnya!', 52, KUNING, 1, NAVY)
    if 'k' not in _c: h = V.Gambar(V.REPO); h.kepala(); h.kaki(); _c['k'] = (h.im.crop((0, 0, W, YA)), h.im.crop((0, YK, W, H)))
    a = max(0, (t-V.DEPAN+.17)/.17)
    if a > 0: V.samar(g.im, a)
    g.im.paste(_c['k'][0], (0, 0)); g.im.paste(_c['k'][1], (0, YK)); return g.im
if __name__ == '__main__':
    m, a = sys.argv[1], sys.argv[2:]
    if m in ('mobil', 'esp'): globals()[m](a[0], a[1], *[int(q) for q in a[2:4]])
