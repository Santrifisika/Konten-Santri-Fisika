// Bagian A: sampul, antrean mandi, judul, keran botol, klep pelampung biru.
import * as U from '../umum.mjs';
import * as L from '../../template/lib/latar.mjs';
import * as A from '../../template/lib/air.mjs';
import { KR, SK, PJ, sudutBotol, bukaan, bakBotol, lensaKeran, otovalv, potongOtovalv, OV } from './alat.mjs';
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

// ---------- S2 keran putar + botol ----------
export function s2(g, t) {
  const c = (w, n) => cue('s2', w, n), tK = c('Kasih') - 0.1, tE = c('Tempel') - 0.1, tA = c('Air', 0) - 0.1, tB = c('Air', 1) - 0.05, tR = c('sejajar'), tM = c('Tiga') - 0.08, tD = c('Air', 3) - 0.08, tL = c('Tanpa') - 0.02, end = SC.s2.stop;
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
  } else if (t < tE) { // penjaga baru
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
    const lvl = kurva(t, [[tB, 1150], [c('terangkat') - 0.1, 1040], [c('memutar'), 880], [tR + 0.25, KR.y], [tD + 0.2, KR.y], [c('turun') + 0.45, 975], [end, 960]]);
    const th = sudutBotol(lvl), k = bukaan(th);
    g.drawImage(L.bgPapan('s2', '#FFE7A3', '#FFC9B0'), 0, 0);
    const z = campur(t, [[tA - 0.15, 400, 800, 1.55], [tA + 0.35, 540, 760, 1]]);
    bidik(g, t, tE, () => {
      kamera(g, z[0], z[1], z[2], () => {
        const kt = easeOutBack(ramp(t, c('tutupnya') - 0.1, c('gagang') + 0.15), 1.2), lepas = (1 - kt) * 330;
        const P = bakBotol(g, t, lvl, { th, k, botol: kt >= 1 });
        if (kt < 1) { g.save(); g.translate(P.bx + Math.cos(th) * lepas + lepas * 0.5, P.by + Math.sin(th) * lepas * 0.2); g.rotate(th); A.bottle(g, 0, 0, SK, { rot: -PI / 2, eyes: null }); g.restore(); }
        // zoom: bagian yang ditempel
        tunjuk(g, t, 'gagang keran putar', 600, 560, KR.x + 30, KR.y - 22, { t0: c('gagang') - 0.05, t1: tA - 0.05, size: 32 }); tunjuk(g, t, 'tutup botol ditempel', 610, 830, KR.x + 28, KR.y + 76, { t0: c('keran', 0), t1: tA - 0.05, size: 32, bg: '#FFF27A' });
        // garis permukaan saat rebah
        const kg = ramp(t, tR - 0.05, tR + 0.35); if (kg > 0 && t < tD) { g.save(); g.setLineDash([22, 14]); g.beginPath(); g.moveTo(140, KR.y); g.lineTo(lerp(140, KR.x - 54, kg), KR.y); g.moveTo(764, KR.y); g.lineTo(lerp(764, 944, kg), KR.y); g.strokeStyle = '#F2383F'; g.lineWidth = 7; g.stroke(); g.restore(); }
        // gaya apung mendorong botol, gagang ikut berputar
        const kF = easeOutBack(ramp(t, c('terangkat') - 0.05, c('terangkat') + 0.3)); if (kF > 0.02 && t < tD) { const ax = P.bx + 20, ay = P.by + 96; arrow(g, ax, ay + 160, ax, ay + 160 - 150 * kF, { color: '#FFD23F', width: 32, head: 62 }); label(g, t, 'GAYA APUNG', ax, ay + 205, { t0: c('gaya', 0) - 0.05, t1: tR - 0.15, size: 38, bg: '#FFF27A' }); label(g, t, '3 N', ax + 92, ay + 100, { t0: tM, t1: tD - 0.1, size: 52, bg: '#FFD23F' }); }
        if (t > c('memutar') - 0.1 && t < tR + 0.2) { g.save(); g.translate(KR.x, KR.y); g.beginPath(); g.arc(0, 0, 92, 1.25, 0.12, true); g.strokeStyle = '#fff'; g.lineWidth = 20; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#F2545B'; g.lineWidth = 11; g.stroke(); poly(g, [[70, 26], [112, 26], [94, -14]]); ink(g, '#F2545B', 4); g.restore(); }
        // lengan 12 cm
        if (t > c('lengan') - 0.1 && t < tD) { const kk = easeOut(ramp(t, c('lengan') - 0.1, c('lengan') + 0.35)), y = KR.y - 112, x1 = KR.x, x2 = lerp(x1, P.bx, kk); for (const [cc, lw] of [['#fff', 15], ['#2F66BC', 8]]) { g.beginPath(); g.moveTo(x1, y); g.lineTo(x2, y); g.moveTo(x1, y - 20); g.lineTo(x1, y + 20); g.moveTo(x2, y - 20); g.lineTo(x2, y + 20); g.strokeStyle = cc; g.lineWidth = lw; g.lineCap = 'round'; g.stroke(); } if (kk > 0.8) chip(g, '12 cm', (x1 + P.bx) / 2, y, { size: 40, bg: '#2F66BC', fg: '#fff' }); }
      });
      // kaca pembesar: isi keran
      lensaKeran(g, t, 800, 320, 136, th, easeOutBack(ramp(t, tA + 0.3, tA + 0.65)));
      const kl = easeOutBack(ramp(t, c('terbuka', 0) - 0.2, c('terbuka', 0) + 0.1)); if (kl > 0.02 && t < tL) { const tt = k < 0.03; const kp = tt ? 1 + 0.18 * Math.sin(ramp(t, c('tertutup') - 0.1, c('tertutup') + 0.35) * PI) : 1; if (!(tt && t < c('tertutup') - 0.1)) chip(g, tt ? 'TERTUTUP' : 'TERBUKA', 800, 484, { size: 46 * kp, bg: tt ? '#F2383F' : '#2EB872', fg: '#fff', scale: kl }); }
      const kq = ramp(t, tD + 0.02, c('turun') + 0.3); if (kq > 0 && kq < 1) { g.save(); g.globalAlpha *= clamp(kq * 6) * clamp((1 - kq) * 6); const gy = kq < 0.5 ? lerp(560, lvl + 6, easeInOut(kq * 2)) : lerp(lvl + 6, 540, easeInOut(kq * 2 - 1)); A.gayung(g, 830, gy, 1.6, { rot: kq < 0.5 ? -0.25 : 0, full: kq > 0.45 }); g.restore(); }
      label(g, t, 'BOTOL SEJAJAR AIR', 400, 1000, { t0: tR, t1: tM - 0.1, size: 58, bg: '#FFF27A', rot: -0.03 });
      kartu(g, t, 395, 1130, 560, [{ txt: 'τ = F × l', size: 60 }, { t: c('dua') - 0.05, txt: '3 N × 12 cm', size: 46, color: '#5B6B7C' }, { t: c('itulah'), txt: 'τ = [36 N·cm]', size: 66 }], { t0: tM, t1: tD - 0.05, title: 'MOMEN GAYA' });
      santri(g, t, { x: 880, y: 1315, s: 0.98, pose: t < tR ? 'pointL' : t < tD ? 'pointUp' : 'idle', expr: t > tL ? 'excited' : 'happy', talk: true, look: -1, alpha: smooth(ramp(t, tA, tA + 0.25)) });
      if (t > tL) { const k = easeOutBack(ramp(t, tL, tL + 0.3), 2.2); g.save(); g.translate(560, 1090); g.scale(k, k); g.rotate(-0.06); rrect(g, -320, -120, 640, 250, 40); ink(g, '#FFF27A', 10); strokeText(g, 'TANPA LISTRIK!', 60, 8, { size: 72, lw: 18 }); g.save(); g.translate(-250, 6); rrect(g, -34, -30, 68, 74, 16); ink(g, '#fff', 7); for (const x of [-15, 15]) { rrect(g, x - 6, -62, 12, 32, 3); ink(g, '#CBD6E2', 5); } g.beginPath(); g.moveTo(0, 44); g.quadraticCurveTo(0, 84, -30, 90); g.strokeStyle = INK; g.lineWidth = 9; g.stroke(); g.restore(); U.stempelSilang(g, -250, 6, 58, ramp(t, tL + 0.15, tL + 0.45)); g.restore(); }
    });
  }
}

// ---------- S3 otovalv ----------
export function s3(g, t) {
  const c = (w, n) => cue('s3', w, n), tD = c('Dipakai') - 0.08, tY = c('Ya', 0) - 0.08, tA = c('Air', 0) - 0.08, tN = c('Jadi', 2) - 0.06; // "Jadi, yang nutup keran..."
  if (t < tD) { // botol hilang
    g.drawImage(L.bgKamarMandi(), 0, 0);
    bidik(g, t, SC.s3.start, () => {
      const P = bakBotol(g, t, 1010, { botol: false, th: 1.3 }); g.save(); g.translate(P.bx, P.by); g.rotate(1.3); g.setLineDash([18, 14]); rrect(g, -190, -84, 400, 168, 40); g.strokeStyle = '#F2383F'; g.lineWidth = 9; g.lineDashOffset = -t * 60; g.stroke(); g.restore(); g.setLineDash([]); strokeText(g, '?', P.bx + 8, P.by, { size: 150 + Math.sin(t * 9) * 8, fill: '#FFD23F' });
      besar(g, t, 'HILANG?!', 560, 250, 150, { t0: c('hilang') - 0.05, fill: '#FF5B5B', rot: -0.05 });
      santri(g, t, { x: 720, y: 1310, s: 1.2, pose: t > c('botolnya') ? 'shock' : 'idle', expr: t > c('botolnya') ? 'panic' : 'neutral', talk: true, look: -1 });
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
      if (k > 0.02) { g.save(); g.translate(590, 700); g.scale(k, k); burst(g, 0, 40, 420, { fill: '#D9F6FF', inner: 0.86, points: 20, rot: t * 0.2, lw: 8 }); otovalv(g, -20, 40, 1.7); g.restore(); }
      santri(g, t, { x: 210, y: 1330, s: 1.25, pose: k > 0.5 ? 'point' : 'shrug', expr: k > 0.5 ? 'excited' : 'smug', talk: true });
      label(g, t, 'OTOVALV', 640, 1165, { t0: c('otovalv') - 0.03, size: 84, bg: '#2F86EA', fg: '#fff', rot: 0.03 }); label(g, t, 'keran pelampung otomatis', 640, 1270, { t0: c('otovalv') + 0.15, size: 42 });
    });
  } else if (t < tN + 0.0) {
    const tS = c('Sedikit') - 0.1, tB = c('Begitu') - 0.08, tT = c('tersumbat'), tP = c('Tekanannya') - 0.05, tW = c('karet', 1), tU = c('naik', 1);
    const apung = smooth(ramp(t, tB + 0.15, tT + 0.1)), press = smooth(ramp(t, tT + 0.25, c('terjebak') + 0.45));
    const op = smooth(ramp(t, c('karet', 0) - 0.05, c('turun') + 0.1)) * (1 - smooth(ramp(t, tW + 0.05, tU + 0.2)));
    const level = kurva(t, [[tA, 1085], [tB, 1000], [tT + 0.1, 850], [tN, 846]]);
    g.drawImage(L.bgPapan('s3', '#C9F3FF', '#D5F7DC'), 0, 0);
    bidik(g, t, tA, () => {
      santri(g, t, { x: 850, y: 196 + 415 * 1.15 - 128, s: 1.15, talk: true, expr: t > tW ? 'wow' : 'happy', look: -1 }); L.sheet(g, 50, 196, 980, 1096, { tape: null });
      g.save(); rrect(g, 56, 202, 968, 1084, 30); g.clip();
      const z = campur(t, [[tA, 540, 760, 1], [tS - 0.1, 540, 760, 1], [tS + 0.4, 400, 700, 1.7], [tB, 400, 715, 1.7], [tB + 0.4, 430, 800, 1.45], [tP - 0.1, 430, 760, 1.45], [tP + 0.3, 540, 760, 1]]);
      kamera(g, z[0], z[1], z[2], () => {
        const P = potongOtovalv(g, t, { op, press, apung, level }), my = P.memY(OV.jx);
        arrow(g, OV.cx, 226, OV.cx, 318, { color: '#2F66BC', width: 26, head: 50, prog: ramp(t, tA + 0.1, tA + 0.4) });
        label(g, t, 'air masuk', 640, 262, { t0: tA + 0.1, t1: tS - 0.1, size: 40, bg: '#D9F6FF' }); tunjuk(g, t, 'karet', 780, 650, 592, P.memY(592), { t0: c('karet', 0) - 0.05, t1: tS - 0.1, size: 40, bg: '#FFD9C2' }); label(g, t, 'ke bak', 936, 700, { t0: c('keran', 0), t1: tS - 0.1, size: 38, bg: '#D9F6FF' });
        // dorongan air masuk ke karet
        const kd = vis(t, c('karet', 0) - 0.05, tS - 0.05, 0.25, 0.15); if (kd > 0.3) for (const x of [288, 330, 540, 582]) arrow(g, x, 500 + op * 30, x, 500 + op * 30 + 62 * kd, { color: '#FF5B5B', width: 18, head: 36, lw: 4 });
        tunjuk(g, t, 'lubang jarum', 232, 520, OV.jx - 6, my, { t0: c('lubang', 0) - 0.05, t1: tB - 0.05, size: 27 }); tunjuk(g, t, 'lubang bawah', 232, 862, OV.px - 4, OV.base + 14, { t0: c('lubang', 1) - 0.05, t1: tB + 0.1, size: 27, bg: '#FFF27A' });
        if (t > tB && t < tT + 0.3) for (const x of [380, 512]) arrow(g, x, 1010, x, 1010 - 90 * ramp(t, tB + 0.1, tB + 0.4), { color: '#4CD97B', width: 22, head: 42 });
        label(g, t, 'TERSUMBAT!', 236, 936, { t0: tT, t1: tP - 0.1, size: 36, bg: '#F2383F', fg: '#fff', rot: -0.05 }); label(g, t, 'air terjebak', 652, 660, { t0: c('terjebak') - 0.15, t1: tP - 0.1, size: 34, bg: '#D9F6FF' });
        if (t > tP) { const k1 = easeOutBack(ramp(t, c('luas') - 0.1, c('luas') + 0.3)), k2 = 1 + 0.18 * Math.sin(ramp(t, tW, tW + 0.6) * PI);
          chip(g, 'TEKANAN SAMA', 430, 300, { size: 44, bg: '#FFF27A', scale: vis(t, c('sama') - 0.1, tU - 0.1, 0.2, 0.15) });
          if (k1 > 0.2) { for (const x of [284, 336, 526, 578]) arrow(g, x, P.plat - 84, x, P.plat - 84 + 64 * k1, { color: '#FF5B5B', width: 17, head: 34, lw: 4 }); for (const x of [272, 324, 376, 484, 536, 588]) arrow(g, x, OV.base - 6, x, OV.base - 6 - (OV.base - P.plat - 34) * Math.min(1, k1) * k2, { color: '#4CD97B', width: 21, head: 40, lw: 4 }); } }
      });
      g.restore();
      if (t > c('luas') - 0.1) { // papan perbandingan
        const k = easeOutBack(ramp(t, c('luas') - 0.1, c('luas') + 0.25)); g.save(); g.translate(430, 1130); g.scale(k, k); rrect(g, -352 + 6, -116 + 10, 704, 240, 26); g.fillStyle = 'rgba(40,20,10,0.25)'; g.fill(); rrect(g, -352, -116, 704, 240, 26); ink(g, '#FFFDF2', 7); const win = t > tW ? 1 + Math.sin((t - tW) * 14) * 0.03 : 1;
        rumus(g, 'F = P × A', 0, -76, 44, { color: '#5B6B7C' }); rumus(g, 'ATAS: 50 kPa × 5 cm² = [25 N]', 0, -8, 44, { hi: '#E63946' }); if (t > c('bawah', 2) - 0.1) { g.save(); g.translate(0, 62); g.scale(win, win); rumus(g, 'BAWAH: 50 kPa × 8 cm² = [40 N]', 0, 0, 44, { hi: '#1F9D55' }); g.restore(); } g.restore(); }
      label(g, t, 'MENUTUP!', 858, 640, { t0: tU, size: 52, bg: '#FF5B5B', fg: '#fff', rot: -0.05 });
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
