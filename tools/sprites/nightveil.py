# Nightveil: a smooth dark mask with two tall ears, plum plates over a black suit, clawed gauntlets, and a cape cut into long points
from slim import *
C={k:hexc(v) for k,v in dict(coal='#2a2638',coal2='#1d1a29',plum='#6a51a6',plum2='#413366',lilac='#b39ae6',cloak='#2a253c',cloak2='#6f55b0',navy='#43307c',steel='#d5d3ea',eye='#ffe04a',ink='#120f1a').items()}
HALF=1.75; b=make(macro(.62,.5,.8,**{'neck/neck-scale-vert-incr':.3}),.92); J=b.J; add=b.add
q,F,w=sculpt(b,1.15); trunkw=bsum(w,'upperarm','lowerarm','wrist','finger','metacarpal'); headw=bsum(w,*HEADB); zc=np.array([q[list(g)][:,2].mean() for g in F])
fa=lambda a:np.array([a[list(g)].mean() for g in F]); ta,ha=fa(trunkw),fa(headw)
v,f,wv,ids=used(q,F,w,(ta<.55)&(ha<.5)&(zc>.10)); v=v+normals(q,F)[ids]*.004
add('suit',v,f,wv,np.where((noise(v*[1,1,.5],24,3)>.75)[:,None],C['coal'],C['coal2']),4,sub=1)
G0=(ta<.3)&(ha<.3); X=lambda c:np.abs(c[:,0])
nk,sp5=J['neck01'][0][2],J['spine05'][0][2]
up=lambda v:C['plum2']*1.15
plate(b,q,F,w,lambda c,w:G0&(c[:,1]<.0)&(c[:,2]>1.545)&(c[:,2]<1.74-.25*X(c))&(X(c)>.012)&(X(c)<.185),.014,up,5,'chest')
for lo,hi in ((1.43,1.515),(1.335,1.415),(1.25,1.32)): plate(b,q,F,w,lambda c,w:G0&(c[:,1]<-.03)&(c[:,2]>lo+.12*X(c))&(c[:,2]<hi+.12*X(c))&(X(c)>.008)&(X(c)<.085),.009,C['plum2'],4,'abs')
plate(b,q,F,w,lambda c,w:G0&(c[:,1]>-.03)&(c[:,2]>1.36)&(c[:,2]<1.72)&(X(c)>.02),.012,C['plum2'],4,'back')
for s,S in ((1,'L'),(-1,'R')):
    side=lambda c:c[:,0]*s>0; hipz,knz,ftz=(J[f'{n}.{S}'][0][2] for n in('upperleg01','lowerleg01','foot'))
    plate(b,q,F,w,lambda c,w:side(c)&(c[:,2]<hipz-.10)&(c[:,2]>knz+.10+.5*np.abs(c[:,0]*s-.155))&(c[:,1]<-.015),.013,C['plum2'],5,'thigh')
    plate(b,q,F,w,lambda c,w:side(c)&(c[:,2]<knz-.055)&(c[:,2]>ftz+.09)&(c[:,1]<.005),.016,C['plum2'],5,'shin'); plate(b,q,F,w,lambda c,w:side(c)&(np.abs(c[:,2]-knz-.01)<.055)&(c[:,1]<-.03),.030,C['lilac'],5,'knee')
    kn=J[f'lowerleg01.{S}'][0]; t,f=tube([kn+[0,-.065,.0],kn+[s*.006,-.115,.075],kn+[s*.01,-.105,.165]],[.026,.017,.001],5,.45,(0,-1,0)); add('spike',t,f,bw(f'lowerleg01.{S}',len(t)),C['lilac'],5,smooth=False)
# boots: narrow, pointed, plum over the toes
q2,F2,w2,a,m=proxy('shoes_shoes01',b.p); q2=b.Z(q2); e2=normals(q2,F2)
for s,S in ((1,'L'),(-1,'R')):
    v,f,wv,_=used(q2,F2,w2,[q2[g[0]][0]*s>0 for g in F2]); c0=J[f'foot.{S}'][0]; y=(c0[1]-v[:,1]).clip(0); k=np.clip(y/.25,0,1); mid=v[:,0].mean(); v[:,0]=mid+(v[:,0]-mid)*(1-.62*k**2); v[:,1]-=.05*k**3; v[:,2]=v[:,2]*(1.12-.25*k); add('boots',v,f,wv,np.where((v[:,2]<.022)[:,None],C['ink'],np.where((k>.45)[:,None],C['plum2'],C['coal'])),4,sub=1)
# belt
an=np.linspace(0,2*np.pi,33); rg=[]
for a in an:
    d=np.array([np.sin(a),-np.cos(a)]); near_=q[(np.abs(q[:,2]-1.215)<.02)&(trunkw<.2)]; r=(near_[:,:2]@d)[(near_[:,:2]@d)>.0]; h=near_[:,:2]; r=max((h@d)[np.abs(h@np.array([-d[1],d[0]]))<.03].max(),.05) ; rg.append([d[0]*(r+.006),d[1]*(r+.006),1.215-.02*np.cos(a)])
t,f=tube(rg,.022,6,.35); add('belt',t,f,near(b,t),C['lilac'],5)
# ── the mask: one smooth shape with a brow, two slanted eyes and tall ears laid a little back
hj=J['head'][0]; H0=np.array([0,hj[1]-.052,hj[2]+.112]); print('head',hj,H0)
def headf(P):
    x=P-H0; ax=np.abs(x[:,0]); Q=np.c_[ax,x[:,1:]]
    d=ell(Q,np.array([0,.012,.035]),np.eye(3),np.array([.083,.104,.098])); d=su(d,ell(Q,np.array([0,-.034,-.035]),np.eye(3),np.array([.062,.066,.090])),.035)
    d=su(d,cone(Q,np.array([0,-.066,-.095]),np.array([.03,-.02,-.075]),.017,.022),.03); d=su(d,cone(Q,np.array([0,-.088,.025]),np.array([0,-.112,-.030]),.012,.013),.022)      # chin, nose
    return su(d,cone(Q,np.array([.012,-.098,.030]),np.array([.066,-.062,.066]),.010,.012),.012)      # brow
def hcol(v):
    x=v-H0; ax=np.abs(x[:,0]); c=np.tile(C['coal2'],(len(v),1)); crest=(ax<.020+.25*np.clip(x[:,2]-.02,0,1))&(x[:,2]>.045); c[crest]=C['plum2']; jaw=(x[:,1]<-.012)&(ax>.030-.10*(x[:,2]+.02))&(x[:,2]<-.012+.35*(ax-.05))&(x[:,2]>-.092); c[jaw]=C['lilac']*.75; return c
sdf(b,headf,[H0-[.08,.12,.12],H0+[.08,.11,.13]],.03,.0042,'head','mask',hcol,4)
for s in (-1,1):
    base=H0+[s*.052,.004,.085]; tip=H0+[s*.098,.105,.385]; mid=H0+[s*.083,.028,.225]
    fn=lambda P:su(cone(P,base,mid,.043,.028),cone(P,mid,tip,.028,.0015),.02)
    v,f=mesh(fn,np.array([base,mid,tip]),.05,.0045); ax=nv(tip-base); u=nv(np.cross(ax,[s*.35,-1,0])); n_=np.cross(ax,u); r=v-base; v=v-np.outer(r@n_*.45,n_); front=(v-base)@n_*np.sign(n_[1])<-.004; add('ear',v,f,bw('head',len(v)),np.where((front&(np.abs(r@u)<.024*(1-(r@ax)/.33)))[:,None],C['plum'],C['coal2']),4)
    e=np.array([[.010,-.0,-.008],[.040,0,-.008],[.066,0,.050],[.038,0,.030]])*[s,1,1]; P=H0+e
    for i in range(4):          # laid on the mask
        y=np.linspace(-.16,-.03,200); d=headf(np.c_[np.full(200,P[i][0]),H0[1]+y,np.full(200,P[i][2])]); P[i][1]=H0[1]+y[np.argmax(d<0)]-.011
    add('eyes',P,[(0,1,2,3) if s<0 else (3,2,1,0)],bw('head',4),C['eye'],6,thick=.004,smooth=False)
t,f=tube([J['spine01'][0]+[0,-.01,.05],J['neck01'][0]+[0,-.0,.03],J['head'][0]+[0,-.015,.03]],[.075,.058,.056],14); add('neck',t,f,near(b,t)*0+bw('neck02',len(t)),C['coal2'],4)
# ── a high collar standing open, and the mantle over the shoulders the cape hangs from
an=np.radians(np.linspace(16,344,33)); ncol=len(an); shp=J['upperarm01.L'][0]; base=J['neck01'][0]
ring=lambda rx,ry,h,drop=0:np.array([[np.sin(a)*rx,base[1]+.012-np.cos(a)*ry,h-drop*(1+np.cos(a))/2-.045*np.abs(np.sin(a))*(rx>.12)] for a in an])
zt=base[2]; rows=[ring(.085,.078,zt+.015,.03),ring(.105,.10,zt+.075,.05),ring(.135,.135,zt+.155,.075),ring(.142,.142,zt+.150,.075),ring(.118,.112,zt+.06,.05),ring(.125,.12,zt+.02,.05)]
V=np.vstack(rows); V[2*ncol:4*ncol,2]+=np.tile(.03*np.abs(np.sin(an*2.5)),2); add('collar',V,[(i*ncol+j,i*ncol+j+1,(i+1)*ncol+j+1,(i+1)*ncol+j) for i in range(5) for j in range(ncol-1)],bw('spine01',len(V)),np.vstack([np.tile(C['plum2'],(2*ncol,1)),np.tile(C['lilac'],(2*ncol,1)),np.tile(C['coal'],(2*ncol,1))]),3,thick=.006)
# the cape: columns fan out from the neck, over the shoulders, down to the calves; the edge is torn to points
Rn=26; Cn=73; a=np.radians(np.linspace(52,308,Cn)); u=np.linspace(0,1,Cn); saw=lambda x:1-np.abs((x%1)*2-1); pts=.52+.48*saw(u*6)**.9; pts*=.80+.26*np.sin(u*np.pi)
rest=np.zeros((Rn,Cn,3))
for r in range(Rn):
    t=r/(Rn-1)
    if r<4: k=r/3; rx=.12+(.225-.12)*k; ry=.115+(.150-.115)*k; h=zt+.02-.085*k**1.6-.055*np.sin(a)**2*k; dr=0
    else: k=(r-3)/(Rn-4); L=1.50*k*pts; rx=.225+.62*k; ry=.150+.62*k; h=zt-.065-.055*np.sin(a)**2-L
    rest[r]=np.c_[np.sin(a)*rx,base[1]+.012-np.cos(a)*ry,np.ones(Cn)*h]
wt=np.zeros((Rn*Cn,len(BONES))); 
for r in range(Rn): k=min(r/3,1); sd=np.clip(np.abs(np.sin(a))*1.2-.2,0,1)*k*.45; ro=wt[r*Cn:(r+1)*Cn]; ro[:,BI['spine01']]=1-sd; ro[np.arange(Cn),np.where(np.sin(a)>0,BI['clavicle.L'],BI['clavicle.R'])]+=sd
def caps(A): return legcaps(b,A,(.10,.08,.075,.07),.14)+trunk(b,A,(.125,.15,.10))
cape=Cloth(b,rest,wt,3,caps,stiff=.3); b.cloth=[cape]
rr,cc=cape.row/(Rn-1),cape.col/(Cn-1); 
fq=(cc*6)%1; wedge=(np.abs(fq-.5)<.16*(1-rr).clip(0,1)*(rr>.1))|((np.abs(fq-.24)<.13*(1-np.abs(rr-.62)/.36).clip(0,1)))|(np.abs(fq-.86)<.09*(1-np.abs(rr-.3)/.25).clip(0,1)); cape.colr=np.where(wedge[:,None],C['cloak2'],C['cloak']); cape.colr[cape.row<4]=C['cloak2']*.8
# ── the shape of him in a pose
def figure(A,p):
    o=[]; at=lambda n,e=0:A[BI[n]]@np.r_[J[n][e],1]; mid=at('spine02')
    for S in 'LR':
        s0,e0,w0=(at(f'{n}.{S}') for n in('upperarm01','lowerarm01','wrist')); knife=p.get('knife'+S); L,h,_at,(u,w_,top,lat)=arm(s0,e0,w0,s0-mid,np.array(p.get('el'+S,(0,.6,-.5)),float),p.get('ro'+S,60),F=.135,k=1.05,open_=0 if knife is not None else p.get('op'+S,1),claw=1,blade=knife)
        for nm,v,f in L: tipc=(np.linalg.norm(v-w0,axis=1)>.145) if nm!='arm' and nm!='hand' else np.zeros(len(v),bool); o.append((nm,v,f,np.where(tipc[:,None],C['lilac'],C['coal'] if nm!='arm' else C['coal2']),4,0,0,True))
        Lf=np.linalg.norm(w0-e0); v,f=cuff(e0,w_,[(Lf*.22,.050),(Lf*.30,.058),(Lf*.62,.047),(Lf*.93,.037),(Lf*1.0,.043)]); o.append(('gauntlet',v,f,C['plum'],5,0,.006,True))
        bk=nv(-top); 
        for i,h_ in enumerate((.30,.50,.70)): r0=e0+w_*Lf*h_+bk*.036; v,f=tube([r0,r0+bk*.035-w_*.03,r0+bk*.06-w_*.095],[.017,.011,.001],4,.35,np.cross(w_,bk)); o.append(('fin',v,f,C['lilac'],5,0,0,False))
        v,f=mesh(lambda P:np.maximum(ell(P,s0+u*.035+lat*.018,(u,lat,np.cross(u,lat)),np.array([.105,.078,.082])),-(P-s0-u*.10)@u-.18),np.array([s0+u*.14,s0-u*.1]),.09,.006); o.append(('pad',v,f,C['plum'],5,0,0,True)); v,f=cuff(s0,u,[(.115,.074),(.13,.080),(.145,.070)]); o.append(('padrim',v,f,C['lilac'],5,0,.004,True))
        if knife is not None:
            d,x=h[2],h[0]; hc=ax_at(h,w0,.135); n_=x; pr=[(-.10,.010,0),(.06,.012,0),(.075,.034,0),(.09,.026,0),(.20,.034,.004),(.34,.027,.018),(.50,.001,.055)]; V=[]; 
            for y,wd,sw in pr: c=hc+d*y-n_*sw; V+= [c-n_*wd,c+h[1]*.006,c+n_*wd,c-h[1]*.006]
            f=[(i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j) for i in range(len(pr)-1) for j in range(4)]; V=np.array(V); o.append(('blade',V[12:],[tuple(k-12 for k in q_) for q_ in f if min(q_)>=12],C['steel'],6,0,0,False)); o.append(('hilt',V[:16],[q_ for q_ in f if max(q_)<16],C['ink'],6,0,0,False))
    for g in b.OUT: o.append((g.name,lbs2(g.v,g.w,A),g.f,g.col,g.zone,g.sub,g.thick,g.smooth))
    return o+[('cloak',cape.x,cape.f,cape.colr,3,0,.006,True)]
def ax_at(h,w0,F): w_,back,t=h; return w0+w_*.55*F-back*.18*F
WIND=dict(idle=(.5,2.3,.25),run=(0,6.5,.9),slash=(0,3.2,.5))
