import numpy as np
from talus import *; from rig import *; import arms
RG=Rig(JZ); n_=len(coat.hem); R_=coat.rows+1; N_=n_*R_
rest=np.vstack([coat.v[coat.hem],coat.v[coat.n0:]]).copy()
idx=lambda r,c:r*n_+c
E_=[]
def ad(a,b,k): E_.append((a,b,k))
for r in range(R_):
    for c in range(n_):
        if c+1<n_ : ad(idx(r,c),idx(r,c+1),1.)
        if r+1<R_: ad(idx(r,c),idx(r+1,c),1.)
        if r+1<R_ and c+1<n_: ad(idx(r,c),idx(r+1,c+1),.5); ad(idx(r+1,c),idx(r,c+1),.5)
        if c+2<n_: ad(idx(r,c),idx(r,c+2),.10)
        if r+2<R_: ad(idx(r,c),idx(r+2,c),.25)
E_=np.array(E_); I0=E_[:,0].astype(int); I1=E_[:,1].astype(int); K_=E_[:,2]; L_=np.linalg.norm(rest[I0]-rest[I1],axis=1); deg=np.bincount(np.r_[I0,I1],minlength=N_)
invm=np.ones(N_); invm[:n_]=0; H=np.arange(R_)/(R_-1)
def capsules(A):
    P=lambda b,e=0:(A[BI[b]]@np.r_[JZ[b][e],1]); o=[]
    for S in 'LR':
        o+=[(P(f'upperleg01.{S}'),P(f'lowerleg01.{S}'),.165,.125),(P(f'lowerleg01.{S}'),P(f'foot.{S}'),.135,.14)]
    a=P('upperleg01.L');b=P('upperleg01.R'); o.append((a,b,.205,.205)); return o
def collide(x,caps):
    for a,b,r0,r1 in caps:
        d=b-a; t=np.clip(((x-a)@d)/(d@d),0,1); c=a+t[:,None]*d; v=x-c; l=np.linalg.norm(v,axis=1); r=r0+(r1-r0)*t+.012; m=(l<r)&(invm>0); x[m]=c[m]+v[m]/l[m,None]*r[m,None]
    x[:,2]=np.maximum(x[:,2],.03); return x
class Sim:
    def __init__(s,A): s.x=s.pin(A,np.vstack([lbs2(rest,coat.w[np.r_[coat.hem,coat.n0:len(coat.v)]],A)])); s.v=np.zeros_like(s.x); s.A=A
    def pin(s,A,x): x[:n_]=lbs2(rest[:n_],coat.w[coat.hem],A); return x
    def step(s,A,dt,wind=(0,0,0),sub=10,t=0,g=9.8,drag=3.2):
        A0=s.A; h=dt/sub; wind=np.asarray(wind,float)
        for k in range(sub):
            B_=A0+(A-A0)*((k+1)/sub); caps=capsules(B_); gust=1+.45*np.sin(t*9+np.arange(N_)%n_*.55+H.repeat(n_)*4)
            s.v+=h*np.array([0,0,-g]); s.v+=(wind*gust[:,None]-s.v)*(1-np.exp(-h*drag)); y=s.x+h*s.v; s.pin(B_,y)
            for it in range(14):
                d=y[I1]-y[I0]; l=np.linalg.norm(d,axis=1)+1e-9; w0,w1=invm[I0],invm[I1]; c=(K_*(l-L_)/l/np.maximum(w0+w1,1e-9))[:,None]*d; q=np.zeros_like(y)
                for a in range(3): q[:,a]=np.bincount(I0,c[:,a]*w0,N_)-np.bincount(I1,c[:,a]*w1,N_)
                y+=q/deg[:,None]*2.2; 
                if it%4==3: collide(y,caps)
            s.v=(y-s.x)/h*.995; sp=np.linalg.norm(s.v,axis=1,keepdims=True); s.v*=np.minimum(1,9/(sp+1e-9)); s.x=y
        s.A=A; return s.x
def lbs2(v,w,A): return np.einsum('ij,jab,ib->ia',w,A,np.c_[v,np.ones(len(v))])
def figure(A,cl=None,p=None):
    o=[]; p=p or {}; at=lambda b,e=0:A[BI[b]]@np.r_[JZ[b][e],1]; mid=at('spine02')
    for S in 'LR':
        a,b,c=(at(f'{n}.{S}') for n in('upperarm01','lowerarm01','wrist')); L,ax=arms.arm(a,b,c,a-mid,np.array(p.get('el'+S,(0,-1,.3)),float),p.get('ro'+S,60),fist=.27*p.get('big'+S,1),open_=p.get('op'+S,0)); kn=c+ax[0]*.21+ax[1]*.07
        for nm,v,f in L:
            h=np.exp(-(np.linalg.norm(v-b,axis=1)/.07)**2)*.45+(.5*np.exp(-(np.linalg.norm(v-(v@ax[2]-kn@ax[2])[:,None]*ax[2]-kn,axis=1)/.05)**2) if nm!='arm' else 0); o.append((nm,v,f,C['skin']*(1-h[:,None])+C['skin2']*h[:,None],1,0,0,True))
    for g in OUT:
        x=lbs(g,A)
        if g is coat:
            if cl is not None: x[coat.n0:]=cl[n_:]
            cx=x
        o.append((g.name,x,g.f,g.col,g.zone,g.sub,g.thick,g.smooth))
    return o+[(nm,v,f,c,z_,0,0,True) for nm,v,f,c,z_ in trim(cx)]
