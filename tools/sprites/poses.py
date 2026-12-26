IDLE=dict(at=(0,.02,-.12),hip=(16,-8,0),spine=(38,-6,0),neck=(4,0,0),look=(-2,-6,0),shL=(14,12),shR=(14,16),upL=(.80,.06,-.60),foL=(-.12,-.80,-.42),upR=(-.80,.02,-.60),foR=(.16,-.80,-.34),roL=62,roR=62,ftL=(.36,-.26,.115,0,22),ftR=(-.38,.22,.115,0,-40),knL=(.6,-1,0),knR=(-.8,-1,0))
import copy
def w(b,**k): o=copy.deepcopy(b); o.update(k); return o
def flip(p):      # the same pose with left and right changed over
    o={}
    for k,v in p.items():
        q=k[:-1]+{'L':'R','R':'L'}[k[-1]] if k[-1] in 'LR' and k[:2] in('sh','up','fo','ro','ft','kn','tw','fi','ig','bi') and k not in() else k
        v=list(v) if not isinstance(v,(int,float)) else v
        if k in('hip','spine','neck','look'): v[1]=-v[1]; v[2]=-v[2]
        elif k=='at' or k[:2] in('up','fo','kn'): v[0]=-v[0]
        elif k[:2]=='ft': v[0]=-v[0]; v[4]=-v[4]
        o[q]=v
    return o
IDLE2=w(IDLE,at=(0,.02,-.145),spine=(42,-6,0),shL=(19,10),shR=(19,14),upL=(.84,.08,-.54),upR=(-.84,.04,-.54),foL=(-.18,-.78,-.46),foR=(.20,-.78,-.38),look=(0,-6,0))
# running: a heavy, low charge, elbows bent, fists pumping. R1 the left foot lands, R2 it takes the weight, R3 passing, R4 in the air
R1=dict(at=(0,-.02,-.12),hip=(20,-12,0),spine=(36,22,0),neck=(-4,0,0),look=(-4,0,0),shL=(12,-6),shR=(12,18),upL=(.66,.62,-.40),foL=(.10,-.62,-.72),upR=(-.66,-.48,-.56),foR=(.42,-.72,.52),roL=35,roR=20,ftL=(.17,-.52,.16,-24,6),ftR=(-.17,.62,.42,62,-6),knL=(.3,-1,.3),knR=(-.25,-1,0))
R2=w(R1,at=(0,0,-.20),hip=(24,-6,0),spine=(40,10,0),ftL=(.17,-.20,.115,0,8),ftR=(-.17,.55,.55,78,-6),upL=(.74,.38,-.52),upR=(-.74,-.22,-.62),foL=(.05,-.80,-.52),foR=(.32,-.88,.22))
R3=w(R1,at=(0,.0,-.10),hip=(22,2,0),spine=(36,-8,0),ftL=(.15,.16,.13,14,6),ftR=(-.17,.02,.44,40,-6),upL=(.78,-.02,-.60),upR=(-.78,.16,-.58),foL=(-.12,-.92,-.10),foR=(.12,-.88,-.30),knR=(-.35,-1,.2))
R4=w(R1,at=(0,-.02,-.02),hip=(18,8,0),spine=(32,-18,0),ftL=(.16,.52,.27,48,6),ftR=(-.17,-.30,.48,-6,-6),upL=(.70,-.34,-.60),upR=(-.70,.50,-.46),foL=(-.36,-.80,.36),foR=(-.10,-.72,-.62),knR=(-.35,-1,.4))
# one big right-hand punch: the shoulder drops back, the fist drives straight out, the other arm is pulled in at his ribs
P0=w(IDLE,at=(0,.06,-.16),hip=(12,16,0),spine=(22,26,0),look=(-8,4,0),upR=(-.62,.70,-.36),foR=(.08,-.70,.60),upL=(.62,-.42,-.62),foL=(-.45,-.78,.30),ftL=(.34,-.30,.115,0,18),ftR=(-.36,.34,.115,0,-46),roR=70,roL=40)
P1=w(P0,at=(-.02,.16,-.22),hip=(8,30,-4),spine=(14,44,-4),neck=(0,-16,0),look=(-10,2,0),upR=(-.40,.90,-.02),foR=(-.12,.02,.99),upL=(.52,-.72,-.40),foL=(-.55,-.72,.36),ftL=(.34,-.36,.22,-20,14),ftR=(-.38,.46,.115,0,-56),roR=60)
P2=w(P0,at=(.04,-.30,-.26),hip=(18,-28,4),spine=(18,-40,4),neck=(-12,12,0),look=(-6,-2,0),shR=(0,40),upR=(.10,-.98,-.12),foR=(.40,-.92,-.04),elR=(0,0,1),upL=(.60,.78,-.16),foL=(.12,-.10,-.98),ftL=(.30,-.74,.115,0,10),ftR=(-.32,.68,.18,40,-30),roR=90,roL=10,bigR=1.4)
P3=w(P2,at=(.05,-.34,-.28),spine=(22,-46,6),upR=(.16,-.95,-.24),foR=(.50,-.86,-.10),bigR=1.25)
P4=w(P3,at=(.05,-.30,-.26),spine=(26,-46,6),upR=(.05,-.82,-.52),foR=(.66,-.74,-.14),upL=(.66,.55,-.45),foL=(-.05,-.55,-.80),bigR=1.1,look=(-2,-6,0))
