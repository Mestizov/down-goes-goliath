import numpy as np
from mh import BONES,BI
def rot(ax,a): ax=np.asarray(ax,float); ax=ax/(np.linalg.norm(ax)+1e-12); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
D=np.pi/180
def eul(p=0,t=0,r=0): return rot([0,0,1],t*D)@rot([1,0,0],p*D)@rot([0,1,0],r*D)   # p leans him forward, t turns him to his left, r tips him sideways
def aim(a,b): a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); c=np.cross(a,b); s=np.linalg.norm(c); return np.eye(3) if s<1e-6 else rot(c,np.arctan2(s,a@b))
nv=lambda v:np.asarray(v,float)/np.linalg.norm(v)
class Rig:
    def __init__(s,JZ):
        s.J=JZ; s.par=[BI[b['parent']] if b['parent'] else -1 for b in BONES]; s.order=[]; seen=set()
        def go(i):
            if i in seen: return
            if s.par[i]>=0: go(s.par[i])
            seen.add(i); s.order.append(i)
        for i in range(len(BONES)): go(i)
        s.h=np.array([JZ[b['name']][0] for b in BONES])
    def solve(s,P):
        # P: root pos/rot, spine, head, arms and legs. Returns a 3x4 for every bone
        J=s.J; R={}; sc={}
        def setl(n,m): R[n]=m
        rr=eul(*P.get('hip',(0,0,0))); sp=P.get('spine',(0,0,0)); k=['spine05','spine04','spine03','spine02','spine01']; 
        A=np.zeros((len(BONES),3,4)); G={}
        fixed={}   # turned to an exact way in the world
        for i in s.order:
            n=BONES[i]['name']; p=s.par[i]
            if p<0: M=rr; t=s.h[i]+np.array(P.get('at',(0,0,0)),float)
            else:
                Mp=A[p][:,:3]; t=Mp@s.h[i]+A[p][:,3]; M=Mp; S=n[-1]; 
                if n in k: M=Mp@eul(sp[0]/5,sp[1]/5,sp[2]/5)
                elif n.startswith('neck0'): h=P.get('neck',(0,0,0)); M=Mp@eul(h[0]/3,h[1]/3,h[2]/3)
                elif n=='head': 
                    M=eul(*P['look']) if 'look' in P else Mp
                elif n in('clavicle.L','clavicle.R'): u=P['sh'+S]; M=Mp@rot([0,1,0],(-u[0] if S=='L' else u[0])*D)@rot([0,0,1],(-u[1] if S=='L' else u[1])*D)
                elif n in('upperarm01.L','upperarm01.R'):
                    c=np.eye(3); d0=J['lowerarm01.'+S][0]-J['upperarm01.'+S][0]; M=c@rot(nv(P['up'+S]),P.get('tw'+S,0)*D)@aim(d0,np.array(P['up'+S],float))
                elif n in('lowerarm01.L','lowerarm01.R'):
                    c=np.eye(3); d0=J['wrist.'+S][0]-J['lowerarm01.'+S][0]; M=Mp@aim(d0,Mp.T@c@np.array(P['fo'+S],float))
                elif n in('lowerarm02.L','lowerarm02.R'): M=Mp@rot(J['wrist.'+S][0]-J['lowerarm01.'+S][0],P.get('ro'+S,0)*.5*D)
                elif n in('wrist.L','wrist.R'): M=Mp@rot(J['wrist.'+S][0]-J['lowerarm01.'+S][0],P.get('ro'+S,0)*.5*D)@aim(J['finger3-1.'+S][0]-J['wrist.'+S][0],(J['wrist.'+S][0]-J['lowerarm01.'+S][0])*.75+(J['finger3-1.'+S][0]-J['wrist.'+S][0])*.25)
                elif n.startswith('finger'):
                    f=P.get('fist'+S,1); a=J['finger2-1.'+S][0]; b=J['finger5-1.'+S][0]; w=J['wrist.'+S][0]; ax=nv(b-a)*(1 if S=='L' else -1); g=int(n[6]); q=int(n[8]); 
                    fd=nv((a+b)/2-w); pn=nv(np.cross(b-a,fd))*(-1 if S=='R' else 1)*s.curl; ln=J['finger3-2.'+S][0]-J['finger3-1.'+S][0]; ln=np.linalg.norm(ln)
                    if g>1: d0=J[f'finger{g}-1.{S}'][1]-J[f'finger{g}-1.{S}'][0]; M=Mp@rot(np.cross(nv(d0),pn),(82,98,58)[q-1]*f*D)
                    else: tg=[a+pn*ln*.55-fd*ln*.1,(a*.62+b*.38)+pn*ln*1.25+fd*ln*.25,(a*.3+b*.7)+pn*ln*1.25+fd*ln*.35][q-1]; fr=[J['finger1-1.'+S][0],a+pn*ln*.55-fd*ln*.1,(a*.62+b*.38)+pn*ln*1.25+fd*ln*.25][q-1]; d0=J[f'finger1-{q}.{S}'][1]-J[f'finger1-{q}.{S}'][0]; W3=G['wrist.'+S]; e_=np.linalg.norm(W3[:,0]); M=Mp@(np.eye(3)*(1-f)+f*np.eye(3)); M=aim(Mp@d0,(W3/e_)@(tg-fr))@Mp if f>.5 else Mp
                elif n in('upperleg01.L','upperleg01.R'):
                    a=t; foot=np.array(P['ft'+S][:3],float); L1=np.linalg.norm(J['lowerleg01.'+S][0]-J['upperleg01.'+S][0]); L2=np.linalg.norm(J['foot.'+S][0]-J['lowerleg01.'+S][0]); d=foot-a; D_=min(np.linalg.norm(d),(L1+L2)*.998); d=d/np.linalg.norm(d); x=(L1*L1-L2*L2+D_*D_)/(2*D_); h=np.sqrt(max(L1*L1-x*x,0)); pole=np.array(P.get('kn'+S,(.35 if S=='L' else -.35,-1,0)),float); pole=nv(pole-d*(pole@d)); knee=a+d*x+pole*h; s_kn=knee; M=aim(J['lowerleg01.'+S][0]-J['upperleg01.'+S][0],knee-a)
                    yaw=np.arctan2(pole[0],-pole[1]); M=M@rot([0,0,1],yaw*.7); M=aim(M@(J['lowerleg01.'+S][0]-J['upperleg01.'+S][0]),knee-a)@M; fixed[S]=(knee,a+d*D_)
                elif n in('lowerleg01.L','lowerleg01.R'): kn,fo=fixed[S]; M=aim(Mp@(J['foot.'+S][0]-J['lowerleg01.'+S][0]),fo-kn)@Mp
                elif n in('foot.L','foot.R'): q=P['ft'+S]; M=rot([0,0,1],q[4]*D)@rot([1,0,0],q[3]*D)
                elif n.startswith('toe1-1') or (n.startswith('toe') and '-1.' in n): M=Mp@rot([1,0,0],-max(0,P['ft'+S][3])*.8*D)
            e=P.get('big'+n[-1],1) if n.startswith('wrist') else None
            if e and e!=1: M=M*e
            G[n]=M; A[i][:,:3]=M; A[i][:,3]=t-M@s.h[i]
            # keep as a map from the rest pose to here
        return A,G
    curl=1; thumb=1
def mixp(a,b,t):
    o={}
    for k in {**a,**b}:
        x=a.get(k,b.get(k)); y=b.get(k,a.get(k)); o[k]=(np.asarray(x,float)*(1-t)+np.asarray(y,float)*t) if not np.isscalar(x) else x*(1-t)+y*t
    return o
