// Latar cerah: koridor kamar mandi, kamar mandi ubin, tempat wudu, halaman asrama, papan lab pastel, sunburst, fajar mata air.
import { createCanvas } from '@napi-rs/canvas';
import { W, H, INK, rrect, ellipse, poly, ink, halftone, lerp, rng, font } from './core.mjs';
import { AIR, water } from './air.mjs';

const cache = new Map();
export function cached(key, fn) { if (!cache.has(key)) { const c = createCanvas(W, H); fn(c.getContext('2d')); cache.set(key, c); } return cache.get(key); }
const lin = (g, y0, y1, stops) => { const gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([a, c]) => gr.addColorStop(a, c)); return gr; };

function tiles(g, x, y, w, h, s, a, b, line, jitter = 0.5) {
  const R = rng(9);
  for (let yy = y; yy < y + h; yy += s) for (let xx = x; xx < x + w; xx += s) { g.fillStyle = R() < jitter ? a : b; g.fillRect(xx, yy, s, s); }
  g.strokeStyle = line; g.lineWidth = 4; g.beginPath();
  for (let yy = y; yy <= y + h; yy += s) { g.moveTo(x, yy); g.lineTo(x + w, yy); } for (let xx = x; xx <= x + w; xx += s) { g.moveTo(xx, y); g.lineTo(xx, y + h); } g.stroke();
}
export function floorTiles(g, y, a = '#FFE9C9', b = '#FFDDAE', line = 'rgba(180,110,40,0.35)') {
  g.save(); g.beginPath(); g.rect(0, y, W, H - y); g.clip();
  g.fillStyle = a; g.fillRect(0, y, W, H - y);
  const vx = W / 2, vy = y - 420; const rows = [0, 70, 160, 280, 440, 660, 960];
  for (let r = 0; r < rows.length - 1; r++) for (let c = -9; c < 9; c++) { if ((r + c) % 2) continue; const y1 = y + rows[r], y2 = y + rows[r + 1]; const f1 = (y1 - vy) / 420, f2 = (y2 - vy) / 420; poly(g, [[vx + c * 130 * f1, y1], [vx + (c + 1) * 130 * f1, y1], [vx + (c + 1) * 130 * f2, y2], [vx + c * 130 * f2, y2]]); g.fillStyle = b; g.fill(); }
  g.fillStyle = 'rgba(120,60,10,0.16)'; g.fillRect(0, y, W, 26); g.restore();
  g.fillStyle = INK; g.fillRect(0, y - 4, W, 8);
}
export function cloud(g, x, y, s, a = 1) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
  const B = [[-90, 0, 46], [-40, -30, 58], [26, -36, 64], [84, -4, 48], [0, 10, 56]];
  for (const [bx, by, r] of B) { ellipse(g, bx, by + 6, r + 1, r + 1); g.fillStyle = '#CFEAFB'; g.fill(); }
  for (const [bx, by, r] of B) { ellipse(g, bx, by, r - 3, r - 3); g.fillStyle = '#fff'; g.fill(); }
  g.restore();
}
export function door(g, x, y, w, h, col, dark, num, { half = false } = {}) {
  rrect(g, x - 16, y - h - 16, w + 32, h + 16, 8); ink(g, '#FFF6E4', 7);
  rrect(g, x, y - h, w, h, 4); ink(g, half ? '#DDF6FF' : col, 6);
  const top = half ? y - h * 0.62 : y - h;
  rrect(g, x, top, w, y - top, 4); ink(g, col, 6);
  for (let i = 1; i < 5; i++) { g.fillStyle = dark; g.fillRect(x + w * i / 5 - 2, top + 8, 4, y - top - 14); }
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x + 10, top + 8, 10, y - top - 16);
  if (num) { ellipse(g, x + w / 2, top + (y - top) * 0.22, 40, 40); ink(g, '#FFF6E4', 5); g.font = font(48); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, x + w / 2, top + (y - top) * 0.22 + 4); }
  ellipse(g, x + w - 26, top + (y - top) * 0.52, 10, 10); ink(g, '#FFD23F', 4);
}
export function clock(g, x, y, r, hour, { k = 1 } = {}) {
  g.save(); g.translate(x, y); g.scale(k, k); ellipse(g, 5, 9, r, r); g.fillStyle = 'rgba(0,0,0,0.22)'; g.fill(); ellipse(g, 0, 0, r, r); ink(g, '#F2545B', 7); ellipse(g, 0, 0, r * 0.82, r * 0.82); ink(g, '#fff', 4);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66); g.lineTo(Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); }
  const hand = (a, l, w, c) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); };
  hand(hour / 12 * 2 * Math.PI - Math.PI / 2, r * 0.42, r * 0.1, INK); hand((hour % 1) * 2 * Math.PI - Math.PI / 2, r * 0.62, r * 0.07, '#2F66BC'); ellipse(g, 0, 0, r * 0.08, r * 0.08); g.fillStyle = INK; g.fill(); g.restore();
}

const FL = 1240;
/** Koridor kamar mandi asrama saat fajar (lebar 1 layar; panggil 2x untuk geser). */
export const bgKoridor = () => cached('koridor', (g) => {
  g.fillStyle = lin(g, 0, FL, [[0, '#FFE7A8'], [0.55, '#FFD28A'], [1, '#FFC27A']]); g.fillRect(0, 0, W, FL);
  // jendela fajar
  for (const x of [90, 760]) { rrect(g, x, 200, 230, 230, 18); ink(g, '#fff', 8); g.save(); rrect(g, x + 14, 214, 202, 202, 10); g.clip(); g.fillStyle = lin(g, 214, 416, [[0, '#8FC9FF'], [0.6, '#FFC9DE'], [1, '#FFE08A']]); g.fillRect(x, 200, 230, 230); ellipse(g, x + 150, 404, 44, 44); g.fillStyle = '#FFF3B0'; g.fill(); g.restore(); g.fillStyle = INK; g.fillRect(x + 112, 206, 7, 218); g.fillRect(x + 6, 312, 218, 7); }
  tiles(g, 0, 760, W, FL - 760, 60, '#8FE3D9', '#A9EEE4', 'rgba(255,255,255,0.75)'); g.fillStyle = '#FF8E72'; g.fillRect(0, 740, W, 26); g.fillStyle = INK; g.fillRect(0, 736, W, 5); g.fillRect(0, 765, W, 5);
  floorTiles(g, FL);
});
export const bgKamarMandi = () => cached('km', (g) => {
  g.fillStyle = '#D8F5FF'; g.fillRect(0, 0, W, FL);
  tiles(g, 0, 0, W, FL, 90, '#C3EEFB', '#D5F5FF', 'rgba(255,255,255,0.95)');
  g.fillStyle = '#FFB457'; g.fillRect(0, 540, W, 44); for (let i = 0; i < 24; i++) { g.save(); g.translate(22 + i * 45, 562); g.rotate(Math.PI / 4); g.fillStyle = i % 2 ? '#FFF1D6' : '#F2545B'; g.fillRect(-11, -11, 22, 22); g.restore(); }
  g.fillStyle = INK; g.fillRect(0, 536, W, 5); g.fillRect(0, 583, W, 5);
  floorTiles(g, FL, '#FFF0D8', '#FFDFB4');
});
export const bgHalaman = () => cached('halaman', (g) => {
  g.fillStyle = lin(g, 0, 1150, [[0, '#5EC8FF'], [0.6, '#B4E9FF'], [1, '#FFF3C9']]); g.fillRect(0, 0, W, H);
  // bukit
  g.beginPath(); g.moveTo(0, 1000); g.quadraticCurveTo(220, 800, 470, 960); g.quadraticCurveTo(760, 790, W, 960); g.lineTo(W, 1200); g.lineTo(0, 1200); g.closePath(); ink(g, '#8ED973', 6);
  g.beginPath(); g.moveTo(0, 1090); g.quadraticCurveTo(300, 950, 640, 1080); g.quadraticCurveTo(880, 1000, W, 1080); g.lineTo(W, 1300); g.lineTo(0, 1300); g.closePath(); ink(g, '#6CC659', 6);
  // tanah
  g.fillStyle = lin(g, FL, H, [[0, '#FFDf9E'], [1, '#FFC978']]); g.fillRect(0, FL - 30, W, H); g.fillStyle = INK; g.fillRect(0, FL - 34, W, 7);
  g.fillStyle = 'rgba(150,90,20,0.25)'; const R = rng(4); for (let i = 0; i < 60; i++) { ellipse(g, R() * W, FL + 20 + R() * 400, 12 + R() * 20, 4 + R() * 4); g.fill(); }
});
export const bgPapan = (key, c1, c2, dot = 'rgba(255,255,255,0.55)') => cached('papan' + key, (g) => {
  const gr = g.createLinearGradient(0, 0, W * 0.6, H); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = dot; for (let y = 30; y < H; y += 54) for (let x = (Math.round(y / 54) % 2) * 27 + 20; x < W; x += 54) { ellipse(g, x, y, 5, 5); g.fill(); }
  g.save(); g.globalAlpha = 0.18; g.fillStyle = '#fff'; g.rotate(-0.3); for (let i = -2; i < 8; i++) g.fillRect(-600, i * 330, 2600, 120); g.restore();
});
/** Kertas papan rangkaian putih di atas latar pastel. */
export function sheet(g, x, y, w, h, { bg = '#FFFEF8', grid = 'rgba(80,150,220,0.16)', r = 34, tape = '#FFD23F', lw = 8 } = {}) {
  g.fillStyle = 'rgba(40,20,10,0.20)'; rrect(g, x + 10, y + 16, w, h, r); g.fill();
  rrect(g, x, y, w, h, r); ink(g, bg, lw);
  g.save(); rrect(g, x, y, w, h, r); g.clip(); g.strokeStyle = grid; g.lineWidth = 2.5; g.beginPath(); for (let xx = x + 40; xx < x + w; xx += 40) { g.moveTo(xx, y); g.lineTo(xx, y + h); } for (let yy = y + 40; yy < y + h; yy += 40) { g.moveTo(x, yy); g.lineTo(x + w, yy); } g.stroke(); g.restore();
  rrect(g, x, y, w, h, r); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
  if (tape) for (const [tx, rot] of [[x + 90, -0.12], [x + w - 90, 0.12]]) { g.save(); g.translate(tx, y); g.rotate(rot); g.globalAlpha *= 0.9; g.fillStyle = tape; g.fillRect(-62, -20, 124, 40); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(-62, -20, 124, 40); g.restore(); }
}
export function sunburst(g, t, c1, c2, { cx = W / 2, cy = 760, n = 16, speed = 0.08 } = {}) {
  g.fillStyle = c1; g.fillRect(0, 0, W, H); g.fillStyle = c2; const R = 2200;
  for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n + t * speed; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.lineTo(cx + Math.cos(a + Math.PI / n) * R, cy + Math.sin(a + Math.PI / n) * R); g.closePath(); g.fill(); }
  const gr = g.createRadialGradient(cx, cy, 60, cx, cy, 760); gr.addColorStop(0, 'rgba(255,255,255,0.65)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
/** Masjid + tempat wudu cerah. */
export const bgWudu = () => cached('wudu', (g) => {
  g.fillStyle = lin(g, 0, 700, [[0, '#63D2F7'], [1, '#D9F7FF']]); g.fillRect(0, 0, W, H);
  // kubah
  g.beginPath(); g.moveTo(330, 560); g.bezierCurveTo(300, 380, 430, 330, 540, 230); g.bezierCurveTo(650, 330, 780, 380, 750, 560); g.closePath(); ink(g, '#2FC6A0', 8);
  g.beginPath(); g.moveTo(400, 540); g.bezierCurveTo(390, 430, 450, 380, 500, 330); g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 16; g.lineCap = 'round'; g.stroke();
  g.beginPath(); g.moveTo(540, 232); g.lineTo(540, 170); g.strokeStyle = INK; g.lineWidth = 16; g.stroke(); g.strokeStyle = '#FFD23F'; g.lineWidth = 8; g.stroke();
  g.beginPath(); g.arc(540, 146, 26, 0.6, 5.2); g.quadraticCurveTo(520, 146, 562, 160); ink(g, '#FFD23F', 5);
  for (const x of [110, 900]) { rrect(g, x, 300, 70, 300, 6); ink(g, '#FFF3DA', 7); g.beginPath(); g.moveTo(x - 10, 300); g.quadraticCurveTo(x + 35, 170, x + 80, 300); g.closePath(); ink(g, '#2FC6A0', 7); }
  rrect(g, -20, 540, W + 40, 90, 0); ink(g, '#FFE9B8', 8); for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(40 + i * 78, 630, 30, Math.PI, 0); g.closePath(); ink(g, '#FFD07A', 5); }
  tiles(g, 0, 630, W, FL - 630, 68, '#FFD9E6', '#FFE7EF', 'rgba(255,255,255,0.9)'); g.fillStyle = INK; g.fillRect(0, 626, W, 7);
  floorTiles(g, FL, '#E8FBE9', '#CFF3D3', 'rgba(40,140,80,0.3)');
});
/** Fajar: gunung, mata air, sawah (untuk ayat). */
export const bgFajar = () => cached('fajar', (g) => {
  g.fillStyle = lin(g, 0, 1250, [[0, '#8FD8FF'], [0.45, '#D9F2FF'], [0.75, '#FFF0C2'], [1, '#FFE08A']]); g.fillRect(0, 0, W, H);
  const gr = g.createRadialGradient(W / 2, 980, 20, W / 2, 980, 620); gr.addColorStop(0, 'rgba(255,255,230,1)'); gr.addColorStop(0.3, 'rgba(255,240,170,0.75)'); gr.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  poly(g, [[-20, 1220], [190, 900], [300, 1010], [430, 840], [640, 1220]]); ink(g, '#9ED0E8', 6); poly(g, [[430, 1220], [700, 880], [800, 980], [900, 820], [1110, 1220]]); ink(g, '#86C2E0', 6);
  poly(g, [[430, 840], [386, 898], [424, 888], [448, 910], [470, 890], [486, 900]]); ink(g, '#fff', 5); poly(g, [[900, 820], [858, 884], [890, 872], [914, 896], [950, 890]]); ink(g, '#fff', 5);
  g.beginPath(); g.moveTo(0, 1190); g.quadraticCurveTo(260, 1090, 500, 1200); g.quadraticCurveTo(800, 1090, W, 1180); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); ink(g, '#8EDB72', 6);
  g.beginPath(); g.moveTo(0, 1330); g.quadraticCurveTo(300, 1240, 480, 1330); g.lineTo(480, H); g.lineTo(0, H); g.closePath(); ink(g, '#6CC659', 6); g.beginPath(); g.moveTo(W, 1300); g.quadraticCurveTo(780, 1250, 640, 1340); g.lineTo(640, H); g.lineTo(W, H); g.closePath(); ink(g, '#6CC659', 6);
});
export function confetti(g, t, t0, n = 90, { cx = W / 2, cy = 500, spread = 900 } = {}) {
  const d = t - t0; if (d < 0 || d > 5) return; const R = rng(17); const col = ['#F2545B', '#FFD23F', '#2FC6A0', '#38B6F1', '#FF8A34', '#B26BFF'];
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (R() - 0.5) * 2.4, v = 500 + R() * spread, x = cx + Math.cos(a) * v * Math.min(d, 1.2) * 0.9 + Math.sin(d * 3 + i) * 20, y = cy + Math.sin(a) * v * d * 0.9 + 620 * d * d * (0.7 + R() * 0.5); if (y > H) continue; g.save(); g.translate(x, y); g.rotate(d * (3 + R() * 6) + i); g.scale(1, Math.cos(d * 8 + i)); g.fillStyle = col[i % col.length]; g.fillRect(-11, -7, 22, 14); g.restore(); }
}
