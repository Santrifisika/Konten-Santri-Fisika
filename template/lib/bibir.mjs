// Gerak bibir & tubuh dari waktu tiap bunyi (fonem.json buatan selaras.py), bukan dari volume suara.
//   const ucap = buatUcap(data);  aktor(t, KUNCI, { ucap: ucap(t) })
// data = { kata: [{ w, k: kekuatan 0..1, f: [[bunyi, mulai, akhir, keras 0..1], ...] }, ...] }
import { clamp } from './core.mjs';
// bentuk mulut tiap bunyi: J rahang, W melebar, B membulat, T gigi tampak, Li lidah, b bobot pengaruh ke bunyi tetangga
const V = (J, W, B, T, Li, b) => ({ J, W, B, T, Li, b });
const BENTUK = {
  a: V(.86, .12, 0, .2, 0, 1), i: V(.38, .95, 0, 1, 0, 1), u: V(.34, -.2, 1, 0, 0, 1.1), e: V(.38, .08, .05, .3, 0, .8), é: V(.54, .65, 0, .5, 0, 1), o: V(.56, 0, .8, 0, 0, 1.1),
  m: V(.05, 0, 0, 0, 0, 1.2), b: V(.05, 0, 0, 0, 0, 1.2), p: V(.05, 0, 0, 0, 0, 1.2), f: V(.16, .1, 0, .6, 0, 1.3), w: V(.2, 0, .95, 0, 0, 1),
  t: V(.26, .2, 0, .8, .5, .7), d: V(.28, .15, 0, .7, .6, .7), n: V(.28, .1, 0, .6, .7, .6), l: V(.34, .1, 0, .4, 1, .7), r: V(.28, .05, .1, .4, .8, .6), s: V(.27, .45, 0, 1, 0, 1.1), z: V(.27, .35, 0, 1, 0, 1.1), sy: V(.28, 0, .5, 1, 0, 1.1),
  c: V(.27, .1, .3, 1, 0, .9), j: V(.27, .1, .3, 1, 0, .9), ny: V(.27, .2, .05, .7, .4, .7), y: V(.32, .55, 0, .6, 0, .7), k: V(.3, .1, 0, .2, 0, .25), g: V(.3, .1, 0, .2, 0, .25), ng: V(.26, .05, 0, .2, 0, .3), h: V(.34, .05, 0, .2, 0, .2),
};
const RUPA = { w: 1, c: .5, j: .5, s: .5, sy: .8, z: .5, f: .5 }; // konsonan lain meminjam lebar & bulat bibir dari vokal di sebelahnya
const VOKAL = new Set(['a', 'i', 'u', 'e', 'é', 'o']), BIBIR = new Set(['m', 'b', 'p']);
const TUGAS = new Set('yang dan di ke dari itu ini sih tapi ya untuk dengan pakai cuma jadi kalau sudah lagi buat oleh kan nya lah atau juga ada satu'.split(' '));
/** lebih = detik bibir mendahului suara (mata menerima bibir yang sedikit lebih dulu). */
export function buatUcap({ kata }, { lebih = .028, fps = 120, kekuatan = 1 } = {}) {
  const F = kata.flatMap(k => k.f), akhir = F.at(-1)[2] + 1, N = Math.ceil(akhir * fps), jl = (n = N) => new Float32Array(n), S = { J: jl(), W: jl(), B: jl(), T: jl(), Li: jl(), P: jl(), F: jl(), aktif: jl() }, tot = jl(), totR = jl(), sg = .026;
  for (const [b, a, z, kr = .6] of F) { // tiap bunyi menyebar sedikit ke tetangganya: koartikulasi
    const q = BENTUK[b] || BENTUK.h, v = VOKAL.has(b), am = v ? .68 + .5 * kr : 1, i0 = Math.max(0, Math.floor((a - .1) * fps)), i1 = Math.min(N - 1, Math.ceil((z + .1) * fps));
    for (let i = i0; i <= i1; i++) { const t = i / fps, d = t < a ? a - t : t > z ? t - z : 0, g = q.b * Math.exp(-d * d / (2 * sg * sg)); tot[i] += g; S.J[i] += g * q.J * am; for (const n of ['T', 'Li']) S[n][i] += g * q[n]; const gr = Math.exp(-d * d / (2 * .045 * .045)) * (v ? 1.2 : RUPA[b] ?? .12); totR[i] += gr; for (const n of ['W', 'B']) S[n][i] += gr * q[n]; }
    if (BIBIR.has(b) || b === 'f') { const c = (a + z) / 2, h = Math.max(z - a, .05) / 2, n = b === 'f' ? 'F' : 'P'; for (let i = i0; i <= i1; i++) { const d = Math.abs(i / fps - c) - h, u = clamp(1 - d / .034); S[n][i] = Math.max(S[n][i], u * u * (3 - 2 * u)); } } // b, m, p: bibir benar-benar rapat
  }
  // diam: mulut menutup perlahan; jeda antarkata pendek tidak ditutup penuh
  const frase = []; for (const k of kata) { const a = k.f[0][1], z = k.f.at(-1)[2], u = frase.at(-1); if (u && a - u.z < .17 && !/[.!?…]$/.test(u.kata.at(-1).w)) { u.z = z; u.kata.push(k); } else frase.push({ a, z, kata: [k] }); }
  for (const f of frase) for (let i = Math.max(0, Math.floor((f.a - .2) * fps)); i < Math.min(N, (f.z + .25) * fps); i++) { const t = i / fps, u = t < f.a ? 1 - (f.a - t) / .09 : t > f.z ? 1 - (t - f.z) / .15 : 1, c = clamp(u); S.aktif[i] = Math.max(S.aktif[i], c * c * (3 - 2 * c)); }
  for (let i = 0; i < N; i++) { const w = tot[i] + 1e-4, wr = totR[i] + 1e-4; for (const n of ['J', 'T', 'Li']) S[n][i] /= w; S.W[i] /= wr; S.B[i] /= wr; S.J[i] *= kekuatan; }
  // ketukan tubuh: suku kata yang ditekan (suku kedua dari belakang; kalau pepet, suku terakhir) pada kata yang menonjol
  const calon = kata.map(k => { const v = k.f.filter(q => VOKAL.has(q[0])), q = v.length < 2 ? v[0] : v.at(-2)[0] === 'e' ? v.at(-1) : v.at(-2), polos = k.w.toLowerCase().replace(/[^a-z]/g, ''); return q && { t: q[1], n: clamp((k.k ?? .5) * (TUGAS.has(polos) ? .45 : 1) * (/[!?]$/.test(k.w) ? 1.3 : 1), 0, 1.15) }; }).filter(Boolean), pilih = [];
  for (const c of [...calon].sort((a, b) => b.n - a.n)) if (c.n > .3 && pilih.every(p => Math.abs(p.t - c.t) > .34)) pilih.push(c); pilih.sort((a, b) => a.t - b.t);
  const kuat = frase.map(f => pilih.filter(p => p.t >= f.a && p.t <= f.z).sort((a, b) => b.n - a.n)[0]).filter(Boolean);
  const s01 = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, nadi = (u, n, l) => u < -n ? 0 : u < 0 ? s01((u + n) / n) : u < l ? 1 - s01(u / l) : 0;
  const ambil = (A, t) => { const x = clamp(t * fps, 0, N - 1.001), i = Math.floor(x); return A[i] + (A[i + 1] - A[i]) * (x - i); };
  const fn = (t) => {
    const o = {}, u = t + lebih; for (const n in S) o[n] = ambil(S[n], u); let b = 0, k = 0; for (const p of pilih) { const d = t - p.t - .05; if (d > -.3 && d < .5) b += p.n * (nadi(d, .15, .3) - .18 * nadi(d + .16, .1, .1)); } for (const p of kuat) { const d = t - p.t; if (d > -.3 && d < 1) k = Math.max(k, p.n * nadi(d, .14, .55)); }
    o.ketuk = b; o.kuat = k; let i = 0; while (i < frase.length - 1 && frase[i + 1].a - .16 <= t) i++; o.frase = i; o.sejak = t - frase[i].a + .16; o.tarik = 0; o.kedip = 1;
    for (const j of [i - 1, i, i + 1]) { const f = frase[j], q = frase[j - 1]; if (!f) continue; if (!q || f.a - q.z > .22) o.tarik = Math.max(o.tarik, nadi(t - f.a + .08, .24, .3)); if (j % 2 === 0) { const d = (t - f.z - .03) / .18; if (d > 0 && d < 1) o.kedip = Math.min(o.kedip, d < .35 ? 1 - d / .35 : (d - .35) / .65); } }
    return o;
  };
  fn.frase = frase; fn.ketukan = pilih; return fn;
}
