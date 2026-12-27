import {ATTRS, ATTR, STAT_OF, LEANS, LEAN, FLOOR, START, RANK, DEEP} from '../data/ways.js';
import {KNACK} from '../data/knacks.js';
import {AUG} from '../data/augments.js';
import {len as dist} from './len.js';
// Talus's six stats (data/ways.js). points(id) is what he has collected of one, pts(id) what counts of it right now, and w.ways[id] goes from 0 to 1 as he moves the way that stat wants.
//   IN_REACH punching range    ELBOW nearer than this is too close to throw    PACKED so many foes within CROWD make a crowd    HURT the health at which Spite is full
export const IN_REACH = 135, ELBOW = 125, CROWD = 190, PACKED = 9, HURT = .4, EYES = 280, PAYS = .12, PER = {fists: 34, heat: 50, throw: 24, weight: 32, grip: 23, spite: 25};
export function installWays(W) {
  const P = W.prototype;
  P.initWays = function () { this.ways = Object.fromEntries(ATTRS.map(a => [a.id, 0])); this.linger = {}; this.target = null; this.lean = null; this.jabK = this.stompK = this.grabK = 0; this.stood = 0; };
  P.fullness = function (id) { if (id === 'spite' && this.aug.lastmanstanding) return 1; return FLOOR + (1 - FLOOR) * (this.ways?.[id] || 0); };
  // Every rank of an ability gives points of the stat it grows from, so the abilities he picks make the build, and a side that moves an ability to another stat takes its points along. Pile Driver gives none
  P.brings = function (def, fork, rank, out = {}) { const s = fork && def[fork].scale || def.scale; if (s.best) return out; let sum = 0; for (const k in s) sum += s[k]; for (const k in s) out[k] = (out[k] || 0) + RANK * rank * s[k] / sum; return out; };
  // on top of the shared count (attrs.js): those, what he leaned into at the start, a little for each Augment, and Knacks that turn a part of one stat into another
  const had = P.points; P.points = function (more = {}) {
    if (!this.ways) return had.call(this, more); more = {...more}; for (const a of this.abilities) if (!a.silent) this.brings(a.def, a.fork, a.rank, more); for (const id of this.augs) { const k = STAT_OF[AUG[id].keys[0]]; if (k) more[k] = (more[k] || 0) + DEEP; } if (this.lean) more[this.lean] = (more[this.lean] || 0) + START; const out = had.call(this, more), was = {...out};
    for (const k in this.knack) { const t = KNACK[k].turn; if (t) out[t[1]] += was[t[0]] * this.knack[k] / 100; } return out;
  };
  // a card that gives ranks gives their points too, and the damage it shows counts them
  const at = P.dmgAt; P.dmgAt = function (ab, rank, o = {}) { if (!this.ways) return at.call(this, ab, rank, o); const more = {...o.more}, on = this.abilities.includes(ab), was = on ? this.brings(ab.def, ab.fork, ab.rank) : {}, now = this.brings(ab.def, 'fork' in o ? o.fork : ab.fork, rank); for (const k of new Set([...Object.keys(was), ...Object.keys(now)])) more[k] = (more[k] || 0) + (now[k] || 0) - (was[k] || 0); return at.call(this, ab, rank, {...o, more}); };
  P.pts = function (id) { return this.ways ? (this.have[id] || 0) * this.fullness(id) : 0; };          // what counts of it at this very moment
  P.pays = function (id) { return this.ways ? PAYS + (this.pts(id) / PER[id]) ** 1.5 : 1; };          // what a payoff (Shatter, Overload, Crash...) is worth: little without its stat, a lot with it. PER: the points that make it worth once its full damage. Everybody Cracks, so a Shatter without Fists is worth least; Heat fills by itself on the move, so it takes most
  P.wide = function (id) { return this.ways ? Math.min(1.4, .75 + this.pts(id) / 130) : 1; };          // and how wide it is
  P.plus = function (id, per = 50) { return 1 + this.pts(id) / per; };
  // what he pays for a lean or a trade: health once, the rest for good
  P.pay = function (c) { if (c.hp) { this.p.maxHp = Math.max(40, this.p.maxHp + c.hp); this.p.hp = Math.min(this.p.hp, this.p.maxHp); } };
  P.payAll = function () { const m = this.mul; m.heal = m.hurt = 1; for (const c of [LEAN[this.lean]?.cost, ...Object.keys(this.knack).map(k => KNACK[k].cost)]) if (c) for (const k of ['area', 'speed', 'heal', 'hurt']) if (c[k]) m[k] *= 1 + c[k]; };
  P.leanChoice = function () { const l = LEANS.slice(), out = []; while (out.length < 3) out.push(l.splice(this.rnd.int(l.length), 1)[0]); return {kind: 'lean', options: out.map(l => ({type: 'lean', id: l.id, lean: l}))}; };
  P.takeLean = function (id) { this.lean = id; this.pay(LEAN[id].cost); this.recount(); };

  P.stepWays = function (dt) {
    const p = this.p, w = this.ways, N = this.knack, any = this.have, elbow = ELBOW * (1 - (N.eyesclosed || 0) / 100); let close = 0, n = 0;
    for (const f of this.near(p.x, p.y, CROWD)) { if (f.dead || f.air > 0) continue; n++; if (dist(f.x - p.x, f.y - p.y) - f.r < elbow) close++; } this.closeBy = close;
    // Fists: the toughest foe near him gets marked, and stays it until it dies or is far off. A boss takes over
    let t = this.target; if (!(any.fists > 0)) t = null; else { if (t && (t.dead || dist(t.x - p.x, t.y - p.y) > 420)) t = null; if ((this.markK = (this.markK || 0) - dt) <= 0) { this.markK = .5; const q = !t?.boss && this.toughest(EYES); if (q && (!t || q.boss || q.maxHp > t.maxHp * 3)) t = q; } } this.target = t;
    const full = N.thinskin ? N.thinskin / 100 : HURT, go = {fists: t && dist(t.x - p.x, t.y - p.y) < IN_REACH * (1 + (N.longerarms || 0) / 100) + t.r ? 1 : 0, heat: p.moving ? 1 : 0, throw: close ? 0 : 1, weight: p.moving ? 0 : 1, grip: Math.min(1, n / (PACKED - (N.smallcrowd || 0))), spite: Math.min(1, (1 - p.hp / p.maxHp) / (1 - full))}, stay = {heat: N.warmengine, weight: N.slowtoleave};
    for (const a of ATTRS) { const v = w[a.id]; let g = go[a.id]; if (g >= 1) this.linger[a.id] = this.t + (stay[a.id] || 0); else if (stay[a.id] && this.t < this.linger[a.id]) g = v; w[a.id] = v < g ? Math.min(g, v + dt / a.fill) : Math.max(g, v - dt / a.drain); }
    this.stood = p.moving ? 0 : this.stood + dt;
    // Each stat also does something by itself, which grows with it. That is what a build looks like
    // Heat: once he is up to speed he goes shoulder first. Whoever is in his way is hit, knocked aside and Charged
    if (any.heat > 0 && p.moving && w.heat > .6) { const h = this.pts('heat'), r = (40 + Math.min(34, h * .35)) * this.mul.area, d = this.pow * .45 * this.plus('heat'), on = this.keys.has('charge'), at = {}; let n = 0;
      for (const f of this.near(p.x + Math.cos(p.face) * 26, p.y + Math.sin(p.face) * 26, r).slice()) { if (f.dead || f.air > 0 || f.held || !this.touch(f, 'ram', .6)) continue; n++; const side = Math.sin(this.aim(f) - p.face) < 0 ? -1 : 1; this.hit(f, d, {kw: 'heat'}); if (!f.dead) { this.push(f, p.face + side * .9, 300); if (on) this.addCharge(f, 2, d * .5, {at}); } }
      if (n) this.boom('ram', p.x + Math.cos(p.face) * 26, p.y + Math.sin(p.face) * 26, r, {ang: p.face, n}); }
    // Fists: a flurry on the marked foe while he is in punching range of it
    if (any.fists > 0 && t && w.fists > .3 && go.fists && !(t.air > 0) && (this.jabK -= dt) <= 0) { const n = this.pts('fists'); this.jabK = .5 / (1 + n / 80); this.boom('jab', t.x, t.y, 24 + t.r * .5, {ang: this.aim(t), x0: p.x, y0: p.y}); this.hit(t, this.pow * .7 * this.plus('fists', 40), {kw: 'fists'}); if (!t.dead && ((this.jabs = (this.jabs || 0) + 1) % 2)) this.addCrack(t, 1, this.pow * .4); }
    // Weight: the ground breaks around him while he stands still, a little wider every time
    if (any.weight > 0 && this.stood > 1 && (this.stompK -= dt) <= 0) { const n = this.pts('weight'), r = (95 + Math.min(4, this.stood - 1) * 22 + Math.min(110, n * .9)) * this.mul.area; this.stompK = 1; this.boom('stomp', p.x, p.y, r, {n: Math.floor(Math.min(4, this.stood - 1))}); const d = this.pow * .4 * this.plus('weight'); for (const f of this.near(p.x, p.y, r).slice()) if (!f.dead && !(f.air > 0)) { this.hit(f, d, {kw: 'weight'}); if (!f.dead && this.keys.has('tremor')) this.addTremor(f, d); } }
    // Grip: in a crowd he grabs whoever is nearest into the Pile
    if (any.grip > 0 && this.keys.has('pile') && w.grip > .5 && (this.grabK -= dt) <= 0) { this.grabK = 1 / (1 + this.pts('grip') / 60); const f = this.nearest(120, q => !q.pile && this.canGrab(q)); if (f) { this.boom('grab', f.x, f.y, 40); this.hit(f, this.pow * .5 * this.plus('grip'), {kw: 'grip'}); if (!f.dead) this.pileAdd([f]); } }
  };
  // how much of a foe's hit gets through to him
  P.braced = function () {
    if (!this.ways) return 1; const w = this.ways, cut = (id, most, base = .1) => this.have[id] > 0 ? Math.min(most, base + this.have[id] / 180) * w[id] : 0;
    return (this.mul.hurt || 1) * this.braced1() * (1 - cut('weight', .62, .25)) * (1 - cut('spite', .45)) * (1 - cut('grip', .5)) * (1 - cut('fists', .52, .22));
  };
  P.onMark = function () { return 1 + this.pts('fists') / 100; };          // the marked foe takes more from him
}
