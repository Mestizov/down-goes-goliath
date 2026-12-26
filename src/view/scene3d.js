import {SHAPE as K, PAL} from './gl.js';
import {GL3} from './gl3.js';
import {makeAtlas, makeGround, TILE} from './atlas.js';
import {FX} from './fx.js';
import {Hero} from './hero3d.js';
import {Night} from './night3d.js';
import {Oath} from './oath3d.js';
import * as stage from './stage.js';
// The 3D view. Same fight, same effects and the same calls as the flat one (scene.js): draws a World and never changes it.
const TAU = Math.PI * 2, img = async s => { const i = new Image(); i.src = s; await i.decode(); return i; }, WHITE = [1, 1, 1]; let PITCH = 1, FOV = .5;
const UPRIGHT = new Set([K.spark, K.puff, K.blast, K.glass]);
const SOLID = {boulder: 'boulder', slab: 'slab', chunk: 'chunk', chest: 'chest', gem0: 'gem0', gem1: 'gem1', gem2: 'gem2', rock0: 'rock', rock1: 'rock', rock2: 'rock', rock3: 'rock'}, BIG = {boulder: 1.02, slab: 1, chunk: .95, chest: .9, gem0: 1.25, gem1: 1.25, gem2: 1.25, rock: .82};
// Nightveil is nearly black and so is the street, so the outline is the lilac the sheet edges the cloak with instead of ink
export const LOOK = {talus: {}, nightveil: {tint: .62, lining: [.115, .09, .17], ink: [.50, .41, .78], ghost: [.36, .27, .62, .5]}, oathless: {lining: [.62, .10, .17], ink: [.045, .03, .05], ghost: [.62, .12, .18, .5]}};
const TIP = .5, OTIP = .42;
export class Scene3D {
  constructor(canvas) { this.canvas = canvas; this.quality = 1; this.t = 0; this.cx = this.cy = 0; this.box = [0, 0, 0, 0]; this.VW = 1000; this.VH = 563; this.yaws = new WeakMap(); }
  async load(base = 'assets/') {
    const [skin, fists, ghost, gear, meta, buf] = await Promise.all([img(base + 'skin.webp'), img(base + 'fists.webp'), img(base + 'ghostfist.webp'), img(base + 'night-gear.webp'), fetch(base + 'meshes.json').then(r => r.json()), fetch(base + 'meshes.bin').then(r => r.arrayBuffer())]);
    const g = this.g = new GL3(this.canvas, this.aa !== false); const skins = {talus: g.texture(3, skin)}; const at = makeAtlas(fists, ghost, gear); g.texture(4, at.canvas); g.texture(5, makeGround(), {repeat: true}); this.S = at.S; g.models(buf, meta); this.heroes = {talus: new Hero()}; this.skins = skins; this.hero = this.heroes.talus; g.hero(this.hero); this.fxs = new FX(this); this.gl = g; this.who = 'talus'; this.shades = [];
    this.fetch = async id => { const s = await img(base + id + '-skin.webp'), oath = id === 'oathless'; this.skins[id] = g.texture(3, s); this.heroes[id] = oath ? new Oath(.66, OTIP) : new Night(.66, TIP); if (oath) this.runs = this.snap(new Oath(), {run0: ['run', 0], run1: ['run', .25], run2: ['run', .5], run3: ['run', .75], cut: ['drawA', .3], dash: ['dash', .35]}); else this.poses = this.snap(new Night(), {stand: null, cut: ['slashA', .3], back: ['slashB', .3], throw: ['throw', .3], dash: ['step', .35]}); g.use(3, this.skins[this.who]); this.wear(this.want); };
  }
  // who is being played. The others' drawings are fetched the first time they are needed
  wear(id = 'talus') { this.want = id; if (!this.heroes[id]) { this.coming ||= {}; return this.coming[id] ||= this.fetch(id).catch(e => { this.coming[id] = null; throw e; }); } if (this.who === id && this.hero === this.heroes[id]) return; this.who = id; this.hero = this.heroes[id]; this.g.use(3, this.skins[id]); this.g.hero(this.hero, LOOK[id]); this.hero.reset(); }
  // held poses of a body, for Nightveil's Shadows and for what Oathless leaves behind while they Rush. Three of standing, so the cloak moves
  snap(h, list) {
    const out = {}; h.calm = .55; for (const [name, anim] of Object.entries(list)) { h.reset(); h.yaw = 0; const run = anim?.[0] === 'run', w = {t: 1, abilities: [], p: {x: 0, y: 0, vx: 0, vy: run ? 170 : 0, face: Math.PI / 2, moving: run, air: 0, airT: 1, walked: run ? anim[1] * 132 : 0, anim: anim && !run && {name: anim[0], t: 1 - anim[1] * 100, dur: 100, ang: Math.PI / 2}}}; for (let i = 0; i < 60; i++) h.update(w, 1 / 60); out[name] = []; for (let k = 0; k < (anim ? 1 : 3); k++) { out[name].push(this.g.body(h, h.data, this.g.gl.STATIC_DRAW).v); for (let i = 0; i < 16; i++) h.update(w, 1 / 60); } } return out;
  }
  // while they Rush, and in a dash, they leave themselves behind; Afterimage's own stands and cuts
  trailOf(w, dt) {
    const p = w.p, R = this.runs, l = []; if (!R) return l; const dash = p.anim?.name === 'dash' && w.t < p.anim.t + p.anim.dur; this.trailK = (this.trailK || 0) - dt; if (!p.dead && (dash || w.rushing() && p.moving) && this.trailK <= 0) { this.trailK = dash ? .03 : .1; this.shades.push({x: p.x, y: p.y, yaw: Math.PI / 2 - (dash ? p.anim.ang : Math.atan2(p.vy, p.vx)), t: 0, v: dash ? R.dash[0] : R['run' + (Math.floor(p.walked / 33) & 3)][0], life: .32}); }
    for (const e of this.fxs.images.splice(0)) this.shades.push({...e, yaw: Math.PI / 2 - e.ang, t: 0, v: R.cut[0], life: .5});
    let n = 0; for (const s of this.shades) { s.t += dt; if (s.t < s.life) { this.shades[n++] = s; l.push({v: s.v, x: s.x, y: s.y, yaw: s.yaw, gone: .1 + s.t / s.life * .85}); } } this.shades.length = n; return l;
  }
  shadesOf(w, dt) {
    const l = [], t = this.t, P = this.poses; if (!P) return l;
    for (const s of w.shades) { if (!this.vis(s)) continue; const act = s.dash ? 'dash' : w.t - s.hitT < .26 ? (s.act === 'cut' ? (s.id + Math.floor(s.hitT * 2)) % 2 ? 'cut' : 'back' : 'throw') : 'stand', a = P[act], gone = Math.max(0, 1 - s.t / .16, 1 - (s.life - s.t) / .3), yaw = Math.PI / 2 - (act === 'stand' ? s.ang : s.dash ? Math.atan2(s.dash.vy, s.dash.vx) : s.ang); l.push({v: a[Math.floor(t * 4 + s.id) % a.length], x: s.x, y: s.y, yaw, gone}); }
    // Shadow Step leaves a string of them that come apart behind you
    const p = w.p, on = p.anim && p.anim.name === 'step' && w.t < p.anim.t + p.anim.dur; this.trailK = (this.trailK || 0) - dt; if (on && this.trailK <= 0) { this.trailK = .035; this.shades.push({x: p.x, y: p.y, yaw: Math.PI / 2 - p.anim.ang, t: 0}); } let n = 0; for (const s of this.shades) { s.t += dt; if (s.t < .3) { this.shades[n++] = s; l.push({v: P.dash[0], x: s.x, y: s.y, yaw: s.yaw, gone: .12 + s.t / .3 * .85}); } } this.shades.length = n; return l;
  }
  reset() { this.fxs.clear(); this.hero.reset(); this.shades.length = 0; this.cx = this.cy = 0; }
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
  shadow(x, y, r, a = .8) { const s = this.S.shadow; this.g.sprite(x, y, .4, r * 1.7, r * 1.36, s, [a, a, a], a, 0, 1, 0); }          // only where it touches the street: the long one is cast by the model itself (gl3.js, casting)
  top(f) { return f.z * 1.25 + this.g.meta.models[f.art].top * f.T.scale * f.size * 1.12 * this.fit + 9; }
  text(str, x, y, z, sz, a, c, flash) { sz *= .8; let w = 0; for (const ch of str) w += this.S['n' + ch].w - 11; let o = -w * sz / 2; for (const ch of str) { const s = this.S['n' + ch]; this.g.sprite(x + o + (s.w - 11) * sz / 2, y, z, s.w * sz, s.h * sz, s, [c[0] * a, c[1] * a, c[2] * a], a, 0, -1, flash); o += (s.w - 11) * sz; } }
  body(art, size, x, y, z, turn, swing) { const k = size * 1.12 * this.fit; if (swing !== undefined) this.g.model(art, x, y, z, k, Math.PI / 2 - swing, Math.PI / 2); else this.g.model(art, x, y, z - 8, k, 1, turn); }
  arrow(o, c) { const [x, y, w] = this.g.project(o.x, o.y, 20), ok = w > 0 && Math.abs(x) < .95 && Math.abs(y) < .86; if (ok) return; const dx = o.x - this.cx, dy = -(o.y - this.cy), a = this.canvas.width / this.canvas.height, k = Math.min(.92 / Math.abs(dx || 1), .74 * a / Math.abs(dy || 1)), s = this.S.arrow, q = this.canvas.width / 1000 * 30; this.g.sprite(dx * k, dy * k * a, 0, q, q, s, c, 1, Math.atan2(-dy, dx), 2, 0); }

  tick(w, dt) { this.t += dt; for (const e of w.fx) this.fxs.event(e, w); w.fx.length = 0; this.fxs.update(dt); }
  draw(w, dt = 1 / 60) {
    PITCH = stage.LENS.pitch * Math.PI / 180; FOV = stage.LENS.fov * Math.PI / 180; const g = this.g, fx = this.fxs, p = w.p, t = this.t, tx = p.x + p.vx * .16, ty = p.y + p.vy * .16 - 14; this.fit = 1.16; this.hp = p;
    if (Math.hypot(tx - this.cx, ty - this.cy) > 500) { this.cx = tx; this.cy = ty; } const e = 1 - Math.exp(-dt * 7); this.cx += (tx - this.cx) * e; this.cy += (ty - this.cy) * e; const [sx, sy] = fx.camera(), Z = 1 + fx.zoom * 1.4, dist = this.VH * .46 / Math.tan(FOV / 2) / Z, cx = this.cx + sx, cy = this.cy + sy * 1.2;
    g.begin(cx, cy, 30, dist, PITCH, FOV, t); // where the picture's edges fall on the street: the far edge is further away and wider than the near one
    const h = FOV / 2, up = 30 + dist * Z * Math.sin(PITCH), back = dist * Z * Math.cos(PITCH), far = up / Math.tan(PITCH - h) - back, near = back - up / Math.tan(PITCH + h), wide = up / Math.sin(PITCH - h) * Math.sin(h) * this.VW / this.VH; w.vw = wide * 2; w.vh = far * 2; this.box = [cx - wide - 90, cx + wide + 90, cy - far - 60, cy + near + 130];
    const dim = 1 - .72 * Math.min(1, fx.dark * 1.6), H = stage.hour(w), hue = (w.frozen > 0 ? [.62, .82, 1.12] : H.hue).map(v => v * dim * (this.pale || 1)); g.castOff = this.lean; /* a phone that can't keep up draws small round shadows instead of the long ones */ g.air = H.air; g.dusk = H.dusk; g.floor([cx - wide * 1.3, cy - far * 1.3, cx + wide * 1.3, cy + near * 1.4], TILE, hue, 1 / stage.LENS.high);
    stage.drawFloorFx(this, w, t); fx.drawShapes(fx.ground); g.flush('S', false);
    for (const f of w.foes) if (!f.held && this.vis(f)) this.shadow(f.x, f.y, f.r * (f.final ? 1.3 : 1.05) * (f.z > 0 ? Math.max(.6, 1 - f.z / 200) : 1), f.z > 0 ? .45 : .7); this.shadow(p.x, p.y, 30, .85); stage.drawPickups(this, w, t); g.flush('P', false);

    // ── the crowd
    let lit = 0; for (const f of w.foes) {
      if (f.held || !this.vis(f)) continue; const m = g.meta.models[f.art]; let yaw = this.yaws.get(f); const want = f.fixed ? Math.atan2(f.fixed.vx, f.fixed.vy) : Math.atan2(p.x - f.x, p.y - f.y); if (yaw === undefined) yaw = want; else { let d = (want - yaw) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; yaw += d * Math.min(1, dt * (f.boss ? 3 : 7)); } this.yaws.set(f, yaw);
      const ice = w.frozen > 0 && !f.boss, fr = w.frozen > 0 && !f.final ? 0 : Math.floor(f.ph * m.fps * (f.fixed ? 2 : 1) + (f.fixed || f.wall || f.final ? t * m.fps : 0)), T = f.T.tint, bob = f.T.float ? Math.sin(t * 5 + f.id) * 4 + 10 : 0; let r = T ? T[0] * 1.15 : 1, gg = T ? T[1] * 1.15 : 1, b = T ? T[2] * 1.15 : 1; if (dim < 1) { r *= dim; gg *= dim; b *= dim; } if (ice) { r *= .55; gg *= .85; b *= 1.35; }
      const tilt = f.air > 0 && !f.boss ? (1 - f.air / f.airT) * TAU * (f.weight >= 1 ? .06 : 1) : f.kx || f.ky ? Math.max(-.5, -Math.hypot(f.kx, f.ky) * .0012) : 0; g.model(f.art, f.x + (f.stunT > 0 ? Math.sin(t * 70 + f.id) * 1.8 : 0), f.y, f.z * 1.25 + bob, f.T.scale * f.size * 1.12 * this.fit, yaw, tilt, fr, f.flash > 0 ? (f.flash > .055 ? .85 : .35) : f.breaking ? .6 : 0, r, gg, b);
      if (f.charge > 0 && lit++ < 80) stage.drawCharge(this, f);
    }
    for (const l of w.lamps) if (this.vis(l)) { g.model('lamp', l.x, l.y, 0, 74, 0); if (Math.floor(t * 9 + l.ph) % 9 !== 0) { this.fx(K.light, l.x, l.y, 84, 60, 60, 0, 0, 0, 0, 0, PAL.tremor, .45, 1); } }
    for (const z of w.zones) if (z.kind === 'slabup') { const k = z.t / z.life; this.rise('pillar', z.x, z.y, z.r * 1.9, k < .05 ? k / .05 : k > .9 ? (1 - k) / .1 : 1); }
    stage.drawMarks(this, w, t); stage.drawFlying(this, w, t); fx.drawProps(); fx.drawParts();
    this.hero.update(w, fx.freeze > 0 ? dt * .1 : dt); const ink = Math.max(.9, this.canvas.height / 563 * .72); g.castHero(); g.flushModels(this.inkOff ? 0 : ink); if (w.night) g.drawShades(this.shadesOf(w, dt), ink * 1.1, this.heroes.nightveil || this.hero); const wink = p.inv > 0 && !p.dead && fx.red > .02 && Math.floor(t * 18) % 2, force = Math.min(1, w.force / 100); g.drawHero(ink * 1.25, w.force >= 100 ? .95 + .05 * Math.sin(t * 16) : force * .9, wink ? .6 : 0, w.night && w.veiled ? 1 : 0); if (w.oath) g.drawShades(this.trailOf(w, dt), ink * 1.1, this.hero, [.5, .78, 1], [1.1, 2.2, 1.9]);

    // ── light, blows and dust
    stage.drawFists(this, w, fx, this.hero.hands.map(h => [h[0], h[2], h[1]]), stage.overdriven(w)); fx.drawShapes(fx.air); g.flush('S', true); g.flush('P', true); fx.drawNums(); stage.drawArrows(this, w); g.flush('P', false); fx.drawShapes(fx.top); g.flush('S', false);
  }
}
