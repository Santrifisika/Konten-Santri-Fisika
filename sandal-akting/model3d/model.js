// Model 3D "Sandal Akting" (satuan cm). Sumbu: X ke samping, Y ke atas, Z ke arah hidung sandal.
// window.gambar(keadaan) -> {png, titik}: satu gambar transparan + titik jangkar label (piksel).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

const INK = 0x241814, V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
// ---------- ukuran nyata ----------
export const U = { tebal: 2.0, lapis: 0.9, lubangZ: 7.9, rLubang: 0.66, poros: 1.0, potongZ: 11.2, borUjung: 5.5, rPipa: 0.31, rBatang: 0.2, magX: [-2.1, -1.05, 1.05, 2.1] };
const KODE_KUNCI = ['U', 'S', 'S', 'U'];

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.localClippingEnabled = true; document.body.append(renderer.domElement);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 0.5, 400);
const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; scene.environmentIntensity = 0.42;
scene.add(new THREE.HemisphereLight(0xffffff, 0xffe2c4, 1.35));
const sun = new THREE.DirectionalLight(0xfff6e6, 1.95); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); scene.add(sun, sun.target);

// ---------- bahan ----------
const bidang = new THREE.Plane(V(1, 0, 0), 0);               // irisan: simpan x > 0
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0, ...o });
const logam = (c = 0xd5dbe3, r = 0.26) => mat(c, { metalness: 0.92, roughness: r, envMapIntensity: 2.6 });
const garisMat = new Map();
function kulitTinta(geo, tebal, clip) {                        // garis tepi: kulit terbalik
  let g = geo.clone(); for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k); g.morphAttributes = {};
  g = mergeVertices(g, 1e-3); g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * tebal, p.getY(i) + n.getY(i) * tebal, p.getZ(i) + n.getZ(i) * tebal);
  const key = clip ? 1 : 0; if (!garisMat.has(key)) garisMat.set(key, new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, clippingPlanes: clip ? [bidang] : null }));
  const m = new THREE.Mesh(g, garisMat.get(key)); m.raycast = () => {}; return m;
}
function benda(geo, m, { tinta = 0.05, clip = false, bayang = true } = {}) {
  const G = new THREE.Group(), b = new THREE.Mesh(geo, m); b.castShadow = bayang; b.receiveShadow = true; G.add(b); if (tinta) G.add(kulitTinta(geo, tinta, clip)); G.userData.inti = b; return G;
}
const garis = (pts, lw = 5, color = INK) => { const g = new LineGeometry(); g.setPositions(pts.flat()); const l = new Line2(g, new LineMaterial({ color, linewidth: lw, worldUnits: false })); l.computeLineDistances(); return l; };

// ---------- bentuk sol ----------
const KIRI = [[-13, 0], [-12.3, -2.3], [-11, -3.3], [-8, -3.75], [-4, -3.5], [0, -3.65], [4, -4.5], [7, -4.75], [9.5, -4.3], [11.4, -3.2], [12.5, -1.75]], KANAN = [[13, 0], [12.5, 1.6], [11.4, 2.95], [9.5, 4.15], [7, 4.85], [4, 4.9], [0, 4.25], [-4, 3.75], [-8, 3.7], [-11, 3.2], [-12.3, 2.2]];
const tepi = new THREE.CatmullRomCurve3([...KIRI, ...KANAN].map(([z, x]) => V(x, 0, z)), true, 'centripetal').getPoints(220).map(p => [p.x, p.z]);
function potongPoli(P, z0, atas) { const O = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ia = atas ? a[1] >= z0 : a[1] <= z0, ib = atas ? b[1] >= z0 : b[1] <= z0; if (ia) O.push(a); if (ia !== ib) { const k = (z0 - a[1]) / (b[1] - a[1]); O.push([lerp(a[0], b[0], k), z0]); } } return O; }
const keShape = (P) => new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z)));
function lempeng(P, y0, y1, { lubang = null, bev = 0.14 } = {}) {
  const s = keShape(P); if (lubang) { const h = new THREE.Path(); h.absarc(0, -lubang.z, lubang.r, 0, Math.PI * 2, true); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelOffset: -bev, bevelSegments: 3, curveSegments: 28 }); g.translate(0, 0, bev); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); return g;
}
const P_SOL = potongPoli(tepi, U.potongZ, false), P_HID = potongPoli(tepi, U.potongZ, true);

// gambar telapak (motif bintik, garis, muka, nama) sebagai tekstur
const kv = document.createElement('canvas'); kv.width = 640; kv.height = 1664; const kx = kv.getContext('2d'), SK = 640 / 10; // 64 px per cm
const texTapak = new THREE.CanvasTexture(kv); texTapak.colorSpace = THREE.SRGBColorSpace; texTapak.anisotropy = 8;
const texTimbul = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#999'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#333'; for (const [a, b] of [[16, 16], [48, 48]]) { x.beginPath(); x.arc(a, b, 9, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.2, 2.2); return t; })();
function lukisTapak(st) {
  const g = kx; g.save(); g.clearRect(0, 0, 640, 1664); g.translate(320, 832); g.scale(SK, SK);                // x kanan, y = -z (hidung di atas)
  g.lineJoin = g.lineCap = 'round'; const jalur = (k) => { g.beginPath(); tepi.forEach(([x, z], i) => { const X = x * k, Y = -z * (1 - (1 - k) * .36); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
  jalur(.86); g.strokeStyle = st.garisTapak || 'rgba(47,134,234,.55)'; g.lineWidth = .13; g.stroke(); jalur(.8); g.lineWidth = .06; g.stroke();
  g.fillStyle = 'rgba(47,102,188,.16)'; for (let z = -12; z < 12; z += .62) for (let x = -4.6; x < 4.8; x += .62) { g.beginPath(); g.arc(x + (Math.round(z / .62) % 2 ? .31 : 0), z, .09, 0, 7); g.fill(); }
  g.save(); g.scale(-1, 1);
  if (st.nama) { g.save(); g.translate(0, st.namaY ?? 4); g.textAlign = 'center'; g.textBaseline = 'middle'; for (const q of st.nama) { g.save(); g.translate(q.x || 0, q.y || 0); g.rotate(q.r || 0); g.scale(.02, .02); g.font = `800 ${q.s * 50}px Baloo2`; g.fillStyle = q.c || '#241814'; g.fillText(q.t, 0, 0); g.restore(); } g.restore(); }
  if (st.muka) muka(g, st.muka);
  g.restore();
  g.restore(); texTapak.needsUpdate = true;
}
/** Muka sandal. m: {y, s, buka:[kiri,kanan] 0..1, lirik:[x,y], alis, mulut:-1..1, lidah, pipi, nganga} */
function muka(g, m) {
  g.save(); g.translate(0, m.y ?? 3.6); if (m.balik) g.rotate(Math.PI); g.scale(m.s || 1, m.s || 1); g.lineCap = g.lineJoin = 'round'; const T = '#241814';
  [-1.35, 1.35].forEach((ex, i) => {
    const b = m.buka?.[i] ?? 1; if (b > .12) { g.beginPath(); g.ellipse(ex, 0, .92, 1.12 * b, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = .17; g.strokeStyle = T; g.stroke(); g.save(); g.clip(); const lx = (m.lirik?.[0] || 0) * .36, ly = (m.lirik?.[1] || 0) * .42; g.beginPath(); g.ellipse(ex + lx, ly, .5, .6, 0, 0, 7); g.fillStyle = T; g.fill(); g.beginPath(); g.arc(ex + lx + .17, ly - .22, .17, 0, 7); g.fillStyle = '#fff'; g.fill(); g.restore(); }
    else if (m.silang) { g.lineWidth = .26; g.strokeStyle = T; g.beginPath(); g.moveTo(ex - .5, -.5); g.lineTo(ex + .5, .5); g.moveTo(ex + .5, -.5); g.lineTo(ex - .5, .5); g.stroke(); }
    else { g.beginPath(); g.arc(ex, -.35, .72, .45, Math.PI - .45); g.lineWidth = .22; g.strokeStyle = T; g.stroke(); }
    const a = m.alis ?? 0, sx = i ? 1 : -1; g.beginPath(); g.moveTo(ex - .7, -1.6 - a * .2 + (sx < 0 ? 0 : -a * .35)); g.quadraticCurveTo(ex, -1.95 - a * .25, ex + .7, -1.6 - a * .2 + (sx > 0 ? 0 : -a * .35)); g.lineWidth = .24; g.strokeStyle = T; g.stroke();
  });
  if (m.pipi !== 0) for (const x of [-2.35, 2.35]) { g.beginPath(); g.ellipse(x, 1.25, .55, .34, 0, 0, 7); g.fillStyle = 'rgba(255,110,120,.55)'; g.fill(); }
  const q = m.mulut ?? .6, my = 1.55; if ((m.nganga || 0) > .05) { g.beginPath(); g.ellipse(0, my + .25, .75, .9 * m.nganga, 0, 0, 7); g.fillStyle = '#8E2A2A'; g.fill(); g.lineWidth = .17; g.strokeStyle = T; g.stroke(); g.save(); g.clip(); g.beginPath(); g.ellipse(0, my + .25 + .75 * m.nganga, .6, .45, 0, 0, 7); g.fillStyle = '#F07A8A'; g.fill(); g.restore(); }
  else { g.beginPath(); g.moveTo(-.95, my); g.quadraticCurveTo(0, my + q * 1.3, .95, my); g.lineWidth = .22; g.strokeStyle = T; g.stroke(); }
  if (m.lidah) { g.beginPath(); g.moveTo(.1, my + q * .62); g.quadraticCurveTo(.15, my + 1.15 * m.lidah + .2, .55, my + 1.1 * m.lidah + .2); g.quadraticCurveTo(.95, my + .9 * m.lidah, .72, my + q * .35); g.closePath(); g.fillStyle = '#F07A8A'; g.fill(); g.lineWidth = .14; g.strokeStyle = T; g.stroke(); }
  if (m.keringat) { g.beginPath(); const a = (m.keringat % 1) * 1.1; g.moveTo(3, -1.6 + a); g.quadraticCurveTo(3.4, -.9 + a, 3, -.7 + a); g.quadraticCurveTo(2.6, -.9 + a, 3, -1.6 + a); g.fillStyle = '#8ED8F8'; g.fill(); g.lineWidth = .1; g.strokeStyle = T; g.stroke(); }
  g.restore();
}

// ---------- rakitan ----------
const A = new THREE.Group(); A.rotation.order = 'ZYX'; scene.add(A);
const mAtas = mat(0xfffaf0, { bumpMap: texTimbul, bumpScale: 0.6 }), mBawah = mat(0x2f86ea), mTali = mat(0x2f86ea, { roughness: 0.4, side: THREE.DoubleSide });
const clipM = [mAtas, mBawah, mTali]; const mAtas2 = mAtas.clone(), mBawah2 = mBawah.clone();
const sol = new THREE.Group(); A.add(sol);
const LB = { z: U.lubangZ, r: U.rLubang };
const solA = benda(lempeng(P_SOL, U.lapis - .02, U.tebal, { lubang: LB }), mAtas, { clip: true, tinta: 0 }), solB = benda(lempeng(P_SOL, 0, U.lapis, { lubang: LB, bev: .1 }), mBawah, { clip: true, tinta: 0 });
const kulitSol = kulitTinta(lempeng(P_SOL, 0, U.tebal, { lubang: LB, bev: .12 }), .075, true); sol.add(solA, solB, kulitSol);
// alur anti-slip di bawah
for (let z = -12; z < 10.6; z += 1.1) { if (Math.abs(z - U.lubangZ) < 1.5) continue; const w = P_SOL.filter(p => Math.abs(p[1] - z) < .5).map(p => Math.abs(p[0])); const b = new THREE.Mesh(new THREE.BoxGeometry(Math.min(...w) * 1.75, .14, .5), mat(0x1f6fcb, { clippingPlanes: [bidang] })); b.position.set(.1, -.02, z); b.name = 'alur'; sol.add(b); }
// decal tapak
const decal = (P, lub) => { const s = keShape(P.map(([x, z]) => [x, z])); if (lub) { const h = new THREE.Path(); h.absarc(0, -U.lubangZ, U.rLubang, 0, 7, true); s.holes.push(h); } const g = new THREE.ShapeGeometry(s, 24), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 10 + .5, .5 - p.getY(i) / 26); g.rotateX(-Math.PI / 2); g.scale(.985, 1, 1); g.translate(0, U.tebal + .012, 0); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: texTapak, transparent: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2, clippingPlanes: [bidang] })); m.receiveShadow = true; return m; };
const P_SOLd = P_SOL.map(([x, z]) => [x, Math.min(z, U.potongZ - .12)]), P_HIDd = P_HID.map(([x, z]) => [x, Math.max(z, U.potongZ + .12)]);
const dSol = decal(P_SOLd, true); sol.add(dSol);

// sandal biasa (tanpa potongan hidung) untuk rak & figuran
const polos = new THREE.Group(); A.add(polos); { const a = benda(lempeng(tepi, U.lapis - .02, U.tebal, { lubang: LB }), mAtas, { tinta: 0 }), b = benda(lempeng(tepi, 0, U.lapis, { lubang: LB, bev: .1 }), mBawah, { tinta: 0 }), k = kulitTinta(lempeng(tepi, 0, U.tebal, { lubang: LB, bev: .12 }), .075, false), d = decal(tepi, true); d.material.clippingPlanes = null; polos.add(a, b, k, d); }
// muka irisan
const iris = new THREE.Group(); A.add(iris); const mi = (c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }); const miA = mi(0xffeecb), miB = mi(0x6db2f7), miT = mi(0x62aaf5);
let kunciIris = '';
function bangunIris(boreZ, lebarLub) {
  const key = boreZ.toFixed(2) + lebarLub.toFixed(2); if (key === kunciIris) return; kunciIris = key; iris.clear();
  const L = U.lubangZ, r = lebarLub, zb = Math.min(boreZ, U.potongZ), y1 = U.poros - U.rPipa, y2 = U.poros + U.rPipa, kotak = (z0, z1, a, b) => { if (z1 - z0 < .01 || b - a < .01) return; for (const [m, c0, c1] of [[miB, 0, U.lapis], [miA, U.lapis, U.tebal]]) { const p = Math.max(a, c0), q = Math.min(b, c1); if (q - p < .005) continue; const me = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, q - p), m); me.rotation.y = -Math.PI / 2; me.position.set(.004, (p + q) / 2, (z0 + z1) / 2); iris.add(me); } };
  const ada = (z0, z1) => { if (z1 <= zb) kotak(z0, z1, 0, U.tebal); else if (z0 >= zb) { kotak(z0, z1, 0, y1); kotak(z0, z1, y2, U.tebal); } else { ada(z0, zb); ada(zb, z1); } };
  ada(-12.98, L - r); ada(L + r, U.potongZ);
  const G = (p, w = 5) => iris.add(garis(p.map(([z, y]) => [-.012, y, z]), w)); const bor = zb < U.potongZ - .01, T = U.tebal;
  // tepi belakang
  if (!bor || zb >= L + r) { G([[-12.95, .12], [-12.95, T - .12], [-12.83, T], [L - r, T], [L - r, 0], [-12.83, 0], [-12.95, .12]]); if (!bor) G([[L + r, 0], [L + r, T], [U.potongZ, T], [U.potongZ, 0], [L + r, 0]]); else G([[L + r, 0], [L + r, T], [U.potongZ, T], [U.potongZ, y2], [zb, y2], [zb, y1], [U.potongZ, y1], [U.potongZ, 0], [L + r, 0]]); }
  else { const ze = Math.min(zb, L - r); G([[-12.95, .12], [-12.95, T - .12], [-12.83, T], [L - r, T], [L - r, y2], [ze, y2], [ze, y1], [L - r, y1], [L - r, 0], [-12.83, 0], [-12.95, .12]]); G([[L + r, y2], [L + r, T], [U.potongZ, T], [U.potongZ, y2], [L + r, y2]]); G([[L + r, y1], [L + r, 0], [U.potongZ, 0], [U.potongZ, y1], [L + r, y1]]); }
  G([[-12.9, U.lapis], [L - r, U.lapis]], 3);
}

// tali (pita karet) — geometri dibangun ulang mengikuti keadaan lepas
const tali = new THREE.Group(); A.add(tali); let taliKey = '';
function pita(titik, n = 46) {
  const c = new THREE.CatmullRomCurve3(titik, false, 'centripetal'), P = [], I = [], N = 14;
  for (let i = 0; i <= n; i++) { const u = i / n, p = c.getPoint(u), t = c.getTangent(u); let luar = p.clone().sub(V(0, .2, p.z)); luar.y = Math.max(.15, luar.y); luar.addScaledVector(t, -luar.dot(t)).normalize(); const b = t.clone().cross(luar).normalize(), w = lerp(.52, .78, Math.sin(Math.min(1, u * 1.35) * Math.PI / 2)) * (u > .9 ? lerp(1, .72, (u - .9) / .1) : 1), h = lerp(.34, .24, u);
    for (let j = 0; j < N; j++) { const a = j / N * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), X = Math.sign(ca) * Math.pow(Math.abs(ca), .72) * w, Y = Math.sign(sa) * Math.pow(Math.abs(sa), .8) * h * (sa > 0 ? 1.15 : .8); P.push(p.x + b.x * X + luar.x * Y, p.y + b.y * X + luar.y * Y, p.z + b.z * X + luar.z * Y); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + (j + 1) % N, d = a + N, e = b + N; I.push(a, d, b, b, d, e); }
  for (const [o, f] of [[0, 1], [n * N, 0]]) for (let j = 1; j < N - 1; j++) f ? I.push(o, o + j, o + j + 1) : I.push(o, o + j + 1, o + j);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const pos0 = { x: 0, y: 3.75, z: U.lubangZ }, mTaliDlm = new THREE.MeshBasicMaterial({ color: 0x62aaf5, side: THREE.BackSide, clippingPlanes: [bidang] });
const ujung = new THREE.Group(); A.add(ujung);          // pos + baut mata + mur topi, titik asal = persimpangan tali
const gPos = new THREE.CylinderGeometry(.44, .46, 1.72, 22); gPos.translate(0, -1.02, 0); const gBuku = new THREE.SphereGeometry(.66, 22, 16); gBuku.scale(1, .62, 1.05);
const posK = benda(gPos, mTali, { clip: true }), buku = benda(gBuku, mTali, { clip: true }); const posD = new THREE.Mesh(gPos, mTaliDlm), bukuD = new THREE.Mesh(gBuku, mTaliDlm); ujung.add(posK, buku, posD, bukuD);
const gPP = new THREE.CylinderGeometry(.44, .44, 1.9, 22); gPP.translate(0, -2.7, 0); const posPanjang = benda(gPP, mTali, { clip: true }), posPanjangD = new THREE.Mesh(gPP, mTaliDlm); ujung.add(posPanjang, posPanjangD);
const gPen = new THREE.CylinderGeometry(1.15, 1.05, .32, 30); const pentol = new THREE.Group(); { const b = benda(gPen, mTali, { clip: true }); pentol.add(b, new THREE.Mesh(gPen, mTaliDlm)); } ujung.add(pentol);
// baut mata M4
const besi = logam(), besiGelap = logam(0xaeb7c2, .34), kuningan = logam(0xf1c24a, .3); const bautMata = new THREE.Group(); ujung.add(bautMata);
function ulir(r, y0, y1, pit = .11) { const pts = []; for (let y = y0; y <= y1; y += .012) { const a = (y - y0) / pit * Math.PI * 2; pts.push(V(Math.cos(a) * r, y, Math.sin(a) * r)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 2, .032, 5); }
{ const mata = benda(new THREE.TorusGeometry(.46, .155, 16, 40), besi, { tinta: .045 }); mata.position.y = -2.75; const b = benda(new THREE.CylinderGeometry(.19, .19, 2.75, 18).translate(0, -.95, 0), besi, { tinta: .04 }); const ul = new THREE.Mesh(ulir(.19, -2.1, .42), besiGelap); bautMata.add(mata, b, ul); }
const ring = benda(new THREE.CylinderGeometry(.82, .82, .1, 32), mat(0x8f9baa, { metalness: .3, roughness: .55 }), { tinta: .11 }); ring.position.y = .44;
const mur = new THREE.Group(); { const h = benda(new THREE.CylinderGeometry(.44, .44, .3, 6).translate(0, .15, 0), kuningan, { tinta: .045 }), d = benda(new THREE.SphereGeometry(.36, 24, 14, 0, 7, 0, Math.PI / 2).translate(0, .29, 0), kuningan, { tinta: .045 }); mur.add(h, d); mur.position.y = .5; } ujung.add(ring, mur);

// pangkal tali: seperti sandal jepit asli, kedua ujung masuk ke lubang di permukaan sol (di dalam tepi), berbantalan karet, dan dikunci pentol di bawah
const PANGKAL = [{ s: -1, x: -2.72, z: -2.1 }, { s: 1, x: 3.0, z: -2.1 }], pangkal = new THREE.Group(); A.add(pangkal); const mLubang = new THREE.MeshBasicMaterial({ color: INK, clippingPlanes: [bidang] }); const mPentol = mat(0x1f6fcb); clipM.push(mLubang, mPentol);
for (const q of PANGKAL) {
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .03, 32), mLubang); lb.scale.set(.66, 1, 1.12); lb.position.set(q.x, U.tebal + .03, q.z);
  const gB = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2); gB.scale(.56, .34, 1.0); const bt = benda(gB, mTali, { clip: true, tinta: .05 }); bt.position.set(q.x, U.tebal + .03, q.z);
  const pt = benda(new THREE.CylinderGeometry(.6, .56, .16, 30), mPentol, { clip: true, tinta: .07 }); pt.position.set(q.x, -.07, q.z); pangkal.add(lb, bt, pt);
}
function bangunTali(r, J) {
  const key = [r, J.x, J.y, J.z].map(v => v.toFixed(3)).join(); if (key === taliKey) return; taliKey = key; for (const o of [...tali.children]) { o.geometry?.dispose(); o.traverse?.(q => q.geometry?.dispose()); tali.remove(o); }
  for (const { s, x, z } of PANGKAL) {
    const p = [J.clone(), V(J.x + s * lerp(1.15, 1.0, r), J.y + lerp(.08, .4, r), J.z - lerp(1.25, .7, r)), V(lerp(s * 2.6, x * .86, r), lerp(4.7, 5.1, r), lerp(3.9, 2.4, r)), V(x + s * .5, lerp(3.75, 3.95, r), lerp(.95, .45, r)), V(x + s * .22, 2.72, z + .75), V(x, 1.5, z)];
    const geo = pita(p), b = benda(geo, mTali, { clip: true, tinta: .06 }); tali.add(b, new THREE.Mesh(geo, mTaliDlm));
  }
}

// pipa sedotan stainless (dua potong)
const pipa = (len) => { const g = new THREE.LatheGeometry([[.25, 0], [.31, 0], [.31, len], [.25, len], [.25, 0]].map(p => new THREE.Vector2(...p)), 30); g.rotateX(Math.PI / 2); return benda(g, logam(0xe9eef4, .2), { tinta: .035, clip: true }); };
const pDepan = pipa(U.potongZ - U.lubangZ - .62), pBelakang = pipa(1.75); A.add(pDepan, pBelakang); for (const p of [pDepan, pBelakang]) { p.userData.inti.material.side = THREE.DoubleSide; }

// kunci = hidung sandal + baut panjang + 4 magnet + tali pegangan
const kunci = new THREE.Group(); A.add(kunci); const hid = new THREE.Group(); kunci.add(hid);
const hA = benda(lempeng(P_HID, U.lapis - .02, U.tebal), mAtas2, { tinta: 0 }), hB = benda(lempeng(P_HID, 0, U.lapis, { bev: .1 }), mBawah2, { tinta: 0 }), hK = kulitTinta(lempeng(P_HID, 0, U.tebal, { bev: .12 }), .075, false); const dHid = decal(P_HIDd, false); dHid.material = dHid.material.clone(); dHid.material.clippingPlanes = null; const isiH = (y0, y1, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.76, y1 - y0), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.rotation.y = -Math.PI / 2; m.position.set(-.002, (y0 + y1) / 2, U.potongZ + .89); return m; }, isiHA = isiH(U.lapis, 1.97, 0xffeecb), isiHB = isiH(.03, U.lapis, 0x7cc0fb); const gHid = garis([[-.01, 0.02, U.potongZ], [-.01, 1.98, U.potongZ], [-.01, 1.98, 12.86], [-.01, 1.85, 12.98], [-.01, .15, 12.98], [-.01, .02, 12.86], [-.01, .02, U.potongZ]], 5); hid.add(hA, hB, hK, dHid, isiHA, isiHB, gHid);
const mTintaHid = hK.material.clone(); hK.material = mTintaHid;
const batang = benda(new THREE.CylinderGeometry(.2, .2, 5.3, 20).rotateX(Math.PI / 2), besi, { tinta: .04 }); batang.position.set(0, U.poros, U.potongZ - 2.65); const ujungB = benda(new THREE.SphereGeometry(.2, 16, 12), besi, { tinta: .04 }); ujungB.position.set(0, U.poros, U.potongZ - 5.3); kunci.add(batang, ujungB);
const sim = new THREE.CatmullRomCurve3([V(.0, .95, 12.95), V(-.35, .9, 13.7), V(-.75, .55, 14.9), V(0, .35, 15.6), V(.75, .55, 14.9), V(.35, .9, 13.7)], true); const simpul = benda(new THREE.TubeGeometry(sim, 60, .1, 8, true), mat(0xf2545b), { tinta: .04 }); kunci.add(simpul);
// magnet berhuruf
const huruf = {}; for (const [k, c] of [['U', '#F2383F'], ['S', '#2F66E8']]) { const q = document.createElement('canvas'); q.width = q.height = 128; const x = q.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 128, 128); huruf[k] = { cv: q, tx: new THREE.CanvasTexture(q), c }; huruf[k].tx.colorSpace = THREE.SRGBColorSpace; }
window.siapHuruf = () => { for (const k of ['U', 'S']) { const x = huruf[k].cv.getContext('2d'); x.font = '800 104px Baloo2'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(k, 64, 72); huruf[k].tx.needsUpdate = true; } };
function magnet(kutub, arah) { // arah +1: muka menghadap +Z
  const g = new THREE.CylinderGeometry(.42, .42, .34, 28).rotateX(Math.PI / 2), G = benda(g, logam(0xdfe5ec, .25), { tinta: .04 }); const f = new THREE.Mesh(new THREE.CircleGeometry(.4, 28), new THREE.MeshBasicMaterial({ map: huruf[kutub].tx })); f.position.z = arah * .176; if (arah < 0) f.rotation.y = Math.PI; G.add(f); G.userData.f = f; return G;
}
const LAWAN = { U: 'S', S: 'U' }; const magSol = [], magKunci = [];
U.magX.forEach((x, i) => { const a = magnet(LAWAN[KODE_KUNCI[i]], 1); a.position.set(x, U.poros, U.potongZ - .13); A.add(a); magSol.push(a); const b = magnet(KODE_KUNCI[i], -1); b.position.set(x, U.poros, U.potongZ + .13); kunci.add(b); magKunci.push(b); });

// mata bor & pisau
const bor = new THREE.Group(); { const b = benda(new THREE.CylinderGeometry(.3, .3, 6.2, 20).rotateX(Math.PI / 2).translate(0, 0, 3.4), besiGelap, { tinta: .045 }), c = benda(new THREE.ConeGeometry(.3, .4, 20).rotateX(-Math.PI / 2).translate(0, 0, .12), besiGelap, { tinta: .045 }), ck = benda(new THREE.CylinderGeometry(.62, .8, 1.6, 20).rotateX(-Math.PI / 2).translate(0, 0, 7), mat(0x3a3942, { roughness: .4 }), { tinta: .07 }), bd = benda(new RoundedBoxGeometry(2.5, 2.7, 6, 4, .7).translate(0, -.1, 10.6), mat(0xff8a34, { roughness: .5 }), { tinta: .08 }), pg = benda(new RoundedBoxGeometry(1.7, 5, 2.1, 4, .5).translate(0, -3.4, 12), mat(0x3a3942), { tinta: .08 }); bor.add(b, c, ck, bd, pg); const P = []; for (let z = .3; z < 6.3; z += .03) { const a = z * 5.2; P.push(V(Math.cos(a) * .3, Math.sin(a) * .3, z)); } const s = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 400, .06, 5), mat(0x59616d)); bor.add(s); bor.userData.putar = [b, c, s, ck]; } A.add(bor);
const pisau = new THREE.Group(); { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(5.2, 0); s.lineTo(5.2, 1.1); s.lineTo(1, 1.1); s.closePath(); const bl = benda(new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false }), besi, { tinta: .05 }); const ga = benda(new RoundedBoxGeometry(7, 1.9, 1, 4, .4).translate(8.2, .55, .05), mat(0xffc93c, { roughness: .45 }), { tinta: .08 }); pisau.add(bl, ga); pisau.rotation.set(-Math.PI / 2, 0, 0); } A.add(pisau);

// pajangan: empat komponen besar yang berputar (untuk adegan alat & bahan)
const pajang = new THREE.Group(); scene.add(pajang); const P4 = [0, 1, 2, 3].map(() => { const q = new THREE.Group(); pajang.add(q); return q; });
{ const q = bautMata.clone(); q.position.set(0, 1.25, 0); q.visible = true; P4[0].add(q); const m = mur.clone(); m.position.set(0, -.75, 0); m.scale.setScalar(1.7); const rg = benda(new THREE.LatheGeometry([[.3, 0], [.86, 0], [.86, .12], [.3, .12], [.3, 0]].map(p => new THREE.Vector2(...p)), 40), besi, { tinta: .045 }); rg.scale.set(1.7, 1.2, 1.7); rg.position.y = -1; P4[1].add(m, rg);
  const pp = (len, z, x) => { const a = pipa(len); a.userData.inti.material.side = THREE.DoubleSide; a.position.set(x, 0, z - len / 2); a.scale.set(1.5, 1.5, 1); return a; }; P4[2].add(pp(2.7, 0, -.62), pp(2.2, 0, .62));
  const bp = new THREE.Group(); bp.add(benda(new THREE.CylinderGeometry(.2, .2, 6, 20).translate(0, -.2, 0), besi, { tinta: .04 }), benda(new THREE.CylinderGeometry(.46, .46, .36, 6).translate(0, 2.95, 0), besiGelap, { tinta: .045 }), new THREE.Mesh(ulir(.2, -3.15, -.4), besiGelap)); P4[3].add(bp); }

const tanah = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: .2, color: 0x3a1c05 })); tanah.rotation.x = -Math.PI / 2; tanah.position.y = -.12; tanah.receiveShadow = true; scene.add(tanah);
const KETERANGAN = { lubang: V(0, U.tebal, U.lubangZ), mata: V(0, 1, U.lubangZ), batang: V(0, 1, 9.6), batangB: V(0, 1, 6.4), pipaD: V(0, 1.31, 10.2), pipaB: V(0, 1.31, 6.4), hidung: V(0, 1.2, U.potongZ), solA: V(0, 1.5, 1), solB: V(0, .4, 1), noseTop: V(0, 2, 12.4), tumit: V(0, 1, -12) };
const PALET0 = { atas: 0xfffaf0, bawah: 0x2f86ea, tali: 0x2f86ea };

/** Gambar satu keadaan. */
window.gambar = (st) => {
  const W = st.W || 1080, H = st.H || 1400; renderer.setSize(W, H, false); cam.aspect = W / H;
  const c = st.cam || {}; cam.fov = c.fov || 26; cam.position.set(...(c.pos || [-26, 24, 40])); cam.up.set(...(c.up || [0, 1, 0])); cam.lookAt(...(c.lihat || [0, 1.5, 1])); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const L = st.cahaya || [-14, 30, 16]; sun.position.set(...L); sun.target.position.set(0, 0, 0);
  A.position.set(...(st.pos || [0, 0, 0])); A.rotation.set(...(st.rot || [0, 0, 0])); const sk = st.skala ?? 1; A.scale.set(sk * (st.pipih ? 1 + st.pipih * .06 : 1), sk, sk * (st.cermin ? -1 : 1));
  const potong = !!st.potong; for (const m of [...clipM, mTaliDlm, garisMat.get(1), dSol.material]) m.clippingPlanes = potong ? [bidang] : null; sol.traverse(o => { if (o.name === 'alur') o.material.clippingPlanes = potong ? [bidang] : null; }); for (const p of [pDepan, pBelakang]) p.userData.inti.material.clippingPlanes = potong ? [bidang] : null;
  for (const m of [mAtas2, mBawah2, mTintaHid, dHid.material]) m.clippingPlanes = potong && !st.hidungUtuh ? [bidang] : null; isiHA.visible = isiHB.visible = gHid.visible = potong && !st.hidungUtuh; gHid.material.resolution.set(W, H); gHid.material.linewidth = st.tebalGaris || 5;
  posD.visible = bukuD.visible = posPanjangD.visible = potong; iris.visible = potong;
  const pl = { ...PALET0, ...(st.palet || {}) }; mAtas.color.set(pl.atas); mAtas2.color.set(pl.hidAtas ?? pl.atas); mBawah.color.set(pl.bawah); mBawah2.color.set(pl.hidBawah ?? pl.bawah); simpul.userData.inti.material.color.set(pl.simpul ?? 0xf2545b); mTali.color.set(pl.tali); miB.color.set(pl.irisBawah ?? 0x7cc0fb);
  lukisTapak(st);
  if (potong) bangunIris(lerp(U.potongZ, U.borUjung, st.lubang ?? 1), st.lebarLubang ?? U.rLubang);
  solA.visible = solB.visible = kulitSol.visible = dSol.visible = st.sol !== false; for (const o of sol.children) if (o.name === 'alur') o.visible = st.sol !== false; if (st.sol === false) iris.visible = false;
  polos.visible = !!st.polos; if (st.polos) sol.visible = false; else sol.visible = true;
  // tali & ujungnya
  const r = st.lepas || 0, J = V(lerp(pos0.x, .35, r) + (st.ayun || 0) * .5 * r, lerp(pos0.y, 5.6, r) + (st.angkat || 0), lerp(pos0.z, 4.4, r)); tali.visible = ujung.visible = pangkal.visible = st.tali !== false; if (st.tali !== false) { bangunTali(r, J.clone().add(V(0, -(st.angkat || 0) * 0, 0))); ujung.position.copy(J); ujung.rotation.set(lerp(0, 1.05, r), 0, (st.ayun || 0) * .5 * r + lerp(0, .12, r)); }
  for (const o of tali.children) { const d = o.userData?.inti ? o : null; if (!d) o.visible = potong; }
  const lama = st.lama || 0; // 1 = pos karet asli berpentol
  posPanjang.visible = lama > 0; posPanjangD.visible = lama > 0 && potong; pentol.visible = lama > 0; pentol.position.set(0, -3.93 - (st.pentolJatuh || 0) * 5, 0); pentol.rotation.set((st.pentolJatuh || 0) * 2.2, 0, (st.pentolJatuh || 0) * 1.1); pentol.scale.setScalar(st.pentolSkala ?? 1); if (st.pentolPotong) posPanjang.visible = posPanjangD.visible = false;
  bautMata.visible = st.bautMata !== 0; bautMata.position.y = -(st.bautMata === undefined ? 0 : (1 - st.bautMata) * 7); ring.visible = mur.visible = st.mur !== 0; const km = st.mur === undefined ? 1 : st.mur; ring.position.y = .44 + (1 - km) * 2.2; mur.position.y = .5 + (1 - km) * 4; mur.rotation.y = (1 - km) * 16;
  // pipa
  const kp = st.pipa ?? 1; pDepan.visible = pBelakang.visible = kp > 0; pDepan.position.set(0, U.poros, U.lubangZ + .6 + (1 - clamp(kp * 1.0)) * 9); pBelakang.position.set(0, U.poros, 5.5 + (1 - clamp(kp * 1.35)) * 12);
  // kunci
  const k = st.kunci || {}; kunci.visible = k.ada !== false; kunci.position.set(...(k.pos || [0, 0, k.geser || 0])); kunci.rotation.set(...(k.rot || [0, 0, 0])); if (k.pusat) { const q = new THREE.Quaternion().setFromEuler(kunci.rotation), o = V(...k.pusat); kunci.position.add(o.clone().sub(o.clone().applyQuaternion(q))); } hid.visible = k.hidung !== false; batang.visible = ujungB.visible = k.batang !== false; simpul.visible = k.simpul !== false; const tr = k.transparan; for (const m of [mAtas2, mBawah2]) { m.transparent = !!tr; m.opacity = tr || 1; m.depthWrite = !tr; } hK.visible = !tr || tr > .6; dHid.visible = !tr;
  const pola = k.pola || KODE_KUNCI; magSol.forEach((m, i) => { m.visible = st.magnet !== 0 && st.magnet !== undefined && !(potong && i < 2); m.scale.setScalar(clamp((st.magnet || 0) * 4 - i * .6)+1e-4); }); magKunci.forEach((m, i) => { m.visible = st.magnet !== 0 && st.magnet !== undefined && !(potong && i < 2 && !st.hidungUtuh); m.scale.setScalar(clamp((k.magnet ?? st.magnet ?? 0) * 4 - (k.urut ? 3 - i : i) * .6)+1e-4); m.userData.f.material.map = huruf[pola[i]].tx; });
  pajang.visible = !!st.pajang; A.visible = !st.hanyaPajang; if (st.pajang) st.pajang.forEach((q, i) => { P4[i].visible = !!q && q.s > .01; if (q) { P4[i].position.set(...q.p); P4[i].rotation.set(...(q.r || [0, 0, 0])); P4[i].scale.setScalar(q.s); } });
  if (k.posPipa) { pDepan.position.set(...k.posPipa[0]); pBelakang.position.set(...k.posPipa[1]); }
  // alat
  bor.visible = !!st.bor; if (st.bor) { bor.position.set(0, U.poros, st.bor.z); for (const b of bor.userData.putar) b.rotation.z = st.bor.putar || 0; } pisau.visible = !!st.pisau; if (st.pisau) { pisau.position.set(...st.pisau.pos); pisau.rotation.set(...(st.pisau.rot || [-Math.PI / 2, 0, 0])); }
  tanah.visible = st.tanah !== false; tanah.position.y = st.tanahY ?? -.12; tanah.material.opacity = st.bayang ?? .2;
  iris.traverse(o => { if (o.material?.isLineMaterial) { o.material.resolution.set(W, H); o.material.linewidth = st.tebalGaris || 5; } });
  renderer.setClearColor(0, 0); renderer.render(scene, cam);
  const T = {}; A.updateMatrixWorld(true); const pr = (v) => { const q = v.clone().project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; };
  for (const [n, v] of Object.entries(KETERANGAN)) T[n] = pr(v.clone().applyMatrix4(A.matrixWorld)); const du = (o, v) => pr(v.clone().applyMatrix4(o.matrixWorld));
  T.murTopi = du(ujung, V(0, .9, 0)); T.ring = du(ujung, V(.7, .45, 0)); T.posKaret = du(ujung, V(0, -1, 0)); T.mataBaut = du(bautMata, V(0, -2.75, 0)); T.ujungTali = du(ujung, V(0, 0, 0)); T.kunciUjung = du(kunci, V(0, 1, U.potongZ - 5.3)); T.kunciTengah = du(kunci, V(0, 1, 9)); T.kunciHidung = du(kunci, V(0, 1.6, 12.2)); T.kunciTali = du(kunci, V(0, .4, 15)); T.borUjung = du(bor, V(0, 0, 0)); T.borBadan = du(bor, V(0, 0, 10)); U.magX.forEach((x, i) => { T['ms' + i] = du(A, V(x, 1, U.potongZ)); T['mk' + i] = du(kunci, V(x, 1, U.potongZ)); }); T.pentol = du(pentol, V(0, 0, 0)); T.pDepan = du(pDepan, V(0, .3, 1.5)); T.pBelakang = du(pBelakang, V(0, .3, .8));
  P4.forEach((q, i) => { T['p' + i] = du(q, V(0, 0, 0)); }); T.kunciMuka = du(kunci, V(0, 1, U.potongZ)); return { png: st.webp ? renderer.domElement.toDataURL('image/webp', .97) : renderer.domElement.toDataURL('image/png'), titik: T };
};
await document.fonts.load('800 50px Baloo2'); window.siapHuruf(); window.siap = true;
