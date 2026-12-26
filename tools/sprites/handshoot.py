# The drawings of every attack (handmoves.py). handshoot.py [part of] [names...]
import shoot as sprite; sprite.HALF=648/312
from shoot import *; import arms; from handmoves import drawings,NAMES,IDLE as ID0
VIEW=np.array([np.sin(SIDE*D),np.cos(SIDE*D),0.]); RNG=np.array([.95,.66,1.,.74,.90,.62]); arm0=arms.arm; NOW={}
def pull(v,c,d,L,size,where):          # what is behind the middle of it is drawn out along the way it came, into a few long points
    e=np.cross(d,VIEW); e/=np.linalg.norm(e)+1e-9; s=(v-c)@d; h=(v-c)@e; back=np.clip((.16-s)/.62,0,1); q=h/size*2.4+2.6; i=np.floor(q).astype(int)%6; fr=q-np.floor(q); return v-d*(L*back**.8*RNG[i]*(1-np.abs(fr*2-1)**2.2)*where)[:,None]
def arm(S,E,W,side,bend0,twist,fist=.27,k=1.,open_=0):
    q='R' if side[0]<0 else 'L'; r=NOW.get('reach'+q,1); E2=S+(E-S)*r; W2=E2+(W-E)*r; L,ax=arm0(S,E2,W2,side,bend0,twist,fist=fist,k=NOW.get('thick'+q,1),open_=open_); sm=NOW.get('sm',{}).get(q)
    if sm is not None: d,l=sm; c=W2+ax[0]*.2; L=[(n,v if n=='arm' else pull(v,c,d,l,.22*max(1,fist/.27),np.linalg.norm(v-c,axis=1)<.75),f) for n,v,f in L]
    return L,ax
arms.arm=arm; fig0=sprite.figure
def fig(A,cl=None,p=None):
    NOW.clear(); NOW.update({k:v for k,v in p.items() if k[:5] in('reach','thick')}); NOW['sm']=p.get('path',{}); o=fig0(A,cl,p); f=p.get('path',{}).get('foot')
    if f:
        c,d,l=f; o=[(n,pull(v,c,d,l,.20,np.clip((.42-np.linalg.norm(v-c,axis=1))/.12,0,1)) if n in('boots','shoes','trousers','boot','shoe','sole','cuff') or 'boot' in n or 'shoe' in n else v,*r) for n,v,*r in o]
    return o
sprite.figure=fig
def at(A,b): return A[BI[b]]@np.r_[JZ[b][0],1]
def paths(p,s,ends):
    a,b=ends; A0,A1=(RG.solve(mixp(a,b,t))[0] for t in(.34,.86)); o={}
    for q in s:
        j={'L':'wrist.L','R':'wrist.R','l':'foot.L','r':'foot.R'}[q]; d=at(A1,j)-at(A0,j); l=np.linalg.norm(d)
        if l<.12: continue
        if q in 'LR': o[q]=(d/l,min(.62,l*.62))
        else: M=RG.solve(p)[0]; o['foot']=(at(M,j)+np.array([0,-.08,0]),d/l,min(.7,l*.8))
    return o
if __name__=='__main__':
    part,of=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (0,1); names=sys.argv[3:] or NAMES; os.makedirs('raw',exist_ok=True); s,mat,sel=setup(); s.render.threads_mode="FIXED"; s.render.threads=1; A0=RG.solve(ID0)[0]; calm=Sim(A0); t=0
    for k in range(20): calm.step(A0,1/24,(0,.4,0),t=t); t+=1/24
    X0,V0=calm.x.copy(),calm.v.copy()
    for n in names[part::of]:
        wind,mid,hit,ends=drawings(n); mid['path']=paths(mid,mid['smear'],ends); sim=Sim(A0); sim.x=X0.copy(); sim.v=V0.copy(); prev=A0; t=1.
        for i,(p,hold,wi,dt) in enumerate(((wind,3,(0,-.8,0),1/40),(mid,0,(0,2.5,.5),1/72),(hit,1,(0,3.5,.8),1/72))):
            A=RG.solve(p)[0]
            for k in range(3): sim.step(prev+(A-prev)*(k+1)/3,dt,wi,t=t,drag=5.); t+=dt
            for k in range(hold): sim.step(A,1/24,wi,t=t,drag=5.); t+=1/24
            prev=A; frame(s,mat,sel,A,sim.x,p,f'raw/H-{n}-{i}')
        print(n,flush=True)
