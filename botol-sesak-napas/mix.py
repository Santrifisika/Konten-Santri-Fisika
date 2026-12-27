"""Campuran suara: narasi + musik (mengalah saat ada narasi) + efek. Keluaran build/mix.f32 (48 kHz stereo)."""
import json, re, subprocess, sys
import numpy as np
SR = 48000; HERE = sys.path[0]; A = f"{HERE}/audio"; B = f"{HERE}/build"
TL = json.load(open(f"{B}/timeline.json")); DUR = round(TL["total"] * 30) / 30; N = int(DUR * SR)
SC = {s["id"]: s for s in TL["scenes"]}
db = lambda x: 10 ** (x / 20)
nm = lambda w: re.sub(r"[^a-z0-9-]", "", w.lower())
def cue(sc, w, n=0): return [x for x in TL["words"] if x["sc"] == sc and nm(x["w"]) == nm(w)][n]["s"]
def load(p):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).copy()
out = np.zeros((N, 2), np.float32)
def place(sig, t, g=0.0):
    i = int(max(0, t) * SR)
    if i < N: s = sig[: N - i] * db(g); out[i:i + len(s)] += s
st = lambda x: np.stack([x, x], 1).astype(np.float32)
def tt(d): return np.arange(int(d * SR)) / SR
def beep(f, d, a=.2): t = tt(d); return st((np.sin(2*np.pi*f*t) + .25*np.sin(4*np.pi*f*t)) * np.minimum(1, t/.005) * np.minimum(1, (d-t)/.04) * a)
def whoosh(d=.5, a=.14, rising=True, seed=3):
    n = int(d*SR); x = np.random.default_rng(seed).standard_normal(n); y = np.zeros(n); c0, c1 = (.02, .35) if rising else (.35, .02); acc = 0.
    for i in range(n): acc += (c0 + (c1-c0)*i/n) * (x[i]-acc); y[i] = acc
    y -= np.convolve(y, np.ones(40)/40, "same"); return st(y/np.abs(y).max() * np.sin(np.pi*np.arange(n)/n)**2 * a)
def pop(a=.28, f0=900): t = tt(.09); return st(np.sin(2*np.pi*np.cumsum(f0*np.exp(-t*25)+180)/SR) * np.minimum(1, t/.002) * np.exp(-t/.025) * a)
def thud(a=.42): t = tt(.22); return st((.7*np.sin(2*np.pi*110*t*(1-t)) + .5*np.random.default_rng(5).standard_normal(len(t))*np.exp(-t*60)) * np.exp(-t/.06) * a)
def ding(a=.14): t = tt(1.5); return st(sum(q*np.sin(2*np.pi*f*t)*np.exp(-t*d) for f, q, d in [(1318.5, 1, 2.4), (2637, .5, 3.6), (3951, .25, 5), (1975.5, .35, 3)]) * np.minimum(1, t/.003) * a)
def klik(a=.7): a *= .5; t = tt(.12); r = np.random.default_rng(8).standard_normal(len(t)); return st((r*np.exp(-t*260) + .8*np.sin(2*np.pi*2300*t)*np.exp(-t*90) + .7*np.sin(2*np.pi*240*t)*np.exp(-t*45)) * a)
def buzzer(a=.12):
    q = []
    for _ in range(2): t = tt(.18); q += [(np.sign(np.sin(2*np.pi*150*t))*.6 + np.sign(np.sin(2*np.pi*157*t))*.4) * np.minimum(1, t/.005) * np.minimum(1, (.18-t)/.02), np.zeros(int(.05*SR))]
    return st(np.concatenate(q) * a)
def chirp(f0, f1, d, a=.12): t = tt(d); return st(np.sin(2*np.pi*np.cumsum(np.linspace(f0, f1, len(t)))/SR) * np.sin(np.pi*t/d) * a)
def trim(x, th=.02): i = np.flatnonzero(np.abs(x).max(1) > th * np.abs(x).max()); return x[max(0, i[0]-200):]
WH = [whoosh(.45, .13, True, 3), whoosh(.4, .12, False, 7), whoosh(.55, .14, True, 11)]

# narasi
vo = np.fromfile(f"{B}/vo.f32", np.float32)[:N]; vo = np.pad(vo, (0, N - len(vo)))
act = np.convolve(np.abs(vo), np.ones(2400)/2400, "same") > .012
vo *= db(-17.5) / np.sqrt((vo[np.abs(vo) > .02] ** 2).mean()) * 1.35
# kompresi lembut supaya puncak narasi tidak dipotong keras oleh pembatas akhir
blk = 48; pk = np.abs(vo[: N//blk*blk]).reshape(-1, blk).max(1); e_ = 0.; gn = np.ones(len(pk), np.float32)
for i, p_ in enumerate(pk): e_ = p_ if p_ > e_ else e_ * .985; gn[i] = (.34 / e_) ** .62 if e_ > .34 else 1
gn = np.convolve(np.pad(gn, 2, mode="edge"), np.ones(5)/5, "valid"); vo[: len(gn)*blk] *= np.interp(np.arange(len(gn)*blk), np.arange(len(gn))*blk + blk/2, gn); vo *= 1.42
out += st(vo)
# musik + ducking (ayat: musik jauh lebih pelan)
mus = load(f"{A}/musik.mp3"); mus *= db(-19) / np.sqrt((mus ** 2).mean()); mus = np.pad(mus, ((0, max(0, N - len(mus))), (0, 0)))[:N]
duck = np.zeros(N, np.float32); d = 0.
for i in range(0, N, 48): tg = float(act[i]); d += (tg - d) * min(1, (1/.08 if tg > d else 1/.55) * 48/SR); duck[i:i+48] = d
t = np.arange(N) / SR; a0, a1 = cue("s8", "Kalau") - .3, SC["s8"]["stop"]
ay = np.clip((t - a0) / 1.0, 0, 1) * np.clip((a1 + .3 - t) / .7, 0, 1)
g = db(-1.0 - 7.0*duck - 8*ay) * np.clip(t/.1, 0, 1) * np.clip((DUR - t)/1.8, 0, 1); out += mus * g[:, None]

dasar = out.copy()  # narasi + musik; sesudah ini semua efek suara
S = {k: trim(load(f"{A}/sfx_{k}.mp3"), .04) for k in ("mogok", "hidup", "pencet", "macet", "ngocor", "byur", "petok", "sorak")}
for k in S: S[k] *= db(-16) / np.sqrt(np.sort((S[k] ** 2).mean(1))[len(S[k]) // 2:].mean())  # samakan keras rata-ratanya
def cut(k, d, f=.15): s = S[k][: int(d*SR)].copy(); n = min(int(f*SR), len(s)); s[-n:] *= np.linspace(1, 0, n)[:, None]; return s
def loop(k, t0, t1, gain):
    n = int((t1 - t0) * SR); s = np.tile(S[k], (int(np.ceil(n/len(S[k]))), 1))[:n].copy(); f = min(int(.15*SR), n//3); r = np.ones(n); r[:f] = np.linspace(0, 1, f); r[-f:] = np.linspace(1, 0, f); place(s * r[:, None], t0, gain)
def glug(a=.5, f0=170, f1=430): t = tt(.2); f = np.where(t < .13, f0 + (f1-f0)*(t/.13)**1.6, f1); return st(np.sin(2*np.pi*np.cumsum(f)/SR) * np.minimum(1, t/.012) * np.exp(-np.maximum(0, t-.09)/.03) * a * .5)
def serd(d=.75, a=.32): t = tt(d); f = 95 + 25*np.sin(2*np.pi*3*t) - 30*t; ph = np.cumsum(f)/SR; x = (ph % 1 < .3).astype(float) - .3; x = np.convolve(x, np.ones(18)/18, "same") * (1 + .5*np.sin(2*np.pi*27*t)); return st(x * np.minimum(1, t/.05) * np.minimum(1, (d-t)/.2) * a)
def boing(a=.22): t = tt(.5); return st(np.sin(2*np.pi*np.cumsum(260 + 160*np.sin(2*np.pi*9*t)*np.exp(-t*5))/SR) * np.exp(-t*7) * a)
def peluit(a=.13): t = tt(.45); return st(np.sin(2*np.pi*np.cumsum(2350 + 120*np.sign(np.sin(2*np.pi*28*t)))/SR) * np.minimum(1, t/.01) * np.minimum(1, (.45-t)/.05) * a)
AIR = -11
c = cue; s_ = lambda k: SC[k]["start"]
# sampul + S0
place(glug(.55), .06); place(glug(.5, 190, 470), .34); place(ding(.1), .1); place(WH[0], .62)
place(cut("mogok", 1.6), .85, -8); place(thud(.5), c("s0", "mogok")); place(ding(.16), c("s0", "selamat")); place(pop(), c("s0", "selamat") + .1)
place(WH[1], c("s0", "Kamu") - .3); place(S["petok"], c("s0", "naik") + .1, -8); place(thud(.4), c("s0", "tukang")); place(ding(.14), c("s0", "tukang") + .05)
place(WH[2], c("s0", "Untung") - .35); place(ding(.16), c("s0", "sebotol")); place(WH[0], c("s0", "dibalik") - .15)
for i in range(3): place(glug(.75, 150 + 20*i, 420 + 40*i), c("s0", "glug", i))
loop("ngocor", c("s0", "glug", 0), c("s0", "kenyang"), AIR - 4)
for i in range(8): place(glug(.22, 190, 450), c("s0", "Lima") + i*.32)
place(pop(), c("s0", "detik")); place(serd(), c("s0", "sandalmu") + .12)
# transisi gelembung antar adegan
for s in TL["scenes"][1:]: place(glug(.5, 120, 620), s["start"] - .16); place(pop(.4, 1500), s["start"] + .05); place(WH[2], s["start"] - .35, -3)
# S1
place(thud(.4), c("s1", "Kenapa")); place(chirp(500, 260, .5, .14), c("s1", "sesak")); loop("ngocor", c("s1", "air", 0), c("s1", "merenggang") + .2, AIR); place(pop(), c("s1", "merenggang")); place(chirp(700, 300, .6, .08), c("s1", "tekanannya")); place(pop(.3, 700), c("s1", "dua", 0)); place(WH[0], c("s1", "udara", 1) - .1); place(thud(.35), c("s1", "menahan")); place(ding(.13), c("s1", "menahan") + .25)
place(WH[1], c("s1", "Baru") - .3); place(chirp(320, 700, .3, .12), c("s1", "gelembung") - .15); place(glug(.8, 130, 560), c("s1", "masuk")); loop("ngocor", c("s1", "air", 2), c("s1", "Satu", 1) - .1, AIR + 1)
place(WH[0], c("s1", "Satu", 1) - .3); place(pop(), c("s1", "Satu", 1)); place(pop(.3, 1200), c("s1", "dua", 1)); place(peluit(), c("s1", "dua", 1) + .25); place(cut("macet", 1.4, .4), c("s1", "arah"), -13); place(thud(.6), c("s1", "macet"))
# S2
place(ding(.10), c("s2", "Challenge")); place(cut("sorak", 1.9, .6), c("s2", "Challenge"), -13); place(pop(), c("s2", "Kosongkan")); place(WH[1], c("s2", "Cara", 0) - .3)
for i in range(5): place(glug(.3), c("s2", "Cara", 0) + i*.33)
place(beep(520, .12, .12), c("s2", "lima")); place(beep(390, .2, .12), c("s2", "lima") + .14); place(WH[0], c("s2", "Cara", 1) - .3)
for i in range(9): place(whoosh(.34, .10, bool(i % 2), 20 + i), c("s2", "diputar") + i*.27)
loop("ngocor", c("s2", "diputar") + .4, SC["s2"]["stop"], AIR + 1); place(pop(), c("s2", "terlempar")); place(pop(.3, 1100), c("s2", "bolong")); place(thud(.4), c("s2", "jadi")); place(ding(.14), c("s2", "tol")); place(beep(784, .1, .12), c("s2", "Delapan")); place(beep(1047, .16, .12), c("s2", "Delapan") + .12); place(WH[1], c("s2", "Eh") - .3); place(S["byur"], c("s2", "muncrat") - .05, -8); place(boing(), c("s2", "muncrat") + .3); place(S["petok"], c("s2", "mana-mana"), -6)
# S3
place(boing(.2), c("s3", "sedotan")); place(ding(.18), c("s3", "sedotan")); place(WH[1], c("s3", "Sekarang") - .3); loop("ngocor", c("s3", "Sekarang"), c("s3", "Empat") - .1, AIR + 1); place(chirp(300, 900, .7, .09), c("s3", "langsung")); place(pop(), c("s3", "atas", 1)); place(pop(), c("s3", "bawah")); place(ding(.13), c("s3", "sama")); place(thud(.45), c("s3", "gravitasi")); place(pop(), c("s3", "Kecepatannya")); place(pop(.28, 1100), c("s3", "akar")); place(pop(.28, 1300), c("s3", "ha")); place(ding(.16), c("s3", "dua", 1)); place(WH[0], c("s3", "Empat") - .3)
for i, f in enumerate((784, 988, 1175)): place(beep(f, .12, .12), c("s3", "Empat") + i*.12)
place(S["sorak"], c("s3", "Juara") - .1, -8); place(ding(.2), c("s3", "Juara")); place(thud(.5), c("s3", "Juara"))
# S4
for i in range(4): place(pop(.3, 700 + 150*i), c("s4", "kamu") + i*.3)
loop("ngocor", s_("s4"), c("s4", "Tenang") - .1, AIR + 1); place(S["byur"], c("s4", "luber") - .1, -4); place(buzzer(.1), c("s4", "luber")); place(S["petok"], c("s4", "luber") + .4, -9); place(WH[1], c("s4", "Tenang") - .3); place(chirp(700, 320, .9, .09), c("s4", "Turunkan")); loop("ngocor", c("s4", "Tenang"), c("s4", "merendam") + .2, AIR); place(glug(.6), c("s4", "mulut")); place(glug(.6, 150, 380), c("s4", "ujung")); place(buzzer(.09), c("s4", "nggak")); place(chirp(800, 300, .6, .09), c("s4", "Tekanan")); place(klik(.5), c("s4", "berhenti")); place(ding(.17), c("s4", "berhenti")); place(WH[0], c("s4", "Persis") - .3); place(glug(.35), c("s4", "minum")); place(glug(.35), c("s4", "minum") + .18); place(S["petok"], c("s4", "ayam"), -1)
# S5
loop("ngocor", s_("s5") + .1, c("s5", "KLIK"), AIR + 1); place(pop(), c("s5", "lubang")); place(WH[1], c("s5", "Ujungnya") - .2); place(chirp(900, 1500, .7, .05), c("s5", "mengisap")); place(glug(.6), c("s5", "tertutup")); place(chirp(300, 700, .5, .09), c("s5", "tertutup") + .15); place(klik(1.3), c("s5", "KLIK")); place(thud(.65), c("s5", "KLIK")); place(ding(.06), c("s5", "Mati") + .25)
# S6
place(cut("mogok", 1.3), s_("s6") + .1, -8); place(thud(.45), c("s6", "mogok")); place(ding(.12), c("s6", "penuh")); place(pop(), c("s6", "bagi")); place(WH[0], c("s6", "Masa") - .3); place(boing(.24), c("s6", "dibalik")); place(S["petok"], c("s6", "dibalik") + .15, -7); place(WH[1], c("s6", "Disedot") - .3); place(chirp(300, 520, .5, .08), c("s6", "Disedot") + .2); place(buzzer(.18), c("s6", "JANGAN")); place(thud(.6), c("s6", "JANGAN")); place(thud(.55), c("s6", "beracun")); place(WH[2], c("s6", "Pakai", 1) - .35)
for w, n in (("Pencet", 0), ("Pencet", 1), ("pulang", 0)): place(S["pencet"], c("s6", w, n), -3); [place(glug(.3, 220 + 30*i, 520), c("s6", w, n) + .25 + i*.17) for i in range(5)]
for w, n in (("Lepas", 0), ("Masuk", 0)): place(chirp(240, 560, .6, .13), c("s6", w, n))
place(pop(), c("s6", "mengembang")); place(chirp(700, 320, .5, .08), c("s6", "tekanannya")); place(WH[0], c("s6", "udara", 1)); loop("ngocor", c("s6", "bensin", 0) - .1, c("s6", "Pencet", 1), AIR + 1); place(ding(.14), c("s6", "naik")); place(pop(), c("s6", "ujung")); place(pop(.28, 1100), c("s6", "atas")); loop("ngocor", c("s6", "Masuk") + .25, c("s6", "pulang"), AIR); place(ding(.15), c("s6", "Masuk")); place(buzzer(.1), c("s6", "nggak"))
# S7
place(cut("hidup", 2.6, .6), s_("s7") + .05, -9); place(S["sorak"], c("s7", "Selamat") - .1, -9); place(ding(.18), c("s7", "Selamat")); place(beep(660, .12, .12), c("s7", "Dua")); place(beep(660, .16, .12), c("s7", "Dua") + .16); place(pop(), c("s7", "modal")); place(S["petok"], c("s7", "sedotan"), -7); place(WH[1], c("s7", "Pantas") - .3); loop("ngocor", c("s7", "Pantas"), c("s7", "dan") - .05, AIR - 1); place(pop(), c("s7", "dilubangi")); place(pop(.3, 1200), c("s7", "dua", 1)); place(WH[0], c("s7", "dan") - .25); place(chirp(300, 900, .5, .08), c("s7", "lubang")); place(WH[2], c("s7", "Semuanya") - .3); [place(pop(.26, 700 + 200*i), c("s7", "Semuanya") + i*.12) for i in range(3)]; place(ding(.17), c("s7", "jalan"))
# S8: tenang
[place(glug(.25), s_("s8") + .4 + i*.35) for i in range(3)]; loop("ngocor", c("s8", "dikasih"), c("s8", "ingat"), AIR - 4)
# S9
tF = c("s9", "Follow") - .15; tK = tF + 3.05; place(thud(.4), tF + .05); place(pop(.3), tF + .3); loop("ngocor", tF + .45, tK - .05, AIR); place(klik(.8), tK); place(ding(.2), tK + .05); place(S["petok"], tK + .3, -1)
# efek suara mengecil 5,5 dB saat narator bicara, dan puncaknya dilunakkan
efek = (out - dasar) * db(-5.5 * duck)[:, None]; out = dasar + .6 * np.tanh(efek / .6)
out.astype(np.float32).tofile(f"{B}/mix.f32"); print("mix", DUR, "puncak", round(float(np.abs(out).max()), 3))
if "--ukur" in sys.argv:  # seberapa jauh narasi di atas musik + efek, per kata; dan letak puncak
    bed = (out - st(vo)).mean(1); W = [(w["w"], w["s"], w["e"], w["sc"]) for w in TL["words"]]; R = []
    for w, s, e, sc in W: a, b = int(s*SR), int(e*SR); R.append((20*np.log10((np.sqrt((vo[a:b]**2).mean())+1e-6) / (np.sqrt((bed[a:b]**2).mean())+1e-6)), sc, w, round(s, 1)))
    R.sort(); print("median", round(float(np.median([r[0] for r in R])), 1), "dB; terendah:", [(round(float(r[0]), 1),) + r[1:] for r in R[:22]])
    P = np.abs(out).max(1); P = P[: len(P)//4800*4800].reshape(-1, 4800).max(1); print("puncak:", [(round(i/10, 1), round(float(P[i]), 2)) for i in np.argsort(-P)[:14]])
