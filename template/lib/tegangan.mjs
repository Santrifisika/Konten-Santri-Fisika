// Komponen tegangan tinggi & perangkap laser bergaya komik: raket nyamuk, baterai, trafo inti cincin, dioda, kapasitor, petir, LDR, laser, solenoid, kandang.
import { INK, rrect, ellipse, poly, ink, clamp, lerp, font, rng, smooth, ramp } from './core.mjs';
import { glow } from './elektronik.mjs';
import { mata } from './hewan.mjs';
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
const stroke2 = (g, w, col, out = 7) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = w + out; g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
const teks = (g, s, x, y, size, col = INK, align = 'center') => { g.font = font(size); g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y + size * 0.06); };

/** Kilat bergerigi dari a ke b; bentuk berganti ±14x per detik. */
export function petir(g, x1, y1, x2, y2, { t = 0, w = 12, amp = 0.16, n = 7, seed = 1, col = '#FFE24A', alpha = 1, fps = 14 } = {}) {
  const R = rng((Math.floor(t * fps) + 3) * 131 + seed * 977), L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L, ny = (x2 - x1) / L; const P = [[x1, y1]]; R(); for (let i = 1; i < n; i++) { const k = i / n, o = (R() - 0.5) * 2 * amp * L; P.push([lerp(x1, x2, k) + nx * o, lerp(y1, y2, k) + ny * o]); } P.push([x2, y2]);
  g.save(); g.globalAlpha *= alpha; g.lineJoin = 'miter'; g.lineCap = 'round'; for (const [c, ww] of [[INK, w + 9], [col, w], ['#fff', w * 0.4]]) { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.strokeStyle = c; g.lineWidth = ww; g.stroke(); } g.restore();
}
/** Lambang kilat gemuk; wajah: null | 'sangar' | 'tua' */
export function kilat(g, x, y, s = 1, { col = '#FFD23F', wajah = null, rot = 0, t = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); poly(g, [[22, -150], [-78, 14], [-14, 14], [-44, 150], [84, -34], [16, -34], [62, -150]]); ink(g, col, 9);
  if (wajah) { const m = wajah === 'tua' ? 'open' : 'angry'; mata(g, -16, -26, 15, m, 0.1); mata(g, 24, -26, 15, m, 0.1); if (wajah === 'tua') { for (const a of [-16, 24]) { g.beginPath(); g.moveTo(a - 16, -48); g.lineTo(a + 14, -48 + (a < 0 ? -8 : 8) * -0.6); g.strokeStyle = '#fff'; g.lineWidth = 9; g.lineCap = 'round'; g.stroke(); } g.beginPath(); g.moveTo(-22, 2); g.quadraticCurveTo(4, -10, 30, 2); g.quadraticCurveTo(28, 44, 4, 58); g.quadraticCurveTo(-20, 44, -22, 2); g.closePath(); ink(g, '#fff', 6); g.beginPath(); g.arc(4, 8, 7, 0.2, PI - 0.2); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); } else { g.beginPath(); g.moveTo(-8, 2); g.lineTo(4, 10); g.lineTo(14, 2); g.lineTo(24, 10); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); } }
  g.restore();
}
/** Raket nyamuk listrik. Titik (x,y) = genggaman tangan; kepala ke atas pada rot=0. Tinggi total ±470. */
export function raket(g, x, y, s = 1, { rot = 0, zap = 0, t = 0, tombol = 0, led = 1 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); const cy = -300;
  g.beginPath(); g.moveTo(-20, -60); g.lineTo(-46, -196); g.moveTo(20, -60); g.lineTo(46, -196); stroke2(g, 15, '#FF8A34');
  g.save(); ellipse(g, 0, cy, 118, 138); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fill(); g.clip(); for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * 18, cy - 150); g.lineTo(i * 18, cy + 150); g.strokeStyle = i % 2 ? '#F2383F' : '#2F7DE1'; g.lineWidth = 4.5; g.stroke(); } g.globalAlpha *= 0.55; for (let i = -7; i <= 7; i++) { g.beginPath(); g.moveTo(-130, cy + i * 19); g.lineTo(130, cy + i * 19); g.strokeStyle = '#8A93A0'; g.lineWidth = 2.5; g.stroke(); } g.restore();
  ellipse(g, 0, cy, 118, 138); stroke2(g, 20, '#FF8A34', 12);
  if (zap > 0) for (let i = 0; i < 4; i++) petir(g, -80 + i * 50, cy - 90 + (i % 2) * 40, -50 + i * 46, cy + 80 - (i % 2) * 50, { t, seed: i + 2, w: 9, alpha: zap });
  rrect(g, -30, -76, 60, 176, 24); ink(g, '#2F9BE8', 9); rrect(g, -30, 66, 60, 34, 14); ink(g, '#1F6FB5', 7); ellipse(g, 0, -34, 15, 15 - tombol * 3); ink(g, '#F2383F', 6); ellipse(g, 0, -62, 6, 6); ink(g, led ? '#8CFF6B' : '#777', 3); g.restore();
}
/** Baterai Li-ion 18650 mendatar; + di kiri bila flip. Panjang 290. muka = ekspresi mata */
export function baterai(g, x, y, s = 1, { rot = 0, flip = false, label = '3,7 V', eye = null, col = '#2EB872', mulut = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); const f = flip ? -1 : 1; rrect(g, f > 0 ? 126 : -148, -19, 22, 38, 6); ink(g, '#D5DEE8', 6); rrect(g, -134, -44, 268, 88, 16); ink(g, col, 8); g.save(); rrect(g, -130, -40, 260, 80, 13); g.clip(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-134, -32, 268, 14); g.fillStyle = '#1F1E24'; g.fillRect(f > 0 ? -134 : 98, -44, 36, 88); g.restore();
  teks(g, '+', f * 100 - (f < 0 ? 4 : -4), 0, 50, '#fff'); teks(g, '–', -f * 116, -3, 46, '#fff'); if (eye) { mata(g, -58, -4, 17, eye, 0.2); mata(g, -14, -4, 17, eye, 0.2); g.beginPath(); if (mulut) g.arc(-36, 32, 9, PI, 0); else g.arc(-36, 16, 10, 0.2, PI - 0.2); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); teks(g, label, 38, 0, 34, '#fff'); } else teks(g, label, 0, 0, 50, '#fff'); g.restore();
}
/** Transistor bermuka. legs 'kiri' → urutan atas ke bawah pins; ujung kaki x-105s, jarak 40s. awake 0..1 */
export function transistor2(g, x, y, s = 1, { awake = 0, pins = ['C', 'B', 'E'], label = 'BC547', t = 0, side = -1, daya = false } = {}) {
  if (awake > 0) glow(g, x, y, 150 * s, '#FFE24A', 0.75 * awake); g.save(); g.translate(x, y + (awake > 0.5 ? sin(t * 26) * 2 : 0)); g.scale(s, s);
  pins.forEach((p, i) => { const py = (i - 1) * 40; g.beginPath(); g.moveTo(side * 46, py * 0.8); g.lineTo(side * 66, py); g.lineTo(side * 105, py); stroke2(g, 7, '#D5DEE8'); });
  if (daya) { rrect(g, -58, -66, 116, 132, 10); ink(g, '#3A3F4A', 8); ellipse(g, 40, 0, 10, 10); ink(g, '#CBD6E2', 5); } else { g.beginPath(); g.moveTo(side * 48, -58); g.lineTo(0, -58); g.arc(0, 0, 58, -PI / 2, PI / 2, side > 0); g.lineTo(side * 48, 58); g.closePath(); ink(g, '#3A3F4A', 8); }
  const m = awake > 0.5 ? 'wide' : 'closed', o = daya ? -12 : 4; if (awake > 0.5) { mata(g, o - 17, -14, 14, m, 0); mata(g, o + 17, -14, 14, m, 0); } else for (const a of [-17, 17]) { g.beginPath(); g.arc(o + a, -16, 10, 0.3, PI - 0.3); g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke(); }
  if (awake > 0.5) { ellipse(g, o, 9, 9, 8); ink(g, '#F2545B', 4); } else { ellipse(g, o, 9, 5, 4); g.fillStyle = '#fff'; g.fill(); } teks(g, label, o, 38, daya ? 25 : 22, '#fff');
  pins.forEach((p, i) => { const py = (i - 1) * 40; teks(g, p, side * 84, py - 17, 23, '#C8202A'); }); g.restore();
  return pins.map((p, i) => [x + side * 105 * s, y + (i - 1) * 40 * s]);
}
/** Trafo inti cincin. fluks -1..1 = medan magnet di inti; fase = posisi panah berjalan. Terminal lihat keluaran. */
export function trafo(g, x, y, s = 1, { fluks = 0, fase = 0, hot = 0, name = true } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  rrect(g, -162, -173, 340, 370, 20); g.fillStyle = 'rgba(40,20,10,0.2)'; g.fill(); rrect(g, -170, -185, 340, 370, 20); ink(g, '#A9B4C4', 9); rrect(g, -84, -106, 168, 212, 10); ink(g, '#F2FBFF', 8);
  // garis medan magnet di dalam inti
  const a = Math.abs(fluks), d = fluks < 0 ? -1 : 1; if (a > 0.02) { g.save(); g.globalAlpha *= clamp(a * 1.3); for (const o of [-20, 6, 30]) { rrect(g, -127 - o, -146 - o * 0.9, 254 + 2 * o, 292 + 1.8 * o, 26); g.strokeStyle = o === 6 ? '#B26BFF' : '#D6B0FF'; g.lineWidth = o === 6 ? 13 : 7; g.setLineDash([34, 26]); g.lineDashOffset = -fase * 60 * d; g.stroke(); } g.setLineDash([]); g.restore();
    g.save(); g.globalAlpha *= clamp(a * 1.6); for (const [px, py, r] of [[0, -146, 0], [0, 146, PI]]) { g.save(); g.translate(px, py); g.rotate(r + (d < 0 ? PI : 0)); poly(g, [[-24, -22], [26, 0], [-24, 22]]); ink(g, '#9B5DE5', 6); g.restore(); } g.restore(); }
  const coil = (cx, y0, y1, n, w, col, ww) => { for (let i = 0; i < n; i++) { const yy = lerp(y0, y1, n > 1 ? i / (n - 1) : 0.5), dy = (y1 - y0) / n * 0.4; g.beginPath(); g.moveTo(cx - w, yy + dy * 0.5); g.quadraticCurveTo(cx, yy - dy * 1.4 + 8, cx + w, yy - dy * 0.5); stroke2(g, ww, col, ww > 6 ? 7 : 4.5); } };
  coil(-127, -92, -42, 3, 53, '#2EB872', 11); coil(-127, 8, 92, 5, 53, '#F2383F', 11); coil(127, -98, 98, 19, 53, hot > 0.5 ? '#5CB3FF' : '#2F7DE1', 5);
  if (name) { teks(g, 'inti besi', 0, -2, 27, '#7B8B9A'); }
  g.restore();
  const P = (a, b) => [x + a * s, y + b * s]; return { fT: P(-215, -92), fB: P(-215, -36), pT: P(-215, 8), pB: P(-215, 95), sT: P(215, -98), sB: P(215, 98), lead: (gg, w = 7) => { for (const [a, b, c] of [[-92, '#2EB872', -1], [-36, '#2EB872', -1], [8, '#F2383F', -1], [95, '#F2383F', -1], [-98, '#2F7DE1', 1], [98, '#2F7DE1', 1]]) { gg.beginPath(); gg.moveTo(...P(c * 178, a)); gg.lineTo(...P(c * 215, a)); stroke2(gg, w, b, 6); } } };
}
/** Dioda; arus maju ke arah rot (kanan). Gelang perak = katoda. Panjang kaki ±len */
export function dioda(g, x, y, s = 1, { rot = 0, on = 0, len = 62 } = {}) { if (on > 0) glow(g, x, y, 90 * s, '#FFE24A', 0.8 * on); g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.beginPath(); g.moveTo(-len, 0); g.lineTo(len, 0); stroke2(g, 6, '#D5DEE8'); rrect(g, -38, -20, 76, 40, 8); ink(g, '#3A3F4A', 7); g.fillStyle = '#E6EDF5'; g.fillRect(17, -17, 11, 34); poly(g, [[-22, -11], [0, 0], [-22, 11]]); g.fillStyle = on > 0.3 ? '#FFE24A' : '#8A93A0'; g.fill(); g.restore(); }
/** Kapasitor keramik; isi 0..1 = muatan tersimpan. rot 0 = kaki kiri & kanan. plus: sisi + (1 kanan, -1 kiri) */
export function kapasitor(g, x, y, s = 1, { rot = 0, isi = 0, kode = '101', len = 62, plus = 1, t = 0 } = {}) { if (isi > 0) glow(g, x, y, (70 + 30 * isi) * s, '#FFE24A', 0.75 * isi); g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.beginPath(); g.moveTo(-len, 0); g.lineTo(len, 0); stroke2(g, 6, '#D5DEE8'); ellipse(g, 0, 0, 36, 36); ink(g, '#2F9BE8', 7); g.save(); ellipse(g, 0, 0, 32, 32); g.clip(); if (isi > 0) { g.fillStyle = 'rgba(255,226,74,0.95)'; const h = 64 * isi; g.rotate(-rot); g.fillRect(-34, 32 - h + sin(t * 9) * 2, 68, h + 4); } g.restore(); g.rotate(-rot); teks(g, kode, 0, 0, 25, isi > 0.45 ? INK : '#fff'); g.restore(); }
/** LDR menghadap kiri (terang 0..1). Kaki atas & bawah di ±74s. */
export function ldr(g, x, y, s = 1, { terang = 0, t = 0, wajah = true } = {}) {
  if (terang > 0.1) glow(g, x, y, 120 * s, '#FF5B5B', 0.55 * terang); g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, -78); g.lineTo(0, 78); stroke2(g, 7, '#D5DEE8'); ellipse(g, 0, 0, 52, 52); ink(g, '#F3D9A8', 8); g.beginPath(); g.moveTo(-34, -26); for (let i = 0; i < 5; i++) { const yy = -26 + i * 13; g.lineTo(i % 2 ? -34 : 34, yy); g.lineTo(i % 2 ? -34 : 34, yy + (i < 4 ? 13 : 0)); } g.strokeStyle = terang > 0.5 ? '#FF4D4D' : '#C8202A'; g.lineWidth = 7; g.lineJoin = 'round'; g.stroke(); g.restore();
  return { a: [x, y - 78 * s], b: [x, y + 78 * s] };
}
/** Modul dioda laser menghadap kanan; ujung sinar di (x+66s,y). Kabel di kiri: + (y-12), – (y+12) */
export function laser(g, x, y, s = 1, { on = 1, rot = 0 } = {}) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); for (const [yy, c] of [[-12, '#F2383F'], [12, '#3A3F4A']]) { g.beginPath(); g.moveTo(-50, yy); g.lineTo(-76, yy); stroke2(g, 7, c, 6); } rrect(g, -52, -27, 92, 54, 10); ink(g, '#E9A923', 8); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(-42, -19, 72, 8); rrect(g, 38, -17, 22, 34, 6); ink(g, '#8A5A12', 6); ellipse(g, 61, 0, 6, 9); ink(g, on ? '#FF4D4D' : '#777', 4); g.restore(); }
export function sinar(g, x1, y1, x2, y2, { t = 0, a = 1 } = {}) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.lineCap = 'round'; for (const [c, w] of [['rgba(255,60,60,0.28)', 34 + sin(t * 20) * 4], ['#FF3B3B', 13], ['#FFD9D9', 5]]) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } glow(g, x2, y2, 46, '#FF8A8A', 0.9); g.restore(); }
/** Solenoid tegak: kumparan membuka, inti tertarik saat k=1. Inti menjulur ke kanan. Kaki atas & bawah ±92s */
export function solenoid(g, x, y, s = 1, { k = 0, t = 0, julur = 96 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, -92); g.lineTo(0, 92); stroke2(g, 7, '#D5DEE8'); const px = lerp(julur, 22, k); rrect(g, -58 + 6, -15, 110 + px - 30, 30, 6); ink(g, '#CBD6E2', 7); ellipse(g, 28 + px, 0, 9, 9); 
  rrect(g, -72, -50, 124, 100, 12); ink(g, 'rgba(255,255,255,0.35)', 0); for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-62 + i * 17, 42); g.quadraticCurveTo(-52 + i * 17, 0, -56 + i * 17, -42); stroke2(g, 10, k > 0.3 ? '#FFB400' : '#E0803A', 7); } for (const a of [-74, 52]) { rrect(g, a - 6, -56, 16, 112, 5); ink(g, '#5B6B7C', 6); }
  if (k > 0.3) { g.save(); g.globalAlpha *= 0.6 + 0.4 * sin(t * 30); for (const r of [70, 92]) { g.beginPath(); g.ellipse(-10, 0, r, r * 0.92, 0, PI * 1.15, PI * 1.85); g.strokeStyle = '#9B5DE5'; g.lineWidth = 7; g.stroke(); } g.restore(); } g.restore(); return { a: [x, y - 92 * s], b: [x, y + 92 * s], tip: [x + (30 + px) * s, y] };
}
/** Kandang perangkap (dilihat dari samping), pintu geser di kiri. (x,y) = kiri-bawah lantai kandang. pintu 0 terbuka … 1 tertutup */
export const KD = { w: 640, h: 300, pintuX: 24, laserX: 190, angkat: 250 };
export function kandangBelakang(g, x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); rrect(g, 0, -KD.h, KD.w, KD.h, 14); g.fillStyle = 'rgba(255,255,255,0.72)'; g.fill(); g.strokeStyle = 'rgba(90,110,130,0.35)'; g.lineWidth = 5; for (let i = 1; i < 16; i++) { g.beginPath(); g.moveTo(i * 40, -KD.h); g.lineTo(i * 40, 0); g.stroke(); } g.restore(); }
export function kandangDepan(g, x, y, s = 1, { pintu = 0, laserOn = 1, putus = 0, t = 0, kunci = 0, alat = true } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); const by = putus < 0 ? putus : -14; if (laserOn) sinar(g, KD.laserX, -KD.h + 34, KD.laserX, by, { t });
  g.strokeStyle = INK; for (let i = 6; i < 16; i += 1) { g.beginPath(); g.moveTo(i * 40, -KD.h); g.lineTo(i * 40, 0); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.strokeStyle = '#8FA3B8'; g.lineWidth = 4.5; g.stroke(); }
  rrect(g, -14, -18, KD.w + 28, 34, 10); ink(g, '#2EB872', 8); rrect(g, -4, -KD.h - 14, KD.w + 8, 30, 10); ink(g, '#2EB872', 8); rrect(g, KD.w - 12, -KD.h, 24, KD.h, 6); ink(g, '#2EB872', 7);
  if (alat) { laser(g, KD.laserX, -KD.h + 4, 0.62, { on: laserOn, rot: PI / 2 }); ellipse(g, KD.laserX, -10, 24, 13); ink(g, '#F3D9A8', 6); g.beginPath(); g.moveTo(KD.laserX - 14, -10); g.lineTo(KD.laserX + 14, -10); g.strokeStyle = '#C8202A'; g.lineWidth = 5; g.stroke(); }
  // rel + pintu geser
  for (const a of [KD.pintuX - 22, KD.pintuX + 22]) { rrect(g, a - 5, -KD.h - KD.angkat - 22, 10, KD.h + KD.angkat + 14, 4); ink(g, '#CBD6E2', 5); }
  const py = lerp(-KD.angkat, 0, pintu); rrect(g, KD.pintuX - 14, -KD.h + py + 4, 28, KD.h - 14, 5); ink(g, '#FF8A34', 7); for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(KD.pintuX - 10, -KD.h + py + i * 56); g.lineTo(KD.pintuX + 10, -KD.h + py + i * 56); g.strokeStyle = '#B4541A'; g.lineWidth = 5; g.stroke(); }
  // solenoid pengunci di atas kandang; ujungnya menahan pintu
  if (alat) { const sx = 150, sy = -KD.h - 56, L = lerp(104, 34, kunci); rrect(g, sx - L, sy - 9, L + 10, 18, 4); ink(g, '#CBD6E2', 6); rrect(g, sx, sy - 34, 96, 62, 8); ink(g, '#FFD9B0', 7); for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(sx + 12 + i * 14, sy - 30); g.lineTo(sx + 12 + i * 14, sy + 24); g.strokeStyle = kunci > 0.2 ? '#FFB400' : '#E0803A'; g.lineWidth = 8; g.stroke(); } rrect(g, sx + 118, sy - 44, 130, 72, 10); ink(g, '#2F9BE8', 7); teks(g, '5 V', sx + 183, sy - 8, 42, '#fff'); }
  g.restore();
}
/** Perangkap listrik pabrikan: kotak dengan dua pelat logam. (x,y)=tengah lantai. arus 0..1 = pelat tersambung */
export function kotakPelat(g, x, y, s = 1, { arus = 0, t = 0, depan = false } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); if (!depan) { rrect(g, -330, -250, 660, 250, 26); ink(g, '#FFE9C9', 9); rrect(g, 210, -250, 120, 250, 20); ink(g, '#FF8A34', 9); kilat(g, 270, -150, 0.42); teks(g, 'HV', 270, -56, 40, '#fff'); for (const [a, c] of [[-280, '#FF6B6B'], [-34, '#5AA9FF']]) { rrect(g, a, -26, 220, 26, 5); ink(g, c, 7); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(a + 12, -20, 190, 5); } teks(g, '+', -300 + 14, -56, 40, '#C8202A'); }
  else { if (arus > 0) { petir(g, -150, -20, -90, -70, { t, w: 8, seed: 3, alpha: arus }); petir(g, 60, -20, 30, -70, { t, w: 8, seed: 5, alpha: arus }); } rrect(g, -344, -8, 688, 26, 10); ink(g, '#8A5A2B', 8); } g.restore();
}
/** Meter bar tegangan horizontal: nilai/maks dengan garis ambang */
export function meter(g, x, y, w, h, k, { ambang = null, col = '#FFB400', bg = '#fff' } = {}) { rrect(g, x, y, w, h, h / 2); ink(g, bg, 7); g.save(); rrect(g, x + 5, y + 5, w - 10, h - 10, h / 2 - 5); g.clip(); g.fillStyle = col; g.fillRect(x, y, w * clamp(k), h); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(x, y + 8, w * clamp(k), h * 0.2); g.restore(); rrect(g, x, y, w, h, h / 2); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); if (ambang !== null) { const ax = x + w * ambang; g.beginPath(); g.moveTo(ax, y - 16); g.lineTo(ax, y + h + 16); g.setLineDash([]); stroke2(g, 6, '#F2383F', 6); } }
