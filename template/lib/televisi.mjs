// TV sebagai tokoh: layar dilukis di kanvas sendiri lalu dibengkokkan per lajur supaya bisa menoleh semu-3D. Gerak & ekspresinya dari Aktor.
import { clamp, lerp, rrect, ellipse, createCanvas } from './core.mjs';
import { TINTA, tangan } from './tokoh.mjs';
import { garis, pendar, pil } from './komponen.mjs';
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
export const LW = 640, LH = 380; const BZ = 22, OW = LW + BZ * 2, OH = LH + BZ * 2 + 12;
const kanvas = createCanvas(OW, OH), kg = kanvas.getContext('2d'); const SARUNG_TANGAN = { dasar: '#FFFFFF', gelap: '#C9D6E4', terang: '#fff', garis: '#8FA0B5' };
/** Wajah di layar, pusat (0,0), lebar kira-kira 380. e = kanal wajah Aktor. */
export function wajahLayar(g, e, { a = 1, t = 0, pipiKembung = 0 } = {}) {
  if (a <= 0.01) return; g.save(); g.globalAlpha *= clamp(a); g.scale(lerp(0.6, 1, clamp(a)), lerp(0.6, 1, clamp(a))); const bu = clamp(e.buka, 0, 1.35), sm = clamp(e.sm);
  for (const d of [-1, 1]) {
    ellipse(g, d * (150 + pipiKembung * 12), 58, 34 + pipiKembung * 22, 20 + pipiKembung * 22); g.fillStyle = pipiKembung > 0.3 ? '#FF8FA0' : '#FF9FB0'; g.globalAlpha *= 0.35 + 0.6 * clamp(e.pipi); g.fill(); g.globalAlpha /= 0.35 + 0.6 * clamp(e.pipi);
    const x = d * 88, y = -14, rx = 48, ry = 54; if (bu < 0.16) { g.beginPath(); if (sm > 0.55) { g.moveTo(x - 42, y + 16); g.quadraticCurveTo(x, y - 44, x + 42, y + 16); } else { g.moveTo(x - 42, y); g.quadraticCurveTo(x, y + 26, x + 42, y); } garis(g, 24, TINTA); garis(g, 14, '#fff'); }
    else { g.save(); ellipse(g, x, y, rx, ry * Math.min(1.12, 0.8 + bu * 0.25)); g.fillStyle = '#fff'; g.fill(); garis(g, 7); g.clip(); ellipse(g, x + clamp(e.gx, -1, 1) * 22, y + clamp(e.gy, -1, 1) * 22 + 3, bu > 1.15 ? 19 : 26, bu > 1.15 ? 21 : 29); g.fillStyle = TINTA; g.fill(); ellipse(g, x + clamp(e.gx, -1, 1) * 22 + 9, y + clamp(e.gy, -1, 1) * 22 - 8, 8, 9); g.fillStyle = '#fff'; g.fill();
      const lid = clamp(1 - bu); if (lid > 0.02 || e.brS < -0.3) { g.translate(x, y - ry * 1.1); g.rotate(-d * e.brS * 0.42); g.beginPath(); g.rect(-90, -80, 180, 80 + lid * ry * 1.75 + Math.max(0, -e.brS) * 16); g.fillStyle = '#3A4470'; g.fill(); garis(g, 7); } g.restore(); }
    const v = d < 0 ? e.brL : e.brR; g.beginPath(); const yi = -84 - v * 16 - e.brS * 22, yo = -84 - v * 16 + e.brS * 14; g.moveTo(x - d * 40, yi); g.quadraticCurveTo(x, Math.min(yi, yo) - 14, x + d * 42, yo); garis(g, 24, TINTA); garis(g, 14, '#fff');
  }
  const ml = clamp(e.ml, -1, 1), w = 46 + e.mw * 26 - clamp(e.mr) * 24, hh = clamp(e.mb) * 62 + clamp(e.mr) * 8, my = 74; if (hh > 5) { g.beginPath(); g.moveTo(-w, my - ml * 14); g.bezierCurveTo(-w * 0.5, my - 4 + ml * 6, w * 0.5, my - 4 + ml * 6, w, my - ml * 14); g.bezierCurveTo(w, my + hh, w * 0.4, my + hh + 6, 0, my + hh + 6); g.bezierCurveTo(-w * 0.4, my + hh + 6, -w, my + hh, -w, my - ml * 14); g.closePath(); g.fillStyle = '#C22F4C'; g.fill(); garis(g, 14, TINTA); garis(g, 6, '#fff'); }
  else { g.beginPath(); g.moveTo(-w, my - ml * 12); g.quadraticCurveTo(0, my + ml * 34, w, my - ml * 12); garis(g, 24, TINTA); garis(g, 14, '#fff'); }
  g.restore();
}
/** o = keadaan Aktor; x,y = pusat layar. isiLayar(kg, LW, LH) melukis gambar. nyala 0..1, wajah 0..1, lengan 0..1. Mengembalikan {kiri, kanan, atas, bawah}. */
export function gambarTV(g, o, { x, y, s = 1, isiLayar = null, nyala = 1, wajah = 0, lengan = 0, label = null, labelK = 0, dudukan = 100, kembung = 0, dorong = 0 } = {}) {
  const w = 384, h = w * OH / OW, t = o.t, th = clamp(o.yaw, -1.1, 1.1) * 0.92, q = clamp(o.sq, -1.2, 1.2);
  // --- layar
  kg.save(); kg.clearRect(0, 0, OW, OH); rrect(kg, 3, 3, OW - 6, OH - 6, 34); kg.fillStyle = '#2A3150'; kg.fill(); garis(kg, 6); rrect(kg, 9, 8, OW - 18, OH - 18, 28); garis(kg, 4, '#5C689A'); kg.save(); rrect(kg, BZ, BZ, LW, LH, 18); kg.clip(); kg.fillStyle = '#10152B'; kg.fillRect(0, 0, OW, OH);
  const gm = kg.createLinearGradient(0, 0, OW, OH); gm.addColorStop(0, '#2B3564'); gm.addColorStop(0.55, '#161C38'); gm.addColorStop(1, '#222B52'); kg.fillStyle = gm; kg.fillRect(0, 0, OW, OH);
  if (nyala > 0.01 && isiLayar) { kg.save(); kg.translate(BZ, BZ); if (nyala < 1) { const v = Math.max(0.012, nyala < 0.5 ? 0.012 : (nyala - 0.5) * 2), hz = clamp(nyala * 2); kg.beginPath(); kg.rect(LW / 2 * (1 - hz), LH / 2 * (1 - v), LW * hz, LH * v); kg.clip(); kg.save(); kg.translate(0, LH / 2 * (1 - v)); kg.scale(1, v); isiLayar(kg, LW, LH); kg.restore(); kg.fillStyle = `rgba(255,255,255,${(1 - nyala) * 0.9})`; kg.fillRect(0, 0, LW, LH); } else isiLayar(kg, LW, LH); kg.restore(); }
  if (wajah > 0.01) { if (nyala > 0.5) { kg.fillStyle = `rgba(20,28,70,${0.6 * wajah})`; kg.fillRect(0, 0, OW, OH); } kg.save(); kg.translate(OW / 2 + o.yaw * 14, OH / 2 - 2 + 40 * clamp(label ? labelK : 0) + o.pit * 14); kg.scale(0.92, 0.92); kg.rotate(o.nr * 0.012); wajahLayar(kg, o, { a: wajah, t, pipiKembung: kembung }); kg.restore(); }
  if (label && labelK > 0.02) pil(kg, label, OW / 2, 70, { ukuran: 56, k: labelK });
  kg.globalAlpha = 0.10; kg.fillStyle = '#fff'; kg.beginPath(); kg.moveTo(120 - th * 120, 0); kg.lineTo(250 - th * 120, 0); kg.lineTo(90 - th * 120, OH); kg.lineTo(-40 - th * 120, OH); kg.closePath(); kg.fill(); kg.globalAlpha = 1; kg.restore(); ellipse(kg, OW / 2, OH - 14, 5, 5); kg.fillStyle = nyala > 0.5 ? '#39E27D' : '#FF4D4D'; kg.fill(); kg.restore();
  // --- susun
  g.save(); g.translate(x + dorong, y); g.scale(s, s); const dasar = h / 2 + dudukan;
  // kaki TV
  ellipse(g, 0, dasar - 5, 92, 15); garis(g, 12, '#fff'); g.fillStyle = '#2A3150'; g.fill(); garis(g, 4); g.beginPath(); g.moveTo(-17, h / 2 - 34); g.lineTo(17, h / 2 - 34); g.lineTo(23, dasar - 8); g.lineTo(-23, dasar - 8); g.closePath(); g.fillStyle = '#3B4570'; g.fill(); garis(g, 4);
  g.translate(0, dasar - 8); g.rotate((o.nr * 0.35 + o.cr + o.hr) * PI / 180); g.scale(1 + q * 0.07, 1 - q * 0.09); g.translate(o.hx, -(dasar - 8) + o.hy + o.napas * 0.7);
  const X = (u) => { const p = 1 / (1 + 0.24 * u * sin(th)); return [u * w / 2 * cos(th) * p, p]; }, [xa, pa] = X(-1), [xb, pb] = X(1);
  if (nyala > 0.5) pendar(g, 0, 0, 330, '#FFFFFF', 0.28);
  // tebal samping
  { const sisi = th > 0 ? [xa, pa, -1] : [xb, pb, 1], d = 34 * Math.abs(sin(th)) + 5, [px, pp, dr] = sisi; g.beginPath(); g.moveTo(px, -h / 2 * pp + 8); g.lineTo(px + dr * d, -h / 2 * pp * 0.93 + 12); g.lineTo(px + dr * d, h / 2 * pp * 0.93 - 12); g.lineTo(px, h / 2 * pp - 8); g.closePath(); garis(g, 14, '#fff'); g.fillStyle = '#1B2240'; g.fill(); garis(g, 4.5); }
  const tepi = () => { g.beginPath(); g.moveTo(xa + 12, -h / 2 * pa + 1); g.lineTo(xb - 12, -h / 2 * pb + 1); g.quadraticCurveTo(xb, -h / 2 * pb, xb, -h / 2 * pb + 14); g.lineTo(xb, h / 2 * pb - 14); g.quadraticCurveTo(xb, h / 2 * pb, xb - 12, h / 2 * pb - 1); g.lineTo(xa + 12, h / 2 * pa - 1); g.quadraticCurveTo(xa, h / 2 * pa, xa, h / 2 * pa - 14); g.lineTo(xa, -h / 2 * pa + 14); g.quadraticCurveTo(xa, -h / 2 * pa, xa + 12, -h / 2 * pa + 1); g.closePath(); }; tepi(); garis(g, 13, '#fff');
  g.save(); tepi(); g.clip(); if (Math.abs(th) < 0.012) g.drawImage(kanvas, -w / 2, -h / 2, w, h); else { const n = 76; for (let i = 0; i < n; i++) { const [a] = X(-1 + 2 * i / n), [b] = X(-1 + 2 * (i + 1) / n), [, p] = X(-1 + (2 * i + 1) / n); g.drawImage(kanvas, i * OW / n, 0, OW / n, OH, a - 0.25, -h / 2 * p, b - a + 0.7, h * p); } } g.restore(); tepi(); garis(g, 4.5);
  // lengan sarung tangan putih
  if (lengan > 0.02) for (const [sd, ux] of [['L', -1], ['R', 1]]) {
    const [sx, sp] = ux < 0 ? [xa, pa] : [xb, pb], S = [sx - ux * 6, 30 * sp], H = [lerp(S[0] + ux * 8, o[sd + 'x'], lengan), lerp(S[1] + 10, o[sd + 'y'], lengan)], dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy) || 1, b = o[sd + 'b'] * 46 * lengan, E = [(S[0] + H[0]) / 2 - dy / d * b * -ux * -1, (S[1] + H[1]) / 2 + dx / d * b * -ux * -1];
    const L = () => { g.beginPath(); g.moveTo(...S); g.quadraticCurveTo(lerp((S[0] + H[0]) / 2, E[0], 1.7), lerp((S[1] + H[1]) / 2, E[1], 1.7), ...H); }; L(); garis(g, 21, '#fff'); L(); garis(g, 12); L(); garis(g, 5, '#5C689A'); const an = Math.atan2(H[1] - lerp((S[1] + H[1]) / 2, E[1], 1.7), H[0] - lerp((S[0] + H[0]) / 2, E[0], 1.7)); tangan(g, H[0], H[1], an + o[sd + 'w'] * PI / 180 * ux, o[sd + 's'], SARUNG_TANGAN, { j: o[sd + 'j'], s: 1.25 * lerp(0.4, 1, lengan), sisi: cos(an) < 0 ? -1 : 1 });
  }
  g.restore(); return { kiri: x + dorong + xa * s, kanan: x + dorong + xb * s, atas: y - h / 2 * s, bawah: y + h / 2 * s };
}
/** Pose lengan TV (satuan TV, pusat layar 0,0; x dicerminkan untuk kiri). */
export const POSE_TV = {
  santai: { L: [188, 96, 0.3, 0, -1, 'santai'], R: [188, 96, 0.3, 0, -1, 'santai'] },
  sedekap: { L: [-58, 92, -1, -14, 1, 'datar'], R: [-70, 104, -1, -14, 1, 'datar'] },
  pinggang: { L: [178, 100, -1.5, 40, -1, 'kepal'], R: [178, 100, -1.5, 40, -1, 'kepal'] },
  dadah: { L: [188, 96, 0.3, 0, -1, 'santai'], R: [226, -76, 0.7, 0, 1, 'buka'] },
  sorak: { L: [220, -104, 0.7, 0, 1, 'buka'], R: [220, -104, 0.7, 0, 1, 'buka'] },
  tepuk: { L: [188, 96, 0.3, 0, -1, 'santai'], R: [26, -58, -1.2, -20, 1, 'datar'] },
  stop: { L: [188, 96, 0.3, 0, -1, 'santai'], R: [236, 0, 0.3, -70, 1, 'buka'] },
};
