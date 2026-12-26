import bpy,numpy as np,math
from pk import *
BM,BA=pack('base.pack'); TM,TA=pack('targets.pack')
P0=BA['positions'].reshape(-1,3); BONES=BM['bones']; BI={b['name']:i for i,b in enumerate(BONES)}
def cum(lo,hi): return np.cumsum((lo.astype(int)|(hi.astype(int)<<8)))&65535
def target(n):
    o,c,s=TM['targets'][n]; i=np.cumsum(TA['idx'][o:o+c].astype(int))&65535
    d=np.stack([cum(TA[a+'lo'][o:o+c],TA[a+'hi'][o:o+c]) for a in 'xyz'],1); d=np.where(d>32767,d-65536,d)*s
    return i,d
def body(mix):
    p=P0.astype(float).copy()
    for n,w in mix.items(): i,d=target(n); np.add.at(p,i,d*w)
    return p
def z(p): p=np.asarray(p,float); return np.stack([p[...,0],-p[...,2],p[...,1]],-1)*.1   # to Blender's axes, metres
def faces(mask=None):
    f=BA['faceVerts'].reshape(-1,4); return [tuple(dict.fromkeys(map(int,q))) for k,q in enumerate(f) if mask is None or mask[k]]
def proxy(f,p):
    m,a=pack('proxies/'+f+'.pack'); r=a['refs'].reshape(-1,3); w=a['weights'].reshape(-1,3); o=a['offsets'].reshape(-1,3)
    s=[abs(p[u][ax]-p[v][ax])/d for ax,(u,v,d) in enumerate(m['scale'])]; q=(p[r]*w[...,None]).sum(1)+o*np.array(s)
    n=a['faceSizes']; fv=a['faceVerts']; F=[]; k=0; st=4 if len(fv)==4*len(n) else 0
    for c in map(int,n): F.append(tuple(map(int,fv[k:k+c]))); k+=st or c
    W=weights(); PW=np.zeros((len(q),len(BONES)))
    for j in range(3): PW+=W[r[:,j]]*w[:,j,None]
    PW=np.clip(PW,0,None); bad=PW.sum(1)<.9
    if bad.any():          # what hangs on MakeHuman's helper points, which no bone moves: take after the nearest skin
        i=np.where(BA['regions']<20)[0]; b=p[i]; Q=q[bad]; from scipy.spatial import cKDTree; d,near=cKDTree(b).query(Q,6); k=1/(d*d+1e-3); k/=k.sum(1,keepdims=True); PW[bad]=(W[i][near]*k[...,None]).sum(1)
    return q,F,PW/PW.sum(1,keepdims=True),a,m
_W=None
def weights():
    global _W
    if _W is None:
        o=BA['wOff'];_W=np.zeros((len(P0),len(BONES)))
        v=np.repeat(np.arange(len(P0)),np.diff(o)); np.add.at(_W,(v,BA['wBone']),BA['wVal'])
    return _W
def joints(p): return {b['name']:(p[BM['joints'][b['head']]].mean(0),p[BM['joints'][b['tail']]].mean(0)) for b in BONES}
