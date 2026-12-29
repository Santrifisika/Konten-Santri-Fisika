// Komponen elektronik berbentuk seperti aslinya. Satuan gambar = 0,1 mm (skala 1 → 1 px = 0,1 mm), jadi perbandingan ukurannya sama dengan benda nyata.
// Bagian diam dilukis sekali ke kanvas simpanan sesuai skala layar; lampu, kontak relai, dan mata digambar tiap bingkai.
import { clamp, lerp, rrect, ellipse, font, createCanvas } from './core.mjs';
import { TINTA } from './tokoh.mjs';
import { garis, pendar } from './komponen.mjs';
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
export const P = 25.4; // jarak antar lubang/pin (2,54 mm)

// ---------- alat bantu ----------
const SIMPAN = new Map();
function cap(g, kunci, x, y, w, h, lukis) {
  const T = g.getTransform(), z = Math.hypot(T.a, T.b), r = Math.min(4, Math.max(0.35, Math.pow(2, Math.ceil(Math.log2(z) * 2 - 0.02) / 2))), id = `${kunci}@${r.toFixed(3)}`; let c = SIMPAN.get(id);
  if (!c) { c = createCanvas(Math.ceil(w * r), Math.ceil(h * r)); const q = c.getContext('2d'); q.scale(r, r); q.translate(-x, -y); lukis(q); SIMPAN.set(id, c); }
  g.imageSmoothingQuality = 'high'; g.drawImage(c, x, y, c.width / r, c.height / r);
}
const lin = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => (Array.isArray(c) ? q.addColorStop(c[0], c[1]) : q.addColorStop(i / (s.length - 1), c))); return q; };
const rad = (g, x, y, r, ...s) => { const q = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
const isi = (g, c, w = 0, t = TINTA) => { g.fillStyle = c; g.fill(); if (w) garis(g, w, t); };
const silk = (g, s, x, y, u, { c = '#EAF3FF', rot = 0, a = 'center', tebal = false } = {}) => { g.save(); g.translate(x, y); g.rotate(rot); g.font = tebal ? font(u) : `400 ${u}px SFMath, Baloo2`; g.textAlign = a; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, 0, u * 0.05); g.restore(); };
const garisan = (g, pts, w, c) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); garis(g, w, c); };
/** Sekrup kepala bulat bercelah. */
function sekrup(g, x, y, r, a = 0.5) { ellipse(g, x, y, r * 1.22, r * 1.22); isi(g, 'rgba(0,20,60,0.45)'); ellipse(g, x, y, r, r); isi(g, rad(g, x, y, r, '#FFFFFF', '#D3DAE0', '#8E99A3'), r * 0.1, '#5A646E'); g.save(); g.translate(x, y); g.rotate(a); rrect(g, -r * 0.86, -r * 0.16, r * 1.72, r * 0.32, r * 0.08); isi(g, '#4C555F'); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(-r * 0.8, r * 0.16, r * 1.6, r * 0.08); g.restore(); }
/** Lubang baut pada papan. */
const baut = (g, x, y, r = 11) => { ellipse(g, x, y, r * 1.35, r * 1.35); isi(g, '#DDE6EE'); ellipse(g, x, y, r, r); isi(g, '#F3FBFF', 1.6, '#7C8B9A'); };
/** Papan PCB dengan tepi stiker putih, jalur tembaga samar, dan pantulan cahaya. */
function pcb(g, w, h, r, [atas, bawah, jalur], sisa = []) {
  rrect(g, -w / 2, -h / 2 + 5, w, h, r); garis(g, 20, 'rgba(20,50,80,0.16)'); rrect(g, -w / 2, -h / 2, w, h, r); garis(g, 17, '#FFFFFF'); isi(g, lin(g, -w / 2, -h / 2, w / 3, h / 2, atas, bawah)); g.save(); rrect(g, -w / 2, -h / 2, w, h, r); g.clip(); sisa.forEach((p) => garisan(g, p, 3.2, jalur)); g.beginPath(); g.moveTo(-w * 0.32, -h / 2); g.lineTo(-w * 0.1, -h / 2); g.lineTo(-w * 0.36, h / 2); g.lineTo(-w * 0.58, h / 2); g.closePath(); g.fillStyle = 'rgba(255,255,255,0.07)'; g.fill(); g.restore(); rrect(g, -w / 2 + 1, -h / 2 + 1, w - 2, h - 2, r); garis(g, 2.4, 'rgba(255,255,255,0.35)'); rrect(g, -w / 2, -h / 2, w, h, r); garis(g, 3.2, '#0C2244');
}
/** Komponen SMD kecil. jenis: r (resistor), c (kapasitor), l (LED). */
function smd(g, x, y, jenis = 'r', rot = 0, L = 24, T = 13, tulisan = '') { g.save(); g.translate(x, y); g.rotate(rot); rrect(g, -L / 2 - 3, -T / 2 - 2, L + 6, T + 4, 2); isi(g, '#D9C27A'); rrect(g, -L / 2, -T / 2, L, T, 1.6); isi(g, '#E7ECF0', 1.2, '#59636E'); g.fillStyle = jenis === 'r' ? '#22252C' : jenis === 'c' ? '#B98D5B' : '#FFF7DE'; g.fillRect(-L * 0.28, -T / 2, L * 0.56, T); if (tulisan) silk(g, tulisan, 0, 0, T * 0.72, { c: '#fff' }); g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(-L * 0.28, -T / 2, L * 0.56, T * 0.25); g.restore(); }
/** Transistor SOT-23. */
function sot(g, x, y, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); for (const [a, b] of [[-10, 14], [10, 14], [0, -14]]) { rrect(g, a - 3.4, b - 6, 6.8, 12, 1); isi(g, '#DDE3E8', 1, '#59636E'); } rrect(g, -17, -10, 34, 20, 2.4); isi(g, lin(g, 0, -10, 0, 10, '#3B3F49', '#17191F'), 1.4, '#0B0C10'); g.restore(); }
/** Pin emas persegi, dilihat dari atas atau menjulur. */
const pinEmas = (g, x, y, w, h) => { g.fillStyle = w < h ? lin(g, x - w / 2, 0, x + w / 2, 0, '#B7862B', '#FFE9A6', '#C9962F') : lin(g, 0, y - h / 2, 0, y + h / 2, '#B7862B', '#FFE9A6', '#C9962F'); rrect(g, x - w / 2, y - h / 2, w, h, 1.6); g.fill(); garis(g, 1, '#7A5715'); };
const balokPin = (g, x, y, w, h) => { rrect(g, x - w / 2, y - h / 2, w, h, 2.4); isi(g, lin(g, 0, y - h / 2, 0, y + h / 2, '#3A3D46', '#14161B'), 1.6, '#08090C'); };

// ---------- HC-SR04 ----------
export const HC = { VCC: [-1.5 * P, 150], TRIG: [-0.5 * P, 150], ECHO: [0.5 * P, 150], GND: [1.5 * P, 150], T: [-132, -8], R: [132, -8], r: 82 };
/** HC-SR04 tampak depan, 45 × 20 mm. T di kiri, R di kanan. pancar/terima 0..1 = cahaya cincin; mata 0..1 = kilap + kelopak (untuk adegan cerita). */
export function sonarNyata(g, x, y, s = 1, { rot = 0, pancar = 0, terima = 0, mata = 0, buka = 1, gx = 0, gy = 0, alis = 0, daya = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  cap(g, 'sonar', -250, -130, 500, 300, (q) => {
    for (let i = 0; i < 4; i++) { const u = (i - 1.5) * P; garisan(q, [[u, 90], [u, 148]], 15, '#fff'); }
    pcb(q, 450, 204, 10, ['#2467C4', '#123F86', 'rgba(120,175,255,0.35)'], [[[-40, 100], [-40, 66], [-62, 52], [-62, 90]], [[-12, 100], [-12, 60], [-50, 30], [-50, -90]], [[14, 100], [14, 58], [52, 30], [52, -60]], [[40, 100], [40, 70], [66, 50], [66, 96]], [[-46, -70], [-46, -96], [40, -96]], [[-225, 60], [-205, 40]], [[225, 60], [205, 40]]]);
    for (const [a, b] of [[-209, -86], [209, -86], [-209, 86], [209, 86]]) baut(q, a, b, 9);
    // kristal osilator lonjong
    rrect(q, -52, -92, 104, 40, 20); isi(q, 'rgba(0,15,50,0.4)'); rrect(q, -52, -95, 104, 40, 20); isi(q, lin(q, 0, -95, 0, -55, '#F7F9FA', '#C2CAD0', '#8C979F'), 2, '#525C66'); rrect(q, -44, -89, 88, 28, 14); garis(q, 1.8, 'rgba(255,255,255,0.8)'); silk(q, '4.000', 0, -75, 14, { c: '#5C6872' });
    silk(q, 'HC-SR04', 0, -32, 21, { tebal: true, c: '#F2F8FF' }); smd(q, -24, 4, 'r', PI / 2, 20, 11); smd(q, 0, 4, 'c', PI / 2, 20, 11); smd(q, 24, 4, 'r', PI / 2, 20, 11);
    for (const [d, n] of [[-1, 'T'], [1, 'R']]) {
      const cx = d * 132, cy = -8; ellipse(q, cx + 3, cy + 7, 86, 86); isi(q, 'rgba(0,12,45,0.45)'); ellipse(q, cx, cy, 82, 82); isi(q, lin(q, cx - 60, cy - 60, cx + 60, cy + 60, '#FFFFFF', '#C3CCD4', '#7E8A95', '#DCE3E8'), 2.6, '#39434E'); ellipse(q, cx, cy, 72, 72); isi(q, lin(q, cx - 50, cy - 50, cx + 50, cy + 50, '#8994A0', '#E9EEF2', '#AEB8C1'), 1.6, '#5D6873'); ellipse(q, cx, cy, 63, 63); isi(q, rad(q, cx, cy, 63, '#4A4D55', '#26282E', '#101115'), 2, '#07080A');
      q.save(); ellipse(q, cx, cy, 62, 62); q.clip(); ellipse(q, cx, cy, 25, 25); isi(q, '#7C828B'); ellipse(q, cx - 4, cy - 5, 13, 13); isi(q, '#A9AFB8'); for (let i = -9; i <= 9; i++) { garisan(q, [[cx + i * 8 - 62, cy - 62], [cx + i * 8 + 62, cy + 62]], 2.2, 'rgba(190,197,206,0.40)'); garisan(q, [[cx + i * 8 + 62, cy - 62], [cx + i * 8 - 62, cy + 62]], 2.2, 'rgba(12,13,16,0.75)'); } q.restore(); q.beginPath(); q.arc(cx, cy, 77, PI * 1.08, PI * 1.62); garis(q, 5, 'rgba(255,255,255,0.95)'); silk(q, n, d * 200, 58, 20, { tebal: true });
    }
    balokPin(q, 0, 92, P * 4, 26); for (const [i, n] of ['Vcc', 'Trig', 'Echo', 'Gnd'].entries()) { const u = (i - 1.5) * P; pinEmas(q, u, 126, 7, 48); silk(q, n, u, 54, 18, { rot: -PI / 2, c: '#FFFFFF', tebal: true }); }
  });
  for (const [d, k, c] of [[-1, pancar, '#FFB020'], [1, terima, '#39A0FF']]) if (k > 0.01) { pendar(g, d * 132, -8, 150, c, k * 0.8); g.save(); g.globalAlpha *= clamp(k); ellipse(g, d * 132, -8, 76, 76); garis(g, 9, c); g.restore(); }
  if (mata > 0.01) for (const d of [-1, 1]) { const cx = d * 132, cy = -8; g.save(); g.globalAlpha *= clamp(mata); g.save(); ellipse(g, cx, cy, 64, 64); g.clip(); ellipse(g, cx - 16 + gx * 24, cy - 20 + gy * 24, 17, 19); g.fillStyle = '#fff'; g.fill(); ellipse(g, cx + 18 + gx * 24, cy + 16 + gy * 24, 7, 7); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fill(); const L = clamp(1 - buka); if (L > 0.01) { g.translate(cx, cy - 64); g.rotate(-d * alis * 0.3); g.fillStyle = '#2467C4'; g.fillRect(-100, -60, 200, 60 + L * 128); garisan(g, [[-100, L * 128], [100, L * 128]], 6, '#0C2244'); } g.restore(); g.restore(); }
  g.restore();
}

// ---------- modul inframerah LM393 ----------
export const MIR = { OUT: [-196, -P], GND: [-196, 0], VCC: [-196, P], LED: [286, -34], FOTO: [286, 34] };
/** Modul sensor halangan inframerah, PCB 32 × 14 mm. Pin di kiri; LED bening (atas) dan fotodioda hitam (bawah) di kanan. */
export function irNyata(g, x, y, s = 1, { rot = 0, daya = 1, deteksi = 0, t = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  cap(g, 'ir', -230, -100, 560, 200, (q) => {
    for (const [yy, c] of [[-34, ['#FFFFFF', '#DCEAF4', '#A9BFD0']], [34, ['#5C5F6B', '#23252C', '#0C0D11']]]) {
      for (const d of [-9, 9]) { garisan(q, [[150, yy + d], [196, yy + d]], 13, '#fff'); garisan(q, [[150, yy + d], [196, yy + d]], 5.4, '#8D98A2'); garisan(q, [[150, yy + d - 1], [196, yy + d - 1]], 2, '#F2F5F7'); }
      const b = () => { q.beginPath(); q.moveTo(194, yy - 25); q.lineTo(254, yy - 25); q.quadraticCurveTo(286, yy - 22, 286, yy); q.quadraticCurveTo(286, yy + 22, 254, yy + 25); q.lineTo(194, yy + 25); q.closePath(); }; b(); garis(q, 17, '#fff'); rrect(q, 188, yy - 29, 11, 58, 3); garis(q, 14, '#fff'); b(); isi(q, lin(q, 0, yy - 25, 0, yy + 25, ...c), 2.6, yy < 0 ? '#5F7485' : '#05060A'); rrect(q, 188, yy - 29, 11, 58, 3); isi(q, lin(q, 0, yy - 29, 0, yy + 29, ...c), 2.2, yy < 0 ? '#5F7485' : '#05060A');
      if (yy < 0) { rrect(q, 202, yy - 13, 20, 26, 3); isi(q, '#AAB7C2'); q.beginPath(); q.moveTo(222, yy - 8); q.lineTo(236, yy - 3); q.lineTo(222, yy + 4); q.closePath(); isi(q, '#8898A6'); } rrect(q, 204, yy - 19, 62, 7, 3.5); isi(q, yy < 0 ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.32)');
    }
    for (const u of [-P, 0, P]) garisan(q, [[-150, u], [-194, u]], 15, '#fff');
    pcb(q, 320, 142, 7, ['#2A69CC', '#133F8C', 'rgba(130,180,255,0.38)'], [[[-120, -26], [-84, -26], [-70, -40], [-30, -40]], [[-120, 26], [-60, 26], [-40, 50]], [[60, -34], [90, -34], [150, -34]], [[56, 34], [150, 34]], [[-20, -8], [-20, 14]], [[70, -60], [70, 60]]]);
    baut(q, -72, 0, 10); balokPin(q, -146, 0, 26, P * 3); for (const [n, u] of [['OUT', -P], ['GND', 0], ['VCC', P]]) { pinEmas(q, -172, u, 48, 7); silk(q, n, -108, u, 20, { c: '#FFFFFF', tebal: true }); }
    // LM393 (SO-8)
    for (let i = 0; i < 4; i++) for (const d of [-1, 1]) { rrect(q, -36 + i * 12.7 - 3, -38 + d * 27 - 7, 6, 14, 1); isi(q, '#DDE3E8', 1, '#59636E'); } rrect(q, -44, -60, 54, 44, 3); isi(q, lin(q, -44, -60, 10, -16, '#41454F', '#14161B'), 1.8, '#07080B'); ellipse(q, -36, -25, 3.4, 3.4); isi(q, '#5C616D'); silk(q, 'LM393', -17, -40, 13.5, { c: '#D5DAE2' });
    // trimpot biru
    rrect(q, -44, 5, 58, 58, 4); isi(q, 'rgba(0,15,50,0.4)'); rrect(q, -44, 2, 58, 58, 4); isi(q, lin(q, -44, 2, 14, 60, '#4C9BFF', '#1C62D6'), 2.2, '#0C2F73'); ellipse(q, -15, 31, 21, 21); isi(q, rad(q, -15, 31, 21, '#FFFFFF', '#DDE4EA', '#A3AEB8'), 2, '#4F5A65'); for (const a of [0.35, 0.35 + PI / 2]) { q.save(); q.translate(-15, 31); q.rotate(a); rrect(q, -15, -3.2, 30, 6.4, 1); isi(q, '#56616C'); q.restore(); }
    for (const [a, b, j, u] of [[44, -52, 'r', ''], [44, -30, 'r', ''], [44, 30, 'r', ''], [44, 52, 'c', ''], [108, -8, 'r', ''], [-104, -54, 'c', ''], [-104, 54, 'c', '']]) smd(q, a, b, j, 0, 26, 14, u); smd(q, 96, -48, 'l'); smd(q, 96, 48, 'l'); silk(q, 'PWR', 126, -48, 11); silk(q, 'OUT', 126, 48, 11);
  });
  for (const [yy, c, on] of [[-48, '#FF4747', daya], [48, '#39E27D', deteksi]]) if (on > 0.02) { pendar(g, 96, yy, 52, c, on); rrect(g, 89, yy - 6.5, 14, 13, 2); g.save(); g.globalAlpha *= clamp(on); isi(g, c); g.restore(); }
  if (daya > 0.02) pendar(g, 270, -34, 78, '#C86BFF', daya * (0.5 + 0.22 * sin(t * 30))); if (deteksi > 0.02) pendar(g, 270, 34, 78, '#5CFFA0', deteksi * 0.8);
  g.restore();
}

// ---------- modul relai SRD-05VDC-SL-C ----------
/** Posisi titik sambung; balik = terminal sekrup di bawah. */
export const titikRelai = (balik) => { const d = balik ? -1 : 1; return { NO: [-51 * d, -218 * d], COM: [0, -218 * d], NC: [51 * d, -218 * d], VCC: [-P * d, 262 * d], GND: [0, 262 * d], IN: [P * d, 262 * d] }; };
/** Modul relai 1 saluran 26 × 50 mm. sinarX 0..1 memperlihatkan kumparan dan kontak; posisi 0 = COM–NC, 1 = COM–NO. putar = sudut sekrup COM/NC. */
export function relaiNyata(g, x, y, s = 1, { rot = 0, balik = false, daya = 1, koil = 0, posisi = 0, alir = 0, sinarX = 0, putar = 0, t = 0 } = {}) {
  const d = balik ? -1 : 1; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  cap(g, 'relai' + d, -160, -290, 320, 580, (q) => {
    for (const u of [-P, 0, P]) garisan(q, [[u, 200 * d], [u, 262 * d]], 15, '#fff');
    pcb(q, 262, 500, 8, ['#2A6BD0', '#123E8A', 'rgba(130,180,255,0.35)'], [[[-90, 120 * d], [-90, 170 * d], [-40, 200 * d]], [[90, 110 * d], [90, 160 * d], [30, 190 * d]], [[0, 120 * d], [0, 200 * d]], [[-120, -100 * d], [-120, 60 * d]], [[120, -100 * d], [120, 60 * d]], [[-60, 112 * d], [-20, 150 * d], [-20, 190 * d]]]);
    for (const [a, b] of [[-108, -226], [108, -226], [-108, 226], [108, 226]]) baut(q, a, b, 12);
    // terminal sekrup biru
    const ty = -168 * d; rrect(q, -92, ty - 58 + 5, 184, 118, 5); isi(q, 'rgba(0,15,50,0.45)'); rrect(q, -92, ty - 58, 184, 116, 5); isi(q, lin(q, 0, ty - 58, 0, ty + 58, '#4FA2FF', '#1F74E4', '#1557B8'), 2.6, '#0B2E6E'); rrect(q, -92, ty + (d > 0 ? 24 : -58), 184, 34, 4); isi(q, 'rgba(6,40,110,0.42)'); for (let i = 0; i < 3; i++) { const u = (i - 1) * 51 * d; if (i) garisan(q, [[(i - 1.5) * 51, ty - 56], [(i - 1.5) * 51, ty + 56]], 2.4, 'rgba(8,40,110,0.75)'); rrect(q, u - 16, ty - (d > 0 ? 58 : -44), 32, 14, 3); isi(q, '#0B2A63'); sekrup(q, u, ty - 12 * d, 21, 0.6 + i * 0.7); } rrect(q, -88, ty - 55, 176, 6, 3); isi(q, 'rgba(255,255,255,0.45)');
    for (const [n, u] of [['NO', -51], ['COM', 0], ['NC', 51]]) silk(q, n, u * d, ty + 42 * d, 19, { tebal: true, c: '#FFFFFF' });
    // kotak relai
    const ry = 2 * d; rrect(q, -98, ry - 88 + 8, 196, 178, 7); isi(q, 'rgba(0,12,45,0.45)'); rrect(q, -98, ry - 88, 196, 176, 7); isi(q, lin(q, -98, ry - 88, 98, ry + 88, '#3E95FF', '#1E6FE6', '#1558C4'), 3, '#0A2C6C'); rrect(q, -91, ry - 81, 182, 162, 5); garis(q, 2.2, 'rgba(255,255,255,0.42)'); q.beginPath(); q.moveTo(-60, ry - 86); q.lineTo(0, ry - 86); q.lineTo(-52, ry + 86); q.lineTo(-96, ry + 86); q.lineTo(-96, ry + 10); q.closePath(); isi(q, 'rgba(255,255,255,0.10)'); for (const u of [-72, 74]) { ellipse(q, u, ry - 62, u < 0 ? 14 : 8, u < 0 ? 14 : 8); garis(q, 2, 'rgba(8,40,110,0.65)'); }
    silk(q, 'SANTRI FISIKA', 0, ry - 28, 18, { tebal: true }); silk(q, '10A 250VAC  10A 125VAC', 0, ry - 3, 13.4); silk(q, '10A 30VDC  10A 28VDC', 0, ry + 15, 13.4); silk(q, 'SRD-05VDC-SL-C', 0, ry + 44, 21, { tebal: true });
    sot(q, -78, 122 * d, 0); smd(q, -36, 116 * d, 'r', PI / 2); smd(q, -14, 116 * d, 'r', PI / 2); smd(q, 74, 116 * d, 'r', PI / 2); rrect(q, 14, 104 * d - 14, 40, 28, 2.4); isi(q, '#1B1D23', 1.4, '#07080B'); silk(q, '817C', 34, 104 * d, 12, { c: '#C9CFD8' });
    // LED 3 mm
    for (const [u, c] of [[-78, ['#8FE3A6', '#2C8F4A', '#155E2C']], [78, ['#FFB3AE', '#D93A35', '#8C1512']]]) { ellipse(q, u, 186 * d + 3, 22, 22); isi(q, 'rgba(0,12,45,0.45)'); ellipse(q, u, 186 * d, 20, 20); isi(q, rad(q, u, 186 * d, 20, ...c), 2, '#0A1F44'); ellipse(q, u - 6, 186 * d - 7, 5, 4); isi(q, 'rgba(255,255,255,0.85)'); } silk(q, 'PWR', 78, 154 * d, 12); silk(q, 'IN', -78, 154 * d, 12);
    balokPin(q, 0, 204 * d, P * 3, 26); for (const [n, u] of [['VCC', -P], ['GND', 0], ['IN', P]]) { pinEmas(q, u * d, 238 * d, 7, 50); silk(q, n, u * d, 168 * d, 18, { rot: -PI / 2, c: '#FFFFFF', tebal: true }); }
  });
  if (daya > 0.02) pendar(g, 78, 186 * d, 66, '#FF4747', daya * 0.95); if (koil > 0.02) pendar(g, -78, 186 * d, 74, '#39E27D', koil);
  if (putar) for (const u of [0, 51 * d]) sekrup(g, u, -180 * d, 21, 1.3 + putar);
  if (sinarX > 0.01) { g.save(); g.globalAlpha *= clamp(sinarX); g.translate(0, 2 * d); isiRelai(g, d, posisi, koil, alir, t); g.restore(); }
  g.restore();
}
/** Isi kotak relai: kumparan, jangkar, kontak NC/NO. */
function isiRelai(g, d, posisi, koil, alir, t) {
  rrect(g, -98, -88, 196, 176, 7); isi(g, '#EAF6FF', 5, '#0A2C6C'); rrect(g, -91, -81, 182, 162, 5); garis(g, 3, '#9CCBFF'); g.save(); g.scale(d, d); // terminal selalu di sisi atas (y negatif)
  if (koil > 0.02) for (let i = 0; i < 3; i++) { const q = (t * 1.6 + i / 3) % 1; g.save(); g.globalAlpha *= koil * (1 - q) * 0.9; ellipse(g, -56, 28, 26 + q * 44, 40 + q * 30); garis(g, 5, '#FF6B9A'); g.restore(); }
  rrect(g, -64, -22, 16, 100, 3); isi(g, lin(g, -64, 0, -48, 0, '#8C97A3', '#E3E9EE', '#8C97A3'), 2, '#39434E'); rrect(g, -88, -16, 64, 9, 3); isi(g, '#D9DEE3', 2, '#39434E'); rrect(g, -88, 63, 64, 9, 3); isi(g, '#D9DEE3', 2, '#39434E'); for (let i = 0; i < 9; i++) { rrect(g, -82, -6 + i * 7.6, 52, 7, 3.5); isi(g, lin(g, -82, 0, -30, 0, '#9C4A12', koil > 0.5 ? '#FFC04A' : '#F0A067', '#8A3F0D'), 1.4, '#5A2608'); }
  const poros = [0, 42], sd = lerp(0.52, -0.16, posisi), uj = [poros[0] + sin(sd) * 84, poros[1] - cos(sd) * 84], NC = [[51, -88], [51, -46], [uj[0] * 0 + 46, -36]], NO = [[-51, -88], [-51, -52], [-18, -52], [-18, -42]], COM = [[0, -88], [0, -66], [78, -66], [78, 60], [0, 60], [0, 42]];
  for (const p of [NO, COM, NC]) { garisan(g, p, 11, '#5A3E0A'); garisan(g, p, 6.4, '#F2C14E'); }
  garisan(g, [poros, uj], 16, '#5A3E0A'); garisan(g, [poros, uj], 10.5, '#FFD86B'); ellipse(g, ...poros, 9, 9); isi(g, '#F2F5FA', 2.6); for (const p of [[46, -34], [-18, -42]]) { ellipse(g, ...p, 9, 9); isi(g, rad(g, ...p, 9, '#fff', '#C9D2DA'), 2.4); } ellipse(g, ...uj, 8.5, 8.5); isi(g, '#fff', 2.4);
  if (alir > 0.01 && posisi < 0.25) { const J = [...COM, uj, [46, -36], [51, -46], [51, -88]], L = [0]; for (let i = 1; i < J.length; i++) L.push(L[i - 1] + Math.hypot(J[i][0] - J[i - 1][0], J[i][1] - J[i - 1][1])); g.save(); g.globalAlpha *= clamp(alir); for (let u = (t * 170) % 46; u < L.at(-1); u += 46) { let i = 1; while (L[i] < u) i++; const k = (u - L[i - 1]) / (L[i] - L[i - 1]); ellipse(g, lerp(J[i - 1][0], J[i][0], k), lerp(J[i - 1][1], J[i][1], k), 6.6, 6.6); isi(g, '#FFF27A', 2.4, '#7A4B00'); } g.restore(); }
  g.restore();
}

// ---------- baterai ----------
export const BAT = { PLUS: [-262, -352], MIN: [262, -352] };
/** Kotak 4 baterai AA 65 × 62 mm, kabel keluar di atas: merah (+) kiri, hitam (−) kanan, sesuai sambungan seri selnya. diambil = nomor baterai yang tidak digambar. */
export function bateraiNyata(g, x, y, s = 1, { rot = 0, diambil = -1 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); cap(g, 'baterai' + diambil, -370, -380, 740, 740, (q) => {
    for (const [u, c] of [[-262, '#E8323A'], [262, '#20222A']]) { const L = () => { q.beginPath(); q.moveTo(u, -352); q.bezierCurveTo(u, -330, u - 8, -320, u, -286); }; L(); garis(q, 38, '#fff'); L(); garis(q, 20, c); }
    rrect(q, -330, -300 + 12, 660, 620, 26); garis(q, 34, 'rgba(20,50,80,0.16)'); rrect(q, -330, -300, 660, 620, 26); garis(q, 32, '#fff'); isi(q, lin(q, -330, -300, 330, 320, '#3A3C44', '#1A1B20', '#101115'), 5, '#050608'); rrect(q, -314, -284, 628, 588, 18); garis(q, 5, 'rgba(255,255,255,0.16)');
    for (let i = 0; i < 4; i++) {
      const u = -231 + i * 154, b = i % 2; rrect(q, u - 75, -272, 150, 564, 14); isi(q, '#0B0C0F'); // pegas dan pelat kontak
      const yp = b ? 262 : -244; for (const [yy, pegas] of [[-262, b], [280, !b]]) { rrect(q, u - 40, yy - 9, 80, 18, 4); isi(q, lin(q, u - 40, 0, u + 40, 0, '#8B959E', '#F1F4F6', '#8B959E'), 2, '#4F5963'); if (pegas) for (let j = 0; j < 3; j++) { ellipse(q, u, yy + (b ? 1 : -1) * (10 + j * 8), 34 - j * 7, 6); garis(q, 4, '#C9D1D8'); } }
      if (i === diambil) continue; q.save(); q.translate(u, 9); if (b) q.rotate(PI); rrect(q, -22, -256, 44, 24, 6); isi(q, lin(q, -22, 0, 22, 0, '#8B959E', '#FFFFFF', '#9BA5AE'), 3, '#4F5963'); const tub = (y0, h, ...c) => { rrect(q, -70, y0, 140, h, 12); q.fillStyle = lin(q, -70, 0, 70, 0, ...c); q.fill(); };
      tub(-238, 484, '#0E3F2C', '#2BC17F', '#7FF0BD', '#1C9A62', '#0B3323'); q.save(); rrect(q, -70, -238, 140, 484, 12); q.clip(); q.fillStyle = lin(q, -70, 0, 70, 0, '#6E7780', '#FFFFFF', '#F2F5F7', '#A9B2BA', '#5E6770'); q.fillRect(-70, -240, 140, 118); q.fillStyle = lin(q, -70, 0, 70, 0, '#8A6A00', '#FFDF4D', '#FFF0A0', '#E0B400', '#7A5D00'); q.fillRect(-70, -122, 140, 16); q.fillStyle = 'rgba(255,255,255,0.42)'; q.fillRect(-42, -240, 18, 486); q.restore(); rrect(q, -70, -238, 140, 484, 12); garis(q, 4, '#07130E'); q.restore();
      silk(q, '+', u, 9 + (b ? 178 : -178), 74, { tebal: true, c: '#C81E2A' }); silk(q, 'NiMH AA  1,2 V', u + 6, 9 + (b ? -56 : 70), 50, { rot: -PI / 2, tebal: true, c: '#fff' });
    }
  }); g.restore();
}
/** Satu baterai AA berdiri (untuk lelucon dan tumpukan bahan). */
export function selAA(g, x, y, s = 1, { rot = 0 } = {}) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); cap(g, 'sel', -100, -290, 200, 580, (q) => { rrect(q, -70, -238, 140, 484, 12); garis(q, 26, '#fff'); rrect(q, -22, -262, 44, 30, 6); garis(q, 26, '#fff'); isi(q, lin(q, -22, 0, 22, 0, '#8B959E', '#FFFFFF', '#9BA5AE'), 3, '#4F5963'); q.save(); rrect(q, -70, -238, 140, 484, 12); q.clip(); q.fillStyle = lin(q, -70, 0, 70, 0, '#0E3F2C', '#2BC17F', '#7FF0BD', '#1C9A62', '#0B3323'); q.fillRect(-70, -240, 140, 490); q.fillStyle = lin(q, -70, 0, 70, 0, '#6E7780', '#FFFFFF', '#F2F5F7', '#A9B2BA', '#5E6770'); q.fillRect(-70, -240, 140, 118); q.fillStyle = '#FFD83B'; q.fillRect(-70, -122, 140, 16); q.fillStyle = 'rgba(255,255,255,0.42)'; q.fillRect(-42, -240, 18, 486); q.restore(); rrect(q, -70, -238, 140, 484, 12); garis(q, 4, '#07130E'); silk(q, 'NiMH AA  1,2 V', 6, 70, 50, { rot: -PI / 2, tebal: true, c: '#fff' }); }); g.restore(); }

// ---------- adaptor dan terminal DC ----------
export const ADP = { MIN: [-37, 470], PLUS: [37, 470] };
/** Adaptor 12 V 2 A + colokan DC + konektor jack ke terminal sekrup. Titik sambung − dan + di bawah. tinggi total ± 1000 satuan (adaptor diperkecil, tidak berskala). */
export function adaptorNyata(g, x, y, s = 1, { rot = 0, daya = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); cap(g, 'adaptor', -160, -600, 320, 1090, (q) => {
    // kabel dari adaptor ke colokan
    const K = () => { q.beginPath(); q.moveTo(0, -210); q.bezierCurveTo(6, -120, 74, -130, 60, -60); q.bezierCurveTo(48, -6, 0, -30, 0, 40); }; K(); garis(q, 40, '#fff'); K(); garis(q, 21, '#0C0D11'); K(); garis(q, 14, '#2B2D35'); q.save(); q.translate(-3, -3); K(); garis(q, 3.4, 'rgba(255,255,255,0.35)'); q.restore();
    for (const u of [-48, 48]) { rrect(q, u - 13, -580, 26, 100, 11); garis(q, 26, '#fff'); isi(q, lin(q, u - 13, 0, u + 13, 0, '#7F8A94', '#FFFFFF', '#8C97A1'), 3, '#4A545E'); rrect(q, u - 14, -530, 28, 50, 6); isi(q, '#17181D'); }
    rrect(q, -122, -494 + 9, 244, 268, 24); garis(q, 30, 'rgba(20,50,80,0.16)'); rrect(q, -122, -494, 244, 268, 24); garis(q, 28, '#fff'); isi(q, lin(q, -122, -494, 122, -226, '#454852', '#23252B', '#121317'), 4, '#050608'); rrect(q, -110, -482, 220, 244, 18); garis(q, 3.4, 'rgba(255,255,255,0.2)'); rrect(q, -22, -232, 44, 34, 8); garis(q, 22, '#fff'); isi(q, '#17181D', 3, '#050608');
    rrect(q, -92, -454, 184, 186, 8); isi(q, '#0C0D10', 3, '#5B606B'); silk(q, 'AC/DC ADAPTOR', 0, -434, 19, { tebal: true }); silk(q, 'INPUT 100–240V~ 50Hz', 0, -410, 14.5, { c: '#C9D2DE' }); silk(q, 'OUTPUT', 0, -388, 15, { c: '#C9D2DE' }); silk(q, '12V  2A', 0, -352, 50, { tebal: true, c: '#FFD83B' }); garisan(q, [[-60, -304], [60, -304]], 3, '#EAF3FF'); ellipse(q, 0, -304, 15, 15); garis(q, 3, '#EAF3FF'); ellipse(q, 0, -304, 5.5, 5.5); isi(q, '#EAF3FF'); for (const [u, n] of [[-72, '−'], [72, '+']]) { ellipse(q, u, -304, 11, 11); garis(q, 2.6, '#EAF3FF'); silk(q, n, u, -305, 19, { tebal: true }); }
    // colokan DC
    rrect(q, -19, 30, 38, 66, 9); garis(q, 24, '#fff'); isi(q, lin(q, -19, 0, 19, 0, '#111216', '#4C4F59', '#111216'), 3, '#050608'); for (let i = 0; i < 4; i++) garisan(q, [[-15, 42 + i * 11], [15, 42 + i * 11]], 2.6, 'rgba(0,0,0,0.6)'); rrect(q, -12, 94, 24, 26, 3); isi(q, lin(q, -12, 0, 12, 0, '#8B959E', '#FFFFFF', '#8B959E'), 2, '#4F5963');
    // konektor jack → terminal
    const B = () => { q.beginPath(); q.moveTo(-52, 116); q.lineTo(52, 116); q.lineTo(54, 214); q.lineTo(66, 226); q.lineTo(70, 330); q.lineTo(80, 342); q.lineTo(80, 392); q.lineTo(-80, 392); q.lineTo(-80, 342); q.lineTo(-70, 330); q.lineTo(-66, 226); q.lineTo(-54, 214); q.closePath(); }; q.save(); q.translate(0, 8); B(); garis(q, 30, 'rgba(20,50,80,0.16)'); q.restore(); B(); garis(q, 28, '#fff'); isi(q, lin(q, -80, 0, 80, 0, '#101115', '#3A3D46', '#565A65', '#23252B', '#0C0D10'), 3.6, '#050608'); rrect(q, -52, 112, 104, 13, 4); isi(q, lin(q, -52, 0, 52, 0, '#7F8A94', '#FFFFFF', '#7F8A94'), 2.4, '#4A545E'); for (let i = 0; i < 5; i++) { rrect(q, -62 - i * 3, 222 + i * 22, 124 + i * 6, 13, 5); isi(q, lin(q, -76, 0, 76, 0, '#0A0B0E', '#4A4E58', '#0A0B0E'), 1.6, '#000'); } silk(q, '−', -37, 366, 38, { tebal: true, c: '#C9D2DE' }); silk(q, '+', 37, 366, 38, { tebal: true, c: '#C9D2DE' });
    rrect(q, -82, 388, 164, 74, 6); garis(q, 26, '#fff'); isi(q, lin(q, 0, 388, 0, 462, '#5EDC8F', '#28B463', '#17863F'), 3.4, '#0C5427'); garisan(q, [[0, 392], [0, 458]], 3, 'rgba(8,70,32,0.7)'); for (const u of [-37, 37]) { sekrup(q, u, 418, 21, u < 0 ? 0.8 : 0.3); rrect(q, u - 15, 446, 30, 16, 3); isi(q, '#0A3A1C'); }
  }); g.restore();
}

// ---------- breadboard ----------
const RELX = [...Array(25)].map((_, i) => i + Math.floor(i / 5) + 0.5);
/** Titik lubang. kolom 1..30 + baris 'a'..'j'; untuk rel: n = 0..24 dan baris 'A+','A-','B+','B-' (A = atas, B = bawah). */
export function lubang(kolom, baris) { if (baris.length === 2) return [(RELX[kolom] - 14.5) * P, { 'A+': -9.2, 'A-': -8.2, 'B+': 8.2, 'B-': 9.2 }[baris] * P]; const i = 'abcdefghij'.indexOf(baris); return [(kolom - 15.5) * P, (i < 5 ? i - 5.5 : i - 3.5) * P]; }
/** Papan proyek 400 titik, 83 × 55 mm. rel = { 'A+': 0..1, … } menyalakan jalur daya. */
export function breadboardNyata(g, x, y, s = 1, { rot = 0, rel = null } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); cap(g, 'bb', -440, -310, 880, 620, (q) => {
    rrect(q, -418, -276 + 9, 836, 552, 12); garis(q, 20, 'rgba(20,50,80,0.18)'); rrect(q, -418, -276, 836, 552, 12); garis(q, 17, '#fff'); isi(q, lin(q, 0, -276, 0, 276, '#FBFBF9', '#F0F0EC', '#E6E6E1'), 3.4, '#8F958F'); for (const yy of [-188, 188]) { q.fillStyle = 'rgba(120,125,120,0.25)'; q.fillRect(-416, yy - 3, 832, 6); q.fillStyle = 'rgba(255,255,255,0.9)'; q.fillRect(-416, yy + 3, 832, 2.4); }
    q.fillStyle = lin(q, 0, -15, 0, 15, '#BDBFBA', '#D8D9D4', '#C9CAC5'); q.fillRect(-416, -14, 832, 28); q.fillStyle = 'rgba(0,0,0,0.16)'; q.fillRect(-416, -14, 832, 4);
    for (const [yy, c] of [[-10.15, '#E8323A'], [-7.35, '#2563C9'], [7.35, '#E8323A'], [10.15, '#2563C9']]) garisan(q, [[-366, yy * P], [366, yy * P]], 4.6, c); for (const [yy, n, c] of [[-9.2, '+', '#E8323A'], [-8.2, '−', '#2563C9'], [8.2, '+', '#E8323A'], [9.2, '−', '#2563C9']]) for (const u of [-394, 394]) silk(q, n, u, yy * P, 30, { tebal: true, c });
    const L = ([a, b]) => { rrect(q, a - 6.6, b - 6.6, 13.2, 13.2, 2.4); isi(q, '#C9CBC5'); rrect(q, a - 5, b - 5, 10, 10, 1.6); isi(q, lin(q, a - 5, b - 5, a + 5, b + 5, '#0E1013', '#3B3F45')); q.fillStyle = 'rgba(255,255,255,0.8)'; q.fillRect(a - 5, b + 5.4, 11, 1.6); };
    for (const r of ['A+', 'A-', 'B+', 'B-']) for (let i = 0; i < 25; i++) L(lubang(i, r)); for (const r of 'abcdefghij') { for (let c = 1; c <= 30; c++) L(lubang(c, r)); const yy = lubang(1, r)[1]; for (const u of [-396, 396]) silk(q, r, u, yy - 1, 19, { c: '#6B726C' }); } for (let c = 1; c <= 30; c++) if (c === 1 || c % 5 === 0) for (const yy of [-6.42, 6.42]) silk(q, String(c), (c - 15.5) * P, yy * P, 15, { c: '#6B726C' });
  }); if (rel) for (const [r, k] of Object.entries(rel)) if (k > 0.01) { const yy = lubang(0, r)[1], c = r[1] === '+' ? '#FF5A5F' : '#4C86FF'; g.save(); g.globalAlpha *= 0.42 * clamp(k); rrect(g, -372, yy - 13, 744 * clamp(k), 26, 11); g.fillStyle = c; g.fill(); g.restore(); } g.restore();
}

// ---------- Arduino Nano ----------
export const NANO_ATAS = ['D12', 'D11', 'D10', 'D9', 'D8', 'D7', 'D6', 'D5', 'D4', 'D3', 'D2', 'GND', 'RST', 'RX0', 'TX1'], NANO_BAWAH = ['D13', '3V3', 'REF', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', '5V', 'RST', 'GND', 'VIN'];
/** Titik pin relatif pusat Nano. sisi 1 = deret atas, -1 = deret bawah (untuk nama yang muncul dua kali). */
export function pinNano(nama, sisi = 0) { let i = sisi >= 0 ? NANO_ATAS.indexOf(nama) : -1; if (i >= 0) return [(i - 7) * P, -3 * P]; i = NANO_BAWAH.indexOf(nama); return [(i - 7) * P, 3 * P]; }
/** Arduino Nano 45 × 18 mm, USB di kiri. daya = LED PWR, kedip = LED L; tx = LED TX/RX; wajah 0..1 = mata di keping prosesor. */
export function nanoNyata(g, x, y, s = 1, { rot = 0, daya = 1, kedip = 0, tx = 0, wajah = 0, zen = 1, gx = 0, gy = 0, t = 0, kaki = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  if (kaki > 0.01) for (let i = 0; i < 15; i++) for (const d of [1]) { const u = (i - 7) * P; garisan(g, [[u, 80 * d], [u, 80 * d + 60 * kaki]], 11, '#fff'); garisan(g, [[u, 80 * d], [u, 80 * d + 60 * kaki]], 6, '#C9962F'); garisan(g, [[u - 1, 80 * d], [u - 1, 80 * d + 58 * kaki]], 2, '#FFE9A6'); }
  cap(g, 'nano', -290, -130, 560, 260, (q) => {
    pcb(q, 446, 186, 5, ['#128577', '#07594F', 'rgba(140,235,215,0.26)'], [[[-150, 70], [-120, 40], [-80, 40]], [[-125, 70], [-100, 46], [-60, 46]], [[-60, 66], [-60, 50], [-40, 36]], [[-20, 66], [-20, 48]], [[5, 66], [5, 40], [30, 20]], [[-150, -66], [-120, -40], [-84, -40]], [[-50, -66], [-50, -46]], [[-24, -66], [-24, -44], [0, -30]], [[30, -66], [50, -40], [80, -40]], [[80, -66], [96, -50], [150, -50]], [[110, 66], [110, 30], [150, 30]], [[136, 66], [136, 44]]]);
    for (const [a, b] of [[-212, -78], [212, -78], [-212, 78], [212, 78]]) { ellipse(q, a, b, 9, 9); isi(q, '#E9E3C2'); ellipse(q, a, b, 5.6, 5.6); isi(q, '#F3FBFF'); }
    for (let i = 0; i < 15; i++) for (const [d, A] of [[-1, NANO_ATAS], [1, NANO_BAWAH]]) { const u = (i - 7) * P, v = d * 3 * P; ellipse(q, u, v, 10.6, 10.6); isi(q, '#D9BE6A', 1, '#6F5A1B'); ellipse(q, u, v, 7.6, 7.6); isi(q, rad(q, u, v, 7.6, '#FFFFFF', '#D6DDE3', '#8C97A1'), 1, '#4F5963'); silk(q, A[i], u, v - d * 19, 12, { c: '#FFFFFF', tebal: true }); }
    // USB mini-B
    rrect(q, -256, -40, 92, 84, 6); isi(q, 'rgba(0,30,25,0.45)'); rrect(q, -258, -44, 92, 84, 6); garis(q, 14, '#fff'); isi(q, lin(q, 0, -44, 0, 40, '#F7F9FA', '#C6CED4', '#8F9AA3'), 2.6, '#4A545E'); rrect(q, -254, -20, 40, 36, 4); isi(q, '#4A545E'); rrect(q, -250, -12, 36, 20, 2); isi(q, '#8F9AA3'); for (const v of [-34, 27]) { rrect(q, -236, v, 50, 6, 2); isi(q, '#828D97'); } for (let i = 0; i < 5; i++) { rrect(q, -166, -20 + i * 9, 14, 4.6, 1); isi(q, '#E2E7EB'); }
    // ATmega328P TQFP-32 miring 45°
    q.save(); q.translate(-66, 0); q.rotate(PI / 4); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { q.save(); q.rotate(j * PI / 2); rrect(q, -28 + i * 8 - 2, 33, 4, 13, 0.8); isi(q, '#E2E7EB', 0.7, '#59636E'); q.restore(); } rrect(q, -35, -35, 70, 70, 4); isi(q, lin(q, -35, -35, 35, 35, '#4A4D56', '#22242A', '#131418'), 2, '#050608'); ellipse(q, -25, 25, 4, 4); isi(q, '#6A6E78'); q.restore(); silk(q, 'ATMEGA', -66, -7, 11.5, { c: '#B9C0CA' }); silk(q, '328P', -66, 7, 11.5, { c: '#B9C0CA' });
    // tombol reset, kristal, LED, ICSP
    rrect(q, 20, -23, 44, 46, 5); isi(q, lin(q, 20, -23, 64, 23, '#EEF1F3', '#B4BDC5'), 2, '#56606A'); ellipse(q, 42, 0, 14, 14); isi(q, rad(q, 42, 0, 14, '#FFFFFF', '#E8E4DA', '#B9B2A2'), 2, '#6E6859'); silk(q, 'RESET', 42, 33, 9.4); rrect(q, -14, -42, 24, 42, 10); isi(q, lin(q, -14, 0, 10, 0, '#8C97A1', '#FFFFFF', '#8C97A1'), 1.6, '#4F5963'); smd(q, -4, 18, 'c', 0, 18, 10); smd(q, -4, 34, 'r', 0, 18, 10); smd(q, -130, -40, 'c', 0, 18, 10); smd(q, -130, 38, 'r', 0, 18, 10); smd(q, -126, -22, 'r', 0, 18, 10);
    for (const [i, n] of ['TX', 'RX', 'PWR', 'L'].entries()) { smd(q, 92, -36 + i * 24, 'l', 0, 24, 13); silk(q, n, 120, -36 + i * 24, 10.4); } 
    rrect(q, 156, -46, 56, 84, 4); isi(q, 'rgba(0,30,25,0.45)'); rrect(q, 154, -50, 56, 84, 4); isi(q, lin(q, 154, -50, 210, 34, '#3C3F48', '#101115'), 2, '#050608'); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const a = 169 + j * 26, b = -34 + i * 26; rrect(q, a - 6, b - 6, 12, 12, 2); isi(q, '#050608'); rrect(q, a - 4, b - 4, 8, 8, 1); isi(q, lin(q, a - 4, b - 4, a + 4, b + 4, '#FFF0B8', '#C9962F')); }
  });
  for (const [i, c, on] of [[0, '#FFC23D', tx], [1, '#FFC23D', tx * 0.8], [2, '#39E27D', daya], [3, '#FFB020', kedip]]) if (on > 0.02) { const yy = -36 + i * 24; pendar(g, 92, yy, 40, c, on); g.save(); g.globalAlpha *= clamp(on); rrect(g, 85, yy - 6, 14, 12, 2); isi(g, c); g.restore(); }
  if (wajah > 0.01) { g.save(); g.globalAlpha *= clamp(wajah * 1.4); g.translate(-66, 0); g.save(); g.rotate(PI / 4); rrect(g, -34, -34, 68, 68, 4); isi(g, '#23252C'); g.restore(); for (const d of [-1, 1]) { ellipse(g, d * 27, 9, 6, 3.8); isi(g, 'rgba(255,120,140,0.75)'); if (zen > 0.5) { g.beginPath(); g.arc(d * 15, -5, 7.5, 0.25, PI - 0.25); garis(g, 3.4, '#fff'); } else { ellipse(g, d * 15, -4, 8.6, 9.6); isi(g, '#fff'); ellipse(g, d * 15 + gx * 3.4, -3 + gy * 3.4, 4.4, 5.2); isi(g, '#111'); ellipse(g, d * 15 + gx * 3.4 + 1.6, -5 + gy * 3.4, 1.5, 1.7); isi(g, '#fff'); } } g.beginPath(); g.arc(0, 6 + sin(t * 1.8) * 0.4, 6, 0.2, PI - 0.2); garis(g, 3, '#fff'); g.restore(); }
  g.restore();
}

// ---------- ujung kabel & alat ----------
/** Kepala kabel jumper di (x,y). arah = sudut kabel MENINGGALKAN pin; jenis 'betina' (rumah hitam panjang), 'jantan' (pin logam + rumah), 'kupas' (tembaga untuk sekrup). */
export function kepalaKabel(g, x, y, arah, warna, { jenis = 'betina', s = 1, k = 1 } = {}) {
  if (k <= 0.01) return; g.save(); g.translate(x, y); g.rotate(arah); g.scale(s * k, s * k);
  if (jenis === 'betina') { rrect(g, -8, -11, 74, 22, 4); garis(g, 12, '#fff'); isi(g, lin(g, 0, -11, 0, 11, '#4A4D57', '#1C1E24', '#0D0E11'), 2, '#050608'); rrect(g, 8, -5, 20, 10, 2); isi(g, '#6B6F7B'); rrect(g, 60, -7, 14, 14, 4); isi(g, warna, 1.6, 'rgba(0,0,0,0.45)'); }
  else if (jenis === 'jantan') { g.fillStyle = '#C9D1D8'; rrect(g, -3, -3.4, 22, 6.8, 2); isi(g, lin(g, 0, -3.4, 0, 3.4, '#8B959E', '#FFFFFF', '#8B959E'), 1.2, '#4F5963'); rrect(g, 14, -10, 56, 20, 4); garis(g, 11, '#fff'); isi(g, lin(g, 0, -10, 0, 10, '#4A4D57', '#1C1E24', '#0D0E11'), 2, '#050608'); rrect(g, 64, -7, 12, 14, 4); isi(g, warna, 1.6, 'rgba(0,0,0,0.45)'); }
  else { for (const d of [-3, 0, 3]) garisan(g, [[-10, d], [20, d * 0.6]], 3.4, d ? '#C9702B' : '#FFB26B'); }
  g.restore();
}
/** Obeng minus; ujungnya di (x,y), gagang menjauh ke arah sudut rot (0 = ke atas). */
export function obeng(g, x, y, s = 1, { rot = 0, putar = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rrect(g, -9, -300, 18, 290, 5); garis(g, 26, '#fff'); rrect(g, -46, -640, 92, 350, 34); garis(g, 28, '#fff'); isi(g, lin(g, -9, 0, 9, 0, '#7F8A94', '#FFFFFF', '#8B959E'), 0); rrect(g, -9, -310, 18, 296, 4); isi(g, lin(g, -9, 0, 9, 0, '#7F8A94', '#FFFFFF', '#8B959E'), 2.6, '#4A545E'); g.beginPath(); g.moveTo(-9, -34); g.lineTo(9, -34); g.lineTo(6 + 5 * cos(putar), 0); g.lineTo(-6 - 5 * cos(putar), 0); g.closePath(); isi(g, '#DDE3E8', 2.4, '#4A545E');
  rrect(g, -46, -640, 92, 350, 34); isi(g, lin(g, -46, 0, 46, 0, '#D98A00', '#FFE05A', '#FFC21A', '#B87400'), 4, '#5A3E0A'); g.save(); rrect(g, -46, -640, 92, 350, 34); g.clip(); for (let i = -2; i <= 3; i++) { const u = ((i * 26 + putar * 26) % 130 + 195) % 130 - 65; g.fillStyle = 'rgba(30,30,40,0.75)'; g.fillRect(u - 5, -600, 10, 250); } g.restore(); rrect(g, -34, -322, 68, 30, 8); isi(g, '#23252B', 3, '#050608'); g.restore();
}
