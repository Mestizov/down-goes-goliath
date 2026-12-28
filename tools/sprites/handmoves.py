# Every attack as three drawings, the way an animator would plan it: he gathers himself the opposite way (wind), the limb that strikes is one long smear (smear), and the blow is pushed
# further than a body can go and held (hit). `poses.py` MOVES has what his body does when it lands; here is where it comes from, and what strikes
from poses import *; import numpy as np
# where the arms wait. R, L: that arm; B: both
def arm(s,u,f,sh,ro=60,op=0): m=-1 if s=='R' else 1; return {'up'+s:(m*u[0],u[1],u[2]),'fo'+s:(m*f[0],f[1],f[2]),'sh'+s:sh,'ro'+s:ro,'op'+s:op}
def both(*a,**k): return {**arm('R',*a,**k),**arm('L',*a,**k)}
HI=((.46,.22,.90),(-.34,.62,.72),(4,38),30)          # high and back, over his head
COCK=((.62,.74,.02),(.10,.42,.90),(16,-26),70)       # cocked behind his ear
HIP=((.40,.86,-.40),(.05,-.62,-.72),(2,-20),40)      # pulled back at the hip
LOW=((.42,.30,-.86),(.04,-.30,-.95),(20,-6),60)      # hanging low, ready to come up
OPEN=((.90,.44,.12),(.72,.30,.62),(-14,22),20)       # thrown wide open
GUARD=((.62,-.60,-.50),(-.10,-.98,.14),(10,10),60)   # the other fist, out in front
WRAP=((.22,-.80,-.46),(-.86,-.42,.28),(26,8),20)     # folded across his chest
FAR=((.40,-.90,.02),(.05,-.99,.05),(10,30),80)       # reaching out
BACKUP=dict(at=(0,.20,-.22),hip=(0,18,0),spine=(-12,22,0),neck=(4,-14,0),look=(-2,-4,0),ftL=(.28,-.40,.30,-26,10),ftR=(-.40,.46,.115,0,-56),knL=(.3,-1,.2),knR=(-.7,-1,0))     # weight on the back foot, front foot off the ground
TALL=dict(at=(0,.08,-.05),hip=(-4,0,0),spine=(-20,0,0),neck=(6,0,0),look=(-4,0,0),ftL=(.34,-.26,.14,14,20),ftR=(-.36,.26,.16,22,-36),knL=(.6,-1,0),knR=(-.8,-1,0))
SQUAT=dict(at=(0,.04,-.50),hip=(24,0,0),spine=(46,0,0),neck=(-22,0,0),look=(-10,0,0),ftL=(.46,-.30,.115,0,28),ftR=(-.46,.28,.115,0,-42),knL=(.9,-1,0),knR=(-1,-.9,0))
def tw(b,y,**k): o={'spine':(8,0,0),'neck':(-2,0,0),'look':(-4,0,0),**b}; o['spine']=(o['spine'][0],y,o['spine'][2]); o['hip']=(o['hip'][0],y*.6,0); o['neck']=(o['neck'][0],-y*.55,0); o.update(k); return o
R,L=arm('R',*HI),arm('L',*HI); g=lambda s,a,**k:{**arm(s,*a),**k}
W=dict(          # name: what strikes, how he gathers himself
 crater=('LR',{**TALL,**both(*HI)}),
 groundpound=('R',{**tw(TALL,24),**g('R',HI),**g('L',GUARD)}),
 epicenter=('L',{**tw(TALL,-24),**g('L',HI),**g('R',GUARD)}),
 faultline=('l',{**TALL,**both(*OPEN),'at':(0,.14,-.12),'ftL':(.22,-.46,.74,-10,8),'knL':(.2,-1,.6)}),
 rubble=('LR',{**BACKUP,**both(*HIP),'opL':1,'opR':1}),
 compactcar=('LR',{**SQUAT,**both((.40,-.50,-.76),(-.06,-.72,-.68),(20,4),80,1)}),
 skyhook=('R',{**tw(SQUAT,30),**g('R',LOW),**g('L',GUARD)}),
 thunderclap=('LR',{**BACKUP,**both(*OPEN),'opL':1,'opR':1,'hip':(0,0,0),'spine':(-16,0,0),'neck':(4,0,0)}),
 roar=('',{**SQUAT,**both(*WRAP),'look':(14,0,0),'neck':(10,0,0)}),
 clothesline=('R',{**tw(BACKUP,56),**arm('R',(.70,.70,.10),(.50,.84,.10),(4,-20),60),**g('L',GUARD)}),
 headbutt=('',{**TALL,**both((.74,.50,-.40),(.30,.60,-.72),(-6,-6)),'at':(0,.20,-.18),'spine':(-34,0,0),'neck':(-10,0,0),'look':(16,0,0)}),
 immovable=('',{**TALL,**both(*OPEN),'at':(0,.0,-.12)}),
 flywheel=('LR',{**tw(STAND,-46),'spine':(16,-46,0),**g('R',WRAP),**arm('L',(.62,.70,-.20),(.10,.90,-.10),(6,-10))}),
 undertow=('LR',{**w(LUNGE,at=(0,-.24,-.24)),'spine':(38,0,0),'neck':(-16,0,0),'look':(-8,0,0),**both((.52,-.84,.10),(.10,-.99,.0),(6,34),60,1)}),
 grouphug=('LR',{**TALL,**both((.94,.20,.24),(.80,-.10,.58),(-10,30),20,1)}),
 suplex=('LR',{**SQUAT,**both((.46,-.74,-.50),(-.40,-.80,-.44),(22,10),20),'at':(0,-.14,-.46)}),
 ragdoll=('LR',{**tw(SQUAT,40),**g('R',LOW),**arm('L',(.10,-.60,-.78),(-.60,-.30,-.74),(20,20))}),
 swat=('R',{**tw(JUMP,34),'at':(0,.0,.30),'spine':(-10,34,0),'neck':(0,-16,0),'look':(-14,0,0),**g('R',HI,opR=1),**g('L',GUARD)}),
 fastball=('R',{**tw(BACKUP,46),**arm('R',(.60,.76,-.20),(.30,.70,-.62),(6,-24),40),**arm('L',(.30,-.86,.40),(-.10,-.70,.70),(6,20)),'opR':1,'at':(0,.20,-.10),'ftL':(.16,-.44,.86,-20,6),'knL':(.3,-1,.7)}),
 longtoss=('R',dict(MOVES['longtoss'])),
 upheaval=('LR',{**SQUAT,**both((.60,-.30,-.74),(.10,-.40,-.90),(18,-4),-70,1)}),
 hammerblow=('R',{**tw(SQUAT,20),**g('R',HIP),**g('L',GUARD)}),
 kineticburst=('LR',{**SQUAT,**both(*WRAP)}),
 overdrive=('R',{**tw(BACKUP,48),**g('R',HIP,opR=1),**g('L',GUARD)}),
 bobandweave=('',{**WIDE,'spine':(20,-22,-20),'neck':(-6,10,10),'look':(-6,4,0),**both((.46,-.66,-.58),(-.30,-.50,.82),(20,10),0),'at':(-.12,.08,-.20)}),
 stopsign=('LR',{**tw(BACKUP,58),**arm('R',(.70,.66,.24),(.30,.60,.74),(8,-10),80),**arm('L',(-.44,-.60,.42),(-.70,.40,.60),(10,34),80)}),
 hydrant=('r',{**tw(STAND,20,spine=(26,20,0)),'at':(0,.0,-.14),'ftR':(-.24,.92,.52,70,-10),'ftL':(.20,-.06,.115,0,20),'knR':(-.3,-1,-.2),**g('L',GUARD),**arm('R',(.80,.30,-.40),(.30,-.30,-.86),(4,4))}),
 talktrash=('R',{**STAND,'spine':(24,-14,0),'neck':(-8,8,0),'look':(-4,4,0),**arm('R',(.44,-.60,-.66),(-.60,-.30,.74),(20,14),-30),'upL':MOVES['talktrash']['upL'],'foL':MOVES['talktrash']['foL']}),
 headlock=('R',{**tw(BACKUP,34),**arm('R',(.94,.10,.30),(.60,-.60,.52),(0,24),20,1),**g('L',GUARD,opL=1)}),
 drumroll=('L',{**tw(TALL,-20),**g('L',HI),**arm('R',(.30,-.70,-.60),(.05,-.60,-.78),(16,10))}),
 skyvault=('LR',{**SQUAT,**both((.56,.70,-.44),(.20,.60,-.76),(-4,-20)),'at':(0,.0,-.54)}),
 land=('R',{**JUMP,'spine':(4,10,0),'neck':(-2,-4,0),'look':(-16,0,0),'at':(0,0,.16),**g('R',HI,opR=1),**arm('L',(.90,.10,.40),(.60,.10,.80),(0,24))}),
 earthquake=('LR',{**TALL,**both((.70,-.10,.72),(.20,-.10,.98),(0,36),40,1)}),
 breakapart=('LR',{**STAND,'spine':(34,0,0),'neck':(-14,0,0),'look':(-8,0,0),'at':(0,.04,-.24),**both((.40,-.80,-.40),(-.80,-.56,.10),(28,10),30)}),
 pinball=('L',{**tw(BACKUP,-44),**arm('L',(.70,.68,-.10),(-.10,.10,.98),(8,-20),80),**g('R',GUARD)}),
 jumpercables=('LR',{**WIDE,'spine':(28,0,0),'neck':(-10,0,0),'look':(-6,0,0),'at':(0,.04,-.34),**both(*WRAP)}),
 flex=('',{**WIDE,'at':(0,.04,-.30),'spine':(34,-16,0),'neck':(-10,0,0),'look':(-4,0,0),**both((.50,-.40,-.76),(-.50,-.80,-.20),(20,4),40)}),
 payback=('R',{**tw(WIDE,40,spine=(20,40,0)),**arm('R',(.02,-.90,-.10),(-.90,-.30,.30),(24,34),0),**arm('L',(.60,.50,-.60),(-.10,-.50,-.86),(4,4))}),
 haymaker=('R',{**tw(BACKUP,62),'at':(-.04,.26,-.36),**arm('R',(.44,.88,-.10),(.10,.72,.68),(6,-36),60),**g('L',GUARD),'bigR':1.4}),
 beatdown=('L',{**tw(BACKUP,-34),**g('L',COCK),**arm('R',(.20,-.95,-.10),(-.10,-.98,.05),(4,34),90)}),
 seeingdouble=('R',{**tw(BACKUP,44),'spine':(-4,44,-14),**g('R',COCK),**arm('L',(.80,-.40,.20),(.40,-.80,.40),(4,20))}),
 dumpster=('R',{**tw(TALL,20),**arm('R',(.50,.0,.90),(.10,-.30,.95),(0,40),60,1),'upL':MOVES['dumpster']['upL'],'foL':MOVES['dumpster']['foL']}),
 expresstrain=('LR',{**TALL,**both((.40,.0,.92),(.05,.30,.95),(2,40),60,1)}),
 piledriver=('LR',{**TALL,**both((.50,.40,.78),(-.42,.86,.30),(2,36),20),'at':(0,.16,-.16),'spine':(-30,0,0)}),
 liveground=('R',{**tw(TALL,30),**arm('R',(.60,.30,.74),(.10,.30,.95),(4,34),-60,1),**g('L',GUARD)}),
 flashpoint=('R',{**STAND,'spine':(26,12,0),'neck':(-8,-6,0),'look':(-6,0,0),'at':(0,.02,-.22),**g('R',HIP),'upL':MOVES['flashpoint']['upL'],'foL':MOVES['flashpoint']['foL']}),
 debris=('R',{**tw(SQUAT,24),**g('R',LOW,opR=1),**arm('L',(.70,-.40,-.60),(.20,-.50,-.84),(10,6),90,1)}),
 manholecover=('R',{**tw(SQUAT,60),'at':(0,.12,-.34),**arm('R',(.60,.78,-.20),(.10,.98,-.10),(4,-24),90,1),**arm('L',(.50,-.80,.0),(.0,-.90,.40),(6,20))}),
 volley=('R',{**tw(SQUAT,36),'at':(0,.04,-.36),**g('R',LOW,opR=1),**g('L',GUARD)}),
 punchingbag=('L',{**tw(STAND,-30),'spine':(6,-30,0),'at':(0,.12,-.14),**g('L',COCK),**arm('R',(.50,-.50,-.70),(-.10,-.70,.70),(10,10),0)}),
)
TOSS=K(LUNGE,at=(0,-.24,-.16),hip=(12,-22,0),spine=(14,-36,0),neck=(-6,16,0),look=(4,6,0),shR=(0,44),upR=(-.12,-.84,.54),foR=(.10,-.92,.38),upL=(.64,.70,-.30),foL=(.20,.30,-.93),opR=1,roR=80)
def pushed(n,s):
    h=copy.deepcopy(TOSS if n=='longtoss' else MOVES[n]); a=h['at']; j=n in('volley','swat','skyvault'); h['at']=(a[0],a[1]*1.3-(.05 if a[1]<-.05 else 0),a[2]+(.04 if j else -.04)); h['spine']=tuple(v*1.12 for v in h['spine']); big=n!='haymaker'
    for q in s:
        if q in 'LR': b=h.get('big'+q,1); h['big'+q]=min(1.95,b*(1.42 if len(s)==1 else 1.30)); h['reach'+q]=1.18 if len(s)==1 else 1.10; h['thick'+q]=1.18 if len(s)==1 else 1.10
    return h
def drawings(n):
    s,wd=W[n]; hit=pushed(n,s); wind=w(IDLE,**wd)
    for q in s:
        if q in 'LR': wind['big'+q]=max(wind.get('big'+q,1),1.18)
    full=lambda p:{**dict(bigL=1,bigR=1,reachL=1,reachR=1,thickL=1,thickR=1,opL=0,opR=0),**p}; a,b=full(wind),full(hit); mid=mixp(a,b,.66)
    for q in 'LR': mid['op'+q]=b['op'+q]; mid['ro'+q]=b['ro'+q]
    mid['smear']=s; return wind,mid,hit,(a,b)
from rig import mixp
NAMES=list(W); assert set(NAMES)==set(MOVES)-{'over'},set(MOVES)^set(NAMES)
