# The same pictures inked the way an artist would: a few big shadow shapes instead of every crease, only the lines that matter, and a heavy line round him that swells on the shadow side
from post import *; import sys
def ink(b,smear=False):
    c,n,a,i=load(b); al=c[...,3]; solid=al>.5; col=srgb(np.where(al[...,None]>0,c[...,:3]/np.maximum(al,1e-3)[...,None],0)); N=n[...,:3]*2-1; N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-6; z=np.round((i[...,0]-.03)*16).astype(int); idm=np.round(i[...,1]*255).astype(int); dep=a[...,1]*4; ao=a[...,0]
    # which way things face, smoothed inside each thing, so that light falls in large clean shapes
    out=N.copy(); wide={1:9,3:11,5:4,2:5}; M=np.zeros_like(N)
    for k in np.unique(idm[solid]):
        m=(idm==k)&solid
        if m.sum()<40: continue
        zz=int(np.bincount(np.clip(z[m],0,15)).argmax()); s=wide.get(zz,7); ys,xs=np.where(m); y0,y1,x0,x1=max(0,ys.min()-30),ys.max()+31,max(0,xs.min()-30),xs.max()+31; q=m[y0:y1,x0:x1].astype(np.float32); w=nd.gaussian_filter(q,s)+1e-4; g=np.dstack([nd.gaussian_filter(N[y0:y1,x0:x1,e]*q,s)/w for e in range(3)]); mm=q>0; out[y0:y1,x0:x1][mm]=g[mm]
    out/=np.linalg.norm(out,axis=2,keepdims=True)+1e-6; N=out*.82+N*.18; N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-6
    path=(z==7)&solid; N[path]=(.0,.72,.69); ao=np.where(path,1.,ao)          # what a blade leaves behind it is flat light
    in_=nd.binary_erosion(solid,iterations=2); df=lambda x,s:np.maximum(np.abs(x-np.roll(x,s,0)),np.abs(x-np.roll(x,s,1)))
    step=np.abs(dep-nd.uniform_filter(dep,3)); part=(df(idm,1)>2)&in_; deep=(step>.030)&in_
    # small things keep a thin line, big overlaps get a thick one; specks go
    e=deep|part; lab,k=nd.label(e,np.ones((3,3))); size=np.bincount(lab.ravel()); e&=size[lab]>(60 if not smear else 160); over=nd.gaussian_filter((deep&(step>.09)).astype(np.float32),2.0)*2.6; line=np.clip(nd.gaussian_filter(e.astype(np.float32),1.2)*2.3+over*(0 if smear else 1),0,1)
    hair=z==2; line=np.where(hair,line*.5,line)
    if smear: line*=.55
    # sheltered places become one flat dark shape with a clean border
    sh=nd.gaussian_filter(np.where(solid,ao,1.),6); lap=nd.gaussian_filter(dep,2.4)-nd.gaussian_filter(dep,14); dark=np.clip((.60-sh)/.03,0,1); dark=np.maximum(dark,np.clip((lap-.022)/.006,0,1)*(z==1)*(0 if smear else 1)); dark=np.where(hair,dark*.6,dark)
    return col,N,1-dark*.72,al,line,np.zeros_like(al),z,dep
def border(rgb,al,c=(.05,.035,.10)):          # thin where the light comes from, heavy underneath and behind
    A=al; o=rgb*al[...,None]; r=6; Y,X=np.mgrid[-r:r+1,-r:r+1]; thin=nd.maximum_filter(al,footprint=np.hypot(X,Y)<=3.2); fat=nd.maximum_filter(al,footprint=np.hypot(X+1.6,Y-2.2)<=1) ; fat=nd.shift(nd.maximum_filter(al,footprint=np.hypot(X,Y)<=3.6),(2.4,-1.6),order=1); B=np.maximum(thin,fat); return o+np.array(c)*(B-al)[...,None],B
