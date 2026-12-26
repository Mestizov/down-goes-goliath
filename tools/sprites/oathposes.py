# Oathless's poses. bladeR: which way the sword points
from poses import w,flip
from rig import mixp
IDLE=dict(at=(0,.0,-.10),hip=(2,-30,0),spine=(6,-6,0),neck=(4,8,0),look=(4,-4,0),shL=(2,6),shR=(2,-6),upL=(.40,.30,-.86),foL=(.05,-.80,-.42),upR=(-.48,.24,-.84),foR=(-.12,-.45,-.88),roL=70,roR=60,ftL=(.15,-.36,.088,0,-4),ftR=(-.18,.30,.088,0,-66),knL=(.2,-1,0),knR=(-.8,-1,0),bladeR=(-.30,.86,-.38))
IDLE2=w(IDLE,at=(0,.0,-.118),spine=(9,-6,0),shL=(5,6),shR=(5,-6),bladeR=(-.30,.88,-.34),look=(2,-4,0))
R1=dict(at=(0,-.04,-.17),hip=(22,-14,0),spine=(24,8,0),neck=(-10,0,0),look=(6,0,0),shL=(2,8),shR=(0,-14),upL=(.42,.30,-.84),foL=(-.10,-.85,-.10),upR=(-.55,.72,-.42),foR=(-.20,.80,-.40),roL=60,roR=60,ftL=(.10,-.62,.12,-22,0),ftR=(-.10,.70,.44,70,0),knL=(.14,-1,.2),knR=(-.14,-1,0),bladeR=(-.18,.96,.22))
R2=w(R1,at=(0,-.01,-.25),ftL=(.10,-.22,.088,0,0),ftR=(-.10,.62,.64,86,0),bladeR=(-.18,.97,.17))
R3=w(R1,at=(0,0,-.14),spine=(23,-3,0),ftL=(.10,.24,.11,16,0),ftR=(-.10,-.06,.50,40,0))
R4=w(R1,at=(0,-.02,-.04),hip=(20,2,0),spine=(23,-6,0),ftL=(.10,.66,.30,58,0),ftR=(-.10,-.46,.48,-10,0),knR=(-.14,-1,.4),bladeR=(-.18,.95,.26))
def other(p):          # the other step: only his legs change over, the sword stays where it is
    q=flip(p); return w(p,ftL=q['ftL'],ftR=q['ftR'],knL=q['knL'],knR=q['knR'],hip=(p['hip'][0],p['hip'][1]*.4,0))
RUN2=[other(q) for q in(R1,R2,R3,R4)]
# one long level cut: the sword drawn back low, a deep step, and the blade thrown out flat ahead of him
S0=w(IDLE,at=(0,.10,-.30),hip=(14,30,0),spine=(18,30,0),look=(4,2,0),neck=(-4,-20,0),shR=(4,-10),upR=(-.30,.62,-.70),foR=(.35,.60,-.45),upL=(.45,-.70,-.45),foL=(-.70,-.55,.10),ftL=(.18,-.42,.10,-8,0),ftR=(-.24,.44,.088,0,-62),bladeR=(.10,.97,-.20),edge=1)
S1=w(S0,at=(.02,-.30,-.40),hip=(20,-10,0),spine=(18,-20,4),neck=(-10,6,0),shR=(4,20),upR=(-.55,-.72,-.12),foR=(-.10,-.98,.0),upL=(.55,.70,-.20),foL=(.30,.85,.05),ftL=(.16,-.86,.088,0,4),ftR=(-.20,.80,.17,48,-14),knR=(-.4,-1,0),knL=(.2,-1,0),bladeR=(-.38,-.92,.06))
S2=w(S1,at=(.03,-.34,-.44),hip=(22,-26,2),spine=(20,-38,6),upR=(.18,-.96,.02),foR=(.40,-.90,.10),upL=(.55,.80,-.05),foL=(.25,.90,.20),bladeR=(.55,-.82,.16))
S3=w(S2,at=(.02,-.31,-.42),spine=(22,-42,6),upR=(.38,-.88,.12),foR=(.68,-.58,.30),bladeR=(.86,-.28,.42))
CUT=[S0,mixp(S0,S1,-.10),mixp(S0,S1,.55),S1,mixp(S1,S2,.6),S2,S3,mixp(S3,IDLE,.35),mixp(S3,IDLE,.7)]
CUT[7]['bladeR']=(.35,-.85,-.10); CUT[8]['bladeR']=(-.75,-.50,-.30); CUT[2]['bladeR']=(-.75,.60,-.12)
HOLD={0:3,1:2,5:3,6:3}; ACT='cut'
