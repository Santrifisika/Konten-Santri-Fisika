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
FOTO = cue("s2", "ton") + .45  # foto reaksi muncul; "Prikitiew!" menyusul 0,1 dtk kemudian, sekeras narasi lain
pk_ = load(f"{A}/vo_prikitiew.mp3").mean(1); rms = lambda x: np.sqrt((x[np.abs(x) > .02] ** 2).mean()); i_ = int((FOTO + .1) * SR); vo[i_:i_+len(pk_)] += pk_ * rms(vo) / rms(pk_)
act = np.convolve(np.abs(vo), np.ones(2400)/2400, "same") > .012
vo *= db(-17.5) / np.sqrt((vo[np.abs(vo) > .02] ** 2).mean()) * 1.35
# kompresi lembut supaya puncak narasi tidak dipotong keras oleh pembatas akhir
blk = 48; pk = np.abs(vo[: N//blk*blk]).reshape(-1, blk).max(1); e_ = 0.; gn = np.ones(len(pk), np.float32)
for i, p_ in enumerate(pk): e_ = p_ if p_ > e_ else e_ * .985; gn[i] = (.34 / e_) ** .62 if e_ > .34 else 1
gn = np.convolve(np.pad(gn, 2, mode="edge"), np.ones(5)/5, "valid"); vo[: len(gn)*blk] *= np.interp(np.arange(len(gn)*blk), np.arange(len(gn))*blk + blk/2, gn); vo *= 1.42
out += st(vo)
# musik + ducking (ayat: musik jauh lebih pelan)
mus = load(f"{A}/musik.mp3")
# musik (±2 menit) diperpanjang: melompat mundur pada jarak yang ketukannya paling cocok, lalu disilangkan 1,2 dtk
def perpanjang(x, n, ujung=8.0, silang=1.2):
    h = 480; e = np.abs(x).mean(1); e = e[: len(e)//h*h].reshape(-1, h).mean(1); e = np.maximum(0, np.diff(np.log(e + 1e-3), prepend=0)); ps = len(x) - int(ujung*SR); p, L = ps//h, 1200; a = e[p-L:p] - e[p-L:p].mean()
    skor = {q: float((a * (e[p-q-L:p-q] - e[p-q-L:p-q].mean())).sum()) for q in range(4000, min(9500, p-L))}; q = max(skor, key=skor.get); lompat, f = q*h, int(silang*SR); w = np.linspace(0, np.pi/2, f)[:, None]
    y = x[:ps].copy(); print("musik: lompat mundur", round(lompat/SR, 2), "dtk, kecocokan", round(skor[q] / float((a*a).sum()), 2))
    while len(y) < n: b = x[ps-lompat-f:ps]; y[-f:] = y[-f:]*np.cos(w) + b[:f]*np.sin(w); y = np.concatenate([y, b[f:]])
    return y[:n]
mus = perpanjang(mus, N); mus *= db(-19) / np.sqrt((mus ** 2).mean())
duck = np.zeros(N, np.float32); d = 0.
for i in range(0, N, 48): tg = float(act[i]); d += (tg - d) * min(1, (1/.08 if tg > d else 1/.55) * 48/SR); duck[i:i+48] = d
t = np.arange(N) / SR; a0, a1 = cue("s12", "Kalau") - .3, SC["s12"]["stop"]
ay = np.clip((t - a0) / 1.0, 0, 1) * np.clip((a1 + .3 - t) / .7, 0, 1)
tenang = sum(np.clip((t - x) / .8, 0, 1) * np.clip((y - t) / .8, 0, 1) for x, y in [(cue("s2", "Tekanannya"), cue("s2", "Satu", 2)), (SC["s3"]["start"], cue("s3", "Itulah")), (cue("s6", "Jadi"), cue("s6", "ngocor")), (cue("s8", "Dorongan"), cue("s8", "Berhenti")), (cue("s9", "sekat"), cue("s9", "KLIK")), (cue("s10", "Ruangnya"), cue("s10", "Udara"))])  # inti penjelasan: musik lebih pelan
g = db(-1.0 - 7.0*duck - 8*ay - 3.5*tenang) * np.clip(t/.1, 0, 1) * np.clip((DUR - t)/1.8, 0, 1)
f0, f1 = FOTO - .02, cue("s2", "Tekanannya") - .15; g *= db(-22 * np.clip((t - f0) / .06, 0, 1) * np.clip((f1 + .25 - t) / .25, 0, 1))  # foto reaksi: musik mendadak hening
out += mus * g[:, None]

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
def tik(a=.10): t = tt(.05); return st(np.sin(2*np.pi*1500*t) * np.exp(-t*90) * a)
# S1: percobaan gelas
loop("ngocor", s_("s1") + .1, c("s1", "menahan") - .1, AIR - 3); [place(glug(.4), s_("s1") + .5 + i*.6) for i in range(3)]; place(thud(.4), c("s1", "menahan")); place(ding(.14), c("s1", "udara")); place(boing(.16), c("s1", "udara") + .1); place(WH[1], c("s1", "Nggak", 0) - .3)
loop("ngocor", c("s1", "Isi"), c("s1", "penuh") + .3, AIR); place(whoosh(.35, .1, False, 5), c("s1", "tutup") - .05); place(pop(), c("s1", "kartu")); place(WH[0], c("s1", "lalu") - .05); place(thud(.4), c("s1", "balik") + .3); place(ding(.2), c("s1", "jatuh") - .3); place(cut("sorak", 1.4, .5), c("s1", "jatuh") + .1, -15); place(S["petok"], c("s1", "jatuh") + .3, -7)
# S2: dari mana angka 100
place(boing(.14), c("s2", "sekuat")); place(WH[1], c("s2", "Bayangkan") - .3); place(thud(.35), c("s2", "lantai")); place(tik(), c("s2", "satu", 0)); place(tik(), c("s2", "satu", 0) + .25); place(chirp(260, 520, .6, .08), c("s2", "udara", 1) - .3); place(whoosh(1.3, .16, True, 81), c("s2", "tingginya", 0)); place(chirp(300, 1300, 1.2, .07), c("s2", "tingginya", 0)); place(ding(.2), c("s2", "kilometer") - .1)
place(WH[0], c("s2", "Kalau") - .3); place(thud(.3), c("s2", "Kalau") + .15); [place(tik(.09), c("s2", "Kalau") + .35 + i*.08) for i in range(11)]; place(thud(.6), c("s2", "ton") - .4); place(ding(.16), c("s2", "ton") - .3); [place(pop(.24, 620 + 70*i), c("s2", "ton") - .1 + i*.05) for i in range(8)]
place(pop(), c("s2", "Tekanannya")); place(tik(), c("s2", "Tekanannya") + .35); place(tik(), c("s2", "seratus", 1)); place(ding(.13), c("s2", "kilopascal")); place(thud(.2), c("s2", "seratus", 2)); place(ding(.18), c("s2", "seratus", 2) + .72)
place(WH[2], c("s2", "Udara", 2) - .35); [place(pop(.22, 700 + 60*i), c("s2", "Udara", 2) + .1 + i*.06) for i in range(8)]; place(boing(.14), c("s2", "bawah")); place(tik(), c("s2", "Nah")); place(pop(), c("s2", "sepuluh", 1)); place(tik(.14), c("s2", "satu", 1)); place(ding(.15), c("s2", "Satu", 2)); place(thud(.5), c("s2", "seratus", 3)); place(cut("sorak", 1.2, .5), c("s2", "pantas") - .1, -14)
def krik(a=.09): t = tt(.42); return st(np.sin(2*np.pi*4300*t) * (np.sin(2*np.pi*14*t) > .1) * np.minimum(1, t/.02) * np.minimum(1, (.42-t)/.05) * a)
place(thud(.45), FOTO); place(boing(.1), FOTO + .64)
# S3: gerak lambat, tenang; satu bunyi kecil untuk tiap angka
place(pop(), c("s3", "mulut")); place(whoosh(.5, .08, True, 9), c("s3", "bawah", 0)); place(tik(), c("s3", "seratus", 0)); place(whoosh(.5, .08, False, 10), c("s3", "atas", 1)); place(tik(), c("s3", "seratus", 1)); place(tik(), c("s3", "dua", 2)); place(tik(), c("s3", "seratus", 2)); place(ding(.14), c("s3", "Dorongan", 0)); loop("ngocor", c("s3", "keluar", 0), c("s3", "Sama") - .15, AIR); place(chirp(300, 620, .7, .06), c("s3", "ruang")); place(chirp(760, 300, 1.0, .08), c("s3", "turun")); place(thud(.3), c("s3", "delapan")); place(tik(), c("s3", "Ditambah", 1)); place(tik(), c("s3", "seratus", 4)); place(peluit(.12), c("s3", "Sama")); place(thud(.4), c("s3", "berhenti"))
place(WH[0], c("s3", "Sampai") - .3); place(chirp(320, 700, .3, .12), c("s3", "gelembung")); place(glug(.9, 130, 560), c("s3", "masuk")); place(ding(.1), c("s3", "pulih")); loop("ngocor", c("s3", "air", 5), SC["s3"]["stop"], AIR - 1); [place(glug(.85, 150 + 20*k, 420 + 40*k), c("s3", "glug", k)) for k in range(3)]; place(chirp(500, 260, .5, .13), c("s3", "sesak"))
# S4: balapan
place(ding(.10), c("s4", "challenge")); place(cut("sorak", 1.5, .6), c("s4", "challenge"), -12); [place(thud(.45), c("s4", w) + .1) for w in ("dibalik", "diputar", "sedotan")]; place(pop(), c("s4", "Mana")); place(boing(.14), c("s4", "paling"))
g0 = c("s4", "mulai"); g1 = c("s4", "lima"); [place(beep(523, .22, .2), c("s4", w, k)) for w, k in (("Tiga", 1), ("dua", 0), ("satu", 0))]; place(beep(1047, .5, .12), g0 - .1); loop("ngocor", g0, g1, AIR + 1); [place(glug(.42), g0 + .2 + i*.36) for i in range(int((g1 - g0 - .3) / .36))]; [place(whoosh(.34, .07, bool(i % 2), 20 + i), g0 + .2 + i*.3) for i in range(15)]
place(S["sorak"], c("s4", "Sedotan", 1) - .1, -9); place(ding(.2), c("s4", "Sedotan", 1)); [place(beep(f, .12, .12), c("s4", "Empat") + i*.12) for i, f in enumerate((784, 988, 1175))]; place(ding(.12), c("s4", "delapan")); place(beep(390, .2, .12), g1)
# S5: pusaran & angkot
kA, kT, kS = c("s5", "kayak"), c("s5", "Tengahnya"), c("s5", "Sayangnya"); [place(whoosh(.34, .08, bool(i % 2), 40 + i), s_("s5") + .1 + i*.3) for i in range(10)]; loop("ngocor", s_("s5") + .4, kA - .1, AIR - 2); place(pop(), c("s5", "terlempar")); place(WH[0], kA - .3); loop("hidup", kA, kT - .1, -16); place(beep(440, .1, .1), c("s5", "badanmu")); place(beep(440, .16, .1), c("s5", "badanmu") + .15); place(whoosh(.7, .12, True, 51), c("s5", "angkot") - .3); place(thud(.6), c("s5", "angkot") + .15); place(S["petok"], c("s5", "menikung"), -5)
place(WH[1], kT - .3); [place(whoosh(.34, .08, bool(i % 2), 60 + i), kT + i*.27) for i in range(9)]; loop("ngocor", kT, SC["s5"]["stop"], AIR); place(pop(.3, 1100), c("s5", "bolong")); place(ding(.14), c("s5", "jalan")); place(S["byur"], c("s5", "muncrat") - .05, -8); place(boing(), c("s5", "muncrat") + .3); place(S["petok"], c("s5", "mana-mana"), -6)
# S6: sedotan
place(boing(.2), c("s6", "sedotan", 0)); loop("ngocor", s_("s6") + .1, c("s6", "Jadi"), AIR); place(ding(.14), c("s6", "masuk")); place(chirp(300, 900, .7, .09), c("s6", "langsung")); loop("ngocor", c("s6", "Jadi"), c("s6", "ngocor"), AIR - 5); place(tik(), c("s6", "tetap")); place(tik(), c("s6", "Dorongan", 0) - .35); place(tik(), c("s6", "Dorongan", 0) + .3); place(ding(.14), c("s6", "Dorongan", 0)); place(ding(.14), c("s6", "selalu")); loop("ngocor", c("s6", "ngocor") - .1, SC["s6"]["stop"], AIR + 3); place(thud(.45), c("s6", "ngocor"))
# S7: kelereng
loop("ngocor", c("s7", "Secepat"), SC["s7"]["stop"], AIR - 6); place(pop(), c("s7", "kelereng")); place(chirp(1100, 420, .9, .08), c("s7", "Sampai") + .1); place(thud(.5), c("s7", "botol") + .22); place(pop(.28, 1100), c("s7", "kecepatannya")); place(ding(.16), c("s7", "dua")); place(pop(), c("s7", "Air", 1)); place(ding(.2), c("s7", "sama")); place(thud(.4), c("s7", "persis"))
# S8: luber lalu berhenti sendiri
[place(pop(.3, 700 + 150*i), c("s8", "kamu") + i*.3) for i in range(4)]; loop("ngocor", s_("s8"), c("s8", "Tenang") - .1, AIR + 1); place(S["byur"], c("s8", "luber") - .1, -4); place(buzzer(.1), c("s8", "luber")); place(S["petok"], c("s8", "luber") + .4, -9); place(WH[1], c("s8", "Tenang") - .3); place(chirp(700, 320, .9, .09), c("s8", "Masukkan")); loop("ngocor", c("s8", "Tenang"), c("s8", "merendam") + .2, AIR - 1); place(glug(.6), c("s8", "mulut", 1)); place(glug(.6, 150, 380), c("s8", "ujung")); place(buzzer(.09), c("s8", "nggak")); place(chirp(800, 300, .8, .09), c("s8", "melemah")); place(peluit(.1), c("s8", "seri")); place(klik(.5), c("s8", "Berhenti")); place(ding(.17), c("s8", "Berhenti")); place(WH[0], c("s8", "Persis") - .3); place(glug(.35), c("s8", "minum")); place(glug(.35), c("s8", "minum") + .18); place(S["petok"], c("s8", "ayam"), -1)
# S9: nozel
loop("ngocor", s_("s9") + .1, c("s9", "KLIK"), AIR + 1); place(WH[1], c("s9", "ujungnya") - .2); place(pop(), c("s9", "lubang")); place(chirp(900, 1500, .7, .05), c("s9", "mengisap")); place(glug(.6), c("s9", "tertutup")); place(chirp(760, 300, .6, .07), c("s9", "sekat")); place(chirp(300, 700, 1.1, .08), c("s9", "tertarik")); place(klik(1.2), c("s9", "KLIK") + .1); place(thud(.5), c("s9", "KLIK") + .1); place(ding(.06), c("s9", "Mati") + .25)
# S10: botol pencet
place(cut("mogok", 1.3), s_("s10") + .1, -8); place(thud(.45), c("s10", "mogok")); place(ding(.12), c("s10", "penuh")); place(pop(), c("s10", "bagi")); place(WH[1], c("s10", "Disedot") - .25, -5); place(chirp(300, 520, .5, .08), c("s10", "Disedot") + .2); place(buzzer(.18), c("s10", "JANGAN")); place(thud(.6), c("s10", "JANGAN")); place(thud(.55), c("s10", "beracun")); place(WH[2], c("s10", "Pakai", 1) - .35); place(ding(.12), c("s10", "persis"))
for w, k in (("Pencet", 0), ("Pencet", 1), ("pulang", 0)): place(S["pencet"], c("s10", w, k), -3); [place(glug(.3, 220 + 30*i, 520), c("s10", w, k) + .25 + i*.17) for i in range(5)]
place(whoosh(1.1, .12, False, 71), c("s10", "buang")); place(whoosh(1.1, .12, True, 72), c("s10", "tarik")); [place(chirp(240, 560, .6, .13), c("s10", w)) for w in ("Lepas", "Masuk")]
place(pop(), c("s10", "mengembang")); place(chirp(760, 300, .9, .08), c("s10", "melemah")); place(boing(.13), c("s10", "siapa")); place(ding(.17), c("s10", "Udara", 0)); loop("ngocor", c("s10", "didorong", 0), c("s10", "Pencet", 1), AIR - 1); place(ding(.16), c("s10", "didorong", 0)); place(boing(.16), c("s10", "balik")); place(WH[0], c("s10", "Soalnya") - .1); place(pop(), c("s10", "ujung")); place(pop(.28, 1100), c("s10", "udara", 1)); loop("ngocor", c("s10", "Masuk") + .25, c("s10", "pulang"), AIR); place(ding(.13), c("s10", "Masuk") + .4); place(buzzer(.1), c("s10", "nggak", 1))
# S11: dua motor, kaleng susu, rekap
place(cut("hidup", 2.6, .6), s_("s11") + .05, -9); place(S["sorak"], c("s11", "Selamat") - .1, -9); place(ding(.18), c("s11", "Selamat")); place(beep(660, .12, .12), c("s11", "Dua")); place(beep(660, .16, .12), c("s11", "Dua") + .16); place(pop(), c("s11", "modal")); place(S["petok"], c("s11", "sedotan"), -7); place(WH[1], c("s11", "Pantas") - .3); loop("ngocor", c("s11", "Pantas"), c("s11", "Dari") - .05, AIR - 1); place(pop(), c("s11", "satu", 1)); place(pop(.3, 1200), c("s11", "satu", 2)); place(WH[2], c("s11", "Dari") - .3); [place(pop(.26, 700 + 160*i), c("s11", "Dari") + i*.32) for i in range(4)]; place(ding(.2), c("s11", "kuncinya")); place(thud(.4), c("s11", "lebih")); place(thud(.6), c("s11", "menang")); place(cut("sorak", 1.2, .5), c("s11", "menang") - .1, -14)
# S12: tenang
[place(glug(.25), s_("s12") + .4 + i*.35) for i in range(3)]; loop("ngocor", c("s12", "dikasih"), c("s12", "ingat"), AIR - 4)
# S13
loop("ngocor", s_("s13") + .1, c("s13", "Follow") - .2, AIR - 1); place(ding(.14), c("s13", "Coba")); place(pop(), c("s13", "Pakai")); place(buzzer(.12), c("s13", "jangan")); place(thud(.45), c("s13", "jangan")); place(WH[1], c("s13", "Follow") - .35)
tF = c("s13", "Follow") - .15; tK = tF + 3.05; place(thud(.4), tF + .05); place(pop(.3), tF + .3); loop("ngocor", tF + .45, tK - .05, AIR); place(klik(.8), tK); place(ding(.2), tK + .05); place(S["petok"], tK + .3, -1)
# efek suara mengecil 5,5 dB saat narator bicara, dan puncaknya dilunakkan
efek = (out - dasar) * db(-5.5 * duck)[:, None]; out = dasar + .6 * np.tanh(efek / .6)
out.astype(np.float32).tofile(f"{B}/mix.f32"); print("mix", DUR, "puncak", round(float(np.abs(out).max()), 3))
if "--ukur" in sys.argv:  # seberapa jauh narasi di atas musik + efek, per kata; dan letak puncak
    bed = (out - st(vo)).mean(1); W = [(w["w"], w["s"], w["e"], w["sc"]) for w in TL["words"]]; R = []
    for w, s, e, sc in W: a, b = int(s*SR), int(e*SR); R.append((20*np.log10((np.sqrt((vo[a:b]**2).mean())+1e-6) / (np.sqrt((bed[a:b]**2).mean())+1e-6)), sc, w, round(s, 1)))
    R.sort(); print("median", round(float(np.median([r[0] for r in R])), 1), "dB; terendah:", [(round(float(r[0]), 1),) + r[1:] for r in R[:22]])
    P = np.abs(out).max(1); P = P[: len(P)//4800*4800].reshape(-1, 4800).max(1); print("puncak:", [(round(i/10, 1), round(float(P[i]), 2)) for i in np.argsort(-P)[:14]])
