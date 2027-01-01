// Ayam kartun cokelat (figuran yang ikut menonton & bereaksi).
import { INK, ellipse, ink, rrect, halftone, rng } from './core.mjs';

const C = { body: '#B8743A', bodyD: '#8A5226', belly: '#E3A866', wing: '#9A5B2A', tail: '#5E3518', comb: '#E2382F', beak: '#F2A71B', leg: '#E8911E' };

/**
 * st: {x, y (kaki), s, t, flip (hadap kiri), hop (px ke atas), headTilt (derajat), peck (0..1),
 *      wings (0..1 kepak), eye: 'open'|'wide'|'happy', squash, feathers (0..1 progres bulu beterbangan),
 *      gigit: (g) => gambar benda yang dijepit paruh. Titik (0,0) = celah paruh, sumbu tetap tegak & tidak tercermin}
 */
export function drawChicken(g, st) {
  const s = st.s || 1, t = st.t || 0;
  g.save();
  // bayangan
  const hop = st.hop || 0;
  ellipse(g, st.x, st.y, 58 * s * (1 - Math.min(hop, 120) / 300), 10 * s); g.fillStyle = 'rgba(60,30,10,0.3)'; g.fill();
  g.translate(st.x, st.y - hop);
  g.scale(s, s);
  if (st.flip) g.scale(-1, 1);
  const sq = st.squash || 0; g.scale(1 + sq * 0.08, 1 - sq * 0.08);
  const breathe = Math.sin(t * 3) * 1.5;
  // kaki
  for (const lx of [-12, 10]) {
    g.beginPath(); g.moveTo(lx, -34); g.lineTo(lx, -2); g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = 'round'; g.stroke(); g.strokeStyle = C.leg; g.lineWidth = 5; g.stroke();
    g.beginPath(); g.moveTo(lx - 12, 0); g.lineTo(lx + 14, 0); g.moveTo(lx, 0); g.lineTo(lx + 8, -6); g.strokeStyle = INK; g.lineWidth = 8; g.stroke(); g.strokeStyle = C.leg; g.lineWidth = 4; g.stroke();
  }
  // ekor
  g.save(); g.translate(-48, -78 + breathe);
  for (const [a, l, col] of [[-2.2, 62, C.tail], [-1.8, 70, '#6E4020'], [-1.45, 56, C.tail]]) {
    g.save(); g.rotate(a + Math.sin(t * 2.5) * 0.04);
    g.beginPath(); g.moveTo(0, -9); g.quadraticCurveTo(l * 0.6, -22, l, 0); g.quadraticCurveTo(l * 0.6, 14, 0, 9); g.closePath(); ink(g, col, 5);
    g.restore();
  }
  g.restore();
  // badan
  const body = () => { g.beginPath(); g.moveTo(-58, -78 + breathe); g.bezierCurveTo(-62, -20, 40, -10, 52, -70 + breathe); g.bezierCurveTo(56, -100, 20, -112 + breathe, -10, -104 + breathe); g.bezierCurveTo(-40, -100, -56, -96, -58, -78 + breathe); g.closePath(); };
  body(); ink(g, C.body, 6);
  g.save(); body(); g.clip();
  ellipse(g, 18, -30, 44, 30); g.fillStyle = C.belly; g.fill();
  ellipse(g, -30, -30, 50, 24); g.fillStyle = C.bodyD; g.fill();
  g.fillStyle = halftone(g); g.globalAlpha = 0.35; g.fillRect(-70, -60, 70, 60); g.globalAlpha = 1;
  g.restore();
  body(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  // sayap
  const w = st.wings || 0;
  g.save(); g.translate(-8, -74 + breathe); g.rotate(-w * 1.1 + Math.sin(t * 30) * 0.25 * w);
  g.beginPath(); g.moveTo(-6, -8); g.bezierCurveTo(30, -26, 52, -6, 40, 16); g.bezierCurveTo(20, 26, -10, 18, -6, -8); g.closePath(); ink(g, C.wing, 5);
  for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(8 + k * 9, 0); g.quadraticCurveTo(18 + k * 9, 10, 12 + k * 9, 16); g.strokeStyle = 'rgba(50,25,10,0.6)'; g.lineWidth = 3; g.stroke(); }
  g.restore();
  // kepala
  const peck = st.peck || 0;
  g.save(); g.translate(40, -110 + breathe + peck * 50); g.rotate(((st.headTilt || 0) + peck * 40) * Math.PI / 180);
  // jengger
  g.beginPath(); g.moveTo(-14, -18); g.arc(-12, -24, 8, Math.PI * 0.8, Math.PI * 1.9); g.arc(0, -30, 9, Math.PI * 1.0, Math.PI * 2.0); g.arc(12, -24, 8, Math.PI * 1.1, Math.PI * 2.2); g.lineTo(10, -16); g.closePath(); ink(g, C.comb, 5);
  // kepala bulat
  ellipse(g, 0, 0, 25, 25); ink(g, C.body, 6);
  g.save(); ellipse(g, 0, 0, 25, 25); g.clip(); ellipse(g, -14, 10, 18, 14); g.fillStyle = C.bodyD; g.fill(); g.restore();
  ellipse(g, 0, 0, 25, 25); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  // pial
  g.beginPath(); g.moveTo(14, 12); g.quadraticCurveTo(24, 30, 12, 32); g.quadraticCurveTo(4, 26, 8, 14); g.closePath(); ink(g, C.comb, 4);
  // paruh
  const open = st.beakOpen || 0;
  if (st.gigit) { // paruh bawah → benda → paruh atas, supaya bendanya benar-benar terjepit
    g.beginPath(); g.moveTo(20, 2); g.lineTo(37, 7); g.lineTo(19, 11); g.closePath(); ink(g, C.beak, 4);
    g.save(); g.translate(32, 3); g.rotate(-((st.headTilt || 0) + peck * 40) * Math.PI / 180); if (st.flip) g.scale(-1, 1); st.gigit(g); g.restore();
  }
  g.beginPath(); g.moveTo(20, -6); g.lineTo(42, -1 - open * 4); g.lineTo(21, 4); g.closePath(); ink(g, C.beak, 4);
  if (open > 0 && !st.gigit) { g.beginPath(); g.moveTo(21, 4); g.lineTo(38, 8 + open * 6); g.lineTo(20, 9); g.closePath(); ink(g, C.beak, 4); }
  // mata
  const eye = st.eye || 'open';
  if (eye === 'happy') { g.beginPath(); g.arc(8, -3, 6, Math.PI + 0.4, -0.4); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke(); }
  else {
    const blink = st.blink;
    if (blink) { g.beginPath(); g.moveTo(3, -3); g.lineTo(14, -3); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke(); }
    else {
      const r = eye === 'wide' ? 8 : 5.5;
      ellipse(g, 8, -3, r + 2.5, r + 2.5); ink(g, '#fff', 3);
      ellipse(g, 9 + (st.look || 0) * 2, -3, r * 0.6, r * 0.6); g.fillStyle = INK; g.fill();
    }
  }
  g.restore();
  g.restore();
  // bulu beterbangan
  const f = st.feathers || 0;
  if (f > 0 && f < 1) {
    const R = rng(4);
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (R() - 0.5) * 2.6; const sp = 120 + R() * 140;
      const fx = st.x + Math.cos(a) * sp * f * s, fy = st.y - (90 + hop) * s + Math.sin(a) * sp * f * s + 220 * f * f * s;
      g.save(); g.globalAlpha = 1 - f; g.translate(fx, fy); g.rotate(R() * 6 + f * 4);
      g.beginPath(); g.moveTo(-14 * s, 0); g.quadraticCurveTo(0, -8 * s, 14 * s, 0); g.quadraticCurveTo(0, 8 * s, -14 * s, 0); ink(g, i % 2 ? C.body : C.belly, 3);
      g.restore();
    }
  }
}

/** Gelembung pikiran/teks kecil di atas ayam ("?", "PETOK!"). */
export function chickenBubble(g, x, y, txt, scale = 1, { size = 46, bg = '#fff' } = {}) {
  if (scale <= 0.01) return;
  g.save(); g.translate(x, y); g.scale(scale, scale);
  g.font = `800 ${size}px Baloo2`; const w = g.measureText(txt).width + 34, h = size + 22;
  rrect(g, -w / 2, -h, w, h, 20); ink(g, bg, 5);
  g.beginPath(); g.moveTo(-10, -2); g.lineTo(0, 18); g.lineTo(12, -2); g.closePath(); ink(g, bg, 5);
  g.fillStyle = bg; g.fillRect(-14, -8, 28, 8);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, -h / 2 + 3);
  g.restore();
}
