// Rangkaian TV Ngambek: dua "meja praktik" sepenuh layar (kabel dijelaskan satu per satu) dan rangkaian terpasang di bawah lantai.
// Titik-titik kuning = arah arus (dari + ke −). Daftar sambungan harus sama dengan NASKAH.md dan kode .ino.
import { W, H, clamp, lerp, ramp, smooth, easeOut, easeInOut, easeOutBack, rrect, ellipse, font } from '../template/lib/core.mjs';
import { tangan, UCUP, TINTA } from '../template/lib/tokoh.mjs'; import { gambarTV } from '../template/lib/televisi.mjs'; import { Aktor, Kamera, pegas } from '../template/lib/gerak.mjs';
import { kabel, sepanjang, simpul, pil, pendar, garis, WARNA } from '../template/lib/komponen.mjs'; import * as N from '../template/lib/komponen_nyata.mjs';
import { siaran } from './bola.mjs'; import { w } from './gerakan.mjs'; import { TOTAL, ledak } from './umum.mjs'; import * as M from './gerakan.mjs';
const PI = Math.PI, sin = Math.sin, cos = Math.cos, C = { ...WARNA, plus: '#F0303A', min: '#20222C', hijau: '#0FA968', biru: '#2475E8', kuning: '#FFB800' };
const pop = (t, a, d = 0.36, s = 1.8) => easeOutBack(ramp(t, a, a + d), s), ada = (t, a, b, m = 0.28, e = 0.16) => (t < a || t > b + e ? 0 : Math.max(0, easeOutBack(ramp(t, a, a + m), 1.9) * (1 - smooth(ramp(t, b, b + e))))), tb = (t, a, d) => easeInOut(ramp(t, a, a + d)), antara = (t, a, b) => t >= a && t < b;
const titik = ([x, y, s], [a, b]) => [x + a * s, y + b * s];

// ---------- kertas meja ----------
function kertas(g, c) {
  const x0 = c.x - 640 / c.z, x1 = c.x + 640 / c.z, y0 = c.y - 1060 / c.z, y1 = c.y + 1060 / c.z; g.fillStyle = '#FFFDF4'; g.fillRect(x0, y0, x1 - x0, y1 - y0); const L = (d, lw, warna) => { g.beginPath(); for (let x = Math.ceil(x0 / d) * d; x < x1; x += d) { g.moveTo(x, y0); g.lineTo(x, y1); } for (let y = Math.ceil(y0 / d) * d; y < y1; y += d) { g.moveTo(x0, y); g.lineTo(x1, y); } g.lineWidth = lw; g.strokeStyle = warna; g.stroke(); }; L(24, 1.2, 'rgba(0,170,190,0.16)'); L(120, 2.4, 'rgba(0,170,190,0.30)');
}

// ---------- kabel dengan kepala ----------
/** Satu kabel: titik, warna, tumbuh, arus, dan jenis kepala di kedua ujung ([jenis, arah keluar]). */
function kbl(g, t, pts, warna, k, { alir = 0, balik = false, kec = 130, w: tebal = 12, a = null, b = null, sk = 1, jarak = 46 } = {}) {
  if (k <= 0.002) return; kabel(g, pts, warna, { w: tebal, tumbuh: k, alir: k > 0.995 ? alir : 0, t, kec, balik, jarak }); const P = pts.map((q) => q.h || q.v || q);
  if (a) N.kepalaKabel(g, ...P[0], Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0]), warna, { jenis: a, s: sk, k: clamp(k * 8) }); if (b) { const n = P.length - 1; N.kepalaKabel(g, ...P[n], Math.atan2(P[n - 1][1] - P[n][1], P[n - 1][0] - P[n][0]), warna, { jenis: b, s: sk, k: clamp((k - 0.9) * 10) }); }
}
/** Cincin sorot di pin. */
function sorot(g, t, [x, y], a, { warna = '#FF3B6B', r = 22, n = 2, d = 0.42 } = {}) { for (let i = 0; i < n; i++) { const p = ramp(t, a + i * d, a + i * d + d * 1.3); if (p <= 0 || p >= 1) continue; g.save(); g.globalAlpha *= 1 - p * p; ellipse(g, x, y, r * (0.5 + p * 1.2), r * (0.5 + p * 1.2)); garis(g, 10, '#fff'); garis(g, 5.5, warna); g.restore(); } }
const label = (g, tx, x, y, k, o = {}) => k > 0.01 && pil(g, tx, x, y, { ukuran: 25, k, bg: '#fff', ...o });
const tag = (g, tx, x, y, k, warna = TINTA) => k > 0.01 && pil(g, tx, x, y, { ukuran: 21, k, bg: warna, fg: '#fff' });

// ---------- TV kecil di meja ----------
const TVM = new Aktor({ wajah: 'merem', benih: 12, awal: { yaw: 0.1 } }); TVM.wajah(w.bahan + 0.6, 'heran').lihat(w.bSensor, 0.7, 0.3, { kepala: 0.3 }).lihat(w.bBaterai, 0.5, 0.8, { kepala: 0.3 }).wajah(w.makan, 'merem').wajah(w.nah - 0.2, 'heran').lihat(w.nah, 0.1, 0.9, { kepala: 0.3 }).wajah(w.keTV, 'girang').hentak(w.keTV + 0.05, -1.1).lihat(w.keTV, 0, 0)
  .wajah(w.m2a - 0.1, 'senang').lihat(w.nano, -0.5, 0.8, { kepala: 0.4 }).wajah(w.teriak - 0.1, 'kaget').wajah(w.teriak + 0.9, 'heran').lihat(w.d12, -0.7, 0.6, { kepala: 0.4 }).wajah(w.pRelai - 0.05, 'kesal').hentak(w.pRelai, 1).wajah(w.pRelaiE + 0.5, 'girang').hentak(w.pRelaiE + 0.5, -0.8).lihat(w.pRelaiE + 0.5, 0, 0).panggang(TOTAL + 0.1);
function tvMeja(g, t, [x, y, s], nyala, wajah) { gambarTV(g, TVM.di(t), { x, y, s, isiLayar: (q, a, b) => siaran(q, a, b, t), nyala, wajah, dudukan: 52 }); }
/** Kabel daya TV: dari kaki TV bercabang dua. */
function cabangTV(g, x0, y0, A, B) { for (const [p] of [[A], [B]]) { const L = () => { g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0, y0 + 26, p[0], p[1] - 34, ...p); }; L(); garis(g, 19, '#fff'); L(); garis(g, 10, C.min); } }

// ==================== MEJA 1: inframerah ====================
const L1 = { tv: [208, 372, 0.74], ir: [716, 398, 1], rl: [250, 955, 0.98], bt: [610, 962, 0.5], ad: [930, 885, 0.62] }, R1 = N.titikRelai(true), I1 = (n) => titik(L1.ir, N.MIR[n]), Q1 = (n) => titik(L1.rl, R1[n]), B1 = (n) => titik(L1.bt, N.BAT[n]), A1 = (n) => titik(L1.ad, N.ADP[n]);
const K1 = {
  plusS: [[B1('PLUS')[0], B1('PLUS')[1] + 12], [B1('PLUS')[0], 620], [435, 620], [435, I1('VCC')[1]], I1('VCC')], plusR: [[435, 620], [Q1('VCC')[0], 620], Q1('VCC')],
  minS: [[B1('MIN')[0], B1('MIN')[1] + 12], [B1('MIN')[0], 595], { h: [435, 595] }, [410, 595], [410, I1('GND')[1]], I1('GND')], minR: [[410, 595], [Q1('GND')[0], 595], Q1('GND')],
  lapor: [I1('OUT'), [385, I1('OUT')[1]], [385, 570], [Q1('IN')[0], 570], Q1('IN')],
  com: [A1('PLUS'), [A1('PLUS')[0], 1262], { h: [A1('MIN')[0], 1262] }, [Q1('COM')[0], 1262], Q1('COM')], nc: [Q1('NC'), [Q1('NC')[0], 1232], [104, 1232], [104, 556]], tvm: [[62, 556], [62, 1300], [A1('MIN')[0], 1300], A1('MIN')],
};
const CM1 = new Kamera(540, 960, 1.0); CM1.ke(w.makan0 - 0.1, 560, 806, 1.36, { w: 6 }).ke(w.hijau - 0.12, 410, 590, 1.66, { w: 7 }).ke(w.nah - 0.05, 556, 1000, 1.1, { w: 6.5 }).ke(w.com - 0.3, 300, 1090, 1.6, { w: 7 }).ke(w.keTV - 0.25, 540, 960, 1, { w: 8 }).guncang(w.keTV + 0.1, 8);
const X1 = pegas([[-1, 0], [w.com - 0.15, 1]], TOTAL, { w: 14, z: 1 });
function meja1(g, t) {
  const c = CM1.di(t); g.save(); g.translate(W / 2, H / 2); g.scale(c.z, c.z); g.translate(-c.x, -c.y); kertas(g, c);
  const jatuh = (a) => { const k = ramp(t, a, a + 0.3), s = easeOutBack(ramp(t, a, a + 0.36), 1.5); return { k, s: lerp(1.5, 1, s), al: clamp(k * 3), dy: (1 - easeOut(k)) * -120 }; };
  const taruh = (a, f) => { const j = jatuh(a); if (j.k <= 0) return; g.save(); g.globalAlpha *= j.al; g.translate(0, j.dy); f(j.s); g.restore(); };
  // waktu kabel
  const kp = tb(t, w.makan - 0.12, w.mSensor - w.makan + 0.2), kpr = tb(t, w.mSensor + 0.05, 0.45), km = tb(t, w.hitam - 0.12, 0.6), kmr = tb(t, w.hitam + 0.3, 0.4), kl = tb(t, w.hijau, w.lapor - w.hijau - 0.1), kt = tb(t, w.belok - 0.35, 0.95), kc = tb(t, w.dariA + 0.05, w.com - w.dariA + 0.05), kn = tb(t, w.nc - 0.12, w.keTV - w.nc + 0.05);
  const daya = tb(t, w.hitam + 0.72, 0.12), hidup = t > w.keTV + 0.02 ? 1 : 0, al = 0.95 * daya, arus = hidup, salah = ada(t, w.ketukar, w.hijau - 0.15);
  if (t > w.bahan - 0.2) cabangTV(g, 208, 492, [104, 556], [62, 556]);
  kbl(g, t, K1.tvm, C.min, kt, { alir: arus, b: 'kupas' }); kbl(g, t, K1.com, C.plus, kc, { alir: arus, a: 'kupas', b: 'kupas' }); kbl(g, t, K1.nc, C.plus, kn, { alir: arus, a: 'kupas' });
  taruh(w.bAdaptor - 0.12, (s) => N.adaptorNyata(g, L1.ad[0], L1.ad[1], L1.ad[2] * s)); taruh(w.bRelai - 0.24, (s) => N.relaiNyata(g, L1.rl[0], L1.rl[1], L1.rl[2] * s, { balik: true, daya, sinarX: X1(t), alir: arus, koil: 0, posisi: 0, t, putar: antara(t, w.com - 0.25, w.nc + 0.5) ? (t - w.com) * 9 : 0 }));
  const ambil = smooth(ramp(t, w.bBaterai + 0.28, w.bBaterai + 0.62)) * (1 - smooth(ramp(t, w.bVolt + 0.42, w.bVolt + 0.72))); taruh(w.bBaterai - 0.08, (s) => N.bateraiNyata(g, L1.bt[0], L1.bt[1], L1.bt[2] * s, { diambil: ambil > 0.01 ? 3 : -1 }));
  taruh(w.bSensor - 0.1, (s) => N.irNyata(g, L1.ir[0], L1.ir[1], L1.ir[2] * s, { daya, t }));
  kbl(g, t, K1.plusS, C.plus, kp, { alir: al, b: 'betina' }); kbl(g, t, K1.plusR, C.plus, kpr, { alir: al, b: 'betina' }); kbl(g, t, K1.minS, C.min, km, { alir: al, balik: true, b: 'betina' }); kbl(g, t, K1.minR, C.min, kmr, { alir: al, balik: true, b: 'betina' }); kbl(g, t, K1.lapor, C.hijau, kl, { alir: 0, a: 'betina', b: 'betina' });
  simpul(g, 435, 620, C.plus, pop(t, w.mSensor - 0.05)); simpul(g, 410, 595, C.min, pop(t, w.hitam + 0.3)); tvMeja(g, t, L1.tv, hidup ? ramp(t, w.keTV, w.keTV + 0.3) : 0, 1);
  // tangan Ucup iseng mengambil baterai
  const mu = smooth(ramp(t, w.bBaterai + 0.02, w.bBaterai + 0.28)) * (1 - smooth(ramp(t, w.bVolt + 0.72, w.bVolt + 1))); if (mu > 0.01) { const x = L1.bt[0] + 231 * L1.bt[2], hy = lerp(1560, L1.bt[1] + 40 + ambil * 190, mu), hx = x + ambil * 46; if (ambil > 0.01) N.selAA(g, hx - 2, hy - 74, L1.bt[2], { rot: PI + ambil * 0.35 }); g.beginPath(); g.moveTo(hx + 120, 2250); g.quadraticCurveTo(hx + 74, hy + 260, hx + 6, hy + 60); garis(g, 104, '#fff'); garis(g, 88); garis(g, 76, UCUP.baju); tangan(g, hx + 4, hy + 46, -PI / 2 - 0.12, ambil > 0.02 ? 'kepal' : 'buka', UCUP.kulit, { j: 1, s: 4, sisi: 1 }); label(g, 'Cup, balikin!', 890, 1330, ada(t, w.bBaterai + 0.5, w.bVolt + 0.62), { ukuran: 38, bg: '#FF3B6B', fg: '#fff', rot: -0.05 }); }
  // obeng mengencangkan sekrup
  const ob = ada(t, w.com - 0.42, w.nc + 0.55, 0.22, 0.2); if (ob > 0.02) { const p = titik(L1.rl, [t < w.nc - 0.14 ? 0 : -51, 180]), q = titik(L1.rl, [-51, 180]), k = smooth(ramp(t, w.nc - 0.3, w.nc - 0.06)), x = lerp(titik(L1.rl, [0, 180])[0], q[0], k); g.save(); g.globalAlpha *= clamp(ob); N.obeng(g, x, p[1] - sin(k * PI) * 26 - (1 - clamp(ob)) * 90, 0.52, { rot: 0.62, putar: t * 14 }); g.restore(); }
  // nama bahan
  const nm = (d, h = w.nah) => pop(t, d) * (1 - smooth(ramp(t, h - 0.1, h + 0.1))) + pop(t, w.keTV + 0.3); label(g, 'TV 12 V', 292, 514, nm(w.bahan + 0.1), { ukuran: 26 }); label(g, 'Sensor inframerah', 716, 296, nm(w.bSensor + 0.12), { ukuran: 30 }); label(g, 'Modul relai 5 V', 448, 1202, nm(w.bRelai + 0.05, w.makan0), { ukuran: 28, ekor: [366, 1120] }); label(g, '4 × AA NiMH', 620, 1160, nm(w.bBaterai + 0.12, w.makan0), { ukuran: 28 }); label(g, 'Adaptor 12 V 2 A', 900, 500, nm(w.bAdaptor + 0.12), { ukuran: 28 });
  label(g, '4 × 1,2 V = 4,8 V', 610, 962, ada(t, w.makan0 + 0.05, w.hitam - 0.1), { ukuran: 34, bg: '#FFD60A' });
  if (antara(t, w.makan - 0.2, w.mSensor + 1)) { sorot(g, t, I1('VCC'), w.mSensor, { warna: C.plus }); sorot(g, t, Q1('VCC'), w.mRelai, { warna: C.plus }); }
  let q = ada(t, w.merah, w.ketukar + 0.05); if (q) label(g, 'merah = plus (+)', 560, 660, q, { ukuran: 27, bg: C.plus, fg: '#fff' }); q = ada(t, w.hitam, w.ketukar + 0.05); if (q) label(g, 'hitam = minus (−)', 580, 540, q, { ukuran: 27, bg: C.min, fg: '#fff' });
  if (salah) { label(g, '+ ke −  =  modul gosong!', 600, 700, salah * (1 + 0.04 * sin(t * 30)), { ukuran: 36, bg: '#FF3B47', fg: '#fff', rot: -0.03 }); for (let i = 0; i < 5; i++) { const p = ((t * 0.9 + i / 5) % 1); g.save(); g.globalAlpha *= (1 - p) * 0.75 * clamp(salah); ellipse(g, 700 + sin(i * 2 + t * 3) * 14, 380 - p * 130, 16 + p * 26, 14 + p * 22); g.fillStyle = '#8C96A6'; g.fill(); g.restore(); } }
  // surat laporan
  if (antara(t, w.lapor - 0.1, w.nah)) { const p = easeInOut(ramp(t, w.lapor + 0.1, w.dIn + 0.25)), L = sepanjang(K1.lapor, 60 + p * 360 + (p > 0.99 ? 0 : 0)); amplop(g, ...L, ada(t, w.lapor - 0.1, w.dIn + 0.5), t); q = ada(t, w.lapor, w.dOut - 0.05); if (q) label(g, 'Lapor, Bos!', L[0] + 100, L[1] - 58, q, { ukuran: 26 }); }
  sorot(g, t, I1('OUT'), w.dOut, { warna: C.hijau, n: 3 }); sorot(g, t, Q1('IN'), w.dIn, { warna: C.hijau, n: 3 }); q = ada(t, w.dOut - 0.05, w.nah - 0.05); if (q) tag(g, 'OUT', 560, 345, q * 1.3, C.hijau); q = ada(t, w.dIn - 0.05, w.nah - 0.05); if (q) tag(g, 'IN', 178, 666, q * 1.3, C.hijau);
  // jalur TV
  if (t > w.nah) { sorot(g, t, A1('PLUS'), w.dariA, { warna: C.plus, n: 2 }); q = pop(t, w.dariA) * (1 - smooth(ramp(t, w.keTV - 0.2, w.keTV))); if (q > 0.01) label(g, '12 V', 1010, 1210, q, { ukuran: 32, bg: C.plus, fg: '#fff' }); q = ada(t, w.com - 0.05, w.keTV - 0.1); if (q) label(g, 'masuk COM', 412, 1302, q, { ukuran: 26, bg: '#FFD60A', ekor: [256, 1180] }); q = ada(t, w.nc - 0.05, w.keTV + 0.05); if (q) label(g, 'keluar NC', 196, 1302, q, { ukuran: 26, bg: '#FFD60A', ekor: [198, 1182] }); }
  if (t > w.keTV + 0.35) { const s = pop(t, w.keTV + 0.35); label(g, 'COM–NC tersambung: TV nyala', 540, 1378, s, { ukuran: 38, bg: '#FFD60A' }); }
  g.restore();
}
function amplop(g, x, y, k, t) { if (k <= 0.01) return; g.save(); g.translate(x, y - 6 + sin(t * 14) * 3); g.rotate(sin(t * 9) * 0.1); g.scale(k, k); for (const d of [-1, 1]) { g.save(); g.scale(d, 1); g.rotate(sin(t * 26) * 0.4); g.beginPath(); g.moveTo(24, -6); g.quadraticCurveTo(44, -34, 58, -14); g.quadraticCurveTo(46, -2, 24, 4); g.closePath(); garis(g, 8, '#fff'); g.fillStyle = '#DDF3FF'; g.fill(); garis(g, 3); g.restore(); } rrect(g, -30, -20, 60, 40, 6); garis(g, 12, '#fff'); g.fillStyle = '#FFF6D6'; g.fill(); garis(g, 4); g.beginPath(); g.moveTo(-28, -17); g.lineTo(0, 5); g.lineTo(28, -17); garis(g, 4); ellipse(g, 0, 6, 7, 7); g.fillStyle = '#FF3B47'; g.fill(); garis(g, 2.6); g.restore(); }

// ==================== MEJA 2: Arduino Nano ====================
const L2 = { tv: [805, 336, 0.6], hc: [745, 558, 0.93], rl: [345, 502, 0.93], ad: [106, 976, 0.55], bb: [650, 1090, 0.93] }, KN = 12, NP = (() => { const p = N.lubang(KN, 'c'), q = N.lubang(KN, 'g'); return [L2.bb[0] + p[0] * 0.93, L2.bb[1] + (p[1] + q[1]) / 2 * 0.93, 0.93]; })();
const R2 = N.titikRelai(false), Q2 = (n) => titik(L2.rl, R2[n]), H2 = (n) => titik(L2.hc, N.HC[n]), A2 = (n) => titik(L2.ad, N.ADP[n]), Lb = (k, b) => titik(L2.bb, N.lubang(k, b));
const K2 = {
  // jalur TV (sama seperti tadi)
  com: [A2('PLUS'), [A2('PLUS')[0], Lb(0, 'B+')[1]], [194, Lb(0, 'B+')[1]], [194, 258], [Q2('COM')[0], 258], Q2('COM')], nc: [Q2('NC'), [Q2('NC')[0], 258], [566, 258], [566, 348], [640, 348]], tvm: [[978, 400], [1012, 400], [1012, 760], [Lb(24, 'A-')[0], 760], Lb(24, 'A-')],
  v12: [[194, Lb(0, 'B+')[1]], Lb(0, 'B+')], g12: [A2('MIN'), [A2('MIN')[0], 1382], [Lb(2, 'B-')[0], 1382], Lb(2, 'B-')], vin: [Lb(15, 'B+'), Lb(KN + 7, 'j')], gndN: [Lb(KN + 6, 'j'), Lb(KN + 6, 'j').map((v, i) => (i ? Lb(0, 'B-')[1] : v))],
  v5: [Lb(KN + 4, 'h'), [Lb(21, 'h')[0], Lb(KN + 4, 'h')[1]], Lb(17, 'A+').map((v, i) => (i ? Lb(KN + 4, 'h')[1] : v)), Lb(17, 'A+')], taut: [Lb(21, 'B-'), Lb(21, 'A-')],
  vccR: [Lb(0, 'A+').map((v, i) => (i ? v : Q2('VCC')[0])), Q2('VCC')], gndR: [Lb(0, 'A-').map((v, i) => (i ? v : Q2('GND')[0])), Q2('GND')], in: [Lb(KN - 7, 'a'), [Lb(KN - 7, 'a')[0], 842], [Q2('IN')[0], 842], Q2('IN')],
  vccS: [Lb(6, 'A+'), [Lb(6, 'A+')[0], 778], [H2('VCC')[0], 778], H2('VCC')], trig: [Lb(KN - 4, 'a'), [Lb(KN - 4, 'a')[0], 800], [H2('TRIG')[0], 800], H2('TRIG')], echo: [H2('ECHO'), [H2('ECHO')[0], 822], [Lb(KN - 3, 'a')[0], 822], Lb(KN - 3, 'a')], gndS: [Lb(15, 'A-').map((v, i) => (i ? v : H2('GND')[0])), H2('GND')],
};
const CM2 = new Kamera(540, 960, 1); CM2.ke(w.nano - 0.1, 600, 1060, 1.3, { w: 6 }).ke(w.duaBelas - 0.1, 480, 1190, 1.42, { w: 6.5 }).ke(w.vin + 0.05, 640, 1150, 1.6, { w: 8 }).ke(w.nSensor - 0.12, 560, 860, 1.16, { w: 7 }).ke(w.trig - 0.12, 680, 884, 1.44, { w: 7 }).ke(w.terus - 0.1, 480, 846, 1.2, { w: 7 }).ke(w.pRelaiE + 0.02, 540, 960, 1, { w: 9 }).guncang(w.pRelai, 12);
const X2 = pegas([[-1, 0], [w.d12 + 0.1, 1]], TOTAL, { w: 14, z: 1 }), P2 = pegas([[-1, 0], [w.pRelai - 0.02, 1], [w.pRelaiE + 0.45, 0]], TOTAL, { w: 60, z: 0.4 });
function meja2(g, t) {
  const c = CM2.di(t); g.save(); g.translate(W / 2, H / 2); g.scale(c.z, c.z); g.translate(-c.x, -c.y); kertas(g, c);
  const on = P2(t), koil = clamp(on), nyala = on < 0.5 ? 1 : 0, pas = t > w.vin + 0.35 ? 1 : 0, lima = t > w.lima5 + 0.42 ? 1 : 0, tv = nyala;
  const bb = pop(t, w.m2a + 0.18, 0.4, 1.3), nn = easeOutBack(ramp(t, w.nano - 0.1, w.nano + 0.42), 0.9);
  cabangTV(g, 805, 432, [640, 348], [978, 400]);
  // jalur TV lama
  kbl(g, t, K2.com, C.plus, 1, { alir: tv, a: 'kupas', b: 'kupas' }); kbl(g, t, K2.nc, C.plus, 1, { alir: tv, a: 'kupas' });
  g.save(); g.translate(L2.bb[0], L2.bb[1]); g.scale(bb, bb); g.translate(-L2.bb[0], -L2.bb[1]); N.breadboardNyata(g, ...L2.bb, { rel: { 'B+': tb(t, w.duaBelas + 0.35, 0.5), 'B-': tb(t, w.duaBelas + 0.45, 0.5), 'A+': tb(t, w.lima5 + 0.25, 0.5), 'A-': tb(t, w.lima5 + 0.4, 0.5) } }); g.restore();
  N.adaptorNyata(g, ...L2.ad); N.relaiNyata(g, ...L2.rl, { daya: t > w.nRelai + 0.45 ? 1 : 0, koil, posisi: on, sinarX: X2(t), alir: nyala, t }); const te = ada(t, w.teriak - 0.1, w.teriak + 0.75), ng = ada(t, w.nguping - 0.15, w.terus - 0.05); N.sonarNyata(g, ...L2.hc, { pancar: Math.max(te, t > w.pRelaiE + 0.4 ? 0.3 + 0.3 * sin(t * 12) : 0), terima: ng }); tvMeja(g, t, L2.tv, clamp(1 - (on > 0.5 ? ramp(t, w.pRelai, w.pRelai + 0.15) : 0) + (t > w.pRelaiE + 0.45 ? 1 : 0)), 1);
  kbl(g, t, K2.tvm, C.min, bb > 0.9 ? tb(t, w.m2a + 0.4, 0.4) : 0, { alir: tv * (t > w.lima5 + 0.9), b: 'jantan', sk: 0.62 });
  // daya
  const o = { sk: 0.62, w: 11 }; kbl(g, t, K2.v12, C.plus, tb(t, w.duaBelas, 0.35), { ...o, alir: pas, b: 'jantan' }); if (t > w.duaBelas - 0.1) simpul(g, 194, Lb(0, 'B+')[1], C.plus, pop(t, w.duaBelas - 0.1)); kbl(g, t, K2.g12, C.min, tb(t, w.duaBelas + 0.05, 0.5), { ...o, alir: pas, balik: true, a: 'kupas', b: 'jantan' });
  if (nn > 0) { const dy = (1 - nn) * -330, k = lerp(1.5, 1, clamp(nn)); g.save(); g.globalAlpha *= clamp(nn * 4); N.nanoNyata(g, NP[0], NP[1] + dy, NP[2] * k, { daya: pas, kaki: clamp(1 - ramp(t, w.nano + 0.12, w.nano + 0.3)), kedip: pas * (sin(t * 7) > 0 ? 1 : 0), tx: t > w.d8 && sin(t * 23) > 0.2 ? 0.9 : 0, t }); g.restore(); }
  kbl(g, t, K2.vin, C.plus, tb(t, w.vin - 0.12, 0.3), { ...o, alir: pas, jarak: 30, kec: 60, a: 'jantan', b: 'jantan', sk: 0.42 }); kbl(g, t, K2.gndN, C.min, tb(t, w.vin + 0.02, 0.3), { ...o, alir: pas, jarak: 30, kec: 60, a: 'jantan', b: 'jantan', sk: 0.42 });
  kbl(g, t, K2.v5, C.plus, tb(t, w.keluar - 0.05, 0.62), { ...o, alir: lima, a: 'jantan', b: 'jantan' }); kbl(g, t, K2.taut, C.min, tb(t, w.lima5 - 0.1, 0.5), { ...o, alir: lima, balik: true, a: 'jantan', b: 'jantan' });
  const al = t > w.nRelai + 0.45 ? 1 : 0; kbl(g, t, K2.vccS, C.plus, tb(t, w.nSensor - 0.2, 0.5), { ...o, alir: al, a: 'jantan', b: 'betina', sk: 0.62 }); kbl(g, t, K2.gndS, C.min, tb(t, w.nSensor - 0.05, 0.4), { ...o, alir: al, balik: true, a: 'jantan', b: 'betina' }); kbl(g, t, K2.vccR, C.plus, tb(t, w.nRelai - 0.12, 0.35), { ...o, alir: al, a: 'jantan', b: 'betina' }); kbl(g, t, K2.gndR, C.min, tb(t, w.nRelai, 0.35), { ...o, alir: al, balik: true, a: 'jantan', b: 'betina' });
  // sinyal
  kbl(g, t, K2.trig, C.hijau, tb(t, w.trig - 0.05, w.d9 - w.trig + 0.3), { ...o, alir: 0.95, kec: 210, a: 'jantan', b: 'betina' }); kbl(g, t, K2.echo, C.biru, tb(t, w.echo - 0.05, w.d8 - w.echo + 0.35), { ...o, alir: 0.95, kec: 210, a: 'betina', b: 'jantan' }); kbl(g, t, K2.in, C.kuning, tb(t, w.d12 - 0.15, 0.5), { ...o, alir: koil, kec: 210, a: 'jantan', b: 'betina' });
  // sorot & keterangan pin
  const S = (p, a, warna) => sorot(g, t, p, a, { warna, r: 18 }); S(Lb(KN + 7, 'g'), w.vin, C.plus); S(Lb(KN + 4, 'g'), w.lima5 - 0.1, C.plus); S(H2('VCC'), w.nSensor + 0.2, C.plus); S(Q2('VCC'), w.nRelai + 0.15, C.plus); S(H2('TRIG'), w.trig, C.hijau); S(Lb(KN - 4, 'c'), w.d9, C.hijau); S(H2('ECHO'), w.echo, C.biru); S(Lb(KN - 3, 'c'), w.d8, C.biru); S(Lb(KN - 7, 'c'), w.d12, '#FF8A00'); S(Q2('IN'), w.perintah - 0.1, '#FF8A00');
  const T = (n, x, y, a, warna) => tag(g, n, x, y, pop(t, a), warna); T('VIN', Lb(KN + 7, 'j')[0] + 46, 1246, w.vin, C.plus); T('GND', Lb(KN + 6, 'j')[0] - 46, 1246, w.vin + 0.15, C.min); T('5V', Lb(KN + 4, 'h')[0] - 36, 1196, w.lima5 - 0.1, C.plus); T('D9', Lb(KN - 4, 'a')[0] - 34, 928, w.d9, C.hijau); T('D8', Lb(KN - 3, 'a')[0] + 34, 928, w.d8, C.biru); T('D12', Lb(KN - 7, 'a')[0] - 42, 928, w.d12, '#E07A00');
  T('12 V', 300, 1246, w.duaBelas + 0.3, C.plus); T('5 V', 990, 850, w.lima5 + 0.3, C.plus);
  // nama komponen
  label(g, 'Arduino Nano', NP[0] + 10, 950, ada(t, w.nano + 0.35, w.vin + 0.1), { ukuran: 40, bg: '#FFD60A' }); const kpl = pop(t, w.pRelaiE + 0.5), nm = (d, h) => pop(t, d) * (1 - smooth(ramp(t, h - 0.1, h + 0.1))); label(g, 'Sensor ultrasonik HC-SR04', 640, 446, nm(w.m2a + 0.45, w.duaBelas) + kpl, { ukuran: 24 }); label(g, 'Modul relai 5 V', 345, 786, nm(w.m2a + 0.4, w.duaBelas), { ukuran: 24 }); label(g, 'Adaptor 12 V 2 A', 128, 640, nm(w.m2a + 0.35, w.nano) + kpl, { ukuran: 22 }); label(g, 'Papan proyek (breadboard)', 650, 1398, ada(t, w.otak + 0.1, w.duaBelas - 0.1), { ukuran: 28 });
  // tukang teriak & tukang nguping
  if (te) { const p = titik(L2.hc, N.HC.T); for (let i = 0; i < 4; i++) { const q = ((t - w.teriak) * 1.9 + i / 4 + 1) % 1; g.save(); g.globalAlpha *= (1 - q) * clamp(te); g.beginPath(); g.arc(p[0], p[1], 80 + q * 130, PI * 0.95, PI * 1.62); garis(g, 15, '#fff'); garis(g, 8, '#FF9F1C'); g.restore(); } label(g, 'WOOOIII!', 506, 452, te * (1 + 0.07 * sin(t * 34)), { ukuran: 46, bg: '#FF9F1C', rot: -0.12 }); }
  if (ng) { const p = titik(L2.hc, N.HC.R); telinga(g, p[0] + 118, p[1] - 2, 1.05 * ng, sin(t * 11) * 0.08); label(g, 'apa? apa?', 905, 660, ng, { ukuran: 32, bg: '#2475E8', fg: '#fff', rot: 0.05 }); }
  if (antara(t, w.pRelai - 0.02, w.pRelaiE + 0.3)) ledak(g, 520, 400, 'KLIK!', t - w.pRelai + 0.02, { ukuran: 58 });
  if (t > w.pRelaiE + 0.4) label(g, 'TRIG D9 · ECHO D8 · relai D12', 560, 1446, pop(t, w.pRelaiE + 0.4), { ukuran: 38, bg: '#FFD60A' });
  g.restore();
}
function telinga(g, x, y, s, r) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); const b = () => { g.beginPath(); g.moveTo(-18, 54); g.bezierCurveTo(-46, 10, -44, -60, 8, -62); g.bezierCurveTo(56, -62, 58, -4, 30, 18); g.bezierCurveTo(16, 30, 22, 60, 0, 66); g.bezierCurveTo(-10, 68, -14, 62, -18, 54); g.closePath(); }; b(); garis(g, 22, '#fff'); g.fillStyle = '#FFCFA6'; g.fill(); garis(g, 7); g.beginPath(); g.moveTo(-14, -8); g.bezierCurveTo(-12, -44, 34, -46, 32, -16); g.bezierCurveTo(30, 6, 6, 0, 8, 24); garis(g, 6, '#C97B4B'); g.restore(); }

/** Lapisan meja praktik: kertas naik dari bawah, turun lagi saat kembali ke ruangan. */
export function mejaPraktik(g, t) {
  for (const [a, b, f] of [[w.m1a, w.m1b, meja1], [w.m2a, w.m2b, meja2]]) if (t > a && t < b) { const y = (1 - easeOutBack(ramp(t, a, a + 0.42), 0.6)) * H + easeInOut(ramp(t, b - 0.36, b)) * H; g.save(); g.translate(0, y); g.beginPath(); g.rect(0, 0, W, H + 200); g.clip(); f(g, t); g.restore(); if (y > 1) { g.fillStyle = 'rgba(18,60,90,0.16)'; g.fillRect(0, y - 26, W, 16); g.fillStyle = '#12B5C9'; g.fillRect(0, y - 14, W, 16); } return y <= 1; } return false;
}

// ==================== RANGKAIAN DI BAWAH LANTAI ====================
export const RL = [196, 1192, 0.76], BT = [570, 1196, 0.45], AD = [1000, 1150, 0.46], BB = [569, 1206, 0.64], NN = (() => { const p = N.lubang(KN, 'c'), q = N.lubang(KN, 'g'); return [BB[0] + p[0] * 0.64, BB[1] + (p[1] + q[1]) / 2 * 0.64, 0.64]; })();
const Q = (n) => titik(RL, R1[n]), Bt = (n) => titik(BT, N.BAT[n]), Ad = (n) => titik(AD, N.ADP[n]), L = (k, b) => titik(BB, N.lubang(k, b)), atas = (p, y) => [p[0], y];
const KR = {
  tvp: [[100, 600], [100, 1396], atas(Q('NC'), 1396), Q('NC')], com: [Ad('PLUS'), atas(Ad('PLUS'), 1418), { h: [Ad('MIN')[0], 1418] }, atas(Q('COM'), 1418), Q('COM')], tvm: [[66, 600], [66, 1442], atas(Ad('MIN'), 1442), Ad('MIN')],
  out: [[330, 700], [330, 900], atas(Q('IN'), 900), Q('IN')], gnd: [[352, 700], [352, 922], atas(Q('GND'), 922), Q('GND')], vcc: [[374, 700], [374, 944], atas(Q('VCC'), 944), Q('VCC')], bp: [atas(Bt('PLUS'), Bt('PLUS')[1] + 12), atas(Bt('PLUS'), 944), [374, 944]], bm: [atas(Bt('MIN'), Bt('MIN')[1] + 12), atas(Bt('MIN'), 922), { h: [374, 922] }, [352, 922]],
  trig: [[412, 700], [412, 936], atas(L(KN - 4, 'a'), 936), L(KN - 4, 'a')], echo: [[426, 700], [426, 920], atas(L(KN - 3, 'a'), 920), L(KN - 3, 'a')], vccS: [[440, 700], [440, 904], atas(L(8, 'A+'), 904), L(8, 'A+')], gndS: [[453, 700], [453, 888], atas(L(9, 'A-'), 888), L(9, 'A-')],
  in: [L(KN - 7, 'a'), atas(L(KN - 7, 'a'), 940), atas(Q('IN'), 940), Q('IN')], gndR: [L(1, 'A-'), atas(L(1, 'A-'), 958), atas(Q('GND'), 958), Q('GND')], vccR: [L(0, 'A+'), atas(L(0, 'A+'), 976), atas(Q('VCC'), 976), Q('VCC')],
  vin12: [[948, 1418], [948, L(24, 'B+')[1]], L(24, 'B+')], g12: [[928, 1442], { v: [928, 1418] }, [928, L(24, 'B-')[1]], L(24, 'B-')], vin: [L(15, 'B+'), L(KN + 7, 'j')], gndN: [L(KN + 6, 'j'), atas(L(KN + 6, 'j'), L(0, 'B-')[1])], v5: [L(KN + 4, 'h'), atas(L(17, 'A+'), L(KN + 4, 'h')[1]), L(17, 'A+')], taut: [L(21, 'B-'), L(21, 'A-')],
};
/** Rangkaian yang sudah terpasang, terlihat di bawah lantai sepanjang cerita. */
export function rangkaian(g, t) {
  if (t < w.m1a + 0.4) return; const dua = t > w.m2a + 0.4, p1 = w.pasang + 0.1, buang = ramp(t, p1, p1 + 0.55), arus = M.tvArus(t), pos = M.relaiPos(t), koil = clamp(pos), det = M.deteksi(t), o = { w: 9, jarak: 42 }, j = { ...o, w: 7, jarak: 34 };
  const sx = clamp(ada(t, w.relai - 0.3, w.mundur - 0.1, 0.35, 0.3) + ada(t, w.klik2 - 0.4, w.sabar - 0.3, 0.3, 0.3) + ada(t, w.tahu - 0.2, w.s4 - 0.2, 0.3, 0.3));
  kbl(g, t, KR.tvm, C.min, 1, { ...o, alir: arus, b: 'kupas', sk: 0.7 }); kbl(g, t, KR.com, C.plus, 1, { ...o, alir: arus, a: 'kupas', b: 'kupas', sk: 0.7 }); kabel(g, KR.tvp, C.plus, { w: 9, alir: arus, t, kec: 130, jarak: 42, balik: true, redup: (1 - arus) * 0.55 });
  if (!dua) { const s = 1 - easeInOut(ramp(t, p1, p1 + 0.3)), al = s > 0.99 ? 0.9 : 0; for (const [q, c, b, a] of [[KR.vcc, C.plus, false, al], [KR.gnd, C.min, true, al], [KR.out, C.hijau, false, det]]) kbl(g, t, q, c, s, { ...o, alir: a, balik: b, b: 'betina', sk: 0.6, kec: c === C.hijau ? 240 : 110 }); kbl(g, t, KR.bp, C.plus, s, { ...o, alir: al, kec: 110 }); kbl(g, t, KR.bm, C.min, s, { ...o, alir: al, kec: 110, balik: true }); simpul(g, 374, 944, C.plus, 0.8 * s); simpul(g, 352, 922, C.min, 0.8 * s); }
  N.relaiNyata(g, ...RL, { balik: true, daya: 1, koil, posisi: pos, sinarX: sx, alir: arus, t }); N.adaptorNyata(g, ...AD);
  if (!dua && buang < 1) N.bateraiNyata(g, BT[0] + buang * 160, BT[1] - sin(buang * PI) * 130 + buang * buang * 900, BT[2], { rot: buang * 2.6 });
  if (dua) {
    N.breadboardNyata(g, ...BB, { rel: { 'A+': 1, 'A-': 1, 'B+': 1, 'B-': 1 } }); const zen = w.sabar - 0.25, sb = clamp(ada(t, zen, w.senam - 0.4)); N.nanoNyata(g, ...NN, { t, wajah: sb, zen: antara(t, w.mati - 0.05, w.ayam2 - 0.2) ? 0 : 1, daya: 1, kedip: sin(t * 7) > 0 ? 1 : 0, tx: sin(t * 23) > 0.2 ? 0.8 : 0 }); if (sb > 0.02) peci(g, NN[0] - 66 * NN[2], NN[1] - 45 * NN[2] + sin(t * 1.8), sb * 0.62);
    kbl(g, t, KR.vin12, C.plus, 1, { ...j, alir: 0.9, b: 'jantan', sk: 0.42 }); kbl(g, t, KR.g12, C.min, 1, { ...j, alir: 0.9, balik: true, b: 'jantan', sk: 0.42 }); simpul(g, 948, 1418, C.plus, 0.7); simpul(g, 928, 1442, C.min, 0.7);
    for (const [q, c, b, a, ka, kb, sk] of [[KR.vin, C.plus, 0, 0.9, 'jantan', 'jantan', 0.3], [KR.gndN, C.min, 0, 0.9, 'jantan', 'jantan', 0.3], [KR.v5, C.plus, 0, 0.9, 'jantan', 'jantan', 0.42], [KR.taut, C.min, 1, 0.9, 'jantan', 'jantan', 0.42], [KR.vccR, C.plus, 0, 0.9, 'jantan', 'betina', 0.42], [KR.gndR, C.min, 1, 0.9, 'jantan', 'betina', 0.42], [KR.in, C.kuning, 0, koil, 'jantan', 'betina', 0.42], [KR.trig, C.hijau, 1, 0.95, null, 'jantan', 0.42], [KR.echo, C.biru, 0, 0.95, null, 'jantan', 0.42], [KR.vccS, C.plus, 1, 0.9, null, 'jantan', 0.42], [KR.gndS, C.min, 0, 0.9, null, 'jantan', 0.42]]) kbl(g, t, q, c, 1, { ...j, alir: a, balik: !!b, a: ka, b: kb, sk, kec: c === C.hijau || c === C.biru ? 200 : 100 });
  }
}
/** Rangkaian inframerah versi pendek untuk sampul: sambungan sama, kabel turun sependek mungkin supaya tidak terpotong aplikasi. */
export function rangkaianSampul(g, t) {
  const R = [236, 1046, 0.5], T = [545, 1050, 0.37], A = [905, 1034, 0.28], q = (n) => titik(R, R1[n]), b = (n) => titik(T, N.BAT[n]), a = (n) => titik(A, N.ADP[n]), o = { w: 8, jarak: 38, alir: 0.9 }, y1 = 882, y2 = 902, yb = 1188, yc = 1207, [vx] = q('VCC'), [gx] = q('GND');
  kbl(g, t, [[66, 600], [66, yc], atas(a('MIN'), yc), a('MIN')], C.min, 1, { ...o, alir: 0, b: 'kupas', sk: 0.5 }); kbl(g, t, [a('PLUS'), atas(a('PLUS'), yb), { h: [a('MIN')[0], yb] }, atas(q('COM'), yb), q('COM')], C.plus, 1, { ...o, alir: 0, a: 'kupas', b: 'kupas', sk: 0.5 }); kabel(g, [[100, 600], [100, yb], atas(q('NC'), yb), q('NC')], C.plus, { w: 8 });
  for (const [n, c, balik] of [['VCC', C.plus, false], ['GND', C.min, true], ['IN', C.hijau, false]]) kbl(g, t, [atas(q(n), 700), q(n)], c, 1, { ...o, w: 6, balik, b: 'betina', sk: 0.36 });
  kbl(g, t, [atas(b('PLUS'), b('PLUS')[1] + 10), atas(b('PLUS'), y2), [vx, y2]], C.plus, 1, o); kbl(g, t, [atas(b('MIN'), b('MIN')[1] + 10), atas(b('MIN'), y1), { h: [vx, y1] }, [gx, y1]], C.min, 1, { ...o, balik: true }); simpul(g, vx, y2, C.plus, 0.6); simpul(g, gx, y1, C.min, 0.6);
  N.relaiNyata(g, ...R, { balik: true, daya: 1, koil: 1, posisi: 1, sinarX: 1, alir: 0, t }); N.adaptorNyata(g, ...A); N.bateraiNyata(g, ...T);
}
/** Peci kecil untuk Nano yang sedang sabar. */
function peci(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-46, 2); g.lineTo(-40, -46); g.quadraticCurveTo(0, -58, 40, -46); g.lineTo(46, 2); g.quadraticCurveTo(0, 14, -46, 2); g.closePath(); garis(g, 12, '#fff'); g.fillStyle = '#23222B'; g.fill(); garis(g, 4.5); g.beginPath(); g.moveTo(-45, -6); g.quadraticCurveTo(0, 6, 45, -6); garis(g, 7, '#F2B73C'); g.restore(); }
for (const c of [CM1, CM2]) c.panggang(TOTAL + 0.1);
