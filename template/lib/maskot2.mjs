// Maskot Santri Fisika versi 2: gerak luwes. Semua sendi, jari, dan ekspresi digerakkan pegas teredam,
// jadi bahu bergerak dulu, lalu siku, pergelangan, dan kepala menyusul (tidak ada pose yang "melompat").
//   const A = aktor(t, [[0,'santai','senang'], [1.2,'tunjuk','kaget',{toleh:.6}]], {bicara:0.4});
//   gambarMaskot(g, A, {x, y, s, tokoh:'santri'});
import { INK, rrect, ellipse, ink, clamp, lerp, rng } from './core.mjs';
const R = Math.PI / 180, LW = 3.4;

// ---------- tokoh ----------
const DASAR = {
  kulit: '#F9CFA4', kulitD: '#EBAF80', pipi: 'rgba(242,104,104,0.42)', baju: '#2C63BE', bajuD: '#204C98', bajuL: '#5B8FE0', manset: '#8DB6F2',
  sarung: '#8A2240', sarungD: '#651530', kotak: '#B94C67', kotakL: '#E391A3', peci: '#201F26', peciL: '#44424E', emas: '#F0B02E', emasD: '#7A4B12', rambut: '#33201A', pulpen: '#36C9E0',
  sandal: '#2F86EA', sandalL: '#FFF8EA', kepala: 'peci', kacamata: true, janggut: true, jam: true, saku: true, lengan: 'gulung',
};
export const TOKOH = {
  santri: DASAR,
  ucup: { ...DASAR, baju: '#FF8A34', bajuD: '#DB6718', bajuL: '#FFB57A', manset: '#FFD0A6', sarung: '#1F8F7C', sarungD: '#14695A', kotak: '#56BFAD', kotakL: '#A6E6DA', rambut: '#2A1B14', kepala: 'jabrik', kacamata: false, janggut: false, jam: false, saku: false, bintik: true, sandal: '#F2545B', lengan: 'kaus' },
  dul: { ...DASAR, baju: '#2EB872', bajuD: '#1F8A54', bajuL: '#7FE0AE', manset: '#9CEBC2', sarung: '#3B5BA9', sarungD: '#2A4481', kotak: '#7E9BDF', kotakL: '#C8D7FA', peci: '#FFFFFF', peciL: '#FFFFFF', kepala: 'kopiah', kacamata: false, janggut: false, jam: false, saku: false, sandal: '#FFC93C' },
  ipin: { ...DASAR, baju: '#FF6FA5', bajuD: '#D94B82', bajuL: '#FFA9C9', manset: '#FFC4DA', sarung: '#5E48B8', sarungD: '#453392', kotak: '#9C88EA', kotakL: '#D7C8FA', kepala: 'belah', kacamata: false, janggut: false, jam: false, saku: false, sandal: '#2EB872', lengan: 'kaus' },
};

// ---------- jari: 4 jari + jempol, tiap jari [ruas1x, ruas1y, ujungx, ujungy] dari pusat telapak; +x = arah lengan, -y = sisi jempol ----------
const JARI = {
  rileks: [[9, -5, 15, -1], [11, -1, 17, 3], [10, 3, 15, 7], [7, 7, 11, 10], [5, -9, 11, -11]],
  buka:   [[14, -8, 24, -13], [16, -2, 28, -4], [15, 4, 26, 5], [11, 9, 20, 14], [3, -12, 9, -22]],
  rapat:  [[14, -6, 25, -7], [15, -1, 28, -1], [14, 4, 26, 4], [11, 8, 20, 9], [5, -11, 13, -16]],
  kepal:  [[9, -6, 5, -3], [10, -1, 5, 1], [9, 4, 4, 5], [7, 8, 3, 8], [6, -8, 9, -1]],
  tunjuk: [[14, -6, 28, -7], [9, -1, 5, 1], [9, 4, 4, 5], [7, 8, 3, 8], [6, -8, 9, -1]],
  jempol: [[9, -5, 5, -2], [10, -1, 5, 1], [9, 4, 4, 5], [7, 8, 3, 8], [1, -12, 0, -24]],
  cubit:  [[13, -9, 20, -15], [12, -1, 16, 3], [10, 4, 13, 8], [7, 8, 9, 11], [8, -14, 18, -18]],
  genggam:[[11, -8, 10, -1], [13, -3, 11, 3], [12, 3, 9, 7], [9, 8, 6, 9], [4, -11, 13, -10]],
};
// ---------- pose: lengan R (kanan layar) & L dicerminkan. [bahu°, siku°, pergelangan°, jari]. 0° = lurus ke bawah, + = ke luar/atas ----------
const P = (R_, L_, b = {}) => ({ R: R_, L: L_, b });
const BH = { x: 35, y: -247 }, L1 = 55, L2 = 51;
/** Pose dari titik tujuan pergelangan (x ke luar, y kanvas lokal) + arah tangan mutlak (0 bawah, 90 luar, 180 atas). a,b = pemendekan perspektif lengan atas/bawah. */
export function ke(tx, ty, arah, jari, a = 1, b = 1, balik = 0) {
  const A1 = L1 * a, B1 = L2 * b, dx = tx - BH.x, dy = ty - BH.y, d = clamp(Math.hypot(dx, dy), Math.abs(A1 - B1) + .5, A1 + B1 - .5); let f = Math.atan2(dx, dy) / R; if (f < -95) f += 360;
  const q = Math.acos(clamp((A1 * A1 + d * d - B1 * B1) / (2 * A1 * d), -1, 1)) / R, sg = (f > 95 ? -1 : 1) * (balik ? -1 : 1), t0 = f + sg * q, ex = BH.x + Math.sin(t0 * R) * A1, ey = BH.y + Math.cos(t0 * R) * A1; let t1 = Math.atan2(tx - ex, ty - ey) / R; while (t1 - t0 > 180) t1 -= 360; while (t1 - t0 < -180) t1 += 360; let w = arah - t1; while (w > 180) w -= 360; while (w < -180) w += 360; return [t0, t1 - t0, w, jari, a, b];
}
const SANTAI = [11, -14, 4, 'rileks'];
export const POSE = {
  santai: P(SANTAI, [13, -18, 4, 'rileks']),
  tunjuk: P([76, 14, 0, 'tunjuk'], SANTAI, { condong: 3, toleh: .45 }), tunjukL: P(SANTAI, [76, 14, 0, 'tunjuk'], { condong: -3, toleh: -.45 }),
  tunjukAtas: P([128, 42, 6, 'tunjuk'], [22, -48, 0, 'kepal'], { toleh: .15, angguk: -.3, bahuR: 5 }),
  tunjukBawah: P([44, 6, -4, 'tunjuk'], SANTAI, { condong: 5, toleh: .4, angguk: .5 }),
  sorak: P([140, 26, 8, 'kepal'], [140, 26, 8, 'kepal'], { angguk: -.35, bahuR: 7, bahuL: 7 }),
  angkatBahu: P([34, 76, 34, 'buka'], [34, 76, 34, 'buka'], { bahuR: 9, bahuL: 9, miring: 7 }),
  mikir: P(ke(27, -256, 196, 'tunjuk', .42, .95), ke(-16, -204, -96, 'kepal', .85, 1.05), { miring: 6, toleh: .2, angguk: -.15, lx: .5, ly: -.8 }),
  tepokJidat: P(ke(45, -327, 222, 'rapat', .85, 1.05), SANTAI, { angguk: .5, miring: -5, condong: -2 }),
  kagetPipi: P(ke(47, -277, 190, 'rapat', .5, 1.1), ke(47, -277, 190, 'rapat', .5, 1.1), { bahuR: 6, bahuL: 6, condong: -2 }),
  pinggang: P([46, -98, 30, 'kepal'], [46, -98, 30, 'kepal'], { angguk: -.1 }),
  pegang: P([24, -92, 0, 'genggam'], [24, -92, 0, 'genggam']),
  tunjukkan: P([52, 88, -6, 'genggam'], SANTAI, { toleh: .35 }), tunjukkanL: P(SANTAI, [52, 88, -6, 'genggam'], { toleh: -.35 }),
  sodor: P([66, 26, -18, 'buka'], SANTAI, { condong: 2, toleh: .4 }), sodorL: P(SANTAI, [66, 26, -18, 'buka'], { condong: -2, toleh: -.4 }),
  bentang: P([62, 34, -14, 'buka'], [62, 34, -14, 'buka']),
  dada: P(ke(12, -214, -116, 'rapat', .8, .95), SANTAI, { angguk: .25 }),
  doa: P(ke(16, -214, 166, 'rapat', .75, .8), ke(16, -214, 166, 'rapat', .75, .8), { angguk: .35 }),
  lambai: P([92, 72, 8, 'buka'], SANTAI, { miring: -4 }),
  jempol: P([38, 78, 30, 'jempol'], [40, -92, 24, 'kepal'], { miring: -5 }),
  garuk: P(ke(64, -352, 232, 'rileks', 1.1, 1.1), [40, -92, 24, 'kepal'], { miring: 8, lx: -.4, ly: -.7 }),
  mengendap: P(ke(34, -226, 28, 'rileks', .8, .75), ke(34, -226, 28, 'rileks', .8, .75), { condong: 9, bahuR: 9, bahuL: 9, angguk: .2 }),
  jatuh: P([118, 34, 20, 'buka'], [96, 48, 20, 'buka'], { condong: 16, angguk: -.2, bahuR: 6, bahuL: 6 }),
  saku: P(ke(27, -198, 178, 'cubit', .7, .75), [13, -18, 4, 'rileks'], { toleh: -.2 }),
  jalan: P([10, -26, 4, 'rileks'], [10, -26, 4, 'rileks'], { condong: 3 }),
};
// ---------- ekspresi (semua angka supaya bisa dicampur) ----------
const E0 = { aY: 0, aS: 0, aK: 1, aA: 0, buka: 1, bend: 0, mw: 13, mh: 0, sm: .55, mx: 0, gigi: 0, pipi: 1, peluh: 0, pupil: 1 };
export const EKSPRESI = {
  senang: { mh: 5, sm: .9 }, netral: { sm: .18, mw: 10 }, girang: { buka: 0, bend: 1, mh: 13, mw: 17, sm: 1, aY: 4, pipi: 1.5 }, ngakak: { buka: 0, bend: 1, mh: 19, mw: 19, sm: 1, aY: 6, pipi: 1.7 },
  kaget: { buka: 1.28, aY: 10, mh: 12, mw: 7.5, sm: 0, pupil: .78 }, panik: { buka: 1.3, aY: 9, aS: 9, mh: 12, mw: 12, sm: -.5, peluh: 1, pupil: .62 }, sedih: { buka: .78, aY: 3, aS: 11, sm: -.75, mw: 10, ly: .5 },
  lemas: { buka: .42, aS: 5, aY: 1, sm: -.35, mw: 9, ly: .4 }, licik: { buka: .56, aS: -6, aA: 7, sm: .8, mx: 4, mw: 12 }, bangga: { buka: 0, bend: -.75, aY: 5, sm: .95, mw: 14 },
  mikir: { buka: .9, aA: 7, sm: -.1, mx: 4, mw: 8 }, meringis: { buka: .5, aS: 7, aY: -2, mh: 8, mw: 15, sm: .1, gigi: 1, peluh: .6 }, sakit: { buka: 0, bend: .55, aS: 8, aY: -3, mh: 9, mw: 15, sm: -.25, gigi: 1 },
  khusyuk: { buka: 0, bend: -.7, aY: 2, aS: 2, sm: .4, mw: 9 }, teduh: { buka: .74, bend: 0, aY: 2, sm: .6, mw: 11 }, kesal: { buka: .7, aS: -11, aY: -3, sm: -.6, mw: 9, pipi: 1.5 }, melongo: { buka: 1.15, aY: 7, mh: 15, mw: 10, sm: -.1, pupil: .85 },
};

// ---------- pegas ----------
function S(tau, w, z) { if (tau <= 0) return 0; const wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * tau) * (Math.cos(wd * tau) + z * w / wd * Math.sin(wd * tau)); }
const SAL = {}; const sal = (w, z, ...n) => n.forEach(k => { SAL[k] = [w, z]; });
sal(8.5, .72, 'condong', 'pinggul'); sal(11, .62, 'bahuR', 'bahuL'); sal(12.5, .66, 'R0', 'L0'); sal(14.5, .58, 'R1', 'L1'); sal(17, .44, 'R2', 'L2'); sal(12, .8, 'R3', 'L3', 'R4', 'L4'); sal(10.5, .62, 'toleh', 'angguk', 'miring'); sal(24, .86, ...Object.keys(E0)); sal(20, .9, 'lx', 'ly');
const JW = [19, .6];
function rata(pose, expr, x = {}) {
  const p = POSE[pose], e = { ...E0, ...EKSPRESI[expr] }; if (!p) throw new Error('pose ' + pose); if (!EKSPRESI[expr]) throw new Error('ekspresi ' + expr);
  const o = { condong: 0, pinggul: 0, bahuR: 0, bahuL: 0, toleh: 0, angguk: 0, miring: 0, lx: 0, ly: 0, ...p.b, ...e, ...x };
  if (p.b.lx !== undefined && x.lx === undefined) { o.lx = p.b.lx; o.ly = p.b.ly; }
  for (const s of ['R', 'L']) { const a = x[s] || p[s]; o[s + '0'] = a[0]; o[s + '1'] = a[1]; o[s + '2'] = a[2]; o[s + '3'] = a[4] ?? 1; o[s + '4'] = a[5] ?? 1; JARI[a[3]].forEach((f, i) => f.forEach((v, j) => { o[`j${s}${i}${j}`] = v; })); delete o[s]; }
  return o;
}
const memo = new WeakMap();
/** Hitung keadaan tokoh pada waktu t dari daftar kunci [[waktu, pose, ekspresi, {timpa}]...]. pilihan: {bicara 0..1, vokal, energi, acak, diam} */
export function aktor(t, kunci, { bicara = 0, vokal = 'a', energi = bicara, acak = 0, diam = false } = {}) {
  let K = memo.get(kunci); if (!K) { let p = 'santai', e = 'senang'; K = kunci.map(k => { p = k[1] || p; e = k[2] || e; return [k[0], rata(p, e, k[3])]; }); memo.set(kunci, K); }
  const o = {};
  for (const n in K[0][1]) { const [w, z] = n[0] === 'j' ? JW : SAL[n] || [14, .7]; let v = K[0][1][n]; for (let i = 1; i < K.length; i++) { const d = K[i][1][n] - K[i - 1][1][n]; if (!d) continue; const u = t - K[i][0]; if (u < -.16) break; const s = S(u, w, z); v += d * (s - .07 * (S(u + .15, w, z) - s)); } o[n] = v; }
  const a = acak * 7.3, q = diam ? 0 : 1, n1 = Math.sin(t * 1.9 + a), n2 = Math.sin(t * 1.13 + a * 2), n3 = Math.sin(t * .71 + a * 3);
  o.napas = n1 * q; o.condong += (n3 * .9 + n2 * .4) * q; o.pinggul += n3 * 1.6 * q; o.miring += (n2 * 1.4 + Math.sin(t * 3.1 + a) * energi * 2.2) * q; o.toleh += (n3 * .05 + Math.sin(t * 2.3 + a) * .07 * energi) * q; o.angguk += (Math.sin(t * 5.3 + a) * .1 * energi + n1 * .03) * q; o.bahuR += -n1 * 1 * q; o.bahuL += -n1 * 1 * q;
  for (const s of ['R', 'L']) { o[s + '0'] += (n2 * 1.2 + energi * 2.5 * Math.sin(t * 4.1 + a + (s === 'L' ? 2 : 0))) * q; o[s + '1'] += (n3 * 1.6 + energi * 5 * Math.sin(t * 5.2 + a + (s === 'L' ? 1.4 : 0))) * q; o[s + '2'] += (Math.sin(t * 3.3 + a) * 2 + energi * 5 * Math.sin(t * 6.1 + a)) * q; }
  // kedip tak beraturan (kadang dobel)
  let tb = 0, k = 0; const r = rng(91 + Math.round(acak * 57)); let kd = 1; while (tb < t + 1 && k < 400) { tb += 1.5 + r() * 2.9; const dbl = r() < .22; for (const q2 of dbl ? [0, .24] : [0]) { const u = (t - tb - q2) / .15; if (u > 0 && u < 1) kd = Math.min(kd, Math.abs(u * 2 - 1)); } k++; }
  o.kedip = kd;
  // bibir mengikuti vokal
  if (bicara > .02) { const B = { a: [15, 15], i: [17, 7], e: [15, 10], u: [7, 8], o: [9, 13], m: [11, 2] }[vokal] || [13, 9], w = clamp(bicara * 1.5); o.mw = lerp(o.mw, B[0], w * .8); o.mh = lerp(Math.min(o.mh, 7), B[1], clamp(bicara * 1.1)); }
  else if (bicara === 0 && o.diamMulut) o.mh = 0;
  return o;
}
/** Langkah kaki: fase 0..1 satu siklus; d = arah (+1 kanan). Mengubah keadaan aktor & mengembalikan posisi kaki. */
export function langkah(A, fase, { arah = 1, panjang = 30, k = 1 } = {}) {
  const s = Math.sin(fase * Math.PI * 2), c = Math.cos(fase * Math.PI * 2), kaki = [0, .5].map(o => { const p = (fase + o) % 1; return p < .55 ? { x: lerp(panjang, -panjang, p / .55) * arah * k, y: 0, r: p > .4 ? -(p - .4) / .15 * 16 * arah * k : p < .08 ? (1 - p / .08) * 12 * arah * k : 0 } : { x: lerp(-panjang, panjang, (1 - Math.cos((p - .55) / .45 * Math.PI)) / 2) * arah * k, y: -Math.sin((p - .55) / .45 * Math.PI) * 15 * k, r: lerp(-18, 14, (p - .55) / .45) * arah * k }; });
  A.kaki = kaki; A.naik = (Math.abs(c) * 5 - 2) * k; A.R0 += (s * arah > 0 ? 24 : 15) * s * k * arah; A.L0 += (s * arah > 0 ? 24 : 15) * s * k * arah; A.R1 += Math.abs(s) * -10 * k; A.L1 += Math.abs(s) * -10 * k; A.condong += arah * 2.5 * k; A.miring += Math.sin(fase * Math.PI * 4) * 1.6 * k; A.kibas = (A.kibas || 0) - arah * 3 * k + c * 3 * k; A.fase = fase; A.jalanK = k; return A;
}

// ---------- gambar ----------
let C = DASAR;
const jalur = (g, p) => { g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) { const a = p[i]; a.length === 2 ? g.lineTo(...a) : a.length === 4 ? g.quadraticCurveTo(...a) : g.bezierCurveTo(...a); } };
function pipaLengan(p0, p1, p2, r0, r1, r2, n = 22) { // garis tengah halus lewat siku → poligon
  const C1 = []; const a = [lerp(p0[0], p1[0], .55), lerp(p0[1], p1[1], .55)], b = [lerp(p1[0], p2[0], .42), lerp(p1[1], p2[1], .42)];
  for (let i = 0; i <= 5; i++) C1.push([lerp(p0[0], a[0], i / 5), lerp(p0[1], a[1], i / 5), lerp(0, .3, i / 5)]);
  for (let i = 1; i <= 11; i++) { const u = i / 11, v = 1 - u; C1.push([v * v * a[0] + 2 * u * v * p1[0] + u * u * b[0], v * v * a[1] + 2 * u * v * p1[1] + u * u * b[1], lerp(.3, .7, u)]); }
  for (let i = 1; i <= 6; i++) C1.push([lerp(b[0], p2[0], i / 6), lerp(b[1], p2[1], i / 6), lerp(.7, 1, i / 6)]);
  const r = (u) => u < .5 ? lerp(r0, r1, u * 2) : lerp(r1, r2, u * 2 - 1);
  return C1.map((q, i) => { const A_ = C1[Math.max(0, i - 1)], B_ = C1[Math.min(C1.length - 1, i + 1)], dx = B_[0] - A_[0], dy = B_[1] - A_[1], d = Math.hypot(dx, dy) || 1; return { x: q[0], y: q[1], u: q[2], nx: -dy / d, ny: dx / d, r: r(q[2]) }; });
}
function selubung(g, T, a, b, dr = 0) { const I = T.filter(q => q.u >= a - 1e-6 && q.u <= b + 1e-6); g.beginPath(); I.forEach((q, i) => { const r = q.r + dr; i ? g.lineTo(q.x + q.nx * r, q.y + q.ny * r) : g.moveTo(q.x + q.nx * r, q.y + q.ny * r); }); const e = I[I.length - 1]; g.arc(e.x, e.y, e.r + dr, Math.atan2(e.ny, e.nx), Math.atan2(-e.ny, -e.nx), true); for (let i = I.length - 1; i >= 0; i--) { const q = I[i], r = q.r + dr; g.lineTo(q.x - q.nx * r, q.y - q.ny * r); } const s = I[0]; g.arc(s.x, s.y, s.r + dr, Math.atan2(-s.ny, -s.nx), Math.atan2(s.ny, s.nx), true); g.closePath(); }
function tangan(g, A, s, prop) { // asal = pergelangan, +x arah lengan; prop digambar di antara telapak dan jari
  const F = [0, 1, 2, 3, 4].map(i => [0, 1, 2, 3].map(j => A[`j${s}${i}${j}`])), lebar = [7.6, 7.8, 7.4, 6.6, 7.8]; g.lineCap = g.lineJoin = 'round';
  const jari = (i, w, c) => { const f = F[i]; g.beginPath(); g.moveTo(i === 4 ? 7 : 11, [-6, -1.5, 3.2, 7, -6][i]); g.quadraticCurveTo(10 + f[0], f[1], 10 + f[2], f[3]); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  const telapak = (d, c) => { g.beginPath(); g.ellipse(10, .5, 11.5 + d, 10.5 + d, 0, 0, Math.PI * 2); g.fillStyle = c; g.fill(); g.beginPath(); g.moveTo(-3, 0); g.lineTo(6, 0); g.strokeStyle = c; g.lineWidth = 15 + d * 2; g.stroke(); };
  if (prop) { telapak(LW, INK); telapak(0, C.kulit); prop(g); }
  const urut = prop ? [0, 1, 2, 3, 4] : [3, 2, 1, 0, 4];
  if (!prop) { telapak(LW, INK); for (const i of urut) jari(i, lebar[i] + LW * 2, INK); telapak(0, C.kulit); for (const i of urut) jari(i, lebar[i], C.kulit); }
  else for (const i of urut) { jari(i, lebar[i] + LW * 2, INK); jari(i, lebar[i], C.kulit); }
  // lipatan halus antarjari
  g.strokeStyle = C.kulitD; g.lineWidth = 1.8; for (let i = 0; i < 3; i++) { const f = F[i], h = F[i + 1]; g.beginPath(); g.moveTo(12, [-3.6, .9, 5][i]); g.lineTo(10 + (f[0] + h[0]) / 2 * .82, (f[1] + h[1]) / 2); g.stroke(); }
}
function lengan(g, A, s, o) {
  const k = s === 'R' ? 1 : -1, bx = BH.x * k * (1 - Math.abs(A.toleh) * .06) + A.toleh * 2, by = BH.y - A['bahu' + s], t0 = A[s + '0'] * R, t1 = t0 + A[s + '1'] * R, t2 = t1 + A[s + '2'] * R;
  const a1 = L1 * A[s + '3'], b1 = L2 * A[s + '4'], E = [bx + Math.sin(t0) * a1 * k, by + Math.cos(t0) * a1], W = [E[0] + Math.sin(t1) * b1 * k, E[1] + Math.cos(t1) * b1], T = pipaLengan([bx, by], E, W, 15.5, 12.4, 8.4);
  g.save(); g.lineJoin = g.lineCap = 'round';
  selubung(g, T, 0, 1); ink(g, C.kulit, LW * 2); selubung(g, T, 0, 1); g.fillStyle = C.kulit; g.fill();
  g.save(); selubung(g, T, 0, 1); g.clip(); g.beginPath(); T.forEach((q, i) => { const X = q.x + 5 * 1 + 2, Y = q.y + 6; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.strokeStyle = 'rgba(214,138,92,.35)'; g.lineWidth = 8; g.stroke(); g.restore();
  // lengan baju
  const ub = C.lengan === 'kaus' ? .36 : .74, um = ub - .1; selubung(g, T, 0, ub, 2.2); ink(g, C.baju, LW * 2); selubung(g, T, 0, ub, 2.2); g.fillStyle = C.baju; g.fill();
  g.save(); selubung(g, T, 0, ub, 2.2); g.clip(); g.beginPath(); T.forEach((q, i) => { const X = q.x + 8, Y = q.y + 8; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.strokeStyle = C.bajuD; g.lineWidth = 11; g.stroke(); g.beginPath(); T.filter(q => q.u > .04 && q.u < ub - .16).forEach((q, i) => { const X = q.x - 6, Y = q.y - 4; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.strokeStyle = C.bajuL; g.lineWidth = 3.6; g.stroke();
  // kerut siku
  const sk = T.filter(q => q.u > .36 && q.u < .5)[1]; if (sk && Math.abs(A[s + '1']) > 30 && C.lengan !== 'kaus') { const sg = (A[s + '1'] > 0 ? 1 : -1) * k; for (const d of [-4, 3]) { g.beginPath(); g.moveTo(sk.x + sk.nx * 12 * sg, sk.y + sk.ny * 12 * sg + d); g.lineTo(sk.x + sk.nx * 3 * sg, sk.y + sk.ny * 3 * sg + d * 1.6); g.strokeStyle = C.bajuD; g.lineWidth = 2.6; g.stroke(); } } g.restore();
  // gulungan manset
  const M = T.filter(q => q.u >= um && q.u <= ub + .03); if (M.length > 1) { const a = M[0], b = M[M.length - 1]; for (const [d, c] of [[LW, INK], [0, C.manset]]) { g.beginPath(); g.moveTo(a.x + a.nx * (a.r + 2.5), a.y + a.ny * (a.r + 2.5)); g.lineTo(b.x + b.nx * (b.r + 4), b.y + b.ny * (b.r + 4)); g.lineTo(b.x - b.nx * (b.r + 4), b.y - b.ny * (b.r + 4)); g.lineTo(a.x - a.nx * (a.r + 2.5), a.y - a.ny * (a.r + 2.5)); g.closePath(); if (d) { g.strokeStyle = c; g.lineWidth = d * 2; g.stroke(); } g.fillStyle = c; g.fill(); } }
  // jam tangan
  if (C.jam && s === 'L') { const q = T[T.length - 3], a = Math.atan2(q.ny, q.nx); g.save(); g.translate(q.x, q.y); g.rotate(a); rrect(g, -q.r - 2, -4.5, q.r * 2 + 4, 9, 3); ink(g, '#2A2A33', 2.6); ellipse(g, 0, 0, 7.4, 7.4); ink(g, '#EFF6FF', 3); g.beginPath(); g.moveTo(0, -4); g.lineTo(0, 0); g.lineTo(3, 1.5); g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke(); g.restore(); }
  // tangan
  const arah = Math.atan2(Math.cos(t2), Math.sin(t2) * k); g.translate(W[0], W[1]); g.rotate(arah); const cer = (k > 0 ? 1 : -1) * (o.balikTangan?.[s] ? -1 : 1); g.scale(1, cer); tangan(g, A, s, o['prop' + s] && ((h) => { h.save(); h.scale(1, cer); o['prop' + s](h, arah); h.restore(); }));
  const m = g.getTransform(); g.restore(); return { x: m.e, y: m.f, a: arah, m };
}
function sarungPeta(A) { const hp = A.pinggul, kb = A.kibas || 0, K = A.kaki; const dl = K ? Math.min(K[0].x, K[1].x) : 0, dr = K ? Math.max(K[0].x, K[1].x) : 0; return (u, v) => { const atas = 40.5 * u + hp, bw = (47 + (u < 0 ? -dl : dr) * .42) * u, e = v * v * (3 - 2 * v); return [lerp(atas, bw, lerp(v, e, .5)) + kb * v * v + Math.sin(v * 3 + u * 2 + (A.fase || 0) * 12) * (A.jalanK || 0) * 1.6 * v, lerp(-160, -15 - (u * u) * 2.5 + (K ? 2 : 0), v) + 4 * (1 - u * u) * v]; }; }
function kaki(g, A, o) {
  const K = A.kaki || [{ x: 0, y: 0, r: 0 }, { x: 0, y: 0, r: 0 }], ar = A.kaki ? 0 : 1;
  [[-17, K[0], -1, 0], [17, K[1], 1, 1]].forEach(([bx, k, sx, i]) => {
    const x = (A.kaki ? bx * .45 : bx) + k.x + A.pinggul * .4, y = k.y - 3; g.save(); g.translate(x, y); g.rotate(k.r * R); const hadap = A.kaki ? (o.arah || 1) : sx * .55;
    // betis
    g.beginPath(); g.moveTo(-hadap * 3, -30); g.lineTo(0, -9); g.strokeStyle = INK; g.lineWidth = 15 + LW * 2; g.lineCap = 'round'; g.stroke(); g.strokeStyle = C.kulit; g.lineWidth = 15; g.stroke();
    const tl = o.telanjang === true || (Array.isArray(o.telanjang) && o.telanjang[i]), pj = A.kaki ? 1.25 : 1; if (!tl) { g.beginPath(); g.ellipse(hadap * 7 * pj, -.5, 23 * pj, 6, 0, 0, Math.PI * 2); ink(g, C.sandal, LW); g.beginPath(); g.ellipse(hadap * 7 * pj, -3.2, 21.5 * pj, 4.6, 0, 0, Math.PI * 2); g.fillStyle = C.sandalL; g.fill(); }
    g.beginPath(); g.ellipse(hadap * 7 * pj, -7.5, 18 * pj, 8.2, 0, 0, Math.PI * 2); ink(g, C.kulit, LW); g.beginPath(); g.ellipse(-hadap * 1, -11, 8, 7, 0, 0, Math.PI * 2); g.fillStyle = C.kulit; g.fill();
    for (const d of [-4, 1, 6]) { g.beginPath(); g.arc(hadap * (7 * pj + 13 * pj) - hadap * 2, -7.5 + d * .55, 2.6, -1, 1.2); } g.strokeStyle = C.kulitD; g.lineWidth = 1.8; g.beginPath(); for (const d of [-3, 1]) { g.moveTo(hadap * (20 * pj), -7 + d); g.lineTo(hadap * (15 * pj), -7 + d); } g.stroke();
    if (!tl) { g.beginPath(); g.moveTo(hadap * 16 * pj, -8.5); g.quadraticCurveTo(hadap * 9 * pj, -17.5, -hadap * 4, -6); g.strokeStyle = INK; g.lineWidth = 8.6; g.stroke(); g.strokeStyle = C.sandal; g.lineWidth = 4.6; g.stroke(); }
    g.restore();
  });
}
function bawahan(g, A) {
  const f = sarungPeta(A), b = []; for (let i = 0; i <= 12; i++) b.push(f(-1, i / 12)); for (let i = 1; i <= 16; i++) b.push(f(-1 + i / 8, 1)); for (let i = 11; i >= 0; i--) b.push(f(1, i / 12)); const bentuk = () => { g.beginPath(); b.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); };
  bentuk(); ink(g, C.sarung, LW * 1.1); g.save(); bentuk(); g.clip();
  const pita = (u0, u1, c) => { g.beginPath(); for (let i = 0; i <= 10; i++) { const p = f(u0, i / 10); i ? g.lineTo(...p) : g.moveTo(...p); } for (let i = 10; i >= 0; i--) g.lineTo(...f(u1, i / 10)); g.closePath(); g.fillStyle = c; g.fill(); }, baris = (v0, v1, c) => { g.beginPath(); for (let i = 0; i <= 10; i++) { const p = f(-1 + i / 5, v0); i ? g.lineTo(...p) : g.moveTo(...p); } for (let i = 10; i >= 0; i--) g.lineTo(...f(-1 + i / 5, v1)); g.closePath(); g.fillStyle = c; g.fill(); };
  const tl = A.toleh * .12; for (const u of [-.82, -.42, -.02, .38, .78]) { pita(u + tl, u + tl + .13, C.kotak); pita(u + tl + .045, u + tl + .08, C.kotakL); } g.globalAlpha = .82; for (let v = .09; v < 1; v += .135) { baris(v, v + .032, C.kotak); baris(v + .01, v + .019, C.kotakL); } g.globalAlpha = 1;
  // lipatan depan + bayangan
  g.globalAlpha = .5; pita(.34, 1, C.sarungD); g.globalAlpha = .55; pita(.1, .2, C.sarungD); g.globalAlpha = .18; pita(-.92, -.72, '#fff'); g.globalAlpha = .5; baris(0, .06, '#3A0A18'); g.globalAlpha = 1; g.restore();
  g.beginPath(); for (let i = 1; i <= 10; i++) { const p = f(.2 - .02 * i / 10, i / 10); i > 1 ? g.lineTo(...p) : g.moveTo(...p); } g.strokeStyle = 'rgba(40,8,18,.65)'; g.lineWidth = 2.6; g.lineCap = 'round'; g.stroke(); bentuk(); g.lineWidth = LW * 1.1; g.strokeStyle = INK; g.stroke();
}
function badan(g, A) {
  const d = A.toleh * 6, n = A.napas * .8, bL = A.bahuL, bR = A.bahuR, hp = A.pinggul * 0;
  rrect(g, -10 + d * .5, -282, 20, 32, 7); ink(g, C.kulit, LW); g.fillStyle = C.kulitD; g.save(); rrect(g, -10 + d * .5, -282, 20, 32, 7); g.clip(); g.fillRect(-14, -282, 30, 15); g.restore();
  const bentuk = () => jalur(g, [[-13 + d * .4, -268], [-26, -266 - bL * .8, -38, -259 - bL], [-50 - n * .5, -251 - bL, -47 - n, -226], [-44 - n, -190, -42, -157, -42 + hp, -152], [0, -146, 42 + hp, -152], [42, -157, 44 + n, -190, 47 + n, -226], [50 + n * .5, -251 - bR, 38, -259 - bR], [26, -266 - bR * .8, 13 + d * .4, -268]]);
  bentuk(); g.closePath(); ink(g, C.baju, LW * 1.1); g.save(); bentuk(); g.closePath(); g.clip();
  g.beginPath(); g.moveTo(22 + d, -275); g.quadraticCurveTo(14 + d, -210, 27 + d, -145); g.lineTo(60, -145); g.lineTo(60, -275); g.closePath(); g.fillStyle = C.bajuD; g.globalAlpha = .75; g.fill(); g.globalAlpha = 1;
  g.beginPath(); g.moveTo(-38, -240); g.quadraticCurveTo(-37, -200, -35, -168); g.strokeStyle = C.bajuL; g.lineWidth = 4.5; g.lineCap = 'round'; g.globalAlpha = .8; g.stroke(); g.globalAlpha = 1;
  g.strokeStyle = C.bajuD; g.lineWidth = 2.6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 34, -222); g.quadraticCurveTo(s * 25, -214, s * 21, -203); g.stroke(); g.beginPath(); g.moveTo(s * 40, -166); g.quadraticCurveTo(s * 28, -163, s * 20, -168); g.stroke(); } g.restore(); bentuk(); g.closePath(); g.lineWidth = LW * 1.1; g.strokeStyle = INK; g.stroke();
  if (C.saku || C.lengan === 'gulung') { // kemeja koko: belahan, kancing, kerah
    g.beginPath(); g.moveTo(d, -254); g.quadraticCurveTo(d * 1.25, -200, d * .6, -150); g.strokeStyle = C.bajuD; g.lineWidth = 3; g.stroke(); for (let i = 0; i < 5; i++) { const v = i / 4; ellipse(g, d * lerp(1, .7, v), lerp(-242, -164, v), 2.9, 2.9); ink(g, '#fff', 1.4); }
    jalur(g, [[-11 + d, -270], [d, -250], [11 + d, -270]]); g.closePath(); ink(g, C.kulit, 2.8); for (const s of [-1, 1]) { jalur(g, [[s * 1.5 + d, -250], [s * 12 + d, -272], [s * 24 + d, -264], [s * 17 + d, -247]]); g.closePath(); ink(g, C.bajuL, 3); }
  } else { g.beginPath(); g.ellipse(d * .6, -268, 17, 11, 0, 0, Math.PI); ink(g, C.kulit, 3); g.beginPath(); g.ellipse(d * .6, -267, 21, 15, 0, .25, Math.PI - .25); g.strokeStyle = C.manset; g.lineWidth = 4.5; g.stroke(); }
  if (C.saku) { const px = 15 + d; g.beginPath(); g.moveTo(px + 16, -244); g.lineTo(px + 15, -222); g.strokeStyle = INK; g.lineWidth = 7.4; g.lineCap = 'round'; g.stroke(); g.strokeStyle = C.pulpen; g.lineWidth = 4; g.stroke(); rrect(g, px, -232, 22, 23, 4); ink(g, C.baju, 2.8); g.beginPath(); g.moveTo(px + 2, -226); g.lineTo(px + 20, -226); g.strokeStyle = C.bajuD; g.lineWidth = 2.4; g.stroke(); }
}
function kepala(g, A, o) {
  const T = clamp(A.toleh, -1, 1), N = clamp(A.angguk, -1, 1), fx = T * 12, fy = N * 7, cy = -322;
  if (C.kepala === 'belah' || C.kepala === 'jabrik') { ellipse(g, 0, cy - 30, 50, 48); ink(g, C.kulit, LW); }
  // telinga
  for (const s of [-1, 1]) { const ex = s * 50 - T * 7, v = clamp(1 - s * T * .55, .25, 1.25); ellipse(g, ex, cy + 2 - fy * .4, 10.5 * v, 13); ink(g, C.kulit, LW); g.beginPath(); g.arc(ex, cy + 2 - fy * .4, 5 * v, s > 0 ? -1.2 : 1.9, s > 0 ? 1.2 : 4.3); g.strokeStyle = C.kulitD; g.lineWidth = 2.6; g.stroke(); }
  const muka = () => jalur(g, [[-49, -368], [49, -368], [53, -326, 49, -292, 33, -277], [18 + T * 3, -264, T * 4, -264], [-18 + T * 3, -264, -33, -277], [-49, -292, -53, -326, -49, -368]]);
  muka(); g.closePath(); ink(g, C.kulit, LW * 1.1); g.save(); muka(); g.closePath(); g.clip();
  g.beginPath(); g.ellipse(-16 + fx, -322, 56, 66, 0, 0, Math.PI * 2); g.rect(80, -420, -160, 180); g.fillStyle = 'rgba(226,146,98,.3)'; g.fill('evenodd');
  if (C.janggut) { g.beginPath(); g.ellipse(fx * .9 + T * 2, -266 + fy * .3, 12, 8.5, 0, 0, Math.PI * 2); g.fillStyle = C.rambut; g.globalAlpha = .9; g.fill(); g.globalAlpha = 1; }
  // rambut samping
  if (C.kepala !== 'jabrik' && C.kepala !== 'belah') for (const s of [-1, 1]) { const v = clamp(1 - s * T * .9, .2, 1.7); jalur(g, [[s * 52, -366], [s * 52, -326], [s * (50 - 4 * v), -330, s * (49 - 8 * v), -346], [s * (47 - 10 * v), -366]]); g.closePath(); g.fillStyle = C.rambut; g.fill(); } g.restore();
  // pipi, bintik
  for (const s of [-1, 1]) { ellipse(g, s * 31 + fx * .9, -296 + fy * .8, 9.5 * (1 - s * T * .25), 5.6); g.fillStyle = C.pipi; g.save(); g.globalAlpha *= clamp(.75 * A.pipi); g.fill(); g.restore(); if (C.bintik) { g.fillStyle = 'rgba(160,82,44,.6)'; for (const [a, b] of [[24, -301], [30, -298], [36, -301]]) { ellipse(g, s * a + fx * .9, b + fy * .8, 1.6, 1.6); g.fill(); } } }
  // mata
  const ey = -325 + fy, bk = Math.max(0, A.buka) * A.kedip;
  for (const s of [-1, 1]) {
    const sk = 1 - s * T * .16, ex = s * 21.5 * (1 - Math.abs(T) * .06) + fx, w = 11.5 * sk, h = 13.5 * bk, bend = -A.bend * 9 * (1 - clamp(bk)); g.lineCap = g.lineJoin = 'round';
    if (bk < .14) { g.beginPath(); g.moveTo(ex - w * .95, ey + (A.bend > 0 ? 4 : -1)); g.quadraticCurveTo(ex, ey + 2 + bend * 1.35 + (A.bend === 0 ? 3 : 0), ex + w * .95, ey + (A.bend > 0 ? 4 : -1)); g.strokeStyle = INK; g.lineWidth = 4.4; g.stroke(); continue; }
    const mata = () => { g.beginPath(); g.moveTo(ex - w, ey + 1); g.bezierCurveTo(ex - w, ey - h * 1.25, ex + w, ey - h * 1.25, ex + w, ey + 1); g.bezierCurveTo(ex + w, ey + h * 1.2, ex - w, ey + h * 1.2, ex - w, ey + 1); g.closePath(); };
    mata(); g.fillStyle = '#fff'; g.fill(); g.save(); mata(); g.clip(); const r = 7.6 * A.pupil, px = ex + clamp(A.lx + T * .35, -1.2, 1.2) * 4.6, py = ey + clamp(A.ly + N * .25, -1.2, 1.2) * 5 + .5; ellipse(g, px, py, r * sk, r * 1.1); g.fillStyle = '#2E1C16'; g.fill(); ellipse(g, px + 2.5, py - 3, 2.6, 2.9); g.fillStyle = '#fff'; g.fill(); ellipse(g, px - 2.4, py + 3, 1.3, 1.3); g.globalAlpha = .7; g.fill(); g.globalAlpha = 1; g.restore();
    g.beginPath(); g.moveTo(ex - w, ey + 1); g.bezierCurveTo(ex - w, ey - h * 1.25, ex + w, ey - h * 1.25, ex + w, ey + 1); g.strokeStyle = INK; g.lineWidth = 3.8; g.stroke(); g.beginPath(); g.moveTo(ex - w * .7, ey + h * .7); g.quadraticCurveTo(ex, ey + h * .98, ex + w * .7, ey + h * .7); g.lineWidth = 1.7; g.globalAlpha = .55; g.stroke(); g.globalAlpha = 1;
  }
  // kacamata
  if (C.kacamata && !o.tanpaKacamata) { g.strokeStyle = '#17161B'; for (const s of [-1, 1]) { const sk = 1 - s * T * .13, ex = s * 22.5 * (1 - Math.abs(T) * .05) + fx; rrect(g, ex - 18.5 * sk, ey - 16, 37 * sk, 32, 12); g.fillStyle = 'rgba(255,255,255,.16)'; g.fill(); g.lineWidth = 5; g.stroke(); g.beginPath(); g.moveTo(ex - 11 * sk, ey - 7); g.lineTo(ex - 5 * sk, ey - 12); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2.6; g.stroke(); g.strokeStyle = '#17161B'; } g.lineWidth = 4.6; g.beginPath(); g.moveTo(fx - 4, ey - 2); g.quadraticCurveTo(fx, ey - 5, fx + 4, ey - 2); g.stroke(); g.beginPath(); g.moveTo(-41 + fx, ey - 5); g.lineTo(-50 - T * 4, ey - 2); g.moveTo(41 + fx, ey - 5); g.lineTo(50 - T * 4, ey - 2); g.lineWidth = 4; g.stroke(); }
  // hidung
  g.beginPath(); g.moveTo(fx * 1.3 - 4, -306 + fy); g.quadraticCurveTo(fx * 1.35 + 1 + T * 2, -300.5 + fy, fx * 1.3 + 5, -306 + fy); g.strokeStyle = '#B66F47'; g.lineWidth = 3; g.stroke();
  // mulut
  const mx = fx * 1.12 + A.mx, my = -288 + fy, w = Math.max(5, A.mw), h = Math.max(0, A.mh), sm = A.sm; g.lineWidth = 3.4; g.strokeStyle = INK;
  if (h < 2) { g.beginPath(); g.moveTo(mx - w, my - sm * 3.5 + (A.mx > 1 ? 2 : 0)); g.quadraticCurveTo(mx, my + sm * 8, mx + w, my - sm * 3.5 - (A.mx > 1 ? 3 : 0)); g.lineWidth = 3.8; g.stroke(); }
  else { const y0 = my - 2 - sm * 3.5, m = () => jalur(g, [[mx - w, y0], [mx - w * .5, my - 3 + sm * 2, mx + w * .5, my - 3 + sm * 2, mx + w, y0], [mx + w * .96, my + h * .95, mx + w * .45, my + h * 1.02, mx, my + h * 1.02], [mx - w * .45, my + h * 1.02, mx - w * .96, my + h * .95, mx - w, y0]]); m(); g.closePath(); ink(g, '#7E1F27', 3.4); g.save(); m(); g.closePath(); g.clip(); if (A.gigi > .5) { g.fillStyle = '#fff'; g.fillRect(mx - w, my - 12, w * 2, h + 16); g.strokeStyle = INK; g.lineWidth = 1.8; g.beginPath(); g.moveTo(mx - w, my + h * .4); g.lineTo(mx + w, my + h * .4); for (let i = -2; i <= 2; i++) { g.moveTo(mx + i * w * .4, my - 10); g.lineTo(mx + i * w * .4, my + h + 4); } g.stroke(); } else { ellipse(g, mx, my + h * 1.05, w * .66, h * .5); g.fillStyle = '#F4818E'; g.fill(); if (h > 5) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(mx - w, y0 - 3); g.quadraticCurveTo(mx, my + sm * 3 + 1.2, mx + w, y0 - 3); g.lineTo(mx + w * .7, y0 + 4.5); g.quadraticCurveTo(mx, my + sm * 3 + 5, mx - w * .7, y0 + 4.5); g.closePath(); g.fill(); } } g.restore(); m(); g.closePath(); g.lineWidth = 3.4; g.strokeStyle = INK; g.stroke(); }
  // tutup kepala
  const tg = T * 5; if (C.kepala === 'peci' || C.kepala === 'kopiah') {
    const pk = C.kepala === 'kopiah'; g.save(); g.translate(0, -8); const B = pk ? () => jalur(g, [[-51, -352], [-54, -398, -30, -424, 0, -424], [30, -424, 54, -398, 51, -352], [0, -343 + fy * .5, -51, -352]]) : () => jalur(g, [[-51, -351], [-47 + tg * .6, -407], [-45 + tg * .6, -419, -30 + tg * .6, -421], [tg, -428, 30 + tg * .6, -421], [45 + tg * .6, -419, 47 + tg * .6, -407], [51, -351], [0, -342 + fy * .6, -51, -351]]);
    B(); g.closePath(); ink(g, C.peci, LW * 1.1); g.save(); B(); g.closePath(); g.clip();
    if (!pk) { g.beginPath(); g.moveTo(-60, -352); g.quadraticCurveTo(0, -343 + fy * .6, 60, -352); g.lineTo(60, -371); g.quadraticCurveTo(0, -362 + fy * .6, -60, -371); g.closePath(); g.fillStyle = C.emas; g.fill(); g.beginPath(); for (let i = -11; i <= 11; i++) { const u = (i * 5.2 + tg * 1.6), yb = -352 + 9 * (1 - (u / 60) ** 2), y = yb - (i % 2 ? 4.5 : 14); i > -11 ? g.lineTo(u, y) : g.moveTo(u, y); } g.strokeStyle = C.emasD; g.lineWidth = 2.6; g.stroke(); g.fillStyle = '#fff'; for (let i = -5; i <= 5; i++) { const u = i * 10.4 + 5 + tg * 1.6; ellipse(g, u, -356.5 + 9 * (1 - (u / 60) ** 2), 1.5, 1.5); g.fill(); }
      jalur(g, [[-38 + tg, -374], [-35 + tg, -404], [-33 + tg, -411, -23 + tg, -412]]); g.strokeStyle = C.peciL; g.lineWidth = 6; g.stroke(); g.beginPath(); g.moveTo(26 + tg, -430); g.quadraticCurveTo(30 + tg, -390, 34, -366); g.lineTo(64, -366); g.lineTo(64, -430); g.closePath(); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill(); }
    else { g.strokeStyle = '#D6DEE8'; g.lineWidth = 3; for (const y of [-366, -374]) { g.beginPath(); g.moveTo(-56, y); g.quadraticCurveTo(0, y + 10, 56, y); g.stroke(); } for (let i = -3; i <= 3; i++) { ellipse(g, i * 13 + tg, -392 + Math.abs(i) * 2, 2.4, 2.4); g.fillStyle = '#C5D0DD'; g.fill(); } g.beginPath(); g.moveTo(24, -430); g.quadraticCurveTo(40, -390, 38, -350); g.lineTo(64, -350); g.lineTo(64, -430); g.closePath(); g.fillStyle = 'rgba(70,100,140,.18)'; g.fill(); }
    g.restore(); B(); g.closePath(); g.lineWidth = LW * 1.1; g.strokeStyle = INK; g.stroke(); g.restore();
  } else { const jb = C.kepala === 'jabrik', B = jb ? () => jalur(g, [[-52, -330], [-62, -372], [-70, -392], [-50, -392], [-50, -416], [-30, -404], [-18, -430], [-4, -408], [14, -434], [20, -408], [42, -424], [42, -400], [66, -400], [56, -374], [52, -330], [46, -352, 34, -358], [20, -346], [8, -362], [-8, -346], [-20, -362], [-34, -348], [-46, -352, -52, -330]]) : () => jalur(g, [[-52, -326], [-64, -392, -34, -420, 0, -419], [36, -420, 64, -392, 52, -326], [48, -352, 36, -366], [10, -372, -8, -380], [-26, -362, -40, -358], [-50, -350, -52, -326]]); B(); g.closePath(); ink(g, C.rambut, LW * 1.1); g.beginPath(); g.moveTo(-30, -396); g.quadraticCurveTo(-10, -408, 14, -402); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 5; g.lineCap = 'round'; g.stroke(); }
  // alis
  g.strokeStyle = C.rambut; g.lineWidth = C.bintik ? 7 : 5.4; for (const s of [-1, 1]) { const ax = s * 22 + fx * 1.02, ay = (C.kacamata ? -347.5 : -349) + fy - A.aY - (s > 0 ? A.aA : 0), q = A.aS * .55; g.beginPath(); g.moveTo(ax - s * 11, ay - q); g.quadraticCurveTo(ax + s * 1, ay - 5.5 * A.aK, ax + s * 12, ay + 2 + q); g.stroke(); }
  if (A.peluh > .1) { const q = ((o.t || 0) * .7) % 1; g.save(); g.globalAlpha *= A.peluh; for (const [dx, dy] of [[50, -366], [-54, -352]]) { const y = dy + q * 22; jalur(g, [[dx, y - 11], [dx + 7, y, dx, y + 6], [dx - 7, y, dx, y - 11]]); g.closePath(); ink(g, '#8ED8F8', 2.4); } g.restore(); }
}
/**
 * o: {x, y (telapak kaki), s, tokoh, hadap:1|-1, putar (derajat, poros kaki), lompat (px lokal), gepeng, telanjang, belakang:['L'], propR(g,sudut), propL, alpha, bayangan:false, t}
 * Mengembalikan {R:{x,y,a}, L:{...}, kepala:{x,y}} dalam koordinat kanvas saat ini.
 */
export function gambarMaskot(g, A, o) {
  C = typeof o.tokoh === 'object' ? { ...DASAR, ...o.tokoh } : TOKOH[o.tokoh || 'santri']; if (o.sandal) C = { ...C, sandal: o.sandal }; const s = o.s || 1, lp = o.lompat || 0, m0 = g.getTransform().inverse();
  const dunia = (q) => { const p = m0.multiply(q.m); return { x: p.e, y: p.f, a: q.a }; };
  g.save(); g.globalAlpha *= o.alpha ?? 1; if (o.bayangan !== false) { ellipse(g, o.x, o.y + 2 * s, 66 * s * (1 - clamp(lp / 300, 0, .5)), 11 * s); g.fillStyle = 'rgba(70,30,10,.24)'; g.fill(); }
  g.translate(o.x, o.y); const q = o.gepeng || 0; g.scale(s * (o.hadap || 1) * (1 + q * .07), s * (1 - q * .09)); g.translate(0, -lp); g.rotate((o.putar || 0) * R);
  kaki(g, A, o); g.translate(0, -(A.naik || 0)); bawahan(g, A);
  g.translate(A.pinggul, 0); g.translate(0, -156); g.rotate(A.condong * R); g.translate(0, 156 - A.napas * .6);
  const H = {}, bl = o.belakang || []; for (const k of ['L', 'R']) if (bl.includes(k)) H[k] = dunia(lengan(g, A, k, o)); badan(g, A);
  g.save(); g.translate(0, -270 - (A.bahuL + A.bahuR) * .12); g.rotate((A.miring - A.condong * .45) * R); g.translate(0, 270 + A.angguk * 2); { const ks = o.kepalaS || 1.07; g.translate(0, -270); g.scale(ks, ks); g.translate(0, 270); } kepala(g, A, o); const mk = m0.multiply(g.getTransform()); H.kepala = { x: mk.a * 0 + mk.c * -345 + mk.e, y: mk.d * -345 + mk.f }; o.diKepala && o.diKepala(g); g.restore();
  for (const k of ['L', 'R']) if (!bl.includes(k)) H[k] = dunia(lengan(g, A, k, o)); g.restore(); return H;
}
