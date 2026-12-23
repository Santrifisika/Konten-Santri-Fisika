// Komponen elektronika bergaya komik + kabel dengan arus berjalan.
import { INK, rrect, ellipse, poly, ink, clamp, lerp, font, textW, easeOut } from './core.mjs';
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
export const KABEL = { plus: '#F2383F', gnd: '#3A3F4A', sig: '#FFB400', hijau: '#2EB872', biru: '#2F9BE8', ungu: '#9B5DE5', putih: '#FFFFFF', pink: '#FF6FA5' };

const segLen = (pts) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return L; };
export function along(pts, d, L = segLen(pts)) { d = clamp(d, 0, L[L.length - 1]); let i = 1; while (i < L.length - 1 && L[i] < d) i++; const k = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; }
/** Kabel. prog = tumbuh; flow = arus berjalan (titik muatan) */
export function wire(g, pts, color, { w = 11, prog = 1, flow = false, t = 0, speed = 150, gap = 52, dot = '#FFF27A', r = 7, alpha = 1, glow = false } = {}) {
  if (prog <= 0) return;
  const L = segLen(pts), tot = L[L.length - 1], d = tot * clamp(prog);
  const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { if (L[i] <= d) { const n = pts[i + 1]; if (n && L[i] < d) { const c = 14, a = along(pts, L[i] - Math.min(c, (L[i] - L[i - 1]) / 2), L), b = along(pts, Math.min(d, L[i] + Math.min(c, (L[i + 1] - L[i]) / 2)), L); g.lineTo(a[0], a[1]); g.quadraticCurveTo(pts[i][0], pts[i][1], b[0], b[1]); } else g.lineTo(pts[i][0], pts[i][1]); } else { const e = along(pts, d, L); g.lineTo(e[0], e[1]); break; } } };
  g.save(); g.globalAlpha *= alpha; g.lineJoin = 'round'; g.lineCap = 'round';
  if (glow) { path(); g.strokeStyle = 'rgba(255,226,60,0.55)'; g.lineWidth = w + 26; g.stroke(); }
  path(); g.strokeStyle = INK; g.lineWidth = w + 8; g.stroke(); path(); g.strokeStyle = color; g.lineWidth = w; g.stroke();
  if (flow && prog >= 1) for (let s = ((t * speed) % gap + gap) % gap; s < tot; s += gap) { const p = along(pts, speed < 0 ? s : s, L); ellipse(g, p[0], p[1], r, r); ink(g, dot, 3); }
  g.restore();
}
export function node(g, x, y, col = '#FFD23F', r = 9) { ellipse(g, x, y, r, r); ink(g, col, 4); }

export function glow(g, x, y, r, color, a = 0.8) { const gr = g.createRadialGradient(x, y, 2, x, y, r); gr.addColorStop(0, color); gr.addColorStop(1, color.length === 7 ? color + '00' : 'rgba(255,255,255,0)'); g.save(); g.globalAlpha *= a; g.fillStyle = gr; ellipse(g, x, y, r, r); g.fill(); g.restore(); }
/** LED: (x,y) = pusat kubah. kaki ke bawah: anoda (+) x-12, katoda x+12, y+70 */
export function led(g, x, y, color, on = 0, s = 1, { legs = true } = {}) {
  if (on > 0) glow(g, x, y - 6 * s, 105 * s, color, 0.85 * on);
  g.save(); g.translate(x, y); g.scale(s, s);
  if (legs) for (const [lx, l] of [[-13, 72], [13, 60]]) { g.beginPath(); g.moveTo(lx, 26); g.lineTo(lx, l); g.strokeStyle = INK; g.lineWidth = 11; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#D5DEE8'; g.lineWidth = 5; g.stroke(); }
  g.beginPath(); g.moveTo(-28, 26); g.lineTo(-28, -10); g.arc(0, -10, 28, PI, 0); g.lineTo(28, 26); g.closePath(); ink(g, color, 6);
  if (!(on > 0.5)) { g.save(); g.globalAlpha *= 0.42; g.fillStyle = '#fff'; g.fill(); g.restore(); }
  rrect(g, -35, 18, 70, 15, 5); ink(g, color, 6);
  g.beginPath(); g.arc(-6, -12, 14, PI * 1.05, PI * 1.5); g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke();
  if (on > 0.5) { g.strokeStyle = '#fff'; g.lineWidth = 7; for (let i = 0; i < 7; i++) { const a = PI + i * PI / 6; g.beginPath(); g.moveTo(cos(a) * 46, -10 + sin(a) * 46); g.lineTo(cos(a) * 62, -10 + sin(a) * 62); g.stroke(); } }
  g.restore();
}
export function resistor(g, x, y, s = 1, { rot = 0, bands = ['#FF8A34', '#1F1E24', '#8B5A2B', '#FFD23F'], len = 70 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.beginPath(); g.moveTo(-len, 0); g.lineTo(len, 0); g.strokeStyle = INK; g.lineWidth = 12; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#D5DEE8'; g.lineWidth = 5; g.stroke();
  g.beginPath(); g.moveTo(-44, -13); g.quadraticCurveTo(-40, -19, -30, -18); g.quadraticCurveTo(0, -11, 30, -18); g.quadraticCurveTo(40, -19, 44, -13); g.lineTo(44, 13); g.quadraticCurveTo(40, 19, 30, 18); g.quadraticCurveTo(0, 11, -30, 18); g.quadraticCurveTo(-40, 19, -44, 13); g.closePath(); ink(g, '#F3D9A8', 6);
  bands.forEach((b, i) => { g.fillStyle = b; g.fillRect(-31 + i * 17, -13, 9, 26); });
  g.restore();
}
/** Transistor TO-92 tampak depan: kaki C (kiri), B (tengah), E (kanan). Kaki berakhir di y+100s, jarak 34s. */
export function transistor(g, x, y, s = 1, { on = 0, label = 'BC547', legs = true, names = true } = {}) {
  if (on > 0) glow(g, x, y, 130 * s, '#FFE24A', 0.7 * on);
  g.save(); g.translate(x, y); g.scale(s, s);
  if (legs) for (const lx of [-34, 0, 34]) { g.beginPath(); g.moveTo(lx * 0.75, 34); g.lineTo(lx, 60); g.lineTo(lx, 100); g.strokeStyle = INK; g.lineWidth = 13; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = '#D5DEE8'; g.lineWidth = 6; g.stroke(); }
  g.beginPath(); g.moveTo(-52, 40); g.lineTo(-52, -16); g.quadraticCurveTo(-46, -50, 0, -52); g.quadraticCurveTo(46, -50, 52, -16); g.lineTo(52, 40); g.closePath(); ink(g, '#3A3F4A', 7);
  g.beginPath(); g.moveTo(-40, -16); g.quadraticCurveTo(-34, -38, 0, -40); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 6; g.stroke();
  g.font = font(27); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 0, 6);
  if (names) { g.font = font(28); g.fillStyle = INK; ['C', 'B', 'E'].forEach((c, i) => { const px = [-58, 0, 58][i]; if (c !== 'B') g.fillText(c, px, 76); }); }
  g.restore();
}
function pinRow(g, x, y, n, d, lab, { vertical = false, size = 17, side = 1, col = '#fff' } = {}) {
  for (let i = 0; i < n; i++) { const px = vertical ? x : x + i * d, py = vertical ? y + i * d : y; g.fillStyle = '#1F1E24'; g.fillRect(px - 8, py - 8, 16, 16); g.fillStyle = '#FFD23F'; g.fillRect(px - 4, py - 4, 8, 8); if (lab && lab[i]) { g.font = font(size); g.fillStyle = col; g.textBaseline = 'middle'; g.textAlign = vertical ? (side > 0 ? 'left' : 'right') : 'center'; g.fillText(lab[i], vertical ? px + 15 * side : px, vertical ? py + 1 : py + 22 * side); } }
}
function board(g, w, h, col, dark, holes = true) { g.fillStyle = 'rgba(40,20,10,0.22)'; rrect(g, -w / 2 + 8, -h / 2 + 12, w, h, 16); g.fill(); rrect(g, -w / 2, -h / 2, w, h, 16); ink(g, col, 7); g.fillStyle = dark; rrect(g, -w / 2 + 8, h / 2 - 18, w - 16, 10, 5); g.fill(); if (holes) for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ellipse(g, x * (w / 2 - 18), y * (h / 2 - 18), 8, 8); ink(g, '#fff', 4); } }
/** Arduino UNO 330x230 (pusat x,y). pin: D(n) di sisi atas, daya di sisi bawah. */
export function arduino(g, x, y, s = 1, { on = 1, t = 0, hl = null } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); board(g, 340, 236, '#1597A5', '#0E7480');
  rrect(g, -196, -92, 76, 62, 6); ink(g, '#CBD6E2', 6); rrect(g, -190, 40, 62, 48, 6); ink(g, '#2A2C33', 6);
  rrect(g, 10, -2, 130, 42, 5); ink(g, '#2A2C33', 5); g.fillStyle = '#8A93A0'; for (let i = 0; i < 9; i++) { g.fillRect(18 + i * 13, -10, 6, 8); g.fillRect(18 + i * 13, 40, 6, 8); }
  g.font = font(40); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('UNO', -52, 0); g.font = font(24); g.fillText('ARDUINO', -52, 34);
  pinRow(g, -86, -98, 9, 25, ['8', '7', '6', '5', '4', '3', '2', '1', '0'], { size: 19, side: 1 });
  pinRow(g, -70, 98, 6, 40, ['5V', 'GND', 'VIN', 'A0', 'A1', 'A2'], { size: 18, side: -1 });
  ellipse(g, 120, -54, 8, 8); ink(g, on ? (sin(t * 8) > -0.4 ? '#8CFF6B' : '#2E8B2E') : '#777', 3);
  g.restore();
  return { D: (n) => [x + (-86 + (8 - n) * 25) * s, y - 98 * s], V5: [x - 70 * s, y + 98 * s], GND: [x - 30 * s, y + 98 * s], A0: [x + 50 * s, y + 98 * s] };
}
/** ESP32 vertikal 190x340. pin kiri (L) & kanan (R). */
export function esp32(g, x, y, s = 1, { t = 0, left = [], right = [], wifi = 0, d = 38 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); const h = Math.max(330, Math.max(left.length, right.length) * d + 130); board(g, 236, h, '#2B3350', '#1C2238');
  rrect(g, -62, -h / 2 + 14, 124, 96, 6); ink(g, '#D5DEE8', 6); g.font = font(30); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ESP32', 0, -h / 2 + 64);
  g.beginPath(); for (let i = 0; i < 6; i++) { g.moveTo(-44 + i * 17, -h / 2 + 24); g.lineTo(-44 + i * 17, -h / 2 + 40); } g.strokeStyle = '#FFB400'; g.lineWidth = 5; g.stroke();
  rrect(g, -24, h / 2 - 26, 48, 34, 5); ink(g, '#CBD6E2', 5);
  const y0 = -h / 2 + 146;
  pinRow(g, -102, y0, left.length, d, left, { vertical: true, size: 23, side: 1 }); pinRow(g, 102, y0, right.length, d, right, { vertical: true, size: 23, side: -1 });
  ellipse(g, 0, h / 2 - 48, 8, 8); ink(g, sin(t * 7) > 0 ? '#58C9FF' : '#24527A', 3);
  g.restore();
  if (wifi > 0) { g.save(); g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const k = (sin(t * 6 - i * 0.9) + 1) / 2; g.globalAlpha = wifi * (0.35 + 0.65 * k); g.beginPath(); g.arc(x, y - h / 2 * s - 8, (26 + i * 26) * s, -PI * 0.78, -PI * 0.22); g.strokeStyle = INK; g.lineWidth = 17 * s; g.stroke(); g.strokeStyle = '#2FC6A0'; g.lineWidth = 9 * s; g.stroke(); } g.restore(); }
  return { L: (i) => [x - 102 * s, y + (y0 + i * d) * s], R: (i) => [x + 102 * s, y + (y0 + i * d) * s], h: h * s };
}
/** Modul relai 220x170; tampak kontak saklar di dalam. k 0..1 = kontak tertutup. Pin kiri: VCC GND IN; kanan: NO COM NC */
export function relay(g, x, y, s = 1, { k = 0, t = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); board(g, 260, 190, '#2F66BC', '#24539D', false);
  rrect(g, -56, -72, 116, 144, 8); ink(g, '#EAF4FF', 6);
  // kumparan
  for (let i = 0; i < 5; i++) { ellipse(g, -26, -40 + i * 18, 17, 9); ink(g, k > 0.5 ? '#FFB400' : '#E0A86A', 4); }
  if (k > 0.5) { g.strokeStyle = '#F2383F'; g.lineWidth = 4; for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(-10, -4, 16 + i * 10 + sin(t * 20) * 2, -0.8, 0.8); g.stroke(); } }
  // kontak: COM (tengah kanan) → NO (atas)
  const a = lerp(0.42, -0.42, k);
  ellipse(g, 46, -40, 7, 7); ink(g, '#FFD23F', 4); ellipse(g, 46, 40, 7, 7); ink(g, '#FFD23F', 4); ellipse(g, 6, 0, 7, 7);
  g.save(); g.translate(14, 0); g.rotate(a * 1.65); g.beginPath(); g.moveTo(0, 0); g.lineTo(44, 0); g.strokeStyle = INK; g.lineWidth = 14; g.lineCap = 'round'; g.stroke(); g.strokeStyle = k > 0.5 ? '#4CD97B' : '#CBD6E2'; g.lineWidth = 7; g.stroke(); g.restore(); ellipse(g, 14, 0, 8, 8); ink(g, '#FFD23F', 4);
  for (let i = 0; i < 3; i++) { rrect(g, 72, -74 + i * 52, 44, 44, 5); ink(g, '#2FC6A0', 5); ellipse(g, 94, -52 + i * 52, 10, 10); ink(g, '#CBD6E2', 4); g.beginPath(); g.moveTo(88, -52 + i * 52); g.lineTo(100, -52 + i * 52); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); }
  g.font = font(17); g.fillStyle = INK; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText('NO', 36, -52); g.fillText('NC', 36, 54); g.fillText('COM', 48, 20);
  pinRow(g, -112, -40, 3, 40, ['VCC', 'GND', 'IN'], { vertical: true, size: 19, side: 1 });
  ellipse(g, -92, -72, 8, 8); ink(g, k > 0.5 ? '#FF4D4D' : '#7A2A2A', 3);
  g.restore();
  return { VCC: [x - 112 * s, y - 40 * s], GND: [x - 112 * s, y], IN: [x - 112 * s, y + 40 * s], NO: [x + 112 * s, y - 52 * s], COM: [x + 112 * s, y], NC: [x + 112 * s, y + 52 * s] };
}
/** Modul IR: papan 150x240 dengan IR LED (bening) & fotodioda (hitam) di atas; pin bawah VCC GND OUT */
export function irModule(g, x, y, s = 1, { on = false } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  for (const [lx, c] of [[-34, '#E6F4FF'], [34, '#33363F']]) { g.beginPath(); g.moveTo(lx - 20, -96); g.lineTo(lx - 20, -140); g.arc(lx, -140, 20, PI, 0); g.lineTo(lx + 20, -96); g.closePath(); ink(g, c, 6); g.beginPath(); g.arc(lx - 4, -142, 10, PI, PI * 1.5); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 5; g.stroke(); }
  board(g, 150, 200, '#2B62C4', '#1D4A9A', false);
  rrect(g, -52, -52, 46, 46, 5); ink(g, '#58A6FF', 5); ellipse(g, -29, -29, 13, 13); ink(g, '#FFD23F', 4); g.beginPath(); g.moveTo(-36, -29); g.lineTo(-22, -29); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke();
  rrect(g, 4, -46, 52, 34, 4); ink(g, '#2A2C33', 5); g.font = font(15); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LM393', 30, -28);
  ellipse(g, -30, 24, 9, 9); ink(g, on ? '#7CFF5B' : '#2E6B2E', 4); if (on) glow(g, -30, 24, 36, '#7CFF5B', 0.9); ellipse(g, 30, 24, 9, 9); ink(g, '#FF5B5B', 4);
  pinRow(g, -44, 80, 3, 44, ['VCC', 'GND', 'OUT'], { size: 18, side: -1 });
  g.restore();
  return { tx: [x - 34 * s, y - 158 * s], rx: [x + 34 * s, y - 158 * s], VCC: [x - 44 * s, y + 80 * s], GND: [x, y + 80 * s], OUT: [x + 44 * s, y + 80 * s] };
}
/** Sensor ultrasonik menghadap bawah: mata T & R di bawah; pin atas VCC TRIG ECHO GND */
export function ultrasonic(g, x, y, s = 1, { t = 0, ping = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  for (const sx of [-1, 1]) { rrect(g, sx * 62 - 42, 34, 84, 42, 8); ink(g, '#CBD6E2', 6); rrect(g, sx * 62 - 36, 66, 72, 14, 5); ink(g, '#5B6B7C', 5); g.beginPath(); for (let i = -2; i <= 2; i++) { g.moveTo(sx * 62 + i * 12, 68); g.lineTo(sx * 62 + i * 12, 78); } g.strokeStyle = '#CBD6E2'; g.lineWidth = 3; g.stroke(); }
  board(g, 250, 96, '#2B62C4', '#1D4A9A'); g.font = font(24); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ULTRASONIK', 0, 14);
  pinRow(g, -66, -34, 4, 44, ['VCC', 'TRIG', 'ECHO', 'GND'], { size: 15, side: 1 });
  g.restore();
  return { VCC: [x - 66 * s, y - 34 * s], TRIG: [x - 22 * s, y - 34 * s], ECHO: [x + 22 * s, y - 34 * s], GND: [x + 66 * s, y - 34 * s], T: [x - 62 * s, y + 80 * s], R: [x + 62 * s, y + 80 * s] };
}
/** Adaptor USB 5 V. keluaran + dan − di sisi bawah. */
export function usb5v(g, x, y, s = 1, { label = '5 V' } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  for (const lx of [-24, 24]) { rrect(g, lx - 7, -84, 14, 34, 3); ink(g, '#CBD6E2', 5); }
  rrect(g, -62, -54, 124, 104, 18); ink(g, '#fff', 7); g.fillStyle = '#DCE5EE'; rrect(g, -54, 30, 108, 12, 6); g.fill();
  g.font = font(42); g.fillStyle = '#F2383F'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 0, -8);
  for (const [lx, c, tx] of [[-30, KABEL.plus, '+'], [30, KABEL.gnd, '–']]) { rrect(g, lx - 14, 42, 28, 24, 4); ink(g, c, 5); g.font = font(24); g.fillStyle = '#fff'; g.fillText(tx, lx, 54); }
  g.restore();
  return { P: [x - 30 * s, y + 66 * s], N: [x + 30 * s, y + 66 * s] };
}
/** Pompa mini 5V */
export function miniPump(g, x, y, s = 1, { on = false, t = 0 } = {}) {
  const sh = on ? sin(t * 70) * 1.8 : 0; g.save(); g.translate(x + sh, y); g.scale(s, s);
  rrect(g, 40, -58, 34, 30, 5); ink(g, '#CBD6E2', 5);
  rrect(g, -60, -40, 108, 84, 20); ink(g, '#FFFFFF', 7); rrect(g, -46, -26, 60, 56, 10); ink(g, '#7EE0C6', 5);
  g.save(); g.translate(-16, 2); g.rotate(on ? t * 18 : 0.3); for (let i = 0; i < 4; i++) { g.rotate(PI / 2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(14, -4, 20, 6); g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.stroke(); } g.restore();
  g.restore(); return { P: [x - 60 * s, y - 14 * s], N: [x - 60 * s, y + 18 * s], out: [x + 57 * s, y - 58 * s] };
}
/** Sensor aliran (YF-S201) mendatar. */
export function flowSensor(g, x, y, s = 1, { t = 0, on = true } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); rrect(g, -96, -20, 192, 40, 6); ink(g, '#33363F', 6); rrect(g, -52, -50, 104, 100, 16); ink(g, '#3E434F', 6); ellipse(g, 0, 0, 38, 38); ink(g, '#D9F6FF', 5);
  g.save(); g.rotate(on ? t * 11 : 0.2); for (let i = 0; i < 6; i++) { g.rotate(PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -30); g.strokeStyle = i ? '#2F9BE8' : '#F2383F'; g.lineWidth = 9; g.lineCap = 'round'; g.stroke(); } ellipse(g, 0, 0, 8, 8); ink(g, '#fff', 4); g.restore(); g.restore();
}
/** HP: panggil draw(g,w,h) untuk isi layar (koordinat layar dari kiri-atas). */
export function phone(g, x, y, w, h, draw, { rot = 0, k = 1, bg = '#F4FBFF' } = {}) {
  if (k <= 0.01) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  g.fillStyle = 'rgba(40,20,10,0.25)'; rrect(g, -w / 2 + 12, -h / 2 + 18, w, h, 54); g.fill(); rrect(g, -w / 2, -h / 2, w, h, 54); ink(g, '#2A2C33', 9);
  const m = 20; g.save(); rrect(g, -w / 2 + m, -h / 2 + m, w - 2 * m, h - 2 * m, 38); g.fillStyle = bg; g.fill(); g.clip(); g.translate(-w / 2 + m, -h / 2 + m); draw(g, w - 2 * m, h - 2 * m); g.restore();
  rrect(g, -54, -h / 2 + 30, 108, 26, 13); g.fillStyle = '#2A2C33'; g.fill(); g.restore();
}
/** Gelombang bunyi/cahaya dari a ke b */
export function waves(g, x1, y1, x2, y2, t, { color = '#FF4D8D', n = 5, r = 26, w = 8, prog = 1, spread = 0.9, speed = 1.4 } = {}) {
  const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1); g.save(); g.lineCap = 'round'; for (let i = 0; i < n; i++) { const k = ((t * speed + i / n) % 1); if (k > prog) continue; const x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k; const rr = r * (0.7 + k * 0.6); g.globalAlpha = Math.min(1, k * 6) * Math.min(1, (1 - k) * 6 + 0.15); g.beginPath(); g.arc(x - cos(a) * rr, y - sin(a) * rr, rr, a - spread, a + spread); g.strokeStyle = INK; g.lineWidth = w + 6; g.stroke(); g.strokeStyle = color; g.lineWidth = w; g.stroke(); } g.restore();
}
