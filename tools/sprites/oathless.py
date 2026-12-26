# Oathless: white hair in a high tail, a wolf's lower jaw for a mask, a black coat with a hem of red and white teeth, a red scarf, one lacquered shoulder, and a very long sword
from slim import *
C={k:hexc(v) for k,v in dict(skin='#e6b698',skin2='#c98a72',coal='#2b2937',coal2='#1e1c28',slate='#454357',red='#d0283f',red2='#8d162b',red3='#f0535c',navy='#a01e33',hair='#ffffff',hair2='#dfe2f4',steel='#eef2ff',steel2='#a8b1d6',gold='#e0a83c',cream='#efe7de',ink='#14121c',eye='#ff3b4c',white='#ffffff').items()}
HALF=2.35; b=make(macro(.35,.45,.8,**{'neck/neck-scale-vert-incr':.3,'chin/chin-width-decr':.3,'nose/nose-scale-depth-incr':.2,'expression/units/caucasian/eyebrows-left-down':.8,'expression/units/caucasian/eyebrows-right-down':.8}),.98); J=b.J; add=b.add; B=b.B; rng=np.random.default_rng(4)
Fb=faces(FR<20); armw=bsum(W,'upperarm','lowerarm','wrist','finger','metacarpal','shoulder'); fr=R[[f[0] for f in Fb]]
# ── face and neck
cf=np.array([B[list(g)].mean(0) for g in Fb]); v,f,w_,ids=used(B,Fb,W,np.isin(fr,[0,1])|((fr==2)&((cf[:,2]>J['spine01'][0][2]+.08)|((cf[:,2]>1.40)&(cf[:,1]<-.03)&(np.abs(cf[:,0])<.11))))); add('skin',v,f,w_,C['skin'],1,sub=1)
hj=J['head'][0]; H0=np.array([0,hj[1]-.045,hj[2]+.115]); fm=B[R==0]; print('head',hj,fm.min(0),fm.max(0))
q,F,w,a,m=proxy('eyes_high-poly',b.p); q=b.Z(q); eyec=[q[q[:,0]*s>0].mean(0) for s in(1,-1)]; print('eyes',eyec)
face_y=lambda x,zz:(lambda d:fm[d<.014][:,1].min() if (d<.014).any() else fm[d.argmin(),1])(np.hypot(fm[:,0]-x,fm[:,2]-zz))
for s,e in zip((1,-1),eyec):          # big, narrow, drawn eyes, as in a cartoon
    def lay(P,off): return np.array([[x,face_y(x,zz)-off,zz] for x,zz in P])
    ex,ez=e[0],e[2]; add('eyes',lay([(ex-s*.020,ez-.006),(ex-s*.004,ez-.010),(ex+s*.020,ez-.002),(ex+s*.024,ez+.010),(ex,ez+.010),(ex-s*.018,ez+.002)],.004),[tuple(range(6)) if s>0 else tuple(range(6))[::-1]],bw('head',6),C['white'],6,thick=.002)
    add('eyes',lay([(ex-s*.006,ez-.010),(ex+s*.007,ez-.009),(ex+s*.008,ez+.010),(ex-s*.005,ez+.009)],.007),[(0,1,2,3) if s>0 else (3,2,1,0)],bw('head',4),C['eye'],6,thick=.002)
    t,f=tube(lay([(ex-s*.024,ez+.002),(ex,ez+.013),(ex+s*.026,ez+.013),(ex+s*.034,ez+.006)],.007),[.003,.005,.005,.001],5); add('brow',t,f,bw('head',len(t)),C['ink'],6)
    t,f=tube(lay([(ex-s*.022,ez+.019),(ex+s*.004,ez+.029),(ex+s*.030,ez+.036)],.007),[.004,.0055,.001],5); add('brow',t,f,bw('head',len(t)),C['hair2'],2)
# ── the mask: the lower half of his face again, in black lacquer, drawn out to a short muzzle, with teeth standing up from its edge
mz=eyec[0][2]-.030; v,f,w_,ids=used(B,Fb,W,[(B[list(g)][:,2].mean()<mz-.18*max(0,abs(B[list(g)][:,0].mean())-.04)) and B[list(g)][:,2].mean()>fm[:,2].min()+.004 and B[list(g)][:,1].mean()<hj[1]-.018 and R[g[0]]==0 for g in Fb]); n=b.N[ids]; v=v+n*.011; fw=np.exp(-(v[:,0]/.036)**2)*np.exp(-((v[:,2]-(mz-.045))/.04)**2); v[:,1]-=.030*fw
for l in loops(f)[:1]:
    for k in range(8): v[l]=v[l]*.5+(np.roll(v[l],1,0)+np.roll(v[l],-1,0))*.25
top=loops(f)[0]; add('mask',v,f,w_,np.where((v[:,2]>mz-.014)[:,None],C['red'],C['coal2']),4,sub=1,thick=.006)
for s in(1,-1):
    for x,zz,h,r in ((.012,-.034,.020,.006),(.030,-.030,.036,.008),(.048,-.024,.024,.006)):
        i=np.argmin(np.hypot(v[:,0]-s*x,v[:,2]-(mz+zz))); c0=v[i]+n[i]*.004; t,f_=tube([c0,c0+[0,-.004,h*.6],c0+[s*.001,-.002,h]],[r,r*.8,.0006],5); add('tooth',t,f_,bw('head',len(t)),C['cream'],6,smooth=False)
# ── hair: a cap, long pointed locks over the brow and temples, spikes on the crown, a band where the tail begins
hm=(R==0)&((B[:,2]>H0[2]+.045)|((B[:,1]>H0[1]+.0)&(B[:,2]>H0[2]-.055))); v,f,w_,ids=used(B,Fb,W,[all(hm[i] for i in g) for g in Fb]); add('cap',v+b.N[ids]*.012,f,w_,C['hair2'],2,sub=1)
knot=H0+[0,.085,.115]; LK=[]; LC=[]
def lock(p,wd,n=8,flat=.4,c=None): t,f=tube(bez(*[np.asarray(x,float) for x in p],n),wd*np.array([.55,.95,1.,.92,.78,.58,.33,.02]),6,flat,nv(np.asarray(p[0])-H0)); LK.append((t,f)); LC.append(np.tile(C['hair'] if c is None else c,(len(t),1)))
top_=lambda x,y:H0+[x,y,np.sqrt(max(.0,1-(x/.082)**2-(y/.105)**2))*.108]
for x in np.linspace(-.07,.07,8):          # swept back to the knot
    for y,c in ((-.075,None),(-.02,C['hair2']),(.04,None)):
        a=top_(x,y*(.9)); lock([a-[0,0,.004],a+[x*.2,.02,.030],(a+knot)/2+[x*.5,0,.035],knot+[x*.15,0,0]],.017,c=c)
for x,ln,dx in ((-.054,.050,-.040),(-.024,.034,-.034),(.012,.038,.030),(.044,.044,.040),(.074,.165,.042)):          # over the brow
    a=top_(x,-.055)+[0,0,.004]; lock([a,a+[dx*.2,-.050,.020],a+[dx*.7,-.075,-ln*.45],a+[dx,-.052,-ln]],.020)
for s in(1,-1):
    for y,ln,o in ((.012,.19,.04),(.045,.15,.03)): a=H0+[s*.080,y,.045]; lock([a,a+[s*.022,-.012,.0],a+[s*o,-.022,-ln*.5],a+[s*o*.8,-.03,-ln]],.016,c=C['hair2'] if y==.045 else None)
    for y,h in ((-.02,.10),(.03,.12),(.07,.09)): a=top_(s*.045,y); lock([a,a+[s*.02,.02,.03],a+[s*.04,.06,h*.6],a+[s*.055,.115,h]],.017)
v,f=join(LK); add('hair',v,f,bw('head',len(v)),np.vstack(LC),2); t,f=tube([knot-[0,.012,-.0],knot+[0,.040,.022]],[.032,.032],10); add('band',t,f,bw('head',len(t)),C['red'],5)
tailN=16; tail=np.zeros((tailN,3,3))
for r in range(tailN): k=r/(tailN-1); tail[r]=np.array([knot+[x,.035+.20*k,.03+.03*np.sin(k*3)-.80*k*k*.9] for x in(-.03,0,.03)])
# ── coat: the trunk pushed out, crossed left over right, belt and gold clasp
cen=np.array([B[list(g)].mean(0) for g in Fb]); ta=np.array([armw[list(g)].mean() for g in Fb]); N=b.N; waist=1.235
Vn=lambda c:(c[:,1]<-.02)&(c[:,2]>1.52+.0)&(np.abs(c[:,0])<.02+.33*(c[:,2]-1.52))
v,f,w_,ids=used(B,Fb,W,(np.isin(fr,[2,3,4]))&(ta<.5)&~Vn(cen)&(cen[:,2]>1.16)&(np.hypot(cen[:,0],cen[:,1])>.075)); v=v+N[ids]*(.020+.006*noise(v*[1,1,2.],26,2)[:,None]); add('top',v,f,w_,np.where((noise(v,28,3)>.55)[:,None],C['slate']*.7,C['coal']),3,sub=1)
def front_y(x,zz):
    i=(np.abs(B[:,0]-x)<.03)&(np.abs(B[:,2]-zz)<.03)&(armw<.3); return B[i][:,1].min() if i.any() else -.1
def strip(pts,wd,off,c1,c2,name):          # a band of cloth laid on his chest
    P=np.array([[x,front_y(x,h)-off,h] for x,h in pts]); P[:,1]=np.convolve(np.pad(P[:,1],1,'edge'),[.25,.5,.25],'valid'); t=np.gradient(P,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True); s=np.cross(t,[0,-1,0]); s/=np.linalg.norm(s,axis=1,keepdims=True); V=np.concatenate([P+s*wd*u+[0,abs(u)*.008,0] for u in(-1,-.25,.25,1)]); n=len(P); add(name,V,[(a*n+i,a*n+i+1,(a+1)*n+i+1,(a+1)*n+i) for a in range(3) for i in range(n-1)],near(b,V),np.repeat([c1,c1,c2,c2],n,0),5,thick=.010,sub=1)
for s,o in((-1,.030),(1,.042)): strip([(s*x,h) for x,h in zip(np.linspace(.105,-.055,9),np.linspace(1.80,1.27,9))],.021,o,C['red'],C['cream'],'lapel')
def ring(h,o,zf=.02):
    P=[]
    for a in np.linspace(0,2*np.pi,41):
        d=np.array([np.sin(a),-np.cos(a)]); q_=B[(np.abs(B[:,2]-h)<.025)&(armw<.2)&(R<20)][:,:2]-[0,-.02]; k=np.abs(q_@np.array([-d[1],d[0]]))<.035; r=(q_@d)[k].max()+o; P.append([d[0]*r,d[1]*r-.02,h+zf*np.cos(a)])
    return P
for h,r,c,o in ((1.255,.040,'red2',.022),(1.262,.012,'gold',.044)): t,f=tube(ring(h,o),r,8,.35 if r>.02 else 1); add('belt',t,f,near(b,t),C[c],5)
V,f=boxm((0,front_y(0,1.25)-.05,1.24),(.032,.012,.030)); add('clasp',V,f,near(b,V),C['gold'],5,smooth=False)
# ── wide trousers gathered under the knee, white leggings, sandals
bag=lambda zz:np.interp(zz,[.34,.40,.50,.62,.80,1.0,1.2],[.006,.030,.050,.042,.032,.026,.012]); v,f,w_,ids=used(B,Fb,W,np.isin(fr,[2,3,7,8])&(cen[:,2]<1.2)&(cen[:,2]>.35)&(ta<.3)); nn=N[ids].copy(); nn[:,2]*=.2; v=v+nn*(bag(v[:,2])+.010*noise(v*[1,1,2.6],26,4))[:,None]; add('trousers',v,f,w_,np.where((noise(v*[1,1,.4],34,5)>.5)[:,None],C['slate']*.6,C['coal2']),4,sub=1)
v,f,w_,ids=used(B,Fb,W,np.isin(fr,[8])&(cen[:,2]<.42)); add('leggings',v+N[ids]*.012,f,w_,C['cream'],6,sub=1)
for s,S in((1,'L'),(-1,'R')):
    q2,F2,w2,a,m=proxy('shoes_shoes01',b.p); q2=b.Z(q2); v,f,w_,_=used(q2,F2,w2,[q2[g[0]][0]*s>0 for g in F2]); v[:,2]=v[:,2]*.95+.012; add('tabi',v,f,w_,np.where((v[:,2]<.040)[:,None],C['gold']*.55,C['cream']),6,sub=1); an=J[f'foot.{S}'][0]
    for h in(.20,.31): lb=J[f'lowerleg01.{S}'][0]; c0=an+(lb-an)*((h-an[2])/(lb[2]-an[2])); t,f=tube([c0+[np.sin(a)*.062,-np.cos(a)*.066+.004,.0] for a in np.linspace(0,2*np.pi,15)],.009,5); add('tie',t,f,bw(f'lowerleg01.{S}',len(t)),C['red'],5)
# ── the skirt of the coat, open in front, with teeth along its hem
Rn,Cn=24,97; an=np.linspace(np.radians(16),np.radians(344),Cn); w0=np.array(ring(1.225,.028)); ang=np.linspace(0,2*np.pi,41); rest=np.zeros((Rn,Cn,3)); TEETH=16; tph=np.linspace(0,TEETH,Cn)%1; tooth=1-np.abs(tph*2-1)
for r in range(Rn):
    k=r/(Rn-1); bx=np.interp(an,ang,w0[:,0]); by=np.interp(an,ang,w0[:,1]); fl=1+1.7*k**.9; rest[r]=np.c_[bx*fl,by*fl+.05*k,1.225-(.80+.045*tooth)*k*np.ones(Cn)]
wt=near(b,rest[0]); wt=np.tile(wt,(Rn,1)); skirt=Cloth(b,rest,wt,1,lambda A:legcaps(b,A,(.110,.100,.095,.065),.145),stiff=.12)
k=skirt.row/(Rn-1); tt=tooth[skirt.col]; skirt.colr=np.where((k>1.02-.34*tt)[:,None],C['cream'],np.where((k>.93-.42*tt)[:,None],C['red'],C['coal']))
tc=Cloth(b,tail,bw('head',tailN*3),2,lambda A:trunk(b,A,(.13,.15,.10)),stiff=.5)
nk=J['neck01'][0]; SR=20; sc=[]
for s,dx in((1,.05),(-1,.0)):
    q_=np.zeros((SR,4,3))
    for r in range(SR): kk=r/(SR-1); q_[r]=[nk+[dx+u*(.8+.5*kk),.105+.16*kk,.03-1.02*kk*(1 if s>0 else .82)] for u in np.linspace(-.05,.05,4)]
    sc.append(Cloth(b,q_,bw('spine01',SR*4),2,lambda A:trunk(b,A,(.14,.16,.10)),stiff=.3))
b.cloth=[skirt,tc,*sc]
sv=[]          # the scarf wound twice round his neck
for h,rx,ry,r,tl in((.005,.108,.100,.044,.030),(.055,.092,.088,.038,-.02)): P=[nk+[np.sin(a)*rx,-np.cos(a)*ry+.004,h-tl*np.cos(a)-.018*(1+np.cos(a))] for a in np.linspace(0,2*np.pi,31)]; t,f=tube(P,[r*(1+.10*np.sin(i*1.7)) for i in range(31)],9,.75); add('scarf',t,f,bw('spine01',len(t))*.6+bw('neck01',len(t))*.4,C['red'] if h<.02 else C['red3'],3)
# the empty scabbard at his left hip
sb=J['upperleg01.L'][0]+[.115,-.06,.075]; sd=nv([.10,.93,-.36]); t,f=tube([sb+sd*x+[0,0,.05*(x/1.3)**2] for x in np.linspace(-.12,1.28,14)],[.026]*13+[.02],8,.62,(1,0,0)); add('scabbard',t,f,bw('root',len(t)) if 'root' in BI else near(b,t),C['ink'],6)
for x in(-.11,.10,1.25): t,f=tube([sb+sd*(x-.012)+[0,0,.05*(x/1.3)**2],sb+sd*(x+.012)+[0,0,.05*(x/1.3)**2]],.031,8,.66,(1,0,0)); add('fitting',t,f,b.OUT[-1].w[:1].repeat(len(t),0),C['gold'],5)
def sword(hc,d,edge,L=1.55):          # d along the blade, edge the way it cuts. A long shallow curve
    pr=np.linspace(0,1,15); sw=lambda k:-.115*k**2; sidev=np.cross(d,edge); V=[]; col=[]
    for k in pr:
        c=hc+d*(.085+L*k)+edge*sw(k); wd=.026*(1-.18*k)*(1 if k<.93 else (1-k)/.07+.02)
        V+=[c+edge*wd,c+edge*wd*.15+sidev*.0055,c-edge*wd,c+edge*wd*.15-sidev*.0055]; col+=[C['white'],C['steel'],C['steel2'],C['steel']]
    f=[(i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j) for i in range(14) for j in range(4)]+[(0,3,2,1)]
    o=[('blade',np.array(V),f,np.array(col),6,0,0,False)]; t,g=tube([hc+d*x for x in(-.21,-.07,.075)],[.0165,.0155,.0165],8,.8,edge); o.append(('grip',t,g,C['red2'],5,0,0,True))
    for x in np.linspace(-.18,.05,6): t,g=tube([hc+d*(x-.007),hc+d*(x+.007)],.0185,6,.8,edge); o.append(('wrap',t,g,C['ink'],6,0,0,False))
    t,g=tube([hc+d*.072,hc+d*.086],.044,12); o.append(('guard',t,g,C['gold'],5,0,0,False)); t,g=tube([hc-d*.235,hc-d*.205],.020,8); o.append(('pommel',t,g,C['gold'],5,0,0,True)); return o
def figure(A,p):
    o=[]; at=lambda n,e=0:A[BI[n]]@np.r_[J[n][e],1]; mid=at('spine02')
    for S in 'LR':
        s0,e0,w0=(at(f'{n}.{S}') for n in('upperarm01','lowerarm01','wrist')); bl=p.get('blade'+S); L,h,_,(u,w_,top,lat)=arm(s0,e0,w0,s0-mid,np.array(p.get('el'+S,(0,.6,-.5)),float),p.get('ro'+S,60),F=.125,k=.98,open_=0 if bl is not None else p.get('op'+S,0),blade=bl)
        for nm,v,f in L: o.append((nm,v,f,C['coal2'] if nm=='arm' else C['skin'],4 if nm=='arm' else 1,0,0,True))
        Lf=np.linalg.norm(w0-e0); Lu=np.linalg.norm(e0-s0)
        v,f=cuff(e0,w_,[(Lf*.30,.048),(Lf*.42,.052),(Lf*.90,.038),(Lf*.99,.041)]); o.append(('bracer',v,f,C['cream'] if S=='L' else C['ink'],6,0,.006,True))
        for x in(.45,.62,.80): v,f=cuff(e0,w_,[(Lf*x-.008,.053-.02*(x-.42)),(Lf*x+.008,.052-.02*(x-.42))]); o.append(('tie',v,f,C['red'] if S=='L' else C['gold'],5,0,.004,True))
        # the wide short sleeve: it hangs from the arm, heaviest at the elbow
        V=[]; ns=20; ks=np.linspace(-.20,1.12,10)
        for k in ks:
            c=s0+u*Lu*min(k,1)+(w_*Lu*(k-1) if k>1 else 0); r=(.088+.045*np.clip(k,0,1.2))*(1 if k>-.1 else .62); e1=nv(np.cross(u,[.01,0,1])); e2=np.cross(e1,u); e2=e2*np.sign(e2[2] or 1)
            for a in np.linspace(0,2*np.pi,ns+1)[:-1]: q=e1*np.sin(a)*r*.80+e2*np.cos(a)*r; q=q*(1+.05*np.sin(a*5+k*4)); V.append(c+q+np.array([0,0,-1.])*max(0,-q[2]/r)*.12*np.clip(k,0,1)**1.5)
        f=[(i*ns+j,i*ns+(j+1)%ns,(i+1)*ns+(j+1)%ns,(i+1)*ns+j) for i in range(len(ks)-1) for j in range(ns)]; o.append(('sleeve',np.array(V),f,np.vstack([np.tile(C['coal'] if i<len(ks)-2 else C['red'],(ns,1)) for i in range(len(ks))]),3,1,.008,True))
        if S=='R':          # one lacquered shoulder, four plates one under the other
            out=nv(lat+np.array([0,0,.35])); fwd=nv(np.cross(out,u))
            for i in range(4):
                c=s0-u*.075+out*(.072+.012*i)+u*.068*i; P=[]
                for a in np.linspace(-1,1,9):
                    for t_ in(-1,1): P.append(c+fwd*np.sin(a*1.15)*(.098+.006*i)+out*(np.cos(a*1.15)-1)*.085+u*.043*t_+out*.010*t_)
                o.append(('plate',np.array(P),[(2*j,2*j+1,2*j+3,2*j+2) for j in range(8)],np.array([C['red'] if j%2==0 else C['red2'] for j in range(18)]) if i%2==0 else np.array([C['coal'] if j%2 else C['gold'] for j in range(18)]),5,0,.012,False))
        if bl is not None: d=h[2]; ed=h[0]*(1 if p.get('edge',1)>0 else -1); o+=sword(w0+h[0]*.50*.125-h[1]*.16*.125,d,ed)
    for g in b.OUT: o.append((g.name,lbs2(g.v,g.w,A),g.f,g.col,g.zone,g.sub,g.thick,g.smooth))
    o.append(('coat',skirt.x,skirt.f,skirt.colr,3,0,.008,True))
    for c,k in zip(sc,('red','red2')): o.append(('scarf',c.x,c.f,C[k],3,1,.010,True))
    X=tc.x.reshape(tailN,3,3); LL=[]; cc=[]; wd=np.interp(np.linspace(0,1,tailN),[0,.12,.45,.8,1],[.7,1.1,1.,.6,.02])
    for i,(x,y,r) in enumerate(((0,0,.030),(.6,.012,.022),(-.6,.010,.022),(.3,-.018,.020),(-.35,-.016,.020),(0,.026,.018))): m_=X[:,1]+(X[:,2]-X[:,0])*x*.5; k_=np.linspace(0,1,tailN)[:,None]; m_=m_+np.array([0,y,y*.6])*(.4+k_*2.2); t,f=tube(m_[:tailN-(i%3)],r*np.interp(np.linspace(0,1,tailN-(i%3)),[0,.12,.45,.8,1],[.7,1.1,1.,.6,.02]),6); LL.append((t,f)); cc.append(np.tile(C['hair'] if i%2==0 else C['hair2'],(len(t),1)))
    v,f=join(LL); o.append(('hair',v,f,np.vstack(cc),2,0,0,True)); return o
WIND=dict(idle=(.4,1.5,.1),run=(0,6.5,.7),cut=(0,2.6,.4))
