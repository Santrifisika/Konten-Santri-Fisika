// Render video: node render.mjs still <out.png> <t...> | lembar <out.png> <kolom> <t...> | sampul <out.png> | skema <folder> | part <i> <n> | all [n] | waktu (tulis build/waktu.json untuk mix.py)

import { spawn, execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createCanvas, W, H, FPS } from '../template/lib/core.mjs';
import { init, drawFrame, thumbnail, T_END } from './scenes.mjs';
import { SAMPUL, merek } from './umum.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const BUILD = path.join(here, 'build');
fs.mkdirSync(BUILD, { recursive: true });
export const N_FRAMES = Math.round(T_END * FPS);
const [, , mode, ...args] = process.argv;

await init();
const canvas = createCanvas(W, H);
const g = canvas.getContext('2d');
const frameT = (i) => i / FPS - SAMPUL; // waktu cerita; nilai minus = sampul

if (mode === 'waktu') { const { w } = await import('./gerakan.mjs'); fs.writeFileSync(path.join(BUILD, 'waktu.json'), JSON.stringify({ ...w, sampul: SAMPUL }));
} else if (mode === 'lembar') { // lembar kontak: node render.mjs lembar out.png kolom t1 t2 ...
  const [out, col, ...ts] = args; const n = +col, sw = 432, sh = 768; const cc = createCanvas(sw * n, sh * Math.ceil(ts.length / n)); const x = cc.getContext('2d');
  ts.forEach((v, i) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; drawFrame(g, +v); x.drawImage(canvas, (i % n) * sw, Math.floor(i / n) * sh, sw, sh); x.fillStyle = '#000'; x.font = '26px sans-serif'; x.fillText(v, (i % n) * sw + 8, Math.floor(i / n) * sh + 28); });
  fs.writeFileSync(out, cc.encodeSync('png'));
} else if (mode === 'skema') { // gambar skema utuh tanpa subtitle dan bilah durasi
  const { w } = await import('./gerakan.mjs'); for (const [n, t] of [['inframerah', w.m1b - 0.5], ['arduino-nano', w.m2b - 0.5]]) { g.setTransform(1, 0, 0, 1, 0, 0); drawFrame(g, t, { bersih: true }); merek(g); fs.writeFileSync(path.join(args[0], `skema-${n}.png`), canvas.encodeSync('png')); }
} else if (mode === 'sampul') { thumbnail(g); fs.writeFileSync(args[0], canvas.encodeSync('png'));
} else if (mode === 'still') {
  const [out, ...ts] = args;
  for (const ts_ of ts) {
    const t = parseFloat(ts_);
    const t0 = performance.now();
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    drawFrame(g, t);
    const f = ts.length > 1 ? out.replace('.png', `_${t.toFixed(2)}.png`) : out;
    fs.writeFileSync(f, canvas.encodeSync('png'));
    console.log(f, (performance.now() - t0).toFixed(0) + 'ms');
  }
} else if (mode === 'part') {
  const i = +args[0], n = +args[1];
  const a = Math.floor(N_FRAMES * i / n), b = Math.floor(N_FRAMES * (i + 1) / n);
  const out = path.join(BUILD, `part_${i}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p', '-threads', '1', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = a; f < b; f++) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    drawFrame(g, frameT(f));
    const buf = canvas.data();
    if (!ff.stdin.write(Buffer.from(buf))) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - a) % 150 === 0) console.log(`[part ${i}] ${f - a}/${b - a} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log(`[part ${i}] done ${((Date.now() - t0) / 1000).toFixed(0)}s`);
} else if (mode === 'all') {
  const n = +(args[0] || 4);
  console.log('frames', N_FRAMES, 'durasi', (N_FRAMES / FPS).toFixed(2), 's');
  await Promise.all([...Array(n)].map((_, i) => new Promise((res, rej) => {
    const p = spawn(process.execPath, [fileURLToPath(import.meta.url), 'part', String(i), String(n)], { stdio: 'inherit' });
    p.on('close', c => c === 0 ? res() : rej(new Error('part ' + i + ' gagal')));
  })));
  const list = path.join(BUILD, 'parts.txt');
  fs.writeFileSync(list, [...Array(n)].map((_, i) => `file 'part_${i}.mp4'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', path.join(BUILD, 'video_noaudio.mp4')]);
  console.log('OK video_noaudio.mp4');
}
