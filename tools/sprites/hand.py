# One punch the way it would be animated by hand: few drawings, each a strong pose, and one smear. hand.py [part of]
from shoot import *; import arms
from poses import IDLE,P0,P1,P2,P3,P4,w
WIND=w(P1,at=(-.03,.22,-.34),hip=(6,34,-6),spine=(20,40,-8),neck=(-4,-26,0),look=(-10,-4,0),shR=(16,-26),upR=(-.62,.74,.02),foR=(-.10,.42,.90),upL=(.62,-.60,-.50),foL=(-.10,-.98,.14),ftL=(.30,-.42,.34,-30,10),ftR=(-.40,.50,.115,0,-60),knL=(.3,-1,.2),roR=70,roL=60,bigR=1.35,bigL=1.05)
SMEAR=w(P2,at=(.03,-.22,-.30),hip=(18,-14,4),spine=(22,-20,2),look=(-8,-2,0),shR=(4,30),upR=(-.10,-.95,-.05),foR=(.24,-.96,.02),bigR=1.45,reach=1.12,thick=1.12,smear=.92)
HIT=w(P2,at=(.05,-.50,-.38),hip=(26,-34,6),spine=(20,-52,6),neck=(-16,16,0),look=(-4,-2,0),shR=(0,48),upR=(.12,-.99,.02),foR=(.26,-.96,.03),upL=(.52,.84,.10),foL=(.10,.20,-.97),ftL=(.30,-.92,.115,0,8),ftR=(-.32,.86,.20,52,-26),bigR=1.95,bigL=.92,reach=1.24,thick=1.26)
HIT2=w(HIT,at=(.05,-.45,-.36),spine=(22,-48,6),bigR=1.62,reach=1.12,thick=1.14)
FOLLOW=w(P4,at=(.05,-.36,-.34),hip=(24,-32,6),spine=(38,-54,10),upR=(.24,-.70,-.67),foR=(.86,-.42,-.28),bigR=1.2,ftR=(-.32,.70,.17,38,-28))
BACK=mixp(FOLLOW,IDLE,.62)
SEQ=[WIND,SMEAR,HIT,HIT2,FOLLOW,BACK]; LEAD=mixp(IDLE,WIND,.6); SEQ=[LEAD]+SEQ          # lead, wind, smear, hit, hit2, follow, back
arm0=arms.arm
def arm(S,E,W,side,bend0,twist,fist=.27,k=1.,open_=0):
    L,ax=arm0(S,E,W,side,bend0,twist,fist=fist,k=k,open_=open_); s=arm.smear
    if s and side[0]<0:          # his right fist, drawn as the path it has just taken: its back half is pulled out into a few long points
        w_=ax[0]; c=W+w_*.2; o=[]
        rng=np.array([.95,.45,1.,.62,.85,.40])
        for nm,v,f in L:
            d=(v-c)@w_; back=np.clip((.16-d)/.62,0,1); h=v[:,2]-c[2]; q=h/.22*2.4+2.6; i=np.floor(q).astype(int)%6; fr=q-np.floor(q); band=rng[i]*(1-np.abs(fr*2-1)**2.2); k_=(np.abs(h)<.34)*band; 
            if nm!='arm': v=v-w_*(s*back**.8*k_)[:,None]*1.0
            o.append((nm,v,f))
        L=o
    return L,ax
arm.smear=0; arms.arm=arm
def solve(p):
    A=RG.solve(p)[0]; return A
fig0=figure
def fig(A,cl=None,p=None):
    r=(p or {}).get('reach',1); arm.smear=(p or {}).get('smear',0); arm.r=r; arm.k=(p or {}).get('thick',1); return fig0(A,cl,p)
# a longer arm: the elbow and wrist slide out along their own bones
inner=arm
def reach(S,E,W,side,bend0,twist,**k):
    r=getattr(inner,'r',1) if side[0]<0 else 1; E2=S+(E-S)*r; k={**k,'k':getattr(inner,'k',1) if side[0]<0 else 1,'fist':k.get('fist',.27)}; return inner(S,E2,E2+(W-E)*r,side,bend0,twist,**k)
arms.arm=reach; import shoot; shoot.figure=fig
if __name__=='__main__':
    part,of=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (0,1); s,mat,sel=setup(); S=[solve(p) for p in SEQ]; A0=solve(IDLE); sim=Sim(A0); t=0; wind=(0,.4,0)
    for k in range(20): sim.step(A0,1/24,wind,t=t); t+=1/24
    prev=A0; HOLD=[1,3,0,1,3,3,3]; W_=[(0,.4,0),(0,-1.5,0),(0,3,.5),(0,7,1.8),(0,3,.6),(0,1,0),(0,.5,0)]
    for i,A in enumerate(S):
        for k in range(3): sim.step(prev+(A-prev)*(k+1)/3,1/72 if i in(2,3) else 1/40,W_[i],t=t,drag=5.); t+=1/40
        for k in range(HOLD[i]): sim.step(A,1/24,W_[i],t=t,drag=5.); t+=1/24
        prev=A
        if i%of==part: frame(s,mat,sel,A,sim.x,SEQ[i],f'raw/hand{i}')
