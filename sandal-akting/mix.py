"""Campuran suara: narasi + musik (mengalah saat ada narasi) + efek pada katanya. Keluaran build/mix.f32 (48 kHz stereo)."""
import json, re, subprocess, sys
import numpy as np
SR = 48000; HERE = sys.path[0]; A = f"{HERE}/audio"; B = f"{HERE}/build"
TL = json.load(open(f"{B}/timeline.json")); DUR = round(TL["total"] * 30) / 30; N = int(DUR * SR); SC = {s["id"]: s for s in TL["scenes"]}
db = lambda x: 10 ** (x / 20); nm = lambda w: re.sub(r"[^a-z0-9-]", "", w.lower())
def c(sc, w, n=0): return [x for x in TL["words"] if x["sc"] == sc and nm(x["w"]) == nm(w)][n]["s"]
def load(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
out = np.zeros((N, 2), np.float32)
def place(sig, t, g=0.0):
    i = int(max(0, t) * SR)
    if i < N: s = sig[: N - i] * db(g); out[i:i + len(s)] += s
st = lambda x: np.stack([x, x], 1).astype(np.float32); tt = lambda d: np.arange(int(d * SR)) / SR; rs = lambda k: np.random.default_rng(k)
def whoosh(d=.5, a=.14, naik=True, seed=3):
    n = int(d*SR); x = rs(seed).standard_normal(n); y = np.zeros(n); c0, c1 = (.02, .35) if naik else (.35, .02); acc = 0.
    for i in range(n): acc += (c0 + (c1-c0)*i/n) * (x[i]-acc); y[i] = acc
    y -= np.convolve(y, np.ones(40)/40, "same"); return st(y/np.abs(y).max() * np.sin(np.pi*np.arange(n)/n)**2 * a)
def pop(a=.28, f0=900): t = tt(.09); return st(np.sin(2*np.pi*np.cumsum(f0*np.exp(-t*25)+180)/SR) * np.minimum(1, t/.002) * np.exp(-t/.025) * a)
def thud(a=.42): t = tt(.22); return st((.7*np.sin(2*np.pi*110*t*(1-t)) + .5*rs(5).standard_normal(len(t))*np.exp(-t*60)) * np.exp(-t/.06) * a)
def ding(a=.14): t = tt(1.5); return st(sum(q*np.sin(2*np.pi*f*t)*np.exp(-t*d) for f, q, d in [(1318.5, 1, 2.4), (2637, .5, 3.6), (3951, .25, 5), (1975.5, .35, 3)]) * np.minimum(1, t/.003) * a)
def klik(a=.7): a *= .5; t = tt(.12); r = rs(8).standard_normal(len(t)); return st((r*np.exp(-t*260) + .8*np.sin(2*np.pi*2300*t)*np.exp(-t*90) + .7*np.sin(2*np.pi*240*t)*np.exp(-t*45)) * a)
def beep(f, d, a=.2): t = tt(d); return st((np.sin(2*np.pi*f*t) + .25*np.sin(4*np.pi*f*t)) * np.minimum(1, t/.005) * np.minimum(1, (d-t)/.04) * a)
def chirp(f0, f1, d, a=.12): t = tt(d); return st(np.sin(2*np.pi*np.cumsum(np.linspace(f0, f1, len(t)))/SR) * np.sin(np.pi*t/d) * a)
def boing(f0=170, d=.55, a=.2): t = tt(d); return st(np.sin(2*np.pi*np.cumsum(f0*(1 + .5*np.exp(-t*4)*np.sin(2*np.pi*13*t)))/SR) * np.exp(-t*6) * a)
def gores(d=.4, a=.1): t = tt(d); x = rs(9).standard_normal(len(t)); x = x - np.convolve(x, np.ones(12)/12, "same"); return st(x/np.abs(x).max() * (.5+.5*np.sin(2*np.pi*11*t)) * np.sin(np.pi*t/d)**.5 * a)
def terompet(a=.11):  # "wah-wah-waaah" kecewa
    q = []
    for f, d in [(311, .2), (294, .2), (277, .5)]: t = tt(d); v = 1 + .012*np.sin(2*np.pi*6*t); ph = 2*np.pi*np.cumsum(f*v)/SR; q.append(sum(np.sin(k*ph)/k for k in range(1, 7)) * np.minimum(1, t/.02) * np.minimum(1, (d-t)/.06) * (.6+.4*np.sin(np.pi*t/d)))
    return st(np.concatenate(q) * a)
def trim(x, th=.02): i = np.flatnonzero(np.abs(x).max(1) > th * np.abs(x).max()); return x[max(0, i[0]-200):]
WH = [whoosh(.45, .13, True, 3), whoosh(.4, .12, False, 7), whoosh(.55, .14, True, 11)]
S = {k: trim(load(f"{A}/sfx_{k}.mp3"), .05) for k in ("langkah", "plung", "magnet", "bor", "bonk", "petok", "kokok", "sorak", "byur")}
S = {k: v / np.abs(v).max() * .5 for k, v in S.items()}
def pot(k, d, f=.12): x = S[k][: int(d*SR)].copy(); n = min(int(f*SR), len(x)); x[-n:] *= np.linspace(1, 0, n)[:, None]; return x

vo = np.fromfile(f"{B}/vo.f32", np.float32)[:N]; vo = np.pad(vo, (0, N - len(vo))); act = np.convolve(np.abs(vo), np.ones(2400)/2400, "same") > .012
vo *= db(-17.5) / np.sqrt((vo[np.abs(vo) > .02] ** 2).mean()) * 1.35; out += st(vo)
mus = load(f"{A}/musik.mp3"); mus = np.pad(mus, ((0, max(0, N - len(mus))), (0, 0)))[:N]; mus *= .14 / np.sqrt((mus ** 2).mean())
duck = np.zeros(N, np.float32); d = 0.
for i in range(0, N, 48): tg = float(act[i]); d += (tg - d) * min(1, (1/.08 if tg > d else 1/.55) * 48/SR); duck[i:i+48] = d
t = np.arange(N) / SR; a0, a1 = c("s9", "Rasulullah") - .6, SC["s9"]["stop"]; ay = np.clip((t - a0) / 1.0, 0, 1) * np.clip((a1 + .5 - t) / .8, 0, 1)
jl = np.clip((t - c("s8", "Termasuk") + .25) / .25, 0, 1) * np.clip((SC["s8"]["end"] + .1 - t) / .3, 0, 1)   # kalimat "Termasuk kamu…" harus paling jelas
g = db(-6 - 9*duck - 13*ay - 6*jl) * np.clip(t/.12, 0, 1) * np.clip((DUR - t)/1.8, 0, 1); out += mus * g[:, None]
dasar = out.copy()

# transisi: dua langkah sandal + sapuan
for s in TL["scenes"][1:]: place(WH[2], s["start"] - .36, -2); place(thud(.3), s["start"] - .16); place(thud(.26), s["start"] + .04)
# hook
place(klik(.5), .02); place(boing(210, .5, .2), c("hk", "putus") + .02); place(WH[1], c("hk", "Soalnya") - .2); place(ding(.1), c("hk", "utuh") - .05); place(WH[0], c("hk", "ya") - .3, 4); place(thud(.5), c("hk", "hilang") + .02); place(S["petok"], c("hk", "hilang") + .5, -5)
# S0
place(pot("langkah", 1.9), c("s0", "ke"), -11); place(ding(.1), c("s0", "sandal")); place(WH[1], c("s0", "pulangnya") - .25); place(ding(.16), c("s0", "keikhlasan")); place(thud(.5), c("s0", "tersisa") + .05); place(thud(.55), c("s0", "dua") + .12); place(terompet(), c("s0", "kiri") + .1, -3)
# S1
place(gores(.5, .11), c("s1", "Budi") - .12); place(WH[0], c("s1", "Besoknya") - .15); place(chirp(500, 900, .25, .09), c("s1", "ketemu")); place(WH[2], c("s1", "Budidaya") - .35); place(pot("byur", .8), c("s1", "Budidaya") - .02, -9); place(boing(190, .5, .17), c("s1", "Lele")); place(pot("plung", .7), c("s1", "Lele") + .35, -6)
# S2
place(klik(.5), c("s2", "pasang") + .1)
for k in range(6): place(beep(1760, .06, .05), c("s2", "pelacak") + k*.5)
place(pop(), c("s2", "lima")); place(pop(.3, 1200), c("s2", "dua")); place(ding(.1), c("s2", "ratus")); place(WH[1], c("s2", "Yang") - .1); place(pop(.3, 700), c("s2", "Pelacaknya", 1)); place(WH[0], c("s2", "Pelacaknya", 1) + .35)
# S3
for i, v in enumerate([25.0, 25.25, 25.5, 25.75, 26.0, 26.4, 26.7, 26.95]): place(pop(.2, 700 + 70*i), v + .35)
place(thud(.5), c("s3", "putus")); place(WH[2], c("s3", "Nah") - .1); place(klik(.7), c("s3", "akting") + .1); place(boing(150, .6, .2), c("s3", "Pura-pura") + .05); place(thud(.6), c("s3", "Pura-pura") + .55); place(S["magnet"], c("s3", "nyambung") - .1, -4); place(ding(.14), c("s3", "khusus")); place(pop(), c("s3", "Tanpa"))
# S4
place(ding(.16), c("s4", "Ini")); place(WH[0], c("s4", "Rahasianya") - .1); place(chirp(500, 1000, .35, .08), c("s4", "hidungnya")); place(WH[1], c("s4", "sebuah")); place(ding(.18), c("s4", "kunci"))
for w, n in (("baut", 0), ("mur", 0), ("sedotan", 0), ("baut", 1)): place(pop(.28, 900 + 100*n), c("s4", w, n) - .1); place(klik(.28), c("s4", w, n) + .02)
# S5
place(gores(.35, .12), c("s5", "pentol") - .1); place(pop(.3, 500), c("s5", "pentol") + .25); place(WH[1], c("s5", "ganti") - .05); place(klik(.5), c("s5", "mata", 0) + .05)
for k in range(5): place(klik(.16), c("s5", "mata", 0) + .1 + k*.07)
place(pot("bor", .95, .1), c("s5", "Bor") + .12, -9); place(WH[0], c("s5", "lapisi")); place(ding(.1), c("s5", "stainless") + .1); place(pop(), c("s5", "talinya")); place(WH[1], c("s5", "tusukkan")); place(S["magnet"], c("s5", "nyambung") - .04, -1); place(ding(.17), c("s5", "nyambung")); place(chirp(260, 560, .5, .09), c("s5", "menarik")); place(pop(), c("s5", "empat")); place(pop(), c("s5", "menahan")); place(ding(.1), c("s5", "sama"))
for i in range(9): place(pop(.1, 600 + 60*i), c("s5", "menyebarkan") + i*.05)
place(WH[0], c("s5", "kuncinya", 1) + .1); place(boing(140, .7, .26), c("s5", "copot") - .02); place(S["petok"], c("s5", "copot") + .28, -4)
# S6
place(pot("langkah", 1.9), SC["s6"]["start"] + .2, -6); place(thud(.5), c("s6", "berhenti")); place(gores(.25, .12), c("s6", "berhenti")); place(WH[2], c("s6", "jalan") - .2, 2); place(chirp(900, 300, .5, .1), c("s6", "Plung") - .45); place(S["plung"], c("s6", "Plung") + .02, 1); place(terompet(), c("s6", "selokan") + .05, -4)
for i in range(4): place(pop(.18, 800 + 90*i), c("s6", "kepala") - .2 + i*.13); place(pop(.18, 1000 + 90*i), c("s6", "hidung") - .2 + i*.13)
place(WH[1], c("s6", "Utara")); place(chirp(200, 700, .55, .09), c("s6", "tarik-menarik")); place(S["magnet"], c("s6", "KLIK") - .03, 3); place(klik(.9), c("s6", "KLIK")); place(pop(.2, 1300), c("s6", "nol")); place(thud(.45), c("s6", "magnetnya")); place(ding(.15), c("s6", "delapan")); place(ding(.18), c("s6", "Aman"))
# S7
place(ding(.15), c("s7", "akal"))
for i in range(6): place(pop(.16, 1000 - 60*i), c("s7", "Dia") + .2 + i*.24)
for i, (w, n) in enumerate([("utara", 0), ("selatan", 0), ("selatan", 1), ("utara", 1)]): place(klik(.45), c("s7", w, n) - .06); place(beep([880, 660, 660, 880][i], .12, .12), c("s7", w, n) - .05)
for i in range(16): place(pop(.07, 700 + 40*i), c("s7", "Ada", 1) + .2 + i*.035)
place(ding(.14), c("s7", "pola")); place(WH[0], c("s7", "salah") - .1); place(beep(140, .16, .12), c("s7", "sejenis")); place(beep(140, .16, .12), c("s7", "sejenis") + .2)
for k in range(8): place(beep(95 + 6*(k % 2), .09, .1), c("s7", "tolak-menolak") + k*.13)
place(WH[2], c("s7", "mental") - .15, 4); place(S["bonk"], c("s7", "jidat") + .02, 3); place(chirp(1500, 1900, .5, .05), c("s7", "jidat") + .15)
# S8
place(ding(.13), c("s8", "kunci")); place(pop(.28, 600), c("s8", "saku")); place(boing(150, .6, .2), c("s8", "langsung"), -4); place(thud(.5), c("s8", "langsung") + .5, -3); place(pot("langkah", 1.0), c("s8", "Sandalmu", 1) - .1, -13); place(terompet(), c("s8", "orang") - .15, -9); place(WH[2], c("s8", "Termasuk") - .42, -4); place(pop(), c("s8", "kalau") - .1, -8); place(S["petok"], SC["s8"]["end"] - .06, -3)
for k in range(7): place(thud(.05), c("s8", "Termasuk") + .1 + k*.349)
# S9: tenang
place(ding(.1), c("s9", "iman") - .05); place(ding(.07), c("s9", "Janganlah") - .1)
# S10
fF = SC["s10"]["start"]; place(S["sorak"], fF + .05, -14); place(pop(.3), fF + .4); place(S["petok"], fF + 1.75, -9); place(klik(.6), fF + 2.25, -3); place(ding(.12), fF + 2.28, -3)
efek = (out - dasar) * db(-5.0 * duck)[:, None]; out = dasar + .6 * np.tanh(efek / .6)
out.astype(np.float32).tofile(f"{B}/mix.f32"); print("mix", DUR, "puncak", round(float(np.abs(out).max()), 3))
