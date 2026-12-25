// Dua rangkaian inti bergaya komik, letak & warna kabel mengikuti gambar acuan:
// (1) perangkap nyamuk: 18650 + D882 + trafo step up + pengganda tegangan + raindrop sensor (YL-83); (2) perangkap tikus: BC547 + LDR + laser + relai + raindrop sensor + pembangkit 2.000 V dari rangkaian (1).
import { INK, rrect, ellipse, poly, ink, clamp, lerp, font, smooth, easeOutBack, chip } from './core.mjs';
import { glow, wire, node, resistor, KABEL } from './elektronik.mjs';
import { petir, dioda, sinar, kilat } from './tegangan.mjs';
import { mata } from './hewan.mjs';
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
const garis = (g, pts, w, col, out = 6) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.strokeStyle = INK; g.lineWidth = w + out; g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
const teks = (g, s, x, y, size, col = INK, align = 'center') => { g.font = font(size); g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y + size * 0.06); };
const K1 = ['#8B5A2B', '#1F1E24', '#F2383F', '#FFD23F']; // gelang 1 kΩ: cokelat-hitam-merah-emas
export const BIRU = '#2F6FE8';
/** muka kecil komponen: tidur / melek */
function muka(g, x, y, r, awake) { if (awake > 0.5) { mata(g, x - r * 1.35, y, r, 'wide', 0); mata(g, x + r * 1.35, y, r, 'wide', 0); } else for (const a of [-1.35, 1.35]) { g.beginPath(); g.arc(x + a * r, y - r * 0.2, r * 0.75, 0.3, PI - 0.3); g.strokeStyle = INK; g.lineWidth = r * 0.42 + 4; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = r * 0.36; g.stroke(); } }

/** Tetes air; (x,y) = pusat perut tetes */
export function tetes(g, x, y, s = 1, col = '#5BB8FF') { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, -46); g.bezierCurveTo(10, -20, 30, -4, 30, 16); g.bezierCurveTo(30, 36, 16, 46, 0, 46); g.bezierCurveTo(-16, 46, -30, 36, -30, 16); g.bezierCurveTo(-30, -4, -10, -20, 0, -46); g.closePath(); ink(g, col, 7); g.fillStyle = 'rgba(255,255,255,0.75)'; ellipse(g, -11, 16, 6, 12, 0.3); g.fill(); g.restore(); }
/** Raindrop sensor YL-83 (dua jalur logam berseling yang tidak bersentuhan). sisi 1 = terminal di kanan, -1 = kiri. pol 0..1 mewarnai kedua sisir. */
export function raindropSensor(g, x, y, w = 500, h = 270, { sisi = 1, pol = 0, zap = 0, t = 0, polos = false } = {}) {
  g.save(); g.translate(x, y); g.fillStyle = 'rgba(40,20,10,0.22)'; rrect(g, -w / 2 + 8, -h / 2 + 13, w, h, 22); g.fill(); rrect(g, -w / 2, -h / 2, w, h, 22); ink(g, '#343844', 9);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { ellipse(g, a * (w / 2 - 24), b * (h / 2 - 24), 12, 12); ink(g, '#E6F6FF', 5); }
  const a0 = -w / 2 + 52, b0 = w / 2 - 80, top = -h / 2 + 24, bot = h / 2 - 24, n = Math.round((b0 - a0) / 27 / 2) * 2, p = (b0 - a0) / n, bw = p * 0.54, bus = 13; const A = [], B = [];
  A.push([a0, top, b0 - a0 + bw, bus]); B.push([a0, bot - bus, b0 - a0 + bw, bus]); for (let i = 0; i < n; i++) (i % 2 ? B : A).push([a0 + i * p, i % 2 ? top + 28 : top, bw, bot - top - 28]);
  A.push([b0, top, bw, -13 - top], [b0, -26, w / 2 - 30 - b0, 13]); B.push([b0, 13, bw, bot - 13], [b0, 13, w / 2 - 30 - b0, 13]);
  g.save(); if (sisi < 0) g.scale(-1, 1); for (const [L, col] of [[A, '#FF7B7B'], [B, '#7DB6FF']]) { g.fillStyle = '#DCE6EF'; for (const r of L) g.fillRect(...r); if (pol > 0) { g.save(); g.globalAlpha *= pol; g.fillStyle = col; for (const r of L) g.fillRect(...r); g.restore(); } } g.fillStyle = 'rgba(255,255,255,0.6)'; for (const L of [A, B]) for (const r of L.slice(1, -2)) g.fillRect(r[0] + 2, r[1] + 8, bw * 0.28, r[3] - 16); g.restore();
  if (zap > 0) for (let i = 0; i < 6; i++) petir(g, sisi * (a0 + 20 + i * (b0 - a0) / 6), top + 30 + (i * 53) % 90, sisi * (a0 + 60 + i * (b0 - a0) / 6), bot - 30 - (i * 37) % 70, { t, seed: i + 3, w: 7, alpha: zap });
  if (!polos) for (const yy of [-19, 19]) { ellipse(g, sisi * (w / 2 - 34), yy, 11, 11); ink(g, '#FFD23F', 5); }
  if (!polos && h > 200) { g.save(); g.translate(sisi * (w / 2 - 25), -(h / 2 - 8) / 2); g.rotate(sisi * PI / 2); teks(g, 'YL-83', 0, 0, 18 * h / 236, '#E6F6FF'); g.restore(); }
  g.restore(); return { a: [x + sisi * (w / 2 - 34), y - 19], b: [x + sisi * (w / 2 - 34), y + 19] };
}
/** Kapasitor cakram biru 101 3KV. d = arah kaki (1 kanan, -1 kiri); kaki berakhir di (±125,-45) & (±110,45). isi 0..1 */
export function cakram(g, x, y, s = 1, { d = 1, isi = 0, t = 0 } = {}) {
  if (isi > 0.02) glow(g, x, y, (95 + 40 * isi) * s, '#FFE24A', 0.8 * isi); g.save(); g.translate(x, y); g.scale(s, s); garis(g, [[d * 60, -45], [d * 125, -45]], 6, '#D5DEE8'); garis(g, [[d * 60, 45], [d * 110, 45]], 6, '#D5DEE8');
  const b = () => { g.beginPath(); g.moveTo(d * 88, -52); g.quadraticCurveTo(d * 40, -72, 0, -66); g.bezierCurveTo(-d * 92, -58, -d * 92, 58, 0, 66); g.quadraticCurveTo(d * 40, 72, d * 88, 52); g.lineTo(d * 84, 34); g.quadraticCurveTo(d * 56, 0, d * 84, -34); g.closePath(); }; b(); ink(g, '#2F9BE8', 8);
  g.save(); b(); g.clip(); if (isi > 0) { g.fillStyle = '#FFE24A'; g.fillRect(-90, 70 - 142 * isi + sin(t * 9) * 3, 190, 150); } g.fillStyle = 'rgba(255,255,255,0.4)'; ellipse(g, -d * 28, -36, 24, 11, d * 0.5); g.fill(); g.restore(); const c = isi > 0.5 ? INK : '#fff'; teks(g, '101', -d * 4, -12, 40, c); teks(g, '3KV', -d * 4, 24, 28, isi > 0.25 ? INK : '#fff'); g.restore();
}
/** Trafo step up inti EE (kotak kuning). Pin atas (x-140,0,+140; y-85), pin bawah (y+85). fluks -1..1 = medan magnet */
export function trafoEE(g, x, y, s = 1, { fluks = 0, fase = 0, nama = ['TRAFO', 'STEP UP'] } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); const a = Math.abs(fluks);
  if (a > 0.03) { g.save(); g.globalAlpha *= clamp(a * 1.4); for (const d of [-1, 1]) for (const [rx, ry, w] of [[80, 74, 12], [120, 112, 8]]) { g.beginPath(); g.ellipse(d * 235, 0, rx, ry, 0, 0, 2 * PI); g.strokeStyle = w > 10 ? '#B26BFF' : '#D6B0FF'; g.lineWidth = w; g.setLineDash([30, 22]); g.lineDashOffset = -fase * 60 * d * (fluks < 0 ? -1 : 1); g.stroke(); } g.setLineDash([]); g.restore(); }
  for (const f of [-1, 1]) { g.save(); g.scale(1, f); g.beginPath(); g.moveTo(-205, 40); g.lineTo(-205, 116); g.quadraticCurveTo(-170, 124, -152, 104); g.quadraticCurveTo(-110, 124, -70, 116); g.quadraticCurveTo(0, 124, 70, 116); g.quadraticCurveTo(110, 124, 152, 104); g.quadraticCurveTo(170, 124, 205, 116); g.lineTo(205, 40); g.closePath(); ink(g, '#343844', 8); g.restore(); }
  rrect(g, -240, -56, 480, 112, 10); ink(g, '#FFDB1F', 9); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(-228, -46, 456, 12); g.fillStyle = 'rgba(180,120,0,0.25)'; g.fillRect(-228, 36, 456, 12); teks(g, nama[0], 0, -20, 48); teks(g, nama[1], 0, 24, 48);
  g.restore(); trafoPin(g, x, y, s);
}
export function trafoPin(g, x, y, s = 1) { for (const yy of [-85, 85]) for (const xx of [-140, 0, 140]) { ellipse(g, x + xx * s, y + yy * s, 17 * s, 17 * s); ink(g, '#D5DEE8', 6 * s); ellipse(g, x + (xx - 5) * s, y + (yy - 6) * s, 5 * s, 5 * s); g.fillStyle = '#fff'; g.fill(); } }
/** Transistor daya D882 dari sisi pelat logam; kaki kiri→kanan B, C, E berakhir di y+150. Lubang bautnya jadi mulut. */
export function d882(g, x, y, s = 1, { awake = 0, t = 0, pin = true } = {}) {
  if (awake > 0) glow(g, x, y - 10, 175 * s, '#FFE24A', 0.8 * awake); g.save(); g.translate(x, y + (awake > 0.5 ? sin(t * 30) * 2 : 0)); g.scale(s, s); for (const a of [-40, 0, 40]) garis(g, [[a, 90], [a, 150]], 11, '#D5DEE8');
  rrect(g, -72, -95, 144, 192, 9); ink(g, '#343844', 8); rrect(g, -55, -82, 110, 134, 14); ink(g, '#C6D2DE', 6); muka(g, 0, -46, 17, awake); ellipse(g, 0, 8, awake > 0.5 ? 25 : 18, awake > 0.5 ? 25 : 16); ink(g, awake > 0.5 ? '#F2545B' : '#E6F6FF', 6); teks(g, 'D882', 0, 74, 34, '#fff');
  if (pin) ['B', 'C', 'E'].forEach((p, i) => chip(g, p, (i - 1) * 46, 118, { size: 24, bg: '#fff', fg: '#C8202A', padX: 7, padY: 0, lw: 4 })); g.restore();
}
/** BC547 tampak muka datar: kaki C, B, E di x-60,0,+60 dan y+115. */
export function bc547(g, x, y, s = 1, { awake = 0, t = 0, pin = true } = {}) {
  if (awake > 0) glow(g, x, y, 160 * s, '#FFE24A', 0.8 * awake); g.save(); g.translate(x, y + (awake > 0.5 ? sin(t * 30) * 2 : 0)); g.scale(s, s); for (const a of [-1, 0, 1]) garis(g, [[a * 28, 46], [a * 28, 60], [a * 60, 82], [a * 60, 115]], 9, '#D5DEE8');
  g.beginPath(); g.moveTo(-62, 54); g.lineTo(-62, -40); g.quadraticCurveTo(-60, -64, -36, -64); g.lineTo(36, -64); g.quadraticCurveTo(60, -64, 62, -40); g.lineTo(62, 54); g.closePath(); ink(g, '#343844', 8); muka(g, 0, -28, 16, awake); ellipse(g, 0, 2, awake > 0.5 ? 10 : 6, awake > 0.5 ? 9 : 4); ink(g, awake > 0.5 ? '#F2545B' : '#fff', 4); teks(g, 'BC547', 0, 32, 32, '#fff');
  if (pin) ['C', 'B', 'E'].forEach((p, i) => chip(g, p, (i - 1) * 60 + (i - 1) * 28, 88, { size: 24, bg: '#fff', fg: '#C8202A', padX: 7, padY: 0, lw: 4 })); g.restore();
}
/** Baterai 18650; plus 1 = kutub + di kanan */
export function baterai18650(g, x, y, len = 560, h = 104, { col = '#A98BF0', plus = 1, nama = 'BATERAI 3,7 V' } = {}) {
  g.save(); g.translate(x, y); rrect(g, plus > 0 ? len / 2 - 6 : -len / 2 - 18, -h * 0.2, 24, h * 0.4, 6); ink(g, '#D5DEE8', 6); rrect(g, -len / 2, -h / 2, len, h, 18); ink(g, col, 9); g.save(); rrect(g, -len / 2 + 5, -h / 2 + 5, len - 10, h - 10, 14); g.clip(); g.fillStyle = 'rgba(255,255,255,0.38)'; g.fillRect(-len / 2, -h * 0.36, len, h * 0.15); g.fillStyle = 'rgba(30,10,60,0.16)'; g.fillRect(-len / 2, h * 0.27, len, h * 0.3); g.restore();
  teks(g, '+', plus * (len / 2 - 34), 0, h * 0.7, '#C8202A'); teks(g, '–', -plus * (len / 2 - 32), -3, h * 0.7, INK); teks(g, nama, 0, 0, h * 0.44); g.restore();
}
/** Relai kecil dilihat dari sisi kaki. Pin: 1 (-60,-80), COM (0,-85), 2 (60,-80), kosong (-60,80), 4/NO (60,80) */
export function relai(g, x, y, s = 1, { on = 0, t = 0 } = {}) { if (on > 0) glow(g, x, y, 190 * s, '#C79BFF', 0.85 * on); g.save(); g.translate(x + (on > 0.5 ? sin(t * 60) * 1.2 : 0), y); g.scale(s, s); rrect(g, -88, -108, 176, 216, 14); ink(g, '#343844', 9); rrect(g, -74, -94, 148, 188, 8); g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 5; g.stroke(); for (const [a, b, n] of [[-28, -58, '1'], [30, -58, '2'], [30, 52, '4']]) teks(g, n, a, b, 28, '#AEB8C8'); for (const [a, b] of [[-60, -80], [0, -85], [60, -80], [-60, 80], [60, 80]]) { ellipse(g, a, b, 13, 13); ink(g, '#D5DEE8', 5); } g.restore(); }
/** LDR tampak muka; kaki di atas (±45,-100). terang 0..1 */
export function ldrMuka(g, x, y, s = 1, { terang = 0 } = {}) { if (terang > 0.05) glow(g, x, y, 150 * s, '#FF5B5B', 0.75 * terang); g.save(); g.translate(x, y); g.scale(s, s); for (const a of [-1, 1]) garis(g, [[a * 24, -48], [a * 45, -78], [a * 45, -100]], 6, '#D5DEE8'); ellipse(g, 0, 0, 64, 62); ink(g, '#FF8A34', 8); ellipse(g, 0, 3, 50, 48); ink(g, terang > 0.5 ? '#FFE3E3' : '#F3EAD8', 5); g.beginPath(); g.moveTo(-34, -26); for (let i = 0; i < 5; i++) { const yy = -26 + i * 14; g.lineTo(i % 2 ? -34 : 34, yy); if (i < 4) g.lineTo(i % 2 ? -34 : 34, yy + 14); } g.strokeStyle = '#C8202A'; g.lineWidth = 7; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); g.restore(); }
/** Dioda laser kuningan menghadap ke atas; (x,y) = lubang sinar. Kabel di bawah (±10, y+112) */
export function laserKuningan(g, x, y, s = 1, { on = 1 } = {}) { g.save(); g.translate(x, y); g.scale(s, s); rrect(g, -32, 6, 64, 66, 7); ink(g, '#E9B13A', 7); g.strokeStyle = '#9A6A12'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i < 3; i++) { g.moveTo(-26, 24 + i * 15); g.lineTo(26, 24 + i * 15); } g.stroke(); rrect(g, -40, 70, 80, 36, 7); ink(g, '#D99A22', 7); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(-24, 12, 9, 52); g.fillRect(-30, 77, 9, 22); ellipse(g, 0, 5, 17, 8); ink(g, on ? '#FF4D4D' : '#777', 5); g.restore(); }
/** Pembangkit 2.000 V versi mini (trafo + pengganda) untuk diagram blok. (x,y)=tengah, 172x152 */
export function pembangkitMini(g, x, y, s = 1, { t = 0, on = 1, nama = '2.000 V' } = {}) {
  if (on) glow(g, x, y, 150 * s, '#FFE24A', 0.6 + 0.2 * sin(t * 9)); g.save(); g.translate(x, y); g.scale(s, s); rrect(g, -96, -80, 192, 160, 22); ink(g, on ? '#D9CCFF' : '#E4E0EE', 9);
  for (const d of [-1, 1]) { g.save(); g.translate(d * 52, -50); g.scale(0.3, 0.3); cakram(g, 0, 0, 1, { d: -d, isi: on ? 1 : 0, t }); g.restore(); } garis(g, [[-14, -64], [14, -64]], 4, '#D5DEE8', 4); dioda(g, 0, -64, 0.36, { len: 40 }); trafoEE(g, 0, 0, 0.29); teks(g, nama, 0, 58, 34, on ? '#C8202A' : '#8A8496'); g.restore();
}
/** Isi relai diperbesar: kumparan menarik lidah besi. kontak 0..1. Kartu ±450x400 */
export function isiRelai(g, x, y, s = 1, { on = 0, kontak = 0, t = 0, hv = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = 'rgba(40,20,10,0.24)'; rrect(g, -240 + 9, -205 + 14, 480, 410, 34); g.fill(); rrect(g, -240, -205, 480, 410, 34); ink(g, '#F3F8FF', 9);
  // inti + kumparan
  rrect(g, -128, -62, 56, 212, 8); ink(g, '#A9B4C4', 7); rrect(g, -176, 134, 330, 26, 8); ink(g, '#A9B4C4', 7); for (let i = 0; i < 6; i++) garis(g, [[-152, -26 + i * 25], [-48, -36 + i * 25]], 14, on > 0.4 ? '#FFB400' : '#E0803A', 8);
  if (on > 0.4) { g.save(); g.globalAlpha *= 0.75 + 0.25 * sin(t * 24); for (const d of [-1, 1]) for (const [r, w] of [[34, 9], [50, 6]]) { g.beginPath(); g.ellipse(-100 + d * (r + 22), 40, r, 84 + r * 0.5, 0, 0, 2 * PI); g.strokeStyle = '#B26BFF'; g.lineWidth = w; g.setLineDash([22, 18]); g.lineDashOffset = -t * 90 * d; g.stroke(); } g.setLineDash([]); g.restore(); }
  // kontak diam (ke sensor) + lidah
  garis(g, [[178, 150], [178, -58]], 13, '#F2383F', 8); ellipse(g, 178, -62, 17, 13); ink(g, '#FFD23F', 6); const an = lerp(-0.2, -0.015, easeOutBack(clamp(kontak))); g.save(); g.translate(-196, -92); g.rotate(an); garis(g, [[0, 0], [384, 0]], 18, '#C6D2DE', 9); ellipse(g, 374, 17, 15, 11); ink(g, '#FFD23F', 6); g.restore(); garis(g, [[-196, -92], [-196, -160]], 13, '#F2383F', 8); ellipse(g, -196, -92, 15, 15); ink(g, '#FFD23F', 6);
  if (kontak > 0.9 && hv) for (let i = 0; i < 9; i++) { const q = ((t * 1.7 + i / 9) % 1), p = q < 0.62 ? [lerp(-196, 178, q / 0.62), -92 + 6 * q] : [178, lerp(-78, 150, (q - 0.62) / 0.38)]; ellipse(g, ...p, 9, 9); ink(g, '#FFF27A', 4); }
  chip(g, 'COM', -148, -160, { size: 30, bg: '#FFD3D3', padX: 10, padY: 2, lw: 5 }); chip(g, 'ke sensor', 150, 172, { size: 30, bg: '#FFD3D3', padX: 10, padY: 2, lw: 5 }); chip(g, 'kumparan', -100, 178, { size: 30, bg: '#FFE24A', padX: 10, padY: 2, lw: 5 }); g.restore();
}

// ---------- rangkaian 1 ----------
/** Komponen "jatuh" ke tempatnya. k 0..1 */
export function pasang(g, k, x, y, fn, dy = -150) { if (k <= 0.01) return; const e = k >= 1 ? 1 : easeOutBack(clamp(k), 1.7); g.save(); g.translate(x, y + (1 - smooth(clamp(k * 1.5))) * dy); g.scale(e, e); g.translate(-x, -y); fn(); g.restore(); }
export const RN = { kisi: [420, 345], c1: [225, 645], c2: [765, 645], X: [350, 600], A: [640, 600], M: [640, 690], K: [335, 690], trafo: [500, 850], q: [905, 860], r: [752, 1010], bat: [500, 1235] };
/** S: p{bat,trafo,q,r,d,c,kisi 0..1}, kab 0..1 (kabel tersambung berurutan), arus, on, fluks, fase, c1, c2, d1, d2, pol, zap, nama */
export function rangkaianNyamuk(g, t, S) {
  const p = { bat: 1, trafo: 1, q: 1, r: 1, d: 1, c: 1, kisi: 1, ...(S.p || {}) }, kab = S.kab ?? 1, f = !!S.arus, on = f && !!S.on, seg = (i) => clamp(kab * 8 - i), hv = (S.pol || 0) > 0.5, sens = !S.tanpaSensor;
  const w = (i, pts, col, o = {}) => wire(g, pts, col, { w: S.w || 12, prog: seg(i), t, speed: 190, ...o });
  pasang(g, p.trafo, ...RN.trafo, () => trafoEE(g, ...RN.trafo, 1, { fluks: S.fluks || 0, fase: S.fase || 0 })); 
  w(0, [[800, 1235], [905, 1235], [905, 1060]], KABEL.plus, { flow: f }); w(1, [[905, 1060], [905, 1010]], KABEL.plus, { flow: on }); w(1, [[905, 1060], [500, 1060], [500, 935]], KABEL.plus, { flow: f });
  w(2, [[640, 935], [640, 1010], [865, 1010]], BIRU, { flow: on, speed: 130 });
  w(3, [[945, 1010], [945, 1120], [927, 1120], [919, 1099], [891, 1099], [883, 1120], [360, 1120], [360, 935]], KABEL.hijau, { flow: on, glow: on, speed: 260 });
  w(4, [[360, 765], [100, 765], [100, 1235], [222, 1235]], KABEL.gnd, { flow: on, speed: 260 });
  w(5, [[500, 765], [500, 728], [335, 728], [335, 690]], BIRU); w(6, [[640, 765], [640, 690]], KABEL.plus); if (sens) { w(6, [[640, 735], [1000, 735], [1000, 326], [636, 326]], KABEL.plus, { glow: hv }); w(7, [[640, 600], [640, 545], [860, 545], [860, 364], [636, 364]], BIRU, { glow: hv, flow: hv, speed: 260 }); }
  pasang(g, p.c, ...RN.c1, () => cakram(g, ...RN.c1, 1, { d: 1, isi: S.c1 || 0, t })); pasang(g, p.c, ...RN.c2, () => cakram(g, ...RN.c2, 1, { d: -1, isi: S.c2 || 0, t }));
  const dx = 290, dy = 90; pasang(g, p.d, 495, 645, () => { garis(g, [RN.X, RN.M], 6.5, '#D5DEE8', 7); dioda(g, 548, 661, 1.1, { rot: Math.atan2(dy, dx) + PI, len: 50, on: S.d2 || 0 }); }); pasang(g, p.d, 495, 600, () => { garis(g, [RN.X, RN.A], 6.5, '#D5DEE8', 7); dioda(g, 468, 600, 1.1, { len: 50, on: S.d1 || 0 }); });
  if (p.trafo >= 1) trafoPin(g, ...RN.trafo); pasang(g, p.r, ...RN.r, () => resistor(g, ...RN.r, 1.25, { bands: K1, len: 88 })); pasang(g, p.q, ...RN.q, () => d882(g, ...RN.q, 1, { awake: S.on && f ? 1 : 0, t }));
  pasang(g, p.bat, ...RN.bat, () => baterai18650(g, ...RN.bat, 560, 104)); if (sens) pasang(g, p.kisi, ...RN.kisi, () => raindropSensor(g, ...RN.kisi, 500, 270, { pol: S.pol || 0, zap: S.zap || 0, t }));
  if (kab >= 1) { for (const q of [RN.X, RN.A]) node(g, ...q, '#7DB6FF', 11); node(g, ...RN.K, '#7DB6FF', 11); for (const q of [RN.M, [640, 735], [905, 1060]]) node(g, ...q, '#FF7B7B', 11); }
  if (S.nama !== 0) { const n = (k, s, x, y, bg = '#fff') => { if (k > 0.6) chip(g, s, x, y, { size: 34, bg, padX: 12, padY: 3, lw: 5, scale: clamp((k - 0.6) * 2.5) }); }; n(p.c, '101 pF', 225, 548); n(p.d, 'DIODA', 468, 540); n(p.r, '1 kΩ', 768, 956); if (sens && S.namaSensor !== 0) n(p.kisi, 'RAINDROP SENSOR', 420, 208, '#FFE24A'); }
}

// ---------- rangkaian 2 ----------
export const RT = { bat: [545, 235], relai: [370, 700], q: [700, 365], r: [565, 555], ldr: [745, 752], kisi: [745, 975], laser: [745, 1150], bat2: [880, 1345], gen: [390, 1385] };
/** Letak pembangkit 2.000 V di dalam rangkaian 2: dunia = GEN.x + GEN.s * koordinat rangkaian 1 */
export const GEN = { x: 37.6, y: 793.6, s: 0.66 };
/** S: p{bat,relai,d,q,r,ldr,kisi,laser,hv}, gen{keadaan rangkaian 1}, kab, terang 0..1, sinar 0..1, putusY (y ujung sinar), on, tarik 0..1, hv, pol, zap */
export function rangkaianTikus(g, t, S, tengah) {
  const p = { bat: 1, relai: 1, d: 1, q: 1, r: 1, ldr: 1, kisi: 1, laser: 1, hv: 1, ...(S.p || {}) }, kab = S.kab ?? 1, f = !!S.arus, on = f && !!S.on, seg = (i) => clamp(kab * 9 - i), k = S.kontak || 0;
  const w = (i, pts, col, o = {}) => wire(g, pts, col, { w: 12, prog: seg(i), t, speed: 190, ...o });
  w(0, [[335, 235], [235, 235], [235, 480], [310, 480]], KABEL.plus, { flow: f }); w(1, [[790, 480], [885, 480], [885, 235], [746, 235]], KABEL.gnd, { flow: f });
  w(2, [[310, 480], [310, 555]], KABEL.plus, { flow: f }); w(2, [[310, 555], [310, 620]], KABEL.plus, { flow: on }); w(3, [[430, 620], [430, 480], [640, 480]], KABEL.gnd, { flow: on, glow: on, speed: 260 });
  w(3, [[310, 555], [408, 555], [417, 534], [443, 534], [452, 555], [500, 555]], KABEL.plus, { flow: f }); w(4, [[630, 555], [700, 555]], KABEL.hijau, { flow: f });
  w(4, [[700, 555], [700, 480]], KABEL.hijau, { flow: on, glow: on }); w(4, [[700, 555], [700, 652]], KABEL.hijau, { flow: f && !on }); w(5, [[790, 652], [790, 480]], KABEL.gnd, { flow: f && !on }); w(5, [[760, 480], [790, 480]], KABEL.gnd, { flow: on });
  w(8, [[735, 1262], [735, 1290], [712, 1290], [712, 1345], [726, 1345]].reverse(), KABEL.plus, { w: 10 }); w(8, [[755, 1262], [755, 1290], [1038, 1290], [1038, 1345], [1020, 1345]], KABEL.gnd, { w: 10 });
  if (p.hv > 0.01) { g.save(); g.globalAlpha *= clamp(p.hv * 2); rrect(g, 84, 1104, 612, 556, 30); g.fillStyle = 'rgba(169,139,240,0.2)'; g.fill(); g.setLineDash([20, 14]); g.lineWidth = 6; g.strokeStyle = '#9B7BE0'; g.stroke(); g.setLineDash([]); g.restore(); g.save(); g.translate(GEN.x, GEN.y); g.scale(GEN.s, GEN.s); rangkaianNyamuk(g, t, { kab, w: 15, nama: 1, ...(S.gen || {}), tanpaSensor: true, p: Object.fromEntries(['bat', 'trafo', 'q', 'r', 'd', 'c'].map((q, i) => [q, clamp(p.hv * 2.5 - i * 0.3)])) }); g.restore(); }
  w(7, [[430, 780], [430, 956], [579, 956]], KABEL.plus, { flow: k > 0.9, glow: k > 0.9, speed: 330 });
  pasang(g, p.relai, ...RT.relai, () => relai(g, ...RT.relai, 1, { on: S.tarik || 0, t })); w(6, [[460, 1278.7], [621.7, 1278.7], [621.7, 1116], [370, 1116], [370, 615]], KABEL.plus, { flow: k > 0.9, glow: !!S.hv, speed: 330 }); w(6, [[460, 1189.6], [460, 1136], [482, 1127], [482, 1105], [460, 1096], [460, 994], [579, 994]], BIRU, { flow: k > 0.9, glow: !!S.hv, speed: 330 }); if (p.hv > 0.6 && kab >= 0.9) { node(g, 460, 1278.7, '#FF7B7B', 9); node(g, 460, 1189.6, '#7DB6FF', 9); }
  if (seg(7) >= 1) garis(g, [[370, 760], [lerp(396, 426, k), lerp(752, 778, k)]], 10, k > 0.9 ? '#4CD97B' : '#C6D2DE', 7);
  pasang(g, p.d, 370, 480, () => dioda(g, 370, 480, 0.95, { rot: PI, len: 62 })); pasang(g, p.r, ...RT.r, () => resistor(g, ...RT.r, 1.2, { bands: K1, len: 70 })); pasang(g, p.q, ...RT.q, () => bc547(g, ...RT.q, 1, { awake: on ? 1 : 0, t })); pasang(g, p.ldr, ...RT.ldr, () => ldrMuka(g, ...RT.ldr, 1, { terang: S.terang ?? 1 }));
  pasang(g, p.bat, ...RT.bat, () => baterai18650(g, ...RT.bat, 400, 92, { col: '#5FD068', plus: -1, nama: '3,7 V' })); pasang(g, p.kisi, ...RT.kisi, () => raindropSensor(g, ...RT.kisi, 400, 236, { sisi: -1, pol: S.pol || 0, zap: S.zap || 0, t }));
  pasang(g, p.laser, 745, 1200, () => laserKuningan(g, ...RT.laser, 1, { on: (S.sinar ?? 1) > 0 })); pasang(g, p.laser, ...RT.bat2, () => baterai18650(g, ...RT.bat2, 276, 80, { col: '#5FD068', plus: -1, nama: '3,7 V' }));
  if ((S.sinar ?? 1) > 0) sinar(g, 745, 1150, 745, S.putusY ?? 770, { t, a: S.sinar ?? 1 }); if (tengah) tengah();
  if (kab >= 1) { for (const q of [[310, 480], [310, 555]]) node(g, ...q, '#FF7B7B', 11); node(g, 430, 480, '#C6D2DE', 11); node(g, 790, 480, '#C6D2DE', 11); node(g, 700, 555, '#7FE0AE', 11); }
  if (S.nama !== 0) { const n = (q, s, x, y, bg = '#fff', size = 34) => { if (q > 0.6) chip(g, s, x, y, { size, bg, padX: 12, padY: 3, lw: 5, scale: clamp((q - 0.6) * 2.5) }); }; n(p.relai, 'RELAI', 215, 700, '#E9DDFF'); n(p.r, '1 kΩ', 565, 606); n(p.ldr, 'LDR', 870, 752, '#FFE24A'); n(p.laser, 'LASER', 865, 1195, '#FFD3D3'); n(p.hv, 'PEMBANGKIT 2.000 V', 205, 1104, '#FFE24A', 27); n(p.kisi, 'RAINDROP SENSOR', 905, 1118, '#D3ECFF', 27); }
}
