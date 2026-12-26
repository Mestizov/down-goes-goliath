# all the pictures of him, cleaned, inked, cut out and put on one sheet, three times over: colour, which way each point faces with how sheltered it is, and what may be recoloured
from post import *; import json,sys,re,glob,os; from concurrent.futures import ProcessPoolExecutor; from fit import fit
WHO=sys.argv[2] if len(sys.argv)>2 else 'talus'; PPM=156          # pack.py <where to> [nightveil|oathless]. All are inked as by hand (ink.py)
import ink as by_hand
if WHO=='talus': import handmoves; MV=handmoves.NAMES; BLOW=('hand',range(7)); PRE=''; HALF,MOVE=1.75,648/312
else: import slimmoves; MV=list(slimmoves.HERO[WHO][0]); BLOW={'nightveil':('slash',(0,1,'H-shadowslash-1','H-shadowslash-2',6,7,8)),'oathless':('cut',(0,1,'H-firstcut-1','H-firstcut-2',6,7,8))}[WHO]; PRE=WHO+'-'; HALF={'nightveil':1.75,'oathless':2.35}[WHO]
CL=[('idle',range(8)),('run',range(16)),BLOW,('H',MV)]
ORG=(round(HALF*PPM),round(HALF*PPM)+round(.95*np.cos(np.radians(12))*PPM))
def one(n):          # a drawing of an attack is called H-name-0, 1 or 2
    m_=MOVE if WHO=='talus' else slimmoves.ROOM[WHO].get(n[2:-2],slimmoves.SIZE[WHO]); org=ORG if not n.startswith('H-') else(round(m_*PPM),round(m_*PPM)+ORG[1]-ORG[0])
    col,N,ao,al,line,gr,z,dep=by_hand.ink('raw/'+PRE+n,n=='hand2' or n.startswith('H-') and n.endswith('-1')); ink=np.clip(line+gr*.4,0,1)[...,None]; a=col*(1-ink)+col*np.array([.15,.11,.24])*ink; rgb,A=by_hand.border(a,al,(.40,.31,.72) if WHO=='nightveil' else (.05,.035,.10)); sh=np.clip((1-ao)+gr*.5,0,1); sh=np.where(al>.3,sh,1); nx=np.where(al>.3,N[...,0],0); ny=np.where(al>.3,N[...,1],0); m=lambda k:np.where(z==k,al,0)*(1-ink[...,0]*.7)
    a4=np.dstack([rgb,A]); b=np.dstack([nx*.5+.5,ny*.5+.5,sh]); c=np.dstack([m(3),m(5),m(4)]); a4,b,c=half(a4),half(b),half(c)
    k=.75 if n.startswith('H-') and n.endswith('-1') else 1          # a smear is seen for a thirtieth of a second: it may be smaller, so that the sheet still fits an older phone
    if k<1: g=lambda q:np.dstack([np.asarray(Image.fromarray(q[...,e].astype(np.float32)).resize((round(q.shape[1]*k),round(q.shape[0]*k)),Image.BOX)) for e in range(q.shape[2])]); a4,b,c=g(a4),g(b),g(c)
    ys,xs=np.where(a4[...,3]>.02); min(ys.min(),xs.min(),a4.shape[0]-1-ys.max(),a4.shape[1]-1-xs.max())<2 and print('runs off its picture:',n,flush=True); x0,x1,y0,y1=max(0,xs.min()-1),xs.max()+2,max(0,ys.min()-1),ys.max()+2; return n,a4[y0:y1,x0:x1],b[y0:y1,x0:x1],c[y0:y1,x0:x1],org[0]*k-x0,org[1]*k-y0,k
if __name__=='__main__':
    names=[n for c,k in CL for n in ([i if type(i) is str else f'{c}{i}' for i in k] if c!='H' else [f'H-{m}-{i}' for m in MV for i in range(3)])]
    with ProcessPoolExecutor(4) as ex: R=dict((r[0],r) for r in ex.map(one,dict.fromkeys(names)))
    W=4096; sz={n:(R[n][1].shape[1]+2,R[n][1].shape[0]+2) for n in names}
    for bottom in range(3712 if WHO=='talus' else int(sum(w*h for w,h in sz.values())/W*1.07)//64*64+64,8192,64):
        pos=fit(sz,W,bottom)
        if pos: break
    pos={n:(x+1,y+1) for n,(x,y) in pos.items()}
    H=(bottom+3)//4*4; S=[np.zeros((H,W,4),np.float32),np.full((H,W,3),(.5,.5,1.),np.float32),np.zeros((H,W,3),np.float32)]
    for n,(x,y) in pos.items():
        for s,q in zip(S,R[n][1:4]): s[y:y+q.shape[0],x:x+q.shape[1]]=q
    a=S[0]; al=a[...,3:]; a[...,:3]=np.where(al>0,a[...,:3]/np.maximum(al,1e-3),0); O=sys.argv[1]
    im=lambda q:Image.fromarray((np.clip(q,0,1)*255+.5).astype('uint8'))
    im(a).save(O+'-a.webp',quality=86,method=6); im(S[1]).resize((W//2,H//2),Image.BOX).save(O+'-b.webp',quality=80,method=6); im(S[2]).resize((W//2,H//2),Image.BOX).save(O+'-c.webp',quality=70,method=6)
    at=0; clips={}
    for c,n in((c,len(k)*(3 if c=='H' else 1)) for c,k in CL): clips[{'H':'move'}.get(c,c if c in('idle','run') else 'punch')]=dict(at=at,n=n); at+=n
    json.dump(dict(w=W,h=H,ppm=PPM,clips=clips,poses={n:i for i,n in enumerate(MV)},f=[[*pos[n],R[n][1].shape[1],R[n][1].shape[0],*[round(float(v),2) if v%1 else int(v) for v in R[n][4:6]],*([R[n][6]] if R[n][6]<1 else [])] for n in names]),open(O+'.json','w'),separators=(',',':')); print(W,H)
