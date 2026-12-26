import numpy as np; from PIL import Image; from scipy import ndimage as nd
def load(b): return [np.asarray(Image.open(f'{b}-{n}.png').convert('RGBA'),np.float32)/255 for n in('col','nrm','aux','id')]
def srgb(c): return np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,1)**(1/2.4)-.055)
def clean(b):
    c,n,a,i=load(b); al=c[...,3]; col=srgb(np.where(al[...,None]>0,c[...,:3]/np.maximum(al,1e-3)[...,None],0)); N=n[...,:3]*2-1; N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-6; ao=nd.gaussian_filter(a[...,0],2.4); dep=a[...,1]; idm=i[...,1]; solid=al>.5
    df=lambda x,s:np.maximum(np.abs(x-np.roll(x,s,0)),np.abs(x-np.roll(x,s,1)))
    in_=solid&np.roll(solid,1,0)&np.roll(solid,1,1)&np.roll(solid,-1,0)&np.roll(solid,-1,1)
    e=(df(idm,1)>.012)&in_; dd=np.abs(dep*4-nd.uniform_filter(dep*4,3)); e|=(dd>.022)&in_
    dn=1-(N*np.roll(N,1,0)).sum(2); dn=np.maximum(dn,1-(N*np.roll(N,1,1)).sum(2)); e|=(dn>.24)&in_
    lap=nd.gaussian_filter(dep*4,1.6)-nd.gaussian_filter(dep*4,7); groove=np.clip((lap-.006)/.012,0,1)*in_          # where muscle dips into muscle
    line=nd.gaussian_filter(e.astype(np.float32),1.05)*2.1; line=np.clip(line,0,1)
    head=i[...,2]>.5; hz=np.isin(np.round((i[...,0]-.03)*16),[2]); zz=np.round((i[...,0]-.03)*16); skin=zz==1; ao=np.where(skin,.35+.65*ao,np.where(hz,.6+.4*ao,ao)); line=np.where(hz,line*.55,line)
    return col,N,ao,al,line,groove,np.round((i[...,0]-.03)*16).astype(int),dep
def half(x): x=x[:x.shape[0]//2*2,:x.shape[1]//2*2]; return (x[::2,::2]+x[1::2,::2]+x[::2,1::2]+x[1::2,1::2])/4
def shade(r,L=(-.45,.62,.64),lights=(),amb=(.36,.33,.62),key=(1.04,1.,.97)):
    col,N,ao,al,line,gr,z,dep=r; L=np.array(L)/np.linalg.norm(L); d=(N@L)*1.0-(1-ao)*.5-gr*.3; st=lambda x,t,w=.03:np.clip((x-t)/w,0,1)[...,None]
    sh=col*np.array(amb); mid=col*np.array([.66,.56,.80]); lit=col*np.array(key); o=sh+(mid-sh)*st(d,.0)+(lit-mid)*st(d,.36)
    H=np.array([L[0],L[1],L[2]+1]); H/=np.linalg.norm(H); sp=(N@H); glos=np.isin(z,[1,2,5,6])[...,None]; o=o+(1-o)*st(sp,.955,.012)*glos*.5
    for l,c,p in lights: l=np.array(l)/np.linalg.norm(l); k=N@l; rim=np.clip(1-N[...,2],0,1); o=o*(1-0)+np.array(c)*(st(k*rim,.38,.05)*p)+col*np.array(c)*st(k,.35,.05)*.25*p
    ink=col*np.array([.16,.12,.26]); o=o+(ink-o)*np.clip(line+gr*.45,0,1)[...,None]
    return np.clip(o,0,1),al
def outline(rgb,al,px=3,c=(.07,.05,.13)):
    big=nd.maximum_filter(al,footprint=nd.generate_binary_structure(2,1).astype(bool) if px==1 else np.hypot(*np.mgrid[-px:px+1,-px:px+1])<=px+.3); A=big; o=rgb*al[...,None]+np.array(c)*(A-al)[...,None]; return o,A
def pic(b,bg=(.16,.17,.30),**k):
    r=clean(b); o,al=shade(r,**k); o,A=outline(o,al); o=half(o);A=half(A); return np.clip(o+np.array(bg)*(1-A)[...,None],0,1)
