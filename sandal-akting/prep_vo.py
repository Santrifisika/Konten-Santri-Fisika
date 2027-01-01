"""Narasi: potong per adegan, rapatkan jeda, percepat sedikit, lalu susun timeline.
Keluaran: build/vo.f32 (48 kHz mono), build/timeline.json (kata + awal/akhir adegan), build/env.json (gerak mulut)."""
import json, subprocess, sys, os
import numpy as np
SR = 48000; HERE = sys.path[0]; os.makedirs(f"{HERE}/build", exist_ok=True)
TEMPO = {"a": 1.2, "b": 1.225, "c": 1.2, "d": 1.2}
TEMPO_SCENE = {"s9": 1.08, "s8b": 1.26, "s8c": 1.08, "s10": 1.24}     # s8c pelan supaya tiap kata terdengar jelas
# sambungan dari rekaman "d": bagian s8b & s8c masuk ke adegan s8, "-" = tidak dipakai
INDUK = {"s8b": "s8", "s8c": "s8"}; URUT = ["hk", "s0", "s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s8b", "s8c", "s9", "s10"]
RATA = "acompressor=threshold=-24dB:ratio=3:attack=4:release=90,equalizer=f=3200:t=q:w=1:g=2.5"   # suku kata pelan ikut terangkat
POLES = {"s8": (RATA, -17.8), "s8b": (RATA, -17.6), "s8c": (RATA, -16.2), "s10": (RATA, -17.0)}   # saringan & kekerasan (dBFS) yang dituju
MAXSIL_IN, MAXSIL_END = 0.13, 0.22        # jeda maksimum di dalam / akhir kalimat
CUTS = {"a": [("hk", "Sandal"), ("s0", "Kamu"), ("s1", "Kamu"), ("s2", "Kamu"), ("s3", "Padahal,")],
        "b": [("s4", "Ini"), ("s5", "Potong"), ("s6", "Tapi")],
        "c": [("s7", "Eh,"), ("s8", "Sekarang,"), ("s9", "Tapi"), ("-", "Jadi")],
        "d": [("s8b", "Sandalmu"), ("s8c", "Termasuk"), ("s10", "Follow")]}
# kalimat yang tidak dipakai: (adegan, kata awal, urutan, kata sesudahnya, urutan)
BUANG = [("s5", "Kelihatannya", 0, None, 0), ("s7", "Tenang,", 0, "magnetmu", 0), ("s8", "Satu", 0, None, 0)]
# jeda komedi / jeda gambar (adegan, kata sesudah jeda, urutan, detik tambahan)
JEDA = [("s0", "keikhlasan.", 0, .1), ("s5", "nyambung!", 0, .2), ("s5", "copot!", 0, .12), ("s5", "Jari", 0, .12),
        ("s6", "Plung,", 0, .14), ("s6", "KLIK!", 0, .12), ("s7", "mental", 0, .1), ("s9", "Janganlah", 0, .1)]
GAP = {"hk": 0.2, "s0": 0.32, "s1": 0.28, "s2": 0.26, "s3": 0.34, "s4": 0.36, "s5": 0.28, "s6": 0.5, "s7": 0.42, "s8": 0.4, "s8b": 0.1, "s8c": 0.3, "s9": 0.52, "s10": 0.5}
TAIL = 1.45

def load(p):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).copy()
def saring(x, af):
    r = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", af, "-f", "f32le", "-"], input=x.tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).copy()
def tempo(x, k): return saring(x, f"atempo={k}")
def poles(x, af, dbfs):
    y = saring(x, af)[:len(x)]; y = np.pad(y, (0, len(x) - len(y))); return y * (10 ** (dbfs / 20) / np.sqrt((y[np.abs(y) > .02] ** 2).mean()))
raw = json.load(open(f"{HERE}/audio/words_raw.json")); HOP = 240   # 5 ms
def hening(x, th=10 ** (-42 / 20)):
    n = len(x) // HOP; q = np.sqrt((x[:n * HOP].reshape(-1, HOP) ** 2).mean(1)) < th
    d = np.flatnonzero(np.diff(np.concatenate([[0], q.astype(int), [0]])))
    return [(a * HOP / SR, b * HOP / SR) for a, b in zip(d[::2], d[1::2])]
def rapikan(ws, runs):
    """Geser batas kata ke jeda hening yang sebenarnya."""
    ws = [list(w) for w in ws]
    for s, f in runs:
        if f - s < 0.16: continue
        best = min(range(len(ws) - 1), key=lambda i: abs((ws[i][2] + ws[i + 1][1]) / 2 - (s + f) / 2))
        a, b = ws[best], ws[best + 1]
        if abs((a[2] + b[1]) / 2 - (s + f) / 2) > 0.45 or s <= a[1] + 0.04 or f >= b[2] - 0.02: continue
        a[2], b[1] = s, f
    return ws

segs = []
for key in "abcd":
    x = load(f"{HERE}/audio/vo_{key}.mp3"); runs = hening(x); ws = rapikan([w for w in raw[key] if w[0][0] != "["], runs)
    starts, j = [], 0
    for sid, first in CUTS[key]:
        while ws[j][0] != first: j += 1
        starts.append((sid, j)); j += 1
    batas = [(None, max(0.0, ws[0][1] - 0.08))]
    for sid, a in starts[1:]:
        lebar, s, f = max((f - s, s, f) for s, f in runs if s > ws[a - 1][1] and f < ws[a][2]); assert lebar >= 0.12, sid
        batas.append((min(s + 0.22, (s + f) / 2), max(f - 0.08, (s + f) / 2)))
    for q, (sid, a) in enumerate(starts):
        b = starts[q + 1][1] if q + 1 < len(starts) else len(ws); W = ws[a:b]
        t0 = batas[q][1]; t1 = batas[q + 1][0] if q + 1 < len(starts) else min(W[-1][2] + 0.25, len(x) / SR)
        off = int(t0 * SR); y = x[off:int(t1 * SR)]; keep = np.ones(len(y), bool)
        for s, f in runs:
            if f <= t0 or s >= t1: continue
            prev = [w for w in W if w[2] <= s + 0.15]
            lim = (MAXSIL_END if prev and prev[-1][0][-1] in ".!?" else MAXSIL_IN) + (0.14 if sid == "s9" else 0)
            if f - s > lim: keep[max(0, int((s + lim * .6) * SR) - off):max(0, int((f - lim * .4) * SR) - off)] = False
        for s_, wa, na, wb, nb in BUANG:
            if s_ != sid: continue
            ia = [i for i, w in enumerate(W) if w[0] == wa][na]; ib = [i for i, w in enumerate(W) if w[0] == wb][nb] if wb else len(W)
            p0 = (W[ia - 1][2] + .10) if ia else t0; p1 = W[ib][1] - .07 if ib < len(W) else t1
            keep[max(0, int(p0 * SR) - off):max(0, int(p1 * SR) - off)] = False; W = W[:ia] + W[ib:]
        cum = np.concatenate([[0], np.cumsum(keep)]); z = y[keep].copy()
        for c in np.flatnonzero(np.diff(keep.astype(int)) == -1):
            p = cum[c + 1]; w = 120
            if w < p < len(z) - w: z[p - w:p] *= np.linspace(1, 0, w); z[p:p + w] *= np.linspace(0, 1, w)
        if sid in POLES: z = poles(z, *POLES[sid])
        k = TEMPO_SCENE.get(sid, TEMPO[key]); cari = lambda wd, n: [w for w in W if w[0] == wd][n]
        sisip = sorted((int(cum[int(np.clip((cari(wd, n)[1] - .03) * SR - off, 0, len(keep)))]), int(d * k * SR)) for s_, wd, n, d in JEDA if s_ == sid)
        for p, d in reversed(sisip): z = np.concatenate([z[:p], np.zeros(d, np.float32), z[p:]])
        z = tempo(z, k)
        def m(t):
            q_ = int(cum[int(np.clip(round(t * SR) - off, 0, len(keep)))]); return (q_ + sum(d for p, d in sisip if q_ > p + 480)) / SR / k
        segs.append((sid, z, [[w, m(s), m(f)] for w, s, f in W]))

segs = sorted((s for s in segs if s[0] != "-"), key=lambda s: URUT.index(s[0]))
t = 0.0; scenes = []; words = []; parts = []
for sid, z, W in segs:
    t += GAP[sid]; parts.append((t, z)); ak = round(t + len(z) / SR, 3)
    if sid in INDUK: sid = INDUK[sid]; scenes[-1]["end"] = ak
    else: scenes.append({"id": sid, "vo": round(t, 3), "end": ak})
    for w, s, f in W: words.append({"w": w, "s": round(t + s, 3), "e": round(t + max(f, s + .05), 3), "sc": sid})
    t += len(z) / SR
total = round(t + TAIL, 3); out = np.zeros(int(total * SR) + SR, np.float32)
for s, z in parts: i = int(s * SR); out[i:i + len(z)] += z
out = out[: int(total * SR)]; out.tofile(f"{HERE}/build/vo.f32")
hop = SR // 60; n = len(out) // hop
env = np.sqrt((out[: n * hop].reshape(-1, hop) ** 2).mean(1)); env = np.convolve(env, [.25, .5, .25], "same"); env /= np.percentile(env[env > .01], 92)
json.dump([round(float(min(v, 1.2)), 3) for v in env], open(f"{HERE}/build/env.json", "w"))
for i, s in enumerate(scenes): s["start"] = 0 if i == 0 else round(s["vo"] - min(0.28, GAP[s["id"]] * .6), 3)
for i, s in enumerate(scenes): s["stop"] = scenes[i + 1]["start"] if i + 1 < len(scenes) else total
json.dump({"total": total, "scenes": scenes, "words": words}, open(f"{HERE}/build/timeline.json", "w"), ensure_ascii=False, indent=0)
for s in scenes: print(s["id"], s["start"], s["vo"], s["end"], "| dur", round(s["stop"] - s["start"], 2))
print("total", total)
