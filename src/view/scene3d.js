import {SHAPE as K, PAL} from './gl.js';
import {GL3} from './gl3.js';
import {makeAtlas, makeGround, TILE} from './atlas.js';
import {FX} from './fx.js';
import {Hero, Build, finish, hex, WHITE as PLAIN} from './hero3d.js';
import {Night} from './night3d.js';
import {Oath} from './oath3d.js';
import * as stage from './stage.js';
import {moved} from './anime.js';
import {THINGS, makeThing} from './things.js';
import {town, signs, palette} from './neon.js';
import {Drawn, DRAWN} from './sprites3.js';
// The 3D view. Same fight, same effects and the same calls as the flat one (scene.js): draws a World and never changes it.
const TAU = Math.PI * 2, img = async s => { const i = new Image(); i.src = s; await i.decode(); return i; }, WHITE = [1, 1, 1]; let PITCH = 1, FOV = .5;
const UPRIGHT = new Set([K.ink, K.clash, K.spark, K.puff, K.blast, K.glass]);
const SOLID = {boulder: 'boulder', slab: 'slab', chunk: 'chunk', chest: 'chest', gem0: 'gem0', gem1: 'gem1', gem2: 'gem2', rock0: 'rock', rock1: 'rock', rock2: 'rock', rock3: 'rock', cube: 'cube'}, BIG = {cube: .62, boulder: 1.02, slab: 1, chunk: .95, chest: .9, gem0: 1.25, gem1: 1.25, gem2: 1.25, rock: .82};
// Nightveil is nearly black and so is the street, so the outline is the lilac the sheet edges the cloak with instead of ink
export const LOOK = {talus: {}, nightveil: {tint: .62, lining: [.115, .09, .17], ink: [.50, .41, .78], ghost: [.36, .27, .62, .5]}, oathless: {lining: [.62, .10, .17], ink: [.045, .03, .05], ghost: [.62, .12, .18, .5]}};
const ECHO = {talus: {line: [1, .62, .2], dye: [2.7, 1.15, .62]}, nightveil: {line: [.55, .42, .95], dye: [1.4, 1.2, 1.5]}, oathless: {line: [.9, .92, 1], dye: [2.9, 3.9, 1.85]}};
const GHOST = {talus: [.85, .42, .10], nightveil: [.42, .28, .80], oathless: [.42, .56, .86]}, TIP = .5, OTIP = .42;
// a plain block, for what a giant blow throws up: the baked models have none. Added behind the others: 24 corners, on the frame that never moves
function withCube(buf, meta) {
  const nv = meta.verts * 20, ni = meta.index * 4, T = buf.byteLength - nv - ni, out = new ArrayBuffer(buf.byteLength + 24 * 20 + 36 * 4), S = new Uint8Array(buf), O = new Uint8Array(out); O.set(S.subarray(0, nv)); O.set(S.subarray(nv, nv + ni), nv + 480); O.set(S.subarray(nv + ni), nv + 480 + ni + 144); const v = new DataView(out, nv, 480), ix = new DataView(out, nv + 480 + ni, 144), rock = meta.models.rock; let i = 0;
  for (const ax of [0, 1, 2]) for (const s of [-1, 1]) { const f = i / 4; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = [0, 0, 0]; p[ax] = s; p[(ax + 1) % 3] = a; p[(ax + 2) % 3] = b; p.forEach((q, j) => v.setFloat32(i * 20 + j * 4, q * .5 + (j === 1 ? .5 : 0), true)); for (let j = 0; j < 3; j++) v.setInt8(i * 20 + 12 + j, j === ax ? s * 127 : 0); v.setInt8(i * 20 + 15, 0); [150, 138, 176, 0].forEach((c, j) => v.setUint8(i * 20 + 16 + j, c)); i++; } (s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).forEach((q, j) => ix.setUint32((f * 6 + j) * 4, meta.verts + f * 4 + q, true)); }
  meta.models.cube = {...rock, i: meta.index, n: 36, top: 1}; meta.verts += 24; meta.index += 36; return out;
}
// Talus's arm as a giant: made for being looked at from above, so the back of the hand (-z) is what is modelled. The knuckles hit first, at y 0, and the arm
// goes up from there into a torn sleeve that gets thin toward the sky. Every finger is a block of its own, so each gets its own ink line
function makeArm(s) {
  const b = new Build(), SK = hex('#cd8a66'), SK2 = hex('#a9634a'), SK3 = hex('#e8b08c'), EMB = hex('#ffb02e'), IV = hex('#ede6e0'), NV = hex('#2b2f5e');
  const tube = (rows, n, col, sq = .6) => b.grid(rows.length, n + 1, (i, j) => { const [x, y, z, w, d] = rows[i], a = j / n * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), P = v => Math.sign(v) * Math.abs(v) ** sq; return [[s * (x + P(c) * w), y, z + P(q) * d], PLAIN, typeof col === 'function' ? col(i, j) : col, 0, 0]; }, false, s > 0);
  const block = (x, y0, y1, z0, z1, w, col, lean = 0) => { const z = (z0 + z1) / 2, d = (z1 - z0) / 2, h = y1 - y0; tube([[x, y0, z + lean, 0, 0], [x, y0, z + lean, w * .72, d * .72], [x, y0 + h * .16, z + lean * .8, w, d], [x, y1 - h * .16, z, w, d], [x, y1, z, w * .74, d * .74], [x, y1, z, 0, 0]], 8, col); };
  for (let i = 0; i < 4; i++) { const x = -11.4 + i * 7.6, o = [1.2, 0, .4, 2.2][i]; block(x, o, 16 + o * .5, -12, 0, 3.75, SK); block(x, o + 1, 11, -2, 10, 3.6, SK2); block(x, 11.5 + o * .5, 20, -15.6, -6, 4.1, SK3); }          // each finger: along the hand, folded under, and its knuckle
  block(0, 14, 40, -11, 8, 14.4, SK); for (let i = 0; i < 4; i++) { const x = -10.6 + i * 7; b.spike([s * x, 19, -12.6], [s * x * .45, 37, -11.6], 1.5, SK3, SK3, 0); }          // the hand, and the cords on its back
  tube([[17, 4, 2, 0, 0], [16.6, 4.6, 2, 3.4, 4], [18, 12, 0, 4.6, 5], [18.6, 21, -2, 4.8, 5.4], [15, 31, -2, 4.6, 5], [11, 36, -1, 3, 4], [11, 36, -1, 0, 0]], 8, SK);          // the thumb
  tube([[0, 36, -1.4, 11.4, 9.4], [0, 43, -1, 9.8, 8.2], [0, 52, -1, 11.6, 9.8], [0, 64, -1, 14.4, 12], [0, 78, -1, 15, 12.6], [0, 92, -1, 12.4, 10.6]], 10, (i, j) => j % 5 === 3 ? SK2 : SK, .85);
  const vein = pts => { for (let i = 1; i < pts.length; i++) { const [x0, y0, z0] = pts[i - 1], [x1, y1, z1] = pts[i], w = 1.1, id = [[x0 - w, y0, z0], [x0 + w, y0, z0], [x1 + w * .7, y1, z1], [x1 - w * .7, y1, z1]].map(([x, y, z]) => b.vert([s * x, y, z], PLAIN, EMB, 3, 0)); b.tri(id[0], id[1], id[2], 1); b.tri(id[0], id[2], id[3], 1); } };
  vein([[-3, 41, -11.2], [1, 48, -11.4], [-2, 55, -12.6], [3, 63, -14.2], [0, 72, -14.8]]); vein([[-2, 55, -12.6], [-7, 61, -12.6], [-8, 70, -12.4]]); vein([[7, 24, -12.3], [4, 30, -12.2], [6, 37, -11.8]]);
  tube([[0, 80, -1, 19, 16.4], [0, 84, -1, 18.4, 16], [0, 104, 0, 16.6, 15], [0, 132, 1, 13.4, 12.4], [0, 164, 2, 9, 9], [0, 205, 3, 3.4, 4], [0, 226, 3, 0, 0]], 12, (i, j) => i < 2 ? NV : (i + j) % 4 ? IV : hex('#c3b7c4'), 1);
  for (let j = 0; j < 14; j++) { const a = j / 14 * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), L = 9 + (j * 7 % 5) * 3; b.spike([s * c * 19, 82, -1 + q * 16.4], [s * c * 21.5, 82 - L, -1 + q * 18.6], 4.6, IV, hex('#c3b7c4'), 0, [-s * q, 0, c]); }          // torn
  return finish(b, {});
}
// one half of a trap of teeth, standing on its hinge: x along the hinge, y toward the tips
function makeJaw() {
  const b = new Build(), n = 13, gum = hex('#8f1b30'), dark = hex('#2a0d18'), lip = hex('#1a0b13'), P = (u, r, z) => { const a = .12 + u * (Math.PI - .24); return [Math.cos(a) * r, Math.sin(a) * r * .86, z]; };
  for (const [r0, r1, z0, z1, col] of [[0, 34, 6, 7, dark], [34, 52, 7, 0, gum], [52, 44, 0, -9, lip], [44, 0, -9, -7, lip]]) b.grid(2, n, (i, j) => [P(j / (n - 1), i ? r1 : r0, i ? z1 : z0), PLAIN, col, 0, 0]);
  for (let i = 0; i < 9; i++) { const u = (i + .5) / 9, big = i === 1 || i === 7 ? 1.5 : i % 2 ? .8 : 1; b.spike(P(u, 46, 2), P(u, 52 + 20 * big, 9 * big), 5.4, hex('#f4f1ea'), hex('#cfc7d8'), 0, [Math.sin(.12 + u * 2.9), -Math.cos(.12 + u * 2.9), 0]); } return finish(b, {});
}
export class Scene3D {
  constructor(canvas) { this.canvas = canvas; this.quality = 1; this.t = 0; this.cx = this.cy = 0; this.box = [0, 0, 0, 0]; this.VW = 1000; this.VH = 563; this.yaws = new WeakMap(); this.sides = new WeakMap(); }
  async load(base = 'assets/') {
    this.base = base;
    const [skin, fists, ghost, gear, meta, buf] = await Promise.all([img(base + 'skin.webp'), img(base + 'fists.webp'), img(base + 'ghostfist.webp'), img(base + 'night-gear.webp'), fetch(base + 'meshes.json').then(r => r.json()), fetch(base + 'meshes.bin').then(r => r.arrayBuffer())]);
    const g = this.g = new GL3(this.canvas, this.aa !== false); const skins = {talus: g.texture(3, skin)}; const at = makeAtlas(fists, ghost, gear); g.texture(4, at.canvas); g.texture(5, makeGround(), {repeat: true}); this.S = at.S; g.models(withCube(buf, meta), meta); this.heroes = {talus: new Hero()}; this.skins = skins; this.hero = this.heroes.talus; g.hero(this.hero); this.fxs = new FX(this); this.gl = g; this.who = 'talus'; this.shades = [];
    this.giants = true; this.parts = {}; for (const [n, q] of [['armL', -1], ['armR', 1]]) this.parts[n] = g.part({m: makeArm(q)}, [0, 0, 0], () => true); this.echo = [];
    this.fetch = async id => { const s = await img(base + id + '-skin.webp'), oath = id === 'oathless'; this.skins[id] = g.texture(3, s); this.heroes[id] = oath ? new Oath(.66, OTIP) : new Night(.66, TIP); if (oath) this.runs = this.snap(new Oath(), {run0: ['run', 0], run1: ['run', .25], run2: ['run', .5], run3: ['run', .75], cut: ['drawA', .3], dash: ['dash', .35]}), this.arms(); else this.poses = this.snap(new Night(), {stand: null, cut: ['slashA', .3], back: ['slashB', .3], throw: ['throw', .3], dash: ['step', .35]}); g.use(3, this.skins[this.who]); this.wear(this.want); };
  }
  // who is being played. The others' drawings are fetched the first time they are needed
  wear(id = 'talus') { this.want = id; if (this.neon && this.g && this.drawn?.id !== id) this.drawing = this.paint(id)?.then(d => { if (d && this.want === id) (this.drawn = d).wear(this.g); }); if (!this.heroes[id]) { this.coming ||= {}; return this.coming[id] ||= this.fetch(id).catch(e => { this.coming[id] = null; throw e; }); } if (this.who === id && this.hero === this.heroes[id]) return; this.who = id; this.hero = this.heroes[id]; this.g.use(3, this.skins[id]); this.g.hero(this.hero, LOOK[id]); this.hero.reset(); }
  // which look: the poster, or the neon street (neon.js), where a fighter may also have been drawn (sprites3.js)
  look(name) { this.neon = name === 'neon'; this.g?.setNeon(this.neon); if (this.neon && this.g) this.drawing = this.paint(this.want || this.who); return this.drawing; }
  // the pictures of one fighter, fetched when he is first played in the neon street; until they are there, and if they never come, he is the model
  paint(id) { if (!DRAWN[id]) return; this.cards ||= {}; return this.cards[id] ||= Drawn.load(this.g, this.base, id).then(d => { d.id = id; return d; }).catch(e => { console.warn(e); this.cards[id] = null; }).then(d => { if (d && (this.want || this.who) === id) this.drawn = d; this.drawn?.wear(this.g); return d; }); }
  // held poses of a body, for Nightveil's Shadows and for what Oathless leaves behind while they Rush. Three of standing, so the cloak moves
  snap(h, list) {
    const out = {}; h.calm = .55; for (const [name, anim] of Object.entries(list)) { h.reset(); h.yaw = 0; const run = anim?.[0] === 'run', w = {t: 1, abilities: [], p: {x: 0, y: 0, vx: 0, vy: run ? 170 : 0, face: Math.PI / 2, moving: run, air: 0, airT: 1, walked: run ? anim[1] * 132 : 0, anim: anim && !run && {name: anim[0], t: 1 - anim[1] * 100, dur: 100, ang: Math.PI / 2}}}; for (let i = 0; i < 60; i++) h.update(w, 1 / 60); out[name] = []; for (let k = 0; k < (anim ? 1 : 3); k++) { out[name].push(this.g.body(h, h.data, this.g.gl.STATIC_DRAW).v); for (let i = 0; i < 16; i++) h.update(w, 1 / 60); } } return out;
  }
  // Oathless's giants: the sword, turned so that it points down, 100 long, and the jaws in it
  arms() { const m = this.heroes.oathless.m, blade = m.verts.filter(v => v.bone === 13), tip = Math.max(...blade.map(v => v.p[2])), Q = 100 / (tip - Math.min(...blade.map(v => v.p[2]))), mid = blade.reduce((a, v) => [a[0] + v.p[0] / blade.length, a[1] + v.p[1] / blade.length], [0, 0]), turn = v => v.bone === 13 ? {...v, p: [(v.p[0] - mid[0]) * Q, (tip - v.p[2]) * Q, (v.p[1] - mid[1]) * Q], n: [v.n[0], -v.n[2], v.n[1]]} : v; this.parts.blade = this.g.part({m: {...m, still: null, verts: m.verts.map(turn)}}, [0, 0, 0], v => v.bone === 13); const J = makeJaw(); this.parts.jaw = this.g.part({m: J}, [0, 0, 0], () => true); }
  partOf(n) { return n && (this.parts[n] ||= THINGS.includes(n) ? this.g.part({m: makeThing(n)}, [0, 0, 0], () => true) : null); }
  // a giant of the fighter while he is drawn: the blow he is in the middle of, in one colour, turned over if it goes to the left
  tall(s, q) {
    const D = this.drawn, C = D.m.clips, i = D.m.poses[s.of || this.src], m = q.m, k = Math.hypot(m[4], m[5], m[6]), a = 1 - q.gone, c = GHOST[this.who]; s.pic ||= i === undefined ? ['punch', 3] : ['move', i * 3 + 2]; if (a < .04 || !C) return;
    const f = D.at(...s.pic, m[8] < 0), b = f.box; this.g.card({...f, box: [b[0] * k, b[1] * k + m[13], b[2] * k, b[3] * k + m[13]]}, m[12], m[14], {shade: [...c.map(v => v * a * .62), .62 * a]});
  }
  // the giants of anime.js, where they are now
  giantsOf(card) { const l = [], m = this.hero.m, P = this.poses || this.runs || {}; for (const s of this.fxs.stands) { const part = this.partOf(s.part); if (part) l.push({...s, ...part}); } for (const s of this.fxs.giants) { const q = s.at(s.t); if (!q) continue; if (card && s.pose) { this.tall(s, q); continue; } const part = this.partOf(s.part), e = s.pose === 'echo' ? s.body ||= this.echo.length ? this.echo[this.echo.length - 1].b : null : null, pose = s.pose && (P[s.pose] || P.cut || P.stand); if (part) l.push({...s, ...part, ...q}); else if (s.pose === 'echo' ? false : pose) l.push({...s, v: pose[0], solid: m.solid, sheet: m.sheet, ...q}); } return l; }
  // a pose held at rank 4 and up leaves its last drawings standing behind it, one more for each step. `echo` is the ring of bodies they are kept in
  echoes(w) {
    const p = w.p, a = p.anim, l = [], n = a?.ult ? 4 : a?.rk >= 5 ? 3 : a?.rk >= 4 ? 2 : 0, H = this.hero; if (this.echoOf !== this.who) { this.echo = []; this.echoOf = this.who; }
    if (n && w.t < a.t + a.dur) { const i = Math.floor((w.t - a.t) / .035); if (i < n && !this.echo.some(e => e.at === a.t && e.i === i)) { let e = this.echo.length < 8 ? {b: this.g.body(H, H.data, this.g.gl.DYNAMIC_DRAW)} : this.echo.shift(); const gl = this.g.gl; gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, e.b.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, H.data); const an = a.ang ?? p.face; Object.assign(e, {at: a.t, i, t0: w.t, x: -Math.cos(an) * (n - i) * 21, y: -Math.sin(an) * (n - i) * 21, life: .22 + .05 * i}); this.echo.push(e); } }
    for (const e of this.echo) { const k = (w.t - e.t0) / e.life; if (k >= 0 && k < 1) l.push({v: e.b.v, x: e.x, y: e.y, yaw: 0, gone: .34 + .06 * (a?.ult ? 0 : 1) + k * .6}); } return l;
  }
  // while they Rush, and in a dash, they leave themselves behind; Afterimage's own stands and cuts
  trailOf(w, dt) {
    const p = w.p, R = this.runs, l = []; if (!R) return l; const dash = p.anim?.name === 'dash' && w.t < p.anim.t + p.anim.dur; this.trailK = (this.trailK || 0) - dt; if (!p.dead && (dash || w.rushing() && p.moving) && this.trailK <= 0) { this.trailK = dash ? .03 : .1; this.shades.push({x: p.x, y: p.y, yaw: Math.PI / 2 - (dash ? p.anim.ang : Math.atan2(p.vy, p.vx)), t: 0, v: dash ? R.dash[0] : R['run' + (Math.floor(p.walked / 33) & 3)][0], life: .32}); }
    for (const e of this.fxs.images.splice(0)) this.shades.push({...e, yaw: Math.PI / 2 - e.ang, t: -(e.wait || 0), v: (e.late ? R.dash : R.cut)[0], life: e.life || .5});
    let n = 0; for (const s of this.shades) { s.t += dt; if (s.t < s.life) { this.shades[n++] = s; if (s.t < 0) continue; if (s.late && s.t > s.late) { s.v = R.cut[0]; s.x += Math.cos(s.ang) * 18; s.y += Math.sin(s.ang) * 18; s.late = 0; } l.push({v: s.v, x: s.x, y: s.y, yaw: s.yaw, gone: s.late ? .1 : .1 + s.t / s.life * .85}); } } this.shades.length = n; return l;
  }
  // the same Shadows and afterimages when the fighter is drawn: his own pictures in one colour
  behind(l, c) {
    const P = this.poses, R = this.runs, D = this.drawn, n = D.m.clips.punch.n >> 1, put = []; for (const s of l.slice().reverse()) { if (put.some(q => Math.abs(q.x - s.x) < 58 && Math.abs(q.y - s.y) < 40)) continue; put.push(s);          // never two on one spot: they would add up to one white shape and hide who is under them
      const i = P ? (s.v === P.cut[0] || s.v === P.back[0] || s.v === P.throw[0] ? n : s.v === P.dash[0] ? -1 : -2) : s.v === R.cut[0] ? n : -1, k = 1 - s.gone, f = i >= 0 ? ['punch', i] : i === -1 ? ['run', Math.max(0, [0, 1, 2, 3].findIndex(q => R?.['run' + q][0] === s.v)) * 4] : ['idle', 0]; if (k > .02) this.g.card(D.at(...f, Math.sin(s.yaw) < 0), s.x, s.y, {shade: [...c.map(v => v * k * .46), .5 * k]}); }
  }
  shadesOf(w, dt) {
    const l = [], t = this.t, P = this.poses; if (!P) return l;
    for (const s of w.shades) { if (!this.vis(s)) continue; const act = s.dash ? 'dash' : w.t - s.hitT < .26 ? (s.act === 'cut' ? (s.id + Math.floor(s.hitT * 2)) % 2 ? 'cut' : 'back' : 'throw') : 'stand', a = P[act], gone = Math.max(0, 1 - s.t / .16, 1 - (s.life - s.t) / .3), yaw = Math.PI / 2 - (act === 'stand' ? s.ang : s.dash ? Math.atan2(s.dash.vy, s.dash.vx) : s.ang); l.push({v: a[Math.floor(t * 4 + s.id) % a.length], x: s.x, y: s.y, yaw, gone}); }
    // Shadow Step leaves a string of them that come apart behind you
    const p = w.p, on = p.anim && p.anim.name === 'step' && w.t < p.anim.t + p.anim.dur; this.trailK = (this.trailK || 0) - dt; if (on && this.trailK <= 0) { this.trailK = .035; this.shades.push({x: p.x, y: p.y, yaw: Math.PI / 2 - p.anim.ang, t: 0}); } let n = 0; for (const s of this.shades) { s.t += dt; if (s.t < .3) { this.shades[n++] = s; l.push({v: P.dash[0], x: s.x, y: s.y, yaw: s.yaw, gone: .12 + s.t / .3 * .85}); } } this.shades.length = n; return l;
  }
  reset() { this.fxs.clear(); this.hero.reset(); this.shades.length = 0; this.echo.length = 0; this.cx = this.cy = 0; }
  resize(w, h) { const c = this.canvas; w = Math.max(320, Math.round(w * this.quality)); h = Math.max(200, Math.round(h * this.quality)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const a = w / h; [this.VW, this.VH] = stage.frame(a); }
  destroy() { this.g.gl.getExtension('WEBGL_lose_context')?.loseContext(); }

  // ── the drawing interface stage.js and fx.js use
  vis(q) { const b = this.box; return q.x > b[0] && q.x < b[1] && q.y > b[2] && q.y < b[3]; }
  fx(kind, x, y, z, hw, hh, rot, t, seed, p0, p1, pal, al, p2 = 0) {
    if (kind === K.lines) return this.g.shape(kind, x, y, z, hw, hh, 0, t, seed, p0, p1, pal, al, 0, 2, 1);
    const up = UPRIGHT.has(kind) || (kind === K.aura && !p2) || (kind === K.light && (p2 || z > 5)); this.g.shape(kind, x, y, z, hw, hh, rot, t, seed, p0, p1, pal, al, p2, up ? 1 : 0, kind === K.aura ? .012 : up && kind !== K.light ? 1 : z > 0 ? .006 : 0);
  }
  spr(n, x, y, z, size, rot = 0, c = WHITE, a = 1, k = 1, flash = 0, stretch = 1) {
    const m = SOLID[n]; if (m) { if (m === 'rock' && this.hp) { const dx = x - this.hp.x, dy = (y - this.hp.y) * Math.sin(PITCH) - z * Math.cos(PITCH); if (dx > -34 && dx < 34 && dy > -118 && dy < 10 && y > this.hp.y - 10) size *= .4; } const gem = n[0] === 'g', s = size * BIG[m]; this.g.model(m, x, y, z + (n === 'chest' ? -size * .3 : gem ? size * .5 : 0), s, gem ? this.t * 2.4 + x : n === 'chest' ? .5 : rot, gem || n === 'chest' ? 0 : rot * 1.3, 0, flash, c[0], c[1], c[2]); return; }
    const s = this.S[n], q = size / s.w, turn = rot && (n === 'spark' || n.startsWith('fist') || n === 'ghost' || n === 'shard' || n === 'px' || n === 'claw') ? Math.atan2(Math.sin(rot) * Math.sin(PITCH), Math.cos(rot)) + (k < 0 ? Math.round((rot - Math.atan2(Math.sin(rot), Math.cos(rot))) / TAU) * TAU : 0) : rot;
    this.g.sprite(x, y, z, s.w * q * k * stretch, s.h * q, s, c, a, turn, -1, flash);
  }
  rise(n, x, y, size, up) { if (up > 0) this.g.model('pillar', x, y, -(1 - Math.min(1, up)) * size * .95, size * .8 * (up > 1 ? 1.06 : 1), x * 1.3, 0, 0, up > 1.05 ? .5 : 0); }
  shadow(x, y, r, a = .8) { const s = this.S.shadow, c = this.neon ? a * .06 : a; this.g.sprite(x, y, .4, r * 1.7, r * 1.36, s, [c, c, c], a, 0, 1, 0); }          // only where it touches the street: the long one is cast by the model itself (gl3.js, casting)
  top(f) { return f.z * 1.25 + this.g.meta.models[f.art].top * f.T.scale * f.size * stage.swell(f) * 1.12 * this.fit * (this.neon ? .95 / Math.cos(PITCH) : 1) + 9; }
  // set: which lettering (nums.js); wide: drawn out sideways; back: with what goes behind a crit
  text(str, x, y, z, sz, a, c, flash, set, wide = 1, back = false) { sz *= .8; let w = 0; for (const ch of str) w += this.S[set + ch].adv; const put = (s, px, pw, ph) => this.g.sprite(px, y, z, pw, ph, s, [c[0] * a, c[1] * a, c[2] * a], a, 0, -1, flash); if (back) { const s = this.S[set], q = (w * 1.45 + 34) / s.w * sz; put(s, x, s.w * q * wide, s.h * Math.max(q, sz)); } let o = -w * sz * wide / 2; for (const ch of str) { const s = this.S[set + ch], d = s.adv * sz * wide; put(s, x + o + d / 2, s.w * sz * wide, s.h * sz); o += d; } }
  body(art, size, x, y, z, turn, swing) { const k = size * 1.4 * 1.12 * this.fit; if (swing !== undefined) this.g.model(art, x, y, z, k, Math.PI / 2 - swing, Math.PI / 2); else this.g.model(art, x, y, z - 8, k, 1, turn); }
  arrow(o, c) { const [x, y, w] = this.g.project(o.x, o.y, 20), ok = w > 0 && Math.abs(x) < .95 && Math.abs(y) < .86; if (ok) return; const dx = o.x - this.cx, dy = -(o.y - this.cy), a = this.canvas.width / this.canvas.height, k = Math.min(.92 / Math.abs(dx || 1), .74 * a / Math.abs(dy || 1)), s = this.S.arrow, q = this.canvas.width / 1000 * 30; this.g.sprite(dx * k, dy * k * a, 0, q, q, s, c, 1, Math.atan2(-dy, dx), 2, 0); }

  tick(w, dt) { this.t += dt; const a = w.p.anim; if (a && a !== this.lastMove) { this.lastMove = a; moved(this.fxs, a, w); } for (const e of w.fx) this.fxs.event(e, w); w.fx.length = 0; this.fxs.update(dt); }
  draw(w, dt = 1 / 60) {
    PITCH = stage.LENS.pitch * Math.PI / 180; FOV = stage.LENS.fov * Math.PI / 180; const g = this.g, fx = this.fxs, p = w.p, t = this.t, tx = p.x + p.vx * .16, ty = p.y + p.vy * .16 - 14; this.fit = 1.42; /* how big foes are drawn; what can be hit stays the same */ this.side = this.neon ? 2 : 1; g.leanBy = PITCH - .33; this.hp = p;
    if (Math.hypot(tx - this.cx, ty - this.cy) > 500) { this.cx = tx; this.cy = ty; } const e = 1 - Math.exp(-dt * 7); this.cx += (tx - this.cx) * e; this.cy += (ty - this.cy) * e; const [sx, sy] = fx.camera(), Z = 1 + fx.zoom * 1.4, dist = this.VH * .46 / Math.tan(FOV / 2) / Z, cx = this.cx + sx, cy = this.cy + sy * 1.2;
    g.begin(cx, cy, 30, dist, PITCH, FOV, t); // where the picture's edges fall on the street: the far edge is further away and wider than the near one
    const h = FOV / 2, up = 30 + dist * Z * Math.sin(PITCH), back = dist * Z * Math.cos(PITCH), far = up / Math.tan(PITCH - h) - back, near = back - up / Math.tan(PITCH + h), wide = up / Math.sin(PITCH - h) * Math.sin(h) * this.VW / this.VH; w.vw = wide * 2; w.vh = far * 2; this.box = [cx - wide - 90, cx + wide + 90, cy - far - 60, cy + near + 130];
    const dim = 1 - .72 * Math.min(1, fx.dark * 1.6), H = stage.hour(w), hue = (w.frozen > 0 ? [.62, .82, 1.12] : H.hue).map(v => v * dim * (this.pale || 1)); g.castOff = this.lean; /* a phone that can't keep up draws small round shadows instead of the long ones */ g.air = H.air; g.dusk = H.dusk;
    const T = this.neon ? town(w) : null; if (T) { g.air = T.air.map(v => v * dim); g.dusk = [.004, .004, .02, .62]; hue.forEach((_, i) => hue[i] = (w.frozen > 0 ? [.75, 1, 1.35] : T.hue)[i] * dim); g.signs = signs(cx, cy, T, t); for (const s of g.signs) g.glow.add(s.x, s.y, 120, 300, s.c, .5 * s.a); for (const l of w.lamps) if (this.vis(l)) g.glow.add(l.x, l.y, 90, 250, [1, .72, .34], .85); if (!p.dead) g.glow.add(p.x + 40, p.y + 90, 150, 300, [.72, .82, 1], this.drawn?.id === this.who ? .3 : .5); g.glow.settle(cx, cy, dt); }
    const card = T && this.drawn?.id === this.who && this.want === this.who ? this.drawn.pick(w, t) : null, P = T && this.drawn ? palette(w, this.who) : null; if (card && P.lv !== this.lv) { if (P.lv > (this.lv ?? 9)) { this.shift = 1; this.gained = P; } this.lv = P.lv; } this.shift = Math.max(0, (this.shift || 0) - dt * 1.6);
    g.floor([cx - wide * 1.3, cy - far * 1.3, cx + wide * 1.3, cy + near * 1.4], TILE, hue, 1 / stage.LENS.high);
    stage.drawFloorFx(this, w, t); fx.drawShapes(fx.ground); g.flush('S', false);
    for (const f of w.foes) if (!f.held && this.vis(f)) this.shadow(f.x, f.y, f.r * (f.final ? 1.3 : 1.05) * (f.z > 0 ? Math.max(.6, 1 - f.z / 200) : 1), f.z > 0 ? .45 : .7); this.shadow(p.x, p.y, 30, .85); stage.drawPickups(this, w, t); g.flush('P', false);

    // ── the crowd
    let lit = 0; const inHand = w.abilities.some(a => (a.id === 'headlock' || a.id === 'suplex') && a.st.on > 0); for (const f of w.foes) {
      if (f.held) { if (inHand && this.vis(f)) stage.drawHeld(this, w, f, t); continue; } if (f.T.still || !this.vis(f)) continue; const m = g.meta.models[f.art]; let yaw = this.yaws.get(f), want = f.fixed ? Math.atan2(f.fixed.vx, f.fixed.vy) : Math.atan2(p.x - f.x, p.y - f.y); if (this.neon) { const c = Math.sin(want); let q = this.sides.get(f); if (q === undefined || Math.abs(c) > .25) this.sides.set(f, q = c < 0 ? -1 : 1); want = q * 1.05; } if (yaw === undefined) yaw = want; else { let d = (want - yaw) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; yaw += d * Math.min(1, dt * (f.boss ? 3 : this.neon ? 14 : 7)); } this.yaws.set(f, yaw);
      const ice = w.frozen > 0 && !f.boss, fr = w.frozen > 0 && !f.final ? 0 : Math.floor(f.ph * m.fps * (f.fixed ? 2 : 1) + (f.fixed || f.wall || f.final ? t * m.fps : 0)), T = f.T.tint, bob = f.T.float ? Math.sin(t * 5 + f.id) * 4 + 10 : 0; let r = T ? T[0] * 1.15 : 1, gg = T ? T[1] * 1.15 : 1, b = T ? T[2] * 1.15 : 1; if (dim < 1) { r *= dim; gg *= dim; b *= dim; } if (ice) { r *= .55; gg *= .85; b *= 1.35; }
      const tilt = f.air > 0 && !f.boss ? (1 - f.air / f.airT) * TAU * (f.weight >= 1 ? .06 : 1) : f.kx || f.ky ? Math.max(-.5, -Math.hypot(f.kx, f.ky) * .0012) : 0; g.model(f.art, f.x + (f.stunT > 0 ? Math.sin(t * 70 + f.id) * 1.8 : 0), f.y, f.z * 1.25 + bob, f.T.scale * f.size * stage.swell(f) * 1.12 * this.fit, yaw, tilt, fr, f.flash > 0 ? (f.flash > .055 ? .85 : .35) : f.breaking ? .6 : 0, r, gg, b, this.side);
      if (f.charge > 0 && lit++ < 80) stage.drawCharge(this, f);
    }
    for (const l of w.lamps) if (this.vis(l)) { g.model('lamp', l.x, l.y, 0, 74, 0); if (Math.floor(t * 9 + l.ph) % 9 !== 0) { this.fx(K.light, l.x, l.y, 84, 60, 60, 0, 0, 0, 0, 0, PAL.tremor, .45, 1); } }
    for (const z of w.zones) if (z.kind === 'slabup') { const k = z.t / z.life; this.rise('pillar', z.x, z.y, z.r * 1.9, k < .05 ? k / .05 : k > .9 ? (1 - k) / .1 : 1); }
    stage.drawMarks(this, w, t); stage.drawFlying(this, w, t); fx.drawProps(); fx.drawParts();
    this.hero.update(w, fx.freeze > 0 ? dt * .1 : dt); const ink = Math.max(.9, this.canvas.height / 563 * .72); card ? g.card(card, p.x, p.y, 0, true) : g.castHero(); g.flushModels(this.inkOff ? 0 : ink); if (w.night) { const l = this.shadesOf(w, dt); if (card) this.behind(l, [.30, .20, .62]); else g.drawShades(l, ink * 1.1, this.heroes.nightveil || this.hero); } if (card && w.oath) this.behind(this.trailOf(w, dt), [.30, .50, .80]); const wink = p.inv > 0 && !p.dead && fx.red > .02 && Math.floor(t * 18) % 2, force = Math.min(1, w.force / 100); if (card) g.card(card, p.x, p.y, {...P, sky: T.air, flash: p.inv > 0 && !p.dead ? fx.red * .16 : 0 /* no strobe: a drawn fighter who blinks white looks like a broken screen */, seen: DRAWN[this.who].pt?.map(v => v * .38), glow: Math.max(P.glow, force * .5, this.shift * 1.4), veil: w.night && w.veiled ? 1 : 0}); else g.drawHero(ink * 1.25, w.force >= 100 ? .95 + .05 * Math.sin(t * 16) : force * .9, wink ? .6 : 0, w.night && w.veiled ? 1 : 0); if (w.oath && !card) g.drawShades(this.trailOf(w, dt), ink * 1.1, this.hero, [.5, .78, 1], [1.1, 2.2, 1.9]);

    const E = card ? [] : this.echoes(w), C = ECHO[this.who]; if (E.length) g.drawShades(E, ink * 1.1, this.hero, C.line, C.dye); g.drawGiants((this.src = p.anim?.src, this.giantsOf(card)), ink * 1.7, .35);
    // ── light, blows and dust
    stage.drawFists(this, w, fx, this.hero.hands.map(h => [h[0], h[2], h[1]]), stage.overdriven(w)); fx.drawShapes(fx.air); g.flush('S', true); g.flush('P', true); if (T) g.finish(T, wide * 2, far * 2, this.lean); fx.drawNums(); stage.drawArrows(this, w); g.flush('P', false); fx.drawShapes(fx.top); g.flush('S', false);
  }
}
