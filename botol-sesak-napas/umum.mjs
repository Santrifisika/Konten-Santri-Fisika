// Alat bersama semua adegan: timeline narasi, gerak mulut, kamera, transisi gelembung, rumus, subtitle.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import * as K from '../template/lib/core.mjs';
import { drawMascot } from '../template/lib/mascot.mjs';
import { drawChicken, chickenBubble } from '../template/lib/chicken.mjs';
import { buildChunks, drawSubtitles } from '../template/lib/overlays.mjs';
const { W, H, INK, clamp, lerp, ramp, smooth, easeOut, easeOutBack, easeInOut, ellipse, rrect, ink, font, textW, strokeText } = K;
const here = path.dirname(fileURLToPath(import.meta.url));
export const TL = JSON.parse(fs.readFileSync(path.join(here, 'build', 'timeline.json')));
const ENV = JSON.parse(fs.readFileSync(path.join(here, 'build', 'env.json')));
export const SC = Object.fromEntries(TL.scenes.map(s => [s.id, s]));
export const T_END = TL.total;
const norm = (w) => w.toLowerCase().replace(/[^a-z0-9-]/g, '');
/** Waktu mulai kata ke-n di adegan. */
export function cue(sc, word, nth = 0) { const L = TL.words.filter(w => w.sc === sc && norm(w.w) === norm(word)); if (!L[nth]) throw new Error(`cue ${sc}:${word}#${nth} tak ada`); return L[nth].s; }
export const mouth = (t) => { const v = ENV[Math.round(t * 60)] ?? 0; return v < 0.12 ? 0 : clamp(v); };
const blinkAt = (t, ph = 0) => ((t + ph) % 3.1) < 0.12;

export const PAL = {
  jingga: { shirt: '#FF8A34', shirtD: '#D9641A', shirtL: '#FFB57A', cuff: '#FFC79A', sarung: '#2FA08A', sarungD: '#1F7565', plaid: '#7ED9C6', plaidL: '#C8F5EA' },
  hijau: { shirt: '#2EB872', shirtD: '#1F8A54', shirtL: '#7FE0AE', cuff: '#9CEBC2', peci: '#FFFFFF', peciL: '#EEF3F7', sarung: '#3B5BA9', sarungD: '#2A4481', plaid: '#89A6E8', plaidL: '#C8D7FA' },
  pink: { shirt: '#FF6FA5', shirtD: '#D94B82', shirtL: '#FFA9C9', cuff: '#FFC4DA', sarung: '#6B4BB0', sarungD: '#4E3587', plaid: '#A88BE6', plaidL: '#D7C8FA' },
  kuning: { shirt: '#FFC93C', shirtD: '#DFA118', shirtL: '#FFE28C', cuff: '#FFEBAE', sarung: '#2F7F9E', sarungD: '#205C73', plaid: '#7FC6E0', plaidL: '#C6EAF6' },
  ungu: { shirt: '#9B5DE5', shirtD: '#7740BC', shirtL: '#C39BF5', cuff: '#D6BBFA', sarung: '#B04A3A', sarungD: '#833226', plaid: '#E0897B', plaidL: '#F5C3BA' },
};
/** Santri Fisika (atau santri lain dengan pal). talk → bibir mengikuti narasi. */
export function santri(g, t, o) { return drawMascot(g, { t: t + (o.ph || 0), blink: blinkAt(t, o.ph || 0), mouth: o.talk ? mouth(t) : (o.mouth || 0), expr: 'happy', pose: 'idle', s: 1, ...o }); }
export const ayam = (g, t, o) => drawChicken(g, { t, blink: blinkAt(t, 1.3), ...o });
export { chickenBubble as balon };

/** Kamera: titik (x,y) dunia ditaruh di tengah layar kerja (540,760) dengan pembesaran z. */
export function kamera(g, x, y, z, fn, rot = 0) { g.save(); g.translate(540, 760); g.rotate(rot); g.scale(z, z); g.translate(-x, -y); fn(); g.restore(); }
export function campur(t, keys) { // keys: [[t,x,y,z],...] interpolasi halus
  if (t <= keys[0][0]) return keys[0].slice(1);
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const k = easeInOut(ramp(t, keys[i - 1][0], keys[i][0])); return keys[i].slice(1).map((v, j) => lerp(keys[i - 1][j + 1], v, k)); }
  return keys[keys.length - 1].slice(1);
}
export const kurva = (t, keys) => campur(t, keys)[0];
/** Satu bidikan: masuk dengan hentakan zoom kecil. */
export function bidik(g, t, t0, fn, { z = 1.07, d = 0.38, shake = 0 } = {}) {
  const k = easeOut(ramp(t, t0, t0 + d)); const s = lerp(z, 1, k); g.save(); g.translate(540, 760); g.scale(s, s); g.translate(-540, -760); if (shake) g.translate(...goyang(t, shake)); fn(); g.restore();
}
export function goyang(t, t0, a = 18, d = 0.45) { const k = 1 - ramp(t, t0, t0 + d); return t < t0 || k <= 0 ? [0, 0] : [Math.sin(t * 90) * a * k, Math.cos(t * 77) * a * k]; }

/** Transisi: gelembung raksasa mengembang dari (cx, cy) menutup layar, lalu meletus dari tengah membuka adegan baru. */
const WARNA = ['#FFD23F', '#FF8FC4', '#7FE3FF', '#8DF5B6', '#FFB074', '#B79BFF'];
export function letus(g, t, tb, i, d = 0.26) {
  if (t < tb - d || t > tb + d) return; const R = 1180, cx = 540, cy = 860; const c1 = WARNA[i % 6], c2 = WARNA[(i + 2) % 6];
  g.save(); const bulat = (r, c) => { ellipse(g, cx, cy, r, r); ink(g, c, 12); };
  if (t < tb) { const k = easeInOut(ramp(t, tb - d, tb)); if (k > 0.01) { bulat(R * k, c2); bulat(R * smooth(ramp(k, 0.12, 1)), c1); ellipse(g, cx - R * k * 0.3, cy - R * k * 0.42, 100 * k, 54 * k, -0.7); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill(); } }
  else { const k = easeOut(ramp(t, tb, tb + d)); const lubang = (r, c) => { g.beginPath(); g.rect(-20, -20, W + 40, H + 40); g.arc(cx, cy, Math.max(1, r), 0, Math.PI * 2, true); g.fillStyle = c; g.fill('evenodd'); ellipse(g, cx, cy, Math.max(1, r), Math.max(1, r)); g.strokeStyle = INK; g.lineWidth = 12; g.stroke(); }; lubang(R * k, c1); lubang(R * Math.min(1.05, k * 1.25), c2); }
  g.restore();
}

/** Rumus dengan subskrip: "F_A = ρ·g·V" — karakter setelah _ jadi subskrip, {..} utk lebih dari satu; [..] diwarnai. */
export function rumus(g, txt, x, y, size, { color = INK, hi = '#E63946', align = 'center' } = {}) {
  const toks = []; let i = 0, c = color;
  while (i < txt.length) {
    if (txt[i] === '[') { c = hi; i++; continue; } if (txt[i] === ']') { c = color; i++; continue; }
    if (txt[i] === '_') { let s; if (txt[i + 1] === '{') { const j = txt.indexOf('}', i); s = txt.slice(i + 2, j); i = j + 1; } else { s = txt[i + 1]; i += 2; } toks.push([s, 1, c]); continue; }
    let j = i; while (j < txt.length && !'_[]'.includes(txt[j])) j++; toks.push([txt.slice(i, j), 0, c]); i = j;
  }
  const wd = toks.map(([s, sub]) => textW(g, s, sub ? size * 0.58 : size)); const tot = wd.reduce((a, b) => a + b, 0);
  let px = align === 'center' ? x - tot / 2 : x; g.save(); g.textBaseline = 'middle'; g.textAlign = 'left';
  toks.forEach(([s, sub, col], k) => { g.font = font(sub ? size * 0.58 : size); g.fillStyle = col; g.fillText(s, px, y + size * 0.06 + (sub ? size * 0.24 : 0)); px += wd[k]; }); g.restore(); return tot;
}
/** Kartu rumus: baris-baris muncul berurutan. rows: [{t, txt, size, color}] */
export function kartu(g, t, x, y, w, rows, { t0, t1 = 1e9, bg = '#FFFDF2', pad = 22, title = null, titleBg = '#2F9BE8', rot = -0.012 } = {}) {
  const k = easeOutBack(ramp(t, t0, t0 + 0.35)) * (1 - smooth(ramp(t, t1, t1 + 0.2))); if (k <= 0.01) return;
  const h = rows.reduce((a, r) => a + r.size * 1.22, 0) + pad * 2;
  g.save(); g.translate(x, y); g.scale(k, k); g.rotate(rot);
  g.fillStyle = 'rgba(40,20,10,0.24)'; rrect(g, -w / 2 + 8, -h / 2 + 12, w, h, 26); g.fill(); rrect(g, -w / 2, -h / 2, w, h, 26); ink(g, bg, 7);
  let yy = -h / 2 + pad;
  for (const r of rows) { yy += r.size * 0.61; const q = r.t === undefined ? 1 : easeOutBack(ramp(t, r.t, r.t + 0.3)); if (q > 0.02) { g.save(); g.translate(0, yy); g.scale(q, q); rumus(g, r.txt, 0, 0, r.size, { color: r.color || INK, hi: r.hi }); g.restore(); } yy += r.size * 0.61; }
  if (title) { const tw = textW(g, title, 34) + 40; g.save(); g.translate(-w / 2 + tw / 2 + 18, -h / 2 - 4); g.rotate(-0.03); rrect(g, -tw / 2, -27, tw, 54, 14); ink(g, titleBg, 6); g.font = font(34); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, 0, 3); g.restore(); }
  g.restore();
}
/** Label kecil + garis penunjuk. */
export function tunjuk(g, t, txt, lx, ly, px, py, { t0 = 0, t1 = 1e9, size = 32, bg = '#fff', fg = INK } = {}) {
  const k = easeOutBack(ramp(t, t0, t0 + 0.3)) * (1 - smooth(ramp(t, t1, t1 + 0.2))); if (k <= 0.02) return;
  g.save(); g.globalAlpha *= clamp(k); g.beginPath(); g.moveTo(lx, ly); g.lineTo(lerp(lx, px, k), lerp(ly, py, k)); g.strokeStyle = '#fff'; g.lineWidth = 11; g.lineCap = 'round'; g.stroke(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); ellipse(g, lerp(lx, px, k), lerp(ly, py, k), 8, 8); ink(g, '#FFD23F', 4); g.restore();
  K.chip(g, txt, lx, ly, { size, bg, fg, scale: k, padX: 16, padY: 6 });
}
export const label = (g, t, txt, x, y, o = {}) => { const { t0 = 0, t1 = 1e9 } = o; const k = easeOutBack(ramp(t, t0, t0 + 0.3), 2.2) * (1 - smooth(ramp(t, t1, t1 + 0.18))); if (k > 0.02) K.chip(g, txt, x, y, { ...o, scale: k * (o.scale || 1) }); };
/** Judul besar bertumpuk, muncul memantul. */
export function besar(g, t, txt, x, y, size, { t0 = 0, t1 = 1e9, fill = '#fff', stroke = INK, rot = 0, lw } = {}) { const k = easeOutBack(ramp(t, t0, t0 + 0.32), 2.4) * (1 - smooth(ramp(t, t1, t1 + 0.18))); if (k <= 0.02) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); strokeText(g, txt, 0, 0, { size, fill, stroke, lw }); g.restore(); }

export function stempelSilang(g, x, y, r, k) { if (k <= 0) return; g.save(); g.lineCap = 'round'; for (const [a, b, d] of [[-1, -1, ramp(k, 0, 0.5)], [1, -1, ramp(k, 0.5, 1)]]) { if (d <= 0) continue; g.beginPath(); g.moveTo(x + a * r, y + b * r); g.lineTo(x + a * r - a * 2 * r * d, y + b * r + 2 * r * d); g.strokeStyle = INK; g.lineWidth = r * 0.42; g.stroke(); g.strokeStyle = '#F2383F'; g.lineWidth = r * 0.26; g.stroke(); } g.restore(); }
export function musik(g, t, x, y, n = 4, col = ['#F2545B', '#9B5DE5', '#2FC6A0']) { for (let i = 0; i < n; i++) { const k = (t * 0.7 + i / n) % 1; g.save(); g.globalAlpha *= Math.min(1, (1 - k) * 2.5); g.translate(x + Math.sin(k * 7 + i) * 36 + (i - n / 2) * 40, y - k * 190); g.rotate(Math.sin(t * 4 + i) * 0.25); g.beginPath(); g.moveTo(12, 0); g.lineTo(12, -52); g.quadraticCurveTo(34, -46, 34, -22); g.strokeStyle = INK; g.lineWidth = 15; g.lineCap = 'round'; g.stroke(); g.strokeStyle = col[i % 3]; g.lineWidth = 7; g.stroke(); ellipse(g, 0, 2, 15, 11, -0.3); ink(g, col[i % 3], 5); g.restore(); } }
export function zzz(g, t, x, y, s = 1) { for (let i = 0; i < 3; i++) { const k = (t * 0.5 + i / 3) % 1; g.save(); g.globalAlpha *= Math.sin(k * Math.PI); strokeText(g, 'Z', x + k * 46 * s + Math.sin(k * 6) * 8, y - k * 90 * s, { size: (26 + k * 28) * s, fill: '#fff', lw: 9 * s }); g.restore(); } }

// ---------- subtitle ----------
const GANTI = [ // [adegan, urutan kata, pengganti]; yang lebih panjang didahulukan
  ['s0', 'Lima belas detik,', '15 detik,'], ['s2', 'satu meter persegi.', '1 meter persegi.'], ['s2', 'seratus kilometer!', '100 kilometer!'], ['s2', 'sepuluh ton!', '10 ton!'], ['s2', 'seratus kilopascal.', '100 kilopascal.'], ['s2', 'seratus.', '100.'], ['s2', 'sepuluh senti,', '10 senti,'], ['s2', 'satu.', '1.'], ['s2', 'Satu lawan seratus,', '1 lawan 100,'],
  ['s3', 'seratus juga.', '100 juga.'], ['s3', 'dua puluh senti:', '20 senti:'], ['s3', 'seratus dua lawan seratus.', '102 lawan 100.'], ['s3', 'seratus.', '100.'], ['s3', 'dua.', '2.'], ['s3', 'dua,', '2,'], ['s3', 'sembilan puluh delapan.', '98.'],
  ['s4', 'Empat koma enam detik.', '4,6 detik.'], ['s4', 'delapan detik.', '8 detik.'], ['s4', 'lima belas detik.', '15 detik.'], ['s6', 'seratus dua lawan seratus.', '102 lawan 100.'], ['s6', 'seratus.', '100.'], ['s6', 'dua,', '2,'], ['s7', 'dua meter per detik.', '2 meter per detik.']];
const KUNCI = new Set('mogok selamat pangkat dorong bensin dibalik glug sandalmu sesak napas udara jatuh kartu ton kilometer kilopascal segala bawah atas berat kuat keluar merenggang turun berhenti gelembung pulih challenge diputar sedotan tiga dua satu mulai juara angkot menikung terlempar bolong muncrat ngocor tetap jangan beracun dipencet pencet lepas mengembang terdorong naik modal kelereng persis luber merendam melemah seri nozel lubang mengisap tertutup klik bernapas buang tarik mengembang menang didorong pulang kaleng kuncinya jalan lancar allah air follow santri fisika pencipta'.split(' '));
const kn = (w) => w.toLowerCase().replace(/[^a-z0-9√]/g, '');
const words = []; {
  for (let i = 0; i < TL.words.length;) {
    let hit = null; for (const [sc, seq, rep] of GANTI) { const S = seq.split(' '); if (TL.words[i].sc === sc && S.every((x, j) => TL.words[i + j]?.w === x)) { hit = [S.length, rep]; break; } }
    if (hit) { const R = hit[1].split(' '), a = TL.words[i], b = TL.words[i + hit[0] - 1], d = (b.e - a.s) / R.length; R.forEach((w, j) => words.push({ sc: a.sc, w, s: a.s + d * j, e: a.s + d * (j + 1), k: KUNCI.has(kn(w)) || /^\d/.test(w) })); i += hit[0]; }
    else { const w = TL.words[i]; words.push({ ...w, k: KUNCI.has(kn(w.w)) }); i++; }
  }
}
const chunks = buildChunks(words, { maxWords: 3, maxWidth: 880, size: 74 });
export const Y_SUB = 1428;
export function subtitle(g, t) { drawSubtitles(g, chunks, t, { y: Y_SUB, size: 74 }); }
export function handle(g, a = 1) { g.save(); g.globalAlpha *= a; strokeText(g, '@santrifisika', 540, 1345, { size: 32, lw: 8, shadow: false }); g.restore(); }
export * from '../template/lib/core.mjs';
/** Panah: awal kemunculannya (kepala masih gepeng) dilewati. */
export const arrow = (g, x1, y1, x2, y2, o = {}) => { if ((o.prog ?? 1) > 0.15) K.arrow(g, x1, y1, x2, y2, o); };

/** Palet motor. */
export const MOTOR = { merah: { warna: '#FF5A5F', gelap: '#D13B45', terang: '#FF9A9A' }, biru: { warna: '#38B6F1', gelap: '#1B86DB', terang: '#A5ECFF' } };
/** Angka waktu digital seperti stopwatch. */
export function digital(g, x, y, txt, { size = 74, bg = '#241814', fg = '#8DF5B6', k = 1, rot = 0 } = {}) { if (k <= 0.02) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); const w = Math.max(size * 2.3, textW(g, txt, size) + size * 0.7), h = size * 1.35; g.fillStyle = 'rgba(40,20,10,0.25)'; rrect(g, -w / 2 + 7, -h / 2 + 10, w, h, 22); g.fill(); rrect(g, -w / 2, -h / 2, w, h, 22); ink(g, '#fff', 7); rrect(g, -w / 2 + 11, -h / 2 + 11, w - 22, h - 22, 14); g.fillStyle = bg; g.fill(); g.font = font(size); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; g.fillText(txt, 0, size * 0.07); g.restore(); }
export const koma = (v, d = 1) => v.toFixed(d).replace('.', ',');
