// Bagian A: sampul, antrean mandi, judul, keran botol, klep pelampung biru.
import * as U from '../umum.mjs';
import * as L from '../../template/lib/latar.mjs';
import * as A from '../../template/lib/air.mjs';
import { getLogo } from '../../template/lib/overlays.mjs';
const { W, H, INK, clamp, lerp, ramp, smooth, easeOut, easeIn, easeOutBack, easeInOut, easeOutElastic, ellipse, rrect, poly, ink, font, textW, strokeText, chip, arrow, measure, burst, cue, santri, ayam, balon, kamera, campur, kurva, bidik, goyang, rumus, kartu, tunjuk, label, besar, PAL, SC, vis } = U;
const PI = Math.PI;

// ---------- sampul ----------
export function sampul(g, t, { still = false } = {}) {
  L.sunburst(g, t, '#4FD0F7', '#8BE4FF', { cy: 900 });
  A.water(g, -10, 1500, W + 20, H + 10, t, { amp: 12, alpha: 1, bubbles: 12 });
  // judul
  const k = still ? 1 : easeOutBack(ramp(t, 0, 0.3), 1.6);
  g.save(); g.translate(540, 520); g.scale(lerp(0.9, 1, k), lerp(0.9, 1, k)); g.rotate(-0.035);
  strokeText(g, 'AIR ASRAMA', 0, -115, { size: 138, fill: '#fff', lw: 34 });
  strokeText(g, 'HABIS LAGI?!', 0, 45, { size: 158, fill: '#FFD23F', lw: 38 });
  g.restore();
  g.save(); g.translate(540, 712); g.rotate(-0.035); rrect(g, -402, -52, 804, 108, 24); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fill(); rrect(g, -410, -62, 820, 108, 24); ink(g, '#F2545B', 8); g.font = font(66); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DITOLONG BOTOL BEKAS!', 0, -2); g.restore();
  const im = getLogo(); if (im) { ellipse(g, 330, 268, 54, 54); ink(g, '#fff', 6); g.drawImage(im, 281, 219, 98, 98); } strokeText(g, '@santrifisika', 566, 270, { size: 58, lw: 13 });
  // tokoh
  A.shower(g, 440, 850, 0.55, t, 0);
  ayam(g, t, { x: 165, y: 1480, s: 1.75, eye: 'wide', beakOpen: 1, headTilt: -6 });
  santri(g, t, { x: 455, y: 1510, s: 1.38, pose: 'shock', expr: 'panic', foam: 1, towel: '#FF7F6B' });
  g.save(); g.translate(815, 1215 + Math.sin(t * 5) * 8); burst(g, 0, 0, 262, { fill: '#FFF27A', inner: 0.8, points: 16, rot: t * 0.2, lw: 8 }); g.restore();
  A.bottle(g, 815, 1240, 1.72, { eyes: 'open', guard: true, rot: 0.1 + Math.sin(t * 4) * 0.05 });
}

// ---------- S0 ----------
const Q = [ // antrean: x dunia, palet, no
  { x: 560, pal: PAL.jingga, no: '32', o: { noPeci: true, noGlasses: true, towel: '#58C9FF' } }, { x: 790, pal: PAL.hijau, no: '33', o: { noGlasses: true } }, { x: 1020, pal: PAL.pink, no: '34', o: { noPeci: true, towel: '#FFD23F' } },
  { x: 1250, pal: PAL.kuning, no: '35', o: { noGlasses: true, towel: '#FF7F6B' } }, { x: 1480, pal: PAL.ungu, no: '36', o: { noPeci: true, noGlasses: true } }];
function koridor(g, n = 3) { const bg = L.bgKoridor(); for (let i = 0; i < n; i++) g.drawImage(bg, i * W, 0); }
export function s0(g, t) {
  const c = (w, n) => cue('s0', w, n), tQ = c('Kamu', 1) - 0.08, tG = c('Giliranmu') - 0.1, tP = c('Padahal') - 0.12, tH = c('HABIS');
  if (t < tQ) { // pagi buta, semangat mandi
    bidik(g, t, 0.85, () => {
      kamera(g, 540, 760, 1 + (t - 0.9) * 0.02, () => {
        koridor(g, 1); L.door(g, 420, 1238, 250, 560, '#2FC6A0', '#1F9478', '1');
        const kk = 1 + Math.max(0, Math.sin(t * 40)) * 0.05; L.clock(g, 860, 620, 100, 4, { k: kk }); label(g, t, '04.00', 860, 752, { t0: c('jam'), size: 50, bg: '#FFF27A' });
        const hop = Math.abs(Math.sin(t * 6)) * 14;
        santri(g, t, { x: 330, y: 1290, s: 1.62, pose: t > c('selamat') ? 'cheer' : 'holdR', expr: t > c('selamat') ? 'excited' : 'happy', talk: true, towel: '#FF7F6B', hop: t > c('selamat') ? hop : 0 });
        if (t < c('selamat')) A.bucket(g, 560, 940, 0.9, '#2F9BE8', 0);
        else A.bucket(g, 640, 1290, 1.1, '#2F9BE8', 0);
      });
      L.confetti(g, t, c('selamat'), 110, { cy: 900 });
      besar(g, t, 'SELAMAT!', 540, 330, 170, { t0: c('selamat'), fill: '#FFD23F', rot: -0.05 });
    });
  } else if (t < tG) { // antrean panjang → maskot 37 → ayam 38
    const [cx, cy, z] = campur(t, [[tQ, 540, 760, 1], [tQ + 0.4, 570, 760, 1], [c('tiga') + 0.05, 1840, 800, 1.06], [c('tepat'), 1840, 800, 1.06], [c('ayam') + 0.02, 2110, 900, 1.28], [tG, 2130, 910, 1.32]]);
    kamera(g, cx, cy, z, () => {
      koridor(g, 3); L.door(g, 90, 1238, 230, 540, '#FF8E72', '#D9604A', '1');
      for (const q of Q) { const zz = q.no === '33' || q.no === '35'; santri(g, t, { x: q.x, y: 1285 + (q.x % 3) * 4, s: 1.32, pal: q.pal, ph: q.x * 0.01, pose: q.no === '34' ? 'hip' : q.no === '36' ? 'think' : 'idle', expr: zz ? 'calm' : 'neutral', tilt: zz ? Math.sin(t * 1.6 + q.x) * 4 : 0, ...q.o }); chip(g, q.no, q.x, 690, { size: 46, bg: '#fff' }); if (zz) U.zzz(g, t, q.x + 60, 720, 1.1); }
      A.bucket(g, 910, 1300, 0.75, '#FFD23F', 0); A.bucket(g, 1365, 1300, 0.75, '#2EB872', 0);
      const seen = t > c('nomor'); santri(g, t, { x: 1800, y: 1290, s: 1.45, pose: seen ? 'shrug' : 'idle', expr: t > c('tepat') ? 'smug' : 'surprised', talk: true, towel: '#FF7F6B', look: t > c('tepat') ? 1 : -1 });
      const kt = easeOutElastic(ramp(t, c('tiga'), c('tiga') + 0.7)); if (kt > 0.02) { g.save(); g.translate(1800, 560); g.scale(kt, kt); g.rotate(-0.06); burst(g, 0, 0, 170, { fill: '#FFD23F', inner: 0.78, points: 16, lw: 8 }); strokeText(g, '37', 0, 4, { size: 170, fill: '#fff' }); g.restore(); }
      ayam(g, t, { x: 2140, y: 1290, s: 2.1, flip: true, eye: t > c('ayam') ? 'happy' : 'open', beakOpen: t > c('ayam') + 0.1 ? 1 : 0, wings: t > c('ayam') ? 0.7 : 0, hop: t > c('ayam') ? Math.abs(Math.sin((t - c('ayam')) * 9)) * 20 : 0 });
      g.save(); g.translate(2168, 1120); g.rotate(0.12); rrect(g, -56, -22, 112, 74, 10); ink(g, '#58C9FF', 6); g.fillStyle = '#fff'; g.fillRect(-52, 26, 104, 8); g.restore(); chip(g, '38', 2110, 900, { size: 44, bg: '#fff' });
      balon(g, 2090, 830, 'PETOK!', easeOutBack(ramp(t, c('ayam') + 0.08, c('ayam') + 0.35)), { size: 58, bg: '#FFF27A' });
    });
  } else if (t < tP) { // busa penuh, air habis
    const [sx, sy] = goyang(t, tH, 24, 0.55); g.save(); g.translate(sx, sy);
    bidik(g, t, tG, () => kamera(g, 540, kurva(t, [[tH - 0.02, 760], [tH + 0.18, 720]]), kurva(t, [[tG, 1], [tH - 0.02, 1.05], [tH + 0.18, 1.2]]), () => {
      g.drawImage(L.bgKamarMandi(), 0, 0);
      const flow = 1 - smooth(ramp(t, c('airnya') - 0.15, tH - 0.02)); A.shower(g, 540, 330, 1.05, t, flow); if (flow < 0.05) A.drip(g, 540, 360, 620, t, { r: 16, period: 0.8 });
      const habis = t > tH; santri(g, t, { x: 540, y: 1330, s: 1.8, foam: easeOut(ramp(t, c('kepala') - 0.3, c('busa') + 0.2)) || 0.01, pose: habis ? 'shock' : 'cheer', expr: habis ? 'panic' : 'excited', mouth: habis ? 0.6 : Math.abs(Math.sin(t * 9)), towel: null, noPeci: true, tilt: habis ? 0 : Math.sin(t * 7) * 3, pal: { ...PAL.kuning, shirt: '#FFFFFF', shirtD: '#DDE8F2', shirtL: '#F3F8FC', cuff: '#FFFFFF' } });
      if (!habis) U.musik(g, t, 860, 640, 4);
      // pintu setengah
      L.door(g, 220, 1330, 640, 440, '#FF8E72', '#E06A50', null, { half: false }); g.save(); g.restore();
    }));
    g.restore();
    if (t > tH) { besar(g, t, 'HABIS!', 540, 1120, 230, { t0: tH, fill: '#FF5B5B', stroke: INK, rot: -0.07 }); }
  } else { // semalam: tandon luber
    bidik(g, t, tP, () => {
      const kf = ramp(t, tP, SC.s0.stop);
      kamera(g, 540, 760, lerp(1.05, 1, kf), () => {
        const gr = g.createLinearGradient(0, 0, 0, 1300); gr.addColorStop(0, '#8E8BFF'); gr.addColorStop(0.55, '#D8B4FF'); gr.addColorStop(1, '#FFD9C7'); g.fillStyle = gr; g.fillRect(-60, -60, W + 120, H + 120);
        const R = U.rng(8); for (let i = 0; i < 26; i++) { const x = R() * W, y = R() * 620, r = 3 + R() * 5; ellipse(g, x, y, r, r); g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4 + i); g.fillStyle = '#fff'; g.fill(); g.globalAlpha = 1; }
        ellipse(g, 200, 330, 86, 86); ink(g, '#FFF3B0', 7); ellipse(g, 176, 310, 15, 15); g.fillStyle = '#F2DE84'; g.fill(); ellipse(g, 226, 362, 21, 21); g.fill(); L.cloud(g, 310, 400, 0.8, 0.95); L.cloud(g, 930, 250, 0.9, 0.9);
        g.beginPath(); g.moveTo(-60, 1080); g.quadraticCurveTo(300, 960, 640, 1080); g.quadraticCurveTo(880, 1000, W + 60, 1070); g.lineTo(W + 60, H); g.lineTo(-60, H); g.closePath(); ink(g, '#8FD1A8', 6);
        A.tower(g, 620, 1290, 330, 330); A.tandon(g, 620, 940, 420, 500, {}); A.pump(g, 270, 1240, 1.1, { on: true, t });
        // luberan
        A.stream(g, 425, 480, 1230, 44, t); A.stream(g, 815, 480, 1230, 44, t + 0.4); A.water(g, 520, 412, 200, 452, t, { amp: 8, alpha: 1, bubbles: 0 });
        const fl = lerp(1330, 1190, easeOut(ramp(t, c('luber'), c('banjir') + 0.3))); A.water(g, -60, fl, W + 120, H + 60, t, { amp: 12, alpha: 0.94, bubbles: 14 });
        A.duck(g, 880, fl + 4, 1.15, t); g.save(); g.translate(420, fl - 4 + Math.sin(t * 3) * 6); g.rotate(Math.sin(t * 2) * 0.1); rrect(g, -52, -16, 104, 32, 16); ink(g, '#F2545B', 6); g.beginPath(); g.moveTo(-24, -14); g.quadraticCurveTo(0, -46, 24, -14); g.strokeStyle = INK; g.lineWidth = 12; g.stroke(); g.strokeStyle = '#FFD23F'; g.lineWidth = 5; g.stroke(); g.restore();
      });
      label(g, t, 'SEMALAM…', 230, 195, { t0: c('semalam') - 0.1, size: 48, bg: '#FFF27A', rot: -0.05 });
      besar(g, t, 'LUBER!', 640, 300, 136, { t0: c('luber'), fill: '#8FE7FF', rot: 0.05 });
    });
  }
}

// ---------- S1 judul ----------
export function s1(g, t) {
  const c = (w, n) => cue('s1', w, n), tY = c('Yuk') - 0.08;
  if (t < tY) {
    L.sunburst(g, t, '#FFC93C', '#FFDC73');
    bidik(g, t, SC.s1.start, () => {
      const kA = easeOutBack(ramp(t, c('Berarti'), c('Berarti') + 0.35)), kB = easeOutBack(ramp(t, c('tapi') - 0.05, c('tapi') + 0.3));
      const kart = (x, k, bg, txt, sub) => { if (k < 0.02) return; g.save(); g.translate(x, 610); g.scale(k, k); g.fillStyle = 'rgba(80,40,0,0.25)'; rrect(g, -205 + 9, -270 + 14, 410, 560, 38); g.fill(); rrect(g, -205, -270, 410, 560, 38); ink(g, bg, 9); sub(); strokeText(g, txt[0], 0, 160, { size: 54, lw: 13 }); strokeText(g, txt[1], 0, 224, { size: txt[2] || 66, lw: 15, fill: '#FFF27A' }); g.restore(); };
      kart(285, kA, '#8BE4FF', ['AIRNYA', 'KURANG'], () => { A.drop(g, 0, -60, 92, { lw: 8 }); });
      kart(795, kB, '#7EE0A6', ['CUMA NGGAK', 'DIATUR', 74], () => { A.faucet(g, -90, -110, 1.35, { handle: Math.sin(t * 9) * 0.5 }); A.stream(g, -90 + 98 * 1.35, -110 + 50 * 1.35, 90, 36, t); });
      U.stempelSilang(g, 285, 570, 130, ramp(t, c('bukan'), c('kurang') + 0.1));
      santri(g, t, { x: 540, y: 1330, s: 1.0, pose: t > c('tapi') ? 'point' : 'pointL', expr: t > c('tapi') ? 'smug' : 'neutral', talk: true });
    });
  } else {
    L.sunburst(g, t, '#4FD0F7', '#8BE4FF', { cy: 620 }); L.confetti(g, t, tY + 0.1, 80, { cy: 1000 });
    bidik(g, t, tY, () => {
      besar(g, t, 'ASRAMA ANTI', 540, 300, 128, { t0: tY, rot: -0.03 }); besar(g, t, 'KEHABISAN', 540, 440, 158, { t0: tY + 0.1, fill: '#FFD23F', rot: -0.03 }); besar(g, t, 'AIR!', 540, 600, 190, { t0: tY + 0.22, fill: '#FFD23F', rot: -0.03 });
      A.pump(g, 220, 1300, 1.15, { on: true, t }); A.bottle(g, 860, 1130, 1.35, { eyes: 'open', guard: true, rot: 0.12, t });
      santri(g, t, { x: 540, y: 1310, s: 1.38, pose: 'pointUp', expr: 'excited', talk: true, hop: Math.abs(Math.sin(t * 7)) * 10 });
    }, { z: 1.2 });
  }
}

// ---------- S2 keran botol ----------
const PV = [225, 470], NOZ = 62, LEN = 610, WL0 = 830; // engsel tuas, jarak klep, panjang tuas (skala 1 : 10)
/** Penampang bak dengan keran botol. lvl = y permukaan air */
function penampang(g, t, lvl, { flow = 1, botol = true, eyes = 'open', guard = true } = {}) {
  const yB = PV[1] + 34; // botol setengah tercelup saat permukaan = tinggi tuas
  const y = clamp(lvl - lerp(34, 0, ramp(lvl, PV[1] + 34, PV[1])), PV[1], PV[1] + 262), th = botol ? Math.asin(clamp((y - PV[1]) / LEN, 0, 0.45)) : 0.42;
  const bx = PV[0] + Math.cos(th) * LEN, by = PV[1] + Math.sin(th) * LEN;
  // bak
  rrect(g, 88, 356, 904, 930, 34); ink(g, '#2F9BE8', 9); rrect(g, 122, 340, 836, 912, 22); ink(g, '#F2FBFF', 7);
  g.fillStyle = '#2F9BE8'; g.fillRect(118, 330, 844, 22); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(100, 380, 10, 860);
  g.save(); rrect(g, 126, 330, 828, 918, 18); g.clip(); A.water(g, 122, lvl, 836, 1252, t, { amp: 6, bubbles: 8, alpha: 0.92 }); g.restore();
  // aliran
  const nx = PV[0] + NOZ, ny = PV[1] - 27; if (flow > 0.02) { const pady = PV[1] + Math.sin(th) * NOZ - 26; A.stream(g, nx, ny + 2, Math.max(ny + 6, pady), 30, t, { k: flow, splash: false }); A.stream(g, nx - 34, pady + 18, lvl + 4, 22, t, { k: flow }); A.stream(g, nx + 34, pady + 22, lvl + 4, 22, t + 0.3, { k: flow }); }
  // pipa
  A.pipe(g, [[20, 268], [nx, 268], [nx, ny - 6]], 36, '#F4F7FA', { flow: flow > 0.02, t }); rrect(g, nx - 30, ny - 34, 60, 34, 6); ink(g, '#2FC6A0', 6);
  // penyangga engsel
  poly(g, [[PV[0] - 60, 330], [PV[0] - 26, 330], [PV[0] + 8, PV[1] + 6], [PV[0] - 16, PV[1] + 14]]); ink(g, '#95A7BC', 6);
  // tuas
  g.save(); g.translate(PV[0], PV[1]); g.rotate(th); rrect(g, -22, -11, LEN + 30, 22, 10); ink(g, '#FFB457', 6); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(-10, -6, LEN, 4); rrect(g, NOZ - 27, -27, 54, 18, 6); ink(g, '#33363F', 5); g.restore();
  ellipse(g, PV[0], PV[1], 15, 15); ink(g, '#F2545B', 6);
  if (botol) { g.save(); g.translate(bx, by); g.rotate(th); A.bottle(g, 0, 0, 1.12, { rot: PI / 2, eyes: null, guard: false }); // wajah tegak di label
    if (eyes) for (const sx of [-1, 1]) { ellipse(g, -14 + sx * 17, -8, 13, 15); ink(g, '#fff', 4.5); ellipse(g, -14 + sx * 17 - 3, -5, 6, 7.5); g.fillStyle = INK; g.fill(); }
    if (eyes) { g.beginPath(); g.arc(-14, 12, 9, 0.25, PI - 0.25); g.strokeStyle = INK; g.lineWidth = 4.5; g.stroke(); }
    if (guard) { g.save(); g.translate(-14, -50); g.beginPath(); g.moveTo(-38, 6); g.quadraticCurveTo(-40, -36, 0, -38); g.quadraticCurveTo(40, -36, 38, 6); g.closePath(); ink(g, '#2F66BC', 5); g.beginPath(); g.moveTo(-44, 6); g.quadraticCurveTo(0, -8, 44, 6); g.quadraticCurveTo(52, 18, 40, 18); g.quadraticCurveTo(0, 6, -40, 18); g.quadraticCurveTo(-52, 18, -44, 6); g.closePath(); ink(g, '#1F1E24', 4); ellipse(g, 0, -15, 9, 9); ink(g, '#FFD23F', 3); g.restore(); }
    for (const lx of [-66, 58]) { rrect(g, lx - 6, -52, 12, 104, 4); ink(g, '#F2545B', 4); } g.restore(); }
  return { bx, by, nx, ny, th };
}
export function s2(g, t) {
  const c = (w, n) => cue('s2', w, n), tK = c('Kasih') - 0.1, tA = c('Air', 0) - 0.1, tC = c('Cukup') - 0.05, tD = c('Air', 1) - 0.08, tL = c('Tanpa') - 0.02, end = SC.s2.stop;
  if (t < tK) { // bak luber semalaman
    bidik(g, t, SC.s2.start, () => kamera(g, 540, 760, 1 + (t - SC.s2.start) * 0.012, () => {
      g.drawImage(L.bgKamarMandi(), 0, 0);
      const hr = 9 + ramp(t, c('luber'), tK) * 7.4; L.clock(g, 860, 340, 105, hr); label(g, t, 'SEMALAMAN', 860, 480, { t0: c('semalaman'), size: 38, bg: '#FFF27A' });
      A.faucet(g, 180, 560, 1.9); const lup = smooth(ramp(t, SC.s2.start, c('luber'))); const yy = lerp(860, 772, lup); A.stream(g, 180 + 98 * 1.9, 560 + 50 * 1.9, yy, 52, t);
      // bak ubin
      rrect(g, 130, 770, 640, 490, 16); ink(g, '#FF9E7E', 8); g.save(); rrect(g, 130, 770, 640, 490, 16); g.clip(); g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 5; g.beginPath(); for (let x = 130; x < 780; x += 80) { g.moveTo(x, 770); g.lineTo(x, 1260); } for (let y = 770; y < 1260; y += 80) { g.moveTo(130, y); g.lineTo(770, y); } g.stroke(); g.restore(); rrect(g, 110, 750, 680, 44, 10); ink(g, '#FFD2BF', 8);
      if (lup > 0.9) { g.save(); const kk = ramp(t, c('luber') - 0.1, c('luber') + 0.3); for (const [x, w] of [[250, 70], [450, 120], [660, 60]]) A.stream(g, x, 762, lerp(780, 1262, kk), w, t + x); g.restore(); }
      A.water(g, 124, lerp(800, 752, lup), 652, 792, t, { amp: 5, alpha: 1, bubbles: 0 });
      const fl = lerp(1330, 1262, ramp(t, c('luber') + 0.2, tK)); A.water(g, -20, fl, W + 40, H, t, { amp: 7, alpha: 0.85 }); A.duck(g, 520, fl, 0.9, t);
      santri(g, t, { x: 900, y: 1310, s: 1.25, pose: t > c('luber') ? 'facepalm' : 'hip', expr: t > c('luber') ? 'sad' : 'neutral', talk: true, look: -1 });
    }));
  } else if (t < tA) { // penjaga baru
    L.sunburst(g, t, '#7EE0A6', '#B0F2C9', { cy: 700 });
    bidik(g, t, tK, () => {
      const kb = easeOutBack(ramp(t, c('botol') - 0.12, c('botol') + 0.3), 2.2);
      besar(g, t, 'PENJAGA', 540, 260, 130, { t0: c('penjaga') - 0.05, rot: -0.04 }); besar(g, t, '24 JAM', 540, 390, 150, { t0: c('nggak') - 0.05, fill: '#FFD23F', rot: -0.04 });
      if (kb < 0.3) { const q = easeOutBack(ramp(t, tK, tK + 0.4)); strokeText(g, '?', 700, 800, { size: 380 * q + 1, fill: '#fff' }); }
      if (kb > 0.02) { g.save(); g.translate(720, 850); g.scale(kb, kb); burst(g, 0, 0, 310, { fill: '#FFF27A', inner: 0.82, points: 18, rot: t * 0.3, lw: 8 }); A.bottle(g, 0, 40, 1.9, { eyes: 'open', guard: true, rot: Math.sin(t * 6) * 0.08 }); g.restore(); }
      santri(g, t, { x: 280, y: 1320, s: 1.5, pose: 'idle', pose2: 'point', mix: smooth(ramp(t, c('botol') - 0.2, c('botol') + 0.1)), expr: 'excited', talk: true });
      label(g, t, 'BOTOL BEKAS', 720, 1190, { t0: c('bekas') - 0.05, size: 62, bg: '#FF8A34', fg: '#fff', rot: 0.04, textStroke: INK });
    });
  } else {
    const lvl = kurva(t, [[tA, WL0], [tA + 0.5, WL0 - 10], [c('Tercelup') - 0.3, PV[1] + 34], [c('dorongannya'), PV[1]], [tD, PV[1]], [c('turun') + 0.5, 690], [end, 660]]);
    const gap = clamp((lvl - PV[1]) / 200); const flow = t < tC ? (lvl > PV[1] + 36 ? Math.max(0.35, Math.min(1, gap * 1.4)) : lerp(0.3, 0.12, ramp(t, c('Tercelup'), tC))) : t < c('turun') ? (t < c('rapat') ? 0.12 : 0) : clamp((lvl - PV[1] - 36) / 80);
    g.drawImage(L.bgPapan('s2', '#FFE7A3', '#FFC9B0'), 0, 0);
    const zoom = campur(t, [[tC - 0.05, 540, 760, 1], [tC + 0.4, 300, 520, 2.7], [c('Air', 1) - 0.12, 300, 520, 2.75], [c('Air', 1) + 0.2, 540, 760, 1]]);
    bidik(g, t, tA, () => {
      kamera(g, zoom[0], zoom[1], zoom[2], () => {
        const P = penampang(g, t, lvl, { flow, eyes: 'open' });
        // gaya apung
        const kF = easeOutBack(ramp(t, c('terdorong') - 0.05, c('terdorong') + 0.35)); const big = 1 + 0.35 * ramp(t, c('Tercelup'), c('tiga', 0));
        if (t < tC + 0.3 && kF > 0.02) { arrow(g, P.bx + 6, P.by + 210, P.bx + 6, P.by + 210 - 128 * kF * big, { color: '#FFD23F', width: 34, head: 66 }); label(g, t, 'GAYA APUNG', P.bx - 4, P.by + 246, { t0: c('gaya') - 0.05, t1: c('Tercelup') + 0.1, size: 40, bg: '#FFF27A' }); }
        label(g, t, 'engsel', 160, 560, { t0: tA + 0.3, t1: c('Tercelup'), size: 32 }); tunjuk(g, t, 'karet klep', 470, 372, P.nx + 20, P.ny + 18, { t0: tA + 0.55, t1: c('Dikali'), size: 34 });
        // tuas 10 : 1
        if (t > c('Dikali') - 0.05 && t < tC + 0.2) { const k = easeOut(ramp(t, c('tuas') - 0.1, c('tuas') + 0.4)); const yy = PV[1] - 88;
          g.save(); const dim = (x1, x2, y, txt, col, off = 0) => { g.strokeStyle = '#fff'; g.lineWidth = 13; g.lineCap = 'round'; const x = lerp(x1, x2, k); for (const [cc, lw] of [['#fff', 14], [col, 7]]) { g.beginPath(); g.moveTo(x1, y); g.lineTo(x, y); g.moveTo(x1, y - 18); g.lineTo(x1, y + 18); g.moveTo(x, y - 18); g.lineTo(x, y + 18); g.strokeStyle = cc; g.lineWidth = lw; g.stroke(); } if (k > 0.8) chip(g, txt, (x1 + x2) / 2 + off, y, { size: 40, bg: col, fg: '#fff' }); };
          dim(PV[0], PV[0] + LEN, yy, '20 cm', '#F2545B', 80); dim(PV[0], PV[0] + NOZ, PV[1] + 74, '2 cm', '#2F66BC', 92); g.restore(); }
        // gayung
        const kg = ramp(t, tD + 0.05, c('turun') + 0.35); if (kg > 0 && kg < 1) { const gy = kg < 0.5 ? lerp(300, lvl + 6, easeInOut(kg * 2)) : lerp(lvl + 6, 250, easeInOut(kg * 2 - 1)); A.gayung(g, 560, gy, 1.7, { rot: kg < 0.5 ? -0.25 : 0, full: kg > 0.45 }); }
        // gaya di klep (saat zoom)
        if (t > tC + 0.2 && t < c('Air', 1)) { const k = easeOutBack(ramp(t, tC + 0.25, tC + 0.55)); arrow(g, P.nx - 2, PV[1] + 66, P.nx - 2, PV[1] + 66 - 52 * k, { color: '#4CD97B', width: 15, head: 28, lw: 3 }); chip(g, 'tuas menekan 30 N', P.nx + 72, PV[1] + 58, { size: 15, lw: 2.5, padX: 8, padY: 3, scale: k, bg: '#D7FFE3' }); arrow(g, P.nx, P.ny - 72, P.nx, P.ny - 72 + 32 * k, { color: '#58C9FF', width: 10, head: 20, lw: 3 }); chip(g, 'air mendorong ±1,4 N', P.nx + 92, P.ny - 52, { size: 15, lw: 2.5, padX: 8, padY: 3, scale: easeOutBack(ramp(t, tC + 0.55, tC + 0.85)), bg: '#D9F6FF' }); }
      });
      kartu(g, t, 590, 1010, 610, [{ txt: 'F_A = ρ · g · V', size: 64 }, { t: c('setengah'), txt: '1000 × 10 × 0,0003 m³', size: 44, color: '#5B6B7C' }, { t: c('tiga', 0) - 0.05, txt: 'F_A = [3 N]', size: 74 }], { t0: c('Archimedes') - 0.1, t1: c('Dikali') - 0.1, title: 'ARCHIMEDES' });
      kartu(g, t, 590, 1010, 610, [{ txt: '3 N × 20 cm = F × 2 cm', size: 50 }, { t: c('jadi') - 0.02, txt: 'F = [30 N]', size: 88 }], { t0: c('sepuluh') - 0.05, t1: tC - 0.05, title: 'TUAS 10 : 1', titleBg: '#F2545B' });
      label(g, t, 'contoh: botol 600 mL', 590, 1205, { t0: c('setengah'), t1: c('Dikali') - 0.1, size: 32 });
      label(g, t, 'RAPAT!', 760, 1110, { t0: c('rapat') - 0.03, t1: tD, size: 96, bg: '#4CD97B', fg: '#fff', textStroke: INK, rot: -0.08 });
      if (t > c('turun') - 0.1 && t < tL) label(g, t, 'BUKA LAGI', 520, 640, { t0: c('terbuka'), size: 66, bg: '#58C9FF', rot: -0.05 });
      santri(g, t, { x: 190, y: 1310, s: 0.98, pose: t < c('Tercelup') ? 'point' : t < tC ? 'pointUp' : 'idle', expr: t > tL ? 'excited' : 'happy', talk: true, alpha: t > tC - 0.05 && t < tD ? 0 : 1 });
      if (t > tL) { const k = easeOutBack(ramp(t, tL, tL + 0.3), 2.2); g.save(); g.translate(600, 960); g.scale(k, k); g.rotate(-0.06); rrect(g, -320, -120, 640, 250, 40); ink(g, '#FFF27A', 10); strokeText(g, 'TANPA LISTRIK!', 60, 8, { size: 72, lw: 18 }); g.save(); g.translate(-250, 6); rrect(g, -34, -30, 68, 74, 16); ink(g, '#fff', 7); for (const x of [-15, 15]) { rrect(g, x - 6, -62, 12, 32, 3); ink(g, '#CBD6E2', 5); } g.beginPath(); g.moveTo(0, 44); g.quadraticCurveTo(0, 84, -30, 90); g.strokeStyle = INK; g.lineWidth = 9; g.stroke(); g.restore(); U.stempelSilang(g, -250, 6, 58, ramp(t, tL + 0.15, tL + 0.45)); g.restore(); }
    });
  }
}

// ---------- S3 klep pelampung biru ----------
/** Klep jadi tampak luar */
function klepBiru(g, x, y, s, th = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  rrect(g, -220, -34, 90, 68, 6); ink(g, '#F4F7FA', 7); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-208 + i * 20, -30); g.lineTo(-200 + i * 20, 30); g.strokeStyle = '#A8B6C6'; g.lineWidth = 6; g.stroke(); }
  rrect(g, -134, -62, 34, 124, 10); ink(g, '#1F6FC4', 7);
  rrect(g, -104, -74, 190, 148, 28); ink(g, '#2F86EA', 8); g.fillStyle = 'rgba(255,255,255,0.45)'; rrect(g, -84, -60, 150, 14, 7); g.fill();
  rrect(g, -50, 72, 84, 60, 8); ink(g, '#1F6FC4', 7);
  g.save(); g.translate(70, -56); g.rotate(th); rrect(g, -14, -12, 190, 24, 10); ink(g, '#F4F7FA', 6); g.beginPath(); g.moveTo(160, 0); g.lineTo(160, 120); g.strokeStyle = INK; g.lineWidth = 18; g.stroke(); g.strokeStyle = '#CBD6E2'; g.lineWidth = 9; g.stroke(); rrect(g, 100, 112, 120, 150, 20); ink(g, '#58A9FF', 8); g.fillStyle = 'rgba(255,255,255,0.55)'; rrect(g, 114, 128, 14, 110, 7); g.fill(); ellipse(g, 0, 0, 11, 11); ink(g, '#FFD23F', 5); g.restore();
  g.restore();
}
function potongan(g, t, { op, press, level, plug }) { // op 1 = membran naik (terbuka); press 0..1 tekanan kamar atas; plug 1 = lubang pilot tertutup
  const X0 = 200, X1 = 760, cx = 480, seat = 640, rO = 70;
  // air bak
  A.water(g, 64, level, 952, 1286, t, { amp: 6, bubbles: 6, alpha: 0.9 });
  if (op > 0.05) A.stream(g, cx, 880, level + 6, 104 * (0.5 + op * 0.5), t, { k: op });
  // rumah klep
  rrect(g, X0 - 40, 330, X1 - X0 + 80, 520, 44); ink(g, '#2F86EA', 9); rrect(g, cx - rO - 34, 700, rO * 2 + 68, 182, 10); ink(g, '#2F86EA', 9); g.fillStyle = '#2F86EA'; g.fillRect(cx - rO - 29, 690, rO * 2 + 58, 100);
  // rongga
  const hole = () => { g.beginPath(); g.rect(X0, 372, X1 - X0, 430); }; const colP = `rgb(${Math.round(lerp(190, 60, press))},${Math.round(lerp(236, 170, press))},255)`;
  const memY = (x) => { const d = clamp(Math.min(x - X0, X1 - x) / 130); return seat - 8 - op * 78 * smooth(d) + (1 - smooth(d)) * -14; };
  g.save(); hole(); g.clip(); g.fillStyle = '#4DB9F7'; g.fillRect(X0, 372, X1 - X0, 430);
  // kamar atas
  g.beginPath(); g.moveTo(X0, 372); g.lineTo(X1, 372); for (let x = X1; x >= X0; x -= 10) g.lineTo(x, memY(x)); g.closePath(); g.fillStyle = colP; g.fill();
  // partikel tekanan kamar atas & bawah
  const R = U.rng(13); for (let i = 0; i < 70; i++) { const px = X0 + 14 + R() * (X1 - X0 - 28), py = R(), vis = i < 14 + press * 56; const jx = Math.sin(t * (6 + press * 8) + i * 2) * 5, jy = Math.cos(t * (7 + press * 8) + i) * 5; if (!vis) continue; const y = 384 + py * (memY(px) - 400); ellipse(g, px + jx, y + jy, 7, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#1565B8'; g.stroke(); }
  for (let i = 0; i < 26; i++) { const k = (t * (0.25 + op * 1.1) + i / 26) % 1; const right = i % 2; let px, py; if (op > 0.1) { px = k < 0.7 ? lerp(X0, cx - 40, k / 0.7) : cx - 30 + (i % 5) * 14; py = k < 0.7 ? 720 - Math.sin(k / 0.7 * 1.6) * 100 + (i % 4) * 14 : lerp(610, 860, (k - 0.7) / 0.3); if (right && k < 0.7) { px = lerp(X1 - 20, cx + 40, k / 0.7); } } else { px = right ? cx + rO + 60 + (i * 31) % 120 : X0 + 14 + (i * 37) % 130; py = 668 + (i * 53) % 110; px += Math.sin(t * 14 + i) * 5; py += Math.cos(t * 13 + i) * 5; } ellipse(g, px, py, 7, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#1565B8'; g.stroke(); }
  g.restore();
  g.lineWidth = 7; g.strokeStyle = INK; hole(); g.stroke();
  // tabung keluar (dudukan)
  g.fillStyle = op > 0.05 ? '#4DB9F7' : '#EAF7FF'; g.fillRect(cx - rO, seat, rO * 2, 246); if (op > 0.05) { g.save(); g.beginPath(); g.rect(cx - rO, seat, rO * 2, 246); g.clip(); for (let i = 0; i < 8; i++) { const k = (t * 2 + i / 8) % 1; g.beginPath(); g.moveTo(cx - 54 + (i * 41) % 110, seat + k * 230); g.lineTo(cx - 54 + (i * 41) % 110, seat + k * 230 + 40); g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round'; g.stroke(); } g.restore(); }
  for (const sx of [-1, 1]) { const x = cx + sx * (rO + 13); rrect(g, x - 13, seat, 26, 244, 5); ink(g, '#1F6FC4', 6); }
  // pipa masuk
  A.pipe(g, [[40, 726], [X0 + 2, 726]], 66, '#F4F7FA'); g.fillStyle = '#4DB9F7'; g.fillRect(40, 704, X0 - 36, 44); for (let i = 0; i < 4; i++) { const k = (t * (op > 0.1 ? 1.3 : 0.0) + i / 4) % 1; ellipse(g, 60 + k * 130, 726 + Math.sin(i * 3) * 10, 7, 7); g.fillStyle = '#fff'; g.fill(); }
  // membran karet
  g.beginPath(); for (let x = X0 - 6; x <= X1 + 6; x += 8) x < X0 ? g.moveTo(x, memY(X0)) : g.lineTo(x, memY(Math.min(X1, x))); g.strokeStyle = INK; g.lineWidth = 36; g.lineCap = 'butt'; g.stroke(); g.strokeStyle = '#FF7A3D'; g.lineWidth = 24; g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 5; g.stroke();
  // lubang kecil di membran (bypass)
  const hx = 268, hy = memY(hx); g.save(); g.translate(hx, hy); g.rotate(-0.12); g.fillStyle = '#BFEFFF'; g.fillRect(-7, -15, 14, 30); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(-8, -17); g.lineTo(-8, 17); g.moveTo(8, -17); g.lineTo(8, 17); g.stroke(); g.restore();
  for (let i = 0; i < 3; i++) { const k = (t * 1.6 + i / 3) % 1; if (press < 0.98) { ellipse(g, hx, hy + 40 - k * 90, 6, 6); ink(g, '#fff', 2.5); } }
  // lubang pilot atas + tuas pelampung
  const px = 660; g.fillStyle = colP; g.fillRect(px - 13, 326, 26, 50); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(px - 14, 330); g.lineTo(px - 14, 376); g.moveTo(px + 14, 330); g.lineTo(px + 14, 376); g.stroke();
  if (plug < 0.5) for (let i = 0; i < 4; i++) { const k = (t * 1.5 + i / 4) % 1; A.drop(g, px + (i - 1.5) * 10 + (i - 1.5) * k * 26, 320 - Math.sin(k * PI) * 40 + k * k * 30, 7, { lw: 2.5 }); }
  const fa = lerp(0.13, -0.045, plug); const pvx = 770, pvy = 290;
  poly(g, [[pvx - 22, 336], [pvx + 22, 336], [pvx + 8, pvy], [pvx - 8, pvy]]); ink(g, '#1F6FC4', 6);
  g.save(); g.translate(pvx, pvy); g.rotate(fa); rrect(g, -140, -12, 330, 24, 10); ink(g, '#F4F7FA', 6); rrect(g, px - pvx - 17, 8, 34, 26, 6); ink(g, '#33363F', 5); ellipse(g, 0, 0, 12, 12); ink(g, '#FFD23F', 5);
  g.restore(); const ex = pvx + Math.cos(fa) * 175, ey = pvy + Math.sin(fa) * 175; const fy = lerp(1010, 960, plug); g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex, fy - 60); g.strokeStyle = INK; g.lineWidth = 18; g.stroke(); g.strokeStyle = '#CBD6E2'; g.lineWidth = 9; g.stroke(); rrect(g, ex - 62, fy - 70, 124, 150, 20); ink(g, '#58A9FF', 8); g.fillStyle = 'rgba(255,255,255,0.55)'; rrect(g, ex - 48, fy - 54, 13, 110, 6); g.fill();
  return { memY, cx, px, hx, ex, fy, X0, X1, seat };
}
export function s3(g, t) {
  const c = (w, n) => cue('s3', w, n), tD = c('Dipakai') - 0.08, tY = c('Ya', 0) - 0.08, tA = c('Air', 0) - 0.08, tN = c('Jadi', 2) - 0.06; // "Jadi, yang nutup keran..."
  if (t < tD) { // botol hilang
    g.drawImage(L.bgKamarMandi(), 0, 0);
    bidik(g, t, SC.s3.start, () => {
      const P = (() => { g.save(); g.translate(0, 0); const r = penampang(g, t, 700, { flow: 1, botol: false }); g.restore(); return r; })();
      const kh = ramp(t, c('hilang') - 0.05, c('hilang') + 0.2); g.save(); g.translate(P.bx, P.by); g.setLineDash([18, 14]); rrect(g, -140, -56, 270, 112, 30); g.strokeStyle = '#F2383F'; g.lineWidth = 9; g.lineDashOffset = -t * 60; g.stroke(); g.setLineDash([]); strokeText(g, '?', 0, 4, { size: 110 + Math.sin(t * 9) * 8, fill: '#FFD23F' }); g.restore();
      besar(g, t, 'HILANG?!', 560, 250, 150, { t0: c('hilang') - 0.05, fill: '#FF5B5B', rot: -0.05 });
      santri(g, t, { x: 470, y: 1310, s: 1.2, pose: t > c('botolnya') ? 'shock' : 'idle', expr: t > c('botolnya') ? 'panic' : 'neutral', talk: true, look: 1 });
    });
  } else if (t < tY) { // dipakai bekal minum
    L.sunburst(g, t, '#FFB0C8', '#FFCCDB', { cy: 700 });
    bidik(g, t, tD, () => {
      const lv = 0.85 - ramp(t, tD, tY) * 0.6; santri(g, t, { x: 470, y: 1330, s: 1.75, pal: PAL.jingga, noPeci: true, noGlasses: true, pose: 'holdUp', expr: 'calm', headTilt: -10 });
      A.bottle(g, 600, 700, 1.5, { rot: -2.15 + Math.sin(t * 8) * 0.03, fill: lv, eyes: 'open', guard: false }); g.save(); g.translate(640, 560); g.rotate(0.3); g.beginPath(); g.moveTo(-60, 0); g.quadraticCurveTo(-58, -62, 0, -64); g.quadraticCurveTo(58, -62, 60, 0); g.closePath(); g.restore();
      besar(g, t, 'GLEK! GLEK!', 560, 300, 140, { t0: tD + 0.1, fill: '#8FE7FF', rot: 0.05 }); label(g, t, 'BEKAL MINUM', 300, 470, { t0: c('bekal'), size: 54, bg: '#FFF27A', rot: -0.07 });
      ayam(g, t, { x: 850, y: 1330, s: 1.6, flip: true, eye: 'wide', beakOpen: 0.6 });
    });
  } else if (t < tA) {
    L.sunburst(g, t, '#FFD968', '#FFE79C', { cy: 760 });
    bidik(g, t, tY, () => {
      const k = easeOutBack(ramp(t, c('pasang') - 0.1, c('pasang') + 0.35)); besar(g, t, 'PAKAI YANG JADI', 540, 270, 108, { t0: c('pasang'), rot: -0.03 });
      if (k > 0.02) { g.save(); g.translate(590, 700); g.scale(k, k); burst(g, 0, 40, 420, { fill: '#D9F6FF', inner: 0.86, points: 20, rot: t * 0.2, lw: 8 }); klepBiru(g, -40, -20, 1.45, Math.sin(t * 5) * 0.08); g.restore(); }
      santri(g, t, { x: 210, y: 1330, s: 1.25, pose: k > 0.5 ? 'point' : 'shrug', expr: k > 0.5 ? 'excited' : 'smug', talk: true });
      label(g, t, 'PELAMPUNG BIRU', 660, 1230, { t0: c('pelampung', 0), size: 64, bg: '#2F86EA', fg: '#fff', rot: 0.03 });
    });
  } else if (t < tN + 0.0) {
    const tM = c('menutup') + 0.1, tP = c('menumpuk'), tW = c('menang') - 0.1;
    const plug = smooth(ramp(t, c('naik') + 0.2, tM + 0.25)), press = smooth(ramp(t, tM + 0.3, c('karet') + 0.2)), op = 1 - smooth(ramp(t, tP + 0.2, c('Tekanannya') + 0.1)) * 0.75 - 0.25 * easeOutBack(ramp(t, tW, tW + 0.3));
    const level = lerp(1080, 985, smooth(ramp(t, tA, tM)));
    g.drawImage(L.bgPapan('s3', '#C9F3FF', '#D5F7DC'), 0, 0);
    bidik(g, t, tA, () => {
      santri(g, t, { x: 250, y: 196 + 415 * 1.15 - 128, s: 1.15, talk: true, expr: t > tW ? 'wow' : 'happy', look: 1 }); L.sheet(g, 50, 196, 980, 1096, { tape: null });
      g.save(); rrect(g, 56, 202, 968, 1084, 30); g.clip();
      const z = campur(t, [[tA, 540, 760, 1], [c('naik'), 540, 760, 1], [tM, 600, 600, 1.12], [c('karet') + 0.2, 540, 700, 1.02], [c('Tekanannya'), 540, 760, 1]]);
      let P; kamera(g, z[0], z[1], z[2], () => {
        P = potongan(g, t, { op: clamp(op), press, level, plug });
        if (t < tM) arrow(g, P.ex, 1180, P.ex, 1110, { color: '#FFD23F', width: 28, head: 50, prog: ramp(t, c('pelampung', 1), c('pelampung', 1) + 0.3) });
        tunjuk(g, t, 'lubang kecil', 470, 262, P.px, 318, { t0: c('menutup'), t1: c('Tekanannya') - 0.1, size: 36, bg: '#FFF27A' }); tunjuk(g, t, 'membran karet', 860, 610, 744, P.memY(735), { t0: tA + 0.35, t1: c('Tekanannya') - 0.1, size: 32 }); tunjuk(g, t, 'air masuk', 176, 900, 120, 724, { t0: tA + 0.15, t1: c('naik') + 0.35, size: 32, bg: '#D9F6FF' });
        if (t > c('Tekanannya')) { const k1 = easeOutBack(ramp(t, c('luas') - 0.1, c('luas') + 0.3)), k2 = 1 + 0.25 * easeOutBack(ramp(t, tW, tW + 0.3)); if (k1 > 0.25) { for (let i = 0; i < 6; i++) { const x = 245 + i * 94; arrow(g, x, 470, x, 470 + 130 * k1 * k2, { color: '#FF5B5B', width: 24, head: 46 }); } for (const x of [300, 660]) arrow(g, x, 792, x, 792 - 96 * k1, { color: '#4CD97B', width: 22, head: 42 }); } chip(g, 'TEKANAN SAMA', 480, 430, { size: 40, bg: '#FFF27A', scale: vis(t, c('sama') - 0.1, c('luas') + 0.1, 0.2, 0.15) }); }
      });
      g.restore();
      if (t > c('di', 1) - 0.1) { // papan perbandingan
        const k = easeOutBack(ramp(t, c('di', 1) - 0.1, c('di', 1) + 0.25)); g.save(); g.translate(430, 1140); g.scale(k, k); rrect(g, -350 + 6, -112 + 10, 700, 236, 26); g.fillStyle = 'rgba(40,20,10,0.25)'; g.fill(); rrect(g, -350, -112, 700, 236, 26); ink(g, '#FFFDF2', 7); const win = t > tW ? 1 + Math.sin((t - tW) * 14) * 0.03 : 1;
        g.save(); g.translate(0, -76); rumus(g, 'F = P × A', 0, 0, 44, { color: '#5B6B7C' }); g.restore(); g.save(); g.translate(0, -8); g.scale(win, win); rumus(g, 'ATAS ↓ : 50 kPa × 8 cm² = [40 N]'.replace(' ↓', ''), 0, 0, 44, { hi: '#E63946' }); g.restore(); g.save(); g.translate(0, 62); if (t > c('besar') - 0.1) rumus(g, 'BAWAH: 50 kPa × 3 cm² = [15 N]', 0, 0, 44, { hi: '#1F9D55' }); g.restore(); g.restore(); }
      label(g, t, 'MENUTUP!', 420, 258, { t0: tW + 0.1, size: 66, bg: '#FF5B5B', fg: '#fff', rot: -0.04 });
    });
  } else { // air menutup kerannya sendiri
    g.drawImage(L.bgKamarMandi(), 0, 0);
    bidik(g, t, tN, () => {
      const tS = c('airnya'); const kc = smooth(ramp(t, tS - 0.3, tS + 0.5)); A.faucet(g, 250, 560, 3.0, { handle: lerp(-0.5, 0, kc) + (kc > 0 && kc < 1 ? Math.sin(t * 40) * 0.05 : 0) }); if (kc < 0.95) A.stream(g, 250 + 98 * 3, 560 + 50 * 3, 1290, 90 * (1 - kc) + 8, t, { k: 1 - kc }); else A.drip(g, 544, 712, 1290, t, { r: 16, period: 1.1 });
      const kj = easeOutBack(ramp(t, tS - 0.35, tS + 0.1), 1.4); if (kj > 0.02) { g.save(); g.translate(400, lerp(-200, 330, kj)); U.tetesKekar(g, t, 0, 0, 1.0, { flex: 0.75 + Math.sin(t * 12) * 0.25 * kc }); g.restore(); }
      santri(g, t, { x: 850, y: 1320, s: 1.42, pose: t > tS ? 'shock' : 'think', expr: t > tS ? 'wow' : 'neutral', talk: true, look: -1, flip: false });
      besar(g, t, 'AIR NUTUP AIR!', 560, 1190, 104, { t0: c('sendiri') - 0.05, fill: '#8FE7FF', rot: -0.04 });
    });
  }
}
