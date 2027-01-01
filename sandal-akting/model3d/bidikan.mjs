// Gerak kamera dan rakitan 3D sepanjang video: adegan3D(t) -> keadaan untuk window.gambar(), atau null bila tidak ada objek 3D.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)); const TL = JSON.parse(fs.readFileSync(path.join(here, '..', 'build', 'timeline.json')));
const norm = (w) => w.toLowerCase().replace(/[^a-z0-9-]/g, ''); export const SC = Object.fromEntries(TL.scenes.map(s => [s.id, s]));
export function cue(sc, word, n = 0) { const L = TL.words.filter(w => w.sc === sc && norm(w.w) === norm(word)); if (!L[n]) throw new Error(`cue ${sc}:${word}#${n}`); return L[n].s; }
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k, ramp = (t, a, b) => clamp((t - a) / (b - a)), mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : lerp(a, b, k);
const halus = (x) => x * x * x * (x * (x * 6 - 15) + 10), keluar = (x) => 1 - Math.pow(1 - clamp(x), 3), masuk = (x) => clamp(x) ** 3, balik = (x, s = 1.7) => { x = clamp(x); return 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2; }, lentur = (x) => { x = clamp(x); return x === 0 || x === 1 ? x : Math.pow(2, -10 * x) * Math.sin((x * 10 - .75) * 2.0944) + 1; };
/** Kunci-gerak: [[t, nilai, ease?], ...] */
function kg(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return mix(K[i - 1][1], K[i][1], (K[i][2] || halus)(ramp(t, K[i - 1][0], K[i][0]))); return K[K.length - 1][1]; }
const kam = (t, K) => { const p = kg(t, K.map(([a, c, e]) => [a, [...c.pos, ...c.lihat, c.fov], e])); return { pos: p.slice(0, 3), lihat: p.slice(3, 6), fov: p[6] }; };
const kedip = (t, ph = 0) => { const u = (t + ph) % 2.7; return u < .16 ? Math.abs(u / .16 * 2 - 1) : 1; };
const TEGAK = { pos: [0, 2, 62], lihat: [0, .6, 0], fov: 27 };
const berdiri = (z = 0, y = 0, x = 1.42) => [x, y, z];
const M = (o) => ({ balik: 1, y: 7.5, s: 1.14, ...o });

export function adegan3D(t) {
  const c = cue;
  // ---- hook / sampul
  if (t < SC.hk.stop) {
    const t1 = c('hk', 'Soalnya') - .08, t2 = c('hk', 'ya') - .02;
    if (t < t1) { const w = t < .55 ? 0 : kedip(t - .55, 1.9); return { cam: TEGAK, rot: berdiri(.1 + Math.sin(t * 5) * .035, Math.sin(t * 2.5) * .12), pos: [0, Math.abs(Math.sin(t * 5)) * .35, 0], lepas: 1, ayun: Math.sin(t * 6) * .5, kunci: { ada: false }, tanah: false, muka: M({ buka: [w, 1], mulut: .8, lidah: .8, lirik: [.45, .1], alis: .6 }) }; }
    if (t < t2 + .1) { const k = lentur(ramp(t, t1, t1 + .7)), g = ramp(t, t2 - .1, t2 + .1); return { cam: TEGAK, rot: berdiri(Math.sin((t - t1) * 7) * .07, lerp(-6.28, 0, keluar(ramp(t, t1, t1 + .6)))), pos: [g * g * 30, Math.abs(Math.sin((t - t1) * 7)) * .9, 0], skala: .2 + .76 * k, lepas: 0, tanah: false, muka: M({ buka: [1, 1], mulut: 1, lirik: [Math.sin(t * 4) * .6, -.2], alis: .9, nganga: t > t2 - .25 ? 1 : 0 }) }; }
    return null;
  }
  // ---- S1: nama di tapak
  if (t >= SC.s1.start && t < SC.s1.stop) {
    const tB = c('s1', 'Budi'), tE = c('s1', 'Besoknya'), tK = c('s1', 'ketemu'), tJ = c('s1', 'Budidaya'), L = c('s1', 'Lele'); const nama = []; const n = Math.ceil(ramp(t, tB - .12, tB + .4) * 4); if (n) nama.push({ t: 'BUDI'.slice(0, n), s: 2.85, c: '#1F4FB8', y: 9.3, r: Math.PI }); if (t > tJ - .5) { nama.push({ t: 'DAYA', s: 2.85, c: '#E6392F', y: 6.2, r: Math.PI + .05 }, { t: 'LELE', s: 2.85, c: '#E6392F', y: 3.1, r: Math.PI - .04 }); }
    const ry = t < tE ? 0 : t < tK - .05 ? 0 : kg(t, [[tK, Math.PI], [tJ - .28, Math.PI + .25], [tJ + .05, Math.PI * 2, (x) => balik(x, 1.1)]]); if (t > tE + .1 && t < tK - .12) return null;
    const y = t < tE ? 0 : kg(t, [[tK - .12, -26], [tK + .35, 0, (x) => balik(x, 1.4)]]); const hil = t < tK - .12 ? masuk(ramp(t, tE - .12, tE + .1)) : 0;
    return { cam: TEGAK, rot: berdiri(Math.sin(t * 3) * .03 - .03, ry), pos: [hil * 30, y, 0], tanah: false, nama, namaY: 0 };
  }
  // ---- S2: sandal + pelacak
  if (t >= SC.s2.start && t < SC.s2.stop) {
    const tD = c('s2', 'Yang'), tP = c('s2', 'Pelacaknya', 1); const m = t < tD ? M({ buka: [1, 1].map(v => v * kedip(t)), mulut: .8, lirik: [Math.sin(t * 2) * .3, 0], alis: .4 }) : t < tP + .25 ? M({ buka: [1, 1], mulut: .1, lirik: [1, 0], alis: .8, nganga: ramp(t, tP - .2, tP) }) : M({ buka: [.62, .62], mulut: -.9, lirik: [1, .1], alis: -1, pipi: 1 });
    return { cam: TEGAK, rot: berdiri(t > tP ? Math.sin(t * 40) * .05 * (1 - ramp(t, tP, tP + .4)) - .05 : Math.sin(t * 3.4) * .05, t > tP ? -.25 : 0), pos: [0, t < tD ? Math.abs(Math.sin(t * 3.4)) * .5 : 0, 0], tanah: false, muka: m };
  }
  // ---- S3: panggung akting
  if (t >= c('s3', 'Nah') - .1 && t < SC.s3.stop) {
    const tA = c('s3', 'akting'), tP = c('s3', 'Pura-pura') - .05, tN = c('s3', 'nyambung') - .1, tK = c('s3', 'khusus'), jatuh = kg(t, [[tP, 0], [tP + .75, 1, (x) => balik(x, .8)], [tN - .45, 1], [tN, 0, (x) => balik(x, 2)]]), lp = t < tN ? balik(ramp(t, tP, tP + .22), 2.5) : 1 - keluar(ramp(t, tN, tN + .12));
    const m = t < tP ? M({ buka: [1, 1].map(v => v * kedip(t, .5)), mulut: .1, alis: .9, lirik: [-.7, .1], keringat: t * .8 }) : t < tN - .35 ? M({ buka: t < tP + .3 ? [1, 1] : [.05, .05], silang: 1, mulut: -.3, lidah: 1, nganga: t < tP + .3 ? 1 : 0 }) : M({ buka: [1, t > tK && t < tK + 1 ? .05 : kedip(t)], mulut: 1, alis: .6, lirik: [-.4, 0], lidah: t > tK ? .7 : 0 });
    return { cam: { pos: [0, 2, 66], lihat: [0, .6, 0], fov: 27 }, rot: berdiri(jatuh * 1.22 + Math.sin(t * 4) * .03 * (1 - jatuh), 0), skala: lerp(1, .8, clamp(jatuh)), pos: [jatuh * .6, jatuh * -6 + (t > tN ? Math.abs(Math.sin((t - tN) * 6)) * 1.1 * Math.exp(-(t - tN) * 1.1) : 0), 0], lepas: lp, ayun: Math.sin(t * 9) * .5, kunci: { ada: lp < .5 }, tanah: false, muka: m };
  }
  // ---- S4: bentuk, rahasia di hidung, komponen
  if (t >= SC.s4.start && t < SC.s4.stop) {
    const a = SC.s4.start, tR = c('s4', 'Rahasianya'), tK = c('s4', 'sebuah'), tB = c('s4', 'Bahannya') - .1;
    if (t < tB) { const th = kg(t, [[a, -2.3], [tR, .42], [tK, -.5]]), rad = kg(t, [[a, 62], [a + .9, 52], [tR, 50], [tK - .1, 34]]), y = kg(t, [[a, 30], [tR, 25], [tK - .1, 11]]), Lz = kg(t, [[a, 0], [tR, .5], [tK - .1, 12.2]]); const gs = kg(t, [[tK + .1, 0], [tK + .65, 5.2, (x) => balik(x, 1.1)]]);
      return { cam: { pos: [Math.sin(th) * rad, y, Lz * .8 + Math.cos(th) * rad], lihat: [0, lerp(1.6, 1.4, ramp(t, tR, tK)), Lz + gs * .35], fov: kg(t, [[a, 46], [tR, 33], [tK, 25]]) }, kunci: { geser: gs, rot: [0, 0, Math.sin((t - tK) * 9) * .1 * ramp(t, tK + .1, tK + .3)] }, pos: [0, t < a + .6 ? (1 - lentur(ramp(t, a, a + .9))) * 14 : 0, 0] }; }
    const T = ['baut', 'mur', 'sedotan', 'baut'].map((w, i) => c('s4', w, i === 3 ? 1 : 0) - .1), P = [[-5.3, 6.75, 0], [5.3, 5.9, 0], [-5.3, -5.3, 0], [5.3, -5.4, 0]], r0 = [[.15, 0, .28], [.5, 0, .1], [.5, .7, 0], [.15, 0, -.35]], S = [1.75, 1.85, 1.85, 1.1];
    return { cam: { pos: [0, 1, 62], lihat: [0, .5, 0], fov: 27 }, hanyaPajang: 1, tanah: false, pajang: P.map((p, i) => { const k = balik(ramp(t, T[i], T[i] + .35), 2.2); return { p: [p[0], p[1] + Math.sin(t * 2 + i) * .25, 0], s: S[i] * Math.max(0, k), r: i === 2 ? [r0[i][0], r0[i][1] + Math.sin(t * 1.6) * .35, 0] : [r0[i][0], t * 1.7 + i, r0[i][2]] }; }) };
  }
  // ---- S5: merakit (irisan)
  if (t >= SC.s5.start && t < SC.s5.stop) return rakit(t, c);
  // ---- S6: inersia (irisan: batang meluncur keluar dari mata baut)
  const tI0 = c('s6', 'kakimu') - .1, tI1 = c('s6', 'Plung') - .1, tHe = c('s6', 'berhenti') + .05, tJl = c('s6', 'kuncinya');
  if (t >= tI0 && t < tI1) { const v = Math.max(0, t - tJl) * 8, jt = Math.max(0, v - 5.6), lp = ramp(v, 5.4, 7.5), gt = t < tHe ? Math.sin(t * 30) * .06 : Math.sin((t - tHe) * 50) * .18 * Math.exp(-(t - tHe) * 9);
    return { potong: 1, cam: kam(t, [[tI0, { pos: [-44, 12, 18], lihat: [0, 1.8, 8], fov: 31 }], [tJl + .2, { pos: [-44, 12, 20], lihat: [0, 1.8, 12.4], fov: 38 }], [tI1, { pos: [-44, 12, 24], lihat: [0, 1.2, 15.5], fov: 41 }]]), pos: [0, 0, gt], lepas: lentur(lp), ayun: Math.sin(t * 13) * .3 * (1 - lp * .4), kunci: { pos: [0, -jt * jt * .028 + jt * .12, v], rot: [jt * .09, 0, 0], pusat: [0, 1, 10] } }; }
  // ---- S6: magnet
  const tM = c('s6', 'Makanya') - .1, tU = c('s6', 'Utara') - .1, tKl = c('s6', 'KLIK'), tSe = c('s6', 'Sentakan') - .1;
  if (t >= tM && t < SC.s6.stop) {
    const depan = { pos: [-1, 15, 47], lihat: [0, 4.6, 12], fov: 24 }, samping = { pos: [-27, 13, 35], lihat: [0, 1.6, 15.2], fov: 30 }, rapat = { pos: [-27, 12, 32], lihat: [0, 1.6, 12], fov: 25 }, aman = { pos: [-38, 17, 26], lihat: [0, 1.5, 7], fov: 29 };
    const cam = kam(t, [[tM, depan], [tU + .35, depan], [tU + .95, samping], [tKl - .25, samping], [tKl + .05, rapat], [tKl + .35, rapat], [tSe + .5, aman], [SC.s6.stop, { ...aman, pos: [-36, 18, 30] }]]); const dek = kg(t, [[tU + .3, 0], [tU + 1.0, .82], [tKl - .22, .86], [tKl - .02, 1, masuk]]);
    const k1 = c('s6', 'kepala') - .25, k2 = c('s6', 'hidung') - .25; const pos = kg(t, [[tU + .15, [0, 8.2, 4]], [tU + .6, [0, 7.4, 13]], [tU + 1.02, [0, 0, 7.6]], [tKl - .2, [0, 0, 6.2]], [tKl - .02, [0, 0, 0], masuk]]); const hent = t > tKl ? Math.sin((t - tKl) * 42) * .12 * Math.exp(-(t - tKl) * 7) : 0;
    return { cam, magnet: 1e-6 + ramp(t, k2, k2 + .55), kunci: { pos: dek >= 1 ? [0, 0, hent > 0 ? hent : 0] : pos, rot: [0, Math.PI * (1 - halus(ramp(t, tU + .2, tU + .68))), Math.sin(t * 2.4) * .05 * (1 - ramp(t, tU, tU + .4))], pusat: [0, 1, 12.2], magnet: 1e-6 + ramp(t, k1, k1 + .55) }, lepas: 0 };
  }
  // ---- S7: kode & kunci palsu
  const tK4 = c('s7', 'magnetmu') - .12, tP16 = c('s7', 'Ada', 1) + .1, tS = c('s7', 'Kalau') - .1, tMt = c('s7', 'mental') - .06;
  if (t >= tK4 && t < tP16) { const K = ['utara', 'selatan', 'selatan', 'utara'].map((w, i) => c('s7', w, [0, 0, 1, 1][i]) - .08), v = t < K[1] ? .25 * ramp(t, K[0], K[0] + .2) : t < K[2] ? .25 + .15 * ramp(t, K[1], K[1] + .2) : t < K[3] ? .4 + .15 * ramp(t, K[2], K[2] + .2) : .55 + .15 * ramp(t, K[3], K[3] + .2); const q = balik(ramp(t, tK4, tK4 + .4));
    return { cam: { pos: [0, 5, 46], lihat: [0, 1, 12], fov: 15.5 }, sol: false, tali: false, tanah: false, bautMata: 0, mur: 0, pipa: 0, kunci: { rot: [-.06 + Math.sin(t * 1.7) * .03, Math.PI + Math.sin(t * 1.3) * .05, 0], pusat: [0, 1, 12.2], magnet: 1e-6 + v, urut: 1, pos: [0, (1 - q) * -12, 0], batang: true }, magnet: 1e-6 }; }
  if (t >= tS && t < tMt + .42) { const tT = c('s7', 'kutub'); const dk = kg(t, [[tS, 12], [tT, 4.2], [tT + .3, 2.6], [tMt - .15, 2.0]]), getar = ramp(t, tT, tMt), f = ramp(t, tMt, tMt + .42); const g = Math.sin(t * 46) * .22 * getar;
    return { cam: kam(t, [[tS, { pos: [-27, 13, 34], lihat: [0, 1.6, 13.5], fov: 25 }], [tMt, { pos: [-24, 12, 33], lihat: [0, 1.6, 13], fov: 23 }]]), magnet: 1, palet: { hidAtas: 0xffb3d1, hidBawah: 0xff5c9a, simpul: 0x9b5de5 }, lepas: 1, ayun: Math.sin(t * 5) * .2, muka: null, kunci: { pos: f > 0 ? [-f * 13, f * 9, dk + f * 16] : [g, Math.abs(g) * .6, dk + g * .8], rot: [f * 5 + g * .2, g * .35, f * 2], pusat: [0, 1, 12], pola: ['S', 'U', 'U', 'S'], magnet: 1 } }; }
  // ---- S8: akting di depan masjid, lalu melirik
  if (t >= SC.s8.start && t < c('s8', 'Termasuk') - .12) {
    const tL = c('s8', 'langsung') - .05, tA2 = c('s8', 'Sandalmu', 1) - .1, tO = c('s8', 'orang'); const B = t >= tA2; const j = B ? 1 : kg(t, [[tL, 0], [tL + .6, 1, (x) => balik(x, .9)]]), lp = B ? 1 : balik(ramp(t, tL, tL + .2), 2);
    const m = B ? (t > tO + .05 ? M({ buka: [1, .05], lirik: [-.9, 0], mulut: 1, alis: .6, silang: 0 }) : M({ buka: [.05, .05], silang: 1, mulut: -.3, lidah: 1 })) : t < tL ? M({ buka: [1, 1].map(v => v * kedip(t)), mulut: .8, lirik: [-.8, -.3], alis: .3 }) : M({ buka: [.05, .05], silang: 1, mulut: -.3, lidah: 1 });
    return { cam: TEGAK, rot: berdiri(B ? 1.28 + (t > tO + .05 ? Math.sin(t * 9) * .02 : 0) : j * 1.28, 0), skala: lerp(1, .8, clamp(j)), pos: [j * .6, j * -6, 0], lepas: lp, ayun: Math.sin(t * 8) * .35 * (B ? .4 : 1), kunci: { ada: false }, tanah: false, muka: m };
  }
  return null;
}

function rakit(t, c) {
  const a = SC_('s5').start, tG = c('s5', 'ganti') - .12, tB = c('s5', 'Bor') - .1, tL = c('s5', 'lapisi') - .1, tM = c('s5', 'Masukkan') - .1, tT = c('s5', 'tusukkan') - .1, tN = c('s5', 'nyambung') - .02, tJ = c('s5', 'Jari') - .1, tS = c('s5', 'Sedotan', 1) - .1, tC = c('s5', 'Cabut') - .1, tX = c('s5', 'copot') - .02;
  const bawah = { pos: [-34, -10, 17], lihat: [0, .4, 8.4], fov: 27 }, bawah2 = { pos: [-34, -3, 15], lihat: [0, 1.1, 8], fov: 27 }, lebar = { pos: [-42, 10, 20], lihat: [0, 1.5, 12], fov: 29 }, sisi = { pos: [-34, 9, 17], lihat: [0, 1.9, 8.6], fov: 25 }, dekat = { pos: [-30, 7.5, 13], lihat: [0, 2.6, 8.0], fov: 23 };
  const cam = kam(t, [[a, bawah], [tG - .05, bawah], [tG + .45, bawah2], [tB - .25, bawah2], [tB + .1, lebar], [tL, lebar], [tL + .45, sisi], [tT, sisi], [tN, dekat], [tJ + .6, { ...dekat, lihat: [0, 3.5, 8.0], fov: 28 }], [tS - .1, { ...dekat, pos: [-31, 7.5, 14], lihat: [0, 3.5, 8.0], fov: 27 }], [tS + .35, { ...dekat, lihat: [0, 2.0, 8.2], fov: 22 }], [tC - .1, { ...dekat, lihat: [0, 2.1, 8.3], fov: 22 }], [tC + .4, { pos: [-34, 11, 20], lihat: [0, 2.6, 9], fov: 29 }]]);
  const o = { potong: 1, cam, lubang: 0, pipa: 0, bautMata: 0, mur: 0, kunci: { batang: false }, lebarLubang: .5 };
  if (t < tB) { // pentol dipotong, baut mata masuk
    const tp = c('s5', 'pentol'), iris = ramp(t, a + .05, tp + .25), lepas = t > tp + .2; o.lama = t < tG + .1 ? 1 : 0; if (lepas) { o.pentolPotong = 1; o.lama = 1; o.pentolJatuh = masuk(ramp(t, tp + .2, tp + .75)) * 1.6; if (t > tp + .9) { o.lama = 0; } }
    if (t < tp + .75) o.pisau = { pos: [.5, .0, t < tp + .25 ? lerp(13, 6.4, halus(iris)) : lerp(6.4, 22, masuk(ramp(t, tp + .3, tp + .75)))], rot: [Math.PI / 2, 0, Math.PI / 2] };
    if (t > tG) { const w = c('s5', 'mata', 0) - .1; o.bautMata = Math.max(.001, balik(ramp(t, tG + .05, tG + .62), .9)); o.mur = t > w ? Math.max(.001, keluar(ramp(t, w, w + .5))) : 0; } return o; }
  if (t < tM) { // hidung dipotong & dibor, lalu sedotan masuk
    o.tali = false; o.kunci = { batang: false, simpul: false, geser: masuk(ramp(t, tB, tB + .3)) * 18, ada: t < tB + .3 }; o.lebarLubang = .5; const z = kg(t, [[tB + .12, 20], [tB + .38, 11.3, keluar], [tL - .28, 5.5, (x) => x], [tL + .1, 26, masuk]]); if (t < tL + .12) o.bor = { z, putar: t * 46 }; o.lubang = t < tL - .28 ? clamp((11.2 - z) / 5.7) : 1;
    if (t >= tL) o.pipa = Math.max(.001, keluar(ramp(t, tL + .1, c('s5', 'stainless') + .15))); return o; }
  o.lubang = 1; o.pipa = 1; o.bautMata = 1; o.mur = 1; o.lebarLubang = .66;
  const k = t < tC ? kg(t, [[tT, 17], [tT + .35, 9], [tN - .08, 1.2], [tN + .04, 0, masuk]]) : masuk(ramp(t, tC + .25, tX + .1)) * 15; o.kunci = { ada: t > tT - .1, geser: k };
  if (t < tT + .2) { o.angkat = (1 - balik(ramp(t, tM + .1, c('s5', 'talinya') + .25), .7)) * 9; }
  if (t > tJ && t < tS + .2) o.angkat = .1 * Math.sin((t - tJ) * 5) * ramp(t, tJ, tJ + .3) * (1 - ramp(t, tS, tS + .2));
  if (t > tX) { o.lepas = lentur(ramp(t, tX, tX + .7)); o.ayun = Math.sin((t - tX) * 13) * Math.exp(-(t - tX) * 2.5); o.kunci.ada = t < tX + .3; }
  return o;
}
function SC_(k) { return SC[k]; }
export const POLA = ['U', 'S', 'S', 'U'];
