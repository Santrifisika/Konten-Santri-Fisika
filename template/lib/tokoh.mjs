// Tokoh v2: maskot Santri Fisika dan bocah Ucup. Bentuk lentur (tulang punggung, bahu, siku melengkung), kepala menoleh semu-3D,
// tangan berjari, sarung berayun. Geraknya dari gerak.mjs. Satuan lokal: kaki di (0,0), atas negatif.
import { clamp, lerp, ellipse, rrect } from './core.mjs';
const PI = Math.PI, sin = Math.sin, cos = Math.cos, rad = PI / 180;
export const TINTA = '#1B2440';
export const KULIT = { dasar: '#F9CDA3', gelap: '#E8A978', terang: '#FFE3C6', garis: '#A8623C' };
/** Gaya tokoh. */
export const KAK = {
  nama: 'kak', tinggi: 420, R: 50, pinggul: -146, bahu: -258, bahuL: 47, leher: -266, kepala: -318, L1: 55, L2: 50, tebal: [15.5, 13.5, 9.5], gulung: 0.6,
  kulit: KULIT, baju: '#2F6BCB', bajuG: '#1F4C9C', bajuT: '#5A93EA', manset: '#8DB9F7', pena: '#27D3F0', sarung: ['#7B2233', '#5C1524', '#C5584E', '#F0A07A'],
  peci: ['#23222B', '#3E3D4A', '#7A481C', '#F2B73C'], rambut: '#2B1D18', kacamata: true, jenggot: true, saku: true, jam: true, tangan: 1,
};
export const UCUP = {
  nama: 'ucup', tinggi: 270, R: 53, pinggul: -70, bahu: -126, bahuL: 29, leher: -130, kepala: -182, L1: 34, L2: 32, tebal: [11.5, 10, 8], gulung: 0.42,
  kulit: { dasar: '#FFD2A8', gelap: '#F0AE7E', terang: '#FFE8CF', garis: '#B0693F' }, baju: '#FFC21A', bajuG: '#E89A00', bajuT: '#FFE070', manset: '#FFFFFF', celana: ['#2E7BE0', '#1D57AC'], rambut: '#5A3320', bocah: true, tangan: 0.86,
};
const Q = (g, a) => g.quadraticCurveTo(...a), B = (g, a) => g.bezierCurveTo(...a);
const garis = (g, w = 3, c = TINTA) => { g.lineWidth = w; g.strokeStyle = c; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
const grad = (g, x0, y0, x1, y1, ...c) => { const q = g.createLinearGradient(x0, y0, x1, y1); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; };
// kerangka 2-D: putar r derajat di sekitar (px,py) lalu geser
const kr = (r, px, py, dx = 0, dy = 0, induk = null) => { const c = cos(r * rad), s = sin(r * rad); return (x, y) => { const a = x - px, b = y - py, p = [px + a * c - b * s + dx, py + a * s + b * c + dy]; return induk ? induk(...p) : p; }; };

/** Tabung melengkung sepanjang bezier kubik; r = [awal, tengah, akhir]. Mengembalikan tepi kiri/kanan. */
function tabung(P, r, a = 0, b = 1, n = 14) {
  const L = [], R = [], C = []; for (let i = 0; i <= n; i++) {
    const t = lerp(a, b, i / n), u = 1 - t, p = (k) => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k], d = (k) => 3 * u * u * (P[1][k] - P[0][k]) + 6 * u * t * (P[2][k] - P[1][k]) + 3 * t * t * (P[3][k] - P[2][k]);
    const x = p(0), y = p(1); let dx = d(0), dy = d(1); const q = Math.hypot(dx, dy) || 1; dx /= q; dy /= q; const w = t < 0.5 ? lerp(r[0], r[1], t * 2) : lerp(r[1], r[2], t * 2 - 1); L.push([x + dy * w, y - dx * w]); R.push([x - dy * w, y + dx * w]); C.push([x, y, dx, dy, w]);
  } return { L, R, C };
}
const ikut = (g, A, mulai = true) => A.forEach((p, i) => (i || !mulai ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
const kulitTabung = (g, T) => { g.beginPath(); ikut(g, T.L); ikut(g, [...T.R].reverse(), false); g.closePath(); };

// ---------- tangan ----------
const JARI = {
  santai: [[11, -5, 18, -2, 7], [12, -1, 20, 3, 7], [11, 3, 18, 7, 6.6], [8, 6, 14, 10, 6], [4, -7, 13, -9, 6.6]],
  datar: [[9, -6, 24, -9, 6.4], [11, -2, 28, -3, 6.6], [10, 2.5, 26, 3, 6.4], [8, 6, 20, 8, 5.8], [3, -8, 11, -17, 6.6]],
  buka: [[9, -6, 21, -14, 6.4], [11, -2, 27, -5, 6.6], [11, 3, 25, 5, 6.4], [8, 7, 18, 14, 5.8], [2, -8, 5, -20, 6.6]],
  tunjuk: [[11, 0, 14, 1, 7], [10, 4, 13, 5, 7], [8, 8, 10, 8, 6], [10, -5, 29, -6, 6.6], [5, -7, 13, -3, 6.4]],
  kepal: [[12, -5, 14, -5, 7], [13, 0, 15, 0, 7], [12, 4, 14, 5, 7], [9, 8, 11, 9, 6], [5, -8, 13, -4, 6.6]],
  jempol: [[12, -3, 14, -3, 7], [13, 1, 15, 1, 7], [12, 5, 14, 5, 7], [9, 9, 11, 9, 6], [5, -7, 6, -21, 7.4]],
};
export function tangan(g, x, y, sudut, bentuk, K, { j = 1, s = 1, sisi = 1 } = {}) {
  const J = JARI[bentuk] || JARI.santai; g.save(); g.translate(x, y); g.rotate(sudut); g.scale(s, s * sisi * (Math.abs(j) < 0.35 ? 0.35 * Math.sign(j || 1) : j)); g.lineCap = 'round'; g.lineJoin = 'round';
  const telapak = () => { g.beginPath(); g.moveTo(-3, -7.5); B(g, [4, -11, 13, -10, 14.5, -3]); B(g, [16, 4, 12, 10, 5, 10.5]); Q(g, [-1, 10, -3, 7]); g.closePath(); };
  const ruas = (q, w, c) => { g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[2], q[3]); g.lineWidth = q[4] + w; g.strokeStyle = c; g.stroke(); };
  for (const q of J) ruas(q, 5.4, TINTA); telapak(); garis(g, 5.4);
  J.slice(0, 4).forEach((q) => { ruas(q, 1.5, K.garis); ruas(q, 0, K.dasar); }); telapak(); g.fillStyle = K.dasar; g.fill(); ruas(J[4], 1.5, K.garis); ruas(J[4], 0, K.dasar);
  g.beginPath(); g.moveTo(1, 7); Q(g, [7, 8.5, 11, 5]); garis(g, 1.6, K.gelap); g.restore();
}

// ---------- lengan ----------
function hitungLengan(o, G, dada, s) {
  const sx = s === 'L' ? -1 : 1, bd = (o.by || 0) * 0.95, dekat = cos(bd), ang = o[s + 'x'], S = dada(sx * G.bahuL * lerp(0.62, 1, dekat) + sin(bd) * 9, G.bahu + 7 - o['sl' + s] * 7), H0 = dada(ang, o[s + 'y']);
  let dx = H0[0] - S[0], dy = H0[1] - S[1], d = Math.hypot(dx, dy) || 1; const mx = G.L1 + G.L2 - 0.6; let H = H0; if (d > mx) { H = [S[0] + dx / d * mx, S[1] + dy / d * mx]; d = mx; } dx = (H[0] - S[0]) / d; dy = (H[1] - S[1]) / d;
  const a = clamp((G.L1 ** 2 - G.L2 ** 2 + d * d) / (2 * d), -G.L1, G.L1), h = Math.sqrt(Math.max(0, G.L1 ** 2 - a * a)) * clamp(o[s + 'b'], -1, 1), E = [S[0] + dx * a + dy * sx * h, S[1] + dy * a - dx * sx * h];
  const P = [S, [lerp(S[0], E[0], 0.88), lerp(S[1], E[1], 0.88)], [lerp(H[0], E[0], 0.8), lerp(H[1], E[1], 0.8)], H], ux = H[0] - P[2][0], uy = H[1] - P[2][1]; return { S, H, E, P, sudut: Math.atan2(uy, ux), sx };
}
function gambarLengan(g, o, G, A, s) {
  const { P, H, sx } = A, r = G.tebal, sudut = A.sudut + o[s + 'w'] * rad * sx, sisi = cos(A.sudut) < -0.001 ? -1 : 1;
  // jempol: +1 = sisi atas/luar, -1 = sisi dalam
  const luar = Math.abs(cos(A.sudut)) > 0.5 ? sisi : sx;
  const kulit = tabung(P, r, G.gulung - 0.08, 1, 10); kulitTabung(g, kulit); g.fillStyle = grad(g, P[2][0], P[2][1], H[0] + 6, H[1] + 10, G.kulit.dasar, G.kulit.dasar); g.fill(); g.beginPath(); ikut(g, kulit.L); garis(g, 3); g.beginPath(); ikut(g, kulit.R); garis(g, 3);
  tangan(g, H[0], H[1], sudut, o[s + 's'], G.kulit, { j: o[s + 'j'], s: G.tangan, sisi: luar });
  g.save(); kulitTabung(g, tabung(P, [r[0] - 1.4, r[1] - 1.4, r[2] - 1.5], 0.7, 1, 6)); g.fillStyle = G.kulit.dasar; g.fill(); g.restore();
  if (G.jam && s === 'L') { const T = tabung(P, r.map((v) => v + 1), 0.84, 0.93, 3); kulitTabung(g, T); g.fillStyle = '#2A2F45'; g.fill(); garis(g, 2.4); const c = T.C[1]; ellipse(g, c[0], c[1], 7, 7); g.fillStyle = '#F4F7FF'; g.fill(); garis(g, 2.4); g.beginPath(); g.moveTo(c[0], c[1] - 3.5); g.lineTo(c[0], c[1]); g.lineTo(c[0] + 2.6, c[1] + 1); garis(g, 1.4); }
  // lengan baju
  const T = tabung(P, r, 0, G.gulung, 16), gelap = sx > 0 ? T.R : T.L; g.beginPath(); ikut(g, T.L); ikut(g, [...T.R].reverse(), false); g.closePath(); g.fillStyle = G.baju; g.fill(); ellipse(g, P[0][0], P[0][1], r[0], r[0]); g.fill();
  g.save(); kulitTabung(g, T); g.clip(); g.beginPath(); T.C.forEach((c, i) => { const k = i / T.C.length, dn = c[2] * sx >= -0.2 ? 1 : 1, nx = -c[3] * (sx > 0 ? 1 : -1), ny = c[2] * (sx > 0 ? 1 : -1); const w = c[4] * 0.42; const x = c[0] + nx * w * dn, y = c[1] + ny * w * dn; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.lineWidth = r[1] * 0.95; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = G.bajuG; g.globalAlpha *= 0.55; g.stroke(); g.restore();
  const a0 = Math.atan2(T.C[0][3], T.C[0][2]), luarA = sx > 0 ? T.L : T.R, dalam = sx > 0 ? T.R : T.L; g.beginPath(); { const m = -sx * PI / 2; for (let i = 6; i >= 0; i--) { const q = a0 + m - sx * i * 0.17; const x = P[0][0] + cos(q) * r[0], y = P[0][1] + sin(q) * r[0]; i === 6 ? g.moveTo(x, y) : g.lineTo(x, y); } ikut(g, luarA, false); } garis(g, 3.2); g.beginPath(); ikut(g, dalam.slice(5)); garis(g, 3.2);
  // lipatan siku
  const q = T.C[11]; if (q && G.gulung > 0.5) { g.beginPath(); g.moveTo(q[0] - q[3] * 4, q[1] + q[2] * 4); g.lineTo(q[0] + q[2] * 5 + q[3] * 2, q[1] + q[3] * 5 - q[2] * 2); garis(g, 2, G.bajuG); }
  // manset tergulung
  const M = tabung(P, r.map((v) => v + 1.8), G.gulung - (G.bocah ? 0.05 : 0.1), G.gulung + 0.02, 4); kulitTabung(g, M); g.fillStyle = G.manset; g.fill(); garis(g, 3); if (!G.bocah) { const c = M.C[2]; g.beginPath(); g.moveTo(c[0] + c[3] * c[4] * 0.8, c[1] - c[2] * c[4] * 0.8); g.lineTo(c[0] - c[3] * c[4] * 0.8, c[1] + c[2] * c[4] * 0.8); garis(g, 1.6, G.baju); }
}

// ---------- kepala ----------
/** Kepala berpusat di (0,0), jari-jari G.R. e = kanal wajah dari Aktor. */
export function kepala(g, G, e, { ninja = 0, tekan = 0, tanpaPeci = false, peci = null, t = 0 } = {}) {
  const R = G.R, K = G.kulit, bts = G.bocah ? 0.8 : 0.86, yaw = clamp(e.yaw, -bts, bts), pit = clamp(e.pit, -1, 1), th = 0.92, bk = G.bocah ? 1 : 0;
  const px = (u, r = R) => r * sin(u + yaw * th), cx = (u) => cos(u + yaw * th), py = (y) => y + pit * 9 * (1 - Math.abs(y) / 120), sh = sin(yaw * th);
  const mb = clamp(e.mb, 0, 1.1), rahang = mb * 5, warnaP = peci || G.peci;
  // rambut belakang + telinga jauh
  const telinga = (s) => { const u = s * 1.5, x = px(u, R * 0.99), y = py(6), w = 7 + 4 * Math.abs(cos(u * 0.6 + yaw)); ellipse(g, x, y, w, 12.5, s * 0.12); g.fillStyle = K.dasar; g.fill(); garis(g, 3); g.beginPath(); g.arc(x + s * 1, y, 5.4, s > 0 ? -1.2 : PI - 1.2, s > 0 ? 1.3 : PI + 1.3); garis(g, 2, K.gelap); };
  const jauh = yaw > 0 ? 1 : -1; if (Math.abs(yaw) < 0.12) { telinga(-1); telinga(1); } else telinga(jauh);
  ellipse(g, -sh * 9, py(-9), R + 0.5, bk ? 47 : 41); g.fillStyle = G.rambut; g.fill(); garis(g, 3);
  // muka
  const C = sh * 9, dg = 54 + rahang * 0.8 - bk * 5, pp = bk * 4, muka = () => { g.beginPath(); g.moveTo(-R + 1 + sh * 3, py(-34)); B(g, [-R - 1 - pp + sh * 4, py(4), -R + 5 - pp + sh * 6, py(34), -23 + C, py(dg - 7)]); Q(g, [C, py(dg + 4), 23 + C, py(dg - 7)]); B(g, [R - 5 + pp + sh * 6, py(34), R + 1 + pp + sh * 4, py(4), R - 1 + sh * 3, py(-34)]); Q(g, [sh * 3, py(-58), -R + 1 + sh * 3, py(-34)]); g.closePath(); };
  // hidung menonjol saat menoleh jauh
  const hx = px(0, R + (bk ? 5 : 8)), hy = py(13); if (Math.abs(yaw) > 0.55) { ellipse(g, hx - sign(yaw) * 3, hy, bk ? 8 : 9, bk ? 7 : 8); g.fillStyle = K.dasar; g.fill(); garis(g, 3); }
  muka(); g.fillStyle = grad(g, -R, -20, R, 40, K.terang, K.dasar, K.dasar); g.fill(); garis(g, 3.2);
  g.save(); muka(); g.clip();
  // bayangan lembut pipi/rahang + bayangan peci/poni
  ellipse(g, C + 26, py(46), 42, 26, -0.4); g.fillStyle = K.gelap; g.globalAlpha *= 0.28; g.fill(); g.globalAlpha /= 0.28; ellipse(g, sh * 5, py(-40), R + 6, 15); g.globalAlpha *= 0.35; g.fillStyle = K.gelap; g.fill(); g.restore();
  g.save(); muka(); g.clip(); if (Math.abs(yaw) > 0.55) { ellipse(g, hx - sign(yaw) * 8, hy, 9, 6.4); g.fillStyle = K.dasar; g.fill(); }
  for (const s of [-1, 1]) { const u = s * 0.62, c = cx(u); if (c < 0.05) continue; ellipse(g, px(u), py(24), 10 * c + 1, 6.5); g.fillStyle = '#FF7F7F'; g.globalAlpha *= 0.2 + 0.45 * clamp(e.pipi); g.fill(); g.globalAlpha /= 0.2 + 0.45 * clamp(e.pipi); } g.restore();
  if (Math.abs(yaw) >= 0.12) telinga(-jauh);
  // cambang / rambut
  if (!bk) for (const s of [-1, 1]) { const x = px(s * 1.12, R), c = cx(s * 1.12); if (c < -0.3) continue; g.beginPath(); g.moveTo(px(s * 1.5), py(-36)); g.lineTo(x - s * 4, py(-36)); Q(g, [x + s * 1, py(-18), px(s * 1.32), py(-4)]); Q(g, [px(s * 1.55), py(-14), px(s * 1.5), py(-36)]); g.closePath(); g.fillStyle = G.rambut; g.fill(); }
  // mata
  const em = bk ? 1.16 : 1.1, mata = (s) => {
    const u = s * 0.415, c = cx(u); if (c < 0.12) return; const x = px(u), y = py(1), w = (9.2 * em) * lerp(0.45, 1, c), bu = clamp(e.buka, 0, 1.35), sm = clamp(e.sm);
    if (bu < 0.16) { g.beginPath(); if (sm > 0.55) { g.moveTo(x - w, y + 3.5); Q(g, [x, y - 8.5, x + w, y + 3.5]); } else { g.moveTo(x - w, y - 0.5); Q(g, [x, y + 6.5, x + w, y - 0.5]); } garis(g, 3.6, '#2A1A16'); return; }
    const at = 12 * em * bu, bw = 9.4 * em * (1 - sm * 0.55) * Math.min(1, 0.45 + bu * 0.6), bentuk = () => { g.beginPath(); g.moveTo(x - w, y + 1); B(g, [x - w * 0.8, y - at, x + w * 0.8, y - at, x + w, y + 1]); B(g, [x + w * 0.75, y + bw, x - w * 0.75, y + bw, x - w, y + 1]); g.closePath(); };
    bentuk(); g.fillStyle = '#FFFFFF'; g.fill(); g.save(); bentuk(); g.clip(); const ix = x + clamp(e.gx + yaw * 0.25, -1, 1) * w * 0.42, iy = y - 0.6 + clamp(e.gy, -1, 1) * 4.6, ir = (bu > 1.15 ? 4.6 : 5.8) * em; ellipse(g, ix, iy, ir * lerp(0.7, 1, c), ir * 1.08); g.fillStyle = '#4A2A1C'; g.fill(); ellipse(g, ix, iy, ir * 0.56 * lerp(0.7, 1, c), ir * 0.62); g.fillStyle = '#1C0F0C'; g.fill(); ellipse(g, ix + 2, iy - 2.4, 2 * em, 2 * em); g.fillStyle = '#fff'; g.fill(); ellipse(g, ix - 2, iy + 2.4, 1 * em, 1 * em); g.fill(); g.beginPath(); g.moveTo(x - w, y - at); g.lineTo(x + w, y - at); g.lineWidth = 7; g.strokeStyle = 'rgba(60,40,60,0.14)'; g.stroke(); g.restore();
    g.beginPath(); g.moveTo(x - w, y + 1); B(g, [x - w * 0.8, y - at, x + w * 0.8, y - at, x + w, y + 1]); garis(g, 3.4, '#2A1A16'); if (bk) { g.beginPath(); g.moveTo(x + s * w, y + 1); g.lineTo(x + s * (w + 3), y - 2); garis(g, 2.6, '#2A1A16'); }
  };
  mata(-1); mata(1);
  // hidung
  if (Math.abs(yaw) <= 0.55 && !tekan) { const x = px(0, R + 4), y = py(14); g.beginPath(); if (bk) g.arc(x, y - 1, 3.6, 0.15, PI - 0.15); else { g.moveTo(x - 1 + yaw * 2, y - 9); Q(g, [x + 4.5 * (yaw >= 0 ? 1 : -1), y - 1, x + 3.5 * (yaw >= 0 ? 1 : -1), y + 2]); Q(g, [x, y + 5, x - 3.6 * (yaw >= 0 ? 1 : -1), y + 1.5]); } garis(g, 2.6, K.garis); }
  // kacamata
  if (G.kacamata) {
    g.lineJoin = 'round'; const L = [-1, 1].map((s) => { const c = cx(s * 0.415); return { s, c, x: px(s * 0.415, R + 2), w: 17.5 * lerp(0.35, 1, clamp(c)) }; });
    for (const l of L) { if (l.c < 0.05) continue; rrect(g, l.x - l.w, py(-12.5), l.w * 2, 28, 8.5 * Math.min(1, l.c + 0.2)); g.fillStyle = 'rgba(210,238,255,0.20)'; g.fill(); g.lineWidth = 4.8; g.strokeStyle = '#15161F'; g.stroke(); g.save(); rrect(g, l.x - l.w + 2, py(-10.5), l.w * 2 - 4, 24, 7); g.clip(); g.beginPath(); const gx = l.x - l.w * 0.5 - yaw * 14; g.moveTo(gx - 3, py(-13)); g.lineTo(gx + 6, py(-13)); g.lineTo(gx - 7, py(16)); g.lineTo(gx - 16, py(16)); g.closePath(); g.fillStyle = 'rgba(255,255,255,0.34)'; g.fill(); g.restore(); }
    g.beginPath(); g.moveTo(L[0].x + L[0].w, py(-3)); Q(g, [px(0, R + 4), py(-7), L[1].x - L[1].w, py(-3)]); garis(g, 4.4, '#15161F');
    for (const l of L) { const ex = px(l.s * 1.35), c = cx(l.s * 1.2); if (c < -0.1 || l.c < 0.05) continue; g.beginPath(); g.moveTo(l.x + l.s * l.w, py(-5)); g.lineTo(ex, py(-3)); garis(g, 3.6, '#15161F'); }
  }
  // alis
  for (const s of [-1, 1]) { const u = s * 0.44, c = cx(u); if (c < 0.1) continue; const x = px(u), v = s < 0 ? e.brL : e.brR, y = py(-18 - v * 5.5), w = 11 * lerp(0.4, 1, c), mir = e.brS * 5; g.beginPath(); g.moveTo(x - s * w, y - mir + 1.5); Q(g, [x, y - 4.5 - Math.max(0, v) * 2, x + s * w, y + mir + 2.5]); garis(g, bk ? 4.6 : 4.8, G.rambut); }
  // mulut
  const mx = px(0, R + 1), my = py(32 - bk * 2) + tekan * 0, ml = clamp(e.ml, -1, 1), w = (12 + e.mw * 5.5 - clamp(e.mr) * 6.5) * lerp(0.55, 1, clamp(cx(0) + 0.1)), hh = mb * (bk ? 17 : 15) + clamp(e.mr) * 2.5;
  if (G.jenggot) { g.beginPath(); g.moveTo(mx - 11, my - 5.5); Q(g, [mx - 5, my - 10.5, mx, my - 8]); Q(g, [mx + 5, my - 10.5, mx + 11, my - 5.5]); Q(g, [mx + 4, my - 7.5, mx, my - 6]); Q(g, [mx - 4, my - 7.5, mx - 11, my - 5.5]); g.closePath(); g.fillStyle = G.rambut; g.globalAlpha *= 0.72; g.fill(); g.globalAlpha /= 0.72; const jy = my + 11 + hh * 0.72; g.beginPath(); g.moveTo(mx + sh - 6.5, jy); Q(g, [mx + sh, jy - 3.5, mx + sh + 6.5, jy]); Q(g, [mx + sh + 2, jy + 9, mx + sh, jy + 9.5]); Q(g, [mx + sh - 2, jy + 9, mx + sh - 6.5, jy]); g.closePath(); g.fillStyle = G.rambut; g.fill(); }
  if (hh > 1.6) {
    const uj = -ml * 4.6, lubang = () => { g.beginPath(); g.moveTo(mx - w, my + uj * 0.7); B(g, [mx - w * 0.5, my - 2 - clamp(e.mr) * 5 + ml * 1.5, mx + w * 0.5, my - 2 - clamp(e.mr) * 5 + ml * 1.5, mx + w, my + uj * 0.7]); B(g, [mx + w * 0.95, my + hh * 0.85, mx + w * 0.45, my + hh + 1, mx, my + hh + 1]); B(g, [mx - w * 0.45, my + hh + 1, mx - w * 0.95, my + hh * 0.85, mx - w, my + uj * 0.7]); g.closePath(); };
    lubang(); g.fillStyle = '#7C1F2E'; g.fill(); g.save(); lubang(); g.clip(); ellipse(g, mx, my + hh + 1, w * 0.72, hh * 0.5); g.fillStyle = '#FF7B86'; g.fill(); if (e.mr < 0.55) { g.beginPath(); rrect(g, mx - w * 0.78, my - 5, w * 1.56, 5 + Math.min(4.6, hh * 0.42), 3); g.fillStyle = '#fff'; g.fill(); } g.restore(); lubang(); garis(g, 2.8, '#3A1420');
  } else { g.beginPath(); g.moveTo(mx - w * 0.95, my + 1 - ml * 2.6); Q(g, [mx + (e.brR - e.brL) * 2, my + 1 + ml * 6.5, mx + w * 0.95, my + 1 - ml * 2.6 - (e.brR - e.brL) * 1.8]); garis(g, 3.2, '#3A1420'); }
  if (bk) { // rambut acak bocah
    g.beginPath(); const h = (u, y) => [(R + 3) * sin(clamp(u * 0.95 + yaw * th, -PI / 2, PI / 2)), py(y)]; g.moveTo(...h(-1.62, 8)); g.lineTo(...h(-1.3, -8)); Q(g, [...h(-1.2, -26), ...h(-0.92, -28)]); g.lineTo(...h(-0.78, -13)); Q(g, [...h(-0.55, -30), ...h(-0.28, -30)]); g.lineTo(...h(-0.2, -15)); Q(g, [...h(0.05, -32), ...h(0.35, -31)]); g.lineTo(...h(0.55, -16)); Q(g, [...h(0.75, -30), ...h(1.0, -26)]); g.lineTo(...h(1.3, -6)); g.lineTo(...h(1.62, 8));
    B(g, [R + 9 - sh * 3, -34, 44 - sh * 6, -58, 24 - sh * 10, -58]); Q(g, [22 - sh * 9, -68, 10 - sh * 9, -70]); Q(g, [10 - sh * 9, -62, 4 - sh * 9, -61]); Q(g, [-6 - sh * 9, -72, -18 - sh * 9, -66]); Q(g, [-12 - sh * 9, -60, -20 - sh * 9, -57]); B(g, [-44 - sh * 6, -56, -R - 9 - sh * 3, -34, ...h(-1.62, 8)]); g.closePath(); g.fillStyle = grad(g, 0, -66, 0, 6, '#8A5534', G.rambut, G.rambut); g.fill(); garis(g, 3.2);
    for (const [a, b, c, d] of [[-26, -46, -34, -36], [-4, -52, -8, -40], [20, -48, 24, -36]]) { g.beginPath(); g.moveTo(a - sh * 9, b); Q(g, [(a + c) / 2 - 3 - sh * 9, (b + d) / 2, c - sh * 6, d]); garis(g, 2.4, 'rgba(40,20,10,0.45)'); }
  } else if (!tanpaPeci) gambarPeci(g, R, yaw, pit, warnaP, px, py, sh);
  function sign(v) { return v < 0 ? -1 : 1; }
}
function gambarPeci(g, R, yaw, pit, W, px, py, sh) {
  const y0 = py(-31), lk = 7 + pit * 7, L = -R - 2 + sh * 2, X = R + 2 + sh * 2, tx = -sh * 4, at = -90 + pit * 3;
  const badan = () => { g.beginPath(); g.moveTo(L, y0 - 4); Q(g, [sh * 3, y0 - 4 + lk * 2, X, y0 - 4]); B(g, [X - 2, y0 - 30, R - 5 + tx, at + 12, R - 9 + tx, at + 3]); Q(g, [tx, at - 9 - pit * 3, -R + 9 + tx, at + 3]); B(g, [-R + 5 + tx, at + 12, L + 2, y0 - 30, L, y0 - 4]); g.closePath(); };
  badan(); g.fillStyle = grad(g, L, 0, X, 0, W[1], W[0], W[0]); g.fill(); g.save(); badan(); g.clip();
  g.beginPath(); g.moveTo(-R + 12 + tx, at + 10); Q(g, [tx, at - 1, R - 14 + tx, at + 10]); garis(g, 4, W[1]);
  const pita = (d) => [[L - 4, y0 - 4 - d], [sh * 3, y0 - 4 + lk * 2 - d], [X + 4, y0 - 4 - d]]; const a = pita(0), b = pita(17); g.beginPath(); g.moveTo(...a[0]); Q(g, [...a[1], ...a[2]]); g.lineTo(...b[2]); Q(g, [...b[1], ...b[0]]); g.closePath(); g.fillStyle = W[2]; g.fill();
  const yk = (x) => { const k = clamp((x - L) / (X - L)); return y0 - 4 + 4 * lk * k * (1 - k); }; // lengkung pita
  g.beginPath(); let n = 0; for (let u = -1.9; u <= 1.9; u += 0.115) { const v = u + (yaw * 0.92) % 0.23; if (cos(v) < 0) continue; const x = (R + 2) * sin(v) + sh * 2, y = yk(x) - (Math.round((u + 1.9) / 0.115) % 2 ? 4.5 : 12.5); n++ ? g.lineTo(x, y) : g.moveTo(x, y); } garis(g, 2.6, W[3]);
  for (const d of [1.5, 15.8]) { const p = pita(d); g.beginPath(); g.moveTo(...p[0]); Q(g, [...p[1], ...p[2]]); garis(g, 2, W[3]); } g.beginPath(); const p = pita(18); g.moveTo(...p[0]); Q(g, [...p[1], ...p[2]]); garis(g, 2.4); g.restore(); badan(); garis(g, 3.4);
}

// ---------- badan ----------
function badanKak(g, o, G, pinggul, dada, X) {
  const by = clamp(o.by || 0, -1.1, 1.1), bs = sin(by * 0.95), bc = lerp(0.8, 1, cos(by * 0.95)), P = G.pinggul, S = G.bahu, w = G.bahuL;
  const ps = o.F * PI, jl = o.jalan, kakiX = (s) => s * 17 + bs * 5 + sin(ps + (s > 0 ? PI : 0)) * 20 * jl, kakiY = (s) => -Math.max(0, cos(ps + (s > 0 ? PI : 0))) * 11 * jl;
  // sandal + kaki
  for (const s of by < 0 ? [1, -1] : [-1, 1]) { const x = kakiX(s), y = kakiY(s) - 2, arah = clamp(s * 0.35 + by * 1.3, -1, 1); g.beginPath(); rrect(g, x - 7, y - 24, 14, 20, 5); g.fillStyle = G.kulit.dasar; g.fill(); garis(g, 3); ellipse(g, x + arah * 7, y - 5, 17, 7.5); g.fillStyle = G.kulit.dasar; g.fill(); garis(g, 3); g.beginPath(); g.moveTo(x + arah * 7 - 18, y - 3); Q(g, [x + arah * 7, y + 5, x + arah * 7 + 18, y - 3]); garis(g, 5, '#6A3D1E'); g.beginPath(); g.moveTo(x + arah * 7 - 9, y - 10); Q(g, [x + arah * 9, y - 14, x + arah * 7 + 9, y - 8]); garis(g, 5.5, '#8A5228'); }
  // sarung
  const hm = o.hem || 0, W = G.sarung, bY = -15, lb = 52, kx = (kakiX(-1) + kakiX(1)) / 2 * 0.35, atas = (f) => pinggul(f * 43 * bc, P + 2 + (1 - f * f) * 4), bwh = (f) => { const d = clamp((kakiX(f < 0 ? -1 : 1) - (f < 0 ? -1 : 1) * 17) * 0.5, -14, 14); return [X.dx * 0.25 + kx + hm + f * lb * lerp(0.92, 1, bc) + d * Math.abs(f), bY + (1 - f * f) * 6 + kakiY(f < 0 ? -1 : 1) * 0.4 * Math.abs(f) + Math.abs(hm) * 0.1]; };
  const tepi = (f, k) => { const a = atas(f), b = bwh(f), m = Math.sin(k * PI) * (f * 3 + hm * -0.12); return [lerp(a[0], b[0], k) + m, lerp(a[1], b[1], k)]; };
  const sar = () => { g.beginPath(); for (let i = 0; i <= 10; i++) { const p = tepi(-1, i / 10); i ? g.lineTo(...p) : g.moveTo(...p); } for (let i = 1; i <= 12; i++) g.lineTo(...tepi(-1 + i / 6, 1)); for (let i = 9; i >= 0; i--) g.lineTo(...tepi(1, i / 10)); g.closePath(); };
  sar(); const A = tepi(-1, 0.5), Z = tepi(1, 0.5); g.fillStyle = grad(g, A[0], 0, Z[0], 0, W[0], W[0], W[1]); g.fill(); g.save(); sar(); g.clip();
  const geser = bs * 0.5; for (let i = -4; i <= 4; i++) { const f = i * 0.4 + geser + 0.08; if (Math.abs(f) > 1.1) continue; for (const [d, lw, c, a] of [[0, 5, W[2], 0.75], [0.07, 1.6, W[3], 0.8]]) { g.beginPath(); for (let k = 0; k <= 8; k++) { const p = tepi(f + d, k / 8); k ? g.lineTo(...p) : g.moveTo(...p); } g.globalAlpha = a * X.alpha; garis(g, lw, c); } }
  for (let j = 0; j < 5; j++) { const k = 0.13 + j * 0.2; for (const [d, lw, c, a] of [[0, 4.6, W[2], 0.7], [0.035, 1.6, W[3], 0.75]]) { g.beginPath(); for (let i = 0; i <= 8; i++) { const f = -1.05 + i * 0.2625, p = tepi(f, k + d); i ? g.lineTo(...p) : g.moveTo(...p); } g.globalAlpha = a * X.alpha; garis(g, lw, c); } } g.globalAlpha = X.alpha;
  // lipatan depan + bayangan bawah baju
  g.beginPath(); const l0 = 0.02 + geser, l1 = 0.42 + geser; for (let k = 0; k <= 6; k++) { const p = tepi(l0 - k * 0.012, k / 6); k ? g.lineTo(...p) : g.moveTo(...p); } for (let k = 6; k >= 0; k--) g.lineTo(...tepi(l1, k / 6)); g.closePath(); g.fillStyle = 'rgba(40,5,20,0.22)'; g.fill(); g.beginPath(); for (let k = 0; k <= 6; k++) { const p = tepi(l0 - k * 0.012, k / 6); k ? g.lineTo(...p) : g.moveTo(...p); } garis(g, 2.4, 'rgba(40,5,20,0.55)');
  g.beginPath(); g.moveTo(...atas(-1.2)); g.lineTo(...atas(1.2)); garis(g, 26, 'rgba(40,5,20,0.28)'); g.restore(); sar(); garis(g, 3.2);
  // leher
  const l0p = dada(-10 + bs * 5, G.leher - 14), l1p = dada(10 + bs * 5, G.leher + 8); g.beginPath(); g.moveTo(...l0p); g.lineTo(...dada(10 + bs * 5, G.leher - 14)); g.lineTo(...l1p); g.lineTo(...dada(-10 + bs * 5, G.leher + 8)); g.closePath(); g.fillStyle = G.kulit.gelap; g.fill(); garis(g, 3);
  // baju
  const n = o.napas * 0.8, baju = () => { const p = (x, y) => dada(x, y), q = (x, y) => pinggul(x, y); g.beginPath(); g.moveTo(...p(-14 + bs * 6, S - 11)); B(g, [...p(-30, S - 9 - o.slL * 5), ...p(-w * bc - 6, S - 8 - o.slL * 8), ...p(-w * bc - 9, S + 14)]); B(g, [...p(-w * bc - 7 - n, S + 48), ...q(-50 * bc, P - 34), ...q(-47 * bc, P + 10)]); Q(g, [...q(0, P + 20), ...q(47 * bc, P + 10)]); B(g, [...q(50 * bc, P - 34), ...p(w * bc + 7 + n, S + 48), ...p(w * bc + 9, S + 14)]); B(g, [...p(w * bc + 6, S - 8 - o.slR * 8), ...p(30, S - 9 - o.slR * 5), ...p(14 + bs * 6, S - 11)]); g.closePath(); };
  baju(); const a = dada(-w - 8, S), b = dada(w + 8, S); g.fillStyle = grad(g, a[0], a[1], b[0], b[1], G.bajuT, G.baju, G.baju, G.bajuG); g.fill(); g.save(); baju(); g.clip();
  g.beginPath(); g.moveTo(...pinggul(60, P + 20)); g.lineTo(...pinggul(20 + bs * 20, P + 24)); Q(g, [...dada(38 + bs * 10, S + 50), ...dada(34 + bs * 10, S - 20)]); g.lineTo(...dada(80, S - 20)); g.closePath(); g.fillStyle = G.bajuG; g.globalAlpha *= 0.4; g.fill(); g.globalAlpha /= 0.4;
  const tx = bs * 27; g.beginPath(); g.moveTo(...dada(tx + 3, S - 4)); Q(g, [...dada(tx + 5, S + 40), ...pinggul(tx + 3, P + 18)]); garis(g, 2.4, G.bajuG); // lajur kancing
  for (let i = 0; i < 5; i++) { const k = 0.16 + i * 0.185, u = dada(tx + 3.6, lerp(S, P + 14, k)), v = pinggul(tx + 3.6, lerp(S, P + 14, k)), c = [lerp(u[0], v[0], k), lerp(u[1], v[1], k)]; ellipse(g, c[0], c[1], 2.7, 2.7); g.fillStyle = '#fff'; g.fill(); }
  for (const [x, y, d] of [[-40, P - 26, 1], [-34, P - 8, 1], [40, P - 22, -1]]) { g.beginPath(); g.moveTo(...pinggul(x * bc, y)); Q(g, [...pinggul((x + d * 9) * bc, y + 1), ...pinggul((x + d * 16) * bc, y - 6)]); garis(g, 2.2, G.bajuG); }
  if (G.saku) { const sx = tx + 24 * lerp(0.6, 1, bc), q = (x, y) => dada(sx + x, S + 26 + y); g.beginPath(); g.moveTo(...q(3, -10)); g.lineTo(...q(3, 8)); garis(g, 7); garis(g, 4, G.pena); g.beginPath(); g.moveTo(...q(-10, 0)); g.lineTo(...q(12, 0)); g.lineTo(...q(12, 17)); Q(g, [...q(1, 24), ...q(-10, 17)]); g.closePath(); g.fillStyle = G.baju; g.fill(); garis(g, 2.4, G.bajuG); g.beginPath(); g.moveTo(...q(-10, 4.5)); g.lineTo(...q(12, 4.5)); garis(g, 1.8, G.bajuG); }
  g.restore(); baju(); garis(g, 3.4);
  // kerah
  const kx0 = bs * 7, c = (x, y) => dada(x + kx0, y); g.beginPath(); g.moveTo(...c(-9, S - 13)); g.lineTo(...c(1 + bs * 5, S + 4)); g.lineTo(...c(10, S - 13)); g.closePath(); g.fillStyle = G.kulit.dasar; g.fill(); garis(g, 2.6);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(...c(s * 9, S - 15)); g.lineTo(...c(1.5 * s + 1 + bs * 5, S + 4)); g.lineTo(...c(s * 19 + bs * 3, S + 9)); g.lineTo(...c(s * 24, S - 7)); g.closePath(); g.fillStyle = s < 0 ? G.bajuT : G.baju; g.fill(); garis(g, 2.8); }
}
function badanBocah(g, o, G, pinggul, dada, X) {
  const by = clamp(o.by || 0, -1.1, 1.1), bs = sin(by * 0.95), bc = lerp(0.78, 1, cos(by * 0.95)), P = G.pinggul, S = G.bahu, w = G.bahuL, dd = X.duduk || 0, ps = o.F * PI, jl = o.jalan, arah = by < 0 ? -1 : 1, prof = Math.abs(bs);
  const kaki = (s) => { // paha-betis dari pinggul ke telapak
    const A = pinggul(s * 13 * bc, P + 4), jx = sin(ps + (s > 0 ? PI : 0)) * 19 * jl, jy = -Math.max(0, cos(ps + (s > 0 ? PI : 0))) * 12 * jl;
    const ft = [lerp(s * 14 * bc + jx, arah * 34 * prof + s * 9 * (1 - prof * 0.4) + (1 - prof) * s * 9, dd), lerp(jy, X.lantai ?? 0, dd) - 6], ay = X.ayun ? sin(o.t * X.ayun + (s > 0 ? PI : 0)) * 5 : 0; ft[0] += ay;
    const lutut = [lerp((A[0] + ft[0]) / 2 + arah * (4 + 8 * jl) * prof, arah * 36 * prof + s * 12 * (1 - prof), dd), lerp((A[1] + ft[1]) / 2, A[1] + 8, dd)];
    const Pk = [A, [lerp(A[0], lutut[0], 0.95), lerp(A[1], lutut[1], 0.95)], [lerp(ft[0], lutut[0], 0.82), lerp(ft[1], lutut[1], 0.82)], ft];
    const T = tabung(Pk, [11, 9, 7.5], 0, 1, 14); kulitTabung(g, T); g.fillStyle = G.kulit.dasar; g.fill(); g.beginPath(); ikut(g, T.L); garis(g, 3); g.beginPath(); ikut(g, T.R); garis(g, 3);
    const ax = clamp(s * 0.4 + by * 1.4, -1, 1); g.save(); g.translate(ft[0], ft[1]); g.scale(ax < 0 ? -1 : 1, 1); const pj = 8 + Math.abs(ax) * 14; g.beginPath(); g.moveTo(-9, -6); B(g, [-11, 7, -6, 7.5, 2, 7]); g.lineTo(pj - 3, 7); B(g, [pj + 5, 7, pj + 3, -3, pj - 5, -3]); Q(g, [9, -4, 8, -8]); g.closePath(); g.fillStyle = '#fff'; g.fill(); garis(g, 3); g.beginPath(); g.moveTo(-8, 3.5); g.lineTo(pj, 3.5); garis(g, 2, '#F2545B'); g.restore();
    const C = tabung(Pk, [14.5, 13.5, 12], 0, lerp(0.44, 0.5, dd), 10); kulitTabung(g, C); g.fillStyle = s * arah > 0 ? G.celana[0] : G.celana[1]; g.fill(); garis(g, 3); };
  for (const s of by < 0 ? [1, -1].reverse() : [1, -1].reverse()) kaki(s * (by < 0 ? 1 : 1));
  const l = (x, y) => dada(x + bs * 5, G.leher + y); g.beginPath(); g.moveTo(...l(-8, -10)); g.lineTo(...l(8, -10)); g.lineTo(...l(8, 6)); g.lineTo(...l(-8, 6)); g.closePath(); g.fillStyle = G.kulit.gelap; g.fill(); garis(g, 3);
  const baju = () => { g.beginPath(); g.moveTo(...dada(-11 + bs * 5, S - 7)); B(g, [...dada(-w * bc, S - 7 - o.slL * 5), ...dada(-w * bc - 7, S - 2), ...dada(-w * bc - 6, S + 14)]); B(g, [...dada(-w * bc - 5, S + 30), ...pinggul(-34 * bc, P - 16), ...pinggul(-31 * bc, P + 9)]); Q(g, [...pinggul(0, P + 17), ...pinggul(31 * bc, P + 9)]); B(g, [...pinggul(34 * bc + bs * 3, P - 16), ...dada(w * bc + 5, S + 30), ...dada(w * bc + 6, S + 14)]); B(g, [...dada(w * bc + 7, S - 2), ...dada(w * bc, S - 7 - o.slR * 5), ...dada(11 + bs * 5, S - 7)]); Q(g, [...dada(bs * 6, S + 3), ...dada(-11 + bs * 5, S - 7)]); g.closePath(); };
  baju(); const a = dada(-w - 6, S), b = dada(w + 6, S + 20); g.fillStyle = grad(g, a[0], a[1], b[0], b[1], G.bajuT, G.baju, G.baju, G.bajuG); g.fill(); g.save(); baju(); g.clip(); const c = dada(bs * 20 + 1, S + 28); // sablon atom
  g.translate(c[0], c[1]); g.scale(lerp(0.6, 1, bc), 1); for (let i = 0; i < 3; i++) { ellipse(g, 0, 0, 13, 5, i * PI / 3 + 0.2); garis(g, 2.2, '#2E7BE0'); } ellipse(g, 0, 0, 3.2, 3.2); g.fillStyle = '#F2545B'; g.fill(); g.restore(); baju(); garis(g, 3.2);
  g.beginPath(); g.moveTo(...dada(-11 + bs * 5, S - 7)); Q(g, [...dada(bs * 6, S + 4), ...dada(11 + bs * 5, S - 7)]); garis(g, 6); garis(g, 2.6, '#fff');
}
/** Sarung hitam ala ninja: menutup semuanya kecuali mata. */
function jubahNinja(g, o, G, dada, k, KP, miring = 0) {
  const [hx, hy] = KP, R = G.R + 7, sy = lerp(hy - R - 14, 0, 0), b = o.hem || 0, sh = sin(clamp(o.yaw, -1, 1) * 0.92), W = '#262A3D', T = '#3D4460';
  const bentuk = () => { g.beginPath(); g.moveTo(hx, sy); B(g, [hx + R * 0.9, sy - 1, hx + R + 5, hy - 18, hx + R + 1, hy + 14]); B(g, [hx + R - 2, hy + 44, 46 + b * 0.3, -92, 50 + b, -26]); Q(g, [30 + b, -18, 24 + b, -27]); Q(g, [12 + b, -16, 0 + b, -26]); Q(g, [-12 + b, -16, -24 + b, -27]); Q(g, [-34 + b, -18, -50 + b, -26]); B(g, [-46 + b * 0.3, -92, hx - R + 2, hy + 44, hx - R - 1, hy + 14]); B(g, [hx - R - 5, hy - 18, hx - R * 0.9, sy - 1, hx, sy]); g.closePath(); };
  bentuk(); g.fillStyle = grad(g, -50, 0, 50, 0, T, W, '#1A1D2C'); g.fill(); g.save(); bentuk(); g.clip();
  for (const [x, d] of [[-26, -5], [-6, 2], [18, 6], [34, 9]]) { g.beginPath(); g.moveTo(hx + x * 0.8, hy + 46); Q(g, [x + d + b * 0.4, -80, x + d * 1.6 + b, -18]); garis(g, 3, '#151827'); }
  g.save(); g.globalAlpha *= 0.55; for (const y of [-112, -92, -72, -52, -34]) { g.beginPath(); g.moveTo(-70 + b * 0.5, y - 3); Q(g, [b * 0.5, y + 7, 70 + b * 0.5, y - 3]); garis(g, 2.2, '#5A6390'); } for (const x of [-38, -16, 6, 28, 46]) { g.beginPath(); g.moveTo(hx + x * 0.9, hy + 50); Q(g, [x + b * 0.4, -80, x * 1.08 + b, -18]); garis(g, 2.2, '#5A6390'); } g.restore(); // kotak-kotak samar: ini sarung
  g.save(); g.translate(hx, hy); g.rotate(miring); const py = clamp(o.pit, -1, 1) * 9; g.beginPath(); g.moveTo(-R - 14, -30 + py * 0.6); Q(g, [sh * 12, -38 + py, R + 14, -30 + py * 0.6]); g.lineTo(R + 14, -46 + py * 0.6); Q(g, [sh * 12, -55 + py, -R - 14, -46 + py * 0.6]); g.closePath(); g.fillStyle = '#F2545B'; g.fill(); garis(g, 3); g.restore(); // ikat kepala
  g.beginPath(); g.moveTo(hx - R - 10, hy + 40); Q(g, [hx + sh * 8, hy + 62, hx + R + 10, hy + 36]); garis(g, 4, '#151827'); g.beginPath(); g.moveTo(hx - R + 6, hy - 30); Q(g, [hx - 20, sy + 6, hx + 6, sy + 8]); garis(g, 5, '#565E80'); g.restore(); bentuk(); garis(g, 3.4);
}
const lubangMata = (g, G, o) => { const sh = sin(clamp(o.yaw, -1, 1) * 0.92), py = clamp(o.pit, -1, 1) * 9, R = G.R; g.beginPath(); const x0 = -R + 9 + sh * 15, x1 = R - 9 + sh * 15; g.moveTo(x0, py + 2); Q(g, [x0 + 4, py - 21, sh * 15, py - 21]); Q(g, [x1 - 4, py - 21, x1, py + 2]); Q(g, [x1 - 6, py + 17, sh * 15, py + 16]); Q(g, [x0 + 6, py + 17, x0, py + 2]); g.closePath(); };

/**
 * Gambar tokoh. o = keadaan dari Aktor.di(t). opsi: { s, alpha, bayang, duduk 0..1, lantai (y telapak saat duduk), ayun, ninja, peci, baju, tanpaKaki, atasKepala(g) }
 * Mengembalikan posisi dunia: { kepala, tanganL, tanganR, dada }.
 */
export function gambarTokoh(g, G0, o, { s = 1, alpha = 1, bayang = true, duduk = 0, lantai = 0, ayun = 0, ninja = false, gaya = null, tekan = 0, pegang = null } = {}) {
  const G = gaya ? { ...G0, ...gaya } : G0; g.save(); g.globalAlpha *= alpha; const al = g.globalAlpha;
  if (bayang) { const h = clamp(1 - Math.abs(Math.min(0, o.y - (o.Y ?? o.y))) / 160, 0.4, 1); ellipse(g, o.x + (o.hx || 0) * 0.3 * s, (o.Y ?? o.y) + 1, (G.bocah ? 46 : 66) * s * h, (G.bocah ? 8 : 11) * s * h); g.fillStyle = 'rgba(20,60,90,0.20)'; g.fill(); }
  g.translate(o.x, o.y); const q = clamp(o.sq, -1.3, 1.3); g.scale(s * (1 + q * 0.085), s * (1 - q * 0.085));
  const angguk = Math.abs(sin(o.F * PI)) * 5 * o.jalan, dy = (o.hy || 0) - angguk + duduk * 0, dx = (o.hx || 0);
  const pinggul = kr(o.hr + (o.condong || 0) * 0.4 + sin(o.F * PI) * 2 * o.jalan, 0, 0, dx * 0.6, dy), dada = kr(o.cr + (o.condong || 0) * 0.8, 0, G.pinggul, dx * 0.4, 0, pinggul), kep = kr(o.nr * 0.4, 0, G.leher, 0, 0, dada);
  // ayunan lengan saat berjalan
  const oo = { ...o, Lx: o.Lx + sin(o.F * PI + PI) * 17 * o.jalan, Rx: o.Rx + sin(o.F * PI) * 17 * o.jalan }, X = { dx, alpha: al, duduk, lantai: lantai / s, ayun };
  const AL = hitungLengan(oo, G, dada, 'L'), AR = hitungLengan(oo, G, dada, 'R'), by = o.by || 0, jauhL = by < -0.5, jauhR = by > 0.5, blL = (jauhL && o.Lx < -20) || o.lapis[0] === 'belakang', blR = (jauhR && o.Rx > 20) || o.lapis[1] === 'belakang';
  const KP = kep(0, G.kepala + o.napas * 0.5), sudutK = (o.nr + o.cr + o.hr * 0.6 + (o.condong || 0) * 0.5) * rad;
  if (ninja) { badanBocah(g, o, G, pinggul, dada, X); jubahNinja(g, o, G, dada, 1, KP, sudutK); }
  else { if (blL) gambarLengan(g, oo, G, AL, 'L'); if (blR) gambarLengan(g, oo, G, AR, 'R'); (G.bocah ? badanBocah : badanKak)(g, o, G, pinggul, dada, X); }
  g.save(); g.translate(KP[0], KP[1]); g.rotate(sudutK); if (ninja) { lubangMata(g, G, o); g.save(); g.clip(); kepala(g, { ...G }, o, { t: o.t }); g.restore(); lubangMata(g, G, o); garis(g, 3.4, '#10131F'); g.save(); g.translate(-Math.sign(o.yaw || 1) * (G.R + 4), -36); for (const a of [0.5, -0.35]) { g.beginPath(); g.save(); g.rotate((o.yaw > 0 ? PI : 0) + a * (o.yaw > 0 ? -1 : 1) + sin(o.t * 7 + a) * 0.12 - (o.hem || 0) * 0.02); g.moveTo(0, -5); Q(g, [20, -14, 40, -4]); g.lineTo(34, 7); Q(g, [18, 0, 0, 6]); g.closePath(); g.fillStyle = '#E0434B'; g.fill(); garis(g, 3); g.restore(); } ellipse(g, 0, 0, 8, 8); g.fillStyle = '#F2545B'; g.fill(); garis(g, 3); g.restore(); }
  else kepala(g, G, o, { tekan, t: o.t }); if (o.keringat) { for (let i = 0; i < 2; i++) { const k = (o.t * 1.1 + i * 0.5) % 1; g.save(); g.globalAlpha *= sin(k * PI); g.translate((G.R + 8) * (i ? -1 : 1), -30 + k * 34); g.beginPath(); g.moveTo(0, -9); Q(g, [7, 1, 0, 6]); Q(g, [-7, 1, 0, -9]); g.fillStyle = '#7FD4FF'; g.fill(); garis(g, 2.4); g.restore(); } } g.restore();
  if (pegang) { g.save(); pegang(g, AL, AR); g.restore(); }
  if (!ninja) { if (!blL) gambarLengan(g, oo, G, AL, 'L'); if (!blR) gambarLengan(g, oo, G, AR, 'R'); }
  g.restore(); const du = ([x, y]) => [o.x + x * s * (1 + q * 0.085), o.y + y * s * (1 - q * 0.085)]; return { kepala: du(KP), tanganL: du(AL.H), tanganR: du(AR.H), dada: du(dada(0, G.bahu + 20)) };
}
