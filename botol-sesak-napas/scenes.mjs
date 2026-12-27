// Perakit adegan: render.mjs memanggil init() lalu drawFrame(g, t) untuk setiap frame.
import * as U from './umum.mjs';
import { loadBrand } from '../template/lib/overlays.mjs';
import { stripJalan } from '../template/lib/motor.mjs';
import * as T from './adegan/tokoh.mjs';
const S = {}; for (const f of ['a', 'b', 'c']) { try { Object.assign(S, await import(`./adegan/${f}.mjs`)); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; } }
export const T_END = U.T_END;
export async function init() { await loadBrand(); await S.muatFoto(); }
const TANPA_STRIP = new Set(['s12', 's13']); const tHidup = U.cue('s11', 'Selamat');
export function drawFrame(g, t) {
  g.save(); g.fillStyle = '#fff'; g.fillRect(0, 0, U.W, U.H);
  const sc = U.TL.scenes.find(s => t >= s.start && t < s.stop) || U.TL.scenes[U.TL.scenes.length - 1];
  if (t < 0.85) S.sampul(g, t); else if (S[sc.id]) { g.save(); S[sc.id](g, t); g.restore(); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  // strip bawah: santri kecil mendorong motornya menuju masjid, lalu naik motor setelah berhasil
  if (t >= 0.85 && !TANPA_STRIP.has(sc.id)) stripJalan(g, t, t / U.SC.s12.start, (g2, x, y, k) => { if (t < U.cue('s0', 'mogok') || t > tHidup) T.naik(g2, t, { x, y, s: 0.33 * k, jalan: t * 400, hop: Math.abs(Math.sin(t * 12)) * 3, expr: 'excited' }); else T.dorong(g2, t, { x: x + 40, y, s: 0.33 * k, off: t * 120, ayam: true }); });
  if (t >= 0.85 && sc.id !== 's13') U.handle(g, 0.95);
  if (!(sc.id === 's12' && t > U.cue('s12', 'Barangsiapa') - 0.2) && t > 0.9) U.subtitle(g, t);
  U.TL.scenes.slice(1).forEach((s, i) => U.letus(g, t, s.start, i));
  g.restore();
}
export const thumbnail = (g) => S.sampul(g, 0.4, { still: true });
