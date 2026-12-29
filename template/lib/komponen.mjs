// Komponen rangkaian gaya "diorama": garis navy, tepi putih seperti stiker, kabel tebal dengan elektron berjalan.
import { clamp, lerp, rrect, ellipse, font, textW, easeOutBack } from './core.mjs';
import { TINTA } from './tokoh.mjs';
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
export const WARNA = { plus: '#FF3B47', min: '#232B45', data: '#12B76A', trig: '#FF9F1C', echo: '#2F80ED', kuning: '#FFD60A', ir: '#B14CFF', bunyi: '#0095E0' };
export const garis = (g, w = 3, c = TINTA) => { g.lineWidth = w; g.strokeStyle = c; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
const isi = (g, c, w = 4) => { g.fillStyle = c; g.fill(); if (w) garis(g, w); };

// ---------- kabel ----------
const simpan = new WeakMap();
/** Titik biasa [x,y]; loncatan kabel { h: [x,y] } (kabel mendatar) atau { v: [x,y] } (kabel tegak). */
export function ratakan(pts) {
  if (simpan.has(pts)) return simpan.get(pts); const P = [], xy = (q) => q.h || q.v || q, r = 13;
  pts.forEach((q, i) => {
    const p = xy(q); if (q.h || q.v) { const a = xy(pts[i - 1]), d = q.h ? Math.sign(p[0] - a[0]) || 1 : Math.sign(p[1] - a[1]) || 1; for (let k = 0; k <= 8; k++) { const s = k / 8 * PI; P.push(q.h ? [p[0] - d * r * cos(s), p[1] - r * sin(s)] : [p[0] + r * sin(s), p[1] - d * r * cos(s)]); } return; }
    if (!i || i === pts.length - 1) { P.push(p); return; } const a = xy(pts[i - 1]), b = xy(pts[i + 1]), la = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, c = Math.min(16, la / 2, lb / 2);
    const A = [p[0] + (a[0] - p[0]) * c / la, p[1] + (a[1] - p[1]) * c / la], B = [p[0] + (b[0] - p[0]) * c / lb, p[1] + (b[1] - p[1]) * c / lb]; for (let k = 0; k <= 5; k++) { const t = k / 5, u = 1 - t; P.push([u * u * A[0] + 2 * u * t * p[0] + t * t * B[0], u * u * A[1] + 2 * u * t * p[1] + t * t * B[1]]); }
  });
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const o = { P, L, tot: L[L.length - 1] }; simpan.set(pts, o); return o;
}
export function sepanjang(pts, d) { const { P, L, tot } = ratakan(pts); d = clamp(d, 0, tot); let i = 1; while (i < L.length - 1 && L[i] < d) i++; const k = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]; }
/** tumbuh 0..1, alir 0..1 = terang elektron, balik = arah elektron dibalik. */
export function kabel(g, pts, warna, { w = 12, tumbuh = 1, alir = 0, t = 0, kec = 150, jarak = 50, balik = false, redup = 0 } = {}) {
  if (tumbuh <= 0.002) return; const { P, L, tot } = ratakan(pts), d = tot * clamp(tumbuh);
  const jalur = () => { g.beginPath(); g.moveTo(...P[0]); for (let i = 1; i < P.length; i++) { if (L[i] <= d) g.lineTo(...P[i]); else { g.lineTo(...sepanjang(pts, d)); break; } } };
  g.save(); jalur(); garis(g, w + 9, '#FFFFFF'); jalur(); garis(g, w, warna); if (redup > 0) { g.globalAlpha *= redup; jalur(); garis(g, w, '#B7C3CF'); g.globalAlpha /= redup; }
  g.save(); g.translate(-1.5, -2.5); jalur(); garis(g, 2.5, 'rgba(255,255,255,0.42)'); g.restore();
  if (alir > 0.01) { g.globalAlpha *= alir; for (let s = ((t * kec) % jarak + jarak) % jarak; s < d; s += jarak) { const p = sepanjang(pts, balik ? tot - s : s); ellipse(g, p[0], p[1], 6.4, 6.4); g.fillStyle = '#FFF27A'; g.fill(); garis(g, 2.4, '#7A4B00'); } }
  g.restore();
}
export const simpul = (g, x, y, c, k = 1) => { if (k <= 0) return; ellipse(g, x, y, 11 * k, 11 * k); g.fillStyle = '#fff'; g.fill(); ellipse(g, x, y, 7.5 * k, 7.5 * k); g.fillStyle = c; g.fill(); };

// ---------- label ----------
/** Label pil kuning; ekor = [x,y] titik yang ditunjuk (koordinat relatif ke dunia). */
export function pil(g, txt, x, y, { ukuran = 30, bg = WARNA.kuning, fg = TINTA, k = 1, rot = 0, ekor = null, tepi = 0 } = {}) {
  if (k <= 0.01) return; g.save(); g.globalAlpha *= clamp(k * 3); const baris = String(txt).split('\n'), w = Math.max(...baris.map((b) => textW(g, b, ukuran))) + ukuran * 1.15, h = ukuran * 1.12 * baris.length + ukuran * 0.5;
  if (ekor) { g.beginPath(); g.moveTo(x, y); g.lineTo(lerp(x, ekor[0], clamp(k)), lerp(y, ekor[1], clamp(k))); garis(g, ukuran * 0.13 + 4, '#fff'); garis(g, ukuran * 0.13, TINTA); ellipse(g, lerp(x, ekor[0], clamp(k)), lerp(y, ekor[1], clamp(k)), ukuran * 0.2, ukuran * 0.2); g.fillStyle = TINTA; g.fill(); }
  g.translate(x, y); g.rotate(rot); g.scale(k, k); g.fillStyle = 'rgba(18,60,90,0.20)'; rrect(g, -w / 2 + 2, -h / 2 + ukuran * 0.17, w, h, ukuran * 0.42); g.fill(); rrect(g, -w / 2, -h / 2, w, h, ukuran * 0.42); g.fillStyle = bg; g.fill(); if (tepi) garis(g, tepi);
  g.font = font(ukuran); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; baris.forEach((b, i) => g.fillText(b, 0, (i - (baris.length - 1) / 2) * ukuran * 1.12 + ukuran * 0.07)); g.restore();
}
/** Garis ukur mendatar dengan label. */
export function ukur(g, x0, x1, y, txt, { k = 1, warna = '#FF3B6B', ukuran = 34, atas = true, s = 1 } = {}) {
  if (k <= 0.01) return; const m = (x0 + x1) / 2, a = lerp(m, x0, clamp(k)), b = lerp(m, x1, clamp(k)), T = 15 * s; for (const [w, c] of [[13 * s, '#fff'], [6 * s, warna]]) { g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.moveTo(a, y - T); g.lineTo(a, y + T); g.moveTo(b, y - T); g.lineTo(b, y + T); garis(g, w, c); }
  if (txt) pil(g, txt, m, y + (atas ? -1 : 1) * ukuran * 1.25, { ukuran, k: easeOutBack(clamp(k * 1.6 - 0.6)), bg: warna, fg: '#fff' });
}

// ---------- papan umum ----------
function papan(g, w, h, warna, terang, r = 14) { rrect(g, -w / 2 + 3, -h / 2 + 8, w, h, r); g.fillStyle = 'rgba(18,60,90,0.18)'; g.fill(); rrect(g, -w / 2, -h / 2, w, h, r); garis(g, 12, '#fff'); isi(g, warna, 4); rrect(g, -w / 2 + 6, -h / 2 + 5, w - 12, 9, 5); g.fillStyle = terang; g.fill(); }
const lubang = (g, x, y, r = 8) => { ellipse(g, x, y, r, r); isi(g, '#EAF6FF', 3); };
const tulis = (g, s, x, y, u, c = '#fff', a = 'center') => { g.font = font(u); g.textAlign = a; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
export function pendar(g, x, y, r, c, a = 1) { if (a <= 0.01) return; const q = g.createRadialGradient(x, y, r * 0.05, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c.slice(0, 7) + '00'); g.save(); g.globalAlpha *= clamp(a); g.fillStyle = q; ellipse(g, x, y, r, r); g.fill(); g.restore(); }

/** Modul inframerah 250x104, menghadap kanan. Pin kiri: OUT, GND, VCC di x=-129, y=-28/0/28. Ujung LED x=156 (y -24 pemancar, y 24 fotodioda). */
export function modulIR(g, x, y, s = 1, { deteksi = 0, daya = 1, t = 0, rot = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  for (const [yy, c, e, tr] of [[-24, '#E9F4FF', '#9CC7E8', 1], [24, '#2A2E3D', '#151826', 0]]) { for (const d of [-7, 7]) { g.beginPath(); g.moveTo(98, yy + d); g.lineTo(122, yy + d); garis(g, 7); garis(g, 3.4, '#D5DEE8'); } g.beginPath(); g.moveTo(114, yy - 17); g.lineTo(140, yy - 17); g.arc(140, yy, 17, -PI / 2, PI / 2); g.lineTo(114, yy + 17); g.closePath(); garis(g, 12, '#fff'); isi(g, c, 4); g.beginPath(); g.moveTo(112, yy - 20); g.lineTo(112, yy + 20); garis(g, 8); garis(g, 3, e); g.beginPath(); g.moveTo(122, yy - 9); g.lineTo(140, yy - 9); garis(g, 4, tr ? '#fff' : '#5D6480'); if (tr) pendar(g, 144, yy, 46, '#C86BFF', daya * (0.55 + 0.3 * sin(t * 30))); else pendar(g, 144, yy, 46, '#5CFFA0', deteksi); }
  papan(g, 214, 104, '#1E63D8', '#5B95F5'); lubang(g, 84, 0, 9);
  g.fillStyle = '#1A1E30'; for (const [i, n] of ['OUT', 'GND', 'VCC'].entries()) { const yy = -28 + i * 28; g.fillStyle = '#1A1E30'; g.fillRect(-116, yy - 10, 20, 20); g.beginPath(); g.moveTo(-129, yy); g.lineTo(-108, yy); garis(g, 7); garis(g, 3.4, '#FFD23F'); tulis(g, n, -91, yy + 1, 17, '#fff', 'left'); }
  rrect(g, -30, -40, 46, 34, 4); isi(g, '#20263C', 3); tulis(g, 'LM393', -7, -22, 12); rrect(g, -30, 6, 40, 36, 5); isi(g, '#3E86FF', 3); ellipse(g, -10, 24, 11, 11); isi(g, '#F2F5FA', 3); g.beginPath(); g.moveTo(-16, 24); g.lineTo(-4, 24); g.moveTo(-10, 18); g.lineTo(-10, 30); garis(g, 3);
  for (const [xx, yy, c, on] of [[46, -30, '#FF4D4D', daya], [46, 30, '#39E27D', deteksi]]) { pendar(g, xx, yy, 34, c, on); rrect(g, xx - 9, yy - 6, 18, 12, 3); isi(g, on > 0.5 ? c : '#DDE6EF', 3); }
  g.restore();
}
/** Relai 200x310. Pin atas IN/GND/VCC x=-40/0/40 y=-150. Terminal bawah NC/COM/NO x=-55/0/55 y=150. posisi 0 = NC, 1 = NO. */
export function relai(g, x, y, s = 1, { posisi = 0, koil = 0, alir = 0, t = 0, rot = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); papan(g, 200, 306, '#1E63D8', '#5B95F5'); for (const [a, b] of [[-84, -137], [84, -137], [-84, 137], [84, 137]]) lubang(g, a, b);
  rrect(g, -58, -150, 116, 20, 4); isi(g, '#1A1E30', 3); for (const [i, n] of ['IN', 'GND', 'VCC'].entries()) { const q = -40 + i * 40; g.beginPath(); g.moveTo(q, -156); g.lineTo(q, -140); garis(g, 8); garis(g, 4, '#FFD23F'); tulis(g, n, q, -117, 17); }
  pendar(g, 76, -112, 40, '#39E27D', koil); ellipse(g, 76, -112, 8, 8); isi(g, koil > 0.5 ? '#39E27D' : '#CFE0EE', 3); ellipse(g, -76, -112, 8, 8); isi(g, '#FF4D4D', 3);
  // kotak relai tembus pandang
  rrect(g, -84, -96, 168, 158, 12); isi(g, '#DFF1FF', 5); rrect(g, -84, -96, 168, 24, 12); g.fillStyle = '#3E86FF'; g.fill(); rrect(g, -84, -96, 168, 158, 12); garis(g, 5); tulis(g, 'RELAI', 0, -83, 17);
  // kumparan + medan magnet
  if (koil > 0.02) for (let i = 0; i < 3; i++) { const q = (t * 1.6 + i / 3) % 1; g.save(); g.globalAlpha *= koil * (1 - q) * 0.9; ellipse(g, 58, -8, 18 + q * 44, 34 + q * 30); garis(g, 4, '#FF6B9A'); g.restore(); }
  rrect(g, 50, -46, 16, 80, 3); isi(g, '#9AA8BC', 3); for (let i = 0; i < 7; i++) { rrect(g, 40, -38 + i * 9.6, 36, 8.4, 4); isi(g, koil > 0.5 ? '#FF9F1C' : '#E07A2F', 2.4); }
  // jalur kontak
  const sd = lerp(-0.42, 0.2, posisi), ux = sin(sd) * 80, uy = 44 - cos(sd) * 80, NC = [[-38, -34], [-64, -34], [-64, 60], [-55, 80], [-55, 104]], CM = [[0, 104], [0, 44]];
  for (const P of [[[22, -40], [22, -58], [78, -58], [78, 58], [55, 78], [55, 104]], NC, CM]) { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); garis(g, 11); garis(g, 5.5, '#F0B429'); }
  g.beginPath(); g.moveTo(0, 44); g.lineTo(ux, uy); garis(g, 14); garis(g, 8, '#FFCF4A'); ellipse(g, 0, 44, 9, 9); isi(g, '#F2F5FA', 3); ellipse(g, ux, uy, 7, 7); isi(g, '#F2F5FA', 3); for (const p of [[-38, -34], [22, -40]]) { ellipse(g, ...p, 7.5, 7.5); isi(g, '#F2F5FA', 3); }
  if (alir > 0.01 && posisi < 0.25) { g.save(); g.globalAlpha *= alir; const J = [[0, 104], [0, 44], [-36, -30], ...NC.slice(1)]; const L = [0]; for (let i = 1; i < J.length; i++) L.push(L[i - 1] + Math.hypot(J[i][0] - J[i - 1][0], J[i][1] - J[i - 1][1])); for (let d = (t * 150) % 50; d < L.at(-1); d += 50) { let i = 1; while (L[i] < d) i++; const k = (d - L[i - 1]) / (L[i] - L[i - 1]); ellipse(g, lerp(J[i - 1][0], J[i][0], k), lerp(J[i - 1][1], J[i][1], k), 6.4, 6.4); g.fillStyle = '#FFF27A'; g.fill(); garis(g, 2.4, '#7A4B00'); } g.restore(); }
  rrect(g, -86, 82, 172, 62, 8); isi(g, '#2B7BFF', 4); for (const [i, n] of ['NC', 'COM', 'NO'].entries()) { const q = -55 + i * 55; ellipse(g, q, 106, 15, 15); isi(g, '#DCE4EE', 3); g.beginPath(); g.moveTo(q - 8, 101); g.lineTo(q + 8, 111); garis(g, 4); tulis(g, n, q, 132, 16); }
  g.restore();
}
/** Kotak 4 baterai AA 210x190. Ujung kabel: - x=-60, + x=60, y=-108. */
export function baterai(g, x, y, s = 1, { rot = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); for (const [q, c] of [[-60, WARNA.min], [60, WARNA.plus]]) { g.beginPath(); g.moveTo(q, -108); g.quadraticCurveTo(q - 4, -98, q, -84); garis(g, 14, '#fff'); garis(g, 7, c); } papan(g, 210, 180, '#2A3150', '#4A557F', 16);
  for (let i = 0; i < 4; i++) { const q = -75 + i * 50, b = i % 2; g.save(); g.translate(q, 0); if (b) g.rotate(PI); rrect(g, -8, -80, 16, 10, 3); isi(g, '#DDE5EE', 3); rrect(g, -20, -73, 40, 146, 8); isi(g, '#12B76A', 4); rrect(g, -20, -73, 40, 46, 8); isi(g, '#FFD23F', 4); rrect(g, -13, -66, 6, 130, 3); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fill(); g.restore(); tulis(g, '+', q, b ? 48 : -48, 30, TINTA); g.save(); g.translate(q, b ? -14 : 16); g.rotate(-PI / 2); tulis(g, '1,2 V', 0, 0, 19); g.restore(); }
  g.restore();
}
/** Adaptor 12 V + terminal DC. Terminal bawah: - x=-25, + x=25, y=170. Pusat di tengah tinggi 380. */
export function adaptor(g, x, y, s = 1, { rot = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); for (const q of [-14, 14]) { rrect(g, q - 5, -196, 10, 30, 3); garis(g, 10, '#fff'); isi(g, '#DCE4EE', 3); }
  g.beginPath(); g.moveTo(0, -30); g.bezierCurveTo(0, 0, 26, 10, 0, 46); garis(g, 18, '#fff'); garis(g, 10); rrect(g, -42, -170, 84, 140, 14); garis(g, 12, '#fff'); isi(g, '#2F3757', 4); rrect(g, -34, -164, 9, 126, 4); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fill(); rrect(g, -24, -128, 50, 66, 6); isi(g, '#F6FAFF', 3); tulis(g, '12 V', 1, -104, 21, TINTA); tulis(g, 'DC', 1, -80, 19, '#FF3B47');
  rrect(g, -11, 40, 22, 26, 5); garis(g, 10, '#fff'); isi(g, '#DCE4EE', 3); rrect(g, -30, 62, 60, 60, 9); garis(g, 12, '#fff'); isi(g, '#2F3757', 4); rrect(g, -42, 118, 84, 46, 6); garis(g, 12, '#fff'); isi(g, '#22C27A', 4); for (const [q, n] of [[-25, '−'], [25, '+']]) { ellipse(g, q, 136, 10, 10); isi(g, '#EAF2F8', 3); g.beginPath(); g.moveTo(q - 5, 133); g.lineTo(q + 5, 139); garis(g, 3); tulis(g, n, q, 154, 19); } g.restore();
}
/** Arduino UNO 290x212. Pin atas y=-98: D12 x=-120, D10 x=-60, D9 x=-30. Pin bawah y=98: 5V x=-20, GND x=30, VIN x=70. wajah 0..1. */
export function uno(g, x, y, s = 1, { wajah = 0, t = 0, rot = 0, zen = 1, daya = 1, kedip = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rrect(g, -166, -66, 46, 56, 5); garis(g, 12, '#fff'); isi(g, '#D5DEE8', 4); rrect(g, -160, 34, 40, 40, 5); garis(g, 12, '#fff'); isi(g, '#2A3150', 4); papan(g, 290, 212, '#0FA3A8', '#53D3D3', 16);
  const pin = (x0, n, yy) => { rrect(g, x0 - 13, yy - 11, n * 30 - 4, 22, 4); isi(g, '#1A1E30', 3); for (let i = 0; i < n; i++) { g.fillStyle = '#FFD23F'; g.fillRect(x0 + i * 30 - 5, yy - 5, 10, 10); } }; pin(-120, 6, -91); pin(70, 3, -91); pin(-80, 3, 91); pin(10, 3, 91); pin(110, 1, 91);
  for (const [n, q] of [['12', -120], ['11', -90], ['10', -60], ['9', -30], ['8', 0], ['7', 30]]) tulis(g, n, q, -68, 17); for (const [n, q] of [['5V', -20], ['GND', 32], ['VIN', 74]]) tulis(g, n, q, 68, 16);
  pendar(g, 128, -40, 36, '#39E27D', daya); rrect(g, 119, -46, 18, 11, 3); isi(g, daya ? '#39E27D' : '#CFE0EE', 3);
  if (wajah < 0.99) { g.save(); g.globalAlpha *= 1 - wajah; rrect(g, -30, 0, 130, 36, 5); isi(g, '#20263C', 4); tulis(g, 'UNO', -72, -18, 34); tulis(g, 'ARDUINO', 48, -24, 22); g.restore(); }
  if (wajah > 0.01) { g.save(); g.globalAlpha *= clamp(wajah * 1.5); const n = sin(t * 1.8) * 2; g.translate(0, n); for (const d of [-1, 1]) { ellipse(g, d * 66, 20, 17, 10); g.fillStyle = 'rgba(255,120,130,0.55)'; g.fill(); if (zen > 0.5) { g.beginPath(); g.arc(d * 40, -8, 17, 0.25, PI - 0.25); garis(g, 7, '#fff'); } else { ellipse(g, d * 40, -6, 19, 21); isi(g, '#fff', 4); ellipse(g, d * 40 + 5, -4 + kedip, 9, 11); g.fillStyle = TINTA; g.fill(); } } g.beginPath(); g.arc(0, 12, 13, 0.2, PI - 0.2); garis(g, 6, '#fff'); g.restore(); }
  g.restore();
}
/** HC-SR04 semu-3D menghadap kanan, 190x108, dengan dua "mata". Pin bawah: GND, ECHO, TRIG, VCC x=-45/-15/15/45 y=56. */
export function sonar(g, x, y, s = 1, { gx = 0, gy = 0, buka = 1, pancar = 0, terima = 0, rot = 0, alis = 0, t = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); for (const [i, c] of [WARNA.min, WARNA.echo, WARNA.trig, WARNA.plus].entries()) { const q = -45 + i * 30; g.beginPath(); g.moveTo(q, 44); g.lineTo(q, 60); garis(g, 9); garis(g, 4, '#FFD23F'); } papan(g, 184, 104, '#1E63D8', '#5B95F5'); tulis(g, 'HC-SR04', 0, 42, 14);
  for (const [d, k, n] of [[-1, pancar, 'T'], [1, terima, 'R']]) {
    const cx = d * 45, cy = -7, D = 30, rx = 33, ry = 37; g.beginPath(); g.moveTo(cx, cy - ry); g.lineTo(cx + D, cy - ry); g.ellipse(cx + D, cy, rx, ry, 0, -PI / 2, PI / 2); g.lineTo(cx, cy + ry); g.ellipse(cx, cy, rx, ry, 0, PI / 2, PI * 1.5); g.closePath(); const q = g.createLinearGradient(0, cy - ry, 0, cy + ry); q.addColorStop(0, '#F7FBFF'); q.addColorStop(0.5, '#C9D6E4'); q.addColorStop(1, '#93A5BA'); isi(g, q, 4);
    pendar(g, cx + D, cy, 74, d < 0 ? '#FFB020' : '#39A0FF', k); ellipse(g, cx + D, cy, rx, ry); isi(g, '#EDF3FA', 4); g.save(); ellipse(g, cx + D, cy, rx - 5, ry - 5); g.clip(); g.fillStyle = '#FFFFFF'; g.fillRect(cx - 40, cy - 50, 140, 100); g.globalAlpha *= 0.22; for (let a = -40; a < 50; a += 8) { g.beginPath(); g.moveTo(cx + D + a - 40, cy - 40); g.lineTo(cx + D + a + 40, cy + 40); g.moveTo(cx + D + a + 40, cy - 40); g.lineTo(cx + D + a - 40, cy + 40); garis(g, 1.8, '#51637A'); } g.globalAlpha /= 0.22;
    ellipse(g, cx + D + 4 + gx * 11, cy + gy * 12, 14, 17); g.fillStyle = TINTA; g.fill(); ellipse(g, cx + D + 9 + gx * 11, cy - 6 + gy * 12, 4.6, 5.6); g.fillStyle = '#fff'; g.fill();
    const L = clamp(1 - buka); if (L > 0.01) { g.save(); g.translate(cx + D, cy - ry); g.rotate(-d * alis * 0.3); g.fillStyle = '#5B95F5'; g.fillRect(-60, -30, 120, 30 + L * ry * 2); g.beginPath(); g.moveTo(-60, L * ry * 2); g.lineTo(60, L * ry * 2); garis(g, 5); g.restore(); } g.restore(); ellipse(g, cx + D, cy, rx - 5, ry - 5); garis(g, 3.4);
  }
  g.restore();
}
/** Cincin sabar: ruas terisi sebanyak nilai (boleh pecahan). */
export function cincin(g, x, y, r, { nilai = 0, maks = 5, k = 1, warna = null, tanda = null } = {}) {
  if (k <= 0.01) return; g.save(); g.translate(x, y); g.scale(k, k); ellipse(g, 0, r * 0.08, r * 1.24, r * 1.24); g.fillStyle = 'rgba(18,60,90,0.18)'; g.fill(); ellipse(g, 0, 0, r * 1.24, r * 1.24); isi(g, '#FFFFFF', 0); garis(g, r * 0.07);
  const c = warna || (nilai >= maks - 0.02 ? '#FF3B47' : nilai > maks * 0.55 ? '#FF9F1C' : '#12B76A'); for (let i = 0; i < maks; i++) { const a = -PI / 2 + i * 2 * PI / maks + 0.09, b = -PI / 2 + (i + 1) * 2 * PI / maks - 0.09, f = clamp(nilai - i); g.beginPath(); g.arc(0, 0, r, a, b); garis(g, r * 0.24, '#E3EDF4'); if (f > 0.02) { g.beginPath(); g.arc(0, 0, r, a, lerp(a, b, f)); garis(g, r * 0.24, c); } }
  g.font = font(r * 1.05); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; if (tanda === 'ok') { g.beginPath(); g.moveTo(-r * 0.36, 0); g.lineTo(-r * 0.08, r * 0.3); g.lineTo(r * 0.42, -r * 0.32); garis(g, r * 0.2, '#12B76A'); } else g.fillText(String(Math.min(maks, Math.floor(nilai + 0.02))), 0, r * 0.07); g.restore();
}
