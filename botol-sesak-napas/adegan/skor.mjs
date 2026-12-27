// Alat penjelas yang dipakai berulang: papan skor "adu dorong", kunci emas, siklus glug, gelas berkartu, telapak + sak semen, kabin angkot, kelereng.
import * as U from '../umum.mjs';
import * as B from '../../template/lib/botol.mjs';
import * as L from '../../template/lib/latar.mjs';
import * as T from './tokoh.mjs';
import { AIR, water, drop } from '../../template/lib/air.mjs';
const { INK, clamp, lerp, ramp, smooth, easeOutBack, easeInOut, ellipse, rrect, poly, ink, font, textW, strokeText, arrow, chip, koma, santri, ayam, PAL } = U; const { sin, cos, PI, abs } = Math;
export const LUAR = '#FF8A34', DALAM = '#2F9BE8';
const angka = (v) => abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : koma(v);

/**
 * Papan skor adu dorong (kPa). DALAM = udara di dalam + berat cairan; LUAR = udara luar.
 * kU, kC, kL 0..1 = kemunculan tiap bagian; hasil: null (otomatis) | 'tanya' | '' (kosong) | teks sendiri; kH = kemunculan hasil.
 */
export function skor(g, x, y, { k = 1, s = 1, t = 0, udara = 100, cair = 2, luar = 100, kU = 1, kC = 1, kL = 1, kH = 1, hasil = null, colors = AIR, nama = 'air' } = {}) {
  if (k <= 0.02) return; const w = 456, h = 410, X0 = -200, px = (v) => clamp((v - 90) / 14, 0, 1.1) * 300; g.save(); g.translate(x, y); g.scale(k * s, k * s);
  g.fillStyle = 'rgba(40,20,10,0.24)'; rrect(g, -w / 2 + 8, -h / 2 + 12, w, h, 30); g.fill(); rrect(g, -w / 2, -h / 2, w, h, 30); ink(g, '#FFFDF2', 8);
  rrect(g, -190, -h / 2 - 34, 380, 62, 16); ink(g, '#D7263D', 7); T.teks(g, 'ADU DORONG (kPa)', 0, -h / 2 - 1, 38, { fill: '#fff' });
  const tot = udara * (kU > 0.5 ? 1 : 0) + cair * (kC > 0.5 ? 1 : 0), beda = tot - luar;
  const baris = (yy, judul, kk, segs, total, warna, menang) => { if (kk <= 0.02) return; g.save(); g.globalAlpha *= clamp(kk * 1.5); T.teks(g, judul, X0, yy - 44, 36, { align: 'left', fill: warna }); let xx = X0; for (const [v, lebar, col, tx, kz] of segs) { if (kz <= 0.02) continue; const ww = lebar * easeInOut(clamp(kz)); g.beginPath(); rrect(g, xx, yy - 24, ww, 56, 8); ink(g, col, 6); if (ww > 24) T.teks(g, tx, xx + ww / 2 + (xx === X0 ? 12 : 0), yy + 5, ww < 40 ? 21 : ww < 60 ? 27 : ww < 200 ? 27 : 31); xx += ww; }
    g.beginPath(); for (let i = 0; i < 5; i++) { const a = X0 + 14 + (i % 2) * 10, b = yy - 30 + i * 17; i ? g.lineTo(a, b) : g.moveTo(a, b); } g.lineWidth = 9; g.strokeStyle = '#FFFDF2'; g.stroke(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
    const z = 1 + (menang ? 0.07 * sin(t * 9) : 0); g.save(); g.translate(164, yy + 4); g.scale(z, z); if (total !== '0') T.teks(g, total, 0, 0, total.length > 4 ? 46 : 64, { fill: warna }); g.restore(); g.restore(); };
  const seri = abs(beda) < 0.12;
  baris(-96, 'DALAM', Math.max(kU, kC), [[udara, px(udara), B.UDARA, 'udara ' + angka(udara), kU], [cair, cair / 14 * 300, colors.top, angka(cair), kC]], angka(tot), DALAM, beda > 0.12);
  baris(26, 'LUAR', kL, [[luar, px(luar), '#FFB074', 'udara ' + angka(luar), kL]], angka(luar), '#D9641A', beda < -0.12);
  if (hasil !== '' && kH > 0.02) { const tx = hasil === 'tanya' ? 'SIAPA MENANG?' : hasil ?? (seri ? 'SERI: BERHENTI!' : beda > 0 ? 'DALAM MENANG!' : 'LUAR MENANG!'), bg = hasil === 'tanya' ? '#fff' : seri ? '#FFE23F' : beda > 0 ? DALAM : LUAR; g.save(); g.translate(0, 138); g.scale(kH, kH); rrect(g, -204, -40, 408, 80, 20); ink(g, bg, 7); T.teks(g, tx, 0, 4, 46, { fill: bg === '#fff' || seri ? INK : '#fff' }); g.restore(); }
  g.restore();
}
/** Panah dorongan berangka: makin besar nilai, makin tebal. */
export function dorong(g, x1, y1, x2, y2, { col = LUAR, w = 40, prog = 1, alpha = 1, teks = null, tx = null, ty = null, size = 50, fg = INK } = {}) {
  arrow(g, x1, y1, x2, y2, { color: col, width: w, head: w * 1.7, prog, alpha }); if (teks && prog > 0.6) { g.save(); g.globalAlpha *= alpha; chip(g, teks, tx ?? (x1 + x2) / 2, ty ?? (y1 + y2) / 2, { size, bg: '#fff', fg, scale: easeOutBack(ramp(prog, 0.6, 1)), padX: 16, padY: 5 }); g.restore(); }
}
/** Kunci emas. */
export function kunci(g, x, y, s, { rot = 0, t = 0, wajah = true } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = '#FFC400'; g.strokeStyle = INK; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(80, -24); g.lineTo(330, -24); g.lineTo(330, 74); g.lineTo(286, 74); g.lineTo(286, 40); g.lineTo(254, 40); g.lineTo(254, 62); g.lineTo(212, 62); g.lineTo(212, 24); g.lineTo(80, 24); g.closePath(); ink(g, '#FFC400', 11);
  ellipse(g, 0, 0, 112, 112); ink(g, '#FFC400', 11); ellipse(g, 0, 0, 84, 84); ink(g, '#FFE98A', 7); g.beginPath(); g.moveTo(110, -10); g.lineTo(312, -10); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 9; g.lineCap = 'round'; g.stroke(); if (wajah) { g.save(); g.rotate(-rot); B.wajah(g, 0, -8, 0.86, { expr: 'senang', t }); g.restore(); } g.restore();
}
/** Lencana kecil: kunci + kalimat kunci. Muncul tiap kali kunci dipakai. */
export function lencana(g, t, x, y, { t0, t1 = 1e9, s = 1 } = {}) {
  const k = easeOutBack(ramp(t, t0, t0 + 0.35), 2) * (1 - smooth(ramp(t, t1, t1 + 0.2))); if (k <= 0.02) return; g.save(); g.translate(x, y); g.scale(k * s, k * s); rrect(g, -330, -56, 660, 112, 56); ink(g, '#FFF3B8', 8); kunci(g, -262, 0, 0.42, { rot: sin(t * 5) * 0.12, t }); T.teks(g, 'lebih kuat mendorong', 92, -21, 39); T.teks(g, '= MENANG!', 92, 26, 48, { fill: '#D7263D' }); g.restore();
}
export function gembok(g, x, y, s, { buka = 0, teks = '?', col = '#9B5DE5' } = {}) { g.save(); g.translate(x, y); g.scale(s, s); g.save(); g.translate(0, -buka * 34); g.beginPath(); g.moveTo(-46, 0); g.lineTo(-46, -54); g.arc(0, -54, 46, PI, 0); g.lineTo(46, buka > 0.5 ? -36 : 0); g.lineCap = 'butt'; g.strokeStyle = INK; g.lineWidth = 38; g.stroke(); g.strokeStyle = '#C3CDD8'; g.lineWidth = 21; g.stroke(); g.restore(); rrect(g, -84, -12, 168, 142, 28); ink(g, col, 9); strokeText(g, teks, 0, 62, { size: 100, lw: 18 }); g.restore(); }

/** Siklus glug: keluar → seri → gelembung masuk. aktif 0|1|2 */
export function siklus(g, x, y, t, aktif, k = 1) {
  if (k <= 0.02) return; g.save(); g.translate(x, y); g.scale(k, k); const R = 116, P = [-PI / 2, PI / 6, PI * 5 / 6].map(a => [cos(a) * R * 1.2, sin(a) * R]);
  for (let i = 0; i < 3; i++) { const a0 = [-PI / 2, PI / 6, PI * 5 / 6][i]; g.save(); g.scale(1.2, 1); g.beginPath(); g.arc(0, 0, R, a0 + 0.62, a0 + PI * 2 / 3 - 0.72); g.strokeStyle = INK; g.lineWidth = 20; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 9; g.stroke(); g.restore(); }
  P.forEach(([a, b], i) => { const on = i === aktif, z = on ? 1.16 + 0.04 * sin(t * 16) : 0.92; g.save(); g.translate(a, b); g.scale(z, z); g.globalAlpha *= on ? 1 : 0.75; ellipse(g, 0, 0, 74, 64); ink(g, on ? ['#7FE3FF', '#FFE23F', '#FFF3B8'][i] : '#fff', 8); if (i === 0) { drop(g, 0, -22, 19, { lw: 5 }); T.teks(g, 'keluar', 0, 28, 31); } else if (i === 1) { T.teks(g, '=', 0, -20, 58); T.teks(g, 'seri', 0, 28, 33); } else { B.gelembung(g, 0, -22, 21); T.teks(g, 'gelembung', 0, 12, 24); T.teks(g, 'masuk', 0, 37, 26); } g.restore(); }); g.restore();
}

/** Gelas tampak potong; titik acuan = tengah gelas. rot = PI → terbalik dengan kartu di bawah. kartu 0..1 = geser menutup. */
export function gelas(g, x, y, s, { rot = 0, isi = 1, kartu = 0, t = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(rot); const P = [[-128, -180], [128, -180], [98, 180], [-98, 180]]; poly(g, P); g.fillStyle = 'rgba(240,252,255,0.75)'; g.fill();
  if (isi > 0.01) { g.save(); poly(g, P); g.clip(); if (isi > 0.985) { g.fillStyle = AIR.mid; g.fillRect(-200, -200, 400, 400); g.fillStyle = AIR.top; g.globalAlpha *= 0.55; g.fillRect(-200, -200, 400, 120); } else water(g, -140, 180 - 360 * isi, 280, 190, t, { amp: 6, bubbles: 6, alpha: 1 }); g.restore(); }
  g.save(); poly(g, P); g.clip(); g.fillStyle = 'rgba(255,255,255,0.55)'; poly(g, [[-104, -170], [-76, -170], [-62, 170], [-84, 170]]); g.fill(); g.restore();
  g.beginPath(); P.slice().forEach(([a, b], i) => { const q = [P[0], P[3], P[2], P[1]][i]; i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.lineWidth = 12; g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.stroke();
  if (kartu > 0.01) { g.save(); g.translate((1 - kartu) * 560, -194 - (1 - kartu) * 60); rrect(g, -166, -13, 332, 24, 6); ink(g, '#FF6FA5', 7); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(-150, -8, 300, 5); g.restore(); }
  g.restore();
}
/** Telapak tangan menengadah, dilihat dari samping. (x, y) = tengah permukaan telapak. */
export function telapak(g, x, y, s, { tekan = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s * (1 - tekan * 0.18)); rrect(g, -720, 10, 470, 128, 26); ink(g, '#2F66BC', 9); rrect(g, -290, 2, 60, 146, 18); ink(g, '#8FB4EE', 8);
  g.beginPath(); g.moveTo(-232, 26); g.quadraticCurveTo(-150, -2, -60, 4); g.lineTo(190, 0); g.quadraticCurveTo(268, 2, 266, 34); g.quadraticCurveTo(262, 66, 190, 66); g.quadraticCurveTo(60, 118, -100, 118); g.quadraticCurveTo(-190, 122, -232, 118); g.closePath(); ink(g, '#F8CFA2', 9);
  g.strokeStyle = 'rgba(120,60,20,0.45)'; g.lineWidth = 5; g.lineCap = 'round'; for (const [a, b] of [[120, 30], [176, 28]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(a + 74, b + 6); g.stroke(); }
  g.save(); g.translate(-150, 40); g.rotate(0.35); rrect(g, -10, -14, 150, 46, 23); ink(g, '#F8CFA2', 8); g.restore(); g.restore();
}
export function sak(g, x, y, s, { rot = 0, alpha = 1 } = {}) { g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.rotate(rot); g.scale(s, s); g.beginPath(); g.moveTo(-178, -66); g.quadraticCurveTo(0, -92, 178, -66); g.quadraticCurveTo(200, 0, 178, 66); g.quadraticCurveTo(0, 84, -178, 66); g.quadraticCurveTo(-200, 0, -178, -66); g.closePath(); ink(g, '#E3D3B4', 9); g.save(); g.clip(); g.fillStyle = '#D7263D'; g.fillRect(-120, -100, 240, 200); g.restore(); T.teks(g, 'SEMEN', 0, -18, 58, { fill: '#fff' }); T.teks(g, '50 kg', 0, 34, 42, { fill: '#FFE23F' }); g.strokeStyle = INK; g.lineWidth = 5; for (const q of [-1, 1]) for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(q * 160, i * 24 - 6); g.lineTo(q * 172, i * 24 + 6); g.stroke(); } g.restore(); }

/** Kabin angkot tampak dalam. belok 0..1: semua penumpang terlempar ke kanan. */
export function angkot(g, t, belok, { talk = true, jalan = 0 } = {}) {
  const r = belok * 0.05; g.save(); g.translate(540, 800); g.rotate(-r); g.translate(-540, -800);
  rrect(g, -60, 250, 1200, 1050, 70); ink(g, '#2FC6A0', 12); rrect(g, 60, 340, 960, 420, 50); ink(g, '#BDEBFF', 11); g.save(); rrect(g, 66, 346, 948, 408, 46); g.clip(); g.fillStyle = '#8DF5B6'; g.fillRect(0, 640, 1080, 200); for (let i = 0; i < 6; i++) { const x = ((i * 260 - jalan) % 1560 + 1560) % 1560 - 200; ellipse(g, x, 600, 80, 96); ink(g, '#43C47E', 8); g.fillStyle = '#8B5A2B'; g.fillRect(x - 12, 680, 24, 60); } L.cloud(g, ((300 - jalan * 0.2) % 1300 + 1300) % 1300 - 100, 440, 0.6, 0.9); g.restore();
  g.fillStyle = INK; g.fillRect(530, 340, 14, 420); rrect(g, 0, 800, 1080, 90, 20); ink(g, '#FF8A34', 9);
  const e = easeInOut(clamp(belok)), org = [[230, 660, 'hijau'], [470, 800, null], [700, 905, 'ayam']]; const gy = belok > 0.05 ? sin(t * 38) * 3 * belok : sin(t * 9) * 4;
  for (const [a, b, p] of org) { const x = lerp(a, b, e); if (p === 'ayam') ayam(g, t, { x: x + 25, y: 1150 + gy, s: 1.7, flip: true, eye: belok > 0.4 ? 'wide' : 'happy', headTilt: 16 * e, wings: belok > 0.4 ? 0.8 : 0, beakOpen: belok > 0.5 ? 1 : 0 }); else santri(g, t, { x, y: 1290 + gy, s: 1.3, pose: belok > 0.4 ? 'shock' : 'idle', expr: belok > 0.4 ? 'panic' : 'happy', tilt: 15 * e, ...(p ? { pal: PAL[p], noGlasses: true, ph: 1.3 } : { talk }) }); }
  rrect(g, -60, 1130, 1200, 190, 40); ink(g, '#F2383F', 11); g.strokeStyle = 'rgba(0,0,0,0.2)'; g.lineWidth = 6; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(90 + i * 180, 1146); g.lineTo(90 + i * 180, 1306); g.stroke(); } rrect(g, 1010, 260, 130, 1040, 20); ink(g, '#1F9C7D', 11); g.restore();
}
export function kelereng(g, x, y, r, t = 0) { ellipse(g, x, y, r, r); ink(g, '#F2383F', r * 0.22); g.save(); ellipse(g, x, y, r * 0.86, r * 0.86); g.clip(); g.translate(x, y); g.rotate(t * 5); g.beginPath(); g.moveTo(-r, 0); g.bezierCurveTo(-r * 0.3, -r * 0.8, r * 0.3, r * 0.8, r, 0); g.strokeStyle = '#FFE23F'; g.lineWidth = r * 0.42; g.stroke(); g.restore(); ellipse(g, x - r * 0.34, y - r * 0.38, r * 0.2, r * 0.14, -0.5); g.fillStyle = '#fff'; g.fill(); }
/** Butir udara keluar/masuk mulut santri. arah +1 = buang napas. */
export function napas(g, x, y, t, arah, k = 1) { if (k <= 0.02) return; for (let i = 0; i < 9; i++) { let q = (t * 1.1 + i / 9) % 1; if (arah < 0) q = 1 - q; const a = -PI + (i % 3 - 1) * 0.42, r = 24 + q * 165; g.save(); g.globalAlpha *= k * clamp((1 - q) * 3) * clamp(q * 6); ellipse(g, x + cos(a) * r, y + sin(a) * r + sin(t * 5 + i) * 5, 10, 10); ink(g, B.UDARA, 5); g.restore(); } }
