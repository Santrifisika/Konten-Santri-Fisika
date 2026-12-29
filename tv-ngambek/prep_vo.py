"""Narasi TV Ngambek: potong per klip, rapatkan jeda, percepat sedikit, susun timeline, dan hitung bentuk mulut per huruf.
Keluaran di build/: vo.f32 (narator), ucup.f32, timeline.json (adegan + kata), mulut.json (60 Hz: buka, lebar, bulat)."""
import json, re, subprocess, sys
import numpy as np
SR = 48000; HERE = sys.path[0]; HOP = 240
TEMPO = {"a": 1.225, "b": 1.225, "c": 1.16, "d": 1.31, "e": 1.30, "ucup": 1.10}
NADA_UCUP = 1.17                              # suara Ucup dinaikkan supaya terdengar bocah
JEDA_DALAM, JEDA_AKHIR = 0.12, 0.21           # jeda paling panjang di dalam / akhir kalimat (detik rekaman)
# (adegan, rekaman, (kata awal, ke-), (kata akhir, ke-), jeda sebelum klip)
KLIP = [("s0", "a", ("Ini", 0), ("mundur...", 0), .55), ("s0", "ucup", ("Udah", 0), ("Kak!", 0), .05), ("s0", "a", ("Satu", 0), ("ubin.", 1), .16),
        ("s1", "a", ("Ya", 0), ("NGAMBEK!", 0), .42), ("r1", "d", ("Bahannya:", 0), ("TV!", 0), .45), ("s1c", "a", ("LED", 0), ("lagi.", 0), 1.35),
        ("s2", "a", ("Beres?", 0), ("pantulan,", 0), .42), ("s2", "ucup", ("Nggak", 0), ("orang...", 0), .15),
        ("s3", "b", ("Oke.", 0), ("ultrasonik.", 0), .45), ("r2", "e", ("Otaknya,", 0), ("relai!", 0), .5), ("s3c", "b", ("Tembakkan", 0), ("senti.", 0), 1.65),
        ("s4", "b", ("Eh,", 0), ("ngambek!", 0), .75), ("s4", "b", ("Arduino-nya", 0), ("senam!", 0), .12),
        ("s5", "b", ("Akhirnya", 0), ("senti.", 1), 1.0), ("s5", "ucup", ("Kan", 0), ("Kak!", 1), .7),
        ("s6", "c", ("Alat", 0), ("diakali.", 0), 1.05), ("s6", "c", ("sensor", 0), ("atasmu.", 0), .28), ("s7", "c", ("Jadi,", 0), ("ya!", 0), .55)]
# tambahan jeda sesudah kata tertentu, supaya adegan dan leluconnya sempat terbaca
JEDA_SETELAH = {("a", "KLIK!", 0): .55, ("a", "ngambek!", 0): .25, ("a", "ninja.", 0): .35, ("a", "saja!", 0): .25, ("a", "offside!", 0): .15, ("a", "fotodioda.", 0): .1,
                ("b", "KLIK!", 0): .60, ("b", "HP...", 0): .35, ("b", "mati.", 0): .15, ("b", "Lolos.", 0): .15, ("b", "sedetik.", 0): .25, ("c", "hati.", 0): .45, ("c", "melihat?", 0): .6,
                ("d", "dua belas volt.", 0): .35, ("d", "relai.", 0): .1, ("d", "ketukar!", 0): .1, ("d", "relai.", 1): .2, ("e", "Nano!", 0): .18, ("e", "relai.", 0): .25, ("e", "teriak.", 0): .15}
EKOR = 1.2

def ff(args, inp=None): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error"] + args + ["-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], input=inp, capture_output=True, check=True).stdout, np.float32).copy()
RAW = ["-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-"]
def tempo(x, k): return ff(RAW + ["-af", f"atempo={k}"], x.tobytes())
def hening(x, th=10 ** (-42 / 20)):
    n = len(x) // HOP; q = np.sqrt((x[:n * HOP].reshape(-1, HOP) ** 2).mean(1)) < th
    d = np.flatnonzero(np.diff(np.concatenate([[0], q.astype(int), [0]]))); return [(a * HOP / SR, b * HOP / SR) for a, b in zip(d[::2], d[1::2])]
def rapikan(ws, runs):
    ws = [list(w) for w in ws]
    for s, f in runs:
        if f - s < .16: continue
        i = min(range(len(ws) - 1), key=lambda i: abs((ws[i][2] + ws[i + 1][1]) / 2 - (s + f) / 2)); a, b = ws[i], ws[i + 1]
        if abs((a[2] + b[1]) / 2 - (s + f) / 2) > .45 or s <= a[1] + .04 or f >= b[2] - .02: continue
        a[2], b[1] = s, f
    return ws

raw = json.load(open(f"{HERE}/audio/words_raw.json")); SRC = {}
for k in ("a", "b", "c", "d", "e", "ucup"):
    x = ff(["-i", f"{HERE}/audio/vo_{k}.mp3"])
    if k == "ucup": x = tempo(ff(["-f", "f32le", "-ar", str(int(SR * NADA_UCUP)), "-ac", "1", "-i", "-"], x.tobytes()), 1 / NADA_UCUP)
    x = x / np.sqrt((x[np.abs(x) > .02] ** 2).mean()) * .12
    runs = hening(x); SRC[k] = (x, runs, rapikan([w for w in raw[k] if not w[0].startswith("[") and not w[0].endswith("]")], [r for r in runs if r[1] < len(x) / SR - .06]))  # hening di ujung berkas bukan jeda antarkata

t = 0.; bagian = []; words = []; adegan = {}
for sc, k, (w0, n0), (w1, n1), gap in KLIP:
    x, runs, W = SRC[k]
    i0 = [i for i, w in enumerate(W) if w[0] == w0][n0]; i1 = [i for i, w in enumerate(W) if w[0] == w1][n1]; Ws = W[i0:i1 + 1]
    pre = [f for s, f in runs if f <= Ws[0][1] + .12 and f > Ws[0][1] - .5]; pos = [s for s, f in runs if s >= Ws[-1][2] - .25 and f - s > .05]
    a = max(0, (pre[-1] if pre else Ws[0][1]) - .05); b = min(len(x) / SR, (pos[0] if pos else Ws[-1][2]) + .10)
    if i1 + 1 < len(W): b = min(b, W[i1 + 1][1] - .01)
    keep = np.ones(int((b - a) * SR), bool); off = int(a * SR); sisip = []
    for s, f in runs:
        if f <= a + .03 or s >= b - .03: continue
        prev = [i for i, w in enumerate(Ws) if w[2] <= s + .15]; lim = JEDA_AKHIR if prev and Ws[prev[-1]][0][-1] in ".!?" else JEDA_DALAM
        if k == "c": lim += .10
        if prev:
            j = i0 + prev[-1]; nm = W[j][0]; ke = sum(1 for q in W[:j] if q[0] == nm); tambah = JEDA_SETELAH.get((k, nm, ke), 0)
            if tambah and not any(p[2] == j for p in sisip): sisip.append([(s + f) / 2, tambah, j])
        if f - s > lim: keep[max(0, int((s + lim * .55) * SR) - off):max(0, int((f - lim * .45) * SR) - off)] = False
    y = x[off:off + len(keep)]; keep = keep[:len(y)]; cum = np.concatenate([[0], np.cumsum(keep)]); z = y[keep].copy()
    for c in np.flatnonzero(np.diff(keep.astype(int)) == -1):
        p = cum[c + 1]; w = 120
        if w < p < len(z) - w: z[p - w:p] *= np.linspace(1, 0, w); z[p:p + w] *= np.linspace(0, 1, w)
    kt = TEMPO[k]; sis = [(int(cum[min(len(keep), int(p * SR) - off)]), int(d * kt * SR)) for p, d, _ in sisip]
    for p, d in reversed(sis): z = np.concatenate([z[:p], np.zeros(d, np.float32), z[p:]])
    z = tempo(z, kt); z[:200] *= np.linspace(0, 1, 200); z[-600:] *= np.linspace(1, 0, 600)
    def m(q):
        q = int(cum[int(np.clip(round(q * SR) - off, 0, len(keep)))]); return (q + sum(d for p, d in sis if q > p + 480)) / SR / kt
    t += gap; bagian.append((k, t, z)); siapa = "ucup" if k == "ucup" else "kak"
    for w, s, f, *tampil in Ws: words.append({"w": w, "s": round(t + m(s), 3), "e": round(t + max(m(f), m(s) + .05), 3), "sc": sc, "siapa": siapa, **({"tampil": tampil[0]} if tampil else {})})
    A = adegan.setdefault(sc, {"id": sc, "vo": round(t, 3), "gap": gap}); t += len(z) / SR; A["end"] = round(t, 3)
total = round(round((t + EKOR) * 30) / 30, 4); N = int(total * SR) + 1
for nama, pilih in (("vo", lambda k: k != "ucup"), ("ucup", lambda k: k == "ucup")):
    out = np.zeros(N, np.float32)
    for k, s, z in bagian:
        if pilih(k): i = int(s * SR); out[i:i + len(z)] += z[:N - i]
    out.tofile(f"{HERE}/build/{nama}.f32")
S = list(adegan.values())
for i, s in enumerate(S): s["start"] = 0 if i == 0 else round(s["vo"] - min(.22, s["gap"] * .5), 3)
for i, s in enumerate(S): s["stop"] = S[i + 1]["start"] if i + 1 < len(S) else total

# ---- bentuk mulut: huruf → bukaan, lebar, bulat; dikalikan kekerasan suara ----
V = {"a": (1., .1, 0), "i": (.35, .8, 0), "u": (.35, -.4, 1.), "e": (.55, .45, 0), "o": (.75, -.2, .75)}
KONS = {c: (0., 0, 0) for c in "mbp"}; KONS.update({c: (.12, .15, 0) for c in "fv"}); KONS.update({"w": (.2, -.3, .7), "y": (.25, .6, 0)})
EJA = {"tv": "tivi", "led": "elede", "hp": "hape", "gol": "goool", "goool": "goooool"}
M = 60; n = int(total * M) + 2; mul = {q: np.zeros((n, 3)) for q in ("kak", "ucup")}
for w in words:
    h = re.sub(r"[^a-z-]", "", w["w"].lower()); h = "".join(EJA.get(b, b) for b in h.split("-")); h = re.sub(r"ng|ny|kh|sy", "n", h)
    bob = [1. if c in V else .5 for c in h]; tot = sum(bob) or 1; s = w["s"]; d = min(w["e"] - w["s"], .09 * len(h) + .08)
    for c, b in zip(h, bob):
        e = s + d * b / tot; mul[w["siapa"]][int(s * M):max(int(s * M) + 1, int(e * M))] = V.get(c, KONS.get(c, (.22, .1, 0))); s = e
hasil = {}
for q, f in (("kak", "vo"), ("ucup", "ucup")):
    x = np.fromfile(f"{HERE}/build/{f}.f32", np.float32); hop = SR // M; k = len(x) // hop; env = np.sqrt((x[:k * hop].reshape(-1, hop) ** 2).mean(1)); env = np.pad(env, (0, max(0, n - k)))[:n]
    env = np.convolve(env, [.25, .5, .25], "same"); env /= np.percentile(env[env > .01], 85); g = np.clip(env * 1.25, 0, 1) ** .6; g[env < .07] = 0
    b = mul[q]; b = np.stack([np.convolve(b[:, j], [.12, .22, .32, .22, .12], "same") for j in range(3)], 1); b[:, 0] = np.maximum(b[:, 0], .18 * (g > .3)) * g; b[:, 1:] *= np.minimum(1, g * 1.5)[:, None]
    hasil[q] = np.round(b, 3).tolist(); hasil[q + "_env"] = np.round(np.clip(env, 0, 1.2), 3).tolist()
json.dump(hasil, open(f"{HERE}/build/mulut.json", "w"))
json.dump({"total": total, "scenes": S, "words": words}, open(f"{HERE}/build/timeline.json", "w"), ensure_ascii=False, indent=0)
for s in S: print(s["id"], s["start"], s["vo"], s["end"], "| dur", round(s["stop"] - s["start"], 2))
print("total", total)
