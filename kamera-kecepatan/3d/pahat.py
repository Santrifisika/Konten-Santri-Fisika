"""Pahatan bentuk organik: fungsi jarak (SDF) numpy -> mesh Blender."""
import bpy, numpy as np
from skimage.measure import marching_cubes
def smin(a, b, k): h = np.clip(.5+.5*(b-a)/k, 0, 1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a, b, k): return -smin(-a, -b, k)
def ell(p, c, r):
    q = [(p[i]-c[i])/r[i] for i in range(3)]; k0 = np.sqrt(q[0]**2+q[1]**2+q[2]**2); k1 = np.sqrt((q[0]/r[0])**2+(q[1]/r[1])**2+(q[2]/r[2])**2)
    return k0*(k0-1)/np.maximum(k1, 1e-6)
def kapsul(p, a, b, r1, r2=None):
    r2 = r1 if r2 is None else r2; d = [b[i]-a[i] for i in range(3)]; L = sum(v*v for v in d); t = np.clip(sum((p[i]-a[i])*d[i] for i in range(3))/L, 0, 1)
    return np.sqrt(sum((p[i]-a[i]-t*d[i])**2 for i in range(3)))-(r1+(r2-r1)*t)
def balok(p, c, h, r):
    q = [np.abs(p[i]-c[i])-h[i]+r for i in range(3)]; return np.sqrt(sum(np.maximum(v, 0)**2 for v in q))+np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0)-r
def mesh(nama, f, batas, res, mat, warna=None, induk=None, bahan=None):
    """f(p)->jarak; warna(p)->rgb linear per titik; bahan(p)->indeks material per muka"""
    ax = [np.arange(a, b+res, res, dtype=np.float32) for a, b in batas]; g = np.meshgrid(*ax, indexing='ij'); v, t, _, _ = marching_cubes(f(g).astype(np.float32), 0, spacing=(res,)*3)
    v = v+np.array([a[0] for a in ax]); t = t[:, ::-1]
    return dari_array(nama, v, t, mat, warna, induk, bahan)
def dari_array(nama, v, t, mat, warna=None, induk=None, bahan=None):
    me = bpy.data.meshes.new(nama); n, m = len(v), len(t); me.vertices.add(n); me.vertices.foreach_set('co', v.astype(np.float32).ravel()); me.loops.add(m*3); me.loops.foreach_set('vertex_index', t.astype(np.int32).ravel())
    me.polygons.add(m); me.polygons.foreach_set('loop_start', np.arange(0, m*3, 3, dtype=np.int32)); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(m, bool))
    for x in (mat if isinstance(mat, (list, tuple)) else [mat]): me.materials.append(x)
    P = [v[:, 0], v[:, 1], v[:, 2]]
    if warna is not None:
        c = np.ones((n, 4), np.float32); c[:, :3] = warna(P); me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', c.ravel())
    if bahan is not None: c = v[t].mean(1); me.polygons.foreach_set('material_index', bahan([c[:, 0], c[:, 1], c[:, 2]], me).astype(np.int32))
    o = bpy.data.objects.new(nama, me); bpy.context.scene.collection.objects.link(o)
    if induk: o.parent = induk
    return o
def loft(nama, cincin, mat, induk=None, uv=None, tutup=True, tebal=0):
    """cincin: array [m, n, 3]; permukaan antar cincin, melingkar pada n"""
    c = np.asarray(cincin, float); m, n, _ = c.shape; v = c.reshape(-1, 3); f = []
    for i in range(m-1):
        for j in range(n if tutup else n-1): k = (j+1) % n; f.append((i*n+j, i*n+k, (i+1)*n+k, (i+1)*n+j))
    me = bpy.data.meshes.new(nama); me.from_pydata([tuple(a) for a in v], [], f); me.update(); me.polygons.foreach_set('use_smooth', [True]*len(f)); me.materials.append(mat)
    if uv:
        u = me.uv_layers.new(name='uv').data; q = 0
        for i in range(m-1):
            for j in range(n if tutup else n-1):
                for a, b in ((i, j), (i, j+1), (i+1, j+1), (i+1, j)): u[q].uv = uv(a/(m-1), b/n if tutup else b/(n-1)); q += 1
    o = bpy.data.objects.new(nama, me); bpy.context.scene.collection.objects.link(o)
    if tebal: s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = tebal; s.offset = 0
    if induk: o.parent = induk
    return o
