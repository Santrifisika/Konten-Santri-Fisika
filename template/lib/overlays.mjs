// Grafis layar: subtitle kata per kata, header langkah, kartu rumus, stempel, gelembung, watermark.
import { loadImage } from '@napi-rs/canvas';
import path from 'path';
import { INK, W, ASSETS, rrect, ellipse, ink, clamp, lerp, ramp, easeOutBack, easeOut, smooth, font, textW, strokeText, chip, burst } from './core.mjs';

// ---------- subtitle ----------
const clean = (w) => w.replace(/\.\.\.$/, '').replace(/[,.:;]+$/, '');
/** Kelompokkan kata jadi potongan pendek ala TikTok. */
export function buildChunks(words, { maxWords = 3, maxWidth = 900, size = 76, putus = () => false } = {}) { // putus(kata): paksa ganti baris sesudah kata itu
  const chunks = []; let cur = [];
  const flush = () => { if (cur.length) chunks.push(cur); cur = []; };
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const prev = cur[cur.length - 1];
    if (prev && (w.s - prev.e > 0.55)) flush();
    cur.push(w);
    const endPunct = /[.!?:,…]$|\.\.\.$/.test(w.w);
    const width = cur.reduce((a, x) => a + clean(x.w).length * size * 0.62 + 30, 0);
    if (cur.length >= maxWords || endPunct || putus(w) || width > maxWidth) flush();
  }
  flush();
  return chunks.map((c, i) => ({ words: c, s: c[0].s - 0.05, e: Math.min((chunks[i + 1]?.[0].s ?? c[c.length - 1].e + 0.6) - 0.02, c[c.length - 1].e + 0.3) }));
}
/** Gambar subtitle pada waktu t (detik audio asli). */
export function drawSubtitles(g, chunks, t, { y = 1545, size = 76, color = '#fff', kwColor = '#FFC21A' } = {}) {
  const ch = chunks.find(c => t >= c.s && t < c.e);
  if (!ch) return;
  g.save();
  let sz = size;
  const items = ch.words.map(w => ({ ...w, txt: clean(w.w).toUpperCase() }));
  const gap = 34;
  const measure = () => items.reduce((a, it) => a + textW(g, it.txt, sz) + (it.k ? 28 : 0), 0) + gap * (items.length - 1);
  let total = measure();
  while (total > 940 && sz > 44) { sz -= 4; total = measure(); }
  let x = W / 2 - total / 2;
  for (const it of items) {
    const ww = textW(g, it.txt, sz) + (it.k ? 28 : 0);
    const cx = x + ww / 2;
    x += ww + gap;
    if (t < it.s - 0.04) continue;          // kata muncul saat diucapkan
    const k = easeOutBack(ramp(t, it.s - 0.04, it.s + 0.12), 1.1);
    const active = t >= it.s - 0.04 && t <= it.e + 0.05;
    const sc = k * (active ? 1.04 : 1);
    g.save(); g.translate(cx, y); g.scale(sc, sc);
    if (it.k) {
      g.rotate(-0.03);
      const bw = ww + 8, bh = sz * 1.18;
      g.fillStyle = 'rgba(0,0,0,0.3)'; rrect(g, -bw / 2 + 5, -bh / 2 + 8, bw, bh, 16); g.fill();
      rrect(g, -bw / 2, -bh / 2, bw, bh, 16); ink(g, kwColor, 6);
    }
    strokeText(g, it.txt, 0, sz * 0.06, { size: sz, fill: color, lw: sz * 0.2 });
    g.restore();
  }
  g.restore();
}

// ---------- header langkah ----------
export function header(g, t, t0, t1, tag, title, { y = 268, tagColor = '#E63946', bg = '#FFFFFF', fg = INK, size = 56 } = {}) {
  if (t < t0 || t > t1 + 0.3) return;
  const kin = easeOutBack(ramp(t, t0, t0 + 0.4), 1.8);
  const kout = 1 - smooth(ramp(t, t1, t1 + 0.3));
  const k = kin * kout;
  if (k <= 0.01) return;
  g.save(); g.translate(W / 2, y); g.scale(k, k); g.rotate(-0.015);
  const tw = Math.max(textW(g, title, size) + 70, 360);
  const h = size * 1.5;
  g.fillStyle = 'rgba(0,0,0,0.3)'; rrect(g, -tw / 2 + 6, -h / 2 + 10, tw, h, 22); g.fill();
  rrect(g, -tw / 2, -h / 2, tw, h, 22); ink(g, bg, 7);
  g.font = font(size); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, 0, 4);
  if (tag) {
    const tgw = textW(g, tag, 34) + 40;
    g.translate(-tw / 2 + tgw / 2 + 16, -h / 2 - 6); g.rotate(-0.05);
    rrect(g, -tgw / 2, -26, tgw, 52, 14); ink(g, tagColor, 6);
    g.font = font(34); g.fillStyle = '#fff'; g.fillText(tag, 0, 3);
  }
  g.restore();
}

// ---------- rumus dengan akar ----------
/** Tulis "left√(inside)right" dengan tanda akar digambar. Kembalikan lebar. */
export function sqrtFormula(g, x, y, size, left, inside, right = '', { color = INK, align = 'center' } = {}) {
  g.save(); g.font = font(size); g.textBaseline = 'middle';
  const wl = g.measureText(left).width, wi = g.measureText(inside).width, wr = g.measureText(right).width;
  const rad = size * 0.55;
  const total = wl + rad + wi + 10 + wr;
  let x0 = align === 'center' ? x - total / 2 : x;
  g.fillStyle = color; g.textAlign = 'left';
  g.fillText(left, x0, y + size * 0.06); x0 += wl;
  // tanda akar
  const top = y - size * 0.55, bot = y + size * 0.42;
  g.beginPath(); g.moveTo(x0 + 2, y + size * 0.05); g.lineTo(x0 + rad * 0.3, y - size * 0.02); g.lineTo(x0 + rad * 0.62, bot); g.lineTo(x0 + rad, top); g.lineTo(x0 + rad + wi + 8, top);
  g.strokeStyle = color; g.lineWidth = size * 0.07; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke();
  g.fillText(inside, x0 + rad + 4, y + size * 0.08); x0 += rad + wi + 10;
  if (right) g.fillText(right, x0, y + size * 0.06);
  g.restore();
  return total;
}
/** Kartu putih bertinta (papan rumus). */
export function card(g, cx, cy, w, h, k = 1, { bg = '#FFFDF2', rot = -0.02, lw = 7 } = {}) {
  g.translate(cx, cy); g.scale(k, k); g.rotate(rot);
  g.fillStyle = 'rgba(0,0,0,0.3)'; rrect(g, -w / 2 + 8, -h / 2 + 12, w, h, 26); g.fill();
  rrect(g, -w / 2, -h / 2, w, h, 26); ink(g, bg, lw);
}

// ---------- stempel ----------
export function stamp(g, txt, cx, cy, k, { color = '#E63946', size = 92, rot = -0.12 } = {}) {
  if (k <= 0.01) return;
  g.save(); g.translate(cx, cy); g.rotate(rot); const sc = lerp(2.6, 1, easeOut(k)) ; g.scale(sc, sc); g.globalAlpha *= clamp(k * 3);
  const tw = textW(g, txt, size) + 70, h = size * 1.45;
  g.fillStyle = 'rgba(0,0,0,0.25)'; rrect(g, -tw / 2 + 8, -h / 2 + 10, tw, h, 18); g.fill();
  rrect(g, -tw / 2, -h / 2, tw, h, 18); ink(g, '#FFF5F0', 8, color);
  rrect(g, -tw / 2 + 12, -h / 2 + 12, tw - 24, h - 24, 12); g.lineWidth = 4; g.strokeStyle = color; g.stroke();
  g.font = font(size); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(txt, 0, 6);
  g.restore();
}

// ---------- gelembung pikiran ----------
export function thought(g, cx, cy, w, h, k, tailX, tailY, drawInside) {
  if (k <= 0.01) return;
  g.save();
  g.globalAlpha *= clamp(k * 2);
  // ekor bulatan kecil
  for (let i = 0; i < 3; i++) { const f = (i + 1) / 4; const r = 8 + i * 6; ellipse(g, lerp(tailX, cx - w * 0.2, f), lerp(tailY, cy + h / 2, f), r * k, r * k); ink(g, '#fff', 5); }
  g.translate(cx, cy); g.scale(easeOutBack(k), easeOutBack(k));
  g.beginPath();
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
    const p0 = [Math.cos(a0) * w / 2, Math.sin(a0) * h / 2], p1 = [Math.cos(a1) * w / 2, Math.sin(a1) * h / 2];
    const am = (a0 + a1) / 2; const c = [Math.cos(am) * w / 2 * 1.22, Math.sin(am) * h / 2 * 1.22];
    i ? 0 : g.moveTo(p0[0], p0[1]);
    g.quadraticCurveTo(c[0], c[1], p1[0], p1[1]);
  }
  g.closePath(); ink(g, '#fff', 6);
  drawInside && drawInside(g);
  g.restore();
}

// ---------- stopwatch ----------
export function stopwatch(g, cx, cy, r, secs, k = 1) {
  if (k <= 0.01) return;
  g.save(); g.translate(cx, cy); g.scale(k, k);
  rrect(g, -14, -r - 26, 28, 22, 5); ink(g, '#E9A923', 5);
  ellipse(g, 0, 0, r, r); ink(g, '#fff', 7);
  ellipse(g, 0, 0, r - 12, r - 12); g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,0.25)'; g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * (r - 18), Math.sin(a) * (r - 18)); g.lineTo(Math.cos(a) * (r - 8), Math.sin(a) * (r - 8)); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
  const a = -Math.PI / 2 + secs * Math.PI * 2 / 4;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * (r - 22), Math.sin(a) * (r - 22)); g.lineWidth = 7; g.strokeStyle = '#E63946'; g.lineCap = 'round'; g.stroke();
  ellipse(g, 0, 0, 8, 8); g.fillStyle = INK; g.fill();
  g.restore();
}

// ---------- watermark brand ----------
let logoImg = null;
export async function loadBrand() { logoImg = await loadImage(path.join(ASSETS, 'logo-santri-fisika.png')); return logoImg; }
export function getLogo() { return logoImg; }
/** pos 'bawah' = bawah tengah, di bawah subtitle & jejak (dipakai video baru); 'tengah' = atas tengah; 'kiri' = pojok kiri atas (gaya lama). */
export function watermark(g, alpha = 1, { pos = 'kiri', y = { bawah: 1622, tengah: 12 }[pos] ?? 26, d = pos === 'kiri' ? 112 : 104 } = {}) {
  if (!logoImg || alpha <= 0) return;
  g.save(); g.globalAlpha *= alpha; const k = d / 112; g.font = font(38 * k); // lebar kapsul mengikuti lebar teks
  const r = d / 2, tw = g.measureText('@santrifisika').width, lebar = d + 8 * k + tw + 28 * k, x = pos === 'kiri' ? 26 : (W - lebar) / 2;
  rrect(g, x + r, y + 26 * k, lebar - r, 62 * k, 31 * k); g.fillStyle = 'rgba(20,12,8,0.62)'; g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('@santrifisika', x + d + 8 * k, y + 59 * k);
  ellipse(g, x + r, y + r, r, r); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  g.drawImage(logoImg, x - 4 * k, y - 4 * k, d + 8 * k, d + 8 * k);
  g.restore();
}
