from mh import *
from collections import defaultdict
class G:   # a piece of the figure: points, faces, bone weights, a colour per point, how much each point glows, which part of the palette it is
    def __init__(s,name,v,f,w,col,zone,glow=0,sub=0,thick=0,smooth=True): 
        s.name=name;s.v=np.asarray(v,float);s.f=[tuple(q) for q in f];s.w=np.asarray(w,float);s.zone=zone;s.sub=sub;s.thick=thick;s.smooth=smooth
        col=np.asarray(col,float); s.col=np.tile(col,(len(s.v),1)) if col.ndim==1 else col; s.glow=np.full(len(s.v),float(glow)) if np.isscalar(glow) else glow; s.pin=None
def hexc(h): h=h.lstrip('#'); c=np.array([int(h[i:i+2],16)/255 for i in (0,2,4)]); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def bw(name,n): w=np.zeros((n,len(BONES))); w[:,BI[name]]=1; return w
def used(v,f,w,keep,*ex):
    f=[q for q,k in zip(f,keep) if k]; ids=np.array(sorted({i for q in f for i in q})); m=-np.ones(len(v),int); m[ids]=np.arange(len(ids)); return v[ids],[tuple(int(m[i]) for i in q) for q in f],w[ids],ids
def normals(v,f):
    n=np.zeros_like(v)
    for q in f:
        a=np.cross(v[q[1]]-v[q[0]],v[q[2]]-v[q[0]])
        if len(q)==4: a=a+np.cross(v[q[2]]-v[q[0]],v[q[3]]-v[q[0]])
        for i in q: n[i]+=a
    return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
def edges(f):
    e=defaultdict(int); d={}
    for q in f:
        for a,b in zip(q,q[1:]+q[:1]): e[min(a,b),max(a,b)]+=1; d[min(a,b),max(a,b)]=(a,b)
    return [d[k] for k,c in e.items() if c==1]
def loops(f):
    nx=defaultdict(list)
    for a,b in edges(f): nx[a].append(b)
    out=[]
    while nx:
        a=next(iter(nx)); l=[a]
        while nx.get(l[-1]):
            b=nx[l[-1]].pop(); 
            if not nx[l[-1]]: del nx[l[-1]]
            if b==a: break
            l.append(b)
        else:
            nx.pop(l[-1],None)
        out.append(l)
    return sorted(out,key=len,reverse=True)
def tube(path,rad,n=6,flat=1.,up=(0,0,1),cap=True):   # a round thing along a path
    path=np.asarray(path,float); m=len(path); rad=np.broadcast_to(rad,(m,)); V=[];F=[]; t=np.gradient(path,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-12; u=np.asarray(up,float)
    for i in range(m):
        s=np.cross(t[i],u); s/=np.linalg.norm(s)+1e-9; o=np.cross(s,t[i]); u=o
        for k in range(n): a=2*np.pi*k/n; V.append(path[i]+rad[i]*(np.cos(a)*s+np.sin(a)*o*flat))
    for i in range(m-1):
        for k in range(n): a=i*n+k;b=i*n+(k+1)%n; F.append((a,b,b+n,a+n))
    if cap: F.append(tuple(range(n))[::-1]); F.append(tuple((m-1)*n+k for k in range(n)))
    return np.array(V),F
def bez(a,b,c,d,n): t=np.linspace(0,1,n)[:,None]; a,b,c,d=map(np.asarray,(a,b,c,d)); return (1-t)**3*a+3*t*(1-t)**2*b+3*t*t*(1-t)*c+t**3*d
def join(L):
    V=[];F=[];o=0
    for v,f in L: V.append(v);F+=[tuple(i+o for i in q) for q in f];o+=len(v)
    return np.concatenate(V),F
