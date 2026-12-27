// Botol besar tampak potong: isi tetap mendatar saat botol miring, gelembung "glug", pusaran, sedotan, pencet, molekul udara, manometer.
// Titik acuan (x, y) = tengah mulut botol. rot = 0 berarti terbalik (mulut di bawah), rot = PI berarti tegak.
import { INK, clamp, lerp, ramp, smooth, rng, rrect, ellipse, poly, ink, font } from './core.mjs';
import { AIR, drop } from './air.mjs';
const { sin, cos, PI } = Math;

export const BENSIN = { light: '#D2FFE2', top: '#8DF5B6', mid: '#3ED598', deep: '#14A067', foam: '#FFFFFF' };
export const SUSU = { light: '#FFFFFF', top: '#FFFDF4', mid: '#FFF6DF', deep: '#F3DFB4', foam: '#FFFFFF' };
export const UDARA = '#FFD23F';
export const TINGGI = 640;           // tinggi botol pada s = 1
export const LEHER = 64;

/** Setengah lebar badan pada jarak h dari mulut. pencet 0..1 = bagian tengah tergencet. */
export function hw(h, pencet = 0) {
  let w = h < LEHER ? 30 : h < 230 ? lerp(30, 126, smooth((h - LEHER) / (230 - LEHER))) : h < 586 ? 126 : 126 - 46 * (1 - Math.sqrt(Math.max(0, 1 - Math.pow((h - 586) / 54, 2))));
  if (pencet) w *= 1 - 0.5 * pencet * Math.exp(-Math.pow((h - 400) / 105, 2));
  return w;
}
const HS = (() => { const a = [0, 30, 60]; for (let h = 72; h <= 580; h += 16) a.push(h); for (let h = 588; h < 640; h += 6) a.push(h); a.push(637, 640); return a; })();
export function garis(pencet = 0, inset = 0) { const R = HS.map(h => [hw(h, pencet) - inset, -Math.min(h, TINGGI - inset)]); return [...R, ...R.slice().reverse().map(([x, y]) => [-x, y])]; }
const luas = (P) => { let a = 0; for (let i = 0; i < P.length; i++) { const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % P.length]; a += x1 * y2 - x2 * y1; } return Math.abs(a / 2); };
const potong = (P, L) => { const o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ia = a[1] >= L, ib = b[1] >= L; if (ia) o.push(a); if (ia !== ib) { const k = (L - a[1]) / (b[1] - a[1]); o.push([lerp(a[0], b[0], k), L]); } } return o; };
/** Letak permukaan cairan (y relatif terhadap mulut, satuan s = 1) untuk isi f (0..1) pada kemiringan rot. */
export function muka(f, { rot = 0, pencet = 0 } = {}) {
  const c = cos(rot), s = sin(rot), P = garis(pencet, 6).map(([x, y]) => [x * c - y * s, x * s + y * c]);
  let lo = Math.min(...P.map(p => p[1])), hi = Math.max(...P.map(p => p[1])); const A = luas(P) * clamp(f);
  for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (luas(potong(P, m)) > A) lo = m; else hi = m; } return (lo + hi) / 2;
}
const jejak = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };

/** Molekul udara memantul di dalam kotak [x0,y0,x1,y1]. Jumlah tetap + kotak membesar = udara merenggang. */
export function molekul(g, n, [x0, y0, x1, y1], t, { r = 9, color = UDARA, seed = 5, v = 1, muka: mk = false } = {}) {
  const R = rng(seed), w = Math.max(1, x1 - x0 - 2 * r), h = Math.max(1, y1 - y0 - 2 * r); const seg = (q) => { q = ((q % 2) + 2) % 2; return q < 1 ? q : 2 - q; };
  for (let i = 0; i < n; i++) { const px = R(), py = R(), vx = (0.25 + R() * 0.5) * (R() < 0.5 ? -1 : 1) * v, vy = (0.25 + R() * 0.5) * (R() < 0.5 ? -1 : 1) * v; const X = x0 + r + seg(px * 2 + t * vx) * w, Y = y0 + r + seg(py * 2 + t * vy) * h; ellipse(g, X, Y, r, r); ink(g, color, r * 0.42); if (mk) { for (const q of [-1, 1]) { ellipse(g, X + q * r * 0.35, Y - r * 0.1, r * 0.14, r * 0.2); g.fillStyle = INK; g.fill(); } } }
}

const panjang = (P) => { const d = [0]; for (let i = 1; i < P.length; i++) d.push(d[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return d; };
export function diJalur(P, k) { const d = panjang(P), L = d[d.length - 1] * clamp(k); let i = 1; while (i < P.length - 1 && d[i] < L) i++; const q = (L - d[i - 1]) / (d[i] - d[i - 1] || 1); return [lerp(P[i - 1][0], P[i][0], q), lerp(P[i - 1][1], P[i][1], q)]; }
/** Sedotan / pipa mengikuti titik P. cair 0..1 = bagian yang terisi cairan dari awal jalur; arus = arah titik udara (+1/-1/0). */
export function sedotan(g, P, t, { w = 20, warna = '#FFC400', garisW = '#FF7A1A', arus = 0, cair = 0, colors = BENSIN, n = 7, alpha = 1, titikR = 5.5, laju = 0.9 } = {}) {
  const jalan = (k = 1) => { g.beginPath(); const N = 48; for (let i = 0; i <= N * k; i++) { const [x, y] = diJalur(P, i / N); i ? g.lineTo(x, y) : g.moveTo(x, y); } };
  g.save(); g.globalAlpha *= alpha; g.lineJoin = 'round'; g.lineCap = 'butt';
  jalan(); g.strokeStyle = INK; g.lineWidth = w + 10; g.stroke(); jalan(); g.strokeStyle = warna; g.lineWidth = w; g.stroke();
  jalan(); g.setLineDash([12, 26]); g.strokeStyle = garisW; g.lineWidth = w; g.stroke(); g.setLineDash([]);
  jalan(); g.strokeStyle = 'rgba(255,255,255,0.93)'; g.lineWidth = w * 0.56; g.stroke();
  if (cair > 0.01) { jalan(cair); g.strokeStyle = colors.mid; g.lineWidth = w * 0.6; g.stroke(); jalan(cair); g.setLineDash([14, 22]); g.lineDashOffset = -t * 240; g.strokeStyle = colors.light; g.lineWidth = w * 0.24; g.stroke(); g.setLineDash([]); }
  if (arus) for (let i = 0; i < n; i++) { let k = (t * laju + i / n) % 1; if (arus < 0) k = 1 - k; const [x, y] = diJalur(P, k); ellipse(g, x, y, titikR, titikR); ink(g, UDARA, 3); }
  g.restore();
}
/** Jalur sedotan bengkok standar: ujung luar di samping mulut → naik sampai jarak atas dari mulut. */
export const jalurBengkok = (atas = 590, luar = 92, bawah = 34) => [[-luar, bawah + 4], [-luar + 30, bawah + 2], [-26, bawah - 2], [-14, bawah - 14], [-11, 4], [-11, -60], [-11, -atas]];

const gel = (g, x, y, r, a = 1) => { g.save(); g.globalAlpha *= a; ellipse(g, x, y, r, r * 0.94); ink(g, 'rgba(255,250,215,0.92)', Math.max(3, r * 0.16)); ellipse(g, x - r * 0.34, y - r * 0.36, r * 0.24, r * 0.16, -0.6); g.fillStyle = '#fff'; g.fill(); g.restore(); };
export { gel as gelembung };

/** Wajah kartun. expr: senang sesak kaget lega pusing sombong tidur */
export function wajah(g, x, y, s, { expr = 'senang', t = 0, look = 0, blink = false, pipi = true } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; g.lineJoin = 'round';
  const L = (P, w = 7) => { g.beginPath(); P.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); };
  if (pipi) for (const q of [-1, 1]) { ellipse(g, q * 66, 30, 17, 11); g.fillStyle = expr === 'sesak' ? 'rgba(70,120,255,0.55)' : 'rgba(255,110,130,0.55)'; g.fill(); }
  for (const q of [-1, 1]) {
    if (expr === 'lega' || expr === 'tidur' || blink) { g.beginPath(); g.arc(q * 38, expr === 'tidur' || blink ? -6 : 6, 19, expr === 'tidur' || blink ? 0.15 : PI + 0.15, expr === 'tidur' || blink ? PI - 0.15 : -0.15); g.strokeStyle = INK; g.lineWidth = 8; g.stroke(); continue; }
    if (expr === 'pusing') { g.beginPath(); for (let a = 0; a < 15; a += 0.4) { const r = 2 + a * 1.35, A = a + t * 7 * q; a ? g.lineTo(q * 38 + cos(A) * r, sin(A) * r) : g.moveTo(q * 38, 0); } g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); continue; }
    const big = expr === 'kaget' || expr === 'sesak'; ellipse(g, q * 38, 0, big ? 27 : 23, big ? 31 : 27); ink(g, '#fff', 6); const pr = expr === 'kaget' ? 7 : expr === 'sesak' ? 8 : 12, jt = expr === 'sesak' ? sin(t * 50 + q) * 2 : 0; ellipse(g, q * 38 + look * 9 + jt, 2, pr, pr * 1.15); g.fillStyle = INK; g.fill(); ellipse(g, q * 38 + look * 9 - pr * 0.35 + jt, -2 - pr * 0.3, pr * 0.34, pr * 0.34); g.fillStyle = '#fff'; g.fill();
    if (expr === 'sesak') L([[q * 60, -36], [q * 22, -48]]); if (expr === 'kaget') L([[q * 56, -46], [q * 24, -50]]); if (expr === 'sombong') { L([[q * 62, -34], [q * 18, -24]], 8); }
  }
  g.beginPath();
  if (expr === 'sesak') { for (let i = 0; i <= 12; i++) { const a = -30 + i * 5, b = 52 + sin(i * 1.6 + t * 18) * 5; i ? g.lineTo(a, b) : g.moveTo(a, b); } g.strokeStyle = INK; g.lineWidth = 8; g.stroke(); }
  else if (expr === 'kaget') { ellipse(g, 0, 56, 16, 21); ink(g, '#C93B4B', 6); }
  else if (expr === 'pusing') { L([[-24, 56], [-10, 48], [4, 56], [18, 48], [28, 55]]); }
  else if (expr === 'sombong') { g.moveTo(-18, 50); g.quadraticCurveTo(10, 64, 32, 42); g.strokeStyle = INK; g.lineWidth = 8; g.stroke(); }
  else if (expr === 'tidur') { ellipse(g, 0, 50, 9, 11); ink(g, '#C93B4B', 5); }
  else { g.moveTo(-28, 38); g.quadraticCurveTo(0, 48, 28, 38); g.quadraticCurveTo(20, 74, 0, 74); g.quadraticCurveTo(-20, 74, -28, 38); g.closePath(); ink(g, '#C93B4B', 6); }
  g.restore();
}

/**
 * Botol besar tampak potong.
 * isi 0..1; mode: 'diam' | 'glug' | 'pusaran' | 'sedotan'; per = periode glug; mol = jumlah molekul; straw = titik jalur (lokal) + opsi strawO; tutup = warna tutup.
 */
export function botolBesar(g, x, y, s, { rot = 0, isi = 0.6, t = 0, mode = 'diam', per = 0.55, colors = AIR, mol = 0, molV = 1, straw = null, strawO = {}, tutup = null, pencet = 0, expr = null, look = 0, lengan = false, amp = 5, alas = true, gl = 1, kabur = 1, wajahH = 390, inti = 1 } = {}) {
  const P = garis(pencet, 6), O = garis(pencet), ym = muka(isi, { rot, pencet }), c = cos(rot);
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= kabur;
  g.save(); g.rotate(rot);
  jejak(g, O); g.fillStyle = 'rgba(240,252,255,0.72)'; g.fill();
  jejak(g, P); g.save(); g.clip(); g.rotate(-rot);
  if (mol) { // udara mengisi bagian di atas cairan
    if (c > 0.5) molekul(g, mol, [-122, -TINGGI + 8, 122, ym - 4], t, { v: molV }); else molekul(g, mol, [-122, ym - 300, 122, ym], t, { v: molV });
  }
  if (isi > 0.004) {
    const gr = g.createLinearGradient(0, ym, 0, ym + 520); gr.addColorStop(0, colors.top); gr.addColorStop(0.35, colors.mid); gr.addColorStop(1, colors.deep);
    const naik = mode === 'pusaran' ? 46 * inti : 0; const surf = (px) => ym - naik * Math.pow(Math.abs(px) / 126, 2) + sin(px * 0.03 + t * 5) * amp + sin(px * 0.06 - t * 7) * amp * 0.5;
    g.beginPath(); g.moveTo(-700, 900); for (let px = -700; px <= 700; px += 14) g.lineTo(px, surf(clamp(px, -160, 160))); g.lineTo(700, 900); g.closePath(); g.globalAlpha *= 0.93; g.fillStyle = gr; g.fill(); g.globalAlpha /= 0.93;
    g.beginPath(); for (let px = -200; px <= 200; px += 10) px === -200 ? g.moveTo(px, surf(px)) : g.lineTo(px, surf(px)); g.strokeStyle = '#fff'; g.lineWidth = 7; g.stroke();
    g.save(); g.globalAlpha *= 0.2; g.fillStyle = '#fff'; poly(g, [[-70, ym], [-40, ym], [-66, 40], [-96, 40]]); g.fill(); poly(g, [[46, ym], [60, ym], [30, 40], [16, 40]]); g.fill(); g.restore();
    if (mode === 'glug' && gl > 0) { // satu gelembung besar per periode, naik dari mulut ke permukaan
      for (let i = 0; i < 3; i++) { const u = t / per - i * 1, ph = ((u % 3) + 3) % 3 / 1.6; if (ph > 1) continue; const yy = lerp(-4, ym + 20, smooth(ph)), r = lerp(24, 44, ph); gel(g, sin(ph * 9 + i) * 18 * ph, yy, r, gl * (1 - ramp(ph, 0.92, 1))); }
      const R = rng(3); for (let i = 0; i < 8; i++) { const ph = (t * (0.7 + R() * 0.5) + R()) % 1; gel(g, (R() - 0.5) * 60 * (0.4 + ph * 2.4), lerp(-60, ym + 10, ph), 5 + R() * 6, gl * (1 - ph) * 1.4 > 1 ? 1 : gl * (1 - ph) * 1.4); }
    }
    if (mode === 'pusaran' && inti > 0.02) { // corong + inti udara
      const h0 = -ym, cw = (h) => (9 + (0.6 * hw(h0) - 9) * Math.pow(clamp(h / h0), 5)) * inti; const goy = (h) => sin(h * 0.02 + t * 9) * 5 * inti;
      g.beginPath(); for (let h = -20; h <= h0 + 30; h += 12) { const X = goy(h) + cw(h); h === -20 ? g.moveTo(X, -h) : g.lineTo(X, -h); } for (let h = h0 + 30; h >= -20; h -= 12) g.lineTo(goy(h) - cw(h), -h); g.closePath(); g.fillStyle = '#FFFBE3'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 7; g.stroke(); g.strokeStyle = 'rgba(20,90,170,0.55)'; g.lineWidth = 3; g.stroke();
      for (let i = 0; i < 9; i++) { const k = ((t * 0.55 + i / 9) % 1), h = h0 * (1 - k) * 0.97 + 6, w = hw(h) * 0.93; g.save(); g.translate(0, -h); g.beginPath(); g.ellipse(0, 0, w, w * 0.2, 0, 0.12, PI - 0.12); g.setLineDash([w * 0.55, w * 0.35]); g.lineDashOffset = -t * (700 + 300 * (1 - h / h0)); g.strokeStyle = `rgba(255,255,255,${0.85 * inti})`; g.lineWidth = 7; g.lineCap = 'round'; g.stroke(); g.beginPath(); g.ellipse(0, 0, w, w * 0.2, 0, PI + 0.2, -0.2); g.strokeStyle = `rgba(10,80,160,${0.28 * inti})`; g.lineWidth = 5; g.stroke(); g.restore(); }
    }
  }
  g.restore();
  if (straw) sedotan(g, straw, t, strawO);
  // kilap + alur badan + garis tepi
  g.save(); jejak(g, O); g.clip(); g.fillStyle = 'rgba(255,255,255,0.62)'; const lk = 1 - 0.42 * pencet; g.beginPath(); g.moveTo(-104, -560); g.quadraticCurveTo(-108 * lk, -400, -100, -250); g.lineTo(-80, -236); g.quadraticCurveTo(-88 * lk, -400, -84, -560); g.closePath(); g.fill(); g.strokeStyle = 'rgba(30,60,90,0.20)'; g.lineWidth = 5; for (const h of [246, 300, 520, 572]) { const w = hw(h, pencet); g.beginPath(); g.ellipse(0, -h, w, 12, 0, PI, 0); g.stroke(); } g.restore();
  jejak(g, O); g.lineWidth = 11; g.strokeStyle = INK; g.lineJoin = 'round'; if (tutup) g.stroke(); else { g.beginPath(); O.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke(); }
  if (tutup) { rrect(g, -44, -40, 88, 46, 9); ink(g, tutup, 8); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 4; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 12, -32); g.lineTo(i * 12, -4); g.stroke(); } if (straw) { g.save(); rrect(g, -46, -44, 92, 54, 6); g.clip(); g.globalAlpha *= 0.55; sedotan(g, straw, t, strawO); g.restore(); } }
  else { rrect(g, -40, -30, 80, 15, 6); ink(g, '#DDF1FB', 6); }
  g.restore();
  if (expr) { const q = [0, -wajahH]; const X = q[0] * c - q[1] * sin(rot), Y = q[0] * sin(rot) + q[1] * c; g.save(); g.translate(X, Y); g.rotate(c < 0 ? rot - PI : rot); wajah(g, 0, 0, 1 - 0.15 * pencet, { expr, t, look }); g.restore(); }
  if (lengan) for (const q of [-1, 1]) { g.save(); g.rotate(rot); g.beginPath(); g.moveTo(q * 124, -330); g.quadraticCurveTo(q * 215, -190 + sin(t * 26) * 5, q * 52, -84); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 30; g.stroke(); g.strokeStyle = '#EAF8FF'; g.lineWidth = 17; g.stroke(); ellipse(g, q * 44, -82, 25, 23); ink(g, '#fff', 7); g.beginPath(); g.moveTo(q * 26, -92); g.lineTo(q * 46, -90); g.moveTo(q * 25, -78); g.lineTo(q * 45, -76); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.restore(); }
  g.restore();
}

/** Kuat aliran keluar saat glug (terputus tiap gelembung masuk). */
export const kGlug = (t, per = 0.55) => { const p = ((t / per) % 1 + 1) % 1; return p < 0.28 ? 0.12 : lerp(0.7, 1, sin((p - 0.28) / 0.72 * PI)); };
/** Semburan pusaran: kerucut berongga yang melebar ke segala arah. */
export function semburPusar(g, x, y, y2, t, { lebar = 260, colors = AIR, k = 1, n = 16 } = {}) {
  if (k <= 0.02) return; g.save(); g.globalAlpha *= clamp(k * 2); g.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) { const a0 = i / n * 2 * PI + t * 9; g.beginPath(); for (let j = 0; j <= 14; j++) { const q = j / 14, A = a0 - q * 2.6, X = x + cos(A) * lerp(16, lebar, Math.pow(q, 1.3)) * k, Y = lerp(y, y2, Math.pow(q, 1.15)) + sin(A) * 24 * q; j ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.strokeStyle = pass ? (i % 3 ? colors.mid : colors.light) : INK; g.lineWidth = pass ? 11 : 19; g.stroke(); }
  g.restore();
}
/** Butir cairan beterbangan dari (x, y). */
export function ciprat(g, x, y, t, t0, { n = 26, v = 900, colors = AIR, dur = 1.4, seed = 6, sudut = [-PI, 0] } = {}) { const d = t - t0; if (d < 0 || d > dur) return; const R = rng(seed); for (let i = 0; i < n; i++) { const a = lerp(sudut[0], sudut[1], R()), q = v * (0.35 + R() * 0.75), r = 9 + R() * 17; drop(g, x + cos(a) * q * d, y + sin(a) * q * d + 900 * d * d, r * (1 - d / dur * 0.4), { fill: colors.mid, rot: a + PI / 2 + d }); } }

/** Manometer: jarum menunjuk val (kPa). */
export function manometer(g, x, y, r, val, { min = 95, max = 101, judul = '', bg = '#fff', warna = '#2F9BE8', k = 1, teks = null } = {}) {
  if (k <= 0.02) return; g.save(); g.translate(x, y); g.scale(k, k); ellipse(g, 6, 11, r, r); g.fillStyle = 'rgba(40,20,10,0.22)'; g.fill(); ellipse(g, 0, 0, r, r); ink(g, warna, 9); ellipse(g, 0, 0, r * 0.83, r * 0.83); ink(g, bg, 5);
  const A = (v) => lerp(PI * 0.8, PI * 2.2, ramp(v, min, max)); g.lineCap = 'butt'; for (const [a, b, col] of [[min, lerp(min, max, 0.62), '#FF8A8A'], [lerp(min, max, 0.62), lerp(min, max, 0.76), '#FFD23F'], [lerp(min, max, 0.76), max, '#5FD88F']]) { g.beginPath(); g.arc(0, 0, r * 0.68, A(a), A(b)); g.strokeStyle = col; g.lineWidth = r * 0.16; g.stroke(); }
  for (let i = 0; i <= max - min; i++) { const a = A(min + i); g.beginPath(); g.moveTo(cos(a) * r * 0.6, sin(a) * r * 0.6); g.lineTo(cos(a) * r * 0.76, sin(a) * r * 0.76); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); }
  const a = A(val); g.save(); g.rotate(a); poly(g, [[-r * 0.14, -r * 0.055], [r * 0.6, 0], [-r * 0.14, r * 0.055]]); ink(g, '#F2383F', 4); g.restore(); ellipse(g, 0, 0, r * 0.09, r * 0.09); ink(g, '#FFD23F', 4);
  g.font = font(r * 0.36); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(teks ?? val.toFixed(0), 0, r * 0.36); g.font = font(r * 0.19); g.fillText('kPa', 0, r * 0.62);
  if (judul) { g.font = font(r * 0.27); const w = g.measureText(judul).width + 34; rrect(g, -w / 2, -r - r * 0.42, w, r * 0.44, 12); ink(g, warna, 6); g.fillStyle = '#fff'; g.fillText(judul, 0, -r - r * 0.18); }
  g.restore();
}
