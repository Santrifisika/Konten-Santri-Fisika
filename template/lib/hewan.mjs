// Hewan asrama bergaya komik: nyamuk, kecoak, cicak, tikus, kucing oyen, ular, laba-laba, lipan, kalajengking. Semua menghadap kanan; flip = hadap kiri.
import { INK, rrect, ellipse, poly, ink, clamp, lerp } from './core.mjs';
const PI = Math.PI, sin = Math.sin, cos = Math.cos;

function mulai(g, x, y, s, { flip = false, rot = 0 } = {}) { g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); g.rotate(rot); }
const garis = (g, pts, w, col, out = 5) => { g.lineCap = 'round'; g.lineJoin = 'round'; const p = () => { g.beginPath(); g.moveTo(...pts[0]); if (pts.length === 3) g.quadraticCurveTo(...pts[1], ...pts[2]); else for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i]); }; p(); g.strokeStyle = INK; g.lineWidth = w + out; g.stroke(); if (col) { p(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); } };
/** Mata besar. mode: open | x | happy | angry | closed | wide */
export function mata(g, x, y, r, mode = 'open', look = 0.3, lid = null) {
  g.lineCap = 'round';
  if (mode === 'x') { g.strokeStyle = INK; g.lineWidth = r * 0.42; g.beginPath(); g.moveTo(x - r * 0.6, y - r * 0.6); g.lineTo(x + r * 0.6, y + r * 0.6); g.moveTo(x + r * 0.6, y - r * 0.6); g.lineTo(x - r * 0.6, y + r * 0.6); g.stroke(); return; }
  if (mode === 'happy') { g.strokeStyle = INK; g.lineWidth = r * 0.42; g.beginPath(); g.arc(x, y + r * 0.35, r * 0.7, PI + 0.3, -0.3); g.stroke(); return; }
  if (mode === 'closed') { g.strokeStyle = INK; g.lineWidth = r * 0.4; g.beginPath(); g.arc(x, y - r * 0.2, r * 0.7, 0.3, PI - 0.3); g.stroke(); return; }
  ellipse(g, x, y, r, r * 1.08); ink(g, '#fff', Math.max(3, r * 0.24)); ellipse(g, x + r * look, y + r * 0.08, r * (mode === 'wide' ? 0.34 : 0.5), r * (mode === 'wide' ? 0.36 : 0.54)); g.fillStyle = INK; g.fill(); ellipse(g, x + r * look + r * 0.16, y - r * 0.2, r * 0.17, r * 0.17); g.fillStyle = '#fff'; g.fill();
  if (mode === 'angry') { g.beginPath(); g.moveTo(x - r * 1.15, y - r * 1.25); g.lineTo(x + r * 1.05, y - r * 0.55); g.strokeStyle = INK; g.lineWidth = r * 0.45; g.stroke(); }
}

/** Nyamuk belang (Aedes). Lebar ±230 px pada s=1. gosong 0..1 = habis kesetrum; lidah = mengejek */
export function nyamuk(g, x, y, s = 1, { t = 0, flip, rot = 0, eye = 'open', gosong = 0, terbang = true, kenyang = 0, serbet = false, lidah = false } = {}) {
  mulai(g, x, y + (terbang ? sin(t * 9 + x) * 6 * s : 0), s, { flip, rot });
  const c1 = gosong ? '#3A3A3A' : '#4A4458', c2 = gosong ? '#555' : '#FFFFFF';
  // kaki
  for (const [a, b, c, d, e] of [[-18, 24, -52, 52, 84], [6, 26, -6, 60, 92], [26, 22, 44, 50, 86]]) { const w = terbang ? sin(t * 14 + a) * 5 : 0; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(a, b - 8); g.lineTo(c * 0.8, d - 26 + w); g.lineTo(c * 1.15, e - 12 + w); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); }
  // sayap belakang + depan
  const k = terbang && !gosong ? sin(t * 95) * 0.38 : -0.1;
  for (const [ang, col] of [[-2.25 - k, 'rgba(190,232,255,0.85)'], [-1.75 + k, 'rgba(226,246,255,0.92)']]) { g.save(); g.translate(2, -18); g.rotate(ang); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(26, -34, 96, -36, 122, 0); g.bezierCurveTo(96, 24, 30, 22, 0, 0); g.closePath(); ink(g, gosong ? 'rgba(90,90,90,0.8)' : col, 5); g.beginPath(); g.moveTo(12, -2); g.lineTo(104, -4); g.moveTo(40, -4); g.lineTo(78, -20); g.strokeStyle = 'rgba(70,120,160,0.5)'; g.lineWidth = 3; g.stroke(); g.restore(); }
  // perut belang
  g.save(); g.translate(-14, 6); g.rotate(0.36); const tb = 22 + kenyang * 24; const perut = () => { g.beginPath(); g.moveTo(8, -18); g.bezierCurveTo(-40, -tb - 4, -92, -tb, -112, 0); g.bezierCurveTo(-92, tb, -40, tb + 4, 8, 18); g.closePath(); }; perut(); ink(g, kenyang > 0.2 ? '#E2403F' : c1, 6); g.save(); perut(); g.clip(); g.fillStyle = kenyang > 0.2 ? '#FF8A7A' : c2; for (const px of [-26, -52, -78, -100]) g.fillRect(px, -60, 10, 120); g.restore(); perut(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore();
  // dada + kepala
  ellipse(g, 6, 0, 34, 30); ink(g, c1, 6); ellipse(g, -2, -12, 12, 7, -0.4); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fill();
  garis(g, [[64, 14], [96, 24], [132, 48]], 5, gosong ? '#222' : '#E2403F', 6);
  ellipse(g, 50, -4, 28, 27); ink(g, c1, 6);
  mata(g, 40, -14, 12.5, eye, 0.35); mata(g, 64, -12, 12.5, eye, 0.35);
  if (lidah) { g.beginPath(); g.moveTo(44, 12); g.quadraticCurveTo(56, 40 + sin(t * 20) * 4, 66, 12); g.closePath(); ink(g, '#FF6FA5', 4); }
  for (const [ax, ay] of [[78, -52], [58, -58]]) { g.beginPath(); g.moveTo(54, -28); g.quadraticCurveTo(60, -48, ax, ay + sin(t * 12) * 3); g.strokeStyle = INK; g.lineWidth = 4.5; g.stroke(); }
  if (serbet) { g.beginPath(); g.moveTo(22, 14); g.lineTo(54, 20); g.lineTo(30, 62); g.closePath(); ink(g, '#fff', 5); g.fillStyle = '#F2545B'; for (const [a, b] of [[30, 26], [42, 26], [33, 40]]) { ellipse(g, a, b, 3.4, 3.4); g.fill(); } }
  if (gosong) { for (const [a, b, r] of [[34, -36, 13], [50, -44, 15], [66, -36, 13]]) { ellipse(g, a, b, r + 3, r + 3); g.fillStyle = INK; g.fill(); } for (const [a, b, r] of [[34, -36, 11], [50, -44, 13], [66, -36, 11]]) { ellipse(g, a, b, r, r); g.fillStyle = '#5B4A42'; g.fill(); } }
  g.restore();
}

/** Kecoak tampak samping. Lebar ±220 px. y = telapak kaki. terbang 0..1 membuka sayap; jubah = pahlawan */
export function kecoak(g, x, y, s = 1, { t = 0, flip, rot = 0, lari = 0, terbang = 0, eye = 'open', jubah = false, koper = false, gosong = 0 } = {}) {
  mulai(g, x, y, s, { flip, rot });
  g.translate(0, terbang ? 0 : -Math.abs(sin(t * 22)) * 5 * lari);
  if (jubah) { g.beginPath(); g.moveTo(40, -74); g.quadraticCurveTo(-60, -110 + sin(t * 16) * 14, -170, -58 + sin(t * 18) * 22); g.quadraticCurveTo(-150, -30, -160, -4 + sin(t * 18 + 1) * 18); g.quadraticCurveTo(-60, -20, 34, -40); g.closePath(); ink(g, '#F2383F', 6); }
  for (let i = 0; i < 3; i++) { const bx = -36 + i * 38, a = sin(t * 30 + i * 2.1) * (lari || terbang ? 1 : 0.12); const fx = bx + (i - 1) * 24 + a * 22; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(bx, -34); g.lineTo(bx + (i - 1) * 16 + a * 10, -16); g.lineTo(fx, terbang ? 6 : 0); g.strokeStyle = INK; g.lineWidth = 11; g.stroke(); g.strokeStyle = '#A8582A'; g.lineWidth = 5; g.stroke(); }
  if (terbang) for (const [ang, col] of [[-2.5 - sin(t * 70) * 0.35, '#FFD9A0'], [-2.05 + sin(t * 70) * 0.4, '#FFE9C8']]) { g.save(); g.translate(26, -66); g.rotate(ang * terbang - (1 - terbang) * 3); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(40, -46, 140, -40, 168, 4); g.bezierCurveTo(130, 34, 40, 28, 0, 0); g.closePath(); ink(g, col, 6); g.beginPath(); g.moveTo(14, 0); g.lineTo(140, 0); g.moveTo(50, -2); g.lineTo(108, -22); g.strokeStyle = 'rgba(150,80,20,0.5)'; g.lineWidth = 4; g.stroke(); g.restore(); }
  const b = () => { g.beginPath(); g.moveTo(-112, -34); g.bezierCurveTo(-96, -88, 40, -98, 62, -52); g.bezierCurveTo(62, -20, -80, -16, -112, -34); g.closePath(); };
  b(); ink(g, gosong ? '#3A3A3A' : '#B5622E', 7); g.save(); b(); g.clip(); g.fillStyle = 'rgba(90,40,10,0.35)'; g.fillRect(-120, -36, 200, 30); ellipse(g, -20, -72, 50, 9, -0.05); g.fillStyle = 'rgba(255,220,170,0.6)'; g.fill(); g.strokeStyle = 'rgba(80,35,10,0.55)'; g.lineWidth = 4; g.beginPath(); g.moveTo(26, -90); g.quadraticCurveTo(6, -50, 22, -16); g.moveTo(-100, -44); g.quadraticCurveTo(-30, -62, 14, -52); g.stroke(); g.restore(); b(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  ellipse(g, 72, -52, 30, 29); ink(g, gosong ? '#444' : '#D9854A', 6.5);
  for (const [cx1, ex, ey] of [[116, 162, -118], [96, 126, -138]]) { const w = sin(t * 7 + ex) * 9; g.beginPath(); g.moveTo(80, -76); g.quadraticCurveTo(cx1, -124, ex + w, ey + w * 0.5); g.strokeStyle = INK; g.lineWidth = 5.5; g.lineCap = 'round'; g.stroke(); }
  mata(g, 64, -60, 13, eye, 0.35); mata(g, 88, -58, 13, eye, 0.35); g.beginPath(); g.arc(80, -40, 9, 0.2, PI - 0.4); g.strokeStyle = INK; g.lineWidth = 4.5; g.stroke();
  if (koper) { g.save(); g.translate(-138, -22 + sin(t * 20) * 3); rrect(g, -30, -26, 60, 46, 8); ink(g, '#2F9BE8', 6); g.beginPath(); g.arc(0, -28, 13, PI, 0); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.fillStyle = '#FFD23F'; g.fillRect(-30, -8, 60, 8); g.restore(); }
  g.restore();
}

/** Cicak dari atas (menempel di dinding), kepala ke atas pada rot=0. ekor 0..1. Tinggi ±260 px */
export function cicak(g, x, y, s = 1, { t = 0, rot = 0, ekor = 1, eye = 'open', lidah = 0, jalan = 0, warna = '#F2C48A', gosong = 0 } = {}) {
  if (gosong) warna = '#5A5A5A';
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(rot);
  if (ekor > 0.02) ekorCicak(g, 0, 58, 1, { t, len: ekor, warna }); else { ellipse(g, 0, 60, 11, 9); ink(g, '#E98B7A', 5); }
  for (const [sx, sy, ty] of [[-1, -32, -70], [1, -32, -70], [-1, 38, 74], [1, 38, 74]]) { const a = sin(t * 18 + (sx * sy > 0 ? 0 : PI)) * 12 * jalan; garis(g, [[sx * 20, sy], [sx * 62, sy + (sy > 0 ? 4 : 2) + a], [sx * 74, ty + a]], 13, warna, 9); for (let i = -2; i <= 2; i++) { const an = (sy < 0 ? -PI / 2 : PI / 2) + sx * 0.25 + i * 0.5; ellipse(g, sx * 74 + cos(an) * 17, ty + a + sin(an) * 17, 7.5, 7.5); ink(g, gosong ? '#8A8A8A' : '#FFE2B8', 4); } ellipse(g, sx * 74, ty + a, 9, 9); g.fillStyle = warna; g.fill(); }
  g.beginPath(); g.moveTo(0, -66); g.bezierCurveTo(40, -50, 40, 40, 10, 66); g.lineTo(-10, 66); g.bezierCurveTo(-40, 40, -40, -50, 0, -66); g.closePath(); ink(g, warna, 6.5);
  g.fillStyle = gosong ? 'rgba(20,20,20,0.5)' : 'rgba(180,110,50,0.4)'; for (const [a, b, r] of [[-10, -24, 7], [12, -6, 8], [-9, 14, 8], [10, 36, 6]]) { ellipse(g, a, b, r, r * 0.8); g.fill(); }
  if (lidah > 0) { g.beginPath(); g.moveTo(0, -128); g.quadraticCurveTo(8 * sin(t * 20), -140 - lidah * 20, 0, -134 - lidah * 44); g.strokeStyle = INK; g.lineWidth = 14; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#FF6FA5'; g.lineWidth = 7; g.stroke(); }
  g.beginPath(); g.moveTo(0, -134); g.bezierCurveTo(34, -124, 46, -78, 22, -58); g.lineTo(-22, -58); g.bezierCurveTo(-46, -78, -34, -124, 0, -134); g.closePath(); ink(g, warna, 6.5);
  for (const sx of [-1, 1]) mata(g, sx * 25, -90, 14, eye, sx * 0.1); g.beginPath(); g.arc(0, -124, 12, 0.6, PI - 0.6); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  g.restore();
}
export function ekorCicak(g, x, y, s = 1, { t = 0, len = 1, warna = '#F2C48A', goyang = 1, rot = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(rot); const n = 12, L = 130 * len; const p = []; for (let i = 0; i <= n; i++) { const k = i / n; p.push([sin(t * 9 * goyang - k * 4.5) * 24 * k, k * L, lerp(12, 2, k)]); } g.beginPath(); p.forEach(([a, b, w], i) => i ? g.lineTo(a - w, b) : g.moveTo(a - w, b)); for (let i = n; i >= 0; i--) g.lineTo(p[i][0] + p[i][2], p[i][1]); g.closePath(); ink(g, warna, 6); g.strokeStyle = 'rgba(180,110,50,0.55)'; g.lineWidth = 4; for (const i of [2, 5, 8]) { g.beginPath(); g.moveTo(p[i][0] - p[i][2] + 2, p[i][1]); g.lineTo(p[i][0] + p[i][2] - 2, p[i][1]); g.stroke(); } g.restore();
}

/** Tikus samping. Lebar ±260 px (tanpa ekor). y = telapak kaki */
export function tikus(g, x, y, s = 1, { t = 0, flip, rot = 0, lari = 0, eye = 'open', peci = false, keju = false, gosong = 0, gigit = 0, bantal = false } = {}) {
  mulai(g, x, y, s, { flip, rot }); const c1 = gosong ? '#4A4A4A' : '#9AA3B5', c2 = gosong ? '#666' : '#C9D0DD', hop = Math.abs(sin(t * 15)) * 12 * lari;
  garis(g, [[-88, -34 - hop], [-160, -20 + sin(t * 8) * 22], [-204, -78 + sin(t * 8 + 1) * 26]], 9, '#F5A8B8', 8);
  for (const [bx, ph] of [[-54, 0], [-28, 2.4], [44, 1.2], [66, 3.4]]) { const a = sin(t * 30 + ph) * lari; garis(g, [[bx, -28 - hop], [bx + a * 20, -14 - hop * 0.5], [bx + a * 32 + 5, -4 - Math.max(0, a) * 12]], 11, '#F5A8B8', 7); }
  g.translate(0, -hop);
  const b = () => { g.beginPath(); g.moveTo(-98, -40); g.bezierCurveTo(-104, -128, 20, -132, 74, -84); g.bezierCurveTo(88, -34, 60, -14, -10, -14); g.bezierCurveTo(-60, -12, -94, -14, -98, -40); g.closePath(); }; b(); ink(g, c1, 7); g.save(); b(); g.clip(); ellipse(g, 0, -10, 84, 28); g.fillStyle = c2; g.fill(); g.restore(); b(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  ellipse(g, 46, -132, 26, 28, -0.2); ink(g, c1, 6); ellipse(g, 47, -130, 15, 17, -0.2); g.fillStyle = '#F5A8B8'; g.fill();
  g.beginPath(); g.moveTo(40, -112); g.bezierCurveTo(84, -140, 122, -106, 158, -68); g.quadraticCurveTo(164, -54, 146, -50); g.bezierCurveTo(110, -36, 60, -38, 46, -60); g.closePath(); ink(g, c1, 6.5);
  ellipse(g, 84, -132, 24, 27, 0.15); ink(g, c1, 6); ellipse(g, 85, -130, 14, 16, 0.15); g.fillStyle = '#F5A8B8'; g.fill();
  mata(g, 98, -92, 13.5, eye, 0.35); ellipse(g, 158, -62, 11, 9); ink(g, '#FF7FA0', 5);
  for (const a of [-0.25, 0.05, 0.35]) { g.beginPath(); g.moveTo(132, -58); g.lineTo(132 + cos(a) * 52, -56 + sin(a) * 52 + sin(t * 20) * 2); g.strokeStyle = INK; g.lineWidth = 3.4; g.stroke(); }
  g.beginPath(); g.moveTo(124, -46); g.quadraticCurveTo(134, -38 + gigit * 6, 144, -46); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); rrect(g, 130, -45, 11, 13 + gigit * 3, 2); ink(g, '#fff', 3.6);
  if (peci) { g.save(); g.translate(70, -146); g.rotate(0.12); g.beginPath(); g.moveTo(-44, 16); g.lineTo(-40, -36); g.quadraticCurveTo(0, -48, 40, -36); g.lineTo(44, 16); g.closePath(); ink(g, '#1F1E24', 6); g.fillStyle = '#E9A923'; g.fillRect(-41, -4, 82, 16); g.beginPath(); for (let i = 0; i <= 12; i++) g[i ? 'lineTo' : 'moveTo'](-39 + i * 6.5, i % 2 ? 8 : 0); g.strokeStyle = '#7A4B12'; g.lineWidth = 3; g.stroke(); g.restore(); }
  if (keju) keju_(g, 176, -44, 0.55);
  g.restore();
}
export function keju_(g, x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-60, 30); g.lineTo(-60, 0); g.lineTo(46, -40); g.quadraticCurveTo(66, -20, 62, 0); g.lineTo(62, 30); g.closePath(); ink(g, '#FFD23F', 7); g.beginPath(); g.moveTo(-60, 0); g.lineTo(62, 0); g.lineWidth = 5; g.stroke(); for (const [a, b, r] of [[-30, 15, 8], [10, 18, 6], [38, 13, 8], [20, -14, 7]]) { ellipse(g, a, b, r, r * 0.85); ink(g, '#E9A923', 4); } g.restore(); }

/** Kucing oyen. duduk: menghadap depan; jalan: samping. Tinggi ±260 px. y = lantai */
export function kucing(g, x, y, s = 1, { t = 0, flip, pose = 'duduk', eye = 'open', mulut = 'senyum', lari = 0, warna = '#FF9F43', gelap = '#E07B1F', peci = false, kaget = 0 } = {}) {
  mulai(g, x, y, s, { flip });
  const kepala = (hx, hy) => { g.save(); g.translate(hx, hy); g.rotate(sin(t * 2.4) * 0.03);
    for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 62, -14); g.lineTo(sx * 58, -84); g.lineTo(sx * 10, -54); g.closePath(); ink(g, warna, 7); g.beginPath(); g.moveTo(sx * 50, -34); g.lineTo(sx * 49, -64); g.lineTo(sx * 28, -50); g.closePath(); g.fillStyle = '#FFB9C6'; g.fill(); }
    ellipse(g, 0, 0, 70, 58); ink(g, warna, 7); g.lineCap = 'round'; g.strokeStyle = gelap; g.lineWidth = 9; for (const a of [-18, 0, 18]) { g.beginPath(); g.moveTo(a, -50); g.lineTo(a * 0.8, -30); g.stroke(); }
    ellipse(g, 0, 22, 32, 21); g.fillStyle = '#FFF1DD'; g.fill(); mata(g, -27, -4, 15.5, eye, 0.1); mata(g, 27, -4, 15.5, eye, 0.1);
    g.beginPath(); g.moveTo(-8, 10); g.lineTo(8, 10); g.lineTo(0, 19); g.closePath(); ink(g, '#FF7FA0', 4); if (mulut === 'buka') { g.beginPath(); g.moveTo(-14, 24); g.quadraticCurveTo(0, 20, 14, 24); g.quadraticCurveTo(10, 46, 0, 46); g.quadraticCurveTo(-10, 46, -14, 24); g.closePath(); ink(g, '#C8353F', 5); } else { g.beginPath(); g.moveTo(-15, 24); g.quadraticCurveTo(-7, 33, 0, 23); g.quadraticCurveTo(7, 33, 15, 24); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); }
    for (const sx of [-1, 1]) for (const a of [-0.15, 0.15]) { g.beginPath(); g.moveTo(sx * 42, 18 + a * 40); g.lineTo(sx * 88, 14 + a * 110); g.strokeStyle = INK; g.lineWidth = 3.6; g.stroke(); }
    if (peci) { g.beginPath(); g.moveTo(-40, -46); g.lineTo(-36, -92); g.quadraticCurveTo(0, -102, 36, -92); g.lineTo(40, -46); g.closePath(); ink(g, '#fff', 6); }
    g.restore(); };
  if (pose === 'duduk') {
    garis(g, [[44, -24], [118, -20], [106 + sin(t * 3) * 14, -92]], 22, warna, 12);
    g.beginPath(); g.moveTo(-52, 0); g.bezierCurveTo(-78, -90, -40, -128, 0, -128); g.bezierCurveTo(40, -128, 78, -90, 52, 0); g.closePath(); ink(g, warna, 7); ellipse(g, 0, -50, 28, 42); g.fillStyle = '#FFF1DD'; g.fill();
    g.strokeStyle = gelap; g.lineWidth = 9; g.lineCap = 'round'; for (const sx of [-1, 1]) for (const a of [0, 22]) { g.beginPath(); g.moveTo(sx * 58, -62 + a); g.lineTo(sx * 42, -58 + a); g.stroke(); }
    for (const sx of [-1, 1]) { ellipse(g, sx * 24, -8, 22, 13); ink(g, '#FFF1DD', 6); } kepala(0, -160 - kaget * 12);
  } else {
    const hop = Math.abs(sin(t * 13)) * 12 * lari; garis(g, [[-92, -92], [-150, -120], [-140 + sin(t * 5) * 14, -190]], 20, warna, 12);
    for (const [bx, ph] of [[-70, 0], [-40, 2.2], [50, 1.1], [78, 3.3]]) { const a = sin(t * 24 + ph) * lari; garis(g, [[bx, -50], [bx + a * 14, -26], [bx + a * 30, -8 - Math.max(0, a) * 14]], 20, warna, 12); }
    g.translate(0, -hop); rrect(g, -104, -124, 204, 88, 44); ink(g, warna, 7); g.strokeStyle = gelap; g.lineWidth = 10; g.lineCap = 'round'; for (const a of [-50, -20, 10]) { g.beginPath(); g.moveTo(a, -118); g.lineTo(a - 4, -92); g.stroke(); } kepala(102, -140);
  }
  g.restore();
}

/** Ular hijau meliuk. Panjang ±420 px; kepala terangkat di kanan. y = lantai */
export function ular(g, x, y, s = 1, { t = 0, flip, eye = 'open', maju = 0 } = {}) {
  mulai(g, x, y, s, { flip }); const P = []; for (let i = 0; i <= 40; i++) { const k = i / 40; let px = -210 + k * 320, py = -26 + sin(k * 13 - t * 5) * 20; if (k > 0.74) { const q = (k - 0.74) / 0.26; px = -210 + 0.74 * 320 + q * 62 + sin(q * PI) * 34; py = lerp(py, -190 + sin(t * 3) * 8, q * q * (3 - 2 * q)); } P.push([px, py, lerp(6, 26, Math.min(1, k * 3)) * (k > 0.8 ? lerp(1, 0.8, (k - 0.8) / 0.2) : 1)]); }
  g.lineCap = 'round'; for (const [ex, col] of [[7, INK], [0, '#3FBF6B']]) for (let i = 1; i < P.length; i++) { g.beginPath(); g.moveTo(P[i - 1][0], P[i - 1][1]); g.lineTo(P[i][0], P[i][1]); g.strokeStyle = col; g.lineWidth = (P[i][2] + ex) * 2 - 14; g.stroke(); }
  for (let i = 4; i < 37; i += 4) { ellipse(g, P[i][0], P[i][1], 8, 8); g.fillStyle = '#FFD23F'; g.fill(); }
  const [hx, hy] = P[40]; g.save(); g.translate(hx + 14, hy - 4); g.rotate(sin(t * 3) * 0.05); const tl = (sin(t * 9) + 1) / 2; g.beginPath(); g.moveTo(52, 12); g.lineTo(76 + tl * 18, 16); g.lineTo(90 + tl * 22, 8); g.moveTo(76 + tl * 18, 16); g.lineTo(92 + tl * 20, 25); g.strokeStyle = INK; g.lineWidth = 9; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = '#F2383F'; g.lineWidth = 4.5; g.stroke();
  g.beginPath(); g.moveTo(-34, 0); g.bezierCurveTo(-32, -44, 36, -48, 62, -4); g.bezierCurveTo(66, 24, 0, 34, -20, 26); g.quadraticCurveTo(-36, 18, -34, 0); g.closePath(); ink(g, '#3FBF6B', 7); mata(g, 4, -18, 14, eye, 0.4); mata(g, 32, -16, 14, eye, 0.4); g.beginPath(); g.moveTo(16, 14); g.quadraticCurveTo(40, 20, 58, 6); g.strokeStyle = INK; g.lineWidth = 4.5; g.stroke(); g.restore(); g.restore();
}

/** Debu lari komik. */
export function debu(g, x, y, t, { n = 5, dir = -1, s = 1, col = '#FFF7E6' } = {}) { for (let i = 0; i < n; i++) { const k = (t * 2.4 + i / n) % 1; const r = (12 + k * 26) * s; g.save(); g.globalAlpha *= (1 - k) * 0.95; ellipse(g, x + dir * k * 130 * s, y - 10 * s - k * 30 * s - (i % 2) * 14 * s, r, r * 0.86); ink(g, col, 5); g.restore(); } }
/** Gorengan berjamur. */
export function gorengan(g, x, y, s = 1, { t = 0, jamur = 1, eye = 'closed' } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); const R = [104, 92, 110, 90, 106, 96, 112, 90, 104, 94, 108, 92]; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, a2 = (i + 0.5) / 12 * 2 * PI, r = R[i], r2 = R[(i + 5) % 12] + 12; i ? 0 : g.moveTo(cos(0) * r, sin(0) * r * 0.66); g.quadraticCurveTo(cos(a2) * r2, sin(a2) * r2 * 0.66, cos((i + 1) / 12 * 2 * PI) * R[(i + 1) % 12], sin((i + 1) / 12 * 2 * PI) * R[(i + 1) % 12] * 0.66); } g.closePath(); ink(g, '#E8A23A', 8);
  g.fillStyle = '#C97A1E'; for (const [a, b, r] of [[-54, -22, 12], [40, -36, 10], [62, 14, 12], [-30, 34, 11], [6, -46, 8]]) { ellipse(g, a, b, r, r * 0.7); g.fill(); } g.lineWidth = 7; g.lineCap = 'round'; for (const [a, b, c, d, col] of [[-70, 8, -44, 20, '#FF8A34'], [22, 38, 50, 32, '#FF8A34'], [-20, -40, 0, -28, '#6CC659'], [66, -14, 84, -2, '#6CC659']]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.strokeStyle = col; g.stroke(); }
  if (jamur) for (const [a, b, r, col] of [[-74, -30, 22, '#8FD3A8'], [-52, -48, 16, '#BDE8CB'], [70, -28, 20, '#8FD3A8'], [84, 10, 14, '#BDE8CB'], [-84, 6, 13, '#BDE8CB']]) { ellipse(g, a, b, r * jamur, r * 0.85 * jamur); ink(g, col, 5); }
  mata(g, -22, -4, 14, eye, 0); mata(g, 24, -4, 14, eye, 0); g.beginPath(); g.arc(1, 24, 9, PI + 0.4, -0.4); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.restore();
  for (let i = 0; i < 4; i++) { const k = (t * 0.55 + i / 4) % 1; g.save(); g.globalAlpha *= sin(k * PI) * 0.9; const x0 = x + (i - 1.5) * 52 * s, y0 = y - 80 * s - k * 90 * s; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + 24 * s, y0 - 20 * s, x0 - 24 * s, y0 - 44 * s, x0 + 6 * s, y0 - 66 * s); g.strokeStyle = '#6CC659'; g.lineWidth = 9 * s; g.lineCap = 'round'; g.stroke(); g.restore(); }
}

/** Laba-laba. (x,y)=tengah badan. gantung = panjang benang ke atas (0 = tanpa benang). Lebar ±300 */
export function labalaba(g, x, y, s = 1, { t = 0, flip, rot = 0, eye = 'angry', gantung = 0, lari = 0, warna = '#7A4BB8', gosong = 0 } = {}) {
  if (gosong) warna = '#555560'; const kn = gosong ? '#9A9A9A' : '#FFD23F';
  if (gantung) { g.beginPath(); g.moveTo(x, y - gantung); g.lineTo(x, y - 40 * s); g.strokeStyle = INK; g.lineWidth = 7 * s; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 3.5 * s; g.stroke(); }
  mulai(g, x, y, s, { flip, rot }); const g2 = gosong ? '#3C3C44' : '#5B3591';
  for (const d of [-1, 1]) [[-34, -96, -132, -74], [-14, -118, -160, -6], [8, -112, -156, 62], [26, -84, -122, 112]].forEach(([y0, xm, xe, ye], i) => { const a = sin(t * (lari ? 26 : 5) + i * 1.7 + d) * (lari ? 14 : 5); g.beginPath(); g.moveTo(d * 30, y0 * 0.6); g.lineTo(-d * xm, y0 * 1.3 - 40 + a); g.lineTo(-d * xe, ye + a); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 19; g.stroke(); g.strokeStyle = warna; g.lineWidth = 11; g.stroke(); g.beginPath(); g.moveTo(lerp(-d * xm, -d * xe, 0.35), lerp(y0 * 1.3 - 40, ye, 0.35) + a); g.lineTo(lerp(-d * xm, -d * xe, 0.6), lerp(y0 * 1.3 - 40, ye, 0.6) + a); g.strokeStyle = kn; g.lineWidth = 11; g.lineCap = 'butt'; g.stroke(); });
  ellipse(g, 0, -34, 62, 56); ink(g, warna, 7); g.save(); ellipse(g, 0, -34, 58, 52); g.clip(); g.fillStyle = kn; poly(g, [[0, -80], [15, -58], [0, -36], [-15, -58]]); g.fill(); poly(g, [[0, -40], [11, -24], [0, -8], [-11, -24]]); g.fill(); g.fillStyle = 'rgba(255,255,255,0.3)'; ellipse(g, -28, -58, 14, 9, -0.6); g.fill(); g.restore();
  ellipse(g, 0, 26, 46, 38); ink(g, g2, 7); mata(g, -19, 18, 16, eye, 0.1); g.save(); g.scale(-1, 1); mata(g, -19, 18, 16, eye, -0.1); g.restore(); for (const a of [-40, 40]) { ellipse(g, a * 0.9, 2, 7, 7); ink(g, '#fff', 4); } for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 16, 46); g.quadraticCurveTo(d * 22, 66, d * 7, 74); g.lineTo(d * 5, 50); g.closePath(); ink(g, '#fff', 5); } g.restore();
}
/** Lipan/kelabang merayap; kepala di kanan. Panjang ±430. y = tengah badan */
export function lipan(g, x, y, s = 1, { t = 0, flip, rot = 0, eye = 'angry', lari = 1, n = 11 } = {}) {
  mulai(g, x, y, s, { flip, rot }); const P = []; for (let i = 0; i < n; i++) { const k = i / (n - 1); P.push([-190 + k * 330, sin(k * 7 - t * 9 * lari) * 24 * (1 - k * 0.45), 20 + 9 * Math.min(1, k * 3)]); }
  for (let i = 0; i < n; i++) for (const d of [-1, 1]) { const a = sin(t * 26 * lari + i * 1.1 + (d > 0 ? PI : 0)) * 12, [px, py, r] = P[i]; const pts = [[px, py + d * r * 0.6], [px - 10 + a * 0.6, py + d * (r + 22)], [px - 26 + a, py + d * (r + 42)]]; g.beginPath(); pts.forEach((q, j) => j ? g.lineTo(...q) : g.moveTo(...q)); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 14; g.stroke(); g.strokeStyle = '#FFC93C'; g.lineWidth = 7; g.stroke(); }
  for (const d of [-1, 1]) garis(g, [[-200, P[0][1]], [-240, P[0][1] + d * 18], [-272, P[0][1] + d * 44]], 7, '#E2403F', 6);
  for (let i = 0; i < n; i++) { const [px, py, r] = P[i]; ellipse(g, px, py, 25, r); ink(g, i % 2 ? '#E2403F' : '#B92B33', 6); ellipse(g, px - 4, py - r * 0.4, 9, 4.5); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fill(); }
  const hy = P[n - 1][1]; for (const d of [-1, 1]) { const w = sin(t * 11 + d) * 10; garis(g, [[196, hy + d * 14], [236, hy + d * 60 + w], [288, hy + d * 74 + w]], 6, '#FFC93C', 6); g.beginPath(); g.moveTo(206, hy + d * 24); g.quadraticCurveTo(250, hy + d * 34, 246, hy + d * 5); g.quadraticCurveTo(232, hy + d * 16, 210, hy + d * 8); g.closePath(); ink(g, '#5A1A1F', 5); }
  ellipse(g, 180, hy, 42, 38); ink(g, '#FF7A3C', 7); mata(g, 184, hy - 17, 15, eye, 0.3); mata(g, 190, hy + 15, 15, eye === 'angry' ? 'open' : eye, 0.3); g.restore();
}
/** Kalajengking samping; kepala & capit di kanan. Lebar ±330. y = lantai */
export function kalajengking(g, x, y, s = 1, { t = 0, flip, eye = 'angry', lari = 0 } = {}) {
  mulai(g, x, y, s, { flip }); const c = '#C98A2E', c2 = '#8A5A12'; for (let i = 0; i < 4; i++) { const a = sin(t * 24 + i * 2) * 10 * lari; garis(g, [[-60 + i * 34, -30], [-76 + i * 40 + a, -34 + 0], [-88 + i * 44 + a, 0]], 9, c, 7); }
  let px = -86, py = -44; const T = []; for (let i = 0; i < 7; i++) { const a = PI + 0.45 + i * 0.45 + sin(t * 3) * 0.04; px += cos(a) * 29; py += sin(a) * 29; T.push([px, py, 20 - i * 1.4]); } for (const [a, b, r] of T) { ellipse(g, a, b, r, r); ink(g, c, 6); } const [ux, uy] = T[6]; g.beginPath(); g.moveTo(ux + 2, uy - 14); g.quadraticCurveTo(ux + 48, uy - 14, ux + 46, uy + 32); g.quadraticCurveTo(ux + 26, uy + 8, ux, uy + 14); g.closePath(); ink(g, '#E2403F', 6);
  ellipse(g, -14, -44, 84, 30); ink(g, c, 7); g.strokeStyle = c2; g.lineWidth = 6; for (const a of [-52, -26, 0]) { g.beginPath(); g.moveTo(a, -68); g.quadraticCurveTo(a + 9, -44, a, -20); g.stroke(); } for (const [a, b] of [[50, -22], [66, -62]]) { const w = sin(t * 6 + a) * 6; garis(g, [[a, b], [a + 40, b - 4 + w], [a + 56, b - 22 + w]], 10, c, 7); g.save(); g.translate(a + 74, b - 30 + w + (a < 60 ? 22 : -16)); g.rotate(a < 60 ? -0.05 : -0.5); ellipse(g, 0, 0, 27, 19); ink(g, c, 6); poly(g, [[8, -3], [44, -16], [30, 0], [44, 14]]); ink(g, '#fff', 4); g.restore(); }
  mata(g, 34, -66, 14, eye, 0.3); mata(g, 58, -64, 14, eye, 0.3); g.restore();
}
