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
out += st(vo)
# musik + ducking (ayat: musik jauh lebih pelan)
mus = load(f"{A}/musik.mp3"); mus = np.pad(mus, ((0, max(0, N - len(mus))), (0, 0)))[:N]
duck = np.zeros(N, np.float32); d = 0.
for i in range(0, N, 48): tg = float(act[i]); d += (tg - d) * min(1, (1/.08 if tg > d else 1/.55) * 48/SR); duck[i:i+48] = d
t = np.arange(N) / SR; a0, a1 = SC["s7"]["start"], SC["s7"]["stop"]
ay = np.clip((t - a0) / 1.0, 0, 1) * np.clip((a1 + .5 - t) / 1.0, 0, 1)
g = db(-9.5 - 7.5*duck - 9*ay) * np.clip(t/.15, 0, 1) * np.clip((DUR - t)/2.2, 0, 1); out += mus * g[:, None]

dasar = out.copy()  # narasi + musik; sesudah ini semua efek suara
S = {k: load(f"{A}/sfx_{k}.mp3") for k in ("ngiing", "cetar", "kejar", "meong", "cicit", "plak", "ceklek", "jerit", "petok", "sorak")}
S = {k: trim(v, .03) for k, v in S.items()}; S = {k: v / np.abs(v).max() * .5 for k, v in S.items()}   # samakan puncak −6 dB
def potong(k, d, f=.12): s = S[k][: int(d*SR)].copy(); n = min(len(s), int(f*SR)); s[-n:] *= np.linspace(1, 0, n)[:, None]; return s
def kelip(t0, t1, gain, seed=2):  # gemertak listrik kecil
    r = np.random.default_rng(seed); k = t0
    while k < t1: place(klik(.22 + .3*r.random()), k, gain); k += .03 + .09*r.random()
c = cue
# setrum transisi antar adegan (selesai sebelum kata pertama)
for i, s in enumerate(TL["scenes"][1:]): place(WH[i % 3], s["start"] - .34); kelip(s["start"] - .16, s["start"] + .12, -8, i)
# sampul + S0: kamar rapi, lalu tamu tak diundang
place(thud(.45), .02); place(ding(.14), .1); place(WH[0], .6); place(pop(.3), .95)
for w in ("rapi", "dibaca"): place(pop(.25, 1100), c("s0", w) - .05); place(ding(.15), c("s0", w))
place(WH[1], c("s0", "tinggal") - .3)
for i in range(5): place(ding(.06 + .01*i), c("s0", "mimpi") + i*.13)
place(pop(.45, 500), c("s0", "Eh") - .06); place(chirp(900, 300, .3, .12), c("s0", "Eh")); place(potong("ngiing", 1.3, .3), c("s0", "ada") - .05, -14); place(thud(.35), c("s0", "tamu") - .05); place(pop(), c("s0", "diundang") + .05)
tN, tL = c("s0", "Ngiiing"), c("s0", "PLAK"); place(potong("ngiing", tL - tN + .1, .05), tN - .12, -6); place(S["plak"], tL - .02, 1); place(thud(.6), tL); place(chirp(700, 1500, .3, .1), c("s0", "kabur")); place(potong("ngiing", 1.2), c("s0", "kabur") - .1, -14); place(buzzer(.09), c("s0", "kena") + .25)
# S1: raket
place(ding(.10), c("s1", "raket")); kelip(c("s1", "listrik") + .1, c("s1", "listrik") + .6, -8); place(WH[1], c("s1", "Baterainya") - .3); place(pop(.3), c("s1", "tiga")); place(chirp(400, 900, .35, .12), c("s1", "nyetrum"))
tT = c("s1", "Transistornya") - .12; place(WH[0], tT - .2); k = tT + .7
while k < c("s1", "jadi") - .1: place(klik(.24), k); k += .13
place(WH[2], c("s1", "jadi") - .1); place(chirp(180, 420, .9, .06), c("s1", "medan")); place(chirp(420, 180, .8, .06), c("s1", "berubah")); place(ding(.15), c("s1", "tegangan")); place(WH[1], c("s1", "Lilitan") - .3); place(pop(), c("s1", "banyak")); place(chirp(260, 1500, .6, .13), c("s1", "tegangannya") + .1); place(thud(.5), c("s1", "melonjak") - .05); place(ding(.16), c("s1", "melonjak"))
place(WH[0], c("s1", "Dioda") - .25); place(pop(), c("s1", "Dioda")); place(pop(.28, 1200), c("s1", "kapasitor")); place(chirp(300, 700, .5, .1), c("s1", "kapasitor") + .3); place(chirp(500, 1100, .5, .1), c("s1", "menumpuknya") + .1); place(ding(.17), c("s1", "dua"))
place(WH[2], c("s1", "Begitu") - .3); place(potong("ngiing", 1.6), c("s1", "Begitu"), -11); kelip(c("s1", "udaranya"), c("s1", "CETAR") - .05, -5, 5); place(chirp(200, 1800, 1.5, .07), c("s1", "CETAR") - 1.55); place(S["cetar"], c("s1", "CETAR") - .03, 4); place(thud(.7), c("s1", "CETAR") - .02); place(ding(.14), c("s1", "CETAR") + .35)
# S2: kecoak
place(chirp(500, 800, .2, .12), c("s2", "kecoak")); place(potong("kejar", 1.5, .3), c("s2", "kejar") - .3, -9); place(S["plak"], c("s2", "sandal") + .1, -6); tB = c("s2", "TERBANG"); place(chirp(300, 1600, .4, .14), tB - .35); place(thud(.6), tB - .02); place(potong("ngiing", 1.0), tB, -9); place(potong("jerit", 1.0, .3), c("s2", "Bubar") - .05, -7); place(potong("kejar", .9, .3), c("s2", "Bubar"), -8)
place(WH[1], c("s2", "Raketnya") - .3); place(ding(.14), c("s2", "gelar")); place(chirp(900, 300, .35, .1), c("s2", "yang")); place(S["cetar"], c("s2", "kena") - .02, 0); kelip(c("s2", "kena"), c("s2", "sendiri") + .3, -3, 7); place(WH[2], c("s2", "Tombolnya") - .3); place(klik(.7), c("s2", "mati")); place(pop(), c("s2", "kapasitornya"))
for i in range(6): place(pop(.13, 700 + 90*i), c("s2", "kapasitornya") + .15 + i*.06)
place(buzzer(.09), c("s2", "masih")); place(ding(.12), c("s2", "menyimpan"))
# S3: cicak
place(chirp(700, 300, .4, .1), c("s3", "kelar")); place(WH[0], c("s3", "ada") - .25); place(pop(), c("s3", "cicak")); place(chirp(300, 1100, .4, .15), c("s3", "lompat")); place(WH[1], c("s3", "lompat") - .1); place(pop(.4, 1400), c("s3", "dapat") - .03); place(chirp(900, 260, .5, .12), c("s3", "doang")); place(buzzer(.08), c("s3", "doang") + .2)
# S4: tikus
place(S["cicit"], c("s4", "digigit") - .05, -2); place(chirp(240, 420, .5, .12), c("s4", "tikus")); place(potong("kejar", c("s4", "keluar-keluar") - c("s4", "Kejar") + .1, .15), c("s4", "Kejar") - .12, -6); place(thud(.4), c("s4", "lemari") + .25); place(WH[2], c("s4", "keluar-keluar") - .25); place(S["cicit"], c("s4", "pecimu") - .2, -5); place(ding(.17), c("s4", "pecimu"))
place(WH[0], c("s4", "Pasang") - .3); place(klik(.6), c("s4", "menginjak")); place(klik(.6), c("s4", "logam")); kelip(c("s4", "menyambung"), c("s4", "Tapi") - .15, -4, 9); place(ding(.13), c("s4", "menyambung")); place(WH[1], c("s4", "Tapi") - .3); place(S["meong"], c("s4", "kucing") - .25, -1); place(buzzer(.15), c("s4", "Bahaya")); place(thud(.6), c("s4", "Bahaya")); place(WH[2], c("s4", "Tegangan") - .3); place(potong("sorak", 1.1, .5), c("s4", "pensiunkan"), -13)
# S5: laser
place(ding(.17), c("s5", "laser", 0)); place(WH[1], c("s5", "Selama") - .3); place(beep(1760, .1, .1), c("s5", "laser", 1)); place(pop(), c("s5", "LDR", 0)); place(chirp(600, 300, .35, .09), c("s5", "kecil")); place(pop(), c("s5", "rendah")); place(chirp(420, 210, .6, .08), c("s5", "tidur"))
place(WH[0], c("s5", "Begitu") - .3); place(potong("kejar", .8, .2), c("s5", "tikus", 0) - .1, -12); place(buzzer(.13), c("s5", "terputus")); place(WH[2], c("s5", "Hambatan") - .3); place(chirp(260, 1300, .7, .12), c("s5", "melonjak") - .15); place(chirp(300, 800, .9, .09), c("s5", "naik")); place(ding(.14), c("s5", "tujuh")); place(ding(.18), c("s5", "bangun")); place(pop(.35), c("s5", "bangun"))
place(chirp(400, 900, .4, .08), c("s5", "Arus")); place(klik(1.0), c("s5", "relai", 0) + .22); place(beep(880, .1, .1), c("s5", "solenoid")); place(klik(.9), c("s5", "tertarik")); place(thud(.35), c("s5", "tertarik") + .4); place(chirp(1100, 240, c("s5", "CEKLEK") - c("s5", "jatuh"), .1), c("s5", "jatuh")); place(S["ceklek"], c("s5", "CEKLEK") - .04, 4); place(thud(.65), c("s5", "CEKLEK") - .02)
place(WH[1], c("s5", "Cuma") - .3); place(ding(.10), c("s5", "lima")); place(pop(), c("s5", "tikusnya")); place(S["cicit"], c("s5", "selamat"), -9); place(pop(), c("s5", "kucingnya")); place(S["meong"], c("s5", "aman") + .05, -5)
# S6: ular, damkar, gorengan
place(chirp(5200, 3800, .5, .05), c("s6", "ular") - .2); place(potong("jerit", .7, .3), c("s6", "ular") + .15, -13); place(buzzer(.14), c("s6", "jago")); place(WH[0], c("s6", "panggil") - .25)
for i in range(3): place(beep(1175 if i % 2 else 880, .13, .12), c("s6", "damkar") - .1 + i*.15)
place(WH[2], c("s6", "Terus") - .25)
for i in range(6): place(pop(.18, 500 + 100*i), c("s6", "kenapa") + i*.12)
place(chirp(300, 160, .5, .05), c("s6", "Ternyata") - .3); place(WH[1], c("s6", "ada") - .1); place(thud(.6), c("s6", "gorengan")); place(chirp(700, 260, .6, .12), c("s6", "gorengan") + .05); place(buzzer(.08), c("s6", "minggu")); place(pop(), c("s6", "lalu"))
# S7: tenang
place(pop(.13), c("s7", "nyamuk") - .1); place(ding(.07), c("s7", "sebut") - .4)
# S8
tF = c("s8", "Follow") - .1; place(ding(.14), c("s8", "kebersihan")); [place(potong("kejar", .16, .1), c("s8", "jaga") + i*.42, -16) for i in range(3)]; place(WH[0], c("s8", "jangan") - .5); place(buzzer(.12), c("s8", "bongkar")); place(WH[2], tF - .2); place(thud(.4), tF + .05); place(pop(.3), tF + .3); place(klik(.6), tF + 2.45); place(ding(.17), tF + 2.5); place(S["meong"], tF + 2.85, 0); place(potong("sorak", 1.6, 1.0), tF + 4.6, -12)
# efek suara mengecil 5,5 dB saat narator bicara, dan puncaknya dilunakkan
efek = (out - dasar) * db(-5.5 * duck)[:, None]; out = dasar + .6 * np.tanh(efek / .6)
out.astype(np.float32).tofile(f"{B}/mix.f32"); print("mix", DUR, "puncak", round(float(np.abs(out).max()), 3))
