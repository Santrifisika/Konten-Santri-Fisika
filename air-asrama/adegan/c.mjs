// Bagian C: ultrasonik + ESP32 + HP (IoT), perayaan, ayat Al-Mulk 30, ajakan follow.
import * as U from '../umum.mjs';
import * as L from '../../template/lib/latar.mjs';
import * as A from '../../template/lib/air.mjs';
import * as E from '../../template/lib/elektronik.mjs';
import { getLogo } from '../../template/lib/overlays.mjs';
import { intip } from './b.mjs';
const { W, H, INK, clamp, lerp, ramp, smooth, easeOut, easeOutBack, easeInOut, easeOutElastic, ellipse, rrect, poly, ink, font, textW, strokeText, chip, arrow, measure, burst, cue, santri, ayam, balon, kamera, campur, kurva, bidik, goyang, rumus, kartu, tunjuk, label, besar, PAL, SC, vis, rng } = U;
const { KABEL, wire, node } = E; const PI = Math.PI;
const tag = (g, x, y, txt, col, size = 22) => chip(g, txt, x, y, { size, bg: col, fg: '#fff', padX: 8, padY: 3, lw: 3.5 });
const KIL = (g, x, y, r, t, ph = 0) => { const k = Math.abs(Math.sin(t * 3 + ph)); g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0); g.quadraticCurveTo(r * 0.18, r * 0.18, 0, r); g.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0); g.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r); ink(g, '#fff', 3, '#FFC93C'); g.restore(); };

// ---------- layar HP ----------
const HARI = [['Sen', 7.4], ['Sel', 7.1], ['Rab', 6.8], ['Kam', 6.5], ['Jum', 6.9], ['Sab', 6.2], ['Min', 6.0]]; // ribu liter — data contoh
function layarHP(g, w, h, t, T) { // T: {bar, liter, orang}
  g.fillStyle = '#EAF7FF'; g.fillRect(0, 0, w, h); g.fillStyle = '#2F9BE8'; g.fillRect(0, 0, w, 138); g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = font(40); g.fillStyle = '#fff'; g.fillText('Air Asrama', 26, 96); g.font = font(24); g.textAlign = 'right'; g.fillText('● online', w - 26, 98);
  // kartu tandon
  const kartuH = (y, hh) => { g.fillStyle = 'rgba(20,60,100,0.12)'; rrect(g, 22 + 4, y + 6, w - 44, hh, 22); g.fill(); rrect(g, 22, y, w - 44, hh, 22); ink(g, '#fff', 4, '#BFD9EA'); };
  kartuH(158, 176); rrect(g, 46, 180, 96, 132, 14); ink(g, '#F2FBFF', 5); g.save(); rrect(g, 48, 182, 92, 128, 12); g.clip(); A.water(g, 46, 310 - 128 * 0.95, 96, 312, t, { amp: 3, bubbles: 2, line: false, alpha: 1 }); g.restore();
  g.textAlign = 'left'; g.font = font(60); g.fillStyle = INK; g.fillText('95%', 166, 222); g.font = font(27); g.fillStyle = '#5B6B7C'; g.fillText('isi tandon', 168, 268); chip(g, 'POMPA MATI', w - 134, 226, { size: 25, bg: '#FF5B5B', fg: '#fff', lw: 4, padX: 12, padY: 5 }); ['#F2383F', '#FFC400', '#2F9BE8', '#2EB872'].forEach((c, i) => { ellipse(g, w - 194 + i * 40, 290, 13, 13); ink(g, c, 3.5); });
  // hari ini
  kartuH(352, 132); g.font = font(28); g.fillStyle = '#5B6B7C'; g.textAlign = 'left'; g.fillText('Pemakaian hari ini', 46, 388); g.font = font(66); g.fillStyle = INK; const v = Math.round(6000 * easeOut(T.liter) / 50) * 50; g.fillText(v.toLocaleString('id-ID') + ' L', 46, 444);
  // grafik batang mingguan (satu warna; hari ini lebih pekat)
  kartuH(502, 300); g.font = font(26); g.fillStyle = '#5B6B7C'; g.textAlign = 'left'; g.fillText('7 hari terakhir (ribu liter)', 46, 536); const bx = 50, bw = (w - 100) / 7, y0 = 760, mx = 170; g.fillStyle = '#C9DCE8'; g.fillRect(46, y0, w - 92, 3);
  HARI.forEach(([d, val], i) => { const q = easeOut(ramp(T.bar, i * 0.09, i * 0.09 + 0.4)), hh = val / 8 * mx * q, x = bx + i * bw + 7, ww = bw - 14, last = i === 6; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 - hh + 7); g.quadraticCurveTo(x, y0 - hh, x + 7, y0 - hh); g.lineTo(x + ww - 7, y0 - hh); g.quadraticCurveTo(x + ww, y0 - hh, x + ww, y0 - hh + 7); g.lineTo(x + ww, y0); g.closePath(); g.fillStyle = last ? '#1B76C9' : '#9CCBEE'; if (hh > 8) g.fill(); g.font = font(23); g.fillStyle = last ? INK : '#5B6B7C'; g.textAlign = 'center'; g.fillText(d, x + ww / 2, y0 + 22); if ((last || i === 0) && q > 0.9) { g.font = font(25); g.fillStyle = INK; g.fillText(val.toFixed(1).replace('.', ','), x + ww / 2, y0 - hh - 16); } });
  // per santri
  kartuH(820, 176); const k = easeOutBack(clamp(T.orang)); g.font = font(28); g.fillStyle = '#5B6B7C'; g.textAlign = 'left'; g.fillText('6.000 L ÷ 100 santri', 46, 856); if (k > 0.02) { g.save(); g.translate(46, 926); g.scale(k, k); g.font = font(92); g.fillStyle = '#1B76C9'; g.fillText('60 L', 0, 0); g.font = font(34); g.fillStyle = INK; g.fillText('per santri', 200, 16); g.restore(); }
  g.font = font(20); g.fillStyle = '#7B8B9A'; g.textAlign = 'center'; g.fillText('data contoh / simulasi', w / 2, h - 22);
}

// ---------- papan ESP32 ----------
function papanEsp(g, t, { lvl, pumpOn, build, flow, wifi }) {
  const B = (i) => clamp(build * 6 - i); L.sheet(g, 46, 208, 988, 1086);
  // tandon
  rrect(g, 78, 446, 252, 812, 24); ink(g, '#FFF1DE', 9); g.save(); rrect(g, 82, 450, 244, 804, 20); g.clip(); A.water(g, 78, lvl, 252, 1262, t, { amp: 4, bubbles: 5, alpha: 0.88 }); g.restore(); rrect(g, 78, 446, 252, 812, 24); g.lineWidth = 9; g.strokeStyle = '#FF8A34'; g.stroke(); rrect(g, 73, 441, 262, 822, 28); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  const pct = clamp((1244 - lvl) / (1244 - 520)); chip(g, `isi ${Math.round(pct * 100)}%`, 204, 1150, { size: 40, bg: '#fff' });
  const es = { x: 566, y: 682 }; const PL = ['5V', 'G5', 'G18', 'GND'], PR = ['G25', 'G26', 'G27', 'G33', 'G23', 'G19'];
  // pipa
  const po = { x: 880, y: 1262, s: 0.82 }; A.pipe(g, [[po.x - 46, po.y - 98], [po.x - 46, 1104], [352, 1104], [352, 486], [300, 486], [300, 510]], 18, '#F4F7FA', { flow: pumpOn, t }); if (pumpOn) A.stream(g, 300, 512, lvl + 4, 18, t);
  A.pipe(g, [[332, 1216], [600, 1216]], 24, '#F4F7FA', { flow, t }); A.faucet(g, 600, 1212, 0.62, {}); if (flow) A.stream(g, 600 + 61, 1242, 1284, 18, t); 
  // sensor & kabel kiri
  const us = E.ultrasonic(g, 204, 384, 0.82, { t }); const e = E.esp32(g, es.x, es.y, 1, { t, left: PL, right: PR, wifi });
  const lk = (p, y, x, q, col, pr, fl) => wire(g, [p, [p[0], y], [x, y], [x, q[1]], q], col, { prog: pr, flow: fl, t, w: 10 });
  const live = B(1) >= 1; lk(us.VCC, 262, 436, e.L(0), KABEL.plus, B(0), live); lk(us.TRIG, 282, 418, e.L(1), KABEL.sig, B(0.3), live); lk(us.ECHO, 302, 400, e.L(2), KABEL.hijau, B(0.6), live); lk(us.GND, 322, 382, e.L(3), KABEL.gnd, B(0.9), false);
  if (B(0.9) >= 1) { // pembagi tegangan di ECHO
    rrect(g, 384, 520, 34, 74, 8); ink(g, '#F3D9A8', 5); for (let i = 0; i < 3; i++) { g.fillStyle = ['#8B5A2B', '#1F1E24', '#F2383F'][i]; g.fillRect(388, 534 + i * 17, 26, 8); } }
  // catu daya
  const ps = E.usb5v(g, 566, 318, 0.8); wire(g, [ps.P, [ps.P[0], 408], [436, 408]], KABEL.plus, { flow: true, t, w: 10 }); node(g, 436, 408);
  // LED
  const cols = ['#2EB872', '#2F9BE8', '#FFC400', '#F2383F'], nama = [95, 70, 40, 10], ry = [330, 424, 518, 612], on = nama.map(n => pct * 100 >= n - 0.5);
  wire(g, [ps.N, [ps.N[0], 398], [650, 398], [650, 262], [985, 262], [985, 608]], KABEL.gnd, { w: 10, prog: B(1.2) });
  ry.forEach((y, i) => { const p = e.R(i), x = 692 + i * 17; wire(g, [p, [x, p[1]], [x, y], [772, y]], cols[i], { w: 9, prog: B(1.6 + i * 0.25), flow: on[i], t }); if (B(2 + i * 0.2) > 0) { g.save(); g.globalAlpha *= B(2 + i * 0.2); E.resistor(g, 812, y, 0.62, { bands: ['#F2383F', '#F2383F', '#8B5A2B', '#FFD23F'] }); wire(g, [[856, y], [889, y]], cols[i], { w: 9 }); wire(g, [[907, y - 7], [985, y - 7]], KABEL.gnd, { w: 9 }); E.led(g, 898, y - 46, cols[i], on[i] ? 1 : 0, 0.66); g.restore(); } });
  if (B(3) > 0.5) { g.font = font(23); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('4 × 220 Ω', 812, 650); }
  // relai & pompa
  const kr = B(3.2); if (kr > 0) { g.save(); g.globalAlpha *= kr; const re = E.relay(g, 862, 800, 0.74, { k: pumpOn ? 1 : 0, t }); const p = e.R(4); wire(g, [p, [712, p[1]], [712, re.IN[1]], re.IN], KABEL.ungu, { w: 10, flow: pumpOn, t, glow: pumpOn }); wire(g, [re.VCC, [760, re.VCC[1]]], KABEL.plus, { w: 8 }); tag(g, 746, re.VCC[1], '5V', '#F2383F', 18); wire(g, [re.GND, [760, re.GND[1]]], KABEL.gnd, { w: 8 }); tag(g, 744, re.GND[1], 'GND', '#3A3F4A', 18);
    wire(g, [re.COM, [968, re.COM[1]], [968, 930], [900, 930]], KABEL.plus, { w: 10, flow: pumpOn, t }); chip(g, '~ PLN', 866, 930, { size: 27, bg: '#fff', padX: 10, padY: 4, lw: 4 }); wire(g, [re.NO, [1004, re.NO[1]], [1004, 1120], [902, 1120], [902, po.y - 92]], KABEL.pink, { w: 10, flow: pumpOn, t, glow: pumpOn }); g.restore(); }
  A.pump(g, po.x, po.y, po.s, { on: pumpOn, t });
  // sensor aliran
  const kf = B(4.4); if (kf > 0) { const p = e.R(5); wire(g, [p, [680, p[1]], [680, 1040], [480, 1040], [480, 1184]], KABEL.sig, { w: 10, prog: kf, flow: kf >= 1 && flow, t }); E.flowSensor(g, 480, 1216, 0.62 * easeOutBack(kf), { t, on: flow }); }
  return { e, us, pct };
}

export function s7(g, t) {
  const c = (w, n) => cue('s7', w, n), tY = c('Ya') - 0.08, tS = c('Sensor') - 0.1, tE = c('ESP') - 0.12, tH = c('semuanya') - 0.05, tK = c('Ketahuan') - 0.08, end = SC.s7.stop;
  if (t < tY) { // karatan
    g.drawImage(L.bgPapan('s7a', '#CFF6FF', '#9FE4FF'), 0, 0); A.water(g, -20, 330, W + 40, H + 20, t, { amp: 12, alpha: 0.85, bubbles: 16 });
    bidik(g, t, SC.s7.start, () => { const kr = ramp(t, c('lama-lama') - 0.3, c('karatan') + 0.2);
      [[200, KABEL.plus], [430, KABEL.hijau], [660, KABEL.hijau]].forEach(([x, col], i) => { const yy = 760 + i * 90 - (i === 0 ? 0 : 60); wire(g, [[x, -40], [x, yy]], col, { w: 40 }); rrect(g, x - 24, yy - 10, 48, 260, 12); ink(g, '#D9A441', 8); g.save(); rrect(g, x - 24, yy - 10, 48, 260, 12); g.clip(); g.fillStyle = `rgba(158,74,28,${kr * 0.9})`; g.fillRect(x - 30, yy - 20, 60, 290); const R = rng(9 + i); for (let k = 0; k < 16; k++) { ellipse(g, x - 24 + R() * 48, yy + R() * 250, 5 + R() * 9, 4 + R() * 6); g.fillStyle = `rgba(${90 + R() * 60},40,14,${kr})`; g.fill(); } g.restore(); if (kr > 0.4) for (let k = 0; k < 5; k++) { const q = (t * 0.5 + k / 5) % 1; g.save(); g.globalAlpha *= (1 - q) * kr; ellipse(g, x + Math.sin(k * 9) * 60 * (0.4 + q), yy + 150 + q * 260, 8, 6); ink(g, '#B4582A', 3); g.restore(); } });
      santri(g, t, { x: 870, y: 1330, s: 1.4, pose: t > c('karatan') - 0.1 ? 'facepalm' : 'think', expr: t > c('karatan') - 0.1 ? 'sad' : 'neutral', talk: true, look: -1 }); besar(g, t, 'KARATAN!', 420, 1210, 140, { t0: c('karatan') - 0.05, fill: '#FF9A5B', rot: -0.05 }); label(g, t, 'elektrolisis menggerogoti logam', 420, 1085, { t0: c('lama-lama') + 0.1, size: 38, bg: '#FFF27A' }); });
  } else if (t < tS) {
    L.sunburst(g, t, '#FFD968', '#FFE79C', { cy: 760 }); bidik(g, t, tY, () => { besar(g, t, 'UKUR AIR', 540, 270, 140, { t0: c('ukur') - 0.05, rot: -0.03 }); besar(g, t, 'TANPA NYENTUH!', 540, 410, 118, { t0: c('tanpa') - 0.05, fill: '#8FE7FF', rot: -0.03 }); const k = easeOutBack(ramp(t, tY + 0.1, tY + 0.45)); g.save(); g.translate(680, 830); g.scale(k, k); burst(g, 0, 0, 320, { fill: '#FFFDF2', inner: 0.86, points: 20, rot: t * 0.25, lw: 8 }); E.ultrasonic(g, 0, -40, 1.7, { t }); E.waves(g, 0, 120, 0, 290, t, { color: '#9B5DE5', n: 3, r: 60, w: 10 }); g.restore(); santri(g, t, { x: 230, y: 1330, s: 1.45, pose: 'pointUp', expr: 'smug', talk: true }); });
  } else if (t < tE) { // gema
    g.drawImage(L.bgPapan('s7b', '#E9DCFF', '#CDEBFF'), 0, 0);
    bidik(g, t, tS, () => {
      const TX = 350; A.tandon(g, TX, 1290, 600, 900, { cut: true, level: 0, t, lid: false }); const iy = 390 + 0.12 * 900 * 0.95, ix = TX - 252, face = 566, dasar = 1245, muka = lerp(face, dasar, 0.6 / 1.5);
      g.save(); rrect(g, ix, iy, 504, 1290 - 45 - iy, 22); g.clip(); A.water(g, ix, muka, 504, 1260, t, { amp: 4, bubbles: 6, alpha: 0.9 }); g.restore(); E.ultrasonic(g, TX, 494, 0.92, { t });
      // pulsa bunyi
      const t0 = c('menembakkan'), tM = c('menunggu') + 0.1, t1 = c('gemanya') + 0.35; const per = t1 - t0 + 0.9; let q = t; if (t > t1 + 0.4) q = t0 + ((t - t0) % per); const Tx = TX - 57, Rx = TX + 57;
      const paket = (y, dir, x, col) => { for (let i = 0; i < 3; i++) { const yy = y - dir * i * 24; if (yy < face || yy > muka) continue; const r = 46 - i * 5; g.beginPath(); dir > 0 ? g.arc(x, yy - r, r, 0.6, PI - 0.6) : g.arc(x, yy + r, r, PI + 0.6, -0.6); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 19; g.stroke(); g.strokeStyle = col; g.lineWidth = 10; g.stroke(); } };
      if (q > t0 && q < tM + 0.2) paket(lerp(face, muka + 40, ramp(q, t0, tM)), 1, lerp(Tx, TX, ramp(q, t0, tM)), '#9B5DE5'); if (q > tM && q < t1 + 0.1) paket(lerp(muka, face - 40, ramp(q, tM, t1)), -1, lerp(TX, Rx, ramp(q, tM, t1)), '#FF6FA5');
      if (Math.abs(q - tM) < 0.15) { ellipse(g, TX, muka, 70 * (1 + (q - tM) * 3), 12); g.strokeStyle = '#fff'; g.lineWidth = 8; g.stroke(); }
      const km = ramp(t, c('Jaraknya') - 0.1, c('Jaraknya') + 0.3); measure(g, 556, face, muka, null, { prog: km, color: '#F2383F', lw: 8 }); if (km > 0.6) chip(g, 's', 556, (face + muka) / 2, { size: 48, bg: '#FFF27A' });
      label(g, t, 'BUNYI', 186, 720, { t0: t0, t1: c('Jaraknya') - 0.1, size: 40, bg: '#9B5DE5', fg: '#fff' }); label(g, t, 'GEMA', 500, 720, { t0: tM, t1: c('Jaraknya') - 0.1, size: 40, bg: '#FF6FA5', fg: '#fff' });
      // jam
      const kj = easeOutBack(ramp(t, tS + 0.2, tS + 0.5)); const ms = t > t1 ? 3.5 : 3.5 * clamp((t - t0) / (t1 - t0)); g.save(); g.translate(850, 400); g.scale(kj, kj); rrect(g, -18, -168, 36, 34, 8); ink(g, '#FFB400', 6); ellipse(g, 0, 0, 136, 136); ink(g, '#fff', 9); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 112, -PI / 2, -PI / 2 + ms / 3.5 * PI * 2); g.closePath(); g.fillStyle = '#E4D2FF'; g.fill(); strokeText(g, ms.toFixed(1).replace('.', ','), 0, -12, { size: 76, fill: '#fff' }); g.font = font(36); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('milidetik', 0, 52); g.restore();
      santri(g, t, { x: 868, y: 1315, s: 1.3, pose: t > c('dibagi') ? 'pointUp' : 'pointL', expr: t > c('dibagi') ? 'excited' : 'happy', talk: true });
      kartu(g, t, 392, 1070, 580, [{ txt: 's = v × t ÷ 2', size: 74 }, { t: c('waktu'), txt: '340 m/s × 0,0035 s ÷ 2', size: 41, color: '#5B6B7C' }, { t: c('dua', 0) - 0.05, txt: 's ≈ [0,6 m]', size: 72 }], { t0: c('Jaraknya') - 0.05, title: 'JARAK DARI GEMA', titleBg: '#9B5DE5' });
      if (t > c('pulang') - 0.1) { label(g, t, 'pulang + pergi', 850, 640, { t0: c('pulang') - 0.05, size: 46, bg: '#FFF27A', rot: 0.05 }); }
    });
  } else if (t < tH) { // rangkaian ESP32
    g.drawImage(L.bgPapan('s7c', '#D9F4FF', '#FFF0C9'), 0, 0);
    const lvl = kurva(t, [[tE, 814], [c('menyalakan'), 760], [c('mematikan') + 0.2, 556], [end, 556]]), pumpOn = t < c('relai') + 0.05, build = lerp(0.35, 1.0, ramp(t, tE, tE + 2.0)) * (t < c('Ditambah') ? 0.74 : 1) + 0; const bf = t < c('Ditambah') ? Math.min(build, 0.72) : lerp(0.72, 1, ramp(t, c('Ditambah'), c('sensor', 1) + 0.15));
    const cam = campur(t, [[c('Ditambah') - 0.05, 540, 760, 1], [c('sensor', 1) + 0.2, 500, 1010, 1.35], [tH, 500, 1010, 1.38]]);
    bidik(g, t, tE, () => kamera(g, cam[0], cam[1], cam[2], () => { intip(g, t, 300, 208, { look: 1 }); const P = papanEsp(g, t, { lvl, pumpOn, build: bf, flow: t > c('Ditambah'), wifi: 1 });
      tunjuk(g, t, 'TRIG', 470, 240, 418, 470, { t0: tE + 0.5, t1: c('Ditambah'), size: 24, bg: '#FFF27A' }); tunjuk(g, t, 'ECHO lewat pembagi 1k : 2k', 236, 610, 392, 580, { t0: tE + 0.9, t1: c('mematikan'), size: 21, bg: '#D7FFE3' });
      if (pumpOn === false && t < c('Ditambah')) label(g, t, 'POMPA MATI', 868, 1030, { t0: c('relai') + 0.1, size: 40, bg: '#FF5B5B', fg: '#fff', textStroke: INK }); if (pumpOn) label(g, t, 'POMPA NYALA', 868, 1030, { t0: tE + 0.6, size: 36, bg: '#4CD97B', fg: '#fff', textStroke: INK });
      label(g, t, 'YF-S201: ±450 pulsa = 1 liter', 452, 1272, { t0: c('aliran') - 0.1, size: 25, bg: '#FFF27A', padY: 4, lw: 4 }); }));
  } else if (t < tK) { // HP
    L.sunburst(g, t, '#8BE4FF', '#B9F0FF', { cy: 740 });
    bidik(g, t, tH, () => { const k = easeOutBack(ramp(t, tH, tH + 0.4), 1.2); const z = campur(t, [[c('Hari') - 0.1, 540, 760, 1], [c('Hari') + 0.4, 560, 755, 1.05], [c('jadi') - 0.1, 560, 755, 1.06], [c('jadi') + 0.4, 560, 850, 1.14], [tK, 560, 850, 1.15]]);
      kamera(g, z[0], z[1], z[2], () => { santri(g, t, { x: 185, y: 1330, s: 1.35, pose: t > c('enam', 1) ? 'cheer' : 'point', expr: t > c('enam', 1) ? 'excited' : 'happy', talk: true, look: 1 });
        E.phone(g, 640, lerp(1900, 750, k), 600, 1100, (gg, w, h) => layarHP(gg, w, h, t, { bar: ramp(t, tH + 0.3, tH + 1.6), liter: ramp(t, c('enam', 0) - 0.4, c('liter', 0) + 0.2), orang: ramp(t, c('enam', 1) - 0.05, c('enam', 1) + 0.35) }), { rot: 0.02 }); }); });
  } else { // konser
    bidik(g, t, tK, () => { g.drawImage(L.bgKamarMandi(), 0, 0);
      for (const [x, a, col] of [[120, 0.5, 'rgba(255,111,165,0.40)'], [960, -0.5, 'rgba(155,93,229,0.36)'], [540, 0, 'rgba(255,210,63,0.45)']]) { const s = Math.sin(t * 2.2 + x) * 0.22 + a; poly(g, [[x, -20], [x + Math.sin(s - 0.16) * 1500, 1400], [x + Math.sin(s + 0.16) * 1500, 1400]]); g.fillStyle = col; g.fill(); }
      A.shower(g, 470, 330, 0.95, t, 1); santri(g, t, { x: 470, y: 1330, s: 1.7, foam: 0.9, noGlasses: true, pal: { ...PAL.jingga }, pose: 'holdUp', expr: 'excited', mouth: Math.abs(Math.sin(t * 8)) * 0.9 + 0.2, tilt: Math.sin(t * 6) * 5 }); A.gayung(g, 590, 760, 1.05, { rot: -2.2 + Math.sin(t * 6) * 0.1, full: false }); L.door(g, 170, 1330, 600, 430, '#7EE0A6', '#4DB57A', '3'); U.musik(g, t, 250, 620, 5); U.musik(g, t + 0.6, 760, 560, 4);
      const kn = easeOutBack(ramp(t, c('siapa') - 0.1, c('siapa') + 0.25)); if (kn > 0.02) { g.save(); g.translate(560, 290); g.scale(kn, kn); g.rotate(Math.sin(t * 30) * 0.012); rrect(g, -410 + 7, -92 + 11, 820, 190, 34); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fill(); rrect(g, -410, -92, 820, 190, 34); ink(g, '#fff', 8); rrect(g, -384, -58, 116, 116, 26); ink(g, '#2F9BE8', 6); A.drop(g, -326, 8, 30, { fill: '#fff' }); g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = font(46); g.fillStyle = INK; g.fillText('Kamar mandi 3', -240, -34); g.font = font(42); g.fillStyle = '#E63946'; g.fillText('20 menit = 120 liter!', -240, 26); g.font = font(24); g.fillStyle = '#7B8B9A'; g.fillText('contoh, debit 6 L/menit', -240, 68); g.restore(); }
      santri(g, t, { x: 905, y: 1330, s: 1.2, pose: 'pointL', expr: 'smug', talk: true }); });
  }
}

// ---------- S8 ----------
export function s8(g, t) {
  const c = (w, n) => cue('s8', w, n), tA = c('Antre') - 0.1;
  if (t < tA) {
    L.sunburst(g, t, '#FFD23F', '#FFE27A', { cy: 820 }); L.confetti(g, t, c('Selamat'), 130, { cy: 1100 });
    bidik(g, t, SC.s8.start, () => { besar(g, t, 'ASRAMA ANTI', 540, 270, 122, { t0: c('asrama') - 0.05, rot: -0.03 }); besar(g, t, 'KEHABISAN AIR!', 540, 405, 128, { t0: c('anti'), fill: '#8FE7FF', rot: -0.03 }); const hop = Math.abs(Math.sin(t * 6)) * 24;
      A.tandon(g, 175, 1290, 230, 300, {}); A.pump(g, 900, 1290, 1.0, { on: false, t }); santri(g, t, { x: 540, y: 1320, s: 1.75, pose: 'cheer', expr: 'excited', talk: true, hop }); A.bottle(g, 830, 960 - hop, 1.35, { eyes: 'open', guard: true, rot: 0.2 + Math.sin(t * 6) * 0.1 });
      ['#F2383F', '#FFC400', '#2F9BE8', '#2EB872'].forEach((cc, i) => E.led(g, 92 + i * 56, 930 - (i % 2) * 16, cc, 1, 0.55)); });
  } else {
    const tW = c('ayamnya') - 0.08; bidik(g, t, tA, () => { const z = campur(t, [[tW - 0.05, 540, 760, 1], [tW + 0.4, 650, 940, 1.35]]); kamera(g, z[0], z[1], z[2], () => {
      g.drawImage(L.bgKoridor(), 0, 0); [['#2FC6A0', '#1F9478', '1'], ['#FF8E72', '#D9604A', '2'], ['#58A9FF', '#2F7BD0', '3']].forEach(([a, b, n], i) => L.door(g, 70 + i * 350, 1238, 240, 540, a, b, n));
      const wx = (o, sp) => o + (t - tA) * sp; santri(g, t, { x: wx(120, 60), y: 1285, s: 1.28, pal: PAL.hijau, noGlasses: true, towel: '#58C9FF', pose: 'cheer', expr: 'excited', hop: Math.abs(Math.sin(t * 8)) * 12 }); santri(g, t, { x: wx(350, 60), y: 1285, s: 1.28, pal: PAL.pink, noPeci: true, towel: '#FFD23F', expr: 'happy', hop: Math.abs(Math.sin(t * 8 + 1)) * 12, pose: 'wave', wave: 'R' });
      ayam(g, t, { x: 690, y: 1300, s: 2.2, eye: 'happy', wings: t > tW ? 0.5 : 0, hop: t > tW ? Math.abs(Math.sin(t * 7)) * 16 : 0 }); // topi mandi
      const hy = t > tW ? Math.abs(Math.sin(t * 7)) * 16 : 0; g.save(); g.translate(778, 1012 - hy); g.beginPath(); g.moveTo(-62, 12); g.quadraticCurveTo(-60, -62, 0, -64); g.quadraticCurveTo(60, -62, 62, 12); g.closePath(); ink(g, '#FF9CC7', 7); for (let i = -2; i <= 2; i++) { ellipse(g, i * 26, 14, 16, 12); ink(g, '#FFD3E7', 5); } for (const [a, b] of [[-26, -22], [8, -40], [30, -14]]) { ellipse(g, a, b, 7, 7); g.fillStyle = '#fff'; g.fill(); } g.restore();
      for (let i = 0; i < 6; i++) { const R = [[520, 960], [600, 860], [860, 880], [930, 1000], [500, 1130], [900, 1140]][i]; KIL(g, R[0], R[1], 30, t, i * 1.1); }
      santri(g, t, { x: 960, y: 1300, s: 1.32, pose: 'chest', expr: t > tW ? 'calm' : 'happy', talk: true, flip: false });
      if (t > tW) for (let i = 0; i < 4; i++) { const k = (t * 0.6 + i / 4) % 1; g.save(); g.globalAlpha *= Math.sin(k * PI) * 0.9; g.beginPath(); const x0 = 545 + i * 26, y0 = 1010 - k * 60; g.moveTo(x0, y0); g.bezierCurveTo(x0 + 30, y0 - 26, x0 + 20, y0 - 50, x0 + 60, y0 - 70); g.strokeStyle = '#FF6FA5'; g.lineWidth = 8; g.lineCap = 'round'; g.stroke(); g.restore(); }
      balon(g, 640, 890, 'WANGI~', easeOutBack(ramp(t, c('wangi') - 0.05, c('wangi') + 0.25)), { size: 56, bg: '#FFE1F0' }); }); });
  }
}

// ---------- S9 ayat ----------
const AYAT = 'قُلۡ أَرَءَيۡتُمۡ إِنۡ أَصۡبَحَ مَآؤُكُمۡ غَوۡرٗا فَمَن يَأۡتِيكُم بِمَآءٖ مَّعِينِۭ';
const ARTI = 'Katakanlah (Muhammad), “Terangkanlah kepadaku jika sumber air kamu menjadi kering; maka siapa yang akan memberimu air yang mengalir?”'.split(' ');
let barisAyat = null;
function fajar(g, t) {
  g.drawImage(L.bgFajar(), 0, 0); L.cloud(g, 150 + Math.sin(t * 0.3) * 30, 210, 0.75, 0.95); L.cloud(g, 930 - Math.sin(t * 0.25) * 30, 180, 0.65, 0.95);
  // mata air mengalir
  const tp = (y) => { const k = (y - 1190) / (H - 1190); return [540 + Math.sin(k * 5) * 40 * k, lerp(34, 300, k)]; }; g.beginPath(); for (let y = 1190; y <= H; y += 20) { const [x, w] = tp(y); y === 1190 ? g.moveTo(x - w, y) : g.lineTo(x - w, y); } for (let y = H; y >= 1190; y -= 20) { const [x, w] = tp(y); g.lineTo(x + w, y); } g.closePath(); const gr = g.createLinearGradient(0, 1190, 0, H); gr.addColorStop(0, '#9BE8FF'); gr.addColorStop(1, '#2F9FE8'); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.fillStyle = gr; g.fill(); g.save(); g.clip(); for (let i = 0; i < 22; i++) { const k = ((t * 0.22 + i / 22) % 1), y = 1190 + k * k * (H - 1190), [x, w] = tp(y); g.beginPath(); const ox = Math.sin(i * 2.4) * w * 0.7; g.moveTo(x + ox - 20 * (0.5 + k), y); g.quadraticCurveTo(x + ox, y + 14 * (0.4 + k), x + ox + 30 * (0.5 + k), y); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 3 + k * 7; g.lineCap = 'round'; g.stroke(); } g.restore();
}
export function s9(g, t) {
  const c = (w, n) => cue('s9', w, n), tV = c('mendatangkan') - 0.15, tT = c('Katakanlah') - 0.1; fajar(g, t);
  santri(g, t, { x: lerp(195, 150, smooth(ramp(t, tV - 0.2, tV + 0.4))), y: 1318, s: lerp(0.92, 0.72, smooth(ramp(t, tV - 0.2, tV + 0.4))), pose: t > tV ? 'pray' : 'presentR', expr: 'calm', mouth: 0 });
  if (t < tV + 0.2) { const o = 1 - smooth(ramp(t, tV - 0.05, tV + 0.2)); g.save(); g.globalAlpha *= o; const it = [(k) => A.bottle(g, 0, 0, 1.0, { eyes: 'open' }), () => { g.scale(0.62, 0.62); E.esp32(g, 0, 0, 1, { t, left: ['', '', '', ''], right: ['', '', '', ''] }); }, () => A.pump(g, 0, 60, 1.0, { on: false, t })]; it.forEach((f, i) => { const k = easeOutBack(ramp(t, c('alat') - 0.2 + i * 0.15, c('alat') + 0.15 + i * 0.15)); if (k < 0.02) return; g.save(); g.translate(250 + i * 290, 640 + Math.sin(t * 2.4 + i) * 14); g.scale(k, k); ellipse(g, 0, 0, 128, 128); ink(g, 'rgba(255,255,255,0.92)', 7); g.save(); g.scale(0.78, 0.78); f(); g.restore(); g.restore(); }); g.restore(); label(g, t, 'cuma mengatur', 540, 850, { t0: c('cuma'), t1: tV - 0.1, size: 60, bg: '#fff' }); }
  const k = easeOut(ramp(t, tV, tV + 0.6)); if (k <= 0) return;
  g.save(); g.globalAlpha *= k; g.translate(0, (1 - k) * 40);
  const cx = 540, X = 60, Y = 186, CW = 960, CH = 810; g.fillStyle = 'rgba(120,80,10,0.25)'; rrect(g, X + 8, Y + 14, CW, CH, 46); g.fill(); rrect(g, X, Y, CW, CH, 46); ink(g, '#FFFBEC', 9, '#C98A12'); rrect(g, X + 20, Y + 20, CW - 40, CH - 40, 32); g.lineWidth = 4; g.strokeStyle = '#E9B949'; g.stroke();
  for (const [a, b] of [[X + 20, Y + 20], [X + CW - 20, Y + 20], [X + 20, Y + CH - 20], [X + CW - 20, Y + CH - 20]]) { g.save(); g.translate(a, b); for (const r of [0, PI / 4]) { g.save(); g.rotate(r); g.fillStyle = '#FFFBEC'; g.fillRect(-19, -19, 38, 38); g.strokeStyle = '#C98A12'; g.lineWidth = 5; g.strokeRect(-17, -17, 34, 34); g.restore(); } ellipse(g, 0, 0, 7, 7); g.fillStyle = '#2FA08A'; g.fill(); g.restore(); }
  // teks Arab: bungkus per kata, rata tengah
  const S = 94; g.font = `400 ${S}px AmiriQuran`; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; if (!barisAyat) { barisAyat = []; let cur = ''; for (const w of AYAT.split(' ')) { const n = cur ? cur + ' ' + w : w; if (g.measureText(n).width > 860) { barisAyat.push(cur); cur = w; } else cur = n; } barisAyat.push(cur); }
  g.fillStyle = '#0E5C46'; barisAyat.forEach((b, i) => g.fillText(b, cx, Y + 196 + i * 176)); g.direction = 'ltr';
  // terjemah, kata menyala mengikuti narasi
  const y1 = Y + 196 + barisAyat.length * 176 - 22, kT = smooth(ramp(t, tT - 0.3, tT + 0.2)); g.fillStyle = '#E9B949'; g.fillRect(cx - 150, y1 - 74, 300, 4);
  if (kT > 0) { g.save(); g.globalAlpha *= kT; const sz = 45, fm = font(sz, 'Baloo2Semi'); g.font = fm; g.textAlign = 'left'; g.textBaseline = 'middle'; const sp = g.measureText(' ').width; const lines = [[]]; let wd = 0; for (const w of ARTI) { const ww = g.measureText(w).width; if (wd + ww > 800) { lines.push([]); wd = 0; } lines[lines.length - 1].push([w, ww]); wd += ww + sp; }
    const V = U.TL.words.filter(w => w.sc === 's9' && w.s >= tT - 0.05); let vi = 0; const nm = (s) => s.toLowerCase().replace(/[^a-z]/g, ''); lines.forEach((ln, i) => { const tot = ln.reduce((a, b) => a + b[1], 0) + sp * (ln.length - 1); let x = cx - tot / 2; const y = y1 + i * 60; for (const [w, ww] of ln) { let st = 1; if (nm(w) === nm(V[vi]?.w || '')) { st = t >= V[vi].s - 0.05 ? (t < V[vi].e + 0.12 ? 2 : 1) : 0; vi++; } else st = t >= (V[vi]?.s ?? 0) - 0.05 ? 1 : 0; if (st === 2) { rrect(g, x - 8, y - 29, ww + 16, 56, 12); g.fillStyle = '#FFE28A'; g.fill(); } g.fillStyle = st ? '#241814' : '#8C7B66'; g.fillText(w, x, y + 3); x += ww + sp; } }); g.restore(); }
  chip(g, 'QS. Al-Mulk [67]: 30', cx, Y + CH + 6, { size: 48, bg: '#0E8A68', fg: '#fff', padX: 34 });
  g.restore();
}

// ---------- S10 ----------
export function s10(g, t) {
  const c = (w, n) => cue('s10', w, n), tF = c('Follow') - 0.1; L.sunburst(g, t, '#FFC93C', '#FFDD7A', { cy: 560 }); if (t > tF) L.confetti(g, t, tF + 0.2, 90, { cy: 1200 });
  if (t < tF) { bidik(g, t, SC.s10.start, () => { santri(g, t, { x: 540, y: 1320, s: 1.7, pose: 'chest', expr: 'happy', talk: true }); besar(g, t, 'HEMAT AIR', 540, 280, 160, { t0: c('Hemat') - 0.05, fill: '#8FE7FF', rot: -0.03 }); besar(g, t, '= TANDA SYUKUR', 540, 430, 104, { t0: c('tanda') - 0.05, rot: -0.03 }); A.faucet(g, 60, 700, 1.4, { handle: 0 }); A.drip(g, 197, 772, 1290, t, { r: 14, period: 1.4 }); ayam(g, t, { x: 880, y: 1320, s: 1.7, flip: true, eye: 'happy' }); }); return; }
  bidik(g, t, tF, () => {
    const im = getLogo(), kl = easeOutElastic(ramp(t, tF, tF + 0.8)); g.save(); g.translate(540, 420); g.scale(kl, kl); g.rotate(Math.sin(t * 1.6) * 0.03); ellipse(g, 8, 14, 216, 216); g.fillStyle = 'rgba(120,70,0,0.25)'; g.fill(); ellipse(g, 0, 0, 216, 216); ink(g, '#fff', 11); if (im) g.drawImage(im, -198, -198, 396, 396); g.restore();
    const press = vis(t, tF + 2.35, tF + 2.65, 0.1, 0.1), done = t > tF + 2.5; const kb = easeOutBack(ramp(t, tF + 0.25, tF + 0.6)); g.save(); g.translate(540, 760); g.scale(kb * (1 - press * 0.08) * (1 + Math.sin(t * 6) * 0.015), kb * (1 - press * 0.08)); rrect(g, -330 + 8, -72 + 14, 660, 148, 74); g.fillStyle = 'rgba(120,70,0,0.3)'; g.fill(); rrect(g, -330, -72, 660, 148, 74); ink(g, done ? '#2EB872' : '#F2383F', 10); strokeText(g, done ? 'MENGIKUTI ✓'.replace(' ✓', '') : '+ FOLLOW', done ? 26 : 0, 6, { size: done ? 76 : 88, lw: 16 }); if (done) { g.beginPath(); g.moveTo(-268, 4); g.lineTo(-244, 30); g.lineTo(-200, -26); g.strokeStyle = INK; g.lineWidth = 30; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 15; g.stroke(); } g.restore();
    besar(g, t, '@santrifisika', 540, 896, 88, { t0: tF + 0.45, fill: '#FFF27A' });
    santri(g, t, { x: 190, y: 1325, s: 0.92, pose: 'wave', wave: 'R', expr: 'excited', talk: true }); const pk = vis(t, tF + 2.15, tF + 2.75, 0.2, 0.25); ayam(g, t, { x: 880, y: 1325, s: 1.6, flip: true, eye: done ? 'happy' : 'open', hop: pk * 250, wings: pk, beakOpen: done && t < tF + 3.3 ? 1 : 0 }); if (done) balon(g, 850, 1080, 'PETOK!', easeOutBack(ramp(t, tF + 2.85, tF + 3.1)) * (1 - ramp(t, tF + 4.6, tF + 4.8)), { size: 48 });
    label(g, t, 'Belajar fisika,\nmakin dekat dengan\nSang Pencipta', 530, 1170, { t0: c('belajar') + 0.1, size: 42, bg: '#fff', padX: 24, padY: 14 });
  });
}
