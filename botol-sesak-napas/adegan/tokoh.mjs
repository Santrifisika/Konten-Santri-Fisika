// Tokoh & benda yang dipakai di beberapa adegan: santri naik/mendorong motor, sandal kenyang, ember, kartu bebas, kaleng susu, tutup tangki.
import * as U from '../umum.mjs';
import * as M from '../../template/lib/motor.mjs';
import * as B from '../../template/lib/botol.mjs';
import { water, AIR } from '../../template/lib/air.mjs';
const { INK, lerp, ramp, smooth, easeOutBack, ellipse, rrect, poly, ink, font, textW, santri, MOTOR } = U; const { sin, cos, PI } = Math;

/** Santri duduk di atas motor (kaki tertutup badan motor). */
export function naik(g, t, { x, y, s = 1, pal, expr = 'happy', m = MOTOR.merah, mexpr = 'senang', jalan = 0, getar = 0, talk = false, ayam = false, hop = 0, flip = false, noPeci = false, noGlasses = false, pose = 'stang', extra = {} } = {}) {
  const f = flip ? -1 : 1;
  santri(g, t, { x: x - 66 * s * f, y: y - 88 * s - hop, s: s * 1.02, pal, expr, pose, talk, flip, noPeci, noGlasses, ...extra });
  if (ayam) U.ayam(g, t, { x: x - 235 * s * f, y: y - 292 * s - hop, s: 0.95 * s, flip: !flip, eye: 'happy', ...(ayam === true ? {} : ayam) });
  return M.motor(g, x, y - hop, s, { t, ...m, expr: mexpr, jalan, getar, flip });
}
/** Santri mendorong motor dari belakang; ayam ikut menumpang di jok. */
export function dorong(g, t, { x, y, s = 1, off = 0, expr = 'wince', talk = false, ayam = true, m = MOTOR.merah, mexpr = 'tidur' } = {}) {
  const st = Math.abs(sin(off * 0.02)) * 8; M.motor(g, x, y, s, { t, ...m, expr: mexpr, jalan: off });
  if (ayam) U.ayam(g, t, { x: x - 160 * s, y: y - 290 * s, s: 1.15 * s, flip: true, eye: 'happy', headTilt: sin(t * 5) * 6 });
  santri(g, t, { x: x - 470 * s, y: y + 6, s: s * 1.12, pose: 'dorong', expr, talk, tilt: 11, hop: st });
}
/** Sandal jepit berwajah. kenyang 0..1 */
export function sandal(g, x, y, s, t, { kenyang = 0, warna = '#FF8A34' } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); const p = 1 + kenyang * 0.12 + sin(t * 6) * 0.02 * kenyang;
  ellipse(g, 0, 26, 190 * (0.4 + kenyang * 0.8), 30); g.fillStyle = B.BENSIN.mid; if (kenyang > 0.02) { ink(g, B.BENSIN.mid, 6); ellipse(g, -60, 20, 50, 7); g.fillStyle = B.BENSIN.light; g.fill(); }
  g.rotate(-0.1); g.scale(p, 1);
  const sol = (dy) => { g.beginPath(); g.moveTo(-176, -40 + dy); g.bezierCurveTo(-176, -104 + dy, -80, -112 + dy, 0, -96 + dy); g.bezierCurveTo(70, -122 + dy, 190, -112 + dy, 190, -46 + dy); g.bezierCurveTo(190, 14 + dy, 70, 22 + dy, 0, 4 + dy); g.bezierCurveTo(-80, 16 + dy, -176, 10 + dy, -176, -40 + dy); g.closePath(); };
  sol(24); ink(g, '#D9641A', 9); sol(0); ink(g, warna, 8); g.save(); sol(0); g.clip(); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 7; for (let i = -5; i < 6; i++) { g.beginPath(); g.moveTo(i * 40 - 40, 40); g.lineTo(i * 40 + 30, -130); g.stroke(); } g.restore();
  g.lineCap = 'round'; for (const [w, col] of [[34, INK], [20, '#2F9BE8']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(148, -56); g.quadraticCurveTo(90, -196, -4, -98); g.stroke(); g.beginPath(); g.moveTo(148, -56); g.quadraticCurveTo(80, -84, 4, 6); g.stroke(); } ellipse(g, 148, -52, 15, 12); ink(g, '#FFD23F', 5);
  B.wajah(g, -78, -58, 0.7, { expr: kenyang > 0.5 ? 'lega' : 'kaget', t }); g.restore();
}
/** Ember penampung bening. */
export function ember(g, x, y, w, h, level, t, { warna = '#FF5A5F', colors = AIR } = {}) {
  const T = [[x - w / 2, y - h], [x + w / 2, y - h], [x + w * 0.4, y], [x - w * 0.4, y]]; ellipse(g, x, y + 4, w * 0.5, 14); g.fillStyle = 'rgba(40,20,10,0.22)'; g.fill(); g.save(); poly(g, T); g.clip(); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(x - w, y - h, 2 * w, h); if (level > 0.02) water(g, x - w / 2, y - h * level, w, y, t, { amp: 5, bubbles: 5, colors }); g.restore(); poly(g, T); g.lineWidth = 10; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); rrect(g, x - w / 2 - 14, y - h - 14, w + 28, 26, 12); ink(g, warna, 7);
}
/** Kartu putih dengan isi bebas. isi(g) digambar dari titik tengah kartu. */
export function kartuBebas(g, t, x, y, w, h, { t0, t1 = 1e9, title = null, titleBg = '#2F9BE8', bg = '#FFFDF2', rot = -0.012 }, isi) {
  const k = easeOutBack(ramp(t, t0, t0 + 0.35)) * (1 - smooth(ramp(t, t1, t1 + 0.2))); if (k <= 0.01) return;
  g.save(); g.translate(x, y); g.scale(k, k); g.rotate(rot); g.fillStyle = 'rgba(40,20,10,0.24)'; rrect(g, -w / 2 + 8, -h / 2 + 12, w, h, 26); g.fill(); rrect(g, -w / 2, -h / 2, w, h, 26); ink(g, bg, 7); isi(g);
  if (title) { const tw = textW(g, title, 32) + 38; g.save(); g.translate(-w / 2 + tw / 2 + 16, -h / 2 - 4); g.rotate(-0.03); rrect(g, -tw / 2, -26, tw, 52, 14); ink(g, titleBg, 6); g.font = font(32); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, 0, 3); g.restore(); } g.restore();
}
export const teks = (g, s, x, y, size, { fill = INK, align = 'center', fam } = {}) => { g.font = font(size, fam); g.fillStyle = fill; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); };
/** Kaleng susu kental dimiringkan ke kanan: lubang bawah menuang, lubang atas mengisap udara. */
export function kaleng(g, x, y, s, t, { alir = 1, udara = 1 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.save(); g.rotate(0.95); rrect(g, -120, -170, 240, 340, 26); ink(g, '#E9EEF4', 9); g.save(); rrect(g, -114, -164, 228, 328, 22); g.clip(); g.fillStyle = '#FFFDF4'; g.fillRect(-120, -170, 240, 340); g.rotate(-0.95); water(g, -260, -30, 520, 300, t, { amp: 5, bubbles: 3, colors: B.SUSU }); B.molekul(g, 9, [-220, -200, 200, -36], t, { r: 10, v: 0.7 }); g.restore(); rrect(g, -120, -60, 240, 150, 6); g.save(); g.globalAlpha *= 0.94; ink(g, '#38B6F1', 7); g.restore(); g.save(); g.rotate(0); B.wajah(g, 0, 4, 0.9, { expr: 'senang', t }); g.restore(); rrect(g, -128, -186, 256, 28, 10); ink(g, '#C3CDD8', 8); for (const q of [-78, 78]) { ellipse(g, q, -174, 17, 9); g.fillStyle = INK; g.fill(); } g.restore();
  const pt = (a, b) => [a * cos(0.95) - b * sin(0.95), a * sin(0.95) + b * cos(0.95)]; const A = pt(-78, -190), Z = pt(78, -190); g.restore(); return { atas: [x + A[0] * s, y + A[1] * s], bawah: [x + Z[0] * s, y + Z[1] * s] };
}
/** Tutup tangki motor tampak potong dengan lubang napas kecil di tengah. */
export function tutupTangki(g, x, y, s, t, { udara = 1 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); rrect(g, -170, 40, 340, 130, 6); ink(g, '#C3CDD8', 9); g.fillStyle = '#FFFDF4'; g.fillRect(-128, 36, 256, 140); g.fillStyle = INK; g.fillRect(-132, 40, 8, 132); g.fillRect(124, 40, 8, 132);
  g.beginPath(); g.moveTo(-230, 50); g.quadraticCurveTo(-232, -110, -120, -120); g.lineTo(120, -120); g.quadraticCurveTo(232, -110, 230, 50); g.closePath(); ink(g, '#3A3F4A', 10); g.beginPath(); g.moveTo(-190, 0); g.quadraticCurveTo(-186, -78, -110, -84); g.strokeStyle = '#75829A'; g.lineWidth = 14; g.lineCap = 'round'; g.stroke();
  rrect(g, -22, -128, 44, 182, 8); ink(g, '#FFFDF4', 7); if (udara) for (let i = 0; i < 9; i++) { const k = (t * 0.6 + i / 9) % 1; const yy = lerp(-250, 160, k); ellipse(g, sin(i * 2 + t * 2) * (yy < -128 ? 20 + (-128 - yy) * 0.5 : yy > 60 ? 30 : 5), yy, 10, 10); ink(g, B.UDARA, 5); } g.restore();
}
