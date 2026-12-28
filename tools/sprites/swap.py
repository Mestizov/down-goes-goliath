# puts the drawings of one attack into the sheet in place of another's: swap.py <sheet> <old> <new>
import sys; O,old,new=sys.argv[1:]; del sys.argv[2:]          # pack.py reads what is left
import pack,json,numpy as np; from PIL import Image
d=json.load(open(O+'.json')); W,H=d['w'],d['h']; S=[Image.open(f'{O}-{c}.webp') for c in 'abc']; a=np.array(S[0].convert('RGBA')); b,c=(np.array(q.convert('RGB')) for q in S[1:])
MORE=368; H=d['h']=H+MORE; assert H<=4096          # the sheet is full: a strip more at the bottom. An older phone takes 4096 at most
a=np.pad(a,((0,MORE),(0,0),(0,0))); b,c=(np.pad(q,((0,MORE//2),(0,0),(0,0))) for q in(b,c)); b[-MORE//2:]=(128,128,255)
at=d['clips']['move']['at']+3*d['poses'][old]
used=np.zeros((H//2,W//2),bool); 
for i,(x,y,w,h,*_) in enumerate(d['f']):
    if at<=i<at+3: a[y-1:y+h+1,x-1:x+w+1]=0; b[y//2:(y+h+1)//2,x//2:(x+w+1)//2]=(128,128,255); c[y//2:(y+h+1)//2,x//2:(x+w+1)//2]=0
    else: used[max(0,y//2-1):(y+h)//2+2,max(0,x//2-1):(x+w)//2+2]=1
R=[pack.one(f'H-{new}-{i}') for i in range(3)]; u8=lambda q:(np.clip(q,0,1)*255+.5).astype('uint8')
for i in sorted(range(3),key=lambda i:-R[i][1].shape[0]*R[i][1].shape[1]):
    n,A,B,C,ox,oy,k=R[i]; h,w=A.shape[:2]; hh,ww=h//2+2,w//2+2; I=np.pad(used.astype(np.int64).cumsum(0).cumsum(1),((1,0),(1,0))); free=(I[hh:,ww:]-I[:-hh,ww:]-I[hh:,:-ww]+I[:-hh,:-ww])==0; ys,xs=np.where(free)
    if not len(ys): sys.exit(f'no room for {n} {w}x{h}')
    X,Y=int(xs[0]),int(ys[0]); used[Y:Y+hh,X:X+ww]=1; x,y=X*2+2,Y*2+2; al=A[...,3:]; a[y:y+h,x:x+w]=u8(np.dstack([np.where(al>0,A[...,:3]/np.maximum(al,1e-3),0),al]))
    for s,q in((b,B),(c,C)): t=np.asarray(Image.fromarray(u8(q)).resize(((w+1)//2,(h+1)//2),Image.BOX)); s[y//2:y//2+t.shape[0],x//2:x//2+t.shape[1]]=t
    d['f'][at+i]=[x,y,w,h,*[round(float(v),2) if v%1 else int(v) for v in (ox,oy)],*([k] if k<1 else [])]; print(n,d['f'][at+i])
d['poses']={new if n==old else n:i for n,i in d['poses'].items()}
for q,n,ql in((a,'a',90),(b,'b',88),(c,'c',80)): Image.fromarray(q).save(f'{O}-{n}.webp',quality=ql,method=6)
json.dump(d,open(O+'.json','w'),separators=(',',':'))
