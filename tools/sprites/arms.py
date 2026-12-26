# His arms, built muscle by muscle in every pose: they keep their bulk however far he bends them, the wrist stays narrow and the fist is a fist
import numpy as np
from skimage.measure import marching_cubes
from rig import nv,rot,D
def perp(a,d): a=np.asarray(a,float)-d*(np.asarray(a,float)@d); l=np.linalg.norm(a); return a/l if l>1e-6 else a
def ell(P,c,ax,r):      # an egg: middle, three directions, three sizes
    q=(P-c)@np.stack(ax,1); k0=np.linalg.norm(q/r,axis=1); k1=np.linalg.norm(q/np.square(r),axis=1); return k0*(k0-1)/(k1+1e-9)
def cone(P,a,b,r0,r1): d=b-a; t=np.clip(((P-a)@d)/(d@d),0,1); return np.linalg.norm(P-a-t[:,None]*d,axis=1)-(r0+(r1-r0)*t)
def box(P,c,ax,h,r): q=np.abs((P-c)@np.stack(ax,1))-(np.asarray(h)-r); return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-r
def su(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def mesh(fn,pts,pad,st):
    lo=np.min(pts,0)-pad; hi=np.max(pts,0)+pad; n=np.ceil((hi-lo)/st).astype(int)+1; g=np.stack(np.meshgrid(*[lo[i]+st*np.arange(n[i]) for i in range(3)],indexing='ij'),-1).reshape(-1,3); s=np.concatenate([fn(c) for c in np.array_split(g,max(1,len(g)//200000))]).reshape(n)
    v,f,_,_=marching_cubes(s,0); return v*st+lo,[tuple(map(int,q[::-1])) for q in f]
def arm(S,E,W,side,bend0,twist,fist=.27,k=1.,open_=0):
    # S shoulder, E elbow, W wrist; side is away from his body; bend0 where the elbow would point if the arm were straight; twist turns the fist: 0 thumb up, 90 palm down
    u=nv(E-S); w=nv(W-E); Lu=np.linalg.norm(E-S); Lf=np.linalg.norm(W-E); bend=np.arccos(np.clip(u@w,-1,1)); b=perp(w,u) if bend>.12 else perp(bend0,u); h=np.cross(u,b); lat=perp(side,u); flex=np.clip(bend/1.8,0,1)
    top=perp(-u,w) if bend>.12 else b; hh=np.cross(w,top); sg=np.sign(hh@side) or 1; out=hh*sg      # on the forearm: towards the thumb, and outward
    a=twist*D*sg; tdir=np.cos(a)*top-np.sin(a)*out; back=np.cos(a)*out+np.sin(a)*top                  # palm to his body, then turned down
    def limb(P):
        d=su(cone(P,S,E,.105*k,.08*k),cone(P,E,W+w*.02,.085*k,.068*k),.05)
        tri=su(ell(P,S+u*.47*Lu-b*.066*k+h*.03,(u,b,h),np.array([.20,.10,.095])*k),ell(P,S+u*.50*Lu-b*.062*k-h*.035,(u,b,h),np.array([.17,.095,.09])*k),.012)
        bi=ell(P,S+u*(.60-.04*flex)*Lu+b*(.062+.02*flex)*k,(u,b,h),np.array([.165-.02*flex,.098+.018*flex,.105])*k)
        d=su(d,tri,.030); d=su(d,bi,.016)
        dl=su(ell(P,S+u*.085+lat*.045,(u,lat,np.cross(u,lat)),np.array([.215,.140,.150])*k),ell(P,S+u*.05+lat*.02-np.cross(u,lat)*.06,(u,lat,np.cross(u,lat)),np.array([.18,.12,.10])*k),.02); d=su(d,dl,.014)
        br=ell(P,E+w*.23*Lf+top*.045*k+out*.028*k,(w,top,out),np.array([.200,.088,.088])*k); ext=ell(P,E+w*.30*Lf-top*.028*k+out*.050*k,(w,top,out),np.array([.185,.085,.075])*k); fl=ell(P,E+w*.27*Lf-top*.03*k-out*.045*k,(w,top,out),np.array([.18,.09,.085])*k)
        f=su(su(br,ext,.014),fl,.018); d=su(d,f,.022); return su(d,cone(P,E-b*.03,E-b*.045+w*.05,.062*k,.05*k),.03)
    F=fist; o=W-w*.02; at=lambda x,y,z:o+w*x*F+back*y*F+tdir*z*F
    parts=[('arm',*mesh(limb,np.array([S,E,W]),.24*k,.0075))]
    palm=lambda P:su(su(box(P,at(.40,.06,-.01),(w,back,tdir),np.array([.40,.25,.46])*F,.17*F),cone(P,W-w*.05,at(.25,.02,0),.066*k,.27*F),.05),ell(P,at(.30,-.22,.36),(w,back,tdir),np.array([.27,.18,.19])*F),.02)
    parts.append(('hand',*mesh(palm,np.array([W,at(.8,.3,.5),at(.8,-.4,-.5)]),.09,.0065)))
    if open_:          # an open hand: the fingers a little bent and a little apart, the thumb out to the side
        for i,z in enumerate((.36,.12,-.12,-.35)):
            r=(.135,.140,.134,.118)[i]*F; l=(.92,1.,.94,.76)[i]; a_,b_,c_=at(.72,.08,z),at(.72+.52*l,.04,z*1.45),at(.72+.98*l,-.16,z*1.75)
            fn=lambda P,a_=a_,b_=b_,c_=c_,r=r:su(cone(P,a_,b_,r*1.12,r),cone(P,b_,c_,r,r*.78),.010); parts.append((f'finger{i}',*mesh(fn,np.array([a_,b_,c_]),r*1.4,.006)))
        t=[at(.12,-.06,.46),at(.42,-.16,.80),at(.74,-.22,.98)]; r=.142*F; parts.append(('thumb',*mesh(lambda P:su(cone(P,t[0],t[1],r*1.15,r*1.02),cone(P,t[1],t[2],r*1.02,r*.82),.012),np.array(t),r*1.5,.006))); return parts,(w,back,tdir)
    for i,z in enumerate((.36,.12,-.12,-.35)):
        x=(.0,.03,.0,-.06)[i]; r=(.142,.146,.140,.125)[i]*F; a_,b_,c_=at(.76+x,.21,z),at(.88+x,-.25,z*.97),at(.45,-.36,z*.95)
        fn=lambda P,a_=a_,b_=b_,c_=c_,r=r:su(su(cone(P,a_,b_,r*1.10,r),cone(P,b_,c_,r,r*.92),.008),np.linalg.norm(P-a_-back*.02*F,axis=1)-r*1.18,.01); parts.append((f'finger{i}',*mesh(fn,np.array([a_,b_,c_]),r*1.4,.006)))
    t=[at(.16,-.10,.50),at(.50,-.30,.54),at(.72,-.50,.18)]; r=.135*F; parts.append(('thumb',*mesh(lambda P:su(cone(P,t[0],t[1],r*1.15,r*1.02),cone(P,t[1],t[2],r*1.02,r*.88),.012),np.array(t),r*1.5,.006))); return parts,(w,back,tdir)
