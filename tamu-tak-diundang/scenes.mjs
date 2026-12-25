// Perakit adegan: node render.mjs memanggil init() lalu drawFrame(g, t) untuk setiap frame.
import * as U from './umum.mjs';
import { loadBrand, getLogo } from '../template/lib/overlays.mjs';
import * as AA from './adegan/a.mjs';
const mods = [AA]; for (const f of ['b', 'c']) { try { mods.push(await import(`./adegan/${f}.mjs`)); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; } }
const S = Object.assign({}, ...mods.map(m => ({ ...m })));
export const T_END = U.T_END;
export async function init() { await loadBrand(); }
const TANPA_PAWAI = new Set(['s0', 's7']);
// Alas lembut di belakang teks bawah saat rangkaian tampil, supaya kabel dan label tidak bertabrakan dengan narasi.
const RANGKAIAN = [['s1', 'Transistornya', 's1', 'Begitu'], ['s5', 'Selama', 's5', 'Begitu'], ['s5', 'Hambatan', 's5', 'pintu']].map(([a, b, c, d]) => [U.cue(a, b) - 0.1, U.cue(c, d) - 0.12]);
function alas(g, t) {
  for (const [a, b] of RANGKAIAN) { const k = Math.min(1, Math.max(0, (t - a) / 0.15)) * (t < b ? 1 : 0); if (k <= 0) continue; const q = g.createLinearGradient(0, 1310, 0, 1570); q.addColorStop(0, 'rgba(255,254,248,0)'); q.addColorStop(0.25, `rgba(255,254,248,${0.88 * k})`); q.addColorStop(0.75, `rgba(255,254,248,${0.88 * k})`); q.addColorStop(1, 'rgba(255,254,248,0)'); g.fillStyle = q; g.fillRect(0, 1310, U.W, 260); }
}
export function drawFrame(g, t) {
  g.save(); g.fillStyle = '#fff'; g.fillRect(0, 0, U.W, U.H);
  const sc = U.TL.scenes.find(s => t >= s.start && t < s.stop) || U.TL.scenes[U.TL.scenes.length - 1];
  if (t < 0.85) S.sampul(g, t);
  else if (S[sc.id]) { g.save(); S[sc.id](g, t); g.restore(); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  alas(g, t);
  if (t >= 0.85 && !TANPA_PAWAI.has(sc.id)) U.pawai(g, t, t / T_END);
  if (t >= 0.85 && !(sc.id === 's8' && t > U.cue('s8', 'Follow') - 0.2)) U.handle(g, 0.95);
  if (!(sc.id === 's7' && t > U.cue('s7', 'Sesungguhnya') - 0.2) && t > 0.9) U.subtitle(g, t);
  for (const s of U.TL.scenes.slice(1)) U.sapuKilat(g, t, s.start);
  g.restore();
}
export const thumbnail = (g) => S.sampul(g, 0.4, { still: true });
