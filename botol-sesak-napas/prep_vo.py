"""Narasi: potong per adegan, rapatkan jeda, percepat sedikit, lalu susun timeline.
Keluaran: build/vo.f32 (48 kHz mono), build/timeline.json (kata + awal/akhir adegan), build/env.json (gerak mulut)."""
import json, subprocess, sys
import numpy as np
SR = 48000; HERE = sys.path[0]
TEMPO = {"a": 1.18, "c": 1.03, "d": 1.08, "e": 1.12, "f": 1.10}
TEMPO_SCENE = {"s2": 1.04, "s6": 1.08, "s9": 1.08}                  # inti penjelasan: nyaris kecepatan asli
MAXSIL_IN, MAXSIL_END = 0.22, 0.44        # jeda maksimum di dalam / akhir kalimat
SRC = "adefc"
CUTS = {"a": [("s0", "Kalau"), ("x1", "Kenapa?"), ("x2", "Challenge!")],
        "d": [("s1", "Aneh,"), ("s2", "Nah,"), ("s3", "Jadi,")],
        "e": [("s4", "Sekarang,"), ("s5", "Kenapa"), ("s6", "Kalau"), ("s7", "Ketagihan,"), ("s8", "Nozel")],
        "f": [("s9", "Eh,"), ("s10", "Selamat!"), ("s12", "Coba")],
        "c": [("x6", "Eh,"), ("x7", "Selamat!"), ("s11", "Air"), ("x9", "Follow")]}
BUANG = {}                                 # detik rekaman yang dilewati
# jeda cerna setelah kata tertentu (adegan, kata, urutan ke-, detik hasil): memberi waktu untuk gambar dan untuk berpikir
JEDA_KATA = [("s0", "glug.", 0, .30),
             ("s1", "Udara!", 0, .35), ("s1", "jatuh!", 0, .50), ("s1", "telak!", 0, .30), ("s1", "semen!", 0, .30),
             ("s2", "pelan-pelan.", 0, .30), ("s2", "seratus.", 0, .25), ("s2", "dua.", 0, .30), ("s2", "keluar!", 0, .50), ("s2", "lega.", 0, .45), ("s2", "delapan.", 0, .40), ("s2", "berhenti.", 0, .55), ("s2", "masuk.", 0, .50), ("s2", "lagi.", 0, .30),
             ("s3", "menang.", 0, .45),
             ("s4", "dulu!", 0, .50), ("s4", "mulai!", 0, 1.30), ("s4", "glug-glug.", 0, .30),
             ("s5", "menikung?", 0, .30), ("s5", "pinggir.", 0, .30),
             ("s6", "atas.", 0, .40), ("s6", "seratus.", 0, .30), ("s6", "henti!", 0, .35), ("s6", "air.", 0, .45), ("s6", "detik.", 0, .45),
             ("s7", "luber!", 0, .30), ("s7", "tangki.", 0, .30), ("s7", "masuk.", 0, .35), ("s7", "sendiri!", 0, .30),
             ("s8", "udara.", 0, .30), ("s8", "KLIK!", 0, .30),
             ("s9", "beracun!", 0, .30), ("s9", "bernapas.", 0, .30), ("s9", "napas.", 0, .35), ("s9", "napas.", 1, .35), ("s9", "melemah.", 0, .25), ("s9", "menang?", 0, .45), ("s9", "sedotan.", 0, .50), ("s9", "didorong.", 0, .50), ("s9", "udara.", 0, .30),
             ("s10", "sedotan.", 0, .25), ("s10", "udara.", 0, .25)]
PAKAI = {"a": ("s0",), "d": ("s1", "s2", "s3"), "e": ("s4", "s5", "s6", "s7", "s8"), "f": ("s9", "s10", "s12"), "c": ("s11",)}
GAP = {"s0": 0.95, "s1": 0.55, "s2": 0.65, "s3": 0.60, "s4": 0.75, "s5": 0.65, "s6": 0.65, "s7": 0.65, "s8": 0.60, "s9": 0.65, "s10": 0.65, "s11": 0.80, "s12": 0.95}
TAIL = 2.0

def load(p, af=None):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p] + (["-af", af] if af else []) + ["-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).copy()

def tempo(x, k):
    r = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={k}", "-f", "f32le", "-"], input=x.tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).copy()

raw = json.load(open(f"{HERE}/audio/words_raw.json")); import os; os.makedirs(f"{HERE}/build", exist_ok=True)
HOP = 240                                   # 5 ms


def hening(x, th=10 ** (-42 / 20)):
    """Daftar (awal, akhir) detik bagian hening."""
    n = len(x) // HOP; q = np.sqrt((x[:n * HOP].reshape(-1, HOP) ** 2).mean(1)) < th
    d = np.flatnonzero(np.diff(np.concatenate([[0], q.astype(int), [0]])))
    return [(a * HOP / SR, b * HOP / SR) for a, b in zip(d[::2], d[1::2])]


def rapikan(ws, runs):
    """Transkrip kadang menandai awal kata terlambat sampai 0,4 dtk. Geser batas kata ke jeda hening yang sebenarnya."""
    ws = [list(w) for w in ws]
    for s, f in runs:
        if f - s < 0.16: continue
        best = min(range(len(ws) - 1), key=lambda i: abs((ws[i][2] + ws[i + 1][1]) / 2 - (s + f) / 2))
        a, b = ws[best], ws[best + 1]
        if abs((a[2] + b[1]) / 2 - (s + f) / 2) > 0.45 or s <= a[1] + 0.04 or f >= b[2] - 0.02: continue
        a[2], b[1] = s, f
    return ws


segs = []
for key in SRC:
    x = load(f"{HERE}/audio/vo_{key}.mp3"); runs = hening(x); ws = [w for w in rapikan(raw[key], runs) if w[0][0] != "[" and not any(a <= w[1] and w[2] <= b for a, b in BUANG.get(key, []))]
    starts, j = [], 0
    for sid, first in CUTS[key]:
        while ws[j][0] != first: j += 1
        starts.append((sid, j)); j += 1
    # batas adegan = tengah jeda hening terpanjang di antara kata terakhir dan kata pertama berikutnya
    batas = [(None, max(0.0, ws[starts[0][1]][1] - 0.08))]
    for sid, a in starts[1:]:
        kand = [(f - s, s, f) for s, f in runs if s > ws[a - 1][1] and f < ws[a][2]]
        lebar, s, f = max(kand); assert lebar >= 0.12, (sid, "tidak ada jeda hening", kand)
        batas.append((min(s + 0.22, (s + f) / 2), max(f - 0.08, (s + f) / 2)))
    sil = np.zeros(len(x) // HOP, bool)
    for s, f in runs: sil[round(s * SR / HOP):round(f * SR / HOP)] = True
    n = len(sil); hop = HOP
    for q, (sid, a) in enumerate(starts):
        if sid not in PAKAI[key]: continue
        b = starts[q + 1][1] if q + 1 < len(starts) else len(ws)
        W = ws[a:b]
        t0 = batas[q][1]; t1 = batas[q + 1][0] if q + 1 < len(starts) else min(W[-1][2] + 0.22, len(x) / SR)
        off = int(t0 * SR); keep = np.ones(int((t1 - t0) * SR), bool)
        i = 0
        while i < n:
            if not sil[i]: i += 1; continue
            k = i
            while k < n and sil[k]: k += 1
            s, f = i * hop / SR, k * hop / SR
            if f > t0 and s < t1:
                prev = [w for w in W if w[2] <= s + 0.15]
                lim = MAXSIL_END if prev and prev[-1][0][-1] in ".!?" else MAXSIL_IN
                if sid == "s11": lim += 0.10
                if f - s > lim:
                    c0, c1 = s + lim * 0.6, f - lim * 0.4
                    keep[max(0, int(c0 * SR) - off):max(0, int(c1 * SR) - off)] = False
            i = k
        for a_, b_ in BUANG.get(key, []): keep[max(0, int(a_ * SR) - off):max(0, int(b_ * SR) - off)] = False
        y = x[off:off + len(keep)][: len(keep)]; keep = keep[: len(y)]
        cum = np.concatenate([[0], np.cumsum(keep)])
        # sambungan halus: crossfade mikro di titik potong
        z = y[keep].copy(); cuts = np.flatnonzero(np.diff(keep.astype(int)) == -1)
        for c in cuts:
            p = cum[c + 1]; w = 120
            if w < p < len(z) - w: z[p - w:p] *= np.linspace(1, 0, w); z[p:p + w] *= np.linspace(0, 1, w)
        k = TEMPO_SCENE.get(sid, TEMPO[key])
        sisip = []
        for js, jw, jn, jd in JEDA_KATA:
            if js != sid: continue
            w = [w for w in W if w[0] == jw][jn]; hs = [(s, f) for s, f in runs if s >= w[1] and f > w[2] - .1 and s < t1] or [(w[2], w[2] + .05)]
            p = min((hs[0][0] + min(hs[0][1], t1)) / 2, t1 - .01); sisip.append((int(cum[int(p * SR) - off]), int(jd * k * SR)))
        sisip.sort()
        for p, d in reversed(sisip): z = np.concatenate([z[:p], np.zeros(d, np.float32), z[p:]])
        z = tempo(z, k)
        def m(t):
            q = int(cum[int(np.clip(round(t * SR) - off, 0, len(keep)))]); return (q + sum(d for p, d in sisip if q > p + 480)) / SR / k
        segs.append((sid, z, [[w, m(s), m(f)] for w, s, f in W]))

segs.sort(key=lambda q: int(q[0][1:]))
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
