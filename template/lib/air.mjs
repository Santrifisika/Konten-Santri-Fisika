// Air & perlengkapan kamar mandi: permukaan air, pancuran, keran, botol, tandon, menara, pompa, bebek karet.
import { INK, rrect, ellipse, poly, ink, clamp, lerp, rng, halftone, font, textW } from './core.mjs';

export const AIR = { light: '#A5ECFF', top: '#6FD6FB', mid: '#38B6F1', deep: '#1B86DB', foam: '#FFFFFF' };
const sin = Math.sin, cos = Math.cos, PI = Math.PI;

/** Air di dalam kotak x..x+w, permukaan y, dasar yb. */
export function water(g, x, y, w, yb, t, { amp = 6, alpha = 0.88, bubbles = 6, seed = 3, line = true, colors = AIR } = {}) {
  if (yb - y < 2) return;
  const surf = (px) => y + sin(px * 0.022 + t * 3.1) * amp + sin(px * 0.047 - t * 4.3) * amp * 0.45;
  g.save(); g.globalAlpha *= alpha;
  g.beginPath(); g.moveTo(x, yb); g.lineTo(x, surf(x));
  for (let px = x; px <= x + w; px += 12) g.lineTo(px, surf(px));
  g.lineTo(x + w, surf(x + w)); g.lineTo(x + w, yb); g.closePath();
  const gr = g.createLinearGradient(0, y, 0, yb); gr.addColorStop(0, colors.top); gr.addColorStop(0.35, colors.mid); gr.addColorStop(1, colors.deep);
  g.fillStyle = gr; g.fill();
  g.save(); g.clip();
  const R = rng(seed);
  for (let i = 0; i < bubbles; i++) {
    const bx = x + R() * w, sp = 0.12 + R() * 0.2, ph = (t * sp + R()) % 1, r = 4 + R() * 7;
    const by = lerp(yb, y + 14, ph);
    ellipse(g, bx + sin(t * 2 + i) * 6, by, r, r); g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,255,255,0.75)'; g.stroke();
  }
  // pita cahaya
  g.globalAlpha *= 0.25; g.fillStyle = '#fff';
  for (let i = 0; i < 3; i++) { const lx = x + ((i * 0.37 + 0.12) % 1) * w; poly(g, [[lx, y], [lx + w * 0.07, y], [lx + w * 0.02, yb], [lx - w * 0.06, yb]]); g.fill(); }
  g.restore();
  g.restore();
  if (line) {
    g.beginPath(); for (let px = x; px <= x + w; px += 12) px === x ? g.moveTo(px, surf(px)) : g.lineTo(px, surf(px)); g.lineTo(x + w, surf(x + w));
    g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'butt'; g.stroke();
  }
}

/** Aliran jatuh lurus dari (x,y1) ke y2, tebal w. k = kekuatan 0..1 */
export function stream(g, x, y1, y2, w, t, { k = 1, splash = true, outline = true, colors = AIR } = {}) {
  if (k <= 0.02 || y2 <= y1) return;
  const ww = w * (0.35 + 0.65 * k);
  const edge = (yy, s) => x + s * (ww / 2 + sin(yy * 0.05 - t * 22 + s) * ww * 0.07);
  g.save();
  g.beginPath(); g.moveTo(edge(y1, -1), y1);
  for (let yy = y1; yy <= y2; yy += 14) g.lineTo(edge(yy, -1), yy);
  g.lineTo(edge(y2, -1), y2); g.lineTo(edge(y2, 1), y2);
  for (let yy = y2; yy >= y1; yy -= 14) g.lineTo(edge(yy, 1), yy);
  g.closePath();
  if (outline) { g.lineWidth = 9; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
  const gr = g.createLinearGradient(x - ww / 2, 0, x + ww / 2, 0); gr.addColorStop(0, colors.mid); gr.addColorStop(0.35, colors.light); gr.addColorStop(1, colors.deep);
  g.fillStyle = gr; g.fill(); g.clip();
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = Math.max(2.5, ww * 0.1); g.lineCap = 'round';
  const L = y2 - y1;
  for (let i = 0; i < 5; i++) { const ph = ((t * 2.2 + i * 0.23) % 1); const yy = y1 + ph * L; const xx = x + (((i * 37) % 10) / 10 - 0.45) * ww * 0.8; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, yy + 34 + (i % 3) * 14); g.stroke(); }
  g.restore();
  if (splash) splat(g, x, y2, ww * 1.1, t, 9, colors);
}
/** Cipratan di titik jatuh. */
export function splat(g, x, y, w, t, n = 9, colors = null) {
  const R = rng(11);
  for (let i = 0; i < n; i++) {
    const ph = (t * 2.1 + R()) % 1, a = -PI / 2 + (R() - 0.5) * 2.1, sp = w * (0.9 + R() * 1.3);
    const dx = cos(a) * sp * ph, dy = sin(a) * sp * ph + w * 1.6 * ph * ph, r = (4 + R() * 6) * (1 - ph * 0.6);
    ellipse(g, x + dx, y + dy, r, r); ink(g, colors && colors !== AIR ? colors.light : '#DDF7FF', 2.5);
  }
  for (let i = 0; i < 5; i++) { const xx = x + (i - 2) * w * 0.32; ellipse(g, xx, y + sin(t * 9 + i) * 3, w * 0.2, w * 0.13); g.fillStyle = '#fff'; g.fill(); }
}
export function drop(g, x, y, r, { fill = AIR.mid, lw = 4, rot = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.beginPath(); g.moveTo(0, -r * 1.5); g.bezierCurveTo(r * 0.55, -r * 0.6, r, -r * 0.1, r, r * 0.3); g.arc(0, r * 0.3, r, 0, PI); g.bezierCurveTo(-r, -r * 0.1, -r * 0.55, -r * 0.6, 0, -r * 1.5); g.closePath(); ink(g, fill, lw);
  ellipse(g, -r * 0.35, r * 0.2, r * 0.18, r * 0.34, 0.4); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill();
  g.restore();
}
/** Tetesan yang jatuh berulang. */
export function drip(g, x, y1, y2, t, { r = 10, period = 0.9, ph = 0 } = {}) {
  const k = ((t / period + ph) % 1); if (k < 0.25) drop(g, x, y1 + r * 0.6, r * k / 0.25, { lw: 3 }); else drop(g, x, lerp(y1, y2, Math.pow((k - 0.25) / 0.75, 2)), r, { lw: 3 });
}

/** Pipa mengikuti titik-titik. */
export function pipe(g, pts, w = 34, color = '#E9EEF4', { flow = false, t = 0, dark = '#B9C6D3' } = {}) {
  const path = () => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); };
  g.save(); g.lineJoin = 'round'; g.lineCap = 'butt';
  path(); g.strokeStyle = INK; g.lineWidth = w + 12; g.stroke();
  path(); g.strokeStyle = color; g.lineWidth = w; g.stroke();
  g.save(); g.translate(w * 0.18, w * 0.2); path(); g.strokeStyle = dark; g.globalAlpha *= 0.55; g.lineWidth = w * 0.3; g.stroke(); g.restore();
  g.save(); g.translate(-w * 0.16, -w * 0.18); path(); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = w * 0.16; g.stroke(); g.restore();
  if (flow) { path(); g.strokeStyle = AIR.mid; g.lineWidth = w * 0.42; g.stroke(); g.setLineDash([26, 30]); g.lineDashOffset = -t * 170; g.strokeStyle = '#D9F6FF'; g.lineWidth = w * 0.2; g.lineCap = 'round'; path(); g.stroke(); g.setLineDash([]); }
  g.restore();
}
/** Keran tembok. (x,y) = pangkal di dinding, menghadap kanan (flip → kiri). Ujung keluaran = (x+98s, y+52s). */
export function faucet(g, x, y, s = 1, { flip = false, handle = 0, color = '#CBD6E2', knob = '#F2545B' } = {}) {
  g.save(); g.translate(x, y); g.scale(flip ? -s : s, s);
  rrect(g, -8, -34, 18, 68, 6); ink(g, '#93A4B5', 6);
  g.beginPath(); g.moveTo(8, -18); g.lineTo(76, -18); g.quadraticCurveTo(118, -18, 118, 22); g.lineTo(118, 48); g.lineTo(80, 48); g.lineTo(80, 26); g.quadraticCurveTo(80, 18, 70, 18); g.lineTo(8, 18); g.closePath(); ink(g, color, 6);
  g.beginPath(); g.moveTo(16, -8); g.lineTo(76, -8); g.quadraticCurveTo(104, -8, 107, 18); g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke();
  rrect(g, 34, -42, 20, 26, 3); ink(g, '#93A4B5', 5);
  g.save(); g.translate(44, -46); g.rotate(handle); rrect(g, -34, -14, 68, 18, 9); ink(g, knob, 5); g.restore();
  g.restore();
}
/** Pancuran (shower). (x,y) = kepala. */
export function shower(g, x, y, s, t, k) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(0, -20); g.lineTo(0, -80); g.quadraticCurveTo(0, -120, -44, -120); g.lineTo(-300, -120); g.strokeStyle = INK; g.lineWidth = 28; g.stroke(); g.strokeStyle = '#D5DEE8'; g.lineWidth = 17; g.stroke();
  g.beginPath(); g.moveTo(-24, -30); g.lineTo(24, -30); g.lineTo(70, 12); g.lineTo(-70, 12); g.closePath(); ink(g, '#AEBCCB', 6);
  rrect(g, -76, 8, 152, 18, 8); ink(g, '#DCE5EE', 6);
  if (k > 0.02) {
    const R = rng(5); g.lineCap = 'round';
    for (let i = 0; i < 34 * k; i++) { const ox = (R() - 0.5) * 130, ph = (t * 2.4 + R()) % 1; const yy = 34 + ph * 420; const xx = ox * (1 + ph * 0.7); g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + ox * 0.03, yy + 34); g.strokeStyle = i % 3 ? AIR.mid : '#fff'; g.lineWidth = 7; g.stroke(); }
  }
  g.restore();
}

/** Botol plastik bekas, pusat di (x,y), rebah/tegak sesuai rot. eyes: 'open'|'sleep'|null */
export function bottle(g, x, y, s = 1, { rot = 0, fill = 0, eyes = null, cap = '#F2545B', label = '#FFD23F', guard = false, t = 0, look = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  // sumbu panjang vertikal: tutup di atas
  const body = () => { g.beginPath(); g.moveTo(-14, -112); g.lineTo(14, -112); g.lineTo(14, -96); g.bezierCurveTo(20, -76, 44, -74, 44, -44); g.lineTo(44, 92); g.quadraticCurveTo(44, 108, 28, 108); g.lineTo(-28, 108); g.quadraticCurveTo(-44, 108, -44, 92); g.lineTo(-44, -44); g.bezierCurveTo(-44, -74, -20, -76, -14, -96); g.closePath(); };
  body(); ink(g, 'rgba(214,242,255,0.82)', 6);
  if (fill > 0) { g.save(); body(); g.clip(); g.fillStyle = AIR.mid; g.globalAlpha *= 0.85; g.fillRect(-50, lerp(110, -90, fill), 100, 230); g.restore(); }
  g.save(); body(); g.clip(); g.fillStyle = label; g.fillRect(-46, -22, 92, 74); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(-46, -22, 92, 8); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(-46, 42, 92, 10); g.restore();
  for (const yy of [66, 80]) { g.beginPath(); g.moveTo(-40, yy); g.quadraticCurveTo(0, yy + 8, 40, yy); g.strokeStyle = 'rgba(40,90,130,0.45)'; g.lineWidth = 4; g.stroke(); }
  g.beginPath(); g.moveTo(-32, -40); g.lineTo(-32, 84); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 7; g.lineCap = 'round'; g.stroke();
  body(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  rrect(g, -19, -134, 38, 26, 6); ink(g, cap, 5);
  if (eyes) {
    for (const sx of [-1, 1]) {
      if (eyes === 'sleep') { g.beginPath(); g.arc(sx * 17, 8, 8, 0.2, PI - 0.2); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); }
      else { ellipse(g, sx * 17, 6, 13, 15); ink(g, '#fff', 4.5); ellipse(g, sx * 17 + look * 4, 8, 6, 7.5); g.fillStyle = INK; g.fill(); ellipse(g, sx * 17 + look * 4 + 2, 5, 2.2, 2.2); g.fillStyle = '#fff'; g.fill(); }
    }
    g.beginPath(); g.arc(0, 24, 9, 0.25, PI - 0.25); g.strokeStyle = INK; g.lineWidth = 4.5; g.stroke();
  }
  if (guard) { // topi satpam
    g.beginPath(); g.moveTo(-46, -122); g.quadraticCurveTo(-50, -166, 0, -170); g.quadraticCurveTo(50, -166, 46, -122); g.closePath(); ink(g, '#2F66BC', 6);
    g.beginPath(); g.moveTo(-52, -122); g.quadraticCurveTo(0, -140, 52, -122); g.quadraticCurveTo(62, -108, 48, -106); g.quadraticCurveTo(0, -122, -48, -106); g.quadraticCurveTo(-62, -108, -52, -122); g.closePath(); ink(g, '#1F1E24', 5);
    ellipse(g, 0, -146, 12, 12); ink(g, '#FFD23F', 4);
  }
  g.restore();
}

/** Bebek karet. */
export function duck(g, x, y, s = 1, t = 0, { flip = false } = {}) {
  g.save(); g.translate(x, y + sin(t * 2.6) * 5 * s); g.rotate(sin(t * 2.1) * 0.07); g.scale(flip ? -s : s, s);
  g.beginPath(); g.moveTo(-70, -14); g.quadraticCurveTo(-84, -48, -60, -44); g.quadraticCurveTo(-34, -26, -4, -34); g.lineTo(56, -30); g.quadraticCurveTo(70, 34, 0, 36); g.quadraticCurveTo(-58, 34, -70, -14); g.closePath(); ink(g, '#FFD23F', 6);
  ellipse(g, 30, -56, 34, 32); ink(g, '#FFD23F', 6);
  g.fillStyle = '#FFD23F'; g.fillRect(6, -40, 46, 16);
  g.beginPath(); g.moveTo(58, -62); g.quadraticCurveTo(92, -64, 88, -50); g.quadraticCurveTo(74, -40, 58, -46); g.closePath(); ink(g, '#FF8A34', 5);
  ellipse(g, 40, -64, 6, 7); g.fillStyle = INK; g.fill(); ellipse(g, 42, -67, 2.2, 2.2); g.fillStyle = '#fff'; g.fill();
  g.beginPath(); g.moveTo(-34, -6); g.quadraticCurveTo(-6, 18, 22, -8); g.strokeStyle = '#D99A12'; g.lineWidth = 6; g.lineCap = 'round'; g.stroke();
  g.restore();
}

/** Tandon oranye. (x,y)= tengah-bawah. cut → tampak dalam: bagian depan dipotong, level 0..1. */
export function tandon(g, x, y, w, h, { cut = false, level = 0.5, t = 0, color = '#FF8A34', dark = '#D9641A', brand = true, lid = true, amp = 5, inside = '#FFF1DE', drawInside = null } = {}) {
  const r = w * 0.1, neck = h * 0.12;
  g.save(); g.translate(x, y);
  const body = () => { g.beginPath(); g.moveTo(-w / 2, -r); g.lineTo(-w / 2, -h + neck + r); g.quadraticCurveTo(-w / 2, -h + neck * 0.7, -w * 0.3, -h + neck * 0.25); g.lineTo(-w * 0.17, -h); g.lineTo(w * 0.17, -h); g.lineTo(w * 0.3, -h + neck * 0.25); g.quadraticCurveTo(w / 2, -h + neck * 0.7, w / 2, -h + neck + r); g.lineTo(w / 2, -r); g.quadraticCurveTo(w / 2, 0, w / 2 - r, 0); g.lineTo(-w / 2 + r, 0); g.quadraticCurveTo(-w / 2, 0, -w / 2, -r); g.closePath(); };
  body(); ink(g, color, 8);
  g.save(); body(); g.clip();
  g.fillStyle = dark; g.globalAlpha *= 0.55; g.fillRect(w * 0.26, -h, w * 0.3, h); g.globalAlpha /= 0.55;
  for (let i = 1; i < 6; i++) { const yy = -h + neck + (h - neck) * i / 6; g.fillStyle = 'rgba(120,40,0,0.22)'; g.fillRect(-w / 2, yy, w, h * 0.016); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-w / 2, yy + h * 0.016, w, h * 0.012); }
  g.fillStyle = 'rgba(255,255,255,0.45)'; rrect(g, -w * 0.43, -h * 0.82, w * 0.05, h * 0.66, 8); g.fill();
  g.restore();
  body(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  if (lid) { rrect(g, -w * 0.2, -h - h * 0.05, w * 0.4, h * 0.07, 10); ink(g, dark, 7); }
  if (cut) {
    const ix = -w * 0.42, iy = -h + neck * 0.95, iw = w * 0.84, ih = h - neck * 0.95 - h * 0.05;
    rrect(g, ix, iy, iw, ih, 22); ink(g, inside, 7);
    g.save(); rrect(g, ix, iy, iw, ih, 22); g.clip();
    const top = lerp(iy + ih, iy + ih * 0.06, clamp(level));
    water(g, ix, top, iw, iy + ih, t, { amp, bubbles: 5 });
    drawInside && drawInside(g, { ix, iy, iw, ih, top });
    g.restore();
    rrect(g, ix, iy, iw, ih, 22); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  } else if (brand) {
    rrect(g, -w * 0.26, -h * 0.52, w * 0.52, h * 0.2, 14); ink(g, '#FFF7E8', 5);
    g.font = font(w * 0.105); g.fillStyle = dark; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TANDON', 0, -h * 0.42 + 3);
  }
  g.restore();
}
/** Menara besi penyangga: (x,y) tengah-bawah. */
export function tower(g, x, y, w, h) {
  g.save(); g.lineCap = 'round';
  const L = (a, b, c, d, lw = 20, col = '#7C8FA6') => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.strokeStyle = INK; g.lineWidth = lw + 10; g.stroke(); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); };
  L(x - w * 0.42, y - h * 0.5, x + w * 0.42, y - h * 0.02, 10, '#9FB0C4'); L(x + w * 0.42, y - h * 0.5, x - w * 0.42, y - h * 0.02, 10, '#9FB0C4');
  L(x - w * 0.42, y - h * 0.96, x + w * 0.42, y - h * 0.5, 10, '#9FB0C4'); L(x + w * 0.42, y - h * 0.96, x - w * 0.42, y - h * 0.5, 10, '#9FB0C4');
  L(x - w * 0.42, y - h * 0.5, x + w * 0.42, y - h * 0.5, 12);
  L(x - w * 0.42, y, x - w * 0.42, y - h); L(x + w * 0.42, y, x + w * 0.42, y - h);
  rrect(g, x - w * 0.55, y - h - 20, w * 1.1, 34, 8); ink(g, '#95A7BC', 7);
  g.restore();
}
/** Pompa air listrik. (x,y)= tengah-bawah. */
export function pump(g, x, y, s = 1, { on = false, t = 0, color = '#2F9BE8' } = {}) {
  const sh = on ? sin(t * 70) * 2.4 : 0;
  g.save(); g.translate(x + sh, y); g.scale(s, s);
  rrect(g, -92, -16, 184, 16, 5); ink(g, '#5B6B7C', 6);
  rrect(g, -40, -100, 124, 82, 18); ink(g, color, 7);
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(0,40,90,0.35)'; g.fillRect(-20 + i * 16, -92, 6, 66); }
  g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(-26, -92, 98, 7);
  rrect(g, 78, -88, 22, 58, 6); ink(g, '#1C6FB2', 6);
  ellipse(g, -56, -58, 42, 42); ink(g, '#FF7F50', 7); ellipse(g, -56, -58, 22, 22); ink(g, '#FFD9C7', 5);
  g.save(); g.translate(-56, -58); g.rotate(on ? t * 16 : 0.4); for (let i = 0; i < 4; i++) { g.rotate(PI / 2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(12, -4, 18, 4); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); } g.restore();
  rrect(g, -72, -124, 32, 30, 5); ink(g, '#D5DEE8', 6);
  rrect(g, 6, -118, 40, 22, 6); ink(g, '#38424F', 5); ellipse(g, 26, -107, 6, 6); g.fillStyle = on ? '#4CFF7A' : '#FF5B5B'; g.fill();
  g.restore();
  if (on) { g.save(); g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const k = (t * 2 + i / 3) % 1; g.globalAlpha = 1 - k; g.beginPath(); g.arc(x + 96 * s, y - 60 * s, (20 + k * 60) * s, -0.6, 0.6); g.stroke(); } g.restore(); }
}
/** Ember & gayung */
export function bucket(g, x, y, s, col = '#F2545B', lvl = 0.8) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.arc(0, -96, 66, PI, 0); g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
  ellipse(g, 0, -98, 70, 16); ink(g, '#fff', 6); if (lvl) { ellipse(g, 0, -96, 62, 11); g.fillStyle = AIR.mid; g.fill(); }
  g.beginPath(); g.moveTo(-70, -98); g.quadraticCurveTo(0, -72, 70, -98); g.lineTo(52, -6); g.quadraticCurveTo(0, 10, -52, -6); g.closePath(); ink(g, col, 6);
  g.beginPath(); g.moveTo(-50, -76); g.lineTo(-40, -16); g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 7; g.lineCap = 'round'; g.stroke();
  g.restore();
}
export function gayung(g, x, y, s, { rot = 0, col = '#FF6FA5', full = true } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  rrect(g, 38, -30, 92, 16, 7); ink(g, col, 5);
  if (full) { ellipse(g, 0, -34, 42, 10); g.fillStyle = AIR.mid; g.fill(); }
  g.beginPath(); g.moveTo(-44, -36); g.lineTo(44, -36); g.lineTo(36, 34); g.quadraticCurveTo(0, 44, -36, 34); g.closePath(); ink(g, col, 6);
  g.fillStyle = 'rgba(255,255,255,0.55)'; rrect(g, -32, -24, 9, 46, 4); g.fill();
  g.restore();
}
/** Pita banjir di dasar layar + bebek (posisi bebek = progres video). */
export function floorWater(g, t, prog, { y = 1690, W = 1080, H = 1920 } = {}) {
  water(g, -10, y, W + 20, H + 10, t, { amp: 9, alpha: 0.92, bubbles: 10, seed: 21 });
  duck(g, lerp(110, W - 120, prog), y + 6, 0.85, t);
  g.save(); g.globalAlpha *= 0.55; water(g, -10, y + 34, W + 20, H + 10, t + 5, { amp: 7, alpha: 0.8, bubbles: 0, line: false }); g.restore();
}
