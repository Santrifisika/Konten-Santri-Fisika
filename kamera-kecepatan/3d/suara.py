"""Campuran suara: narasi + musik (mengalah saat narator bicara) + efek. pakai: suara.py REPO LAPISAN FOLDER_VO KELUAR.wav
Narasi dan semua efek adegan digeser sejauh DEPAN (lama thumbnail); musik mulai sejak thumbnail.
Waktu semua efek diambil dari waktu.json dan dari konstanta video.py, jadi selalu pas dengan gambar."""
import json, os, subprocess, sys
import numpy as np
REPO, LAP, VO, OUT = sys.argv[1:5]; sys.argv = ['video.py', REPO, LAP, 'x']; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import video as V
T, C, SR = V.T, V.C, 48000; AU = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'); DP = V.DEPAN; N = int((T['akhir']+DP)*SR); db = lambda x: 10**(x/20)
def muat(n): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{AU}/{n}.mp3', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
fx = np.zeros((N, 2), np.float32); LOG = []
def taruh(x, t, g=0.0, nama=''):
    i = int(max(0, t+DP)*SR)                      # t = detik adegan; thumbnail ada di t negatif
    if i < N: s = x[:N-i]*db(g); fx[i:i+len(s)] += s; LOG.append((round(t, 2), nama))
st = lambda x: np.stack([x, x], 1).astype(np.float32); tt = lambda d: np.arange(int(d*SR))/SR
def bip(f, d=.12, a=.16): t = tt(d); return st((np.sin(2*np.pi*f*t)+.2*np.sin(4*np.pi*f*t))*np.minimum(1, t/.005)*np.minimum(1, (d-t)/.04)*a)
def desir(d=.45, a=.13, naik=True, seed=3):
    n = int(d*SR); X = np.fft.rfft(np.random.default_rng(seed).standard_normal(n)); f = np.fft.rfftfreq(n, 1/SR); y = np.zeros(n); B = 6                                     # beberapa pita yang bergantian: rendah ke tinggi
    for b in range(B): c = 500*2**(b*.75); z = np.fft.irfft(X*np.exp(-(np.log2(np.maximum(f, 20)/c)/.55)**2), n); z /= np.abs(z).max(); p = (b+.5)/B if naik else 1-(b+.5)/B; y += z*np.exp(-((np.arange(n)/n-p)/.22)**2)*(.9**b)
    return st(y/np.abs(y).max()*np.sin(np.pi*np.arange(n)/n)*a)
def plop(a=.24, f0=900): t = tt(.09); return st(np.sin(2*np.pi*np.cumsum(f0*np.exp(-t*25)+180)/SR)*np.minimum(1, t/.002)*np.exp(-t/.025)*a)
def buk(a=.34): t = tt(.22); return st((.7*np.sin(2*np.pi*110*t*(1-t))+.4*np.random.default_rng(5).standard_normal(len(t))*np.exp(-t*60))*np.exp(-t/.06)*a)
def ting(a=.13): t = tt(1.4); return st(sum(q*np.sin(2*np.pi*f*t)*np.exp(-t*d) for f, q, d in [(1318.5, 1, 2.6), (2637, .5, 3.8), (3951, .25, 5), (1975.5, .35, 3.2)])*np.minimum(1, t/.003)*a)
def klik(a=.3): t = tt(.12); r = np.random.default_rng(8).standard_normal(len(t)); return st((r*np.exp(-t*260)+.8*np.sin(2*np.pi*2300*t)*np.exp(-t*90)+.7*np.sin(2*np.pi*240*t)*np.exp(-t*45))*a)
def alarm(a=.10):
    q = []
    for _ in range(2): t = tt(.16); q += [(np.sign(np.sin(2*np.pi*150*t))*.6+np.sign(np.sin(2*np.pi*157*t))*.4)*np.minimum(1, t/.005)*np.minimum(1, (.16-t)/.02), np.zeros(int(.05*SR))]
    return st(np.concatenate(q)*a)
def setrum(a=.07): t = tt(.42); return st(np.sin(2*np.pi*np.cumsum(np.linspace(420, 1250, len(t)))/SR)*np.sin(np.pi*t/.42)*a)
def puncak(x): e = np.convolve(np.abs(x).max(1), np.ones(2400)/2400, 'same'); return int(np.argmax(e))/SR
def rata(x, p): return x*(db(p)/np.abs(x).max())

# ---- narasi dan musik
vo = np.pad(np.fromfile(VO+'/vo.f32', np.float32), (int(DP*SR), 0))[:N]; vo = np.pad(vo, (0, N-len(vo))); akt = np.convolve(np.abs(vo), np.ones(2400)/2400, 'same') > .012; vo = vo*db(-17.5)/np.sqrt((vo[np.abs(vo) > .02]**2).mean())*1.35
mu = muat('musik'); f = int(2.0*SR); L = len(mu)-int(1.0*SR); m = np.zeros((N, 2), np.float32); i = 0                                                                             # musik 90 detik disambung dengan silang-pudar
while i < N:
    z = mu[:L].copy()
    if i: z[:f] *= np.sqrt(np.linspace(0, 1, f))[:, None]
    z[-f:] *= np.sqrt(np.linspace(1, 0, f))[:, None]; e = min(N, i+L); m[i:e] += z[:e-i]; i += L-f
dk = np.zeros(N, np.float32); d = 0.
for i in range(0, N, 48): g = float(akt[i]); d += (g-d)*min(1, (1/.08 if g > d else 1/.5)*48/SR); dk[i:i+48] = d
t = np.arange(N)/SR-DP; a0, a1 = T['ayat'], C['jalan0']; ay = np.clip((t-a0+.4)/.9, 0, 1)*np.clip((a1+.9-t)/1.1, 0, 1)                                                              # ayat + hadis: musik hampir hilang
musik = m*(db(-10.5-7.0*dk-16*ay)*np.clip((t+DP)/.1, 0, 1)*np.clip((T['akhir']-t)/1.6, 0, 1))[:, None]

# ---- efek
S = {k: muat('sfx-'+k) for k in ('mobil', 'ngebut', 'jepret')}; S['mobil'] = rata(S['mobil'], -11); S['ngebut'] = rata(S['ngebut'], -7); j = S['jepret']; k0 = np.flatnonzero(np.abs(j).max(1) > .06*np.abs(j).max())[0]; S['jepret'] = rata(j[max(0, k0-100):], -4)
W1, W2, W3 = desir(.45, .13, True, 3), desir(.4, .12, False, 7), desir(.55, .13, True, 11); FT = V.F_FOTO/V.FPS
def lintas(w, x, g, tengah): p = V.MOBIL[w]+tengah; taruh(x, p-puncak(x), g, 'mobil '+w) if p-puncak(x) >= -DP else taruh(x[int((puncak(x)-p-DP)*SR):], -DP, g, 'mobil '+w)
tm = lambda w: (0-V.X0)/V.LANGKAH[w]/V.FPS*1.0                                                                                                                              # saat mobil di tengah layar
taruh(buk(), -DP+.02, 0, 'thumbnail'); taruh(alarm(.07), -DP+.16, 0, 'NGEBUT'); taruh(W3, -.42, -2, 'thumbnail ke adegan')
MO = V.MOBIL; lintas('kait', S['ngebut'], 0, tm('merah')); p = MO['kait']+FT; taruh(S['jepret'], p, 0, 'jepret'); taruh(W1, p+.2, 0, 'foto muncul'); taruh(buk(), p+.75, -2, 'Ngebut?'); taruh(buk(), C['langsung']-.05, 0, 'kefoto'); taruh(W2, T['rakit']-.3, 0, 'ganti adegan')
for i, (n, nf, _) in enumerate(V.TAHAP):
    a = V.MULAI[i]
    if nf == 9: taruh(W1[:int(.35*SR)], a-.03, -5, n); taruh(buk(), a+.27, -3); taruh(klik(), a+.28, -9)
    else: taruh(setrum(), a, 0, n); taruh(klik(), a+.44, -7)
ko = T['kode']; taruh(W3, ko, 0, 'pop-up kode')
for a, *_ in V.SOROT: taruh(plop(.2), ko+a+.05, 0, 'sorot kode')
u = ko+V.UNGGAH; taruh(klik(), u, 2, 'klik unggah')
for i in range(8): taruh(bip(560+70*i, .07, .06), u+.55+i*.175, 0, 'unggah' if not i else '')
taruh(ting(), u+1.98, 0, 'selesai'); taruh(W2, u+2.35, 0, 'pop-up tutup'); taruh(ting(.1), u+2.6, 0, 'alat siap')
for w, x, g in (('kuning', S['mobil'], 0), ('merah', S['ngebut'], 0)):
    lintas(w, x, g, tm(w)); taruh(bip(1047), MO[w]+V.F_S1[w]/V.FPS, 0, 'sensor 1 '+w); taruh(bip(1397), MO[w]+V.F_S2[w]/V.FPS, 0, 'sensor 2 '+w)
taruh(ting(), MO['kuning']+V.F_S2['kuning']/V.FPS+.18, 0, 'NORMAL'); p = MO['merah']+FT; taruh(S['jepret'], p, 1, 'jepret'); taruh(alarm(), p+.2, 0, 'NGEBUT'); taruh(W1, C['foto']-.2, 0, 'HP muncul'); taruh(plop(), C['hp']+1.0, 0, 'pelat'); taruh(W2, T['rumus']-.35, 0, 'HP hilang')
taruh(W3, T['rumus']-.1, 0, 'papan rumus')
for n in ('rumusnya', 'jarak', 'waktunya', 'hasil', 'kali'): taruh(plop(.22, 800+60*len(n)), C[n]-.06, 0, n)
a = V.kapan('jadi', C['kali']); taruh(ting(.15), a, 0, '60 km/jam'); taruh(buk(), a, -3)
taruh(plop(.16), C['jalan0']-.05, 0, 'balon'); taruh(W3, T['tutup']-.1, 0, 'penutup'); taruh(plop(), C['tutup:follow']-.05, 0, 'tombol follow'); a = C['tutup:Fisika']+.42; taruh(klik(), a, 3, 'ketuk follow'); taruh(ting(.15), a+.05, 0, 'mengikuti')
fx = .6*np.tanh(fx*db(-4.5*dk)[:, None]/.6); mix = st(vo)+musik+fx
assert np.abs(fx[int((T['ayat']+DP+.5)*SR):int((C['jalan0']+DP-.1)*SR)]).max() < 1e-3, 'ada efek di adegan ayat/hadis'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', OUT], input=mix.astype(np.float32).tobytes(), check=True)
print('puncak', round(float(np.abs(mix).max()), 2), 'efek', len(LOG)); print([x for x in sorted(LOG) if x[1]])
