// Motor matic berwajah, tangki tampak potong, nozel SPBU tampak potong, dan latar jalan desa / SPBU / panggung.
import { createCanvas } from '@napi-rs/canvas';
import { W, H, INK, clamp, lerp, ramp, smooth, rng, rrect, ellipse, poly, ink, font } from './core.mjs';
import { cached, cloud, sunburst } from './latar.mjs';
import { water } from './air.mjs';
import { BENSIN, sedotan, diJalur, wajah, UDARA } from './botol.mjs';
const { sin, cos, PI } = Math;

/** Motor matic menghadap kanan. (x, y) = titik tanah di tengah. Lebar ±560·s, tinggi ±450·s. Kembalian: posisi lubang tangki (dunia). */
export function motor(g, x, y, s = 1, { t = 0, warna = '#FF5A5F', gelap = '#D13B45', terang = '#FF9A9A', expr = 'senang', look = 0.4, jok = 0, tangki = null, jalan = 0, flip = false, rot = 0, getar = 0, tutup = true } = {}) {
  g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); g.rotate(rot); if (getar) g.translate(sin(t * 60) * 2 * getar, cos(t * 53) * 2.4 * getar);
  const roda = (cx) => { ellipse(g, cx, -74, 74, 74); ink(g, '#3A3F4A', 8); ellipse(g, cx, -74, 46, 46); ink(g, '#E9EEF4', 6); g.save(); g.translate(cx, -74); g.rotate(jalan * 0.0135); for (let i = 0; i < 5; i++) { g.rotate(2 * PI / 5); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -42); g.strokeStyle = INK; g.lineWidth = 9; g.stroke(); } g.restore(); ellipse(g, cx, -74, 13, 13); ink(g, '#FFD23F', 5); };
  if (!rot) { ellipse(g, 0, 0, 300, 16); g.fillStyle = 'rgba(60,30,10,0.25)'; g.fill(); }
  // knalpot, mesin
  rrect(g, -350, -118, 190, 44, 20); ink(g, '#C3CDD8', 7); rrect(g, -366, -110, 26, 28, 8); ink(g, '#8391A3', 6);
  roda(-205); roda(205);
  rrect(g, -240, -136, 190, 60, 24); ink(g, '#8391A3', 7);
  // garpu + stang
  g.lineCap = 'round'; g.beginPath(); g.moveTo(205, -74); g.lineTo(140, -330); g.strokeStyle = INK; g.lineWidth = 34; g.stroke(); g.strokeStyle = '#C3CDD8'; g.lineWidth = 20; g.stroke();
  g.beginPath(); g.moveTo(112, -96); g.quadraticCurveTo(146, -182, 214, -170); g.quadraticCurveTo(286, -160, 296, -92); g.lineTo(268, -100); g.quadraticCurveTo(240, -146, 200, -140); g.quadraticCurveTo(160, -136, 146, -92); g.closePath(); ink(g, gelap, 7);
  // dek + tameng depan
  rrect(g, -90, -150, 210, 42, 18); ink(g, gelap, 7);
  g.beginPath(); g.moveTo(94, -122); g.quadraticCurveTo(66, -250, 98, -362); g.lineTo(176, -372); g.quadraticCurveTo(212, -250, 152, -122); g.closePath(); ink(g, warna, 8); g.beginPath(); g.moveTo(112, -340); g.quadraticCurveTo(90, -240, 112, -150); g.strokeStyle = terang; g.lineWidth = 13; g.stroke();
  // badan belakang
  g.beginPath(); g.moveTo(-52, -122); g.quadraticCurveTo(-34, -210, -66, -262); g.lineTo(-330, -292); g.quadraticCurveTo(-368, -284, -350, -250); g.quadraticCurveTo(-300, -170, -210, -146); g.closePath(); ink(g, warna, 8);
  rrect(g, -374, -284, 34, 28, 8); ink(g, '#FFB400', 6);
  if (tangki !== null) { g.save(); rrect(g, -282, -252, 196, 92, 20); g.save(); g.clip(); g.fillStyle = '#FFFDF2'; g.fillRect(-290, -260, 220, 110); water(g, -290, lerp(-158, -246, clamp(tangki)), 220, -150, t, { amp: 3, bubbles: 3, colors: BENSIN }); g.restore(); rrect(g, -282, -252, 196, 92, 20); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.restore(); }
  else { g.beginPath(); g.moveTo(-300, -238); g.quadraticCurveTo(-190, -196, -80, -196); g.strokeStyle = terang; g.lineWidth = 13; g.stroke(); }
  // lubang tangki di bawah jok
  if (jok > 0.05) { rrect(g, -226, -304, 72, 26, 6); ink(g, '#8391A3', 7); if (tutup) { rrect(g, -234, -322, 88, 26, 8); ink(g, '#F2383F', 6); } }
  g.save(); g.translate(-62, -268); g.rotate(jok * 1.15); g.beginPath(); g.moveTo(10, 8); g.quadraticCurveTo(18, -24, -20, -28); g.quadraticCurveTo(-90, -8, -150, -46); g.quadraticCurveTo(-250, -66, -286, -40); g.quadraticCurveTo(-300, -22, -276, -14); g.closePath(); ink(g, '#5B4636', 8); g.beginPath(); g.moveTo(-40, -14); g.quadraticCurveTo(-100, -4, -150, -30); g.strokeStyle = '#8A6B54'; g.lineWidth = 9; g.stroke(); g.restore();
  // kepala lampu + wajah
  g.beginPath(); g.moveTo(96, -430); g.quadraticCurveTo(60, -452, 36, -446); g.strokeStyle = INK; g.lineWidth = 26; g.stroke(); g.strokeStyle = '#3A3F4A'; g.lineWidth = 14; g.stroke();
  g.beginPath(); g.moveTo(112, -470); g.lineTo(96, -530); g.strokeStyle = INK; g.lineWidth = 11; g.stroke(); ellipse(g, 88, -548, 32, 23, -0.2); ink(g, '#CDEBFA', 7);
  g.beginPath(); g.moveTo(60, -350); g.quadraticCurveTo(52, -486, 150, -492); g.quadraticCurveTo(262, -486, 256, -384); g.quadraticCurveTo(250, -330, 180, -326); g.lineTo(96, -326); g.quadraticCurveTo(62, -328, 60, -350); g.closePath(); ink(g, warna, 8); g.beginPath(); g.moveTo(92, -432); g.quadraticCurveTo(112, -468, 158, -470); g.strokeStyle = terang; g.lineWidth = 12; g.stroke();
  wajah(g, 164, -418, 0.82, { expr, t, look, blink: ((t + 0.7) % 2.9) < 0.12 });
  g.restore();
  const hx = -190, hy = -304, c = cos(rot), q = sin(rot); return [x + (flip ? -1 : 1) * s * (hx * c - hy * q), y + s * (hx * q + hy * c)];
}
/** Asap batuk dari knalpot. */
export function asap(g, x, y, t, { n = 6, arah = -1, col = '#D7DEE8', s = 1 } = {}) { for (let i = 0; i < n; i++) { const k = (t * 0.9 + i / n) % 1; g.save(); g.globalAlpha *= (1 - k) * 0.95; ellipse(g, x + arah * k * 170 * s, y - k * 80 * s + sin(i * 2 + t * 3) * 10, (14 + k * 44) * s, (12 + k * 38) * s); ink(g, col, 5); g.restore(); } }

/** Tangki besar tampak potong: kotak dalam x,y,w,h; lubang selebar lub di xm. */
export function tangkiPotong(g, x, y, w, h, { level = 0.4, t = 0, xm = x + w / 2, lub = 150, warna = '#FF5A5F', gelap = '#D13B45', colors = BENSIN, amp = 6, isiDalam = null, dinding = 30, leher = 46 } = {}) {
  const d = dinding; g.fillStyle = 'rgba(40,20,10,0.18)'; rrect(g, x - d + 8, y - d + 14, w + 2 * d, h + 2 * d, 52); g.fill();
  rrect(g, xm - lub / 2 - 22, y - d - leher, lub + 44, leher + 30, 10); ink(g, '#C3CDD8', 8);
  rrect(g, x - d, y - d, w + 2 * d, h + 2 * d, 52); ink(g, warna, 9);
  g.fillStyle = gelap; rrect(g, x - d + 8, y + h + d - 22, w + 2 * d - 16, 14, 7); g.fill();
  rrect(g, x, y, w, h, 30); ink(g, '#FFFDF4', 8);
  g.fillStyle = '#FFFDF4'; g.fillRect(xm - lub / 2, y - d - leher - 5, lub, d + leher + 13); g.fillStyle = INK; for (const q of [-1, 1]) g.fillRect(xm + q * lub / 2 - 4, y - d - leher, 8, d + leher + 3);
  g.save(); rrect(g, x + 4, y + 4, w - 8, h - 8, 27); g.clip(); water(g, x, y + h * (1 - level), w, y + h, t, { amp, bubbles: 7, colors, alpha: 0.95 }); isiDalam && isiDalam(g, y + h * (1 - level)); g.restore();
  return y + h * (1 - level);
}

/**
 * Nozel SPBU tampak potong (skema). Titik acuan = ujung corong. on = bensin mengalir 0..1, isap = udara mengalir di pipa kecil, tarik = membran tertarik 0..1, tuas 0..1 (1 = ditekan).
 */
export function nozel(g, x, y, s, t, { on = 1, isap = 1, tarik = 0, tuas = 1 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'butt';
  const J = []; for (let i = 0; i <= 40; i++) { const k = i / 40, a = 1 - k; J.push([a * a * a * 0 + 3 * a * a * k * 0 + 3 * a * k * k * 40 + k * k * k * 330, a * a * a * 0 + 3 * a * a * k * -260 + 3 * a * k * k * -400 + k * k * k * -400]); }
  const garisJ = () => { g.beginPath(); J.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); };
  // selang di kanan
  g.beginPath(); g.moveTo(760, -400); g.bezierCurveTo(900, -400, 890, -210, 1010, -210); g.strokeStyle = INK; g.lineWidth = 92; g.stroke(); g.strokeStyle = '#4A5365'; g.lineWidth = 74; g.stroke(); g.strokeStyle = '#75829A'; g.lineWidth = 12; g.stroke();
  // gagang + pelindung + tuas
  g.beginPath(); g.moveTo(430, -330); g.quadraticCurveTo(430, -150, 540, -150); g.lineTo(700, -150); g.quadraticCurveTo(770, -160, 760, -340); g.strokeStyle = INK; g.lineWidth = 40; g.stroke(); g.strokeStyle = '#F2383F'; g.lineWidth = 24; g.stroke();
  // corong
  garisJ(); g.strokeStyle = INK; g.lineWidth = 134; g.stroke(); garisJ(); g.strokeStyle = '#C9D4E0'; g.lineWidth = 118; g.stroke(); garisJ(); g.strokeStyle = '#F4FAFF'; g.lineWidth = 80; g.stroke();
  // badan
  rrect(g, 316, -492, 470, 184, 34); ink(g, '#F2383F', 9); g.fillStyle = 'rgba(255,255,255,0.35)'; rrect(g, 338, -480, 420, 16, 8); g.fill(); rrect(g, 316, -440, 446, 80, 6); g.fillStyle = '#F4FAFF'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.moveTo(334, -440); g.lineTo(786, -440); g.moveTo(334, -360); g.lineTo(786, -360); g.stroke();
  // bensin: kanan katup selalu penuh, kiri katup hanya saat mengalir
  const v = 1 - on; g.lineCap = 'butt'; g.fillStyle = BENSIN.mid; g.fillRect(560, -437, 224, 74); if (on > 0.02) { g.save(); g.globalAlpha *= on; g.fillRect(320, -437, 260, 74); garisJ(); g.strokeStyle = BENSIN.mid; g.lineWidth = 76; g.stroke(); garisJ(); g.setLineDash([46, 54]); g.lineDashOffset = t * 620; g.strokeStyle = BENSIN.light; g.lineWidth = 12; g.stroke(); g.beginPath(); g.moveTo(786, -418); g.lineTo(320, -418); g.lineDashOffset = -t * 620; g.lineWidth = 9; g.stroke(); g.setLineDash([]); g.restore(); }
  // penyempitan (venturi)
  for (const q of [-1, 1]) { g.beginPath(); const yy = -400 + q * 40; g.moveTo(372, yy); g.quadraticCurveTo(420, yy - q * 34, 468, yy); g.closePath(); ink(g, '#F2383F', 6); }
  // katup utama
  g.save(); g.translate(lerp(560, 606, on), -400); poly(g, [[-26, 0], [18, -44], [18, 44]]); ink(g, '#FFD23F', 7); g.beginPath(); g.moveTo(18, 0); g.lineTo(70, 0); g.strokeStyle = INK; g.lineWidth = 14; g.stroke(); g.restore(); g.fillStyle = '#F2383F'; for (const q of [-1, 1]) { rrect(g, 532, -400 + q * 32 - 9, 22, 18, 3); ink(g, '#F2383F', 5); }
  // kotak membran
  rrect(g, 330, -704, 250, 176, 30); ink(g, '#58A6FF', 9); rrect(g, 352, -682, 206, 132, 18); ink(g, '#F4FAFF', 6); const my = lerp(-592, -650, tarik); g.beginPath(); g.moveTo(352, -604); g.quadraticCurveTo(455, my * 2 + 604, 558, -604); g.lineWidth = 18; g.strokeStyle = INK; g.stroke(); g.lineWidth = 10; g.strokeStyle = '#FF8A34'; g.stroke();
  // lubang udara luar di dasar kotak (di bawah sekat), dan pipa dari ruang atas sekat ke bagian sempit
  g.fillStyle = '#F4FAFF'; g.fillRect(496, -556, 40, 34); g.fillStyle = INK; for (const q of [496, 536]) g.fillRect(q - 3, -553, 6, 30);
  sedotan(g, [[538, -662], [604, -662], [616, -640], [616, -530], [590, -512], [446, -512], [424, -492], [420, -434]], t, { w: 16, warna: '#fff', garisW: '#fff', arus: isap > 0.3 ? 1 : 0, n: 7, laju: 0.7, titikR: 5 });
  // batang pengunci membran → tuas
  g.beginPath(); g.moveTo(455, my + 4); g.lineTo(455, my + 114); g.lineWidth = 18; g.strokeStyle = INK; g.stroke(); g.lineWidth = 9; g.strokeStyle = '#C3CDD8'; g.stroke(); ellipse(g, 455, my + 116, 15, 15); ink(g, '#FFD23F', 5);
  // pipa udara kecil: lubang di ujung corong → ruang di atas membran
  const PA = [[36, -44], [22, -64], [20, -170], [44, -290], [120, -370], [226, -440], [292, -504], [300, -634], [322, -662], [376, -662]]; sedotan(g, PA, t, { w: 18, warna: '#fff', garisW: '#fff', arus: isap > 0.3 ? 1 : 0, n: 11, laju: 0.55, titikR: 6 });
  ellipse(g, 44, -40, 15, 15); ink(g, isap > 0.3 ? '#FFD23F' : BENSIN.deep, 6);
  // tuas
  g.save(); g.translate(470, -300); g.rotate(lerp(0.36, 0.04, tuas)); rrect(g, -12, -13, 262, 28, 13); ink(g, '#FFD23F', 7); g.restore(); ellipse(g, 470, -298, 14, 14); ink(g, '#C3CDD8', 6);
  g.restore();
  return { lubang: [x + 44 * s, y - 40 * s], membran: [x + 520 * s, y + (my + 10) * s], katup: [x + 590 * s, y - 430 * s], venturi: [x + 420 * s, y - 372 * s], ruang: [x + 455 * s, y - 664 * s], bawah: [x + 455 * s, y + (my + 34) * s], tuas: [x + 660 * s, y - 270 * s] };
}

/** Penampung minum ayam: botol terbalik di atas mangkuk. */
export function mangkukMinum(g, x, y, w, t, colors) { g.fillStyle = 'rgba(40,20,10,0.2)'; ellipse(g, x, y + 6, w * 0.56, 16); g.fill(); g.save(); poly(g, [[x - w / 2, y - 84], [x + w / 2, y - 84], [x + w * 0.42, y], [x - w * 0.42, y]]); g.save(); g.clip(); g.fillStyle = '#FFE7E7'; g.fillRect(x - w, y - 100, 2 * w, 110); water(g, x - w / 2, y - 62, w, y, t, { amp: 3, bubbles: 3, colors }); g.restore(); poly(g, [[x - w / 2, y - 84], [x + w / 2, y - 84], [x + w * 0.42, y], [x - w * 0.42, y]]); g.lineWidth = 9; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); rrect(g, x - w / 2 - 12, y - 98, w + 24, 24, 10); ink(g, '#F2383F', 7); g.restore(); }

// ---------- latar ----------
const lin = (g, y0, y1, st) => { const gr = g.createLinearGradient(0, y0, 0, y1); st.forEach(([a, c]) => gr.addColorStop(a, c)); return gr; };
const pohon = (g, x, y, s, c1 = '#48C774', c2 = '#7BE29B') => { rrect(g, x - 11 * s, y - 120 * s, 22 * s, 120 * s, 5); ink(g, '#B9794A', 6); for (const [a, b, r] of [[-44, -140, 50], [44, -140, 50], [0, -190, 62]]) { ellipse(g, x + a * s, y + b * s, r * s, r * s); ink(g, c1, 6); } for (const [a, b, r] of [[-44, -146, 34], [36, -150, 34], [0, -200, 42]]) { ellipse(g, x + a * s, y + b * s, r * s, r * s); g.fillStyle = c2; g.fill(); } };
const rumah = (g, x, y, w, h, c, atap) => { rrect(g, x, y - h, w, h, 4); ink(g, c, 7); poly(g, [[x - 26, y - h], [x + w * 0.2, y - h - 84], [x + w * 0.8, y - h - 84], [x + w + 26, y - h]]); ink(g, atap, 7); rrect(g, x + w * 0.14, y - h * 0.72, w * 0.26, h * 0.34, 6); ink(g, '#BFEFFF', 6); rrect(g, x + w * 0.58, y - h * 0.72, w * 0.26, h * 0.72, 6); ink(g, '#B9794A', 6); };
export const masjid = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); for (const q of [-1, 1]) { rrect(g, q * 150 - 17, -290, 34, 290, 4); ink(g, '#FFF6E2', 6); g.beginPath(); g.moveTo(q * 150 - 24, -290); g.quadraticCurveTo(q * 150, -366, q * 150 + 24, -290); g.closePath(); ink(g, '#2FC6A0', 6); } rrect(g, -120, -150, 240, 150, 6); ink(g, '#FFF6E2', 7); g.beginPath(); g.moveTo(-92, -150); g.bezierCurveTo(-122, -238, -40, -262, 0, -312); g.bezierCurveTo(40, -262, 122, -238, 92, -150); g.closePath(); ink(g, '#2FC6A0', 7); g.beginPath(); g.moveTo(-60, -170); g.quadraticCurveTo(-66, -222, -28, -248); g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 10; g.lineCap = 'round'; g.stroke(); g.beginPath(); g.arc(0, -334, 15, 0.7, 5.3); g.strokeStyle = '#FFB400'; g.lineWidth = 8; g.stroke(); g.beginPath(); g.moveTo(-34, 0); g.lineTo(-34, -66); g.quadraticCurveTo(0, -118, 34, -66); g.lineTo(34, 0); g.closePath(); ink(g, '#B9794A', 6); g.restore(); };
const jauh = () => cached('desa1', (g) => { g.clearRect(0, 0, W, H); const b = (y, a, col, ph) => { g.beginPath(); g.moveTo(-10, 1300); for (let x = -10; x <= W + 10; x += 10) g.lineTo(x, y + sin(x / W * 2 * PI + ph) * a + sin(x / W * 4 * PI + ph * 2) * a * 0.4); g.lineTo(W + 10, 1300); g.closePath(); ink(g, col, 6); }; b(960, 60, '#A7E8A0', 0.5); b(1060, 40, '#7FD67C', 2.4); });
const dekat = () => cached('desa2', (g) => { g.clearRect(0, 0, W, H); pohon(g, 120, 1216, 1.25); rumah(g, 250, 1216, 250, 190, '#FFE3A8', '#FF7A59'); pohon(g, 610, 1216, 1.0, '#2FC6A0', '#7FEBD0'); rumah(g, 720, 1216, 220, 170, '#FFD0E4', '#6D8DF2'); pohon(g, 1010, 1216, 0.9); });
/** Jalan desa yang bisa bergulir. off = jarak tempuh (piksel). */
export function jalanDesa(g, t, off = 0, { langit = ['#58C6FF', '#BDEBFF', '#FFF2C4'] } = {}) {
  g.fillStyle = lin(g, 0, 1150, [[0, langit[0]], [0.6, langit[1]], [1, langit[2]]]); g.fillRect(0, 0, W, H);
  ellipse(g, 900, 230, 78, 78); g.fillStyle = '#FFE36B'; g.fill(); g.save(); g.globalAlpha *= 0.35; ellipse(g, 900, 230, 108, 108); g.fill(); g.restore();
  cloud(g, ((200 - off * 0.08) % 1400 + 1400) % 1400 - 150, 300, 0.9, 1); cloud(g, ((820 - off * 0.05) % 1400 + 1400) % 1400 - 150, 480, 0.7, 1);
  const gul = (im, k) => { const o = ((off * k) % W + W) % W; g.drawImage(im, -o, 0); g.drawImage(im, W - o, 0); }; gul(jauh(), 0.25); gul(dekat(), 0.6);
  g.fillStyle = '#7FD67C'; g.fillRect(0, 1212, W, 30); g.fillStyle = INK; g.fillRect(0, 1208, W, 7); g.fillStyle = lin(g, 1238, H, [[0, '#B5C6EA'], [1, '#94AADB']]); g.fillRect(0, 1240, W, H); g.fillStyle = INK; g.fillRect(0, 1237, W, 7); g.fillStyle = '#fff'; for (let i = -1; i < 7; i++) { const o = ((off % 220) + 220) % 220; rrect(g, i * 220 - o, 1386, 120, 18, 8); g.fill(); }
}
export const bgSPBU = () => cached('spbu', (g) => {
  g.fillStyle = lin(g, 0, 1300, [[0, '#7AD9FF'], [1, '#FFF1C9']]); g.fillRect(0, 0, W, H); g.save(); g.globalAlpha = 0.5; for (let i = 0; i < 7; i++) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(540, 1200); const a = -PI + i * PI / 6 + 0.1; g.lineTo(540 + cos(a) * 2000, 1200 + sin(a) * 2000); g.lineTo(540 + cos(a + 0.22) * 2000, 1200 + sin(a + 0.22) * 2000); g.closePath(); g.fill(); } g.restore();
  g.fillStyle = lin(g, 1300, H, [[0, '#FFE2AE'], [1, '#FFCB82']]); g.fillRect(0, 1300, W, H - 1300); g.fillStyle = INK; g.fillRect(0, 1296, W, 7);
});
/** Panggung challenge: sinar merah muda, tirai, lampu berkedip. */
export function panggung(g, t, { c1 = '#FF9BD2', c2 = '#FFB5DE', lantai = '#FFD23F' } = {}) {
  sunburst(g, t, c1, c2, { cy: 780 });
  g.fillStyle = lin(g, 1240, H, [[0, lantai], [1, '#FFB02E']]); g.fillRect(0, 1240, W, H); g.fillStyle = INK; g.fillRect(0, 1236, W, 8); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, 1246, W, 14);
  for (const q of [0, 1]) { g.save(); if (q) { g.translate(W, 0); g.scale(-1, 1); } g.beginPath(); g.moveTo(-10, -10); g.lineTo(150, -10); g.quadraticCurveTo(140, 420, 44, 660); g.quadraticCurveTo(80, 960, 70, 1238); g.lineTo(-10, 1238); g.closePath(); ink(g, '#8B5CF6', 8); g.strokeStyle = '#B79BFF'; g.lineWidth = 12; g.lineCap = 'round'; for (const a of [36, 78]) { g.beginPath(); g.moveTo(a, 20); g.quadraticCurveTo(a, 400, a * 0.45, 640); g.stroke(); } rrect(g, -14, 636, 92, 42, 14); ink(g, '#FFD23F', 7); g.restore(); }
  g.beginPath(); g.moveTo(-10, -10); g.lineTo(W + 10, -10); g.lineTo(W + 10, 90); for (let i = 6; i > 0; i--) { const x1 = i * 180, x0 = x1 - 180; g.quadraticCurveTo((x0 + x1) / 2, 178, x0, 90); } g.closePath(); ink(g, '#A47BFF', 8);
  for (let i = 0; i < 13; i++) { const on = (Math.floor(t * 5) + i) % 2; ellipse(g, 30 + i * 85, 60 + (i % 2) * 10, 16, 16); ink(g, on ? '#FFF27A' : '#FFB400', 5); }
}
/** Strip jalan di bawah subtitle: penanda seberapa jauh perjalanan ke tempat ngaji. gambar(g, x, y, k) menggambar tokohnya. Isinya berhenti di y ±1660 dan x ±940 supaya tidak tertutup caption dan tombol aplikasi. */
export function stripJalan(g, t, prog, gambar, { y = 1547, k = 0.82 } = {}) {
  const y1 = y + 58 * k, y2 = y + 154 * k; g.fillStyle = '#8FE388'; g.fillRect(0, y, W, H - y); g.fillStyle = INK; g.fillRect(0, y - 4, W, 7); g.fillStyle = '#A9BCE0'; g.fillRect(0, y1, W, y2 - y1); g.fillStyle = INK; g.fillRect(0, y1 - 3, W, 6); g.fillRect(0, y2 - 2, W, 6); g.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { rrect(g, i * 130 + 10, y + 102 * k, 70, 9, 4.5); g.fill(); }
  // rumput di bawah jalan: sengaja tenang, karena di aplikasi tertutup nama akun dan caption
  for (const [dy, col, a, f] of [[70, '#7AD67A', 12, 0.011], [150, '#66C76C', 15, 0.008]]) { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 20) g.lineTo(x, y2 + dy + Math.sin(x * f + dy) * a); g.lineTo(W, H); g.closePath(); g.fillStyle = col; g.fill(); }
  masjid(g, 880, y1, 0.285); for (const [x, s] of [[90, 0.34], [330, 0.28], [560, 0.34], [740, 0.28], [1015, 0.34]]) pohon(g, x, y1 - 2, s * k); gambar(g, lerp(120, 690, clamp(prog)), y + 132 * k, k);
}
