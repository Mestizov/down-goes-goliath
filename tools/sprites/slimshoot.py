# The drawings of every attack of Nightveil and Oathless: slimshoot.py <who> <part> <of> [names...]; with SMALL=1 one small quick look at each, into small/
import sys,importlib,os; import numpy as np
who=sys.argv[1]; part,of=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (0,1); SMALL='SMALL' in os.environ
H=importlib.import_module(who); import studio as st,rn; from rig import mixp,D,nv; from mh import BONES,BI; from slimmoves import HERO,ROOM,SIZE; import bpy
MV,PO=HERO[who]; names=sys.argv[4:] or list(MV); LONG={'nightveil':.64,'oathless':1.62}[who];  EDGE,TAIL=(H.C['steel'],H.C['lilac']) if who=='nightveil' else (H.C['white'],H.C['red3'])
KEY='knife' if who=='nightveil' else 'blade'; VIEW=np.array([np.sin(st.SIDE*D),np.cos(st.SIDE*D),0.]); J=H.b.J; VIA=dict(over=(0,-.25,1.),under=(0,-.25,-1.),side=(0,0,0))
idx=lambda *k:[i for i,q in enumerate(BONES) if q['name'].startswith(k)]
SPOT={s:([i for i in idx('lowerarm') if BONES[i]['name'].endswith(s)],[i for i in idx('wrist','finger','metacarpal') if BONES[i]['name'].endswith(s)]) for s in 'LR'}
def turn(a,b,t,via):          # from one direction to another as an arm would go: round, not straight through the body
    a,b=nv(a),nv(b); c=np.clip(a@b,-1,1)
    if c<-.2 and np.any(via): m=nv(nv(a+b)*.4+np.array(via)) if np.linalg.norm(a+b)>.05 else nv(via); return turn(a,m,t*2,(0,0,0)) if t<.5 else turn(m,b,t*2-1,(0,0,0))
    if c<-.97: b=nv(b+np.array([.3,-.3,.1])); c=a@b
    w=np.arccos(c); return a if w<1e-3 else (np.sin((1-t)*w)*a+np.sin(t*w)*b)/np.sin(w)
def between(a,b,t,via):
    o=mixp(a,b,t)
    for k in o:
        if k[:-1] in('up','fo','knife','blade') and k in a and k in b: v=np.array(VIA[via],float); v[0]=-.5*(k[-1]=='R')+.5*(k[-1]=='L') if via=='side' else 0; v=v if via!='side' else v+np.array([0,-.8,0]); o[k]=turn(a[k],b[k],t,v)
    return o
def solve(p):
    A=H.b.rig.solve(p)[0]
    for s in 'LR':          # a longer arm: elbow and wrist slide out along their own bones
        r=p.get('reach'+s,1); f=lambda n:A[BI[n+'.'+s]]@np.r_[J[n+'.'+s][0],1]; S,E,Wr=f('upperarm01'),f('lowerarm01'),f('wrist')
        if r!=1: e=(E-S)*(r-1); w=e+(Wr-E)*(r-1); A[SPOT[s][0],:,3]+=e; A[SPOT[s][1],:,3]+=w
    return A
def at(A,b): return A[BI[b]]@np.r_[J[b][0],1]
RNG=np.array([.95,.60,1.,.70,.88,.55])
def pull(v,c,d,L,size,where): e=np.cross(d,VIEW); e/=np.linalg.norm(e)+1e-9; s=(v-c)@d; h=(v-c)@e; back=np.clip((.06-s)/.34,0,1); q=h/size*2.4+2.6; i=np.floor(q).astype(int)%6; fr=q-np.floor(q); return v-d*(L*back**.8*RNG[i]*(1-np.abs(fr*2-1)**2.2)*where)[:,None]
def swing(a,b,s,via,t1):          # the path of a blade: a sickle, full behind the blade and drawn out to a few points where it came from
    n=15; T=np.linspace(max(0,t1-.62),t1,n); K=[between(a,b,t,via) for t in T]; W=np.array([at(solve(p),'wrist.'+s) for p in K]); d=np.array([nv(p[KEY+s]) for p in K]); o=[]
    for i,(u0,u1,far) in enumerate(((.80,1.06,1.),(.56,.77,.72),(.30,.54,.86),(.14,.27,.5))):
        k=np.clip((np.linspace(0,1,n)-(1-far))/far,0,1); mid=(u0+u1)/2+(u1-u0)*.25*(1-k); hw=(u1-u0)/2*k**.7; keep=np.where(k>0)[0]; keep=np.r_[max(0,keep[0]-1),keep]; V=np.concatenate([W[keep]+d[keep]*((mid+q*hw)[keep]*LONG)[:,None] for q in(-1,1)]); m=len(keep); V[:,2]=np.maximum(V[:,2],.03); c=np.tile(EDGE*k[keep][:,None]**.8+TAIL*(1-k[keep][:,None]**.8),(2,1)); o.append(('swing',V,[(j,j+1,m+j+1,m+j) for j in range(m-1)],c,7,0,.007,False))
    return o
def figure(A,p):
    o=[]; k=p.get('long',1)
    for n,v,*r in H.figure(A,p):
        if n in('blade',) and k!=1:
            s='R' if KEY+'L' not in p or np.linalg.norm(v.mean(0)-at(A,'wrist.R'))<np.linalg.norm(v.mean(0)-at(A,'wrist.L')) else 'L'; d=nv(p[KEY+s]); c=at(A,'wrist.'+s); h=(v-c)@d; v=v+d*((h*(k-1))*(h>.08))[:,None]
        if n=='blade' and p.get('stuck'): v=np.c_[v[:,:2],np.maximum(v[:,2],0)]          # driven into the street
        for q,(c,d,l) in p.get('path',{}).items():
            r_=np.linalg.norm(v-c,axis=1); foot=q in 'lr'
            if n not in('blade','hilt','cloak','coat','scarf','hair','sleeve','grip','wrap','guard','pommel'): v=pull(v,c,d,l,.13,np.clip(((.34 if foot else .26)-r_)/.10,0,1))
        o.append((n,v,*r))
    return o+p.get('swing',[])
def drawings(n):
    s,via,a,b=MV[n]; full=lambda p:{**dict(opL=0,opR=0,reachL=1,reachR=1,long=1),**({'bladeR':PO.IDLE['bladeR']} if who=='oathless' else {}),**p}; a,b=full(a),full(b)
    for q in s:
        if q in 'LR': b['reach'+q]=1.12
    b['at']=(b['at'][0],b['at'][1]*1.08,b['at'][2]); b['long']=1.45 if who=='nightveil' else 1.10; mid=between(a,b,.70,via); A0,A1=(solve(between(a,b,t,via)) for t in(.40,.86)); mid['path']={}; mid['swing']=[]; mid['long']=1.2 if who=='nightveil' else 1.04
    for q in 'LR':
        if KEY+q in b and KEY+q in a: 
            if q in s: mid['swing']+=swing(a,b,q,via,.70)
        elif KEY+q in mid: del mid[KEY+q]          # it has left the hand
        if q in s and KEY+q not in mid: d=at(A1,'wrist.'+q)-at(A0,'wrist.'+q); l=np.linalg.norm(d); d/=l+1e-9; mid['path'][q]=(at(solve(mid),'wrist.'+q)+d*.05,d,min(.55,l*.9))
    for q in s:
        if q in 'lr': j='foot.'+q.upper(); d=at(A1,j)-at(A0,j); l=np.linalg.norm(d); mid['path'][q]=(at(solve(mid),j),d/l,min(.7,l*.9))
    return a,mid,b
if __name__=='__main__':
    os.makedirs('raw',exist_ok=True); os.makedirs('small',exist_ok=True); st.PPM=90 if SMALL else 312; s,mat,sel=st.setup(H.C['navy']); s.render.threads_mode='FIXED'; s.render.threads=1; cl=H.b.cloth; A0=solve(PO.IDLE); t=0
    if SMALL: rn_=st.frame
    for c in cl: c.start(A0)
    for k in range(20):
        for c in cl: c.step(A0,1/24,(0,1.2,.1),t=t)
        t+=1/24
    X0=[(c.x.copy(),c.v.copy()) for c in cl]
    for n in names[part::of]:
        prev=A0; t=1.
        for c,(x,v) in zip(cl,X0): c.x=x.copy(); c.v=v.copy(); c.A=A0
        for i,(p,hold,wi,dt) in enumerate(zip(drawings(n),(4,0,2),((0,-.6,.1),(0,3.2,.6),(0,4.4,1.)),(1/40,1/60,1/60))):
            A=solve(p)
            for k in range(3):
                for c in cl: c.step(prev+(A-prev)*(k+1)/3,dt,wi,t=t)
                t+=dt
            for k in range(hold):
                for c in cl: c.step(A,1/24,wi,t=t)
                t+=1/24
            prev=A; f=f'{"small" if SMALL else "raw"}/{who}-H-{n}-{i}'
            if 'MISSING' not in os.environ or not os.path.exists(f+'-id.png'): st.frame(s,mat,sel,figure(A,p),ROOM[who].get(n,SIZE[who]),f)
        print(n,flush=True)
