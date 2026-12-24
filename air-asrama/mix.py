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
t = np.arange(N) / SR; a0, a1 = SC["s9"]["start"], SC["s9"]["stop"]
ay = np.clip((t - a0) / 1.0, 0, 1) * np.clip((a1 + .5 - t) / 1.0, 0, 1)
g = db(-9.5 - 7.5*duck - 9*ay) * np.clip(t/.15, 0, 1) * np.clip((DUR - t)/2.2, 0, 1); out += mus * g[:, None]

dasar = out.copy()  # narasi + musik; sesudah ini semua efek suara
S = {k: load(f"{A}/sfx_{k}.mp3") for k in ("kokok", "ngocor", "byur", "pompa", "petok", "sorak")}
S["petok"] = trim(S["petok"]); S["byur"] = trim(S["byur"], .05); S["sorak"] = trim(S["sorak"])
def loop(k, t0, t1, gain):
    n = int((t1 - t0) * SR); s = np.tile(S[k], (int(np.ceil(n/len(S[k]))), 1))[:n].copy(); f = min(int(.2*SR), n//3); r = np.ones(n); r[:f] = np.linspace(0, 1, f); r[-f:] = np.linspace(1, 0, f); place(s * r[:, None], t0, gain)
AIR, PMP = 13, 8
c = cue
# sampul + S0
place(S["kokok"][: int(2.0*SR)] * np.concatenate([np.ones(int(1.4*SR)), np.linspace(1, 0, int(.6*SR))])[:, None], .02, -15); place(WH[0], .62)
place(ding(), c("s0", "selamat")); place(pop(), c("s0", "jam")); place(WH[2], c("s0", "Kamu", 1) - .15); place(thud(.4), c("s0", "tiga")); place(S["petok"], c("s0", "ayam") + .05, 2)
tG, tH, tP = c("s0", "Giliranmu") - .1, c("s0", "HABIS"), c("s0", "Padahal") - .12
place(WH[1], tG - .15); loop("ngocor", tG, tH, AIR + 2); place(buzzer(.13), tH + .02); place(thud(.5), tH); place(WH[0], tP - .15); loop("ngocor", tP, SC["s0"]["stop"], AIR + 3); place(S["byur"], c("s0", "luber") - .05, -5); loop("pompa", tP, SC["s0"]["stop"], PMP)
# transisi air antar adegan
# deburan selesai sebelum kata pertama supaya awal kalimat tidak tertutup
for s in TL["scenes"][1:]: place(S["byur"][: int(.55*SR)] * np.linspace(1, 0, int(.55*SR))[:, None] ** 1.5, s["start"] - .32, -14); place(WH[2], s["start"] - .4)
# S1
place(pop(), c("s1", "Berarti")); place(buzzer(.09), c("s1", "bukan")); place(pop(.3, 1200), c("s1", "tapi")); place(ding(.12), c("s1", "diatur")); place(WH[0], c("s1", "Yuk") - .25); place(thud(.45), c("s1", "Yuk"))
# S2: keran putar + botol
tK, tE, tB, tR, tD, tL = c("s2", "Kasih") - .1, c("s2", "Tempel") - .1, c("s2", "Air", 1), c("s2", "sejajar"), c("s2", "Air", 3) - .08, c("s2", "Tanpa")
loop("ngocor", SC["s2"]["start"], tK, AIR + 2); place(WH[1], tK - .2); place(ding(.16), c("s2", "botol", 0)); place(pop(.3), c("s2", "bekas")); place(WH[0], tE - .2); place(klik(.6), c("s2", "gagang") + .12)
loop("ngocor", tE, c("s2", "rebah"), AIR - 2); place(pop(), c("s2", "terbuka", 0)); place(chirp(300, 760, .8), c("s2", "terangkat"))
for q in range(5): place(klik(.16), c("s2", "memutar") + q * .24)
place(ding(.15), tR + .05); place(klik(.7), tR + .28); place(thud(.5), c("s2", "tertutup")); place(pop(), c("s2", "Tiga")); place(pop(), c("s2", "dua")); place(ding(.14), c("s2", "itulah"))
place(S["byur"][: int(.9*SR)], c("s2", "dipakai"), -14); loop("ngocor", c("s2", "turun") + .2, SC["s2"]["stop"], AIR - 1); place(thud(.45), tL); place(ding(.15), tL + .3)
# S3: otovalv
place(buzzer(.12), c("s3", "hilang") + .1); tD3, tY, tA3, tN = c("s3", "Dipakai") - .08, c("s3", "Ya", 0) - .08, c("s3", "Air", 0) - .08, c("s3", "Jadi", 2) - .06
place(WH[0], tD3 - .2)
for k in range(4): place(chirp(260 + 40*k, 520 + 50*k, .12, .16), tD3 + .15 + k*.28)
place(WH[1], tY - .2); place(ding(.15), c("s3", "otovalv")); place(WH[0], tA3 - .2); place(thud(.4), c("s3", "terdorong", 0)); loop("ngocor", c("s3", "turun"), c("s3", "terdorong", 1) + .2, AIR - 3); place(WH[1], c("s3", "Sedikit") - .15); place(pop(.2, 1300), c("s3", "jarum")); place(pop(.2, 1100), c("s3", "bawah", 0))
place(chirp(300, 620, .5, .1), c("s3", "naik", 0) - .3); place(klik(.8), c("s3", "tersumbat")); place(chirp(180, 520, .8, .09), c("s3", "terjebak")); place(pop(), c("s3", "sama")); place(pop(), c("s3", "luas")); place(ding(.12), c("s3", "besar")); place(thud(.55), c("s3", "naik", 1)); place(WH[2], tN - .2); loop("ngocor", tN, c("s3", "airnya") + .2, AIR + 2); place(chirp(900, 300, .4, .14), c("s3", "airnya") - .35); place(klik(.5), c("s3", "airnya") + .45); place(ding(.16), c("s3", "sendiri"))
# S4
tG4, tL4, tR4 = c("s4", "Ganti") - .1, c("s4", "LED") - .1, c("s4", "Rasulullah") - .12
loop("ngocor", SC["s4"]["start"], tG4, AIR + 3); place(pop(), c("s4", "orangnya") - .1); place(pop(.28, 1200), c("s4", "orangnya") + .25); place(WH[0], tG4 - .2); place(ding(.15), c("s4", "sensor")); place(WH[1], tL4 - .2)
for k in range(3): place(chirp(1500, 2100, .12, .05), c("s4", "menembakkan") + k*.25)
place(WH[1], c("s4", "Ada") - .05); place(ding(.13), c("s4", "memantul")); place(WH[2], c("s4", "sinyal")); place(beep(880, .1, .12), c("s4", "relai") - .5); place(beep(1175, .12, .12), c("s4", "relai") - .3); place(klik(.6), c("s4", "relai") + .1); loop("pompa", c("s4", "pompa"), c("s4", "Tangan", 1) + .6, PMP + 2); loop("ngocor", c("s4", "pompa") + .1, c("s4", "Tangan", 1) + .6, AIR + 2); place(klik(.6), c("s4", "Tangan", 1) + .58); place(WH[0], tR4 - .2); place(ding(.15), c("s4", "satu"))
# S5
tP5, tJ5 = c("s5", "Pasang") - .1, c("s5", "Jadi") - .15; loop("ngocor", SC["s5"]["start"], tP5, AIR + 4); loop("pompa", SC["s5"]["start"], tP5, PMP); place(pop(), c("s5", "hujan")); place(WH[0], tP5 - .2); on1, off, on2 = c("s5", "menarik", 0) + .25, c("s5", "KLIK") + .02, c("s5", "bawah", 2) + .12
place(klik(.6), on1); loop("pompa", on1, off, PMP + 2); loop("ngocor", on1, off, AIR); place(chirp(300, 620, .5, .1), c("s5", "mengapung", 0)); place(chirp(300, 700, .5, .1), c("s5", "mengapung", 1)); place(klik(1.0), off); place(thud(.4), off); place(klik(.7), on2); loop("pompa", on2, tJ5, PMP + 2); place(WH[2], tJ5 - .2)
k = tJ5
while k < SC["s5"]["stop"] - .3: place(klik(.35), k); place(beep(660 if int((k - tJ5) / .2) % 2 else 880, .07, .07), k + .05); k += .2
place(buzzer(.1), c("s5", "lampu"))
# S6
tS6, tI6, tK6, tB6, tN6 = c("s6", "Sini") - .1, c("s6", "Air", 0) - .08, c("s6", "Kabel", 0) - .08, c("s6", "Begitu") - .1, c("s6", "LED-nya") - .1
for i in range(6): place(pop(.16, 500 + 90*i), SC["s6"]["start"] + .6 + i*.45)
place(chirp(500, 900, .3, .12), c("s6", "ngintip")); place(WH[1], tS6 - .2); place(ding(.14), c("s6", "lampu")); place(WH[0], tI6 - .2); place(pop(), c("s6", "ion")); place(chirp(400, 900, .5, .08), c("s6", "arus", 0)); place(WH[2], tK6 - .2)
for i in range(4): place(pop(.24, 700 + 130*i), c("s6", "empat") + i*.28)
place(WH[1], tB6); place(beep(988, .14, .12), c("s6", "menyentuh")); place(pop(), c("s6", "basis")); place(ding(.12), c("s6", "ratusan")); place(WH[2], tN6)
for w, f in (("nyala", 660), ("kuning", 784), ("biru", 988), ("hijau", 1175)): place(beep(f, .16, .14), c("s6", w))
place(ding(.18), c("s6", "penuh")); place(thud(.4), c("s6", "penuh"))
# S7
tY7, tS7, tE7, tH7, tK7 = c("s7", "Ya") - .08, c("s7", "Sensor", 0) - .1, c("s7", "ESP") - .12, c("s7", "semuanya") - .05, c("s7", "Ketahuan") - .08
place(buzzer(.09), c("s7", "karatan")); place(WH[0], tY7 - .2); place(ding(.14), c("s7", "tanpa")); place(WH[1], tS7 - .2)
place(beep(2100, .09, .16), c("s7", "menembakkan")); place(beep(2100, .09, .08), c("s7", "gemanya") + .35); place(pop(), c("s7", "Jaraknya")); place(pop(), c("s7", "waktu")); place(ding(.14), c("s7", "dua", 0)); place(WH[2], tE7 - .2)
for i in range(5): place(pop(.18, 600 + 120*i), tE7 + .2 + i*.3)
loop("pompa", tE7, c("s7", "relai") + .05, PMP); place(klik(.8), c("s7", "relai") + .05); place(ding(.1), c("s7", "aliran")); place(WH[1], tH7 - .2); place(beep(1319, .1, .11), tH7 + .4); place(ding(.14), c("s7", "enam", 0)); place(ding(.17), c("s7", "enam", 1)); place(WH[0], tK7 - .2); loop("ngocor", tK7, SC["s7"]["stop"], AIR + 2); place(beep(1319, .09, .13), c("s7", "siapa")); place(beep(1760, .14, .13), c("s7", "siapa") + .11)
# S8
place(S["sorak"], c("s8", "Kamu") - .12, -7); place(ding(.16), c("s8", "Selamat")); place(WH[1], c("s8", "Antre") - .25); place(S["petok"], c("s8", "ayamnya") - .3, 0); place(ding(.12), c("s8", "wangi"))
# S9: tenang
loop("ngocor", SC["s9"]["start"], SC["s9"]["stop"], AIR - 2); [place(pop(.13), c("s9", "alat") + i*.15) for i in range(3)]
# S10
tF = c("s10", "Follow") - .1; place(WH[2], tF - .2); place(thud(.4), tF + .05); place(pop(.3), tF + .3); place(klik(.6), tF + 2.45); place(ding(.17), tF + 2.5); place(S["petok"], tF + 2.85, 0); place(S["byur"][: int(1.2*SR)] * np.linspace(1, 0, int(1.2*SR))[:, None], DUR - 1.6, -14)
# efek suara mengecil 5,5 dB saat narator bicara, dan puncaknya dilunakkan
efek = (out - dasar) * db(-5.5 * duck)[:, None]; out = dasar + .6 * np.tanh(efek / .6)
out.astype(np.float32).tofile(f"{B}/mix.f32"); print("mix", DUR, "puncak", round(float(np.abs(out).max()), 3))
