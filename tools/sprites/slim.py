# What the two slim fighters share: a lean body out of the same body data as Talus, arms and hands built in every pose, and cloth that is simulated
from geo import *; from rig import *; from scipy.spatial import cKDTree; from types import SimpleNamespace as NS
from arms import su,cone,box,ell,mesh,perp
HEADB=['head','jaw','levator','oculi','orbicularis','oris','risorius','special','temporalis','tongue','eye']
R=BA['regions']; FM=BA['faceVerts'].reshape(-1,4); FR=R[FM[:,0]]; W=weights()
bsum=lambda w,*k:w[:,[i for i,b in enumerate(BONES) if b['name'].startswith(k)]].sum(1)
def make(M,head=1.):
    p=body(M); J=joints(p); hw=bsum(W,*HEADB); hw=np.where((R==0)|(R==1),hw,0); hw=np.where((R==255)&(p[:,1]>J['head'][0][1]),1,hw); p=p+(p-J['head'][0])*(head-1)*hw[:,None]; J=joints(p); g=z(p)[:,2][R<20].min()
    def Z(q): q=z(q).copy(); q[...,2]-=g; return q
    B=Z(p); b=NS(p=p,Z=Z,B=B,N=normals(B,faces(FR<20)),J={k:(Z(a),Z(c)) for k,(a,c) in J.items()},OUT=[],cloth=[]); b.rig=Rig(b.J); b.tree=None
    def add(*a,**k): o=G(*a,**k); b.OUT.append(o); return o
    b.add=add; return b
def near(b,q):          # which bones a point follows: those of the nearest skin of his trunk and legs
    if b.tree is None: b.ids=np.where((R<20)&(bsum(W,'upperarm','lowerarm','wrist','finger','metacarpal')<.2))[0]; b.tree=cKDTree(b.B[b.ids])
    return W[b.ids][b.tree.query(np.asarray(q))[1]]
def sculpt(b,k=1.):     # the finely modelled body: what lies over the plain one is made k times as strong
    mm,ma=pack('proxies/body_male_muscle_13290.pack'); q,F,w,a,m=proxy('body_male_muscle_13290',b.p); r=ma['refs'].reshape(-1,3); u=ma['weights'].reshape(-1,3); flat=b.Z((b.p[r]*u[...,None]).sum(1)); q=b.Z(q); d=q-flat; d-=np.median(d,0); return flat+d*k,F,w
def noise(q,s,seed=0):
    r=np.random.default_rng(seed); o=0
    for k in range(9): d=r.normal(size=3); d/=np.linalg.norm(d); o=o+np.sin(q@d*s*(1+k*.23)+r.uniform(0,6.28))
    return o/4.5
def sdf(b,fn,pts,pad,st,bone,name,col,zone,**k): v,f=mesh(fn,np.asarray(pts,float),pad,st); c=col(v) if callable(col) else col; return b.add(name,v,f,bw(bone,len(v)) if isinstance(bone,str) else bone(v),c,zone,**k)
def boxm(c,s,R_=np.eye(3)): return np.array([np.asarray(c)+R_@(np.array(s)*[i,j,k]) for i in(-1,1) for j in(-1,1) for k in(-1,1)]),[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
def lbs2(v,w,A): return np.einsum('ij,jab,ib->ia',w,A,np.c_[v,np.ones(len(v))])
def hand(Wr,w,F,twist=60,side=None,top=None,blade=None,open_=0,claw=0):
    if blade is not None: tdir=nv(blade); h=w-tdir*(w@tdir); w=nv(h) if np.linalg.norm(h)>.15 else perp([0,0,1],tdir); back=np.cross(tdir,w); back*=1 if back@side>-.2 else 1
    else: out=np.cross(w,top); sg=np.sign(out@side) or 1; out*=sg; a=twist*D*sg; tdir=np.cos(a)*top-np.sin(a)*out; back=np.cos(a)*out+np.sin(a)*top
    if blade is not None and back@side<0: back=-back
    at=lambda x,y,z_:Wr+w*(x-.05)*F+back*y*F+tdir*z_*F; P_=[]; st=.0045
    palm=lambda P:su(su(box(P,at(.42,.02,0),(w,back,tdir),np.array([.42,.17,.40])*F,.13*F),cone(P,Wr-w*.03,at(.25,0,0),.24*F,.22*F),.03),ell(P,at(.30,-.12,.32),(w,back,tdir),np.array([.27,.15,.16])*F),.015); P_.append(('hand',*mesh(palm,np.array([Wr,at(.85,.25,.45),at(.85,-.25,-.45)]),.03,st)))
    for i,q in enumerate((.32,.11,-.11,-.31)):
        r=(.115,.12,.115,.10)[i]*F; l=(.95,1.06,.98,.78)[i]
        if open_: c=[at(.78,.04,q),at(.78+.50*l,.10-.05*open_,q*1.35),at(.78+(.92 if not claw else 1.0)*l,-.20-.1*claw,q*1.55)]
        else: c=[at(.80,.10,q),at(.90,-.32,q*.97),at(.45,-.34,q*.95)]
        P_.append((f'finger{i}',*mesh(lambda P,c=c,r=r:su(cone(P,c[0],c[1],r*1.08,r),cone(P,c[1],c[2],r,r*(.72 if not(claw and open_) else .16)),.006),np.array(c),r*1.5,st*.8)))
    t=[at(.12,-.04,.38),at(.46,-.12,.68),at(.80,-.18,.76)] if open_ else [at(.16,-.08,.42),at(.52,-.36,.44),at(.72,-.46,.10)]; r=.12*F
    P_.append(('thumb',*mesh(lambda P:su(cone(P,t[0],t[1],r*1.15,r),cone(P,t[1],t[2],r,r*(.75 if not(claw and open_) else .16)),.006),np.array(t),r*1.5,st*.8))); return P_,(w,back,tdir),at
def arm(S,E,Wr,side,bend0,twist=60,F=.125,k=1.,**h):      # lean, but with a shoulder, a biceps and a forearm that narrows to the wrist
    u=nv(E-S); w=nv(Wr-E); Lu=np.linalg.norm(E-S); Lf=np.linalg.norm(Wr-E); bend=np.arccos(np.clip(u@w,-1,1)); b=perp(w,u) if bend>.12 else perp(bend0,u); lat=perp(side,u); top=perp(-u,w) if bend>.12 else b; c=np.cross(u,b); fl=np.clip(bend/1.8,0,1)
    def limb(P):
        d=su(cone(P,S,E,.046*k,.036*k),cone(P,E,Wr,.037*k,.026*k),.02); d=su(d,ell(P,S+u*.04+lat*.012,(u,lat,np.cross(u,lat)),np.array([.095,.062,.066])*k),.018)
        d=su(d,ell(P,S+u*.56*Lu+b*.018*k,(u,b,c),np.array([.10,.041+.010*fl,.044])*k),.012); d=su(d,ell(P,S+u*.52*Lu-b*.020*k,(u,b,c),np.array([.115,.042,.046])*k),.012)
        return su(d,ell(P,E+w*.27*Lf+top*.008*k,(w,top,np.cross(w,top)),np.array([.115,.045,.047])*k),.014)
    P_,ax,at=hand(Wr,w,F,twist,side,top,**h); return [('arm',*mesh(limb,np.array([S,E,Wr]),.09*k,.0055))]+P_,ax,at,(u,w,top,lat)
def cuff(a,w,pr,n=18,up=(0,0,1),flat=1.): pts=np.array([a+w*h for h,_ in pr]); return tube(pts,[r for _,r in pr],n,flat,up,cap=False)     # a sleeve, a gauntlet: rings along a bone
class Cloth:            # rows hang from the first `pin` rows. caps(A) gives what it may not pass through
    def __init__(s,b,rest,w,pin,caps,close=False,stiff=.25,floor=.02,grav=9.8):
        s.R,s.C=rest.shape[:2]; s.rest=rest.reshape(-1,3); s.w=w; s.np=pin*s.C; s.caps=caps; s.floor=floor; s.g=grav; Rn,Cn=s.R,s.C; I=np.arange(Rn*Cn).reshape(Rn,Cn); E=[]
        def ad(a,b_,k): E.append(np.c_[a.ravel(),b_.ravel(),np.full(a.size,k)])
        ad(I[:,:-1],I[:,1:],1.); ad(I[:-1],I[1:],1.); ad(I[:-1,:-1],I[1:,1:],.5); ad(I[1:,:-1],I[:-1,1:],.5)
        if Cn>2: ad(I[:,:-2],I[:,2:],.12)
        ad(I[:-2],I[2:],stiff)
        if close: ad(I[:,-1:],I[:,:1],1.); ad(I[:-1,-1:],I[1:,:1],.5); ad(I[1:,-1:],I[:-1,:1],.5)
        E=np.vstack(E); s.i,s.j,s.k=E[:,0].astype(int),E[:,1].astype(int),E[:,2]; s.L=np.linalg.norm(s.rest[s.i]-s.rest[s.j],axis=1); s.deg=np.bincount(np.r_[s.i,s.j],minlength=Rn*Cn); s.m=np.ones(Rn*Cn); s.m[:s.np]=0
        s.f=[(int(I[r,c]),int(I[r+1,c]),int(I[r+1,(c+1)%Cn]),int(I[r,(c+1)%Cn])) for r in range(Rn-1) for c in range(Cn if close else Cn-1)]; s.row=np.arange(Rn).repeat(Cn); s.col=np.tile(np.arange(Cn),Rn)
    def start(s,A): s.x=lbs2(s.rest,s.w,A); s.v=np.zeros_like(s.x); s.A=A
    def step(s,A,dt,wind,t=0,sub=8,drag=3.2):
        A0=s.A; h=dt/sub; wind=np.asarray(wind,float)
        for k in range(sub):
            B_=A0+(A-A0)*((k+1)/sub); caps=s.caps(B_); gust=1+.45*np.sin(t*9+s.col*.55+s.row*.3); s.v+=h*np.array([0,0,-s.g]); s.v+=(wind*gust[:,None]-s.v)*(1-np.exp(-h*drag)); y=s.x+h*s.v; y[:s.np]=lbs2(s.rest[:s.np],s.w[:s.np],B_); w0,w1=s.m[s.i],s.m[s.j]
            for it in range(14):
                d=y[s.j]-y[s.i]; l=np.linalg.norm(d,axis=1)+1e-9; c=(s.k*(l-s.L)/l/np.maximum(w0+w1,1e-9))[:,None]*d
                for a in range(3): y[:,a]+=(np.bincount(s.i,c[:,a]*w0,len(y))-np.bincount(s.j,c[:,a]*w1,len(y)))/s.deg*2.2
                if it%4==3:
                    for a,b,r0,r1 in caps:
                        d=b-a; q=np.clip(((y-a)@d)/(d@d+1e-9),0,1); v=y-a-q[:,None]*d; l=np.linalg.norm(v,axis=1)+1e-9; r=r0+(r1-r0)*q+.01; m=(l<r)&(s.m>0); y[m]+=v[m]/l[m,None]*(r-l)[m,None]
                    y[:,2]=np.maximum(y[:,2],s.floor)
            s.v=(y-s.x)/h*.995; sp=np.linalg.norm(s.v,axis=1,keepdims=True); s.v*=np.minimum(1,9/(sp+1e-9)); s.x=y
        s.A=A
def legcaps(b,A,r=(.095,.075,.07,.06),hip=.13):
    P=lambda n,e=0:A[BI[n]]@np.r_[b.J[n][e],1]; o=[]
    for S in 'LR': o+=[(P(f'upperleg01.{S}'),P(f'lowerleg01.{S}'),r[0],r[1]),(P(f'lowerleg01.{S}'),P(f'foot.{S}'),r[2],r[3])]
    return o+[(P('upperleg01.L'),P('upperleg01.R'),hip,hip)]
def trunk(b,A,r=(.12,.135,.10)): P=lambda n,e=0:A[BI[n]]@np.r_[b.J[n][e],1]; return [(P('spine05'),P('spine02'),r[0],r[1]),(P('spine02'),P('neck01'),r[1],r[2]),(P('upperarm01.L'),P('upperarm01.R'),.075,.075)]
def plate(b,q,F,w,pred,push,col,zone,name='plate',thick=.008,sub=1):      # armour: a part of the body lifted off it
    cen=np.array([q[list(g)].mean(0) for g in F]); N=normals(q,F); v,f,wv,ids=used(q,F,w,list(pred(cen,w)))
    for l in loops(f):          # its edge drawn in one clean line
        for k in range(5): v[l]=v[l]*.5+(np.roll(v[l],1,0)+np.roll(v[l],-1,0))*.25
    return b.add(name,v+N[ids]*push,f,wv,col(v) if callable(col) else col,zone,thick=thick,sub=sub)
def macro(muscle=.5,tall=.5,legs=.8,**k):
    M={'macrodetails/caucasian-male-young':1.,'macrodetails/universal-male-young-maxmuscle-averageweight':muscle,'macrodetails/universal-male-young-averagemuscle-averageweight':1-muscle,'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions':.8,'macrodetails/height/male-young-averagemuscle-averageweight-maxheight':tall,'torso/torso-vshape-incr':.7,'stomach/stomach-tone-incr':.6,'hip/hip-scale-horiz-decr':.4,'torso/torso-scale-vert-decr':.25}
    for s in 'lr':
        for n in('upperleg-scale-vert-incr','lowerleg-scale-vert-incr'): M[f'armslegs/{s}-{n}']=legs
    M.update(k); return {n:v for n,v in M.items() if n in TM['targets']}
