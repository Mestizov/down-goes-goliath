import {BY_ID, ABILITIES, RANKS} from '../data/abilities.js';
import {KEYS, R} from '../data/keywords.js';
import {otherKey} from '../data/unleashed.js';
import {NK} from './night.js';
import {SK} from './oath.js';
import {BK} from './brawl.js';
import {len as dist} from './len.js';
// What each of Talus's thirty actually does (Nightveil's twelve are in night.js, Oathless's twelve in oath.js). K[id] may have: cast(w, ab, s) when its cooldown is up (return false to hold it),
// step(w, ab, s, dt) every tick for the lasting ones, and own(w, ab) once when it is learned.
const TAU = Math.PI * 2, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const AREA = ['r', 'len', 'w', 'orbit', 'wave'];
export const DOUBLED = new Set(['skyvault', 'flashpoint', 'overdrive', 'debris', 'breakapart']);          // One Fist: these gain nothing from going off again straight away, so they hit twice as hard

export const otherSide = ab => ab.fork === 'a' ? 'b' : 'a';

export function installKit(W) {
  const P = W.prototype;

  P.gain = function (id) {
    const def = BY_ID[id], ab = {id, def, rank: 1, fork: null, silent: false, cd: .6, st: {}, s: null, casts: 0, ult: false, with: null, born: this.t};
    this.abilities.push(ab); K[id].own?.(this, ab); this.recount(); return ab;
  };
  P.rankUp = function (ab, fork) { ab.rank++; if (this.knack.practiced) ab.quick = (ab.quick || 0) + this.knack.practiced; if (ab.rank === 3) { ab.fork = fork || 'a'; (this.flags ||= {})[ab.def[ab.fork].id] = true; } this.habit(ab); this.recount(); };
  P.habit = function (ab, n = 1) { if (this.knack.oldhabits) ab.boost = (ab.boost || 0) + n * this.knack.oldhabits / 100; };
  P.forkIs = function (ab, id) { return !ab.silent && !!ab.fork && (ab.def[ab.fork].id === id || !!ab.both && ab.def[otherSide(ab)].id === id); };
  P.bothSides = function (ab) { ab.both = true; this.recount(); };
  // everything derived from what you hold: live numbers, tags, what your kit can make and spend
  P.recount = function () {
    const b = this.body, m = this.mul;
    m.dmg = 1 + .08 * (b.might || 0); m.area = 1.15 + .06 * (b.reach || 0) /* 1.15: a little more reach all round, for the high camera */; m.tempo = (1 + .053 * (b.tempo || 0)) * this.fast; m.armor = 1.5 * (b.armor || 0); m.speed = 1 + .06 * (b.speed || 0); m.magnet = 1 + .3 * (b.magnet || 0); m.mend = .4 * (b.mend || 0);
    if (this.night) this.trades(m); this.flags = {}; for (const k of KEYS) this.res[k] = 0;
    for (const ab of this.abilities) if (!ab.silent) { if (this.kinds) this.res[ab.def.home]++; if (ab.fork) this.flags[ab.def[ab.fork].id] = true; if (ab.both) this.flags[ab.def[otherSide(ab)].id] = true; }
    if (this.ways) this.payAll(); this.derive(); this.countAttrs();
    if (this.gear) this.gearMul(m); m.dmg *= this.knackDmg(); const low = this.knack.underdog && this.lowest(), top = this.knack.practice && this.highest(); this.known = this.knack.knownfor && this.famous();
    if (!this.keys.has('force')) this.force = 0;
    for (const ab of this.abilities) { ab.scale = this.scaleOf(ab.def, ab.fork, ab.ult && ab.with); ab.grown = this.growth(ab.scale); ab.s = this.numbers(ab.def, ab.rank, true, ab.ult, (ab.boost || 0) + (ab === low ? this.knack.underdog / 100 : 0) + (ab === top ? this.knack.practice / 100 : 0), {grown: ab.grown}); if (ab.twice && DOUBLED.has(ab.id)) ab.s.dmg *= 2; if (this.ways) this.personal(ab, ab.s); }
  };
  P.numbers = function (def, rank, live, ult, boost = 0, o = {}) {          // boost: extra damage from the rarity of its cards · o.grown: how far his powers take it (attrs.js; not given: as the ability is without a side or a form, all counted), o.bare: without them
    const s = {...def.base}, add = l => { for (const [k, v] of Object.entries(l)) s[k] = typeof v === 'string' ? s[k] + +v : s[k] * v; };
    for (const n of [2, 4, 5]) if (rank >= n) add(def['r' + n][1]); if (ult) add(def.ult.set);
    if (live && this.street) { const S = this.street, up = (rank - 1) / 4; if (s.dmg) s.dmg *= S.weak + (1 - S.weak) * up; if (s.cd) s.cd /= S.slow + (1 - S.slow) * up; }
    if (live) { const g = o.bare ? 1 : o.grown || (def.scale ? this.growth(def.scale, this.have) : 1); if (s.dmg) s.dmg *= this.mul.dmg * (1 + boost) * g; if (s.boost) s.boost *= (1 + boost) * g; /* Blackout: what it does is how hard its Detonations hit */ for (const k of AREA) if (s[k]) s[k] *= this.mul.area; }
    return s;
  };

  // ── eyes
  P.nearest = function (r, ok) { const p = this.p; let best = null, bd = 1e12; for (const f of this.near(p.x, p.y, r)) { if (ok && !ok(f)) continue; const d = (f.x - p.x) ** 2 + (f.y - p.y) ** 2 - (f.r * f.r); if (d < bd) { bd = d; best = f; } } return best; };
  P.toughest = function (r, not) { const p = this.p; let best = null, bh = 0; for (const f of this.near(p.x, p.y, r)) { if (not && not.has(f.id)) continue; const h = f.hp * (f.air > 0 ? .5 : 1); if (h > bh) { bh = h; best = f; } } return best; };
  P.thickest = function (r, rad, not) {
    const p = this.p, all = this.near(p.x, p.y, r).slice(); if (!all.length) return null; let best = null, bn = 0; const tries = Math.min(14, all.length), tmp = [];
    for (let i = 0; i < tries; i++) { const f = all[(this.rnd() * all.length) | 0]; if (not && not.some(q => (q.x - f.x) ** 2 + (q.y - f.y) ** 2 < rad * rad * 1.6)) continue; const n = this.grid.circle(f.x, f.y, rad, tmp).length + (f.boss ? 4 : 0); if (n > bn) { bn = n; best = {x: f.x, y: f.y, n}; } } return best;
  };
  P.busiest = function (len, w) { const p = this.p; let best = null, bn = 0; const a0 = this.rnd() * TAU, tmp = []; for (let i = 0; i < 14; i++) { const a = a0 + i / 14 * TAU, l = this.grid.line(p.x, p.y, a, len, w, tmp); let n = 0; for (const f of l) n += f.boss ? 5 : 1; if (n > bn) { bn = n; best = a; } } return best; };
  P.aim = function (f) { return Math.atan2(f.y - this.p.y, f.x - this.p.x); };
  P.inView = function (f) { return Math.abs(f.x - this.p.x) < this.vw * .52 && Math.abs(f.y - this.p.y) < this.vh * .55; };
  P.act = function (name, ang, dur = .3, force) { const p = this.p; if (!force && p.anim && p.anim.pri && this.t < p.anim.t + p.anim.dur) return; p.anim = {name, ang, t: this.t, dur, pri: !!force, ...this.whose()}; if (ang !== undefined && Math.abs(Math.cos(ang)) > .25) p.look = Math.cos(ang) > 0 ? 1 : -1; p.lookT = this.t + dur; };

  // ── hands
  // one attack that reaches different foes at different times: a ring rolling out, an arm coming round. `when(f)` is how long it takes to get there
  P.spread = function (ab, list, dmg, o, when) {
    const A = this.aug, t = o.t || this.T[ab.id]; let l = list.filter(f => !f.dead), k = t.k || 1; if (!l.length) return 0; if (t.tunnel) { l = [this.toughestOf(l)]; k *= R.tunnel; } if (t.melee) for (const f of this.arms1() || []) if (!f.dead && !l.includes(f)) l.push(f);
    const at = {}, x = this.p.x, y = this.p.y, deal = f => (typeof dmg === 'function' ? dmg(f) : dmg) * k; o = {...o}; if (t.melee) { this.swung(o); this.addForce(R.forceMelee * (1 + (this.knack.longfuse || 0) / 100)); }
    for (const f of l) this.later(when(f), () => { if (!f.dead) this.blow([f], deal(f), {src: ab.id, ...o, at, part: true, tuned: true}); });
    if (t.melee && A.onetwo && l.length === 1 && !o.rep) { const f = l[0]; this.later(when(f) + .09, () => { if (f.dead) return; this.fire('onetwo'); this.blow([f], deal(f), {src: ab.id, ...o, rep: true, part: true, tuned: true, lift: false}); }); }
    if (t.cleave && A.packedhouse && l.length >= 5 && !o.rep && !(this.packT > this.t)) { this.packT = this.t + 1; this.fire('packedhouse'); this.later(.4, () => { this.boom('slam', x, y, 120, {small: true}); this.spread(ab, l, dmg, {...o, rep: true}, when); }); } return l.length;
  };
  // Blunt Instrument: what he would have thrown stays in his hand, and goes round
  P.swing = function (ab, dmg, o = {}) { const p = this.p, r = 135 * this.mul.area; this.fire('blunt'); this.boom('wheel', p.x, p.y, r); this.act('hammer', undefined, .3); this.strikeLamps(p.x, p.y, r); return this.blow(() => this.near(p.x, p.y, r), dmg * R.blunt, {src: ab.id, push: 90, ...o}); };
  // Throw the Street: a punch that is a slab now. fn(foe) is what the punch would have done
  P.slab = function (ab, f, fn, dx = 0) { const p = this.p; this.fire('throwstreet'); this.shoot({x: p.x + dx, y: p.y, ang: Math.atan2(f.y - p.y, f.x - p.x - dx), speed: 520, life: .9, r: 16 * this.mul.area, pierce: 1, src: ab.id, kind: 'slab', on: q => fn(q)}); };
  // something thrown in an arc that lands on a spot. Ricochet makes it bounce to one more
  P.lob = function (x, y, r, fn, t = .28, show = true) {
    const mail = this.fifth(this.cur?.id), hit = (x, y) => { const was = this.mailed; this.mailed = mail; fn(x, y, mail ? 1.5 : 1); this.mailed = was; }; if (mail) r *= 1.5;          // Something Heavier: a thing he lobs is a Projectile as well
    const again = .3 / this.fast; t /= this.fast; if (show) this.boom('fall', x, y, r, {t}); this.later(t, () => { hit(x, y); const q = this.aug.ricochet && this.nearestFrom({x, y}, 360, q => dist(q.x - x, q.y - y) > r * .8); if (!q) return this.drop1(x, y); this.fire('ricochet'); const x2 = q.x, y2 = q.y; this.boom('fall', x2, y2, r, {t: again}); this.later(again, () => { hit(x2, y2); this.drop1(x2, y2); }); });
  };
  // anything but a boss, and nobody already in the air or in his hands
  P.canGrab = function (f) { return !f.dead && !f.boss && !f.final && !f.held && !f.balled && !f.fixed && !f.wall && !(f.air > 0); };
  P.drag = function (f, x, y, time, stop) { this.pull(f, x, y, time, stop); if (this.has('rough') && f.pile && !(f.barbT > this.t)) { f.barbT = this.t + .5; this.addCrack(f, 2, this.sOf('clothesline').dmg, {src: 'clothesline'}); } };
  P.sOf = function (id) { return this.abilities.find(a => a.id === id)?.s || BY_ID[id].base; };
  P.boom = function (kind, x, y, r, o = {}) { if (this.view) this.fx.push({k: kind, x, y, r, ...this.whose(), ...o}); };
  // who is doing it, for the drawing alone: which ability, how far along (rank 1 to 5, the side chosen at 3, Unleashed). Read by src/view/anime.js
  P.whose = function () { const c = this.cur; return c ? {src: c.id, rk: c.rank, fk: c.fork, ult: !!c.ult} : {ult: false}; };
  // what an ability does outside its own turn (when he is hit, when he lands) is still its own doing
  P.as = function (ab, fn) { const was = this.cur; this.cur = ab; fn(); this.cur = was; };
  P.spinning = function () { const a = this.abilities.find(a => a.id === 'flywheel' && !a.silent); return !!a && (a.st.on > 0 || a.st.door > 0); };
  P.arms1 = function () { const a = this.abilities.find(a => a.id === 'headlock' && !a.silent); return a?.st.arms?.length ? a.st.arms : null; };
  P.stepKit = function (dt) {
    const fast = this.mul.tempo * (this.oath ? this.hands() : this.ways ? this.haste1() : 1), again = this.knack.onemore;
    for (const ab of this.abilities) {
      if (ab.silent) continue; const k = K[ab.id], s = ab.s; this.cur = ab;
      if (this.night) { this.nightKit(ab, k, s, dt, fast); continue; }
      k.step?.(this, ab, s, dt);
      if (!k.cast) continue;
      if (ab.more && !(ab.st.on > 0) && ab.cd > .25) { ab.more = false; ab.free = true; ab.cd = .25; }          // And Another One: it goes off once more, and that one does not count
      if (ab.cd > 0) { ab.cd -= dt * fast; if (ab.cd > 0) continue; }
      ab.idle = k.cast(this, ab, s) === false; if (ab.idle) { ab.cd = .08; continue; }          // ready, but nobody in reach
      if (ab.free) ab.free = false; else { ab.casts++; if (again && ab.casts % again === 0) ab.more = true; } if (this.ways) this.usedT(ab); ab.cd = s.cd || 1;
      if (ab.twice && !DOUBLED.has(ab.id)) this.later(.2, () => { if (k.cast(this, ab, ab.s) !== false && this.ways) this.went(ab); });          // the second time is a use too, if there was one
    }
    this.cur = null; if (this.p.air > 0) { this.p.air -= dt; if (this.p.air <= 0) { this.p.air = 0; this.p.inv = Math.max(this.p.inv, .15); this.onLand?.(); } }
  };
}

const src = id => ({src: id});
export const K = {
  // ═════════ CRACK
  piledriver: {cast(w, ab, s) {
    const p = w.p, T = w.T.piledriver, reach = T.proj ? s.r * 2.3 : s.r, f = w.nearest(reach); if (!f) return false;
    const a = w.aim(f), turn = ab.st.n = ((ab.st.n ?? -1) + 1) % 3, third = turn === 2, n = ab.ult ? 2 : turn, by = ab.ult && otherKey(ab.id, ab.with), breaker = w.forkIs(ab, 'breaker'), o = {src: ab.id, push: 70, cracks: s.cracks + (breaker ? 1 : 0), charges: by === 'charge' ? 2 : 0, tremors: by === 'tremor', pile: by === 'pile'};
    const hurt = s.dmg * (T.street && T.proj ? R.street : 1), land = (g, big) => {
      const ang = w.aim(g), x = g.x, y = g.y; if (!big) { w.boom('jab', x, y - g.z, 24 + g.r * .5, {ang, x0: p.x, y0: p.y}); w.blow([g], hurt, {...o, ang}); w.strikeLamps(x, y, 40); return; }
      const d = hurt * s.hammer; if (breaker) { w.boom('jab', x, y - g.z, 40 + g.r * .5, {ang, x0: p.x, y0: p.y}); w.blow([g], d, {...o, ang}); } else { w.boom('slam', x, y, s.wave, {small: true}); w.blow(() => { const l = w.near(x, y, s.wave).slice(); if (!l.includes(g)) l.push(g); return l; }, d, {...o, ang, push: 130}); }
      if (third && w.forkIs(ab, 'longfault')) { const L = s.wave * 3.1; w.boom('line', x, y, L, {ang, w: s.wave * .62}); w.blow(() => w.grid.line(x, y, ang, L, s.wave * .62, []).filter(q => q !== g), d * .75, {...o, ang}); } if (by === 'force') w.addForce(4); if (by === 'launch' && !g.dead) w.launch(g, {src: ab.id, dmg: d, ang, throw: 80}); w.strikeLamps(x, y, s.wave);
    };
    const go = (g, big) => { if (T.street && T.proj) w.slab(ab, g, q => land(q, big)); else land(g, big); }, big = n === 2;
    go(f, big); w.act(big ? 'hammer' : n ? 'right' : 'left', a, big ? .45 : .3); if (third && ab.rank >= 5) w.later(.2, () => { const g = f.dead ? w.nearest(reach) : f; if (g) go(g, true); });
    if (s.back) { const g = w.nearest(reach, q => Math.cos(w.aim(q) - a) < 0); if (g) w.later(.1, () => { if (!g.dead) go(g, big); }); }
  }},
  crater: {cast(w, ab, s) {
    const p = w.p, T = w.T.crater, r = s.r; let x = p.x, y = p.y;
    if (T.proj) { const c = w.thickest(340, r); if (!c) return false; x = c.x; y = c.y; } else if (!w.near(p.x, p.y, r * .8).length) return false;
    w.act('hammer', undefined, .55, true);
    const land = (x, y, big = 1) => {
      const blow = (mul, wide) => { const R1 = r * wide * big; w.boom('slam', x, y, R1); w.blow(() => w.near(x, y, R1), s.dmg * mul, {src: 'crater', cracks: s.cracks, airMul: 2, launch: ab.ult ? f => ({dmg: s.dmg * mul * .5, ang: Math.atan2(f.y - y, f.x - x), throw: 90}) : null}); w.strikeLamps(x, y, R1); };
      blow(1, 1); if (w.forkIs(ab, 'aftershock')) w.later(.6, () => blow(.6, 1.3));
      if (ab.rank >= 5) w.zone({x, y, r, life: 3, every: .5, kind: 'pit', c: 0, tick(z) { const at = {}; for (const f of w.near(x, y, r).slice()) { f.slow = Math.min(f.slow, .55); f.slowT = .6; if (z.c % 2 === 0) w.addCrack(f, 1, s.dmg * .25, {src: 'crater', at}); } z.c++; }});
    };
    if (T.proj) { if (T.street) w.fire('throwstreet'); w.lob(x, y, r, land); } else land(x, y);
  }},
  faultline: {cast(w, ab, s) {
    const p = w.p, a = w.busiest(s.len, s.w); if (a === null) return false; w.act('fault', a, .6, true); const seen = new Set(), x = p.x, y = p.y;
    const run = ang => {
      const find = () => w.grid.line(x, y, ang, s.len, s.w, []).filter(f => !ab.ult || !seen.has(f.id)), list = find(), split = w.forkIs(ab, 'branching') ? list.filter(f => f.crack > 0).slice(0, ab.ult ? 2 : 6).map(f => [f.x, f.y]) : [];
      w.boom('line', x, y, s.len, {ang, w: s.w, fault: true}); w.blow(find, s.dmg, {src: ab.id, cracks: s.cracks, stun: s.stun, tremors: ab.ult}); for (const f of list) seen.add(f.id);
      for (const [fx, fy] of split) for (const q of [-1, 1]) { const b = ang + q * 1.15; w.boom('line', fx, fy, 150, {ang: b, w: s.w * .7, fault: true}); w.blow(() => w.grid.line(fx, fy, b, 150, s.w * .7, []), s.dmg * .6, {src: ab.id, cracks: s.cracks}); }
      if (w.forkIs(ab, 'openground')) w.zone({x, y, ang, len: s.len, w: s.w, life: 3.5, every: .5, kind: 'grave', tick() { const l = w.grid.line(x, y, ang, s.len, s.w, []); for (const f of l) { f.slow = Math.min(f.slow, .5); f.slowT = .6; } w.blow(l, s.dmg * .28, src(ab.id)); }});
      for (let k = 0; k < 5; k++) w.strikeLamps(x + Math.cos(ang) * s.len * k / 5, y + Math.sin(ang) * s.len * k / 5, s.w);
    };
    if (ab.ult) for (let i = 0; i < 6; i++) run(a + i * TAU / 6); else { run(a); if (ab.rank >= 5) run(a + Math.PI); }
  }},
  rubble: {cast(w, ab, s) {
    const p = w.p, big = w.forkIs(ab, 'boulder'), hold = w.T.rubble.melee, f0 = w.nearest(hold ? 130 : 420); if (!f0) return false; const sn = s.n - (ab.ult ? 4 : 0), n = big ? ab.ult ? 3 : 1 : s.n, a0 = w.aim(f0), seen = new Set(), shrapnel = w.forkIs(ab, 'shrapnel');
    // a slab breaks what was already Cracked; the rest get their first
    const slab = d => ({src: ab.id, pile: ab.ult, on(q, was) { if (was.crack && !big) { const x = q.x, y = q.y; if (w.shatter(q, {died: q.dead}) && shrapnel) for (let i = 0; i < 4; i++) w.shoot({x, y, ang: w.rnd() * TAU, speed: 340, life: .6, r: 12, dmg: d * .45, pierce: 2, src: ab.id, kind: 'shard', cracks: 1, ready: true, own: q.id, t: w.tag('proj', 'phys')}); } else w.addCrack(q, big && ab.ult ? 2 : 1, d, src(ab.id)); }});
    if (hold) { w.swing(ab, s.dmg * (big ? 1.6 : 1) * (1 + .3 * (n - 1)), slab(s.dmg)); return; } w.act('right', a0, .42);
    for (let i = 0; i < n; i++) {
      const f = i ? (w.nearest(420, q => !seen.has(q.id) && q.crack > 0) || w.nearest(420, q => !seen.has(q.id)) || f0) : (w.nearest(420, q => q.crack > 0) || f0); seen.add(f.id); const a = ab.ult ? a0 + (i - (n - 1) / 2) * (big ? .5 : .19) : w.aim(f) + (i && f === f0 ? (i % 2 ? .22 : -.22) * Math.ceil(i / 2) : 0);
      const d = big ? s.dmg * 1.3 * (1 + .25 * (sn - 1)) : s.dmg, o = slab(d), hit = (q, h) => w.blow([q], d, {...o, at: h.at, ang: Math.atan2(h.vy, h.vx) + (big ? .8 : 0), push: 130});
      if (big) w.shoot({x: p.x, y: p.y, ang: a, speed: 165, life: 3.4, r: (30 + 6 * sn) * (ab.ult ? 1.35 : 1) * w.mul.area, pierce: 999, src: ab.id, kind: 'boulder', dmg: d, on: hit}); else w.shoot({x: p.x, y: p.y, ang: a, speed: s.speed, life: 1.8, r: (ab.ult ? 34 : 22) * w.mul.area, pierce: s.pierce, src: ab.id, kind: 'slab', big: ab.ult, dmg: d, on: hit});
    }
  }},
  beatdown: {
    own(w, ab) { w.shatterHooks.push((f, by) => { if (by !== ab.id || !(ab.st.left >= 0)) return; if (ab.ult) w.addForce(4); if (w.forkIs(ab, 'staydown')) ab.st.hard = Math.min((ab.st.hard || 1) * 1.15, 2.02); if (w.forkIs(ab, 'whosnext') && ab.st.total < 20 && ab.st.total > 0) { ab.st.left += 2; ab.st.f = w.toughest(ab.s.range, new Set([f.id])) || f; } }); },
    cast(w, ab, s) { const old = ab.fork && ab.st.f, stay = old && !old.dead && !old.held && dist(old.x - w.p.x, old.y - w.p.y) < s.range + old.r, f = stay ? old : w.toughest(s.range); if (!f) return false; ab.st.f = f; const more = ab.st.more || 0; ab.st.more = 0; if (more) w.fire('notfinished'); ab.st.left = Math.min(60, s.blows + more + (ab.st.left > 0 ? ab.st.left : 0));          // punches he still owed when it goes off again are not lost, up to 12 seconds of them
      ab.st.k = 0; if (!stay) ab.st.hard = 1; ab.st.total = 0; },
    step(w, ab, s, dt) {
      const st = ab.st; if (!st.left) return; st.k -= dt; if (st.k > 0) return; st.k += .2;
      if (!st.f || st.f.dead) { st.f = w.toughest(s.range); st.hard = 1; if (!st.f) { st.left = 0; return; } }
      const f = st.f, a = w.aim(f), d = s.dmg * (st.hard || 1); st.left--; st.total++; w.act(st.left % 2 ? 'left' : 'right', a, .19);
      const punch = K.beatdown.punch(w, ab, d); if (w.T.beatdown.proj) w.slab(ab, f, punch, st.left % 2 ? 12 : -12); else punch(f);
    },
    punch(w, ab, d = ab.s.dmg) { return f => { const x = f.x, y = f.y; w.boom('jab', x, y - f.z, 26 + f.r * .5, {ang: w.aim(f), x0: w.p.x, y0: w.p.y}); w.blow([f], d, {src: ab.id, cracks: 1}); if (w.aug.lookatme) { w.fired1('lookatme'); for (const q of w.near(x, y, 130)) if (q !== f && !q.boss) q.stunT = Math.max(q.stunT, .3); } if (ab.ult) { const r = 88 * w.mul.area; w.boom('slam', x, y, r, {small: true}); w.blow(() => w.near(x, y, r).filter(q => q !== f).slice(0, 16), d * .6, {src: ab.id, cracks: 1}); } }; }},

  // ═════════ CHARGE
  overdrive: {
    cast(w, ab, s) { if (!w.nearest(w.T.overdrive.melee ? 150 : 320)) return false; ab.st.on = s.dur; ab.st.extra = 0; ab.st.k = 0; w.act('roar', undefined, .4, true); w.boom('ignite', w.p.x, w.p.y, 70); ab.cd = 0; },
    own(w, ab) { w.killHooks.push(() => { if (ab.st.on > 0 && w.forkIs(ab, 'redline') && ab.st.extra < 5) { ab.st.on += .1; ab.st.extra += .1; } }); },
    step(w, ab, s, dt) {
      const st = ab.st, blast = () => { w.boom('ignite', w.p.x, w.p.y, 260); for (const f of w.near(w.p.x, w.p.y, 270 * w.mul.area).slice()) if (f.charge) w.overload(f, {mul: 1.25}); }; if (ab.ult) { st.on = 1 + dt; st.extra = Math.max(0, (st.extra || 0) - dt * .8); if ((st.beat = (st.beat || 0) + dt) > 4.5) { st.beat = 0; if (w.forkIs(ab, 'backdraft')) blast(); } } w.odOn = st.on > 0 ? st.on : 0; if (!(st.on > 0)) return; st.on -= dt; ab.cd = Math.max(ab.cd, .1); st.k = (st.k || 0) - dt;
      const o = {src: ab.id, charges: 1, tremors: ab.ult};
      if (st.k <= 0) { st.k += s.rate / (ab.ult && w.forkIs(ab, 'redline') ? 1 + st.extra * .2 : 1); const hold = w.T.overdrive.melee, f = w.nearest(hold ? 150 : s.range); if (f) { const p = w.p, a = w.aim(f); if (hold) w.swing(ab, s.dmg * (1 + .4 * (s.waves - 1)), o); else for (let i = 0; i < s.waves; i++) w.shoot({x: p.x, y: p.y, ang: a + (i - (s.waves - 1) / 2) * .3, speed: 330, life: s.range / 330, r: s.w * .5 * w.mul.area, pierce: 99, src: ab.id, kind: 'flame', dmg: s.dmg, on(q, h) { w.blow([q], h.dmg, {...o, at: h.at}); }}); st.side = !st.side; w.act(st.side ? 'left' : 'right', a, .3); } }
      if (st.on <= 0) { st.on = 0; w.odOn = 0; ab.cd = s.cd; if (w.forkIs(ab, 'backdraft')) blast(); }
    }},
  liveground: {
    own(w, ab) { ab.st.blow = (z, mul) => w.later(.03, () => { const r = 96 * w.mul.area; w.boom('boom', z.x, z.y, r, {n: mul}); w.blow(() => w.near(z.x, z.y, r), ab.s.dmg * mul, src(ab.id)); });
      w.crashHooks.push((x, y) => { if (!w.forkIs(ab, 'powderkeg')) return; for (const z of w.zones) if (z.kind === 'live' && !z.gone && (z.x - x) ** 2 + (z.y - y) ** 2 < (z.r + 12) ** 2) { if (ab.ult) { if (w.t < (z.hot || 0)) continue; z.hot = w.t + 1; ab.st.blow(z, 5); break; } z.gone = true; ab.st.blow(z, 8); break; } }); },
    cast(w, ab, s) {
      const at = []; for (let i = 0; i < s.n; i++) { const c = w.thickest(330, s.r, at); if (c) at.push(c); } if (!at.length) return false; w.act('hammer', w.aim(at[0]), .45);
      for (const c of at) { w.boom('live', c.x, c.y, s.r); w.zone({x: c.x, y: c.y, r: s.r, life: s.life * (w.forkIs(ab, 'slowburn') ? 2 : 1), every: .5, k: .02, kind: 'live', end: z => { if (!z.gone && w.forkIs(ab, 'powderkeg')) ab.st.blow(z, 5); },
        move: ab.rank >= 5 ? (z, dt) => { let g = null, bd = 260 ** 2; for (const f of w.near(z.x, z.y, 260)) { const d = (f.x - z.x) ** 2 + (f.y - z.y) ** 2; if (d < bd) { bd = d; g = f; } } if (g && bd > 100) { const d = Math.sqrt(bd); const v = 70 * w.fast * dt; z.x += (g.x - z.x) / d * v; z.y += (g.y - z.y) / d * v; } } : null,
        tick(z) { const down = () => w.near(z.x, z.y, z.r).filter(f => !(f.air > 0)); if (ab.ult && (z.n = (z.n || 0) + 1) % 2 === 0) { w.boom('upheave', z.x, z.y, z.r, {hot: true}); w.blow(down, s.dmg * 1.5, {src: ab.id, charges: 1, launch: f => ({dmg: s.dmg * 2, ang: Math.atan2(f.y - z.y, f.x - z.x), throw: 40})}); return; } w.blow(down().filter(f => w.touch(f, 'live', .4)), s.dmg, {src: ab.id, charges: 1}); }}); }
    }},
  roar: {cast(w, ab, s) {
    const f = w.nearest(s.r * .9); if (!f) return false; const a = w.aim(f), go = () => { ab.st.n = (ab.st.n || 0) + 1; const p = w.p, x = p.x, y = p.y, full = w.forkIs(ab, 'fulllungs') && (ab.st.n % 3 === 0 || w.force >= 50), arc = full ? TAU : s.arc, find = () => w.grid.cone(x, y, a, s.r, arc, []);
      w.boom('roar', x, y, s.r, {ang: a, arc}); const hot = ab.ult ? find().filter(f => f.charge >= 6) : []; w.blow(find, s.dmg, {src: ab.id, charges: s.charges, push: 70}); for (const f of hot) w.later(dist(f.x - x, f.y - y) / 1600, () => { if (!f.dead) w.overload(f); }); w.strikeLamps(x + Math.cos(a) * 80, y + Math.sin(a) * 80, 90); };
    w.act('roar', a, .6, true); go(); if (ab.rank >= 5) w.later(.45, go);
  }},
  flashpoint: {cast(w, ab, s) {
    const p = w.p, l = w.near(p.x, p.y, s.r); if (!l.length) return false; let burning = 0; for (const f of l) if (f.charge >= 3) burning++; if (burning < 3 && (ab.st.wait = (ab.st.wait || 0) + 1) < 14) return false; ab.st.wait = 0; w.act('hammer', undefined, .5, true);
    const flash = wide => { const r = s.r * wide, x = p.x, y = p.y, by = {src: ab.id, at: {}}; let i = 0; w.boom('ignite', x, y, r); w.blow(() => w.near(x, y, r), s.dmg, {src: ab.id, on(f, was) {
      if (!was.burn) { w.addCharge(f, 2, s.dmg, src(ab.id)); return; } if (f.dead) return; w.later((i++ % 12) * .018, () => { const n = w.overload(f, {mul: (ab.rank >= 5 ? 1.5 : 1) * (ab.twice ? 2 : 1), keep: w.forkIs(ab, 'wildfire') ? .5 : 0}); if (!n || f.dead) return; if (w.forkIs(ab, 'crucible')) w.addCrack(f, Math.floor(n / 2), s.dmg * 1.5, by); if (ab.ult) w.addCrack(f, 2, s.dmg * 1.5, by); });
    }}); w.strikeLamps(x, y, r); };
    flash(1); if (ab.ult) { w.later(.5, () => flash(1.3)); w.later(1.05, () => flash(1.6)); }
  }},
  debris: {
    cast(w, ab, s) { if (!w.nearest(220)) return false; ab.st.on = s.dur; ab.st.fly = 0; ab.cd = 0; w.act('hammer', undefined, .4); },
    own(w, ab) { ab.st.fling = () => { if (!w.forkIs(ab, 'letfly')) return; const p = w.p, n = ab.s.n, t = w.tag('proj', 'phys'); for (let i = 0; i < n; i++) { const a = ab.st.a + i / n * TAU; w.shoot({x: p.x + Math.cos(a) * ab.s.orbit, y: p.y + Math.sin(a) * ab.s.orbit, ang: a, speed: 300, life: 1.15, r: 22, pierce: 5, src: ab.id, kind: 'chunk', t, dmg: ab.s.dmg * 2, on(q, h) { w.blow([q], h.dmg, {src: ab.id, t, at: h.at, on(f, was) { if (f.dead) return; if (was.burn) w.overload(f); else w.addCharge(f, 3, h.dmg, src(ab.id)); }}); }}); } }; w.burstHooks.push(() => { if (ab.st.on > 0) ab.st.fling(); }); },
    step(w, ab, s, dt) {
      const p = w.p, st = ab.st; if (!(st.on > 0)) return; if (ab.rank < 5) st.on -= dt; ab.cd = Math.max(ab.cd, .1); st.a = (st.a || 0) + s.spin * w.mul.tempo * dt; const outer = w.forkIs(ab, 'outerring'); if (st.plus) st.plus = st.plus.filter(t => t > w.t); const n = s.n + (st.plus?.length || 0), run = w.aug.centrifuge ? st.run = Math.max(0, Math.min(1, (st.run || 0) + (p.moving ? dt / 4 : -dt / 2))) : 0; if (st.plus?.length) st.on = Math.max(st.on, .2); if (run) { st.a += s.spin * w.mul.tempo * dt * run; w.fired1('centrifuge'); } st.n = n; st.outer = outer; if (w.forkIs(ab, 'letfly') && (st.fly = (st.fly || 0) + dt) >= Math.min(4, s.dur) - .02) { st.fly = 0; st.fling(); } if (st.on <= 0) { st.on = 0; ab.cd = s.cd; return; }
      for (let ring = 0; ring < (outer ? 2 : 1); ring++) for (let i = 0; i < n; i++) { const a = (ring ? -st.a * .8 : st.a) + i / n * TAU, o = s.orbit * (ring ? 1.6 : 1), x = p.x + Math.cos(a) * o, y = p.y + Math.sin(a) * o, l = w.near(x, y, s.r).filter(f => !(f.air > 0) && w.touch(f, 'debris' + ring, (ab.ult ? .6 : .85) / (1 + run))); if (l.length && w.aug.looseorbit && (st.hits = (st.hits || 0) + l.length) >= 8) { st.hits -= 8; const g = w.toughest(460); if (g) { w.fire('looseorbit'); const h = w.shoot({x, y, ang: Math.atan2(g.y - y, g.x - x), speed: 480, life: 1.2, r: 22, pierce: 1, src: ab.id, kind: 'chunk', dmg: s.dmg * 4, t: w.tag('proj', 'phys')}); for (const f of l) if (f !== g) h.seen.add(f.id); } } if (l.length) w.blow(l, s.dmg, {src: ab.id, pile: ab.ult, ang: a, push: 50, on(f, was) { if (f.dead) return; if (was.burn && f.charge >= 6) w.overload(f); else w.addCharge(f, w.aug.centrifuge ? 4 : 2, s.dmg, src(ab.id)); }}); }
    }},

  // ═════════ LAUNCH
  thunderclap: {cast(w, ab, s) {
    const f0 = w.nearest(s.r * .85); if (!f0) return false; const p = w.p, imp = w.forkIs(ab, 'implosion'), clap = a0 => { w.act('clap', a0, .5, true);
    for (const a of w.forkIs(ab, 'backblast') ? [a0, a0 + Math.PI] : [a0]) {
      const x = p.x, y = p.y, cx = x + Math.cos(a) * 95, cy = y + Math.sin(a) * 95; w.boom('clap', x, y, s.r, {ang: a, arc: s.arc, imp});
      w.blow(() => w.grid.cone(x, y, a, s.r * (imp ? 1.25 : 1), s.arc, []), s.dmg, {src: ab.id, launch: f => ({dmg: s.dmg, ang: imp ? Math.atan2(cy - f.y, cx - f.x) : w.aim(f), throw: imp ? dist(cx - f.x, cy - f.y) : s.throw, hard: ab.rank >= 5 ? 1.75 : 1})});          // with the flat part of a Crash on top, 60% harder
      w.strikeLamps(cx, cy, 90);
    } if (ab.ult) w.addForce(4); };
    const a = w.aim(f0); clap(a); if (ab.ult) { w.later(.28, () => clap(a + 2.094)); w.later(.56, () => clap(a - 2.094)); }
  }},
  skyvault: {cast(w, ab, s) {                    // straight up, straight down: you keep steering, at your own pace
    const p = w.p; if (p.air > 0 || w.near(p.x, p.y, s.r * .85).length < 2) return false; ab.st.again = 0; ab.st.sped = 0;
    const throwUp = (mul, r, time) => { const x = p.x, y = p.y; w.blow(() => w.near(x, y, r), s.dmg * mul, {src: ab.id, launch: f => ({dmg: s.dmg * mul, ang: w.aim(f), throw: 60, time})}); w.strikeLamps(x, y, r); };
    const up = () => { p.air = p.airT = s.air; w.act('leap', undefined, s.air, true); w.boom('leap', p.x, p.y, 40); if (ab.rank >= 5) { w.boom('slam', p.x, p.y, s.r * .8, {small: true}); throwUp(.6, s.r, s.air + .1); }
      w.onLand = () => w.as(ab, () => { w.onLand = null; w.act('land', undefined, .25, true); const n = w.near(p.x, p.y, s.r).length, x = p.x, y = p.y, r = s.r, flop = 1 + (ab.st.flop || 0); if (w.aug.bellyflop) { ab.st.flop = n >= 5 ? Math.min(1, (ab.st.flop || 0) + .2) : 0; if (n >= 5) w.fire('bellyflop'); }
        w.boom('slam', x, y, r); throwUp(flop, r); if (w.forkIs(ab, 'spike')) w.later(.2, () => { for (const f of w.near(p.x, p.y, r * 1.9).slice()) if (w.isUp(f)) w.crash(f, 2); });
        if (ab.ult) { const R1 = r * 2.1; w.later(.12, () => { w.boom('ring', x, y, R1, {kw: 'tremor', big: true}); w.spread(ab, w.near(x, y, R1).slice(), s.dmg * .3, {tremors: true}, f => dist(f.x - x, f.y - y) / 620); }); }
        if (w.forkIs(ab, 'again') && n >= 5 && ab.st.again < 2) { ab.st.again++; w.later(.06, up); } }); };
    up();
  }},
  skyhook: {cast(w, ab, s) {
    const jug = w.forkIs(ab, 'juggle'), bowl = w.forkIs(ab, 'bowling'), seen = new Set(); let n = 0;
    for (let i = 0; i < s.n; i++) {
      const f = (jug && w.nearest(s.range * 1.5, q => w.isUp(q) && !seen.has(q.id))) || w.nearest(s.range, q => !seen.has(q.id) && (jug || !(q.air > 0))); if (!f) break; seen.add(f.id); n++; const up = w.isUp(f), a = w.aim(f), d = s.dmg * (jug && up ? 2 : 1), throwIt = (f, d) => ({dmg: d, ang: a, throw: bowl ? 290 : 46, time: bowl ? .7 : 1, wide: 1.5, bowl: bowl ? .8 : 0});
      if (n === 1) w.act('right', a, .42); w.boom('hook', f.x, f.y - f.z, 40, {ang: a}); const x = f.x, y = f.y; w.blow([f], d, {src: ab.id, launch: f => throwIt(f, d)});
      if (ab.ult) { const r = 104 * w.mul.area, crew = w.near(x, y, r).filter(q => q !== f && !q.dead && !q.held && !(q.air > 0)).slice(0, 11); w.boom('upheave', x, y, r); for (const q of crew) seen.add(q.id); w.blow(crew, d * .6, {src: ab.id, rep: true, launch: () => ({dmg: d * .6, ang: a, throw: bowl ? 290 : 46, time: bowl ? .7 : 1, wide: 1.2, bowl: bowl ? .8 : 0, mirror: true})}); w.later(.05, () => w.pileAdd([f, ...crew], {src: ab.id})); }
      if (jug && !up) w.later(.45, () => { if (f.dead || !w.isUp(f)) return; w.boom('hook', f.x, f.y - f.z, 40, {ang: a}); w.blow([f], s.dmg * 2, {src: ab.id, launch: f => throwIt(f, s.dmg * 2)}); });
    }
    if (!n) return false;
  }},
  upheaval: {cast(w, ab, s) {
    const seen = w.foes.filter(f => !f.dead && !(f.air > 0) && !f.held && w.inView(f)); if (!seen.length) return false; w.act('hammer', undefined, .45); let left = 4;
    const burst = (x, y) => {
      w.boom('upheave', x, y, s.r); const n = w.blow(() => w.near(x, y, s.r).filter(f => !(f.air > 0)), s.dmg, {src: ab.id, cracks: ab.ult ? 2 : 0, launch: f => ({dmg: s.dmg, ang: Math.atan2(f.y - y, f.x - x), throw: 34})}); w.strikeLamps(x, y, s.r);
      if (ab.rank >= 5) w.later(.6, () => { w.boom('slam', x, y, s.r * 1.15, {small: true}); w.blow(() => w.near(x, y, s.r * 1.15), s.dmg * .6, src(ab.id)); });
      if (w.forkIs(ab, 'breakwater')) w.zone({x, y, r: s.r * .8, life: 3, every: .12, k: .3, kind: 'slabup', tick(z) { const l = w.near(x, y, z.r).filter(f => !(f.air > 0)); for (const f of l) w.push(f, Math.atan2(f.y - y, f.x - x), 90); w.blow(l.filter(f => w.touch(f, 'slabup', .8)), s.dmg * .25, {src: ab.id, cracks: 1}); }});
      if (w.forkIs(ab, 'ripple') && n >= 4 && left > 0) { left--; const a = w.rnd() * TAU; w.later(.14, () => burst(x + Math.cos(a) * s.r * 1.7, y + Math.sin(a) * s.r * 1.7)); }
    };
    for (let i = 0; i < s.n; i++) w.later(i * (ab.ult ? .07 : .16), () => { const l = seen.filter(f => !f.dead && !(f.air > 0) && !f.held); if (!l.length) return; const f = l[w.rnd.int(l.length)]; burst(f.x, f.y); });
  }},
  swat: {cast(w, ab, s) {
    const p = w.p, up = () => w.foes.filter(f => !f.dead && w.isUp(f) && w.inView(f)), few = up().length < (ab.ult ? 10 : 3); if (few && !w.nearest(240)) return false; w.act('dive', undefined, .55, true);
    const hail = w.forkIs(ab, 'bothhands'), hot = w.forkIs(ab, 'hothands'), r = s.r * (hail ? .8 : hot ? 1.25 : 1);
    const blows = () => up().slice(0, s.n + (hail ? 12 : 0)).forEach((f, i) => w.later(i * (ab.ult ? .025 : .06), () => { const x = f.x, y = f.y; if (w.isUp(f) && !f.dead) w.crash(f); w.boom('slam', x, y, r, {sky: true, small: true}); w.blow(() => w.near(x, y, r).filter(g => !(g.air > 0)), s.dmg, {src: ab.id, stun: hot ? 1.5 : 0, charges: (hot && w.keys.has('charge') ? 3 : 0) + (ab.ult ? 4 : 0), launch: ab.rank >= 5 ? g => ({dmg: s.dmg * .6, ang: Math.atan2(g.y - y, g.x - x), throw: 50}) : null}); }));
    if (few) { const seen = new Set(); for (let i = 0; i < (ab.ult ? 12 : 5); i++) { const f = w.nearest(ab.ult ? 420 : 270, q => !seen.has(q.id) && !(q.air > 0)); if (!f) break; seen.add(f.id); w.launch(f, {src: ab.id, dmg: s.dmg * .4, ang: w.aim(f), throw: 20, time: .8}); } w.later(.28, blows); } else blows();
  }},

  // ═════════ TREMOR
  groundpound: {cast(w, ab, s) {
    if (!w.nearest(s.r * .9)) return false; w.act('right', undefined, .45); const v = ab.ult ? 700 : 430, frac = w.forkIs(ab, 'fracture');
    const wave = () => { const x = w.p.x, y = w.p.y, far = f => dist(f.x - x, f.y - y); if (ab.ult) w.later(s.r / v + .1, () => { w.boom('ring', x, y, s.r, {kw: 'crack', big: true, back: true}); w.spread(ab, w.near(x, y, s.r).slice(), s.dmg * .6, {cracks: 2}, f => Math.max(0, s.r - far(f)) / v); }); w.boom('ring', x, y, s.r, {kw: 'tremor', big: true}); w.spread(ab, w.near(x, y, s.r).slice(), s.dmg, {tremors: true, on(f, was) { if (frac && was.tremor) w.addCrack(f, 1, s.dmg, src(ab.id)); }}, f => far(f) / v); w.strikeLamps(x, y, s.r); };
    wave(); if (w.forkIs(ab, 'secondwave')) w.later(.5, wave);
  }},
  hammerblow: {cast(w, ab, s) {
    const bel = w.forkIs(ab, 'spreadlove'), conc = w.forkIs(ab, 'concussion'), n = s.n + (bel ? 2 : 0), seen = new Set(), r = s.r * (bel ? .8 : 1), at = [];
    const pound = (f, t) => { w.boom('fist', f.x, f.y, r, {t}); w.later(t, () => { const x = f.x, y = f.y; w.boom('slam', x, y, r, {quake: true}); w.blow(() => w.near(x, y, r), s.dmg * (bel ? .6 : 1), {src: ab.id, stun: conc ? 1.2 : 0, on(q, was) { if (conc && was.tremor && !q.dead) w.quake(q); w.addTremor(q, s.dmg * (bel ? .6 : 1), {src: ab.id, mul: 2}); }}); }); };
    if (ab.ult) { if (!w.toughest(s.range)) return false; w.act('hammer', undefined, .55); for (let i = 0; i < n; i++) w.later(i * .17, () => { const f = w.toughest(s.range, seen) || w.toughest(s.range); if (!f) return; seen.add(f.id); w.addForce(4); w.act('hammer', w.aim(f), .3); pound(f, .32); }); return; }
    for (let i = 0; i < n; i++) { const f = w.toughest(s.range, seen); if (!f) break; seen.add(f.id); at.push(f); } if (!at.length) return false; w.act('hammer', w.aim(at[0]), .55); for (const f of at) pound(f, .45);
  }},
  epicenter: {
    own(w, ab) { w.quakeHooks.push((x, y) => { if (!w.forkIs(ab, 'answering')) return; for (const z of w.zones) if (z.kind === 'epi' && z.t - (z.last || -1) > .24 && (z.x - x) ** 2 + (z.y - y) ** 2 < z.r * z.r) { z.last = z.t; w.later(.05, () => z.tick(z)); } }); },
    cast(w, ab, s) {
      const p = w.p; if (!w.nearest(320)) return false; w.act('hammer', undefined, .5); const twin = w.forkIs(ab, 'twin'), nx = -Math.sin(p.face), ny = Math.cos(p.face), made = [];
      for (const q of twin ? [-1, 1] : [0]) made.push(w.zone({x: p.x + nx * q * 125, y: p.y + ny * q * 125, r: s.r, life: s.life, every: s.rate, k: .1, kind: 'epi', tick(z) {
        const M = z.mate && !z.mate.gone && z.mate, a = M && Math.atan2(M.y - z.y, M.x - z.x), l = M && dist(M.y - z.y, M.x - z.x); w.boom('ring', z.x, z.y, z.r, {kw: 'tremor', small: true}); if (M) w.fxArc(z, M, 'tremor'); w.blow(() => { const list = w.near(z.x, z.y, z.r).slice(); return M ? [...new Set([...list, ...w.grid.line(z.x, z.y, a, l, 60, [])])] : list; }, s.dmg, {src: ab.id, tremors: true});
        if (ab.ult) { const l = w.near(z.x, z.y, z.r * 1.7).filter(f => !f.held && !f.boss && !(f.air > 0)).slice(0, 48); w.boom('pull', z.x, z.y, z.r * 1.5); w.pileAdd(l, src(ab.id)); for (const f of l) w.pull(f, z.x, z.y, .5, 16); } }}));
      if (twin) { made[0].mate = made[1]; made[1].mate = made[0]; }
    }},
  pinball: {cast(w, ab, s) {                      // the shot IS the foe he punched: it flies, tumbles, and gets up hurt
    const p = w.p, seen = new Set(), got = [], back = w.forkIs(ab, 'keepsgoing'), over = w.forkIs(ab, 'bowlover'); for (let i = 0; i < s.n; i++) { const f = w.nearest(150, q => !seen.has(q.id) && w.canGrab(q)); if (!f) break; seen.add(f.id); got.push(f); } if (!got.length) return false; w.act('left', w.aim(got[0]), .4);
    const o = {src: ab.id, stun: over ? 1 : 0}, touch = (q, was) => was.tremor ? q.dead || w.quake(q) : (w.addTremor(q, s.dmg, src(ab.id)), false);
    if (w.T.pinball.melee) { w.swing(ab, s.dmg * (1 + .15 * s.bounce), {...o, launch: over && w.keys.has('launch') || ab.ult ? {dmg: s.dmg, throw: 60} : null, on: touch}); return; }
    const ball = (f, a, bounce, kid) => { w.boom('hook', f.x, f.y, 40, {ang: a}); const h = w.shoot({x: f.x, y: f.y, ang: a, speed: s.speed, life: 6, r: 17 * w.mul.area, pierce: bounce, src: ab.id, kind: 'body', art: f.art, size: f.size * f.T.scale, body: f, seek: true, love: true, dmg: s.dmg, back: 0, kids: 0,
      on(q, h) { let went = false; w.blow([q], h.dmg, {...o, on(q, was) { went = touch(q, was); }}); if (h.body && !h.body.dead) w.hit(h.body, h.dmg * .4, src(ab.id)); w.boom('ding', q.x, q.y, 24); if (went && back && h.back < 8) { h.back++; h.pierce++; } h.target = null; const joins = ab.ult && !kid && h.kids < 6 && !q.dead && w.canGrab(q); if (!joins && over && !q.dead && w.keys.has('launch')) w.launch(q, {src: ab.id, dmg: h.dmg, ang: Math.atan2(h.vy, h.vx), throw: 60}); if (joins) { h.kids++; ball(q, Math.atan2(h.vy, h.vx) + (h.kids % 2 ? 1 : -1) * 1.1, Math.ceil(s.bounce / 2), true); } },
      end(h) { const b = h.body; if (b && !b.dead) { b.held = null; b.stunT = .4; w.hit(b, h.dmg, src(ab.id)); if (ab.ult && !b.dead) w.launch(b, {src: ab.id, dmg: h.dmg, ang: Math.atan2(h.vy, h.vx), throw: 50}); } }}); h.seen.add(f.id); h.own = f.id; f.held = h; };
    for (const f of got) ball(f, w.aim(f), s.bounce, false);
  }},
  earthquake: {cast(w, ab, s) {
    const p = w.p, all = () => w.foes.filter(f => !f.dead && f.tremorT > 0 && w.inView(f)); let marked = all(); if (ab.cd <= 0 && marked.length < 8 && (ab.st.wait = (ab.st.wait || 0) + 1) < 30) return false; if (!marked.length && !w.nearest(s.r)) return false; ab.st.wait = 0; w.act('hammer', undefined, .75, true);
    const shock = d => { const x = p.x, y = p.y, loud = Math.min(ab.rank >= 5 ? 8 : 5, 1 + s.loud * Math.max(0, marked.length - 1)), l = marked; w.boom('ring', x, y, 520, {kw: 'tremor', big: true, last: true}); for (const f of l) { f.loud = loud * d; f.loudT = w.t + .5; }          // killed before its turn comes, it still Quakes this loud
      l.forEach((f, i) => w.later((i % 24) * .016, () => { if (f.dead || !(f.tremorT > 0)) return; w.quake(f); if (!f.dead && !f.boss && w.forkIs(ab, 'swallowed') && f.hp < f.maxHp * .3) w.hit(f, (f.hp + 1) * 1.4, {src: ab.id, kw: 'tremor'}); }));
      w.boom('slam', x, y, s.r, {quake: true}); w.blow(() => w.near(x, y, s.r), s.dmg * d, {src: ab.id, on(f, was) { if (!was.tremor) w.addTremor(f, s.dmg, src(ab.id)); }});
      if (w.forkIs(ab, 'neversettles')) w.later(1, () => { for (const f of l) if (!f.dead) w.addTremor(f, s.dmg * 1.5, src(ab.id)); });
      const by = {src: ab.id, at: {}}; if (ab.ult) for (const f of w.foes) if (!f.dead && !f.held && w.inView(f)) { w.addCharge(f, 3, s.dmg * .2, by); if (!(f.tremorT > 0)) w.addTremor(f, s.dmg * .3, src(ab.id)); } };
    shock(1); if (ab.ult) for (const t of [1.1, 2.2]) w.later(t, () => { marked = all(); w.act('hammer', undefined, .5, true); shock(.3); });
  }},

  // ═════════ PILE
  clothesline: {cast(w, ab, s) {
    const f = w.nearest(s.len * .9); if (!f) return false; const p = w.p, a = w.aim(f); w.act('left', a, .45);
    if (ab.ult) { const turns = w.forkIs(ab, 'botharms') ? 2 : 1, T = .42, x = p.x, y = p.y, stack = w.aug.stackedup, ex = x + Math.cos(a) * s.len * .9, ey = y + Math.sin(a) * s.len * .9;          // a whole turn ends where it began
      const round = (mul, dir) => { const n = w.spread(ab, w.near(x, y, s.len).slice(), f => s.dmg * mul * (stack && f.pile ? 1.4 : 1), {cracks: 2, pile: true, on: stack ? f => { if (!f.dead) { w.drag(f, ex, ey, .25, 12); w.fired1('stackedup'); } } : null}, q => ((dir * (Math.atan2(q.y - y, q.x - x) - a)) % TAU + TAU) % TAU / TAU * T);
        for (let k = 0; k < 6; k++) w.later(k / 6 * T, () => { const b = a + dir * k / 6 * TAU; w.boom('lash', p.x, p.y, s.len, {ang: b, w: s.w}); w.act(k % 2 ? 'right' : 'left', b, .12); w.strikeLamps(p.x + Math.cos(b) * s.len * .6, p.y + Math.sin(b) * s.len * .6, 60); }); return n; };
      for (let t = 0; t < turns; t++) w.later(t * T, () => { if (round(t ? .6 : 1, 1) >= 4 && !t && w.aug.bothlanes) { w.fire('bothlanes'); w.later(turns * T, () => round(1, -1)); } }); return; }
    const swing = (k, back) => { for (const b of back ? [back] : w.forkIs(ab, 'botharms') ? [a, a + Math.PI] : [a]) { const x = p.x, y = p.y; w.boom('lash', x, y, s.len, {ang: b, w: s.w}); const stack = w.aug.stackedup, n = w.blow(() => w.grid.line(x, y, b, s.len, s.w, []), f => s.dmg * k * (stack && f.pile ? 1.4 : 1), {src: ab.id, pile: true, on: stack ? f => { if (!f.dead) { w.drag(f, x + Math.cos(b) * s.len * .9, y + Math.sin(b) * s.len * .9, .25, 12); w.fired1('stackedup'); } } : null}); if (w.aug.bothlanes && n >= 4 && !back && k === 1) { w.fire('bothlanes'); w.later(.16, () => { w.act('right', b + Math.PI, .3); swing(1, b + Math.PI); }); } w.strikeLamps(x + Math.cos(b) * s.len * .6, y + Math.sin(b) * s.len * .6, 60); } };
    swing(1); if (ab.rank >= 5) w.later(.32, () => { w.act('right', a, .4); swing(.5); });
  }},
  undertow: {cast(w, ab, s) {
    const p = w.p; if (w.near(p.x, p.y, s.r).length < 2 && !w.heap) return false; w.act('clap', undefined, .5, true);
    const haul = () => { const x = p.x, y = p.y, list = w.near(x, y, s.r).slice(); if (w.heap) for (const f of w.heap.m) if (!list.includes(f) && dist(f.x - x, f.y - y) < s.r * 2) list.push(f); w.boom('pull', x, y, s.r);
      w.blow(list, s.dmg, {src: ab.id, tremors: ab.ult ? .5 : 0, pile: w.forkIs(ab, 'roundup'), on(f) { if (f.dead) return; w.drag(f, x, y, .3, 52); if (!f.boss) f.stunT = Math.max(f.stunT, ab.ult ? .9 : .55); }});
      if (ab.ult) list.forEach((f, i) => w.later(.36 + (i % 24) * .016, () => { if (!f.dead && f.tremorT > 0) w.quake(f); }));
      if (w.forkIs(ab, 'headtohead')) w.later(.32, () => { const x = p.x, y = p.y, k = 1 + .25 * Math.min(12, w.near(x, y, 120).length); w.boom('slam', x, y, 110, {small: true}); w.blow(() => w.near(x, y, 120), s.dmg * k, src(ab.id)); }); };
    haul(); if (ab.rank >= 5) w.later(.7, haul);
  }},
  ragdoll: {
    cast(w, ab, s) {
      const st = ab.st, got = []; if (st.on > 0) return false; for (let i = 0; i < s.hands; i++) { const f = w.nearest(140, q => !got.includes(q) && w.canGrab(q)); if (f) got.push(f); } if (!got.length) return false;
      st.on = s.dur; st.grow = 0; st.more = 0; st.a = w.aim(got[0]); st.dolls = Array.from({length: s.hands}, (_, i) => { const f = got[i] || got[0]; if (got[i]) f.held = st; const z = f.size * f.T.scale; return {f: got[i] || null, art: f.art, size: z, z}; }); ab.cd = 0; w.boom('grab', got[0].x, got[0].y, 40);
    },
    step(w, ab, s, dt) {
      const st = ab.st; if (!(st.on > 0)) return; st.on -= dt; ab.cd = Math.max(ab.cd, .1); st.a += s.spin * w.mul.tempo * dt; const far = w.forkIs(ab, 'longreach'), special = w.forkIs(ab, 'liveweight'), G = ab.ult ? st.grow || 0 : 0, o = s.orbit * (far ? 1.5 : 1) * (1 + .3 * G), r = s.r * (far ? 1.35 : 1) * (1 + G), p = w.p, hard = (ab.twice ? 2 : 1) * (1 + G); st.o = o; st.r = r; if (G) for (const D of st.dolls) D.size = D.z * (1 + G);
      const charges = ab.ult ? special ? 2 : 1 : special && w.keys.has('charge') ? 1 : 0;
      st.dolls.forEach((D, i) => { const a = st.a + i / st.dolls.length * TAU; if (w.aug.freshone && (!D.f || D.f.dead)) { const g = w.nearest(230, q => w.canGrab(q)); if (g) { D.f = g; g.held = st; D.art = g.art; D.z = g.size * g.T.scale; D.size = D.z * (1 + G); if ((st.more || 0) < 4) { st.more = (st.more || 0) + .5; st.on += .5; } w.fire('freshone'); w.boom('grab', g.x, g.y, 30); } } const b = D.f, pass = w.aug.carrier && b && {crack: b.crack > 0, burn: b.charge > 0, shake: b.tremorT > 0}; if (b) { b.x = p.x + Math.cos(a) * o; b.y = p.y + Math.sin(a) * o; }
        for (const u of [1, .62]) { const x = p.x + Math.cos(a) * o * u, y = p.y + Math.sin(a) * o * u, l = w.near(x, y, u === 1 ? r : r * .6).filter(f => !f.held && w.touch(f, 'doll', .8)); if (l.length) { const n = w.blow(l, s.dmg * (u === 1 ? 1 : .6) * hard, {src: ab.id, charges: Math.max(charges, pass && pass.burn ? 1 : 0), cracks: pass && pass.crack ? 1 : 0, tremors: !!(pass && pass.shake), pile: true, ang: a + 1.2, push: 130}); if (pass && (pass.crack || pass.burn || pass.shake)) w.fired1('carrier'); if (ab.ult) st.grow = Math.min(1, (st.grow || 0) + .035 * n); if (b && !b.dead) w.hit(b, s.dmg * .15 * n, src(ab.id)); } if (u === 1) w.strikeLamps(x, y, r); } });
      if (st.on <= 0) { st.on = 0; ab.cd = s.cd; const c = special && w.thickest(330, 80), t = w.tag('proj', 'phys'); st.dolls.forEach((D, i) => { const b = D.f, at = st.a + i / st.dolls.length * TAU, x = p.x + Math.cos(at) * o, y = p.y + Math.sin(at) * o, a = c ? Math.atan2(c.y - y, c.x - x) : at + 1.2;          // dead or not, what is in his hand gets thrown, from that hand
        const h = w.shoot({x, y, ang: a, speed: 330, life: c ? Math.max(.2, dist(c.x - x, c.y - y) / 330) : .75, r: 24 * w.mul.area, pierce: 99, src: ab.id, kind: 'body', col: 'pile', art: D.art, size: D.size, body: b, t, dmg: s.dmg * hard, on(q, h) { w.blow([q], h.dmg, {src: ab.id, t, at: h.at, ang: Math.atan2(h.vy, h.vx), push: 200}); },
          end(h) { const f = h.body; if (f && !f.dead) { f.held = null; f.stunT = .4; w.hit(f, h.dmg, src(ab.id)); } if (!c) return; const r = 92 * w.mul.area; w.boom('slam', h.x, h.y, r, {small: true, links: true}); w.blow(() => w.near(h.x, h.y, r), h.dmg * 4, {src: ab.id, t: w.tag('cleave', 'phys'), pile: true}); }}); if (b) { h.seen.add(b.id); h.own = b.id; b.held = h; } }); }
    }},
  fastball: {cast(w, ab, s) {
    const dog = w.forkIs(ab, 'dogpile'), come = w.forkIs(ab, 'comehere'), root = f => { if (f.dead) return; if (!f.boss) f.rootT = s.root; else f.stunT = Math.max(f.stunT, .3); f.pinned = dog; if (f.boss && dog) f.rootT = s.root * .5; f.haul = come && !f.boss; }, o = {src: ab.id, pile: true, on: root};
    const pitch = () => {
      const p = w.p, r = s.r, at = []; if (w.T.fastball.melee) { if (w.near(p.x, p.y, 130).length < 2) return false; w.swing(ab, s.dmg * s.n, o); return; }
      for (let i = 0; i < s.n; i++) { const c = w.thickest(s.range, r, at); if (c) at.push(c); } if (!at.length || at[0].n < 2) return false; w.act('hammer', w.aim(at[0]), .5, true); const used = [];
      for (const c of at) { const f = w.nearest(150, q => !used.includes(q) && w.canGrab(q)); used.push(f); if (f) f.held = c; w.boom('fastball', c.x, c.y, r, {t: .42, x0: p.x, y0: p.y, art: f ? f.art : null, size: f ? f.size * f.T.scale : 0});      // nobody in reach: he throws a piece of the street
        w.lob(c.x, c.y, r, (x, y, big) => { const r = s.r * big; if (f && f.held === c) { f.held = null; if (!f.dead) { f.x = x; f.y = y; } } w.boom('slam', x, y, r, {links: true}); w.blow(() => { const l = w.near(x, y, r).slice(); if (f && !f.dead && !l.includes(f) && dist(f.x - x, f.y - y) < r) l.push(f); return l; }, s.dmg, o); }, .42, false); } };
    if (pitch() === false) return false; if (ab.ult) { w.addForce(6); for (const t of [.55, 1.1]) w.later(t, () => { if (pitch() !== false) w.addForce(6); }); }
  }},
  breakapart: {own(w, ab) { w.crashHooks.push((x, y, f) => { const L = f.lid; if (!L) return; f.lid = null; w.cur = ab; w.boom('slam', x, y, L.r, {small: true, links: true}); w.cur = null; w.blow(() => w.near(x, y, L.r), L.dmg, src(ab.id)); }); }, cast(w, ab, s) {
    const p = w.p; if (!w.heap || w.heap.m.length < 3) { const l = w.near(p.x, p.y, (ab.ult ? 260 : 170) * w.mul.area).filter(f => !f.held && !f.pile); if (l.length + (w.heap ? w.heap.m.length : 0) < 3) return false; w.pileAdd(l, {src: ab.id}); if (!w.heap) return false; } w.act('roar', undefined, .55, true);
    const all = w.snapPile().filter(f => !f.dead), loud = ab.rank >= 5 ? 1 + .05 * Math.min(40, all.length) : 1, r = s.r, d = s.dmg * loud * .62, again = []; w.boom('snap', p.x, p.y, 60);
    all.forEach((f, i) => w.later((i % 16) * .02, () => { if (f.dead) return; const x = f.x, y = f.y; w.boom('slam', x, y, r, {small: true, links: true}); if (w.has('rough')) w.addCrack(f, 2, s.dmg, src(ab.id)); w.blow(() => w.near(x, y, r), d, {src: ab.id, cracks: w.forkIs(ab, 'splinters') ? 1 : 0, on(q) { if (!q.dead) again.push(q); }}); if (ab.ult) f.lid = {dmg: d, r: r * 1.4}; if (!f.dead && w.keys.has('launch') && !w.launch(f, {src: ab.id, dmg: s.dmg, ang: w.aim(f), throw: ab.ult ? 120 : 70})) f.lid = null; }));
    if (w.forkIs(ab, 'heapagain')) w.later(.45, () => w.pileAdd([...new Set(again)], {src: ab.id}));
  }},

  // ═════════ FORCE
  flywheel: {
    cast(w, ab, s) { if (ab.st.on > 0 || !w.nearest(260) && w.p.guards >= w.guardMax()) return false; w.addGuard(1); ab.st.on = s.dur * (w.forkIs(ab, 'friction') ? 2 : 1); w.act('guard', undefined, .8); ab.cd = 0; w.boom('wheel', w.p.x, w.p.y, s.r); },
    step(w, ab, s, dt) {
      const st = ab.st, fr = w.forkIs(ab, 'friction'), p = w.p; if (ab.ult) { st.on = 1 + dt; if ((st.g = (st.g ?? 99) + dt * w.quickNow()) >= s.cd * .5) { st.g = 0; w.addGuard(1); } } const door = st.door > 0 && !(st.on > 0); if (st.door > 0) st.door -= dt; if (!(st.on > 0) && !door) return; if (!door) { st.on -= dt; ab.cd = Math.max(ab.cd, .1); }
      if ((st.k = (st.k || 0) - dt) <= 0) { st.k = (ab.ult && fr ? .36 : .5) * (w.aug.holdontight && p.moving ? .5 : 1); if (w.aug.holdontight) w.fired1('holdontight'); const n = w.blow(() => w.near(p.x, p.y, s.r).filter(f => !(f.air > 0)), s.dmg * (ab.twice ? 2 : 1), {src: ab.id, push: 130, on(f, was) { if (f.dead) return; if (ab.ult && was.burn && f.charge >= 6) w.overload(f); else if (ab.ult || fr && w.keys.has('charge')) w.addCharge(f, 1, s.dmg, src(ab.id)); }}); if (w.aug.pushoff && n && (st.off || 0) < 3) { const m = Math.min(3 - (st.off || 0), .05 * n); st.off = (st.off || 0) + m; if (door) st.door += m; else st.on += m; w.fired1('pushoff'); } } if (door) { if (st.door <= 0) st.off = 0; return; } if (st.on <= 0) { st.off = 0; st.on = 0; ab.cd = s.cd; } }},
  immovable: {
    own(w, ab) {
      const answer = ab.st.answer = () => { if (ab.silent) return; const go = () => { const p = w.p, s = ab.s, x = p.x, y = p.y, tremors = ab.ult || w.forkIs(ab, 'shaken') && w.keys.has('tremor'), off = w.forkIs(ab, 'getoff'); w.boom('immovable', x, y, s.r, {kw: tremors ? 'tremor' : null}); w.act('hammer', undefined, .3, true); w.blow(() => w.near(x, y, s.r), s.dmg, {src: ab.id, tremors, stun: off ? 1 : 0, push: 260, launch: off && w.keys.has('launch') ? f => ({dmg: s.dmg, ang: w.aim(f), throw: 100}) : null}); }; const use = () => { go(); if (w.tally(ab)) w.later(.4, go); }; w.as(ab, () => { use(); if (w.forkIs(ab, 'shaken')) w.later(.5, go); if (ab.twice) w.later(.25, use); }); };
      const old = w.onBlock; w.onBlock = f => { old?.(f); answer(); }; w.burstHooks.push(() => { if (ab.rank >= 5) answer(); });
    },
    step(w, ab, s, dt) { if (ab.ult && (ab.st.u = (ab.st.u || 0) - dt * w.quickNow()) <= 0 && w.nearest(s.r * .9)) { ab.st.u = 2.5 / (s.pace || 1); ab.st.answer(); } ab.st.g = (ab.st.g || 0) + dt * w.quickNow(); if (ab.st.g >= s.grow) { if (w.p.guards < w.guardMax()) { ab.st.g = 0; w.addGuard(1); } else ab.st.g = s.grow; } }},
  haymaker: {cast(w, ab, s, fill) {
    const f = w.nearest(s.len * (fill ? 1 : .9)); if (!f) return false;
    K.haymaker.punch(w, ab, false, fill); if (ab.rank >= 5) w.later(.3, () => K.haymaker.punch(w, ab, true, fill));
  }, punch(w, ab, left, fill) {
    const s = ab.s, p = w.p, g = w.nearest(s.len); if (!g) return; const a = w.aim(g), x = p.x, y = p.y, full = fill ?? Math.min(1, w.force / 100), d = s.dmg * (1 + 2 * full), far = w.forkIs(ab, 'followthrough') && w.force >= 60, len = s.len * (far ? 1.5 : 1), wd = s.w * (1 + .3 * full); w.act(left ? 'left' : 'right', a, .42); w.boom('punch', x, y, len, {ang: a, w: s.w, full}); let prev = null, before = 0, asked = 0; const through = w.aug.swingthrough; w.blow(() => { prev = null; const l = w.grid.line(x, y, a, len, wd, []); return through ? l.sort((q, r) => (q.x - x) ** 2 + (q.y - y) ** 2 - (r.x - x) ** 2 - (r.y - y) ** 2) : l; }, !through ? d : f => { let more = 0; if (prev?.dead && prev.hp < 0) { more = asked * -prev.hp / (before - prev.hp); w.fired1('swingthrough'); } prev = f; before = f.hp; return asked = d + more; }, {src: ab.id, push: 160, ang: a, launch: ab.ult || far && w.keys.has('launch') ? {dmg: d * .6, ang: a, throw: 110} : null}); w.strikeLamps(x + Math.cos(a) * s.len * .6, y + Math.sin(a) * s.len * .6, 60);
  }, own(w, ab) { w.onKill.haymaker = () => { if (w.forkIs(ab, 'secondnature')) w.addForce(4); }; }},
  payback: {
    own(w, ab) {
      const back = ab.st.back = () => { const go = () => { const p = w.p, s = ab.s, x = p.x, y = p.y, hurt = ab.ult ? .9 : 1 - p.hp / p.maxHp; w.boom('payback', x, y, s.r, {hurt}); w.act('roar', undefined, .34, true); w.blow(() => w.near(x, y, s.r), s.dmg * (1 + 2 * hurt), {src: ab.id, cracks: ab.ult ? 2 : 0, push: 240}); }; const use = () => { go(); if (w.tally(ab)) w.later(.4, go); }; w.as(ab, () => { use(); if (ab.twice) w.later(.25, use); }); };
      w.hurtHooks.push(d => { if (ab.silent) return; ab.st.owed = (ab.st.owed || 0) + d * ab.s.back / 100; ab.st.rate = ab.st.owed / 4; if (w.forkIs(ab, 'thickhide')) w.addForce(40); if (!(ab.st.k > 0) && !w.p.dead) { ab.st.k = ab.s.cd; back(); } });
      w.lastStand = () => { if (ab.silent || ab.rank < 5 || ab.st.stood) return false; ab.st.stood = true; ab.st.k = ab.s.cd; w.p.hp = w.p.maxHp * .4; w.p.inv = 1.5; w.addForce(100); w.boom('stand', w.p.x, w.p.y, 240); back(); return true; };
    },
    step(w, ab, s, dt) { const st = ab.st, p = w.p; if (st.k > 0) st.k -= dt * (w.gear ? 1 + w.gear.cdr / 100 : 1); ab.cd = Math.max(0, st.k || 0); if (st.owed > 0) { const n = Math.min(st.owed, st.rate * dt); st.owed -= n; w.heal(n); }
      if (ab.ult) { if ((st.u = (st.u || 0) - dt * w.quickNow()) <= 0 && w.nearest(s.r)) { st.u = s.cd * (w.forkIs(ab, 'badtemper') && p.hp < p.maxHp * .5 ? .5 : 1); st.back(); } } else if (w.forkIs(ab, 'badtemper') && p.hp < p.maxHp * .5) { st.b = (st.b ?? 0) - dt; if (st.b <= 0 && w.nearest(s.r)) { st.b = 3; st.back(); } } }},
  kineticburst: {
    own(w, ab) {
      const huge = () => { if (ab.silent) return; const s = ab.s, p = w.p, r = s.r * 1.15, blow = mul => { const x = p.x, y = p.y; w.boom('slam', x, y, r, {burst: true}); w.blow(() => w.near(x, y, r), s.dmg * 2 * mul * (ab.twice ? 2 : 1), {src: ab.id, big: true}); w.strikeLamps(x, y, r); };
        w.cur = ab; w.went(ab); w.act('hammer', undefined, .6, true); blow(1); if (w.forkIs(ab, 'doubletap')) w.later(.35, () => blow(.6)); w.cur = null;
        if (w.forkIs(ab, 'shockfront')) { const x = p.x, y = p.y, seen = new Set(), at = {}; w.zone({x, y, r, life: .5, every: .05, kind: 'front', to: r * 2, tick(z) { const R1 = r + (z.to - r) * (z.t / z.life); z.now = R1; const l = w.near(x, y, R1).filter(f => !seen.has(f.id) && dist(f.x - x, f.y - y) >= R1 - 60); for (const f of l) seen.add(f.id); w.blow(l, s.dmg * .6, {src: ab.id, at, part: true, launch: w.keys.has('launch') ? f => ({dmg: s.dmg * .44, ang: Math.atan2(f.y - y, f.x - x), throw: 70}) : null}); }}); }
        if (ab.rank >= 5) w.addForce(30); };
      w.burstHooks.push(huge); w.windHooks.push(() => { if (!ab.ult || ab.silent) return; const p = w.p, l = w.near(p.x, p.y, ab.s.r * 2).filter(f => !f.held && !f.boss).slice(0, 120); w.as(ab, () => w.boom('pull', p.x, p.y, ab.s.r * 1.8)); for (const f of l) { w.drag(f, p.x, p.y, .24, 44); f.stunT = Math.max(f.stunT, .6); } });
      w.critical = () => ab.ult && !ab.silent;          // the Burst waits for them to arrive
    },
    cast(w, ab, s) { const p = w.p, r = s.r * .7, x = p.x, y = p.y; if (!w.near(x, y, r).length) return false; w.act('hammer', undefined, .45); w.boom('slam', x, y, r, {small: true}); w.blow(() => w.near(x, y, r), s.dmg * s.small, src(ab.id)); w.strikeLamps(x, y, r); }},
};
Object.assign(K, NK, SK, BK); for (const a of ABILITIES) if (!K[a.id]) throw new Error('no behaviour for ' + a.id);
