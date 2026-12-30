"""Selaraskan tiap huruf naskah dengan rekaman narasi. pakai: selaras_huruf.py FOLDER_MODEL -> ../audio/huruf.json {rekaman: [[kata, [[huruf, awal, akhir, yakin]...]]...]}
Model: sherpa-onnx-omnilingual-asr-1600-languages-300M-ctc-int8 (model.int8.onnx + tokens.txt). Cukup dijalankan ulang kalau rekaman atau naskahnya berubah."""
import sys, json, re, subprocess, numpy as np, onnxruntime as ort
import os
D=os.path.dirname(os.path.abspath(__file__)); K=D+'/../'; MODEL=sys.argv[1]; sys.path.insert(0,D); import narasi as N
tok={}
for l in open(MODEL+'/tokens.txt',encoding='utf8'):
    q=l.rstrip('\n').rsplit(' ',1); tok[q[0] if q[0] else ' ']=int(q[1])
o=ort.SessionOptions(); o.intra_op_num_threads=4; M=ort.InferenceSession(MODEL+'/model.int8.onnx',o); print([(i.name,i.shape,i.type) for i in M.get_inputs()],len(tok),[k for k in list(tok)[:6]],tok.get('a'),tok.get(' '))
SR=16000
def muat(n): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{K}audio/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def logp(x):
    x=(x-x.mean())/(x.std()+1e-7); y=M.run(None,{M.get_inputs()[0].name:x[None].astype(np.float32)})[0][0]; y=y-y.max(1,keepdims=True); return y-np.log(np.exp(y).sum(1,keepdims=True))
UCAP={'esp':'e es pe','lcd':'el ce de','hp':'ha pe','wifi':'wai fai','upload':'aplod','breadboard':'bredbord','stepdown':'step daun','pinnya':'pinnya'}
def ucap(w): k=re.sub('[^a-z]','',w.lower()); return UCAP.get(k,k)
def selaras(x,kata):
    """kata: daftar -> tiap huruf (kata ke-, huruf, awal, akhir, yakin)"""
    L=logp(x); T=len(L); dt=len(x)/SR/T; bl=0; seq=[]; own=[]
    for i,w in enumerate(kata):
        if i: seq.append(tok[' ']); own.append((-1,' '))
        for c in ucap(w).replace(' ',''): seq.append(tok[c]); own.append((i,c))
    n=len(seq); ext=[bl]
    for s in seq: ext+=[s,bl]
    m=len(ext); D=np.full((T,m),-1e18); B=np.zeros((T,m),int); D[0,0]=L[0,ext[0]]; D[0,1]=L[0,ext[1]]; E=np.array(ext)
    for t in range(1,T):
        a=D[t-1]; b=np.r_[-1e18,a[:-1]]; c=np.r_[-1e18,-1e18,a[:-2]]; ok=np.array([j%2==1 and j>=2 and ext[j]!=ext[j-2] for j in range(m)]); c=np.where(ok,c,-1e18); q=np.stack([a,b,c]); k=q.argmax(0); D[t]=q.max(0)+L[t,E]; B[t]=k
    j=m-1 if D[-1,m-1]>D[-1,m-2] else m-2; P=[]
    for t in range(T-1,-1,-1): P.append(j); j-=B[t,j]
    P=P[::-1]; R=[]
    for i in range(n):
        f=[t for t in range(T) if P[t]==2*i+1]; R.append((*own[i],f[0]*dt,(f[-1]+1)*dt,float(np.exp(np.mean([L[t,seq[i]] for t in f])))))
    g=''.join(k for k,_ in __import__('itertools').groupby([int(v) for v in L.argmax(1)]) for k in [inv.get(k,'')] ); return [r for r in R if r[0]>=0],g
inv={v:k for k,v in tok.items() if v>0 and not k.startswith('<')}
if __name__=='__main__':
    x=muat('narasi-utama'); G=[];
    for u in N.UTAMA:
        if u[0][0]=='#': G.append([])
        else: G[-1].append(u)
    out={'narasi-utama':[]}
    def jalan(nm,x,a,b,W):
        R,g=selaras(x[int(a*SR):int(b*SR)],W); print(f'[{a:.1f}-{b:.1f}]',g)
        for i,w in enumerate(W): out[nm].append([w,[[c,round(a+s,3),round(a+e,3),round(p,2)] for k,c,s,e,p in R if k==i]])
    for g in G: jalan('narasi-utama',x,g[0][2]-.15,g[-1][3]+.3,[w for u in g for w in u[4].split() if w[0]!='>'])
    y=muat('narasi-ayat-hadis'); out['narasi-ayat-hadis']=[]; KA=N.KA; cut=[0,N.ix('Saat'),N.ix('Di'),N.ix('Jangan'),len(KA)]
    for i,j in zip(cut,cut[1:]): jalan('narasi-ayat-hadis',y,max(0,KA[i][1]-.15),min(len(y)/SR,KA[j-1][2]+.3),[k[0] for k in KA[i:j]])
    z=muat('narasi-buka'); out['narasi-buka']=[]; jalan('narasi-buka',z,0,min(len(z)/SR,N.KB[-1][2]+.3),[k[0] for k in N.KB]); json.dump(out,open(K+'audio/huruf.json','w'),ensure_ascii=False,separators=(',',':'))
    # tiap potongan harus memuat semua hurufnya sendiri dan tidak memuat huruf tetangga
    W=[w for w in out['narasi-utama']]; i=0; print('--- batas potongan')
    for g in G:
        for u in g:
            n=len([w for w in u[4].split() if w[0]!='>']); q=W[i:i+n]; i+=n; a,b=q[0][1][0][1],q[-1][1][-1][2]; nx=W[i][1][0][1] if i<len(W) else 1e9
            if a<u[2]-.0 or b>u[3]+.02 or nx<u[3]: print(u[0],'potongan',u[2],u[3],'| huruf',round(a,2),round(b,2),'| berikutnya mulai',round(nx,2))
