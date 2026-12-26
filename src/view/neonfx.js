import {SFS} from './gl.js';
// Effects in the neon night look: the same drawings as on the poster, with small touches from Christan's BlazBlue Entropy Effect pictures laid over them
// ("your effects were already good just try to take a little bit and pieces of the photos", 26 December 2026):
//   a long four-pointed star where a blow lands, one thin true circle of light round what goes off, a thin white edge along what cuts, a needle of light down a stroke
const TOUCH = `
float wpp,lw;vec3 hot,mid;vec4 c;
void add(vec3 v,float a){c=vec4(c.rgb*(1.-a)+v,c.a+a*(1.-c.a));}
void line(float d,float w,float s){float x=max(w,wpp*.55),q=1.-smoothstep(x-wpp*.5,x+wpp*.7,d),h=exp(-max(0.,d-x)/(x*2.4+1.4));add((hot*q+mid*h*.4)*s,(q*.85+h*(1.-q)*.15)*s);}          // d: how far from the line, in units of the street
void star(vec2 p,float L,float s){float r=length(p)+.6,m=L*.045,q=max(0.,1.-abs(p.x)/L),v=max(0.,1.-abs(p.y)/(L*.55));float g=q*q*m/(abs(p.y)*1.6+m*.42*q+.35)+v*v*m*.8/(abs(p.x)*1.6+m*.34*v+.35),b=exp(-r*r/(L*L*.012));add((hot*min(1.,g*.62+b)+mid*(min(1.,g)*.45+exp(-r/(L*.17))*.4))*s,min(.85,g*.4+b)*s);}
void main(){`;
const OVER = `
 vec2 w0=u*H;wpp=max(length(vec2(dFdx(w0.x),dFdy(w0.x))),length(vec2(dFdx(w0.y),dFdy(w0.y))))+.001;lw=clamp(max(H.x,H.y)*.011,.9,2.);float cr=cos(C.z),sr=sin(C.z),old=1.-smoothstep(.5,1.,t);vec2 W=vec2(w0.x*cr-w0.y*sr,w0.x*sr+w0.y*cr);          // W: upright, whichever way the shape is turned
 if(k==4)star(W,H.x*1.02*(1.-t*.5),1.-smoothstep(.25,.7,t));
 else if(k==0){float S=H.x/1.4;line(abs(length(w0)-S*mix(.35,1.22,1.-pow(1.-t,3.))),lw*old,old*.9);if(t<.35)star(W,S*.55,1.-t*2.85);}
 else if(k==31&&p2<=0.)line(abs(length(w0)-H.x*mix(.40,.97,1.-pow(1.-t,3.4))),lw*.75*old,old*.8);
 else if(k==25||k==29){line(abs(length(w0)-H.x*mix(.25,.80,1.-pow(1.-t,2.6))),lw*.7*old,old*.8);star(W,H.x*(1.-t*.4),1.-smoothstep(.15,.5,t));}
 else if(k==1&&abs(a)<p0){float hd=mix(-p0,p0*1.05,min(1.,t*3.4+.18));if(a<hd)line(abs(r-.985)*H.x,lw*old*pow(sin(clamp((a+p0)/(hd+p0),0.,1.)*PI),.5),old);}
 else if(k==30){float X=(u.x+1.)*.5,x=abs(X-.5)*2.;if(x<1.)line(abs(w0.y),lw*1.5*(1.-x)*(1.-x)*(1.-t),(1.-smoothstep(.2,.6,t))*.6*(1.-x*x));if(t<.3)star(vec2((X-.94)*2.*H.x,w0.y),clamp(H.y*1.1,H.x*.14,H.x*.38),1.-t*3.3);}
 o=c*al;`;
// a circle that runs out needs the square's corners cut off no sooner than here
export const NSFS = SFS.replace('uniform float time;', 'uniform float time;').replace(/void main\(\)\{/, () => TOUCH).replace('hot=P[pal],mid=P[pal+1],rim=P[pal+2],dk=P[pal+3];', 'rim=P[pal+2],dk=P[pal+3];hot=P[pal];mid=P[pal+1];').replace(/vec4 c=vec4\(0\);/, 'c=vec4(0);').replace('o=c*al;', () => OVER);
