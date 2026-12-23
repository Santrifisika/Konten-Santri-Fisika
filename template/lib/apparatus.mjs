// Alat peraga: akuarium kaca, rangka kayu + papan, botol PET terbalik (dipotong pantatnya),
// tutup, pipa pendek, selang panjang bening, aliran air, semburan Torricelli, gelembung.
import { INK, rrect, ellipse, poly, ink, rng, clamp, lerp, halftone } from './core.mjs';

export const WATER = '#8C74EE', WATER_D = '#6A50D8', WATER_L = '#C9BCFF';
export const WATER_A = 'rgba(140,116,238,0.88)';
export const GLASS = 'rgba(205,236,250,0.22)';

// ---------- akuarium ----------
export function tankBack(g, T) {
  // dinding belakang kaca + permukaan air (lapisan belakang)
  rrect(g, T.x0, T.top, T.x1 - T.x0, T.bottom - T.top, 6);
  g.fillStyle = 'rgba(190,230,245,0.28)'; g.fill();
  g.beginPath(); g.moveTo(T.x0 + 22, T.top + 14); g.lineTo(T.x1 - 22, T.top + 14); g.strokeStyle = 'rgba(80,120,140,0.45)'; g.lineWidth = 3; g.stroke();
}
export function tankFront(g, T, level, t = 0) {
  // air yang tertampung
  if (level < T.bottom - 4) {
    g.save(); rrect(g, T.x0 + 4, T.top, T.x1 - T.x0 - 8, T.bottom - T.top - 4, 4); g.clip();
    g.beginPath(); g.moveTo(T.x0, T.bottom);
    for (let x = T.x0; x <= T.x1; x += 20) g.lineTo(x, level + Math.sin(x * 0.05 + t * 6) * 2.5);
    g.lineTo(T.x1, T.bottom); g.closePath(); g.fillStyle = 'rgba(140,116,238,0.55)'; g.fill();
    g.beginPath(); for (let x = T.x0; x <= T.x1; x += 20) { const y = level + Math.sin(x * 0.05 + t * 6) * 2.5; x === T.x0 ? g.moveTo(x, y) : g.lineTo(x, y); }
    g.strokeStyle = 'rgba(230,220,255,0.9)'; g.lineWidth = 4; g.stroke();
    g.restore();
  }
  // kaca depan
  rrect(g, T.x0, T.top, T.x1 - T.x0, T.bottom - T.top, 6); g.fillStyle = 'rgba(205,236,250,0.12)'; g.fill();
  g.save(); rrect(g, T.x0, T.top, T.x1 - T.x0, T.bottom - T.top, 6); g.clip();
  g.fillStyle = 'rgba(255,255,255,0.45)';
  poly(g, [[T.x0 + 30, T.bottom], [T.x0 + 70, T.bottom], [T.x0 + 170, T.top], [T.x0 + 130, T.top]]); g.fill();
  poly(g, [[T.x0 + 95, T.bottom], [T.x0 + 110, T.bottom], [T.x0 + 210, T.top], [T.x0 + 195, T.top]]); g.fill();
  g.restore();
  // rangka tepi kaca (silikon)
  rrect(g, T.x0, T.top, T.x1 - T.x0, T.bottom - T.top, 6); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(T.x0 + 8, T.top + 6); g.lineTo(T.x0 + 8, T.bottom - 6); g.moveTo(T.x1 - 8, T.top + 6); g.lineTo(T.x1 - 8, T.bottom - 6);
  g.strokeStyle = 'rgba(60,110,130,0.55)'; g.lineWidth = 4; g.stroke();
  g.beginPath(); g.moveTo(T.x0 + 2, T.top + 3); g.lineTo(T.x1 - 2, T.top + 3); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 3; g.stroke();
}

// ---------- rangka kayu ----------
export function framePosts(g, F) {
  for (const px of [F.x0 + 18, F.x1 - 40]) {
    rrect(g, px, F.boardY, 22, F.bottom - F.boardY, 4); ink(g, '#A8723F', 5);
    g.fillStyle = 'rgba(80,40,10,0.35)'; g.fillRect(px + 14, F.boardY + 4, 6, F.bottom - F.boardY - 8);
  }
  rrect(g, F.x0 + 30, F.bottom - 60, F.x1 - F.x0 - 60, 16, 4); ink(g, '#986535', 4);
}
export function frameBoard(g, F) {
  rrect(g, F.x0, F.boardY, F.x1 - F.x0, 24, 4); ink(g, '#B47C45', 5);
  // kertas putih di atas papan (seperti di video)
  g.beginPath(); g.moveTo(F.x0 + 10, F.boardY - 6); g.lineTo(F.x1 - 14, F.boardY - 6); g.lineTo(F.x1 - 4, F.boardY + 2); g.lineTo(F.x0 + 2, F.boardY + 2); g.closePath(); ink(g, '#FBFBF5', 4);
  g.fillStyle = 'rgba(80,40,10,0.35)'; g.fillRect(F.x0 + 4, F.boardY + 16, F.x1 - F.x0 - 8, 6);
}

// ---------- botol terbalik ----------
/** Titik-titik kunci botol terbalik. top = bibir potongan (atas). */
export function bottleGeom(cx, top, w = 100) {
  const hw = w / 2;
  return { cx, top, hw, bodyEnd: top + 140, shoulderEnd: top + 190, neckEnd: top + 228, capEnd: top + 252, neckW: 17 };
}
function bottlePath(g, B) {
  const { cx, top, hw, bodyEnd, shoulderEnd, neckEnd, neckW } = B;
  g.beginPath();
  g.moveTo(cx - hw, top);
  g.lineTo(cx - hw, bodyEnd);
  g.bezierCurveTo(cx - hw, bodyEnd + 30, cx - neckW, shoulderEnd - 22, cx - neckW, shoulderEnd);
  g.lineTo(cx - neckW, neckEnd); g.lineTo(cx + neckW, neckEnd); g.lineTo(cx + neckW, shoulderEnd);
  g.bezierCurveTo(cx + neckW, shoulderEnd - 22, cx + hw, bodyEnd + 30, cx + hw, bodyEnd);
  g.lineTo(cx + hw, top);
  g.closePath();
}
/** Bagian "pantat" botol (kubah petaloid) — ada saat botol masih utuh. */
export function bottleDome(g, B, dx = 0, dy = 0, rot = 0, alpha = 1) {
  const { cx, top, hw } = B;
  g.save(); g.globalAlpha *= alpha; g.translate(cx + dx, top + dy); g.rotate(rot);
  g.beginPath(); g.moveTo(-hw, 6); g.lineTo(-hw, -8);
  g.bezierCurveTo(-hw, -30, -hw * 0.6, -40, -hw * 0.3, -34); g.quadraticCurveTo(0, -46, hw * 0.3, -34);
  g.bezierCurveTo(hw * 0.6, -40, hw, -30, hw, -8); g.lineTo(hw, 6); g.closePath();
  g.fillStyle = 'rgba(215,240,252,0.55)'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  for (const x of [-0.45, 0, 0.45]) { g.beginPath(); g.moveTo(x * hw, -36); g.quadraticCurveTo(x * hw * 1.1, -18, x * hw * 0.9, -4); g.strokeStyle = 'rgba(80,130,160,0.5)'; g.lineWidth = 3; g.stroke(); }
  g.restore();
}
/**
 * Gambar badan botol (di atas papan). surf = y permukaan air (>= top).
 * opts: {closed, cutLine (0..1 garis potong putus-putus), capColor, bubbles:[{x,y,r}], wobble}
 */
export function bottleBody(g, B, surf, t = 0, opts = {}) {
  const { cx, top, hw } = B;
  // isi air
  if (surf < B.neckEnd) {
    g.save(); bottlePath(g, B); g.clip();
    const s = Math.max(surf, top - 50);
    g.beginPath(); g.moveTo(cx - hw - 4, s);
    for (let x = -hw; x <= hw; x += 10) g.lineTo(cx + x, s + Math.sin(x * 0.12 + t * 7) * (opts.wobble ?? 1.5));
    g.lineTo(cx + hw + 4, B.neckEnd + 10); g.lineTo(cx - hw - 4, B.neckEnd + 10); g.closePath();
    g.fillStyle = WATER_A; g.fill();
    g.fillStyle = 'rgba(80,50,190,0.35)'; g.fillRect(cx + hw * 0.35, s, hw, B.neckEnd - s + 10);
    // permukaan (elips)
    if (s > top - 2) { ellipse(g, cx, s, hw - 3, 6); g.fillStyle = 'rgba(215,205,255,0.9)'; g.fill(); }
    g.restore();
  }
  // gelembung di dalam
  for (const b of opts.bubbles || []) bubble(g, b.x, b.y, b.r);
  // kaca botol
  bottlePath(g, B); g.fillStyle = 'rgba(215,240,252,0.18)'; g.fill();
  g.save(); bottlePath(g, B); g.clip();
  g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(cx - hw + 10, top, 9, B.bodyEnd - top + 20);
  g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(cx - hw + 25, top, 4, B.bodyEnd - top);
  for (let y = top + 30; y < B.bodyEnd; y += 36) { g.beginPath(); g.moveTo(cx - hw, y); g.quadraticCurveTo(cx, y + 7, cx + hw, y); g.strokeStyle = 'rgba(90,140,170,0.35)'; g.lineWidth = 2.5; g.stroke(); }
  g.restore();
  bottlePath(g, B); g.lineWidth = 5; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  // bibir potongan
  if (!opts.closed) { ellipse(g, cx, top, hw, 7); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
  if (opts.cutLine > 0) {
    g.save(); g.setLineDash([10, 8]); g.lineDashOffset = -t * 40;
    g.beginPath(); g.moveTo(cx - hw - 10, top); g.lineTo(cx - hw - 10 + (hw * 2 + 20) * opts.cutLine, top);
    g.strokeStyle = '#E63946'; g.lineWidth = 5; g.stroke(); g.restore();
  }
}
/** Tutup botol + jalan keluar air. outlet: 'hole' | 'nozzle' | 'hose'. Kembalikan titik keluar air. */
export function bottleCap(g, B, capColor = '#F4F4F0') {
  const { cx, neckEnd, capEnd } = B;
  rrect(g, cx - 22, neckEnd - 2, 44, capEnd - neckEnd + 2, 5); ink(g, capColor, 5);
  for (let x = cx - 16; x <= cx + 16; x += 8) { g.beginPath(); g.moveTo(x, neckEnd + 4); g.lineTo(x, capEnd - 4); g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 2.5; g.stroke(); }
  return [cx, capEnd];
}
export function nozzle(g, x, y0, len = 32) {
  rrect(g, x - 7, y0 - 4, 14, len + 4, 4); ink(g, 'rgba(235,248,255,0.9)', 4);
  return [x, y0 + len];
}

// ---------- selang ----------
/**
 * Selang bening dari (x, y0) ke (x, y1). fill: daftar rentang [a,b] (y) yang berisi air.
 * prog: 0..1 panjang selang yang sudah terpasang (animasi).
 */
export function hose(g, x, y0, y1, { fill = [], prog = 1, sway = 0, t = 0, hole = null, tape = 0, holeGlow = 0 } = {}) {
  const yEnd = lerp(y0, y1, clamp(prog));
  const X = (y) => x + Math.sin((y - y0) / (y1 - y0 + 1) * Math.PI) * sway;
  const path = () => { g.beginPath(); g.moveTo(X(y0), y0); for (let y = y0; y <= yEnd; y += 12) g.lineTo(X(y), y); g.lineTo(X(yEnd), yEnd); };
  g.lineCap = 'butt'; g.lineJoin = 'round';
  path(); g.strokeStyle = INK; g.lineWidth = 22; g.stroke();
  path(); g.strokeStyle = 'rgba(232,246,255,0.95)'; g.lineWidth = 13; g.stroke();
  // air di dalam selang
  for (const [a, b] of fill) {
    const aa = Math.max(a, y0), bb = Math.min(b, yEnd);
    if (bb <= aa) continue;
    g.beginPath(); g.moveTo(X(aa), aa); for (let y = aa; y <= bb; y += 10) g.lineTo(X(y), y); g.lineTo(X(bb), bb);
    g.strokeStyle = WATER; g.lineWidth = 9; g.stroke();
  }
  // kilap
  g.beginPath(); g.moveTo(X(y0) - 3, y0 + 6); for (let y = y0 + 6; y <= yEnd - 6; y += 12) g.lineTo(X(y) - 3, y);
  g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 2.5; g.stroke();
  // mulut selang
  rrect(g, X(yEnd) - 12, yEnd - 3, 24, 7, 3); ink(g, 'rgba(232,246,255,1)', 4);
  if (hole != null) {
    if (holeGlow > 0) { ellipse(g, X(hole) + 10, hole, 16 + holeGlow * 6, 16 + holeGlow * 6); g.fillStyle = `rgba(255,80,80,${0.35 * holeGlow})`; g.fill(); }
    ellipse(g, X(hole) + 8, hole, 4, 5); g.fillStyle = INK; g.fill();
  }
  if (tape > 0) {
    g.save(); g.translate(X(hole) + 2, hole); g.rotate(-0.15); g.scale(tape, tape);
    rrect(g, -22, -14, 44, 28, 3); ink(g, '#C9C2B4', 4);
    for (let i = -18; i < 22; i += 7) { g.beginPath(); g.moveTo(i, -14); g.lineTo(i + 2, 14); g.strokeStyle = 'rgba(120,110,100,0.4)'; g.lineWidth = 2; g.stroke(); }
    g.restore();
  }
  return [X(yEnd), yEnd];
}

// ---------- aliran air ----------
/** Aliran jatuh dari (x,y0) ke y1; v0 (px/s) kecepatan awal; lebar menyempit (kontinuitas). */
export function stream(g, x, y0, y1, { v0 = 300, w0 = 9, t = 0, alpha = 1, gpx = 2500 } = {}) {
  if (y1 <= y0 || alpha <= 0) return;
  g.save(); g.globalAlpha *= alpha;
  const pts = [];
  for (let y = y0; y <= y1; y += 8) {
    const v = Math.sqrt(v0 * v0 + 2 * gpx * (y - y0));
    const w = Math.max(2.2, w0 * Math.sqrt(v0 / v));
    const wob = Math.sin(y * 0.09 - t * 22) * 1.2 * ((y - y0) / 300);
    pts.push([x + wob, y, w]);
  }
  g.beginPath();
  pts.forEach((p, i) => i ? g.lineTo(p[0] - p[2] / 2, p[1]) : g.moveTo(p[0] - p[2] / 2, p[1]));
  for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0] + pts[i][2] / 2, pts[i][1]);
  g.closePath(); g.fillStyle = WATER; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(36,24,20,0.8)'; g.stroke();
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0] - p[2] * 0.15, p[1]) : g.moveTo(p[0] - p[2] * 0.15, p[1]));
  g.strokeStyle = 'rgba(230,225,255,0.85)'; g.lineWidth = 1.8; g.stroke();
  // percikan
  splash(g, x, y1, t, Math.min(1.4, v0 / 500 + 0.5));
  g.restore();
}
export function splash(g, x, y, t, k = 1) {
  const R = rng(17);
  for (let i = 0; i < 7; i++) {
    const ph = (t * 3 + R()) % 1; const dir = (R() - 0.5) * 2;
    const px = x + dir * 40 * ph * k, py = y - (Math.sin(ph * Math.PI) * 26 * k);
    ellipse(g, px, py, 3.5 * (1 - ph) + 1, 3.5 * (1 - ph) + 1); g.fillStyle = WATER_L; g.fill();
  }
  ellipse(g, x, y + 2, 18 * k, 5); g.strokeStyle = 'rgba(240,235,255,0.9)'; g.lineWidth = 3; g.stroke();
}
export function drop(g, x, y, r = 8) {
  g.beginPath(); g.moveTo(x, y - r * 1.8); g.quadraticCurveTo(x + r, y - r * 0.2, x + r * 0.9, y + r * 0.2);
  g.arc(x, y + r * 0.2, r * 0.9, 0, Math.PI); g.quadraticCurveTo(x - r, y - r * 0.2, x, y - r * 1.8); g.closePath();
  ink(g, WATER, 3);
  ellipse(g, x - r * 0.35, y, r * 0.22, r * 0.35); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fill();
}
export function bubble(g, x, y, r) {
  ellipse(g, x, y, r, r); g.fillStyle = 'rgba(240,250,255,0.55)'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = 'rgba(36,24,20,0.85)'; g.stroke();
  ellipse(g, x - r * 0.35, y - r * 0.35, r * 0.25, r * 0.25); g.fillStyle = '#fff'; g.fill();
}

/**
 * Semburan Torricelli dari lubang (hx,hy) ke kanan. Lintasan fisika: y = x² / (4d),
 * d = kedalaman lubang di bawah permukaan (px). Berhenti di yLand.
 */
export function jet(g, hx, hy, d, yLand, t = 0, { w = 7, alpha = 1, glow = 0 } = {}) {
  if (d <= 0.5 || alpha <= 0) return null;
  g.save(); g.globalAlpha *= alpha;
  const pts = [];
  for (let x = 0; ; x += 6) {
    const y = x * x / (4 * d);
    pts.push([hx + x, hy + y]);
    if (hy + y > yLand) break;
  }
  if (glow > 0) {
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
    g.strokeStyle = `rgba(255,214,63,${0.6 * glow})`; g.lineWidth = w + 22; g.lineCap = 'round'; g.stroke();
  }
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
  g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = w + 5; g.stroke();
  g.strokeStyle = WATER; g.lineWidth = w; g.stroke();
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1] - w * 0.2) : g.moveTo(p[0], p[1] - w * 0.2));
  g.strokeStyle = 'rgba(230,225,255,0.8)'; g.lineWidth = 1.6; g.stroke();
  const end = pts[pts.length - 1];
  splash(g, end[0], yLand, t, 0.6);
  g.restore();
  return end;
}

/** Botol tegak tiga lubang (tutup dibuka) untuk demo Torricelli. holes: daftar y lubang. */
export function bottle3(g, cx, bottom, surf, holes, t = 0, w = 84) {
  const hw = w / 2, top = bottom - 250;
  const path = () => {
    g.beginPath(); g.moveTo(cx - 15, top); g.lineTo(cx - 15, top + 30);
    g.bezierCurveTo(cx - 15, top + 52, cx - hw, top + 60, cx - hw, top + 90);
    g.lineTo(cx - hw, bottom - 14); g.quadraticCurveTo(cx - hw, bottom, cx - hw + 14, bottom);
    g.lineTo(cx + hw - 14, bottom); g.quadraticCurveTo(cx + hw, bottom, cx + hw, bottom - 14);
    g.lineTo(cx + hw, top + 90); g.bezierCurveTo(cx + hw, top + 60, cx + 15, top + 52, cx + 15, top + 30); g.lineTo(cx + 15, top); g.closePath();
  };
  g.save(); path(); g.clip();
  g.beginPath(); g.moveTo(cx - hw - 2, surf); for (let x = -hw; x <= hw; x += 8) g.lineTo(cx + x, surf + Math.sin(x * 0.15 + t * 7) * 1.5);
  g.lineTo(cx + hw + 2, bottom + 2); g.lineTo(cx - hw - 2, bottom + 2); g.closePath(); g.fillStyle = WATER_A; g.fill();
  g.fillStyle = 'rgba(80,50,190,0.35)'; g.fillRect(cx + hw * 0.35, surf, hw, bottom - surf);
  ellipse(g, cx, surf, hw - 3, 5); g.fillStyle = 'rgba(215,205,255,0.9)'; g.fill();
  g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(cx - hw + 8, top + 80, 8, bottom - top - 100);
  g.restore();
  path(); g.fillStyle = 'rgba(215,240,252,0.18)'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  // label botol
  rrect(g, cx - hw, top + 110, w, 34, 2); g.fillStyle = 'rgba(70,170,120,0.85)'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
  // ulir leher
  rrect(g, cx - 18, top - 6, 36, 12, 3); ink(g, 'rgba(225,245,255,0.9)', 4);
  for (const hy of holes) { ellipse(g, cx + hw - 1, hy, 4, 5); g.fillStyle = INK; g.fill(); }
  return { top, hw };
}

/** Awan "puff" kartun untuk transisi ganti properti. */
export function puff(g, x, y, k, s = 1) {
  if (k <= 0 || k >= 1) return;
  const R = rng(23);
  g.save(); g.globalAlpha = 1 - Math.pow(k, 2);
  for (let i = 0; i < 9; i++) {
    const a = R() * Math.PI * 2, d = (30 + R() * 60) * s * (0.4 + k);
    const r = (34 + R() * 26) * s * (0.6 + k * 0.6);
    ellipse(g, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, r, r); ink(g, '#FFFDF5', 5);
  }
  g.restore();
}
