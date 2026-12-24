// Dua alat penutup keran tanpa listrik: keran putar + botol, dan otovalv (keran pelampung bermembran).
import * as U from '../umum.mjs';
import * as A from '../../template/lib/air.mjs';
const { INK, clamp, lerp, ramp, smooth, ellipse, rrect, poly, ink } = U;
const PI = Math.PI;

// ---------- keran putar + botol ----------
export const KR = { x: 300, y: 690 };           // poros gagang keran
export const SK = 1.72, PJ = 134 * SK + 30;     // skala botol; jarak poros ke pusat botol (= 12 cm)
const TIDUR = 0, GANTUNG = 1.36;                // sudut botol: rebah / menggantung
/** Sudut botol dari tinggi air: ujung botol selalu ikut permukaan. */
export const sudutBotol = (lvl) => Math.asin(clamp((lvl - KR.y) / (PJ * 1.42), 0, Math.sin(GANTUNG)));
/** Bukaan keran: hanya ditentukan putaran gagang. Tertutup penuh saat botol rebah. */
export const bukaan = (th) => smooth(clamp((th - 0.08) / 0.6));

function badanKeran(g) { // pipa PVC putih lalu badan keran baja yang membelok ke kiri bawah
  const { x, y } = KR;
  rrect(g, x - 40, -40, 80, 520, 6); ink(g, '#F7FAFC', 7); rrect(g, x - 52, 440, 104, 62, 10); ink(g, '#FFFFFF', 7); g.fillStyle = 'rgba(120,150,180,0.25)'; g.fillRect(x + 14, -40, 18, 476);
  g.beginPath(); g.moveTo(x - 32, 502); g.lineTo(x + 32, 502); g.lineTo(x + 32, y + 62); g.quadraticCurveTo(x + 30, y + 96, x - 4, y + 122); g.lineTo(x - 62, y + 168); g.lineTo(x - 104, y + 118); g.lineTo(x - 50, y + 74); g.quadraticCurveTo(x - 32, y + 58, x - 32, y + 36); g.closePath(); ink(g, '#C3CEDA', 7);
  g.beginPath(); g.moveTo(x - 14, 516); g.lineTo(x - 14, y + 40); g.quadraticCurveTo(x - 14, y + 66, x - 36, y + 86); g.lineTo(x - 74, y + 116); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 9; g.lineCap = 'round'; g.stroke();
}
function wajah(g, th) { // wajah tetap tegak walau botol berputar
  g.save(); g.rotate(-th); for (const sx of [-1, 1]) { ellipse(g, sx * 25, -8, 19, 22); ink(g, '#fff', 5.5); ellipse(g, sx * 25 - 4, -4, 9, 11); g.fillStyle = INK; g.fill(); ellipse(g, sx * 25 - 1, -9, 3.4, 3.4); g.fillStyle = '#fff'; g.fill(); }
  g.beginPath(); g.arc(0, 22, 13, 0.25, PI - 0.25); g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.stroke(); g.restore();
}
/** Bak + keran + botol. lvl = y permukaan air. th = sudut (default mengikuti air). */
export function bakBotol(g, t, lvl, { botol = true, th = sudutBotol(lvl), k = bukaan(th) } = {}) {
  const { x, y } = KR, bx = x + Math.cos(th) * PJ, by = y + Math.sin(th) * PJ;
  rrect(g, 88, 356, 904, 930, 34); ink(g, '#2F9BE8', 9); rrect(g, 122, 340, 836, 912, 22); ink(g, '#F2FBFF', 7);
  g.fillStyle = '#2F9BE8'; g.fillRect(118, 330, 844, 22); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(100, 380, 10, 860);
  const ox = x - 84, oy = y + 146; // mulut keran
  const air = (alpha) => { g.save(); rrect(g, 126, 330, 828, 918, 18); g.clip(); A.water(g, 122, lvl, 836, 1252, t, { amp: 6, bubbles: 8, alpha }); g.restore(); };
  air(0.95);
  if (k > 0.03 && lvl > oy) { g.save(); g.beginPath(); g.rect(126, oy - 30, 400, lvl - oy + 60); g.clip(); A.stream(g, ox - 14, oy - 4, lvl + 6, 62, t, { k }); g.restore(); }
  badanKeran(g);
  if (lvl < y + 168) { g.save(); g.globalAlpha = 0.45; g.beginPath(); g.rect(126, lvl + 4, 330, y + 176 - lvl); g.clip(); g.fillStyle = '#4DB9F7'; g.fillRect(126, lvl, 330, 400); g.restore(); }
  // gagang putar: berputar bersama botol
  g.save(); g.translate(x, y); g.rotate(th); rrect(g, 14, -26, 62, 52, 10); ink(g, '#93A4B5', 6); ellipse(g, 0, 0, 47, 47); ink(g, '#DDE6EE', 7); ellipse(g, 0, 0, 30, 30); ink(g, '#AEBCCB', 5); g.beginPath(); g.moveTo(-22, 0); g.lineTo(22, 0); g.strokeStyle = '#F2545B'; g.lineWidth = 11; g.lineCap = 'round'; g.stroke(); g.restore();
  if (botol) { g.save(); g.translate(bx, by); g.rotate(th); A.bottle(g, 0, 0, SK, { rot: -PI / 2, eyes: null }); g.save(); g.translate(22, 0); wajah(g, th); g.restore(); g.restore();
    // separuh bawah botol di dalam air
    g.save(); g.beginPath(); g.rect(x + 84, lvl + 4, 860 - x, 1246 - lvl); g.clip(); g.translate(bx, by); g.rotate(th); g.globalAlpha = 0.32; rrect(g, -200, -78, 390, 156, 60); g.fillStyle = '#3FB2F5'; g.fill(); g.restore(); }
  return { bx, by, th, k, ox, oy };
}
/** Kaca pembesar: bola keran yang lubangnya ikut berputar dengan botol. */
export function lensaKeran(g, t, cx, cy, r, th, s = 1) {
  if (s < 0.02) return; const k = bukaan(th), hw = 48;
  g.save(); g.lineCap = 'round'; g.globalAlpha *= clamp(s); g.setLineDash([4, 16]); g.beginPath(); g.moveTo(KR.x + 46, KR.y - 20); g.lineTo(cx - r * 0.8, cy + r * 0.55); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); g.setLineDash([]); g.restore();
  g.save(); g.translate(cx, cy); g.scale(s, s); ellipse(g, 7, 10, r + 6, r + 6); g.fillStyle = 'rgba(40,20,10,0.25)'; g.fill(); ellipse(g, 0, 0, r, r); ink(g, '#EAF7FF', 10); g.save(); ellipse(g, 0, 0, r - 5, r - 5); g.clip();
  g.fillStyle = '#C3CEDA'; g.fillRect(-r, -r, 2 * r, 2 * r); g.fillStyle = '#4DB9F7'; g.fillRect(-hw, -r, 2 * hw, r); g.fillStyle = k > 0.03 ? '#4DB9F7' : '#F7FCFF'; g.fillRect(-hw, 0, 2 * hw, r);
  g.strokeStyle = INK; g.lineWidth = 6; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * hw, -r); g.lineTo(sx * hw, r); g.stroke(); }
  const R = r * 0.6; ellipse(g, 0, 0, R, R); ink(g, '#8FA1B3', 6);
  g.save(); ellipse(g, 0, 0, R - 3, R - 3); g.clip(); g.rotate(th); const h = hw * 0.78; g.fillStyle = k > 0.03 ? '#4DB9F7' : '#BFE6FA'; g.fillRect(-R, -h, 2 * R, 2 * h); g.beginPath(); g.moveTo(-R, -h); g.lineTo(R, -h); g.moveTo(-R, h); g.lineTo(R, h); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.restore(); ellipse(g, 0, 0, R, R); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  for (let i = 0; i < 9; i++) { const q = (t * 1.5 * (k > 0.03 ? 0.4 + k : 0) + i / 9) % 1, ox = ((i * 37) % 60) - 30; const yy = k > 0.03 ? lerp(-r, r, q) : -r + 8 + ((i * 29) % Math.max(10, r - R - 4)); ellipse(g, ox + Math.sin(t * 9 + i) * 3, yy, 7, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#1565B8'; g.stroke(); }
  g.restore(); ellipse(g, 0, 0, r, r); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.restore();
}

// ---------- otovalv ----------
/** Tampak luar: topi putih, tabung biru, siku keluaran di samping. Pusat (x,y). */
export function otovalv(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  rrect(g, -34, -230, 68, 96, 6); ink(g, '#B9C4CF', 7); rrect(g, -43, -166, 86, 34, 7); ink(g, '#A5B2BF', 7);
  g.beginPath(); g.moveTo(40, -92); g.lineTo(128, -92); g.quadraticCurveTo(170, -92, 170, -50); g.lineTo(170, 26); g.lineTo(120, 26); g.lineTo(120, -34); g.quadraticCurveTo(120, -44, 110, -44); g.lineTo(40, -44); g.closePath(); ink(g, '#E3F4FC', 7);
  rrect(g, -30, -136, 60, 50, 6); ink(g, '#FFFFFF', 7);
  rrect(g, -92, 6, 184, 142, 24); ink(g, '#1E8FE0', 8); g.fillStyle = 'rgba(255,255,255,0.4)'; rrect(g, -74, 44, 16, 84, 8); g.fill();
  rrect(g, -62, -94, 124, 60, 14); ink(g, '#FFFFFF', 7); rrect(g, -98, -42, 196, 62, 18); ink(g, '#FFFFFF', 8); for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(-80 + i * 23, -26); g.lineTo(-80 + i * 23, 6); g.strokeStyle = '#D3DEE8'; g.lineWidth = 6; g.lineCap = 'round'; g.stroke(); }
  g.restore();
}
/** Penampang otovalv. op 1 = membran turun (keran terbuka); press 0..1 = tekanan di bawah karet; apung 0..1 = pelampung naik; level = air bak. */
export const OV = { cx: 430, seat: 548, base: 722, px: 312, jx: 366 };
export function potongOtovalv(g, t, { op, press, apung, level }) {
  const { cx, seat, base, px, jx } = OV, XL = 246, XR = 614, rO = 46, tutup = apung > 0.96;
  const plat = seat + 16 + op * 44, B = '#4DB9F7', RUMAH = '#E9EFF6', CUP = '#2F86EA';
  const warnaBawah = `rgb(${Math.round(lerp(205, 77, press))},${Math.round(lerp(240, 185, press))},${Math.round(lerp(255, 247, press))})`;
  // air bak
  A.water(g, 60, level, 960, 1290, t, { amp: 6, bubbles: 5, alpha: 0.9 });
  // aliran keluar dari siku (di belakang rumah)
  if (op > 0.04) A.stream(g, 836, 556, level + 6, 58 * (0.45 + op * 0.55), t, { k: op });
  // rumah atas: siluet luar
  g.beginPath(); g.moveTo(cx - 80, 216); g.lineTo(cx + 80, 216); g.lineTo(cx + 80, 326); g.lineTo(XR + 28, 326); g.lineTo(XR + 28, 392); g.lineTo(872, 392); g.quadraticCurveTo(884, 392, 884, 404); g.lineTo(884, 556); g.lineTo(790, 556); g.lineTo(790, 498); g.lineTo(XR + 28, 498); g.lineTo(XR + 28, 540); g.lineTo(XR + 62, 540); g.lineTo(XR + 62, base); g.lineTo(XL - 62, base); g.lineTo(XL - 62, 540); g.lineTo(XL - 28, 540); g.lineTo(XL - 28, 326); g.lineTo(cx - 80, 326); g.closePath(); ink(g, RUMAH, 8);
  // rongga atas (air bertekanan)
  g.beginPath(); g.moveTo(cx - 52, 216); g.lineTo(cx + 52, 216); g.lineTo(cx + 52, 354); g.lineTo(XR, 354); g.lineTo(XR, base); g.lineTo(XL, base); g.lineTo(XL, 354); g.lineTo(cx - 52, 354); g.closePath(); g.fillStyle = B; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  // membran: (x) → y
  const memY = (x) => { const d = Math.min(x - XL, XR - x); if (d > 62) return plat; if (d < 8) return 618; const q = (d - 8) / 54; const lipat = Math.sin(q * PI) * 46; return lerp(618, plat, smooth(q)) + lipat; };
  // ruang bawah karet
  g.beginPath(); g.moveTo(XL, base); g.lineTo(XR, base); for (let x = XR; x >= XL; x -= 6) g.lineTo(x, memY(x)); g.closePath(); g.fillStyle = warnaBawah; g.fill();
  // saluran keluar: cerobong dudukan + lorong mendatar + siku
  const LR = () => { g.beginPath(); g.moveTo(cx - rO, seat); g.lineTo(cx - rO, 420); g.lineTo(856, 420); g.lineTo(856, 556); g.lineTo(818, 556); g.lineTo(818, 470); g.lineTo(cx + rO, 470); g.lineTo(cx + rO, seat); };
  g.beginPath(); g.moveTo(cx - rO - 24, seat); g.lineTo(cx - rO - 24, 394); g.lineTo(XR + 2, 394); g.lineTo(XR + 2, 496); g.lineTo(cx + rO + 24, 496); g.lineTo(cx + rO + 24, seat); g.closePath(); ink(g, RUMAH, 6);
  LR(); g.closePath(); g.fillStyle = op > 0.04 ? B : '#F7FCFF'; g.fill(); LR(); g.lineWidth = 6; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  if (op > 0.04) { g.fillStyle = B; g.fillRect(cx - rO + 3, seat - 6, rO * 2 - 6, 12); }
  // partikel air masuk → keluar
  const dot = (x, y, r = 7) => { ellipse(g, x, y, r, r); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#1565B8'; g.stroke(); };
  const jalur = (sx) => [[cx + sx * 26, 222], [cx + sx * 34, 366], [sx < 0 ? 300 : 560, 374], [sx < 0 ? 306 : 560, 520], [cx + sx * 66, seat + 8 + op * 14], [cx + sx * 16, seat + 4], [cx + sx * 12, 446], [790, 446], [837, 470], [837, 556]];
  const pada = (P, k) => { let L = 0; const S = P.slice(1).map((p, i) => { const l = Math.hypot(p[0] - P[i][0], p[1] - P[i][1]); L += l; return l; }); let d = k * L; for (let i = 0; i < S.length; i++) { if (d <= S[i]) return [lerp(P[i][0], P[i + 1][0], d / S[i]), lerp(P[i][1], P[i + 1][1], d / S[i]), i]; d -= S[i]; } return P[P.length - 1]; };
  if (op > 0.12) for (let i = 0; i < 34; i++) { const [x, y, sg] = pada(jalur(i % 2 ? 1 : -1), (t * 0.42 + i / 34) % 1); if (i % 2 && sg <= 3 && y > 384 && y < 506) continue; /* lewat di belakang lorong */ dot(x + Math.sin(i * 5) * 7, y + Math.cos(i * 3) * 6); }
  else { const D = [[395, 260], [452, 300], [420, 340], [280, 380], [330, 372], [560, 372], [500, 368], [275, 440], [330, 460], [290, 510], [340, 530], [545, 530], [585, 520], [520, 526], [300, 565], [352, 560], [560, 560]]; D.forEach(([x, y], i) => dot(x + Math.sin(t * 13 + i * 2) * 5, y + Math.cos(t * 12 + i) * 5)); }
  // air & partikel di ruang bawah
  const R = U.rng(21); for (let i = 0; i < 30; i++) { const x = XL + 74 + R() * (XR - XL - 150), q = R(); if (i > 5 + press * 25) continue; const y0 = plat + 24, y = lerp(y0, base - 12, q); dot(x + Math.sin(t * 12 + i * 2) * 5 * (0.4 + press), y + Math.cos(t * 11 + i) * 4 * (0.4 + press), 6.5); }
  // pegas
  g.beginPath(); const y1 = plat + 14, y2 = base - 4; for (let i = 0; i <= 8; i++) g.lineTo(cx + 40 + (i % 2 ? 34 : -34) * (i === 0 || i === 8 ? 0 : 1), lerp(y1, y2, i / 8)); g.strokeStyle = INK; g.lineWidth = 11; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = '#B8C4D0'; g.lineWidth = 5; g.stroke();
  // membran karet
  const garis = () => { g.beginPath(); for (let x = XL - 2; x <= XR + 2; x += 5) { const y = memY(clamp(x, XL, XR)); x < XL ? g.moveTo(x, y) : g.lineTo(x, y); } }; g.lineCap = 'butt'; g.lineJoin = 'round'; garis(); g.strokeStyle = INK; g.lineWidth = 32; g.stroke(); garis(); g.strokeStyle = '#FF7A3D'; g.lineWidth = 20; g.stroke(); garis(); g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 4; g.stroke();
  // jarum + lubang jarum di karet
  const hy = memY(jx); g.fillStyle = '#BFEFFF'; g.fillRect(jx - 9, hy - 15, 18, 30); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(jx - 10, hy - 16); g.lineTo(jx - 10, hy + 16); g.moveTo(jx + 10, hy - 16); g.lineTo(jx + 10, hy + 16); g.stroke();
  g.beginPath(); g.moveTo(jx, seat - 40); g.lineTo(jx, base); g.strokeStyle = '#33363F'; g.lineWidth = 5; g.stroke();
  if (press < 0.97) for (let i = 0; i < 4; i++) { const k = (t * 1.3 + i / 4) % 1; dot(jx + (i % 2 ? 7 : -7), lerp(hy - 34, hy + 46, k), 5.5); }
  // alas ruang bawah dengan lubang bawah (pilot)
  g.fillStyle = CUP; rrect(g, XL - 74, base - 4, px - 15 - (XL - 74), 32, 4); ink(g, '#FFC93C', 6); rrect(g, px + 15, base - 4, XR + 74 - (px + 15), 32, 4); ink(g, '#FFC93C', 6); g.fillStyle = tutup ? B : warnaBawah; g.fillRect(px - 12, base - 6, 24, 33);
  // tabung pelampung
  const yb = 962; g.beginPath(); g.moveTo(XL - 58, base + 28); g.lineTo(XL - 58, yb); g.lineTo(XR + 58, yb); g.lineTo(XR + 58, base + 28); g.closePath(); g.fillStyle = '#F2FAFF'; g.fill(); g.save(); g.clip(); if (level < yb) A.water(g, XL - 60, level, XR - XL + 120, yb + 4, t, { amp: 4, bubbles: 2, alpha: 0.9 }); g.restore();
  // pelampung
  const fy = lerp(858, 800, apung); rrect(g, 296, fy, 300, 92, 18); ink(g, '#FFD23F', 7); g.fillStyle = 'rgba(255,255,255,0.6)'; rrect(g, 312, fy + 12, 262, 12, 6); g.fill(); g.font = U.font(38); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('pelampung', 446, fy + 54);
  g.lineWidth = 22; g.strokeStyle = INK; for (const w of [[22, INK], [11, CUP]]) { g.beginPath(); g.moveTo(XL - 58, base + 26); g.lineTo(XL - 58, yb); g.lineTo(XL - 22, yb); g.moveTo(XL + 14, yb); g.lineTo(XR - 14, yb); g.moveTo(XR + 22, yb); g.lineTo(XR + 58, yb); g.lineTo(XR + 58, base + 26); g.lineWidth = w[0]; g.strokeStyle = w[1]; g.lineCap = 'round'; g.stroke(); }
  // tuas + karet sumbat
  const hx = 238, hyy = 776, fa = lerp(0.2, 0, apung); poly(g, [[hx - 18, base + 26], [hx + 18, base + 26], [hx + 10, hyy + 6], [hx - 10, hyy + 6]]); ink(g, '#FFC93C', 5);
  if (!tutup) for (let i = 0; i < 6; i++) { const k = (t * 1.5 + i / 6) % 1; const y = lerp(base + 24, Math.min(level, 1040), k * k); A.drop(g, k < 0.25 ? px : lerp(px, XL - 4, clamp((k - 0.25) * 2.4)), y, 9, { lw: 3 }); }
  g.save(); g.translate(hx, hyy); g.rotate(fa); rrect(g, -18, -11, 370, 22, 9); ink(g, '#B9794A', 6); rrect(g, px - hx - 21, -27, 42, 18, 5); ink(g, '#33363F', 5); g.restore(); ellipse(g, hx, hyy, 11, 11); ink(g, '#F2545B', 5);
  return { memY, plat, fy, XL, XR, rO };
}
