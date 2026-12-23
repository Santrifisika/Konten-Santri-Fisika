"""Narasi: potong per adegan, rapatkan jeda, percepat sedikit, lalu susun timeline.
Keluaran: build/vo.f32 (48 kHz mono), build/timeline.json (kata + awal/akhir adegan), build/env.json (gerak mulut)."""
import json, subprocess, sys
import numpy as np
SR = 48000; HERE = sys.path[0]
TEMPO = {"a": 1.14, "b": 1.16, "c": 1.14}
TEMPO_SCENE = {"s9": 1.02}
MAXSIL_IN, MAXSIL_END = 0.19, 0.32        # jeda maksimum di dalam / akhir kalimat
CUTS = {"a": [("s0", "Kalau"), ("s1", "Berarti"), ("s2", "Mulai"), ("s3", "Eh,")],
        "b": [("s4", "Bak"), ("s5", "Bawah"), ("s6", "Tapi,")],
        "c": [("s7", "Tapi"), ("s8", "Selamat!"), ("s9", "Tapi"), ("s10", "Hemat")]}
GAP = {"s0": 1.0, "s1": 0.35, "s2": 0.35, "s3": 0.45, "s4": 0.5, "s5": 0.5, "s6": 0.5, "s7": 0.5, "s8": 0.55, "s9": 0.7, "s10": 0.9}
TAIL = 2.6

def load(p, af=None):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p] + (["-af", af] if af else []) + ["-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).copy()

def tempo(x, k):
    r = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={k}", "-f", "f32le", "-"], input=x.tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).copy()

raw = json.load(open(f"{HERE}/audio/words_raw.json"))
segs = []
for key in "abc":
    x = load(f"{HERE}/audio/vo_{key}.mp3"); ws = raw[key]
    starts, j = [], 0
    for sid, first in CUTS[key]:
        while ws[j][0] != first: j += 1
        starts.append((sid, j)); j += 1
    hop = 240; n = len(x) // hop
    e = np.sqrt((x[:n * hop].reshape(-1, hop) ** 2).mean(1)); th = 10 ** (-42 / 20)
    sil = e < th
    for q, (sid, a) in enumerate(starts):
        b = starts[q + 1][1] if q + 1 < len(starts) else len(ws)
        W = ws[a:b]
        t0 = W[0][1] - 0.08; t1 = min(W[-1][2] + 0.22, len(x) / SR)
        if q + 1 < len(starts): t1 = min(t1, ws[b][1] - 0.06)
        t0 = max(0, t0)
        keep = np.ones(int(round(t1 * SR)) - int(round(t0 * SR)), bool); off = int(round(t0 * SR))
        i = 0
        while i < n:
            if not sil[i]: i += 1; continue
            k = i
            while k < n and sil[k]: k += 1
            s, f = i * hop / SR, k * hop / SR
            if f > t0 and s < t1:
                prev = [w for w in W if w[2] <= s + 0.15]
                lim = MAXSIL_END if prev and prev[-1][0][-1] in ".!?" else MAXSIL_IN
                if sid == "s9": lim += 0.12
                if f - s > lim:
                    c0, c1 = s + lim * 0.6, f - lim * 0.4
                    keep[max(0, int(c0 * SR) - off):max(0, int(c1 * SR) - off)] = False
            i = k
        y = x[off:off + len(keep)][: len(keep)]; keep = keep[: len(y)]
        cum = np.concatenate([[0], np.cumsum(keep)])
        # sambungan halus: crossfade mikro di titik potong
        z = y[keep].copy(); cuts = np.flatnonzero(np.diff(keep.astype(int)) == -1)
        for c in cuts:
            p = cum[c + 1]; w = 120
            if w < p < len(z) - w: z[p - w:p] *= np.linspace(1, 0, w); z[p:p + w] *= np.linspace(0, 1, w)
        k = TEMPO_SCENE.get(sid, TEMPO[key]); z = tempo(z, k)
        m = lambda t: cum[int(np.clip(round(t * SR) - off, 0, len(keep)))] / SR / k
        segs.append((sid, z, [[w, m(s), m(f)] for w, s, f in W]))

t = 0.0; scenes = []; words = []; parts = []
for sid, z, W in segs:
    t += GAP[sid]; parts.append((t, z))
    scenes.append({"id": sid, "vo": round(t, 3), "end": round(t + len(z) / SR, 3)})
    for w, s, f in W: words.append({"w": w, "s": round(t + s, 3), "e": round(t + max(f, s + .05), 3), "sc": sid})
    t += len(z) / SR
total = round(t + TAIL, 3)
out = np.zeros(int(total * SR) + SR, np.float32)
for s, z in parts: i = int(s * SR); out[i:i + len(z)] += z
out = out[: int(total * SR)]
rms = np.sqrt((out ** 2).mean()); out.tofile(f"{HERE}/build/vo.f32")
hop = SR // 60; n = len(out) // hop
env = np.sqrt((out[: n * hop].reshape(-1, hop) ** 2).mean(1)); env = np.convolve(env, [.25, .5, .25], "same"); env /= np.percentile(env[env > .01], 92)
json.dump([round(float(min(v, 1.2)), 3) for v in env], open(f"{HERE}/build/env.json", "w"))
# batas adegan: transisi sedikit sebelum narasi mulai
for i, s in enumerate(scenes): s["start"] = 0 if i == 0 else round(s["vo"] - min(0.3, GAP[s["id"]] * .6), 3)
for i, s in enumerate(scenes): s["stop"] = scenes[i + 1]["start"] if i + 1 < len(scenes) else total
json.dump({"total": total, "scenes": scenes, "words": words}, open(f"{HERE}/build/timeline.json", "w"), ensure_ascii=False, indent=0)
for s in scenes: print(s["id"], s["start"], s["vo"], s["end"], "| dur", round(s["stop"] - s["start"], 2))
print("total", total)
