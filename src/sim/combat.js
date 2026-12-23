import {R} from '../data/keywords.js';
// The keyword engine. hit() is the only way a foe loses health; every state change goes through the functions below it.
// o (options of a hit): src ability id · kw which payoff did it (null = the ability itself) · gen how deep in a pile reaction
//                       slam, burst flags · shared already spread down a pile
const TAU = Math.PI * 2;
export function installCombat(W) {
  const P = W.prototype;

  P.hit = function (f, dmg, o = {}) {
    if (f.dead || dmg <= 0 || f.shellT > 0) return 0;
    const A = this.aug;
    if (A.tempercrack && f.crack) dmg *= 1 + .06 * f.crack;
    if (A.heavyweight && f.air > 0) dmg *= 1.35;
    if (A.temperpile && !f.pile) dmg *= .75;
    if (A.temperlaunch && !(f.air > 0) && o.kw !== 'launch') dmg *= .8;          // not the Crash itself: that deals its full double
    if (f.rootT > 0 && f.pinned) dmg *= 1.35;
    if (o.src && !o.kw && this.force >= 50) dmg *= R.forceHot;
    if (this.night) dmg = this.nightIn(f, dmg, o);
    if (f.gate > 0 && f.hp - dmg <= f.gate) { dmg = f.hp - f.gate; f.shellT = 1.4; }          // Goliath cracks one layer at a time
    const real = Math.min(dmg, f.hp); this.raw += real;
    f.hp -= dmg; f.flash = .09;
    const key = o.kw || o.src || 'other';
    this.dealt[key] = (this.dealt[key] || 0) + real;
    if (o.src) this.bySrc[o.src] = (this.bySrc[o.src] || 0) + real;
    if (f.tremorT > 0 && o.kw !== 'tremor') f.tremor += real * (A.tempertremor ? 1 : A.deeptremor ? .6 : R.tremorShare);
    if (this.night) this.nightOut(f, real, o);
    if (this.view && real >= .5) this.fx.push({k: 'num', x: f.x, y: f.y - f.z, v: dmg, kw: o.kw || null, big: !!o.burst});
    if (f.pile && !o.shared) {
      const share = A.temperpile ? .8 : A.bigpile ? .45 : R.pileShare, m = f.pile.m.slice();
      for (let i = 0; i < m.length; i++) { const q = m[i]; if (q !== f && !q.dead) this.hit(q, dmg * share, {src: o.src, kw: 'pile', shared: true, gen: (o.gen || 0) + 1}); }
    }
    if (f.hp <= 0 && !f.dead) this.kill(f, o);
    return real;
  };

  // a link just did its work: counted for the pause list, and its name lights up beside the abilities
  P.fire = function (id) { this.fired[id] = (this.fired[id] || 0) + 1; };
  P.kill = function (f, o) {
    f.dead = true; this.kills++; const A = this.aug, gen = (o.gen || 0) + 1;
    if (o.src && this.onKill[o.src]) this.onKill[o.src](f, o);
    for (const fn of this.killHooks) fn(f, o); if (this.night) this.nightKill(f, o, gen);
    if (f.tremorT > 0) { const loud = f.loudT > this.t; f.loudT = 0; this.quake(f, loud ? Math.min(gen, 1) : gen, true, !!o.loose, o.wide || 1, loud ? f.loud : 1); }          // loud: Earthquake set this one off
    if (A.spillover && f.charge > 0) { const d = q => (q.x - f.x) ** 2 + (q.y - f.y) ** 2; for (const q of this.near(f.x, f.y, 150).filter(q => q !== f && !q.dead).sort((a, b) => d(a) - d(b)).slice(0, 2)) { this.passCharge(q, f.charge, {perStack: f.burn / f.charge, src: f.burnSrc}); this.fxArc(f, q, 'charge'); } }
    if (f.air > 0 && gen <= R.genMax) { const s = f; this.later(Math.min(.25, f.air), () => this.crash(s, gen)); }
    if (f.pile) {
      const c = f.pile, m = c.m; m.splice(m.indexOf(f), 1);
      if (A.deadweight && gen <= R.genMax) { const d = f.boss ? f.maxHp * .03 : f.maxHp * .25; for (const q of m.slice()) this.hit(q, d, {src: o.src, kw: 'pile', shared: true, gen}); }
      if (this.res.pile >= 4 && m.length) {
        let best = null, bd = 220 * 220; for (const q of this.near(f.x, f.y, 220)) if (!q.pile && !q.dead && !q.fixed) { const d = (q.x - f.x) ** 2 + (q.y - f.y) ** 2; if (d < bd) { bd = d; best = q; } }
        if (best) { m.push(best); best.pile = c; }
        for (const q of m) if (q.kb > 0 || q.weight < 1) this.pull(q, f.x, f.y, .35);
      }
      f.pile = null;
    }
    if (this.view) this.fx.push({k: 'die', x: f.x, y: f.y, r: f.r, art: f.art, big: f.boss, kw: o.kw, col: f.T.tint});
    this.drop(f);
  };

  // ── Crack
  P.crackAt = function () { return this.aug.tempercrack ? 20 : this.aug.hairline ? 3 : R.crackMax; };
  P.addCrack = function (f, n, dmg, o = {}) {
    if (f.dead) return;
    const at = this.crackAt(), before = f.crack; f.crack = Math.min(at, f.crack + n); f.crackDmg += n * dmg * R.crackShare * (o.gen ? .5 : 1); f.crackT = R.crackTime; f.crackSrc = o.src || f.crackSrc;
    this.made.crack += n;
    if (this.view) this.fx.push({k: 'crack', x: f.x, y: f.y, r: f.r, n: f.crack});
    if (this.aug.packedtight && f.pile && !o.mirror) { this.fire('packedtight'); for (const q of f.pile.m.slice()) if (q !== f) this.addCrack(q, n, dmg, {...o, mirror: true}); }
    if (f.crack >= at && !this.aug.tempercrack && !f.breaking) { f.breaking = true; const g = o.gen || 0; this.later(.05 + .07 * g, () => { f.breaking = false; this.shatter(f, g); }); }
    return before;
  };
  P.shatter = function (f, gen = 0, mul = 1) {
    if (!f.crack) return false;
    const A = this.aug, x = f.x, y = f.y, src = f.crackSrc, o = {src, kw: 'crack', gen: gen + 1};
    const dmg = (f.crackDmg + R.shatterFlat * this.mul.dmg + f.maxHp * (f.boss ? R.shatterBossHp : R.shatterHp)) * (A.hairline && !A.tempercrack ? .8 : 1) * mul;
    const charge = f.charge, per = charge ? f.burn / charge : 0, marked = f.tremorT > 0; f.crack = 0; f.crackDmg = 0; this.paid.crack++;
    const r = R.shatterR * this.mul.area * (this.res.crack >= 2 ? 1.35 : 1);
    if (this.view) this.fx.push({k: 'shatter', x, y: y - f.z * .5, r});
    this.hit(f, dmg, A.shakenloose && marked ? {...o, loose: true} : o);
    if (gen < R.genMax) {
      const list = this.near(x, y, r).slice(), thin = Math.min(1, R.packed / list.length);
      for (const q of list) if (q !== f) {
        this.hit(q, dmg * R.shatterSplash * thin, o);
        if (A.livewound && charge) this.fire('livewound'), this.passCharge(q, charge, {perStack: per, src: f.burnSrc, gen: gen + 1});
        if (A.cascade) this.addCrack(q, 2, dmg * R.shatterSplash, {src, gen: gen + 1});
      }
      if (this.res.crack >= 4) this.shards(x, y, 3, dmg * .3, src, gen + 1);
    }
    if (A.shakenloose && marked && !f.dead) { this.fire('shakenloose'); this.quake(f, gen + 1, false, true); }
    if (A.stressfracture) { this.fire('stressfracture'); this.addForce(2); }
    for (const fn of this.shatterHooks) fn(f, src, gen);
    return true;
  };

  // ── Charge
  P.chargeCap = function () { return this.aug.tempercharge ? 1e9 : this.has('whiteheat') ? 20 : R.chargeMax; };
  P.chargeTime = function () { return (R.chargeTime + (this.has('whiteheat') ? 2 : 0)) * (this.res.charge >= 2 ? 1.5 : 1); };
  P.addCharge = function (f, n, dmg, o = {}) {
    if (f.dead || n <= 0) return;
    const per = o.perStack ?? Math.max(.6, dmg * R.chargeShare), cap = this.chargeCap(), total = f.charge + n, keep = Math.min(cap, total);
    f.burn = Math.max(f.burn, (f.burn + n * per) / total * keep); f.charge = keep; f.chargeT = this.chargeTime(); f.burnSrc = o.src || f.burnSrc; if (!(f.chargeK > 0)) f.chargeK = R.chargeTick;
    this.made.charge += n;
  };
  // Charge handed from one foe to another. With Meltdown there is no cap, so it only lifts the other foe to the same count: copies must not add up for ever.
  P.passCharge = function (q, n, o) { this.addCharge(q, this.aug.tempercharge ? n - q.charge : n, 0, o); };
  P.overload = function (f, gen = 0, mul = 1, keep = 0) {
    if (!f.charge) return 0;
    const n = f.charge, x = f.x, y = f.y, src = f.burnSrc, dmg = (f.burn * Math.min(R.chargeTime, 4) * R.overMul + R.overFlat * this.mul.dmg) * mul, o = {src, kw: 'charge', gen: gen + 1}, r = R.overR * this.mul.area;
    f.charge = keep ? Math.floor(n * keep) : 0; f.burn = f.charge ? f.burn * keep : 0; this.paid.charge++;
    if (this.view) this.fx.push({k: 'boom', x, y: y - f.z * .5, r, n});
    this.hit(f, dmg, o);
    if (gen < R.genMax) { const list = this.near(x, y, r).slice(), thin = Math.min(1, R.packed / list.length); for (const q of list) if (q !== f) this.hit(q, dmg * .6 * thin, o); }
    if (this.aug.powersurge) { this.fire('powersurge'); this.addForce(3); }
    return n;
  };

  // ── Launch
  // o: ang, throw (distance), time, dmg (of the hit that did it), wide, hard, onland
  P.launch = function (f, o) {
    if (f.dead || f.held) return;
    const A = this.aug, heavy = f.weight >= 1 && !A.heavyweight, boss = f.boss && !A.heavyweight; this.made.launch++;
    const dmg = (o.dmg || 0) * R.crashShare * (o.hard || 1);
    if (boss) {                                                       // too heavy to lift: it staggers, and the Crash lands on the spot
      if (this.t < f.staggerT) return; f.staggerT = this.t + R.bossCrashCd; f.crashDmg = dmg * R.bossCrash; f.crashSrc = o.src; f.crashWide = o.wide || 1; f.crashGen = o.gen || 0; f.stunT = Math.max(f.stunT, .12);
      this.crash(f, o.gen || 0); return;
    }
    const big = f.boss ? .5 : f.final ? .3 : 1;
    let time = (o.time || R.airTime) * (heavy ? .6 : 1) * big; if (A.temperlaunch) time *= 2; if (A.hangtime && this.force >= 50) time *= 2;
    const d = (o.throw || 0) * (heavy ? .25 : 1) * big;
    if (f.air > 0) { f.crashDmg = Math.max(f.crashDmg, dmg) + Math.min(f.crashDmg, dmg) * .35; f.air = Math.max(f.air, time * .7); f.airT = Math.max(f.airT, f.air); }
    else { f.crashDmg = dmg; f.air = time; f.airT = time; f.crashGen = o.gen || 0; f.crashWide = 1; }
    f.crashWide = Math.max(f.crashWide, o.wide || 1); f.crashSrc = o.src || f.crashSrc; f.kx = Math.cos(o.ang || 0) * d / time; f.ky = Math.sin(o.ang || 0) * d / time; f.bowl = o.bowl || 0;
    if (A.heave && f.pile && !o.mirror) this.fire('heave'); if (A.heave && f.pile && !o.mirror) for (const q of f.pile.m.slice()) if (q !== f) this.launch(q, {...o, mirror: true});
  };
  P.crash = function (f, gen = 0, mul = 1) {
    const A = this.aug, x = f.x, y = f.y, src = f.crashSrc; f.air = 0; f.z = 0; f.kx *= .15; f.ky *= .15; f.bowl = 0; this.paid.launch++;
    let k = mul; if (A.temperlaunch) k *= 2; if (A.hangtime) { this.fire('hangtime'); if (this.force >= 50) k *= 1.6; this.addForce(1); }
    const dmg = ((f.crashDmg || 0) + R.crashFlat * this.mul.dmg) * k, r = R.crashR * (f.crashWide || 1) * this.mul.area * (this.res.launch >= 2 ? 1.35 : 1), o = {src, kw: 'launch', gen: gen + 1};
    if (this.view) this.fx.push({k: 'crash', x, y, r});
    f.crashDmg = 0;
    if (!f.dead) { this.hit(f, dmg, A.hardlanding ? {...o, wide: 1.4} : o); if (A.brittle) { this.fire('brittle'); this.addCrack(f, 2, dmg, {src, gen}); } }
    const under = gen < R.genMax ? this.near(x, y, r).slice() : [], thin = Math.min(1, R.packed / under.length);
    for (const q of under) if (q !== f && !(q.air > 0)) {
      this.hit(q, dmg * .8 * thin, o); if (q.dead) continue;
      if (A.brittle) this.addCrack(q, 2, dmg, {src, gen});
      if (A.carom) this.launch(q, {src, dmg: dmg * .45, time: .42, ang: Math.atan2(q.y - y, q.x - x), throw: 55, gen: gen + 1, mirror: true});
    }
    for (const fn of this.crashHooks) fn(x, y, f, gen);
    if (f.dead && A.comet && f.charge) { this.fire('comet'); this.overload(f, gen + 1); }
    if (!f.dead) { if (A.comet && f.charge) { this.fire('comet'); this.overload(f, gen + 1); } if (A.hardlanding && f.tremorT > 0) { this.fire('hardlanding'); this.quake(f, gen + 1, false, false, 1.4); } }
  };

  // ── Tremor
  P.addTremor = function (f, dmg, o = {}) {
    if (f.dead) return;
    const T = R.tremorTime * (this.aug.deeptremor ? 2 : 1);
    if (f.tremorT <= 0) { f.tremor = 0; f.tremorT = T * (.9 + .2 * this.rnd()); this.made.tremor++; }
    f.tremor += dmg * R.tremorSeed * (o.mul || 1); f.tremorSrc = o.src || f.tremorSrc; f.tremorGen = o.gen || 0;
  };
  P.quake = function (f, gen = 0, died = false, cracks = false, wide = 1, mul = 1, echo = false) {
    if (!echo && f.tremorT <= 0) return false;
    const A = this.aug, x = f.x, y = f.y, src = f.tremorSrc, dmg = (echo ? f.lastQuake : f.tremor) * mul, r = R.quakeR * wide * this.mul.area * (this.res.tremor >= 2 ? 1.35 : 1), o = {src, kw: 'tremor', gen: gen + 1};
    const pile = f.pile; if (!echo) { f.tremorT = 0; f.tremor = 0; f.lastQuake = dmg; } this.paid.tremor++;
    if (this.view) this.fx.push({k: 'quake', x, y: y - f.z * .5, r, kw: 'tremor', echo});
    const wave = gen < R.genMax ? this.near(x, y, r).slice() : [], thin = Math.min(1, R.packedQuake / wave.length);
    for (const q of wave) if (q !== f || !died) {
      this.hit(q, q === f ? dmg * .5 : dmg * thin, o); if (q.dead) continue;
      if (A.carrierwave && f.charge && q !== f) this.fire('carrierwave'), this.passCharge(q, f.charge, {perStack: f.burn / f.charge, src: f.burnSrc, gen: gen + 1});
      if (cracks) this.addCrack(q, 1, dmg, {src, gen: gen + 1});
      if (q !== f && !(q.tremorT > 0) && ((this.res.tremor >= 4 && f.tremorGen < 4) || (echo && A.rumble && f.tremorGen < 4))) this.addTremor(q, dmg * .3, {src, gen: f.tremorGen + 1});
    }
    if (A.rollingthunder) { this.fire('rollingthunder'); this.addForce(2); }
    for (const fn of this.quakeHooks) fn(x, y, f, gen);
    if (A.domino && pile && !echo) for (const q of pile.m.slice()) if (q !== f && q.tremorT > 0) { const g = gen + 1; this.fire('domino'); this.later(.08, () => { if (!q.dead) this.quake(q, Math.min(g, 2)); }); }
    if (A.rumble && !echo) { const s = {x, y, z: 0, tremorT: 0, tremor: 0, lastQuake: dmg, tremorSrc: src, tremorGen: f.tremorGen || 0, charge: 0, pile: null, dead: true}; this.later(.4, () => this.quake(s, gen + 1, true, false, wide, .5, true)); }
    return true;
  };

  // ── Pile
  P.pileAll = function (list, o = {}) {
    const max = this.aug.bigpile ? 24 : R.pileMax + (this.res.pile >= 2 ? 4 : 0) + (o.extra || 0);
    let c = o.into && o.into.m.length ? o.into : null;
    if (!c) { c = {m: [], t: 0, id: ++this.ids}; }
    c.max = Math.max(c.max || 0, max); c.t = R.pileTime; c.src = o.src;
    for (const f of list) { if (f.dead || f.pile === c) continue; if (c.m.length >= c.max) break; if (f.pile) { const m = f.pile.m; m.splice(m.indexOf(f), 1); } f.pile = c; c.m.push(f); this.made.pile++; }
    if (c.m.length && !this.piles.includes(c)) this.piles.push(c);
    return c;
  };
  // everyone in the list, in as many Piles as it takes, each made of foes that stand together
  P.pileUp = function (list, o = {}) {
    const l = list.filter(f => !f.dead), n = this.aug.bigpile ? 24 : R.pileMax + (this.res.pile >= 2 ? 4 : 0) + (o.extra || 0), made = []; let x = 0, y = 0; for (const f of l) { x += f.x / l.length; y += f.y / l.length; }
    if (l.length > n) l.sort((a, b) => Math.atan2(a.y - y, a.x - x) - Math.atan2(b.y - y, b.x - x)); while (l.length > 1 || (l.length && !made.length)) made.push(this.pileAll(l.splice(0, n), o)); return made;
  };
  P.snapPile = function (c) { for (const f of c.m) f.pile = null; c.m = []; c.t = 0; };

  // ── Force and Guard
  P.addForce = function (n) {
    if (n <= 0 || !this.keys.has('force')) return; const cap = this.aug.overflow ? 200 : R.forceMax, was = this.force;
    this.force = Math.min(cap, this.force + n * (this.res.force >= 2 ? 1.3 : 1)); this.made.force += this.force - was;
    if (was < 100 && this.force >= 100) { for (const fn of this.fullHooks) fn(); if (this.view) this.fx.push({k: 'full'}); }
  };
  // called by every Slam as it starts. Returns the Burst, or null.
  P.takeBurst = function () {
    if (this.force < 100) return null; this.force -= 100; this.paid.force++;
    if (this.view) this.fx.push({k: 'burst', x: this.p.x, y: this.p.y});
    for (const fn of this.burstHooks) fn();
    return {dmg: R.burstDmg, area: R.burstArea};
  };
  // a Slam landing on a list of foes: the one place Burst augments apply
  P.slamHit = function (list, dmg, o, B) {
    const A = this.aug, opt = {...o, slam: true, burst: !!B}; list = list.slice();
    for (const f of list) {
      const wasAir = f.air > 0; this.hit(f, dmg * (o.airMul && wasAir ? o.airMul : 1), B && A.stressfracture && A.shakenloose && f.crack ? {...opt, loose: true} : opt);          // a foe the hit kills still Shatters or Overloads below
      if (o.cracks) this.addCrack(f, o.cracks, dmg, o);
      if (!B) continue;
      if (A.rollingthunder) this.addTremor(f, dmg, o);
      if (A.stressfracture && f.crack) this.shatter(f, 1);
      if (A.powersurge && f.charge && o.src !== 'flashpoint') this.overload(f, 1);          // Flashpoint sets them off itself, and harder
    }
    if (B && A.deadlift) { this.fire('deadlift'); this.pileUp(list, {src: o.src}); }
  };
  P.addGuard = function (n = 1) { const max = this.guardMax(); this.p.guards = Math.min(max, this.p.guards + n); };
  P.guardMax = function () { return R.guardMax + (this.rank('flywheel') >= 5 || this.night ? 1 : 0); };

  // ── moving foes about
  P.pull = function (f, x, y, time = .3, stop = 0) { if (f.boss || f.final || f.held) return; const dx = x - f.x, dy = y - f.y, d = Math.hypot(dx, dy); if (d < 4) return; const go = Math.max(0, d - stop) * (f.weight >= 1 ? .5 : 1); f.kx = dx / d * go / time; f.ky = dy / d * go / time; f.dragT = time; };
  P.push = function (f, ang, v) { if (f.boss || f.dragT > 0 || f.air > 0) return; const k = Math.max(.12, Math.min(1, f.kb)); f.kx += Math.cos(ang) * v * k; f.ky += Math.sin(ang) * v * k; };
  P.shards = function (x, y, n, dmg, src, gen) { const a0 = this.rnd() * TAU; for (let i = 0; i < n; i++) this.shoot({x, y, ang: a0 + i / n * TAU, speed: 340, life: .6, r: 12, dmg, pierce: 2, src, kind: 'shard', gen}); };
}
