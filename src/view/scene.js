import {GL, SHAPE as K, PAL} from './gl.js';
import {makeAtlas, makeGround, TILE} from './atlas.js';
import {FX} from './fx.js';
import * as stage from './stage.js';
// The flat view: drawn figures cut from the design sheet, seen from above. Draws a World and never changes it.
const TAU = Math.PI * 2, img = async s => { const i = new Image(); i.src = s; await i.decode(); return i; }, WHITE = [1, 1, 1];
const ONCE = {left: 1, right: 1, hammer: 1, fault: 1, clap: 1, roar: 1, guard: 1, land: 1, dive: 1};
export class Scene {
  constructor(canvas) { this.canvas = canvas; this.VW = 1000; this.VH = 563; this.quality = 1; this.trail = []; this.trailK = 0; this.cx = this.cy = 0; this.t = 0; this.face = 1; this.box = [0, 0, 0, 0]; }
  async load(base = 'assets/') {
    const [gear, tal, b, e, foes, fists, ghost, tm, fm] = await Promise.all([img(base + 'night-gear.webp'), img(base + 'talus.webp'), img(base + 'talus-buildup.webp'), img(base + 'talus-encore.webp'), img(base + 'foes.webp'), img(base + 'fists.webp'), img(base + 'ghostfist.webp'), fetch(base + 'talus.json').then(r => r.json()), fetch(base + 'foes.json').then(r => r.json())]);
    this.gl = new GL(this.canvas); this.tm = tm; this.fm = fm; const g = this.gl; this.skins = {talus: g.texture(0, tal)}; g.texture(1, b); g.texture(2, e); g.texture(3, foes); const at = makeAtlas(fists, ghost, gear); g.texture(4, at.canvas); g.texture(5, makeGround(), {repeat: true}); this.S = at.S; this.fxs = new FX(this);
    this.tw = tm.cols * tm.cell; this.th = tm.rows * tm.cell; this.gh = tm.grows * tm.cell; this.U = .64;            // world units per sprite pixel: he stands about 108 tall
    this.who = this.want = 'talus'; this.sheets = {}; this.fetch = async id => { const [s, m] = await Promise.all([img(base + id + '.webp'), fetch(base + id + '.json').then(r => r.json())]); this.sheets[id] = m; this.skins[id] = g.texture(0, s); g.use(0, this.skins[this.who]); this.wear(this.want); };
  }
  // who is being played. The others' drawings are fetched the first time they are needed
  wear(id = 'talus') { this.want = id; if (!this.skins[id]) { this.coming ||= {}; return this.coming[id] ||= this.fetch(id).catch(e => { this.coming[id] = null; throw e; }); } if (this.who === id) return; this.who = id; this.nm = this.sheets[id]; this.gl.use(0, this.skins[id]); this.trail.length = 0; this.fists = null; }

  // Nightveil and Oathless are one drawing at a time, legs and cloak together (tools/sheet/night-bake.html)
  poseNight(w) {
    const p = w.p, m = this.nm.clips, a = p.anim, held = (c, k) => { if (!c.hold) return Math.floor(k * c.n) % c.n; let s = 0; for (let i = 0; i < c.n; i++) { s += c.hold[i]; if (k < s) return i; } return c.n - 1; };
    if (p.dead) { this.deadT ??= this.t; return m.dead.at + held(m.dead, Math.min(.999, (this.t - this.deadT) / .9)); } if (w.abilities.some(q => q.id === 'bladehalo' && q.st.on > 0 && (!q.ult || w.t % 2 < .4))) return m.spin.at + Math.floor(w.t * 22) % 4;
    if (a && m[a.name] && w.t < a.t + a.dur) { const c = m[a.name], k = (w.t - a.t) / a.dur; return c.at + (c.loop ? Math.floor(w.t * c.fps) % c.n : held(c, k)); } if (p.moving) return m.run.at + Math.floor(p.walked / 13) % m.run.n; return m.idle.at + Math.floor(w.t * m.idle.fps) % m.idle.n;
  }
  cellNight(i, x, y, side, c, a = 1, flash = 0) { const m = this.nm, C = m.cell, k = this.U, u = (i % m.cols) * C, v = Math.floor(i / m.cols) * C, W = m.cols * C, H = m.rows * C; this.gl.spr(x + side * (C / 2 - m.ax) * k, y + (C / 2 - m.foot) * k, C * k * side, C * k, (u + .5) / W, (v + .5) / H, (u + C - .5) / W, (v + C - .5) / H, c[0], c[1], c[2], a, 0, 0, flash); }
  drawShade(s, w) {          // a Shadow: the same drawing with the light taken out of it, and the eyes left in
    const m = this.nm, q = m.clips, act = s.dash ? 'step' : w.t - s.hitT < .26 ? (s.act === 'cut' ? (s.id + Math.floor(s.hitT * 2)) % 2 ? 'slashA' : 'slashB' : 'throw') : 'idle', i = q[act].at + (act === 'idle' ? Math.floor(w.t * 6 + s.id) % q.idle.n : act === 'step' ? 0 : 1), side = act === 'idle' ? s.face || 1 : Math.cos(s.dash ? Math.atan2(s.dash.vy, s.dash.vx) : s.ang) < 0 ? -1 : 1, here = Math.max(0, Math.min(1, s.t / .16, (s.life - s.t) / .3)), e = m.eyes[i];
    this.cellNight(i, s.x, s.y, side, [.62 * here, .48 * here, 1.15 * here], .82 * here, 0); this.spr('eyes', s.x + side * (e[0] - m.ax) * this.U, s.y, (m.foot - e[1]) * this.U, 19 * here + 1, 0, [here, here, here], here);
  }
  reset() { this.fxs.clear(); this.trail.length = 0; this.cx = this.cy = 0; this.deadT = undefined; }
  resize(w, h) { const c = this.canvas; w = Math.max(320, Math.round(w * this.quality)); h = Math.max(200, Math.round(h * this.quality)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const a = w / h; [this.VW, this.VH] = stage.frame(a); }
  destroy() { this.gl.gl.getExtension('WEBGL_lose_context')?.loseContext(); }

  // ── the drawing interface stage.js and fx.js use. Height is simply "further up the screen" here
  vis(q) { const b = this.box; return q.x > b[0] && q.x < b[1] && q.y > b[2] && q.y < b[3]; }
  fx(kind, x, y, z, hw, hh, rot, t, seed, p0, p1, pal, al, p2) { this.gl.shape(kind, x, y - z, hw, hh, rot, t, seed, p0, p1, pal, al, p2); }
  spr(n, x, y, z, size, rot = 0, c = WHITE, a = 1, k = 1, flash = 0, stretch = 1) { const s = this.S[n], q = size / s.w; this.gl.spr(x, y - z, s.w * q * k * stretch, s.h * q, s.u0, s.v0, s.u1, s.v1, c[0], c[1], c[2], a, rot, 4, flash); }
  rise(n, x, y, size, up) { if (up <= 0) return; const s = this.S[n], q = size / s.w, k = Math.min(1, up), h = s.h * q * up; this.gl.spr(x, y + 6 - h / 2, s.w * q, h, s.u0, s.v0, s.u1, s.v0 + (s.v1 - s.v0) * k, 1, 1, 1, 1, 0, 4, up > 1.05 ? .5 : 0); }
  shadow(x, y, r, a = .8) { const s = this.S.shadow; this.gl.spr(x, y, r * 2.3, r * 1.1, s.u0, s.v0, s.u1, s.v1, a, a, a, a, 0, 4, 0); }
  // set: which lettering (nums.js); wide: drawn out sideways; back: with what goes behind a crit
  text(str, x, y, z, sz, a, c, flash, set, wide = 1, back = false) { let w = 0; for (const ch of str) w += this.S[set + ch].adv; const put = (s, px, pw, ph) => this.gl.spr(px, y - z, pw, ph, s.u0, s.v0, s.u1, s.v1, c[0] * a, c[1] * a, c[2] * a, a, 0, 4, flash); if (back) { const s = this.S[set], q = (w * 1.45 + 34) / s.w * sz; put(s, x, s.w * q * wide, s.h * Math.max(q, sz)); } let o = -w * sz * wide / 2; for (const ch of str) { const s = this.S[set + ch], d = s.adv * sz * wide; put(s, x + o + d / 2, s.w * sz * wide, s.h * sz); o += d; } }
  arrow(o, c) { const b = this.view, dx = o.x - b.x, dy = o.y - b.y, u = stage.LENS.high, hx = b.w / 2 - 34 * u, hy = b.h / 2 - 60 * u; if (Math.abs(dx) < hx + 30 && Math.abs(dy) < hy + 40) return; const k = Math.min(hx / Math.abs(dx || 1), hy / Math.abs(dy || 1)); this.spr('arrow', b.x + dx * k, b.y + dy * k, 0, 30 * u, Math.atan2(dy, dx), c); }
  foe(art, size, x, y, frame, face, rot, tint, flash, sq = 1) { // y: where its feet are on the screen. A turning body turns round its middle, not its feet
    const A = this.fm.foes[art], c = A.cell, fr = A.at[frame % A.at.length], sz = A.H * size * 1.12, oy = (.5 - A.foot) * sz, m = this.fm; let px = x, py = y + oy; if (rot) { const my = -sz * .2, vy = oy - my, cs = Math.cos(rot), sn = Math.sin(rot); px = x - vy * sn; py = y + my + vy * cs; }
    this.gl.spr(px, py, sz * face * sq, sz / sq, (fr[0] + .5) / m.w, (fr[1] + .5) / m.h, (fr[0] + c - .5) / m.w, (fr[1] + c - .5) / m.h, tint[0], tint[1], tint[2], 1, rot, 3, flash);
  }
  body(art, size, x, y, z, turn, swing) { size *= 1.4; const A = this.fm.foes[art], sz = A.H * size * 1.12; this.foe(art, size, x, y - z + sz * .2, 0, 1, swing !== undefined ? swing + Math.PI / 2 : turn, WHITE, 0); }

  // which two drawings he is in: legs, and everything above the belt
  pose(w) {
    const p = w.p, m = this.tm, U = m.up, L = m.low, pick = (c, k) => { if (!c.hold) return Math.min(c.n - 1, Math.floor(k * c.n)); let s = 0; for (let i = 0; i < c.n; i++) { s += c.hold[i]; if (k < s) return i; } return c.n - 1; };
    const step = Math.floor(p.walked / 10.4), dirBack = p.moving && p.vx * this.face < -20 ? -1 : 1, ri = ((step * dirBack) % 10 + 10) % 10; let up = 'idle', ui = Math.floor(w.t * 7) % 6, low = 'idle', li = ui, z = 0;
    if (p.moving) { up = low = 'run'; ui = li = ri; }
    if (p.dead) { this.deadT ??= this.t; const i = pick(U.dead, Math.min(.999, (this.t - this.deadT) / .9)); return {up: 'dead', ui: i, low: 'dead', li: i, z: 0}; }
    if (p.air > 0) { const k = 1 - p.air / p.airT; z = Math.sin(k * Math.PI) * 78; if (k < .12) { up = low = 'leap'; ui = li = 0; } else if (k < .3) { up = low = 'leap'; ui = li = 1; } else if (k < .5) { up = low = 'leap'; ui = li = 2; } else if (k < .72) { up = low = 'apex'; ui = li = 0; } else { up = low = 'dive'; ui = li = k < .86 ? 0 : 1; } return {up, ui, low, li, z}; }
    const a = p.anim; if (a && ONCE[a.name] && w.t < a.t + a.dur) { const c = U[a.name], k = (w.t - a.t) / a.dur; ui = c.loop ? Math.floor(w.t * 12) % c.n : pick(c, k); up = a.name; if (!p.moving || a.name === 'land') { low = c.low; li = c.lowAt ?? ui; } }
    return {up, ui, low, li, z};
  }
  cellAt(idx, x, y, side, k, tex, c, a, flash, rows) { const m = this.tm, C = m.cell, u = (idx % m.cols) * C, v = Math.floor(idx / m.cols) * C, H = rows * C; this.gl.spr(x + side * (C / 2 - m.ax) * k, y + (C / 2 - m.foot) * k, C * k * side, C * k, (u + .5) / this.tw, (v + .5) / H, (u + C - .5) / this.tw, (v + C - .5) / H, c[0], c[1], c[2], a, 0, tex, flash); }
  drawTalus(q, x, y, side, c = [1, 1, 1], a = 1, flash = 0, lit = 0) {
    const m = this.tm, k = this.U, lo = m.low[q.low], up = m.up[q.up], hip = lo.hip[q.li], Y = y - q.z; this.cellAt(lo.at + q.li, x, Y, side, k, 0, c, a, flash, m.rows); const X = x + side * hip[0] * k, Z = Y + hip[1] * k; this.cellAt(up.at + q.ui, X, Z, side, k, 0, c, a, flash, m.rows);
    if (lit > 0 && a > 0) { const j = up.at + q.ui - m.up0, b = Math.max(0, Math.min(1, (lit - .22) / .3)), e = Math.max(0, Math.min(1, (lit - .66) / .3)); if (b > 0 && e < 1) this.cellAt(j, X, Z, side, k, 1, [b, b, b], b, 0, m.grows); if (e > 0) { const p = e; this.cellAt(j, X, Z, side, k, 2, [p, p, p], p, 0, m.grows); } }
    const f = up.fist[q.ui]; this.fists = f.map(([fx, fy]) => [X + side * (fx - m.ax) * k, Z + (fy - m.foot) * k]);
  }

  tick(w, dt) { this.t += dt; for (const e of w.fx) this.fxs.event(e, w); w.fx.length = 0; this.fxs.update(dt); }
  draw(w, dt = 1 / 60) {
    const nv = this.nm && this.who === (w.night ? 'nightveil' : w.oath ? 'oathless' : '');
    const g = this.gl, fx = this.fxs, p = w.p, t = this.t;
    // camera: leans a little ahead of his run
    const lead = .16, tx = p.x + p.vx * lead, ty = p.y - 18 + p.vy * lead; if (Math.hypot(tx - this.cx, ty - this.cy) > 500) { this.cx = tx; this.cy = ty; } const e = 1 - Math.exp(-dt * 7); this.cx += (tx - this.cx) * e; this.cy += (ty - this.cy) * e; const [sx, sy] = fx.camera(), cx = this.cx + sx, cy = this.cy + sy, Z = 1 + fx.zoom, VW = this.VW / Z, VH = this.VH / Z; w.vw = this.VW; w.vh = this.VH;
    this.view = {x: cx, y: cy, w: VW, h: VH}; this.box = [cx - VW / 2 - 90, cx + VW / 2 + 90, cy - VH / 2 - 60, cy + VH / 2 + 130]; g.begin(cx, cy, 2 / VW, 2 / VH, t);
    const dim = 1 - .72 * Math.min(1, fx.dark * 1.6), hue = (w.frozen > 0 ? [.62, .82, 1.12] : stage.hour(w).hue).map(v => v * dim); g.spr(cx, cy, VW + 4, VH + 4, (cx - VW / 2 - 2) / TILE, (cy - VH / 2 - 2) / TILE, (cx + VW / 2 + 2) / TILE, (cy + VH / 2 + 2) / TILE, hue[0], hue[1], hue[2], 1, 0, 5, 0); g.flushSprites();
    stage.drawFloorFx(this, w, t); fx.drawShapes(fx.ground); g.flushShapes();

    const over = stage.overdriven(w), q = this.pose(w); if (p.look && w.t < p.lookT) this.face = p.look; else if (p.moving || !p.lookT) this.face = p.side;
    stage.drawPickups(this, w, t); for (const f of w.foes) if (!f.held && this.vis(f)) this.shadow(f.x, f.y + 2, f.r * (f.final ? 1.15 : 1) * (f.z > 0 ? Math.max(.55, 1 - f.z / 160) : 1), f.z > 0 ? .5 : .75); this.shadow(p.x, p.y + 1, 25 * (q.z ? .7 : 1), .85); g.flushShapes(); g.flushSprites();

    // ── standing things, back to front
    const list = []; for (const f of w.foes) if (!f.held && !f.T.still && this.vis(f)) list.push(f); for (const l of w.lamps) if (this.vis(l)) list.push(l); for (const z of w.zones) if (z.kind === 'slabup') list.push(z); list.push(p); if (nv && w.night) for (const s of w.shades) if (this.vis(s)) list.push(s); list.sort((m, n) => m.y - n.y); let lit = 0; const force = Math.min(1, w.force / 100);
    // his after-image: only while he is in the air
    if (nv) { const i = this.poseNight(w), quick = w.oath && p.moving && w.rushing(), on = p.anim && (p.anim.name === 'step' || p.anim.name === 'dash') && w.t < p.anim.t + p.anim.dur; this.trailK -= dt; if ((on || quick) && this.trailK <= 0) { this.trailK = on ? .035 : .09; this.trail.push({i, x: p.x, y: p.y, side: this.face, t: 0}); } let n = 0; for (const s of this.trail) { s.t += dt; if (s.t < .28) { this.trail[n++] = s; const v = 1 - s.t / .28; this.cellNight(s.i, s.x, s.y, s.side, w.oath ? [.3 * v, .6 * v, 1.1 * v] : [.5 * v, .36 * v, .95 * v], v * .8, 0); } } this.trail.length = n; } else {
    this.trailK -= dt; if (p.air > 0 && this.trailK <= 0) { this.trailK = .035; this.trail.push({q, x: p.x, y: p.y, side: this.face, t: 0}); } { let n = 0; for (const s of this.trail) { s.t += dt; if (s.t < .2) this.trail[n++] = s; } this.trail.length = n; } for (const s of this.trail) { const v = .42 * (1 - s.t / .2); this.drawTalus(s.q, s.x, s.y, s.side, [v, v * .55, v * .12], 0, -1); } }
    for (const o of list) {
      if (o === p) { const wink = p.inv > 0 && !p.dead && fx.red > .02 && Math.floor(t * 18) % 2; if (nv) { this.cellNight(this.poseNight(w), p.x, p.y, this.face, [1.25, 1.25, 1.3], 1, wink ? .7 : 0); continue; } this.drawTalus(q, p.x, p.y, this.face, WHITE, 1, wink ? .7 : 0, w.force >= 100 ? .93 + .07 * Math.sin(t * 16) : force * .9); continue; }
      if (o.kind === 'slabup') { const k = o.t / o.life; this.rise('pillar', o.x, o.y, o.r * 1.9, k < .05 ? k / .05 : k > .9 ? (1 - k) / .1 : 1); continue; }
      if (o.hitT !== undefined && o.kk !== undefined) { this.drawShade(o, w); continue; }
      if (!o.T) { this.spr('lamp', o.x, o.y, 34, 42); if (Math.floor(t * 9 + o.ph) % 9 !== 0) this.fx(K.light, o.x, o.y, 46, 64, 64, 0, 0, 0, 0, 0, PAL.tremor, .3, 0); continue; }
      const f = o, A = this.fm.foes[f.art], ice = w.frozen > 0 && !f.boss, fr = w.frozen > 0 && !f.final ? 0 : Math.floor(f.ph * A.fps * (f.fixed ? 2 : 1) + (f.fixed || f.wall ? t * A.fps : 0)), m = f.T.tint; let c = m ? m.map(v => v * 1.15) : WHITE; if (dim < 1) c = c.map(v => v * dim); if (ice) c = [c[0] * .6, c[1] * .85, c[2] * 1.3];
      const rot = f.air > 0 ? (1 - f.air / f.airT) * TAU * (f.kx > 0 ? 1 : -1) * (f.boss ? 0 : f.weight >= 1 ? .06 : 1) : f.kx * .0009, bob = f.T.float ? Math.sin(t * 5 + f.id) * 3 + 6 : 0;
      this.foe(f.art, f.T.scale * f.size * stage.swell(f), f.x + (f.stunT > 0 ? Math.sin(t * 70 + f.id) * 1.6 : 0), f.y - f.z - bob, fr, f.face, rot, c, f.flash > 0 ? (f.flash > .055 ? .9 : .4) : f.breaking ? .6 : 0, f.flash > 0 ? 1 + f.flash * 2.4 : 1);
      if (f.charge > 0 && lit++ < 80) stage.drawCharge(this, f);
    }
    g.flushSprites(); g.flushShapes();

    // ── over the crowd
    stage.drawMarks(this, w, t); g.flushShapes(); stage.drawFlying(this, w, t); stage.drawFists(this, w, fx, (this.fists || []).map(([x, y]) => [x, p.y, p.y - y]), over);
    fx.drawShapes(fx.air); g.flushShapes(); fx.drawProps(); g.flushShapes(); fx.drawParts(); fx.drawNums(); stage.drawArrows(this, w); g.flushSprites();
    for (const s of fx.top) { s.x = cx; s.y = cy; s.hw = VW * .62; s.hh = VH * .7; } fx.drawShapes(fx.top); g.flushShapes();
  }
}
