// Mesin gerak tokoh v2: setiap sendi ditarik pegas, jadi gerakannya punya ancang-ancang, susulan, dan ayunan sisa.
// Pakai: const a = new Aktor({ x: 300 }); a.pose(1.2, 'tunjukKanan'); a.lihat(1.1, 1, 0); a.panggang(T); a.di(t)
import { clamp, lerp, smooth } from './core.mjs';

// kanal: [nilai awal, frekuensi sudut pegas, redaman, jeda susulan (dtk)]
const KANAL = {
  hx: [0, 9, 0.75, 0], hy: [0, 15, 0.55, 0], hr: [0, 9, 0.75, 0], cr: [0, 11, 0.6, 0.03], by: [0, 10, 0.85, 0.02],
  nr: [0, 12, 0.5, 0.02], yaw: [0, 14, 0.8, 0], pit: [0, 14, 0.7, 0],
  slL: [0, 15, 0.6, 0.03], slR: [0, 15, 0.6, 0.03],
  Lx: [-60, 14, 0.66, 0.05], Ly: [-148, 12.5, 0.62, 0.04], Rx: [60, 14, 0.66, 0.05], Ry: [-148, 12.5, 0.62, 0.04],
  Lb: [0.5, 13, 0.9, 0.05], Rb: [0.5, 13, 0.9, 0.05], Lw: [0, 11, 0.42, 0.1], Rw: [0, 11, 0.42, 0.1], Lj: [-1, 20, 1, 0.05], Rj: [-1, 20, 1, 0.05],
  sq: [0, 20, 0.35, 0], gx: [0, 38, 0.95, 0], gy: [0, 38, 0.95, 0],
  buka: [1, 30, 0.9, 0], sm: [0, 20, 1, 0], brL: [0, 24, 0.7, 0], brR: [0, 24, 0.7, 0.02], brS: [0, 22, 0.8, 0],
  ml: [0.5, 18, 0.9, 0], mb: [0, 22, 0.9, 0], mw: [0, 20, 0.9, 0], mr: [0, 20, 0.9, 0], pipi: [0, 14, 0.9, 0],
};
// Tangan: [x, y, tekuk siku (+ keluar), pergelangan (derajat), jempol (+1 atas/luar, -1 dalam), bentuk]. Satuan lokal, kaki di (0,0).
const S0 = [60, -148, 0.5, 0, -1, 'santai'];
export const POSE = {
  santai: { L: S0, R: S0 },
  tunjukKanan: { L: S0, R: [140, -262, -0.3, 0, 1, 'tunjuk'], cr: 3, hr: -1.5, slR: 0.35 },
  tunjukKiri: { L: [140, -262, -0.3, 0, 1, 'tunjuk'], R: S0, cr: -3, hr: 1.5, slL: 0.35 },
  tunjukAtas: { L: S0, R: [86, -340, -0.75, 0, 1, 'tunjuk'], slR: 0.8, cr: -2 },
  tunjukBawahKiri: { L: [112, -186, -0.5, 6, 1, 'tunjuk'], R: S0, cr: -5, hr: 2 },
  tunjukBawahKanan: { L: S0, R: [112, -186, -0.5, 6, 1, 'tunjuk'], cr: 5, hr: -2 },
  sambutKanan: { L: S0, R: [116, -214, -0.6, -20, 1, 'datar'], cr: 3, hr: -2 },
  sambutKiri: { L: [116, -214, -0.6, -20, 1, 'datar'], R: S0, cr: -3, hr: 2 },
  angkatBahu: { L: [100, -236, -0.95, -14, 1, 'buka'], R: [100, -236, -0.95, -14, 1, 'buka'], slL: 1, slR: 1 },
  sedekap: { L: [-26, -204, 1, 0, -1, 'datar'], R: [-28, -194, 1, 0, -1, 'kepal'], cr: -1.5 },
  pinggang: { L: [48, -158, 1, 40, -1, 'kepal'], R: [48, -158, 1, 40, -1, 'kepal'], cr: 0 },
  pikir: { L: [-20, -190, 1, 0, -1, 'kepal'], R: [22, -262, 1, 6, -1, 'tunjuk'], cr: 2 },
  tepukJidat: { L: S0, R: [12, -326, -0.85, -30, 1, 'datar'], cr: 4 },
  sorak: { L: [72, -350, -0.9, 0, 1, 'buka'], R: [72, -350, -0.9, 0, 1, 'buka'], slL: 1, slR: 1 },
  jempol: { L: S0, R: [88, -248, -0.95, 0, 1, 'jempol'], slR: 0.3 },
  hati: { L: S0, R: [-8, -216, 1, 0, 1, 'datar'], cr: 1 },
  doa: { L: [8, -232, 1, -12, 1, 'datar'], R: [8, -232, 1, -12, 1, 'datar'] },
  lambai: { L: S0, R: [98, -332, -0.85, 0, 1, 'buka'], slR: 0.7 },
  bisik: { L: S0, R: [44, -292, -1, -20, 1, 'datar'], cr: 4 },
  kejut: { L: [94, -300, -0.85, 0, 1, 'buka'], R: [94, -300, -0.85, 0, 1, 'buka'], slL: 1, slR: 1, cr: -4 },
  geregetan: { L: [66, -300, -1, 0, 1, 'kepal'], R: [66, -300, -1, 0, 1, 'kepal'], slL: 0.8, slR: 0.8 },
};
// Ekspresi: nilai kanal wajah
export const WAJAH = {
  biasa: { buka: 1, sm: 0, brL: 0, brR: 0, brS: 0, ml: 0.35, mb: 0, mw: 0, mr: 0, pipi: 0 },
  senang: { buka: 1, sm: 0.45, brL: 0.25, brR: 0.25, brS: 0, ml: 0.9, mb: 0.12, mw: 0.35, mr: 0, pipi: 0.35 },
  girang: { buka: 0.05, sm: 1, brL: 0.6, brR: 0.6, brS: 0, ml: 1, mb: 0.65, mw: 0.5, mr: 0, pipi: 0.7 },
  kaget: { buka: 1.3, sm: 0, brL: 1, brR: 1, brS: 0.1, ml: 0, mb: 0.55, mw: -0.3, mr: 0.6, pipi: 0 },
  sedih: { buka: 0.75, sm: 0, brL: 0.2, brR: 0.2, brS: 0.9, ml: -0.8, mb: 0, mw: 0, mr: 0, pipi: 0 },
  kesal: { buka: 0.72, sm: 0.1, brL: -0.6, brR: -0.6, brS: -0.9, ml: -0.75, mb: 0, mw: -0.1, mr: 0, pipi: 0.3 },
  jahil: { buka: 0.68, sm: 0.5, brL: -0.25, brR: 0.85, brS: -0.25, ml: 0.95, mb: 0, mw: 0.25, mr: 0, pipi: 0.3 },
  datar: { buka: 0.5, sm: 0, brL: 0, brR: 0, brS: 0, ml: -0.05, mb: 0, mw: 0.15, mr: 0, pipi: 0 },
  heran: { buka: 1.05, sm: 0, brL: -0.2, brR: 1, brS: 0.1, ml: -0.15, mb: 0.05, mw: -0.3, mr: 0.3, pipi: 0 },
  teduh: { buka: 0.55, sm: 0.35, brL: 0.15, brR: 0.15, brS: 0.35, ml: 0.55, mb: 0, mw: 0, mr: 0, pipi: 0.25 },
  merem: { buka: 0, sm: 0, brL: 0.1, brR: 0.1, brS: 0.3, ml: 0.4, mb: 0, mw: 0, mr: 0, pipi: 0.2 },
  fokus: { buka: 0.95, sm: 0.1, brL: -0.15, brR: -0.15, brS: -0.35, ml: 0.15, mb: 0, mw: -0.2, mr: 0, pipi: 0 },
};
const HZ = 240, SIMPAN = 60;
const acak = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** Derau halus 1-D untuk gerak mikro. */
export function derau(t, f = 1, b = 0) { const x = t * f, i = Math.floor(x), k = smooth(x - i); return lerp(acak(i + b * 57), acak(i + 1 + b * 57), k) * 2 - 1; }

export class Aktor {
  constructor({ x = 0, y = 0, pose = 'santai', wajah = 'biasa', benih = 1, arah = 0, sk = 1, awal = {} } = {}) {
    this.k = {}; this.benih = benih; this.sk = sk; this.jalur = [[-9, x, x, 0]]; this.jalurY = [[-9, y, y, 0]]; this.loncat = []; this.bentuk = { L: [], R: [] }; this.depan = [];
    for (const n in KANAL) this.k[n] = [[-9, awal[n] ?? KANAL[n][0], KANAL[n][1], KANAL[n][2]]];
    this.pose(-9, pose, { ant: 0 }); this.wajah(-9, wajah); if (arah) this.hadap(-9, arah); for (const n in awal) this.set(-8.9, n, awal[n]);
  }
  /** Ubah sasaran satu kanal. */
  set(t, n, v, { w, z, tunda = 0 } = {}) { const K = KANAL[n]; if (!K) throw new Error('kanal ' + n); this.k[n].push([t + tunda, v, w ?? K[1], z ?? K[2]]); return this; }
  /** Ganti pose dengan ancang-ancang (ant) dan susulan antar-sendi. */
  pose(t, nama, { ant = 0.14, cepat = 1, ...ubah } = {}) {
    const P = typeof nama === 'string' ? POSE[nama] : nama; if (!P) throw new Error('pose ' + nama);
    const nilai = (n, v) => { const K = KANAL[n], w = K[1] * cepat; if (ant && t > 0) { const L = this.k[n], a = L[L.length - 1][1], d = v - a; if (Math.abs(d) > (n[1] === 'x' || n[1] === 'y' ? 25 : 1e9)) this.k[n].push([t - 0.1 / cepat, a - d * ant, w, K[2]]); } this.k[n].push([t + K[3] / cepat, v, w, K[2]]); };
    for (const [s, sx] of [['L', -1], ['R', 1]]) { const a = P[s]; nilai(s + 'x', a[0] * sx); nilai(s + 'y', a[1]); nilai(s + 'b', a[2]); nilai(s + 'w', a[3]); nilai(s + 'j', a[4]); this.bentuk[s].push([t + 0.05, a[5]]); }
    for (const n of ['cr', 'hr', 'slL', 'slR']) nilai(n, ubah[n] ?? P[n] ?? 0);
    if (ant && t > 0) this.set(t - 0.12, 'hy', 5).set(t + 0.02, 'hy', 0);
    return this;
  }
  /** Satu tangan saja. */
  tangan(t, s, a, { cepat = 1 } = {}) { const sx = s === 'L' ? -1 : 1, o = (n) => ({ w: KANAL[n][1] * cepat, tunda: KANAL[n][3] / cepat }); this.set(t, s + 'x', a[0] * sx, o('Lx')).set(t, s + 'y', a[1], o('Ly')); if (a[2] !== undefined) this.set(t, s + 'b', a[2], o('Lb')); if (a[3] !== undefined) this.set(t, s + 'w', a[3], o('Lw')); if (a[4] !== undefined) this.set(t, s + 'j', a[4]); if (a[5]) this.bentuk[s].push([t + 0.04, a[5]]); return this; }
  wajah(t, nama, ubah = {}) { const E = { ...WAJAH[nama], ...ubah }; for (const n in E) this.set(t, n, E[n], { tunda: KANAL[n][3] }); return this; }
  /** Melirik: mata duluan, kepala menyusul. x,y dalam -1..1 (y + = bawah). */
  lihat(t, x, y = 0, { kepala = 0.7, miring = 0 } = {}) { return this.set(t, 'gx', x).set(t, 'gy', y).set(t + 0.07, 'yaw', x * kepala).set(t + 0.07, 'pit', y * kepala).set(t + 0.09, 'nr', miring); }
  hadap(t, v) { return this.set(t, 'by', v); }
  /** Berjalan/bergeser ke x1 selama t0..t1. */
  jalan(t0, t1, x1, { gaya = 'jalan' } = {}) { const L = this.jalur[this.jalur.length - 1]; this.jalur.push([t0, L[2], x1, t1 - t0, gaya]); return this; }
  /** Pindah seketika (saat tokoh tidak terlihat / ganti adegan). */
  pindah(t, x, y = null) { this.jalur.push([t, x, x, 0]); if (y !== null) this.jalurY.push([t, y, y, 0]); (this.lompatan ??= []).push(t); return this; }
  geserY(t0, t1, y1) { const L = this.jalurY[this.jalurY.length - 1]; this.jalurY.push([t0, L[2], y1, t1 - t0]); return this; }
  lompat(t, h = 40, d = 0.42) { this.loncat.push([t, h, d]); return this.set(t - 0.13, 'sq', 0.9).set(t, 'sq', -0.7).set(t + d * 0.6, 'sq', 0).set(t + d, 'sq', 1.1).set(t + d + 0.07, 'sq', 0); }
  hentak(t, k = 0.8) { return this.set(t, 'sq', k).set(t + 0.07, 'sq', 0); }
  /** Urutan gambar tangan: 'depan' | 'belakang' per sisi. */
  lapis(t, L, R) { this.depan.push([t, L, R]); return this; }

  static pos(J, t) { let L = J[0]; for (const q of J) if (q[0] <= t) L = q; if (!L[3]) return L[2]; const k = clamp((t - L[0]) / L[3]); const e = L[4] === 'kaku' ? k : k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; return lerp(L[1], L[2], e); }
  panggang(T) {
    const N = Math.ceil(T * SIMPAN) + 2; this.N = N; this.data = {}; const langkah = HZ / SIMPAN, dt = 1 / HZ;
    const sim = (n, keys, arr) => { let i = 0, x = keys[0][1], v = 0; while (i + 1 < keys.length && keys[i + 1][0] <= 0) i++; x = keys[i][1]; for (let f = 0; f < N; f++) { arr[f] = x; for (let q = 0; q < langkah; q++) { const t = f / SIMPAN + q * dt; while (i + 1 < keys.length && keys[i + 1][0] <= t) i++; const [, u, w, z] = keys[i]; v += (w * w * (u - x) - 2 * z * w * v) * dt; x += v * dt; } } };
    for (const n in this.k) { const K = this.k[n].map((q, i) => [...q, i]).sort((a, b) => a[0] - b[0] || a[4] - b[4]); const arr = new Float32Array(N); sim(n, K, arr); this.data[n] = arr; }
    // akar + ayunan ujung sarung + badan condong mengikuti laju
    const X = new Float32Array(N), Y = new Float32Array(N), F = new Float32Array(N), V = new Float32Array(N); let fase = 0;
    for (let f = 0; f < N; f++) { const t = f / SIMPAN; X[f] = Aktor.pos(this.jalur, t); Y[f] = Aktor.pos(this.jalurY, t); if (f && !(this.lompatan || []).some((q) => q > t - 1.5 / SIMPAN && q <= t)) { V[f] = (X[f] - X[f - 1]) * SIMPAN; fase += (X[f] - X[f - 1]) / 34; } F[f] = fase; }
    const H = new Float32Array(N), C = new Float32Array(N); let h = 0, hv = 0, c = 0, cv = 0; for (let f = 0; f < N; f++) { H[f] = h; C[f] = c; const tx = clamp(-V[f] * 0.045 - this.data.hr[f] * 0.9, -22, 22), cx = clamp(V[f] * 0.022, -9, 9); for (let q = 0; q < langkah; q++) { hv += (100 * (tx - h) - 2 * 0.28 * 10 * hv) * dt; h += hv * dt; cv += (90 * (cx - c) - 2 * 0.5 * 9.5 * cv) * dt; c += cv * dt; } }
    Object.assign(this.data, { X, Y, F, V, hem: H, condong: C }); for (const s of ['L', 'R']) this.bentuk[s].sort((a, b) => a[0] - b[0]); return this;
  }
  /** Keadaan tokoh pada waktu t. mulut = [buka, lebar, bulat], suara = kekerasan 0..1. */
  di(t, { mulut = null, suara = 0 } = {}) {
    const f = clamp(t * SIMPAN, 0, this.N - 2), i = Math.floor(f), k = f - i, o = {}; for (const n in this.data) o[n] = lerp(this.data[n][i], this.data[n][i + 1], k);
    const b = this.benih; o.x = o.X; o.y = o.Y; o.t = t; o.jalan = clamp(Math.abs(o.V) / 70);
    for (const [t0, h, d] of this.loncat) { const q = (t - t0) / d; if (q > 0 && q < 1) o.y -= 4 * h * q * (1 - q); }
    // gerak mikro: napas, sedikit goyang, kepala ikut irama bicara
    o.napas = Math.sin(t * 2.1 + b * 1.7); o.hx += derau(t, 0.35, b) * 2.4; o.nr += derau(t, 0.45, b + 3) * 1.8; o.yaw += derau(t, 0.4, b + 5) * 0.05; o.cr += derau(t, 0.3, b + 7) * 0.8;
    o.Lx += derau(t, 0.5, b + 9) * 2; o.Ly += derau(t, 0.55, b + 11) * 2 + o.napas; o.Rx += derau(t, 0.5, b + 13) * 2; o.Ry += derau(t, 0.55, b + 15) * 2 + o.napas;
    if (suara > 0) { const s = clamp(suara); o.pit += (s - 0.4) * 0.16; o.nr += derau(t, 2.2, b + 17) * 2.6 * s; o.yaw += derau(t, 1.6, b + 19) * 0.09 * s; o.brL += derau(t, 1.7, b + 21) * 0.45 * s; o.brR += derau(t, 1.7, b + 21) * 0.45 * s; o.Ry -= derau(t, 1.8, b + 23) * 7 * s; o.Ly -= derau(t, 1.7, b + 25) * 7 * s; o.hx += derau(t, 0.9, b + 27) * 2 * s; }
    if (mulut) { const [q, w, r] = mulut, a = clamp(q * 2.2); o.mb = lerp(o.mb, 0, a) + q * 0.95; o.mw = lerp(o.mw, w, a * 0.8); o.mr = Math.max(o.mr * (1 - a), r * a); o.ml = lerp(o.ml, Math.max(o.ml, 0) * 0.7, a); }
    // kedip: selang acak, kadang dua kali
    let kd = 0; const p = 2.6 + acak(b) * 0.9, n = Math.floor((t + b) / p), t0 = n * p - b + acak(n + b * 9) * 1.3; for (const q of acak(n * 3 + b) > 0.75 ? [0, 0.24] : [0]) { const u = (t - t0 - q) / 0.17; if (u > 0 && u < 1) kd = Math.max(kd, Math.sin(u * Math.PI)); }
    if (o.buka > 0.2) o.buka = lerp(o.buka, 0, clamp(kd * 1.25)); o.buka = Math.max(0, o.buka);
    const B = (s) => { let r = 'santai'; for (const q of this.bentuk[s]) if (q[0] <= t) r = q[1]; return r; }; o.Ls = B('L'); o.Rs = B('R');
    o.lapis = ['depan', 'depan']; for (const q of this.depan) if (q[0] <= t) o.lapis = [q[1], q[2]];
    return o;
  }
}

/** Kamera berpegas: ke() meluncur, potong() langsung pindah, guncang() getaran singkat. */
export class Kamera {
  constructor(x, y, z) { this.k = [[-9, x, y, Math.log(z), 0, 8, true]]; this.g = []; }
  ke(t, x, y, z, { w = 7.5, r = 0 } = {}) { this.k.push([t, x, y, Math.log(z), r, w, false]); return this; }
  potong(t, x, y, z, { r = 0, w = 7.5 } = {}) { this.k.push([t, x, y, Math.log(z), r, w, true]); return this; }
  guncang(t, a = 14, d = 0.35) { this.g.push([t, a, d]); return this; }
  panggang(T) {
    const N = Math.ceil(T * SIMPAN) + 2, dt = 1 / HZ, L = HZ / SIMPAN; this.N = N; this.d = [0, 1, 2, 3].map(() => new Float32Array(N)); this.k.sort((a, b) => a[0] - b[0]);
    const p = this.k[0].slice(1, 5), v = [0, 0, 0, 0]; let i = 0;
    for (let f = 0; f < N; f++) { for (let q = 0; q < L; q++) { const t = f / SIMPAN + q * dt; while (i + 1 < this.k.length && this.k[i + 1][0] <= t + 1e-9) { i++; if (this.k[i][6]) for (let j = 0; j < 4; j++) { p[j] = this.k[i][j + 1]; v[j] = 0; } } const K = this.k[i], w = K[5]; for (let j = 0; j < 4; j++) { v[j] += (w * w * (K[j + 1] - p[j]) - 2 * 0.92 * w * v[j]) * dt; p[j] += v[j] * dt; } if (!q) for (let j = 0; j < 4; j++) this.d[j][f] = p[j]; } }
    this.p = this.k.filter((q) => q[6]).map((q) => q[0]); return this;
  }
  di(t) {
    const f = clamp(t * SIMPAN, 0, this.N - 2), i = Math.floor(f), k = f - i, pindah = this.p.some((q) => q * SIMPAN > i && q * SIMPAN <= i + 1), [x, y, z, r] = this.d.map((a) => pindah ? a[i + 1] : lerp(a[i], a[i + 1], k)); let gx = 0, gy = 0, gr = 0;
    for (const [t0, a, d] of this.g) { const q = (t - t0) / d; if (q >= 0 && q < 1) { const e = a * (1 - q) * (1 - q); gx += derau(t, 26, 31) * e; gy += derau(t, 26, 37) * e; gr += derau(t, 22, 41) * e * 0.04; } }
    const Z = Math.exp(z); return { x: x + derau(t, 0.22, 71) * 3 / Z + gx / Z, y: y + derau(t, 0.2, 73) * 3 / Z + gy / Z, z: Z, r: r + gr };
  }
}
/** Nilai berpegas dari daftar sasaran [[t, v], …]; dipakai untuk saklar, laci, dsb. */
export function pegas(kunci, T, { w = 18, z = 0.6 } = {}) {
  const N = Math.ceil(T * SIMPAN) + 2, a = new Float32Array(N), L = HZ / SIMPAN, dt = 1 / HZ; let i = 0, x = kunci[0][1], v = 0;
  for (let f = 0; f < N; f++) { a[f] = x; for (let q = 0; q < L; q++) { const t = f / SIMPAN + q * dt; while (i + 1 < kunci.length && kunci[i + 1][0] <= t) i++; const W = kunci[i][2] ?? w; v += (W * W * (kunci[i][1] - x) - 2 * z * W * v) * dt; x += v * dt; } }
  return (t) => { const f = clamp(t * SIMPAN, 0, N - 2), j = Math.floor(f); return lerp(a[j], a[j + 1], f - j); };
}
