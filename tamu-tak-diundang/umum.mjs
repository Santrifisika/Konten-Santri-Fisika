// Alat bersama semua adegan: timeline narasi, gerak mulut, kamera, transisi kilat, rumus, papan skor, pawai hewan, subtitle.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import * as K from '../template/lib/core.mjs';
import { drawMascot } from '../template/lib/mascot.mjs';
import { drawChicken, chickenBubble } from '../template/lib/chicken.mjs';
import { buildChunks, drawSubtitles } from '../template/lib/overlays.mjs';
import * as Z from '../template/lib/hewan.mjs';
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

/** Getaran layar tanpa memperlihatkan tepi kosong. */
export function gempa(g, t, t0, a = 30, d = 0.5) { const [x, y] = goyang(t, t0, a, d), z = 1 + a / 420 * (1 - ramp(t, t0, t0 + d)); g.translate(W / 2 + x, H / 2 + y); g.scale(z, z); g.translate(-W / 2, -H / 2); }

/** Transisi: sapuan kilat bergerigi melintasi layar. */
export function sapuKilat(g, t, tb, d = 0.24) {
  if (t < tb - d || t > tb + d) return; const k = ramp(t, tb - d, tb + d), bw = 1500, x0 = lerp(-bw - 420, W + 420, k); const N = 9, z = (i) => (i % 2 ? 150 : 0) + i * -26;
  for (const [off, c] of [[-46, INK], [-34, '#FF8A34'], [22, '#FFFFFF'], [58, '#FFD23F']]) { const o = Math.max(0, off); g.beginPath(); for (let i = 0; i <= N; i++) g[i ? 'lineTo' : 'moveTo'](x0 + bw + 240 + z(i) - off, -40 + i * (H + 80) / N); for (let i = N; i >= 0; i--) g.lineTo(x0 + z(i) + off, -40 + i * (H + 80) / N); g.closePath(); g.fillStyle = c; g.fill(); }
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
const GANTI = [ // [adegan, urutan kata, pengganti]
  ['s1', 'tiga koma tujuh volt,', '3,7 volt,'], ['s1', 'dua ratus tujuh puluh kali', '270 kali'], ['s1', 'seribu volt!', '1.000 volt!'], ['s1', 'dua ribu volt!', '2.000 volt!'], ['s1', 'satu milimeter.', '1 mm.'],
  ['s4', 'Dua ribu voltnya', '2.000 voltnya'], ['s4', 'seratus ohm.', '100 ohm.'], ['s4', 'satu juta ohm,', '1 juta ohm,'], ['s4', 'Dua ribu volt', '2.000 volt'], ['s7', 'dua ribu volt.', '2.000 volt.']];
const KUNCI = new Set('rapi doa mimpi tamu diundang plak kabur kena rakit baterai trafo transistor transistornya resistor dioda kapasitor raindrop sensor hujan giliran sakelar nyala-mati medan induksi lilitan melonjak searah menampung ditumpuk melompati hinggap menyempit terionisasi cetar kecoak sandal terbang cicak ekornya laba-laba lipan berbisa wadah karton ular damkar sarungmu tikus kasur lemari pecimu alat laser ldr basis tidur terputus hambatan bangun relai magnet menutup kucing antre pilih-pilih air ion menghantarkan diputus relai. kumparan lubang muatan pln gorengan allah nyamuk kebersihan didampingi follow santri'.split(' '));
const kn = (w) => w.toLowerCase().replace(/[^a-z0-9-]/g, '');
const words = []; {
  for (let i = 0; i < TL.words.length;) {
    let hit = null; for (const [sc, seq, rep] of GANTI) { const S = seq.split(' '); if (TL.words[i].sc === sc && S.every((x, j) => TL.words[i + j]?.w === x)) { hit = [S.length, rep]; break; } }
    if (hit) { const R = hit[1].split(' '), a = TL.words[i], b = TL.words[i + hit[0] - 1], d = (b.e - a.s) / R.length; R.forEach((w, j) => words.push({ sc: a.sc, w, s: a.s + d * j, e: a.s + d * (j + 1), k: KUNCI.has(kn(w)) || /^\d/.test(w) })); i += hit[0]; }
    else { const w = TL.words[i]; words.push({ ...w, k: KUNCI.has(kn(w.w)) }); i++; }
  }
}
const chunks = buildChunks(words, { maxWords: 3, maxWidth: 860, size: 70 });
export const Y_SUB = 1372; // semua yang penting di atas y 1600: 320 px terbawah tertutup keterangan & tombol saat diposting
export function subtitle(g, t) { drawSubtitles(g, chunks, t, { y: Y_SUB, size: 70 }); }
export function handle(g, a = 1) { g.save(); g.globalAlpha *= a; strokeText(g, '@santrifisika', 540, 1448, { size: 32, lw: 8, shadow: false }); g.restore(); }

// ---------- tangan & lari ----------
/** Gambar santri lalu panggil fn di titik tangan ('R'/'L') pada koordinat dunia. depan=false → benda di belakang tubuh */
export function pegang(g, t, o, tangan, fn) { const h = santri(g, t, o), p = h[tangan] || [0, -200], f = o.flip ? -1 : 1, s = o.s || 1, a = (o.tilt || 0) * Math.PI / 180, bob = Math.sin((t + (o.ph || 0)) * 2.2) * 1.6 + (o.hop || 0); const hx = p[0] ?? p.x, hy = p[1] ?? p.y, rx = hx * Math.cos(a) - hy * Math.sin(a), ry = hx * Math.sin(a) + hy * Math.cos(a); const X = o.x + rx * f * s, Y = o.y + (ry - bob) * s; fn(X, Y, s * f, s); return [X, Y]; }
/** Santri berlari (badan condong, kaki berputar, debu). dir 1 = ke kanan */
export function lari(g, t, o, tangan, fn) { const s = o.s || 1, d = o.dir ?? 1, hop = Math.abs(Math.sin(t * 13)) * 16; for (const p of [0, Math.PI]) { const a = Math.sin(t * 13 + p); g.beginPath(); g.moveTo(o.x + a * 8 * s, o.y - (34 + hop) * s); g.lineTo(o.x + a * 44 * s, o.y - Math.max(0, Math.cos(t * 13 + p)) * 26 * s - 6 * s); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 27 * s; g.stroke(); g.strokeStyle = '#6B3F1F'; g.lineWidth = 19 * s; g.stroke(); } Z.debu(g, o.x - d * 40 * s, o.y, t, { dir: -d, s: s * 0.8 }); return pegang(g, t, { tilt: 9 * d, expr: 'puff', ...o, hop }, tangan || 'R', fn || (() => {})); }
export function sandal(g, x, y, s = 1, rot = 0, col = '#2EC4B6') { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.beginPath(); g.moveTo(-30, 74); g.bezierCurveTo(-44, 20, -40, -70, 0, -78); g.bezierCurveTo(40, -70, 44, 20, 30, 74); g.quadraticCurveTo(0, 92, -30, 74); g.closePath(); ink(g, '#FFF3DA', 7); g.beginPath(); g.moveTo(-34, 14); g.quadraticCurveTo(-8, -14, 0, -48); g.quadraticCurveTo(8, -14, 34, 14); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 22; g.stroke(); g.strokeStyle = col; g.lineWidth = 12; g.stroke(); g.restore(); }

// ---------- papan skor manual vs alat (lelucon berulang) ----------
export function skor(g, t, x, y, kiri, a, kanan, b, { t0 = 0, t1 = 1e9, s = 1, c1 = '#2F9BE8', c2 = '#F2545B', hi = 0 } = {}) {
  const k = easeOutBack(ramp(t, t0, t0 + 0.32), 2) * (1 - smooth(ramp(t, t1, t1 + 0.18))); if (k <= 0.02) return; g.save(); g.translate(x, y); g.scale(k * s, k * s); g.rotate(-0.02); g.fillStyle = 'rgba(40,20,10,0.25)'; rrect(g, -330 + 8, -58 + 12, 660, 116, 30); g.fill();
  rrect(g, -330, -58, 660, 116, 30); g.save(); g.clip(); g.fillStyle = c1; g.fillRect(-330, -58, 330, 116); g.fillStyle = c2; g.fillRect(0, -58, 330, 116); g.restore(); rrect(g, -330, -58, 660, 116, 30); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  const fit = (s0, w) => { let z = 48; while (textW(g, s0, z) > w && z > 24) z -= 2; return z; }; strokeText(g, kiri, -218, 4, { size: fit(kiri, 190), lw: 9, shadow: false }); strokeText(g, kanan, 218, 4, { size: fit(kanan, 190), lw: 9, shadow: false });
  rrect(g, -112, -72, 224, 144, 26); ink(g, '#FFFDF2', 9); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; const z = (v) => String(v).length > 1 ? 66 : 84; g.font = font(z(a)); g.fillText(String(a), -60, 8); g.font = font(z(b)); g.fillText(String(b), 60, 8); g.font = font(44); g.fillText('–', 0, 2); if (hi) { rrect(g, hi < 0 ? -106 : 4, -66, 102, 132, 22); g.lineWidth = 8; g.strokeStyle = '#FFC400'; g.stroke(); } g.restore();
}
/** Pawai hewan = bilah kemajuan video. Letaknya dinaikkan (y 1480–1640) supaya tidak tertutup tombol & keterangan saat diposting. p 0..1 */
export function pawai(g, t, p) {
  const y0 = 1480, y = y0 + 122; g.fillStyle = 'rgba(60,20,0,0.16)'; g.fillRect(0, y0 + 160, W, 14); g.fillStyle = INK; g.fillRect(0, y0, W, 160); g.fillStyle = '#17B6A4'; g.fillRect(0, y0 + 7, W, 146); g.fillStyle = '#FFD23F'; g.fillRect(0, y0 + 7, W, 11); g.fillRect(0, y0 + 142, W, 11);
  g.fillStyle = 'rgba(255,255,255,0.28)'; for (let i = 0; i < 20; i++) { const x = i * 60 - (t * 90) % 60; K.poly(g, [[x, y0 + 96], [x + 18, y0 + 77], [x + 36, y0 + 96], [x + 18, y0 + 115]]); g.fill(); }
  g.save(); g.beginPath(); g.rect(0, y0 - 40, W, 193); g.clip(); const x = lerp(120, 1010, p), s = 0.8; Z.nyamuk(g, x, y - 48 - Math.sin(t * 5) * 9, 0.42 * s, { t }); Z.kecoak(g, x - 124, y, 0.52 * s, { t, lari: 1 }); Z.tikus(g, x - 270, y, 0.5 * s, { t, lari: 1, keju: p > 0.4 }); Z.kucing(g, x - 440, y, 0.5 * s, { t, pose: 'jalan', lari: 1, mulut: 'buka' }); Z.debu(g, x - 506, y, t, { s: 0.5 }); g.restore();
}
/** Teks yang otomatis mengecil agar muat lebar w */
export function pas(g, txt, w, size) { while (textW(g, txt, size) + size * 0.2 > w && size > 20) size -= 2; return size; }
export * from '../template/lib/core.mjs';
