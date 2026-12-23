// Latar teras rumah kampung Indonesia (digambar sekali, dipakai ulang tiap frame).
import { createCanvas } from '@napi-rs/canvas';
import { W, H, INK, rrect, ellipse, poly, ink, rng, halftone, lerp } from './core.mjs';

export const LAYOUT = {
  wallBottom: 1030,     // garis dinding-lantai
  horizon: 300,
  tableTop: 1050,       // permukaan atas meja
  tableX0: 190, tableX1: 890,
  tableLegBottom: 1380,
  pillarX: 770,
};

const TOSKA = '#2BA89A', TOSKA_D = '#1D7F74', TOSKA_L = '#5CCDBE';

function floor(g) {
  const L = LAYOUT, yh = L.horizon, K = (L.wallBottom - yh) * 6; // z dinding = 6
  const f = K / 1.6;
  const Y = (z) => yh + K / z;
  const X = (x, z) => 540 + f * x / z;
  const tile = 0.42;
  // dasar
  g.fillStyle = '#D9C49A'; g.fillRect(0, L.wallBottom, W, H - L.wallBottom);
  const R = rng(11);
  for (let zi = 0; zi < 40; zi++) {
    const z0 = 6 - zi * tile, z1 = z0 - tile;
    if (z1 < 1.2) break;
    for (let xi = -14; xi < 14; xi++) {
      const x0 = xi * tile, x1 = x0 + tile;
      const p00 = [X(x0, z0), Y(z0)], p10 = [X(x1, z0), Y(z0)], p01 = [X(x0, z1), Y(z1)], p11 = [X(x1, z1), Y(z1)];
      if (Math.max(p10[0], p11[0]) < -50 || Math.min(p00[0], p01[0]) > W + 50) continue;
      g.save();
      poly(g, [p00, p10, p11, p01]); g.clip();
      // motif tegel: affine dari kotak satuan ke quad (pakai rata-rata)
      const ax = (p10[0] - p00[0] + p11[0] - p01[0]) / 2, ay = 0;
      const bx = (p01[0] - p00[0] + p11[0] - p10[0]) / 2, by = (p01[1] - p00[1]);
      g.transform(ax, ay, bx, by, p00[0], p00[1]);
      const worn = 0.85 + R() * 0.15;
      g.fillStyle = `rgb(${236 * worn | 0},${222 * worn | 0},${190 * worn | 0})`; g.fillRect(0, 0, 1, 1);
      // seperempat lingkaran sudut (marun)
      g.fillStyle = '#9C3D3A';
      for (const [cx, cy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 0.26, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#EBDDBB';
      for (const [cx, cy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.beginPath(); g.arc(cx, cy, 0.13, 0, Math.PI * 2); g.fill(); }
      // bunga tengah (hijau tua) 4 kelopak
      g.fillStyle = '#3F6B58';
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.ellipse(0.5 + Math.cos(a) * 0.17, 0.5 + Math.sin(a) * 0.17, 0.15, 0.08, a, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#9C3D3A'; g.beginPath(); g.arc(0.5, 0.5, 0.08, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#E9C46A'; g.beginPath(); g.arc(0.5, 0.5, 0.035, 0, Math.PI * 2); g.fill();
      // garis tepi motif
      g.strokeStyle = 'rgba(80,40,30,0.35)'; g.lineWidth = 0.015; g.strokeRect(0.06, 0.06, 0.88, 0.88);
      g.restore();
      // nat
      poly(g, [p00, p10, p11, p01]); g.strokeStyle = 'rgba(70,45,30,0.55)'; g.lineWidth = 2 + (6 - z0) * 0.6; g.stroke();
    }
  }
  // gradasi gelap ke belakang + cahaya
  const gr = g.createLinearGradient(0, L.wallBottom, 0, H);
  gr.addColorStop(0, 'rgba(60,30,10,0.35)'); gr.addColorStop(0.35, 'rgba(60,30,10,0.05)'); gr.addColorStop(1, 'rgba(60,30,10,0.18)');
  g.fillStyle = gr; g.fillRect(0, L.wallBottom, W, H - L.wallBottom);
}

function roof(g) {
  // langit-langit teras (bayangan) + genteng di bagian atas
  g.fillStyle = '#7A4A2B'; g.fillRect(0, 0, W, 190);
  // genteng: deret bergelombang
  const rows = [[-30, '#B84A27'], [20, '#C65A2E'], [70, '#D2693A']];
  for (const [y0, col] of rows) {
    g.beginPath(); g.moveTo(0, y0 - 40);
    for (let x = 0; x <= W + 60; x += 60) { g.lineTo(x, y0); g.quadraticCurveTo(x + 30, y0 + 52, x + 60, y0); }
    g.lineTo(W + 60, y0 - 60); g.lineTo(0, y0 - 60); g.closePath();
  }
  for (let r = 0; r < rows.length; r++) {
    const [y0, col] = rows[r];
    g.beginPath(); g.moveTo(-10, y0 - 80);
    for (let x = -10; x <= W + 60; x += 60) { g.lineTo(x, y0); g.quadraticCurveTo(x + 30, y0 + 52, x + 60, y0); }
    g.lineTo(W + 60, y0 - 80); g.closePath();
    g.fillStyle = col; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    // kilap & alur tiap genteng
    for (let x = -10; x <= W; x += 60) {
      g.beginPath(); g.moveTo(x + 14, y0 + 8); g.quadraticCurveTo(x + 30, y0 + 30, x + 44, y0 + 8);
      g.strokeStyle = 'rgba(255,220,180,0.45)'; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(x + 60, y0 - 60); g.lineTo(x + 60, y0);
      g.strokeStyle = 'rgba(60,20,10,0.35)'; g.lineWidth = 3; g.stroke();
    }
  }
  // lisplang / balok kayu
  rrect(g, -10, 118, W + 20, 56, 6); ink(g, '#8C5A33', 6);
  g.save(); rrect(g, -10, 118, W + 20, 56, 6); g.clip();
  g.fillStyle = '#6E4426'; g.fillRect(-10, 156, W + 20, 20);
  const R = rng(5);
  for (let i = 0; i < 26; i++) { g.beginPath(); const y = 128 + R() * 30, x = R() * W; g.moveTo(x, y); g.bezierCurveTo(x + 60, y - 4, x + 120, y + 5, x + 200, y); g.strokeStyle = 'rgba(60,30,15,0.4)'; g.lineWidth = 2; g.stroke(); }
  g.restore();
}

function outside(g) {
  const L = LAYOUT, x0 = L.pillarX;
  // langit
  const sky = g.createLinearGradient(0, 170, 0, L.wallBottom);
  sky.addColorStop(0, '#7FC8F0'); sky.addColorStop(1, '#D8F1FB');
  g.fillStyle = sky; g.fillRect(x0, 170, W - x0, L.wallBottom - 170);
  // awan
  g.fillStyle = '#FFFFFF';
  for (const [cx, cy, s] of [[900, 300, 1], [1040, 420, 0.7]]) {
    g.beginPath(); g.arc(cx, cy, 40 * s, 0, Math.PI * 2); g.arc(cx + 45 * s, cy + 8 * s, 32 * s, 0, Math.PI * 2); g.arc(cx - 45 * s, cy + 10 * s, 28 * s, 0, Math.PI * 2); g.fill();
  }
  // pepohonan jauh
  g.fillStyle = '#6FB06A';
  g.beginPath(); g.moveTo(x0, 760);
  for (let x = x0; x <= W + 40; x += 50) g.quadraticCurveTo(x + 25, 690 - (x % 3) * 18, x + 50, 760);
  g.lineTo(W, 900); g.lineTo(x0, 900); g.closePath(); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  // pohon pisang
  g.save(); g.translate(990, 820);
  rrect(g, -16, -260, 32, 280, 14); ink(g, '#8DBA5A', 5);
  for (const [a, l] of [[-2.4, 190], [-0.7, 200], [-1.6, 170], [-3.0, 150], [0.1, 150]]) {
    g.save(); g.translate(0, -250); g.rotate(a);
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, -48, l, 0); g.quadraticCurveTo(l * 0.5, 40, 0, 0); ink(g, '#5FA84B', 5);
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, -6, l, 0); g.strokeStyle = '#3E7F35'; g.lineWidth = 4; g.stroke();
    g.restore();
  }
  g.restore();
  // pagar bambu
  const fy0 = 800, fy1 = L.wallBottom + 10;
  for (let x = x0 + 8; x < W + 30; x += 34) {
    rrect(g, x, fy0 - (x % 2) * 10, 28, fy1 - fy0, 10); ink(g, '#D8C27A', 4);
    g.fillStyle = 'rgba(140,110,40,0.35)'; g.fillRect(x + 18, fy0, 8, fy1 - fy0);
    for (let y = fy0 + 50; y < fy1; y += 80) { g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + 26, y); g.strokeStyle = '#8F7533'; g.lineWidth = 4; g.stroke(); }
  }
  for (const y of [850, 960]) { rrect(g, x0, y, W - x0 + 20, 22, 10); ink(g, '#C9AE62', 4); for (let x = x0 + 30; x < W; x += 34) { g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x + 8, y + 25); g.strokeStyle = '#6B5020'; g.lineWidth = 3; g.stroke(); } }
  // tiang kayu toska
  rrect(g, x0 - 22, 170, 48, L.wallBottom - 160, 6); ink(g, TOSKA, 6);
  g.fillStyle = TOSKA_D; g.fillRect(x0 + 10, 176, 12, L.wallBottom - 170);
  rrect(g, x0 - 34, L.wallBottom - 40, 72, 50, 6); ink(g, '#B9A48A', 5);
}

function wall(g) {
  const L = LAYOUT;
  const gr = g.createLinearGradient(0, 170, 0, L.wallBottom);
  gr.addColorStop(0, '#E9CF9C'); gr.addColorStop(0.25, '#F5E2B8'); gr.addColorStop(1, '#F0D8A6');
  g.fillStyle = gr; g.fillRect(0, 170, L.pillarX, L.wallBottom - 170);
  // tekstur plester: bercak & retak
  const R = rng(21);
  for (let i = 0; i < 90; i++) { ellipse(g, R() * L.pillarX, 200 + R() * 760, 6 + R() * 26, 4 + R() * 12); g.fillStyle = `rgba(180,140,80,${0.05 + R() * 0.08})`; g.fill(); }
  g.strokeStyle = 'rgba(120,85,50,0.35)'; g.lineWidth = 2;
  for (const [x, y] of [[560, 260], [120, 900], [690, 760]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14, y + 22); g.lineTo(x + 6, y + 40); g.lineTo(x + 20, y + 62); g.stroke(); }
  // plint bawah
  g.fillStyle = '#B98B5A'; g.fillRect(0, L.wallBottom - 70, L.pillarX, 70);
  g.fillStyle = '#9C6F42'; g.fillRect(0, L.wallBottom - 70, L.pillarX, 8);
  g.beginPath(); g.moveTo(0, L.wallBottom - 70); g.lineTo(L.pillarX, L.wallBottom - 70); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  // bayangan balok di dinding
  const sh = g.createLinearGradient(0, 170, 0, 260); sh.addColorStop(0, 'rgba(70,35,10,0.35)'); sh.addColorStop(1, 'rgba(70,35,10,0)');
  g.fillStyle = sh; g.fillRect(0, 170, L.pillarX, 90);
}

function windowFrame(g) {
  const x = 40, y = 300, w = 300, h = 520;
  // lubang angin (roster) di atas
  rrect(g, x + 10, y - 92, w - 20, 64, 6); ink(g, '#E7CE9E', 5);
  for (let i = 0; i < 6; i++) { const cx = x + 40 + i * 44, cy = y - 60; g.beginPath(); g.moveTo(cx, cy - 18); g.lineTo(cx + 18, cy); g.lineTo(cx, cy + 18); g.lineTo(cx - 18, cy); g.closePath(); ink(g, '#6B4A2E', 4); }
  // daun jendela krepyak (terbuka) kiri & kanan
  for (const [sx, dir] of [[x - 70, -1], [x + w + 4, 1]]) {
    rrect(g, sx, y + 6, 66, h - 12, 6); ink(g, TOSKA, 6);
    g.save(); rrect(g, sx, y + 6, 66, h - 12, 6); g.clip();
    for (let yy = y + 24; yy < y + h - 10; yy += 22) { g.fillStyle = TOSKA_D; g.fillRect(sx + 6, yy, 54, 8); g.fillStyle = TOSKA_L; g.fillRect(sx + 6, yy - 4, 54, 4); }
    g.restore();
    rrect(g, sx, y + 6, 66, h - 12, 6); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  }
  // kusen
  rrect(g, x, y, w, h, 8); ink(g, TOSKA, 7);
  // kaca 4 panel
  const pw = (w - 48) / 2, ph = (h - 48) / 2;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const px = x + 16 + i * (pw + 16), py = y + 16 + j * (ph + 16);
    const gl = g.createLinearGradient(px, py, px + pw, py + ph);
    gl.addColorStop(0, '#CFEFF7'); gl.addColorStop(0.5, '#9FD5E8'); gl.addColorStop(1, '#7FC0DA');
    rrect(g, px, py, pw, ph, 4); ink(g, gl, 5);
    g.save(); rrect(g, px, py, pw, ph, 4); g.clip();
    g.fillStyle = 'rgba(255,255,255,0.55)'; poly(g, [[px + 20, py + ph], [px + 60, py + ph], [px + pw, py + 30], [px + pw, py - 10]]); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)'; poly(g, [[px + 80, py + ph], [px + 96, py + ph], [px + pw, py + 120], [px + pw, py + 100]]); g.fill();
    g.restore();
  }
  // ambang
  rrect(g, x - 18, y + h - 6, w + 36, 26, 6); ink(g, TOSKA_D, 6);
  // gorden kecil
  g.fillStyle = 'rgba(255,255,255,0.0)';
}

function pot(g, cx, by, s = 1, kind = 'sansevieria') {
  g.save(); g.translate(cx, by); g.scale(s, s);
  // bayangan
  ellipse(g, 6, 2, 74, 16); g.fillStyle = 'rgba(60,30,10,0.3)'; g.fill();
  // tanaman
  if (kind === 'sansevieria') {
    const leaves = [[-34, -230, -0.25], [-12, -280, -0.08], [10, -300, 0.05], [30, -250, 0.2], [48, -200, 0.38], [-50, -180, -0.45]];
    for (const [x, h, a] of leaves) {
      g.save(); g.translate(x * 0.4, -110); g.rotate(a);
      g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(-18, h * 0.5, 0, h); g.quadraticCurveTo(18, h * 0.5, 14, 0); g.closePath(); ink(g, '#4E8F3A', 5);
      g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(-11, h * 0.5, 0, h * 0.95); g.lineTo(-3, h * 0.9); g.quadraticCurveTo(-6, h * 0.5, -4, 0); g.fillStyle = '#C9D96A'; g.fill();
      for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(-8, h * k / 6); g.quadraticCurveTo(0, h * k / 6 - 8, 8, h * k / 6); g.strokeStyle = 'rgba(30,70,30,0.6)'; g.lineWidth = 3; g.stroke(); }
      g.restore();
    }
  } else {
    // tanaman berdaun lebar
    const R = rng(3);
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.33; const l = 120 + R() * 60;
      g.save(); g.translate(0, -110); g.rotate(a + Math.PI / 2);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l * 0.5); g.strokeStyle = '#3E7F35'; g.lineWidth = 5; g.stroke();
      g.translate(0, -l * 0.5);
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-40, -l * 0.35, 0, -l * 0.7); g.quadraticCurveTo(40, -l * 0.35, 0, 0); ink(g, i % 2 ? '#5FAE4E' : '#4C9A40', 5);
      g.beginPath(); g.moveTo(0, -4); g.lineTo(0, -l * 0.62); g.strokeStyle = 'rgba(20,60,20,0.6)'; g.lineWidth = 3; g.stroke();
      g.restore();
    }
  }
  // pot tanah liat
  g.beginPath(); g.moveTo(-62, -118); g.lineTo(62, -118); g.lineTo(48, 0); g.lineTo(-48, 0); g.closePath(); ink(g, '#C4683D', 6);
  g.save(); g.beginPath(); g.moveTo(-62, -118); g.lineTo(62, -118); g.lineTo(48, 0); g.lineTo(-48, 0); g.closePath(); g.clip();
  g.fillStyle = '#9E4C28'; g.fillRect(18, -120, 60, 130); g.fillStyle = halftone(g); g.fillRect(18, -120, 60, 130); g.restore();
  rrect(g, -72, -140, 144, 30, 8); ink(g, '#D47A4C', 6);
  g.restore();
}

function table(g) {
  const L = LAYOUT, x0 = L.tableX0, x1 = L.tableX1, y = L.tableTop;
  // bayangan di lantai
  g.fillStyle = 'rgba(60,30,10,0.28)';
  poly(g, [[x0 + 30, L.tableLegBottom - 4], [x1 + 40, L.tableLegBottom - 4], [x1 + 90, L.tableLegBottom + 40], [x0 + 60, L.tableLegBottom + 40]]); g.fill();
  // kaki
  for (const lx of [x0 + 30, x1 - 80]) {
    rrect(g, lx, y + 60, 50, L.tableLegBottom - y - 60, 6); ink(g, '#7A4B2A', 6);
    g.fillStyle = '#5C3519'; g.fillRect(lx + 32, y + 66, 12, L.tableLegBottom - y - 72);
  }
  // palang bawah
  rrect(g, x0 + 70, L.tableLegBottom - 120, x1 - x0 - 140, 26, 6); ink(g, '#6E4225', 5);
  // apron
  rrect(g, x0 + 14, y + 34, x1 - x0 - 28, 46, 6); ink(g, '#8A5631', 6);
  g.fillStyle = 'rgba(60,30,10,0.35)'; g.fillRect(x0 + 20, y + 62, x1 - x0 - 40, 14);
  // daun meja (tampak sedikit dari atas)
  g.beginPath(); g.moveTo(x0 + 20, y - 26); g.lineTo(x1 - 20, y - 26); g.lineTo(x1 + 6, y + 10); g.lineTo(x0 - 6, y + 10); g.closePath(); ink(g, '#B07A4C', 6);
  rrect(g, x0 - 8, y + 6, x1 - x0 + 16, 34, 6); ink(g, '#9A6339', 6);
  // serat kayu & goresan tua
  const R = rng(9);
  g.save(); g.beginPath(); g.moveTo(x0 + 20, y - 26); g.lineTo(x1 - 20, y - 26); g.lineTo(x1 + 6, y + 10); g.lineTo(x0 - 6, y + 10); g.closePath(); g.clip();
  for (let i = 0; i < 10; i++) { const yy = y - 22 + R() * 30; g.beginPath(); g.moveTo(x0 + R() * 200, yy); g.bezierCurveTo(x0 + 250, yy - 4, x1 - 250, yy + 4, x1 - R() * 120, yy); g.strokeStyle = 'rgba(90,50,20,0.35)'; g.lineWidth = 2; g.stroke(); }
  g.restore();
  for (let i = 0; i < 7; i++) { const yy = y + 12 + R() * 22, xx = x0 + R() * (x1 - x0 - 100); g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + 60 + R() * 80, yy + R() * 4); g.strokeStyle = 'rgba(70,40,15,0.4)'; g.lineWidth = 2; g.stroke(); }
  // noda
  ellipse(g, x0 + 140, y + 26, 22, 6); g.fillStyle = 'rgba(70,40,15,0.25)'; g.fill();
}

function sunlight(g) {
  // berkas cahaya siang lembut dari sisi kanan
  g.save();
  g.globalCompositeOperation = 'lighter';
  const beams = [[[770, 180], [560, 180], [260, 1030], [600, 1030]], [[770, 420], [700, 420], [420, 1030], [520, 1030]]];
  for (const b of beams) { poly(g, b); g.fillStyle = 'rgba(255,235,180,0.10)'; g.fill(); }
  // pantulan cahaya di lantai
  poly(g, [[260, 1030], [600, 1030], [520, 1920], [-200, 1920]]); g.fillStyle = 'rgba(255,230,170,0.08)'; g.fill();
  g.restore();
  // vignette hangat
  const v = g.createRadialGradient(540, 820, 300, 540, 900, 1300);
  v.addColorStop(0, 'rgba(255,200,120,0)'); v.addColorStop(1, 'rgba(120,60,20,0.28)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
}

export function makeBackground() {
  const c = createCanvas(W, H); const g = c.getContext('2d');
  floor(g);
  wall(g);
  outside(g);
  windowFrame(g);
  roof(g);
  pot(g, 70, 1135, 0.95, 'leafy');
  pot(g, 1010, 1195, 1.05, 'sansevieria');
  sunlight(g);
  return c;
}
/** Meja digambar terpisah supaya bisa di depan/di belakang objek. */
export function makeTable() {
  const c = createCanvas(W, H); const g = c.getContext('2d');
  table(g);
  return c;
}
