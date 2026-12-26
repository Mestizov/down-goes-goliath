# Nightveil and Oathless: shoot2.py <who> <idle|run|the attack> <part> <of>, pictures into raw/<who>-<clip><i>-*.png
import sys,importlib,os; import numpy as np
who,clip=sys.argv[1:3]; part,of=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>4 else (0,1); H=importlib.import_module(who); P=importlib.import_module({'nightveil':'nightposes','oathless':'oathposes'}[who]); import studio as st; from rig import mixp
def clips(c):
    if c=='idle': return [mixp(P.IDLE,P.IDLE2,(1-np.cos(i/8*2*np.pi))/2) for i in range(8)],9
    if c=='run': a=[P.R1,P.R2,P.R3,P.R4]; a+=[P.flip(q) for q in a] if not hasattr(P,'RUN2') else P.RUN2; return [q for i in range(8) for q in (a[i],mixp(a[i],a[(i+1)%8],.5))],26
    return getattr(P,c.upper()),20
if __name__=='__main__':
    os.makedirs('raw',exist_ok=True); s,mat,sel=st.setup(H.C['navy']); L,fps=clips(clip); A=[H.b.rig.solve(p)[0] for p in L]; wd=H.WIND[clip]; loop=clip in('idle','run'); t=0; adv=lambda A_,dt:[c.step(A_,dt,wd,t=t) for c in H.b.cloth]
    for c in H.b.cloth: c.start(A[0])
    for k in range(26): adv(A[0],1/24); t+=1/24
    for rep in range(3 if loop else 1):
        for i,a in enumerate(A):
            n=1 if clip=='run' else 2; pr=A[i-1] if i or loop else a
            for k in range(n): adv(pr*(1-(k+1)/n)+a*(k+1)/n,1/fps/n); t+=1/fps/n
            for k in range(0 if loop else P.HOLD.get(i,0)): adv(a,1/24); t+=1/24
            if rep==(2 if loop else 0) and i%of==part: st.frame(s,mat,sel,H.figure(a,L[i]),H.HALF,f'raw/{who}-{clip}{i}')
