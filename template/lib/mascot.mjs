// Maskot Santri Fisika (vektor, bisa dianimasikan): peci hitam bis emas, kacamata,
// baju koko biru + saku & pulpen, sarung kotak marun. Pose & ekspresi mengikuti sprite referensi.
import { INK, rrect, ellipse, ink, clamp, lerp } from './core.mjs';

const BASE = {
  skin: '#F8CFA2', skinD: '#E9AF7E', blush: 'rgba(240,110,110,0.45)',
  shirt: '#2F66BC', shirtD: '#24539D', shirtL: '#5E8FDA', cuff: '#6C9BE0',
  sarung: '#7E1F36', sarungD: '#5E1528', plaid: '#B2475F', plaidL: '#D27A8E',
  peci: '#1F1E24', peciL: '#3A3942', gold: '#E9A923', goldD: '#7A4B12',
  hair: '#3B2416', shoe: '#6B3F1F', pen: '#36C9E0',
};
let C = BASE;                 // palet aktif (bisa diganti per tokoh lewat st.pal)
const LW = 3.2;              // tebal tinta (satuan lokal)
const SH = { L: [-38, -270], R: [38, -270] };
const L1 = 62, L2 = 58, SLEEVE = 23, HAND = 11;

// Target tangan per pose (koordinat lokal, kaki di (0,0), atas negatif). [x, y, tekuk(+1/-1), jari]
export const POSES = {
  idle:      { L: [-47, -150, 1], R: [47, -150, -1] },
  point:     { L: [-47, -150, 1], R: [158, -285, 1, 'point'] },
  pointL:    { L: [-158, -285, -1, 'point'], R: [47, -150, -1] },
  pointUp:   { L: [-47, -150, 1], R: [66, -395, 1, 'up'] },
  pointDown: { L: [-47, -150, 1], R: [140, -190, 1, 'point'] },
  pointDownL:{ L: [-140, -190, -1, 'point'], R: [47, -150, -1] },
  cheer:     { L: [-78, -405, 1], R: [78, -405, -1] },
  shrug:     { L: [-108, -285, -1], R: [108, -285, 1] },
  think:     { L: [22, -205, 1], R: [10, -297, -1] },
  facepalm:  { L: [-47, -150, 1], R: [6, -330, -1] },
  shock:     { L: [-50, -322, -1], R: [50, -322, 1] },
  hip:       { L: [-40, -170, 1], R: [40, -170, -1] },
  hold:      { L: [-9, -200, 1], R: [9, -200, -1] },
  holdUp:    { L: [-47, -150, 1], R: [92, -330, 1] },
  holdR:     { L: [-47, -150, 1], R: [138, -238, 1] },
  pray:      { L: [-6, -232, 1], R: [6, -232, -1] },
  wave:      { L: [-47, -150, 1], R: [92, -355, 1] },
  present:   { L: [-130, -215, -1], R: [130, -215, 1] },
  presentR:  { L: [-47, -150, 1], R: [140, -228, 1] },
  chest:     { L: [-47, -150, 1], R: [-6, -228, -1] },
  fist:      { L: [-47, -150, 1], R: [84, -345, 1] },
  poke:      { L: [-47, -150, 1], R: [150, -300, 1, 'point'] },
  dorong:    { L: [76, -262, 1], R: [152, -274, 1] },
  pegang:    { L: [-47, -150, 1], R: [150, -312, 1] },
  stang:     { L: [66, -232, 1], R: [128, -236, 1] },
};

function ik(S, T, bend) {
  let dx = T[0] - S[0], dy = T[1] - S[1];
  let d = Math.hypot(dx, dy);
  const maxd = L1 + L2 - 0.5, mind = Math.abs(L1 - L2) + 1;
  if (d > maxd) { dx *= maxd / d; dy *= maxd / d; d = maxd; }
  if (d < mind) d = mind;
  const a = Math.atan2(dy, dx);
  const cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const al = Math.acos(cosA) * bend;
  const E = [S[0] + Math.cos(a + al) * L1, S[1] + Math.sin(a + al) * L1];
  const Hn = [S[0] + dx, S[1] + dy];
  return { E, H: Hn };
}

function mixPose(pa, pb, k) {
  const out = {};
  for (const side of ['L', 'R']) {
    const a = pa[side], b = pb[side];
    out[side] = [lerp(a[0], b[0], k), lerp(a[1], b[1], k), k < 0.5 ? a[2] : b[2], k < 0.5 ? a[3] : b[3]];
  }
  return out;
}

function drawArm(g, side, P, st) {
  const S = SH[side];
  let T = [P[0], P[1]];
  if (st.waveSide === side) { T = [T[0] + Math.sin(st.t * 10) * 14, T[1] + Math.cos(st.t * 10) * 4]; }
  const { E, H } = ik(S, T, P[2]);
  // lengan baju: polyline bahu-siku-pergelangan
  const dirX = H[0] - E[0], dirY = H[1] - E[1], dl = Math.hypot(dirX, dirY) || 1;
  const W0 = [H[0] - dirX / dl * (HAND * 0.9), H[1] - dirY / dl * (HAND * 0.9)];
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.beginPath(); g.moveTo(S[0], S[1]); g.lineTo(E[0], E[1]); g.lineTo(W0[0], W0[1]);
  g.strokeStyle = INK; g.lineWidth = SLEEVE + LW * 2; g.stroke();
  g.strokeStyle = C.shirt; g.lineWidth = SLEEVE; g.stroke();
  // sisi gelap
  g.save(); g.translate(side === 'L' ? 3 : -3, 2);
  g.beginPath(); g.moveTo(S[0], S[1] + 4); g.lineTo(E[0], E[1]); g.lineTo(W0[0], W0[1]);
  g.strokeStyle = C.shirtD; g.lineWidth = SLEEVE * 0.35; g.stroke(); g.restore();
  // kilap
  g.beginPath(); g.moveTo(S[0] + (side === 'L' ? -5 : 5) * 0, S[1] + 6); g.lineTo(lerp(S[0], E[0], 0.85), lerp(S[1], E[1], 0.85));
  g.strokeStyle = C.shirtL; g.lineWidth = 3.5; g.stroke();
  // manset
  const cx0 = W0[0] - dirX / dl * 10, cy0 = W0[1] - dirY / dl * 10;
  g.beginPath(); g.moveTo(cx0, cy0); g.lineTo(W0[0], W0[1]);
  g.strokeStyle = INK; g.lineWidth = SLEEVE + LW * 2 + 1; g.lineCap = 'butt'; g.stroke();
  g.strokeStyle = C.cuff; g.lineWidth = SLEEVE + 1; g.stroke();
  g.lineCap = 'round';
  // tangan
  if (P[3] === 'point' || P[3] === 'up') {
    const ux = P[3] === 'up' ? 0 : dirX / dl, uy = P[3] === 'up' ? -1 : dirY / dl;
    g.beginPath(); g.moveTo(H[0], H[1]); g.lineTo(H[0] + ux * 20, H[1] + uy * 20);
    g.strokeStyle = INK; g.lineWidth = 9 + LW * 2; g.stroke(); g.strokeStyle = C.skin; g.lineWidth = 9; g.stroke();
  }
  ellipse(g, H[0], H[1], HAND, HAND); ink(g, C.skin, LW);
  g.beginPath(); g.arc(H[0] + 2, H[1] + 2, HAND * 0.6, 0.2, 1.6); g.strokeStyle = C.skinD; g.lineWidth = 2.5; g.stroke();
  return H;
}

function drawFace(g, st) {
  const e = st.expr || 'happy';
  const t = st.t;
  // telinga
  for (const sx of [-1, 1]) { ellipse(g, sx * 42, -332, 10, 12); ink(g, C.skin, LW); g.beginPath(); g.arc(sx * 42, -332, 5, sx > 0 ? -1.2 : 1.9, sx > 0 ? 1.2 : 4.3); g.strokeStyle = C.skinD; g.lineWidth = 2.5; g.stroke(); }
  // wajah
  const face = () => { g.beginPath(); g.moveTo(-40, -366); g.lineTo(40, -366); g.bezierCurveTo(42, -330, 40, -300, 22, -292); g.quadraticCurveTo(0, -284, -22, -292); g.bezierCurveTo(-40, -300, -42, -330, -40, -366); g.closePath(); };
  face(); ink(g, C.skin, LW);
  g.save(); face(); g.clip(); g.beginPath(); g.ellipse(30, -300, 34, 30, 0, 0, Math.PI * 2); g.fillStyle = 'rgba(233,175,126,0.35)'; g.fill(); g.restore();
  face(); g.lineWidth = LW; g.strokeStyle = INK; g.stroke();
  // rambut samping
  g.fillStyle = C.hair;
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 40, -368); g.lineTo(sx * 40, -338); g.quadraticCurveTo(sx * 35, -350, sx * 31, -366); g.closePath(); g.fill(); }
  g.fillRect(-40, -370, 80, 7);
  // pipi
  const puff = e === 'puff' ? 1.5 : 1;
  for (const sx of [-1, 1]) { ellipse(g, sx * 27, -311, 7 * puff, 4.2 * puff); g.fillStyle = C.blush; g.fill(); }
  // hidung
  g.beginPath(); g.arc(0, -320, 3.5, 0.2, Math.PI - 0.2); g.strokeStyle = '#B9774E'; g.lineWidth = 2.6; g.stroke();
  // mata
  const blink = st.blink;
  for (const sx of [-1, 1]) {
    const ex = sx * 17, ey = -332;
    let mode = e === 'excited' ? 'happy' : e === 'calm' ? 'closed' : e === 'wince' ? 'squint' : e === 'smug' ? 'smug' : (e === 'surprised' || e === 'panic' || e === 'wow') ? 'wide' : 'open';
    if (blink && (mode === 'open' || mode === 'wide')) mode = 'closed';
    g.strokeStyle = '#2B2B2B'; g.lineWidth = 3; g.lineCap = 'round';
    if (mode === 'open' || mode === 'wide') {
      const r = mode === 'wide' ? 5.2 : 4.5;
      const lx = (st.look || 0) * 2.2;
      ellipse(g, ex + lx, ey + 1, r, r * 1.12); g.fillStyle = '#3A3A3A'; g.fill();
      ellipse(g, ex + lx + 1.6, ey - 1.2, 1.6, 1.6); g.fillStyle = '#fff'; g.fill();
    } else if (mode === 'happy') {
      g.beginPath(); g.arc(ex, ey + 4, 6, Math.PI + 0.35, -0.35); g.stroke();
    } else if (mode === 'closed') {
      g.beginPath(); g.arc(ex, ey - 2, 6, 0.35, Math.PI - 0.35); g.stroke();
    } else if (mode === 'squint') {
      g.beginPath(); g.moveTo(ex - 5 * sx, ey - 5); g.lineTo(ex + 4 * sx, ey); g.lineTo(ex - 5 * sx, ey + 5); g.stroke();
    } else if (mode === 'smug') {
      g.beginPath(); g.moveTo(ex - 6, ey); g.lineTo(ex + 6, ey); g.stroke();
      ellipse(g, ex + 1, ey + 2.5, 3.2, 2.2); g.fillStyle = '#3A3A3A'; g.fill();
    }
  }
  // kacamata
  if (!st.noGlasses) {
  g.lineWidth = 4.6; g.strokeStyle = '#151515';
  for (const sx of [-1, 1]) { rrect(g, sx * 18 - 15, -345, 30, 25, 8); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(sx * 18 - 8, -340); g.lineTo(sx * 18 - 3, -335); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 2; g.stroke(); g.lineWidth = 4.6; g.strokeStyle = '#151515'; }
  g.beginPath(); g.moveTo(-3, -334); g.lineTo(3, -334); g.stroke();
  g.beginPath(); g.moveTo(-33, -338); g.lineTo(-40, -336); g.moveTo(33, -338); g.lineTo(40, -336); g.stroke();
  }
  // alis
  g.strokeStyle = C.hair; g.lineWidth = 3.6; g.lineCap = 'round';
  const raise = (e === 'surprised' || e === 'panic' || e === 'wow') ? -5 : 0;
  for (const sx of [-1, 1]) {
    g.beginPath();
    if (e === 'sad' || e === 'panic') { g.moveTo(sx * 28, -350 + raise + 3); g.quadraticCurveTo(sx * 18, -355 + raise, sx * 9, -357 + raise); }
    else if (e === 'smug' && sx > 0) { g.moveTo(sx * 9, -356); g.quadraticCurveTo(sx * 18, -362, sx * 28, -357); }
    else if (e === 'wince' || e === 'puff') { g.moveTo(sx * 28, -356); g.quadraticCurveTo(sx * 18, -354, sx * 9, -350); }
    else { g.moveTo(sx * 28, -352 + raise); g.quadraticCurveTo(sx * 18, -358 + raise, sx * 9, -353 + raise); }
    g.stroke();
  }
  // mulut (dengan lip-sync)
  const mo = clamp(st.mouth || 0);
  const my = -303;
  g.lineWidth = 3; g.strokeStyle = INK;
  const openMouth = (w, h) => {
    g.beginPath(); g.moveTo(-w, my - 2); g.quadraticCurveTo(0, my - 4, w, my - 2); g.quadraticCurveTo(w * 0.9, my + h, 0, my + h); g.quadraticCurveTo(-w * 0.9, my + h, -w, my - 2); g.closePath();
    ink(g, '#8E2A2A', 2.8);
    g.save(); g.clip(); ellipse(g, 0, my + h * 0.95, w * 0.6, h * 0.45); g.fillStyle = '#F07A8A'; g.fill(); g.fillStyle = '#fff'; g.fillRect(-w, my - 4, w * 2, 3.5); g.restore();
  };
  if (e === 'surprised' || e === 'panic') { const r = 4.5 + mo * 3 + (e === 'panic' ? 2 : 0); ellipse(g, 0, my + 2, r * 0.8, r); ink(g, '#8E2A2A', 2.8); }
  else if (e === 'puff') { ellipse(g, 0, my + 1, 3, 3); ink(g, '#8E2A2A', 2.5); }
  else if (e === 'wince') { rrect(g, -10, my - 4, 20, 10 + mo * 3, 3); ink(g, '#fff', 2.8); g.beginPath(); for (const x of [-5, 0, 5]) { g.moveTo(x, my - 4); g.lineTo(x, my + 6 + mo * 3); } g.moveTo(-10, my + 1); g.lineTo(10, my + 1); g.lineWidth = 1.6; g.stroke(); }
  else if (e === 'sad' && mo < 0.15) { g.beginPath(); g.arc(0, my + 7, 8, Math.PI + 0.5, -0.5); g.stroke(); }
  else if (e === 'smug' && mo < 0.15) { g.beginPath(); g.moveTo(-8, my); g.quadraticCurveTo(2, my + 5, 10, my - 3); g.stroke(); }
  else if ((e === 'calm' || e === 'neutral') && mo < 0.15) { g.beginPath(); g.arc(0, my - 6, 10, 0.5, Math.PI - 0.5); g.stroke(); }
  else {
    const base = (e === 'excited' || e === 'wow') ? 0.55 : e === 'happy' ? 0.35 : 0.1;
    const h = 4 + Math.max(base, mo) * 12; const w = 9 + Math.max(base, mo) * 3;
    openMouth(w, h);
  }
  // keringat (panik)
  if (e === 'panic' || st.sweat) {
    const yy = -360 + ((t * 0.6) % 1) * 18;
    g.beginPath(); g.moveTo(46, yy - 10); g.quadraticCurveTo(52, yy, 46, yy + 6); g.quadraticCurveTo(40, yy, 46, yy - 10); ink(g, '#8ED8F8', 2.4);
  }
}

function drawPeci(g) {
  const shape = () => { g.beginPath(); g.moveTo(-41, -364); g.lineTo(-38, -403); g.quadraticCurveTo(-37, -413, -26, -414); g.lineTo(26, -414); g.quadraticCurveTo(37, -413, 38, -403); g.lineTo(41, -364); g.closePath(); };
  shape(); ink(g, C.peci, LW);
  g.save(); shape(); g.clip();
  g.fillStyle = C.peciL; g.fillRect(-36, -410, 72, 6);
  // bis emas zigzag
  g.fillStyle = C.gold; g.fillRect(-45, -381, 90, 15);
  g.beginPath(); for (let x = -42, k = 0; x <= 42; x += 5, k++) { const y = k % 2 ? -370 : -377; k ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.strokeStyle = C.goldD; g.lineWidth = 2.2; g.stroke();
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(-45, -366, 90, 3);
  g.restore();
  g.beginPath(); g.moveTo(-40, -381); g.lineTo(40, -381); g.moveTo(-41, -366); g.lineTo(41, -366); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
  shape(); g.lineWidth = LW; g.strokeStyle = INK; g.stroke();
}

function drawHair(g) {
  const shape = () => { g.beginPath(); g.moveTo(-43, -350); g.bezierCurveTo(-52, -392, -30, -412, 0, -411); g.bezierCurveTo(32, -412, 52, -392, 43, -350); g.quadraticCurveTo(36, -372, 22, -372); g.quadraticCurveTo(6, -366, -10, -374); g.quadraticCurveTo(-34, -374, -43, -350); g.closePath(); };
  shape(); ink(g, C.hair, LW);
  g.beginPath(); g.moveTo(-24, -396); g.quadraticCurveTo(-6, -406, 14, -400); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 4; g.stroke();
}
/** Busa sampo di kepala (k 0..1). */
function drawFoam(g, k, t) {
  const B = [[-40, -372, 17], [-26, -392, 20], [-6, -404, 23], [16, -402, 22], [34, -388, 19], [43, -368, 15], [-14, -376, 17], [10, -378, 18], [-50, -352, 11], [50, -350, 10], [2, -424, 14], [22, -420, 10]];
  g.save();
  for (const [x, y, r] of B) { ellipse(g, x, y + Math.sin(t * 3 + x) * 1.2, r * k + 2.6, r * k + 2.6); g.fillStyle = INK; g.fill(); }
  for (const [x, y, r] of B) { ellipse(g, x, y + Math.sin(t * 3 + x) * 1.2, r * k, r * k); g.fillStyle = '#FFFFFF'; g.fill(); }
  for (const [x, y, r] of B) { g.beginPath(); g.arc(x, y + Math.sin(t * 3 + x) * 1.2, r * k * 0.62, 0.3, 1.9); g.strokeStyle = '#BFE6F7'; g.lineWidth = 3; g.stroke(); }
  g.restore();
}
function drawTowel(g, col) {
  // handuk melingkar di leher
  g.beginPath(); g.moveTo(-34, -290); g.quadraticCurveTo(0, -262, 34, -290); g.lineTo(42, -282); g.lineTo(40, -196); g.lineTo(20, -196); g.lineTo(20, -262); g.quadraticCurveTo(0, -248, -20, -262); g.lineTo(-20, -206); g.lineTo(-40, -206); g.lineTo(-42, -282); g.closePath(); ink(g, col, LW);
  g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(-38.5, -222, 17, 5); g.fillRect(21.5, -212, 17, 5);
}

function drawBody(g) {
  // kaki/sandal
  for (const sx of [-1, 1]) { ellipse(g, sx * 15, -5, 15, 7); ink(g, C.shoe, LW); }
  // sarung
  const sar = () => { g.beginPath(); g.moveTo(-41, -152); g.lineTo(41, -152); g.lineTo(39, -12); g.quadraticCurveTo(39, -6, 33, -6); g.lineTo(-33, -6); g.quadraticCurveTo(-39, -6, -39, -12); g.closePath(); };
  sar(); ink(g, C.sarung, LW);
  g.save(); sar(); g.clip();
  g.fillStyle = C.sarungD; g.fillRect(16, -152, 30, 150);
  for (const x of [-29, -13, 3, 19, 33]) { g.fillStyle = C.plaid; g.fillRect(x, -152, 4, 150); g.fillStyle = C.plaidL; g.fillRect(x + 1.2, -152, 1.2, 150); }
  for (let y = -138; y < 0; y += 18) { g.fillStyle = 'rgba(178,71,95,0.85)'; g.fillRect(-45, y, 90, 3.5); g.fillStyle = 'rgba(210,122,142,0.9)'; g.fillRect(-45, y + 1.1, 90, 1.1); }
  g.fillStyle = 'rgba(60,10,20,0.45)'; g.fillRect(-45, -152, 90, 7);
  g.restore();
  sar(); g.lineWidth = LW; g.strokeStyle = INK; g.stroke();
  // leher
  rrect(g, -9, -298, 18, 22, 4); ink(g, C.skin, LW);
  // badan baju
  const torso = () => rrect(g, -45, -284, 90, 140, 15);
  torso(); ink(g, C.shirt, LW);
  g.save(); torso(); g.clip();
  g.fillStyle = C.shirtD; g.fillRect(22, -290, 30, 150);
  g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(-40, -280, 8, 130);
  g.restore();
  torso(); g.lineWidth = LW; g.strokeStyle = INK; g.stroke();
  // kerah V + leher
  g.beginPath(); g.moveTo(-10, -284); g.lineTo(0, -266); g.lineTo(10, -284); g.closePath(); ink(g, C.skin, 2.5);
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 2, -268); g.lineTo(sx * 20, -287); g.lineTo(sx * 17, -270); g.closePath(); ink(g, C.shirtL, 2.6); }
  // kancing
  g.beginPath(); g.moveTo(0, -266); g.lineTo(0, -148); g.strokeStyle = C.shirtD; g.lineWidth = 2.5; g.stroke();
  for (let y = -254; y < -152; y += 22) { ellipse(g, 0, y, 2.8, 2.8); g.fillStyle = '#fff'; g.fill(); }
  // saku & pulpen
  g.beginPath(); g.moveTo(26, -270); g.lineTo(26, -246); g.strokeStyle = INK; g.lineWidth = 6.5; g.lineCap = 'round'; g.stroke(); g.strokeStyle = C.pen; g.lineWidth = 3.6; g.stroke();
  rrect(g, 12, -256, 24, 22, 4); ink(g, C.shirt, 2.6);
}

/**
 * Gambar maskot.
 * st: {x, y (kaki), s (skala), pose, pose2, mix (0..1 ke pose2), expr, mouth (0..1), t, blink, look, tilt, squash, wave:'L'|'R', alpha}
 */
export function drawMascot(g, st) {
  C = st.pal ? { ...BASE, ...st.pal } : BASE;
  const s = st.s || 1;
  let P = POSES[st.pose] || POSES.idle;
  if (st.pose2 && st.mix > 0) P = mixPose(P, POSES[st.pose2] || POSES.idle, clamp(st.mix));
  g.save();
  g.globalAlpha *= st.alpha ?? 1;
  // bayangan
  ellipse(g, st.x, st.y, 62 * s, 12 * s); g.fillStyle = 'rgba(60,30,10,0.3)'; g.fill();
  g.translate(st.x, st.y);
  const bob = Math.sin((st.t || 0) * 2.2) * 1.6 + (st.hop || 0);
  const sq = st.squash || 0;
  g.scale(s * (1 + sq * 0.06), s * (1 - sq * 0.06));
  g.translate(0, -bob);
  if (st.flip) g.scale(-1, 1);
  g.rotate((st.tilt || 0) * Math.PI / 180);
  const stt = { ...st, waveSide: st.wave };
  const behind = st.armsBehind || [];
  if (behind.includes('L')) drawArm(g, 'L', P.L, stt);
  if (behind.includes('R')) drawArm(g, 'R', P.R, stt);
  drawBody(g);
  // kepala (dengan sedikit anggukan)
  g.save();
  const nod = (st.nod || 0);
  g.translate(0, -290); g.rotate((nod + (st.headTilt || 0)) * Math.PI / 180); g.translate(0, 290);
  drawFace(g, stt);
  if (st.towel) { g.save(); drawTowel(g, st.towel === true ? '#FF7F6B' : st.towel); g.restore(); }
  if (st.noPeci || st.foam) drawHair(g); else drawPeci(g);
  if (st.foam) drawFoam(g, st.foam, st.t || 0);
  g.restore();
  // lengan di depan tubuh
  const hands = {};
  if (!behind.includes('L')) hands.L = drawArm(g, 'L', P.L, stt);
  if (!behind.includes('R')) hands.R = drawArm(g, 'R', P.R, stt);
  g.restore();
  return hands;
}
