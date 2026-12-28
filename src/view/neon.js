import {FS, PALS, PAL, SHAPE as K, hex} from './gl.js';
import {KW} from '../data/keywords.js';
// THE SECOND LOOK (Christan, 26 December 2026: "affected by lighting", "pallet upgrades"). A wet street at night, lit by lamps, signs and by the fight itself.
// Everything here is only used while it is switched on (Settings, Look; or ?look=neon). The poster look does not read this file's shaders at all.
//   lights      up to 8 at a time. They are not placed by hand: every effect that is drawn is also a light in its own colour (see `shine`), one frame later
//   characters  keep hard steps of light, as drawn ones do: shade, own colour, moonlight, then one step and a thin bright edge from each light near them
//   danger      still owns pink-red: it is the only effect that does not light anything, so its colour is found nowhere else
export const MAXL = 8;
const LIGHTS = `uniform vec4 lp[${MAXL}];uniform vec3 lc[${MAXL}];uniform int ln;`;
// ── solid things: foes, the giants, and the fighters that have no drawn sprites yet. Same signature as the poster's tone()
export const NTONE = `
uniform vec3 L,air;uniform vec2 up;uniform sampler2D Z;uniform float time;${LIGHTS}float fd=0.,fs=0.,sd=0.;          // sd: 1 for whoever is shown side-on
vec3 tone(vec3 c,vec3 N,vec2 q,float worn){
 vec3 V=vec3(0.,mix(up,vec2(.31,.95),sd));float n=texture(Z,q).r-.5,d=dot(N,L)+n*.16+fd,e=1.-max(dot(N,V),0.),lum=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(lum),c,1.12),vec3(.03));
 vec3 o=d>.42?c*vec3(.98,1.04,1.26):d>.02?c*vec3(.62,.64,.96):c*vec3(.33,.32,.60)+vec3(.012,.012,.03);
 o+=air*.55*smoothstep(.52,.60,e)*step(N.z,.15);                                  // the sky behind him, on the far edge: this is what keeps a foe apart from the street
 for(int i=0;i<ln;i++){vec3 v=lp[i].xyz-wp;float r=length(v)/lp[i].w;if(r>=1.)continue;float a=1.-r*r;a*=a;float k=dot(N,normalize(v))+n*.1+fd*.6;o+=(c*.95+.05)*lc[i]*a*(smoothstep(.12,.18,k)*.55+smoothstep(.62,.68,k)*.5);o+=lc[i]*a*smoothstep(.50,.58,e)*smoothstep(-.15,.05,k)*.75;}
 return o;}`;
// ── the street: the same drawing, at night and after rain. Water shows what shines above it, pulled long toward you
export const NGFS = `#version 300 es
precision highp float;precision highp int;in vec2 u;in vec2 w;out vec4 o;uniform sampler2D G,Z;uniform vec3 hue,eye;uniform float time;${LIGHTS}uniform vec4 sg[6];uniform vec3 sc[6];
void main(){vec3 t=texture(G,u).rgb;float l=dot(t,vec3(.3,.59,.11)),n=texture(Z,w*.00062).r,m=texture(Z,w*.0031+.3).g,wet=smoothstep(.45,.53,n+(m-.5)*.10);
 vec3 c=mix(vec3(.022,.028,.066),vec3(.17,.195,.345),l*l)*hue;c*=1.-.45*wet;float rip=(texture(Z,w*.012+vec2(0.,time*.05)).r-.5)*26.;
 for(int i=0;i<ln;i++){vec2 v=w-lp[i].xz;float r=length(v)/(lp[i].w*1.05);if(r<1.){float a=1.-r*r;a*=a;c+=lc[i]*a*(.05+l*.30)*(1.-.35*wet);}vec2 s=vec2(v.x+rip,v.y-lp[i].y*.5-46.);c+=lc[i]*wet*exp(-s.x*s.x/520.-s.y*s.y/5200.)*.55;}
 for(int i=0;i<6;i++){vec2 v=w-sg[i].xy;v.x+=rip*1.6;float x=smoothstep(sg[i].z*1.3,0.,abs(v.x)),y=smoothstep(sg[i].w,sg[i].w*.35,abs(v.y)),b=.7+.3*n;c+=sc[i]*x*y*b*(.03+.24*wet);float r=length(v)/520.;c+=sc[i]*max(0.,1.-r)*max(0.,1.-r)*(.02+l*.12);}
 float d=length((w-eye.xy)*vec2(.8,1.))*eye.z;o=vec4(c*(1.-.35*smoothstep(330.,760.,d)),1);}`;
// ── a drawn fighter: one flat card, upright on the street, with a map of which way every point of it faces, so the lights reach it as they would the model it was made from
const PVS = `#version 300 es
precision highp float;layout(location=0) in vec2 q;uniform mat4 M;uniform vec3 R,U,foot;uniform vec4 box,uvr;uniform vec3 lay;out vec2 uv;out vec3 wp;
void main(){vec2 p=mix(box.xy,box.zw,q);uv=mix(uvr.xy,uvr.zw,vec2(q.x,1.-q.y));wp=foot+vec3(R.x*p.x,max(p.y,0.),R.z*p.x);if(lay.z>0.){gl_Position=M*vec4(foot.x+p.x*.94+lay.x*p.y*.62,.2,foot.z+lay.y*p.y*.62,1);return;}
 gl_Position=M*vec4(foot+R*p.x+U*p.y,1);vec4 s=M*vec4(foot+R*p.x+U*max(p.y,0.),1);gl_Position.z=(s.z/s.w-.002)*gl_Position.w;}`;
const PFS = `#version 300 es
precision highp float;precision highp int;in vec2 uv;in vec3 wp;out vec4 o;uniform sampler2D A,B,D;uniform vec3 L,lay,pm,pd,pt,sky;uniform vec4 dusk,flip,ghost;uniform float flash,glow,time,mixm,mixt,rim,veil;${LIGHTS}
void main(){vec4 a=texture(A,uv);if(lay.z>0.){if(a.a<.5)discard;o=dusk;return;}if(a.a<.02)discard;if(ghost.a>0.){o=vec4(ghost.rgb*(.75+dot(a.rgb,vec3(.8))),ghost.a)*a.a;return;}
 vec3 b=texture(B,uv).rgb,z=texture(D,uv).rgb,c=a.rgb/max(a.a,.01);vec2 n=(b.xy*2.-1.)*vec2(flip.x,1.);float nz=sqrt(max(.02,1.-dot(n,n))),e=1.-nz,sh=b.z;
 vec3 N=normalize(vec3(n.x,n.y*.978+nz*.208,-n.y*.208+nz*.978));                                          // from the picture back to the street: the pictures are taken from 12 degrees up
 float lum=dot(c,vec3(.3,.59,.11));c=mix(c,pm*(.10+lum*1.05),z.r*mixm);c=mix(c,pt*(.15+lum*1.7),z.g*mixt);c=mix(c,pd*(.25+lum*3.2),z.b*.85*min(mixt*1.2,1.));
 float d=dot(N,L)-sh*.5;vec3 q=mix(mix(c*vec3(.36,.32,.60),c*vec3(.60,.55,.84),smoothstep(0.,.035,d)),c*vec3(.92,.92,1.06),smoothstep(.36,.395,d));q=mix(q,c*(1.12+.22*step(.0,d)),rim*.6);          // someone as dark as the street keeps more of his own colours
 float ed=smoothstep(.40,.50,e)*(1.-sh);q+=sky*.5*ed*smoothstep(.0,.2,n.y);
 for(int i=0;i<ln;i++){vec3 v=lp[i].xyz-wp;float r=length(v)/lp[i].w;if(r>=1.)continue;float t=1.-r*r;t*=t;float k=dot(N,normalize(v))-sh*.35;q+=(c*.9+.04)*lc[i]*t*(smoothstep(.10,.14,k)*.45+smoothstep(.60,.64,k)*.45)+lc[i]*t*ed*smoothstep(-.1,.05,k)*.95;}
 q=min(q,vec3(.90)+.02*c);q=mix(q,pt*(.7+lum)+.25,z.g*glow*(.80+.2*sin(time*5.)));q+=pt*max(glow,rim)*max(z.r,rim)*ed*.55;                       // what a finished palette makes shine
 if(veil>0.)q=mix(q,vec3(.13,.07,.30)+vec3(.55,.36,1.)*(ed*.9+lum*.25),veil*.8);          // under the Veil: a shape with a lit edge
 o=vec4(mix(q,vec3(1),flash),1)*a.a;}`;
// ── the last step: what is brightest spills over, haze drifts through, the corners close
const QVS = `#version 300 es
layout(location=0) in vec2 q;out vec2 u;void main(){u=q;gl_Position=vec4(q*2.-1.,0,1);}`;
const CUT = `#version 300 es
precision mediump float;in vec2 u;out vec4 o;uniform sampler2D T;uniform vec2 px;void main(){vec3 c=(texture(T,u+px*vec2(-1,-1)).rgb+texture(T,u+px*vec2(1,-1)).rgb+texture(T,u+px).rgb+texture(T,u+px*vec2(-1,1)).rgb)*.25;float m=max(c.r,max(c.g,c.b)),s=m-min(c.r,min(c.g,c.b));o=vec4(c*smoothstep(.80,1.10,m+s*.22),1);}`;
const BLUR = `#version 300 es
precision mediump float;in vec2 u;out vec4 o;uniform sampler2D T;uniform vec2 px;void main(){vec3 c=texture(T,u).rgb*.227;c+=(texture(T,u+px*1.385).rgb+texture(T,u-px*1.385).rgb)*.316;c+=(texture(T,u+px*3.231).rgb+texture(T,u-px*3.231).rgb)*.0703;o=vec4(c,1);}`;
const LAST = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D T,Z;uniform vec3 fog;uniform vec4 at;uniform float time,bloom;void main(){vec3 b=bloom>0.?texture(T,u).rgb*bloom:vec3(0);vec2 w=at.xy+(u-.5)*at.zw*vec2(1,-1);float h=texture(Z,w*.00045+vec2(time*.012,time*.004)).r*.6+texture(Z,w*.0011-vec2(time*.02,0.)).r*.4;float f=smoothstep(.42,.72,h)*(.06+.13*u.y);vec2 v=(u-.5)*vec2(1.15,1.);float k=smoothstep(.38,.78,length(v))*.42;o=vec4(b+fog*f*(1.-k),1.-(1.-k)*(1.-f*.55));}`;
// ── effects: the same drawings with a white heart, a strong colour and no black. Danger and the dark palettes stay as they are
const sat = (c, k, l) => { const m = (Math.max(...c) + Math.min(...c)) / 2; return c.map(v => Math.max(0, Math.min(1, (m + (v - m) * k) * l))); };
export const NPALS = new Float32Array(PALS.flatMap((p, i) => { const c = p.map(hex); if (i === PAL.ink) return [.80, .84, 1, .42, .42, .82, .15, .13, .40, .03, .03, .09]; /* what is ink on the poster is cold moonlight here */ if (i === PAL.charge) return [1, .95, .78, 1, .50, .10, .90, .20, .05, .30, .05, .02]; if ([PAL.danger, PAL.night, PAL.shade, PAL.smoke, PAL.dust, PAL.ink].includes(i)) return c.flat(); const mid = sat(c[1], 1.5, 1.08), rim = sat(Math.max(...c[2]) < .2 ? c[1] : c[2], 1.6, 1.15); return [c[0].map(v => v * .3 + .7), mid, rim, rim.map(v => v * .34)].flat(); }));
const HUE = PALS.map(p => { const c = sat(hex(p[1]), 1.35, 1); return c; }), DARK = new Set([PAL.danger, PAL.night, PAL.shade, PAL.smoke, PAL.dust, PAL.ink]);
// how strongly each kind of drawing shines, for its size
const GLOW = {[K.light]: 1.1, [K.slam]: .9, [K.blast]: 1.2, [K.cut]: 1, [K.stroke]: 1, [K.swipe]: .9, [K.clash]: 1, [K.spark]: .9, [K.seismic]: .6, [K.live]: .7, [K.punch]: .9, [K.wave]: .8, [K.wheel]: .6, [K.aura]: .5, [K.fault]: .7, [K.cone]: .8, [K.embers]: .6, [K.glass]: .6};
export class Glow {          // the lights of one frame: gathered while it is drawn, used by the next. A light keeps its place and swells and fades, so nothing flickers
  constructor() { this.seen = []; this.on = []; this.p = new Float32Array(MAXL * 4); this.c = new Float32Array(MAXL * 3); this.n = 0; }
  shine(kind, x, y, z, hw, hh, t, pal, al) { const k = GLOW[kind]; if (!k || DARK.has(pal)) return; const r = Math.min(230, Math.max(hw, hh)); if (r < 26) return; this.add(x, y, z + 34, r * 1.5 + 90, HUE[pal], k * al * (kind === K.light ? 1 : 1 - t * t) * Math.min(1, r / 70)); }
  add(x, y, z, r, c, a) { if (a < .05) return; for (const s of this.seen) if (Math.abs(s.x - x) + Math.abs(s.y - y) < 80) { if (a > s.a) { s.c = c; s.r = Math.max(s.r, r); } s.a = Math.min(1.5, Math.max(s.a, a) + Math.min(s.a, a) * .25); return; } if (this.seen.length < 60) this.seen.push({x, y, z, r, c, a}); }
  settle(cx, cy, dt) {
    const near = s => s.a * s.r / (260 + Math.hypot(s.x - cx, s.y - cy)), L = this.seen.sort((a, b) => near(b) - near(a)).slice(0, MAXL), up = 1 - Math.exp(-dt * 26), down = Math.exp(-dt * 9); for (const o of this.on) o.hit = 0;
    for (const s of L) { let o = this.on.find(o => !o.hit && Math.abs(o.x - s.x) + Math.abs(o.y - s.y) < 110); if (!o) { if (this.on.length >= MAXL) { const d = this.on.filter(o => !o.hit).sort((a, b) => a.a - b.a)[0]; if (!d) continue; this.on.splice(this.on.indexOf(d), 1); } this.on.push(o = {...s, a: 0}); } o.hit = 1; o.x = s.x; o.y = s.y; o.z = s.z; o.r += (s.r - o.r) * .4; o.c = o.c.map((v, i) => v + (s.c[i] - v) * .5); o.a += (s.a - o.a) * up; }
    for (const o of this.on) if (!o.hit) o.a *= down; this.on = this.on.filter(o => o.a > .02); this.seen.length = 0; this.n = Math.min(MAXL, this.on.length); this.on.slice(0, MAXL).forEach((o, i) => { this.p.set([o.x, o.z, o.y, o.r], i * 4); this.c.set(o.c.map(v => v * o.a * 1.25), i * 3); });
  }
}
// ── where the city shines from. The colours go two or three together and change as the run goes on: harbour blue, tank green, late violet; white for Goliath
const TOWN = [[0, {hue: [.95, 1, 1.12], air: [.26, .52, .86], fog: [.10, .22, .42], signs: ['#22c9ff', '#8a4dff', '#2f7bff']}], [300, {hue: [.82, 1.10, 1.02], air: [.20, .70, .60], fog: [.06, .30, .28], signs: ['#23e6b0', '#b7f03a', '#1fb6d8']}], [600, {hue: [1.08, .92, 1.22], air: [.60, .40, .95], fog: [.26, .14, .42], signs: ['#a45cff', '#ffb13b', '#4f6dff']}]], FINAL = {hue: [1.15, 1.12, 1.3], air: [.8, .82, 1], fog: [.30, .30, .46], signs: ['#e8ecff', '#ffb13b', '#8a7bff']};
// the full run: every room has its own light, and it changes in a second and a half at the door
const LIGHT = [TOWN[0][1], {hue: [1.22, .98, .82], air: [.90, .52, .24], fog: [.40, .20, .08], signs: ['#ffb13b', '#ff7a3d', '#ffd98a']}, TOWN[1][1], {hue: [1.24, .86, 1.04], air: [.92, .30, .58], fog: [.40, .08, .24], signs: ['#ff4f9a', '#ff8ac0', '#a45cff']}, TOWN[2][1]];
for (const h of [...TOWN.map(t => t[1]), LIGHT[1], LIGHT[3], FINAL]) h.signs = h.signs.map(hex);
export function town(w) { if (w.finale) return FINAL; const q = w.full && w.here; let i = TOWN.length - 1; while (i && w.t < TOWN[i][0]) i--; const a = q ? LIGHT[(q.i + 4) % 5] : TOWN[Math.max(0, i - 1)][1], b = q ? LIGHT[q.i % 5] : TOWN[i][1], k = q ? q.i ? Math.min(1, (w.t - q.since) / 1.5) : 1 : i ? Math.min(1, (w.t - TOWN[i][0]) / 25) : 1, m = n => a[n].map((v, j) => v + (b[n][j] - v) * k); return {hue: m('hue'), air: m('air'), fog: m('fog'), signs: b.signs.map((c, j) => c.map((v, q) => a.signs[j][q] + (v - a.signs[j][q]) * k))}; }
const rnd = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); }, CELL = 820;
export function signs(cx, cy, T, t) { const l = []; const X = Math.floor(cx / CELL), Y = Math.floor(cy / CELL); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const x = X + i, y = Y + j, sx = (x + .2 + rnd(x, y, 1) * .6) * CELL, sy = (y + .2 + rnd(x, y, 2) * .6) * CELL; l.push({x: sx, y: sy, w: 36 + rnd(x, y, 3) * 60, h: 130 + rnd(x, y, 4) * 150, c: T.signs[Math.floor(rnd(x, y, 5) * 3)], a: rnd(x, y, 6) < .18 && Math.sin(t * 31 + x) > .2 ? .35 : .9, d: Math.hypot(sx - cx, sy - cy)}); } return l.sort((a, b) => a.d - b.d).slice(0, 6); }
// ── palettes a fighter earns. Which colour: the keyword most of the build is about. How much of it: how far the build has come
//   1  an ability at rank 3: tie and metal    2  one at rank 5: shirt and trousers too    3  one Unleashed: the coat goes dark and the trim shines    4  three Unleashed: the coat takes the colour
// each fighter before anything has changed him. pm, pd, pt: cloth, dark parts, trim; mixm, mixt: how far cloth and trim are recoloured; rim: a thin edge of light that is always there, for those as dark as the street
const OWNS = {talus: {pm: [.93, .91, .92], pd: [.215, .205, .31], pt: [1, .55, .08], glow: 0, mixm: 0, mixt: 1, rim: 0}, nightveil: {pm: [.30, .22, .52], pd: [.17, .14, .30], pt: [.62, .42, 1], glow: 0, mixm: 0, mixt: 0, rim: 1}, oathless: {pm: [.20, .18, .26], pd: [.16, .15, .22], pt: [1, .22, .30], glow: 0, mixm: 0, mixt: 0, rim: .4}};
export function palette(w, who = 'talus') {
  const OWN = OWNS[who];
  const l = w.abilities.filter(a => !a.silent && !a.sig), n = {}; for (const a of w.abilities) n[a.def.home] = (n[a.def.home] || 0) + a.rank + (a.ult ? 4 : 0); const key = Object.keys(n).sort((a, b) => n[b] - n[a])[0], u = w.abilities.filter(a => a.ult).length, lv = u >= 3 ? 4 : u ? 3 : l.some(a => a.rank >= 5) ? 2 : l.some(a => a.rank >= 3) ? 1 : 0; if (!lv || !KW[key]) return {lv: 0, ...OWN};
  const c = sat(KW[key].rgb || [1, .6, .2], 1.45, 1), dk = c.map(v => v * .20 + .035);
  return {lv, key, rim: OWN.rim, mixt: who === 'talus' ? 1 : .85, pt: c, pd: lv > 1 ? dk.map((v, i) => v * .8 + OWN.pd[i] * .25) : OWN.pd, pm: lv === 3 ? c.map(v => .13 + v * .10) : lv === 4 ? c.map(v => v * .85 + .12) : OWN.pm, mixm: lv > 2 ? 1 : 0, glow: [0, 0, .25, .85, 1][lv]};
}
export const SHADERS = {PVS, PFS, QVS, CUT, BLUR, LAST};
