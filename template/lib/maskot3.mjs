// Maskot Santri Fisika versi 3: versi santri putra yang muda dan ceria dari logo (peci berpita emas, kacamata, kemeja biru digulung, jam tangan).
// Kepala diproyeksikan dari titik 3D, jadi menoleh dan mengangguk terlihat wajar. Bibir digerakkan bentuk bunyi (ucap), badan digerakkan tekanan kata.
//   const A = aktor(t, KUNCI, { ucap });            KUNCI = [[detik, pose, ekspresi, {penyesuaian}], ...] (konstanta di luar fungsi gambar)
//   const r = gambarMaskot(g, A, { x, y, s, tokoh: 'santri' });   r.R / r.L = pergelangan, r.kepala = ubun-ubun
import { clamp, lerp, rng } from './core.mjs';
const D = Math.PI / 180, GARIS = '#1B1620', LW = 2.2;

// ---------- tokoh ----------
const DASAR = {
  kulit: '#F5C7A4', kulitD: '#E3A17C', kulitG: '#B8704F', garisM: '#54271F',
  baju: '#2A5CA8', bajuD: '#1F4784', bajuL: '#3F76C6', manset: '#5C8AD6', garisB: '#122E5C', kancing: '#DCE8FA',
  sarung: '#8C2443', sarungD: '#631430', kotak: '#B34A68', kotakL: '#E7A0B0', peci: '#1D1A20', peciL: '#3E3945', emas: '#D9A441', emasD: '#5A3A16',
  rambut: '#221A1B', pulpen: '#22B8CF', sandal: '#2F86EA', sandalL: '#FFF6E6', kepala: 'peci', kacamata: true, janggut: false, jam: true, saku: true, lengan: 'gulung', lebar: 1, tinggi: 1, kepalaS: 1.56, pendek: 119, mudaan: 0,
};
export const TOKOH = {
  santri: DASAR,
  ucup: { ...DASAR, baju: '#F47C2B', bajuD: '#CC5C14', bajuL: '#FFA465', manset: '#FFC08F', garisB: '#7A3206', sarung: '#1E8A78', sarungD: '#125C50', kotak: '#4FB5A3', kotakL: '#A9E6DA', rambut: '#241713', kepala: 'jabrik', kacamata: false, janggut: false, jam: false, saku: false, bintik: true, sandal: '#F2545B', lengan: 'kaus', lebar: .93, tinggi: .95, mudaan: .6, kulit: '#F0BC94', kulitD: '#D99A72' },
  dul: { ...DASAR, baju: '#2BA86A', bajuD: '#1C7E4D', bajuL: '#62D096', manset: '#8FE0B5', garisB: '#0D4A2B', sarung: '#3B5BA9', sarungD: '#27407C', kotak: '#7E9BDF', kotakL: '#C8D7FA', peci: '#F8FAFF', peciL: '#FFFFFF', kepala: 'kopiah', kacamata: false, janggut: false, jam: false, saku: false, sandal: '#FFC93C', lebar: .97, tinggi: .96, mudaan: .6 },
  ipin: { ...DASAR, baju: '#F4BE35', bajuD: '#CF9416', bajuL: '#FFDB7A', manset: '#FFE9A8', garisB: '#7A5206', sarung: '#5E48B8', sarungD: '#43318C', kotak: '#9C88EA', kotakL: '#D7C8FA', kepala: 'belah', kacamata: false, janggut: false, jam: false, saku: false, sandal: '#2EB872', lengan: 'kaus', lebar: .93, tinggi: .94, mudaan: .6, kulit: '#F3C39C', kulitD: '#DDA27B' },
};

// ---------- jari: telunjuk, tengah, manis, kelingking, jempol; [ruas1x, ruas1y, ujungx, ujungy]; +x = arah lengan, -y = sisi jempol ----------
const JARI = {
  rileks: [[18.5, -5.4, 27, -3.2], [20, -1.8, 29.5, 1.6], [19, 2, 27.5, 5.6], [16, 5.6, 23, 8.8], [8.5, -8.6, 17.5, -10.4]],
  buka:   [[18, -6.5, 27.5, -10.5], [19.5, -2, 31, -3.4], [18.5, 2.6, 29, 4.2], [15.5, 6.6, 23.5, 11], [7, -10, 13.5, -18]],
  rapat:  [[18, -4.6, 28, -5], [19.5, -1.2, 31, -1.2], [18.5, 2.2, 28.5, 2.6], [15.5, 5.3, 23, 6.2], [9, -8.4, 17, -10.5]],
  kepal:  [[17, -4.6, 11, -2], [18, -.8, 11, 1], [17, 3, 10.5, 4.5], [14.6, 6.2, 9.5, 7], [9, -7, 16, -3.4]],
  tunjuk: [[19, -5, 31, -5.6], [17.6, -.4, 11, 1.4], [16.6, 3.2, 10.5, 4.8], [14.4, 6.4, 9.5, 7], [9, -7, 15.6, -2.6]],
  depan:  [[14.5, -4.2, 13, -4.2], [18.6, .6, 12, 2.2], [17.2, 4.4, 11.4, 5.6], [14.6, 7.6, 9.8, 8], [6.5, -8, 8.5, -3.4]],
  dua:    [[18.5, -5.6, 30.5, -9.6], [19.5, -1, 32.5, 1.4], [16.6, 3.4, 10.5, 4.8], [14.4, 6.4, 9.5, 7], [10, -5.6, 16, 1.6]],
  empat:  [[18, -6.2, 28.5, -9.4], [19.5, -2, 32, -2.8], [18.5, 2.4, 30, 3.8], [15.5, 6.4, 24, 9.8], [9.5, -5.2, 15, 1]],
  jempol: [[16.6, -4.2, 10.5, -2], [17.6, -.6, 11, 1], [16.6, 3, 10.5, 4.5], [14.4, 6.2, 9.5, 7], [6.5, -11, 6.5, -21]],
  cubit:  [[17.5, -7, 23, -12.5], [18.4, -1.2, 24, 2.4], [17, 2.6, 22, 6.4], [14.6, 5.8, 19, 9], [11.5, -11, 21, -14.4]],
  genggam:[[17.4, -5.6, 14, .4], [18.4, -1.6, 14, 3.4], [17.4, 2.4, 12.6, 6.4], [14.8, 5.8, 10.4, 8.6], [8.6, -8.6, 17, -8.2]],
};

// ---------- kerangka ----------
const BH = { x: 44, y: -326.5 }, L1 = 53, L2 = 47, PINGGUL = -214, LEHER = -349, PK = -380; // bahu, lengan atas, lengan bawah, sendi pinggul, pangkal leher, pusat kepala
const TB = .65, yk = (y) => y > BH.y ? BH.y + (y - BH.y) * TB : y;   // badan dipendekkan: semua ketinggian di bawah bahu dirapatkan
const P = (R_, L_, b = {}) => ({ R: R_, L: L_, b });
/** Sudut sendi dari titik tujuan pergelangan (x ke arah luar badan). arah = arah tangan mutlak (0 bawah, 90 luar, 180 atas). a,b = pemendekan perspektif. */
export function ke(tx, ty, arah, jari, a = 1, b = 1, balik = 0) {
  ty = yk(ty); const A1 = L1 * a, B1 = L2 * b, dx = tx - BH.x, dy = ty - BH.y, d = clamp(Math.hypot(dx, dy), Math.abs(A1 - B1) + .5, A1 + B1 - .5); let f = Math.atan2(dx, dy) / D; if (f < -110) f += 360;
  const q = Math.acos(clamp((A1 * A1 + d * d - B1 * B1) / (2 * A1 * d), -1, 1)) / D, sg = (f > 100 ? -1 : 1) * (balik ? -1 : 1), t0 = f + sg * q, ex = BH.x + Math.sin(t0 * D) * A1, ey = BH.y + Math.cos(t0 * D) * A1; let t1 = Math.atan2(tx - ex, ty - ey) / D; while (t1 - t0 > 180) t1 -= 360; while (t1 - t0 < -180) t1 += 360; let w = arah - t1; while (w > 180) w -= 360; while (w < -180) w += 360; return [t0, t1 - t0, w, jari, a, b];
}
/** Lengan lewat titik siku (ex,ey) ke pergelangan (tx,ty): untuk siku yang tertekuk ke arah penonton. */
export function lewat(ex, ey, tx, ty, arah, jari) { ey = yk(ey); ty = yk(ty); const d = (x, y) => Math.atan2(x, y) / D, t0 = d(ex - BH.x, ey - BH.y); let t1 = d(tx - ex, ty - ey); while (t1 - t0 > 200) t1 -= 360; while (t1 - t0 < -160) t1 += 360; let w = arah - t1; while (w > 180) w -= 360; while (w < -180) w += 360; return [t0, t1 - t0, w, jari, Math.hypot(ex - BH.x, ey - BH.y) / L1, Math.hypot(tx - ex, ty - ey) / L2]; }
const SANTAI = [7, -12, 3, 'rileks'], SANTAI2 = [9, -17, 2, 'rileks'];
const ATAS = (j) => lewat(66, -268, 76, -324, 176, j);                     // tangan terangkat di samping bahu (menghitung, menunjuk ke atas)
export const POSE = {
  santai: P(SANTAI, SANTAI2, { pinggul: 2 }),
  silang: P(ke(-27, -262, -98, 'rileks', .8, 1.12), ke(-24, -252, -80, 'rileks', .78, 1.08), { angguk: .05 }),   // bersedekap seperti di logo
  tunjuk: P([64, 22, 2, 'tunjuk'], SANTAI2, { condong: 2, toleh: .4 }), tunjukL: P(SANTAI2, [64, 22, 2, 'tunjuk'], { condong: -2, toleh: -.4 }),
  tunjukAtas: P(ATAS('tunjuk'), SANTAI2, { toleh: .1, angguk: -.12, bahuR: 3 }),
  tunjukBawah: P([34, 10, -4, 'tunjuk'], SANTAI2, { condong: 3, toleh: .3, angguk: .45 }),
  sorak: P(ke(78, -396, 174, 'kepal'), ke(75, -392, 170, 'kepal'), { angguk: -.3, bahuR: 7, bahuL: 7 }),
  angkatBahu: P([16, 72, 42, 'buka'], [16, 72, 42, 'buka'], { bahuR: 9, bahuL: 9, miring: 6, angguk: -.05 }),
  mikir: P(lewat(64, -284, 27, -333, 192, 'kepal'), ke(-16, -262, -96, 'rileks', .78, 1.04), { miring: 5, toleh: .15, angguk: .08, lx: .5, ly: -.8 }),
  tepokJidat: P(ke(54, -408, 232, 'rapat'), SANTAI2, { angguk: .5, miring: -4, condong: -1 }),
  kagetPipi: P(ke(62, -402, 212, 'rapat'), ke(62, -402, 212, 'rapat'), { bahuR: 5, bahuL: 5, condong: -2, angguk: -.1 }),
  pinggang: P(ke(45, -224, -40, 'kepal', .88, .9), ke(45, -224, -40, 'kepal', .88, .9), { angguk: -.05, pinggul: 4 }),
  pegang: P(ke(18, -258, -60, 'genggam', .78, .9), ke(18, -254, -60, 'genggam', .78, .9), { angguk: .15 }),
  tunjukkan: P(lewat(66, -268, 92, -312, 168, 'genggam'), SANTAI2, { toleh: .3 }), tunjukkanL: P(SANTAI2, lewat(66, -268, 92, -312, 168, 'genggam'), { toleh: -.3 }),
  sodor: P([40, 40, 4, 'buka'], SANTAI2, { condong: 2, toleh: .3 }), sodorL: P(SANTAI2, [40, 40, 4, 'buka'], { condong: -2, toleh: -.3 }),
  bentang: P([36, 44, 8, 'buka'], [36, 44, 8, 'buka'], { angguk: -.05 }),
  dada: P(ke(8, -287, -102, 'rapat', .74, .96), SANTAI2, { angguk: .2 }),
  doa: P(ke(17, -288, 172, 'rapat', .72, .8), ke(17, -288, 172, 'rapat', .72, .8), { angguk: .35 }),
  lambai: P(ke(80, -372, 172, 'buka', .96, 1), SANTAI2, { miring: -3 }),
  jempol: P(lewat(60, -262, 95, -288, 98, 'jempol'), SANTAI2, { miring: -4, condong: 1 }),
  garuk: P(ke(60, -408, 220, 'rileks'), ke(45, -224, -40, 'kepal', .88, .9), { miring: 7, lx: -.4, ly: -.7 }),
  mengendap: P(ke(6, -276, -84, 'genggam', .76, .96), ke(6, -270, -84, 'genggam', .76, .96), { condong: 8, bahuR: 7, bahuL: 7, angguk: .15 }),
  jatuh: P([104, 30, 20, 'buka'], [84, 44, 20, 'buka'], { condong: 14, angguk: -.2, bahuR: 6, bahuL: 6 }),
  saku: P(lewat(78, -280, 45, -298, -112, 'cubit'), SANTAI2, { toleh: -.15, angguk: .35 }),
  jalan: P([7, -12, 3, 'genggam'], [7, -12, 3, 'genggam'], { badan: .62, toleh: .25, condong: 2 }),
  // --- isyarat saat berbicara ---
  jelas: P(lewat(58, -262, 96, -282, 122, 'buka'), SANTAI2, { toleh: -.05 }),               // satu telapak terbuka
  jelasL: P(SANTAI2, lewat(58, -262, 96, -282, 122, 'buka'), { toleh: .05 }),
  jelas2: P(lewat(56, -264, 90, -290, 128, 'buka'), lewat(56, -264, 90, -286, 128, 'buka'), {}),   // dua telapak terbuka di depan perut
  satu: P(ATAS('tunjuk'), SANTAI2, { angguk: -.05 }), dua: P(ATAS('dua'), SANTAI2, { angguk: -.05 }), empat: P(ATAS('empat'), SANTAI2, { angguk: -.05 }),
  kamu: P(lewat(62, -258, 96, -292, 116, 'buka'), SANTAI2, { angguk: .08, condong: 1 }),      // telapak terbuka mempersilakan penonton
  kecil: P(ATAS('cubit'), SANTAI2, { miring: 4, angguk: .1 }),        // "cuma segini"
  potong: P(lewat(70, -274, 28, -282, -66, 'rapat'), lewat(62, -262, 22, -246, -88, 'rapat'), { angguk: .25 }),
  putar: P(ke(34, -276, -50, 'cubit', .74, .8), ke(22, -262, -60, 'genggam', .76, .84), { angguk: .3 }),
  dorong: P(ke(6, -258, -84, 'genggam', .74, .92), ke(16, -250, -50, 'buka', .76, .84), { angguk: .25 }),
  tarik: P(lewat(66, -268, 114, -280, 96, 'genggam'), ke(22, -250, -50, 'genggam', .76, .84), { condong: 3, toleh: .2 }),
  hidung: P(lewat(68, -332, 31, -366, 218, 'tunjuk'), SANTAI2, { miring: 4, angguk: .1 }),
  setop: P(lewat(64, -268, 72, -322, 176, 'rapat'), SANTAI2, { angguk: -.05 }),
  kepal2: P(lewat(66, -266, 44, -312, 170, 'kepal'), lewat(66, -266, 44, -309, 170, 'kepal'), {}),
  lima: P(ATAS('buka'), SANTAI2, { angguk: -.05 }), salam: P(ke(6, -286, 178, 'rapat', .74, .84), ke(6, -286, 178, 'rapat', .74, .84), { angguk: .3 }),
  telinga: P(lewat(76, -304, 58, -350, 192, 'rapat'), SANTAI2, { miring: 6, toleh: -.2 }), dahi: P(lewat(86, -348, 55, -392, 222, 'tunjuk'), SANTAI2, { angguk: .1, miring: 3 }),
  kutip: P(ATAS('dua'), ATAS('dua'), { angguk: .05, miring: 3 }), sepuluh: P(ATAS('buka'), ATAS('buka'), { angguk: -.05 }), angkat: P(lewat(66, -270, 74, -326, 176, 'kepal'), SANTAI2, { bahuR: 4 }),
  tulisL: P(SANTAI2, lewat(66, -268, 92, -312, 150, 'cubit'), { toleh: -.3 }), bisik: P(lewat(78, -310, 60, -356, 206, 'rapat'), SANTAI2, { miring: 5, toleh: .15, condong: 3 }), sedekap: P(ke(0, -280, -96, 'rapat', .74, .96), ke(4, -272, -96, 'rapat', .74, .96), { angguk: .3 }),
  satukan: P(ke(12, -268, -80, 'kepal', .74, .92), ke(12, -268, -80, 'kepal', .74, .92), { angguk: .1 }),
};
// ---------- ekspresi (angka semua supaya bisa dicampur) ----------
// aY alis naik, aS alis sedih(+)/marah(-), aA alis kanan naik sendiri, buka kelopak, sipit pipi naik, J rahang, W lebar(+)/mancung(-), B membulat, sm senyum, gigi, mx mulut miring
const E0 = { aY: 0, aS: 0, aA: 0, buka: 1, sipit: 0, J: 0, W: 0, B: 0, sm: .35, mx: 0, gigi: 0, peluh: 0, pupil: 1 };
export const EKSPRESI = {
  senang: { sm: .75, sipit: .2, W: .25 }, netral: { sm: .12 }, girang: { buka: .8, sipit: .6, J: .42, W: .55, sm: 1, aY: 2 }, ngakak: { buka: .12, sipit: 1, J: .78, W: .6, sm: 1, aY: 3 },
  kaget: { buka: 1.32, aY: 5, J: .5, B: .55, sm: 0, pupil: .82 }, panik: { buka: 1.3, aY: 4, aS: 5, J: .45, W: .35, sm: -.5, peluh: 1, pupil: .74, gigi: .6 }, sedih: { buka: .8, aY: 1, aS: 6, sm: -.75, ly: .5 },
  lemas: { buka: .5, aS: 3.5, sm: -.45, W: -.1, ly: .5 }, licik: { buka: .68, sipit: .45, aS: -3, aA: 4, sm: .75, mx: 2.2, W: .15 }, bangga: { buka: .55, sipit: .5, aY: 2, sm: .95, W: .35 },
  mikir: { buka: .9, aA: 3.5, aS: -1, sm: -.05, mx: 1.6, W: -.2 }, meringis: { buka: .6, sipit: .6, aS: 4, aY: -1, J: .22, W: .8, sm: .05, gigi: 1, peluh: .6 }, sakit: { buka: .05, sipit: 1, aS: 4.5, aY: -2, J: .3, W: .75, sm: -.25, gigi: 1 },
  khusyuk: { buka: .05, aY: .5, aS: 1, sm: .35 }, teduh: { buka: .82, sipit: .25, aY: 1, sm: .6, W: .1 }, kesal: { buka: .75, aS: -5.5, aY: -2, sm: -.55, W: -.15 }, melongo: { buka: 1.22, aY: 4.5, J: .62, B: .45, sm: -.1, pupil: .88 },
};

// ---------- gerak: respons halus tanpa hentakan, sendi jauh menyusul sendi dekat ----------
const halus3 = (x) => x <= 0 ? 0 : 1 - Math.exp(-x) * (1 + x + x * x / 2 + x * x * x / 6);                          // mulai pelan, cepat, lalu mendarat pelan
const pegas = (tau, w, z) => { if (tau <= 0) return 0; const wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * tau) * (Math.cos(wd * tau) + z * w / wd * Math.sin(wd * tau)); };
const LAJU = {}; const laju = (w, tunda, lenting, ...n) => n.forEach(k => { LAJU[k] = [w, tunda, lenting]; });       // [kecepatan, keterlambatan, campuran lentingan]
laju(13, .02, 0, 'condong', 'pinggul', 'badan'); laju(17, 0, .25, 'bahuR', 'bahuL'); laju(19, 0, .18, 'R0', 'L0'); laju(20, .035, .22, 'R1', 'L1'); laju(22, .05, .12, 'R2', 'L2'); laju(20, .02, 0, 'R3', 'L3', 'R4', 'L4'); laju(17, 0, .2, 'toleh', 'angguk'); laju(13, .03, .15, 'miring'); laju(34, 0, .1, ...Object.keys(E0)); laju(60, 0, 0, 'lx', 'ly'); laju(14, 0, 0, 'GR', 'GL'); laju(26, .05, 0, 'VR', 'VL', 'DR', 'DL');
const LJ = [24, .06, .15];
function respons(u, [w, d, l]) { const a = halus3((u - d) * w); return l ? a * (1 - l) + l * pegas(u - d, w * .62, .5) : a; }
function rata(pose, expr, x = {}) {
  const p = POSE[pose], q = EKSPRESI[expr]; if (!p) throw new Error('pose ' + pose); if (!q) throw new Error('ekspresi ' + expr);
  const o = { condong: 0, pinggul: 0, badan: 0, bahuR: 0, bahuL: 0, toleh: 0, angguk: 0, miring: 0, lx: 0, ly: 0, ...E0, ...p.b, ...q, ...x }; if (p.b.lx !== undefined && x.lx === undefined) { o.lx = p.b.lx; o.ly = p.b.ly; }
  for (const s of ['R', 'L']) { const a = x[s] || p[s]; o[s + '0'] = a[0]; o[s + '1'] = a[1]; o[s + '2'] = a[2]; o[s + '3'] = a[4] ?? 1; o[s + '4'] = a[5] ?? 1; const wy = BH.y + Math.cos(a[0] * D) * L1 * (a[4] ?? 1) + Math.cos((a[0] + a[1]) * D) * L2 * (a[5] ?? 1); o['G' + s] = wy < -232 ? 1 : .12; { let h = a[0] + a[1] + a[2]; h = ((h + 180) % 360 + 360) % 360 - 180; o['V' + s] = a[6] ?? (h > -140 && h < 48 ? -1 : 1); } o['D' + s] = a[3] === 'depan' ? 1 : 0; JARI[a[3]].forEach((f, i) => f.forEach((v, j) => { o[`j${s}${i}${j}`] = v; })); delete o[s]; }
  return o;
}
const acakF = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
const memo = new WeakMap();
/**
 * Keadaan tokoh pada waktu t. ucap (opsional) = { J,W,B,P,F,T,Li,aktif, ketuk, kuat, frase, sejak, tarik } dari narasi:
 * bentuk bibir + ketukan tekanan kata (ketuk), nomor frasa, dan tarikan napas sebelum frasa.
 */
export function aktor(t, kunci, { ucap = null, energi = 0, acak = 0, diam = false } = {}) {
  let K = memo.get(kunci); if (!K) { let p = 'santai', e = 'senang'; K = kunci.map(k => { p = k[1] || p; e = k[2] || e; return [k[0], rata(p, e, k[3])]; }); memo.set(kunci, K); }
  const o = {}; for (const n in K[0][1]) { const r = n[0] === 'j' ? LJ : LAJU[n] || [18, 0, 0]; let v = K[0][1][n]; for (let i = 1; i < K.length; i++) { const d = K[i][1][n] - K[i - 1][1][n], u = t - K[i][0]; if (u <= 0) break; if (d) v += d * respons(u, r); } o[n] = v; }
  // ayunan lengan bawah yang besar lewat depan badan (memendek ke arah penonton), bukan menyapu ke samping
  for (const s of ['R', 'L']) for (let i = 1; i < K.length; i++) { const u = t - K[i][0]; if (u <= 0) break; if (u > 1) continue; const d = Math.abs(K[i][1][s + '1'] - K[i - 1][1][s + '1']), q = clamp(respons(u, LAJU.R1)); if (d > 60) o[s + '4'] *= 1 - .62 * clamp((d - 60) / 90) * 4 * q * (1 - q); }
  const a = acak * 7.3 + 1, q = diam ? 0 : 1, n1 = Math.sin(t * 1.55 + a), n2 = Math.sin(t * .83 + a * 2) * .6 + Math.sin(t * 1.37 + a) * .4, n3 = Math.sin(t * .47 + a * 3) * .7 + Math.sin(t * .91 + a * 5) * .3;
  // diam pun tetap hidup: napas, geser tumpuan, kepala tidak pernah beku
  o.napas = n1 * q; o.condong += n3 * .6 * q; o.pinggul += n3 * .7 * q; o.miring += n2 * .7 * q; o.toleh += n3 * .05 * q; o.angguk += n2 * .03 * q; o.bahuR -= n1 * .8 * q; o.bahuL -= n1 * .8 * q;
  for (const s of ['R', 'L']) { const g = o['G' + s], f = s === 'L' ? 2 : 0; o[s + '0'] += Math.sin(t * .9 + a + f) * .9 * q; o[s + '1'] += Math.sin(t * 1.1 + a + f) * (1 + g * 1.2) * q; o[s + '2'] += Math.sin(t * 1.4 + a * 2 + f) * (1.5 + g) * q; }
  if (energi) { const e = energi * q; o.angguk += Math.sin(t * 4.3 + a) * .06 * e; o.miring += Math.sin(t * 2.7 + a) * 1.8 * e; for (const s of ['R', 'L']) o[s + '1'] += Math.sin(t * 4.1 + a) * 4 * e * o['G' + s]; }
  // kedip tak beraturan
  let tb = 0, k = 0, kd = 1; const r = rng(91 + Math.round(acak * 57)); while (tb < t + 1 && k < 400) { tb += 1.6 + r() * 3; const dbl = r() < .18; for (const q2 of dbl ? [0, .26] : [0]) { const u = (t - tb - q2) / .17; if (u > 0 && u < 1) kd = Math.min(kd, u < .35 ? 1 - u / .35 : (u - .35) / .65); } k++; }
  o.kedip = Math.min(kd, ucap ? ucap.kedip : 1); o.P = o.F = o.T = o.Li = 0; o.bicara = 0;
  if (ucap) {
    const w = ucap.aktif, sm = clamp(o.sm, -.6, 1); for (const n of ['J', 'W', 'B']) o[n] = lerp(o[n], ucap[n] + (n === 'W' ? sm * .18 : 0), w); o.P = ucap.P * w; o.F = ucap.F * w; o.T = ucap.T * w; o.Li = ucap.Li * w; o.gigi *= 1 - w; o.mx *= 1 - w * .7; o.sm = lerp(o.sm, sm * .55, w); o.bicara = w;
    const b = ucap.ketuk, i = ucap.frase, h = halus3(ucap.sejak * 11), c = (n, m) => lerp(acakF(i - 1, n), acakF(i, n), h) * m;
    // kepala mengangguk di suku kata yang ditekan; sikap badan berganti halus tiap frasa; alis ikut kata kuat
    o.angguk += b * .3; o.condong += b * .9 + c(1, 1.3); o.miring += c(2, 1.7) + b * .6 * (i % 2 ? 1 : -1); o.toleh += c(3, .13); o.pinggul += c(4, 1); o.aY += Math.max(0, ucap.kuat) * 2.6; o.bahuR -= b * 1.2; o.bahuL -= b * 1.2;
    o.bahuR += ucap.tarik * 3; o.bahuL += ucap.tarik * 3; o.napas += ucap.tarik * 1.6; o.angguk -= ucap.tarik * .1;
    for (const s of ['R', 'L']) { const g = o['G' + s]; o[s + '0'] += -b * 3.5 * g; o[s + '1'] += -b * 10 * g - b * 1.5; o[s + '2'] += b * 3.5 * g; }
  }
  return o;
}
/** Langkah kaki dalam pandangan 3/4. fase = jumlah siklus; arah 1 = ke kanan. Lengan berayun berlawanan dengan kaki. */
export function langkah(A, fase, { arah = 1, panjang = 30, k = 1 } = {}) {
  const f2 = Math.PI * 2, s = Math.sin(fase * f2), lp = (o) => { const p = ((fase + o) % 1 + 1) % 1; if (p < .6) { const u = p / .6; return { x: lerp(panjang, -panjang, u) * arah * k, y: 0, r: (u < .14 ? -(1 - u / .14) * 18 : u > .72 ? (u - .72) / .28 * 30 : 0) * arah * k }; } const u = (p - .6) / .4, e = (1 - Math.cos(u * Math.PI)) / 2; return { x: lerp(-panjang, panjang, e) * arah * k, y: -Math.sin(u * Math.PI) * 11 * k, r: lerp(30, -18, e) * arah * k }; };
  A.kaki = [lp(0), lp(.5)]; A.fase = fase; A.jalanK = k; A.arahJalan = arah; const c2 = Math.cos(fase * f2 * 2); A.naik = (-c2 * 2.6 + 1) * k;
  const ay = Math.cos((fase + .06) * f2), dpn = arah; // kaki L (kiri layar) di depan saat cos=1 → lengan L ke belakang
  const bebas = (v) => k * (1 - smoothK((v - .2) / .6)), kL = bebas(A.GL), kR = bebas(A.GR); // tangan yang sedang berisyarat tidak ikut berayun
  const L_ = -ay * (ay < 0 ? 4 : 17) * k, R_ = ay * (ay < 0 ? 20 : 11) * k;
  // maju: tangan dekat berhenti di depan paha; mundur: tangan jauh tersembunyi di balik badan
  A.L0 = lerp(A.L0, 5 - L_ * dpn, kL); A.L1 = lerp(A.L1, -(12 + Math.max(0, L_) * .8) * dpn, kL); A.R0 = lerp(A.R0, 5 + R_ * dpn, kR); A.R1 = lerp(A.R1, (9 + Math.max(0, R_) * 1.1) * dpn, kR);
  A.condong += (1.2 * arah + Math.sin(fase * f2) * .8) * k; A.pinggul += s * 1 * k; A.angguk += c2 * .05 * k; A.miring += -s * 1.2 * k; A.bahuR += -s * 1.5 * k; A.bahuL += s * 1.5 * k; return A;
}

// ---------- alat gambar ----------
let C = DASAR;
const garis = (g, lw = LW, c = GARIS) => { g.lineWidth = lw; g.strokeStyle = c; g.lineJoin = g.lineCap = 'round'; g.stroke(); };
const isi = (g, c) => { g.fillStyle = c; g.fill(); };
const jalur = (g, p, tutup = true) => { g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) { const a = p[i]; a.length === 2 ? g.lineTo(...a) : a.length === 4 ? g.quadraticCurveTo(...a) : g.bezierCurveTo(...a); } tutup && g.closePath(); };
function mulus(g, p, tutup = true, k = 1) { // kurva halus lewat semua titik
  const n = p.length; g.beginPath(); g.moveTo(...p[0]); for (let i = 0; i < (tutup ? n : n - 1); i++) { const a = tutup ? p[(i - 1 + n) % n] : p[Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = tutup ? p[(i + 2) % n] : p[Math.min(n - 1, i + 2)], t = k / 6; g.bezierCurveTo(b[0] + (c[0] - a[0]) * t, b[1] + (c[1] - a[1]) * t, c[0] - (d[0] - b[0]) * t, c[1] - (d[1] - b[1]) * t, c[0], c[1]); } tutup && g.closePath();
}
const elips = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(.01, a), Math.max(.01, b), r, 0, Math.PI * 2); };

// ---------- lengan ----------
function tulang(A, s) { // posisi sendi lengan di kerangka dada
  const k = s === 'R' ? 1 : -1, c = Math.cos(A.badan * .95), bx = BH.x * C.lebar * k * lerp(1, c, .9) - A.badan * 2, by = BH.y - A['bahu' + s], t0 = A[s + '0'] * D, t1 = t0 + A[s + '1'] * D, t2 = t1 + A[s + '2'] * D, a1 = L1 * A[s + '3'], b1 = L2 * A[s + '4'];
  const E = [bx + Math.sin(t0) * a1 * k, by + Math.cos(t0) * a1]; return { k, bx, by, t0, t1, t2, E, W: [E[0] + Math.sin(t1) * b1 * k, E[1] + Math.cos(t1) * b1] };
}
function tangan(g, A, s, prop, sambung) { // asal = pergelangan, +x arah lengan
  const F = [0, 1, 2, 3, 4].map(i => [0, 1, 2, 3].map(j => A[`j${s}${i}${j}`])), lb = [5.8, 6.1, 5.8, 5, 6.2], pk = [[12.5, -4.6], [13.4, -1.2], [12.8, 2.4], [11, 5.4], [3.5, -4.4]];
  const jari = (i, w, c) => { const f = F[i]; g.beginPath(); g.moveTo(...pk[i]); g.lineTo(f[0], f[1]); g.lineTo(f[2], f[3]); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
  const telapak = () => mulus(g, [[-3, -5.9], [3, -6.6], [9, -7.6], [14, -6.2], [15.6, -1], [14.4, 5], [10, 8], [3, 6.8], [-3, 5.9]], true, .9);
  const T_ = (d) => { telapak(); if (d) { g.strokeStyle = GARIS; g.lineWidth = LW * 2; g.lineJoin = 'round'; g.stroke(); } isi(g, d ? GARIS : C.kulit); };
  const sendi = (d) => { elips(g, 0, 0, 6.1, 6.1); if (d) garis(g, LW * 2); isi(g, d ? GARIS : C.kulit); };
  if (prop) { sendi(1); T_(1); sambung(); sendi(0); T_(0); prop(g); for (const i of [0, 1, 2, 3, 4]) { jari(i, lb[i] + LW * 2, GARIS); jari(i, lb[i], C.kulit); } }
  else { const ur = [3, 2, 1, 0, 4]; sendi(1); T_(1); for (const i of ur) jari(i, lb[i] + LW * 2, GARIS); sambung(); sendi(0); T_(0); for (const i of ur) jari(i, lb[i], C.kulit); }
  g.beginPath(); for (let i = 0; i < 3; i++) { const a = F[i], b = F[i + 1], u = .86; g.moveTo((pk[i][0] + pk[i + 1][0]) / 2, (pk[i][1] + pk[i + 1][1]) / 2); g.lineTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); if (Math.hypot(a[2] - b[2], a[3] - b[3]) < 7) g.lineTo(lerp(a[0] + b[0], a[2] + b[2], u) / 2, lerp(a[1] + b[1], a[3] + b[3], u) / 2); } garis(g, 1.3, C.kulitG); // sela jari
  if (A['D' + s] > .4) { elips(g, 13, -4.6, 6.9, 6.7); isi(g, C.kulit); garis(g, LW); elips(g, 12.2, -4.2, 4.3, 4.1); isi(g, '#FBDCC6'); g.beginPath(); g.arc(13, -4.6, 5, -.75, .75); garis(g, 1.2, 'rgba(184,112,79,.6)'); } // ujung telunjuk ke arah penonton
  g.beginPath(); g.moveTo(1, 4.6); g.quadraticCurveTo(7, 6.8, 11.4, 5.2); garis(g, 1.1, 'rgba(184,112,79,.55)');
}
// Lengan dua ruas: lengan atas → lengan bawah di depannya → manset → tangan. Siku selalu membulat, jadi lipatan sekecil apa pun tetap utuh.
function lengan(g, A, s, o) {
  const { k, bx, by, t0, t1, t2, E, W } = tulang(A, s), kaus = C.lengan === 'kaus', gk = C.mudaan ? .94 : 1, r0 = 15 * gk, r1 = 12.8 * gk, luar = -k, garisL = (lw = LW * 2) => garis(g, lw);
  const u = [Math.sin(t0) * k, Math.cos(t0)], f = [Math.sin(t1) * k, Math.cos(t1)], nu = [-u[1], u[0]], nf = [-f[1], f[0]], a1 = Math.hypot(E[0] - bx, E[1] - by), b1 = Math.max(12, Math.hypot(W[0] - E[0], W[1] - E[1]));
  const pu = (t, r) => [bx + u[0] * t + nu[0] * r, by + u[1] * t + nu[1] * r], pf = (t, r) => [E[0] + f[0] * t + nf[0] * r, E[1] + f[1] * t + nf[1] * r];   // t = jarak dari pangkal ruas, r = jarak ke samping
  const kanan = (n) => n[0] > 0 ? 1 : -1, tek = clamp((Math.abs(A[s + '1']) - 14) / 70);
  const atas = (ra, rb, ujung) => { // ruas atas: bahu menyatu dengan badan (tanpa garis di sendi bahu)
    const naik = clamp(t0 / D / 90, 0, 1.4), aL = Math.atan2(nu[1] * luar, nu[0] * luar), aP = k > 0 ? -Math.PI / 2 - .1 : -Math.PI / 2 + .1, rt = (t) => lerp(ra, rb, t / a1); let dA = aL - aP; while (dA > Math.PI) dA -= Math.PI * 2; while (dA < -Math.PI) dA += Math.PI * 2;
    g.beginPath(); if (dA * k > 0) g.arc(bx, by, ra, aP, aL, k < 0); else g.moveTo(...pu(0, ra * luar)); g.lineTo(...pu(ujung, rt(ujung) * luar));
    if (ujung >= a1) g.arc(E[0], E[1], rb, aL, aL + Math.PI, k < 0); else g.moveTo(...pu(ujung, -rt(ujung) * luar)); { const q = a1 * lerp(.62, 0, clamp(naik)), e = .85 * clamp((naik - .7) / .4); g.lineTo(...pu(q, -rt(q) * luar)); if (e > 0) { const z = aL + Math.PI; g.lineTo(...pu(0, -ra * luar)); g.arc(bx, by, ra, z, z + e * k, k < 0); } } garisL(); // ketiak ikut bergaris saat lengan terangkat
    const isiU = () => { g.beginPath(); g.moveTo(...pu(0, ra * luar)); g.lineTo(...pu(ujung, rt(ujung) * luar)); if (ujung >= a1) g.arc(E[0], E[1], rb, aL, aL + Math.PI, k < 0); else g.lineTo(...pu(ujung, -rt(ujung) * luar)); g.lineTo(...pu(0, -ra * luar)); g.closePath(); }; return isiU;
  };
  const strip = (p, a, b, r, lw, c, al) => { const d = Math.sign(r), i = r - d * lw / 2, u = r + d * (lw / 2 + 6), L = Math.min(14, (b - a) * .45); g.globalAlpha = al; g.beginPath(); g.moveTo(...p(a, u)); g.quadraticCurveTo(...p(a + L * .25, i + d * 1.5), ...p(a + L, i)); g.lineTo(...p(b, i)); g.lineTo(...p(b, u)); g.closePath(); isi(g, c); g.globalAlpha = 1; };
  const rk = (v) => (v < .3 ? lerp(10.9, 11, v / .3) : lerp(11, 6.3, Math.pow((v - .3) / .7, .9))) * gk; // lengan bawah berisi dekat siku, ramping di pergelangan
  const sisiKulit = (a, dua) => { const N = 8; g.beginPath(); for (let i = 0; i <= N; i++) { const t = lerp(a, b1, i / N), q = pf(t, rk(t / b1)); i ? g.lineTo(...q) : g.moveTo(...q); } for (let i = N; i >= 0; i--) { const t = lerp(a, b1, i / N), q = pf(t, -rk(t / b1)); i === N && dua ? g.moveTo(...q) : g.lineTo(...q); } if (!dua) g.closePath(); };
  const kulit = (a) => { sisiKulit(a, true); garisL(); sisiKulit(a, false); isi(g, C.kulit); g.save(); sisiKulit(a, false); g.clip(); strip(pf, a, b1, 7.5 * kanan(nf), 8, C.kulitD, .5); g.restore(); };
  let mansetT = 0;
  g.save();
  if (kaus) {
    const iu = atas(11.6 * gk, 10.9 * gk, a1), dl = -Math.sign(A[s + '1']) * k; sisiKulit(0, true); garisL(); iu(); isi(g, C.kulit); g.save(); iu(); g.clip(); strip(pu, 0, a1 + 8, 7.5 * kanan(nu), 8, C.kulitD, .5); g.restore(); elips(g, E[0], E[1], 10.7 * gk, 10.7 * gk); isi(g, C.kulit); sisiKulit(0, false); isi(g, C.kulit); g.save(); sisiKulit(0, false); g.clip(); strip(pf, tek > .25 ? 0 : -14, b1, 7.5 * kanan(nf), 8, C.kulitD, .5); g.restore();
    if (tek > .25) { g.beginPath(); for (let i = 0; i <= 6; i++) { const t = lerp(5, b1, i / 6), q = pf(t, rk(t / b1) * dl); i ? g.lineTo(...q) : g.moveTo(...q); } garis(g, LW); }
    const uj = a1 * .66, is = atas(r0, r1 * 1.12, uj); is(); isi(g, C.baju); elips(g, bx, by, r0, r0); isi(g, C.baju); g.save(); is(); g.clip(); strip(pu, a1 * .1, uj, (r0 - 4) * kanan(nu), 10, C.bajuD, .75); g.restore();
    const ra = r1 * 1.12 + 1.6, c = [pu(uj - 6, ra), pu(uj, ra + .4), pu(uj, -ra - .4), pu(uj - 6, -ra)], m = pu(uj + 2.2, 0); jalur(g, [c[0], c[1], [...m, ...c[2]], c[3]]); isi(g, C.manset); garis(g);
  } else {
    const iu = atas(r0, r1, a1); iu(); isi(g, C.baju); elips(g, bx, by, r0, r0); isi(g, C.baju);
    g.save(); iu(); g.clip(); strip(pu, a1 * .12, a1 + 14, (r0 - 4) * kanan(nu), 10, C.bajuD, .7); g.globalAlpha = .9; g.beginPath(); g.moveTo(...pu(a1 * .2, -(r0 - 5.5) * kanan(nu))); g.lineTo(...pu(a1 * .78, -(r1 - 5) * kanan(nu))); garis(g, 2.6, C.bajuL); g.globalAlpha = .6; { const d = -luar; g.beginPath(); g.moveTo(...pu(a1 * .5, r0 * d)); g.quadraticCurveTo(...pu(a1 * .46, 4 * d), ...pu(a1 * .28, -3 * d)); garis(g, 1.6, C.garisB); } g.globalAlpha = 1; g.restore();
    // lengan baju melewati siku, lalu digulung jadi manset
    const lf = clamp(b1 * .26, 6, 13), cw = 7.6, c1 = lf + cw, rf = r1 - .2, badanF = () => jalur(g, [pf(-1, rf), pf(lf + 1, rf), pf(lf + 1, -rf), pf(-1, -rf)]); mansetT = c1; kulit(c1 - 3);
    g.beginPath(); g.moveTo(...pf(0, rf)); g.lineTo(...pf(lf, rf)); g.moveTo(...pf(0, -rf)); g.lineTo(...pf(lf, -rf)); garisL(); elips(g, E[0], E[1], r1 - .3, r1 - .3); isi(g, C.baju); badanF(); isi(g, C.baju);
    g.save(); g.beginPath(); { const q = [pf(0, rf), pf(lf + 1, rf), pf(lf + 1, -rf), pf(0, -rf)]; g.moveTo(...q[0]); for (const z of q.slice(1)) g.lineTo(...z); g.closePath(); g.moveTo(E[0] + r1, E[1]); g.arc(E[0], E[1], r1 - .3, 0, Math.PI * 2); } g.clip(); strip(pf, 0, lf + 2, (rf - 3.5) * kanan(nf), 8, C.bajuD, .7); g.restore();
    // kerutan memancar dari lipatan siku
    if (tek > .05) { const dl = -Math.sign(A[s + '1']) * k, ix = pf(1.5, rf * .94 * dl); g.globalAlpha = .3 + .6 * tek; for (const [w, l] of [[-.62, 9], [-.05, 11], [.5, 8]]) { const a = Math.atan2(E[1] - ix[1], E[0] - ix[0]) + w * k * dl; g.beginPath(); g.moveTo(ix[0] + Math.cos(a) * 2, ix[1] + Math.sin(a) * 2); g.quadraticCurveTo(ix[0] + Math.cos(a + .12) * l * .6, ix[1] + Math.sin(a + .12) * l * .6, ix[0] + Math.cos(a) * l, ix[1] + Math.sin(a) * l); garis(g, 1.5, C.garisB); } g.globalAlpha = 1; }
    // tepi lengan bawah yang menumpuk di atas lengan atas
    { const dl = -Math.sign(A[s + '1']) * k; if (tek > .05) { g.beginPath(); g.moveTo(...pf(2, rf * dl)); g.lineTo(...pf(lf, rf * dl)); garis(g, LW); } }
    const ra = rf + 1.5, rb_ = rf + 2.4, m = pf(c1 + 3, 0), m2 = pf(lf + 2, 0); jalur(g, [pf(lf, ra), pf(c1, rb_), [...m, ...pf(c1, -rb_)], pf(lf, -ra), [...m2, ...pf(lf, ra)]]); isi(g, C.manset); garis(g); g.globalAlpha = .55; g.beginPath(); g.moveTo(...pf(lf + 4, ra)); g.quadraticCurveTo(...pf(lf + 6.5, 0), ...pf(lf + 4, -ra)); garis(g, 1.2, C.bajuD); g.globalAlpha = 1;
  }
  // tangan: garis tepinya dulu, lalu kulit pergelangan menutup sambungan, lalu isi tangan
  const arah = Math.atan2(Math.cos(t2), Math.sin(t2) * k), vb = clamp(A['V' + s], -1, 1), cer = (k > 0 ? 1 : -1) * (vb < 0 ? -1 : 1) * Math.max(.7, Math.abs(vb)) * (o.balikTangan?.[s] ? -1 : 1), dekat = 1 + .16 * clamp((.9 - A[s + '4']) / .45), mT = g.getTransform();
  const sambung = () => { g.save(); g.setTransform(mT); const a = Math.min(b1 - 2, mansetT + 4); sisiKulit(a, false); isi(g, C.kulit); g.save(); sisiKulit(a, false); g.clip(); strip(pf, a, b1, 7.5 * kanan(nf), 8, C.kulitD, .5); g.restore(); g.restore(); };
  g.save(); g.translate(W[0], W[1]); g.rotate(arah); g.scale(dekat, cer * dekat); tangan(g, A, s, o['prop' + s] && ((h) => { h.save(); h.scale(1 / dekat, 1 / (cer * dekat)); o['prop' + s](h, arah); h.restore(); }), sambung); const m = g.getTransform(); g.restore();
  // jam tangan hitam di pergelangan kiri layar (seperti logo)
  if (C.jam && s === 'L') { const t = Math.max(b1 - 5, mansetT + 5), q = pf(t, 0), r = rk(Math.min(1, t / b1)); g.save(); g.translate(...q); g.rotate(Math.atan2(nf[1], nf[0])); jalur(g, [[-r - 1, -3.6], [r + 1, -3.6], [r + 1, 3.6], [-r - 1, 3.6]]); isi(g, '#23222A'); garis(g, 1.8); elips(g, 0, 0, 6.2, 6.2); isi(g, '#2C2B34'); garis(g, 2); elips(g, 0, 0, 3.9, 3.9); isi(g, '#56616E'); g.beginPath(); g.moveTo(0, -2.6); g.lineTo(0, 0); g.lineTo(2, 1); garis(g, 1, '#F3F7FB'); g.restore(); }
  g.restore(); return { x: m.e, y: m.f, a: arah, m };
}

// ---------- sarung & kaki ----------
function petaSarung(A) { // u -1..1 (kiri-kanan), v 0..1 (pinggang-ujung)
  const K = A.kaki, c = lerp(1, Math.cos(A.badan * .95), .55), hp = A.pinggul, kiri = K ? Math.min(K[0].x, K[1].x) : 0, kanan = K ? Math.max(K[0].x, K[1].x) : 0, ar = A.arahJalan || 1, jk = A.jalanK || 0;
  return (u, v) => { const e = v * v * (3 - 2 * v), at = 36.5 * C.lebar * c * u + hp, lt = 41 * C.lebar * c * u + hp * .5, bw = (36.5 * C.lebar * c) * u + (u < 0 ? kiri * -u : kanan * u) * .62 - ar * jk * 2.5, x = v < .32 ? lerp(at, lt, v / .32) : lerp(lt, bw, smoothK((v - .32) / .68)); return [x + Math.sin(v * 4 + u * 2.4 + (A.fase || 0) * 12.566) * jk * 1.3 * v, lerp(yk(-206) + C.pendek, -17 - u * u * 3 - (K ? 1.5 : 0), v) + 4.5 * (1 - u * u) * v]; };
}
const smoothK = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
function kakiGambar(g, A, o) {
  const K = A.kaki, yw = A.badan * .95 + (A.kaki ? .25 * (A.arahJalan || 1) : 0), daftar = [[-15, K?.[0], -1, 0], [15, K?.[1], 1, 1]]; if (K) daftar.reverse(); // saat jalan, kaki jauh digambar dulu
  for (const [bx, k, sx, i] of daftar) {
    const a = yw + sx * lerp(.34, .1, clamp(Math.abs(A.badan))), px = bx * C.lebar * lerp(1, .5, clamp(Math.abs(A.badan))) + (k?.x || 0) + A.pinggul * .25, py = (k?.y || 0) - (K && i === 1 ? 3 : 0), dx = Math.sin(a), dy = Math.cos(a) * .44, tl = o.telanjang === true || (Array.isArray(o.telanjang) && o.telanjang[i]);
    g.save(); g.translate(px, py); g.rotate((k?.r || 0) * D * .8); g.translate(0, -7);
    // betis
    g.beginPath(); g.moveTo(-dx * 2, -32); g.lineTo(0, -3); g.lineWidth = 13 + LW * 2; g.lineCap = 'round'; g.strokeStyle = GARIS; g.stroke(); g.lineWidth = 13; g.strokeStyle = C.kulitD; g.stroke();
    const P_ = (l, w) => [dx * l - Math.cos(a) * w * .98, dy * l + Math.sin(a) * w * .44 + 0], tapak = (e, tb) => [P_(-8 - e, 0), P_(-5 - e, -6.5 - e), P_(8, -7.2 - e), P_(20, -9.4 - e), P_(27 + e, -6.6 - e), P_(29.5 + e, 0), P_(27 + e, 6.6 + e), P_(20, 9.4 + e), P_(8, 7.2 + e), P_(-5 - e, 6.5 + e)].map(([x, y]) => [x, y + tb]);
    if (!tl) { mulus(g, tapak(2, 4.4), true, 1); isi(g, C.sandal); garis(g, LW); mulus(g, tapak(1.4, 1.8), true, 1); isi(g, C.sandalL); garis(g, 1.2, 'rgba(27,22,32,.55)'); }
    mulus(g, tapak(-.6, 0), true, 1); isi(g, C.kulit); garis(g, LW); elips(g, 0, -4, 6.6, 5.6); isi(g, C.kulit);
    { const Q = [[24, -5.6, 2.9], [26.4, -2, 2.6], [26.6, 1.3, 2.4], [25.4, 4.2, 2.2], [23, 6.6, 2]]; for (const [l, w0, r] of Q) { const [x, y] = P_(l, w0 * (sx > 0 ? 1 : -1)); elips(g, x, y - .6, r * 1.15, r); isi(g, C.kulit); garis(g, 1, 'rgba(120,62,40,.8)'); } }
    if (!tl) { const a1 = P_(20, -2.5 * sx), b1 = P_(4, -8), b2 = P_(4, 8); g.beginPath(); g.moveTo(b1[0], b1[1]); g.quadraticCurveTo(...P_(14, -6).map((v, j) => v - (j ? 5 : 0)), a1[0], a1[1] - 1); g.quadraticCurveTo(...P_(14, 6).map((v, j) => v - (j ? 5 : 0)), b2[0], b2[1]); garis(g, 6); garis(g, 3.2, C.sandal); }
    g.restore();
  }
}
function sarung(g, A) {
  const f = petaSarung(A), b = []; for (let i = 0; i <= 14; i++) b.push(f(-1, i / 14)); for (let i = 1; i <= 16; i++) b.push(f(-1 + i / 8, 1)); for (let i = 13; i >= 0; i--) b.push(f(1, i / 14)); const bentuk = () => { g.beginPath(); b.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); };
  bentuk(); isi(g, C.sarung); garis(g, LW * 1.1); g.save(); bentuk(); g.clip(); const tl = A.badan * .3 + A.toleh * .03;
  const pita = (u0, u1, c) => { g.beginPath(); for (let i = 0; i <= 12; i++) { const p = f(u0, i / 12); i ? g.lineTo(...p) : g.moveTo(...p); } for (let i = 12; i >= 0; i--) g.lineTo(...f(u1, i / 12)); g.closePath(); isi(g, c); }, baris = (v0, v1, c) => { g.beginPath(); for (let i = 0; i <= 10; i++) { const p = f(-1 + i / 5, v0); i ? g.lineTo(...p) : g.moveTo(...p); } for (let i = 10; i >= 0; i--) g.lineTo(...f(-1 + i / 5, v1)); g.closePath(); isi(g, c); };
  g.globalAlpha = .9; for (const u of [-1.3, -.93, -.56, -.19, .18, .55, .92]) { pita(u + tl, u + tl + .12, C.kotak); pita(u + tl + .045, u + tl + .075, C.kotakL); } g.globalAlpha = .75; for (let v = .13; v < 1; v += .136) { baris(v, v + .03, C.kotak); baris(v + .011, v + .018, C.kotakL); } g.globalAlpha = 1;
  // wiru depan & bayangan kain
  const w = .24 + tl; g.globalAlpha = .5; pita(.58, 1.02, C.sarungD); g.globalAlpha = .6; pita(w, w + .13, C.sarungD); g.globalAlpha = .28; pita(-.62 + tl, -.5 + tl, C.sarungD); pita(-.05 + tl, .03 + tl, C.sarungD); g.globalAlpha = .16; pita(-.95, -.78, '#fff'); pita(w - .14, w - .05, '#fff'); g.globalAlpha = .45; baris(0, .15, '#2A0614'); g.globalAlpha = .25; baris(.965, 1, '#2A0614'); g.globalAlpha = 1; g.restore();
  g.beginPath(); for (let i = 1; i <= 12; i++) { const p = f(w - .02 * i / 12, i / 12); i > 1 ? g.lineTo(...p) : g.moveTo(...p); } garis(g, 1.8, 'rgba(38,6,16,.75)'); bentuk(); garis(g, LW * 1.1);
}

// ---------- badan ----------
function badan(g, A, ch, pv) {
  const th = A.badan * .95, c = lerp(1, Math.cos(th), .9), zx = Math.sin(th), L = C.lebar, n = A.napas * .7, bR = A.bahuR, bL = A.bahuL, dp = (z) => z * zx; // dp: geser titik depan dada saat badan berputar
  // leher
  const lh = [ch(-10.5 + dp(1), LEHER + 9), ch(-10 + dp(2) + A.toleh * 2, LEHER - 22), ch(10 + dp(2) + A.toleh * 2, LEHER - 22), ch(10.5 + dp(1), LEHER + 9)]; jalur(g, lh); isi(g, C.kulit); g.save(); g.clip(); const sh = ch(A.toleh * 5 + dp(4), LEHER - 9); elips(g, sh[0], sh[1], 17, 13); isi(g, C.kulitD); g.restore(); g.beginPath(); g.moveTo(...lh[0]); g.lineTo(...lh[1]); g.moveTo(...lh[2]); g.lineTo(...lh[3]); garis(g);
  const S = (x, y) => ch(x * L * c, y), B = (x, y) => pv(x * L * c, y);
  const bentuk = (buka = false) => { const p = [S(-10.5, LEHER - 5), S(-24, -347.5 - bL * .7), S(-43, -341.5 - bL), S(-51 - n * .4, -318 - bL * .5), S(-45.5 - n, -290), S(-40.5 - n * .6, -262), B(-38, -236), B(-40.5, -206), B(-41.5, -187), B(-20, -184.5), B(0, -183.5), B(20, -184.5), B(41.5, -187), B(40.5, -206), B(38, -236), S(40.5 + n * .6, -262), S(45.5 + n, -290), S(51 + n * .4, -318 - bR * .5), S(43, -341.5 - bR), S(24, -347.5 - bR * .7), S(10.5, LEHER - 5)]; mulus(g, p, !buka, .95); };
  bentuk(); isi(g, C.baju); g.save(); bentuk(); g.clip();
  const X = (x, y, z = 13) => ch(x * L * c + dp(z), y), Y = (x, y, z = 13) => pv(x * L * c + dp(z), y);
  g.globalAlpha = .7; mulus(g, [X(27, -352, 4), X(21, -300, 6), X(25, -262, 6), Y(20, -225, 4), Y(25, -180, 4), B(60, -180), S(70, -352)], true, .8); isi(g, C.bajuD); g.globalAlpha = .8;
  g.beginPath(); g.moveTo(...S(-36, -322)); g.quadraticCurveTo(...S(-37, -290), ...S(-33, -262)); garis(g, 3, C.bajuL); g.globalAlpha = 1;
  // lipatan kain: ketiak, pinggang, dan sisi yang tertekuk
  const lk = clamp(Math.abs(A.condong) / 8), F = (a, b, d, al = .7, w = 1.6) => { g.globalAlpha = al; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...b, ...d); garis(g, w, C.garisB); g.globalAlpha = 1; };
  for (const s of [-1, 1]) { F(S(s * 43, -303), S(s * 33, -298), S(s * 27, -287)); F(S(s * 42, -296), S(s * 35, -289), S(s * 32, -278), .45); const t = A.condong * s > 0 ? lk : 0; F(B(s * 38, -232), B(s * 27, -229), B(s * 17, -233), .4 + .5 * t); if (t > .15) F(S(s * 39, -246), S(s * 28, -241), S(s * 20, -244), t * .8); F(B(s * 40, -201), B(s * 31, -206), B(s * 26, -214), .4); }
  g.restore();
  if (C.lengan === 'gulung') {
    g.beginPath(); g.moveTo(...X(0, LEHER + 20)); g.quadraticCurveTo(...X(0, -270), ...Y(0, -184)); garis(g, 1.8, C.garisB); g.beginPath(); g.moveTo(...X(6.5, LEHER + 22)); g.quadraticCurveTo(...X(6.5, -270), ...Y(6.5, -184)); g.globalAlpha = .45; garis(g, 1.2, C.garisB); g.globalAlpha = 1;
    for (const y of [-316, -288, -260, -232, -205]) { const p = y > -240 ? Y(3.2, y) : X(3.2, y); elips(g, ...p, 1.9, 1.9); isi(g, C.kancing); garis(g, .8, C.garisB); }
    // kerah kemeja
    jalur(g, [X(-10, LEHER - 9, 4), X(-9, LEHER + 1, 6), X(0, LEHER + 18), X(9, LEHER + 1, 6), X(10, LEHER - 9, 4)]); isi(g, C.kulit); g.save(); g.clip(); jalur(g, [X(-14, LEHER - 12, 6), X(-11, LEHER + 1, 6), X(-2, LEHER + 6), X(12, LEHER - 3, 6), X(13, LEHER - 12, 6)]); isi(g, C.kulitD); g.restore();
    for (const s of [-1, 1]) { jalur(g, [X(s * 11, LEHER - 11, 2), X(s * .6, LEHER + 17), X(s * 10.5, LEHER + 25), X(s * 19.5, LEHER + 3, 6), X(s * 16, LEHER - 6, 2)]); isi(g, C.bajuL); garis(g, 2); const p = X(s * 10.8, LEHER + 20.5); elips(g, ...p, 1.1, 1.1); isi(g, C.kancing); }
  } else { jalur(g, [X(-10, LEHER - 10, 4), X(-12.5, LEHER + 1, 7), X(12.5, LEHER + 1, 7), X(10, LEHER - 10, 4)]); isi(g, C.kulitD); const p = X(0, LEHER + 2, 8); g.save(); g.translate(...p); g.beginPath(); g.ellipse(0, -3, 13.5, 9.5, 0, 0, Math.PI); isi(g, C.kulit); g.beginPath(); g.ellipse(0, -3, 14.5, 11, 0, .12, Math.PI - .12); garis(g, 5.4); garis(g, 2.6, C.manset); g.restore(); }
  if (C.saku) { const a = X(13.5, -306), b = X(33, -306), d = X(32.5, -284), e = X(23.2, -280), f = X(13.8, -284), q = X(28, -312), q2 = X(27, -296); g.beginPath(); g.moveTo(...q); g.lineTo(...q2); garis(g, 5); garis(g, 2.7, C.pulpen); jalur(g, [a, b, d, e, f]); isi(g, C.baju); garis(g, 1.7, C.garisB); g.beginPath(); g.moveTo(...X(13.6, -301.5)); g.lineTo(...X(33, -301.5)); garis(g, 1.3, C.garisB); }
  bentuk(true); garis(g, LW * 1.1);
}

// ---------- kepala (titik 3D → layar) ----------
function kepala(g, A, o) {
  const T = clamp(A.toleh + A.badan * .55, -1.15, 1.15), th = T * .62, ph = clamp(A.angguk, -1, 1) * .34, ct = Math.cos(th), st = Math.sin(th), cp = Math.cos(ph), sp = Math.sin(ph), muda = C.mudaan;
  const pr = (x, y, z) => { const x1 = x * ct + z * st, z1 = -x * st + z * ct; return [x1, PK + y * cp + z1 * sp]; }, J = clamp(A.J, 0, 1), jw = J * 6, dek = (s) => s * T < 0 ? 1 : 0; // dek: sisi yang mendekat ke penonton
  const zS = (s, jauh, dekat) => T === 0 ? 0 : dek(s) ? dekat : jauh, pj = muda ? .94 : 1;
  // tengkorak/rambut belakang
  { const p = pr(0, -14, -3); elips(g, p[0], p[1], 27.6, 27); isi(g, C.rambut); garis(g, LW); }
  const telinga = (s) => { const p = pr(s * 29.4, 1, s * T > 0 ? -3 - 16 * clamp(s * T * 1.4) : -3), v = clamp(1 - s * T * .5, .35, 1.25); g.save(); g.translate(...p); g.rotate(s * .14); mulus(g, [[0, -9], [s * 5.2 * v, -7.4], [s * 6.2 * v, -1], [s * 3.6 * v, 5.4], [0, 8.6], [-s * 3, 4], [-s * 3, -5]], true, 1); isi(g, C.kulit); garis(g, LW * .95); g.beginPath(); g.moveTo(s * .6, -5); g.quadraticCurveTo(s * 4.6 * v, -4.6, s * 3 * v, 1); g.quadraticCurveTo(s * 1.2, 3, s * 1.4, 4.6); garis(g, 1.3, C.kulitG); g.restore(); };
  const sDekat = T < 0 ? 1 : -1; telinga(-sDekat);
  // wajah
  const t3 = []; for (const [x, y, zj, zd] of [[17, -42, 14, 8], [26.4, -33, 8, 1], [28.2, -14, 9, 2], [28.8, 0, 11, 2], [28.2, 10 + jw * .2, 11, 3], [23.6, 20 + jw * .7, 14, 8], [12.6 + Math.max(0, sp) * 9, 26.6 + jw * .95 - Math.max(0, sp) * 3, 19, 18]]) t3.push([x, y, zj, zd]);
  const wajah = [...t3.map(([x, y, a, b]) => pr(-x, y, zS(-1, a, b))), pr(0, 28.9 + jw - Math.max(0, sp) * 11, 20), ...t3.reverse().map(([x, y, a, b]) => pr(x, y, zS(1, a, b)))], bentuk = () => mulus(g, wajah, true, .95);
  bentuk(); isi(g, C.kulit); g.save(); bentuk(); g.clip();
  { const s = 1; g.beginPath(); const a = pr(17, -34, 20), b = pr(19, -8, 18), c = pr(15, 12, 20), d = pr(5, 36 + jw, 18); g.moveTo(...a); g.quadraticCurveTo(...b, ...c); g.quadraticCurveTo(...pr(11, 26 + jw, 18), ...d); g.lineTo(60, PK + 60); g.lineTo(60, PK - 60); g.closePath(); g.globalAlpha = .42; isi(g, C.kulitD); g.globalAlpha = .5; const q = pr(0, -33, 16); elips(g, q[0], q[1] - 2, 34, 9); isi(g, C.kulitD); g.globalAlpha = 1; }
  // janggut tipis di dagu, bergerak bersama rahang
  if (C.janggut) { const p = pr(0, 26.5 + jw, 21); g.globalAlpha = .82; mulus(g, [[p[0] - 9, p[1] + 1], [p[0] - 5.5, p[1] - 3.6], [p[0], p[1] - 4.8], [p[0] + 5.5, p[1] - 3.6], [p[0] + 9, p[1] + 1], [p[0] + 6, p[1] + 7], [p[0] - 6, p[1] + 7]], true, .9); isi(g, '#3B3233'); g.globalAlpha = .35; const k = pr(0, 11.2, 27); g.globalAlpha = 1; void k; }
  g.restore();
  if (C.bintik) for (const s of [-1, 1]) for (const [a, b] of [[15, 8], [18.5, 10], [22, 8]]) { const q = pr(s * a, b, 20); elips(g, ...q, .9, .9); isi(g, 'rgba(150,76,40,.65)'); }
  bentuk(); garis(g, LW * 1.05);
  // mata
  const buka = clamp(A.buka, 0, 1.4) * A.kedip * (1 - clamp(A.bicara * .0)), my = -5.2; for (const s of [-1, 1]) {
    const e = pr(s * 12.8, my, 23), lb = (7.1 + muda * .3) * clamp(1 - s * T * .17, .6, 1.15), h = (7.5 + muda * .3) * Math.min(buka, 1 + (buka - 1) * .45), bw = h * .86 * (1 - A.sipit * .5) + A.sipit * -1.1, [ex, ey] = e; g.lineCap = g.lineJoin = 'round';
    if (h < 1.5) { const l = A.sipit > .5 ? -4.6 : 2.6; g.beginPath(); g.moveTo(ex - lb, ey + (l < 0 ? 1.8 : 0)); g.quadraticCurveTo(ex, ey + l, ex + lb, ey + (l < 0 ? 1.8 : 0)); garis(g, 1.9); continue; }
    const mata = () => { g.beginPath(); g.moveTo(ex - lb, ey + .6); g.bezierCurveTo(ex - lb * .88, ey - h * 1.3, ex + lb * .88, ey - h * 1.3, ex + lb, ey + .2); g.bezierCurveTo(ex + lb * .8, ey + bw * 1.3, ex - lb * .8, ey + bw * 1.3, ex - lb, ey + .6); g.closePath(); };
    mata(); isi(g, '#FFFDFA'); g.save(); mata(); g.clip(); const r = (5.1 + muda * .2) * lerp(1, A.pupil, .8), ix = ex + clamp(A.lx + T * .22, -1.1, 1.1) * 2.2, iy = ey + .1 + clamp(A.ly + A.angguk * .15, -1.1, 1.1) * 2; elips(g, ix, iy, r, r * 1.06); isi(g, '#3A2118'); elips(g, ix, iy, r * .6, r * .64); isi(g, '#120A0A'); elips(g, ix + r * .34, iy - r * .4, r * .33, r * .36); isi(g, '#fff'); g.restore();
    g.beginPath(); g.moveTo(ex - lb * 1.02, ey + .7); g.bezierCurveTo(ex - lb * .88, ey - h * 1.3, ex + lb * .88, ey - h * 1.3, ex + lb * 1.04, ey + .1); garis(g, 1.7); g.beginPath(); g.moveTo(ex - lb * .7, ey + bw * .8); g.quadraticCurveTo(ex, ey + bw * 1.2, ex + lb * .7, ey + bw * .76); garis(g, .8, 'rgba(90,48,36,.45)');
  }
  // alis tebal, lurus, ujung tumpul
  for (const s of [-1, 1]) { const n = A.aY + (s > 0 ? A.aA : 0), y = -19.6 - n * .8, a = pr(s * 8.2, y - A.aS * .55 + .6, 25), b = pr(s * 14.4, y - 2.2, 23), c = pr(s * 19.4, y + .6 + A.aS * .3, 17); g.beginPath(); g.moveTo(a[0], a[1] - 1.3); g.quadraticCurveTo(b[0], b[1] - 1.5, c[0], c[1] - .3); g.lineTo(c[0], c[1] + .5); g.quadraticCurveTo(b[0], b[1] + 1.3, a[0], a[1] + 1.3); g.closePath(); isi(g, C.rambut); garis(g, 2.1, C.rambut); }
  // hidung: sisi bayangan + cuping
  { const a = pr(-3.4, 7.8, 28), b = pr(0, 11.4, 30.5), c_ = pr(3.4, 7.8, 28), q = pr(T >= 0 ? 1.6 : -1.6, 7.2, 30); g.globalAlpha = .55; elips(g, q[0], q[1], 3.3, 2.6); isi(g, C.kulitD); g.globalAlpha = 1; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...b, ...c_); garis(g, 1.9, C.kulitG); }
  mulut(g, A, pr, jw);
  // kacamata: bingkai atas lebih tebal (seperti logo)
  if (C.kacamata && !o.tanpaKacamata) { const fr = '#16131A', lensa = (s) => [[4.2, -13.2, 27], [12.8, -14.4, 26], [22.6, -13.4, 20], [24.2, -6, 18], [22.2, 2.6, 19.5], [12.8, 4.2, 25], [4.8, 2.4, 27], [3, -6, 27.5]].map(([x, y, z]) => pr(s * x, y, z)); for (const s of [-1, 1]) { const q = lensa(s); mulus(g, q, true, 1); isi(g, 'rgba(225,244,255,.05)'); garis(g, 1.9, fr); mulus(g, [q[7], q[0], q[1], q[2], q[3]], false, 1); garis(g, 2.6, fr); const a = pr(s * 12.8 + 5.6, 1.6, 25), b = pr(s * 12.8 + 8.2, -2.2, 24); g.beginPath(); g.moveTo(...a); g.lineTo(...b); garis(g, 1.3, 'rgba(255,255,255,.7)'); } g.beginPath(); g.moveTo(...pr(-3.6, -8, 27.5)); g.quadraticCurveTo(...pr(0, -10.6, 30), ...pr(3.6, -8, 27.5)); garis(g, 2.5, fr); for (const s of [-1, 1]) if (s === sDekat || Math.abs(T) < .22) { g.beginPath(); g.moveTo(...pr(s * 23.2, -9.4, 18)); g.lineTo(...pr(s * 28.6, -7, 0)); garis(g, 2.5, fr); } }
  // cambang & rambut samping di bawah peci
  for (const s of [-1, 1]) { const v = C.kepala === 'peci' || C.kepala === 'kopiah'; if (!v || s * T > .24) continue; const z1 = zS(s, 10, 2), q = [pr(s * 28.4, -34, 0), pr(s * 20.6, -35, z1 + 6), pr(s * 23.6, -26, z1 + 2), pr(s * 25.4, -15, z1), pr(s * 27.2, -9.5, z1 - 1), pr(s * 29.2, -12, -2), pr(s * 29.6, -22, -4)]; mulus(g, q, true, .8); isi(g, C.rambut); }
  telinga(sDekat);
  tutup(g, A, pr, T, zS);
  if (A.peluh > .1) { const q = ((o.t || 0) * .6) % 1; for (const [x, y, f] of [[24, -22, 0], [-25, -14, .5]]) { const u = (q + f) % 1, p = pr(x, y + u * 16, 12); g.save(); g.globalAlpha *= A.peluh * Math.sin(u * Math.PI); jalur(g, [[p[0], p[1] - 5.5], [p[0] + 3.6, p[1], p[0], p[1] + 3], [p[0] - 3.6, p[1], p[0], p[1] - 5.5]]); isi(g, '#9ADCF8'); garis(g, 1.2, '#2B7FA8'); g.restore(); } }
  return pr;
}
function mulut(g, A, pr, jw) { // bibir atas & bawah terpisah; rahang membawa bibir bawah
  const sm = A.sm, W = clamp(A.W, -1, 1), R = clamp(A.B, 0, 1), P_ = clamp(A.P), F = clamp(A.F), J = clamp(A.J) * (1 - P_) * (1 - F * .75), w = 8.2 * (1 + .24 * Math.max(0, W) + .16 * Math.min(0, W) - .5 * R + .12 * Math.max(0, sm)), h = J * 12.5 * (1 - R * .05) + R * (1 - P_) * clamp(J * 12) * 2.2 + F * 1.1, y0 = 17.4, cy = -sm * 2.5 * (1 - R * .6), mx = A.mx, zc = 25, zs = 20 + R * 4, tb = (1 - P_ * .55) * (1 - .18 * Math.max(0, W)) * (1 + R * .75);
  const M = (x, y, z = lerp(zc, zs, Math.min(1, Math.abs(x) / w) ** 2)) => pr(x + mx * (1 - Math.abs(x) / w * .3), y0 + y + (A.mx ? -x / w * mx * .55 : 0), z), yu = sm * .9 - h * .14, yl = yu + h, kx = lerp(.55, .74, R);
  const cL = M(-w, cy), cR = M(w, cy), bz = (a, b, c) => g.bezierCurveTo(...a, ...b, ...c);
  const dlmAtas = (balik) => balik ? bz(M(w * kx, yu + cy * .15), M(w * .3, yu), M(0, yu + .3)) : 0;
  const rongga = () => { g.beginPath(); g.moveTo(...cL); bz(M(-w * kx, lerp(yu, cy, .2)), M(-w * .32, yu), M(0, yu + .35)); bz(M(w * .32, yu), M(w * kx, lerp(yu, cy, .2)), cR); bz(M(w * lerp(.86, .96, R), lerp(cy, yl, .72)), M(w * .52, yl), M(0, yl)); bz(M(-w * .52, yl), M(-w * lerp(.86, .96, R), lerp(cy, yl, .72)), cL); g.closePath(); }; void dlmAtas;
  const la = 2.2 * tb * (1 - F * .5); // tebal bibir bawah; bibir tidak diwarnai, hanya bayangan tipis di bawahnya
  if (h > .7) {
    rongga(); isi(g, '#5E1A22'); g.save(); rongga(); g.clip(); const gt = Math.max(A.gigi, A.T, clamp((h - 1.6) / 3) * .8);
    if (A.gigi > .5 || (A.T > .55 && h < 4.2)) { const a = M(-w * 1.1, yu - 4), b = M(w * 1.1, yl + 3); g.fillStyle = '#FFFDF8'; g.fillRect(Math.min(a[0], b[0]), a[1], Math.abs(b[0] - a[0]), b[1] - a[1]); const t1 = M(-w, lerp(yu, yl, .5) + cy * .3), t2 = M(0, lerp(yu, yl, .52)), t3 = M(w, lerp(yu, yl, .5) + cy * .3); g.beginPath(); g.moveTo(...t1); g.quadraticCurveTo(...t2, ...t3); if (h > 4.5) garis(g, .9, 'rgba(94,26,34,.5)'); }
    else { if (h > 2.4) { const l = M(0, lerp(yl + 1, lerp(yu, yl, .42), A.Li * .8)); elips(g, l[0], l[1] + 1.2, w * lerp(.62, .5, A.Li), Math.max(1.6, h * lerp(.34, .46, A.Li))); isi(g, '#E27F80'); } const d = lerp(1.1, 3, gt) * clamp(h / 3, .35, 1), a = M(-w * .92, cy * .7), b = M(0, yu + d * 2.05 + .2), c = M(w * .92, cy * .7); g.beginPath(); g.moveTo(a[0], a[1] - 4); g.lineTo(...a); g.quadraticCurveTo(...b, ...c); g.lineTo(c[0], c[1] - 5); g.closePath(); isi(g, '#FFFDF8'); } g.restore();
    rongga(); garis(g, 1.6, C.garisM);
  } else { g.beginPath(); g.moveTo(...cL); bz(M(-w * .5, yu + .3), M(-w * .2, yu + .2), M(0, yu + .5)); bz(M(w * .2, yu + .2), M(w * .5, yu + .3), cR); garis(g, 2.1 + P_ * .3, C.garisM); }
  for (const s of [-1, 1]) { const a = M(s * (w + .4), cy - .8, zs - 1), b = M(s * (w + 1.8), cy + .4, zs - 2), c = M(s * (w + 1), cy + 1.2, zs - 1); if (sm > .2) { g.globalAlpha = clamp(sm) * .3; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...b, ...c); garis(g, 1.3, C.kulitG); g.globalAlpha = 1; } }
  { const a = M(-3.4, yl + la + .9), b = M(0, yl + la + 1.9), c = M(3.4, yl + la + .9); g.globalAlpha = .45; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...b, ...c); garis(g, 1.3, C.kulitG); g.globalAlpha = 1; }
}
function tutup(g, A, pr, T, zS) {
  const k = C.kepala; if (k === 'peci') { // songkok membulat dengan pita emas anyaman
    const d = (x, y, z) => pr(x, y, z), bw = [d(-29.4, -27, 0), d(-22, -32.5, 18), d(-10, -35.4, 26), d(0, -36, 28), d(10, -35.4, 26), d(22, -32.5, 18), d(29.4, -27, 0)], at = [d(28.8, -41, 0), d(25.6, -53, 0), d(16, -62.6, 0), d(1.5, -66.6, 2), d(-13.5, -62.8, 0), d(-24.6, -53.4, 0), d(-28.8, -41, 0)], bentuk = () => mulus(g, [...bw, ...at], true, 1);
    bentuk(); isi(g, C.peci); g.save(); bentuk(); g.clip(); const pt = (v) => [[-30.5, -31.5, 0], [-22.5, -37.5, 18], [-10, -40.6, 26], [0, -41.2, 28], [10, -40.6, 26], [22.5, -37.5, 18], [30.5, -31.5, 0]].map(([x, y, z]) => d(x, y - v, z)), A_ = pt(0), B_ = pt(10.5); g.beginPath(); A_.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); [...B_].reverse().forEach(p => g.lineTo(...p)); g.closePath(); isi(g, C.emasD);
    const L = (u, v) => { const a = u * 1.5, x = Math.sin(a) * 30.5, z = Math.cos(a) * 28; return d(x, -41.2 + (1 - Math.cos(a)) * 9.6 - v, z); }; g.beginPath(); const n = 9; for (const f of [0, 1]) for (let i = -n; i <= n; i++) { const p = L(i / n + T * 0, (i + f) % 2 ? 1.2 : 9.3); i > -n ? g.lineTo(...p) : g.moveTo(...p); } garis(g, 1.7, C.emas); for (const v of [.4, 10.1]) { g.beginPath(); for (let i = -n; i <= n; i++) { const p = L(i / n, v); i > -n ? g.lineTo(...p) : g.moveTo(...p); } garis(g, 1.1, C.emas); }
    g.beginPath(); g.moveTo(...d(-20, -48, 12)); g.quadraticCurveTo(...d(-17.5, -56, 8), ...d(-9, -60, 6)); garis(g, 2.8, C.peciL); g.globalAlpha = .35; mulus(g, [d(13, -36, 20), d(15, -52, 14), d(10, -66, 4), d(34, -70, 0), d(36, -28, 0)], true, .8); isi(g, '#000'); g.globalAlpha = 1; g.restore(); bentuk(); garis(g, LW * 1.1);
  } else if (k === 'kopiah') {
    const d = pr, bw = [d(-29.4, -25, 0), d(-20, -31.6, 20), d(0, -34.6, 28), d(20, -31.6, 20), d(29.4, -25, 0)], at = [d(29, -40, 0), d(23, -56, 0), d(11, -64.4, 0), d(0, -66, 0), d(-11, -64.4, 0), d(-23, -56, 0), d(-29, -40, 0)], bentuk = () => mulus(g, [...bw, ...at], true, .96); bentuk(); isi(g, C.peci); g.save(); bentuk(); g.clip(); g.globalAlpha = .9; for (const v of [0, 7]) { mulus(g, [d(-30, -31 - v, 0), d(-20, -37.6 - v, 20), d(0, -40.6 - v, 28), d(20, -37.6 - v, 20), d(30, -31 - v, 0)], false, .9); garis(g, 1.4, '#B9C7DA'); } for (let i = -4; i <= 4; i++) { const p = d(Math.sin(i * .36) * 27, -52 + Math.abs(i) * 1.4, Math.cos(i * .36) * 20); elips(g, ...p, 1.2, 1.2); isi(g, '#B9C7DA'); const q = d(Math.sin(i * .36) * 30, -37.6 + (1 - Math.cos(i * .36)) * 8 - 3.4, Math.cos(i * .36) * 28); elips(g, ...q, 1.3, 1.3); isi(g, '#9FB2CC'); } g.globalAlpha = .22; mulus(g, [d(12, -30, 18), d(15, -48, 12), d(9, -68, 4), d(36, -70, 0), d(36, -24, 0)], true, .8); isi(g, '#4A6A92'); g.restore(); bentuk(); garis(g, LW * 1.1);
  } else if (k === 'jabrik') { const d = pr, q = [[-28.6, -9, 2], [-30.6, -28, 0], [-34, -44, 0], [-25, -42, 2], [-25.5, -56, 0], [-15.5, -49, 6], [-11, -66, 2], [-2.5, -52, 8], [7, -68, 2], [11, -52, 8], [22, -61, 0], [22, -46, 4], [33, -47, 0], [30, -30, 0], [28.6, -9, 2], [25.4, -20, 8], [19, -27, 18], [13, -21.5, 24], [6, -29.5, 27], [-1, -22.5, 28], [-8, -30, 26], [-15, -23, 22], [-22, -26, 12], [-25.6, -18, 6]].map(p => d(...p)); jalur(g, q); isi(g, C.rambut); garis(g, LW); g.beginPath(); g.moveTo(...d(-17, -45, 10)); g.quadraticCurveTo(...d(-8, -50, 12), ...d(3, -47, 14)); garis(g, 2.6, 'rgba(255,255,255,.28)');
  } else { const d = pr, q = [[-28.2, -14, 1], [-29.8, -30, 0], [-25, -47, 0], [-12, -56.5, 2], [6, -57.5, 2], [22, -50, 0], [29.8, -32, 0], [28.2, -14, 1], [25.8, -20, 7], [24, -30, 15], [14, -34.5, 23], [2, -31.5, 27], [-9, -28, 26], [-14.5, -35, 22], [-22.5, -31, 14], [-25.8, -20, 7]].map(p => d(...p)); mulus(g, q, true, .9); isi(g, C.rambut); garis(g, LW); for (const [a, b, c] of [[[-14.5, -35, 22], [-12, -46, 14], [-4, -54, 4]], [[-4, -38, 25], [4, -46, 16], [14, -50, 4]], [[-20, -42, 10], [-17, -49, 8], [-10, -53, 6]]]) { g.beginPath(); g.moveTo(...d(...a)); g.quadraticCurveTo(...d(...b), ...d(...c)); garis(g, 1.5, 'rgba(255,255,255,.24)'); } }
}

/**
 * o: {x, y (telapak kaki), s, tokoh, hadap:1|-1, putar, lompat, gepeng, telanjang, belakang:['L'], propR(g,sudut), propL, alpha, bayangan:false, t}
 * Mengembalikan {R:{x,y,a}, L:{...}, kepala:{x,y}} dalam koordinat kanvas saat ini.
 */
export function gambarMaskot(g, A, o) {
  C = typeof o.tokoh === 'object' ? { ...DASAR, ...o.tokoh } : TOKOH[o.tokoh || 'santri']; if (o.sandal) C = { ...C, sandal: o.sandal }; const s = (o.s || 1) * 1.1 * C.tinggi, lp = o.lompat || 0, m0 = g.getTransform().inverse(), dunia = (q) => { const p = m0.multiply(q.m); return { x: p.e, y: p.f, a: q.a }; };
  g.save(); g.globalAlpha *= o.alpha ?? 1; if (o.bayangan !== false) { elips(g, o.x + (A.badan || 0) * 6 * s, o.y + 3 * s, 56 * s * (1 - clamp(lp / 300, 0, .5)), 9 * s); isi(g, 'rgba(60,28,12,.22)'); }
  g.translate(o.x, o.y); const q = o.gepeng || 0; g.scale(s * (o.hadap || 1) * (1 + q * .05), s * (1 - q * .07)); g.translate(0, -lp); g.rotate((o.putar || 0) * D);
  kakiGambar(g, A, o); g.translate(0, -(A.naik || 0)); sarung(g, A);
  g.translate(0, C.pendek);
  // tulang punggung dua ruas: panggul berlawanan sedikit dengan dada, jadi badan melengkung, bukan miring kaku
  const cd = A.condong * D, pd = -A.pinggul * .35 * D + cd * .18, np = A.napas * .5, rot = (x, y, ox, oy, a) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
  const pv = (x, y) => { const p = rot(x, yk(y), 0, yk(PINGGUL), pd); return [p[0] + A.pinggul, p[1]]; }, ch = (x, y) => { const p = rot(x, yk(y), 0, yk(PINGGUL - 14), cd); return [p[0] + A.pinggul, p[1] - np * clamp((-240 - y) / 60)]; };
  const H = {}, bl = o.belakang || [], lg = (k) => { g.save(); g.translate(A.pinggul, 0); g.translate(0, yk(PINGGUL - 14)); g.rotate(cd); g.translate(0, -yk(PINGGUL - 14) - np); H[k] = dunia(lengan(g, A, k, o)); g.restore(); };
  for (const k of ['L', 'R']) if (bl.includes(k)) lg(k); badan(g, A, ch, pv);
  const kepalaNya = () => { g.save(); const lh = ch(Math.sin(A.badan * .95) * 3, LEHER - 2); g.translate(...lh); g.rotate((A.miring + A.condong * .35) * D); g.translate(A.toleh * 1.5, A.angguk * 1.5); const ks = (o.kepalaS || 1) * C.kepalaS; g.scale(ks, ks); g.translate(0, -LEHER - 1); kepala(g, A, o); const mk = m0.multiply(g.getTransform()); H.kepala = { x: mk.a * 0 + mk.c * -420 + mk.e, y: mk.d * -420 + mk.f, mx: mk.c * -380 + mk.e, my: mk.d * -380 + mk.f }; o.diKepala && o.diKepala(g); g.restore(); };
  kepalaNya(); for (const k of ['L', 'R']) if (!bl.includes(k)) lg(k); g.restore(); return H;
}
