// Bagian B: keran sensor wudu, saklar pelampung tandon, indikator LED.
import * as U from '../umum.mjs';
import * as L from '../../template/lib/latar.mjs';
import * as A from '../../template/lib/air.mjs';
import * as E from '../../template/lib/elektronik.mjs';
const { W, H, INK, clamp, lerp, ramp, smooth, easeOut, easeOutBack, easeInOut, easeOutElastic, ellipse, rrect, poly, ink, font, strokeText, chip, arrow, burst, cue, santri, ayam, balon, kamera, campur, kurva, bidik, goyang, rumus, kartu, tunjuk, label, besar, PAL, SC, vis, rng } = U;
const { KABEL, wire, node } = E; const PI = Math.PI;

export function intip(g, t, x, y, o = {}) { santri(g, t, { x, y: y + 415 * 1.15 - 138, s: 1.15, talk: true, expr: 'happy', pose: 'idle', ...o }); }
function tangan(g, x, y, s = 1) { // lengan dari kiri, telapak di (x,y)
  g.save(); g.translate(x, y); g.scale(s, s);
  rrect(g, -330, -34, 210, 74, 10); ink(g, '#2F66BC', 7); rrect(g, -146, -38, 34, 82, 8); ink(g, '#6C9BE0', 6);
  g.beginPath(); g.moveTo(-112, -26); g.lineTo(-20, -30); g.quadraticCurveTo(20, -34, 60, -26); g.lineTo(108, -18); g.quadraticCurveTo(124, -8, 108, 0); g.lineTo(66, 0); g.lineTo(112, 8); g.quadraticCurveTo(122, 18, 104, 24); g.lineTo(50, 24); g.quadraticCurveTo(0, 40, -112, 28); g.closePath(); ink(g, '#F8CFA2', 7);
  g.beginPath(); g.moveTo(-14, -26); g.quadraticCurveTo(10, -56, 40, -44); g.quadraticCurveTo(44, -30, 20, -22); ink(g, '#F8CFA2', 6); g.restore();
}
function tag(g, x, y, txt, col, k = 1) { chip(g, txt, x, y, { size: 24, bg: col, fg: '#fff', padX: 10, padY: 4, lw: 4, scale: k }); }
function langkah(g, t, n, x, y, t0) { const k = easeOutBack(ramp(t, t0, t0 + 0.3), 2.5); if (k < 0.02) return; g.save(); g.translate(x, y); g.scale(k, k); ellipse(g, 0, 0, 30, 30); ink(g, '#F2545B', 6); g.font = font(40); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 0, 4); g.restore(); }

// ---------- S4 wudu ----------
export function s4(g, t) {
  const c = (w, n) => cue('s4', w, n), tG = c('Ganti') - 0.1, tL = c('LED') - 0.1, tO = c('sinyal') - 0.05, tR = c('Rasulullah') - 0.12;
  if (t < tG) {
    bidik(g, t, SC.s4.start, () => kamera(g, ...campur(t, [[SC.s4.start, 540, 760, 1], [c('Kerannya'), 540, 760, 1], [c('orangnya'), 560, 790, 1.12], [tG, 570, 790, 1.15]]), () => {
      g.drawImage(L.bgWudu(), 0, 0); L.cloud(g, 200 + t * 6 % 60, 260, 0.7); L.cloud(g, 860, 330, 0.55);
      rrect(g, -30, 1110, W + 60, 120, 6); ink(g, '#9BE3D3', 7); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(0, 1122, W, 12);
      A.pipe(g, [[-20, 790], [W + 20, 790]], 34, '#F4F7FA', { flow: true, t }); for (const [x, on] of [[110, 1], [430, 1], [790, 1]]) { A.faucet(g, x, 850, 1.25, { handle: 0.4 }); A.stream(g, x + 122, 912, 1180, 40, t + x); }
      A.water(g, -30, 1178, W + 60, 1226, t, { amp: 6, alpha: 0.95, bubbles: 0 });
      santri(g, t, { x: 370, y: 1310, s: 1.5, pal: PAL.hijau, noGlasses: true, pose: 'present', expr: 'excited', mouth: Math.abs(Math.sin(t * 9)) }); santri(g, t, { x: 740, y: 1310, s: 1.5, pal: PAL.pink, noPeci: true, noGlasses: true, pose: 'think', expr: 'happy', mouth: Math.abs(Math.sin(t * 7 + 2)) * 0.6, flip: true });
      balon(g, 300, 640, 'Terus, terus?', easeOutBack(ramp(t, c('orangnya') - 0.1, c('orangnya') + 0.25)), { size: 46 }); balon(g, 740, 610, 'Jadi gini ceritanya…', easeOutBack(ramp(t, c('orangnya') + 0.25, c('orangnya') + 0.6)), { size: 46, bg: '#FFF27A' });
    }));
  } else if (t < tL) {
    L.sunburst(g, t, '#FFB0C8', '#FFCCDB', { cy: 760 });
    bidik(g, t, tG, () => { besar(g, t, 'KERAN SENSOR', 540, 270, 132, { t0: c('keran') - 0.05, fill: '#FFF27A', rot: -0.03 }); const k = easeOutBack(ramp(t, tG, tG + 0.35)); g.save(); g.translate(600, 760); g.scale(k, k); burst(g, 0, 0, 380, { fill: '#D9F6FF', inner: 0.85, points: 20, rot: t * 0.25, lw: 8 }); A.faucet(g, -200, -90, 2.4, { knob: '#33363F' }); rrect(g, -30, 44, 60, 40, 8); ink(g, '#33363F', 6); ellipse(g, 0, 64, 10, 10); g.fillStyle = '#F2383F'; g.fill(); E.waves(g, 0, 100, 0, 280, t, { color: '#FF4D8D', n: 4, r: 40 }); g.restore(); santri(g, t, { x: 210, y: 1320, s: 1.3, pose: 'point', expr: 'excited', talk: true }); });
  } else if (t < tR) {
    g.drawImage(L.bgPapan('s4', '#FFE0EC', '#D8ECFF'), 0, 0);
    const hOn = c('Ada') + 0.05, hOff = c('Tangan', 1) + 0.15; const hx = t < hOff ? lerp(-260, 215, easeOutBack(ramp(t, hOn, hOn + 0.4), 1.1)) : lerp(215, -330, smooth(ramp(t, hOff, hOff + 0.45)));
    const ada = t > c('memantul') - 0.05 && t < hOff + 0.1; const sig = t > tO && t < hOff + 0.15, ard = t > c('Arduino') && t < hOff + 0.3, rl = clamp(t < c('Tangan', 1) ? ramp(t, c('relai') + 0.05, c('relai') + 0.18) : 1 - ramp(t, hOff + 0.4, hOff + 0.5)), pump = (t > c('pompa') - 0.05 && t < hOff + 0.5), aq = pump ? smooth(ramp(t, c('pompa') + 0.05, c('pompa') + 0.3)) * (1 - smooth(ramp(t, hOff + 0.35, hOff + 0.5))) : 0;
    const cam = campur(t, [[tL, 215, 440, 2.25], [tO - 0.1, 215, 440, 2.35], [tO + 0.6, 540, 760, 1]]);
    bidik(g, t, tL, () => kamera(g, cam[0], cam[1], cam[2], () => {
      intip(g, t, 800, 208, { look: -1 }); L.sheet(g, 46, 208, 988, 1086);
      // rel daya
      const f = (k) => ({ flow: k, t }); const RP = 1192, RG = 1244;
      wire(g, [[84, RP], [980, RP]], KABEL.plus, { w: 13 }); wire(g, [[84, RG], [980, RG]], KABEL.gnd, { w: 13 });
      const IR = { x: 200, y: 560 }, ir = E.irModule(g, IR.x, IR.y, 1, { on: ada });
      // kabel
      wire(g, [ir.VCC, [ir.VCC[0], 690], [84, 690], [84, RP]], KABEL.plus, f(true)); wire(g, [ir.GND, [ir.GND[0], 722], [116, 722], [116, RG]], KABEL.gnd);
      const ar = E.arduino(g, 500, 900, 1, { t }); wire(g, [ar.V5, [ar.V5[0], RP]], KABEL.plus); wire(g, [ar.GND, [ar.GND[0], RG]], KABEL.gnd); node(g, ar.V5[0], RP); node(g, ar.GND[0], RG); node(g, 84, RP); node(g, 116, RG);
      const us = E.usb5v(g, 230, 1060, 0.9); wire(g, [us.P, [us.P[0], RP]], KABEL.plus, f(true)); wire(g, [us.N, [us.N[0], RG]], KABEL.gnd); node(g, us.P[0], RP); node(g, us.N[0], RG);
      const re = E.relay(g, 800, 560, 1, { k: rl, t }); wire(g, [[re.VCC[0], re.VCC[1]], [650, re.VCC[1]]], KABEL.plus); tag(g, 630, re.VCC[1], '+5V', '#F2383F'); wire(g, [re.GND, [650, re.GND[1]]], KABEL.gnd); tag(g, 630, re.GND[1], 'GND', '#3A3F4A');
      const D7 = ar.D(7), D2 = ar.D(2);
      wire(g, [D7, [D7[0], 742], [660, 742], [660, re.IN[1]], re.IN], KABEL.hijau, { ...f(ard), glow: ard }); wire(g, [ir.OUT, [ir.OUT[0], 772 - 0], [D2[0], 772], D2], KABEL.sig, { ...f(sig), glow: sig });
      wire(g, [re.COM, [945, re.COM[1]], [945, 700], [740, 700], [740, RP]].reverse(), KABEL.plus, { ...f(pump), glow: pump }); node(g, 740, RP);
      wire(g, [re.NO, [972, re.NO[1]], [972, 880], [764, 880], [764, 1062], [806, 1062]], KABEL.pink, { ...f(pump), glow: pump });
      wire(g, [[806, 1098], [782, 1098], [782, RG]], KABEL.gnd, f(pump)); node(g, 782, RG);
      A.pipe(g, [[923, 1020], [923, 944], [1010, 944], [1010, 262], [340, 262], [340, 306]], 20, '#EAF7FF', { flow: aq > 0, t }); E.miniPump(g, 866, 1080, 1, { on: pump, t });
      rrect(g, 318, 292, 44, 26, 6); ink(g, '#2FC6A0', 6);
      // baskom & air
      A.stream(g, 340, 320, 618, 26, t, { k: aq }); g.beginPath(); g.moveTo(282, 606); g.lineTo(404, 606); g.quadraticCurveTo(396, 662, 343, 664); g.quadraticCurveTo(290, 662, 282, 606); g.closePath(); ink(g, '#FFFFFF', 6);
      // cahaya inframerah
      const [tx, rx] = [ir.tx, ir.rx]; const lit = t > c('menembakkan') - 0.1; if (lit) { if (!ada) E.waves(g, tx[0], tx[1] - 6, tx[0], 226, t, { color: '#FF4D8D', n: 5, r: 20, w: 5 }); else { E.waves(g, tx[0], tx[1] - 6, tx[0] + 26, 356, t, { color: '#FF4D8D', n: 2, r: 15, w: 5 }); E.waves(g, tx[0] + 32, 352, rx[0], rx[1] - 4, t + 0.3, { color: '#FF9F1C', n: 2, r: 15, w: 5 }); E.glow(g, rx[0], rx[1] + 10, 40, '#FFD23F', 0.9); } }
      tangan(g, hx, 322, 0.92);
      // label tahap zoom
      const z1 = tO + 0.1; tunjuk(g, t, 'LED inframerah', 116, 500, tx[0], tx[1] + 18, { t0: tL + 0.2, t1: z1, size: 19, bg: '#FFE0EC' }); tunjuk(g, t, 'fotodioda', 330, 460, rx[0], rx[1] + 18, { t0: c('fotodioda') - 0.1, t1: z1, size: 20, bg: '#FFF27A' });
      label(g, t, '940 nm: mata hanya\nsanggup ±750 nm', 340, 372, { t0: c('nggak') - 0.05, t1: hOn + 0.1, size: 18, bg: '#fff', padX: 10, padY: 6, lw: 3 });
      label(g, t, 'MEMANTUL!', 356, 398, { t0: c('memantul'), t1: z1, size: 24, bg: '#FF9F1C', fg: '#fff', textStroke: INK, padX: 10, lw: 3, rot: -0.06 });
      // langkah
      langkah(g, t, 1, 64, 470, tO + 0.5); langkah(g, t, 2, 340, 800, c('Arduino')); langkah(g, t, 3, 690, 470, c('relai')); langkah(g, t, 4, 975, 1090, c('pompa'));
      tunjuk(g, t, 'OUT → D2', 400, 716, 420, 770, { t0: c('Arduino') - 0.1, t1: tR, size: 28, bg: '#FFF27A' }); tunjuk(g, t, 'D7 → IN', 566, 660, 600, 740, { t0: c('relai') - 0.1, t1: tR, size: 28, bg: '#D7FFE3' }); label(g, t, 'COM', 895, 666, { t0: c('relai') + 0.1, size: 22, bg: '#fff', padX: 8, padY: 3, lw: 3 }); label(g, t, 'NO', 905, 476, { t0: c('relai') + 0.1, size: 22, bg: '#fff', padX: 8, padY: 3, lw: 3 });
      label(g, t, t > hOff + 0.45 ? 'MATI' : 'NYALA!', 880, 1000 - 14, { t0: c('nyala') - 0.05, size: 40, bg: t > hOff + 0.45 ? '#CBD6E2' : '#4CD97B', fg: t > hOff + 0.45 ? INK : '#fff', textStroke: t > hOff + 0.45 ? null : INK });
    }));
  } else {
    L.sunburst(g, t, '#8FE8C8', '#BFF5DF', { cy: 700 });
    bidik(g, t, tR, () => {
      besar(g, t, '1 MUD', 540, 300, 200, { t0: c('satu', 0) - 0.05, fill: '#FFD23F', rot: -0.03 }); label(g, t, '≈ 0,6 – 0,75 liter', 540, 450, { t0: c('mud') + 0.1, size: 70, bg: '#fff' });
      const k = easeOutBack(ramp(t, tR + 0.1, tR + 0.45)); g.save(); g.translate(690, 860); g.scale(k, k); burst(g, 0, 0, 290, { fill: '#FFF7C9', inner: 0.86, points: 20, rot: t * 0.2, lw: 8 }); // bejana
      g.beginPath(); g.moveTo(-130, -60); g.quadraticCurveTo(-120, 110, 0, 114); g.quadraticCurveTo(120, 110, 130, -60); g.closePath(); ink(g, '#E9A95B', 9); ellipse(g, 0, -60, 130, 30); ink(g, '#FFE3B8', 8); ellipse(g, 0, -56, 108, 20); g.fillStyle = A.AIR.mid; g.fill(); g.beginPath(); g.moveTo(-96, -10); g.quadraticCurveTo(-80, 60, -30, 84); g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 12; g.lineCap = 'round'; g.stroke(); g.restore();
      santri(g, t, { x: 260, y: 1320, s: 1.5, pose: 'chest', expr: t > c('nggak', 1) ? 'wow' : 'calm', talk: true, look: 1 });
      label(g, t, 'HR. Bukhari & Muslim', 700, 1220, { t0: c('berwudu'), size: 44, bg: '#2FC6A0', fg: '#fff', textStroke: INK });
    });
  }
}

// ---------- S5 saklar pelampung ----------
function payung(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, -30); g.lineTo(0, 170); g.quadraticCurveTo(0, 196, 22, 190); g.strokeStyle = INK; g.lineWidth = 15; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#CBD6E2'; g.lineWidth = 7; g.stroke(); const cols = ['#F2545B', '#FFD23F', '#F2545B', '#FFD23F']; g.save(); g.beginPath(); g.moveTo(-190, 0); g.quadraticCurveTo(-170, -170, 0, -180); g.quadraticCurveTo(170, -170, 190, 0); for (let i = 0; i < 4; i++) { const x1 = 190 - i * 95; g.quadraticCurveTo(x1 - 47, -34, x1 - 95, 0); } g.closePath(); ink(g, cols[0], 8); g.clip(); g.fillStyle = cols[1]; poly(g, [[0, -180], [-95, 10], [0, 10]]); g.fill(); poly(g, [[0, -180], [95, 10], [200, 10]]); g.fill(); g.restore(); g.beginPath(); g.moveTo(-190, 0); g.quadraticCurveTo(-170, -170, 0, -180); g.quadraticCurveTo(170, -170, 190, 0); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); rrect(g, -7, -206, 14, 30, 5); ink(g, '#FFD23F', 5); g.restore(); }
function bandul(g, x, y, txt, float) { g.save(); g.translate(x, y); rrect(g, -50, -44, 100, 96, 26); ink(g, float ? '#FFD23F' : '#F2545B', 7); g.fillStyle = 'rgba(255,255,255,0.5)'; rrect(g, -36, -28, 12, 60, 6); g.fill(); rrect(g, -14, -60, 28, 20, 6); ink(g, '#33363F', 5); g.font = font(40); g.fillStyle = float ? INK : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 6, 8); g.restore(); }
function tali(g, x1, y1, x2, y2, slack) { const L0 = Math.hypot(x2 - x1, y2 - y1); g.beginPath(); g.moveTo(x1, y1); g.bezierCurveTo(x1 + slack, y1 + L0 * 0.3, x2 - slack, y1 + L0 * 0.7, x2, y2); g.strokeStyle = INK; g.lineWidth = 13; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#F7E3B0'; g.lineWidth = 6; g.stroke(); }
function saklar(g, t, x, y, on) { // kotak saklar; on 0..1
  rrect(g, x - 190, y - 112, 380, 218, 24); ink(g, '#5B7FD6', 8); rrect(g, x - 170, y - 92, 340, 178, 14); ink(g, '#F2F7FF', 6);
  const px = x - 128, py = y - 6, a = lerp(-0.2, 0.13, on), ex = px + Math.cos(a) * 262, ey = py + Math.sin(a) * 262;
  // pegas
  const sx = x + 66, sy = y - 88, ly = py + Math.sin(a) * 194; g.beginPath(); g.moveTo(sx, sy); const n = 7; for (let i = 1; i < n * 2; i++) g.lineTo(sx + (i % 2 ? 17 : -17), sy + (ly - sy) * i / (n * 2)); g.lineTo(sx, ly); g.strokeStyle = INK; g.lineWidth = 11; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = '#2EB872'; g.lineWidth = 5; g.stroke();
  // kontak
  rrect(g, x + 100, y + 48, 60, 18, 5); ink(g, '#FFB400', 5); g.save(); g.translate(px, py); g.rotate(a); rrect(g, -14, -11, 290, 22, 9); ink(g, on > 0.5 ? '#4CD97B' : '#CBD6E2', 6); rrect(g, 236, 9, 34, 14, 4); ink(g, '#FFB400', 4); g.restore(); ellipse(g, px, py, 13, 13); ink(g, '#F2545B', 5);
  if (on > 0.5) { E.glow(g, x + 130, y + 40, 34, '#FFF27A', 0.9); }
  return { rope: [x - 0, py + Math.sin(a) * 128 + 8], com: [x - 190, py], no: [x + 190, y + 57] };
}
export function s5(g, t) {
  const c = (w, n) => cue('s5', w, n), tP = c('Pasang') - 0.1, tJ = c('Jadi') - 0.15;
  if (t < tP) {
    bidik(g, t, SC.s5.start, () => {
      g.drawImage(L.bgHalaman(), 0, 0); L.cloud(g, 160 + (t * 12) % 80, 300, 0.8); L.cloud(g, 900, 230, 0.7); ellipse(g, 930, 420, 70, 70); ink(g, '#FFD23F', 7);
      A.tower(g, 640, 1250, 330, 330); A.stream(g, 446, 470, 1240, 40, t); A.tandon(g, 640, 900, 400, 470, {}); A.stream(g, 832, 470, 1240, 40, t + 0.3); A.water(g, 545, 400, 190, 436, t, { amp: 7, alpha: 1, bubbles: 0 }); A.pump(g, 880, 1290, 1.05, { on: true, t });
      // hujan ke arah maskot
      const R = rng(3); for (let i = 0; i < 26; i++) { const k = (t * 1.5 + R()) % 1; const x0 = 120 + R() * 330; if (Math.abs(x0 - 270) < 200 && k > 0.52) continue; A.drop(g, x0, 420 + k * 850, 11, { lw: 3 }); }
      santri(g, t, { x: 270, y: 1310, s: 1.4, pose: 'holdUp', expr: t > c('lupa') ? 'sad' : 'surprised', talk: true }); payung(g, 400, 760, 1.15);
      ayam(g, t, { x: 120, y: 1310, s: 1.05, eye: 'wide', look: 1 });
      label(g, t, 'HUJAN LOKAL', 280, 480, { t0: c('hujan'), size: 58, bg: '#58C9FF', fg: '#fff', textStroke: INK, rot: -0.05 });
    });
  } else if (t < tJ) {
    g.drawImage(L.bgPapan('s5', '#FFF0B8', '#FFD3C4'), 0, 0);
    const TX = 350, SY = 330;
    const lv = kurva(t, [[c('Tandon'), 1205], [c('nyala', 0), 1205], [c('naik') + 0.1, 1140], [c('mengapung', 0) - 0.05, 1010], [c('tetap'), 850], [c('ikut'), 770], [c('kendur'), 735], [c('KLIK'), 728], [c('Nyala', 2), 728], [c('turun') + 0.1, 900], [c('bawah', 2), 1075], [tJ, 1110]]);
    const yu = Math.min(770, lv + 4), yl = Math.max(yu + 112, Math.min(1046, lv + 6)); const fU = lv < 768, fL = lv < 1040;
    const tK = c('KLIK') + 0.02, tOn2 = c('bawah', 2) + 0.12; const tOn1 = c('menarik', 0) + 0.25; const on = t < tOn1 ? 0 : t < tK ? 1 : t < tOn2 ? 0 : 1; const onK = t < tOn1 + 0.1 && t >= tOn1 ? ramp(t, tOn1, tOn1 + 0.08) : t >= tK && t < tK + 0.08 ? 1 - ramp(t, tK, tK + 0.08) : t >= tOn2 ? ramp(t, tOn2, tOn2 + 0.08) : on;
    const T = (fU ? 0 : 1) + (fL ? 0 : 1); const [gx, gy] = goyang(t, tK, 14, 0.35);
    g.save(); g.translate(gx, gy);
    bidik(g, t, tP, () => kamera(g, ...campur(t, [[tP, 540, 760, 1], [c('kendur') - 0.1, 540, 760, 1], [c('pegas'), 420, 560, 1.38], [c('mati') + 0.25, 420, 560, 1.42], [c('Nyala', 2) + 0.1, 540, 760, 1]]), () => {
      // tandon dan isi
      A.tandon(g, TX, 1290, 600, 830, { cut: true, level: 0, t, lid: false });
      const ix = TX - 252, iy = 460 + 0.12 * 830 * 0.95, iw = 504, ib = 1248; g.save(); rrect(g, ix, iy, iw, ib - iy, 22); g.clip(); A.water(g, ix, lv, iw, ib + 6, t, { amp: 5, bubbles: 6, alpha: 0.9 }); if (on) A.stream(g, 560, iy + 44, lv + 4, 30, t); g.restore();
      // garis batas
      for (const [y, txt, col] of [[770, 'BATAS ATAS', '#F2545B'], [1040, 'BATAS BAWAH', '#2F66BC']]) { const k = ramp(t, c('naik'), c('naik') + 0.4); if (k > 0) { g.save(); g.setLineDash([20, 14]); g.beginPath(); g.moveTo(ix + 8, y); g.lineTo(ix + 8 + (iw - 16) * k, y); g.strokeStyle = col; g.lineWidth = 6; g.stroke(); g.restore(); chip(g, txt, ix + 96, y - 24, { size: 24, bg: col, fg: '#fff', padX: 9, padY: 3, lw: 3, scale: easeOutBack(k) }); } }
      // kabel saklar → pompa
      wire(g, [[TX + 190, SY + 57], [664, SY + 57], [664, 1004], [900, 1004], [900, 1160]], KABEL.plus, { flow: !!on, t, glow: !!on });
      A.pipe(g, [[806, 1150], [806, 1052], [706, 1052], [706, iy + 30], [560, iy + 30], [560, iy + 52]], 24, '#F4F7FA', { flow: !!on, t }); A.pump(g, 864, 1280, 1.05, { on: !!on, t });
      const S = saklar(g, t, TX, SY, onK); wire(g, [[60, SY - 6], S.com], KABEL.gnd); chip(g, '~ PLN', 82, SY - 50, { size: 28, bg: '#fff', padX: 10, padY: 3, lw: 4 });
      const sl = fU ? 46 * ramp(768 - lv, 0, 30) : 0, sl2 = fL ? clamp((1040 - lv) / 60) * 34 : 0; tali(g, S.rope[0], S.rope[1], TX, yu - 56, sl); tali(g, TX, yu + 50, TX, yl - 56, yl - yu > 120 ? sl2 : 0); bandul(g, TX, yu, 'W', fU); bandul(g, TX, yl, 'W', fL);
      if (!fL && t > c('dua-duanya') - 0.1) arrow(g, TX + 74, yl - 30, TX + 74, yl + 66, { color: '#FF5B5B', width: 22, head: 42 }); if (!fU && t > c('dua-duanya') - 0.1) arrow(g, TX + 74, yu - 30, TX + 74, yu + 66, { color: '#FF5B5B', width: 22, head: 42 }); if (fL && t > c('naik')) arrow(g, TX - 78, yl + 62, TX - 78, yl - 34, { color: '#FFF27A', width: 22, head: 42 }); if (fU) arrow(g, TX - 78, yu + 40, TX - 78, yu - 50, { color: '#FFF27A', width: 22, head: 42 });
      tunjuk(g, t, 'pegas', 540, 180, TX + 74, SY - 62, { t0: tP + 0.35, size: 32, bg: '#D7FFE3' });
      if (t > c('pegas') - 0.05 && t < tK + 1.0) arrow(g, TX + 122, SY + 30, TX + 122, SY - 78, { color: '#4CD97B', width: 24, head: 44, prog: ramp(t, c('pegas') - 0.05, c('pegas') + 0.25) });
      // panel tarikan tali
      const kp = easeOutBack(ramp(t, c('Tandon'), c('Tandon') + 0.35)); if (kp > 0.02) { g.save(); g.translate(862, 560); g.scale(kp, kp); g.fillStyle = 'rgba(40,20,10,0.22)'; rrect(g, -152 + 7, -262 + 11, 304, 540, 26); g.fill(); rrect(g, -152, -262, 304, 540, 26); ink(g, '#FFFDF2', 7); g.font = font(36); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TARIKAN TALI', 0, -222); rumus(g, 'T = W − F_A', 0, -176, 36, { color: '#5B6B7C' });
        [[2, '2W', 'tarik saklar', '#FF5B5B'], [1, 'W', 'bertahan', '#FFB400'], [0, '0', 'pegas menang', '#4CD97B']].forEach(([v, a, b, col], i) => { const y = -92 + i * 116, act = T === v && t > c('kosong'); const q = act ? 1 + Math.sin(t * 9) * 0.02 : 0.94; g.save(); g.translate(0, y); g.scale(q, q); g.globalAlpha *= act ? 1 : 0.42; rrect(g, -132, -48, 264, 98, 18); ink(g, act ? col : '#E8EDF2', 6); if (act) strokeText(g, a, 0, -12, { size: 54, lw: 12 }); else { g.font = font(50); g.fillStyle = INK; g.textAlign = 'center'; g.fillText(a, 0, -10); } g.font = font(26); g.fillStyle = INK; g.textAlign = 'center'; g.fillText(b, 0, 31); g.restore(); }); g.restore(); }
      label(g, t, on ? 'POMPA NYALA' : 'POMPA MATI', 860, 900, { t0: tOn1, size: 40, bg: on ? '#4CD97B' : '#FF5B5B', fg: '#fff', textStroke: INK });
      if (t > tK && t < c('Nyala', 2) + 0.1) { const q = easeOutElastic(ramp(t, tK, tK + 0.6)); g.save(); g.translate(560, 640); g.scale(q * 0.8, q * 0.8); g.rotate(-0.1); burst(g, 0, 0, 215, { fill: '#FFD23F', inner: 0.75, points: 16, lw: 8 }); strokeText(g, 'KLIK!', 0, 4, { size: 130 }); g.restore(); }
    }));
    g.restore();
  } else { // disko
    const beat = Math.floor(t * 5) % 4, cols = [['#FFB0E0', '#FFD3EE'], ['#A8F0C8', '#D0FAE2'], ['#FFE07A', '#FFF0B5'], ['#A9D8FF', '#D3ECFF']][Math.floor(t * 2) % 4]; const stop = t > c('nggak') + 9; L.sunburst(g, t * 3, cols[0], cols[1], { cy: 420, n: 18, speed: 0.5 });
    bidik(g, t, tJ, () => {
      g.beginPath(); g.moveTo(540, 0); g.lineTo(540, 300); g.strokeStyle = INK; g.lineWidth = 8; g.stroke(); g.save(); g.translate(540, 390); ellipse(g, 0, 0, 120, 120); ink(g, '#E6EEF7', 9); ellipse(g, 0, 0, 116, 116); g.clip(); const R = rng(5 + beat); for (let y = -120; y < 120; y += 34) for (let x = -120; x < 120; x += 34) { g.fillStyle = ['#FF8AC4', '#8BE4FF', '#FFF27A', '#fff', '#C39BF5'][Math.floor(R() * 5)]; g.fillRect(x + 2, y + 2, 30, 30); } g.restore();
      const hp = Math.abs(Math.sin(t * 11)) * 26; A.pump(g, 540, 1290, 1.7, { on: beat % 2 === 0, t }); A.pump; santri(g, t, { x: 230, y: 1310, s: 1.45, pose: beat % 2 ? 'pointUp' : 'point', expr: 'excited', talk: true, hop: hp, tilt: Math.sin(t * 11) * 6 }); ayam(g, t, { x: 850, y: 1310, s: 1.9, flip: beat % 2 === 0, eye: 'happy', wings: 1, hop: hp, beakOpen: beat % 2 }); U.musik(g, t, 540, 900, 5);
      besar(g, t, beat % 2 ? 'ON!' : 'OFF!', 540, 660, 170, { t0: tJ, fill: beat % 2 ? '#4CD97B' : '#FF5B5B' });
      U.stempelSilang(g, 540, 1180, 130, ramp(t, c('lampu') - 0.1, c('lampu') + 0.3)); label(g, t, 'dua batas = pompa awet', 540, 205, { t0: c('kedap-kedip'), size: 48, bg: '#fff' });
    });
  }
}

// ---------- S6 indikator LED ----------
const ROW = [{ y: 1135, hy: 1168, col: '#F2383F', n: '10%' }, { y: 930, hy: 952, col: '#FFC400', n: '40%' }, { y: 725, hy: 736, col: '#2F9BE8', n: '70%' }, { y: 520, hy: 520, col: '#2EB872', n: '100%' }];
function papanLed(g, t, { lvl, plus = 1, probes = [1, 1, 1, 1], rest = 1 }) {
  L.sheet(g, 46, 208, 988, 1086);
  const TX0 = 78, TX1 = 322;
  // tangki
  rrect(g, TX0, 420, TX1 - TX0, 838, 24); ink(g, '#FFF1DE', 9); g.save(); rrect(g, TX0 + 4, 424, TX1 - TX0 - 8, 830, 20); g.clip(); A.water(g, TX0, lvl, TX1 - TX0, 1262, t, { amp: 4, bubbles: 4, alpha: 0.88 }); g.restore(); rrect(g, TX0, 420, TX1 - TX0, 838, 24); g.lineWidth = 9; g.strokeStyle = '#FF8A34'; g.stroke(); rrect(g, TX0 - 5, 415, TX1 - TX0 + 10, 848, 28); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  const on = ROW.map((r, i) => probes[i] >= 1 && plus >= 1 && lvl < r.hy + 4);
  // kabel + ke dasar
  const us = { P: [882, 330], N: [934, 330] };
  wire(g, [us.P, [us.P[0], 366], [116, 366], [116, 1212]], KABEL.plus, { prog: plus, flow: on[0], t }); if (plus >= 1) { rrect(g, 107, 1204, 18, 26, 4); ink(g, '#D9A441', 4); }
  // rel
  if (rest > 0) { g.save(); g.globalAlpha *= clamp(rest * 1.5); wire(g, [us.P, [us.P[0], 366], [940, 366], [940, 1078]], KABEL.plus, { flow: on[0], t }); wire(g, [us.N, [us.N[0], 344], [992, 344], [992, 1197]], KABEL.gnd, { flow: on[0], t: -t }); g.restore(); }
  // ion bergerak dari + ke probe aktif
  ROW.forEach((r, i) => { if (!on[i]) return; for (let k = 0; k < 5; k++) { const q = (t * 0.45 + k / 5) % 1; const x = lerp(126, 236, q), y = lerp(1210, r.hy, q) + Math.sin(q * 9 + k) * 8; ellipse(g, x, y, 8, 8); ink(g, '#FFF27A', 3); } });
  ROW.forEach((r, i) => {
    const p = probes[i]; if (p <= 0) return; wire(g, [[238, r.hy], [350, r.hy], [350, r.y], [450, r.y]], KABEL.hijau, { prog: p, flow: on[i], t }); rrect(g, 218, r.hy - 9, 26, 18, 4); ink(g, '#D9A441', 4); chip(g, r.n, 186, r.hy - 22, { size: 26, padX: 8, padY: 2, lw: 3, bg: r.col, fg: '#fff', textStroke: INK, scale: easeOutBack(p) });
    if (rest <= 0) return; g.save(); g.globalAlpha *= clamp(rest * 1.5); const y = r.y, a = on[i];
    wire(g, [[450, y - 25], [424, y - 25], [424, y - 66], [600, y - 66]].reverse(), KABEL.ungu, { w: 9, flow: a, t }); wire(g, [[450, y + 25], [424, y + 25], [424, y + 62], [992, y + 62]], KABEL.gnd, { w: 9, flow: a, t }); node(g, 992, y + 62, '#CBD6E2', 8);
    g.save(); g.translate(520, y); g.rotate(PI / 2); E.transistor(g, 0, 0, 0.75, { on: a ? 1 : 0, label: '', names: false }); g.restore(); g.font = font(21); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BC', 526, y - 9); g.fillText('547', 526, y + 12);
    g.fillStyle = INK; g.font = font(24); g.fillText('C', 470, y - 44); g.fillText('E', 470, y + 45); g.fillText('B', 412, y - 15);
    wire(g, [[930 + 10, y - 57], [809, y - 57]], KABEL.plus, { w: 9, flow: a, t }); node(g, 940, y - 57, '#FFD23F', 8); wire(g, [[790, y - 66], [700, y - 66]], KABEL.ungu, { w: 9, flow: a, t }); E.resistor(g, 650, y - 66, 0.75); g.font = font(23); g.fillStyle = INK; g.textAlign = 'center'; g.fillText('300 Ω', 650, y - 34); g.save(); g.translate(800, y - 110); g.scale(-1, 1); E.led(g, 0, 0, r.col, a ? 1 : 0, 0.72); g.restore(); g.restore();
  });
  const k = clamp(plus * 3); if (k > 0) E.usb5v(g, 908, 270, 0.9);
  return on;
}
export function s6(g, t) {
  const c = (w, n) => cue('s6', w, n), tS = c('Sini') - 0.1, tI = c('Air', 0) - 0.08, tK = c('Kabel', 0) - 0.08, end = SC.s6.stop;
  if (t < tS) {
    bidik(g, t, SC.s6.start, () => kamera(g, ...campur(t, [[SC.s6.start, 540, 760, 1], [c('manjat'), 540, 760, 1], [c('ngintip'), 620, 605, 1.28], [tS, 620, 605, 1.3]]), () => {
      g.drawImage(L.bgHalaman(), 0, 0); L.cloud(g, 180, 280, 0.8); L.cloud(g, 940, 340, 0.6); A.tower(g, 640, 1250, 360, 360); A.tandon(g, 640, 870, 440, 480, {});
      // tangga
      const lx = 350; g.save(); g.translate(lx, 1290); g.rotate(0.1); for (const x of [-46, 46]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, -960); g.strokeStyle = INK; g.lineWidth = 24; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#E0A45C'; g.lineWidth = 13; g.stroke(); } for (let y = -60; y > -950; y -= 88) { g.beginPath(); g.moveTo(-46, y); g.lineTo(46, y); g.strokeStyle = INK; g.lineWidth = 20; g.stroke(); g.strokeStyle = '#F5C98A'; g.lineWidth = 10; g.stroke(); } g.restore();
      const up = easeInOut(ramp(t, SC.s6.start + 0.2, c('ngintip'))); const cx = lerp(362, 420, up), cy = lerp(1160, 740, up); santri(g, t, { x: cx, y: cy, s: 1.0, pal: PAL.kuning, noGlasses: true, pose: up > 0.98 ? 'shock' : Math.sin(t * 12) > 0 ? 'holdUp' : 'holdR', expr: up > 0.98 ? 'surprised' : 'wince', sweat: true, tilt: Math.sin(t * 12) * 4 });
      balon(g, 470, 262, 'Penuh belum yaaa?', easeOutBack(ramp(t, c('ngintip') - 0.25, c('ngintip') + 0.1)), { size: 38, bg: '#FFF27A' });
      santri(g, t, { x: 880, y: 1310, s: 1.25, pose: 'facepalm', expr: 'neutral', talk: true }); ayam(g, t, { x: 150, y: 1310, s: 1.2, eye: 'open', headTilt: -14 });
    }));
  } else if (t < tI) {
    L.sunburst(g, t, '#C9A8FF', '#DEC8FF', { cy: 720 }); bidik(g, t, tS, () => { santri(g, t, { x: 540, y: 1330, s: 1.7, pose: 'cheer', expr: 'excited', talk: true }); ['#F2383F', '#FFC400', '#2F9BE8', '#2EB872'].forEach((cc, i) => E.led(g, 210 + i * 220, 430 + Math.sin(t * 6 + i) * 14, cc, Math.floor(t * 9 + i) % 2, 1.7)); });
  } else if (t < tK) { // ion
    g.drawImage(L.bgPapan('s6', '#D3F4FF', '#E3E0FF'), 0, 0);
    bidik(g, t, tI, () => {
      intip(g, t, 540, 208); L.sheet(g, 46, 208, 988, 1086); rrect(g, 120, 520, 840, 700, 40); ink(g, '#F2FBFF', 9); g.save(); rrect(g, 124, 524, 832, 692, 36); g.clip(); A.water(g, 120, 600, 840, 1224, t, { amp: 6, bubbles: 0, alpha: 0.75 }); g.restore();
      const go = smooth(ramp(t, c('bisa') - 0.2, c('arus', 0))); wire(g, [[260, 1080], [260, 330], [480, 330]].reverse(), KABEL.plus, { w: 16, flow: go > 0.5, t }); wire(g, [[820, 1080], [820, 330], [600, 330]], KABEL.hijau, { w: 16, flow: go > 0.5, t }); for (const x of [260, 820]) { rrect(g, x - 20, 720, 40, 380, 10); ink(g, '#D9A441', 7); } strokeText(g, '+', 260, 676, { size: 90, fill: '#FF5B5B' });
      ellipse(g, 540, 330, 74, 74); ink(g, '#fff', 8); g.beginPath(); g.moveTo(540, 356); const an = -PI / 2 - 0.9 + go * (1.5 + Math.sin(t * 13) * 0.08); g.lineTo(540 + Math.cos(an) * 56, 356 + Math.sin(an) * 56); g.strokeStyle = '#F2383F'; g.lineWidth = 7; g.stroke(); g.font = font(34); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('µA', 540, 382);
      const R = rng(31); for (let i = 0; i < 18; i++) { const pos = i % 2, x0 = (i * 0.618 + 0.13) % 1, y0 = 665 + ((i * 7) % 18) / 17 * 410, sp = 0.05 + R() * 0.05, k0 = ramp(t, c('mengandung') - 0.2 + i * 0.03, c('mengandung') + 0.15 + i * 0.03); let q = pos ? (x0 + t * sp * (0.2 + go * 2.2)) % 1 : (((x0 - t * sp * (0.2 + go * 2.2)) % 1) + 1) % 1; const x = lerp(300, 780, q), y = y0 + Math.sin(t * 3 + i) * 12; g.save(); g.globalAlpha *= Math.min(1, q * 8, (1 - q) * 8); g.translate(x, y); g.scale(easeOutBack(k0), easeOutBack(k0)); ellipse(g, 0, 0, 38, 38); ink(g, pos ? '#FF8E72' : '#7EE0A6', 6); g.font = font(32); g.fillStyle = INK; g.textAlign = 'center'; g.fillText(pos ? ['Ca²⁺', 'Na⁺'][i % 4 >> 1].replace('²⁺', '²+').replace('⁺', '+') : 'Cl–', 0, 3); g.restore(); }
      label(g, t, 'ION = pembawa muatan', 540, 1175, { t0: c('ion') - 0.05, size: 52, bg: '#FFF27A' });
    });
  } else {
    g.drawImage(L.bgPapan('s6b', '#D6FFE4', '#FFF6C4'), 0, 0);
    const tB = c('Begitu') - 0.1, tN = c('LED-nya') - 0.1; const lvl = kurva(t, [[tB, 1232], [c('menyentuh'), 1190], [c('kabel', 2), 1150], [tN, 1140], [c('Merah'), 1100], [c('kuning'), 940], [c('biru'), 725], [c('hijau'), 508], [end, 498]]);
    const pr = [0, 1, 2, 3].map(i => ramp(t, c('empat') - 0.1 + i * 0.28, c('empat') + 0.3 + i * 0.28));
    const cam = campur(t, [[tB, 540, 760, 1], [tB + 0.6, 560, 1000, 1.6], [tN - 0.1, 560, 1000, 1.6], [tN + 0.5, 540, 760, 1]]);
    const zoom = t > tB + 0.3 && t < tN + 0.1;
    bidik(g, t, tK, () => {
      kamera(g, cam[0], cam[1], cam[2], () => { intip(g, t, 420, 208, { expr: t > c('nyala') ? 'excited' : 'happy', pose: t > c('hijau') ? 'cheer' : 'idle' }); papanLed(g, t, { lvl, plus: ramp(t, tK + 0.1, c('dasar') + 0.2), probes: pr, rest: ramp(t, c('beda'), c('ketinggian')) });
        if (zoom) { const y = 1135; label(g, t, '86 µA', 366, y - 46, { t0: c('mikroampere') - 0.05, t1: tN, size: 25, bg: '#D7FFE3', padX: 8, padY: 3, lw: 3 }); label(g, t, '9,3 mA', 700, y - 104, { t0: c('ratusan') - 0.1, t1: tN, size: 27, bg: '#FFE1F0', padX: 8, padY: 3, lw: 3 }); } });
      if (zoom) {
        kartu(g, t, 560, 410, 860, [{ t: c('basis') - 0.4, txt: 'I_B ≈ (5 − 0,7) V ÷ 50 kΩ ≈ [86 µA]', size: 46, hi: '#1F9D55' }, { t: c('arus', 2) - 0.1, txt: 'I_{LED} ≈ (5 − 2 − 0,2) V ÷ 300 Ω ≈ [9,3 mA]', size: 40 }, { t: c('kali'), txt: '±100× lebih besar!', size: 46, color: '#7740BC' }], { t0: c('basis') - 0.45, t1: tN - 0.1, title: 'TRANSISTOR = KERAN ARUS', titleBg: '#9B5DE5', rot: -0.008 });
        const ka = easeOutBack(ramp(t, c('membuka') - 0.5, c('membuka') - 0.15)) * (1 - smooth(ramp(t, tN - 0.1, tN + 0.05))); if (ka > 0.02) { g.save(); g.translate(540, 1180); g.scale(ka, ka); g.fillStyle = 'rgba(40,20,10,0.22)'; rrect(g, -420 + 7, -108 + 11, 840, 222, 28); g.fill(); rrect(g, -420, -108, 840, 222, 28); ink(g, '#EAF9FF', 7); const op = smooth(ramp(t, c('membuka'), c('jalan') + 0.2)); A.faucet(g, -380, -20, 1.0, { handle: -0.5 * op }); A.stream(g, -380 + 98, 34, 96, 34, t, { k: op }); g.font = font(38); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('Basis = gagang keran:', -200, -40); g.fillText('disentuh arus kecil,', -200, 8); g.fillStyle = '#E63946'; g.fillText('mengalirkan arus besar.', -200, 58); g.restore(); }
      }
      if (t > c('penuh') - 0.05) { const q = easeOutElastic(ramp(t, c('penuh') - 0.05, c('penuh') + 0.55)); g.save(); g.translate(620, 830); g.scale(q, q); g.rotate(-0.08); burst(g, 0, 0, 250, { fill: '#4CD97B', inner: 0.78, points: 18, lw: 9 }); strokeText(g, 'PENUH!', 0, 4, { size: 130, fill: '#fff' }); g.restore(); }
      label(g, t, 'baterai / USB 5 V saja, jangan PLN!', 540, 1258, { t0: tK + 0.5, t1: tB, size: 34, bg: '#FFF27A' });
    });
  }
}
