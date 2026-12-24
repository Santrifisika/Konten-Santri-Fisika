// Keran wudu otomatis tanpa mikrokontroler: sensor inframerah langsung ke modul relai, lalu ke pompa 5 V.
import * as U from '../umum.mjs';
import * as E from '../../template/lib/elektronik.mjs';
const { INK, lerp, ellipse, rrect, ink, font } = U; const PI = Math.PI;
const teks = (g, s, x, y, size = 18, fill = '#fff', align = 'center') => { g.font = font(size); g.fillStyle = fill; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const pin = (g, x, y) => { rrect(g, x - 9, y - 9, 18, 18, 3); ink(g, '#FFD23F', 4); };

/** Modul sensor inframerah menghadap bawah. Pin di atas: VCC, GND, OUT. Kiri hitam = fotodioda, kanan bening = LED inframerah. */
export function sensorBawah(g, x, y, { on = false } = {}) {
  g.save(); g.translate(x, y);
  for (const [lx, c] of [[-38, '#33363F'], [38, '#E6F4FF']]) { g.beginPath(); g.moveTo(lx - 23, 90); g.lineTo(lx - 23, 140); g.arc(lx, 140, 23, PI, 0, true); g.lineTo(lx + 23, 90); g.closePath(); ink(g, c, 6); g.beginPath(); g.moveTo(lx - 11, 104); g.lineTo(lx - 11, 138); g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 5; g.lineCap = 'round'; g.stroke(); }
  rrect(g, -88, -96, 176, 200, 12); ink(g, '#2B62C4', 7); g.fillStyle = '#1D4A9A'; rrect(g, -80, 84, 160, 12, 5); g.fill();
  for (const [px, s] of [[-50, 'VCC'], [0, 'GND'], [50, 'OUT']]) { pin(g, px, -82); teks(g, s, px, -58, 18); }
  rrect(g, -64, -8, 52, 52, 5); ink(g, '#58A6FF', 5); ellipse(g, -38, 18, 15, 15); ink(g, '#FFD23F', 4); g.beginPath(); g.moveTo(-46, 18); g.lineTo(-30, 18); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  rrect(g, 4, -2, 62, 40, 4); ink(g, '#2A2C33', 5); teks(g, 'LM393', 35, 19, 17);
  ellipse(g, -38, -30, 9, 9); ink(g, '#FF5B5B', 4); ellipse(g, 38, -30, 10, 10); ink(g, on ? '#7CFF5B' : '#2E6B2E', 4); if (on) E.glow(g, 38, -30, 38, '#7CFF5B', 0.95);
  teks(g, 'terima', -38, 68, 17); teks(g, 'pancar', 38, 68, 17);
  g.restore();
  return { rx: [x - 38, y + 166], tx: [x + 38, y + 166], VCC: [x - 50, y - 86], GND: [x, y - 86], OUT: [x + 50, y - 86] };
}

/** Modul relai 5 V: terminal NO/COM/NC di kiri, pin IN/GND/VCC di kanan. k = 1 kontak COM tersambung ke NO. */
export function relaiKiri(g, x, y, { k = 0, t = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(1.25, 1.25); rrect(g, -132, -96, 264, 192, 12); ink(g, '#2F66BC', 6); g.fillStyle = '#24539D'; rrect(g, -126, 80, 252, 10, 4); g.fill();
  rrect(g, -42, -74, 104, 148, 8); ink(g, '#EAF4FF', 5);
  for (let i = 0; i < 5; i++) { ellipse(g, 40, -38 + i * 18, 15, 9); ink(g, k > 0.5 ? '#FFB400' : '#E0A86A', 4); }
  if (k > 0.5) { g.strokeStyle = '#F2383F'; g.lineWidth = 4; g.lineCap = 'round'; for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(28, -2, 16 + i * 9 + Math.sin(t * 20) * 2, PI - 0.8, PI + 0.8); g.stroke(); } }
  for (const yy of [-38, 38]) { ellipse(g, -26, yy, 8, 8); ink(g, '#FFD23F', 4); }
  g.save(); g.translate(8, 0); g.rotate(lerp(-0.84, 0.84, k)); g.beginPath(); g.moveTo(0, 0); g.lineTo(-46, 0); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 15; g.stroke(); g.strokeStyle = k > 0.5 ? '#4CD97B' : '#CBD6E2'; g.lineWidth = 8; g.stroke(); g.restore(); ellipse(g, 8, 0, 8, 8); ink(g, '#FFD23F', 4);
  for (const [i, s] of [[0, 'NO'], [1, 'COM'], [2, 'NC']]) { const yy = -52 + i * 52; rrect(g, -126, yy - 22, 40, 44, 5); ink(g, '#58A6FF', 5); ellipse(g, -106, yy, 11, 11); ink(g, '#CBD6E2', 4); g.beginPath(); g.moveTo(-113, yy); g.lineTo(-99, yy); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); }
  teks(g, 'NO', -63, -52, 17); teks(g, 'COM', -64, 0, 15); teks(g, 'NC', -63, 52, 17);
  for (const [i, s] of [[0, 'IN'], [1, 'GND'], [2, 'VCC']]) { pin(g, 116, -40 + i * 40); teks(g, s, 101, -40 + i * 40, 17, '#fff', 'right'); }
  ellipse(g, 84, -78, 8, 8); ink(g, '#FF5B5B', 3); ellipse(g, 84, 74, 8, 8); ink(g, k > 0.5 ? '#7CFF5B' : '#2E6B2E', 3); if (k > 0.5) E.glow(g, 84, 74, 30, '#7CFF5B', 0.95);
  g.restore();
  return { NO: [x - 132, y - 65], COM: [x - 132, y], NC: [x - 132, y + 65], IN: [x + 150, y - 50], GND: [x + 150, y], VCC: [x + 150, y + 50] };
}

/** Pompa air mini 5 V berdiri: motor di atas, kepala pompa di bawah. Selang masuk dari kiri, air keluar ke bawah. */
export function pompaTegak(g, x, y, { on = false, t = 0 } = {}) {
  g.save(); g.translate(x + (on ? Math.sin(t * 70) * 1.6 : 0), y);
  rrect(g, -12, 176, 24, 36, 5); ink(g, '#E9EEF4', 6);
  for (const [px, c] of [[-35, '#F2383F'], [35, '#3A3F4A']]) { rrect(g, px - 8, -16, 16, 24, 3); ink(g, c, 5); }
  rrect(g, -62, 0, 124, 98, 12); ink(g, '#C3CDD8', 7); g.fillStyle = 'rgba(255,255,255,0.75)'; rrect(g, -44, 8, 16, 82, 6); g.fill(); g.fillStyle = 'rgba(40,50,70,0.22)'; rrect(g, 30, 8, 22, 82, 6); g.fill();
  rrect(g, -72, 92, 144, 88, 12); ink(g, '#F7F9FC', 7); rrect(g, -66, 158, 132, 9, 3); g.fillStyle = INK; g.fill();
  g.save(); g.translate(0, 126); ellipse(g, 0, 0, 24, 24); ink(g, '#7EE0C6', 5); g.rotate(on ? t * 18 : 0.3); for (let i = 0; i < 4; i++) { g.rotate(PI / 2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(10, -3, 15, 5); g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round'; g.stroke(); } g.restore();
  g.restore();
  return { P: [x - 35, y - 14], N: [x + 35, y - 14], masuk: [x - 72, y + 126], keluar: [x, y + 212] };
}

/** Tangan menengadah dari kanan; (x, y) = tengah telapak. */
export function telapak(g, x, y) {
  g.save(); g.translate(x, y); g.lineJoin = 'round';
  rrect(g, 560, -46, 700, 116, 14); ink(g, '#2F66BC', 7); rrect(g, 530, -52, 50, 128, 12); ink(g, '#6C9BE0', 7);
  g.beginPath(); g.moveTo(538, -34); g.quadraticCurveTo(330, -26, 250, -20); g.quadraticCurveTo(120, 14, 10, 8); g.quadraticCurveTo(-60, 4, -118, -8); g.quadraticCurveTo(-152, -10, -150, 12); g.quadraticCurveTo(-146, 30, -100, 34); g.quadraticCurveTo(-20, 62, 90, 74); g.quadraticCurveTo(300, 84, 538, 60); g.closePath(); ink(g, '#F8CFA2', 7);
  g.beginPath(); g.moveTo(-128, 14); g.quadraticCurveTo(-60, 24, 20, 26); g.strokeStyle = '#D79B6A'; g.lineWidth = 5; g.lineCap = 'round'; g.stroke();
  g.beginPath(); g.moveTo(250, -20); g.quadraticCurveTo(190, -52, 120, -48); g.quadraticCurveTo(66, -44, 70, -26); g.quadraticCurveTo(76, -12, 130, -14); g.quadraticCurveTo(170, -8, 200, 10); ink(g, '#F8CFA2', 6);
  g.restore();
}
