# all the pictures of him, cleaned, inked, cut out and put on one sheet, three times over: colour, which way each point faces with how sheltered it is, and what may be recoloured
from post import *; import json,sys,re,glob,os; from concurrent.futures import ProcessPoolExecutor
WHO=sys.argv[2] if len(sys.argv)>2 else 'talus'; PPM=156; HAND=bool(os.environ.get('HAND'))          # pack.py <where to> [nightveil|oathless]. HAND=1: inked as by hand (ink.py), with the hand-timed punch (hand.py)
if HAND: import ink as by_hand
if WHO=='talus': import poses; MV=list(poses.MOVES); CL=[('idle',8),('run',16),('hand',7) if HAND else ('punch',12),('move',len(MV))]; PRE=''; HALF=1.75
else: MV=[]; CL=[('idle',8),('run',16),({'nightveil':'slash','oathless':'cut'}[WHO],9)]; PRE=WHO+'-'; HALF={'nightveil':1.75,'oathless':2.35}[WHO]
ORG=(round(HALF*PPM),round(HALF*PPM)+round(.95*np.cos(np.radians(12))*PPM))
def one(n):
    col,N,ao,al,line,gr,z,dep=by_hand.ink('raw/'+PRE+n,n=='hand2') if HAND else clean('raw/'+PRE+n); ink=np.clip(line+gr*.4,0,1)[...,None]; a=col*(1-ink)+col*np.array([.15,.11,.24])*ink; rgb,A=by_hand.border(a,al) if HAND else outline(a,al,3,(.40,.31,.72) if WHO=='nightveil' else (.07,.05,.13)); sh=np.clip((1-ao)+gr*.5,0,1); sh=np.where(al>.3,sh,1); nx=np.where(al>.3,N[...,0],0); ny=np.where(al>.3,N[...,1],0); m=lambda k:np.where(z==k,al,0)*(1-ink[...,0]*.7)
    a4=np.dstack([rgb,A]); b=np.dstack([nx*.5+.5,ny*.5+.5,sh]); c=np.dstack([m(3),m(5),m(4)]) if WHO=='talus' else np.dstack([al*(1-ink[...,0]*.7),al*0,al*0]); a4,b,c=half(a4),half(b),half(c); ys,xs=np.where(a4[...,3]>.02); x0,x1,y0,y1=max(0,xs.min()-1),xs.max()+2,max(0,ys.min()-1),ys.max()+2; return n,a4[y0:y1,x0:x1],b[y0:y1,x0:x1],c[y0:y1,x0:x1],ORG[0]-x0,ORG[1]-y0
if __name__=='__main__':
    names=[f'{c}{i}' for c,n in CL for i in range(n)]
    with ProcessPoolExecutor(4) as ex: R=dict((r[0],r) for r in ex.map(one,names))
    W=2048; x=y=h=0; pos={}
    for n in sorted(names,key=lambda n:-R[n][1].shape[0]):
        hh,ww=R[n][1].shape[:2]
        if x+ww+2>W: x=0;y+=h;h=0
        pos[n]=(x+1,y+1); x+=ww+2; h=max(h,hh+2)
    H=(y+h+3)//4*4; S=[np.zeros((H,W,4),np.float32),np.full((H,W,3),(.5,.5,1.),np.float32),np.zeros((H,W,3),np.float32)]
    for n,(x,y) in pos.items():
        for s,q in zip(S,R[n][1:4]): s[y:y+q.shape[0],x:x+q.shape[1]]=q
    a=S[0]; al=a[...,3:]; a[...,:3]=np.where(al>0,a[...,:3]/np.maximum(al,1e-3),0); O=sys.argv[1]
    im=lambda q:Image.fromarray((np.clip(q,0,1)*255+.5).astype('uint8'))
    im(a).save(O+'-a.webp',quality=86,method=6); im(S[1]).save(O+'-b.webp',quality=80,method=6); im(S[2]).resize((W//2,H//2),Image.BOX).save(O+'-c.webp',quality=70,method=6)
    at=0; clips={}
    for c,n in CL: clips[c if c in('idle','run','move') else 'punch']=dict(at=at,n=n,**({'hand':1} if c=='hand' else {})); at+=n
    json.dump(dict(w=W,h=H,ppm=PPM,clips=clips,poses={n:i for i,n in enumerate(MV)},f=[[*pos[n],R[n][1].shape[1],R[n][1].shape[0],int(R[n][4]),int(R[n][5])] for n in names]),open(O+'.json','w'),separators=(',',':')); print(W,H)
