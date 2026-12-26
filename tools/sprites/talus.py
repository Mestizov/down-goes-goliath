from geo import *
rng=np.random.default_rng(5)
M={'macrodetails/caucasian-male-young':.45,'macrodetails/caucasian-male-old':.55,'macrodetails/universal-male-young-maxmuscle-maxweight':.55,'macrodetails/universal-male-young-maxmuscle-averageweight':.45,'macrodetails/proportions/male-young-maxmuscle-maxweight-idealproportions':.7,'macrodetails/height/male-young-maxmuscle-maxweight-maxheight':.5,'torso/torso-vshape-incr':1.7,'torso/torso-muscle-dorsi-incr':1.4,'torso/torso-muscle-pectoral-incr':1.2,'neck/neck-scale-horiz-incr':.9,'neck/neck-scale-depth-incr':.6,'neck/neck-scale-vert-decr':.5,
 'chin/chin-width-incr':.9,'chin/chin-height-incr':.5,'chin/chin-prominent-incr':.8,'chin/chin-bones-incr':.8,'chin/chin-cleft-incr':.7,'head/head-square':.5,'nose/nose-hump-incr':.5,'nose/nose-scale-depth-incr':.3,'head/head-age-incr':.35}
for s in 'lr':
    for k,a in (('upperarm-muscle-incr',1.7),('lowerarm-muscle-incr',2),('upperarm-shoulder-muscle-incr',1.5),('upperarm-scale-horiz-incr',.7),('upperarm-scale-depth-incr',.7),('lowerarm-scale-horiz-incr',1.),('lowerarm-scale-depth-incr',1.),('upperarm-scale-vert-incr',.6),('lowerarm-scale-vert-incr',.6),('hand-scale-incr',1.6),('hand-fingers-diameter-incr',1.4),('upperleg-muscle-incr',.8),('lowerleg-muscle-incr',.6),('foot-scale-incr',.6)): 
        n=f'armslegs/{s}-{k}'
        if n in TM['targets']: M[n]=a

HS=1.2
U='expression/units/caucasian/'
for k,a in {'mouth-corner-puller':.9,'mouth-upward-retraction':.75,'mouth-open':.34,'mouth-retraction':.5,'eyebrows-left-down':.9,'eyebrows-right-down':.9,'eye-left-slit':.35,'eye-right-slit':.35,'nose-left-elevation':.4,'nose-right-elevation':.4}.items(): M[U+k]=a
R=BA['regions']; FM=BA['faceVerts'].reshape(-1,4); FR=R[FM[:,0]]
p=body(M); J=joints(p); W=weights()
def about(p,bone,sc,names):   # a part of him made bigger or smaller about the joint it hangs from
    w=W[:,[i for i,b in enumerate(BONES) if any(b['name'].startswith(n) for n in names)]].sum(1).clip(0,1)[:,None]; c=J[bone][0]; return p+(p-c)*(np.asarray(sc)-1)*w
HEADB=['head','jaw','levator','oculi','orbicularis','oris','risorius','special','temporalis','tongue','eye']
hw=W[:,[i for i,b in enumerate(BONES) if any(b['name'].startswith(n) for n in HEADB)]].sum(1)
hw=np.where((R==0)|(R==1),hw,0); helper=(R==255)&(p[:,1]>J['head'][0][1]); hw=np.where(helper,1,hw)
p=p+(p-J['head'][0])*(.86-1)*hw[:,None]
def fat(p,bones,k,names):       # a limb made thicker, away from the line of its bones
    w=W[:,[i for i,b in enumerate(BONES) if any(b['name'].startswith(n) for n in names)]].sum(1).clip(0,1)[:,None]; a=J[bones[0]][0]; b=J[bones[1]][0]; d=(b-a)/np.linalg.norm(b-a); r=p-a; ax=(r@d)[:,None]*d; return p+(r-ax)*(k-1)*w
for s in 'LR':
    J=joints(p); p=fat(p,(f'upperarm01.{s}',f'lowerarm01.{s}'),1.30,[f'upperarm01.{s}',f'upperarm02.{s}']); p=fat(p,(f'lowerarm01.{s}',f'wrist.{s}'),1.2,[f'lowerarm01.{s}',f'lowerarm02.{s}']); J=joints(p); p=about(p,f'wrist.{s}',1.2,[f'wrist.{s}',*(f'{q}{i}' for q in('finger','metacarpal') for i in range(1,6))] if 0 else [n for n in BI if n.endswith('.'+s) and n.startswith(('wrist','finger','metacarpal'))])
# the top of him, wide over a narrow waist
J=joints(p); y0,y1=J['spine04'][0][1],J['neck01'][0][1]; t_=np.clip((p[:,1]-y0)/(y1-y0),0,1)*(1-hw.clip(0,1)); t_=t_*t_*(3-2*t_); p[:,0]*=1+.18*t_; mz=J['spine02'][0][2]; p[:,2]=mz+(p[:,2]-mz)*(1+.24*t_)
J=joints(p); GROUND=z(p)[:,2][R<20].min(); 
def Z(q): q=z(q).copy(); q[...,2]-=GROUND; return q
B=Z(p); BN=normals(B,faces(FR<20)); JZ={k:(Z(a),Z(b)) for k,(a,b) in J.items()}
def comps(n,F):
    par=list(range(n))
    def fd(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    for q in F:
        for i in q[1:]: par[fd(i)]=fd(q[0])
    return np.array([fd(i) for i in range(n)])
# ───────── colours. zone: 1 skin · 2 hair · 3 main cloth (the coat) · 4 dark cloth · 5 trim (tie, metal) · 6 fixed
C={k:hexc(v) for k,v in dict(skin='#d08a62',skin2='#b7694a',lip='#8e4a3c',ivory='#ece7e6',shade='#cfc6d2',navy='#2d3270',navy2='#1f2248',shirt='#2f2d44',shirt2='#25233a',trs='#3a3350',trs2='#2f2944',boot='#26222f',sole='#4a4358',tie='#ff8a10',tie2='#d85f00',steel='#c9ccd8',hair='#241f2e',hair2='#4a4560',white='#d9d6ea',ink='#15121d',tooth='#f7f3ee',eye='#ffffff').items()}
def noise(q,s,seed=0):          # soft lumps, from a few waves in odd directions
    r=np.random.default_rng(seed); o=0
    for k in range(9): d=r.normal(size=3); d/=np.linalg.norm(d); o=o+np.sin(q@d*s*(1+k*.23)+r.uniform(0,6.28))
    return o/4.5
OUT=[]
def add(*a,**k): g=G(*a,**k); OUT.append(g); return g
def near(q,g=None): g=g or SK; from scipy.spatial import cKDTree; return g.w[cKDTree(g.v).query(q)[1]]
# ── his body. Only what shows is kept
keep=np.isin(FR,[0,1,4,5,6])|((FR==2)); arm=W[:,[i for i,b in enumerate(BONES) if b['name'].startswith(('upperarm','lowerarm','wrist','finger','metacarpal','shoulder'))]].sum(1)
mm,ma=pack('proxies/body_male_muscle_13290.pack'); ma=dict(ma); q,F,w,a,m=proxy('body_male_muscle_13290',p); r_=ma['refs'].reshape(-1,3); w_=ma['weights'].reshape(-1,3); flat=Z((p[r_]*w_[...,None]).sum(1)); q=Z(q); det=q-flat; print('sculpt',det.mean(0),np.abs(det).max()); det-=np.median(det,0); q=flat+det*(1+1.1*near(q,type('o',(),{'v':B,'w':W}))[:,[i for i,b in enumerate(BONES) if b['name'].startswith(('upperarm','lowerarm','clav','should','spine'))]].sum(1).clip(0,1))[:,None]
bonesum=lambda w,*k:w[:,[i for i,b in enumerate(BONES) if b['name'].startswith(k)]].sum(1)
legs=bonesum(w,'upperleg','lowerleg','foot','toe','pelvis','root')
v,f,w,ids=used(q,F,w,[legs[list(g)].mean()<.5 and bonesum(w,'upperarm','lowerarm','wrist','finger','metacarpal')[list(g)].mean()<.35 for g in F])
c=np.tile(C['skin'],(len(v),1)); hot=np.zeros(len(v))
for s in 'LR':
    for b,r,a in ((f'lowerarm01.{s}',.075,.7),*((f'finger{i}-1.{s}',.03,.8) for i in range(2,6)),*((f'finger{i}-2.{s}',.016,.6) for i in range(2,6))): d=np.linalg.norm(v-JZ[b][0],axis=1); hot=np.maximum(hot,a*np.exp(-(d/r)**2))
nose=np.array([0,-.185,1.905]); hot=np.maximum(hot,.35*np.exp(-(np.linalg.norm(v-nose,axis=1)/.018)**2)); c=c*(1-hot[:,None])+C['skin2']*hot[:,None]
add('skin',v,f,w,c,1,sub=2); SK=OUT[-1]
# ── eyes, teeth, brows
q,F,w,a,m=proxy('teeth_teeth_base',p); q=Z(q); tm=q.mean(0); q=(q-tm)*[.86,.9,.8]+tm+[0,.016,.001]; add('teeth',q,F,w,C['tooth'],6)
q,F,w,a,m=proxy('eyes_high-poly',p); q=Z(q); cm=comps(len(q),F); u=[k for k in set(cm) if (cm==k).sum()==276]; ec=np.tile(C['eye'],(len(q),1))
for k in u:
    i=np.where(cm==k)[0]; fr=q[i][:,1].min(); mid=q[i].mean(0); d=np.hypot(q[i][:,0]-mid[0]*1.03,q[i][:,2]-mid[2]); ec[i[(d<.0075)&(q[i][:,1]<mid[1])]]=C['ink']
v,f,w,_i=used(q,F,w,[cm[g[0]] in u for g in F]); add('eyes',v,f,w,ec[_i],6)
for s in (-1,1):
    pth=np.array([[.012,-.176,1.957],[.03,-.178,1.966],[.05,-.166,1.977],[.066,-.148,1.972]])*[s,1,1]; t,f=tube(bez(*pth,9),[.004,.0065,.0075,.008,.0078,.007,.0055,.0035,.001],6); add('brow',t,f,bw('head',len(t)),C['hair'],2)
    fr=np.array([[.011,1.954],[.056,1.957],[.059,1.945],[.053,1.925],[.02,1.923],[.012,1.937],[.011,1.954]]); 
    rim=np.array([[s*x,-.187+.35*x**2*8+.0*zz,zz] for x,zz in fr]); t,f=tube(rim,.0032,5); add('glasses',t,f,bw('head',len(t)),C['ink'],6)
    t,f=tube([[s*.058,-.177,1.95],[s*.079,-.12,1.95],[s*.081,-.045,1.948]],.0028,5); add('glasses',t,f,bw('head',len(t)),C['ink'],6)
t,f=tube([[-.011,-.187,1.946],[0,-.19,1.949],[.011,-.187,1.946]],.003,5); add('glasses',t,f,bw('head',len(t)),C['ink'],6)
# ── hair, swept back off the brow: a close cap and then thick locks over it, white at the temples
hm=np.where((R==0))[0]; HC=np.array([0,-.045,1.965]); hv=B[hm]; hn=BN[hm]; rel=hv-HC
line=lambda x,y,zz:(zz>1.985-.0*x)|((y>-.075)&(zz>1.95))|((y>-.02)&(zz>1.885))
sc=line(hv[:,0],hv[:,1],hv[:,2])&(hv[:,2]>1.88)&~((np.abs(hv[:,0])>.065)&(np.abs(hv[:,1]+.05)<.022)&(hv[:,2]<1.965))
cap=np.zeros(len(B),bool); cap[hm[sc]]=1; v,f,w,ids=used(B,faces(),W,[all(cap[i] for i in g) for g in faces()]); add('cap',v+BN[ids]*.007,f,w,np.where((np.abs(v[:,0])>.057)[:,None]&(v[:,2]<2.0)[:,None],C['white'],C['hair']),2,sub=1)
roots=hv[sc]; rn_=hn[sc]; pick=[]; order=np.argsort(roots[:,1]+rng.normal(0,.01,len(roots)))
for i in order:
    if all(np.linalg.norm(roots[i]-roots[j])> .0135 for j in pick): pick.append(i)
L={0:[],1:[]}
for i in pick:
    r,n=roots[i],rn_[i]; side=abs(r[0])>.052 and r[2]<2.02; ln=rng.uniform(.075,.115)*(1.15 if r[1]>-.02 else 1); back=np.array([r[0]*.5,1,-.12 if r[1]<0 else -.75]); back/=np.linalg.norm(back); lift=.034 if r[1]<-.09 else .014
    a=r-n*.006; b=r+n*(lift*.8)+back*ln*.28; d=r+back*ln+n*.018+np.array([r[0]*.35,0,rng.uniform(-.012,.018)]); e=r+back*ln*.66+n*(lift+.012); t,f=tube(bez(a,b,e,d,8),np.array([.003,.0085,.0112,.0115,.010,.0075,.0042,.0004])*rng.uniform(.9,1.2),6,.42,n); L[int(side)].append((t,f))
for k,l in L.items():
    if l: v,f=join(l); cc=np.tile(C['white' if k else 'hair'],(len(v),1)); h=rng.uniform(size=len(l)); cc=cc*np.repeat(np.where(h<.25,1.35 if not k else .8,1),[len(t) for t,_ in l])[:,None]; add('hair',v,f,bw('head',len(v)),cc,2)
# ── shirt: dark, the sleeves torn off, open at the neck
q,F,w,a,m=proxy('outfit_male_casualsuit06',p); q=Z(q); cm=comps(len(q),F); cnt=np.bincount(cm); top=cm==cnt.argmax(); up=w[:,[i for i,b in enumerate(BONES) if b['name'].startswith(('upperarm','lowerarm'))]].sum(1); cen=np.array([q[list(g)].mean(0) for g in F]); cup=np.array([up[list(g)].mean() for g in F]); ct=np.array([top[g[0]] for g in F]); N=normals(q,F); JAG=rng.uniform(-.12,.12,len(F))
neck=(cen[:,1]<-.02)&(np.abs(cen[:,0])<.012+.42*np.clip(cen[:,2]-1.60,0,1))
v,f,wv,ids=used(q,F,w,ct&(cup<.30+JAG)&~neck); v=v+N[ids]*(.006+.007*noise(v*[1,1,2.2],26,2)[:,None]); add('shirt',v,f,wv,np.where((noise(v,30,3)>.35)[:,None],C['shirt2'],C['shirt']),4,sub=1)
# ── trousers
k2=[(not top[g[0]]) for g in F]; v,f,wv,ids=used(q,F,w,k2); zz=v[:,2]; full=np.interp(zz,[.1,.25,.45,.62,.8,1.0,1.2],[.012,.012,.014,.03,.034,.02,.006]); fold=noise(v*[1,1,3.2],30,4)*np.interp(zz,[.1,.3,.6,.9,1.2],[.02,.018,.014,.008,.004]); v=v+N[ids]*(full+fold)[:,None]; add('trousers',v,f,wv,np.where((fold>.006)[:,None],C['trs'],C['trs2']),4,sub=1)
wst=v[v[:,2]>1.2]; an=np.linspace(0,2*np.pi,25)[:-1]; ring=np.array([[np.sin(a)*.215,-np.cos(a)*.17-.012,1.205] for a in an]); t,f=tube(np.vstack([ring,ring[:1]]),.02,6,.5); add('belt',t,f,near(t),C['ink'],6)
bx=lambda c,s:(np.array([[c[0]+s[0]*i,c[1]+s[1]*j,c[2]+s[2]*k] for i in(-1,1) for j in(-1,1) for k in(-1,1)]),[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)])
t,f=bx((0,-.2,1.205),(.045,.012,.028)); add('buckle',t,f,near(t),C['steel'],5,smooth=False)
# ── boots: a heavy shoe and a shaft over the trouser leg
q2,F2,w2,a,m=proxy('shoes_shoes01',p); q2=Z(q2); cm=comps(len(q2),F2); big=[k for k in set(cm) if (cm==k).sum()>400]
v,f,wv,_=used(q2,F2,w2,[cm[g[0]] in big for g in F2])
for s in (-1,1): i=np.sign(v[:,0])==s; c0=np.array([v[i][:,0].mean(),v[i][:,1].mean(),0]); v[i]=(v[i]-c0)*[1.22,1.16,1.35]+c0
v[:,2]+=.012; add('boots',v,f,wv,np.where((v[:,2]<.045)[:,None],C['sole'],C['boot']),6,sub=1)
for s,S in ((1,'L'),(-1,'R')):
    a,b=JZ[f'foot.{S}'][0],JZ[f'lowerleg01.{S}'][0]; pr=[(.06,.085),(.12,.086),(.2,.095),(.3,.108),(.38,.118),(.41,.124),(.405,.112)]; V=[];F_=[]
    for h,r in pr:
        c0=a+(b-a)*(h-a[2])/(b[2]-a[2])+[0,.012,0]
        for k in range(16): t=2*np.pi*k/16; V.append([c0[0]+np.sin(t)*r,c0[1]-np.cos(t)*r*1.08,h+(.02*np.cos(t) if h>.35 else 0)])
    F_=[(i*16+k,i*16+(k+1)%16,i*16+16+(k+1)%16,i*16+16+k) for i in range(len(pr)-1) for k in range(16)]; V=np.array(V); add('shaft',V,F_,bw(f'lowerleg02.{S}',len(V)),C['boot'],6,sub=1)
    for h in (.17,.29): 
        c0=a+(b-a)*(h-a[2])/(b[2]-a[2])+[0,.012,0]; r=np.interp(h,[x for x,_ in pr[:6]],[y for _,y in pr[:6]])+.006; rg=np.array([[c0[0]+np.sin(t)*r,c0[1]-np.cos(t)*r*1.08,h] for t in np.linspace(0,2*np.pi,17)]); t,f=tube(rg,.012,5,.6); add('strap',t,f,bw(f'lowerleg02.{S}',len(t)),C['sole'],6); t,f=bx((c0[0]+s*r*.5,c0[1]-r*.98,h),(.016,.01,.018)); add('clasp',t,f,bw(f'lowerleg02.{S}',len(t)),C['steel'],5,smooth=False)
# ── the coat: white, no sleeves, open in front, down to his shins, with a navy lining
op=(cen[:,1]<-.03)&(np.abs(cen[:,0])<np.interp(cen[:,2],[1.1,1.35,1.6,1.8],[.15,.135,.12,.12])); nk=(cen[:,2]>1.70)&(np.hypot(cen[:,0],cen[:,1]-.0)<.115)
v,f,wv,ids=used(q,F,w,ct&(cup<.42)&~op&~nk); v=v+N[ids]*.032
lp=loops(f)[0]; fr_=lambda s:min((i for i in lp if np.sign(v[i][0])==s and v[i][1]<-.05 and abs(v[i][0])<.26),key=lambda i:v[i][2]); a_,b_=lp.index(fr_(1)),lp.index(fr_(-1)); arc=lambda i,j:lp[i:j+1] if i<=j else lp[i:]+lp[:j+1]; A1,A2=arc(a_,b_),arc(b_,a_)[::-1]; hem=A1 if v[A1][:,2].mean()<v[A2][:,2].mean() else A2; print('hem',len(hem),v[hem][:,2].min().round(2),v[hem][:,2].max().round(2)); n=len(hem); ROW=15; V=[v];o=len(v); ff=list(f); tears=rng.uniform(0,1,n); wr=[wv]
prev=hem
for r in range(1,ROW+1):
    t=r/ROW; b=v[hem]; c0=np.array([0,0,0]); rad=b[:,:2]-c0[:2]; zz=b[:,2]*(1-t)+(.36+.09*np.sin(np.arange(n)*2.4)*(r==ROW)+.07*(tears>.6)*(r==ROW))*t; V.append(np.c_[rad*(1+.75*t**.9)+c0[:2]+np.c_[np.zeros(n),.05*t*np.ones(n)],zz]); wr.append(wv[hem]); cur=[o+(r-1)*n+k for k in range(n)]
    ff+=[(prev[k],cur[k],cur[k+1],prev[k+1]) for k in range(n-1)]; prev=cur
v=np.vstack(V); cw=np.vstack(wr); co=np.tile(C['ivory'],(len(v),1)); coat=add('coat',v,ff,cw,co,3,thick=.014); coat.pin=np.r_[np.ones(o)*1.,np.zeros(len(v)-o)]; coat.hem=hem; coat.n0=o; coat.rows=ROW
# front edges, from the neck to the hem, for the facing and its buttons
be={i for e in edges(f) for i in e}; front={}
for s in (-1,1):
    e=[i for i in be if np.sign(v[i][0])==s and v[i][1]<.06 and abs(v[i][0])<.24 and 1.16<v[i][2]<1.79 and wv[i][[BI['upperarm01.L'],BI['upperarm01.R'],BI['shoulder01.L'],BI['shoulder01.R']]].sum()<.75]; e.sort(key=lambda i:-v[i][2]); k=0 if s>0 else n-1; e=[i for i in e if v[i][2]>v[hem[k]][2]+.01]+[hem[k]]+[o+r*n+k for r in range(ROW)]; front[s]=e
coat.front=front

def lbs(g,A): return np.einsum('ij,jab,ib->ia',g.w,A,np.c_[g.v,np.ones(len(g.v))])
# torn threads round the armholes
sh=ff[:len(f)]; ah=[l for l in loops(f) if np.abs(v[l][:,0]).mean()>.2 and 1.35<v[l][:,2].mean()<1.8]; print('armholes',[len(l) for l in ah])
frv=[];frf=[];frw=[]
nn=normals(v[:o],f)
for l in ah:
    for i in range(len(l)):
        a,b=l[i],l[(i+1)%len(l)]; e=v[b]-v[a]
        if np.linalg.norm(e)>.12: continue
        out=np.cross(e,nn[a]); out/=np.linalg.norm(out)+1e-9; out*=np.sign(out[0]*v[a][0]) or 1; L_=rng.uniform(.03,.085); m_=(v[a]+v[b])/2+out*L_+nn[a]*rng.uniform(0,.02)+[0,0,-.02]; k=len(frv); frv+=[v[a]-out*.01,v[b]-out*.01,m_]; frw+=[cw[a],cw[b],(cw[a]+cw[b])/2]; frf.append((k,k+1,k+2))
if frv: add('fringe',frv,frf,frw,C['ivory'],3,thick=.008,smooth=False)
# the collar: high, navy inside, white along its edge, open in front
an=np.radians(np.linspace(38,322,29)); cv=[];cc=[]
prof=[(1.66,.205,.185,'navy2'),(1.71,.19,.172,'navy2'),(1.76,.185,.168,'navy'),(1.80,.200,.182,'navy'),(1.825,.216,.200,'navy'),(1.832,.226,.211,'ivory'),(1.824,.240,.226,'ivory'),(1.78,.238,.224,'ivory'),(1.73,.232,.22,'ivory'),(1.69,.24,.225,'ivory'),(1.62,.27,.225,'ivory')]
for h,rx,ry,k in prof:
    for a in an: d=(1-np.cos(a))/2; cv.append([np.sin(a)*rx,-np.cos(a)*ry+.055,h-.05*(1-d)**1.5+(.035*np.exp(-((abs(np.degrees(a)-180)-128)/14)**2) if h>1.8 else 0)]); cc.append(C[k])
m_=len(an); add('collar',cv,[(i*m_+j,i*m_+j+1,(i+1)*m_+j+1,(i+1)*m_+j) for i in range(len(prof)-1) for j in range(m_-1)],bw('spine01',len(cv))*.8+bw('neck01',len(cv))*.2,np.array(cc),3,sub=1)
# the tie, loose over his bare chest
def chest(x,zz): d=np.hypot(SK.v[:,0]-x,SK.v[:,2]-zz); return SK.v[(d<.035)][:,1].min()-.012
shirt=[g for g in OUT if g.name=='shirt'][0]
def front_y(x,zz): 
    y=0
    for g in (SK,shirt): d=np.hypot(g.v[:,0]-x,g.v[:,2]-zz); k=d<.035; y=min(y,g.v[k][:,1].min()) if k.any() else y
    return y-.014
pts=[(1.70,.026),(1.665,.034),(1.64,.024),(1.56,.036),(1.46,.045),(1.36,.055),(1.28,.06),(1.225,.0)]; tv=[];
for h,wd in pts:
    xo=.025*np.sin((1.7-h)*7); y=front_y(xo,h)
    for u in (-1,-.4,.4,1): tv.append([xo+u*wd,y-(.012 if abs(u)<.5 else 0)-(.014 if h>1.65 else 0),h])
tv=np.array(tv); add('tie',tv,[(i*4+j,i*4+j+1,i*4+j+5,i*4+j+4) for i in range(len(pts)-1) for j in range(3)],near(tv),np.array([C['tie2'] if i in(2,) or j==3 else C['tie'] for i in range(len(pts)) for j in range(4)]),5,thick=.012,sub=1)
for s_ in (-1,1): 
    r=np.array([[s_*x,front_y(s_*x,h)-.002,h] for x,h in((.02,1.70),(.07,1.735),(.12,1.765))]); r[-1][1]+=.02; t,f_=tube(r,[.016,.017,.014],5,.4,(0,-1,0)); add('tie',t,f_,near(t),C['tie'],5)
hb=[i for i,b in enumerate(BONES) if any(b['name'].startswith(n) for n in HEADB)]
for g in OUT:
    if g.name!='collar': k=g.w[:,hb].sum(1).clip(0,1)[:,None]; g.v=g.v+(g.v-JZ['head'][0])*(HS-1)*k
# what is worked out again from the coat in every frame: the white facing down both edges and the buttons on it
def trim(cvx):
    out=[]; vn=normals(cvx,ff)
    for s_,ch in front.items():
        P=cvx[ch]; N_=vn[ch]; k=np.exp(-.5*(np.arange(-6,7)/2.4)**2); k/=k.sum(); sm=lambda a:np.stack([np.convolve(np.pad(a[:,i],6,'edge'),k,'valid') for i in range(3)],1); P=sm(P);N_=sm(N_); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; u=np.linspace(0,s[-1],34); P=np.stack([np.interp(u,s,P[:,i]) for i in range(3)],1); N_=np.stack([np.interp(u,s,N_[:,i]) for i in range(3)],1); N_/=np.linalg.norm(N_,axis=1,keepdims=True)+1e-9
        t=np.gradient(P,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-9; side=np.cross(N_,t); side*=s_*np.sign((side[:18,0]).mean()) or 1; W_=np.interp(u/s[-1],[0,.08,.3,.42,1],[.05,.10,.115,.075,.06]); V=[];Cc=[]
        for a,b in ((-.12,-.006),(-.12,.02),(.5,.036),(1,.026),(1,.0)): V.append(P+side*(W_*a)[:,None]+N_*b); Cc.append(np.tile(C['ivory'],(34,1)))
        V=np.concatenate(V); F_=[(a*34+i,a*34+i+1,(a+1)*34+i+1,(a+1)*34+i) for a in range(4) for i in range(33)]; out.append(('facing',V,F_,np.concatenate(Cc),3))
        for i in (4,8,12,16): 
            c_=P[i]+side[i]*W_[i]*.52+N_[i]*.036; x,y=side[i],np.cross(N_[i],side[i]); an=np.linspace(0,2*np.pi,13)[:-1]; R_=[(.036,-.01),(.036,.012),(.028,.02),(.024,.012),(.012,.014),(0.001,.02)]; bv=np.array([c_+(x*np.cos(q)+y*np.sin(q))*r+N_[i]*h for r,h in R_ for q in an]); out.append(('button',bv,[(a*12+j,a*12+(j+1)%12,(a+1)*12+(j+1)%12,(a+1)*12+j) for a in range(5) for j in range(12)],np.repeat([C['shade'],C['steel'],C['white'],C['trs'],C['steel'],C['white']],12,0),5))
    return out
