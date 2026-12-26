# Every attack of the slim two as an animator would plan it: he gathers himself the opposite way, the blow is one smear, and the hit is held. x to their left, -y ahead, z up.
# An attack is (what strikes, which way round it goes, how he gathers himself, how it lands). What strikes: L or R an arm, l or r a foot; an arm with a blade leaves the path of the blade behind it
import copy
import nightposes as NP, oathposes as OP
LEGS=('at','ftL','ftR','knL','knR')
def J(*a,**k):
    o={}
    for x in a: o.update(x)
    o.update(k); return o
def arm(s,q,**k): m=-1 if s=='R' else 1; u,f,sh=q; return {'up'+s:(m*u[0],u[1],u[2]),'fo'+s:(m*f[0],f[1],f[2]),'sh'+s:sh,'ro'+s:60,'op'+s:1,**k}
R=lambda q,**k:arm('R',q,**k); L=lambda q,**k:arm('L',q,**k); B=lambda q,**k:{**R(q,**k),**L(q,**k)}
# where an arm may be: upper arm, forearm (x outward), shoulder (up, forward)
DOWN=((.40,.30,-.86),(.16,-.30,-.94),(2,-4)); LOWBACK=((.50,.74,-.45),(.25,.90,-.35),(2,-20)); COCKLOW=((.55,.72,-.42),(.10,.72,.62),(4,-20)); TRAIL=((.50,.82,.10),(.30,.88,.35),(0,-12))
FRONT=((.20,-.95,.05),(-.03,-.99,.08),(4,36)); OVER=((.32,.10,.94),(-.10,.74,.66),(12,24)); UP=((.22,-.10,.97),(.0,-.06,.99),(14,24)); UPFRONT=((.30,-.66,.70),(.04,-.50,.86),(8,30))
CROSS=((.15,-.80,-.52),(-.86,-.36,.34),(14,26)); LOWCROSS=((.12,-.62,-.77),(-.84,-.10,-.50),(6,24)); EAR=((.62,.66,.36),(-.14,-.16,.97),(10,-24)); WIDE=((.94,-.10,.16),(.84,-.30,.40),(2,10)); WIDEUP=((.78,-.06,.62),(.52,-.10,.85),(8,20))
WIDELOW=((.80,-.10,-.58),(.72,-.40,-.56),(2,8)); DOWNFRONT=((.22,-.76,-.60),(.02,-.70,-.71),(4,28)); HIP=((.46,.74,-.50),(-.04,-.92,-.24),(2,-16)); OUT=((.42,-.86,-.24),(.70,-.68,-.16),(4,30)); GUARD=((.44,-.60,-.66),(-.14,-.86,.48),(6,14)); FACE=((.36,-.66,-.60),(-.40,-.34,.85),(10,22)); PALM=((.30,-.60,-.74),(.10,-.94,.30),(4,24))
b0=dict(neck=(-6,0,0),look=(2,0,0),spine=(8,0,0),hip=(6,0,0))
def T(b,yaw,**k): o=J(b); o['spine']=(o['spine'][0],yaw,o['spine'][2]); o['hip']=(o['hip'][0],yaw*.6,o['hip'][2]); o['neck']=(o['neck'][0],-yaw*.5,0); return J(o,**k)
COIL=J(b0,at=(0,.10,-.28),hip=(12,28,0),spine=(18,34,0),ftL=(.16,-.42,.10,-10,0),ftR=(-.22,.44,.088,0,-60),knL=(.2,-1,0),knR=(-.8,-1,0))
LUNGE=J(b0,at=(.02,-.36,-.42),hip=(24,-28,2),spine=(20,-38,6),neck=(-10,14,0),ftL=(.14,-.88,.088,0,4),ftR=(-.18,.82,.17,48,-14),knL=(.2,-1,0),knR=(-.4,-1,0))
RLUNGE=J(b0,at=(-.02,-.32,-.38),hip=(20,-8,0),spine=(16,-20,0),neck=(-8,8,0),ftR=(-.14,-.82,.088,0,-4),ftL=(.20,.80,.17,48,14),knR=(-.2,-1,0),knL=(.4,-1,0))
DEEP=J(b0,at=(0,-.30,-.58),hip=(36,-20,0),spine=(24,-28,0),neck=(-22,8,0),look=(-4,0,0),ftL=(.14,-.88,.088,0,4),ftR=(-.20,.98,.16,62,-10),knL=(.3,-1,.2),knR=(-.3,-1,-.2))
BACK=J(b0,at=(0,.22,-.20),hip=(-4,20,0),spine=(-10,22,0),neck=(4,-14,0),look=(0,-2,0),ftL=(.12,-.42,.28,-24,0),ftR=(-.18,.46,.088,0,-50),knL=(.2,-1,.2),knR=(-.8,-1,0))
LOW=J(b0,at=(0,.02,-.50),hip=(30,0,0),spine=(26,0,0),neck=(-20,0,0),look=(-4,0,0),ftL=(.34,-.36,.088,0,30),ftR=(-.34,.32,.13,30,-40),knL=(.9,-1,0),knR=(-1,-.8,0))
KNEEL=J(b0,at=(0,.0,-.50),hip=(12,0,0),spine=(24,0,0),neck=(-4,0,0),look=(8,0,0),ftL=(.16,-.44,.088,0,8),ftR=(-.15,.56,.15,60,-6),knL=(.25,-1,.2),knR=(-.2,-.7,-1))
TALL=J(b0,at=(0,.04,-.02),hip=(-6,0,0),spine=(-14,0,0),neck=(4,0,0),look=(-6,0,0),ftL=(.10,-.18,.13,22,6),ftR=(-.13,.18,.16,32,-20),knL=(.3,-1,0),knR=(-.5,-1,0))
STAND=J(b0,at=(0,.0,-.05),hip=(-2,0,0),spine=(0,0,0),neck=(4,0,0),look=(6,0,0),ftL=(.13,-.26,.088,0,0),ftR=(-.16,.26,.088,0,-50),knL=(.15,-1,0),knR=(-.8,-1,0))
LEAP=J(b0,at=(0,-.10,.40),hip=(20,-8,0),spine=(18,-10,0),neck=(-10,6,0),look=(8,0,0),ftL=(.12,-.42,.80,20,0),ftR=(-.14,.66,.62,66,0),knL=(.2,-1,.4),knR=(-.2,-1,0))
TUCK=J(b0,at=(0,.0,.36),hip=(28,0,0),spine=(34,0,0),neck=(-20,0,0),look=(4,0,0),ftL=(.12,-.02,.86,50,0),ftR=(-.13,.26,.78,66,0),knL=(.3,-1,.3),knR=(-.4,-1,.1))
DIVE=J(b0,at=(0,-.16,.06),hip=(62,-6,0),spine=(10,-10,0),neck=(-26,0,0),look=(-4,0,0),ftL=(.10,.82,.74,86,0),ftR=(-.10,.98,1.10,96,0),knL=(.1,-1,-.6),knR=(-.1,-.6,-1))
SPIN=J(b0,at=(0,-.04,-.16),hip=(10,-34,0),spine=(10,-46,0),neck=(-6,34,0),look=(4,-10,0),ftL=(.05,-.06,.11,16,-30),ftR=(-.30,.66,.52,60,-40),knL=(.3,-1,0),knR=(-.8,-.8,0))
SLIDE=J(b0,at=(0,.16,-.64),hip=(-16,8,0),spine=(20,6,0),neck=(6,0,0),look=(2,0,0),ftL=(.10,-.76,.12,-16,0),ftR=(-.18,.02,.10,20,-20),knL=(.1,-1,.4),knR=(-.5,-1,.6))
AIRBACK=J(b0,at=(0,.20,.26),hip=(-20,14,0),spine=(-6,12,0),neck=(18,-8,0),look=(8,0,0),ftL=(.12,-.52,.62,-6,0),ftR=(-.14,-.16,.52,30,0),knL=(.2,-1,.3),knR=(-.3,-1,.3))
STRIDE=J(b0,at=(0,-.06,-.06),hip=(8,-4,0),spine=(2,-8,0),neck=(2,4,0),ftL=(.08,-.44,.12,-18,0),ftR=(-.10,.46,.20,46,-6),knL=(.1,-1,0),knR=(-.2,-1,0))
kn=lambda *d,s='R':{'knife'+s:d}; bl=lambda *d,**k:{'bladeR':d,**k}
N=dict(
 razorknife=('R','over',J(BACK,R(EAR),L(FRONT),kn(-.1,.5,.86)),J(LUNGE,R(FRONT),L(TRAIL))),
 batblade=('R','side',J(T(COIL,-44),R(CROSS),L(LOWBACK),kn(.5,.6,.6)),J(T(RLUNGE,16),R(((.62,-.76,.16),(.50,-.84,.20),(4,26))),L(TRAIL))),
 flock=('LR','under',J(LOW,B(CROSS)),J(RLUNGE,B(((.56,-.74,.34),(.36,-.76,.54),(6,26))),spine=(-8,0,0),neck=(4,0,0))),
 shadowslash=('R','side',NP.S0,NP.S2),
 bladehalo=('LR','side',J(T(COIL,46),R(COCKLOW),L(CROSS),kn(-.2,.6,.7),kn(-.7,.2,.6,s='L')),J(SPIN,B(WIDE),kn(-.80,-.55,.10),kn(.80,.50,.10,s='L'))),
 cutthroat=('R','side',J(T(LOW,-40),R(CROSS),L(DOWNFRONT),kn(.8,.5,.3)),J(T(TALL,24),at=(0,-.12,-.05),**J(R(((.60,-.64,.44),(.66,-.70,.22),(8,24))),L(LOWBACK),kn(-.60,-.62,.34)))),
 shadowstep=('R','under',J(LOW,R(CROSS),L(DOWNFRONT),kn(.4,-.4,.8)),J(DEEP,R(TRAIL),L(((.30,-.88,-.30),(-.40,-.88,.10),(6,24))),kn(-.2,.95,.10))),
 shadowanchor=('R','over',J(TALL,R(UP),L(GUARD),knR=(-.5,-1,.0)),J(KNEEL,R(DOWNFRONT),L(TRAIL),spine=(40,-20,0),at=(0,-.10,-.52))),
 smoke=('R','under',J(COIL,R(LOWBACK),L(GUARD)),J(BACK,R(UPFRONT),L(LOWBACK),spine=(-16,-20,0),neck=(8,10,0))),
 deathmark=('L','over',J(T(STAND,-26),L(FACE),R(DOWN)),J(T(STRIDE,40),L(((.10,-.98,.12),(-.04,-.98,.16),(6,40))),R(LOWBACK),look=(12,0,0),at=(0,-.06,-.10),spine=(4,40,0))),
 grapple=('L','under',J(T(LOW,-30),L(HIP),R(FRONT)),J(T(BACK,44),L(((.14,-.94,.30),(-.04,-.94,.34),(8,40))),R(((.52,.66,.10),(-.10,-.70,.70),(8,-22))),ftL=(.14,-.66,.088,-8,0),at=(0,.14,-.34),spine=(-14,42,0))),
 blackout=('LR','side',J(KNEEL,B(CROSS),spine=(44,0,0),look=(30,0,0)),J(TALL,B(WIDEUP),spine=(-24,0,0),look=(-22,0,0))),
 hollowcloak=('L','side',J(T(STAND,-30),L(LOWBACK),R(DOWN)),J(T(LOW,24),L(((.34,-.84,.20),(-.84,-.40,.30),(16,34))),R(COCKLOW),at=(0,.08,-.36),look=(6,0,0),**kn(-.3,.4,.86))),
 fade=('LR','side',J(TUCK,B(WIDEUP),kn(-.3,.1,.94),kn(.3,.1,.94,s='L')),J(KNEEL,B(CROSS),kn(.62,-.24,.75),kn(-.62,-.24,.75,s='L'),spine=(34,0,0),look=(12,0,0))),
 outofnowhere=('LR','over',J(TUCK,B(OVER),at=(0,.04,.24),spine=(10,0,0),**J(kn(0,.8,.5),kn(0,.8,.5,s='L'))),J(LEAP,B(DOWNFRONT),at=(0,-.10,.30),**J(kn(-.10,-.45,-.88),kn(.10,-.45,-.88,s='L')),spine=(34,-4,0),look=(26,0,0),ftL=(.12,.34,.86,80,0),ftR=(-.14,.70,.66,76,0))),
 lightsout=('R','under',J(T(LOW,20),R(LOWCROSS),L(GUARD),at=(0,.02,-.30)),J(T(STAND,-26),R(UP),L(((.44,.40,-.80),(-.30,-.20,-.93),(0,-6))),look=(16,-4,0),spine=(-6,-26,0))),
 lastbreath=('R','under',J(T(STAND,34),R(HIP),L(FACE),kn(-.02,-.96,.25),look=(20,0,0)),J(DEEP,R(FRONT),L(TRAIL),kn(-.02,-.99,.02),at=(0,-.42,-.60))),
 whatgoesup=('LR','under',J(LOW,B(DOWNFRONT)),J(TALL,B(UP),at=(0,.06,.06),spine=(-26,0,0),look=(-34,0,0),ftR=(-.13,.30,.30,56,-20))),
 upyoursleeve=('L','side',J(T(STAND,-34),L(CROSS),R(HIP)),J(T(BACK,40),L(((.24,-.94,.14),(.10,-.98,.10),(4,34))),R(CROSS),at=(0,.14,-.16))),
 downthehall=('R','over',J(LEAP,R(OVER),L(FRONT),kn(0,.70,.70),spine=(-10,24,0)),J(LUNGE,R(DOWNFRONT),L(TRAIL),kn(-.05,-.66,-.74),at=(0,-.44,-.36),ftR=(-.18,.92,.50,76,0),spine=(38,-30,0))),
 sameplacetwice=('R','over',J(BACK,R(OVER),L(PALM),kn(0,-.45,.88),spine=(-14,26,0)),J(RLUNGE,R(((.22,-.86,-.20),(-.02,-.86,-.50),(4,36))),L(HIP),kn(0,-.12,-.99),spine=(36,-24,0),look=(18,0,0))),
 tradingplaces=('l','under',J(LOW,B(LOWBACK),kn(-.2,.9,.1)),J(AIRBACK,R(LOWBACK),L(WIDE),ftL=(.12,-1.02,1.42,-60,0),knL=(.1,-.6,1),ftR=(-.14,.36,.56,50,0),spine=(-20,10,0),hip=(-26,10,0),**kn(-.3,.9,-.2))),
 alltogether=('L','over',J(BACK,L(UP),R(HIP),kn(-.1,-.7,.7)),J(T(LUNGE,30),L(FRONT),R(COCKLOW),kn(-.4,.2,.9),at=(0,-.22,-.26),ftL=(.14,-.66,.088,0,4),ftR=(-.18,.56,.12,30,-30),spine=(4,30,0))),
 redstring=('LR','side',J(STAND,B(GUARD),spine=(20,0,0),at=(0,.02,-.16)),J(T(COIL,40),L(FRONT),R(((.70,.62,.34),(.34,-.30,.89),(8,-24))),at=(0,.06,-.24),ftL=(.16,-.62,.088,0,0),spine=(-4,44,0))),
 pinned=('L','under',J(T(COIL,-30),L(HIP),R(EAR),kn(0,-.4,.9)),J(T(LUNGE,34),L(((.20,-.80,.56),(.0,-.84,.54),(8,38))),R(OVER),kn(-.1,-.70,.70),spine=(6,34,0),look=(-10,0,0))),
 badfeeling=('LR','over',J(LOW,B(LOWBACK)),J(TALL,B(((.66,-.40,.64),(.10,-.90,.42),(20,26))),spine=(22,0,0),neck=(8,0,0),look=(18,0,0),hip=(6,0,0),at=(0,-.06,-.02))),
 wireddoor=('LR','side',J(STAND,B(FACE),spine=(16,0,0),at=(0,.0,-.18)),J(LOW,L(DOWNFRONT),R(((.56,.62,-.54),(.44,.66,-.60),(0,-18))),at=(0,.0,-.58),spine=(34,14,0),ftL=(.24,-.60,.088,0,16),ftR=(-.24,.52,.14,40,-30))),
 chainletter=('R','side',J(T(COIL,-50),R(CROSS),L(TRAIL)),J(SPIN,R(((.50,-.84,.22),(.24,-.94,.24),(6,34))),L(TRAIL),at=(0,-.10,-.08),spine=(14,-30,0),hip=(16,-20,0),ftR=(-.12,.84,.72,76,0))),
 trapdoor=('LR','over',J(TALL,B(WIDEUP),ftL=(.12,-.30,.66,10,0),knL=(.2,-1,.7),at=(0,.06,.02)),J(LOW,B(WIDELOW),spine=(18,0,0),look=(20,0,0),at=(0,-.04,-.46))),
)
O=dict(
 firstcut=('R','side',OP.S0,OP.S2),
 flyingcut=('R','under',J(T(COIL,40),R(LOWBACK),L(CROSS),bl(-.05,.93,-.36)),J(LUNGE,R(UPFRONT),L(LOWBACK),bl(-.05,-.55,.83),at=(0,-.30,-.24),spine=(-10,-34,0),look=(-8,0,0))),
 onestroke=('R','side',J(T(LOW,-34),R(LOWCROSS),L(HIP),bl(.45,.86,-.18),at=(0,.06,-.42),look=(14,0,0)),J(DEEP,R(((.48,-.86,.0),(.55,-.82,.02),(4,32))),L(TRAIL),bl(-.46,-.88,.06),at=(0,-.44,-.58))),
 thousandcuts=('R','over',J(T(TALL,-20),R(UP),L(HIP),bl(0,-.10,.99),spine=(0,-20,0)),J(KNEEL,R(LOWCROSS),L(HIP),bl(.32,.90,-.24),spine=(26,-14,0),look=(30,0,0))),
 secondthought=('R','side',J(T(LUNGE,30),R(CROSS),L(FRONT),bl(.4,-.7,.6)),J(T(COIL,70),R(((.70,.68,.14),(.50,.84,.16),(4,-20))),L(CROSS),bl(-.20,.96,.18),hip=(10,46,0),spine=(10,64,0),neck=(0,20,0),look=(6,60,0),at=(0,.20,-.38),ftL=(.16,-.66,.12,20,20),ftR=(-.22,.60,.088,0,-90))),
 openjaws=('R','side',J(T(STAND,-20),R(DOWNFRONT),L(DOWN),bl(-.1,-.7,-.7)),J(T(COIL,36),R(((.60,.30,.74),(-.40,-.40,.82),(16,-6))),L(((.30,-.74,.60),(-.30,-.40,.86),(14,26))),bl(-.05,-.98,-.12),at=(0,.08,-.32),spine=(4,30,0),look=(6,-6,0))),
 giveitback=('R','over',J(BACK,R(OVER),L(OVER),bl(-.05,.72,-.68),spine=(-22,20,0),look=(-6,0,0)),J(LUNGE,R(DOWNFRONT),L(DOWNFRONT),bl(-.02,-.88,-.46),spine=(44,-14,0),at=(0,-.30,-.46),look=(14,0,0))),
 comecloser=('L','over',J(T(STAND,-30),L(LOWBACK),R(HIP),bl(-.2,.30,.93)),J(T(STAND,34),L(((.24,-.86,-.30),(.02,-.86,.50),(4,32)),opL=1),R(((.56,.30,-.76),(.16,-.44,.88),(6,-10))),bl(-.10,.90,.40),look=(16,0,0),at=(0,.04,-.08),spine=(-6,30,0))),
 wolftrap=('LR','over',J(TALL,B(UP),bl(.05,.10,-.99),at=(0,.0,.10),ftL=(.12,-.24,.50,30,0)),J(KNEEL,B(((.14,-.70,-.66),(-.34,-.76,-.40),(2,26))),bl(0,-.08,-.99),stuck=1,at=(0,-.04,-.42),spine=(18,0,0),look=(26,0,0))),
 cleanplate=('R','side',J(T(LOW,-46),R(CROSS),L(LOWBACK),bl(.62,.62,.46)),J(T(RLUNGE,18),R(((.66,-.70,.10),(.70,-.70,.10),(4,24))),L(TRAIL),bl(-.12,-.98,-.10),at=(0,-.30,-.48),spine=(26,18,0))),
 loosethepack=('R','over',J(T(BACK,20),R(((.36,-.50,-.70),(-.10,-.30,.95),(8,14))),L(HIP),bl(0,.16,.98)),J(T(RLUNGE,-30),R(((.20,-.93,.26),(-.02,-.97,.24),(6,38))),L(TRAIL),bl(-.02,-.97,.20),at=(0,-.16,-.18),ftR=(-.14,-.52,.088,0,-4),ftL=(.20,.50,.14,36,20),spine=(2,-30,0),opL=1)),
 afterimage=('R','side',J(T(COIL,54),R(COCKLOW),L(CROSS),bl(.2,.95,.20)),J(SPIN,R(((.40,-.88,.06),(.36,-.92,.10),(4,32))),L(WIDEUP),bl(-.10,-.98,.12))),
 longstride=('R','over',J(LEAP,R(OVER),L(GUARD),bl(0,.86,.50),spine=(-14,16,0),at=(0,.0,.44)),J(LEAP,R(DOWNFRONT),L(TRAIL),bl(-.05,-.80,-.58),at=(0,-.16,.22),ftL=(.12,-.74,.44,-6,0),ftR=(-.12,.90,.60,76,0),spine=(28,-24,0))),
 walkpast=('R','side',J(DEEP,R(LOWCROSS),L(HIP),bl(.40,.88,-.20)),J(DIVE,R(TRAIL),L(((.30,-.80,-.50),(-.40,-.85,-.10),(4,24))),bl(-.12,.98,.14),at=(0,-.30,-.30),hip=(48,-6,0),spine=(16,-10,0),ftL=(.12,-.62,.30,-10,0),ftR=(-.12,1.0,.46,80,0),knL=(.2,-1,.3))),
 zigzag=('R','under',J(LOW,R(COCKLOW),L(GUARD),bl(-.1,.80,.58)),J(SLIDE,R(((.44,-.80,-.38),(.30,-.94,.02),(4,28))),L(((.60,.70,-.40),(.20,.50,-.84),(0,-14)),opL=1),bl(-.10,-.98,.10))),
 wrongone=('R','under',J(STAND,R(DOWNFRONT),L(DOWN),bl(-.1,-.8,-.55),spine=(14,0,0)),J(AIRBACK,R(((.40,-.76,.10),(-.30,-.30,.90),(8,26))),L(WIDELOW,opL=1),bl(-.02,-.42,.90))),
 alreadythere=('L','under',J(T(STAND,-14),L(DOWN),R(DOWN),bl(-.2,-.5,-.84)),J(T(STAND,30),L(((.26,-.84,-.36),(-.20,-.30,.93),(6,28))),R(LOWBACK),bl(-.24,.88,-.40),look=(18,-4,0),ftL=(.10,-.16,.088,0,0),ftR=(-.12,.20,.088,0,-40),at=(0,.02,-.01))),
 whereyouwere=('R','under',J(T(STAND,-30),R(FRONT),L(DOWN),bl(0,-.9,-.4)),J(T(STRIDE,30),R(TRAIL),L(DOWN),bl(-.10,.90,.42),look=(4,54,0),neck=(0,24,0),spine=(4,34,0))),
 wrap=None,
 allatonce=('R','under',J(LOW,R(LOWBACK),L(GUARD),bl(0,.95,-.25)),J(T(TALL,-24),R(UP),L(((.62,.30,-.72),(.40,-.20,-.88),(0,0))),bl(0,-.04,.99),spine=(-8,-24,0),look=(-12,0,0))),
)
del O['wrap']
ROOM=dict(nightveil={},oathless=dict.fromkeys(('thousandcuts','longstride','wrongone','allatonce','flyingcut'),3.3))          # these need a bigger picture: half its side, in metres
SIZE=dict(nightveil=2.1,oathless=2.75)
HERO=dict(nightveil=(N,NP),oathless=(O,OP))
