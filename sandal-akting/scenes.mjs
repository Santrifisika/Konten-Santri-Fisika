// Perakit adegan: render.mjs memanggil init(), siapkan(t), lalu drawFrame(g, t) untuk setiap frame.
import * as U from './umum.mjs'; import { loadBrand, watermark } from '../template/lib/overlays.mjs';
const S = {}; for (const f of ['a', 'b', 'c']) { try { Object.assign(S, await import(`./adegan/${f}.mjs`)); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; } }
export const T_END = U.T_END; const COVER = 2.3;
export async function init() { await loadBrand(); await U.muatSprit(); }
export const siapkan = (t) => U.siap3D(Math.round(t * 30));
export function drawFrame(g, t) {
  g.save(); g.fillStyle = '#fff'; g.fillRect(0, 0, U.W, U.H); const i = Math.max(0, U.TL.scenes.findIndex(s => t >= s.start && t < s.stop)), sc = t >= T_END ? U.TL.scenes.at(-1) : U.TL.scenes[i];
  if (S[sc.id]) { g.save(); S[sc.id](g, t); g.restore(); } g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  if (t >= COVER) { U.jejak(g, t); U.subtitle(g, t); }
  if (sc.id !== 's10') watermark(g, 1, { pos: 'tengah' }); U.TL.scenes.slice(1).forEach((s, j) => U.sapuSandal(g, t, s.start, j)); g.restore();
}
export async function thumbnail(g) { await siapkan(0); S.sampul(g, 0, { diam: true }); watermark(g, 1, { pos: 'tengah' }); }
