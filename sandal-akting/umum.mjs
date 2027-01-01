// Alat bersama: timeline narasi, gerak bibir, gambar 3D per frame, sprite, kamera, label, transisi sandal, subtitle.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { loadImage } from '../template/node_modules/@napi-rs/canvas/index.js';
import * as K from '../template/lib/core.mjs';
import { aktor, gambarMaskot, langkah } from '../template/lib/maskot3.mjs';
import { buatUcap } from '../template/lib/bibir.mjs';
import { drawChicken, chickenBubble } from '../template/lib/chicken.mjs';
import { buildChunks, drawSubtitles } from '../template/lib/overlays.mjs';
import { SC, cue } from './model3d/bidikan.mjs';
const { W, H, INK, clamp, lerp, ramp, smooth, easeOut, easeIn, easeOutBack, easeInOut, ellipse, rrect, ink, font, textW, strokeText } = K;
const here = path.dirname(fileURLToPath(import.meta.url)), B = path.join(here, 'build');
export { SC, cue, aktor, gambarMaskot, langkah };
export const TL = JSON.parse(fs.readFileSync(path.join(B, 'timeline.json'))), T_END = TL.total;
/** Gerak bibir & ketukan tubuh dari waktu tiap bunyi narasi (audio/fonem.json, dibuat selaras.py). */
export const ucap = buatUcap(JSON.parse(fs.readFileSync(path.join(here, 'audio/fonem.json'))));

/** Tokoh: kunci = [[t,pose,ekspresi,{}]...] (harus konstanta). bicara:true → bibir ikut narasi. */
export function orang(g, t, kunci, o) { const A = aktor(t, kunci, { ucap: o.bicara ? ucap(t) : null, acak: o.acak ?? 0, energi: o.energi ?? 0 }); if (o.jalan !== undefined) langkah(A, o.jalan, { arah: 1, panjang: o.panjang || 30, k: o.kJalan ?? 1 }); o.ubah && o.ubah(A); return gambarMaskot(g, A, { t, belakang: o.jalan !== undefined && (o.kJalan ?? 1) > .5 && A.GR < .5 ? ['R'] : undefined, ...o }); }
/** Waktu isyarat: tangan mulai bergerak sedikit sebelum kata n diucapkan supaya sampai tepat di suku kata yang ditekan. */
export const saat = (sc, w, n = 0, d = -.2) => cue(sc, w, n) + d;
/** Meja kerja di depan maskot (maskot tampak setengah badan, bibir & tangan jelas). */
export function meja(g, y = 1398, c = ['#F7C98B', '#E29A55', '#B8713A']) { g.save(); g.fillStyle = c[1]; g.fillRect(-60, y + 30, W + 120, H); g.fillStyle = c[0]; g.fillRect(-60, y, W + 120, 34); g.strokeStyle = c[2]; g.globalAlpha = .45; g.lineWidth = 5; for (let i = 0; i < 6; i++) { const q = y + 92 + i * 78; g.beginPath(); g.moveTo(-60, q); g.bezierCurveTo(300, q - 18, 640, q + 22, W + 60, q - 4); g.stroke(); } g.globalAlpha = 1; g.fillStyle = INK; g.fillRect(-60, y - 4, W + 120, 8); g.fillRect(-60, y + 31, W + 120, 5); g.restore(); }
export const ayam = (g, t, o) => drawChicken(g, { t, blink: ((t + 1.3) % 3.1) < .12, ...o }); export { chickenBubble as balon };
/** Kunci sandal menggantung di paruh ayam: talinya terjepit, batangnya ke bawah. w = lebar sprite, ayun = radian. */
export const gigitKunci = (w, ayun = 0) => (g) => { g.rotate(ayun - 1.95); g.drawImage(SPR.kunci, -w * .955, -w * .7, w, w); };

// ---------- 3D & sprite ----------
let F3 = null, T3 = null; const adaF = (f) => path.join(B, '3d', String(f).padStart(5, '0'));
export async function siap3D(f) { F3 = T3 = null; const q = adaF(f); if (fs.existsSync(q + '.webp')) { F3 = await loadImage(fs.readFileSync(q + '.webp')); T3 = JSON.parse(fs.readFileSync(q + '.json')); } }
let P3 = { x: 0, y: 60, s: 1 };
/** Tempel gambar 3D frame ini. */
export function foto(g, { x = 0, y = 60, s = 1, alpha = 1, bayang = null } = {}) { P3 = { x, y, s }; if (!F3) return false; g.save(); g.globalAlpha *= alpha; if (bayang) { g.shadowColor = bayang; g.shadowBlur = 0; g.shadowOffsetX = 12; g.shadowOffsetY = 16; } g.drawImage(F3, x, y, 1080 * s, 1400 * s); g.restore(); return true; }
/** Titik jangkar 3D → koordinat layar. */
export const titik = (n, dx = 0, dy = 0) => T3?.[n] ? [P3.x + T3[n][0] * P3.s + dx, P3.y + T3[n][1] * P3.s + dy] : [-999, -999];
export const SPR = {}; export async function muatSprit() { const d = path.join(B, 'sprit'); for (const f of fs.readdirSync(d)) SPR[f.slice(0, -4)] = await loadImage(fs.readFileSync(path.join(d, f))); }
export function spr(g, n, x, y, w, { rot = 0, flip = false, alpha = 1, k = 1, ky = 1 } = {}) { const im = SPR[n]; if (!im) throw new Error('sprit ' + n); if (k <= .01 || alpha <= .01) return; g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.rotate(rot); g.scale(flip ? -k : k, k * ky); g.drawImage(im, -w / 2, -w / 2, w, w); g.restore(); }
/** Benda di tangan maskot, tetap tegak. */
export const pegang = (n, w, dx = 0, dy = 0, rot = 0) => (h, a) => { h.save(); h.translate(12, 0); h.rotate(-a + rot); h.drawImage(SPR[n], -w / 2 + dx, -w / 2 + dy, w, w); h.restore(); };

// ---------- kamera & gerak ----------
export function kamera(g, x, y, z, fn, rot = 0) { g.save(); g.translate(540, 760); g.rotate(rot); g.scale(z, z); g.translate(-x, -y); fn(); g.restore(); }
export function campur(t, K_) { if (t <= K_[0][0]) return K_[0].slice(1); for (let i = 1; i < K_.length; i++) if (t <= K_[i][0]) { const k = easeInOut(ramp(t, K_[i - 1][0], K_[i][0])); return K_[i].slice(1).map((v, j) => lerp(K_[i - 1][j + 1], v, k)); } return K_[K_.length - 1].slice(1); }
export const kurva = (t, K_) => campur(t, K_)[0];
export const goyang = (t, t0, a = 18, d = .45) => { const k = 1 - ramp(t, t0, t0 + d); return t < t0 || k <= 0 ? [0, 0] : [Math.sin(t * 90) * a * k, Math.cos(t * 77) * a * k]; };
/** Satu bidikan dengan hentakan zoom masuk; berhenti menggambar di luar [t0,t1). */
export function bidik(g, t, t0, t1, fn, { z = 1.08, d = .36, guncang = null, a = 16 } = {}) { if (t < t0 || t >= t1) return; const s = lerp(z, 1, easeOut(ramp(t, t0, t0 + d))); g.save(); g.translate(540, 760); g.scale(s, s); g.translate(-540, -760); if (guncang !== null && t >= guncang && t < guncang + .8) { const q = 1 + a / 480 * (1 - smooth(ramp(t, guncang + .35, guncang + .8))); g.translate(540, 960); g.scale(q, q); g.translate(-540, -960); g.translate(...goyang(t, guncang, a)); } fn(); g.restore(); }
export const muncul = (t, t0, t1 = 1e9, s = 2.1) => easeOutBack(ramp(t, t0, t0 + .32), s) * (1 - smooth(ramp(t, t1, t1 + .16)));

// ---------- grafis ----------
export const label = (g, t, txt, x, y, o = {}) => { const k = muncul(t, o.t0 ?? 0, o.t1); if (k > .02) K.chip(g, txt, x, y, { padX: 20, padY: 8, ...o, scale: k * (o.scale || 1) }); };
export function besar(g, t, txt, x, y, size, { t0 = 0, t1 = 1e9, fill = '#fff', stroke = INK, rot = 0, lw } = {}) { const k = muncul(t, t0, t1, 2.4); if (k <= .02) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); strokeText(g, txt, 0, 0, { size, fill, stroke, lw }); g.restore(); }
/** Label dengan garis penunjuk ke titik p. sub = baris kecil. */
export function tunjuk(g, t, txt, lx, ly, p, { t0 = 0, t1 = 1e9, size = 42, bg = '#fff', fg = INK, sub = null, titikWarna = '#FFD23F' } = {}) {
  const k = muncul(t, t0, t1), q = smooth(ramp(t, t0, t0 + .25)) * (1 - smooth(ramp(t, t1, t1 + .16))); if (k <= .02) return; const [px, py] = p, x = lerp(lx, px, q), y = lerp(ly, py, q);
  g.save(); g.lineCap = 'round'; g.beginPath(); g.moveTo(lx, ly); g.lineTo(x, y); g.strokeStyle = '#fff'; g.lineWidth = 13; g.stroke(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); ellipse(g, x, y, 11, 11); ink(g, titikWarna, 5); g.restore();
  const w = Math.max(textW(g, txt, size), sub ? textW(g, sub, size * .66) : 0) + 44, h = size * 1.3 + (sub ? size * .8 : 0) + 8; g.save(); g.translate(lx, ly); g.scale(k, k); g.fillStyle = 'rgba(40,20,10,.22)'; rrect(g, -w / 2 + 5, -h / 2 + 8, w, h, 20); g.fill(); rrect(g, -w / 2, -h / 2, w, h, 20); ink(g, bg, 6); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; g.font = font(size); g.fillText(txt, 0, (sub ? -size * .36 : 0) + size * .06); if (sub) { g.font = font(size * .66, 'Baloo2Semi'); g.fillText(sub, 0, size * .48); } g.restore();
}
export function kilau(g, t, x, y, r = 60, n = 5, c = '#FFF6C9') { const R = K.rng(Math.round(x + y) + 3); for (let i = 0; i < n; i++) { const a = R() * 6.28, d = r * (.5 + R() * .7), k = Math.abs(Math.sin(t * (2.4 + R() * 2) + R() * 6)), q = 12 + R() * 17; g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); g.scale(k, k); g.beginPath(); for (let j = 0; j < 8; j++) { const b = j * Math.PI / 4, l = j % 2 ? q * .46 : q * 1.5; g.lineTo(Math.cos(b) * l, Math.sin(b) * l); } g.closePath(); ink(g, c, 4); g.restore(); } }
export function debu(g, x, y, k, r = 120, n = 9, c = '#fff') { if (k <= 0 || k >= 1) return; const R = K.rng(23); g.save(); for (let i = 0; i < n; i++) { const a = i / n * 6.28 + R(), d = r * easeOut(k) * (.6 + R() * .5), q = (20 + R() * 28) * (1 - k * k) * Math.min(1.7, r / 120); ellipse(g, x + Math.cos(a) * d, y + Math.sin(a) * d * .75, q, q); ink(g, c, 4); } g.restore(); }
export function bintang(g, t, x, y, r, k = 1) { for (let i = 0; i < 5; i++) { const a = t * 5 + i * 1.257; K.burst(g, x + Math.cos(a) * r, y + Math.sin(a) * r * .32, 19 * k, { points: 5, inner: .48, fill: '#FFD23F', lw: 4, rot: t * 4 }); } }
export function garisGerak(g, t, x, y, n = 7, { panjang = 240, arah = 0, jarak = 46, c = 'rgba(255,255,255,.9)', w = 9 } = {}) { g.save(); g.translate(x, y); g.rotate(arah); g.strokeStyle = c; g.lineCap = 'round'; const R = K.rng(5); for (let i = 0; i < n; i++) { const p = (t * 3.4 + R()) % 1, yy = (i - (n - 1) / 2) * jarak; g.lineWidth = w * (1 - p * .6); g.globalAlpha = Math.sin(p * Math.PI); g.beginPath(); g.moveTo(-p * panjang * 1.6, yy); g.lineTo(-p * panjang * 1.6 - panjang * .5, yy); g.stroke(); } g.restore(); }
/** Rumus: _x subskrip, [..] warna. */
export function rumus(g, txt, x, y, size, { color = INK, hi = '#E63946' } = {}) { const T = []; let i = 0, c = color; while (i < txt.length) { if (txt[i] === '[') { c = hi; i++; continue; } if (txt[i] === ']') { c = color; i++; continue; } if (txt[i] === '_') { T.push([txt[i + 1], 1, c]); i += 2; continue; } let j = i; while (j < txt.length && !'_[]'.includes(txt[j])) j++; T.push([txt.slice(i, j), 0, c]); i = j; } const w = T.map(([s, q]) => textW(g, s, q ? size * .58 : size)), tot = w.reduce((a, b) => a + b, 0); let px = x - tot / 2; g.save(); g.textBaseline = 'middle'; g.textAlign = 'left'; T.forEach(([s, q, col], k) => { g.font = font(q ? size * .58 : size); g.fillStyle = col; g.fillText(s, px, y + size * .06 + (q ? size * .24 : 0)); px += w[k]; }); g.restore(); }
export function kartu(g, t, x, y, w, rows, { t0, t1 = 1e9, bg = '#FFFDF2', pad = 20, judul = null, warna = '#2F9BE8', rot = -.012 } = {}) { const k = muncul(t, t0, t1); if (k <= .01) return; const h = rows.reduce((a, r) => a + r.size * 1.22, 0) + pad * 2; g.save(); g.translate(x, y); g.scale(k, k); g.rotate(rot); g.fillStyle = 'rgba(40,20,10,.22)'; rrect(g, -w / 2 + 8, -h / 2 + 12, w, h, 26); g.fill(); rrect(g, -w / 2, -h / 2, w, h, 26); ink(g, bg, 7); let yy = -h / 2 + pad; for (const r of rows) { yy += r.size * .61; const q = r.t === undefined ? 1 : easeOutBack(ramp(t, r.t, r.t + .28)); if (q > .02) { g.save(); g.translate(0, yy); g.scale(q, q); rumus(g, r.txt, 0, 0, r.size, { color: r.color || INK, hi: r.hi }); g.restore(); } yy += r.size * .61; } if (judul) { const tw = textW(g, judul, 34) + 40; g.save(); g.translate(w / 2 - tw / 2 - 18, -h / 2 - 4); g.rotate(.02); rrect(g, -tw / 2, -27, tw, 54, 14); ink(g, warna, 6); g.font = font(34); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(judul, 0, 3); g.restore(); } g.restore(); }

// ---------- transisi: sandal raksasa melangkah menyapu layar ----------
const WARNA = ['#FFC93C', '#FF7A59', '#2FC6A0', '#8C6BF2', '#38B6F1', '#FF6FA5']; const SPT = ['biru', 'hijau', 'pink', 'jingga', 'ungu', 'kuning'];
export function sapuSandal(g, t, tb, i, d = .27) { const u = ramp(t, tb - d, tb + d); if (u <= 0 || u >= 1) return; const v = lerp(u, smooth(u), .5), xF = lerp(-460, W * 2 + 460, v), xB = xF - W - 40, c = WARNA[i % 6]; const tepi = (x, s) => { for (let j = 0; j <= 12; j++) { const y = j / 12 * (H + 80) - 40; g.quadraticCurveTo(x + (j % 2 ? 46 : -46) * s, y - 80, x, y); } };
  g.save(); g.beginPath(); g.moveTo(xB, -40); g.lineTo(xF, -40); tepi(xF, 1); g.lineTo(xB, H + 40); g.closePath(); ink(g, c, 10); g.save(); g.clip(); g.globalAlpha = .28; g.strokeStyle = '#fff'; g.lineWidth = 46; for (let j = -4; j < 22; j++) { g.beginPath(); g.moveTo(xB + j * 150, -50); g.lineTo(xB + j * 150 - 420, H + 50); g.stroke(); } g.restore();
  spr(g, SPT[i % 6] + '_atas', xF - 120, 640 - Math.abs(Math.sin(v * 9)) * 60, 1060, { rot: 1.5 + Math.sin(v * 9) * .1 }); spr(g, SPT[i % 6] + '_atas', xF - 420, 1330 - Math.abs(Math.cos(v * 9)) * 60, 1060, { rot: 1.64 + Math.cos(v * 9) * .1, flip: true }); g.restore(); }
/** Jejak sandal kecil di bawah layar = penanda durasi. */
export function jejak(g, t) { const y = 1556, x0 = 70, x1 = 1010, n = 30, p = t / T_END * n; g.save(); for (let i = 0; i < Math.floor(p); i++) { const x = lerp(x0, x1, i / n); g.save(); g.translate(x, y + (i % 2 ? 13 : -13)); g.fillStyle = 'rgba(36,24,20,.3)'; rrect(g, -12, -6, 24, 12, 6); g.fill(); g.restore(); } const i = Math.floor(p), q = smooth(ramp(p - i, .1, .75)); for (const j of [0, 1]) { const a = i - 1 + j, f = j === 0 ? q * 2 : 0, x = lerp(x0, x1, (a + f) / n), yy = y + (((a % 2) + 2) % 2 ? 15 : -15); spr(g, 'pink_atas', x, yy - Math.sin(q * Math.PI) * (j === 0 ? 20 : 0), 84, { rot: Math.PI / 2, flip: !!(((a % 2) + 2) % 2) }); } g.restore(); }

// ---------- subtitle ----------
const GANTI = [['s2', 'lima belas ribu,', 'Rp15.000,'], ['s2', 'dua ratus ribu.', 'Rp200.000.'], ['s5', 'empat puluh newton,', '40 newton,'], ['s6', 'nol koma enam newton,', '0,6 newton,'], ['s6', 'delapan newton.', '8 newton.'], ['s7', 'enam belas', '16'], ['s9', 'shallallahu alaihi wasallam', 'ﷺ']];
const KUNCI = new Set('pura-pura putus hilang keikhlasan kiri budi lele pelacak pelacaknya akting pemiliknya listrik kunci mata topi stainless panjang pentol bor nyambung jari menahan sobek copot berhenti inersia plung selokan magnet utara selatan tarik-menarik klik aman tiruan kulkas empat rahasia pola tolak-menolak jidat saku kamu ketinggalan iman follow santri fisika sepuluh 16 mental mengenal pencipta'.split(' ')); const kn = (w) => w.toLowerCase().replace(/[^a-z0-9-]/g, '');
const words = []; for (let i = 0; i < TL.words.length;) { let hit = null; for (const [sc, seq, rep] of GANTI) { const S = seq.split(' '); if (TL.words[i].sc === sc && S.every((x, j) => TL.words[i + j]?.w === x)) { hit = [S.length, rep]; break; } } if (hit) { const R = hit[1].split(' '), a = TL.words[i], b = TL.words[i + hit[0] - 1], d = (b.e - a.s) / R.length; R.forEach((w, j) => words.push({ sc: a.sc, w, s: a.s + d * j, e: a.s + d * (j + 1), k: /\d/.test(w) })); i += hit[0]; } else { const w = TL.words[i]; words.push({ ...w, k: KUNCI.has(kn(w.w)) && !(w.sc === 's3' && kn(w.w) === 'kita') }); i++; } }
const chunks = buildChunks(words.filter(w => w.sc !== 's9' || w.s < cue('s9', 'Rasulullah') - .05), { maxWords: 3, maxWidth: 880, size: 74, putus: (w) => w.sc === 's10' && w.w === 'mengenal' });
export const subtitle = (g, t) => drawSubtitles(g, chunks, t, { y: 1440, size: 74 });
export function handle(g, a = 1) { g.save(); g.globalAlpha *= a; strokeText(g, '@santrifisika', 540, 1352, { size: 32, lw: 8, shadow: false }); g.restore(); }
export * from '../template/lib/core.mjs';
