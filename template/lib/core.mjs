// Inti template Santri Fisika: font, easing, gaya tinta komik, panah, label.
import { GlobalFonts, createCanvas } from '@napi-rs/canvas';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const fontDir = path.join(here, '..', 'node_modules', '@fontsource');
GlobalFonts.registerFromPath(path.join(fontDir, 'baloo-2/files/baloo-2-latin-800-normal.woff2'), 'Baloo2');
GlobalFonts.registerFromPath(path.join(fontDir, 'baloo-2/files/baloo-2-latin-600-normal.woff2'), 'Baloo2Semi');
GlobalFonts.registerFromPath(path.join(fontDir, 'amiri/files/amiri-arabic-700-normal.woff2'), 'Amiri');
GlobalFonts.registerFromPath(path.join(fontDir, 'amiri-quran/files/amiri-quran-arabic-400-normal.woff2'), 'AmiriQuran');
// simbol Yunani & matematika (cadangan otomatis bila tidak ada di Baloo 2)
GlobalFonts.registerFromPath(path.join(fontDir, 'm-plus-rounded-1c/files/m-plus-rounded-1c-greek-800-normal.woff2'), 'SFYunani');
GlobalFonts.registerFromPath(path.join(fontDir, 'noto-sans-math/files/noto-sans-math-latin-400-normal.woff2'), 'SFMath');

export { createCanvas };
export const W = 1080, H = 1920, FPS = 30;
export const INK = '#241814';
export const ASSETS = path.join(here, '..', 'assets');

// ---------- matematika & easing ----------
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const easeIn = (x) => Math.pow(clamp(x), 3);
export const easeInOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const easeOutBack = (x, s = 1.70158) => { x = clamp(x); const c3 = s + 1; return 1 + c3 * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
export const easeOutElastic = (x) => {
  x = clamp(x); if (x === 0 || x === 1) return x;
  return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI) / 3) + 1;
};
/** 0→1 muncul (pop) mulai t0 selama d detik, lalu (opsional) hilang di t1. */
export function popIn(t, t0, d = 0.35) { return easeOutBack(ramp(t, t0, t0 + d)); }
export function vis(t, t0, t1, fin = 0.25, fout = 0.25) {
  if (t < t0 || t > t1) return 0;
  return Math.min(smooth((t - t0) / fin), smooth((t1 - t) / fout));
}
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
export const wobble = (t, f = 1, a = 1, ph = 0) => Math.sin(t * f * Math.PI * 2 + ph) * a;

// ---------- path helpers ----------
export function rrect(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
  g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
  g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
}
export function ellipse(g, cx, cy, rx, ry, rot = 0) { g.beginPath(); g.ellipse(cx, cy, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); }
export function poly(g, pts, close = true) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); if (close) g.closePath(); }

/** Isi path aktif + garis tinta. */
export function ink(g, fill, lw = 6, stroke = INK) {
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (lw > 0) { g.lineWidth = lw; g.strokeStyle = stroke; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
}
/** Bayangan cel-shading: isi path shadePathFn di dalam clip path aktif. */
export function shadeIn(g, clipFn, shadeFn, color, alpha = 1) {
  g.save(); clipFn(); g.clip(); g.globalAlpha *= alpha; shadeFn(); g.fillStyle = color; g.fill(); g.restore();
}

// halftone ala komik
let _ht = null;
export function halftone(g) {
  if (!_ht) {
    const c = createCanvas(14, 14); const x = c.getContext('2d');
    x.fillStyle = 'rgba(40,20,10,0.55)';
    x.beginPath(); x.arc(3.5, 3.5, 2.1, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.arc(10.5, 10.5, 2.1, 0, Math.PI * 2); x.fill();
    _ht = c;
  }
  return g.createPattern(_ht, 'repeat');
}

// ---------- teks ----------
export function font(px, w = 'Baloo2') { return `${w === 'Baloo2Semi' ? 600 : 800} ${px}px ${w}, SFYunani, SFMath`; }
/** Teks putih tebal bergaris hitam (atau warna lain). */
export function strokeText(g, txt, x, y, { size = 60, fill = '#fff', stroke = INK, lw = null, align = 'center', base = 'middle', family = 'Baloo2', shadow = true } = {}) {
  g.save();
  g.font = font(size, family); g.textAlign = align; g.textBaseline = base;
  g.lineJoin = 'round'; g.miterLimit = 2;
  const L = lw ?? Math.max(4, size * 0.2);
  if (shadow) { g.fillStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = L; g.strokeStyle = 'rgba(0,0,0,0.28)'; g.strokeText(txt, x + size * 0.04, y + size * 0.08); }
  g.lineWidth = L; g.strokeStyle = stroke; g.strokeText(txt, x, y);
  g.fillStyle = fill; g.fillText(txt, x, y);
  g.restore();
}
export function textW(g, txt, size, family = 'Baloo2') { g.save(); g.font = font(size, family); const w = g.measureText(txt).width; g.restore(); return w; }

// ---------- label & kartu ----------
/** Chip label: kotak bulat bergaris tinta. anchor: titik tengah. */
export function chip(g, txt, cx, cy, { size = 40, bg = '#fff', fg = INK, lw = 5, padX = 22, padY = 10, scale = 1, rot = 0, alpha = 1, textStroke = null, family = 'Baloo2' } = {}) {
  if (alpha <= 0 || scale <= 0.001) return;
  g.save(); g.globalAlpha *= alpha; g.translate(cx, cy); g.rotate(rot); g.scale(scale, scale);
  const lines = String(txt).split('\n');
  const tw = Math.max(...lines.map(l => textW(g, l, size, family)));
  const lh = size * 1.05;
  const w = tw + padX * 2, h = lh * lines.length + padY * 2;
  g.fillStyle = 'rgba(0,0,0,0.25)'; rrect(g, -w / 2 + 5, -h / 2 + 7, w, h, 18); g.fill();
  rrect(g, -w / 2, -h / 2, w, h, 18); ink(g, bg, lw);
  g.font = font(size, family); g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => {
    const y = -h / 2 + padY + lh * (i + 0.5) + size * 0.06;
    if (textStroke) { g.lineWidth = size * 0.18; g.strokeStyle = textStroke; g.lineJoin = 'round'; g.strokeText(l, 0, y); }
    g.fillStyle = fg; g.fillText(l, 0, y);
  });
  g.restore();
  return { w: w * scale, h: h * scale };
}

/** Panah tebal bertinta dari (x1,y1) ke (x2,y2). prog 0..1 = animasi tumbuh. */
export function arrow(g, x1, y1, x2, y2, { color = '#FFD23F', width = 22, head = 46, prog = 1, lw = 5, alpha = 1, curve = 0 } = {}) {
  if (prog <= 0 || alpha <= 0) return;
  const p = clamp(prog);
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const ex = x1 + dx * p, ey = y1 + dy * p;
  const a = Math.atan2(dy, dx);
  const L = len * p;
  g.save(); g.globalAlpha *= alpha; g.translate(x1, y1); g.rotate(a);
  const hw = width / 2, hh = head * 0.62, hl = Math.min(head, L * 0.6);
  const bend = curve * L;
  g.beginPath();
  g.moveTo(0, -hw);
  g.quadraticCurveTo((L - hl) / 2, -hw - bend, L - hl, -hw);
  g.lineTo(L - hl, -hh); g.lineTo(L, 0); g.lineTo(L - hl, hh); g.lineTo(L - hl, hw);
  g.quadraticCurveTo((L - hl) / 2, hw - bend, 0, hw);
  g.closePath();
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.save(); g.translate(3, 6); g.fill(); g.restore();
  ink(g, color, lw);
  // kilap
  g.beginPath(); g.moveTo(hw * 0.6, -hw * 0.35); g.lineTo(Math.max(hw, L - hl - 6), -hw * 0.35);
  g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = Math.max(2, width * 0.18); g.lineCap = 'round'; g.stroke();
  g.restore();
}

/** Panah dobel ukur (bracket) vertikal dengan label. */
export function measure(g, x, y1, y2, label, { color = INK, prog = 1, side = 'right', size = 38, bg = '#fff', fg = INK, tick = 18, lw = 5 } = {}) {
  if (prog <= 0) return;
  const yc = (y1 + y2) / 2, half = (y2 - y1) / 2 * clamp(prog);
  const a = yc - half, b = yc + half;
  g.save();
  g.strokeStyle = '#fff'; g.lineWidth = lw + 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, a); g.lineTo(x, b); g.moveTo(x - tick, a); g.lineTo(x + tick, a); g.moveTo(x - tick, b); g.lineTo(x + tick, b); g.stroke();
  g.strokeStyle = color; g.lineWidth = lw;
  g.beginPath(); g.moveTo(x, a); g.lineTo(x, b); g.moveTo(x - tick, a); g.lineTo(x + tick, a); g.moveTo(x - tick, b); g.lineTo(x + tick, b); g.stroke();
  // kepala panah kecil
  for (const [yy, d] of [[a, 1], [b, -1]]) {
    g.beginPath(); g.moveTo(x, yy); g.lineTo(x - 10, yy + 16 * d); g.lineTo(x + 10, yy + 16 * d); g.closePath(); g.fillStyle = color; g.fill();
  }
  g.restore();
  if (label && prog > 0.6) {
    const s = easeOutBack(ramp(prog, 0.6, 1));
    const tw = textW(g, label, size);
    const lx = side === 'right' ? x + 22 + tw / 2 + 22 : x - 22 - tw / 2 - 22;
    chip(g, label, lx, yc, { size, scale: s, bg, fg });
  }
}

/** Ledakan/burst komik bergerigi. */
export function burst(g, cx, cy, r, { points = 14, fill = '#FFD23F', inner = 0.72, rot = 0, lw = 6 } = {}) {
  g.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = rot + i * Math.PI / points;
    const rr = i % 2 ? r * inner : r;
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.closePath(); ink(g, fill, lw);
}

/** Garis kecepatan / aksi. */
export function speedLines(g, cx, cy, r1, r2, n, t, color = 'rgba(255,255,255,0.8)', w = 6) {
  const R = rng(7);
  g.save(); g.strokeStyle = color; g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2; const ph = (t * 2 + R()) % 1;
    const a1 = r1 + (r2 - r1) * ph, a2 = a1 + 40;
    g.lineWidth = w * (1 - ph);
    g.beginPath(); g.moveTo(cx + Math.cos(a) * a1, cy + Math.sin(a) * a1); g.lineTo(cx + Math.cos(a) * a2, cy + Math.sin(a) * a2); g.stroke();
  }
  g.restore();
}
