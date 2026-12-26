# The fighter himself for the game, not pictures of him: a skinned model, his bones and every pose. export.py <where to>
from cloth import *; import poses,json,sys,arms
from arms import su,cone,ell,mesh,box
# ── bones that move by themselves; every other one goes with the nearest of these above it
def keep(n): return n[:4] in('root','spin','neck','head') or n.startswith(('clavicle','upperarm01','upperleg01','lowerleg01','foot','toe1-1'))
kept=[]; to={}
for i in RG.order:
    n=BONES[i]['name']; p=RG.par[i]
    if p<0 or keep(n): to[i]=len(kept); kept.append(i)
    else: to[i]=to[p]
for i in RG.order:          # the small toes go with the big one
    n=BONES[i]['name']
    if n.startswith('toe') and not n.startswith('toe1-1'): to[i]=to[BI['toe1-1.'+n[-1]]]
par=[-1 if RG.par[i]<0 else to[RG.par[i]] for i in kept]; NB=len(kept); print('bones',NB,[BONES[i]['name'] for i in kept])
EX=[f'{k}.{S}' for S in 'LR' for k in('cap','upper','fore','fist','open')]; XI={n:NB+i for i,n in enumerate(EX)}; WORLD=NB+len(EX)          # the cloth is already where it belongs
V=[];N_v=[];Cc=[];BIx=[];BW=[];ZI=[];F=[]; ntot=0; parts={}
def srgb(c): return np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,1)**(1/2.4)-.055)
def put(name,v,f,col,zone,ident,w=None,bone=None):
    global ntot
    v=np.asarray(v,float); col=np.tile(col,(len(v),1)) if np.ndim(col)==1 else np.asarray(col); n=normals(v,f); m=len(v)
    if bone is not None: ix=np.zeros((m,4),int); ix[:,0]=bone; ww=np.zeros((m,4)); ww[:,0]=1
    else:
        W2=np.zeros((m,NB)); 
        for i in range(w.shape[1]): W2[:,to[i]]+=w[:,i]
        ix=np.argsort(-W2,1)[:,:4]; ww=np.take_along_axis(W2,ix,1); ww/=ww.sum(1,keepdims=True)
    q=np.round(ww*255).astype(int); q[:,0]+=255-q.sum(1); V.append(v);N_v.append(n);Cc.append(srgb(col));BIx.append(ix);BW.append(q);ZI.append(np.tile([zone,ident],(m,1))); s=len(F)
    for g in f:
        for k in range(1,len(g)-1): F.append((g[0]+ntot,g[k]+ntot,g[k+1]+ntot))
    parts[name]=(ntot,m,s*3,(len(F)-s)*3); ntot+=m
def idn(i): return (i*7)%31
# ── all that hangs on his bones
I=10
for g in OUT:
    if g is coat: k=np.array([max(q)<coat.n0 for q in g.f]); put('coat',g.v[:coat.n0],[q for q,a in zip(g.f,k) if a],g.col[:coat.n0],3,idn(I),w=g.w[:coat.n0])
    else: put(g.name+str(I),g.v,g.f,g.col,g.zone,idn(I),w=g.w)
    I+=1
# ── the arms, muscle by muscle, each lying along its own bone: x along it, y the way it bends, z out
X,Y,Z_=np.eye(3); O=np.zeros(3); Lu=np.linalg.norm(JZ['lowerarm01.L'][0]-JZ['upperarm01.L'][0]); Lf=np.linalg.norm(JZ['wrist.L'][0]-JZ['lowerarm01.L'][0]); ax=(X,Y,Z_); ar=lambda *a:np.array(a); fl=.55; H=C['skin2']
def cap(P): return su(ell(P,X*.085+Y*.045,ax,ar(.215,.140,.150)),ell(P,X*.05+Y*.02-Z_*.06,ax,ar(.18,.12,.10)),.02)
def upper(P):
    d=su(cone(P,O,X*Lu,.105,.08),np.linalg.norm(P-X*Lu,axis=1)-.083,.01); tri=su(ell(P,X*.47*Lu-Y*.066+Z_*.02,ax,ar(.20,.10,.095)),ell(P,X*.50*Lu-Y*.062-Z_*.03,ax,ar(.17,.095,.09)),.012); d=su(d,tri,.03); return su(d,ell(P,X*(.60-.04*fl)*Lu+Y*(.062+.02*fl),ax,ar(.165-.02*fl,.098+.018*fl,.105)),.016)
def fore(P):
    d=su(cone(P,O,X*(Lf+.02),.085,.068),np.linalg.norm(P,axis=1)-.080,.01); br=ell(P,X*.23*Lf+Y*.045+Z_*.028,ax,ar(.2,.088,.088)); ext=ell(P,X*.30*Lf-Y*.028+Z_*.05,ax,ar(.185,.085,.075)); f2=ell(P,X*.27*Lf-Y*.03-Z_*.045,ax,ar(.18,.09,.085)); return su(d,su(su(br,ext,.014),f2,.018),.022)
SK_=C['skin']; spot=lambda v,c,r,k:np.exp(-(np.linalg.norm(v-c,axis=1)/r)**2)[:,None]*k; st=.017
A_=[('cap',cap,[X*-.13-Y*.1-Z_*.15,X*.3+Y*.19+Z_*.15]),('upper',upper,[-X*.1-Y*.17-Z_*.13,X*(Lu+.09)+Y*.19+Z_*.13]),('fore',fore,[-X*.09-Y*.13-Z_*.14,X*(Lf+.09)+Y*.14+Z_*.13])]
G_={}
for n,fn,b in A_:
    v,f=mesh(fn,np.array(b),.02,st); h=spot(v,X*Lu if n=='upper' else O,.07,.45) if n!='cap' else np.zeros((len(v),1)); G_[n]=[(v,f,SK_*(1-h)+H*h)]
for nm,op in(('fist',0),('open',1)):          # the hands as arms.py builds them, for a forearm along x with the back of the hand up y
    keepst=arms.mesh; arms.mesh=lambda fn,pts,pad,s:keepst(fn,pts,pad,.0155 if s>.0062 else .0125); L,axh=arms.arm(np.array([-Lf,-Lu,0.]),np.array([-Lf,0,0.]),O,Z_,Y,0,fist=.27,open_=op); arms.mesh=keepst; Mh=np.stack(axh,1); print(nm,np.round(Mh,2).tolist()); G_[nm]=[]
    kn=np.array([.21,.07,0])
    for n,v,f in L[1:]: v=v@Mh; h=.5*np.exp(-(np.linalg.norm((v-kn)[:,:2],axis=1)/.05)**2)[:,None]; G_[nm].append((v,f,SK_*(1-h)+H*h))
for s in 'LR':
    for n,l in G_.items():
        for j,(v,f,c) in enumerate(l): put(f'{n}.{s}.{j}' if len(l)>1 else f'{n}.{s}',v,f,c,1,idn({'cap':0,'upper':0,'fore':0}.get(n,1+j)),bone=XI[f'{n}.{s}'])
# ── what is worked out from the cloth in every frame: the skirt of the coat, and the facing and buttons where they hang below his belt
cx=coat.v.copy(); T=trim(cx); full=np.vstack([coat.v[coat.hem],coat.v[coat.n0:]]); Rn,Cn=coat.rows+1,len(coat.hem); idx=np.arange(Rn*Cn).reshape(Rn,Cn); qs=[(int(idx[r,c]),int(idx[r+1,c]),int(idx[r+1,c+1]),int(idx[r,c+1])) for r in range(Rn-1) for c in range(Cn-1)]
if np.sum(normals(full,qs)*(full-[0,0,1.])*[1,1,0])<0: qs=[q[::-1] for q in qs]
put('skirt',full,qs,coat.col[0],3,idn([g is coat for g in OUT].index(True)+10),bone=WORLD)
from scipy.spatial import cKDTree; grid=cKDTree(full); allc=cKDTree(coat.v[:coat.n0]); ride=[]; Nf=normals(full,qs)
for k,(nm,v,f,c,z_) in enumerate(T):
    low=v[:,2]<full[:Cn,2].mean()+.02 if nm=='facing' else np.full(len(v),v[:,2].mean()<full[:Cn,2].mean()+.02); d,i=grid.query(v); _,j=allc.query(v); a=ntot; put(f'{nm}{k}',v,f,c,z_,idn(60+(k if nm=='facing' else 0)),w=coat.w[j])
    for m in np.where(low)[0]:          # it rides on a corner of the cloth, at the same place seen from there
        r,cc=divmod(int(i[m]),Cn); q=idx[r,cc]; dn=full[idx[min(r+1,Rn-1),cc]]-full[idx[max(r-1,0),cc]]; n=Nf[q]; dn=dn-n*(dn@n); dn/=np.linalg.norm(dn); s=np.cross(n,dn); o=v[m]-full[q]; ride.append((a+int(m),int(q),*[round(float(x),4) for x in(o@n,o@dn,o@s)],*[round(float(x),3) for x in(N_v[-1][m]@n,N_v[-1][m]@dn,N_v[-1][m]@s)]))
        BIx[-1][m]=[WORLD,0,0,0]; BW[-1][m]=[255,0,0,0]
V=np.vstack(V);N_v=np.vstack(N_v);Cc=np.vstack(Cc);BIx=np.vstack(BIx);BW=np.vstack(BW);ZI=np.vstack(ZI); F=np.array(F,np.uint32); print('corners',len(V),'triangles',len(F))
buf=np.zeros(len(V),dtype=[('p','<i2',3),('z','<u2'),('n','i1',3),('i','u1'),('c','u1',4),('b','u1',4),('w','u1',4)]); buf['p']=np.round(V*8000); buf['z']=ZI[:,0]; buf['n']=np.round(N_v*127); buf['i']=ZI[:,1]; buf['c'][:,:3]=np.round(np.clip(Cc,0,1)*255); buf['b']=BIx; [buf['c'].__setitem__((slice(a,a+m),3),255) for k,(a,m,_,_) in parts.items() if k in('coat','skirt')]; buf['w']=BW
O_=sys.argv[1]; open(O_+'.bin','wb').write(buf.tobytes()+(F.astype('<u2') if len(V)<65536 else F).tobytes())
# ── bones and poses
P_=poses.__dict__; keys={}; base=dict(at=(0,0,0),hip=(0,0,0),spine=(0,0,0),neck=(0,0,0),look=(0,0,0),shL=(0,0),shR=(0,0),upL=0,upR=0,foL=0,foR=0,elL=(0,-1,.3),elR=(0,-1,.3),roL=60,roR=60,bigL=1,bigR=1,opL=0,opR=0,ftL=0,ftR=0,knL=(.35,-1,0),knR=(-.35,-1,0))
def flat(p):
    o=[]
    for k,d in base.items(): v=p.get(k,d); v=np.atleast_1d(np.asarray(v,float)); o+=[round(float(x),3) for x in v]
    return o
at=0
for k,d in base.items(): n=len(np.atleast_1d(np.asarray(P_['IDLE'].get(k,d)))); keys[k]=[at,n]; at+=n
assert not any('tw'+s in p for s in 'LR' for p in [P_['IDLE'],*P_['MOVES'].values()])
r4=[P_['R%d'%i] for i in(1,2,3,4)]; PO=dict(idle=[flat(P_['IDLE']),flat(P_['IDLE2'])],run=[flat(q) for q in r4+[P_['flip'](q) for q in r4]],punch=[flat(P_['P%d'%i]) for i in range(5)],moves={k:flat(v) for k,v in P_['MOVES'].items()})
J3=lambda n,e=0:[round(float(x),5) for x in JZ[n][e]]
json.dump(dict(verts=len(V),index=int(F.size),wide=len(V)>=65536,scale=8000,bones=[BONES[i]['name'] for i in kept],par=par,head=[J3(BONES[i]['name']) for i in kept],joints={n:J3(n) for n in('lowerarm01.L','lowerarm01.R','wrist.L','wrist.R','lowerleg01.L','lowerleg01.R','foot.L','foot.R')},extra=EX,world=WORLD,parts={k:v for k,v in parts.items() if k.startswith(('fist','open','skirt'))},cloth=dict(rows=Rn,cols=Cn,pins=[[[to_,round(float(x),3)] for to_,x in sorted({b:sum(coat.w[h][i] for i in range(len(BONES)) if to[i]==b) for b in set(to.values())}.items(),key=lambda q:-q[1])[:4]] for h in coat.hem]),ride=ride,keys=keys,poses=PO),open(O_+'.json','w'),separators=(',',':'))
# a check for the game's own sums: where some bones end up
chk={}
for n in('IDLE','R1','P2'): 
    p=P_[n]; A,_=RG.solve(p); chk[n]={BONES[i]['name']:np.round(A[i],4).tolist() for i in kept}
json.dump(chk,open('/tmp/s/rigchk.json','w'))
