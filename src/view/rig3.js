// A fighter who is a moving 3D rig drawn as a 2D sprite. Every frame his bones take a pose, his coat is worked out as cloth, he is drawn small and from the side into a picture of his own,
// and that picture is inked: a line round him, lines where one thing meets another, shade in the creases. What comes out is the same three pictures sprites3.js reads from a file (colour,
// which way each point faces, what may be recoloured), so the street lights him in the same way. The model and the poses are made by tools/sprites/export.py
const {sin, cos, PI, min, max, abs, hypot, atan2, sqrt, exp, acos} = Math, D = PI / 180, HALF = 1.75, UP = .95, PITCH = 12 * D, SIDE = 62;
// ── small sums on three numbers, and on 3x3 tables kept row by row
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => hypot(a[0], a[1], a[2]), nv = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const mm = (a, b) => { const o = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]; return o; }, mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]], tv = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1], rot = (ax, a) => { const [x, y, z] = nv(ax), s = sin(a), c = cos(a), t = 1 - c; return [c + x * x * t, x * y * t - z * s, x * z * t + y * s, x * y * t + z * s, c + y * y * t, y * z * t - x * s, x * z * t - y * s, y * z * t + x * s, c + z * z * t]; };
const eul = (p, t, r) => mm(mm(rot([0, 0, 1], t * D), rot([1, 0, 0], p * D)), rot([0, 1, 0], r * D)), aim = (a, b) => { a = nv(a); b = nv(b); const c = cross(a, b), s = len(c); return s < 1e-6 ? ID : rot(c, atan2(s, dot(a, b))); }, perp = (a, d) => { const q = add(a, d, -dot(a, d)), l = len(q); return l > 1e-6 ? mul(q, 1 / l) : q; };

// ── bones. The same sums as tools/sprites/rig.py: a pose in, one table and one place for every bone out
export class Bones {
  constructor(m) { this.m = m; this.n = m.bones.length; this.M = []; this.T = []; this.out = new Float32Array((m.world + 1) * 12); const w = m.world * 12; this.out[w] = this.out[w + 5] = this.out[w + 10] = 1; }
  at(b, p) { return add(mv(this.M[b], p), this.T[b]); }
  solve(p) {
    const {m, M, T} = this, J = m.joints, K = (k, i = 0) => p[m.keys[k][0] + i], v3 = k => { const a = m.keys[k][0]; return [p[a], p[a + 1], p[a + 2]]; }, fixed = {}, B = this.ix ||= Object.fromEntries(m.bones.map((n, i) => [n, i]));
    for (let i = 0; i < this.n; i++) {
      const n = m.bones[i], q = m.par[i], h = m.head[i], S = n.at(-1); let R, t; if (q < 0) { R = eul(...v3('hip')); t = add(h, v3('at')); } else {
        const P = M[q]; t = this.at(q, h); R = P; if (n.startsWith('spine')) { const s = v3('spine'); R = mm(P, eul(s[0] / 5, s[1] / 5, s[2] / 5)); } else if (n.startsWith('neck')) { const s = v3('neck'); R = mm(P, eul(s[0] / 3, s[1] / 3, s[2] / 3)); } else if (n === 'head') R = eul(...v3('look'));
        else if (n.startsWith('clavicle')) { const s = S === 'L' ? -1 : 1; R = mm(mm(P, rot([0, 1, 0], s * K('sh' + S) * D)), rot([0, 0, 1], s * K('sh' + S, 1) * D)); } else if (n.startsWith('upperarm')) R = aim(sub(J['lowerarm01.' + S], h), v3('up' + S));
        else if (n.startsWith('upperleg')) {
          const kn = J['lowerleg01.' + S], ft = J['foot.' + S], L1 = len(sub(kn, h)), L2 = len(sub(ft, kn)); let d = sub(v3('ft' + S), t); const l = min(len(d), (L1 + L2) * .998); d = nv(d); const x = (L1 * L1 - L2 * L2 + l * l) / (2 * l), y = sqrt(max(L1 * L1 - x * x, 0)), pole = nv(perp(v3('kn' + S), d)), knee = add(add(t, d, x), pole, y), r = sub(kn, h), s = sub(knee, t);
          R = mm(aim(r, s), rot([0, 0, 1], atan2(pole[0], -pole[1]) * .7)); R = mm(aim(mv(R, r), s), R); fixed[S] = [knee, add(t, d, l)];
        } else if (n.startsWith('lowerleg')) { const [a, b] = fixed[S]; R = mm(aim(mv(P, sub(J['foot.' + S], h)), sub(b, a)), P); } else if (n.startsWith('foot')) R = mm(rot([0, 0, 1], K('ft' + S, 4) * D), rot([1, 0, 0], K('ft' + S, 3) * D)); else if (n.startsWith('toe')) R = mm(P, rot([1, 0, 0], -max(0, K('ft' + S, 3)) * .8 * D));
      }
      M[i] = R; T[i] = sub(t, mv(R, h));
    }
    // his arms: five pieces a side, each laid along its own bone (tools/sprites/arms.py)
    const put = (i, x, y, z, o, k = 1) => this.set(i, [x[0] * k, y[0] * k, z[0] * k, x[1] * k, y[1] * k, z[1] * k, x[2] * k, y[2] * k, z[2] * k], o), mid = this.at(B.spine02, m.head[B.spine02]); let e = this.n;
    for (const S of ['L', 'R']) {
      const s = this.at(B['upperarm01.' + S], m.head[B['upperarm01.' + S]]), u = nv(v3('up' + S)), w = nv(v3('fo' + S)), E = add(s, u, len(sub(J['lowerarm01.' + S], m.head[B['upperarm01.' + S]]))), W = add(E, w, len(sub(J['wrist.' + S], J['lowerarm01.' + S]))), side = sub(s, mid), bent = acos(max(-1, min(1, dot(u, w)))) > .12, b = bent ? perp(w, u) : perp(v3('el' + S), u), h = cross(u, b), lat = perp(side, u), top = bent ? perp(mul(u, -1), w) : b, hh = cross(w, top), sg = Math.sign(dot(hh, side)) || 1, o = mul(hh, sg), a = K('ro' + S) * D * sg, big = K('big' + S), open = K('op' + S) > .5;
      put(e, u, lat, cross(u, lat), s); put(e + 1, u, b, h, s); put(e + 2, w, top, o, E); const td = add(mul(top, cos(a)), o, -sin(a)), bk = add(mul(o, cos(a)), top, sin(a)); put(e + 3, w, bk, td, W, big); put(e + 4, w, bk, td, W, big); this[S === 'L' ? 'openL' : 'openR'] = open; e += 5;
    }
    for (let i = 0; i < this.n; i++) this.set(i, M[i], T[i]);
  }
  set(i, R, t) { const o = this.out, a = i * 12; for (let r = 0; r < 3; r++) { o[a + r * 4] = R[r * 3]; o[a + r * 4 + 1] = R[r * 3 + 1]; o[a + r * 4 + 2] = R[r * 3 + 2]; o[a + r * 4 + 3] = t[r]; } }
}

// ── cloth: points tied to their neighbours. The top row hangs from him, the rest falls, is blown about, and stays out of his legs
class Cloth {
  constructor(m, rest) {
    const {rows: R, cols: C} = m.cloth, n = R * C, I = (r, c) => r * C + c, E = []; this.m = m; this.R = R; this.C = C; this.n = n; this.rest = rest; this.x = rest.slice(); this.v = new Float32Array(n * 3); this.y = new Float32Array(n * 3); const deg = new Float32Array(n), ad = (a, b, k, long) => E.push([a, b, k, long]);
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { if (c + 1 < C) ad(I(r, c), I(r, c + 1), 1); if (r + 1 < R) { ad(I(r, c), I(r + 1, c), 1); if (c + 1 < C) { ad(I(r, c), I(r + 1, c + 1), .5); ad(I(r + 1, c), I(r, c + 1), .5); } } if (r + 2 < R) ad(I(r, c), I(r + 2, c), .6, 1); if (c + 2 < C) ad(I(r, c), I(r, c + 2), .35, 1); }
    E.sort((p, q) => (p[3] || 0) - (q[3] || 0)); this.near = E.filter(e => !e[3]).length; this.a = Uint16Array.from(E, e => e[0]); this.b = Uint16Array.from(E, e => e[1]); this.k = Float32Array.from(E, e => e[2]); this.l = Float32Array.from(E, e => hypot(rest[e[0] * 3] - rest[e[1] * 3], rest[e[0] * 3 + 1] - rest[e[1] * 3 + 1], rest[e[0] * 3 + 2] - rest[e[1] * 3 + 2])); for (const [a, b] of E) { deg[a]++; deg[b]++; } this.w = Float32Array.from(deg, (d, i) => i < C ? 0 : 1.1 / d * 2); this.first = true; this.nor = new Float32Array(n * 3);
  }
  hang(B, y) { for (let c = 0; c < this.C; c++) { const r = [this.rest[c * 3], this.rest[c * 3 + 1], this.rest[c * 3 + 2]]; let o = [0, 0, 0]; for (const [b, k] of this.m.cloth.pins[c]) if (k > .001) o = add(o, B.at(b, r), k); y[c * 3] = o[0]; y[c * 3 + 1] = o[1]; y[c * 3 + 2] = o[2]; } }
  step(B, dt, wind, t, drag) {
    const {x, v, y, n, C, a, b, k, l, w, m} = this, J = B.ix, H = m.head, P = (q, p) => B.at(J[q], p), caps = []; for (const S of ['L', 'R']) { const h = P('upperleg01.' + S, H[J['upperleg01.' + S]]), kn = P('lowerleg01.' + S, H[J['lowerleg01.' + S]]), f = P('foot.' + S, H[J['foot.' + S]]); caps.push([h, sub(kn, h), .165, .125], [kn, sub(f, kn), .135, .14]); if (S === 'R') caps.push([caps[0][0], sub(h, caps[0][0]), .205, .205]); }
    if (this.first) { this.first = false; const q = new Float32Array(n * 3); this.hang(B, q); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) x[i * 3 + j] = this.rest[i * 3 + j] + q[(i % C) * 3 + j] - this.rest[(i % C) * 3 + j]; }
    const sn = 3, h = dt / sn, from = x.slice(0, C * 3), to = new Float32Array(C * 3), fade = 1 - exp(-h * drag); this.hang(B, to);
    for (let s = 1; s <= sn; s++) {
      for (let i = 0; i < C * 3; i++) y[i] = from[i] + (to[i] - from[i]) * s / sn; for (let i = C; i < n; i++) { const g = 1 + .45 * sin(t * 9 + i % C * .55 + (i / C | 0) * .27), j = i * 3; for (let q = 0; q < 3; q++) { v[j + q] += (wind[q] * g - v[j + q]) * fade; if (q === 2) v[j + 2] -= 9.8 * h; y[j + q] = x[j + q] + v[j + q] * h; } }
      for (let it = 0; it < 6; it++) {
        for (let e = 0, E = it % 2 ? this.near : a.length; e < E; e++) { const i = a[e] * 3, j = b[e] * 3, wa = a[e] < C ? 0 : 1, wb = b[e] < C ? 0 : 1; if (!(wa + wb)) continue; const dx = y[j] - y[i], dy = y[j + 1] - y[i + 1], dz = y[j + 2] - y[i + 2], d = sqrt(dx * dx + dy * dy + dz * dz) + 1e-9, q = k[e] * (d - l[e]) / d / (wa + wb) * .7; y[i] += dx * q * wa; y[i + 1] += dy * q * wa; y[i + 2] += dz * q * wa; y[j] -= dx * q * wb; y[j + 1] -= dy * q * wb; y[j + 2] -= dz * q * wb; }
        if (it === 2 || it === 5) for (const [p, d, r0, r1] of caps) { const [p0, p1, p2] = p, [d0, d1, d2] = d, dd = 1 / (d0 * d0 + d1 * d1 + d2 * d2 + 1e-9), far = (max(r0, r1) + .012 + .5 / sqrt(dd)) ** 2; for (let j = C * 3; j < n * 3; j += 3) { const qx = y[j] - p0, qy = y[j + 1] - p1, qz = y[j + 2] - p2, mx = qx - d0 * .5, my = qy - d1 * .5, mz = qz - d2 * .5; if (mx * mx + my * my + mz * mz > far) continue; const u = max(0, min(1, (qx * d0 + qy * d1 + qz * d2) * dd)), ex = qx - u * d0, ey = qy - u * d1, ez = qz - u * d2, q = sqrt(ex * ex + ey * ey + ez * ez) + 1e-9, r = r0 + (r1 - r0) * u + .012; if (q < r) { const f = (r - q) / q; y[j] += ex * f; y[j + 1] += ey * f; y[j + 2] += ez * f; } } }
      }
      for (let i = C; i < n; i++) { const j = i * 3; let q = 0; if (y[j + 2] < .03) y[j + 2] = .03; for (let e = 0; e < 3; e++) { v[j + e] = (y[j + e] - x[j + e]) / h * .995; q += v[j + e] ** 2; } if (v[j + 2] > 0) v[j + 2] *= .86; if (q > 30) { q = 5.5 / sqrt(q); v[j] *= q; v[j + 1] *= q; v[j + 2] *= q; } } x.set(y);
    }
  }
  normals(sign) { const {x, nor, R, C} = this, p = (r, c) => { const i = (r * C + c) * 3; return [x[i], x[i + 1], x[i + 2]]; }; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const n = nv(cross(sub(p(min(r + 1, R - 1), c), p(max(r - 1, 0), c)), sub(p(r, min(c + 1, C - 1)), p(r, max(c - 1, 0))))), i = (r * C + c) * 3; nor[i] = n[0] * sign; nor[i + 1] = n[1] * sign; nor[i + 2] = n[2] * sign; } return nor; }
}

// ── the drawings. First what he is (colour, what it is, which way it faces, how deep), then where the lines go, then the inked sprite at half that size
const H = '#version 300 es\nprecision highp float;precision highp int;', QUAD = `${H}layout(location=0) in vec2 q;void main(){gl_Position=vec4(q*2.-1.,0,1);}`, N = 34;
const VS = `${H}layout(location=0) in vec3 p;layout(location=1) in uint z;layout(location=2) in vec3 n;layout(location=3) in uint i;layout(location=4) in vec4 c;layout(location=5) in uvec4 b;layout(location=6) in vec4 w;
uniform vec4 B[${N * 3}];uniform vec2 yaw;uniform vec3 see;out vec3 vc;out vec3 vn;out float dep;out float lined;flat out float kind;flat out float zone;
void main(){vec4 P=vec4(p*32767./8000.,1.);vec3 q=vec3(0),m=vec3(0);for(int k=0;k<4;k++){if(w[k]<=0.)continue;int o=int(b[k])*3;q+=w[k]*vec3(dot(B[o],P),dot(B[o+1],P),dot(B[o+2],P));m+=w[k]*vec3(dot(B[o].xyz,n),dot(B[o+1].xyz,n),dot(B[o+2].xyz,n));}
 q=vec3(q.x*yaw.x-q.y*yaw.y,q.x*yaw.y+q.y*yaw.x,q.z);m=vec3(m.x*yaw.x-m.y*yaw.y,m.x*yaw.y+m.y*yaw.x,m.z);float up=q.y*see.x+q.z*see.y,near=-q.y*see.y+q.z*see.x;
 vn=vec3(m.x,m.y*see.x+m.z*see.y,-m.y*see.y+m.z*see.x);dep=clamp((2.4-near)/4.8,0.,1.);gl_Position=vec4(q.x/${HALF.toFixed(2)},(up-${UP}*see.y)/${HALF.toFixed(2)},dep*2.-1.,1);vc=c.rgb;lined=c.a;zone=float(z);kind=float(z*32u+i+1u);}`;
const FS = `${H}in vec3 vc;in vec3 vn;in float dep;in float lined;flat in float kind;flat in float zone;layout(location=0) out vec4 a;layout(location=1) out vec4 b;uniform vec3 inside;
void main(){vec3 n=normalize(vn),c=vc;if(!gl_FrontFacing){if(n.z<0.)n=-n;if(lined>.5)c=inside;}float d=dep*255.;a=vec4(c,kind/255.);b=vec4(n.xy*.5+.5,floor(d)/255.,fract(d));}`;
const EDGE = `${H}uniform sampler2D A,G;out vec4 o;vec3 nn(vec4 b){vec2 n=b.xy*2.-1.;return vec3(n,sqrt(max(0.,1.-dot(n,n))));}float dd(vec4 b){return (b.z+b.w/255.)*4.8;}
void main(){ivec2 c=ivec2(gl_FragCoord.xy),m=textureSize(A,0)-1;float k=floor(texelFetch(A,c,0).a*255.+.5);if(k<.5){o=vec4(0);return;}vec4 g=texelFetch(G,c,0);vec3 n=nn(g);float d=dd(g),e=0.,s=0.,q=0.,zone=floor((k-1.)/32.);bool in_=true;
 for(int i=0;i<4;i++){ivec2 p=clamp(c+ivec2(i==0?1:i==1?-1:0,i==2?1:i==3?-1:0),ivec2(0),m);float j=floor(texelFetch(A,p,0).a*255.+.5);if(j<.5){in_=false;break;}vec4 h=texelFetch(G,p,0);if(i%2==0){if(j!=k)e=1.;if(1.-dot(n,nn(h))>.24)e=1.;}s+=dd(h);}
 if(in_&&abs(d-s*.25)>.016)e=1.;if(!in_)e=0.;
 float near=0.,shut=0.;for(int i=0;i<16;i++){float t=float(i)*2.4,r=i<8?8.:20.;ivec2 p=clamp(c+ivec2(vec2(cos(t),sin(t))*r),ivec2(0),m);float j=texelFetch(A,p,0).a;float h=j>0.?dd(texelFetch(G,p,0)):d+.05;if(i<8)q+=clamp(d-h,-.05,.05);float f=d-h;shut+=smoothstep(.006,.05,f)*(1.-smoothstep(.25,.6,f));}
 float gr=clamp((q/8.-.004)/.010,0.,1.),ao=1.-shut/16.*1.7;if(zone==1.)ao=.35+.65*ao;if(zone==2.){ao=.6+.4*ao;e*=.55;}o=vec4(e,gr,clamp(1.-ao+gr*.5,0.,1.),1);}`;
const INK = `${H}uniform sampler2D A,G,E;uniform vec3 rim;layout(location=0) out vec4 a;layout(location=1) out vec4 b;layout(location=2) out vec4 z;
void main(){ivec2 c=ivec2(gl_FragCoord.xy)*2,m=textureSize(A,0)-1;vec3 col=vec3(0),mk=vec3(0);vec2 n=vec2(0);float al=0.,sh=0.,line=0.,w=0.,gr=0.,big=0.;
 for(int y=-1;y<3;y++)for(int x=-1;x<3;x++){ivec2 p=clamp(c+ivec2(x,y),ivec2(0),m);vec4 e=texelFetch(E,p,0);float g=(x==0||x==1?1.:.45)*(y==0||y==1?1.:.45);line+=e.r*g;w+=g;if(x<0||x>1||y<0||y>1){big+=step(.001,texelFetch(A,p,0).a);continue;}
  vec4 t=texelFetch(A,p,0);if(t.a<=0.)continue;float k=floor((t.a*255.-.5)/32.);al+=.25;big+=1.;col+=t.rgb;n+=texelFetch(G,p,0).xy*2.-1.;sh+=e.b;gr+=e.g;mk+=vec3(k==3.,k==5.,k==4.);}
 for(int i=0;i<8;i++){float t=float(i)*.7854;ivec2 p=clamp(c+ivec2(round(vec2(cos(t),sin(t))*3.)),ivec2(0),m);big+=step(.001,texelFetch(A,p,0).a);}
 if(big<.5){a=vec4(0);b=vec4(.5,.5,1,1);z=vec4(0,0,0,1);return;}float q=max(al*4.,1.);col/=q;n/=q;sh/=q;gr/=q;float ink=clamp(line/w*2.1+gr*.4,0.,1.);col*=mix(vec3(1),vec3(.15,.11,.24),ink);float A_=max(al,min(1.,big/5.));a=vec4(col*al+rim*(A_-al),A_);b=vec4(n*.5+.5,al>.3?sh:1.,1);z=vec4(mk*.25*(1.-ink*.7),1);}`;

const HIGH = new Set(['crater', 'piledriver', 'groundpound', 'earthquake', 'rubble', 'compactcar', 'epicenter', 'dumpster', 'suplex', 'drumroll', 'expresstrain', 'fusebox']), TURNS = new Set(['beatdown', 'piledriver', 'seeingdouble', 'drumroll', 'punchingbag']), PLAIN = {piledriver: /left|right/, compactcar: /right/, volley: /dive/};
const lerp = (a, b, k, o) => { for (let i = 0; i < o.length; i++) o[i] = a[i] + (b[i] - a[i]) * k; return o; };
export class Live {
  static async load(g, base, q) {
    const n = base + q.rig, [m, b] = await Promise.all([fetch(n + '.json').then(r => r.json()), fetch(n + '.bin').then(r => r.arrayBuffer())]), d = new Live(); d.g = g; d.m = m; d.q = q; d.k = q.k; const gl = g.gl, nb = m.verts * 24; d.bones = new Bones(m); d.cpu = new Uint8Array(b, 0, nb); d.vao = gl.createVertexArray(); gl.bindVertexArray(d.vao); d.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, d.vb); gl.bufferData(gl.ARRAY_BUFFER, d.cpu, gl.DYNAMIC_DRAW);
    const at = (i, n, t, norm, o, int) => { gl.enableVertexAttribArray(i); int ? gl.vertexAttribIPointer(i, n, t, 24, o) : gl.vertexAttribPointer(i, n, t, norm, 24, o); }; at(0, 3, gl.SHORT, true, 0); at(1, 1, gl.UNSIGNED_SHORT, false, 6, true); at(2, 3, gl.BYTE, true, 8); at(3, 1, gl.UNSIGNED_BYTE, false, 11, true); at(4, 4, gl.UNSIGNED_BYTE, true, 12); at(5, 4, gl.UNSIGNED_BYTE, false, 16, true); at(6, 4, gl.UNSIGNED_BYTE, true, 20);
    d.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, d.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(b, nb), gl.STATIC_DRAW); gl.bindVertexArray(null); d.it = m.wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; d.is = m.wide ? 4 : 2;
    const sk = m.parts.skirt; d.s0 = sk[0]; d.i16 = new Int16Array(b, 0, nb / 2); d.i8 = new Int8Array(b, 0, nb); const rest = new Float32Array(sk[1] * 3); for (let i = 0; i < sk[1]; i++) for (let j = 0; j < 3; j++) rest[i * 3 + j] = d.i16[(sk[0] + i) * 12 + j] / m.scale; d.cloth = new Cloth(m, rest); { const n = d.cloth.normals(1); let q = 0; for (let i = 0; i < n.length; i += 3) q += n[i] * d.i8[(sk[0] + i / 3) * 24 + 8] + n[i + 1] * d.i8[(sk[0] + i / 3) * 24 + 9]; d.sign = q < 0 ? -1 : 1; }
    // the pictures: one twice as big as the sprite, and the sprite
    const S = d.S = 1024, tex = (s, f = gl.NEAREST, t = gl.RGBA8, fm = gl.RGBA, ty = gl.UNSIGNED_BYTE) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE13); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, t, s, s, 0, fm, ty, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x; }, fbo = (l, z) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); l.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); if (z) { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, S, S); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); } gl.drawBuffers(l.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return f; };
    d.raw = [tex(S), tex(S)]; d.lines = tex(S); d.tex = [tex(S / 2, gl.LINEAR), tex(S / 2, gl.LINEAR), tex(S / 2, gl.LINEAR)]; d.f = [fbo(d.raw, true), fbo([d.lines]), fbo(d.tex)]; gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    d.p = [g.prog(VS, FS), g.prog(QUAD, EDGE), g.prog(QUAD, INK)]; const sam = (u, k, v) => { gl.useProgram(u.p); gl.uniform1i(u[k], v); }; for (const u of d.p.slice(1)) { sam(u, 'A', 13); sam(u, 'G', 14); } sam(d.p[2], 'E', 15); d.bl = gl.getUniformLocation(d.p[0].p, 'B');
    d.now = Float32Array.from(m.poses.idle[0]); d.vel = new Float32Array(d.now.length); d.want = new Float32Array(d.now.length); d.turn3 = 0; return d;
  }
  wear(g) { this.tex.forEach((t, i) => g.use(9 + i, t)); }
  busy(w) { for (const b of w.abilities) if (b.def.id === 'ragdoll' && b.st.on > 0) { this.left = cos(b.st.a) < 0; return 'ragdoll'; } else if (b.def.id === 'headlock' && b.st.arms?.length && !w.p.moving) return 'headlock'; return null; }
  // where his bones are heading, how fast, and whether they may swing past it
  goal(w, t) {
    const p = w.p, P = this.m.poses, a = p.anim, blow = a && !p.dead && w.t - a.t < a.dur, ang = blow && a.ang !== undefined ? a.ang : p.face, c = cos(ang); if (abs(c) > (this.left === undefined ? 0 : .2)) this.left = c < 0; if (blow && a !== this.last) { this.last = a; this.turn = !this.turn; }
    const name = blow ? a.name === 'land' ? 'land' : a.src : this.busy(w), own = P.moves[name] && !(blow && (PLAIN[name]?.test(a.name) || TURNS.has(name) && this.turn && a.name !== 'hammer')), o = this.want, k = blow ? (w.t - a.t) / a.dur : 1, act = blow || own; this.act = act; this.aim = act || p.moving ? sin(ang) : 0;
    if (own) { o.set(k < .10 && HIGH.has(name) ? P.moves.over : P.moves[name]); return k > .82 && blow ? [13, 1] : [58, .58]; }
    if (blow) { const T = [0, .05, .14, .58, .80], i = max(0, T.findLastIndex(e => k >= e)); o.set(i === 4 ? P.idle[0] : P.punch[[1, 1, 2, 3][i]]); if (i === 3) lerp(P.punch[3], P.punch[4], (k - .58) / .22, o); return i === 4 ? [15, 1] : i < 2 ? [70, .9] : [64, .56]; }
    if (p.moving) { const u = (p.walked || 0) / (this.k * .0986 * 2), i = Math.floor(u), f = u - i; lerp(P.run[i % 8], P.run[(i + 1) % 8], f * f * (3 - 2 * f) * .5 + f * .5, o); return [48, 1]; }
    lerp(P.idle[0], P.idle[1], (1 - cos(t * 9 / 8 * 2 * PI)) / 2, o); return [17, .9];
  }
  pick(w, t, dt = 1 / 60, lean = false) {
    if (lean && this.late === undefined && this.act !== undefined) { this.late = dt; this.goal(w, t); return {...this.at(), clip: 'live', i: 0}; }          // a phone that can't keep up: a new drawing every second frame, as in animation
    dt = min(dt + (this.late || 0), .05); this.late = undefined; const [om, z] = this.goal(w, t), {now, vel, want} = this, n = Math.ceil(dt * 240) || 1, h = dt / n; for (let s = 0; s < n; s++) for (let i = 0; i < now.length; i++) { vel[i] += (om * om * (want[i] - now[i]) - 2 * z * om * vel[i]) * h; now[i] += vel[i] * h; }
    this.turn3 += (this.aim * 26 - this.turn3) * (1 - exp(-dt * 16)); this.bones.solve(now); const run = w.p.moving && !this.act; this.cloth.step(this.bones, max(dt, 1e-4), run ? [0, 5.5, .6] : this.act ? [0, 1.2, .3] : [0, .5, 0], t, this.act ? 5 : 3.2); this.lay(); this.paint();
    return {...this.at(), clip: 'live', i: 0};
  }
  at() { const f = this.left, k = this.k, y = UP * cos(PITCH); return {box: [-HALF * k, (y - HALF) * k, HALF * k, (y + HALF) * k], uv: f ? [1, 1, 0, 0] : [0, 1, 1, 0], flip: f}; }
  // the coat's corners, and the facing and buttons that ride on them, into the model
  lay() {
    const {cloth: c, m, i16, i8, s0} = this, N = c.normals(this.sign), Q = m.scale, x = c.x, put = (v, p, n) => { for (let j = 0; j < 3; j++) { i16[v * 12 + j] = max(-32767, min(32767, p[j] * Q)); i8[v * 24 + 8 + j] = n[j] * 127; } }, g = i => [x[i * 3], x[i * 3 + 1], x[i * 3 + 2]]; for (let i = 0; i < c.n; i++) put(s0 + i, g(i), [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]);
    for (const [v, q, a, b, d, na, nb, nd] of m.ride) { const n = [N[q * 3], N[q * 3 + 1], N[q * 3 + 2]], up = max(q - c.C, q % c.C), dn = min(q + c.C, c.n - c.C + q % c.C), e = nv(perp(sub(g(dn), g(up)), n)), s = cross(n, e); put(v, add(add(add(g(q), n, a), e, b), s, d), nv(add(add(mul(n, na), e, nb), s, nd))); }
    const gl = this.g.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferSubData(gl.ARRAY_BUFFER, s0 * 24, this.cpu, s0 * 24, (m.verts - s0) * 24);
  }
  // the part of the picture he fills, so that no time goes into empty space: every joint and every point of the coat, with room for a fist
  around(c, q) {
    const {S} = this, o = this.bones.out, x = this.cloth.x, sp = sin(PITCH), cp = cos(PITCH); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; const put = (a, b, z, m) => { const X = a * c - b * q, Y = (a * q + b * c) * sp + (z - UP) * cp; x0 = min(x0, X - m); x1 = max(x1, X + m); y0 = min(y0, Y - m); y1 = max(y1, Y + m); };
    this.m.head.forEach((h, i) => { const p = this.bones.at(i, h); put(p[0], p[1], p[2], .36); }); for (let i = this.m.bones.length; i < this.m.world; i++) put(o[i * 12 + 3], o[i * 12 + 7], o[i * 12 + 11], .62); for (let i = 0; i < x.length; i += 3) put(x[i], x[i + 1], x[i + 2], .04);
    const f = v => max(0, min(S, Math.round((v / HALF + 1) * S / 4) * 2)), a = f(x0), b = f(y0); return [a, b, f(x1) - a, f(y1) - b];
  }
  paint() {
    const {g, S, f, p, m} = this, gl = g.gl, B = this.bones, y = (SIDE - this.turn3) * D, box = this.around(cos(y), sin(y)); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.colorMask(true, true, true, true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f[0]); gl.viewport(0, 0, S, S); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(p[0].p); gl.uniform4fv(this.bl, B.out); gl.uniform2f(p[0].yaw, cos(y), sin(y)); gl.uniform3f(p[0].see, sin(PITCH), cos(PITCH), 0); gl.uniform3f(p[0].inside, .176, .196, .439); gl.bindVertexArray(this.vao);
    // everything but the hands he isn't using
    const cut = []; for (const s of ['L', 'R']) for (const [n, q] of Object.entries(m.parts)) if (n.startsWith((B['open' + s] ? 'fist.' : 'open.') + s)) cut.push([q[2], q[3]]); cut.sort((a, b) => a[0] - b[0]); let at = 0; for (const [a, n] of [...cut, [m.index, 0]]) { if (a > at) gl.drawElements(gl.TRIANGLES, a - at, this.it, at * this.is); at = a + n; }
    gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(g.gv); g.use(13, this.raw[0]); g.use(14, this.raw[1]); gl.bindFramebuffer(gl.FRAMEBUFFER, f[1]); gl.useProgram(p[1].p); gl.enable(gl.SCISSOR_TEST); gl.scissor(...box); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); g.use(15, this.lines); gl.bindFramebuffer(gl.FRAMEBUFFER, f[2]); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST); gl.scissor(...box.map(v => v / 2)); gl.viewport(0, 0, S / 2, S / 2); gl.useProgram(p[2].p); gl.uniform3f(p[2].rim, .07, .05, .13); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.SCISSOR_TEST);
    gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, gl.canvas.width, gl.canvas.height); gl.enable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
  }
}
