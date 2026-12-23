// Perakit adegan: node render.mjs memanggil init() lalu drawFrame(g, t) untuk setiap frame.
import * as U from './umum.mjs';
import { loadBrand, getLogo } from '../template/lib/overlays.mjs';
import { floorWater } from '../template/lib/air.mjs';
import * as AA from './adegan/a.mjs';
const mods = [AA]; for (const f of ['b', 'c']) { try { mods.push(await import(`./adegan/${f}.mjs`)); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; } }
const S = Object.assign({}, ...mods.map(m => ({ ...m })));
export const T_END = U.T_END;
export async function init() { await loadBrand(); }
const TANPA_BEBEK = new Set(['s0', 's9']);
export function drawFrame(g, t) {
  g.save(); g.fillStyle = '#fff'; g.fillRect(0, 0, U.W, U.H);
  const sc = U.TL.scenes.find(s => t >= s.start && t < s.stop) || U.TL.scenes[U.TL.scenes.length - 1];
  if (t < 0.85) S.sampul(g, t);
  else if (S[sc.id]) { g.save(); S[sc.id](g, t); g.restore(); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  if (t >= 0.85 && !TANPA_BEBEK.has(sc.id)) floorWater(g, t, t / T_END);
  if (t >= 0.85 && !['s10'].includes(sc.id)) U.handle(g, 0.95);
  if (!(sc.id === 's9' && t > U.cue('s9', 'Katakanlah') - 0.2) && t > 0.9) U.subtitle(g, t);
  for (const s of U.TL.scenes.slice(1)) U.sapuAir(g, t, s.start, 0.26);
  g.restore();
}
export const thumbnail = (g) => { S.sampul(g, 0.4, { still: true }); const im = getLogo(); if (im) { U.ellipse(g, 930, 420 - 60, 0.1, 0.1); } };
