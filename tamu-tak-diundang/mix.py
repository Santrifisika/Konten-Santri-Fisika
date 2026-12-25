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
# ratakan kata yang terlalu pelan (naik paling banyak 7 dB) supaya semua kata terdengar jelas
lv = np.array([20*np.log10(np.sqrt((vo[int(w["s"]*SR):int(w["e"]*SR)]**2).mean()) + 1e-6) for w in TL["words"]]); med = np.median(lv); up = np.zeros(N, np.float32)
for w, l in zip(TL["words"], lv): up[int(w["s"]*SR):int(w["e"]*SR)] = np.clip(med - 3 - l, 0, 7)
vo *= db(np.convolve(up, np.ones(1920)/1920, "same")); vo.astype(np.float32).tofile(f"{B}/vo_rata.f32")
out += st(vo)
# musik + ducking (ayat: musik jauh lebih pelan)
mus = load(f"{A}/musik.mp3")
if len(mus) < N:  # sambung musik tanpa terasa: cari dua titik yang iramanya paling mirip, lalu silang-pudar
    m = mus.mean(1); q = 24; r = m[: len(m)//q*q].reshape(-1, q).mean(1); f = SR // q; kurang = (N - len(mus)) / SR; L = 2 * f; best = (-2,)
    for ke in range(14):
        a = int((len(r)/f - 46 + ke * 1.0) * f); x = r[a:a+L]; lo = int(max(0, a/f - kurang - 4) * f); hi = int((a/f - kurang - .05) * f); y = r[lo:hi+L]
        n = 1 << int(np.ceil(np.log2(len(y) + L))); k_ = np.fft.irfft(np.fft.rfft(y, n) * np.conj(np.fft.rfft(x, n)), n)[: hi - lo]; e = np.sqrt(np.convolve(y**2, np.ones(L), "valid")[: len(k_)] * (x**2).sum()) + 1e-9; z = k_ / e; w = int(z.argmax())
        if z[w] > best[0]: best = (float(z[w]), a * q, (lo + w) * q)
    _, p1, p2 = best; X = int(1.2 * SR); u = np.linspace(0, 1, X)[:, None]; mus = np.concatenate([mus[:p1], mus[p1:p1+X] * np.cos(u*np.pi/2)**2 + mus[p2:p2+X] * np.sin(u*np.pi/2)**2, mus[p2+X:]]); print("musik disambung di", round(p1/SR, 2), "->", round(p2/SR, 2), "kemiripan", round(best[0], 3), "panjang", round(len(mus)/SR, 2))
mus = np.pad(mus, ((0, max(0, N - len(mus))), (0, 0)))[:N]
duck = np.zeros(N, np.float32); d = 0.
for i in range(0, N, 48): tg = float(act[i]); d += (tg - d) * min(1, (1/.08 if tg > d else 1/.55) * 48/SR); duck[i:i+48] = d
t = np.arange(N) / SR; a0, a1 = SC["s7"]["start"], SC["s7"]["stop"]
ay = np.clip((t - a0) / 1.0, 0, 1) * np.clip((a1 + .5 - t) / 1.0, 0, 1)
k5 = SC["s5"]["start"]; jelas = np.clip((t - k5 + .3) / .3, 0, 1) * np.clip((cue("s5", "Supaya") - t) / .3, 0, 1)  # bagian "kucing antre": musik lebih mengalah
g = db(-9.5 - 7.5*duck - 9*ay - 5*jelas) * np.clip(t/.15, 0, 1) * np.clip((DUR - t)/2.2, 0, 1); out += mus * g[:, None]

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
# S1: merakit perangkap nyamuk
def plip(t, g=0): place(chirp(700, 1700, .09, .2), t, g); place(pop(.16, 1300), t + .05, g)
place(ding(.13), c("s1", "rakit")); place(potong("ngiing", .9), c("s1", "nyamuk", 0) - .1, -13)
for i, w in enumerate(("Baterai", "trafo", "transistor", "resistor", "dioda", "kapasitor", "raindrop")): place(pop(.34, 600 + 110*i), c("s1", w) - .06); place(klik(.5), c("s1", w) + .14)
place(ding(.17), c("s1", "sensor", 0) + .3)
place(WH[1], c("s1", "Raindrop", 1) - .32); place(pop(), c("s1", "jalur")); place(pop(.28, 1100), c("s1", "logam")); place(ding(.14), c("s1", "bersentuhan") + .1)
for d in (0, .18, .34): plip(c("s1", "tetesan") + .17 + d)
place(potong("ngiing", 1.3, .3), c("s1", "Sekarang") + .1, -12); place(thud(.5), c("s1", "giliran") - .05); place(ding(.14), c("s1", "nyamuk", 1))
place(WH[0], c("s1", "Cara") - .3); place(ding(.13), c("s1", "kerjanya")); place(WH[1], c("s1", "Transistor", 1) - .15); k = c("s1", "Transistor", 1) + .5
while k < c("s1", "Akibatnya") - .15: place(klik(.24), k); k += .13
place(WH[2], c("s1", "Akibatnya") - .1); place(chirp(180, 420, .9, .06), c("s1", "medan") + .1); place(chirp(420, 180, .8, .06), c("s1", "berubah-ubah")); place(ding(.15), c("s1", "muncullah")); place(pop(), c("s1", "Lilitan")); place(chirp(260, 1500, .6, .13), c("s1", "naik") - .1); place(thud(.55), c("s1", "seribu") - .05); place(ding(.16), c("s1", "seribu"))
place(WH[0], c("s1", "Dioda", 1) - .25); place(pop(), c("s1", "Dioda", 1)); place(pop(.28, 1200), c("s1", "kapasitor", 1)); place(chirp(300, 700, .7, .08), c("s1", "menampung")); place(WH[1], c("s1", "Ditumpuk") - .2); place(chirp(300, 1100, .8, .1), c("s1", "Ditumpuk") + .1); place(thud(.55), c("s1", "dua", 3) - .05); place(ding(.17), c("s1", "dua", 3))
place(WH[2], c("s1", "sanggup") - .45); place(pop(), c("s1", "celah")); place(buzzer(.1), c("s1", "satu") - .05); place(potong("ngiing", 1.0, .25), c("s1", "nyamuk", 2) - .3, -11); place(chirp(900, 420, .5, .09), c("s1", "menyempit")); kelip(c("s1", "udaranya"), c("s1", "CETAR") - .05, -5, 5); place(chirp(200, 1800, 1.5, .07), c("s1", "CETAR") - 1.55); place(S["cetar"], c("s1", "CETAR") - .03, 4); place(thud(.7), c("s1", "CETAR") - .02); place(ding(.14), c("s1", "CETAR") + .35)
# S2: kecoak, cicak, laba-laba, lipan, ular
place(chirp(500, 800, .2, .12), c("s2", "kecoak")); place(potong("kejar", 1.4, .3), c("s2", "Kejar") - .1, -9); place(S["plak"], c("s2", "sandal", 0) + .1, -6); tB = c("s2", "TERBANG"); place(chirp(300, 1600, .4, .14), tB - .35); place(thud(.6), tB - .02); place(potong("ngiing", 1.0), tB, -9)
place(WH[1], c("s2", "Ada") - .3); place(chirp(300, 1100, .35, .13), c("s2", "cicak")); place(pop(.4, 1400), c("s2", "dapat") - .03); place(chirp(900, 260, .45, .12), c("s2", "doang")); place(WH[2], c("s2", "Di", 0) - .3)
place(chirp(1400, 500, .3, .13), c("s2", "laba-laba") - .1); place(thud(.5), c("s2", "laba-laba") - .04); place(buzzer(.08), c("s2", "laba-laba") + .3); place(WH[0], c("s2", "Di", 1) - .25); place(chirp(700, 300, .4, .08), c("s2", "dalam")); place(thud(.75), c("s2", "LIPAN") - .04); place(chirp(300, 1900, .3, .15), c("s2", "LIPAN") - .08); place(potong("jerit", 1.0, .3), c("s2", "Bubar") - .05, -7); place(potong("kejar", .9, .3), c("s2", "Bubar"), -8)
place(WH[1], c("s2", "Yang") - .3)
for i in range(4): place(pop(.2, 600 + 120*i), c("s2", "Yang") + i*.1)
place(buzzer(.13), c("s2", "jangan")); place(thud(.45), c("s2", "dipegang") - .02); place(WH[2], c("s2", "Tutup") - .28); place(klik(.8), c("s2", "pakai", 1) + .2); place(chirp(400, 900, .3, .1), c("s2", "selipkan")); place(ding(.13), c("s2", "karton")); place(WH[0], c("s2", "antar") - .15); place(ding(.15), c("s2", "keluar"))
place(chirp(5200, 3800, .5, .05), c("s2", "ular") - .15)
for i in range(3): place(beep(1175 if i % 2 else 880, .13, .12), c("s2", "damkar") - .1 + i*.15)
# S3: tikus
place(S["cicit"], c("s3", "digigit") - .05, -2); place(chirp(240, 420, .5, .12), c("s3", "tikus")); place(potong("kejar", c("s3", "keluar-keluar") - c("s3", "Kejar") + .1, .15), c("s3", "Kejar") - .12, -6); place(thud(.4), c("s3", "lemari") + .25); place(WH[2], c("s3", "keluar-keluar") - .25); place(S["cicit"], c("s3", "pecimu") - .2, -5); place(ding(.17), c("s3", "pecimu"))
# S4: merakit perangkap tikus laser
for i in range(9): place(pop(.3, 520 + 90*i), SC["s4"]["start"] + .27 + i*.17)
place(ding(.17), c("s4", "laser", 0)); place(WH[1], c("s4", "Sumber") - .25)
for i, w in enumerate(("baterai", "trafo", "dioda", "kapasitor")): place(pop(.32, 640 + 130*i), c("s4", w) - .05)
place(chirp(300, 900, .5, .09), c("s4", "kapasitor") + .1); place(thud(.45), c("s4", "Dua", 0) - .3); place(ding(.17), c("s4", "Dua", 0)); place(WH[2], c("s4", "tapi") - .2); place(buzzer(.13), c("s4", "diputus")); place(WH[0], c("s4", "Penjaganya") - .25); place(pop(), c("s4", "cahaya")); place(ding(.14), c("s4", "LDR", 0))
place(beep(1760, .1, .1), c("s4", "laser", 1)); place(pop(), c("s4", "hambatannya")); place(chirp(600, 300, .35, .09), c("s4", "kecil")); place(WH[1], c("s4", "Tegangan", 1) - .2); place(pop(), c("s4", "rendah")); place(chirp(420, 210, .6, .08), c("s4", "tidur"))
place(WH[0], c("s4", "Begitu") - .3); place(potong("kejar", .7, .2), c("s4", "tikus", 1) - .15, -12); place(buzzer(.13), c("s4", "terputus")); place(WH[2], c("s4", "Hambatan") - .25); place(chirp(260, 1300, .7, .12), c("s4", "melonjak") - .15); place(chirp(300, 800, .7, .09), c("s4", "berbelok")); place(ding(.14), c("s4", "basis", 1)); place(ding(.18), c("s4", "bangun")); place(pop(.4), c("s4", "bangun"))
place(WH[1], c("s4", "Kumparan") - .2); place(chirp(160, 380, .7, .08), c("s4", "jadi", 1)); place(S["ceklek"], c("s4", "menutup") - .02, 3); place(klik(1.0), c("s4", "menutup") + .02); place(WH[0], c("s4", "Dua", 1) - .15); place(chirp(300, 1000, 1.0, .07), c("s4", "mengalir")); kelip(c("s4", "sensor", 1) + .2, c("s4", "CETAR") - .05, -5, 9); place(chirp(200, 1800, 1.2, .07), c("s4", "CETAR") - 1.25); place(S["cetar"], c("s4", "CETAR") - .03, 4); place(thud(.7), c("s4", "CETAR") - .02); place(S["cicit"], c("s4", "CETAR") + .45, -4)
# S4b: kecoak, cicak, laba-laba
for i in range(4): place(pop(.24, 520 + 130*i), SC["s4b"]["start"] + .18 + i*.12)
place(ding(.13), c("s4b", "tikus"))
for i, w in enumerate(("Kecoak", "Cicak", "Laba-laba")):
    z = c("s4b", "CETAR", i); place(WH[i], c("s4b", w) - .3); place(potong("kejar", .5, .2), c("s4b", w), -13); place(potong("cetar", .85, .35), z - .03, 2); place(thud(.6), z - .02); place(ding(.13), z + .2)
place(WH[1], c("s4b", "Badan") - .3)
for d in (0, .1, .2): plip(c("s4b", "air") - .05 + d, -2)
for i in range(4): place(pop(.2, 900 + 150*i), c("s4b", "ion") - .05 + i*.05)
place(chirp(260, 900, .8, .08), c("s4b", "bisa")); kelip(c("s4b", "menghantarkan"), c("s4b", "listrik") + .3, -8, 13)
# S5: pengaman (selama "Yang ikut antre umpannya... kucing pondok!" tidak ada efek; meong masuk sesudahnya)
place(pop(.3, 500), c("s5", "nggak")); place(ding(.1), c("s5", "pilih-pilih") + .3); w = [x for x in TL["words"] if x["sc"] == "s5" and nm(x["w"]) == "pondok"][0]; place(potong("meong", .75, .25), w["e"] + .02, -5)
place(ding(.12), c("s5", "lubang")); place(potong("kejar", .6, .2), c("s5", "seukuran"), -13); place(pop(), c("s5", "seukuran") + .15); place(WH[2], c("s5", "Kalau") - .25); place(chirp(300, 800, .4, .1), c("s5", "dibuka") - .2); place(S["ceklek"], c("s5", "memutus") - .05, 3); place(chirp(900, 200, .5, .1), c("s5", "memutus") + .1)
place(WH[0], c("s5", "Resistor") - .25); place(chirp(1500, 220, 1.1, .11), c("s5", "membuang")); place(ding(.14), c("s5", "muatan")); place(WH[1], c("s5", "Relainya") - .25); place(buzzer(.07), c("s5", "Relainya") + .15); place(WH[2], c("s5", "dipindah") - .1); place(klik(.8), c("s5", "sisi") + .1); place(ding(.15), c("s5", "baterai", 1)); place(potong("kejar", .5, .2), c("s5", "saat"), -13); place(S["ceklek"], c("s5", "masuk") - .12, 1); kelip(c("s5", "masuk"), c("s5", "masuk") + .5, -5, 11)
place(buzzer(.15), c("s5", "jangan")); place(thud(.6), c("s5", "jangan")); place(thud(.5), c("s5", "pernah")); place(buzzer(.1), c("s5", "PLN") + .1)
# S6: gorengan
for i in range(6): place(pop(.18, 500 + 100*i), c("s6", "kenapa") + i*.12)
place(chirp(300, 160, .5, .05), c("s6", "Ternyata") - .3); place(WH[1], c("s6", "ada") - .1); place(thud(.6), c("s6", "gorengan")); place(chirp(700, 260, .6, .12), c("s6", "gorengan") + .05)
# S7: tenang
place(pop(.13), c("s7", "nyamuk") - .1); place(ding(.07), c("s7", "sebut") - .4)
# S8
tF = c("s8", "Follow") - .1; place(ding(.14), c("s8", "kebersihan")); [place(potong("kejar", .16, .1), c("s8", "jaga") + i*.42, -16) for i in range(3)]; place(WH[0], c("s8", "dan") - .25); place(pop(), c("s8", "merakitnya")); place(ding(.15), c("s8", "wajib")); place(pop(), c("s8", "didampingi")); place(WH[2], tF - .2); place(thud(.4), tF + .05); place(pop(.3), tF + .3); place(klik(.6), tF + 2.45, -4); place(ding(.17), tF + 2.5, -7); tE = [x for x in TL["words"] if x["sc"] == "s8"][-1]["e"]; place(S["meong"], tE + .03, 0); place(potong("sorak", 1.1, .7), tE + .15, -14)
# efek suara mengecil 5,5 dB saat narator bicara, dan puncaknya dilunakkan
efek = (out - dasar) * db(-5.5 * duck)[:, None]; out = dasar + .6 * np.tanh(efek / .6)
out.astype(np.float32).tofile(f"{B}/mix.f32"); print("mix", DUR, "puncak", round(float(np.abs(out).max()), 3))
