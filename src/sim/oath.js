import {D, FIGHT, POWER} from '../data/oathless.js';
import {otherKey} from '../data/unleashed.js';
import {installFeet, FEET} from './oathfeet.js';
import {installOathTies} from './oathties.js';
// Oathless's rules: one sword, one loop. It Devours a hit on you, the next Cut lets that out as a huge slash, letting it out makes you Rush, and what you
// kill while you Rush makes the sword hungry again sooner. Dashes and Afterimages, and the abilities that live off how you walk, are in oathfeet.js. world.js, combat.js and kit.js call in here only when Oathless is the one playing.
//
// How many Devours are ready is p.guards, so world.js blocks the hit like it does for the others and then calls onBlock, which is devoured() here.
// Everything goes through strike(list, dmg, o):  src ability id · cut  it is a Cut · kw what the number is coloured as · at  one object for each use of an ability, shared by all its parts
//   img  an Afterimage's Cut, not yours · wolf  a wolf's bite
//   push, stun, slow   what it does to who it hits · each  one of many small Cuts, so Heavy Hand leaves it alone
// What Afterimage repeats runs with `cur.copy` set, and so does everything it sets off later (world.js, `later` keeps cur). A copy never uses up or sets off anything of the loop.
// What stops it from running away: the sword holds three hits at most, a Rush has a longest length, and wolves that Arts bring are rationed by the second.
const TAU = Math.PI * 2, hyp = Math.hypot, atan = Math.atan2;

export function installOath(W) {
  const P = W.prototype; installFeet(W); installOathTies(W); P.kit = SK;
  P.initOath = function () { this.wolves = []; this.answers = this.eaten = this.meals = 0; this.sprung = false; this.whet = this.cutN = 0; this.ateT = -99; this.hotT = this.rushT = this.twinN = 0; this.inJaws = 0; this.hunger = D.hungry; this.p.guards = 1; this.initFeet(); this.onBlock = f => this.devoured(f); };
  P.fxd = function (k, x, y, o) { if (this.view) this.fx.push({k, x, y, ...this.whose(), ...o}); };
  const recount = P.recount;
  P.recount = function () {
    recount.call(this); if (!this.oath) return; const A = this.aug, has = t => this.abilities.some(a => a.def.type === t); this.kindOf = Object.fromEntries(this.abilities.map(a => [a.id, a.def.type]));
    this.harder = (A.ronin ? D.ronin : 1) * (A.threeschools && has('blade') && has('trap') && has('cover') ? D.three : 1);
    const first = this.abilities.find(a => a.id === 'firstcut'); if (A.firstfoot && first) { first.s.dmg *= D.foot; first.s.r *= 1.2; }
    const p = this.p; if (A.ronin && !this.roninOn) { this.roninOn = true; p.maxHp = Math.round(p.maxHp * D.roninHp); p.hp = Math.min(p.hp, p.maxHp); }
    if (A.norest && !this.tiredOn) { this.tiredOn = true; p.maxHp = Math.max(40, p.maxHp - D.tired); p.hp = Math.min(p.hp, p.maxHp); }
    this.mul.heal = A.thinair ? D.thin : 1; for (const a of this.abilities) { if (a.s.cd && this.starts(a)) a.s.cd *= (A.allfootwork ? D.footWait : 1) * (1 - (this.knack.quickfeet || 0) / 100); if (A.allfootwork && ['walkpast', 'zigzag', 'wrongone'].includes(a.id)) a.s.dmg *= D.footHit; }
  };
  // would this Art do anything in this build? (offers.js asks)
  P.oathWorks = function (a) { const A = this.aug, any = f => this.abilities.some(f); if (a.id === 'drawonthemove' && !this.bestBlade() || a.id === 'onething' && !any(b => this.canTie(a, b) && this.bestBlade(b))) return false; if (FIGHT[a.id] && A[FIGHT[a.id]] || a.needs && !this.holdsAny(a.needs) || a.sends && !this.sends() || A.neverstop && (a.id === 'catchbreath' || a.id === 'closebehind' || ['nomercy', 'headstart'].includes(a.id) && !(a.id === 'headstart' && A.runningstart) && !this.fits(a.id).length)) return false; return !a.types || a.types.every(t => any(b => b.def.type === t)); };

  // ── what a hit means here
  P.oathHurt = function (dmg, f) { if (this.aug.noscabbard) dmg *= D.wound; if (f?.dimT > this.t) dmg *= .5; if (this.aug.thickfur && this.rushing()) { dmg *= D.fur; this.fire('thickfur'); } if (this.knack.bristle && this.t - this.ateT < 4) dmg *= 1 - this.knack.bristle / 100; return dmg; };
  P.oathIn = function (f, dmg, o) {
    dmg *= this.harder; if (o.cut && (f.boss || f.final) && f.hp < f.maxHp * this.line()) dmg *= D.bossLine; if (this.hotT > this.t && this.kindOf[o.src] === 'blade') dmg *= D.low;
    if (this.rushing()) dmg *= (this.res.rush >= 3 ? D.rushDmg : 1) * (this.aug.heavypaws ? D.paws : 1);
    if (o.img && this.res.image >= 2) dmg *= D.imgTwo; if (this.aug.samewound && o.cut && !o.img && f.imgAt > this.t - 2) { dmg *= D.wound2; this.fire('samewound'); }
    if (f === this.prey && (o.src !== 'onestroke' || o.made) && this.aug.nameyourtarget && !this.cur?.mute) { const a = this.find('onestroke'); if (a && (a.st.saved || 0) < D.nameMost) { a.st.saved = (a.st.saved || 0) + D.name; if (this.turn === a) this.later(0, () => { a.cd -= D.name; }); else a.cd -= D.name; this.fire('nameyourtarget'); } } return dmg;
  };
  P.oathKill = function (f, o) {
    const A = this.aug, mute = this.cur?.mute; this.tieKill(this.owner(o), o); if (this.rushT > 0) this.rushKills++; if (o.cut && !mute && A.leftovers && this.p.guards > 0 && this.left < D.leftMost) { this.left = Math.min(D.leftMost, this.left + D.left); this.fire('leftovers'); }
    if (o.cut) { this.whet = Math.min(1, this.whet + POWER.edge); if (++this.cutN % POWER.sips === 0) this.heal(POWER.sip * this.have.cut); } if (this.rushing()) { this.hunger -= this.spree(); if (A.stillhungry) this.fire('stillhungry'); if (A.huntingparty && o.cut && !mute && this.ration('party', D.party)) { this.fire('huntingparty'); this.pack(1, this.wolfDmg(), o.src, {made: true}); } }
    if (this.zones.some(z => z.kind === 'jaws' && (f.x - z.x) ** 2 + (f.y - z.y) ** 2 < (z.r + f.r) ** 2) && ++this.inJaws >= 10) { this.inJaws = 0; this.feed(1); }
  };

  // ── Cut
  P.line = function () { return D.line + (this.res.cut >= 2 ? D.lineTwo : 0) + (this.aug.shortwork ? D.lineMore : 0); };
  P.cutReach = function () { return (this.res.cut >= 3 ? D.wide : 1) * (this.aug.longreach ? D.reach : 1); };
  P.reachNow = function () { return this.cutReach() * (this.sharp ? D.sharp : 1); };          // the Cut attack that comes next: Sharp Turn's reaches further
  // whose hit is it? What Muscle Memory repeats is its own
  P.owner = function (o) { return this.cur?.by && o.src === this.cur.id ? this.cur.by : o.src; };
  // Everything Is a Blade: the hits of that ability, not of what another card sent (`made`)
  P.isCut = function (o) { const on = this.aug.everyblade && !o.made && o.src && this.tied.everyblade; return !!on && (on === o.src || on === this.owner(o)); };
  // which kind of ability goes off now, and was the one before it of another kind? (Never the Same Twice)
  P.kindNow = function (ab) { this.mixed[ab.id] = !!this.lastKind && this.lastKind !== ab.def.type; this.lastKind = ab.def.type; };
  P.strike = function (list, dmg, o) {
    const A = this.aug, cut = !!o.cut || this.isCut(o); if (cut && !o.cut) this.fire('everyblade'); list = list.filter(f => !f.dead); const out = {n: list.length, killed: 0}; if (!list.length) return out;
    if (cut) { this.made.cut++; if (A.bareblade) dmg *= D.bare; if (A.heavyhand && !o.each && list.length <= 2) { dmg *= D.heavy; this.fire('heavyhand'); } }
    const opt = {src: o.src, cut, kw: o.kw || null, big: o.big, img: o.img, wolf: o.wolf, made: o.made, crit: o.src === 'counter' || !!o.at?.hard}, line = this.line();
    for (const f of list) {
      if (f.dead) continue; this.hit(f, dmg, opt); if (o.img) f.imgAt = this.t;
      if (cut && !f.dead && !A.bareblade && !f.boss && !f.final && f.hp < f.maxHp * line) { this.paid.cut++; this.fxd('finish', f.x, f.y - f.z, {ang: o.ang}); this.hit(f, f.hp + 1, opt); }
      if (f.dead) { out.killed++; continue; }
      if (o.push) this.push(f, o.from ? atan(f.y - o.from.y, f.x - o.from.x) : this.aim(f), o.push);
      if (o.stun && !(f.boss && o.stunBoss === 0)) f.stunT = Math.max(f.stunT, f.boss ? o.stunBoss ?? o.stun * .25 : o.stun);
      if (o.slow) { f.slow = Math.min(f.slow, f.boss ? .85 : 1 - o.slow); f.slowT = Math.max(f.slowT, 2); }
    }
    if (cut && o.at && !o.at.done && (o.at.killed = (o.at.killed || 0) + out.killed) >= D.packed) { o.at.done = true; if (A.nomercy) { this.fire('nomercy'); this.rushT = Math.min(D.rushMost, Math.max(0, this.rushT) + D.mercy); } if (A.scraps) { this.fire('scraps'); this.hunger -= D.scraps; } }
    return out;
  };
  // a Cut attack begins: what the loop adds to it. ang: which way it goes. k: how much harder it hits, again: Twin Shadow does it a second time
  P.useCut = function (ang) {
    if (this.cur?.copy) return {k: 1, again: false, at: this.cur.mute ? null : {}}; const A = this.aug; let k = 1;
    if (this.answers > 0) { this.answers--; k *= D.answerMul; this.fire('answer'); } if (this.sprung) { this.sprung = false; if (A.runningstart) { k *= D.start; this.fire('runningstart'); } }
    const again = !!A.twinshadow && this.rushing() && ++this.twinN % 2 === 0; if (again) this.fire('twinshadow'); if (this.eaten > 0) this.letOut(ang); if (this.sharp) { this.sharp = false; this.fire('sharpturn'); }
    if (A.followmylead && ++this.leads % D.lead === 0) { const p = this.p, len = D.imgLen * 1.3 * this.mul.area; this.fire('followmylead'); this.runLines(Array.from({length: Math.min(D.imgMost, 1 + this.moreOut())}, (_, i) => ({x: p.x, y: p.y, a: ang + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * .4, len})), {}); } return {k, again, at: {hard: k >= 2}};
  };

  // ── Devour
  P.wait = function () { return D.hungry * (this.aug.starving ? D.starve : 1) * (1 - (this.knack.longtable || 0) / 100) / (1 + (this.have?.devour || 0) / POWER.eager); };          // seconds until the next Devour is ready
  P.spree = function () { return (this.aug.stillhungry ? 2 : 1) * POWER.spree * (this.have?.rush || 0); };          // how much sooner for each kill while Rushing
  P.jawsMax = function () { return 1 + (this.res.devour >= 2 ? 1 : 0) + (this.aug.twomouths ? 1 : 0) + (this.abilities.some(a => a.ult && a.id === 'openjaws') ? 2 : 0); };
  P.feed = function (n = 1) { const p = this.p, was = p.guards; p.guards = Math.max(was, Math.min(this.jawsMax(), was + n)); if (p.guards > was) { this.made.devour += p.guards - was; this.fxd('hungry', p.x, p.y, {}); } return p.guards > was; };
  P.biteAll = function (dmg, r, src, o) { const p = this.p; this.fxd('bite', p.x, p.y, {r}); this.strike(this.near(p.x, p.y, r).slice(), dmg, {src, kw: 'devour', push: 200, ...o}); this.strikeLamps(p.x, p.y, r); };
  P.devoured = function (f) {
    const A = this.aug, p = this.p; this.paid.devour++; this.meals++; this.ateT = this.t; this.eaten = Math.min(D.held, this.eaten + 1); this.act('devour', f ? this.aim(f) : undefined, .4, true); this.fxd('devour', p.x, p.y, {ang: f ? this.aim(f) : p.face});
    const a = this.abilities.find(b => b.id === 'openjaws'); if (a) this.as(a, () => { this.biteAll(a.s.dmg, a.s.r, a.id); if (this.has('bitetwice')) this.later(.5, () => this.biteAll(a.s.dmg, a.s.r, a.id)); }); if (this.has('lickwounds')) this.heal(6);
    if (A.goodmeal) { this.fire('goodmeal'); this.heal(D.meal); } if (A.answer) this.answers = D.answer; if (A.theycome) { this.fire('theycome'); this.pack(5, this.wolfDmg(), 'arts'); } if (A.headstart) { this.fire('headstart'); this.startRush(); }
    if (A.feedthemtoo) { this.fire('feedthemtoo'); this.sendOut(D.them); }
    if (A.cutbothways) { const r = 150 * this.mul.area * this.cutReach(); this.fire('cutbothways'); this.fxd('arc', p.x, p.y, {r, ang: p.face, arc: TAU}); this.strike(this.near(p.x, p.y, r).slice(), this.sOf('firstcut').dmg * 2, {src: 'arts', cut: true, at: {}}); }
  };
  // what it ate comes out: a slash as long as half the screen
  P.letOut = function (ang, free) {          // free: The Sword Has the Last Word fires one that no Devour paid for
    const A = this.aug, p = this.p, at = {}, full = this.abilities.find(a => a.ult && a.id === 'cleanplate'), k = (1 + this.left + this.plate) * (A.bigbite ? D.outBig : 1) * (this.res.devour >= 3 ? D.outThree : 1) * (A.starving ? D.outWeak : 1), dmg = (34 + 5 * this.level) * this.mul.dmg * D.outMul * k * this.growth({devour: 1}), L = D.outLen * this.mul.area * this.reachNow(), w = D.outW * this.mul.area * (A.bigbite ? 1.3 : 1); if (!free) this.eaten--; this.paid.rush++; this.left = 0; this.plate *= full ? .75 : 0;
    const go = (mul, a = ang) => { const x = p.x, y = p.y; this.fxd('letout', x, y, {ang: a, len: L, w, again: mul < 1}); this.strike(this.grid.line(x, y, a, L, w, []).slice(), dmg * mul, {src: 'counter', cut: true, each: true, kw: 'devour', big: true, push: 160, at}); this.strikeLamps(x + Math.cos(a) * L / 2, y + Math.sin(a) * L / 2, L / 2); };
    if (A.whereitlands) this.jawsOn(this.grid.line(p.x, p.y, ang, L, w, []).slice());
    go(1); if (A.secondhelping) { this.fire('secondhelping'); this.later(.35, () => go(D.outAgain)); } if (A.everyoneanswers) { this.fire('everyoneanswers'); this.later(.15, () => go(D.other, ang + Math.PI)); }
    if (this.knack.secondserving) this.heal(this.knack.secondserving); if (A.answerwithyourfeet) { this.fire('answerwithyourfeet'); for (const a of this.abilities) if (!a.silent && this.starts(a)) this.readyNow(a); } this.tieCounter(); this.startRush();
  };

  // Where It Lands: jaws under the most foes of those it went through
  P.jawsOn = function (list) { const ab = this.find('wolftrap'); if (!ab || !list.length) return; let best = null, n = 0; for (let i = 0; i < Math.min(10, list.length); i++) { const f = list[(this.rnd() * list.length) | 0], m = this.near(f.x, f.y, ab.s.r).length; if (m > n) { n = m; best = f; } } this.fire('whereitlands'); const was = this.cur; this.cur = ab; SK.wolftrap.open(this, ab, ab.s, best, D.lands); this.cur = was; };

  // ── Rush
  P.rushing = function () { return this.rushT > 0 || !!this.aug.neverstop; };
  P.startRush = function (sec) { const p = this.p, was = this.rushing(), had = this.rushT; this.rushT = Math.min(D.rushMost, Math.max(this.rushT, sec ?? D.rushFor + (this.res.rush >= 2 ? D.rushTwo : 0) + (this.aug.keeprunning ? D.rushLong : 0))); if (this.rushT > had) this.sprung = true; this.made.rush++; if (!was && this.aug.closebehind) { this.fire('closebehind'); this.sendOut(D.behind); } this.fxd('rush', p.x, p.y, {on: !was}); };
  P.pace = function () { return (this.rushing() ? D.walk : 1) * (this.aug.fullbelly ? D.heavyBelly : 1); };
  P.hands = function () { return !this.rushing() ? 1 : this.aug.neverstop ? D.fastAlways : D.fast; };

  // ── wolves: they run along the ground, each at a foe of its own
  P.wolfDmg = function () { return (8 + .9 * this.level) * this.mul.dmg * this.growth({rush: 1}); };          // one that an Art brings: it grows with your level
  P.pack = function (n, dmg, src, o = {}) { const p = this.p, taken = new Set(); for (let i = 0; i < n; i++) { const f = this.nearest(D.wolfRange, q => !taken.has(q.id)) || this.nearest(D.wolfRange); if (f) taken.add(f.id); const a = f ? this.aim(f) : p.face + i; this.wolves.push({id: ++this.ids, x: p.x + Math.cos(a) * 16, y: p.y + Math.sin(a) * 16, a, t: 0, v: 240, dmg, src, target: f, left: o.more ? 4 : 1, big: !!o.big, made: !!o.made, cur: this.cur, seen: new Set()}); } while (this.wolves.length > 50) this.wolves.shift(); if (n) this.fxd('howl', p.x, p.y, {n}); };
  P.stepWolves = function (real) {
    const dt = real * this.fast; let n = 0; for (const s of this.wolves.slice()) {
      s.t += real; let f = s.target; if (!f || f.dead || s.seen.has(f.id)) f = s.target = this.nearestFrom(s, D.wolfRange, q => !s.seen.has(q.id)); if (s.t > 4 || !f && s.t > 1) { s.off = true; continue; }
      s.v = Math.min(520, s.v + 700 * dt); if (f) { const d = atan(f.y - s.y, f.x - s.x) - s.a; s.a += atan(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 14); } s.x += Math.cos(s.a) * s.v * dt; s.y += Math.sin(s.a) * s.v * dt; if (!f || hyp(f.x - s.x, f.y - s.y) > f.r + 14) continue;
      s.seen.add(f.id); this.cur = s.cur; const r = 74 * this.mul.area; this.fxd('snap', f.x, f.y - f.z, {ang: s.a, big: s.big, r}); const n = this.strike(s.big ? [...new Set([f, ...this.near(f.x, f.y, r)])] : [f], s.dmg, {src: s.src, kw: 'rush', wolf: true, made: s.made}).killed; if (n && !this.cur?.mute && this.aug.theyknowtheway && (this.wolfKills += n) >= D.know && this.t - this.packT >= D.knowGap) { const a = this.find('loosethepack'); if (a) { this.wolfKills = 0; this.packT = this.t; this.fire('theyknowtheway'); this.echo(a, 1); } } this.cur = null; s.target = null; if (!f.dead || --s.left <= 0) s.off = true;
    }
    for (const s of this.wolves) if (!s.off) this.wolves[n++] = s; this.wolves.length = n;
  };

  P.stepOath = function (dt) {
    const A = this.aug, p = this.p, max = this.jawsMax(); this.stepFeet(dt); this.stepTies(dt); this.stepWolves(dt); this.whet = Math.max(0, this.whet - POWER.dull * dt); if (this.rushT > 0) this.rushT -= dt; const wait = this.wait();
    if (p.guards >= max) this.hunger = wait; else { this.hunger = Math.min(wait, this.hunger - dt); if (this.hunger <= 0) { this.hunger = wait; this.feed(1); } }
    if (A.runover && this.rushing()) for (const f of this.near(p.x, p.y, p.r + 26).slice()) if (this.touch(f, 'runover', .5)) { this.fire('runover'); this.strike([f], this.wolfDmg() * D.runOver, {src: 'arts', kw: 'rush', push: 260}); }
  };
}

// ── what each ability does (the ones about feet: oathfeet.js). The same shape as kit.js: cast when its time is up (false holds it), step every tick, own once when learned
const cone = (w, x, y, a, r, arc) => w.grid.cone(x, y, a, r, arc, []).slice(), line = (w, x, y, a, len, wd) => w.grid.line(x, y, a, len, wd, []).slice();
// a Cut attack that Twin Shadow may do again: go(k) does it at strength k, in the place it began
const twice = (w, U, go) => { go(U.k, false); if (U.again) w.later(.35, () => go(U.k * D.twin, true)); };
export const SK = {
  // ═════════ CUT
  firstcut: {cast(w, ab, s) {
    if (w.aug.allfootwork && !w.onFoot && !w.cur?.copy) return false; const p = w.p, ult = ab.ult, by = ult && otherKey(ab.id, ab.with), long = w.forkIs(ab, 'straightthrough'), r = s.r * w.reachNow(), f = w.nearest(long ? r * 1.8 : r * .95); if (!f) return false; const a0 = w.aim(f), n = ab.st.n = (ab.st.n || 0) + 1, U = w.useCut(a0), x = p.x, y = p.y;
    const go = (a, k, back, shade) => {
      const o = {src: ab.id, cut: true, ang: a, at: U.at}, px = shade ? x : p.x, py = shade ? y : p.y; let l;
      if (long) { l = line(w, px, py, a, r * 2, 62); w.fxd('stroke', px, py, {ang: a, len: r * 2, w: 62, shade}); const q = l.reduce((b, f) => !b || (f.x - px) ** 2 + (f.y - py) ** 2 < (b.x - px) ** 2 + (b.y - py) ** 2 ? f : b, null); if (q) { const many = l.length > 2; w.strike([q], s.dmg * k * 2, {...o, each: many}); l = l.filter(f => f !== q); o.each = many; } }
      else { const arc = s.arc; l = cone(w, px, py, a, r, arc); w.fxd('arc', px, py, {r, ang: a, arc, back, shade, big: ult}); }
      w.strike(l, s.dmg * k, o); w.strikeLamps(px + Math.cos(a) * r * .5, py + Math.sin(a) * r * .5, r * .5);
    };
    w.act(n % 2 ? 'drawA' : 'drawB', a0, .3); twice(w, U, (k, shade) => { go(a0, k, n % 2 === 0, shade); if (s.back) w.later(.12, () => go(a0 + Math.PI, k, true, shade)); if (w.forkIs(ab, 'twostrokes') || by === 'rush' && w.rushing()) w.later(.18, () => { if (!shade) w.act(n % 2 ? 'drawB' : 'drawA', a0, .3); go(a0, k * (by === 'rush' && w.rushing() ? 1 : .7), n % 2 === 1, shade); }); });
    if (by === 'devour' && n % 6 === 0) w.feed(1); if (by === 'image' && n % 3 === 0) w.sendOut(1, {src: ab.id, dmg: s.dmg}); if (w.aug.nothingbutair && !w.cur?.mute && (ab.st.own = (ab.st.own || 0) + 1) % 2 === 0) { const a = w.find('flyingcut'); if (a) { w.fire('nothingbutair'); w.echo(a, D.air, null, true); } }
  }},
  flyingcut: {cast(w, ab, s) {
    const f = w.nearest(s.range * .95); if (!f) return false; const p = w.p, a0 = w.aim(f), x = p.x, y = p.y, reach = w.reachNow(), U = w.useCut(a0), grows = w.forkIs(ab, 'widening'); w.act('drawA', a0, .3);
    twice(w, U, (k, shade) => { const list = ab.ult ? Array.from({length: 8}, (_, i) => a0 + i * TAU / 8) : Array.from({length: s.n}, (_, i) => a0 + (i - (s.n - 1) / 2) * .42); if (w.forkIs(ab, 'bothsides') && !ab.ult) list.push(...list.map(a => a + Math.PI)); w.fxd('loose', x, y, {ang: a0});
      for (const a of list) { const h = w.shoot({x: x + Math.cos(a) * 14, y: y + Math.sin(a) * 14, ang: a, speed: s.speed, life: s.range * reach / s.speed, r: s.r, r0: s.r, grows, pierce: 999, src: ab.id, kind: 'crescent', shade, on: q => { w.strike([q], s.dmg * k, {src: ab.id, cut: true, each: true, ang: a, at: U.at}); }}); h.full = h.life; } });
  }},
  onestroke: {cast(w, ab, s) {
    const far = s.range * w.reachNow(), f0 = w.prey && !w.prey.dead && hyp(w.prey.x - w.p.x, w.prey.y - w.p.y) < far + w.prey.r ? w.prey : w.toughest(far); if (!f0) return false; if (!w.cur?.copy) ab.st.saved = 0; const U = w.useCut(w.aim(f0)), seen = new Set(), wide = w.forkIs(ab, 'widestroke'); let more = w.forkIs(ab, 'andthenext') ? 4 : 0;
    const one = f => { seen.add(f.id); const x = f.x, y = f.y, a = w.aim(f); w.act('iai', a, .34);
      twice(w, U, (k, shade) => { const m = shade ? w.near(x, y, 40).slice().sort((p, q) => q.hp - p.hp)[0] : f; w.fxd('iai', x, y, {ang: a, r: wide ? s.r : 0, f: f.r, shade, big: ab.ult}); if (m) w.strike([m], s.dmg * k, {src: ab.id, cut: true, ang: a, at: U.at}); if (wide) w.strike(w.near(x, y, s.r).filter(q => q !== m), s.dmg * k * .5, {src: ab.id, cut: true, each: true, at: U.at}); });
      if (f.dead && more > 0) { more--; w.later(.12, () => { const q = w.toughest(far, seen); if (q) one(q); }); } };
    one(f0); for (let i = 1; i < s.n; i++) w.later(i * .11, () => { const q = w.toughest(far, seen) || w.toughest(far); if (q) one(q); });
  }},
  thousandcuts: {cast(w, ab, s) {
    if (ab.ult && !w.cur?.copy) return false; const p = w.p, all = w.near(p.x, p.y, s.r * w.reachNow()).slice(); if (!all.length) return false; const U = w.useCut(w.aim(all[0])); w.act('sheathe', w.aim(all[0]), .4); twice(w, U, k => SK.thousandcuts.rain(w, ab, s, all.filter(f => !f.dead), s.n, k, U.at));
  }, rain(w, ab, s, all, n, k, at) {
    const pick = [], pool = all.slice(), open = w.forkIs(ab, 'openair'), R = 66 * w.mul.area; if (!all.length) return; while (pick.length < n && pool.length) pick.push(pool.splice((w.rnd() * pool.length) | 0, 1)[0]); if (w.forkIs(ab, 'everylast')) for (let i = 0; pick.length < n; i++) pick.push(all[i % all.length]);
    pick.forEach((f, i) => w.later(.12 + i * .035, () => { if (f.dead) return; const x = f.x, y = f.y, a = w.rnd() * TAU; w.fxd('slit', x, y - f.z, {ang: a, r: open ? R : 0, f: f.r}); w.strike([f], s.dmg * k, {src: ab.id, cut: true, each: true, ang: a, at}); if (open) w.strike(w.near(x, y, R).filter(q => q !== f), s.dmg * k * .6, {src: ab.id, cut: true, each: true, at}); }));
  }, step(w, ab, s, dt) { if (!ab.ult || (ab.st.k = (ab.st.k || 0) - dt * w.mul.tempo * w.hands()) > 0) return; ab.st.k = .5; const p = w.p, l = w.near(p.x, p.y, s.r * w.reachNow()).slice(); if (!l.length) return; const U = w.useCut(w.aim(l[0])); twice(w, U, k => SK.thousandcuts.rain(w, ab, s, l.filter(f => !f.dead), 8, k, U.at)); }},

  // ═════════ DEVOUR
  openjaws: {cast(w, ab, s) { if (w.p.guards >= w.jawsMax()) return false; w.feed(ab.ult ? 2 : 1); w.act('guard', undefined, .4); }},
  giveitback: {cast(w, ab, s) {
    const p = w.p, f = w.nearest(s.r * .95); if (!f) return false; const a0 = w.aim(f), each = w.forkIs(ab, 'withinterest') ? 2 : 1, kept = ab.ult ? 3 * each : Math.min(3, w.meals - (ab.st.was || 0)) * each, stun = w.forkIs(ab, 'backatyou'); if (!w.cur?.copy) ab.st.was = w.meals;
    const go = a => { w.act('heavy', a, .45); w.fxd('heavy', p.x, p.y, {r: s.r, ang: a, arc: Math.min(TAU, s.arc), n: kept}); w.strike(cone(w, p.x, p.y, a, s.r, Math.min(TAU, s.arc)), s.dmg * (1 + .6 * kept), {src: ab.id, push: stun ? 380 : 120, stun: stun ? 1 : 0, stunBoss: 0}); w.strikeLamps(p.x, p.y, s.r * .8); };
    go(a0); if (ab.ult) w.later(.3, () => go(a0 + Math.PI));
  }},
  comecloser: {cast(w, ab, s) {
    const p = w.p, l = ab.ult ? w.foes.filter(f => !f.dead && w.inView(f)) : w.near(p.x, p.y, s.r).slice(); if (l.length < 2 && !l[0]?.boss) return false; w.act('beckon', undefined, .45); w.fxd('beckon', p.x, p.y, {r: ab.ult ? 460 : s.r});
    for (const f of l) { w.pull(f, p.x, p.y, .3, 62); if (w.forkIs(ab, 'stareddown') && !f.final) f.dimT = w.t + 3; } w.strike(l, s.dmg, {src: ab.id}); w.feed(1);
    const n = ab.ult ? 3 : w.forkIs(ab, 'springtrap') ? 1 : 0; for (let i = 0; i < n; i++) w.later(.5 + i * .4, () => w.biteAll(s.dmg * 2, 140 * w.mul.area, ab.id));
  }},
  wolftrap: {bite(w, ab) { const drag = w.forkIs(ab, 'dragdown'); return z => { w.fxd('snapshut', z.x, z.y, {r: z.r}); w.strike(w.near(z.x, z.y, z.r).slice(), z.dmg, {src: ab.id, from: z}); if (drag) for (const f of w.near(z.x, z.y, z.r * 1.7).slice()) w.pull(f, z.x, z.y, .3, 30); }; }, open(w, ab, s, c, life) { const clamp = w.forkIs(ab, 'clamped'); w.fxd('jawsopen', c.x, c.y, {r: s.r, t: .3}); const x = c.x, y = c.y; w.later(.3, () => { if (clamp) for (const f of w.near(x, y, s.r).slice()) f.stunT = Math.max(f.stunT, f.boss ? .3 : 1.5); w.zone({x, y, r: s.r, dmg: s.dmg, life, every: 1, k: 0, kind: 'jaws', tick: SK.wolftrap.bite(w, ab)}); }); }, cast(w, ab, s) {
    const p = w.p, copy = !!w.cur?.copy;
    if (ab.ult && !copy) { if (ab.st.jaws && !ab.st.jaws.gone) return false; ab.st.jaws = w.zone({x: p.x, y: p.y, r: s.r, dmg: s.dmg, life: 1e9, every: .5, k: .1, kind: 'jaws', ult: true, to: null, move: (z, dt) => { if (!z.to || z.t > z.to.till) z.to = {...(w.thickest(330, s.r) || p), till: z.t + 1}; const dx = z.to.x - z.x, dy = z.to.y - z.y, d = hyp(dx, dy) || 1, v = Math.min(d, 260 * w.fast * dt); z.x += dx / d * v; z.y += dy / d * v; z.r = ab.s.r; z.dmg = ab.s.dmg; }, tick: SK.wolftrap.bite(w, ab)}); return; }
    const at = []; for (let i = 0; i < s.n; i++) { const c = w.thickest(330, s.r, at); if (c) at.push(c); } if (!at.length) return false; w.act('toss', atan(at[0].y - p.y, at[0].x - p.x), .4);
    for (const c of at) SK.wolftrap.open(w, ab, s, c, s.life);
  }},

  cleanplate: {cast(w, ab, s) {
    const p = w.p, copy = !!w.cur?.copy, l = w.near(p.x, p.y, s.r).filter(f => !f.final).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp).slice(0, s.n); if (!l.length) return false; w.act('beckon', undefined, .3); let n = 0;
    for (const f of l) { w.strike([f], s.dmg, {src: ab.id, kw: 'devour', each: l.length > 2}); const eats = !f.boss && f.hp < f.maxHp * s.low / 100; if (!f.dead && eats) w.hit(f, f.hp + 1, {src: ab.id, kw: 'devour', cut: w.isCut({src: ab.id})}); if (f.dead && !f.boss) { n++; w.fxd('eaten', f.x, f.y, {to: p}); } }
    w.fxd('bite', p.x, p.y, {r: s.r * .6}); if (!n || copy) return; w.plate = Math.min(D.plateMost, w.plate + n * D.plate); if (w.forkIs(ab, 'stillchewing')) { ab.st.ate = (ab.st.ate || 0) + n; w.heal(ab.st.ate >> 1); ab.st.ate %= 2; } if (n >= 5 && w.forkIs(ab, 'eatinahurry')) w.hunger -= 3;
  }},

  // ═════════ RUSH
  loosethepack: {cast(w, ab, s) {
    if (ab.ult && !w.cur?.copy || !w.nearest(D.wolfRange)) return false; const big = w.forkIs(ab, 'alpha'), n = s.n + (w.rushing() ? 2 : 0); w.act('point', w.aim(w.nearest(D.wolfRange)), .3); w.pack(big ? Math.ceil(n / 2) : n, s.dmg * (big ? 3 : 1), ab.id, {big, more: w.forkIs(ab, 'tasteofblood')});
  }, step(w, ab, s, dt) { if (!ab.ult || (ab.st.k = (ab.st.k || 0) - dt * w.mul.tempo * w.hands()) > 0) return; const big = w.forkIs(ab, 'alpha'); ab.st.k = big ? .3 : .15; if (w.nearest(D.wolfRange)) w.pack(1, s.dmg * (big ? 3 : 1), ab.id, {big, more: w.forkIs(ab, 'tasteofblood')}); }},
  afterimage: {cast(w, ab, s) {
    const p = w.p, f = w.nearest(s.r * .95), list = w.abilities.filter(a => a !== ab && !a.silent && a.def.type !== 'cover'); if (!f) return false; w.act('drawB', w.aim(f), .3); w.fxd('arc', p.x, p.y, {r: s.r, ang: w.aim(f), arc: TAU, shade: true}); w.strike(w.near(p.x, p.y, s.r).slice(), s.dmg, {src: ab.id});
    let pick = []; const three = w.forkIs(ab, 'threeofyou'), n = Math.min(list.length, s.n + (three ? 2 : 0) + (w.rushing() ? 1 : 0)), share = s.share / 100 * (three ? .7 : 1); if (w.forkIs(ab, 'beststudent')) pick = list.sort((a, b) => b.rank - a.rank).slice(0, n); else while (pick.length < n) pick.push(list.splice((w.rnd() * list.length) | 0, 1)[0]);
    pick.forEach((a, i) => w.later(.3 + i * .2, () => w.useOnce(a, share, ab.id)));
  }},
  burningsteps: {cast(w, ab, s) {
    const p = w.p, st = ab.st; if (!w.cur?.copy) { if (st.x !== undefined && hyp(p.x - st.x, p.y - st.y) < 34 && w.t - (st.t || 0) < 3) return false; st.x = p.x; st.y = p.y; st.t = w.t; } const a = p.face + Math.PI, flare = w.forkIs(ab, 'lastflare'), slow = w.forkIs(ab, 'coldflame') ? .35 : 0, hot = () => ab.ult || w.rushing() ? 2 : 1;
    for (let i = 0; i < s.n; i++) { const o = (i - (s.n - 1) / 2) * s.r * 1.3; w.zone({x: p.x + Math.cos(a) * 22 - Math.sin(a) * o, y: p.y + Math.sin(a) * 22 + Math.cos(a) * o, r: s.r, life: s.life, every: .5, k: .1, kind: 'fire', cold: !!slow, ult: ab.ult, tick: z => { z.hot = hot() > 1; w.strike(w.near(z.x, z.y, z.r).filter(f => !(f.air > 0) && w.touch(f, 'fire', .3)), s.dmg * hot(), {src: ab.id, slow}); },
      end: z => { if (flare) { w.fxd('flare', z.x, z.y, {r: z.r * 1.3}); w.strike(w.near(z.x, z.y, z.r * 1.3).slice(), s.dmg * 3 * hot(), {src: ab.id}); } }}); }
  }},
};
Object.assign(SK, FEET);
// Never the Same Twice: was the last one that went off of another kind?
for (const id in SK) { const go = SK[id].cast; if (go) SK[id].cast = (w, ab, s) => { if (w.cur?.copy) return go(w, ab, s); const was = w.mixed[id], last = w.lastKind, turn = w.turn; w.turn = ab; w.kindNow(ab); const out = go(w, ab, s); if (out === false) { w.mixed[id] = was; w.lastKind = last; } else if (w.stops(ab)) w.used(ab); w.turn = turn; return out; }; }
