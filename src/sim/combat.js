import {R, MOMENTS} from '../data/keywords.js';
import {len as dist} from './len.js';
// The keyword engine. hit() is the only way a foe loses health. blow() is the only way Talus attacks: every punch, slab, landing foe, Quake and
// Burst goes through it with its tags, so a card that works on a tag works on all of them. Nightveil uses hit() and the moving about, nothing else.
//
// A blow:  list (or a function that finds it, so it can happen again in the same place) · dmg (a number, or a function of the foe) · o:
//   src ability id · kw which payoff it is (null = an attack) · t its tags (default: the ability's) · at one object for each attack, shared by all its parts
//   cracks, charges, tremors, launch, pile, push, stun   what it leaves       on(f, was)  anything else, `was` being how the foe was BEFORE the hit
//   rep   a card made this happen again: it is outside the once-a-second limit, and nothing makes it happen a third time
//   ready its Cracks and Charge only get a foe ready: the last one has to come from an attack or a Crash
const TAU = Math.PI * 2, d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2, READY = new Set(['crack', 'charge', 'tremor']);
export const powAt = level => 9 + 1.5 * level;
export function installCombat(W) {
  const P = W.prototype;

  // ── tags
  P.tint = function (t) { const A = this.aug; if (A.thunderhands && t.phys) { t.phys = false; t.shock = true; t.k = R.thunder; } else if (A.bareknuckles && t.shock) { t.shock = false; t.phys = true; t.k = R.bare; } return t; };
  P.tag = function (...l) { const t = {k: 1}; for (const x of l) t[x] = true; return this.tint(t); };
  P.tagsFor = function (def, fork, both) {
    const A = this.aug, t = {k: 1}; for (const x of def.tags || []) t[x] = true; Object.assign(t, fork && def[fork].tags, both && def[fork === 'a' ? 'b' : 'a'].tags);
    if (A.throwstreet && def.home === 'crack' && t.melee) { t.melee = false; t.proj = true; t.street = true; }
    if (A.blunt && t.proj) { t.proj = false; t.melee = t.cleave = true; }
    if (t.proj && !def.through && !(fork && def[fork].through) && !(both && (def.a.through || def.b.through))) t.stops = true;          // not a tag anyone sees: Ricochet needs it (offers.js, works)
    if (A.tunnelvision && t.cleave) { t.cleave = false; t.tunnel = true; }
    return this.tint(t);
  };
  P.retag = function () { this.T = {}; for (const a of [...this.gone || [], ...this.abilities])          // what he gave up may still have a blow on its way
    if (a.def.tags) this.T[a.id] = this.tagsFor(a.def, a.fork, a.both); this.M = {}; for (const [k, l] of Object.entries(MOMENTS)) this.M[k] = this.tag(...l); };
  // what a card or a Burst does by itself: it grows with his level, so it stays worth having
  Object.defineProperty(P, 'pow', {get() { return powAt(this.level) * this.mul.dmg; }});
  P.isUp = f => f.air > 0 && !f.fly;          // in the air. A Line Drive is a Projectile: it is not

  // ── hits
  // everything that raises a hit of his: the foe's state, Boons, Augments. o.flat (what gear deals) goes without
  P.raised = function (f, dmg, o) {
    if (f.rootT > 0 && f.pinned) dmg *= 1.35;
    if (o.src && !f.final && this.street?.form > 1 && this.abilities.some(a => a.ult && a.id === o.src)) dmg *= this.street.form;
    if (this.ways && f === this.target) dmg *= this.onMark(); if (f.starT > this.t) dmg *= 1.3; dmg = this.knackHit(f, dmg, o);
    return this.night ? this.nightIn(f, dmg, o) : this.oath ? this.oathIn(f, dmg, o) : this.brawlIn(f, dmg, o);
  };
  P.hit = function (f, dmg, o = {}) {
    if (f.dead || dmg <= 0 || f.shellT > 0) return 0;
    if (!o.flat) dmg = this.raised(f, dmg, o); const fromDark = !!this.night && !o.flat && this.ambAt === f;          // an Ambush
    if (f.gate > 0 && f.hp - dmg <= f.gate) { dmg = f.hp - f.gate; f.shellT = 1.4; }          // Goliath cracks one layer at a time
    const real = Math.min(dmg, f.hp); this.raw += real;
    f.hp -= dmg; f.flash = .09;
    const key = o.kw || o.src || 'other';
    this.dealt[key] = (this.dealt[key] || 0) + real;
    const by = this.cur?.by && o.src === this.cur.id ? this.cur.by : o.src; if (by) this.bySrc[by] = (this.bySrc[by] || 0) + real;          // by: Muscle Memory's repeats are its own
    if (f.tremorT > 0 && o.kw !== 'tremor' && !(this.aug.slowboil && o.kw === 'charge')) f.tremor += real * (this.aug.slowboil ? 1 : R.tremorShare) * (this.ways ? this.stored(f, o) : 1);
    if (this.night) this.nightOut(f, real, o); else if (this.ways) this.brawlOut(f, real, o);
    if (this.view && real >= .5) this.fx.push({k: 'num', x: f.x, y: f.y - f.z, v: dmg, kw: o.kw || null, big: !!o.big, crit: !!o.crit || fromDark});          // crit: a hit the rules make at least twice as hard, or the pay-off he builds up to. Only its number looks different (view/nums.js)
    if (this.gear) this.gearHit(f, dmg, o); if (f.hp <= 0 && !f.dead) this.kill(f, o);
    return real;
  };
  P.toughestOf = function (list) { let b = null, h = 0; for (const f of list) if (!f.dead && f.hp > h) { h = f.hp; b = f; } return b; };
  P.blow = function (target, dmg, o = {}) {
    const A = this.aug, t = o.t || this.T[o.src]; o = {...o, t, at: o.at || {}}; if (READY.has(o.kw)) o.ready = true;
    let list = (typeof target === 'function' ? target() : target).filter(f => !f.dead); if (!list.length) return 0;
    if (t.melee && !o.kw && !o.part && !o.alone) { const st = this.arms1?.(); if (st) for (const f of st) if (!f.dead && !list.includes(f)) { if (list === this._l) list = list.slice(); list.push(f); } }          // whoever he has in a headlock is hit too
    let k = t.k || 1; if (t.tunnel && !o.tuned) { list = [this.toughestOf(list)]; k *= R.tunnel; }
    if (t.melee && !o.part) this.swung(o);
    const n = list.length, deal = f => (typeof dmg === 'function' ? dmg(f) : dmg) * (o.tuned ? 1 : k);
    for (const f of list) if (!f.dead) this.strikeOne(f, deal(f), o);
    if (o.part) return n;
    if (t.melee) this.addForce(R.forceMelee * (1 + (this.knack.longfuse || 0) / 100));
    if (t.melee && A.onetwo && o.src !== 'piledriver' && n === 1 && !o.rep && !list[0].dead) { const f = list[0], d = deal(f); this.fire('onetwo'); this.later(.09, () => this.blow([f], d, {...o, at: null, rep: true, tuned: true, lift: false})); }
    if (t.cleave && A.packedhouse && n >= 5 && !o.rep && !(this.packT > this.t)) { this.packT = this.t + 1; this.fire('packedhouse'); const c = {x: 0, y: 0}; for (const f of list) { c.x += f.x / n; c.y += f.y / n; } this.later(.3, () => { this.boom('slam', c.x, c.y, 120, {small: true}); this.blow(target, dmg, {...o, at: null, rep: true}); }); }
    return n;
  };
  // one Melee attack of his: the cards that count those, or go with each. blow() and spread() (kit.js) both come through here
  P.swung = function (o) { const A = this.aug; if (!o.rep && !o.alone) { this.meleeN = (this.meleeN || 0) + 1; if (A.upyougo && this.meleeN % 3 === 0) { o.lift = true; this.fire('upyougo'); } } if (A.returntosender) this.sendBack(); };
  // one foe out of a blow: what the cards make of the hit, the hit, then what it leaves behind
  P.strikeOne = function (f, d, o) {
    const A = this.aug, t = o.t, src = o.src, was = {crack: f.crack > 0, burn: f.charge > 0, tremor: f.tremorT > 0, up: this.isUp(f), pile: !!f.pile}, from = {src, kw: o.kw, big: o.big, crit: o.main === f || o.kw === 'force' && o.big}, by = {src, ready: o.ready, at: o.at}, over = this.nowAt; this.nowAt = o.at;          // nowAt: Packed Tight and Live Pile work once for each attack, also on what an ability or a card adds by itself
    if (A.holditin && !o.kw) d *= 1 + this.force / R.forceMax;          // his attacks, not what they set off: twice as hard at every step, a chain would never die out
    const full = d, leave = o.kw ? d * R.hand : d; let zero = d <= 0, wired = false;
    if (A.sweepup && t.proj && !f.pile && !f.dead && this.room(f)) { this.pileAdd([f], {src}); this.fire('sweepup'); zero = true; }
    if (A.livewire && t.shock && !o.kw && !was.burn) { wired = true; zero = true; this.fire('livewire'); }
    const soft = A.unsteady && t.cleave && o.kw !== 'tremor', shaken = soft && !o.kw && this.shaking(o.at); if (soft) d *= .75; if (A.standback && t.cleave) d *= 1.2;
    if (A.badbones && t.phys) d *= 2 / 3;
    if (t.phys && f.armor) { if (!o.pierce) d *= R.armor; if (A.canopener && ++f.opened >= 3) this.openCan(f, src); }
    if (o.airMul && was.up) d *= o.airMul; if (!o.kw && src) d *= this.knackTag(t); if (this.ways) d *= this.attackK(f, o, t);
    // Crush: the rest of the Pile takes 30% of the hardest hit this attack lands in it. Before armor, because it is not the armored one they feel
    if (was.pile && f.pile && !zero && !this.ball && !(o.at.crush >= full)) { const more = full - (o.at.crush || 0); o.at.crush = full; this.crush(f, more * R.pileShare, src); }
    if (!zero) this.hit(f, d, from);
    if (was.up && A.jugglingact && f.juggle < R.juggleMax && o.kw !== 'launch') { f.juggle++; this.fire('jugglingact'); }
    if (this.ways) this.attackOn(f, o, t, full, by);
    if (!f.dead) {
      if (o.lift) this.launch(f, {src, dmg: full, ang: this.aim(f), throw: 60});
      if (wired) this.addCharge(f, 2, leave, by);
      if (shaken) { this.fire('unsteady'); this.addTremor(f, leave, {src}); }
      if (A.badbones && t.phys) { this.fire('badbones'); this.addCrack(f, 1, leave, by); }
      if (A.ringingears && t.shock) { f.deafT = Math.max(f.deafT, f.boss ? .5 : 1); f.sprint = 0; f.dazeT = this.t + 3; }
      if (o.cracks) this.addCrack(f, o.cracks, full, by);
      if (o.charges) this.addCharge(f, o.charges, full, by);
      if (o.tremors) this.addTremor(f, full, {src, mul: o.tremors === true ? 1 : o.tremors});
      if (o.pile) this.pileAdd([f], {src});
      if (o.stun) f.stunT = Math.max(f.stunT, f.boss ? o.stun * .25 : o.stun);
      if (o.push) this.push(f, o.ang ?? this.aim(f), o.push);
      if (A.standback && t.cleave && !f.pile) { this.push(f, this.aim(f), 420); this.fire('standback'); }
      if (o.launch) this.launch(f, {src, dmg: full, ...(typeof o.launch === 'function' ? o.launch(f) : o.launch)});
    } else if (t.melee && A.outofmyway) this.flingBody(f, full, src);
    if (A.carrythrough && t.shock && f.armor && !o.thru) { this.fire('carrythrough'); const a = this.aim(f), x = f.x, y = f.y; this.blow(() => this.grid.line(x, y, a, 190, 80, []).filter(q => q !== f), full * .7, {src, t: this.tag('shock', 'cleave'), thru: true, kw: o.kw /* a Quake that comes out the other side is still that Quake */, ready: o.ready, rep: true}); if (this.view) this.fx.push({k: 'line', x, y, r: 190, ang: a, w: 70}); }
    o.on?.(f, was); this.nowAt = over;
  };
  // Unsteady: every few seconds his Cleave attacks leave Tremors for a moment, so all slabs of one Upheaval count. Decided once for each attack
  P.shaking = function (at) { if (at.shaking === undefined) { if (!(this.shakeT > this.t - R.unsteadyGap)) this.shakeT = this.t; at.shaking = this.t - this.shakeT < R.unsteadyFor; } return at.shaking; };
  P.openCan = function (f, src) { f.armor = false; this.fire('canopener'); const x = f.x, y = f.y; if (this.view) this.fx.push({k: 'shatter', x, y, r: 100}); this.later(.03, () => this.blow(() => this.near(x, y, 100 * this.mul.area).filter(q => q !== f), this.pow * 1.5, {src, t: this.tag('phys', 'cleave')})); };
  P.flingBody = function (f, d, src) { const q = this.nearestFrom(f, 340, g => g !== f); if (!q) return; this.fire('outofmyway'); this.shoot({x: f.x, y: f.y, ang: Math.atan2(q.y - f.y, q.x - f.x), speed: 460, life: .8, r: 22, pierce: 5, src, kind: 'body', col: 'pile', art: f.art, size: f.size * f.T.scale, dmg: Math.max(d * 2.5, this.pow * 3), t: this.tag('proj', 'phys')}); };
  P.nearestFrom = function (c, r, ok) { let b = null, bd = 1e12; for (const q of this.near(c.x, c.y, r)) { if (q.dead || ok && !ok(q)) continue; const d = d2(q, c); if (d < bd) { bd = d; b = q; } } return b; };

  P.farthestSeen = function (c, ok) { let b = null, bd = 0; for (const q of this.near(c.x, c.y, 900)) { if (q.dead || !ok(q) || !this.inView(q)) continue; const d = d2(q, c); if (d > bd) { bd = d; b = q; } } return b; };

  // a card just did its work: counted for the pause list, and its name lights up beside the abilities
  P.fire = function (id) { this.fired[id] = (this.fired[id] || 0) + 1; };
  // at most n a second, with one second's worth in hand: for what a death sets off when it can bring the next death
  P.ration = function (k, n) { const q = (this.rations ||= {})[k] ||= {n, t: this.t}; q.n = Math.min(n, q.n + (this.t - q.t) * n); q.t = this.t; if (q.n < 1) return false; q.n--; return true; };
  P.kill = function (f, o) {
    f.dead = true; this.kills++; const A = this.aug, gen = (o.gen || 0) + 1;
    if (o.src && this.onKill[o.src]) this.onKill[o.src](f, o);
    for (const fn of this.killHooks) fn(f, o); if (this.night) this.nightKill(f, o, gen); else if (this.oath) this.oathKill(f, o); this.knackKill(f);
    // a foe that dies burning Overloads, one that dies with a Tremor Quakes, and one that dies in the air still lands. A moment later, so a chain can be seen
    if (f.tremorT > 0) this.later(.05, () => this.quake(f, {died: true}));
    if (f.charge > 0) this.later(.07, () => this.overload(f, {died: true}));
    if (A.stonebreaker && f.crack > 0 && this.ration('stone', R.stoneRate)) this.later(.05, () => this.shatter(f, {died: true}));
    if (f.air > 0) { const s = Math.min(.25, f.air); this.later(s, () => { f.x += f.kx * s; f.y += f.ky * s; this.crash(f); }); }
    if (f.pile) {
      const m = f.pile.m; this.unpile(f);
      if (A.deadweight && m.length) { this.fire('deadweight'); const d = f.maxHp * (f.boss ? R.bossPile : .25) * Math.min(1, R.pileMax / m.length), src = o.src; this.later(.04, () => { for (const q of m.slice()) this.hit(q, d, {src, kw: 'pile'}); }); }
      if (A.nextinline && this.heap && this.ration('line', R.lineRate)) { const c = this.heap, q = this.farthestSeen(f, q => !q.pile && !q.boss && !q.fixed && !q.held); if (q && this.pileAdd([q], {src: c.src})) this.fire('nextinline'); }
    }
    if (this.view) this.fx.push({k: 'die', x: f.x, y: f.y, r: f.r, art: f.art, big: f.boss, kw: o.kw, col: f.T.tint});
    if (this.gear) this.gearKill(f, o); this.drop(f);
  };

  // ── Crack
  P.crackAt = function (f) { return this.aug.stonebreaker ? 10 : Math.max(2, R.crackMax - (this.aug.sorespot && f ? f.sore : 0)); };
  P.addCrack = function (f, n, dmg, o = {}) {
    if (f.dead || !(n > 0)) return; const A = this.aug, at = A.stonebreaker ? f.boss ? R.stoneBoss : 1e9 : this.crackAt(f), hold = o.ready || f.shatT > this.t;
    const more = n * dmg * R.crackShare; f.crackDmg = o.ready ? Math.max(f.crackDmg, more) : f.crackDmg + more; /* what a chain leaves does not add up, or it would feed itself */ f.crack = Math.min(hold ? Math.max(f.crack, at - 1) : at, f.crack + n); f.crackSrc = o.src || f.crackSrc; this.made.crack += n;
    if (this.view) this.fx.push({k: 'crack', x: f.x, y: f.y, r: f.r, n: f.crack});
    const one = o.at || this.nowAt; if (A.packedtight && f.pile && !o.mirror && !one?.tight) { if (one) one.tight = true; this.fire('packedtight'); for (const q of f.pile.m.slice()) if (q !== f) this.addCrack(q, n, dmg, {...o, mirror: true}); }
    if (f.crack >= at && !f.breaking) { f.breaking = true; this.later(.05, () => { f.breaking = false; if (!f.dead) this.shatter(f); }); }
  };
  P.shatter = function (f, o = {}) {
    if (!f.crack || !(o.died || f.dead) && f.shatT > this.t) return false;
    const A = this.aug, x = f.x, y = f.y, src = f.crackSrc, n = f.crack, burning = f.charge > 0, shaking = f.tremorT > 0, tough = f.boss || f.plated;
    const dmg = (f.crackDmg + R.shatterFlat * this.mul.dmg + f.maxHp * (f.boss ? R.shatterBossHp : R.shatterHp)) * (A.stonebreaker ? 1 + R.stoneEach * Math.min(R.stoneMax, n) : 1) * this.pays('fists'), r = R.shatterR * this.mul.area * this.wide('fists');
    f.crack = 0; f.crackDmg = 0; f.shatT = this.t + R.again; f.sore++; this.paid.crack++; if (A.sorespot && f.sore > 1) this.fire('sorespot');
    if (this.view) this.fx.push({k: 'shatter', x, y: y - f.z * .5, r});
    if (A.shakenloose && shaking) { f.loose = true; this.fire('shakenloose'); }          // so the Quake knows, even if the Shatter kills it first
    if (A.cascade) this.fire('cascade');
    const thin = Math.min(1, R.packed / Math.max(1, this.near(x, y, r).length));
    this.blow(() => this.near(x, y, r), q => q === f ? dmg : dmg * R.shatterSplash * thin, {src, kw: 'crack', t: this.M.shatter, main: f, pierce: true, on: q => { if (A.cascade && q !== f) this.addCrack(q, 4, dmg * R.hand * 1.5, {src, ready: true}); }});
    if (A.seeingstars && !f.dead) { this.fire('seeingstars'); f.stunT = Math.max(f.stunT, f.boss ? .5 : 1); } if (A.seeingstars) for (const q of this.near(x, y, r).slice()) { q.starT = this.t + 3; q.stunT = Math.max(q.stunT, q.boss ? .5 : 1); }
    if (A.livewound && burning) { this.fire('livewound'); this.later(.05, () => this.overload(f, {died: f.dead, mul: 2})); }
    if (A.shakenloose && shaking && !f.dead) this.quake(f, {mul: 3});
    if (A.looseteeth) { this.fire('looseteeth'); this.shards(x, y, 5, dmg * .5, src, f); }
    if (A.allfalldown && tough && !(this.fallT > this.t)) { this.fallT = this.t + 3; this.fire('allfalldown'); let i = 0; for (const q of this.foes) if (q !== f && !q.dead && q.crack && this.inView(q)) this.later((i++ % 14) * .025, () => this.shatter(q)); }
    for (const fn of this.shatterHooks) fn(f, src);
    return true;
  };

  // ── Charge
  P.chargeCap = function () { return this.aug.meltdown ? R.meltMax : this.has('whiteheat') ? 20 : R.chargeMax; };
  P.chargeTime = function () { return (R.chargeTime + (this.has('whiteheat') ? 2 : 0)) * (1 + (this.knack.longburn || 0) / 100); };
  P.addCharge = function (f, n, dmg, o = {}) {
    if (f.dead || n <= 0) return; const A = this.aug; if (A.meltdown && !o.ready && !o.mirror) n *= 1.5; const hold = A.whitehot && (o.ready || f.overT > this.t);
    const per = o.perStack ?? Math.max(.6, dmg * R.chargeShare), total = f.charge + n, keep = Math.min(hold ? Math.max(f.charge, R.chargeMax - 1) : this.chargeCap(), total);
    f.burn = o.ready ? Math.max(f.burn, n * per) : Math.max(f.burn, (f.burn + n * per) / total * keep); f.charge = keep; f.chargeT = this.chargeTime(); f.burnSrc = o.src || f.burnSrc; f.burnt = true; if (!(f.chargeK > 0)) f.chargeK = R.chargeTick;
    this.made.charge += n;
    const one = o.at || this.nowAt; if (A.livepile && f.pile && !o.mirror && !one?.live) { if (one) one.live = true; this.fire('livepile'); for (const q of f.pile.m.slice()) if (q !== f) this.addCharge(q, n, dmg, {...o, mirror: true}); }
    if (A.whitehot && !hold && f.charge >= R.chargeMax && !f.hot) { f.hot = true; this.later(.05, () => { f.hot = false; if (!f.dead && this.overload(f)) this.fire('whitehot'); }); }
  };
  // Never Cools: one Charge more every 2 seconds, up to what a foe can hold. With White Hot it stops one short of the Overload, so a fire never sets itself off
  P.stoke = function (f) {
    if ((f.stoked = (f.stoked || 0) + 1) % 4 || f.charge >= (this.aug.whitehot ? R.chargeMax - 1 : this.chargeCap())) return;
    f.burn *= (f.charge + 1) / f.charge; f.charge++; this.fire('nevercools');
  };
  // on a living foe it hurts that foe too. Returns how much Charge it spent
  P.overload = function (f, o = {}) {
    if (!f.charge || !(o.died || f.dead) && f.overT > this.t) return 0;
    const A = this.aug, n = f.charge, x = f.x, y = f.y, z = f.z, src = f.burnSrc, dmg = (f.burn * R.chargeTime * R.overMul + R.overFlat * this.mul.dmg) * (o.mul || 1) * this.pays('heat');
    f.charge = o.keep && !f.dead ? Math.floor(n * o.keep) : 0; f.burn = f.charge ? f.burn * o.keep : 0; f.overT = this.t + R.again; this.paid.charge++;
    const go = (wide, rep) => { const r = R.overR * this.mul.area * wide * this.wide('heat'), thin = Math.min(1, R.packed / Math.max(1, this.near(x, y, r).length)); let down = 0;
      if (this.view) this.fx.push({k: 'boom', x, y: y - z * .5, r, n});
      this.blow(() => this.near(x, y, r), q => q === f ? dmg : dmg * R.overSplash * thin, {src, kw: 'charge', t: this.M.overload, rep, on: q => { if (q.dead) down++; else if (q !== f) this.addCharge(q, R.overGives, dmg * R.hand, {src, ready: true}); }});
      if (A.backdraft && !rep && down >= 3) { this.fire('backdraft'); this.later(.22, () => go(2, true)); } };
    go(1, false); return n;
  };

  // ── Launch. o: ang, throw (distance), time, dmg (of the hit that did it), wide, hard, bowl · tame its Crash throws nobody · free it does not count for Everybody Up
  P.launch = function (f, o = {}) {
    if (f.dead || f.held || f.fly || f.jump) return false; const A = this.aug, heavy = f.armor || f.boss, dmg = (o.dmg || 0) * R.crashShare * (o.hard || 1), up = f.air > 0;
    if (!up && f.groundT > this.t) return false; if (this.ways) o = this.toss(f, o, heavy && !A.heavyweight); this.made.launch++;
    if (A.heave && f.pile && !o.mirror) { this.fire('heave'); for (const q of f.pile.m.slice()) if (q !== f) this.launch(q, {...o, hard: (o.hard || 1) * 2, mirror: true}); }
    if (A.everybodyup && !o.free && (this.tossed = (this.tossed || 0) + 1) % 20 === 0) { this.fire('everybodyup'); for (const q of this.foes) if (q !== f && !q.dead && this.inView(q)) this.launch(q, {src: o.src, dmg: o.dmg, throw: 0, time: .9, free: true, mirror: true}); }
    f.balled = false; f.crashSrc = o.src || f.crashSrc; f.crashWide = Math.max(up ? f.crashWide : 1, o.wide || 1); f.tame = !!o.tame; f.free = !!o.free;
    if (heavy && !A.heavyweight) { f.crashDmg = dmg * R.crashHeavy; f.stunT = Math.max(f.stunT, f.boss ? .12 : .4); this.crash(f); return true; }          // too heavy to lift: it Crashes where it stands
    if (heavy) this.fire('heavyweight'); if (!up) f.juggle = 0;
    f.crashDmg = (up ? Math.max(f.crashDmg, dmg) + Math.min(f.crashDmg, dmg) * .35 : dmg);
    if (A.linedrive) return this.drive(f, 0);
    const small = f.final ? .4 : 1, time = (o.time || R.airTime) * small, far = this.pts('throw'), d = o.to ? dist(o.to.x - f.x, o.to.y - f.y) : (o.throw || 0) * small * Math.min(2, 1 + far / 60);
    if (A.raincheck && (this.p.moving && !o.free || f.rain)) { if (!f.rain) { f.rain = true; f.air = f.airT = f.boss ? 1 : R.rainMax; } this.fire('raincheck'); return true; }
    f.air = up ? Math.max(f.air, time * .7) : time; f.airT = up ? Math.max(f.airT, f.air) : time; f.kx = Math.cos(o.ang || 0) * d / f.air; f.ky = Math.sin(o.ang || 0) * d / f.air; if (o.to) { f.kx = (o.to.x - f.x) / f.air; f.ky = (o.to.y - f.y) / f.air; } f.bowl = Math.max(o.bowl || 0, far > 0 && d > 40 ? Math.min(1, .25 + far / 90) : 0);
    return true;
  };
  // Line Drive: the foe is the Projectile. `n`: how many times it has bounced
  P.drive = function (f, n, to) {
    if (!to) { const l = this.near(f.x, f.y, R.lineFar).slice(), tmp = []; let bn = 1; for (let i = 0; i < Math.min(12, l.length); i++) { const q = l[(this.rnd() * l.length) | 0]; if (q === f || d2(q, f) < 70 * 70) continue; const c = this.grid.circle(q.x, q.y, 70, tmp).length; if (c > bn) { bn = c; to = {x: q.x, y: q.y}; } } }
    if (!to) { const a = this.aim(f); to = {x: f.x + Math.cos(a) * 90, y: f.y + Math.sin(a) * 90}; } else if (!n) this.fire('linedrive');
    const d = dist(to.x - f.x, to.y - f.y) || 1; f.fly = {n}; f.air = f.airT = Math.max(.12, d / R.lineSpeed); f.kx = (to.x - f.x) / f.airT; f.ky = (to.y - f.y) / f.airT; return true;
  };
  P.crash = function (f, mul = 1) {
    const A = this.aug, x = f.x, y = f.y, src = f.crashSrc, rain = f.rain && A.raincheck ? 2 : 1, fly = f.fly, burning = f.charge > 0, shaking = f.tremorT > 0; f.air = 0; f.z = 0; f.kx = f.ky = 0; f.bowl = 0; f.rain = false; f.fly = null; f.groundT = this.t + R.again; this.paid.launch++;
    const free = f.free, dmg = ((f.crashDmg || 0) + R.crashFlat * this.mul.dmg) * mul * rain * (1 + R.juggle * f.juggle) * (A.heavyweight && (f.boss || f.plated) ? 2 : 1) * this.pays('throw') * (f.glass || 1), r = R.crashR * (f.crashWide || 1) * this.mul.area; f.juggle = 0; f.glass = 1;
    if (this.view) this.fx.push({k: 'crash', x, y, r});
    const thin = Math.min(1, R.packed / Math.max(1, this.near(x, y, r).length)), tame = f.tame;
    if (fly && A.sweepup) { const q = this.nearestFrom(f, r, q => q !== f && !q.pile && this.room(q)); if (q) { this.fire('sweepup'); this.pileAdd([q], {src}); } }          // the foe it flew into is swept up
    this.blow(() => { const l = this.near(x, y, r).filter(q => q === f || !(q.air > 0)); return l; }, q => q === f ? dmg : dmg * R.crashSplash * thin, {src, kw: 'launch', t: this.M.crash, on: q => { if (A.aftershocked && !q.dead && this.touch(q, 'badland', 2)) { this.addTremor(q, dmg * R.hand, {src}); this.fired1('aftershocked'); } if (A.carom && !tame && q !== f && !q.dead && this.launch(q, {src, dmg: dmg * .45, time: .42, ang: Math.atan2(q.y - y, q.x - x), throw: 55, tame: true, mirror: true, free})) this.fire('carom'); }});
    for (const fn of this.crashHooks) fn(x, y, f);
    if (A.comet && burning && this.overload(f, {died: f.dead, mul: 1.5})) this.fire('comet');
    // a foe too heavy to lift Crashes from the blow that threw it: a Tremor that same blow left waits for the next Crash, so it has something to store
    if (A.hardlanding && shaking && f.tremorAt !== this.t && this.quake(f, {died: f.dead, landed: true})) this.fire('hardlanding');
    if (!fly) return; const q = A.ricochet && !fly.n && this.nearestFrom(f, 340, q => q !== f && d2(q, f) > r * r);
    if (!q) { this.drop1(x, y); return; } this.fire('ricochet'); f.crashDmg = dmg / mul; if (!f.dead) { this.drive(f, 1, {x: q.x, y: q.y}); return; }
    const d = dist(q.x - x, q.y - y); this.shoot({x, y, ang: Math.atan2(q.y - y, q.x - x), speed: R.lineSpeed, life: d / R.lineSpeed, r: 1, pierce: 999, src, kind: 'body', col: 'launch', art: f.art, size: f.size * f.T.scale, dmg: 0, clean: true, on() {}, end: h => { f.x = h.x; f.y = h.y; f.fly = {n: 1}; this.crash(f); }});          // dead, but still a body
  };

  // ── Tremor
  P.addTremor = function (f, dmg, o = {}) {
    if (f.dead) return; if (f.tremorT > 0) { if (!this.aug.onetoomany || !this.quake(f, {mul: 2}) || f.dead) return; this.fire('onetoomany'); }
    f.tremorT = R.tremorTime * (.9 + .2 * this.rnd()); f.tremor = dmg * R.tremorSeed * (o.mul || 1); f.tremorSrc = o.src || f.tremorSrc; f.tremorAt = this.t; f.loose = false; this.made.tremor++;
  };
  P.quake = function (f, o = {}) {
    if (!(f.tremorT > 0) || !(o.died || f.dead) && f.quakeT > this.t) return false;
    const A = this.aug, x = f.x, y = f.y, z = f.z, src = f.tremorSrc, r = R.quakeR * this.mul.area * Math.min(2.4, this.plus('weight', 70)), loose = f.loose, loud = f.loudT > this.t ? f.loud : 1, far = A.walkaway && dist(x - this.p.x, y - this.p.y) > R.farAway;
    const dmg = f.tremor * (o.mul || 1) * loud * (far ? 2 : 1) * this.pays('weight'); f.tremorT = 0; f.tremor = 0; f.loose = false; f.loudT = 0; f.quakeT = this.t + R.again; if (this.ways) { if (f.shook) this.fired1('stillshaking'); f.shook = !!A.stillshaking; } if (far) this.fire('walkaway');
    const go = (k, rep) => { const thin = Math.min(1, R.packedQuake / Math.max(1, this.near(x, y, r).length)); this.paid.tremor++; if (this.view) this.fx.push({k: 'quake', x, y: y - z * .5, r, kw: 'tremor', echo: rep});
      this.blow(() => this.near(x, y, r), q => k * dmg * (q === f ? R.quakeSelf * (o.landed ? R.landed : 1) : thin), {src, kw: 'tremor', t: this.M.quake, rep, on: (q, was) => { if (q === f || q.dead) return; if (loose) this.addCrack(q, 1, dmg * k * R.hand, {src, ready: true}); if (A.domino && was.tremor) this.later(.08, () => { if (!q.dead && this.quake(q, {mul: 2.5})) this.fire('domino'); }); }}); };
    go(1, false); if (A.rumble) this.later(.4, () => { this.fire('rumble'); go(.5, true); });
    if (A.shakyground) { this.fire('shakyground'); const near = this.zones.find(z => z.kind === 'shaky' && (z.x - x) ** 2 + (z.y - y) ** 2 < r * r * .5), d = dmg * .1 + this.pow * .12; if (near) { near.t = 0; near.d = Math.max(near.d, d); } else if (this.zones.length < 90) this.zone({x, y, r, d, life: 4, every: .5, kind: 'shaky', tick: z => { for (const q of this.near(z.x, z.y, z.r).slice()) if (!(q.air > 0)) this.hit(q, z.d, {src, kw: 'tremor'}); }}); }
    for (const fn of this.quakeHooks) fn(x, y, f);
    return true;
  };

  // ── Pile. There is one: this.heap. piles is the same thing as a list, for the drawings
  P.pileCap = function () { return this.aug.bigpile ? Infinity : R.pileMax + (this.knack.biggerheap || 0) + Math.floor((this.have.grip || 0) / 6); };
  P.room = function (f) { return !f.fixed && !f.held && !(this.aug.rollingstone && f.boss) && (!this.heap || this.heap.m.length < this.pileCap()); };
  P.pileAdd = function (list, o = {}) {
    const A = this.aug; let n = 0;
    for (const f of list) {
      if (this.aug.makeroom && !f.dead) this.makeSpace(f); if (f.dead || f.pile || !this.room(f)) continue;
      const c = this.heap ||= {m: [], x: f.x, y: f.y, src: o.src, id: ++this.ids, boss: null}; if (!c.m.length) { c.x = f.x; c.y = f.y; }
      f.pile = c; c.m.push(f); n++; this.made.pile++; if (o.src) c.src = o.src;
      if (f.boss) c.boss = f; else if (c.m.length > 1 && !(f.air > 0)) this.drag(f, c.x, c.y, .35, 24 + c.m.length * 2);
    }
    if (n) { this.piles = [this.heap]; if (A.squeezein && !(this.squeezeT > this.t)) { this.squeezeT = this.t + 1; this.fire('squeezein'); for (const q of this.heap.m.slice()) this.hit(q, this.pow * 4, {src: this.heap?.src, kw: 'pile'}); } }
    return n;
  };
  P.unpile = function (f) { const c = f.pile; if (!c) return; f.pile = null; f.balled = false; c.m.splice(c.m.indexOf(f), 1); if (c.boss === f) c.boss = c.m.find(q => q.boss) || null; if (!c.m.length && this.heap === c) { this.heap = null; this.piles = []; this.ball = null; } };
  P.snapPile = function () { const l = this.heap ? this.heap.m.slice() : []; for (const f of l) this.unpile(f); return l; };
  P.crush = function (f, d, src) { d *= this.pays('grip'); const m = f.pile.m, alone = m.length === 1 && f.boss; this.paid.pile++; if (alone) this.hit(f, d, {src, kw: 'pile'}); else for (const q of m.slice()) if (q !== f) this.hit(q, d, {src, kw: 'pile'}); };
  P.stepPiles = function (dt) {
    const c = this.heap; if (!c) return; const b = c.boss; if (this.aug.rollingstone) return this.roll(c, dt); this.ball = null; if (this.aug.crowdsurfing) this.surf(c, dt);
    if (b) { c.x = b.x; c.y = b.y; } else { let x = 0, y = 0; for (const f of c.m) { x += f.x; y += f.y; } c.x = x / c.m.length; c.y = y / c.m.length; }
    for (const f of c.m) { if (f.boss || f.air > 0 || f.dragT > 0 || f.held) continue; const dx = c.x - f.x, dy = c.y - f.y, d = dist(dx, dy); if (d > 26 + Math.sqrt(c.m.length) * 12) { const v = R.pilePull * (b ? 3 : 1) * dt; f.x += dx / d * v; f.y += dy / d * v; } }
  };
  // Rolling Stone: the Pile is a ball that rolls after him
  P.roll = function (c, dt) {
    const p = this.p; for (const f of c.m.slice()) if (f.boss) this.unpile(f); if (!c.m.length) return;
    const B = this.ball ||= {x: c.x, y: c.y, a: 0, k: 0}, n = c.m.length, d = dist(p.x - B.x, p.y - B.y) || 1, go = Math.min(Math.max(0, d - 60), (this.rushT > this.t ? 1300 : d > 260 ? 330 : 210) * this.fast * dt); B.r = Math.min(130, 26 + 10 * Math.sqrt(n)); B.x += (p.x - B.x) / d * go; B.y += (p.y - B.y) / d * go; B.a += go / 34; c.x = B.x; c.y = B.y;
    c.m.forEach((f, i) => { if (f.air > 0 || f.held) { f.balled = false; return; } f.balled = true; const q = i * 2.4 + B.a, s = B.r * .8 * Math.sqrt((i + .5) / n); f.x = B.x + Math.cos(q) * s; f.y = B.y + Math.sin(q) * s * .8; f.z = 14 + s * .4 * (1 + Math.sin(q * 1.3 + i)); f.kx = f.ky = 0; f.dragT = 0; });
    if ((B.k -= dt) > 0) return; B.k = .4; const under = () => this.near(B.x, B.y, B.r).filter(f => !f.balled && !(f.air > 0)); const l = under(); if (!l.length) return;
    this.fire('rollingstone'); this.blow(under, this.pow * (.7 + .05 * Math.min(40, n)), {src: c.src, t: this.tag('cleave', 'phys')}); this.pileAdd(l.filter(f => !f.boss), {src: c.src});
  };

  // ── Force and Guard
  P.addForce = function (n) { if (n <= 0 || !this.keys.has('force')) return; const was = this.force; this.force = Math.min(R.forceMax, was + n * (this.aug.mountain ? 2 : 1) * (1 + (this.knack.shortfuse || 0) / 100)); this.made.force += this.force - was; if (was < R.forceMax && this.force >= R.forceMax && this.view) this.fx.push({k: 'full'}); };
  P.stepForce = function (dt) {
    const p = this.p, near = this.near(p.x, p.y, R.forceNear).length > 0; if (near) this.nearT = this.t; else if (this.t - (this.nearT || 0) > 5) this.red = 0;
    if (!this.keys.has('force')) return; if (!near && !(this.owed > 0)) this.force = Math.max(0, this.force - R.forceDrain / (1 + (this.knack.longfuse || 0) / 100) * dt);
    if (this.force >= R.forceMax && near && !this.aug.holditin && !(this.burstT > this.t) && !(p.air > 0)) this.burst();
  };
  P.burst = function () {
    const A = this.aug, p = this.p, wide = A.seeingred ? Math.min(R.redMax, 1 + .5 * (this.red || 0)) : 1; this.force = 0; this.burstT = this.t + R.burstGap; this.paid.force++; this.red = (this.red || 0) + 1; if (A.seeingred && wide > 1) this.fire('seeingred');
    if (A.secondwind) { this.fire('secondwind'); this.heal((this.lost || 0) / 2); } this.lost = 0;
    const lift = A.deadlift && this.heap, wait = lift || this.critical?.() ? .26 : 0; if (lift) { this.fire('deadlift'); this.rushT = this.t + .24; for (const f of this.heap.m.slice()) this.drag(f, p.x, p.y, .24, 50); } for (const fn of this.windHooks) fn();
    this.later(wait, () => { const r = R.burstR * this.mul.area * wide * Math.min(1.8, this.plus('spite', 110)); let hit = 0; if (this.view) this.fx.push({k: 'burst', x: p.x, y: p.y}); this.boom('slam', p.x, p.y, r, {burst: true}); this.strikeLamps(p.x, p.y, r);
      const n = this.blow(() => this.near(p.x, p.y, r), this.pow * R.burstDmg * wide * (A.shorttemper ? 1.5 : 1) * this.pays('spite'), {src: null, kw: 'force', t: this.M.burst, big: true, on: (f, was) => { hit++; if (A.stressfracture && was.crack && this.shatter(f, {died: f.dead})) this.fire('stressfracture'); if (A.rollingthunder && was.tremor && this.quake(f, {mul: 3, died: f.dead})) this.fire('rollingthunder'); }});
      if (A.shorttemper && n >= 5) { this.fire('shorttemper'); this.force = Math.max(this.force, R.forceMax * .75); } for (const fn of this.burstHooks) fn(); });
  };
  P.addGuard = function (n = 1) { const max = this.guardMax(); this.p.guards = Math.min(max, this.p.guards + n); };
  P.guardMax = function () { return this.night ? 4 : this.oath ? this.jawsMax() : R.guardMax; };

  // ── moving foes about
  P.pull = function (f, x, y, time = .3, stop = 0) { if (f.boss || f.final || f.held || f.balled) return; const dx = x - f.x, dy = y - f.y, d = dist(dx, dy); if (d < 4) return; const go = Math.max(0, d - stop) * (f.weight >= 1 ? .5 : 1); f.kx = dx / d * go / time; f.ky = dy / d * go / time; f.dragT = time; };
  P.push = function (f, ang, v) { if (f.wetT > this.t) v *= 2; if (f.boss || f.dragT > 0 || f.air > 0 || f.balled) return; const k = Math.max(.12, Math.min(1, f.kb)); f.kx += Math.cos(ang) * v * k; f.ky += Math.sin(ang) * v * k; };

  // ── things that fly
  // pieces of a foe: they go for the nearest foes, and what they Crack is only made ready
  P.shards = function (x, y, n, dmg, src, not) { if (this.shots.length > 300) return; const l = this.near(x, y, 300).filter(q => q !== not && !q.dead).sort((a, b) => (a.x - x) ** 2 + (a.y - y) ** 2 - (b.x - x) ** 2 - (b.y - y) ** 2), a0 = this.rnd() * TAU; for (let i = 0; i < n; i++) { const q = l[i % Math.max(1, l.length)]; this.shoot({x, y, ang: q ? Math.atan2(q.y - y, q.x - x) : a0 + i / n * TAU, speed: 360, life: .8, r: 12, dmg, pierce: 1, src, kind: 'shard', ready: true, own: not?.id, t: this.tag('proj', 'phys')}); } };
  // Waste Nothing: a chunk of street where a Projectile stopped
  P.drop1 = function (x, y) { if (!this.aug.wastenothing) return; if (this.litter.length >= 40) this.litter.shift(); this.litter.push({x, y, t: 0}); };
  P.stepLitter = function (dt) {
    const p = this.p; let n = 0; for (const c of this.litter) { c.t += dt; if (c.t > 3) continue; if (c.t > .15 && dist(c.x - p.x, c.y - p.y) < 44) { const f = this.nearest(460); if (f) { this.fire('wastenothing'); this.shoot({x: c.x, y: c.y, ang: Math.atan2(f.y - c.y, f.x - c.x), speed: 420, life: 1.2, r: 16, pierce: 1, src: null, kind: 'slab', dmg: this.pow * 1.4, clean: true, t: this.tag('proj', 'phys')}); continue; } } this.litter[n++] = c; } this.litter.length = n;
  };
  P.sendBack = function () { const p = this.p; let n = 0; for (const b of this.bullets) { if (dist(b.x - p.x, b.y - p.y) > 150 * this.mul.area) { this.bullets[n++] = b; continue; } this.fire('returntosender'); const f = b.from && !b.from.dead ? b.from : this.nearest(600); this.shoot({x: b.x, y: b.y, ang: f ? Math.atan2(f.y - b.y, f.x - b.x) : b.a + Math.PI, speed: 420, life: 1.8, r: 15, pierce: 1, src: null, kind: 'chunk', dmg: this.pow * 2.5, t: this.tag('proj', 'phys')}); } this.bullets.length = n; };
}
