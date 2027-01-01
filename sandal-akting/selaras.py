"""Selaraskan tiap bunyi (fonem) ke rekaman narasi, lalu susun gerak bibir dan penekanan kata.
Butuh: pip install pocketsphinx. Keluaran: audio/fonem.json (ikut disimpan, jadi langkah ini tidak wajib diulang)."""
import json, re, subprocess, sys, os, tempfile
import numpy as np
from pocketsphinx import Decoder, Config, get_model_path
HERE = sys.path[0] or "."; SR = 48000
TL = json.load(open(f"{HERE}/build/timeline.json")); vo = np.fromfile(f"{HERE}/build/vo.f32", np.float32)
LAMBAT = 1.6   # narasi sudah dipercepat, jadi diperlambat dulu supaya bunyi pendek tetap terbaca
slow = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={1 / LAMBAT}", "-f", "f32le", "-ar", "16000", "-"], input=vo.tobytes(), capture_output=True, check=True).stdout
x16 = np.frombuffer(slow, np.float32); x16 = (np.clip(x16 / max(1e-6, np.abs(x16).max()) * .9, -1, 1) * 32767).astype(np.int16)
# e pepet (ə) dan e taling (é) dibedakan karena bentuk bibirnya lain
TALING = {"ember", "merek", "lele", "tempe", "newton", "stainless", "besok", "besoknya", "gimana", "follow", "pelet", "pendek", "ke-", "kakek", "sobek", "nggak", "eh"}
KHUSUS = {"stainless": "s t é n l e s", "follow": "f o l o w", "newton": "n i u t e n", "shallallahu": "s a l a l a h u", "alaihi": "a l a i h i", "wasallam": "w a s a l a m", "rasulullah": "r a s u l u l a h", "sih": "s i h", "sang": "s a ng", "akting": "a k t i ng",
          "sobek": "s o b é k", "besoknya": "b é s o k ny a", "lele": "l é l é", "eh": "é h", "ketemu": "k e t e m u", "inersia": "i n é r s i a", "salat": "s a l a t", "masjid": "m a s j i d", "listrik": "l i s t r i k"}
ARPA = {"a": ["AA"], "i": ["IY"], "u": ["UW"], "o": ["AO"], "é": ["EH"], "e": ["AH"], "b": ["B"], "c": ["CH"], "d": ["D"], "f": ["F"], "g": ["G"], "h": ["HH"], "j": ["JH"], "k": ["K"], "l": ["L"], "m": ["M"], "n": ["N"], "ng": ["NG"], "ny": ["N", "Y"], "p": ["P"], "r": ["R"], "s": ["S"], "sy": ["SH"], "t": ["T"], "w": ["W"], "y": ["Y"], "z": ["Z"], "v": ["F"]}
def huruf(w):
    w = re.sub(r"[^a-z-]", "", w.lower())
    if w in KHUSUS: return KHUSUS[w].split()
    q = []; i = 0; w = w.replace("-", "")
    while i < len(w):
        d = w[i:i + 2]
        if d in ("ng", "ny", "sy"): q.append(d); i += 2
        elif w[i] == w[i - 1:i] and w[i] not in "aiueo": i += 1
        else: q.append("é" if w[i] == "e" and w in TALING else w[i]); i += 1
    return q
words = TL["words"]; H = [huruf(w["w"]) for w in words]
kamus = {}; 
for w, h in zip(words, H): kamus["w" + "_".join(h).replace("é", "ee")] = " ".join(p for q in h for p in ARPA[q])
key = ["w" + "_".join(h).replace("é", "ee") for h in H]
d = tempfile.NamedTemporaryFile("w", suffix=".dict", delete=False); d.write("".join(f"{k} {v}\n" for k, v in kamus.items()) ); d.close()
cfg = Config(hmm=os.path.join(get_model_path(), "en-us/en-us"), dict=d.name, lm=None, samprate=16000, logfn="/dev/null", bestpath=False, beam=1e-80, wbeam=1e-60, pbeam=1e-80)
dec = Decoder(cfg)
def selaras(ix):
    try: return selaras_(ix)
    except RuntimeError:
        try: dec.end_utt()
        except RuntimeError: pass
        return None
def selaras_(ix):
    a = max(0, words[ix[0]]["s"] - .12); b = min(len(x16) / 16000 / LAMBAT, words[ix[-1]]["e"] + .14); buf = x16[int(a * LAMBAT * 16000):int(b * LAMBAT * 16000)].tobytes()
    dec.set_align_text(" ".join(key[i] for i in ix)); dec.start_utt(); dec.process_raw(buf, full_utt=True); dec.end_utt()
    if dec.hyp() is None: return None
    dec.set_alignment(); dec.start_utt(); dec.process_raw(buf, full_utt=True); dec.end_utt(); al = dec.get_alignment()
    W = [[(p.name, a + p.start / 100 / LAMBAT, a + (p.start + p.duration) / 100 / LAMBAT) for p in w] for w in al if w.name in kamus or w.name.split("(")[0] in kamus]
    return W if len(W) == len(ix) else None
# kelompok frasa: dipisah jeda >= 90 ms atau ganti adegan
grup = [[0]]
for i in range(1, len(words)):
    p, q = words[i - 1], words[i]
    if p["sc"] != q["sc"] or q["s"] - p["e"] >= .09 or len(grup[-1]) >= 9 or p["w"][-1] in ".!?,:": grup.append([i])
    else: grup[-1].append(i)
out = [None] * len(words); gagal = 0
for g in grup:
    r = selaras(g)
    if r is None:
        for i in g:
            q = selaras([i]); out[i] = q[0] if q else None
    else:
        for i, q in zip(g, r): out[i] = q
F = []; geser = []
for i, w in enumerate(words):
    h = H[i]; P = out[i]
    if not P: # cadangan: bagi rata menurut lama bunyi
        gagal += 1; b = np.array([1.5 if c in "aiueoé" else .8 for c in h]); e = w["s"] + np.concatenate([[0], np.cumsum(b) / b.sum()]) * (w["e"] - w["s"]); F.append([[c, round(float(e[j]), 3), round(float(e[j + 1]), 3)] for j, c in enumerate(h)]); continue
    L = []; j = 0
    for c in h: n = len(ARPA[c]); L.append([c, round(P[j][1], 3), round(P[j + n - 1][2], 3)]); j += n
    geser.append(L[0][1] - w["s"]); F.append(L)
geser = np.array(geser); print("kata", len(words), "frasa", len(grup), "tanpa hasil", gagal, "| selisih awal kata vs transkrip: median %.0f ms, p90 %.0f ms, maks %.0f ms" % (np.median(np.abs(geser)) * 1000, np.percentile(np.abs(geser), 90) * 1000, np.abs(geser).max() * 1000))
# kekerasan tiap bunyi & kekuatan tiap kata (untuk besar bukaan mulut dan ketukan tubuh)
ENV = np.array(json.load(open(f"{HERE}/build/env.json"))); keras = lambda a, z: float(np.clip(ENV[int(a * 60):max(int(a * 60) + 1, int(np.ceil(z * 60)))].mean() if int(a * 60) < len(ENV) else 0, 0, 1))
F = [[[c, a, z, round(keras(a, z), 2)] for c, a, z in f] for f in F]; VO = set("aiueoé")
puncak = np.array([max([q[3] for q in f if q[0] in VO] or [.3]) for f in F]); lama = np.array([max([q[2] - q[1] for q in f if q[0] in VO] or [.05]) for f in F])
rel = lambda v, i: float((np.array(v[max(0, i - 7):i + 8]) < v[i]).mean()) # dibanding tetangganya
json.dump({"kata": [{"w": w["w"], "sc": w["sc"], "k": round(.25 + .4 * rel(puncak, i) + .35 * rel(lama, i), 2), "f": f} for i, (w, f) in enumerate(zip(words, F))]}, open(f"{HERE}/audio/fonem.json", "w"), ensure_ascii=False, separators=(",", ":"))
