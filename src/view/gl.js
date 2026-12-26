// Two small WebGL2 batchers. Sprites: instanced quads from up to six textures. Shapes: effects drawn by the shader itself, so
// they stay hard-edged at any size and come apart by an erosion threshold instead of fading (the comic-book method described
// for HAWKED on gamedeveloper.com). Every effect advances in held drawings, like drawn animation.
const VS = `#version 300 es
layout(location=0) in vec2 q;layout(location=1) in vec4 a0;layout(location=2) in vec4 a1;layout(location=3) in vec4 a2;layout(location=4) in vec4 a3;
uniform vec4 cam;out vec2 uv;flat out vec4 col;flat out vec2 ex;
void main(){vec2 p=(q-.5)*a0.zw;float c=cos(a3.x),s=sin(a3.x);p=vec2(p.x*c-p.y*s,p.x*s+p.y*c)+a0.xy;gl_Position=vec4((p.x-cam.x)*cam.z,-(p.y-cam.y)*cam.w,0,1);uv=mix(a1.xy,a1.zw,q);col=a2;ex=a3.yz;}`;
export const FS = `#version 300 es
precision mediump float;in vec2 uv;flat in vec4 col;flat in vec2 ex;out vec4 o;uniform sampler2D T[6];
void main(){int i=int(ex.x+.5);vec4 t=i==0?texture(T[0],uv):i==1?texture(T[1],uv):i==2?texture(T[2],uv):i==3?texture(T[3],uv):i==4?texture(T[4],uv):texture(T[5],uv);
 if(ex.y<0.){o=vec4(col.rgb*t.a,t.a*col.a);return;}   // stencil: only the shape, in one colour
 o=vec4(mix(t.rgb*col.rgb,vec3(t.a)*max(col.a,.0001),ex.y),t.a*col.a);}`;
const SVS = `#version 300 es
layout(location=0) in vec2 q;layout(location=1) in vec4 a0;layout(location=2) in vec4 a1;layout(location=3) in vec4 a2;layout(location=4) in vec4 a3;
uniform vec4 cam;out vec2 u;flat out vec4 A;flat out vec4 B;flat out vec4 C;flat out vec2 H;
void main(){vec2 l=q*2.-1.;vec2 p=l*a0.zw;p=vec2(p.x*a1.x-p.y*a1.y,p.x*a1.y+p.y*a1.x)+a0.xy;gl_Position=vec4((p.x-cam.x)*cam.z,-(p.y-cam.y)*cam.w,0,1);u=l;A=vec4(a1.zw,a2.xy);B=vec4(a2.zw,a3.xy);C=a3;H=a0.zw;}`;
// A: kind, t, seed, p0 · B: p1, palette, alpha, p2 · H: half size in world units
export const SFS = `#version 300 es
precision highp float;in vec2 u;flat in vec4 A;flat in vec4 B;flat in vec4 C;flat in vec2 H;out vec4 o;uniform sampler2D N;uniform vec3 P[84];uniform float time;
const float PI=3.14159265;
vec2 nz(vec2 p){return texture(N,p).rg;}
float tri(float x){return abs(fract(x)-.5)*2.;}
vec4 ink(vec3 c,float a){return vec4(c*a,a);}
void main(){
 int k=int(A.x+.5);float t=clamp(A.y,0.,1.),sd=A.z,p0=A.w,p1=B.x;int pal=int(B.y+.5)*4;float al=B.z,p2=C.y;vec3 hot=P[pal],mid=P[pal+1],rim=P[pal+2],dk=P[pal+3];
 float r=length(u)*(k==0?1.4:1.),a=atan(u.y,u.x),px=1.6/max(H.x,H.y);vec4 c=vec4(0);
 if(k==1&&(abs(a)>p0||r<.42||r>1.)||k==3&&abs(a)>p0||r>1.02&&(k==6||k==7||k==8||k==9||k==11||k==15||k==18||k==19||k==21)||k==21&&r<.4)discard;
 float dr=floor(t*8.),tq=(dr+.5)/8.,s2=sd+dr*.31;                                   // held drawings
 if(k==0){                                                                            // SLAM: burst, shock lip, broken ring
  float R=mix(.34,.97,1.-pow(1.-tq,3.)),n=nz(vec2(a/PI*1.5+s2,sd*.7+tq*.2)).r,jag=(nz(vec2(a/PI*4.+s2,.3)).g-.5)*.12*(1.-tq*.5),e=R+jag-r;
  float w=.42*pow(1.-tq,1.3)+.03,b=e/w,er=nz(vec2(a/PI*3.+sd,r*1.2-tq)).r;
  if(e>0.&&b<1.){float cut=smoothstep(.25,1.,tq)*.85;if(er>cut){vec3 q=b<.22?hot:b<.55?mid:rim;if(e<px*1.6||er<cut+.05)q=dk;c=ink(q,1.);}}
  float ray=nz(vec2(a/PI*5.+sd,.8)).r;if(tq<.4&&r<R+(ray-.52)*1.1&&r>R-.02&&ray>.56)c=ink(tq<.2?hot:mid,1.);
  if(t<.09){float st=.5+.36*pow(tri(a/PI*4.5+sd),3.);if(r<st*(.5+t*3.))c=ink(t<.045?hot:mid,1.);else if(r<st*(.57+t*3.))c=ink(dk,1.);}
 }else if(k==1){                                                                      // SWIPE: a crescent that thins from its tail
  float hA=p0,head=mix(-hA,hA*1.05,min(1.,t*3.4+.18)),x=a,pos=(x+hA)/(2.*hA);float prof=sin(clamp(pos,0.,1.)*PI);float thick=(.5*prof+.05)*(1.-smoothstep(.45,1.,t)*.85);
  if(x>-hA&&x<head&&r<.985&&r>.985-thick){float b=(.985-r)/thick,er=nz(vec2(x*.45+sd,r*2.6)).r,cut=smoothstep(.3,1.,t)*1.05-(pos)*.35;if(er>cut){vec3 q=b<.2?hot:b<.6?mid:rim;if(x>head-.16&&t<.3)q=hot;if((.985-r)<px*1.5||er<cut+.05)q=dk;c=ink(q,b>.8?.75:1.);}}
 }else if(k==2){                                                                      // FAULT: a fissure that races along the ground, glows, cools
  float X=(u.x+1.)*.5,front=min(1.,t*5.),L=H.x/H.y,sx=X*L;float zz=(tri(sx*.55+sd)-.5)*.5+(nz(vec2(sx*.13+sd,.4)).g-.5)*.7;float w=(.34+.2*nz(vec2(sx*.3+sd,.7)).r)*(1.-X*.55)*step(X,front)*smoothstep(0.,.04,X);
  float d=abs(u.y-zz*(.3+X*.5)),cool=smoothstep(.12,.55,t),die=smoothstep(.7,1.,t);
  float br=abs(fract(sx*.8+sd)-.5);float side=abs(u.y-zz)-abs(br*1.5)*(.75-X*.4);
  if(d<w*(1.-die)){float b=d/w;vec3 q=b<.42?mix(hot,rim,cool):b<.72?mix(mid,rim*.6,cool):dk;c=ink(q,1.);}
  else if(abs(side)<.05*(1.-die)&&abs(u.y)<.92&&X<front){c=ink(mix(mid,dk,cool),1.);}
  if(X>front-.1&&X<front&&t<.22&&abs(u.y)<.95*(1.-abs(X-front+.05)*9.))c=ink(hot,1.);
  float spk=nz(vec2(sx*.9+sd,.2)).r;if(t<.4&&X<front&&abs(u.y)<spk*1.25*(1.-t*2.2)&&spk>.55&&c.a<.5)c=ink(spk>.7?hot:mid,1.);
 }else if(k==3){                                                                      // CONE: roar, clap, flame front
  float hA=p0,front=1.-pow(1.-tq,2.4);float m=1.-smoothstep(hA-.02,hA,abs(a));float n=nz(vec2(a*.8+sd,r*.7-t*1.6)).r,n2=nz(vec2(a*2.6+s2,r*.35-t*2.2)).g;
  float lick=front*(.86+.26*(n2-.5));if(m>.0&&r<lick&&r>front*tq*.9){float b=(lick-r)/max(.05,lick-front*tq*.9),cut=smoothstep(.2,1.,t);if(n>cut*.95-.05){vec3 q=b<.16?hot:b<.5?mid:rim;if(b<.035||n<cut*.95||abs(a)>hA-.035)q=dk;c=ink(q,b>.6?.8:1.);}}
 }else if(k==4){                                                                      // SPARK: the impact star. white, then ink, then lines
  float n=p0<1.?7.:p0,sp=pow(tri(a/PI*n*.5+sd),4.),v=nz(vec2(a/PI*n*.25+sd,.5)).r,L2=mix(.28,1.,sp*(.55+v*.75));
  if(dr<2.){if(r<L2*.72)c=ink(hot,1.);else if(r<L2*.84)c=ink(mid,1.);else if(r<L2*.9)c=ink(dk,1.);}
  else if(dr<4.){if(r<L2*.94&&r>.3){c=ink(r<L2*.75?hot:mid,1.);}}
  else if(sp>.62+.36*clamp((r-.2-tq*.72)/(.25-tq*.17+v*.12),0.,1.)&&r>.2+tq*.72)c=ink(dr<6.?hot:mid,1.);
 }else if(k==5){                                                                      // PUFF: cel smoke or fire
  float n=nz(u*.32+vec2(sd,s2*.5)).r,n2=nz(u*.7+vec2(s2,sd)).g,R=.62+.34*(1.-pow(1.-tq,2.))+(n-.5)*.42-r;float hole=smoothstep(.3,1.,tq)*1.05;
  if(R>0.&&n2*.6+n*.55>hole*.9){float l=dot(u,vec2(-.5,-.75))+(n2-.5)*.5;vec3 q=l>.26?hot:l>-.22?mid:rim;if(R<px*2.2||n2*.6+n*.55<hole*.9+.05)q=dk;c=ink(q,1.);}
 }else if(k==6){                                                                      // SEISMIC: the ground itself, thrown up in a broken zigzag
  float R=mix(.2,.93,1.-pow(1.-t,2.2)),zz=(tri(a/PI*9.+sd)-.5)*.1+(nz(vec2(a/PI*3.+sd,.4)).r-.5)*.09;for(int i=0;i<(p0>.5?1:2);i++){float Ri=(R+zz)*(i==0?1.:.7),w=(i==0?.085:.045)*(1.-t*.7),d=r-Ri;float er=nz(vec2(a/PI*4.+sd+float(i),.7)).g,cut=.12+t*.75;if(abs(d)<w&&er>cut&&c.a<.5)c=ink(d>w*.35?hot:d>-w*.35?mid:rim,1.);else if(abs(d)<w+px*1.6&&er>cut&&c.a<.5)c=ink(dk,1.);}
  if(t<.16&&r<.24*(1.-t*4.))c=ink(hot,1.);
 }else if(k==7){                                                                      // CRACKED GROUND, stays a while
  float sec=p0<1.?7.:p0,ang=a/(2.*PI)*sec+sd,id=floor(ang),h=fract(sin(id*12.98+sd*78.2)*43758.5),off=(fract(ang)-.5)-(h-.5)*.4-(tri(r*3.+h*7.)-.5)*.26;float len=.55+.45*h,w=(.13*(1.-r/len))*(1.-smoothstep(.75,1.,t));
  float dd=abs(off)*r*6.28/sec*2.4;float heat=1.-smoothstep(0.,.35,t);if(r<len&&dd<w+.012){c=ink(mix(dk,mix(rim,hot,step(dd,w*.5)),heat),.92);}
  if(r<.16+.05*tri(a*3.+sd)&&t<.95)c=ink(mix(dk,mid,heat),.9);
 }else if(k==8){                                                                      // SWIRL: pulled inward
  float sp=a/PI*2.5+log(max(r,.02))*1.6+t*3.+sd,w=fract(sp),m=smoothstep(1.,.86,r)*step(.12*(1.-t),r);float cut=.18+.2*(1.-r)+t*.35;if(w<.42-t*.3&&r<1.-t*.55+.1&&m>.1&&nz(vec2(a*.6+sd,r+t)).r>cut-.1)c=ink(w<.1?hot:w<.28?mid:rim,1.);
 }else if(k==9){                                                                      // TELL, round: rim, and a fill that arrives with the blow
  float w=px*3.;if(r<1.&&r>1.-w-.02)c=ink(mid,.95);else if(r<p0)c=ink(mid,.34);else if(r<1.)c=ink(rim,.26);if(r<1.&&c.a<.9&&fract((u.x+u.y)*H.x/26.-time*.8)<.16)c=ink(mid,.42);
 }else if(k==10){                                                                     // TELL, straight
  float e=1.-abs(u.y);if(e<px*H.x/H.y*1.4+.05)c=ink(mid,.9);else c=ink(abs(u.y)<p0?mid:rim,abs(u.y)<p0?.36:.24);
 }else if(k==11){                                                                     // soft light
  float g=max(0.,1.-r);g=g>.62?.62:g>.34?.38:g>.02?.17:0.;c=ink(mid,g);                    // in three flat rings, like everything else
 }else if(k==12){                                                                     // PUNCH: bow wave and speed lines
  float X=(u.x+1.)*.5,bow=1.-u.y*u.y*.5,fr=min(1.,t*4.+.25)*bow,ta=1.-abs(u.y),ql=(u.y*.5+.5)*7.+sd,h=fract(sin(floor(ql)*12.98+sd*7.2)*4375.5);float cut=smoothstep(.25,1.,t);
  if(X<fr&&X>fr-.2*(1.-t)&&ta>.04&&nz(vec2(X*.18-t*.5+sd,u.y*.9)).r>cut*.8){float b=(fr-X)/(.2*(1.-t)+.001);c=ink(b<.3?hot:b<.75?mid:dk,1.);}
  else{float x0=.10+.55*h+cut*.4,x=(X-x0)/max(.02,fr-.06-x0),d=abs(fract(ql)-.5)*2.;if(x>0.&&x<1.&&ta>.12&&d<.62*x*(1.-cut*.6))c=ink(d<.30*x?hot:mid,1.);}          // needles, thin at the back: broken bars here looked like a bad screen
 }else if(k==13){                                                                     // LINES rushing to the middle: only for a Burst
  float n=nz(vec2(a/PI*9.+s2,.5)).g,e=.42+n*.5+t*.4;if(r>e&&n>.42)c=ink(n>.62?hot:mid,.7*(1.-t));
 }else if(k==14){                                                                     // LIVE GROUND: paving with light in the joints
  float n=nz(u*.3+sd).r,g=nz(u*vec2(H.x,H.y)*.0075+sd).g,R=1.-r-(n-.5)*.35-smoothstep(.85,1.,t)*.9,pu=.5+.5*sin(time*7.+n*8.);if(R>.05){float e=abs(g-.44);c=e<.07?ink(hot,1.):e<.15+.05*pu?ink(mid,1.):ink(mix(dk,rim,.35+.3*pu),.72);}else if(R>0.)c=ink(rim,.9);
 }else if(k==15){                                                                     // WHEEL: a turning rim with teeth
  float an=a+time*p1,te=step(.5,fract(an/PI*8.)),R=.93-.07*te;if(r<R&&r>.8){c=ink(r>R-.035?hot:mid,al);}else if(r<.8&&r>.77)c=ink(dk,.8);else if(r<.77&&r>.2&&fract(an/PI*2.+r*.6)<.09)c=ink(mid,.5);if(c.a>0.)c*=min(1.,p0);
 }else if(k==16){                                                                     // broken ground that stays: pit and grave
  float n=nz(u*vec2(H.x,H.y)*.004+sd).r,g=nz(u*vec2(H.x,H.y)*.009+sd).g,R=(p0>.5?1.-abs(u.y):1.-r)+(n-.5)*.3,die=smoothstep(.85,1.,t);if(R>.08+die){float cr=abs(g-.5);c=ink(cr<.035?mix(mid,hot,.3+.3*sin(time*4.+n*9.)):cr<.07?rim:dk,cr<.07?.95:.62);}
 }else if(k==17){                                                                     // AURA: a crown of energy, all spikes, redrawn twelve times a second
  float y=1.-(u.y+1.)*.5,st=floor(time*12.+sd*3.)*.37,sp=tri(u.x*1.15+sd+st*.21),s2=tri(u.x*2.3+sd*2.-st*.33),h=(.3+.62*pow(sp,1.6)+.18*s2)*(1.-u.x*u.x*.85),d=h-y;if(d>0.&&abs(u.x)<.96)c=ink(d>.42?hot:d>.17?mid:rim,1.);else if(d>-.07&&abs(u.x)<.99)c=ink(dk,.9);
 }else if(k==18){                                                                     // BLAST: a fireball that opens into a ring of torn flame
  float n=nz(vec2(a/PI*2.+sd,r*.8-tq*1.3)).r,n2=nz(u*.6+s2).g,R=mix(.45,.98,1.-pow(1.-tq,2.5))+(n2-.5)*.22,inn=smoothstep(.1,.85,tq)*1.02;if(r<R&&r>inn*R-(n-.5)*.4*tq){float b=(R-r)/R;vec3 q=t<.13?hot:b>.5-tq*.4?(n>.5?mid:hot):b>.16?mid:rim;if(b<.035||r<inn*R-(n-.5)*.4*tq+.03)q=dk;c=ink(q,1.);}
 }else if(k==19){                                                                     // GLASS: shatter. long splinters thrown out
  float n=9.,ang=a/(2.*PI)*n+sd,id=floor(ang),h=fract(sin(id*31.7+sd*17.3)*917.3),f=abs(fract(ang)-.5)*2.,far=mix(.2,.72+.28*h,1.-pow(1.-tq,3.)),L3=.42*(1.-tq)+.06,b=(far-r)/L3;if(b>0.&&b<1.){float w=(b<.3?b/.3:1.-(b-.3)/.7)*(.62-.25*h);if(f<w)c=ink(f<w*.35?hot:f<w*.8?mid:dk,1.);}
  if(t<.15&&r<.42){float st=.2+.22*pow(tri(a/PI*3.5+sd),2.);if(r<st)c=ink(hot,1.);}
 }
 else if(k==20){                                                                      // TIE: the strain that holds a Pile together
  float L=H.x/H.y,x=(u.x+1.)*.5*L,st=floor(time*10.)*.31,z=(tri(x*.42+sd+st)-.5)*.9+(nz(vec2(x*.1+sd,st)).g-.5)*.8,en=smoothstep(0.,.12,(1.-abs(u.x))),d=abs(u.y-z*en);if(d<.13)c=ink(hot,1.);else if(d<.3)c=ink(mid,1.);else if(d<.46)c=ink(dk,.9);
 }
 else if(k==21){                                                                      // WAVE: a moving wall with ways through. p0 gaps, p1 how wide each is
  float seg=2.*PI/p0,w=min(.4,22./H.x),q=mod(a+4.*PI,seg)-p1,jag=(tri(a*p0*3.+sd+floor(time*12.)*.4)-.5)*w*.5;if(q>0.){float ed=min(q,seg-p1-q)*r*H.x,d=r-(1.-w*.8)+jag;if(ed>1.&&abs(d)<w*.62)c=ink(abs(d)<w*.14?hot:abs(d)<w*.38?mid:dk,1.);else if(d<0.&&d>-w*2.4&&ed>3.&&nz(vec2(a*2.,r*4.-time)).r>.5+(-d/w)*.16)c=ink(rim,.7);}
 }
 else if(k==22){                                                                      // CUT: one stroke of a very sharp thing. A thin crescent that runs round, a white edge, hairlines behind it
  float hA=p0,head=mix(-hA,hA*1.02,min(1.,t*4.2+.1)),tail=mix(-hA,hA*.9,smoothstep(.3,1.,t)),pos=clamp((a-tail)/max(.02,head-tail),0.,1.),w=(.03+.17*pow(sin(pos*PI*.5),1.6))*(1.-smoothstep(.5,1.,t)*.7)*(p2>.5?1.7:1.),R1=.97-.05*(1.-pos);
  if(a>tail&&a<head&&r<R1&&r>R1-w){float b=(R1-r)/w;c=ink(b<.24?hot:b<.62?mid:rim,b>.62?.8:1.);if((R1-r)<px*1.3)c=ink(dk,1.);}
  else if(a>tail&&a<head&&r<R1-w&&r>.45){float ln=nz(vec2(r*3.1+sd,a*.12+sd)).r;if(ln>.6+t*.35&&fract(r*13.+sd)<.22)c=ink(mid,.55*(1.-t));}
 }else if(k==23){                                                                      // CLOUD: smoke that stays. Three sheets of drawn lobes that slide over each other, open in places, thin enough to see who is in it
  float st=floor(time*9.)*.045,E=smoothstep(0.,.1,t)*(1.-smoothstep(.86,1.,t));
  for(int i=0;i<3;i++){float f=float(i),q=sd+f*3.7,aa=st*(.35+f*.22)*(i==1?-1.:1.);vec2 v=mat2(cos(aa),sin(aa),-sin(aa),cos(aa))*u;float n=nz(v*(.42+f*.16)+q).r,m=nz(v*(.95+f*.3)-q).g,R=E*(.74+.1*f+.5*(n-.5))-r;
   if(R>0.&&m>.34+f*.05-R*.25){float l=dot(u,vec2(-.45,-.6))+(m-.5)*1.6;vec3 g=i==0?rim:l>.3?hot:l>-.12?mid:rim;float w=(i==0?.5:.34)*smoothstep(0.,.1,R);c=vec4(c.rgb*(1.-w)+g*w,c.a+w*(1.-c.a));}}
 }else if(k==24){                                                                      // EMBERS: ground that burns dark, with yellow in the seams
  float st=floor(time*12.)*.09,n=nz(u*.5+vec2(sd,st*.5)).r,g=nz(u*1.1+vec2(sd,-st)).g,E=1.-smoothstep(.7,1.,t),R=E*(.9+.3*(n-.5))-r;if(R>0.){float f=n*.7+g*.5-r*.35;c=f>.62?ink(hot,1.):f>.5?ink(mid,1.):f>.38?ink(rim,.85):ink(dk,.55);}
 }
 else if(k==25||k==29){                                                                // INK: the frame a heavy blow lands on. A black star with a white one in it, turned inside out, then torn into drops. CLASH: the same, half in one power's colours and half in the other's
  float n=p0,v=nz(vec2(a/PI*n*.23+sd,.37)).r,sp=pow(tri(a/PI*n*.5+sd),2.6),L4=mix(.30,1.,sp*(.45+v*.85));vec3 h2=hot,m2=mid,d2=dk;
  if(k==29){float cutl=u.x+(tri(u.y*2.6+sd)-.5)*.34;if(cutl>0.){int q=int(p1+.5)*4;h2=P[q];m2=P[q+1];}if(abs(cutl)<.035&&t<.7&&r<L4)c=ink(d2,1.);}
  if(c.a<.5){if(dr<1.){if(r<L4*.60)c=ink(h2,1.);else if(r<L4)c=ink(d2,1.);}
  else if(dr<3.){float q=L4*(dr<2.?1.:.94);if(r<q*.44)c=ink(k==29?h2:d2,1.);else if(r<q*.76)c=ink(k==29?m2:h2,1.);else if(r<q)c=ink(d2,1.);}
  else{float er=nz(vec2(a/PI*n*.6+sd,r*2.2-tq*.6)).g,in2=.12+tq*.72;if(r<L4*(1.02-tq*.12)&&r>in2*L4&&er>.18+tq*.5)c=ink(k==29&&er>.3+tq*.5?m2:d2,1.);}}
 }else if(k==26){                                                                      // SMEAR: one stroke of a loaded brush, along x. Hairs part at the tail and at the edges
  float X=(u.x+1.)*.5,hair=nz(vec2(u.y*1.15+sd,X*.10+sd)).r,h3=nz(vec2(u.y*3.1-sd,X*.06)).g,tail=smoothstep(.12,1.,t)*1.15,W=(.30+.70*smoothstep(0.,.75,X))*sqrt(max(.02,1.-pow(max(0.,X-.72)/.29,2.))),y=abs(u.y)/max(.01,W);
  float dry=(1.-X)*.62+y*y*.22+tail*(1.15-X*.55);if(y<1.&&hair*.75+h3*.45>dry){float l=u.y/W+(h3-.5)*.5;vec3 q=l<-.35?hot:l<.25?mid:rim;if(hair*.75+h3*.45<dry+.045||y>.93)q=dk;c=ink(q,1.);}
 }else if(k==27){                                                                      // DENT: what a fist leaves in the street. Four knuckles and the flat of the fingers
  float d=9.;for(int i=0;i<4;i++){vec2 q=u-vec2(-.45+.30*float(i),-.26-.07*sin(float(i)*1.05));d=min(d,length(q)-.20);}vec2 b=abs(u-vec2(0.,.16))-vec2(.50,.34);d=min(d,length(max(b,0.))+min(max(b.x,b.y),0.)-.08);if(p0>.5)d=r-.55;
  d+=(nz(u*.9+sd).r-.5)*.16;float die=smoothstep(.72,1.,t)*.7;if(d<-die){float w=d+die;c=ink(w>-.055?(u.y>.05?hot:dk):w>-.15&&u.y>-.1?rim*.8:dk,.9);if(t<.10)c=ink(w>-.09?dk:hot,1.);}else if(d<.10-die*2.&&nz(vec2(a*1.4+sd,.2)).g>.45)c=ink(rim,.9);
 }else if(k==28){                                                                      // FOCUS: ink lines that point at where it happens
  float n=p0,q=a/(2.*PI)*n+sd*3.+dr*.37,id=floor(q),h=fract(sin(id*41.3+sd*9.7+dr*3.1)*7351.3),f=abs(fract(q)-.5)*2.,in3=.50+.34*h+tq*.2;if(h>.28&&r>in3&&r<1.&&f<(r-in3)*(.55+h*.5)*smoothstep(1.,.86,r))c=ink(dk,.95);
 }else if(k==30){                                                                      // STROKE: the way one ability's blow went, along x. p0 which of sixteen hands drew it, p1 how many of whatever it is made of
  int m=int(p0+.01),v=int(fract(p0+.01)*4.);float n=max(1.,p1),X=(u.x+1.)*.5,L=H.x/max(1.,H.y),fr=min(1.,t*4.5+.25),tl=smoothstep(.25,1.,t)*1.05,len=sin(clamp(X,0.,1.)*PI),y=u.y,d=9.,f=fract(X*n),id=floor(X*n),h=fract(sin(id*12.98+sd*7.2)*4375.5),nn=nz(vec2(X*.7+sd,y*.4)).r-.5;          // a quarter in p0: the same hand again, 1 twice side by side, 2 bent, 3 swelling and thinning (never in dashes: Christan, 26 December 2026)
  if(v==1)y=(abs(y)-.5)*2.1;else if(v==2)y=(y-.55*(1.-4.*(X-.5)*(X-.5))+.28)*1.5;
  if(m==0)d=abs(y-(tri(X*n+sd)-.5)*1.2*sqrt(len))/(.05+.27*len);                                   // lightning
  else if(m==1)d=abs(fract((y*.5+.5)*n)-.5)/(.40*pow(len,.7)+.001)+max(0.,abs(y)-.96)*30.;         // claws
  else if(m==2)d=abs(y-sin(X*n*6.283+sd)*.5*(1.-X*.35))/(.10+.22*len);                             // a wave
  else if(m==3)d=abs(y+nn*.3)/(.04+(.16+.78*pow(tri(X*n*1.3+y*.25+sd),2.2)*(.6+h*.4))*sqrt(len));     // rock splitting: one body, high and low, a needle at both ends
  else if(m==4){float q=sin(X*n*3.1416+sd)*.66;d=min(abs(y-q),abs(y+q))/(.08+.13*len);}            // two strands that cross
  else if(m==5)d=min(abs(y)/(.03+.17*len*len),abs(abs(y)-.62*len)/(.05*len+.001));      // a razor
  else if(m==6)d=abs(y)/(.10+.80*(1.-X*.55)*pow(tri(X*n-y*.35*sign(y)+sd),1.3)*smoothstep(0.,.2,X)+.12*len);   // tongues of fire
  else if(m==7)d=abs(fract(X*n+abs(y)*.55)-.5)/.33+max(0.,abs(y)-.35-X*.6)*20.;                    // arrowheads
  else if(m==8)d=abs(y+nn*.5)/(.30+.40*len+nn*.9);                                                 // torn cloth
  else if(m==9)d=abs(y-sin(X*n*1.7+sd)*.28)/(.07+(.24+.34*abs(sin(X*n*3.1416)))*len);              // a rope of light, thick and thin
  else if(m==10)d=min(abs(y)/.12,max(abs(f-.5+y*.45)/(.17*max(0.,1.-abs(y))+.001),step(.97,abs(y))*9.));   // barbs
  else if(m==11)d=abs(y)/(pow(X,.8)*sqrt(max(.001,1.-pow(max(0.,X-.8)/.2,2.)))*.92+.001)+step(abs(y),X*.22)*step(X,.78)*9.;   // a comet, hollow
  else if(m==12)d=abs(fract(y*1.3-X*1.1+sd)-.5)/(.40*len+.001)+max(0.,abs(y)-len)*30.;             // long cuts, aslant
  else if(m==13){vec2 q=vec2((f-.5)*2.*L/n,y);d=length(q)/(.24+.66*X);}                            // drops, bigger and bigger
  else if(m==14)d=abs(abs(y)-(.12+.62*X))/(.06+.20*len);                                           // it parts in two
  else d=min(abs(y)/(.09*len+.02),abs(fract(X*n-abs(y)*.7)-.5)/.24+max(0.,abs(y)-len*.95)*30.);    // a feather
  if(v==3)d*=1.+1.4*pow(tri(X*2.6+.12),2.);if(d<1.&&X<fr&&X>tl-.2*nn-.05){vec3 q=d<.40?hot:d<.70?mid:rim;if(d>.86||X<tl-.2*nn-.01&&t>.3||pal==76&&d>.22)q=dk;c=ink(q,1.);}
 }else if(k==31){                                                                      // RIM: what one ability does to the ground around it. p0 which of sixteen, p1 how many round it, p2 how wide a slice of the circle (0 all of it)
  int m=int(p0+.01),v=int(fract(p0+.01)*4.);float n=max(1.,p1),r1=r;if(v==3&&r<.60)r=r/.60;float R=mix(.42,.90,1.-pow(1.-tq,3.)),an=a+sd+(v==1?r*2.2:0.)+(v==3&&r1<.60?.7:0.),g=an/(2.*PI)*n,f=fract(g),id=floor(g),h=fract(sin(mod(id,n)*12.98+floor(sd*9.))*4375.5),e=tri(g),d=9.,w=(1.-smoothstep(.35,1.,t)*.75)*clamp(95./H.x,.42,1.);          // a big ring is drawn with a thinner line, not a fatter one
  if(m==0)d=max(abs(f-.5)/.40,abs(r-R+h*.10)/(.11*w+.01));                                         // paving, thrown outward
  else if(m==1)d=(r<R&&r>R-.42*w*(1.-e))?abs(r-R+.16)/.42*1.6:9.;                                  // teeth, inward
  else if(m==2)d=abs(r-R+.10-step(.5,f)*.12)/(.085*w+.01);                                         // a cog
  else if(m==3)d=abs(r-R*(.45+.55*sqrt(abs(sin(g*PI)))))/(.07*w+.01);                              // petals
  else if(m==4){float q=cos(PI/n)/cos((f-.5)*2.*PI/n);d=min(abs(r-R*q*1.05)/(.075*w+.01),abs(r-R*.7*cos(PI/n)/cos((fract(g+.5)-.5)*2.*PI/n))/(.04*w+.01));}   // plates with straight edges
  else if(m==5)d=abs(fract(g+r*1.3-tq*.8)-.5)/(.27*w+.02)*(r<R&&r>.16?1.:99.);                     // arms that turn
  else if(m==6)d=abs(f-.5)/(.40*w*smoothstep(R*(.35+.3*h),R,r)+.001)*(r<R*(.75+.33*h)?1.:99.);     // rays
  else if(m==7)d=min(abs(r-R+.10*abs(sin(g*PI)))/(.055*w+.01),abs(r-R*.72+.09*abs(cos(g*PI)))/(.045*w+.01));   // scales, two rows
  else if(m==8){float q=fract(g+(r-R)*2.2);d=(r>R-.30&&r<R+.08)?abs(q-.5)/(.5*clamp((R+.08-r)/.38,0.,1.)*w+.001):9.;if(abs(r-R+.30)<.035*w)d=.5;}   // thorns, hooked
  else if(m==9){float q=n>7.?3.:2.;d=min(abs(r*(1.+.16*cos(q*a+sd+tq*4.))-R*.84)/(.06*w+.01),abs(r*(1.+.16*cos(q*a-sd-tq*4.))-R*.66)/(.05*w+.01));}   // two loops that turn against each other
  else if(m==10)d=abs(r-R*mix(1.04,.56,e))/(.075*w+.01);                                           // a star
  else if(m==11){float q=abs(r-R+.08)/.13;d=abs(q+e*1.4-.9)/(.42*w+.02)*(q<1.1?1.:99.);}          // a braid
  else if(m==12)d=min(length(vec2((f-.5)*6.283*R/n,r-R+h*.16))/(.05+.075*h*w+.02*w),abs(r-R*.62)/(.022*w+.004));   // drops flung out
  else if(m==13)d=max(1.+(r-R*(.50+.54*pow(e,1.6)*(.55+.45*h)))/(.13*w+.01),1.+(R*(.36+.4*t)-r)/(.13*w+.01));   // the ground thrown open: a torn crown, no two points as long
  else if(m==14){vec2 q=abs(mat2(cos(tq*.5+sd),sin(tq*.5+sd),-sin(tq*.5+sd),cos(tq*.5+sd))*u);float s1=pow(pow(q.x,.62)+pow(q.y,.62),1.613);d=min(abs(s1-R*1.05)/(.12*w+.01),abs(s1-R*(.70-.05*n))/(.06*w+.01));}   // a four-pointed star with hollow sides
  else{float q=(f-.5)*2.;d=abs(r-R+q*.30)/(.12*w*(1.-q*q)+.004);}                                  // long claws, all one way round
  if(v==2)d*=1.+1.1*pow(tri((a+sd)/(2.*PI)*3.),2.);          // a quarter in p0 again: 1 twisted, 2 swelling and thinning three times, 3 one inside the other
  if(p2>0.&&abs(a)>p2)d=9.;r=r1;float er=nz(vec2(a/PI*2.+sd,r*1.6)).r;if(d<1.&&r<1.&&er>smoothstep(.30,1.,t)*.8){vec3 q=d<.40?hot:d<.72?mid:rim;if(d>.86||er<smoothstep(.30,1.,t)*.8+.03||pal==76&&d>.22)q=dk;c=ink(q,1.);}
 }
 o=c*al;if(o.a<=0.&&dot(o.rgb,vec3(1))<=0.)discard;}`;
export const SHAPE = {slam: 0, swipe: 1, fault: 2, cone: 3, spark: 4, puff: 5, seismic: 6, cracks: 7, swirl: 8, tellRound: 9, tellLine: 10, light: 11, punch: 12, lines: 13, live: 14, wheel: 15, ground: 16, aura: 17, blast: 18, glass: 19, tie: 20, wave: 21, cut: 22, cloud: 23, embers: 24, ink: 25, smear: 26, dent: 27, focus: 28, clash: 29, stroke: 30, rim: 31};
// core, mid, rim, ink: ivory, orange, charcoal and navy are the design sheet's own swatches (section 10)
export const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export const PAL = {force: 0, crack: 1, charge: 2, launch: 3, tremor: 4, pile: 5, danger: 6, dust: 7, night: 8, slash: 9, shade: 10, det: 11, smoke: 12, steel: 13, eye: 14, blade: 15, maw: 16, haste: 17, veil: 18, ink: 19, gild: 20};          // the last six are Nightveil's: the sheet's coal, plum and lilac, and the yellow of the eyes, which nothing but a Mark and what sets it off may use. After them Oathless's: the edge of the sword, what is inside it, and speed. The very last is Nightveil's again: moonlight, for the Veil
export const PALS = [['#fff3dc', '#ff9a2e', '#c24e00', '#1a1a24'], ['#f6f1ff', '#bda6f2', '#5e4a96', '#1c1830'], ['#ffe07a', '#ff6330', '#b0221c', '#2a0d14'], ['#ffffff', '#93e2ff', '#3a7fb4', '#14202e'], ['#fff6cf', '#ffd257', '#b57d14', '#2a1d0a'], ['#f0f3fa', '#aab5cc', '#59638a', '#1a1a24'], ['#ffdfe8', '#ff3f72', '#8f1446', '#2b0718'], ['#e6dcea', '#a394b3', '#665980', '#231d33'], ['#4b4470', '#2b2f5e', '#1f2046', '#12101c'],
  ['#ffffff', '#cdb2ff', '#7a5fc0', '#14101f'], ['#a58ad4', '#604e8c', '#2b2240', '#0b0b11'], ['#fffce0', '#f5e25a', '#7a5fc0', '#0b0b11'], ['#75669f', '#4a3f6c', '#2b2240', '#0f0c18'], ['#ffffff', '#dfe3f2', '#8f8bb0', '#14101f'], ['#fffce0', '#f5e25a', '#8a7a1c', '#0b0b11'],
  ['#ffffff', '#dfe6fb', '#7f8db8', '#10121c'], ['#ffffff', '#e8384a', '#6d1022', '#14060a'], ['#ffffff', '#86c6ff', '#2f62c0', '#0a1024'], ['#eaf4ff', '#8fc8ff', '#33406f', '#0b0c16'], ['#ffffff', '#ffffff', '#14101f', '#14101f'], ['#fff6cf', '#ffd257', '#14101f', '#14101f']];

export class GL {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl2', {alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false}); if (!gl) throw new Error('This game needs WebGL 2.');
    const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
    this.sp = prog(VS, FS); this.sh = prog(SVS, SFS); this.loc = {sc: gl.getUniformLocation(this.sp, 'cam'), hc: gl.getUniformLocation(this.sh, 'cam'), ht: gl.getUniformLocation(this.sh, 'time')};
    gl.useProgram(this.sp); gl.uniform1iv(gl.getUniformLocation(this.sp, 'T'), [0, 1, 2, 3, 4, 5]); gl.useProgram(this.sh); gl.uniform1i(gl.getUniformLocation(this.sh, 'N'), 6); gl.uniform3fv(gl.getUniformLocation(this.sh, 'P'), new Float32Array(PALS.flat().flatMap(hex)));
    this.MAX = 9000; const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const vao = () => { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, this.MAX * 64, gl.DYNAMIC_DRAW); for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(i + 1, 1); } return {v, b}; };
    this.S = vao(); this.H = vao(); this.sd = new Float32Array(this.MAX * 16); this.hd = new Float32Array(this.MAX * 16); this.sn = this.hn = 0; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
    this.cam = [0, 0, 1, 1]; this.time = 0; this.draws = 0; makeNoise(gl);
  }
  texture(unit, img, o = {}) { const gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const w = o.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); return t; }
  use(unit, t) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); }
  begin(x, y, sx, sy, time) { const gl = this.gl; this.cam = [x, y, sx, sy]; this.time = time; this.draws = 0; gl.viewport(0, 0, gl.canvas.width, gl.canvas.height); gl.clearColor(.07, .06, .11, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
  // centre, size (negative width mirrors), uv, colour (r,g,b,a: a 0 makes it pure light), turn, texture, flash (0..1 white, <0 stencil)
  spr(x, y, w, h, u0, v0, u1, v1, r, g, b, a, rot, tex, flash) { if (this.sn >= this.MAX) this.flushSprites(); const d = this.sd; let i = this.sn++ * 16; if (w < 0) { w = -w; const q = u0; u0 = u1; u1 = q; } d[i++] = x; d[i++] = y; d[i++] = w; d[i++] = h; d[i++] = u0; d[i++] = v0; d[i++] = u1; d[i++] = v1; d[i++] = r; d[i++] = g; d[i++] = b; d[i++] = a; d[i++] = rot; d[i++] = tex; d[i] = flash; }
  shape(kind, x, y, hw, hh, rot, t, seed, p0, p1, pal, alpha, p2 = 0) { if (kind === 0) { hw *= 1.4; hh *= 1.4; } if (this.hn >= this.MAX) this.flushShapes(); const d = this.hd; let i = this.hn++ * 16; d[i++] = x; d[i++] = y; d[i++] = hw; d[i++] = hh; d[i++] = Math.cos(rot); d[i++] = Math.sin(rot); d[i++] = kind; d[i++] = t; d[i++] = seed; d[i++] = p0; d[i++] = p1; d[i++] = pal; d[i++] = alpha; d[i++] = p2; }
  flushSprites() { if (!this.sn) return; const gl = this.gl; gl.useProgram(this.sp); gl.uniform4fv(this.loc.sc, this.cam); gl.bindVertexArray(this.S.v); gl.bindBuffer(gl.ARRAY_BUFFER, this.S.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.sd, 0, this.sn * 16); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.sn); this.sn = 0; this.draws++; }
  flushShapes() { if (!this.hn) return; const gl = this.gl; gl.useProgram(this.sh); gl.uniform4fv(this.loc.hc, this.cam); gl.uniform1f(this.loc.ht, this.time); gl.bindVertexArray(this.H.v); gl.bindBuffer(gl.ARRAY_BUFFER, this.H.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.hd, 0, this.hn * 16); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.hn); this.hn = 0; this.draws++; }
}

export function makeNoise(gl) { // tiling: R soft lumps, G sharper cells
  const n = 128, d = new Uint8Array(n * n * 2), rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), oct = f => { const g = Array.from({length: f * f}, rnd); return (x, y) => { const X = x * f, Y = y * f, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, q = u * u * (3 - 2 * u), w = v * v * (3 - 2 * v), at = (a, b) => g[(b % f) * f + (a % f)]; return (at(i, j) * (1 - q) + at(i + 1, j) * q) * (1 - w) + (at(i, j + 1) * (1 - q) + at(i + 1, j + 1) * q) * w; }; };
  const A = oct(4), B = oct(8), C = oct(16), pts = Array.from({length: 40}, () => [rnd(), rnd()]); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n; let a = A(u, v) * .5 + B(u, v) * .32 + C(u, v) * .18; a = Math.max(0, Math.min(1, (a - .5) * 1.75 + .5)); let m = 9, m2 = 9; for (const [px, py] of pts) { let dx = Math.abs(u - px), dy = Math.abs(v - py); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); const e = Math.hypot(dx, dy); if (e < m) { m2 = m; m = e; } else if (e < m2) m2 = e; } d[(y * n + x) * 2] = a * 255; d[(y * n + x) * 2 + 1] = Math.max(0, Math.min(255, (.5 + (m2 - m) * 6 - .22) * 255)); }
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, n, n, 0, gl.RG, gl.UNSIGNED_BYTE, d); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
}
