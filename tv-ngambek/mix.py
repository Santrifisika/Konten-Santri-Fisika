"""Campuran suara TV Ngambek: narasi + Ucup + musik (mengalah & berhenti pas lelucon) + efek. Keluaran build/mix.f32 (48 kHz stereo).
Jalankan `node render.mjs waktu` lebih dulu supaya build/waktu.json (waktu tiap kejadian di gambar) terbaru."""
import json, subprocess, sys
import numpy as np
SR = 48000; HERE = sys.path[0]; A = f"{HERE}/audio"; B = f"{HERE}/build"; PI = np.pi
TL = json.load(open(f"{B}/timeline.json")); w = json.load(open(f"{B}/waktu.json")); DUR = round(TL["total"] * 30) / 30; N = int(DUR * SR)
db = lambda x: 10 ** (x / 20); w["matiE"] = next(q["e"] for q in TL["words"] if abs(q["s"] - w["mati"]) < .02)
def ff(args, inp=None): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error"] + args + ["-f", "f32le", "-"], input=inp, capture_output=True, check=True).stdout, np.float32)
def load(n): return ff(["-i", f"{A}/{n}.mp3", "-ac", "2", "-ar", str(SR)]).reshape(-1, 2).copy()
out = np.zeros((N, 2), np.float32)
def place(sig, t, g=0.0, pan=0.0):
    i = int(max(0, t) * SR)
    if i < N: s = sig[: N - i] * db(g) * np.array([min(1, 1 - pan), min(1, 1 + pan)], np.float32); out[i:i + len(s)] += s
st = lambda x: np.stack([x, x], 1).astype(np.float32)
tt = lambda d: np.arange(int(d * SR)) / SR
nz = lambda n, s=1: np.random.default_rng(s).standard_normal(n)
def lp(x, a):  # low-pass satu kutub, a boleh larik
    y = np.empty(len(x)); acc = 0.; a = np.broadcast_to(a, len(x))
    for i in range(len(x)): acc += a[i] * (x[i] - acc); y[i] = acc
    return y
def beep(f, d, a=.2): t = tt(d); return st((np.sin(2*PI*f*t) + .25*np.sin(4*PI*f*t)) * np.minimum(1, t/.005) * np.minimum(1, (d-t)/.04) * a)
def whoosh(d=.5, a=.14, naik=True, s=3): n = int(d*SR); y = lp(nz(n, s), np.linspace(.02, .35, n) if naik else np.linspace(.35, .02, n)); y -= np.convolve(y, np.ones(40)/40, "same"); return st(y/np.abs(y).max() * np.sin(PI*np.arange(n)/n)**2 * a)
def pop(a=.28, f0=900): t = tt(.09); return st(np.sin(2*PI*np.cumsum(f0*np.exp(-t*25)+180)/SR) * np.minimum(1, t/.002) * np.exp(-t/.025) * a)
def thud(a=.42): t = tt(.22); return st((.7*np.sin(2*PI*110*t*(1-t)) + .5*nz(len(t), 5)*np.exp(-t*60)) * np.exp(-t/.06) * a)
def ding(a=.14, k=1.): t = tt(1.5); return st(sum(q*np.sin(2*PI*f*k*t)*np.exp(-t*d) for f, q, d in [(1318.5, 1, 2.4), (2637, .5, 3.6), (3951, .25, 5), (1975.5, .35, 3)]) * np.minimum(1, t/.003) * a)
def klik(a=.7): a *= .5; t = tt(.12); return st((nz(len(t), 8)*np.exp(-t*260) + .8*np.sin(2*PI*2300*t)*np.exp(-t*90) + .7*np.sin(2*PI*240*t)*np.exp(-t*45)) * a)
def buzzer(a=.12):
    q = []
    for _ in range(2): t = tt(.16); q += [(np.sign(np.sin(2*PI*150*t))*.6 + np.sign(np.sin(2*PI*157*t))*.4) * np.minimum(1, t/.005) * np.minimum(1, (.16-t)/.02), np.zeros(int(.05*SR))]
    return st(np.concatenate(q) * a)
def chirp(f0, f1, d, a=.12): t = tt(d); return st(np.sin(2*PI*np.cumsum(np.geomspace(f0, f1, len(t)))/SR) * np.sin(PI*t/d)**.6 * a)
def padam(a=.2): t = tt(.55); f = 620*np.exp(-t*5.5)+50; return st((np.sin(2*PI*np.cumsum(f)/SR) + .4*np.sign(np.sin(2*PI*np.cumsum(f*.5)/SR))) * np.exp(-t*3.4) * np.minimum(1, t/.004) * a)
def nyala(a=.14): t = tt(.42); return st(np.sin(2*PI*np.cumsum(np.geomspace(180, 1200, len(t)))/SR) * np.sin(PI*t/.42) * a)
def geser(d=.3, a=.2, s=2):  # kaki bangku bergeser
    t = tt(d); x = lp(nz(len(t), s), .22) - lp(nz(len(t), s), .05); return st((x*2.2 + .35*np.sin(2*PI*np.cumsum(310+60*np.sin(2*PI*23*t))/SR)) * np.sin(PI*t/d)**.5 * (1+.5*np.sin(2*PI*38*t)) * a)
def peluit(a=.16): t = tt(.62); f = 2450 + 90*np.sign(np.sin(2*PI*31*t)); e = np.minimum(1, t/.015)*np.minimum(1, (.62-t)/.05)*(1 - .95*((t > .16) & (t < .21))); return st((np.sin(2*PI*np.cumsum(f)/SR) + .12*nz(len(t), 4)) * e * a)
def tik(f=1500, a=.24): t = tt(.05); return st((np.sin(2*PI*f*t) + .3*nz(len(t), 6)) * np.exp(-t*110) * a)
def gores(a=.22):  # piringan hitam tergores
    t = tt(.42); f = 900 + 700*np.sin(2*PI*4.2*t + .4); x = nz(len(t), 12); return st((lp(x, .5) - lp(x, .08)) * np.abs(np.sin(2*PI*np.cumsum(f)/SR*.12)) * np.sin(PI*t/.42)**.5 * a * 2.2)
def bug(a=.4): t = tt(.5); return st((np.sin(2*PI*np.cumsum(70+60*np.exp(-t*18))/SR)*np.exp(-t*8) + .25*lp(nz(len(t), 13), .2)*np.exp(-t*30)) * a)
def puf(a=.3): t = tt(.55); return st(lp(nz(len(t), 21), .13) * np.minimum(1, t/.012) * np.exp(-t*7) * a * 3)
def shing(a=.12): t = tt(.9); return st(sum(np.sin(2*PI*f*t + i) for i, f in enumerate((3120, 4210, 5230, 6890))) / 4 * np.minimum(1, t/.03) * np.exp(-t*4.5) * a)
def jreng(f=(196, 233, 294, 392), a=.16): t = tt(.75); return st(sum(np.sign(np.sin(2*PI*q*t))*.5 + np.sin(2*PI*q*2.003*t)*.3 for q in f) / len(f) * np.minimum(1, t/.006) * np.exp(-t*4.2) * a * 1.6)
def jangkrik(a=.06): t = tt(.34); return st(np.sin(2*PI*4300*t) * (np.sin(2*PI*36*t) > 0) * np.sin(PI*t/.34) * a)
def jantung(a=.5): d = np.zeros(int(.5*SR)); t = tt(.16); b = np.sin(2*PI*np.cumsum(58+30*np.exp(-t*30))/SR)*np.exp(-t*20)*np.minimum(1, t/.004); d[:len(b)] += b; i = int(.17*SR); d[i:i+len(b)] += b*.7; return st(d*a)
def tepuk(a=.3, s=31): t = tt(.12); x = nz(len(t), s); return st((lp(x, .6) - lp(x, .12)) * np.exp(-t*48) * a * 1.4)
def gemerlap(a=.07, n=9, s=41, d=.9):
    r = np.random.default_rng(s); z = np.zeros((int((d+1.2)*SR), 2), np.float32)
    for i in range(n): t = tt(1.1); f = [1568, 1760, 2093, 2349, 2637, 3136, 3520][r.integers(7)]; q = np.sin(2*PI*f*t)*np.exp(-t*4.5)*np.minimum(1, t/.004)*a; j = int(d*i/n*SR); p = r.uniform(.4, 1); z[j:j+len(q)] += np.stack([q*p, q*(1.4-p)], 1).astype(np.float32)[:len(z)-j]
    return z
def petik(f, a=.2): t = tt(.32); return st((np.sin(2*PI*f*t) + .5*np.sin(4*PI*f*t) + .2*np.sin(6*PI*f*t)) * np.exp(-t*15) * np.minimum(1, t/.002) * a)
def trim(x, th=.02): i = np.flatnonzero(np.abs(x).max(1) > th * np.abs(x).max()); return x[max(0, i[0]-200):]
def potong(x, d, m=.02): x = x[: int(d*SR)].copy(); k = min(len(x), int(m*SR)); x[-k:] *= np.linspace(1, 0, k)[:, None]; return x

# ---------- narasi ----------
def suara(n):  # kompresi ringan supaya puncak vokal tidak perlu dipotong limiter
    v = ff(["-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", f"{B}/{n}.f32", "-af", "acompressor=threshold=0.09:ratio=3:attack=4:release=110:knee=4"])[:N]; return np.pad(v, (0, N - len(v)))
vo, uc = suara("vo"), suara("ucup"); lv = db(-17.5) / np.sqrt((vo[np.abs(vo) > .02] ** 2).mean()) * 1.35; vo *= lv; uc *= db(-17.5) / np.sqrt((uc[np.abs(uc) > .02] ** 2).mean()) * 1.3
def angkat(a, b, g): i, j = int(a*SR), int(b*SR); vo[i:j] *= 1 + (db(g) - 1) * np.minimum(1, np.minimum(np.arange(j-i), np.arange(j-i)[::-1]) / (.02*SR))
angkat(w["mati"] - .01, w["matiE"] + .04, 7)  # akhir kalimat diucapkan pelan
act = np.convolve(np.abs(vo) + np.abs(uc), np.ones(2400)/2400, "same") > .016; out += st(vo + uc)
# ---------- musik: 120 BPM, dipotong per birama (2 dtk) supaya bagian penuh masuk saat TV diajari ngambek dan bagian lembut jatuh di adegan ayat ----------
raw = load("musik"); mus = np.zeros((N, 2), np.float32); f = int(.03*SR)
def sambung(t0, t1, src):
    a, b = int(t0*SR), min(N, int(t1*SR)); x = raw[int(src*SR): int(src*SR) + b - a].copy(); x = np.pad(x, ((0, b - a - len(x)), (0, 0))); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]; mus[a:b] += x
PRA = w["sampul"]; T0 = round((w["ngambek"] + PRA) * 2) / 2 - PRA  # potongan jatuh tepat di ketukan
sambung(0, T0, PRA); sambung(T0, T0 + 56, 16.0); sambung(T0 + 56, w["outro"], 40.0); sambung(w["outro"], DUR, 20.0)
duck = np.zeros(N, np.float32); d = 0.
for i in range(0, N, 48): tg = float(act[i]); d += (tg - d) * min(1, (1/.08 if tg > d else 1/.45) * 48/SR); duck[i:i+48] = d
t = np.arange(N) / SR
def jendela(a, b, m=.05, k=.25): return np.clip((t - a)/m, 0, 1) * np.clip((b - t)/k + 1, 0, 1) * (t < b + k)
tenang = np.clip((t - w["s6"])/1.2, 0, 1) * np.clip((w["s7"] + .4 - t)/.8, 0, 1)
bisu = np.maximum.reduce([jendela(w["klik"], w["klik"] + .35, .02), jendela(w["belum"] - .06, w["besok"] - .12, .02), jendela(w["klik2"], w["asrama"] - .1, .01), jendela(w["limaS"] - .02, w["kan"] - .1, .05, .5)])
g = db(-9.0 - 7.5*duck - 4.5*tenang) * (1 - .97*bisu) * np.clip((DUR - t)/.9, 0, 1); out += mus * g[:, None].astype(np.float32)
dasar = out.copy()  # setelah ini semuanya efek

S = {k: load(f"sfx_{k}") for k in ("hmph", "stadion", "yaaah", "plop", "petok", "sorak")}; S["petok"] = trim(S["petok"]); S["plop"] = potong(S["plop"], .42); S["hmph"] = potong(trim(S["hmph"], .15), .5); S["yaaah"] = trim(S["yaaah"], .08); W1, W2, W3 = whoosh(.42, .15, True, 3), whoosh(.4, .13, False, 7), whoosh(.6, .16, True, 11)
goool = ff(["-f", "f32le", "-ar", str(int(SR*1.17)), "-ac", "1", "-i", "-", "-ac", "1", "-ar", str(SR)], ff(["-i", f"{A}/vo_ucup.mp3", "-ac", "1", "-ar", str(SR)])[int(8.55*SR):int(9.75*SR)].tobytes())
# s0: hidung nempel
place(W1, 0); place(S["plop"], .30, 2); place(chirp(900, 1500, .12, .07), .42); place(pop(), .06); place(pop(.32, 700), .2); place(W3, w["nol"] - .3); place(pop(.3, 1200), w["nol"] + .14)
place(peluit(), w["off"] - .08); place(pop(), w["off"] + .05)
for i in range(4): place(thud(.13), w["off"] - .2 + i*.21, pan=.5)
place(W1, w["suruh"] - .12, -4); place(geser(.46, .24), w["udah"] + .22); place(thud(.3), w["udah"] + .7); place(ding(.12), w["satu"] + .1); place(W1, w["kartu0"] - .15)
for i in range(5): place(tik(1500 if i % 2 else 1100), w["kartu0"] + .1 + i*.17)
place(W2, w["kartu1"] - .1); place(geser(.24, .26, 5), w["maju"]); place(thud(.28), w["maju"] + .24); place(geser(.24, .3, 6), w["maju"] + .42); place(bug(.5), w["maju"] + .62); place(chirp(420, 250, .4, .06), w["maju"] + .7); place(tepuk(.16), w["maju"] + .78, pan=.4)
# s1: rangkaian dipasang, foton, relai
place(geser(.52, .24, 8), w["ya"] + .02); place(ding(.13, 1.2), w["ajari"]); place(W1, w["ajari"] - .1)
place(jreng(), w["ngambek"] - .02); place(buzzer(.09), w["ngambek"] + .05); place(W2, w["led"] - .15)
for i in range(9): place(chirp(2300, 1500, .09, .035), w["led"] + .15 + i*.26)
place(pop(), w["led"]); place(pop(.2, 1300), w["lihat"] - .08); place(W1, w["ada"] - .02, -9)
for i in range(6): place(beep(1760, .05, .05), w["pantul"] - .5 + i*.26)
place(ding(.11), w["foto"] - .25); place(W3, w["relai"] - .2); place(chirp(90, 210, w["klik"] - w["relai"], .2), w["relai"]); place(klik(1.5), w["klik"]); place(bug(.55), w["klik"]); place(padam(.22), w["putus"] - .1); place(pop(), w["putus"] - .02); place(W1, w["putus"] + .3); place(S["hmph"], w["tvN"] + .22, 4); place(thud(.4), w["tvN"] + .03); place(W2, w["tvN"] + .3, -3)
place(geser(.52, .22, 9), w["mundur"] + .06); place(klik(.8), w["mundur"] + .5); place(nyala(), w["mundur"] + .56); place(ding(.08, 1.12), w["senyum"] + .05); place(W1, w["beres"] - .2); place(ding(.12, 1.33), w["beres"] + .05); place(gores(), w["belum"] - .12); place(jangkrik(.05), w["belum"] + .3)
# meja praktik 1 & 2: bahan jatuh ke meja, kabel ditarik (srek) lalu dicolok (cklek)
def srek(d=.4, a=.05): return chirp(380, 1500, d, a)
def cklek(a=.45): t = tt(.09); return st((nz(len(t), 17)*np.exp(-t*300)*.7 + np.sin(2*PI*1650*t)*np.exp(-t*120) + .5*np.sin(2*PI*420*t)*np.exp(-t*70)) * a * .5)
def kabel(t0, d, pan=0.): place(srek(d), t0, pan=pan); place(cklek(), t0 + d, pan=pan)
def ratchet(t0, n=7, dt=.05): [place(tik(2100 if i % 2 else 1750, .13), t0 + i*dt, pan=-.2) for i in range(n)]
for q in ("m1a", "m2a"): place(whoosh(.45, .2, True, 61), w[q] - .05)
for q in ("m1b", "m2b"): place(whoosh(.4, .16, False, 62), w[q] - .4)
place(ding(.09, 1.33), w["bahan"] + .1)
for k, d, f0 in (("bSensor", .1, 1000), ("bRelai", 0, 850), ("bBaterai", .1, 700), ("bAdaptor", .1, 600)): place(thud(.3), w[k] + d); place(pop(.22, f0), w[k] + d + .04)
place(chirp(500, 1300, .16, .1), w["bBaterai"] + .42); place(beep(740, .07, .07), w["bBaterai"] + .62); place(beep(560, .1, .07), w["bBaterai"] + .72); place(cklek(.6), w["bVolt"] + .72)
kabel(w["makan"] - .1, .6, .2); kabel(w["mSensor"] + .05, .42, -.2); kabel(w["hitam"] - .1, .55, .2); kabel(w["hitam"] + .34, .36, -.2); place(ding(.1, 1.5), w["hitam"] + .76)
place(buzzer(.1), w["ketukar"] - .02); place(puf(.2), w["ketukar"] + .2); kabel(w["hijau"], w["lapor"] - w["hijau"] - .1)
for i in range(8): place(tepuk(.07, 80 + i), w["lapor"] + .1 + i*.2)
place(pop(.2, 1200), w["dOut"]); place(pop(.2, 1500), w["dIn"]); place(ding(.12, 1.5), w["dIn"] + .28)
place(srek(.8, .05), w["belok"] - .3); kabel(w["dariA"] + .05, w["com"] - w["dariA"], .2); ratchet(w["com"] - .1, 6); kabel(w["nc"] - .1, w["keTV"] - w["nc"], -.3); ratchet(w["nc"] + .02, 6); place(nyala(.08), w["keTV"] + .02); place(ding(.15, 1.12), w["keTV"] + .34); place(pop(.24, 900), w["keTV"] + .42)
place(whoosh(.35, .12, False, 63), w["nano"] - .1); place(thud(.4), w["nano"] + .26); place(cklek(.8), w["nano"] + .28); place(ding(.1, 1.33), w["nano"] + .4)
kabel(w["duaBelas"], .4, -.3); place(ding(.07, 1.7), w["duaBelas"] + .5); kabel(w["vin"] - .12, .3); kabel(w["keluar"], .55); place(ding(.09, 1.9), w["lima5"] + .45); kabel(w["nSensor"] - .2, .45, .2); kabel(w["nRelai"] - .1, .35, -.2); place(ding(.09, 1.5), w["nRelai"] + .48)
kabel(w["trig"] - .05, w["d9"] - w["trig"] + .25, .1); [place(beep(1980, .09, .13 - .03*i), w["teriak"] - .02 + i*.12, pan=-.1) for i in range(4)]; place(chirp(500, 1200, .2, .1), w["teriak"] - .08)
kabel(w["echo"] - .05, w["d8"] - w["echo"] + .3, .1); [place(beep(1480, .09, .07 - .015*i), w["nguping"] + i*.13, pan=.4) for i in range(4)]
kabel(w["d12"] - .15, .5, -.2); place(klik(1.0), w["pRelai"] - .03); place(bug(.25), w["pRelai"] - .03); place(padam(.12), w["pRelaiE"]); place(klik(.8), w["pRelaiE"] + .45); place(nyala(), w["pRelaiE"] + .5); place(ding(.14, 1.33), w["pRelaiE"] + .55)
# s2: ninja
place(W3, w["besok"] - .15); place(chirp(700, 1500, .12, .06), w["besok"] + .2); place(chirp(900, 1700, .1, .06), w["besok"] + .36); place(puf(.36), w["ninja"] - .06); place(shing(.14), w["ninja"] + .05); place(bug(.6), w["ninja"] + .02)
for i, q in enumerate((0, .28, .56, .78, 1.0, 1.3)): place(bug(.34 if i % 3 else .5), w["sarung"] - .02 + q, -3)
for i, q in enumerate((311, 370, 311, 440, 370, 466, 440)): place(petik(q, .12), w["diam"] + .22 + i*.14)
for i in range(3): place(pop(.12, 600 + 250*i), w["diam"] + .1 + i*.15)
place(W1, w["kain"] - .2)
for i in range(6): place(chirp(900, 180, .16, .11), w["kain"] + .05 + i*.26)
place(chirp(330, 220, .35, .1), w["nggak"] + .05); place(petik(233, .16), w["bisik"] - .1); place(petik(220, .16), w["bisik"] + .5); place(petik(196, .16), w["bisik"] + .8)
# s3: ultrasonik
place(W3, w["s3"]); place(ding(.09, 1.5), w["oke"] + .1); place(pop(), w["cahaya"] + .02); place(chirp(420, 200, .4, .1), w["cahaya"] + .7); [place(pop(.24, 700 + 200*i), w["pakai"] - .55 + i*.2) for i in range(3)]
for i in range(4): place(beep(2100, .05, .05), w["pakai"] - .1 + i*.31)
place(W1, w["pasang"] - .1); place(thud(.45), w["pasang"] + .4); place(chirp(500, 1100, .16, .1), w["pasang"] + .52); place(chirp(700, 1400, .16, .1), w["pasang"] + .68)
for i in range(5): place(pop(.2, 650 + 140*i), w["pasang"] + .5 + i*.08)
place(thud(.4), w["pasang"] + .62); place(chirp(300, 1500, .45, .06), w["pasang"] + .6)
for i, a in enumerate((.16, .10, .06)): place(beep(1980, .10, a), w["tembak"] + .08 + i*.11)
place(W1, w["tunggu"] - .2, -4)
for i, a in enumerate((.10, .06, .035)): place(beep(1980, .10, a), w["tunggu"] + .42 + i*.11, pan=-.4)
for k, q in (("jarak", 700), ("cepat", 850), ("waktu", 1000)): place(pop(.26, q), w[k])
place(ding(.12), w["bagi"]); place(W1, w["bagi"] + .25, -6); place(W2, w["pulang"], -6); place(ding(.13, 1.2), w["pulang"] + .12)
place(jreng((220, 277, 330, 440, 554), .2), w["tahu"] - .02); place(klik(1.2), w["tahu"]); place(bug(.5), w["tahu"]); place(W3, w["tahu"] + .05); [place(beep(988 if i % 2 else 1319, .09, .08), w["tahu"] + .25 + i*.11) for i in range(5)]; place(ding(.14), w["cm"])
# s4: GOOOL… KLIK
sd = potong(S["stadion"][int(1.55*SR):], w["klik2"] - w["eh"] + .1, .012); place(sd, w["eh"] - .1, 3); gl = potong(st(goool), min(len(goool)/SR, w["klik2"] - w["gol"] - .3), .012); gl *= db(-16) / np.sqrt((gl[np.abs(gl) > .02] ** 2).mean()); place(gl, w["gol"] + .3, -1, -.15); place(thud(.4), w["gol"] - .2); place(S["petok"], w["ayam"] - .2, 3); place(W3, w["ayam"] - .25); place(thud(.35), w["ayam"] + .28)
for i in range(5): place(tik(700, .16), w["ayam"] + .35 + i*.12)
place(klik(1.3), w["klik2"]); place(bug(.22), w["klik2"]); place(padam(.26), w["klik2"] + .24); [place(petik(523 / 1.19**i, .16), w["klik2"] + .32 + i*.07) for i in range(6)]; place(potong(S["petok"], .5), w["klik2"] + .55, 1); place(S["yaaah"], w["klik2"] + .62, 4)
for i, (dt, sp, pn) in enumerate(((0, 1.0, -.5), (.03, .88, -.2), (.06, 1.1, .1), (.05, .8, .4), (.09, 1.22, .6))): h = S["hmph"]; j = np.arange(0, len(h) - 1, sp); place(h[j.astype(int)], w["ikut"] - .02 + dt, 1, pn)
place(thud(.5), w["ikut"] + .03); place(W1, w["sabar"] - .2)
for i in range(3): t0 = tt(2.2); place(st(np.sin(2*PI*(528*(1+.5*i))*t0)*np.exp(-t0*1.7)*.05/(i+1)), w["sabar"] + .1)
for i in range(5): place(tik(1000 + 130*i, .3), w["limaD"] + (w["mati"] - .14 - w["limaD"]) * (i + 1) / 5 - .05)
place(klik(.7), w["matiE"] + .03); place(padam(.08), w["matiE"] + .05); place(W1, w["ayam2"] - .2)
for i in range(8): place(tik(700, .14), w["ayam2"] - .15 + i*.145)
place(tik(1000, .3), w["ayam2"] + .2); place(tik(1130, .3), w["lolos"] - .08); place(ding(.17, 1.12), w["lolos"] + .02); place(S["petok"], w["lolos"] + .3, 1, .4)
for i in range(4): place(tik(1000 + 130*i, .32), w["maju4"] + .18 + (w["mundur1"] - w["maju4"] - .2) * (i + 1) / 4 - .04)
place(chirp(900, 260, .3, .15), w["mundur1"] + .08); place(W2, w["mundur1"], -3)
for i in range(3): place(tik(1000 + 130*i, .32), w["mundur1"] + .8 + i*.1)
place(chirp(900, 260, .26, .15), w["mundur1"] + 1.14)
sr = trim(S["sorak"], .1)[int(.25*SR):]; place(potong(sr, w["s5"] - w["senam"] + .1, .1), w["senam"] - .1, -7)
for i in range(4): place(bug(.6), w["senam"] - .02 + i*.4); place(tepuk(.32, 31 + i), w["senam"] + .18 + i*.4)
# s5: HP
place(chirp(2200, 3000, .1, .04), w["s5"] + .15); place(chirp(2500, 3200, .09, .04), w["s5"] + .3); place(chirp(2200, 3000, .1, .035), w["s5"] + 1.5); place(ding(.13), w["duduk"] - .1); place(beep(1568, .08, .11), w["hp"] + .1); place(beep(2093, .12, .11), w["hp"] + .2); place(W1, w["limaS"] - .25, -7); place(pop(.2, 1200), w["limaS"] - .06)
for i in range(3): place(jangkrik(.08), w["limaS"] + .62 + i*.42 if i < 1 else w["limaS"] + .62 + i*.38)
place(tepuk(.55, 51), w["kanE"] + .10); place(tepuk(.45, 52), w["kanE"] + .22, pan=-.4); place(thud(.25), w["kanE"] + .1)
# s6: tenang
place(gemerlap(.05), w["s6"] + .05); place(W1, w["s6"] - .1, -4); [place(pop(.16, 700 + 150*i), w["s6"] + .15 + i*.13) for i in range(3)]; place(chirp(480, 260, .4, .08), w["akal"] + .05); place(W1, w["sensor"] - .1, -5); place(gemerlap(.045, 8, 43), w["pasangH"])
for i in range(4): place(jantung(.42), w["pasangH"] + .15 + i*.98 - (.0 if i < 2 else 0))
place(gemerlap(.035, 6, 47, .6), w["ayat"]); place(gemerlap(.035, 6, 48, .6), w["hadis"])
# s7 + penutup
place(W2, w["s7"] - .25, -2); place(pop(), w["layar"] - .3); place(gemerlap(.06, 12, 53, 1.2), w["sang"]); place(W3, w["outro"] - .2); place(bug(.5), w["outro"] + .06); place(ding(.15, 1.2), w["outro"] + .1); place(pop(.28, 900), w["outro"] + .27); place(pop(.3, 1100), w["outro"] + .43); place(thud(.3), w["outro"] + 1.3)
te = w["outro"] + 1.75; place(chirp(420, 1100, .4, .09), w["outro"] + .78); place(klik(1.0), te + .08); place(ding(.2, 1.33), te + .14); place(chirp(700, 1400, .12, .1), te + .3); place(chirp(900, 1800, .14, .1), te + .44); place(potong(sr, 1.1, .5), te + .1, -8)
efek = (out - dasar) * db(-8.5 * duck)[:, None]; out = dasar + .6 * np.tanh(efek / .6); out[-int(.12*SR):] *= np.linspace(1, 0, int(.12*SR))[:, None]
# sampul di depan: musik langsung jalan, lalu "wus" masuk ke layar TV
np_ = int(PRA*SR); pra = raw[:np_] * db(-9.0) * np.clip(np.arange(np_)/SR/.03, 0, 1)[:, None]; m2 = int(.03*SR)
for sig, t0 in ((ding(.12, 1.2), .02), (jreng((262, 330, 392, 523), .1), .02), (whoosh(.42, .2, True, 71), .4)): i = int(t0*SR); s = sig[:np_ - i]; pra[i:i+len(s)] += s; sisa = sig[np_ - i:]; out[:len(sisa)] += sisa
out = np.concatenate([pra.astype(np.float32), out.astype(np.float32)]); out.tofile(f"{B}/mix.f32"); np.concatenate([np.zeros((np_, 2), np.float32), st(vo + uc)]).tofile(f"{B}/vokal.f32"); print("mix", len(out)/SR, "puncak", round(float(np.abs(out).max()), 3))
