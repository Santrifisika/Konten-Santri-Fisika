"""Buat daftar gerak maskot (15 gambar per detik, berulang). pakai: gerak_maskot.py FOLDER -> kecil.json (di jalan), besar.json (rumus + ayat + penutup)"""
import json, math, sys
MULUT = [0, 2, 3, 1, 0, 1, 4, 2, 1, 0, 3, 2, 1, 3, 0, 0, 2, 4, 3, 1, 0, 2, 1, 3, 2, 0, 1, 4, 2, 0]
s = lambda i, L, n=1, p=0: math.sin(2*math.pi*(i/L*n+p)); kedip = lambda i, at: {at: .7, at+1: 1, at+2: .4}.get(i, 0)
def kecil():
    K = []; L = 40
    for i in range(L): K.append(dict(n=f'jalan_{i:02d}', m=MULUT[(i*7) % 30], k=kedip(i, 22), kp=[2*s(i, L, 3), 9+3*s(i, L, 2), 2*s(i, L)], a=['jelas', 'tunjuk', 0, 'tunjuk'], ck=.5+.5*s(i, L, 2), w=[6*s(i, L, 3), 5*s(i, L, 2)], b=[s(i, L), 2*s(i, L)], al=.25+.25*s(i, L, 2)))
    for i in range(L): K.append(dict(n=f'bawah_{i:02d}', m=MULUT[(i*11+3) % 30], k=kedip(i, 12), kp=[5+2*s(i, L, 3), 7+3*s(i, L, 2), 2*s(i, L)], a=['jelas', 'bawah', 0, 'bawah'], ck=.5+.5*s(i, L, 2, .3), w=[6*s(i, L, 3), 5*s(i, L, 2)], b=[s(i, L), 2*s(i, L)], al=.2+.2*s(i, L, 2)))
    for i in range(30): K.append(dict(n=f'santai_{i:02d}', m=0, k=kedip(i, 14), kp=[s(i, 30), 12+2*s(i, 30), 1.5*s(i, 30)], a=['santai', 'santai', 0, 'santai'], b=[.8*s(i, 30), 0], g=[0, 8]))
    return K
def besar():
    Z = []; L = 60
    for i in range(L): Z.append(dict(n=f'rumus_{i:02d}', m=MULUT[(i*7+2) % 30], k=max(kedip(i, 18), kedip(i, 47)), kp=[-2+2*s(i, L, 4), 5+5*s(i, L, 2), 2.5*s(i, L)], a=['jelas', 'atas', 0, 'atas'], ck=.75+.25*s(i, L, 3), w=[7*s(i, L, 4), 5*s(i, L, 3)], b=[1.2*s(i, L), 2*s(i, L, 2)], al=.3+.3*s(i, L, 3), g=[-4, 6]))
    for i in range(24): Z.append(dict(n=f'sapa_{i:02d}', m=[2, 3, 3, 2][i % 4] if i < 14 else 2, k=kedip(i, 10), kp=[s(i, 24), 2*s(i, 24), 4*s(i, 24)], a=['sapa', 'santai', 0, 'santai'], e=15*s(i, 24, 2), kx=-10, b=[s(i, 24), 0], al=.4))
    L = 40
    for i in range(L): Z.append(dict(n=f'adab_{i:02d}', m=0, k=kedip(i, 24), kp=[3+1.6*s(i, L, 2), 5+2.5*s(i, L), 1.5*s(i, L, 1, .25)], a=['jelas', 'santai', 0, 'santai'], ck=.78+.10*s(i, L, 1), w=[3*s(i, L, 2), 0], b=[.7*s(i, L), 1.2*s(i, L)], al=.12+.1*s(i, L), g=[0, 4]))   # ayat + hadis: tenang
    return Z
if __name__ == '__main__':
    for n, f in (('kecil', kecil), ('besar', besar)): json.dump(f(), open(f'{sys.argv[1]}/{n}.json', 'w'))
