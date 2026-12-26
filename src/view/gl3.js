import {FS, SFS, PALS, hex, makeNoise} from './gl.js';
import {makeFolds} from './folds.js';
import {WHITE} from './hero3d.js';
import {NTONE, NGFS, NPALS, SHADERS, Glow} from './neon.js';
import {NSFS} from './neonfx.js';
// The 3D renderer. Four things to draw: the street, solid models (each kind of foe is one instanced draw call, its moving parts read
// from a table), Talus himself, and the same effect shapes and small sprites the flat view uses, laid on the ground or turned to the camera.
// The look is the sheet's: flat planes, three hard tones, black ink. The ink is each model drawn again slightly swollen, inside out.
const HEAD = `#version 300 es
precision highp float;precision highp int;`;
// THE LOOK (the style Christan chose: ninety's cel animation and the posters made of it). Every surface is cut into hard areas with ragged edges, never blended:
// its own colour in the light, the same colour pulled to violet in the shade, and ink where the light does not reach at all. On top of that, what it is made of:
//   grey is chrome    it mirrors a sky that is not there: pale blue, white, then a black horizon       yellow is gold    the same in brown and cream
//   (worn: what a fighter wears is cloth and leather, so there grey is only grey)
//   where light turns to shade runs a thin line of richer colour, and the far edge of what is in ink catches a little light back from the street
//   black is leather  it stays black, with lilac folds and a white one where the light hits            the rest is paint  one hard white glint
// up: how far the eye is above the street. air: the colour of the shade, which changes with the hour
const TONE = `
uniform vec3 L,air;uniform vec2 up;uniform sampler2D Z;uniform float time;float fd=0.,fs=0.;          // fd, fs: what a crease in the cloth adds to the light and to the shine (fighters only, see folds.js)
float grain(){vec2 p=gl_FragCoord.xy+floor(time*12.)*vec2(17.,31.);return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453)-.5;}
vec3 tone(vec3 c,vec3 N,vec2 q,float worn){
 vec3 V=vec3(0.,up.x,up.y),R=reflect(-V,N);float n=texture(Z,q).r-.5,m2=texture(Z,q*2.3+.4).g-.5,w1=1.-.8*worn,d=dot(N,L)+n*.24*w1+fd,s=dot(R,L)+n*.16*w1+fs;
 float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sat=(mx-mn)/(mx+.001),lum=dot(c,vec3(.3,.59,.11));
 vec3 b=max(vec3(0),mix(vec3(lum),c,1.28)),o=d>.29?b*1.1:d>.24?b*mix(vec3(1),air,.45)*vec3(1.22,.86,1.):d>-.16?b*air:dot(N,V)<.42?b*.3+air*vec3(.14,.12,.34):b*.12+vec3(.03,.02,.06);
 bool gold=c.r>c.b*2.2&&c.g>c.b*1.6&&c.g>c.r*.55&&mx>.5;
 if(lum<mix(.17,.33,worn)){o=d>.5?b*1.25+vec3(.03,.03,.06):vec3(.035,.028,.06)+b*mix(.25,.14,worn);float f=s+m2*.3*w1-worn*.09;if(f>.80)o=vec3(.97,.96,1.);else if(f>.60)o=vec3(.55,.53,.92);else if(f>.46&&f<.51)o=vec3(.24,.22,.50);}
 else if(gold||(worn<.5&&sat<.27&&lum<.86)){float t=R.y*.72+R.x*-.34+R.z*.2+n*.34;vec3 k=gold?c/mx:mix(vec3(1),c/mx,.6);
  o=t>.86?k*(gold?vec3(1.,.86,.5):vec3(.66,.69,.97)):t>.60?mix(k,vec3(1),.86):t>.44?k*vec3(.80,.78,.96):t>.12?(gold?vec3(.36,.14,.03):vec3(.07,.06,.15)):k*(gold?vec3(.86,.50,.10):vec3(.36,.35,.66));if(d<-.3)o*=.45;}
 else if(s>.93)o=vec3(1.);else if(s>.80)o=mix(o,vec3(1),.34);
 return o+grain()*.045;}`;
// ── solid models. Instance: position+size, turn/tumble/frame/flash, tint+alpha
const MVS = `${HEAD}
layout(location=0) in vec3 P;layout(location=1) in vec4 N;layout(location=2) in vec4 C;layout(location=3) in vec4 i0;layout(location=4) in vec4 i1;layout(location=5) in vec4 i2;
uniform mat4 M;uniform float ink;uniform vec2 px;uniform sampler2D T;uniform float mid;uniform vec3 lay;uniform vec2 lean;out vec3 wp,nn,op;out vec4 col;flat out vec2 fx;
void main(){int f=int(i1.z+.5),p=int(N.w*127.+.5)*3;vec4 a=texelFetch(T,ivec2(p,f),0),b=texelFetch(T,ivec2(p+1,f),0),c=texelFetch(T,ivec2(p+2,f),0);
 vec4 v=vec4(P,1);vec3 q=vec3(dot(a,v),dot(b,v),dot(c,v)),n=vec3(dot(a.xyz,N.xyz),dot(b.xyz,N.xyz),dot(c.xyz,N.xyz));
 float ct=cos(i1.y),st=sin(i1.y),cy=cos(i1.x),sy=sin(i1.x);q.y-=mid;q=vec3(q.x,q.y*ct-q.z*st,q.y*st+q.z*ct);q.y+=mid;n=vec3(n.x,n.y*ct-n.z*st,n.y*st+n.z*ct);q=vec3(q.x*cy+q.z*sy,q.y,-q.x*sy+q.z*cy);n=vec3(n.x*cy+n.z*sy,n.y,-n.x*sy+n.z*cy);
 wp=q*i0.w+i0.xyz;nn=n;op=P;if(lay.z>0.){wp.y=max(wp.y,0.);wp=vec3(wp.x+lay.x*wp.y,.2,wp.z+lay.y*wp.y);}vec3 at=wp;if(i2.w>1.5&&lay.z<=0.){vec3 e=q*i0.w;at=i0.xyz+vec3(e.x,e.y*lean.x+e.z*lean.y,e.z*lean.x-e.y*lean.y);n=vec3(n.x,n.y*lean.x+n.z*lean.y,n.z*lean.x-n.y*lean.y);}          // side-on: tipped back until the eye, high above the street, sees it as in a fighting game
 gl_Position=M*vec4(at,1);if(ink>0.){vec2 d=(M*vec4(n,0)).xy/px;gl_Position.xy+=normalize(d+1e-5)*px*ink*gl_Position.w;gl_Position.z+=.0006*gl_Position.w;}
 col=vec4(C.rgb*i2.rgb,C.a);fx=vec2(i1.w,i2.w);}`;
const MFS = `${HEAD}
in vec3 wp,nn,op;in vec4 col;flat in vec2 fx;out vec4 o;uniform float ink;uniform vec3 glow,lay;uniform vec4 dusk;${TONE}
void main(){if(lay.z>0.){o=dusk;return;}if(ink>0.){o=vec4(.043,.031,.078,1);return;}vec3 F=normalize(cross(dFdx(wp),dFdy(wp))),N=normalize(F*.55+normalize(nn+1e-4)*.7);vec3 c=col.a>.5?glow:tone(col.rgb,N,op.xy*.31+op.z*.23,0.);c=mix(c,vec3(1),fx.x);o=vec4(c,1);}`;
// ── Talus
const HVS = `${HEAD}
layout(location=0) in vec3 P;layout(location=1) in vec3 N;layout(location=2) in vec2 uv;layout(location=3) in vec4 C;layout(location=4) in vec4 rest;uniform mat4 M;uniform float ink;uniform vec2 px;uniform vec4 spot;uniform vec2 tip;uniform vec3 lay;uniform mat4 G;out vec3 wp,nn;out vec2 u;out vec3 col;out vec3 rp;flat out float kind,stuff;
vec3 yw(vec3 v){v=vec3(v.x*spot.z+v.z*spot.w,v.y,v.z*spot.z-v.x*spot.w);return vec3(v.x,v.y*tip.x+v.z*tip.y,v.z*tip.x-v.y*tip.y);}          // spot: where a Shadow stands and which way it looks. For the one you play it is 0,0,1,0
void main(){vec3 gn=mat3(G)*N;wp=yw((G*vec4(P,1)).xyz)+vec3(spot.x,0,spot.y);nn=yw(gn);u=uv;col=C.rgb;kind=C.a;rp=rest.xyz;stuff=rest.w;if(lay.z>0.){wp.y=max(wp.y,0.);wp=vec3(wp.x+lay.x*wp.y,.2,wp.z+lay.y*wp.y);}gl_Position=M*vec4(wp,1);if(ink>0.){vec2 d=(M*vec4(yw(gn),0)).xy/px;float l=length(N);gl_Position.xy+=normalize(d+1e-5)*step(.05,l)*px*ink*gl_Position.w;gl_Position.z+=.0009*gl_Position.w;}}`;
const HFS = `${HEAD}
in vec3 wp,nn;in vec2 u;in vec3 col;in vec3 rp;flat in float kind,stuff;out vec4 o;uniform sampler2D W;uniform float ink,lit,flash;uniform sampler2D K;uniform vec3 lay;uniform vec4 dusk;uniform float tint;uniform vec4 ghost;uniform vec3 lining,inkc;uniform vec2 shade;uniform vec3 dye;${TONE}
void main(){if(lay.z>0.){o=dusk;return;}if(ghost.a>0.){o=ghost;return;}
 if(shade.x<=0.&&shade.y>0.&&texture(Z,wp.xz*.007+wp.y*.009).r<shade.y*1.15-.08)discard;          // a giant coming apart
 if(shade.x>0.){          // a Shadow: the same body with nobody in it. Flat plum and coal, a lilac edge, the eyes. shade.y: how far it has come apart
  if(texture(Z,wp.xz*.011+wp.y*.013).r<shade.y*1.15-.08)discard;if(ink>0.){o=vec4(inkc,1);return;}if(kind>2.5){o=vec4(col,1);return;}vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));float d=dot(n,L);o=vec4(d>.72?vec3(.215,.16,.39):d>.25?vec3(.13,.10,.245):vec3(.075,.06,.15),1)*vec4(dye,1);return;}
 if(ink>0.){o=vec4(inkc,1);return;}if(kind>2.5){o=vec4(mix(col,vec3(1),flash),1);return;}vec3 F=normalize(cross(dFdx(wp),dFdy(wp))),N=normalize(F*.6+(length(nn)>.05?normalize(nn)*(gl_FrontFacing?1.:-1.)*.6:vec3(0))),t=texture(K,u).rgb*tint,c;vec2 g=u*2.6;
 // creases, laid on the body as it stands at rest, so they move with it. stuff: 0 bare (faces, skin) · 1 cloth · 2 hair · 3 the blade
 if(stuff>.5&&stuff<2.5){vec3 a=abs(cross(dFdx(rp),dFdy(rp)));vec2 q=a.y>max(a.x,a.z)?rp.xz:a.x>a.z?rp.zy:rp.xy;vec3 f=texture(W,q*(stuff>1.5?.021:.0088)).rgb;if(stuff>1.5){fd=(f.g-.5)*1.5;fs=(f.g-.5)*.9;}else{fd=(f.r-.5)*1.25;fs=(f.b-.12)*.62+(f.r-.5)*.5;}}
 if(kind>1.5&&!gl_FrontFacing){c=tone(lining*(.9+.35*step(.5,fract(u.x*37.))),N,g,1.);}
 else if(kind>.5&&kind<1.5){vec3 b=texture(K,u+vec2(0.,${134 / 1024})).rgb,e=texture(K,u+vec2(0.,${266 / 1024})).rgb;float kb=smoothstep(.2,.5,lit),ke=smoothstep(.62,.96,lit);vec3 q=mix(mix(t,b,kb),e,ke);float hot=smoothstep(.12,.5,q.r-q.b*.9-.25)*smoothstep(.62,.95,q.g+q.r*.25)*max(kb,ke);c=mix(tone(q,N,g,1.),q*(1.05+.12*sin(time*13.)),hot);c+=vec3(.16,.06,.0)*ke*(.6+.4*sin(time*9.));}
 else c=tone(t*col,N,g,1.);
 if(stuff>2.5&&col.b>.5){float k=fract((rp.z+rp.y*1.7)/52.);if(k>.62&&k<.80)c=k<.66||k>.77?vec3(.62,.61,.95):vec3(.10,.08,.22);}          // a blade is a mirror: dark bars lie across it
 o=vec4(mix(c,vec3(1),flash),1);}`;
// ── the street
const GVS = `${HEAD}
layout(location=0) in vec2 q;uniform mat4 M;uniform vec4 box;uniform float tile;out vec2 u;out vec2 w;void main(){w=mix(box.xy,box.zw,q);u=w/tile;gl_Position=M*vec4(w.x,0,w.y,1);}`;
const GFS = `${HEAD}
in vec2 u;in vec2 w;out vec4 o;uniform sampler2D G;uniform vec3 hue,eye;uniform float time;void main(){vec3 c=texture(G,u).rgb*hue;vec2 p=gl_FragCoord.xy+floor(time*12.)*vec2(17.,31.);c+=(fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453)-.5)*.034;float d=length((w-eye.xy)*vec2(.8,1.))*eye.z;o=vec4(c*(1.-.18*smoothstep(330.,760.,d)),1);}`;
// ── effect shapes. a0 x,y,z,turn · a1 half sizes, kind, t · a2 seed,p0,p1,palette · a3 alpha,p2,how it lies (0 ground, 1 faces you, 2 whole screen),nearer
const SVS3 = `${HEAD}
layout(location=0) in vec2 q;layout(location=1) in vec4 a0;layout(location=2) in vec4 a1;layout(location=3) in vec4 a2;layout(location=4) in vec4 a3;uniform mat4 M;uniform vec3 R,U;out vec2 u;flat out vec4 A;flat out vec4 B;flat out vec4 C;flat out vec2 H;
void main(){vec2 l=q*2.-1.,p=l*a1.xy;float c=cos(a0.w),s=sin(a0.w);p=vec2(p.x*c-p.y*s,p.x*s+p.y*c);vec3 w=vec3(a0.x,a0.z,a0.y);if(a3.z>1.5)gl_Position=vec4(l.x,-l.y,0,1);else{w+=a3.z>.5?R*p.x-U*p.y:vec3(p.x,0,p.y);gl_Position=M*vec4(w,1);gl_Position.z=a3.w>=1.?-gl_Position.w*.98:gl_Position.z-a3.w*gl_Position.w;}u=l;A=vec4(a1.zw,a2.xy);B=vec4(a2.zw,a3.x,a3.x);C=vec4(a3.x,a3.y,a0.w,0);H=a1.xy;}`;
// ── sprites that face the camera (or lie flat, or sit on the glass). a0 x,y,z,turn · a1 uv · a2 colour · a3 w,h,how it lies,flash
const PVS = `${HEAD}
layout(location=0) in vec2 q;layout(location=1) in vec4 a0;layout(location=2) in vec4 a1;layout(location=3) in vec4 a2;layout(location=4) in vec4 a3;uniform mat4 M;uniform vec3 R,U;uniform vec2 px;out vec2 uv;flat out vec4 col;flat out vec2 ex;
void main(){vec2 p=(q-.5)*a3.xy;float c=cos(a0.w),s=sin(a0.w);p=vec2(p.x*c-p.y*s,p.x*s+p.y*c);if(a3.z>1.5)gl_Position=vec4(a0.xy+p*px*vec2(1,-1),0,1);else{vec3 w=vec3(a0.x,a0.z,a0.y);w+=a3.z>.5?vec3(p.x,0,p.y):R*p.x-U*p.y;gl_Position=M*vec4(w,1);if(a3.z<-.5)gl_Position.z=-gl_Position.w*.98;else gl_Position.z-=.004*gl_Position.w;}uv=mix(a1.xy,a1.zw,q);col=a2;ex=vec2(4.,a3.w);}`;

// what a corner of a fighter is made of. Painted heads and arms are left alone: their creases are in the picture
const stuff = v => { const [r, g, b] = v.col, plain = Math.min(r, g, b), pale = plain > .68 && b >= r, head = v.bone === 2, flat = v.uv[0] === WHITE[0] && v.uv[1] === WHITE[1]; return v.bone === 13 ? 3 : v.kind === 1 || head && !flat ? 0 : flat && pale && (head || v.bone < 0) ? 2 : head || r > g * 1.25 && g > b * 1.1 ? 0 : 1; };

const ONE = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
export class GL3 {
  constructor(canvas, aa = true) {
    const gl = this.gl = canvas.getContext('webgl2', {alpha: false, antialias: aa, depth: true, stencil: true, powerPreference: 'high-performance'}); if (!gl) throw new Error('This game needs WebGL 2.');
    const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) + s.slice(0, 200)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {p}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const q = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[q] = gl.getUniformLocation(p, q); } return u; };
    this.prog = prog; this.pm = prog(MVS, MFS); this.ph = prog(HVS, HFS); this.pg = prog(GVS, GFS); this.ps = prog(SVS3, SFS); this.pp = prog(PVS, FS);
    gl.useProgram(this.pp.p); gl.uniform1iv(this.pp.T, [0, 1, 2, 3, 4, 5]); gl.useProgram(this.ps.p); gl.uniform1i(this.ps.N, 6); gl.uniform3fv(this.ps.P, new Float32Array(PALS.flat().flatMap(hex))); gl.useProgram(this.pg.p); gl.uniform1i(this.pg.G, 5); gl.useProgram(this.ph.p); gl.uniform1i(this.ph.K, 3); gl.uniform1i(this.ph.Z, 6); gl.uniform1i(this.ph.W, 8); gl.uniformMatrix4fv(this.ph.G, false, ONE); this.texture(8, makeFolds(), {repeat: true}); gl.useProgram(this.pm.p); gl.uniform1i(this.pm.T, 7); gl.uniform1i(this.pm.Z, 6);
    const quad = this.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); this.MAX = 6000;
    const batch = () => { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, this.MAX * 64, gl.DYNAMIC_DRAW); for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(i + 1, 1); } return {v, b, d: new Float32Array(this.MAX * 16), n: 0}; };
    this.S = batch(); this.P = batch(); this.gv = gl.createVertexArray(); gl.bindVertexArray(this.gv); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    makeNoise(gl); this.lists = new Map(); this.draws = 0; this.light = [-.55, .74, .39]; this.fog = [.17, .15, .59, 1]; this.air = [.47, .40, .86]; this.dusk = [.115, .10, .40, .74]; this.cast = [.95, -.42]; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL);
  }
  // the other look (neon.js). Its programs are made the first time it is asked for; the drawings, models and effects stay the same ones
  setNeon(on) {
    on = !!on; if (on === !!this.neon) return; const gl = this.gl; this.neon = on;
    if (on && !this.night) { const p = this.prog, n = this.night = {pm: p(MVS, MFS.replace(TONE, NTONE).replace('vec3 F=', 'sd=step(1.5,fx.y);vec3 F=')), ph: p(HVS, HFS.replace(TONE, NTONE)), pg: p(GVS, NGFS), pz: p(SHADERS.PVS, SHADERS.PFS), cut: p(SHADERS.QVS, SHADERS.CUT), blur: p(SHADERS.QVS, SHADERS.BLUR), last: p(SHADERS.QVS, SHADERS.LAST), ps: p(SVS3, NSFS)}, i = (u, k, v) => { gl.useProgram(u.p); if (u[k]) gl.uniform1i(u[k], v); }; i(n.pm, 'T', 7); i(n.pm, 'Z', 6); i(n.ph, 'K', 3); i(n.ph, 'Z', 6); i(n.ph, 'W', 8); gl.uniformMatrix4fv(n.ph.G, false, ONE); i(n.pg, 'G', 5); i(n.pg, 'Z', 6); i(n.ps, 'N', 6); gl.uniform3fv(n.ps.P, NPALS); i(n.pz, 'A', 9); i(n.pz, 'B', 10); i(n.pz, 'D', 11); for (const u of [n.cut, n.blur, n.last]) i(u, 'T', 12); i(n.last, 'Z', 6); this.day = {pm: this.pm, ph: this.ph, pg: this.pg, ps: this.ps}; this.glow = new Glow(); }
    Object.assign(this, on ? {pm: this.night.pm, ph: this.night.ph, pg: this.night.pg, ps: this.night.ps} : this.day); if (on) this.glow.on.length = 0;
  }
  lamps(u) { if (!u.ln) return; const gl = this.gl, G = this.glow; gl.uniform1i(u.ln, G.n); if (G.n) { gl.uniform4fv(u.lp, G.p); gl.uniform3fv(u.lc, G.c); } }
  // a fighter who is drawn (sprites3.js): f is where to find the drawing and how big it is
  card(f, x, y, o, cast) {
    const gl = this.gl, u = this.night.pz; gl.useProgram(u.p); gl.uniformMatrix4fv(u.M, false, this.M); gl.uniform3fv(u.R, this.R); gl.uniform3fv(u.U, this.U); gl.uniform3f(u.foot, x, 0, y); gl.uniform4fv(u.box, f.box); gl.uniform4fv(u.uvr, f.uv); gl.uniform4f(u.flip, f.flip ? -1 : 1, 0, 0, 0); gl.uniform4f(u.ghost, 0, 0, 0, 0); gl.uniform3f(u.lay, 0, 0, 0); gl.bindVertexArray(this.gv);
    if (o?.shade) { gl.uniform4f(u.ghost, ...o.shade); gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); this.draws++; return; }          // what a drawn fighter leaves behind
    if (cast) { const [r, g, b, a] = this.dusk; gl.uniform4f(u.dusk, r * a, g * a, b * a, a); gl.uniform3f(u.lay, ...this.cast, 1); gl.disable(gl.DEPTH_TEST); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.NOTEQUAL, 2, 2); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.STENCIL_TEST); this.draws++; return; }
    gl.uniform3fv(u.L, this.light); gl.uniform1f(u.time, this.time); this.lamps(u); for (const k of ['pm', 'pd', 'pt', 'sky']) gl.uniform3fv(u[k], o[k]); for (const k of ['mixm', 'mixt', 'rim']) gl.uniform1f(u[k], o[k]); gl.uniform1f(u.glow, o.glow); gl.uniform1f(u.flash, o.flash); gl.uniform1f(u.veil, o.veil || 0); gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.ALWAYS, 1, 1); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!this.ghostOff) { const c = o.seen || [.34, .20, .07]; gl.uniform4f(u.ghost, c[0], c[1], c[2], .40); gl.depthFunc(gl.GREATER); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthFunc(gl.LEQUAL); this.draws++; } gl.disable(gl.STENCIL_TEST); gl.depthMask(true); this.draws++;
  }
  // the last step of the other look: what is brightest spills over, haze, dark corners. `soft` leaves the spill out, for a phone that can't keep up
  finish(town, vw, vh, soft) {
    const gl = this.gl, n = this.night, W = gl.canvas.width, H = gl.canvas.height, w = W >> 2, h = H >> 2; gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(this.gv); gl.activeTexture(gl.TEXTURE12);
    if (!soft) {
      if (!this.spill || this.spill.W !== W || this.spill.H !== H) { if (this.spill) for (const t of this.spill.t) gl.deleteTexture(t); this.spill = {W, H, f: this.spill?.f || gl.createFramebuffer(), t: [0, 1, 2].map(i => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, i ? gl.RGBA8 : gl.RGB8, i ? w : W, i ? h : H, 0, i ? gl.RGBA : gl.RGB, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; })}; }
      const {f, t} = this.spill, step = (u, from, to, x, y) => { gl.useProgram(u.p); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t[to], 0); gl.bindTexture(gl.TEXTURE_2D, t[from]); gl.uniform2f(u.px, x, y); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
      gl.bindTexture(gl.TEXTURE_2D, t[0]); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, W, H); gl.disable(gl.BLEND); gl.viewport(0, 0, w, h); step(n.cut, 0, 1, 1 / W, 1 / H); const k = Math.max(1, h / 190); for (const q of [1, 2.4]) { step(n.blur, 1, 2, q * k / w, 0); step(n.blur, 2, 1, 0, q * k / h); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.enable(gl.BLEND); gl.bindTexture(gl.TEXTURE_2D, t[1]);
    }
    const u = n.last; gl.useProgram(u.p); gl.uniform1f(u.bloom, soft ? 0 : .85); gl.uniform3fv(u.fog, town.fog); gl.uniform4f(u.at, this.look[0], this.look[1], vw, vh); gl.uniform1f(u.time, this.time); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null); this.draws += soft ? 1 : 6;
  }
  texture(unit, img, o = {}) { const gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const w = o.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); const ex = gl.getExtension('EXT_texture_filter_anisotropic'); if (ex && o.repeat) gl.texParameteri(gl.TEXTURE_2D, ex.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; }
  use(unit, t) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); }
  models(buf, meta) {
    const gl = this.gl, nv = meta.verts * 20, ni = meta.index * 4; this.meta = meta; const vb = gl.createBuffer(), ib = gl.createBuffer(); this.ibuf = gl.createBuffer(); this.IM = 1400; this.id = new Float32Array(this.IM * 12); this.mv = gl.createVertexArray(); gl.bindVertexArray(this.mv); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(buf, 0, nv), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.BYTE, true, 20, 12); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 20, 16); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(buf, nv, ni), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ibuf); gl.bufferData(gl.ARRAY_BUFFER, this.IM * 48, gl.DYNAMIC_DRAW); for (let i = 3; i < 6; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null);
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, meta.parts * 3, meta.frames, 0, gl.RGBA, gl.FLOAT, new Float32Array(buf.slice(nv + ni))); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    for (const k in meta.models) this.lists.set(k, []);
  }
  // the one being played. look: the colour inside the coat or cloak, of the outline, and of the shape seen through a crowd
  hero(h, look = {}) { this.h = h; this.look3 = {lining: [.17, .184, .37], ink: [.055, .045, .085], ghost: [.42, .21, .05, .42], ...look}; const q = h.gl ||= this.body(h, h.data, this.gl.DYNAMIC_DRAW); this.hv = q.v; this.hb = q.b; }
  body(h, data, use) { const gl = this.gl, v = gl.createVertexArray(), b = gl.createBuffer(), ib = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, use); [[3, 0], [3, 12], [2, 24], [4, 32]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, o); }); h.m.still ||= (gl.bindBuffer(gl.ARRAY_BUFFER, h.m.still = gl.createBuffer()), gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(h.m.verts.flatMap(v => [...v.p, stuff(v)])), gl.STATIC_DRAW), h.m.still); gl.bindBuffer(gl.ARRAY_BUFFER, h.m.still); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, h.m.index, gl.STATIC_DRAW); gl.bindVertexArray(null); return {v, b}; }
  // Shadows: each is one of a few held poses of the same body, put down somewhere. l: [{v, x, y, yaw, gone}]
  drawShades(l, ink, h = this.h, line = [.45, .345, .80], dye = [1, 1, 1]) {
    if (!l.length) return; const gl = this.gl, u = this.ph, a = h.m.solid, b = h.m.sheet; gl.useProgram(u.p); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.uniformMatrix4fv(u.M, false, this.M); gl.uniform2fv(u.px, this.px); this.sun(u); gl.uniform4f(u.ghost, 0, 0, 0, 0); gl.uniform3fv(u.inkc, line); gl.uniform3fv(u.dye, dye); gl.uniform2f(u.tip, Math.cos(h.tip || 0), Math.sin(h.tip || 0));
    for (const s of l) { gl.uniform4f(u.spot, s.x, s.y, Math.cos(s.yaw), Math.sin(s.yaw)); gl.uniform2f(u.shade, 1, s.gone); gl.bindVertexArray(s.v); gl.uniform1f(u.ink, ink); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); gl.drawElements(gl.TRIANGLES, a, gl.UNSIGNED_SHORT, 0); gl.disable(gl.CULL_FACE); gl.drawElements(gl.TRIANGLES, b, gl.UNSIGNED_SHORT, a * 2); gl.uniform1f(u.ink, 0); gl.drawElements(gl.TRIANGLES, a + b, gl.UNSIGNED_SHORT, 0); this.draws += 3; }
    gl.uniform2f(u.shade, 0, 0); gl.bindVertexArray(null);
  }
  // a part of a body on its own, as it stands at rest, moved so that `o` is its middle. Corners the test turns down are left out
  part(h, o, test) { const V = h.m.verts, d = new Float32Array(V.length * 12); V.forEach((v, i) => d.set([v.p[0] - o[0], v.p[1] - o[1], v.p[2] - o[2], ...v.n, ...v.uv, ...v.col, v.kind], i * 12)); const keep = V.map(test), ix = []; for (let i = 0; i < h.m.index.length; i += 3) { const t = [0, 1, 2].map(j => h.m.index[i + j]); if (t.every(j => keep[j])) ix.push(...t); } return this.loose(d, new Uint16Array(ix), h.m); }
  loose(d, ix, m) { const gl = this.gl, b = this.body({m: {verts: m.verts, still: m.still, index: ix}}, d, gl.STATIC_DRAW); return {v: b.v, b: b.b, solid: ix.length, sheet: 0}; }
  // giants (anime.js): bodies and parts of them, each put where its own matrix says. l: [{v, solid, sheet, m, gone, shade, line, dye}]
  drawGiants(l, ink, lit) {
    if (!l.length) return; const gl = this.gl, u = this.ph; gl.useProgram(u.p); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.uniformMatrix4fv(u.M, false, this.M); gl.uniform2fv(u.px, this.px); this.sun(u); gl.uniform1f(u.tint, 1); gl.uniform1f(u.lit, lit); gl.uniform1f(u.flash, 0); gl.uniform4f(u.ghost, 0, 0, 0, 0); gl.uniform4f(u.spot, 0, 0, 1, 0); gl.uniform2f(u.tip, 1, 0);
    for (const s of l) { gl.uniformMatrix4fv(u.G, false, s.m); gl.uniform2f(u.shade, s.shade ? 1 : 0, s.gone); gl.uniform3fv(u.dye, s.dye || [1, 1, 1]); gl.uniform3fv(u.inkc, s.line || (s.shade ? [.45, .345, .80] : [.055, .045, .085])); gl.bindVertexArray(s.v); gl.uniform1f(u.ink, ink); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); gl.drawElements(gl.TRIANGLES, s.solid, gl.UNSIGNED_SHORT, 0); gl.disable(gl.CULL_FACE); if (s.sheet) gl.drawElements(gl.TRIANGLES, s.sheet, gl.UNSIGNED_SHORT, s.solid * 2); gl.uniform1f(u.ink, 0); gl.drawElements(gl.TRIANGLES, s.solid + s.sheet, gl.UNSIGNED_SHORT, 0); this.draws += 2; }
    gl.uniformMatrix4fv(u.G, false, ONE); gl.uniform2f(u.shade, 0, 0); gl.bindVertexArray(null);
  }
  // camera: looks at (x, y, up) from `dist` away, tipped down by `pitch`
  begin(x, y, up, dist, pitch, fov, time) {
    const gl = this.gl, W = gl.canvas.width, H = gl.canvas.height, cp = Math.cos(pitch), sp = Math.sin(pitch), ex = x, ey = up + dist * sp, ez = y + dist * cp, f = 1 / Math.tan(fov / 2), a = W / H, near = dist * .25, far = dist * 3.2; this.R = [1, 0, 0]; this.U = [0, cp, -sp]; const F = [0, -sp, -cp]; const r = [f / a, 0, 0, -ex * f / a], u = [0, cp * f, -sp * f, -(cp * ey - sp * ez) * f], A = (far + near) / (near - far), Bq = 2 * far * near / (near - far), zc = [0, sp, cp, -(sp * ey + cp * ez)], z = zc.map((v, i) => v * A + (i === 3 ? Bq : 0)), w = zc.map(v => -v);
    this.M = new Float32Array([0, 1, 2, 3].flatMap(i => [r[i], u[i], z[i], w[i]])); this.eye = [ex, ey, ez]; this.tilt = [sp, cp]; this.px = [2 / W, 2 / H]; this.time = time; this.draws = 0; this.look = [x, y]; gl.viewport(0, 0, W, H); gl.clearColor(...this.fog); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
  }
  project(x, y, z) { const m = this.M, X = m[0] * x + m[4] * z + m[8] * y + m[12], Y = m[1] * x + m[5] * z + m[9] * y + m[13], W = m[3] * x + m[7] * z + m[11] * y + m[15]; return [X / W, Y / W, W]; }
  floor(box, tile, hue, near = 1) { const gl = this.gl, u = this.pg; gl.useProgram(u.p); gl.disable(gl.DEPTH_TEST); gl.uniformMatrix4fv(u.M, false, this.M); gl.uniform4fv(u.box, box); gl.uniform1f(u.tile, tile); gl.uniform3fv(u.hue, hue); gl.uniform3f(u.eye, this.look[0], this.look[1], near); gl.uniform1f(u.time, this.time); if (this.neon) { this.lamps(u); gl.uniform4fv(u.sg, this.signs.flatMap(s => [s.x, s.y, s.w, s.h])); gl.uniform3fv(u.sc, this.signs.flatMap(s => s.c.map(v => v * s.a))); } gl.bindVertexArray(this.gv); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); this.draws++; }
  model(name, x, y, z, size, yaw, tilt = 0, frame = 0, flash = 0, r = 1, g = 1, b = 1, side = 1) { const m = this.meta.models[name], L = this.lists.get(name); L.push(x, z, y, size, yaw, tilt, m.frame + frame % m.frames, flash, r, g, b, side); }
  // what every solid thing needs to know: where the light is, where the eye is, what colour the shade has
  sun(u) { const gl = this.gl; gl.uniform3fv(u.L, this.light); gl.uniform3fv(u.air, this.air); gl.uniform2fv(u.up, this.tilt); gl.uniform1f(u.time, this.time); gl.uniform3f(u.lay, 0, 0, 0); if (this.neon) this.lamps(u); }
  // Shadows on the street: the same model pressed flat along the light, in one hard colour. The stencil sees to it that two of them never add up
  casting(u, on) { const gl = this.gl; if (on) { const [r, g, b, a] = this.dusk; gl.uniform4f(u.dusk, r * a, g * a, b * a, a); gl.uniform3f(u.lay, ...this.cast, 1); gl.uniform1f(u.ink, 0); gl.disable(gl.DEPTH_TEST); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.NOTEQUAL, 2, 2); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); } else { gl.uniform3f(u.lay, 0, 0, 0); gl.disable(gl.STENCIL_TEST); gl.enable(gl.DEPTH_TEST); } }
  castHero() { const gl = this.gl, u = this.ph, h = this.h; gl.useProgram(u.p); gl.uniformMatrix4fv(u.M, false, this.M); gl.uniform4f(u.spot, 0, 0, 1, 0); gl.uniform2f(u.tip, 1, 0); gl.bindVertexArray(this.hv); gl.bindBuffer(gl.ARRAY_BUFFER, this.hb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, h.data); this.casting(u, true); gl.drawElements(gl.TRIANGLES, h.m.solid + h.m.sheet, gl.UNSIGNED_SHORT, 0); this.casting(u, false); gl.bindVertexArray(null); this.draws++; }
  flushModels(ink) {
    const gl = this.gl, u = this.pm; gl.useProgram(u.p); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.uniformMatrix4fv(u.M, false, this.M); gl.uniform2fv(u.px, this.px); this.sun(u); if (this.neon) gl.uniform2f(u.lean, Math.cos(this.leanBy), Math.sin(this.leanBy)); gl.uniform3f(u.glow, .45, .95, 1); gl.bindVertexArray(this.mv); gl.bindBuffer(gl.ARRAY_BUFFER, this.ibuf);
    let at = 0; const runs = []; for (const [k, L] of this.lists) { if (!L.length) continue; const n = Math.min(L.length / 12, this.IM - at); if (n <= 0) break; this.id.set(n * 12 === L.length ? L : L.slice(0, n * 12), at * 12); runs.push([k, at, n]); at += n; L.length = 0; } if (!at) return; gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.id, 0, at * 12);
    const aim = ([k, i0]) => { const m = this.meta.models[k]; for (let i = 0; i < 3; i++) gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 48, i0 * 48 + i * 16); gl.uniform1f(u.mid, m.top * .48); return m; };
    if (!this.castOff) { this.casting(u, true); for (const r of runs) { const m = aim(r); gl.drawElementsInstanced(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, m.i * 4, r[2]); this.draws++; } this.casting(u, false); }
    for (const r of runs) { const [k, , n] = r, m = aim(r); const warm = k === 'chunk' || k === 'lamp'; gl.uniform3f(u.glow, warm ? 1 : .45, warm ? .72 : .95, warm ? .3 : 1);
      if (ink > 0) { gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); gl.uniform1f(u.ink, ink); gl.drawElementsInstanced(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, m.i * 4, n); gl.disable(gl.CULL_FACE); this.draws++; } gl.uniform1f(u.ink, 0); gl.drawElementsInstanced(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, m.i * 4, n); this.draws++; }
    gl.bindVertexArray(null);
  }
  drawHero(ink, lit, flash, veil = 0) {          // veil: how far gone into the dark: then drawn as a Shadow is, with a moonlit edge
    const gl = this.gl, u = this.ph, h = this.h; gl.useProgram(u.p); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.uniformMatrix4fv(u.M, false, this.M); gl.uniform2fv(u.px, this.px); this.sun(u); gl.uniform1f(u.tint, this.look3.tint || 1); gl.uniform1f(u.lit, lit); gl.uniform1f(u.flash, flash); gl.uniform4f(u.ghost, 0, 0, 0, 0); gl.uniform4f(u.spot, 0, 0, 1, 0); gl.uniform2f(u.tip, 1, 0); gl.uniform2f(u.shade, veil > 0 ? 1 : 0, 0); if (veil > 0) gl.uniform3f(u.dye, .9, 1.1, 1.5); gl.uniform3fv(u.lining, this.look3.lining); gl.uniform3fv(u.inkc, veil > 0 ? [.56, .78, 1] : this.look3.ink); gl.bindVertexArray(this.hv); gl.bindBuffer(gl.ARRAY_BUFFER, this.hb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, h.data);
    const a = h.m.solid, b = h.m.sheet; gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.ALWAYS, 1, 1); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.uniform1f(u.ink, ink); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); gl.drawElements(gl.TRIANGLES, a, gl.UNSIGNED_SHORT, 0); gl.disable(gl.CULL_FACE); gl.drawElements(gl.TRIANGLES, b, gl.UNSIGNED_SHORT, a * 2); gl.uniform1f(u.ink, 0); gl.drawElements(gl.TRIANGLES, a + b, gl.UNSIGNED_SHORT, 0);
    if (this.ghostOff) { gl.disable(gl.STENCIL_TEST); gl.bindVertexArray(null); return; }
    // seen through whatever stands in front of him: a thin warm shadow, so he is never lost in a crowd
    gl.uniform4fv(u.ghost, this.look3.ghost); gl.depthFunc(gl.GREATER); gl.depthMask(false); gl.stencilFunc(gl.EQUAL, 0, 1); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.drawElements(gl.TRIANGLES, a + b, gl.UNSIGNED_SHORT, 0); gl.disable(gl.STENCIL_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.bindVertexArray(null); this.draws += 4;
  }
  shape(kind, x, y, z, hw, hh, rot, t, seed, p0, p1, pal, al, p2, lie, near) { if (this.neon && lie < 1.5) { this.glow.shine(kind, x, y, z, hw, hh, t, pal, al); if (kind === 11) al *= .42; } if (kind === 0) { hw *= 1.4; hh *= 1.4; } const B = this.S; if (B.n >= this.MAX) return; const d = B.d; let i = B.n++ * 16; d[i++] = x; d[i++] = y; d[i++] = z; d[i++] = rot; d[i++] = hw; d[i++] = hh; d[i++] = kind; d[i++] = t; d[i++] = seed; d[i++] = p0; d[i++] = p1; d[i++] = pal; d[i++] = al; d[i++] = p2; d[i++] = lie; d[i] = near; }
  sprite(x, y, z, w, h, s, c, a, rot, lie, flash) { const B = this.P; if (B.n >= this.MAX) return; const d = B.d; let i = B.n++ * 16, u0 = s.u0, u1 = s.u1; if (w < 0) { w = -w; u0 = s.u1; u1 = s.u0; } d[i++] = x; d[i++] = y; d[i++] = z; d[i++] = rot; d[i++] = u0; d[i++] = s.v0; d[i++] = u1; d[i++] = s.v1; d[i++] = c[0]; d[i++] = c[1]; d[i++] = c[2]; d[i++] = a; d[i++] = w; d[i++] = h; d[i++] = lie; d[i] = flash; }
  flush(which, depth) { const B = which === 'S' ? this.S : this.P, u = which === 'S' ? this.ps : this.pp, gl = this.gl; if (!B.n) return; gl.useProgram(u.p); if (depth) gl.enable(gl.DEPTH_TEST); else gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.uniformMatrix4fv(u.M, false, this.M); gl.uniform3fv(u.R, this.R); gl.uniform3fv(u.U, this.U); if (u.px) gl.uniform2fv(u.px, this.px); if (u.time) gl.uniform1f(u.time, this.time); gl.bindVertexArray(B.v); gl.bindBuffer(gl.ARRAY_BUFFER, B.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, B.d, 0, B.n * 16); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, B.n); B.n = 0; this.draws++; }
}
