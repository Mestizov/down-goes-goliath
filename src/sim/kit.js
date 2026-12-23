import {BY_ID, ABILITIES, RANKS} from '../data/abilities.js';
import {R, KEYS} from '../data/keywords.js';
import {AUG} from '../data/augments.js';
import {otherKey} from '../data/unleashed.js';
import {NK} from './night.js';
// What each of Talus's thirty actually does (Nightveil's twelve are in night.js). K[id] may have: cast(w, ab, s) when its cooldown is up (return false to hold it),
// step(w, ab, s, dt) every tick for the lasting ones, and own(w, ab) once when it is learned.
const TAU = Math.PI * 2, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const AREA = ['r', 'len', 'w', 'orbit', 'wave'];
const DOUBLED = new Set(['skyvault', 'flashpoint', 'overdrive', 'debris', 'breakapart']);          // One Fist: these gain nothing from going off again straight away, so they hit twice as hard
export const SELF = {brittle: 'crack', rollingthunder: 'tremor', deadlift: 'pile'};          // augments that make their own keyword

export function installKit(W) {
  const P = W.prototype;

  P.gain = function (id) {
    const def = BY_ID[id], ab = {id, def, rank: 1, fork: null, silent: false, cd: .6, st: {}, s: null, casts: 0, ult: false, with: null, born: this.t};
    this.abilities.push(ab); K[id].own?.(this, ab); this.recount(); return ab;
  };
  P.rankUp = function (ab, fork) { ab.rank++; if (ab.rank === 3) { ab.fork = fork || 'a'; (this.flags ||= {})[ab.def[ab.fork].id] = true; } this.recount(); };
  P.forkIs = function (ab, id) { return !ab.silent && !!ab.fork && ab.def[ab.fork].id === id; };
  // everything derived from what you hold: live numbers, resonance, what your kit can make and spend
  P.recount = function () {
    const b = this.body, m = this.mul;
    m.dmg = 1 + .08 * (b.might || 0); m.area = 1.15 + .06 * (b.reach || 0) /* 1.15: a little more reach all round, for the high camera */; m.tempo = 1 + .053 * (b.tempo || 0); m.armor = 1.5 * (b.armor || 0); m.speed = 1 + .06 * (b.speed || 0); m.magnet = 1 + .3 * (b.magnet || 0); m.mend = .4 * (b.mend || 0);
    this.flags = {}; for (const k of KEYS) this.res[k] = 0;
    // the keywords he HAS: what his abilities really put on foes (Force: only from a Force ability). Everything the game offers is checked
    // against this set, and every "with Launch" clause on an ability or a fork wakes up the moment its keyword is in it.
    this.keys = new Set(); for (const ab of this.abilities) { if (ab.silent) continue; const d = ab.def, f = ab.fork && d[ab.fork]; this.res[d.home]++; if (f) this.flags[f.id] = true; for (const k of [...d.makes, ...(f?.makes || []), ...(ab.ult ? AUG[ab.with || d.ult.link].keys : [])]) this.keys.add(k); } for (const id in SELF) if (this.aug[id]) this.keys.add(SELF[id]);
    if (!this.keys.has('force')) this.force = 0;
    for (const ab of this.abilities) { ab.s = this.numbers(ab.def, ab.rank, true, ab.ult); if (ab.twice && DOUBLED.has(ab.id)) ab.s.dmg *= 2; }
  };
  P.numbers = function (def, rank, live, ult) {
    const s = {...def.base}, add = l => { for (const [k, v] of Object.entries(l)) s[k] = typeof v === 'string' ? s[k] + +v : s[k] * v; };
    for (const n of [2, 4, 5]) if (rank >= n) add(def['r' + n][1]); if (ult) add(def.ult.set);
    if (live) { if (s.dmg) s.dmg *= this.mul.dmg; for (const k of AREA) if (s[k]) s[k] *= this.mul.area; }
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
  P.act = function (name, ang, dur = .3, force) { const p = this.p; if (!force && p.anim && p.anim.pri && this.t < p.anim.t + p.anim.dur) return; p.anim = {name, ang, t: this.t, dur, pri: !!force}; if (ang !== undefined && Math.abs(Math.cos(ang)) > .25) p.look = Math.cos(ang) > 0 ? 1 : -1; p.lookT = this.t + dur; };

  // ── hands
  P.strikeForce = function (n, k = 1) { if (n) this.addForce(Math.min(R.forceCastMax, R.forceStrike + R.forceFoe * n) * k); };
  P.strike = function (list, dmg, o) { list = list.slice(); let n = 0; for (const f of list) { if (f.dead) continue; n++; this.hit(f, dmg, o); if (f.dead) continue; if (o.cracks) this.addCrack(f, o.cracks, dmg, o); if (o.charges) this.addCharge(f, o.charges, dmg, o); if (o.tremors) this.addTremor(f, dmg, o); if (o.push) this.push(f, o.ang ?? this.aim(f), o.push); } return n; };
  // anything but a boss, and nobody already in the air or in his hands
  P.canGrab = function (f) { return !f.dead && !f.boss && !f.final && !f.held && !f.fixed && !f.wall && !(f.air > 0); };
  // Every Slam goes through here: it takes a waiting Burst, and with four Force abilities a Burst lands twice.
  P.slam = function (ab, x, y, fn) {
    const B = this.saved && this.saved !== ab ? null : this.takeBurst(), A = this.aug;          // Critical Mass has first call on the Burst it is winding up for
    if (B && A.deadlift) for (const c of this.piles) for (const f of c.m) this.drag(f, x, y, .22, 20);
    const go = () => fn(B ? B.dmg : 1, B ? B.area : 1, B); if (B && A.deadlift) this.later(.2, go); else go();
    if (B && this.res.force >= 4) this.later(.38, go);
    if (A.temperforce && this.t > (this.anvilT || 0)) { this.anvilT = this.t + 3; this.addGuard(1); }
    if (A.temperforce) return 1.4; return 1;
  };
  P.slamArea = function () { return this.aug.temperforce ? 1.4 : 1; };
  P.drag = function (f, x, y, time, stop) { this.pull(f, x, y, time, stop); if (this.has('rough') && f.pile && !(f.barbT > this.t)) { f.barbT = this.t + .5; this.addCrack(f, 2, this.sOf('clothesline').dmg, {src: 'clothesline'}); } };
  P.sOf = function (id) { return this.abilities.find(a => a.id === id)?.s || BY_ID[id].base; };
  P.boom = function (kind, x, y, r, o = {}) { if (this.view) this.fx.push({k: kind, x, y, r, ult: !!this.cur?.ult, ...o}); };
  // one more foe onto the heap an ability is sweeping together
  P.sweep = function (ab, f) { if (f.dead || f.held) return; const h = ab.st.heap, ok = h && this.piles.includes(h) && h.m.length < h.max; ab.st.heap = this.pileAll([f], {src: ab.id, into: ok ? h : null}); ab.st.heap.open = true; };

  P.stepKit = function (dt) {
    const fast = this.mul.tempo;
    for (const ab of this.abilities) {
      if (ab.silent) continue; const k = K[ab.id], s = ab.s; this.cur = ab;
      k.step?.(this, ab, s, dt);
      if (!k.cast) continue;
      if (ab.cd > 0) { ab.cd -= dt * fast; if (ab.cd > 0) continue; }
      ab.idle = k.cast(this, ab, s) === false; if (ab.idle) { ab.cd = .08; continue; }          // ready, but nobody in reach
      ab.casts++; ab.cd = s.cd || 1;
      if (ab.twice && !DOUBLED.has(ab.id)) this.later(.2, () => k.cast(this, ab, ab.s));
    }
    this.cur = null; if (this.p.air > 0) { this.p.air -= dt; if (this.p.air <= 0) { this.p.air = 0; this.p.inv = Math.max(this.p.inv, .15); this.onLand?.(); } }
  };
}

const src = id => ({src: id});
export const K = {
  // ═════════ CRACK
  piledriver: {cast(w, ab, s) {
    const p = w.p, f = w.nearest((ab.ult || ab.st.n === 1) && !w.forkIs(ab, 'breaker') ? s.wave + 46 : s.r); if (!f) return false; const a = w.aim(f), n = ab.ult ? 2 : ab.st.n = ((ab.st.n ?? -1) + 1) % 3, by = ab.ult && otherKey(ab.id, ab.with), o = {src: ab.id, ang: a, push: 90, charges: by === 'charge' ? 2 : 0, tremors: by === 'tremor'}, tmp = [];
    const leave = (l, b) => { if (by === 'pile') for (const f of l) w.sweep(ab, f); else if (by === 'launch') for (const f of l) if (!f.dead) w.launch(f, {src: ab.id, dmg: s.dmg * s.hammer * .5, ang: b, throw: 80}); };
    const cracks = s.cracks + (w.forkIs(ab, 'breaker') ? 1 : 0), punch = (b, k) => { const l = w.grid.cone(p.x, p.y, b, s.r, 2.2, tmp).slice(), hit = w.strike(l, s.dmg, {...o, ang: b, cracks}); leave(l, b); w.strikeForce(hit, .8); w.boom('swipe', p.x, p.y, s.r, {ang: b, n: k}); w.strikeLamps(p.x + Math.cos(b) * 40, p.y + Math.sin(b) * 40, 50); };
    if (s.back) w.later(.1, () => punch(a + Math.PI, 1));
    if (n < 2) { punch(a, n); w.act(n ? 'right' : 'left', a, .4); return; }
    const hammer = () => {
      const d = s.dmg * s.hammer, x = p.x + Math.cos(a) * 46, y = p.y + Math.sin(a) * 46; let hit, l;
      if (w.forkIs(ab, 'breaker')) { l = w.grid.cone(p.x, p.y, a, s.r, 2.2, tmp).slice(); hit = w.strike(l, d, {...o, cracks}); w.boom('swipe', p.x, p.y, s.r, {ang: a, n: 2}); }
      else { l = w.near(x, y, s.wave).slice(); hit = w.strike(l, d, {...o, cracks: s.cracks, push: 150}); w.boom('slam', x, y, s.wave, {small: true}); }
      if (w.forkIs(ab, 'longfault')) { const q = w.grid.line(x, y, a, s.wave * 3.1, s.wave * .62, tmp).slice(); hit += w.strike(q, d * .75, {...o, cracks: s.cracks}); l = [...new Set([...l, ...q])]; w.boom('line', x, y, s.wave * 3.1, {ang: a, w: s.wave * .62}); }
      if (by === 'force' && hit) w.addForce(4); leave(l, a);
      w.strikeForce(hit); w.strikeLamps(x, y, s.wave);
    };
    hammer(); w.act('hammer', a, .5); if (ab.rank >= 5) w.later(.25, hammer);
  }},
  crater: {cast(w, ab, s) {
    const p = w.p, met = w.forkIs(ab, 'meteor'), rad = s.r * w.slamArea(); let x = p.x, y = p.y;
    if (met) { const c = w.thickest(340, rad); if (!c) return false; x = c.x; y = c.y; } else if (!w.near(p.x, p.y, rad * .8).length) return false;
    w.act('hammer', undefined, .55, true);
    const land = () => w.slam(ab, x, y, (d, ar, B) => {
      if (!met) { x = p.x; y = p.y; }
      const blow = (mul, wide) => { const r = rad * ar * wide, l = w.near(x, y, r).slice(); w.slamHit(l, s.dmg * d * mul, {src: 'crater', cracks: s.cracks, airMul: 2}, B); if (ab.ult) for (const f of l) if (!f.dead) w.launch(f, {src: 'crater', dmg: s.dmg * d * mul * .5, ang: Math.atan2(f.y - y, f.x - x), throw: 90}); w.boom('slam', x, y, r, {burst: !!B}); w.strikeLamps(x, y, r); };
      blow(1, 1); if (w.forkIs(ab, 'aftershock')) w.later(.6, () => blow(.6, 1.3));
      if (ab.rank >= 5) { const zx = x, zy = y, r = rad * ar; w.zone({x: zx, y: zy, r, life: 3, every: .5, kind: 'pit', tick(z) { for (const f of w.near(zx, zy, r).slice()) { f.slow = Math.min(f.slow, .55); f.slowT = .6; if ((z.n = z.n || 0, z.c = (z.c || 0)) % 2 === 0) w.addCrack(f, 1, s.dmg * .25, src('crater')); } z.c++; }}); }
    });
    if (met) { w.boom('fall', x, y, rad, {t: .28}); w.later(.28, land); } else land();
  }},
  faultline: {cast(w, ab, s) {
    const p = w.p, sa = w.slamArea(), a = w.busiest(s.len, s.w * sa); if (a === null) return false; w.act('fault', a, .6, true);
    w.slam(ab, p.x + Math.cos(a) * 80, p.y + Math.sin(a) * 80, (d, ar, B) => {
      const seen = new Set(), run = (ang) => {
        const x = p.x, y = p.y, wd = s.w * sa * ar, tmp = [], list = w.grid.line(x, y, ang, s.len, wd, tmp).filter(f => !ab.ult || !seen.has(f.id) && seen.add(f.id)), split = w.forkIs(ab, 'branching') ? list.filter(f => f.crack > 0).slice(0, ab.ult ? 2 : 6) : [];
        w.slamHit(list, s.dmg * d, {src: 'faultline', cracks: s.cracks}, B); for (const f of list) { if (!f.boss) f.stunT = Math.max(f.stunT, s.stun); if (ab.ult) w.addTremor(f, s.dmg * d, src('faultline')); } w.boom('line', x, y, s.len, {ang, w: wd, burst: !!B, fault: true});
        for (const f of split) for (const q of [-1, 1]) { const b = ang + q * 1.15; w.slamHit(w.grid.line(f.x, f.y, b, 150, wd * .7, tmp), s.dmg * d * .6, {src: 'faultline', cracks: s.cracks}, null); w.boom('line', f.x, f.y, 150, {ang: b, w: wd * .7, fault: true}); }
        if (w.forkIs(ab, 'openground')) w.zone({x, y, ang, len: s.len, w: wd, life: 3.5, every: .5, kind: 'grave', tick() { const l = w.grid.line(x, y, ang, s.len, wd, []); for (const f of l) { f.slow = Math.min(f.slow, .5); f.slowT = .6; w.hit(f, s.dmg * .28, src('faultline')); } }});
        for (let k = 0; k < 5; k++) w.strikeLamps(x + Math.cos(ang) * s.len * k / 5, y + Math.sin(ang) * s.len * k / 5, wd);
      };
      if (ab.ult) for (let i = 0; i < 6; i++) run(a + i * TAU / 6); else { run(a); if (ab.rank >= 5) run(a + Math.PI); }
    });
  }},
  rubble: {cast(w, ab, s) {
    const p = w.p, f0 = w.nearest(420); if (!f0) return false; const big = w.forkIs(ab, 'boulder'), sn = s.n - (ab.ult ? 4 : 0), n = big ? ab.ult ? 3 : 1 : s.n, a0 = w.aim(f0), seen = new Set(), sweep = q => { if (ab.ult) w.sweep(ab, q); }; w.act('right', w.aim(f0), .42);
    for (let i = 0; i < n; i++) {
      const f = i ? (w.nearest(420, q => !seen.has(q.id) && q.crack > 0) || w.nearest(420, q => !seen.has(q.id)) || f0) : (w.nearest(420, q => q.crack > 0) || f0); seen.add(f.id); const a = ab.ult ? a0 + (i - (n - 1) / 2) * (big ? .5 : .19) : w.aim(f) + (i && f === f0 ? (i % 2 ? .22 : -.22) * Math.ceil(i / 2) : 0);
      if (big) w.shoot({x: p.x, y: p.y, ang: a, speed: 165, life: 3.4, r: (30 + 6 * sn) * (ab.ult ? 1.35 : 1) * w.mul.area, pierce: 999, src: ab.id, kind: 'boulder', dmg: s.dmg * 1.3 * (1 + .25 * (sn - 1)), on(q, h) { sweep(q); w.hit(q, h.dmg, src(ab.id)); w.addCrack(q, ab.ult ? 2 : 1, h.dmg, src(ab.id)); w.push(q, Math.atan2(h.vy, h.vx) + .8, 160); }});
      else w.shoot({x: p.x, y: p.y, ang: a, speed: s.speed, life: 1.8, r: (ab.ult ? 34 : 22) * w.mul.area, pierce: s.pierce, src: ab.id, kind: 'slab', big: ab.ult, dmg: s.dmg, on(q, h) { const was = q.crack; w.hit(q, h.dmg, was && w.aug.shakenloose ? {src: ab.id, loose: true} : src(ab.id)); if (was) { w.shatter(q, 0); if (w.forkIs(ab, 'shrapnel')) w.shards(q.x, q.y, 4, h.dmg * .45, ab.id, 1); } else w.push(q, Math.atan2(h.vy, h.vx), 120); sweep(q); }});
    }
    w.strikeForce(1);
  }},
  beatdown: {
    own(w, ab) { w.shatterHooks.push((f, by) => { if (ab.ult && by === ab.id) w.addForce(4); }); },
    cast(w, ab, s) { const old = ab.fork && ab.st.f, stay = old && !old.dead && !old.held && Math.hypot(old.x - w.p.x, old.y - w.p.y) < s.range + old.r, f = stay ? old : w.toughest(s.range); if (!f) return false; ab.st.f = f; ab.st.left = s.blows + (ab.twice && ab.st.left > 0 ? ab.st.left : 0); ab.st.k = 0; if (!stay) ab.st.hard = 1; ab.st.total = 0; },
    step(w, ab, s, dt) {
      const st = ab.st; if (!st.left) return; st.k -= dt; if (st.k > 0) return; st.k += .2;
      if (!st.f || st.f.dead) { st.f = w.toughest(s.range); st.hard = 1; if (!st.f) { st.left = 0; return; } }
      const f = st.f, a = w.aim(f); st.left--; st.total++; w.act(st.left % 2 ? 'left' : 'right', a, .19); w.boom('jab', f.x, f.y - f.z, 26 + f.r * .5, {ang: a, x0: w.p.x, y0: w.p.y});
      const was = f.breaking; w.hit(f, s.dmg * st.hard, src(ab.id)); if (!f.dead) w.addCrack(f, 1, s.dmg * st.hard, src(ab.id)); w.addForce(1.5); if (ab.ult) { const r = 88 * w.mul.area; w.boom('slam', f.x, f.y, r, {small: true}); for (const q of w.near(f.x, f.y, r).slice(0, 16)) if (q !== f && !q.dead) { w.hit(q, s.dmg * st.hard * .6, src(ab.id)); w.addCrack(q, 1, s.dmg * st.hard * .6, src(ab.id)); } }
      if (f.breaking && !was) { if (w.forkIs(ab, 'staydown')) st.hard = Math.min(st.hard * 1.15, 2.02); if (w.forkIs(ab, 'whosnext') && st.total < 20) { st.left += 2; st.f = w.toughest(s.range, new Set([f.id])) || f; } }
    }},

  // ═════════ CHARGE
  overdrive: {
    cast(w, ab, s) { if (!w.nearest(320)) return false; ab.st.on = s.dur; ab.st.extra = 0; ab.st.k = 0; w.act('roar', undefined, .4, true); w.boom('ignite', w.p.x, w.p.y, 70); ab.cd = 0; },
    own(w, ab) { w.killHooks.push(() => { if (ab.st.on > 0 && w.forkIs(ab, 'redline') && ab.st.extra < 5) { ab.st.on += .1; ab.st.extra += .1; } }); },
    step(w, ab, s, dt) {
      const st = ab.st, blast = () => { w.boom('ignite', w.p.x, w.p.y, 260); for (const f of w.near(w.p.x, w.p.y, 270 * w.mul.area).slice()) if (f.charge) w.overload(f, 0, 1.25); }; if (ab.ult) { st.on = 1 + dt; st.extra = Math.max(0, (st.extra || 0) - dt * .8); if ((st.beat = (st.beat || 0) + dt) > 4.5) { st.beat = 0; if (w.forkIs(ab, 'backdraft')) blast(); } } w.odOn = st.on > 0 ? st.on : 0; if (!(st.on > 0)) return; st.on -= dt; ab.cd = Math.max(ab.cd, .1); st.k = (st.k || 0) - dt;
      if (st.k <= 0) { st.k += s.rate / (ab.ult && w.forkIs(ab, 'redline') ? 1 + st.extra * .2 : 1); const f = w.nearest(s.range); if (f) { const p = w.p, a = w.aim(f); for (let i = 0; i < s.waves; i++) w.shoot({x: p.x, y: p.y, ang: a + (i - (s.waves - 1) / 2) * .3, speed: 330, life: s.range / 330, r: s.w * .5 * w.mul.area, pierce: 99, src: ab.id, kind: 'flame', dmg: s.dmg, on(q, h) { w.hit(q, h.dmg, src(ab.id)); w.addCharge(q, 1, h.dmg, src(ab.id)); if (ab.ult) w.addTremor(q, h.dmg, src(ab.id)); }}); w.addForce(1.6); st.side = !st.side; w.act(st.side ? 'left' : 'right', a, .3); } }
      if (st.on <= 0) { st.on = 0; w.odOn = 0; ab.cd = s.cd; if (w.forkIs(ab, 'backdraft')) blast(); }
    }},
  liveground: {
    own(w, ab) { ab.st.blow = (z, mul) => w.later(.03, () => { const r = 96 * w.mul.area; w.boom('boom', z.x, z.y, r, {n: mul}); for (const f of w.near(z.x, z.y, r).slice()) w.hit(f, ab.s.dmg * mul, {src: ab.id, kw: 'charge', gen: 1}); });
      w.crashHooks.push((x, y) => { if (!w.forkIs(ab, 'powderkeg')) return; for (const z of w.zones) if (z.kind === 'live' && !z.gone && (z.x - x) ** 2 + (z.y - y) ** 2 < (z.r + 12) ** 2) { if (ab.ult) { if (w.t < (z.hot || 0)) continue; z.hot = w.t + 1; ab.st.blow(z, 5); break; } z.gone = true; ab.st.blow(z, 8); break; } }); },
    cast(w, ab, s) {
      const at = []; for (let i = 0; i < s.n; i++) { const c = w.thickest(330, s.r, at); if (c) at.push(c); } if (!at.length) return false; w.act('hammer', w.aim(at[0]), .45); let n = 0;
      for (const c of at) { n += c.n; w.boom('live', c.x, c.y, s.r); w.zone({x: c.x, y: c.y, r: s.r, life: s.life * (w.forkIs(ab, 'slowburn') ? 2 : 1), every: .5, k: .02, kind: 'live', end: z => { if (!z.gone && w.forkIs(ab, 'powderkeg')) ab.st.blow(z, 5); },
        move: ab.rank >= 5 ? (z, dt) => { let g = null, bd = 260 ** 2; for (const f of w.near(z.x, z.y, 260)) { const d = (f.x - z.x) ** 2 + (f.y - z.y) ** 2; if (d < bd) { bd = d; g = f; } } if (g && bd > 100) { const d = Math.sqrt(bd); z.x += (g.x - z.x) / d * 70 * dt; z.y += (g.y - z.y) / d * 70 * dt; } } : null,
        tick(z) { if (ab.ult && (z.n = (z.n || 0) + 1) % 2 === 0) { w.boom('upheave', z.x, z.y, z.r, {hot: true}); for (const f of w.near(z.x, z.y, z.r).slice()) { if (f.dead || f.air > 0) continue; w.hit(f, s.dmg * 1.5, src(ab.id)); w.addCharge(f, 1, s.dmg, src(ab.id)); if (!f.dead) w.launch(f, {src: ab.id, dmg: s.dmg * 2, ang: Math.atan2(f.y - z.y, f.x - z.x), throw: 40}); } return; } for (const f of w.near(z.x, z.y, z.r).slice()) if (!(f.air > 0) && w.touch(f, 'live', .4)) { w.hit(f, s.dmg, src(ab.id)); w.addCharge(f, 1, s.dmg, src(ab.id)); } }}); }
      w.strikeForce(Math.min(8, n));
    }},
  roar: {cast(w, ab, s) {
    const f = w.nearest(s.r * .9); if (!f) return false; const a = w.aim(f), go = () => { ab.st.n = (ab.st.n || 0) + 1; const p = w.p, full = w.forkIs(ab, 'fulllungs') && (ab.st.n % 3 === 0 || w.force >= 50), arc = full ? TAU : s.arc; if (ab.ult) for (const f of w.grid.cone(p.x, p.y, a, s.r, arc, []).slice()) if (f.charge >= 8) w.later(Math.hypot(f.x - p.x, f.y - p.y) / 1600, () => { if (!f.dead) w.overload(f, 0); }); const n = w.strike(w.grid.cone(p.x, p.y, a, s.r, arc, []), s.dmg, {src: ab.id, charges: s.charges, push: 70}); w.strikeForce(n); w.boom('roar', p.x, p.y, s.r, {ang: a, arc}); w.strikeLamps(p.x + Math.cos(a) * 80, p.y + Math.sin(a) * 80, 90); };
    w.act('roar', a, .6, true); go(); if (ab.rank >= 5) w.later(.45, go);
  }},
  flashpoint: {cast(w, ab, s) {
    const p = w.p, r0 = s.r * w.slamArea(); const l = w.near(p.x, p.y, r0); if (!l.length) return false; let burning = 0; for (const f of l) if (f.charge >= 3) burning++; if (burning < 3 && (ab.st.wait = (ab.st.wait || 0) + 1) < 14) return false; ab.st.wait = 0; w.act('hammer', undefined, .5, true);
    w.slam(ab, p.x, p.y, (d, ar, B0) => { const flash = (wide, B) => { const r = r0 * ar * wide, list = w.near(p.x, p.y, r).slice(); w.boom('ignite', p.x, p.y, r, {burst: !!B});
      list.forEach((f, i) => { const was = f.charge; if (was) { w.later((i % 12) * .018, () => { const n = w.overload(f, 0, d * (ab.rank >= 5 ? 1.5 : 1) * (ab.twice ? 2 : 1), w.forkIs(ab, 'wildfire') ? .5 : 0); if (w.forkIs(ab, 'crucible') && !f.dead) w.addCrack(f, Math.floor(n / 2), s.dmg * 1.5, src(ab.id)); if (ab.ult && !f.dead) w.addCrack(f, 2, s.dmg * 1.5, src(ab.id)); }); } else { w.addCharge(f, 2, s.dmg, src(ab.id)); } });
      w.slamHit(list, s.dmg * d, src(ab.id), B); w.strikeLamps(p.x, p.y, r); }; flash(1, B0); if (ab.ult) { w.later(.45, () => flash(1.3, null)); w.later(.9, () => flash(1.6, null)); } });
  }},
  debris: {
    cast(w, ab, s) { if (!w.nearest(220)) return false; ab.st.on = s.dur; ab.st.fly = 0; ab.cd = 0; w.act('hammer', undefined, .4); },
    own(w, ab) { ab.st.fling = () => { if (!w.forkIs(ab, 'letfly')) return; const p = w.p, n = ab.s.n; for (let i = 0; i < n; i++) { const a = ab.st.a + i / n * TAU; w.shoot({x: p.x + Math.cos(a) * ab.s.orbit, y: p.y + Math.sin(a) * ab.s.orbit, ang: a, speed: 300, life: 1.15, r: 22, pierce: 5, src: ab.id, kind: 'chunk', dmg: ab.s.dmg * 2, on(q, h) { w.hit(q, h.dmg, src(ab.id)); if (q.dead) return; if (q.charge) w.overload(q, 0); else w.addCharge(q, 3, h.dmg, src(ab.id)); }}); } }; w.burstHooks.push(() => { if (ab.st.on > 0) ab.st.fling(); }); },
    step(w, ab, s, dt) {
      const p = w.p, st = ab.st; if (!(st.on > 0)) return; if (ab.rank < 5) st.on -= dt; ab.cd = Math.max(ab.cd, .1); st.a = (st.a || 0) + s.spin * w.mul.tempo * dt; const outer = w.forkIs(ab, 'outerring'); st.n = s.n; st.outer = outer; if (w.forkIs(ab, 'letfly') && (st.fly = (st.fly || 0) + dt) >= Math.min(4, s.dur) - .02) { st.fly = 0; st.fling(); } if (st.on <= 0) { st.on = 0; ab.cd = s.cd; return; }
      for (let ring = 0; ring < (outer ? 2 : 1); ring++) for (let i = 0; i < s.n; i++) { const a = (ring ? -st.a * .8 : st.a) + i / s.n * TAU, o = s.orbit * (ring ? 1.6 : 1), x = p.x + Math.cos(a) * o, y = p.y + Math.sin(a) * o; for (const f of w.near(x, y, s.r).slice()) if (!f.dead && !(f.air > 0) && w.touch(f, 'debris' + ring, ab.ult ? .6 : .85)) { w.hit(f, s.dmg, src(ab.id)); if (f.dead) continue; if (f.charge >= 6) w.overload(f, 0); else w.addCharge(f, 1, s.dmg, src(ab.id)); if (ab.ult) w.sweep(ab, f); w.push(f, a, 50); } }
    }},

  // ═════════ LAUNCH
  thunderclap: {cast(w, ab, s) {
    const f0 = w.nearest(s.r * .85); if (!f0) return false; const p = w.p, imp = w.forkIs(ab, 'implosion'), clap = a0 => { w.act('clap', a0, .5, true); let n = 0;
    for (const a of w.forkIs(ab, 'backblast') ? [a0, a0 + Math.PI] : [a0]) {
      const cx = p.x + Math.cos(a) * 95, cy = p.y + Math.sin(a) * 95; w.boom('clap', p.x, p.y, s.r, {ang: a, arc: s.arc, imp});
      for (const f of w.grid.cone(p.x, p.y, a, s.r * (imp ? 1.25 : 1), s.arc, []).slice()) { if (f.dead) continue; n++; w.hit(f, s.dmg, src(ab.id)); const q = imp ? Math.atan2(cy - f.y, cx - f.x) : w.aim(f); w.launch(f, {src: ab.id, dmg: s.dmg, ang: q, throw: imp ? Math.hypot(cx - f.x, cy - f.y) : s.throw, hard: ab.rank >= 5 ? 1.75 : 1}); }          // with the flat part of a Crash on top, 60% harder
      w.strikeLamps(cx, cy, 90);
    }
    w.strikeForce(n); if (ab.ult) w.addForce(4); };
    const a = w.aim(f0); clap(a); if (ab.ult) { w.later(.28, () => clap(a + 2.094)); w.later(.56, () => clap(a - 2.094)); }
  }},
  skyvault: {cast(w, ab, s) {                    // straight up, straight down: you keep steering, at your own pace
    const p = w.p; if (p.air > 0 || w.near(p.x, p.y, s.r * .85).length < 2) return false; ab.st.again = 0;
    const throwUp = (mul, r, B, time) => { const l = w.near(p.x, p.y, r).slice(); w.slamHit(l, s.dmg * mul, {src: ab.id}, B); for (const f of l) if (!f.dead) w.launch(f, {src: ab.id, dmg: s.dmg * mul, ang: w.aim(f), throw: 60, time}); w.strikeLamps(p.x, p.y, r); };
    const up = () => { p.air = p.airT = s.air; w.act('leap', undefined, s.air, true); w.boom('leap', p.x, p.y, 40); if (ab.rank >= 5) { throwUp(.6, s.r, null, s.air + .1); w.boom('slam', p.x, p.y, s.r * .8, {small: true}); }
      w.onLand = () => { w.onLand = null; w.act('land', undefined, .25, true); const n = w.near(p.x, p.y, s.r).length;
        w.slam(ab, p.x, p.y, (d, ar, B) => { const r = s.r * w.slamArea() * ar; w.boom('slam', p.x, p.y, r, {burst: !!B}); throwUp(d, r, B); if (w.forkIs(ab, 'spike')) w.later(.2, () => { for (const f of w.near(p.x, p.y, r * 1.9).slice()) if (f.air > 0) w.crash(f, 0, 2); }); if (ab.ult) { const x = p.x, y = p.y, R1 = r * 2.1; w.later(.12, () => { w.boom('ring', x, y, R1, {kw: 'tremor', big: true}); for (const f of w.near(x, y, R1).slice()) w.later(Math.hypot(f.x - x, f.y - y) / 620, () => { if (f.dead) return; w.hit(f, s.dmg * .25, src(ab.id)); w.addTremor(f, s.dmg * .35, src(ab.id)); }); }); } });
        if (w.forkIs(ab, 'again') && n >= 5 && ab.st.again < 2) { ab.st.again++; w.later(.06, up); } }; };
    up();
  }},
  skyhook: {cast(w, ab, s) {
    const jug = w.forkIs(ab, 'juggle'), seen = new Set(); let n = 0;
    for (let i = 0; i < s.n; i++) { const f = (jug && w.nearest(s.range * 1.5, q => q.air > 0 && !seen.has(q.id))) || w.nearest(s.range, q => !seen.has(q.id) && (jug || !(q.air > 0))); if (!f) break; seen.add(f.id); n++; const up = f.air > 0, a = w.aim(f), d = s.dmg * (jug && up ? 2 : 1); if (n === 1) w.act('right', a, .42); w.boom('hook', f.x, f.y - f.z, 40, {ang: a}); w.hit(f, d, src(ab.id)); if (ab.ult) { const r = 104 * w.mul.area, crew = w.near(f.x, f.y, r).filter(q => q !== f && !q.dead && !q.boss && !q.held && !(q.air > 0)).slice(0, 11); w.boom('upheave', f.x, f.y, r); for (const q of crew) { seen.add(q.id); w.hit(q, d * .6, src(ab.id)); if (!q.dead) w.launch(q, {src: ab.id, dmg: d * .6, ang: a, throw: 46, time: 1, wide: 1.2, mirror: true}); } w.later(.05, () => { const l = [f, ...crew].filter(q => !q.dead); if (l.length > 1) w.pileUp(l, {src: ab.id, extra: 4}); }); } if (f.dead) continue; const bowl = w.forkIs(ab, 'bowling'); w.launch(f, {src: ab.id, dmg: d, ang: a, throw: bowl ? 290 : 46, time: bowl ? .7 : 1, wide: 1.5, bowl: bowl ? .8 : 0}); if (jug && !up) w.later(.45, () => { if (f.dead || !(f.air > 0)) return; w.boom('hook', f.x, f.y - f.z, 40, {ang: a}); w.hit(f, s.dmg * 2, src(ab.id)); if (!f.dead) w.launch(f, {src: ab.id, dmg: s.dmg * 2, ang: a, throw: 46, time: 1, wide: 1.5}); }); }
    if (!n) return false; w.strikeForce(n);
  }},
  upheaval: {cast(w, ab, s) {
    const seen = w.foes.filter(f => !f.dead && !(f.air > 0) && !f.held && w.inView(f)); if (!seen.length) return false; w.act('hammer', undefined, .45); let left = 4, thrown = 0;
    const burst = (x, y) => {
      w.boom('upheave', x, y, s.r); const list = w.near(x, y, s.r).slice(); let n = 0;
      for (const f of list) { if (f.dead || f.air > 0) continue; n++; w.hit(f, s.dmg, src(ab.id)); if (!f.dead) w.launch(f, {src: ab.id, dmg: s.dmg, ang: Math.atan2(f.y - y, f.x - x), throw: 34}); if (ab.ult) w.addCrack(f, 2, s.dmg, src(ab.id)); } thrown += n; w.strikeLamps(x, y, s.r);
      if (ab.rank >= 5) w.later(.6, () => { w.boom('slam', x, y, s.r * 1.15, {small: true}); for (const f of w.near(x, y, s.r * 1.15).slice()) w.hit(f, s.dmg * .6, src(ab.id)); });
      if (w.forkIs(ab, 'breakwater')) w.zone({x, y, r: s.r * .8, life: 3, every: .12, k: .3, kind: 'slabup', tick(z) { for (const f of w.near(x, y, z.r).slice()) { if (f.air > 0 || f.dead) continue; w.push(f, Math.atan2(f.y - y, f.x - x), 90); if (w.touch(f, 'slabup', .8)) { w.hit(f, s.dmg * .25, src(ab.id)); w.addCrack(f, 1, s.dmg * .5, src(ab.id)); } } }});
      if (w.forkIs(ab, 'ripple') && n >= 4 && left > 0) { left--; const a = w.rnd() * TAU; w.later(.14, () => burst(x + Math.cos(a) * s.r * 1.7, y + Math.sin(a) * s.r * 1.7)); }
    };
    for (let i = 0; i < s.n; i++) w.later(i * (ab.ult ? .07 : .16), () => { const l = seen.filter(f => !f.dead && !(f.air > 0) && !f.held); if (!l.length) return; const f = l[w.rnd.int(l.length)]; burst(f.x, f.y); });
    w.strikeForce(Math.min(8, s.n * 2));
  }},
  swat: {cast(w, ab, s) {
    const p = w.p, up = () => w.foes.filter(f => !f.dead && f.air > 0 && w.inView(f)); let list = up(); if (!list.length && !w.nearest(240)) return false; w.act('dive', undefined, .55, true);
    const blows = () => { const hail = w.forkIs(ab, 'bothhands'), hot = w.forkIs(ab, 'hothands'), n = s.n + (hail ? 12 : 0), r0 = s.r * w.slamArea() * (hail ? .8 : hot ? 1.25 : 1); list = up().slice(0, n); if (!list.length) return; w.slam(ab, p.x, p.y, (d, ar, B) => { list.forEach((f, i) => w.later(i * (ab.ult ? .025 : .06), () => { const x = f.x, y = f.y, r = r0 * ar; if (f.air > 0 && !f.dead) w.crash(f, 0); w.boom('slam', x, y, r, {burst: !!B, sky: true, small: !B}); const q = w.near(x, y, r).slice(); w.slamHit(q, s.dmg * d, src(ab.id), B); for (const g of q) { if (g.dead) continue; if (hot) { g.stunT = Math.max(g.stunT, g.boss ? .3 : 1.5); if (w.keys.has('charge')) w.addCharge(g, 3, s.dmg, src(ab.id)); } if (ab.ult) w.addCharge(g, 4, s.dmg, src(ab.id)); if (ab.rank >= 5 && g !== f && !(g.air > 0)) w.launch(g, {src: ab.id, dmg: s.dmg * .6, ang: Math.atan2(g.y - y, g.x - x), throw: 50, gen: 1}); } })); }); };
    if (list.length < (ab.ult ? 10 : 3)) { const seen = new Set(); for (let i = 0; i < (ab.ult ? 12 : 5); i++) { const f = w.nearest(ab.ult ? 420 : 270, q => !seen.has(q.id) && !(q.air > 0)); if (!f) break; seen.add(f.id); w.launch(f, {src: ab.id, dmg: s.dmg * .4, ang: w.aim(f), throw: 20, time: .8}); } w.later(.28, blows); } else blows();
  }},

  // ═════════ TREMOR
  groundpound: {cast(w, ab, s) {
    if (!w.nearest(s.r * .9)) return false; w.act('right', undefined, .45);
    const v = ab.ult ? 700 : 430, wave = () => { const p = w.p, x = p.x, y = p.y; let n = 0; if (ab.ult) w.later(s.r / v + .1, () => { w.boom('ring', x, y, s.r, {kw: 'crack', big: true, back: true}); for (const f of w.near(x, y, s.r).slice()) w.later((s.r - Math.hypot(f.x - x, f.y - y)) / v, () => { if (f.dead) return; w.addCrack(f, 2, s.dmg * 1.5, src(ab.id)); w.hit(f, s.dmg * .6, src(ab.id)); }); }); w.boom('ring', x, y, s.r, {kw: 'tremor', big: true}); for (const f of w.near(x, y, s.r).slice()) { n++; w.later(Math.hypot(f.x - x, f.y - y) / v, () => { if (f.dead) return; if (w.forkIs(ab, 'fracture') && f.tremorT > 0) w.addCrack(f, 1, s.dmg, src(ab.id)); w.hit(f, s.dmg, src(ab.id)); w.addTremor(f, s.dmg, src(ab.id)); }); } w.strikeForce(n); w.strikeLamps(x, y, s.r); };
    wave(); if (w.forkIs(ab, 'secondwave')) w.later(.5, wave);
  }},
  hammerblow: {cast(w, ab, s) {
    const bel = w.forkIs(ab, 'spreadlove'), n = s.n + (bel ? 2 : 0), seen = new Set(), sa = w.slamArea() * (bel ? .8 : 1), pound = (at, t) => { for (const f of at) w.boom('fist', f.x, f.y, s.r * sa, {t}); w.later(t, () => land(at)); }, at = [];
    if (ab.ult) { if (!w.toughest(s.range)) return false; w.act('hammer', undefined, .55); for (let i = 0; i < n; i++) w.later(i * .17, () => { const f = w.toughest(s.range, seen) || w.toughest(s.range); if (!f) return; seen.add(f.id); w.addForce(4); w.act('hammer', w.aim(f), .3); pound([f], .32); }); return; }
     for (let i = 0; i < n; i++) { const f = w.toughest(s.range, seen); if (!f) break; seen.add(f.id); at.push(f); } if (!at.length) return false; w.act('hammer', w.aim(at[0]), .55); pound(at, .45);
    function land(at) { w.slam(ab, at[0].x, at[0].y, (d, ar, B) => { for (const f of at) { const r = s.r * sa * ar, list = w.near(f.x, f.y, r).slice(); w.boom('slam', f.x, f.y, r, {burst: !!B, quake: true}); if (w.forkIs(ab, 'concussion')) for (const q of list) { if (q.tremorT > 0) w.quake(q, 0); q.stunT = Math.max(q.stunT, q.boss ? .3 : 1.2); } w.slamHit(list, s.dmg * d * (bel ? .6 : 1), src(ab.id), B); for (const q of list) if (!q.dead) w.addTremor(q, s.dmg * d * (bel ? .6 : 1), {src: ab.id, mul: 2}); } }); }
  }},
  epicenter: {
    own(w, ab) { w.quakeHooks.push((x, y) => { if (!w.forkIs(ab, 'answering')) return; for (const z of w.zones) if (z.kind === 'epi' && z.t - (z.last || -1) > .24 && (z.x - x) ** 2 + (z.y - y) ** 2 < z.r * z.r) { z.last = z.t; w.later(.05, () => z.tick(z)); } }); },
    cast(w, ab, s) {
      const p = w.p; if (!w.nearest(320)) return false; w.act('hammer', undefined, .5); const twin = w.forkIs(ab, 'twin'), nx = -Math.sin(p.face), ny = Math.cos(p.face), made = [];
      for (const q of twin ? [-1, 1] : [0]) made.push(w.zone({x: p.x + nx * q * 125, y: p.y + ny * q * 125, r: s.r, life: s.life, every: s.rate, k: .1, kind: 'epi', tick(z) { let list = w.near(z.x, z.y, z.r).slice(); w.boom('ring', z.x, z.y, z.r, {kw: 'tremor', small: true}); if (z.mate && !z.mate.gone) { const a = Math.atan2(z.mate.y - z.y, z.mate.x - z.x), l = Math.hypot(z.mate.y - z.y, z.mate.x - z.x); list = list.concat(w.grid.line(z.x, z.y, a, l, 60, [])); w.fxArc(z, z.mate, 'tremor'); } let n = 0; for (const f of list) { if (f.dead) continue; n++; w.hit(f, s.dmg, src(ab.id)); w.addTremor(f, s.dmg, src(ab.id)); } if (n) w.addForce(1.2); if (ab.ult) { const l = w.near(z.x, z.y, z.r * 1.7).filter(f => !f.dead && !f.held && !f.boss && !(f.air > 0)).slice(0, 48); w.boom('pull', z.x, z.y, z.r * 1.5); for (const f of l) w.pull(f, z.x, z.y, .5, 16); w.pileUp(l, src(ab.id)); } }}));
      if (twin) { made[0].mate = made[1]; made[1].mate = made[0]; }
    }},
  pinball: {cast(w, ab, s) {                      // the shot IS the foe he punched: it flies, tumbles, and gets up hurt
    const p = w.p, seen = new Set(), got = []; for (let i = 0; i < s.n; i++) { const f = w.nearest(150, q => !seen.has(q.id) && w.canGrab(q)); if (!f) break; seen.add(f.id); got.push(f); } if (!got.length) return false;
    w.act('left', w.aim(got[0]), .4); w.strikeForce(got.length);
    const ball = (f, a, bounce, kid) => { w.boom('hook', f.x, f.y, 40, {ang: a}); const h = w.shoot({x: f.x, y: f.y, ang: a, speed: s.speed, life: 6, r: 17 * w.mul.area, pierce: bounce, src: ab.id, kind: 'body', art: f.art, size: f.size * f.T.scale, body: f, seek: true, love: true, dmg: s.dmg, back: 0, kids: 0,
      on(q, h) { const had = q.tremorT > 0; w.hit(q, h.dmg, src(ab.id)); if (h.body && !h.body.dead) w.hit(h.body, h.dmg * .4, src(ab.id)); w.boom('ding', q.x, q.y, 24); const went = had && (q.dead || w.quake(q, 0)); if (went && w.forkIs(ab, 'keepsgoing') && h.back < 8) { h.back++; h.pierce++; } if (w.forkIs(ab, 'bowlover') && !q.dead) w.addTremor(q, h.dmg, src(ab.id)); h.target = null; const joins = ab.ult && !kid && h.kids < 6 && !q.dead && w.canGrab(q); if (!joins && w.forkIs(ab, 'bowlover') && !q.dead && w.keys.has('launch')) w.launch(q, {src: ab.id, dmg: h.dmg, ang: Math.atan2(h.vy, h.vx), throw: 60}); if (joins) { h.kids++; ball(q, Math.atan2(h.vy, h.vx) + (h.kids % 2 ? 1 : -1) * 1.1, Math.ceil(s.bounce / 2), true); } },
      end(h) { const b = h.body; if (b && !b.dead) { b.held = null; b.stunT = .4; w.hit(b, h.dmg, src(ab.id)); if (ab.ult && !b.dead) w.launch(b, {src: ab.id, dmg: h.dmg, ang: Math.atan2(h.vy, h.vx), throw: 50}); } }}); h.seen.add(f.id); h.own = f.id; f.held = h; };
    for (const f of got) ball(f, w.aim(f), s.bounce, false);
  }},
  earthquake: {cast(w, ab, s) {
    const p = w.p, all = () => w.foes.filter(f => !f.dead && f.tremorT > 0 && w.inView(f)); let marked = all(); if (ab.cd <= 0 && marked.length < 8 && (ab.st.wait = (ab.st.wait || 0) + 1) < 30) return false; if (!marked.length && !w.nearest(s.r)) return false; ab.st.wait = 0; w.act('hammer', undefined, .75, true);
    w.slam(ab, p.x, p.y, (d0, ar, B0) => { const shock = (d, B) => { const loud = Math.min(ab.rank >= 5 ? 8 : 5, 1 + s.loud * Math.max(0, marked.length - 1)); w.boom('ring', p.x, p.y, 520, {kw: 'tremor', big: true, last: true}); for (const f of marked) { f.loud = loud * d; f.loudT = w.t + .5; }          // killed before its turn comes, it still Quakes this loud
      marked.forEach((f, i) => w.later((i % 24) * .016, () => { if (f.dead || !(f.tremorT > 0)) return; f.loudT = 0; w.quake(f, 0, false, false, 1, loud * d); if (!f.dead && !f.boss && w.forkIs(ab, 'swallowed') && f.hp < f.maxHp * .3) w.hit(f, (f.hp + 1) * 1.4, {src: ab.id, kw: 'tremor', gen: 2}); }));
      const near = w.near(p.x, p.y, s.r * w.slamArea() * ar).slice(); w.slamHit(near, s.dmg * d, src(ab.id), B); for (const f of near) if (!f.dead && !(f.tremorT > 0)) w.addTremor(f, s.dmg, src(ab.id));
      if (w.forkIs(ab, 'neversettles')) { const l = marked; w.later(1, () => { for (const f of l) if (!f.dead) w.addTremor(f, s.dmg * 1.5, src(ab.id)); }); }
      if (ab.ult) for (const f of w.foes) if (!f.dead && !f.held && w.inView(f)) { w.addCharge(f, 3, s.dmg * .2, src(ab.id)); if (!(f.tremorT > 0)) w.addTremor(f, s.dmg * .3, src(ab.id)); } };
      shock(d0, B0); if (ab.ult) for (const t of [1.1, 2.2]) w.later(t, () => { marked = all(); w.act('hammer', undefined, .5, true); shock(d0 * .3, null); }); });
  }},

  // ═════════ PILE
  clothesline: {cast(w, ab, s) {
    const f = w.nearest(s.len * .9); if (!f) return false; const p = w.p, a = w.aim(f); w.act('left', a, .45); let list = [];
    if (ab.ult) {
      const turns = w.forkIs(ab, 'botharms') ? 2 : 1, T = .42; w.strikeForce(w.near(p.x, p.y, s.len).length);
      for (let t = 0; t < turns; t++) { for (const q of w.near(p.x, p.y, s.len).slice()) w.later(t * T + ((w.aim(q) - a) % TAU + TAU) % TAU / TAU * T, () => { if (!q.dead) w.strike([q], s.dmg * (t ? .6 : 1), {src: ab.id, cracks: 2}); }); for (let k = 0; k < 6; k++) w.later(t * T + k / 6 * T, () => { const b = a + k / 6 * TAU; w.boom('lash', p.x, p.y, s.len, {ang: b, w: s.w}); w.act(k % 2 ? 'right' : 'left', b, .12); w.strikeLamps(p.x + Math.cos(b) * s.len * .6, p.y + Math.sin(b) * s.len * .6, 60); }); }
      w.later(turns * T + .02, () => { for (const c of w.pileUp(w.near(p.x, p.y, s.len).slice(), {src: ab.id, extra: 6})) if (w.forkIs(ab, 'rough')) for (const q of c.m.slice()) w.drag(q, c.m[0].x, c.m[0].y, .3, 30); }); return;
    }
    for (const b of w.forkIs(ab, 'botharms') ? [a, a + Math.PI] : [a]) { list = list.concat(w.grid.line(p.x, p.y, b, s.len, s.w, []).slice()); w.boom('lash', p.x, p.y, s.len, {ang: b, w: s.w}); w.strikeLamps(p.x + Math.cos(b) * s.len * .6, p.y + Math.sin(b) * s.len * .6, 60); }
    w.strikeForce(w.strike(list, s.dmg, src(ab.id))); const heaps = w.pileUp(list, {src: ab.id, extra: ab.rank >= 5 ? 6 : 0});
    if (w.forkIs(ab, 'rough')) for (const c of heaps) { const k = c.m.length; let x = 0, y = 0; for (const f of c.m) { x += f.x / k; y += f.y / k; } for (const f of c.m.slice()) w.drag(f, x, y, .3, 30); }
  }},
  undertow: {cast(w, ab, s) {
    const p = w.p; if (w.near(p.x, p.y, s.r).length < 2 && !w.piles.length) return false; w.act('clap', undefined, .5, true);
    const haul = () => { const list = w.near(p.x, p.y, s.r).slice(); for (const c of w.piles) for (const f of c.m) if (!list.includes(f) && Math.hypot(f.x - p.x, f.y - p.y) < s.r * 2) list.push(f); w.boom('pull', p.x, p.y, s.r);
      let n = 0; for (const f of list) { if (f.dead) continue; n++; w.hit(f, s.dmg, src(ab.id)); if (f.dead) continue; if (ab.ult) w.addTremor(f, s.dmg, {src: ab.id, mul: .2}); w.drag(f, p.x, p.y, .3, 52); f.stunT = Math.max(f.stunT, ab.ult ? .9 : .55); }
      if (ab.ult) list.forEach((f, i) => w.later(.36 + (i % 24) * .016, () => { if (!f.dead && f.tremorT > 0) w.quake(f, 0); }));
      w.strikeForce(n); if (w.forkIs(ab, 'roundup')) w.pileUp(list, src(ab.id));
      if (w.forkIs(ab, 'headtohead')) w.later(.32, () => { const c = w.near(p.x, p.y, 120).slice(), k = 1 + .25 * Math.min(12, c.length); w.boom('slam', p.x, p.y, 110, {small: true}); for (const f of c) w.hit(f, s.dmg * k, src(ab.id)); }); };
    haul(); if (ab.rank >= 5) w.later(.7, haul);
  }},
  ragdoll: {
    cast(w, ab, s) {
      const st = ab.st, got = []; if (st.on > 0) return false; for (let i = 0; i < s.hands; i++) { const f = w.nearest(140, q => !got.includes(q) && w.canGrab(q)); if (f) got.push(f); } if (!got.length) return false;
      st.on = s.dur; st.pile = null; st.grow = 0; st.a = w.aim(got[0]); st.dolls = Array.from({length: s.hands}, (_, i) => { const f = got[i] || got[0]; if (got[i]) f.held = st; const z = f.size * f.T.scale; return {f: got[i] || null, art: f.art, size: z, z}; }); ab.cd = 0; w.boom('grab', got[0].x, got[0].y, 40);
    },
    step(w, ab, s, dt) {
      const st = ab.st; if (!(st.on > 0)) return; st.on -= dt; ab.cd = Math.max(ab.cd, .1); st.a += s.spin * w.mul.tempo * dt; const far = w.forkIs(ab, 'longreach'), G = ab.ult ? st.grow || 0 : 0, o = s.orbit * (far ? 1.5 : 1) * (1 + .3 * G), r = s.r * (far ? 1.35 : 1) * (1 + G), p = w.p, hard = (ab.twice ? 2 : 1) * (1 + G); st.o = o; st.r = r; if (G) for (const D of st.dolls) D.size = D.z * (1 + G);
      st.dolls.forEach((D, i) => { const a = st.a + i / st.dolls.length * TAU, b = D.f; if (b) { b.x = p.x + Math.cos(a) * o; b.y = p.y + Math.sin(a) * o; }
        for (const u of [1, .62]) { const x = p.x + Math.cos(a) * o * u, y = p.y + Math.sin(a) * o * u; for (const f of w.near(x, y, u === 1 ? r : r * .6).slice()) { if (f.dead || f.held || !w.touch(f, 'doll', .8)) continue; w.hit(f, s.dmg * (u === 1 ? 1 : .6) * hard, src(ab.id)); if (ab.ult) st.grow = Math.min(1, (st.grow || 0) + .035); w.addForce(.7); if (b && !b.dead) w.hit(b, s.dmg * .15, src(ab.id)); if (f.dead) continue; if (ab.ult || w.forkIs(ab, 'liveweight') && w.keys.has('charge')) w.addCharge(f, ab.ult && w.forkIs(ab, 'liveweight') ? 2 : 1, s.dmg, src(ab.id)); st.pile = w.pileAll([f], {src: ab.id, into: st.pile && w.piles.includes(st.pile) ? st.pile : null}); st.pile.open = true; w.push(f, a + 1.2, 130); } if (u === 1) w.strikeLamps(x, y, r); } });
      if (st.on <= 0) { st.on = 0; ab.cd = s.cd; const c = w.forkIs(ab, 'liveweight') && w.thickest(330, 80); st.dolls.forEach((D, i) => { const b = D.f, at = st.a + i / st.dolls.length * TAU, x = p.x + Math.cos(at) * o, y = p.y + Math.sin(at) * o, a = c ? Math.atan2(c.y - y, c.x - x) : at + 1.2;          // dead or not, what is in his hand gets thrown, from that hand
        const h = w.shoot({x, y, ang: a, speed: 330, life: c ? Math.max(.2, Math.hypot(c.x - x, c.y - y) / 330) : .75, r: 24 * w.mul.area, pierce: 99, src: ab.id, kind: 'body', col: 'pile', art: D.art, size: D.size, body: b, dmg: s.dmg * hard, on(q, h) { w.hit(q, h.dmg, src(ab.id)); w.push(q, Math.atan2(h.vy, h.vx), 200); },
          end(h) { const f = h.body; if (f && !f.dead) { f.held = null; f.stunT = .4; w.hit(f, h.dmg, src(ab.id)); } if (!c) return; const r = 92 * w.mul.area, l = w.near(h.x, h.y, r).slice(); w.boom('slam', h.x, h.y, r, {small: true, links: true}); for (const q of l) w.hit(q, h.dmg * 4, src(ab.id)); w.pileUp(l.filter(q => !q.dead), {src: ab.id}); }}); if (b) { h.seen.add(b.id); b.held = h; } }); }
    }},
  fastball: {cast(w, ab, s) {
    const pitch = () => {
    const p = w.p, r0 = s.r * w.slamArea(), at = []; for (let i = 0; i < s.n; i++) { const c = w.thickest(s.range, r0, at); if (c) at.push(c); } if (!at.length || at[0].n < 2) return false; w.act('hammer', w.aim(at[0]), .5, true); const used = [];
    for (const c of at) { const f = w.nearest(150, q => !used.includes(q) && w.canGrab(q)); used.push(f); if (f) f.held = c; w.boom('fastball', c.x, c.y, r0, {t: .42, x0: p.x, y0: p.y, art: f ? f.art : null, size: f ? f.size * f.T.scale : 0}); }      // nobody in reach: he throws a piece of the street
    w.later(.42, () => { at.forEach((c, i) => { const f = used[i]; if (f && !f.dead) { f.held = null; f.x = c.x; f.y = c.y; } }); w.slam(ab, at[0].x, at[0].y, (d, ar, B) => { for (const c of at) { const r = r0 * ar, list = w.near(c.x, c.y, r).slice(); for (const f of used) if (f && !f.dead && !list.includes(f) && Math.hypot(f.x - c.x, f.y - c.y) < r) list.push(f); w.slamHit(list, s.dmg * d, src(ab.id), B); w.boom('slam', c.x, c.y, r, {burst: !!B, links: true}); const alive = list.filter(f => !f.dead); for (const f of alive) { if (!f.boss) f.rootT = s.root; else f.stunT = Math.max(f.stunT, .3); f.pinned = w.forkIs(ab, 'dogpile'); if (f.boss && f.pinned) f.rootT = s.root * .5; f.haul = w.forkIs(ab, 'comehere') && !f.boss; } w.pileUp(alive, {src: ab.id, extra: 4}); } }); }); };
    if (pitch() === false) return false; if (ab.ult) { w.addForce(6); for (const t of [.55, 1.1]) w.later(t, () => { if (pitch() !== false) w.addForce(6); }); }
  }},
  breakapart: {own(w, ab) { w.crashHooks.push((x, y, f) => { const L = f.lid; if (!L) return; f.lid = null; w.cur = ab; w.boom('slam', x, y, L.r, {small: true, links: true}); w.cur = null; w.slamHit(w.near(x, y, L.r), L.dmg, src(ab.id), null); }); }, cast(w, ab, s) {
    let total = 0; for (const c of w.piles) total += c.m.length; const p = w.p; if (total < 3) { const l = w.near(p.x, p.y, (ab.ult ? 260 : 150) * w.mul.area).filter(f => !f.dead && !f.held).slice(0, ab.ult ? 24 : 8); if (l.length < 3) return false; w.pileUp(l, {src: ab.id}); } w.act('roar', undefined, .55, true);
    let all = null; w.slam(ab, p.x, p.y, (d, ar, B) => {
      if (!all) { all = []; for (const c of w.piles) for (const f of c.m) if (!f.dead) all.push(f); for (const c of w.piles) w.snapPile(c); }          // a Burst that strikes twice hits the same foes again
      const loud = ab.rank >= 5 ? 1 + .05 * Math.min(40, all.length) : 1, r = s.r * w.slamArea() * ar, again = []; w.boom('snap', p.x, p.y, 60);
      all.forEach((f, i) => w.later((i % 16) * .02, () => { if (f.dead) return; const x = f.x, y = f.y, list = w.near(x, y, r).slice(); w.boom('slam', x, y, r, {burst: !!B, small: true, links: true}); if (w.has('rough')) w.addCrack(f, 2, s.dmg, src(ab.id)); w.slamHit(list, s.dmg * d * loud * .62, {src: ab.id, cracks: w.forkIs(ab, 'splinters') ? 1 : 0}, B); if (ab.ult) f.lid = {dmg: s.dmg * d * loud * .62, r: r * 1.4}; if (!f.dead && w.keys.has('launch')) w.launch(f, {src: ab.id, dmg: s.dmg * d, ang: w.aim(f), throw: ab.ult ? 120 : 70}); if (w.forkIs(ab, 'heapagain')) for (const q of list) if (!q.dead) again.push(q); }));
      if (w.forkIs(ab, 'heapagain')) w.later(.45, () => { const u = [...new Set(again)].filter(f => !f.dead); while (u.length > 1) w.pileAll(u.splice(0, 12), {src: ab.id, extra: 4}); });
    });
  }},

  // ═════════ FORCE
  flywheel: {
    cast(w, ab, s) { if (!w.nearest(260) && w.p.guards >= w.guardMax()) return false; w.addGuard(s.guards); ab.st.on = s.dur * (w.forkIs(ab, 'friction') ? 2 : 1); w.act('guard', undefined, .8); ab.cd = 0; w.boom('wheel', w.p.x, w.p.y, s.r); },
    step(w, ab, s, dt) { const st = ab.st, fr = w.forkIs(ab, 'friction'); if (ab.ult) { st.on = 1 + dt; if ((st.g = (st.g ?? 99) + dt * w.mul.tempo) >= s.cd * .5) { st.g = 0; w.addGuard(s.guards); } } if (!(st.on > 0)) return; st.on -= dt; ab.cd = Math.max(ab.cd, .1); const p = w.p; for (const f of w.near(p.x, p.y, s.r).slice()) if (!f.dead && !(f.air > 0) && w.touch(f, 'wheel', ab.ult ? fr ? .4 : .55 : .6)) { w.hit(f, s.dmg * (ab.twice ? 2 : 1), src(ab.id)); w.addForce(.5); if (f.dead) continue; w.push(f, w.aim(f), ab.ult ? 130 : 230); if (ab.ult && f.charge >= 6) w.overload(f, 0); else if (ab.ult || fr && w.keys.has('charge')) w.addCharge(f, 1, s.dmg, src(ab.id)); } if (st.on <= 0) { st.on = 0; ab.cd = s.cd; } }},
  immovable: {
    own(w, ab) {
      const answer = ab.st.answer = () => { if (ab.silent) return; const go = () => { const p = w.p, s = ab.s, tremors = ab.ult || w.forkIs(ab, 'shaken') && w.keys.has('tremor'), off = w.forkIs(ab, 'getoff'); w.boom('immovable', p.x, p.y, s.r, {kw: tremors ? 'tremor' : null}); w.act('hammer', undefined, .3, true); for (const f of w.near(p.x, p.y, s.r).slice()) { if (f.dead) continue; w.hit(f, s.dmg, src(ab.id)); if (f.dead) continue; if (tremors) w.addTremor(f, s.dmg, src(ab.id)); if (off) f.stunT = Math.max(f.stunT, f.boss ? .3 : 1); if (off && w.keys.has('launch')) w.launch(f, {src: ab.id, dmg: s.dmg, ang: w.aim(f), throw: 100}); else w.push(f, w.aim(f), 260); } }; go(); if (w.forkIs(ab, 'shaken')) w.later(.5, go); if (ab.twice) w.later(.25, go); };
      const old = w.onBlock; w.onBlock = f => { old?.(f); answer(); }; w.fullHooks.push(() => { if (ab.rank >= 5) answer(); });
    },
    step(w, ab, s, dt) { if (ab.ult && (ab.st.u = (ab.st.u || 0) - dt * w.mul.tempo) <= 0 && w.nearest(s.r * .9)) { ab.st.u = 2.5; ab.st.answer(); } ab.st.g = (ab.st.g || 0) + dt * w.mul.tempo; if (ab.st.g >= s.grow) { if (w.p.guards < w.guardMax()) { ab.st.g = 0; w.addGuard(1); } else ab.st.g = s.grow; } }},
  haymaker: {cast(w, ab, s) {
    const f = w.nearest(s.len * .9); if (!f) return false;
    const go = (left) => { const p = w.p, g = w.nearest(s.len); if (!g) return; const a = w.aim(g), full = Math.min(1, w.force / 100), d = s.dmg * (1 + 2 * full), far = w.forkIs(ab, 'followthrough') && w.force >= 60, len = s.len * (far ? 1.5 : 1), l = w.grid.line(p.x, p.y, a, len, s.w * (1 + .3 * full), []).slice(), n = w.strike(l, d, {src: ab.id, push: 160, ang: a}); if (ab.ult || far && w.keys.has('launch')) for (const q of l) if (!q.dead) w.launch(q, {src: ab.id, dmg: d * .6, ang: a, throw: 110}); w.strikeForce(n, .7); w.act(left ? 'left' : 'right', a, .42); w.boom('punch', p.x, p.y, len, {ang: a, w: s.w, full}); w.strikeLamps(p.x + Math.cos(a) * s.len * .6, p.y + Math.sin(a) * s.len * .6, 60); };
    go(false); if (ab.rank >= 5) w.later(.3, () => go(true));
  }, own(w, ab) { w.onKill.haymaker = () => { if (w.forkIs(ab, 'secondnature')) w.addForce(4); }; }},
  payback: {
    own(w, ab) {
      const back = ab.st.back = () => { const go = () => { const p = w.p, s = ab.s, hurt = ab.ult ? .9 : 1 - p.hp / p.maxHp; w.boom('payback', p.x, p.y, s.r, {hurt}); w.act('roar', undefined, .34, true); for (const f of w.near(p.x, p.y, s.r).slice()) { w.hit(f, s.dmg * (1 + 2 * hurt), src(ab.id)); if (ab.ult) w.addCrack(f, 2, s.dmg, src(ab.id)); if (!f.dead) w.push(f, w.aim(f), 240); } }; go(); if (ab.twice) w.later(.25, go); };
      w.hurtHooks.push(d => { if (ab.silent) return; ab.st.owed = (ab.st.owed || 0) + d * ab.s.back / 100; ab.st.rate = ab.st.owed / 4; if (w.forkIs(ab, 'thickhide')) w.addForce(40); if (!(ab.st.k > 0) && !w.p.dead) { ab.st.k = ab.s.cd; back(); } });
      w.lastStand = () => { if (ab.silent || ab.rank < 5 || ab.st.stood) return false; ab.st.stood = true; w.p.hp = w.p.maxHp * .4; w.p.inv = 1.5; w.addForce(200); w.boom('stand', w.p.x, w.p.y, 240); back(); return true; };
    },
    step(w, ab, s, dt) { const st = ab.st, p = w.p; if (st.k > 0) st.k -= dt; ab.cd = Math.max(0, st.k || 0); if (st.owed > 0) { const n = Math.min(st.owed, st.rate * dt); st.owed -= n; w.heal(n); }
      if (ab.ult) { if ((st.u = (st.u || 0) - dt * w.mul.tempo) <= 0 && w.nearest(s.r)) { st.u = s.cd * (w.forkIs(ab, 'badtemper') && p.hp < p.maxHp * .5 ? .5 : 1); st.back(); } } else if (w.forkIs(ab, 'badtemper') && p.hp < p.maxHp * .5) { st.b = (st.b ?? 0) - dt; if (st.b <= 0 && w.nearest(s.r)) { st.b = 3; st.back(); } } }},
  kineticburst: {step(w, ab, s, dt) {
    const st = ab.st; st.k = (st.k || 0) - dt; if (st.k > 0 || w.force < 100 || !w.nearest(s.r)) return; st.k = s.wait; const p = w.p; w.act('hammer', undefined, .6, true); ab.casts++; const wait = ab.ult ? .3 : 0; if (ab.ult) { w.saved = ab; const l = w.near(p.x, p.y, s.r * 2).filter(f => !f.dead && !f.held && !f.boss).slice(0, 120); w.boom('pull', p.x, p.y, s.r * 1.8); for (const f of l) { w.drag(f, p.x, p.y, .28, 44); f.stunT = Math.max(f.stunT, .6); } }
    const go = () => w.slam(ab, p.x, p.y, (d, ar, B) => {
      const r = s.r * w.slamArea() * (ar > 1 ? 1.15 : 1), blow = mul => { w.slamHit(w.near(p.x, p.y, r), s.dmg * d * mul * (ab.twice ? 2 : 1), {src: ab.id}, B); w.boom('slam', p.x, p.y, r, {burst: true}); w.strikeLamps(p.x, p.y, r); };
      blow(1); if (w.forkIs(ab, 'doubletap')) w.later(.35, () => blow(.6));
      if (w.forkIs(ab, 'shockfront')) { const x = p.x, y = p.y, seen = new Set(); w.zone({x, y, r, life: .5, every: .05, kind: 'front', to: r * 2, tick(z) { const R1 = r + (z.to - r) * (z.t / z.life); z.now = R1; for (const f of w.near(x, y, R1).slice()) { if (seen.has(f.id) || Math.hypot(f.x - x, f.y - y) < R1 - 60) continue; seen.add(f.id); w.hit(f, s.dmg * d * .3, {src: ab.id, slam: true}); if (!f.dead && w.keys.has('launch')) w.launch(f, {src: ab.id, dmg: s.dmg * d * .22, ang: Math.atan2(f.y - y, f.x - x), throw: 70}); } }}); }
    });
    if (wait) w.later(wait, () => { go(); w.saved = null; w.addForce(30); }); else go(); if (ab.rank >= 5 && !wait) w.addForce(30);
  }},
};
Object.assign(K, NK); for (const a of ABILITIES) if (!K[a.id]) throw new Error('no behaviour for ' + a.id);
