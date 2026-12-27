import {N, FIGHT, POWER} from '../data/nightveil.js';
import {otherKey} from '../data/unleashed.js';
import {AUG} from '../data/augments.js';
import {PER} from '../data/attrs.js';
import {NK2, installPool} from './nightpool.js';
// Nightveil's rules: Knives that are counted, Slashes that clear a crowd, Shadows that stand and cut, Marks that remember, Detonations that collect.
// world.js, combat.js and kit.js call in here only when Nightveil is the one playing, so nothing in this file can change a game with Talus.
//
// options of a hit, on top of the ones in combat.js:  cut  it is a Slash · wide  one that hit a crowd · shade  a Shadow did it, not you · echo  the extra hit of Crossfire Doctrine
// What stops it from running away, as the manifesto asks: a Shadow's Knife counts for a third, boons make one Shadow per half second, there is
// room for six at most and one more for a boon's (Unleashed forms count too), a foe can be Detonated once per 0.6 s, a blast is shared out once it reaches more than eight, and nothing chains past three deep.
const THROWS = new Set(['razorknife', 'batblade', 'flock', 'whatgoesup', 'upyoursleeve']), AREA = ['r', 'len', 'w', 'wide', 'far'];          // Knife power adds Knives to these · what Look Both Ways makes bigger
const TAU = Math.PI * 2, hyp = Math.hypot, atan = Math.atan2;

export function installNight(W) {
  const P = W.prototype; installPool(W);
  P.initNight = function () { this.initPool(); this.shades = []; this.lures = []; this.thrown = 0; this.boonAt = -9; this.hidT = 0; this.sharp = 0; this.sharpT = this.openT = this.standT = this.seenT = this.hotT = 0; this.nearN = this.markN = this.streak = this.lookT = 0; this.shadeAt = 1; this.stepT = 0; this.veilT = -9; this.veilId = 0; this.veiled = false; this.veilAt = {x: 0, y: 0}; this.ambushed = this.longer = 0; this.dealDeck(this.H.deck); };
  P.fxn = function (k, x, y, o) { if (this.view) this.fx.push({k, x, y, ...this.whose(), ...o}); };
  P.slashReach = function () { return this.mul.area * (this.res.slash >= 2 ? 1.25 : 1) * (this.aug.closework ? N.closeR : 1) * (1 + POWER.reach * (this.have.slash || 0)) * (this.veiled && this.aug.cutandrun ? 1.3 : 1) * (1 + this.carpet / 100); };
  // what the Boons that sell something for a power take away
  P.trades = function (m) { const A = this.aug; m.dmg *= N.raw; if (A.nothingelse) m.area *= N.thin; if (A.halfhere) m.speed *= N.heavy; if (A.obsession) m.tempo *= N.late; };
  const take = P.takeAugment; P.takeAugment = function (id, ...on) { if (id === 'bloodprice') { this.p.maxHp -= N.frail; this.p.hp = Math.min(this.p.hp, this.p.maxHp); } if (id === 'setup' || id === 'exitstrategy') for (const a of this.abilities) a.sawn ??= a.casts; return take.call(this, id, ...on); };          // from now on they count what goes off
  // ── how you are doing what your powers ask for (nightveil.js, ATTRS): looked at a few times a second
  P.look = function (dt) {
    const p = this.p, shut = this.veilT > this.t; let n = 0, close = false; if ((this.lookT -= dt) <= 0) {
      this.lookT = .15; for (const f of this.near(p.x, p.y, POWER.near)) { close = true; if ((f.x - p.x) ** 2 + (f.y - p.y) ** 2 < POWER.far ** 2) n++; } this.nearN = n; this.streak = close ? Math.min(1, this.streak + .15 / POWER.grow) : Math.max(0, this.streak - .15 / POWER.grow);
      let m = 0; if (this.keys.has('mark')) for (const f of this.foes) if (f.markT > 0 && !f.dead && this.inView(f)) m++; this.lookPool(); this.markN = this.aug.onename && this.named?.markT > 0 ? POWER.marks : m;
      let d = 1e9; for (const s of this.shades) if (!s.follow && !s.dash && !s.brief) d = Math.min(d, hyp(s.x - p.x, s.y - p.y)); this.shadeAt = POWER.by + (1 - POWER.by) * Math.min(1, Math.max(0, (d - 50) / (POWER.apart - 50)));
    }
    if (this.veiled && !shut) { this.veiled = false; for (const a of this.abilities) if (!a.silent) if (NK[a.id].unveil) this.as(a, () => NK[a.id].unveil(this, a, a.s)); this.tieVeil(); this.fxn('unveil', p.x, p.y, {}); }          // tieVeil last: it can start the next Veil, and Last Breath counts the Ambushes of this one
  };
  // a foe got through: what it costs besides health
  P.nightWound = function (f) { this.poolWound(f); this.streak *= 1 - POWER.hurt; if (this.keys.has('shadow') && !this.aug.onlyone) { const s = this.shades.find(s => !s.free && !s.follow); if (s) this.dropShade(s); } if (this.aug.behindyou) { this.fire('behindyou'); for (let i = 0; i < N.behind; i++) { const a = i * TAU / N.behind + this.p.face; this.flicker(this.p.x + Math.cos(a) * 46, this.p.y + Math.sin(a) * 46, 2); } } };
  P.stride = function () { return (this.veiled && this.res.veil >= 3 ? N.veilFast : 1) * (this.knack.softsteps && this.t - this.veilT < 2 ? 1 + this.knack.softsteps / 100 : 1); };

  // ── Veil. While it lasts foes go to where you vanished, and your first hit on each is an Ambush. bare: exactly this long, whatever makes Veils longer
  P.vanish = function (life, bare) {
    if (this.aug.waitforit && !this.calm) life *= .5;
    const p = this.host || this.p, A = this.aug, fresh = !(this.veilT > this.t), till = this.t + Math.min(N.veilMost, bare ? life : life + (this.have.veil || 0) * POWER.stay + (this.res.veil >= 2 ? N.veilMore : 0) + (A.unseen ? N.veilMore : 0)); this.veilT = Math.max(this.veilT, till); if (!fresh) return;
    this.veiled = true; this.veilId++; this.ambushed = this.longer = 0; this.veilAt = {x: p.x, y: p.y}; this.made.veil++; if (A.unseen) p.inv = Math.max(p.inv, .5); this.fxn('veil', p.x, p.y, {});
    if (A.fromthedark) { this.sharp = Math.max(this.sharp, N.fromDark); this.fire('fromthedark'); } if (A.takemyplace && this.shade({x: p.x, y: p.y, dmg: this.boonDmg('shadow') * N.shadeShare * 1.4, src: this.H.first, by: 'boon', lure: true})) this.fire('takemyplace'); this.hidden();
  };
  // is this hit an Ambush? What it is worth then
  P.ambush = function (f, dmg, o) {
    const fell = f.fell; if (!this.veiled && !fell || !o.src || o.kw || o.shade || o.echo) return dmg; const A = this.aug; f.fell = false; if (fell || f.veilN !== this.veilId) { f.veilN = this.veilId; f.veilHits = 0; } if (f.veilHits >= (A.cutandrun && o.cut ? (this.fire('cutandrun'), 2) : 1)) return dmg; f.veilHits++;
    if (f.veilHits === 1) this.ambushed++; this.paid.veil++; dmg *= (A.coldopen ? N.veilMulCold : N.veilMul) * (1 + (this.have.veil || 0) * POWER.ambush) * (1 + (this.knack.surprise || 0) / 100); if (this.ambushed === 1 && f.veilHits === 1 && !fell) dmg *= 1 + (this.knack.firstinline || 0) / 100; if (f.veilHits === 1) this.ambushedOne(f, o.src); this.fxn('ambush', f.x, f.y - f.z, {r: f.r}); if (A.neversawit) { this.fire('neversawit'); this.addMark(f, dmg, {src: o.src, holds: true}); }
    if (A.bothsides && f.veilHits === 1 && this.ambushed <= N.sides) { this.fire('bothsides'); const a = atan(f.y - this.p.y, f.x - this.p.x); this.flicker(f.x + Math.cos(a) * 34, f.y + Math.sin(a) * 34, 3); } this.ambAt = f; return dmg;
  };
  // the damage of what a Boon makes by itself: a Knife of yours before your powers, grown by the one it belongs to
  P.boonDmg = function (id) { const a = this.abilities.find(a => a.id === this.H.first); return (a ? a.s.dmg / a.grown : 13) * (1 + this.attr(id) / PER); };
  // Mark power: how hard a Mark and a Detonation pay out, and how far a Detonation reaches
  P.markPay = function () { return .55 + this.attr('mark') / 90; };
  P.markReach = function () { return 1 + POWER.blast * (this.have.mark || 0); };
  // what the Boons that only add a number come to. Counted once, whenever the build changes
  const recount = P.recount;
  P.recount = function () {
    recount.call(this); if (!this.night) return; const A = this.aug, has = t => this.abilities.some(a => a.def.type === t); this.kindOf = Object.fromEntries(this.abilities.map(a => [a.id, a.def.type])); const more = Math.floor((this.have.knife || 0) / POWER.perKnife); if (more) for (const a of this.abilities) if (THROWS.has(a.id)) a.s.n += more; const K = this.knack; if (K.lookbothways) for (const a of this.abilities) if (a.def.type === 'trap') for (const k of AREA) if (a.s[k]) a.s[k] *= 1 + K.lookbothways / 100;
    if (K.tailored) { const a = this.favorite(); if (a) { const k = 1 + K.tailored / 100 * this.augs.filter(id => AUG[id].keys.includes(a.def.home)).length; for (const x of ['dmg', 'boost']) if (a.s[x]) a.s[x] *= k; } }
    this.harder = (A.unhooded ? N.bare : 1) * (A.manyfaces ? 1 + N.faces * this.keys.size : 1) * (A.allangles && has('blade') && has('trap') && has('cover') ? N.angles : 1);
  };
  // would this Boon do anything in this build? (offers.js asks)
  const BLOWS = ['blackout', 'hollowcloak', 'grapple', 'wireddoor', 'chainletter'], OFF = ['fuse', 'massgrave', 'hollowreckoning', 'countdown', 'pinpulled'];
  P.nightWorks = function (a) {
    const A = this.aug, any = f => this.abilities.some(f), of = t => any(b => b.def.type === t); if (FIGHT[a.id] && A[FIGHT[a.id]]) return false; if (a.keys.includes('detonate') && !this.keys.has('mark')) return false;
    if (a.own) return any(b => b.id === a.own && !b.silent); if ((a.id === 'alibi' || a.id === 'doublelife') && !any(b => b.def.type === 'blade' && b.id !== this.H.first)) return false;
    if (['pyre', 'chainreaction', 'shellshock', 'patience', 'flinch', 'hairtrigger', 'lightsgoout', 'bodydouble', 'smallprint', 'reopened'].includes(a.id)) return OFF.some(id => A[id]) || any(b => BLOWS.includes(b.id) || b.id === 'deathmark' && b.fork !== 'a' || b.ult && b.id === 'bladehalo');          // with Grudge, Death Mark never Detonates anything
    if (a.id === 'thelongdark') return !A.onlyone; return !a.types || a.types.every(of);
  };

  // ── what a hit means here
  // nothing left of it: somebody else took it
  P.nightHurt = function (dmg, f) {
    const A = this.aug; if (f?.markT > 0 && this.markedBy('badfeeling', f) && this.has('getout')) dmg *= .7; if (this.has('learnedthepattern')) { const a = this.abilities.find(a => a.id === 'sameplacetwice'); if (a?.st.top && a.st.f === f) dmg *= .5; } if (A.standin && !this.p.guards && this.t >= this.standT) { const s = this.shades.find(s => !s.free && !s.follow); if (s) { this.standT = this.t + N.standGap; this.fire('standin'); this.p.inv = Math.max(this.p.inv, .8); this.fxn('cloak', s.x, s.y, {r: 60, shade: true}); this.dropShade(s); return 0; } }
    if (f?.dimT > this.t || A.heavyconscience && f?.markT > 0) dmg *= .5; if (A.nothingbutnight) dmg *= N.bitter; if (this.keys.has('slash')) dmg *= 1 - POWER.tough * this.streak; return A.unhooded ? dmg * N.bareHurt : dmg;
  };
  // what a Mark pays out and a Detonation is made of damage that was counted before, so the Boons that make everything harder leave those two alone
  P.nightIn = function (f, dmg, o) {
    const A = this.aug; this.ambAt = null; if (o.wide) dmg *= A.crowdwork ? N.crowd : N.wideMul; if (o.kw === 'mark' || o.kw === 'detonate' || o.echo) return dmg; dmg = this.poolIn(f, this.ambush(f, dmg * this.harder, o), o);
    if ((!o.kw || o.src === 'alltogether' && o.kw === 'shadow') && this.kindOf[o.src] === 'blade') {          // All Together Now is an Attack that only its Shadows carry out
      if (A.openingmove && f.hp >= f.maxHp) { dmg *= N.opening; this.fire('openingmove'); } if (this.hotT > this.t) dmg *= N.hot; }
    return dmg;
  };
  P.nightOut = function (f, real, o) {
    if (o.src && !o.echo) this.tieHitNight(f, o);
    if (o.src && !o.kw && !o.shade) f.meAt = this.t;
    if (f.markT > 0 && o.kw !== 'mark' && o.kw !== 'detonate' && !o.echo) { const n = real * (o.cut && this.aug.openwound ? (this.fire('openwound'), 1) : this.markShare()) * f.markK * this.storeMul(f, o); f.markDmg = Math.min(this.markCap(f), f.markDmg + n); this.shareMark(f, n); }
    if (this.aug.onename && this.named && f !== this.named && this.named.markT > 0 && o.kw !== 'mark' && o.kw !== 'detonate' && !o.echo && (f.x - this.named.x) ** 2 + (f.y - this.named.y) ** 2 < N.nameR ** 2) this.named.markDmg = Math.min(this.markCap(this.named), this.named.markDmg + real * .6);
    if (this.aug.crossfire && !o.echo && o.src && o.kw !== 'mark' && o.kw !== 'detonate' && !f.dead) {
      const c = f.cross || (f.cross = {me: -9, sh: -9, a: 0, b: 0, at: -9}); if (o.shade) { c.sh = this.t; c.b = real; } else { c.me = this.t; c.a = real; }
      if (this.t - c.me < N.crossfire && this.t - c.sh < N.crossfire && this.t - c.at > N.crossGap) { c.at = this.t; const d = Math.max(c.a, c.b); c.me = c.sh = -9; this.fire('crossfire'); this.fxn('cross', f.x, f.y, {r: f.r}); if (f.hp > 0) this.hit(f, d, {src: o.src, kw: 'shadow', echo: true}); }
    }
  };
  P.nightKill = function (f, o, gen) {
    this.tieSlain(f, o);
    if (f.boss) this.bossesDown++; if (this.aug.quietwork && this.ambAt === f && this.calmed < 6) { this.calmed++; this.heal(1); this.fire('quietwork'); }
    if (this.veiled && this.longer < N.runMost && this.has('coldtrail')) { this.longer += N.runFor; this.veilT += N.runFor; } for (const z of this.zones) if (z.kind === 'dark' && z.spreads && z.r < z.r0 * 2 && (f.x - z.x) ** 2 + (f.y - z.y) ** 2 < z.r * z.r) z.r *= 1.03;
    if (!(f.markT > 0)) return; f.mourned = true; this.deadMark(f); const held = f.markDmg, src = f.markSrc, A = this.aug;
    if (o.kw === 'detonate') this.twoMore(f, gen);
    if (A.massgrave && gen <= N.genMax && this.graves()) { this.fire('massgrave'); this.detonate(f, gen - 1, N.grave, {dead: true}); return; }
    this.jump(f, held, f.markT, src); f.markT = 0; if (held < 1 || gen > N.genMax) return; if (this.callName(f, held, src, gen)) return;
    // it died with the Mark still on: the nearest foe takes what was in it
    const q = this.nearestTo(f.x, f.y, N.passOn, q => q !== f && !q.dead); if (!q) return; this.paid.mark++; this.fxArc(f, q, 'mark'); this.later(.07, () => { if (!q.dead) this.hit(q, held * this.markPay(), {src, kw: 'mark', gen: gen + 1}); });
  };
  // Mass Grave has a limit a second, or a packed street that keeps filling up never stops blowing itself up. Past it a Mark passes on as usual
  P.graves = function () { if (!(this.t - this.graveT < 1)) { this.graveT = this.t; this.graveN = 0; } return ++this.graveN <= N.graveRate; };
  // Word Gets Round: the Mark itself goes on to somebody without one
  P.jump = function (f, held, left, src) { if (!(this.has('wordgetsround') || this.markedBy('badfeeling', f) && this.has('itfollowsthem')) || !(left > .3)) return; const q = this.nearestTo(f.x, f.y, 280, q => q !== f && !q.dead && !(q.markT > 0)); if (!q) return; this.addMark(q, held * .5, {src, holds: true}); if (!(q.markT > 0)) return; q.markT = left; this.fxArc(f, q, 'mark'); };

  // ── Slash: every cut goes through here, yours and theirs
  // o.tip: the foes among them that take half as much again (Long Reach)
  P.cut = function (list, dmg0, o) {
    const A = this.aug, opt = {...o, cut: !o.shade || this.keys.has('slash')}; list = list.slice(); let dmg = dmg0, n = 0, killed = 0; const alone = opt0(list); this.made.slash++; if (A.closework) dmg *= N.close;
    if (opt.cut && list.filter(f => !f.dead).length >= N.wideAt) { opt.wide = true; this.paid.slash++; if (A.samefootwork) this.wideCut(dmg / (A.closework ? N.close : 1), o); if (A.crowdwork) this.fire('crowdwork'); if (A.followthrough && this.t >= this.sharpT) { this.sharpT = this.t + N.sharpGap; this.sharp = Math.max(this.sharp, N.sharp); this.fire('followthrough'); } }
    for (const f of list) {
      if (f.dead) continue; n++; const d = o.tip?.has(f) ? dmg * 1.5 : dmg;
      if (A.fuse && f.markT > 0 && this.t - f.markAt > .3 && this.detonate(f, 0)) this.fire('fuse'); if (f.dead) continue;
      if (A.cutdeep && this.touch(f, 'cutdeep', N.cutGap)) { this.fire('cutdeep'); this.addMark(f, d, o); }          // the Mark goes on first, so whoever the cut kills died Marked
      this.hit(f, opt.cut ? d * this.cutMul(f, alone) : d, opt); if (f.dead) killed++; else if (opt.wide && A.crowdwork) this.push(f, this.aim(f), 200); if (opt.cut) this.afterCut(f, opt);
    }
    if (A.andagain && opt.cut && killed >= 3 && !o.again) { const left = list.filter(f => !f.dead); if (left.length) { this.fire('andagain'); this.later(.16, () => { for (const f of left) if (!f.dead) this.fxn('nick', f.x, f.y - f.z, {ang: this.rnd() * TAU}); this.cut(left, dmg / (A.closework ? N.close : 1), {...o, again: true}); }); } }
    return n;
  };

  // ── Mark
  P.markShare = function () { return (this.res.mark >= 2 ? .35 : N.markShare) + (this.aug.markedmemory ? N.memory : 0) + (this.knack.goodmemory || 0) / 100; };
  P.markCap = function (f) { return (f.maxHp * (f.boss || f.final ? N.markCapBoss : N.markCap) + 20) * (this.aug.onename && f === this.named && !f.boss && !f.final ? N.nameCap : 1); };          // One Name: that one Mark holds what the others would have
  // o.holds: the Mark takes all of dmg instead of half (Death Mark and Grapple Line put their whole blow in it). A Mark that is there already gets more in it, and its 4 seconds back,
  // but it never lives longer than 8, or Cut Deep would keep it from ever paying. The one that Death Mark will Detonate keeps its own time
  P.markedBy = function (id, f) { return this.tagged[id].has(f); };          // also when another ability has Marked it again since
  P.addMark = function (f, dmg, o = {}) {
    if (f.dead) return false; if (this.aug.onename && f !== this.named) { const q = this.named; if (q && !q.dead && q.markT > 0) q.markDmg = Math.min(this.markCap(q), q.markDmg + dmg * (o.holds ? 1 : N.markSeed)); if (dmg > 0) this.hit(f, dmg * (o.holds ? 1 : N.markSeed) * (o.store || 1) * this.markPay(), {src: o.src, kw: 'mark'}); return false; } const fresh = !(f.markT > 0);
    if (fresh) { for (const k in this.tagged) this.tagged[k].delete(f); f.markT = N.markTime; f.markDet = false; f.markDmg = o.holds ? 0 : N.markFlat * this.mul.dmg; f.markK = 1; f.markAt = this.t; f.markHold = false; f.markSrc = o.src || null; this.made.mark++; if (this.aug.markedmemory) this.fire('markedmemory'); this.fxn('mark', f.x, f.y, {r: f.r}); }
    else if (!f.markDet) f.markT = Math.max(f.markT, Math.min(N.markTime, f.markAt + N.markLong - this.t));
    f.markK = Math.max(f.markK, o.store || 1); f.markDmg = Math.min(this.markCap(f), f.markDmg + dmg * (o.holds ? 1 : N.markSeed) * f.markK * (this.aug.secondopinion && f === this.top ? 2 : 1)); if (o.src) { f.markSrc = o.src; this.tagged[o.src]?.add(f); } return fresh;
  };
  P.stepMark = function (f, dt) {
    const A = this.aug; if (A.interest) f.markDmg = Math.min(this.markCap(f), f.markDmg * (1 + N.interest * dt)); if (A.heavyconscience && !f.final) { f.slow = Math.min(f.slow, f.boss ? .85 : N.slow); f.slowT = Math.max(f.slowT, .2); }
    if (f.markHold || A.openaccount && !f.markDet) return; f.markT -= dt; if (f.markT > 0) return; if (A.countdown && !f.markDet) { f.markT = .01; if (this.detonate(f, 0, .5)) { this.fire('countdown'); this.receipt(); return; } } if (f.markDet) { f.markT = .01; if (this.detonate(f, 0)) return; }
    const d = f.markDmg * this.markPay(); f.markT = 0; f.markDmg = 0; this.paid.mark++; this.receipt(); this.fxn('markend', f.x, f.y - f.z, {r: f.r}); this.callName(f, d / this.markPay(), f.markSrc); this.payMark(f, d, f.markSrc);
  };
  // a Mark ends and deals what is in it. A foe that this kills died Marked
  P.payMark = function (f, d, src) { f.mourned = false; this.hit(f, d, {src, kw: 'mark'}); if (f.dead && !f.below && !f.mourned) this.deadMark(f); };          // below: only down the Trapdoor
  // One Name: what is stored in that one Mark, everybody around it takes too, whichever way the Mark ends.
  P.callName = function (f, held, src, gen = 0) {
    if (!this.aug.onename || f !== this.named || held < 1) return false; const l = this.near(f.x, f.y, N.nameR).filter(q => q !== f && !q.dead); if (!l.length) return false; this.fire('onename'); this.paid.mark++;
    l.slice(0, 24).forEach((q, i) => { if (i < 10) this.fxArc(f, q, 'mark'); this.later(.05 + i * .012, () => { if (!q.dead) this.hit(q, held * this.markPay(), {src, kw: 'mark', gen: gen + 1}); }); }); return true;
  };

  // ── Detonate
  // one blast. main: the foe it came out of, who takes all of it; everyone else shares it once there are more than eight
  P.blast = function (x, y, dmg, r, o) {
    const list = this.near(x, y, r).slice(), thin = Math.min(1, N.packed / list.length); this.fxn('det', x, y, {r, gen: o.gen - 1, small: o.small});
    for (const q of list) if (!q.dead) { q.detHit = this.t; this.hit(q, q === o.main ? dmg : dmg * N.detSplash * thin * this.soaked(q), {src: o.src, kw: 'detonate', gen: o.gen}); if (q.dead) this.longerBy(q); if (this.aug.shellshock && !q.dead && !q.boss && !q.final && this.touch(q, 'shell', N.shellGap)) { q.stunT = Math.max(q.stunT, N.shell); this.fire('shellshock'); } } this.strikeLamps(x, y, r * .7);
  };
  // a foe in the middle of many blasts at once: each one after the first within a second does less to it. Without this, Marks on a whole street that all go off together multiply each other
  P.soaked = function (f) { if (!(f.blastT > this.t)) { f.blastT = this.t + 1; f.blastN = 0; } return 1 / (1 + N.soak * f.blastN++); };
  P.detonate = function (f, gen = 0, mul = 1, o = {}) {          // o.by: the ability that did it, if it is to count as its damage and not as that of whoever put the Mark there
    if (!(f.markT > 0) || (!o.dead && f.detAt > this.t)) return false;
    const A = this.aug, x = f.x, y = f.y, src = o.by || f.markSrc, held = f.markDmg, left = f.markT, old = A.patience ? 1 + N.patience * Math.min(N.patienceMax, this.t - (f.markAt || this.t)) : 1, dmg = (held * N.detMul + N.detFlat * this.mul.dmg) * mul * old * this.markPay(), r = N.detR * this.markReach() * this.mul.area * (this.res.detonate >= 2 ? 1.3 : 1) * (A.pyre ? 1.3 : 1) * (1 + (this.knack.widerblast || 0) / 100);
    f.detAt = this.t + N.detGap; if (o.keep) f.markT = Math.max(f.markT, 1.5); else { f.markT = 0; f.markDmg = 0; f.markHold = false; } this.paid.detonate++; this.made.detonate++; this.callName(f, held, src, gen);
    if (old > 1.2) this.fire('patience'); if (A.flinch) for (const s of this.shades) if (!s.dash && !(s.jumpT > this.t) && (s.x - x) ** 2 + (s.y - y) ** 2 < 170 ** 2) { s.jumpT = this.t + 1; this.fire('flinch'); this.later(.1, () => { if (this.shades.includes(s)) this.shadeCut(s); }); }
    const was = !f.dead; if (was) f.mourned = false; this.blast(x, y, dmg, r, {main: f, src, gen: gen + 1}); this.wentUp(f, x, y, src, gen);
    if (f.dead && !f.below && !o.keep && !(was && f.mourned)) { if (was) { this.twoMore(f, gen + 1); this.deadMark(f); } this.jump(f, held, left, src); }          // the Mark that killed it was its own. With o.keep it is still on, or it got another in the middle of the blast (mourned): then nightKill has seen to all this
    if (A.pyre) this.pyre(x, y, r * .62, dmg, src); return true;
  };
  // Chain Reaction: the two nearest Marks go too, at half strength. It lives off Marks, so it blooms in a crowd that was prepared and fizzles in one that was not
  P.twoMore = function (f, gen) {
    if (!this.aug.chainreaction || gen >= N.genMax) return; const near = this.near(f.x, f.y, 260).filter(q => q !== f && !q.dead && q.markT > 0).sort((a, b) => (a.x - f.x) ** 2 + (a.y - f.y) ** 2 - (b.x - f.x) ** 2 - (b.y - f.y) ** 2).slice(0, 2); if (!near.length) return; this.fire('chainreaction');
    near.forEach((q, i) => { this.fxArc(f, q, 'detonate'); this.later(.09 + i * .06, () => { if (!q.dead) this.detonate(q, gen, .5); }); });
  };
  P.pyre = function (x, y, r, dmg, src) {
    let old = null, n = 0; for (const z of this.zones) if (z.kind === 'pyre' && !z.gone) { n++; if (!old || z.t > old.t) old = z; if ((z.x - x) ** 2 + (z.y - y) ** 2 < (r * .6) ** 2) { z.t = 0; z.dmg = Math.max(z.dmg, dmg); return; } } if (n >= N.pyres && old) old.gone = true;          // burning on the same spot starts over, it does not add up
    this.fire('pyre'); this.zone({x, y, r, dmg, life: 2, every: .5, k: .2, kind: 'pyre', tick: z => { const l = this.near(z.x, z.y, z.r).slice(), thin = Math.min(1, N.packed / l.length); for (const q of l) if (this.touch(q, 'pyre', .4)) this.hit(q, z.dmg * .1 * thin, {src, kw: 'detonate', gen: 2}); }});          // gen 2: whoever burns to death with a Mark on still goes off or passes it on, once
  };

  // ── Shadow
  P.shadeCap = function () { return this.aug.onlyone ? 1 : Math.min(N.shadeMax, N.shadeCap + (this.res.shadow >= 2 ? 1 : 0) + Math.floor((this.have.shadow || 0) / POWER.perShadow) + (this.aug.legion ? 2 : 0)); };
  // o: x, y, dmg (of one of its cuts), src · life, by 'boon' (it never pushes out one that an ability left), free (does not need room), throws {dmg, rate, n, fan, pierce}, lure, follow, ang, onGo, hail (it attacks at once, this many times as hard)
  P.shade = function (o) {
    if (o.by === 'boon' && this.t < this.boonAt) return null;
    if (this.aug.legion && o.by !== 'boon' && !o.free && !o.twin) { this.fire('legion'); const a = (o.ang ?? this.p.face) + Math.PI / 2; this.shade({...o, x: o.x + Math.cos(a) * 46, y: o.y + Math.sin(a) * 46, twin: true}); }
    // a full street: the oldest goes. One from a boon never pushes out one from an ability, but there is always one place more for it
    if (!o.free) { const l = this.shades.filter(s => !s.free), b = l.filter(s => s.by === 'boon'), cap = this.shadeCap(), full = l.length >= cap, old = o.by === 'boon' ? full && b[0] : l.length - b.length >= cap ? l.find(s => s.by !== 'boon') : full && b.length > 1 && b[0]; if (old) this.dropShade(old, true); }
    if (o.by === 'boon') this.boonAt = this.t + N.shadeGapAll; if (this.aug.onlyone && !o.free && o.by !== 'boon') o = {...o, dmg: o.dmg * N.lone, life: 1e9, lone: true};
    const s = {id: ++this.ids, t: 0, k: this.res.shadow >= 3 ? .06 : .5, kk: .25, pk: .5 + (this.shades.length % 3) * .3, r: N.shadeR, ang: this.p.face, face: this.p.look || this.p.side, hitT: -9, ...o, life: (o.life || N.shadeLife) + ((this.aug.thelongdark ? 3 : 0) + (this.knack.longerleash || 0)) * (o.follow || o.brief ? 0 : 1)};
    this.shades.push(s); while (!s.brief && this.shades.filter(q => !q.brief).length > N.shadeMax + 1) { const q = this.shades.find(q => !q.follow && !q.brief && q !== s); if (!q) break; this.dropShade(q, true); }          // the end of it, whatever left them
    if (s.hail) { s.k = N.shadeRate; this.later(.05, () => { if (this.shades.includes(s)) this.shadeCut(s, s.hail); }); } this.made.shadow++; this.paid.shadow++; if (s.lure) this.lures.push(s); this.fxn('shade', s.x, s.y, {id: s.id}); return s;
  };
  // a Shadow that steps in, cuts once and is gone. It takes no place among the ones you may have, and being near it costs you nothing
  P.flicker = function (x, y, k) {
    const s = this.shade({x, y, dmg: this.boonDmg('shadow') * N.shadeShare * k, src: this.H.first, free: true, brief: true, k: 9, life: .5}); this.later(.1, () => { if (this.shades.includes(s)) this.shadeCut(s); }); return s;
  };
  P.dropShade = function (s, cut) {
    const i = this.shades.indexOf(s); if (i < 0) return; this.shades.splice(i, 1); if (s.lure) this.lures.splice(this.lures.indexOf(s), 1); this.fxn('shadego', s.x, s.y, {}); this.shadeGone(s);
    if (this.aug.hollowreckoning) { let n = 0; for (const f of this.near(s.x, s.y, 135 * this.mul.area).filter(q => q.markT > 0).slice(0, 12)) if (!f.dead && this.detonate(f, 1)) n++; if (n) this.fire('hollowreckoning'); } s.onGo?.(s);
  };
  P.shadeCut = function (s, mul = 1) {
    const A = this.aug, r = s.r * this.slashReach() * (A.afterimageedge ? 1.3 : 1) * this.aged(s, .05), go = second => { const l = this.near(s.x, s.y, r).slice(); if (!l.length) return; const f = l[0]; s.ang = atan(f.y - s.y, f.x - s.x); s.hitT = this.t; s.act = 'cut'; this.fxn('cut', s.x, s.y, {r, ang: s.ang, arc: 3.6, shade: true, back: second}); this.cut(l, s.dmg * mul * this.aged(s, .12), {src: s.src, shade: true, kw: 'shadow'}); };
    go(false); if (A.afterimageedge) { this.fire('afterimageedge'); this.later(.16, () => go(true)); }
  };
  P.stepNight = function (dt) {
    const p = this.p, A = this.aug, quick = A.whichone && this.veiled && this.shades.length, fast = this.mul.tempo * (quick ? 2 : 1); this.look(dt); this.stepPool(dt); if (quick && !(this.whichT > this.t)) { this.whichT = this.t + 1; this.fire('whichone'); }
    if (A.footsteps && p.moving && (this.stepT += dt) >= N.stepGap) { this.stepT = 0; this.fire('footsteps'); this.flicker(p.x - Math.cos(p.face) * 40, p.y - Math.sin(p.face) * 40, 3); }
    if (A.setup || A.exitstrategy) for (const a of this.abilities) { if (a.casts === (a.sawn || 0)) continue; a.sawn = a.casts; if (A.setup && a.def.type === 'trap') { this.hotT = this.t + N.hotFor; this.fire('setup'); } if (A.exitstrategy && a.def.type === 'cover') { this.fire('exitstrategy'); for (const b of this.abilities) if (b !== a && b.def.type !== 'cover') b.cd -= N.sooner; } }
    for (const s of this.shades.slice()) {
      s.t += dt; if (s.t >= s.life) { this.dropShade(s); continue; }
      if (s.follow) { const a = p.face + Math.PI + s.follow, x = p.x + Math.cos(a) * 46, y = p.y + Math.sin(a) * 46, k = 1 - Math.exp(-7 * dt); s.x += (x - s.x) * k; s.y += (y - s.y) * k; s.face = p.look || p.side; }
      if (s.dash) { const d = s.dash; d.t -= dt; s.x += d.vx * dt; s.y += d.vy * dt; for (const f of this.near(s.x, s.y, d.w * .5).slice()) if (this.touch(f, 'dash' + s.id + (d.n || ''), 9)) this.cut([f], d.dmg * this.shadeMul(s), {src: s.src, shade: true, kw: 'shadow'}); if (d.t <= 0) s.dash = null; continue; }
      if (this.aug.restless && !s.follow) { if ((s.wk = (s.wk ?? 0) - dt) <= 0) { s.wk = .3; s.to = this.nearestTo(s.x, s.y, 320); } const q = s.to; if (q && !q.dead) { const dx = q.x - s.x, dy = q.y - s.y, d = hyp(dx, dy) || 1; if (d > 34) { s.x += dx / d * N.walk * this.fast * dt; s.y += dy / d * N.walk * this.fast * dt; } } }
      if ((s.k -= dt * fast) <= 0) { if (this.near(s.x, s.y, s.r * this.slashReach() * .9).length) { this.shadeCut(s); s.k = N.shadeRate; } else s.k = .1; }
      if (s.throws && (s.kk -= dt * fast) <= 0) { const T = s.throws, big = A.onebigknife && T.n > 1, n = big ? 1 : T.n, f = A.sameenemy && this.nearestTo(s.x, s.y, 400, q => q.markT > 0) || this.nearestTo(s.x, s.y, 400); if (!f) s.kk = .12; else { s.kk = T.rate; const a = atan(f.y - s.y, f.x - s.x); s.ang = a; s.hitT = this.t; s.act = 'throw'; for (let i = 0; i < n; i++) this.knife({x: s.x, y: s.y, ang: a + (i - (n - 1) / 2) * .24, dmg: T.dmg * (big ? T.n : 1) * this.shadeMul(s), src: s.src, pierce: T.pierce, shade: true}); } }
      if (this.aug.pressganged && (s.pk -= dt * fast) <= 0) { const f = A.sameenemy && this.nearestTo(s.x, s.y, 360, q => q.markT > 0) || this.nearestTo(s.x, s.y, 360); if (!f) s.pk = .15; else { s.pk = 1; this.fire('pressganged'); s.hitT = this.t; s.act = 'throw'; s.ang = atan(f.y - s.y, f.x - s.x); this.knife({x: s.x, y: s.y, ang: s.ang, dmg: this.boonDmg('shadow') * .5 * this.shadeMul(s), src: s.src, pierce: 2, shade: true}); } }
    }
  };
  P.nearestTo = function (x, y, r, ok) { let best = null, bd = 1e12; for (const f of this.near(x, y, r)) { if (ok && !ok(f)) continue; const d = (f.x - x) ** 2 + (f.y - y) ** 2 - f.r * f.r; if (d < bd) { bd = d; best = f; } } return best; };
  // a Decoy: foes that stand nearer to it than to you go for it. While Vanish lasts everyone does, near or not
  P.lureFor = function (f, d) { if (f.boss || f.final) return null; if (this.veiled) return this.veilAt; let best = null, bd = (this.hidT > this.t ? Infinity : Math.min(d * 1.35, 230)) ** 2; for (const s of this.lures) { const q = (s.x - f.x) ** 2 + (s.y - f.y) ** 2; if (q < bd) { bd = q; best = s; } } if (best) f.baitT = this.t + .2; return best; };

  // ── Knife. Every one thrown is counted; the 6th is keen
  P.knifeDmg = function () { return this.sOf('razorknife').dmg; };
  P.keenAt = function () { const r = this.abilities.find(a => a.id === 'razorknife'); return r?.ult && otherKey(r.id, r.with) === 'mark' ? 3 : this.res.knife >= 2 ? 5 : N.keen; };
  // A Knife that a Boon or Full Sleeve makes keen is still one of the six
  P.count = function (shade, keen) { let on = !!keen; this.thrown += shade ? N.shadeKnife : 1; if (this.thrown > this.keenAt() - .001) { this.thrown = Math.max(0, this.thrown - this.keenAt()); on = true; } if (this.sharp > 0 && !shade && !keen) { this.sharp--; on = true; } if (on) this.paid.knife++; return on; };
  P.keenHit = function (f, h, x, y) {          // what a keen Knife does: x, y is where the first foe was
    if (!h.struck) { h.struck = true; if (this.aug.conjurersedge) { const a = atan(h.vy || 0, h.vx || 0), s = this.shade({x: x - Math.cos(a) * 30, y: y - Math.sin(a) * 30, dmg: this.boonDmg('shadow') * N.shadeShare * 1.4, src: h.src, by: 'boon', ang: a}); if (s) this.fire('conjurersedge'); } }
    if (this.aug.pinpulled && f.markT > 0 && this.detonate(f, 0)) this.fire('pinpulled');
    if (this.aug.openedup && !h.opened && this.t >= this.openT) { h.opened = true; this.openT = this.t + N.openGap; this.fire('openedup'); const r = N.openR * this.slashReach(); this.fxn('cut', x, y, {r, ang: atan(h.vy || 0, h.vx || 0), arc: TAU}); this.cut(this.near(x, y, r).slice(), h.dmg * N.open, {src: h.src}); }
    if (f.dead) return; if (this.aug.brandingthrow) { this.fire('brandingthrow'); this.addMark(f, h.dmg, {src: h.src}); }
  };
  P.keenMul = function () { return (this.aug.honed ? N.honed : N.keenMul) * (1 + (this.knack.whetstone || 0) / 100); };
  P.goodArm = function () { if (this.aug.goodarm && !this.sharp) { this.sharp = 1; this.fire('goodarm'); } };
  // o: x, y, ang, dmg, src, pierce · det (it Detonates whoever is Marked) · speed, range, r, kind, shade, kid (a splinter: not counted, not copied), grow (+share per foe passed), seek, hits, after
  P.knife = function (o) {
    const A = this.aug, stop = A.deadstop, huge = A.onebigknife && !o.kid, ghost = A.nowarning && this.veiled && !o.stuck, keen = !o.kid && this.count(o.shade, o.keen), range = (o.range || 400) * (1 + (this.knack.deepsleeves || 0) / 100), dmg = o.dmg * (keen ? this.keenMul() : 1) * (stop ? N.stop : 1), speed = o.speed || 430; this.made.knife++; if (ghost) this.fire('nowarning'); const x0 = o.x, y0 = o.y;
    const s = this.shoot({x: o.x + Math.cos(o.ang) * 16, y: o.y + Math.sin(o.ang) * 16, ang: o.ang, speed, life: o.life || range / speed, lasts: !!o.stuck, r: (o.r || 11) * this.mul.area * (huge ? 1.9 : 1), pierce: stop ? 1 : huge || ghost ? 99 : o.pierce || 1, big: huge, stuck: o.stuck, src: o.src, kind: o.kind || 'knife', keen, shade: !!o.shade, dmg, seek: o.seek, love: false, wants: o.wants, end: o.end,
      on: (f, h) => { const x = f.x, y = f.y, marked = f.markT > 0, first = keen && !h.struck; if (keen) this.keenHit(f, h, x, y); if (o.det && f.markT > 0) this.detonate(f, 0); if (o.mark) this.addMark(f, h.dmg, {src: o.src}); this.hit(f, h.dmg * (A.longshot && !o.stuck ? 1 + .6 * Math.min(1, hyp(x - x0, y - y0) / range) : 1), {src: o.src, shade: o.shade, kw: o.shade ? 'shadow' : null, crit: keen}); if (keen && f.dead) { this.goodArm(); this.callBack(f); } this.push(f, atan(h.vy, h.vx), 40); this.fxn('tick', x, y - f.z, {keen, ang: atan(h.vy, h.vx), shade: o.shade}); if (first && this.res.knife >= 3) for (const q of [-.5, .5]) this.knife({x, y, ang: atan(h.vy, h.vx) + q, dmg: o.dmg, src: o.src, pierce: 3, range: 260, kid: true, shade: o.shade}); if (o.grow) h.dmg *= 1 + o.grow; h.target = null;
        if (A.followthestring && marked && !o.seek && !o.stuck && (h.turned = (h.turned || 0) + 1) <= 6) { const q = this.nearestTo(x, y, 300, q => q !== f && !q.dead && q.markT > 0 && !h.seen.has(q.id)); if (q) { this.fire('followthestring'); const a = atan(q.y - h.y, q.x - h.x), v = hyp(h.vx, h.vy); h.vx = Math.cos(a) * v; h.vy = Math.sin(a) * v; h.life = Math.max(h.life, hyp(q.x - h.x, q.y - h.y) / v + .08); } } }});
    return s;
  };
  // Mirror Blades: one Knife from every Shadow for each throw of yours, however many Knives were in it, all at the foe you threw at. They are not counted,
  // so Press-Ganged stays the boon that feeds keen Knives and this one the boon that hurts
  P.mirror = function (f, dmg, src) { if (!this.aug.mirrorblades || !f) return; for (const q of this.shades) { if (hyp(f.x - q.x, f.y - q.y) > 460) continue; this.fire('mirrorblades'); q.ang = atan(f.y - q.y, f.x - q.x); q.hitT = this.t; q.act = 'throw'; this.knife({x: q.x, y: q.y, ang: q.ang, dmg: dmg * N.mirror * this.shadeMul(q), src, pierce: 2, range: 460, shade: true, kid: true}); } };
  // the big blade: out, a stop, and back to your hand. home() says where that is
  P.moon = function (o) {
    const w = this, keen = !o.back && this.count(), T = o.range / 330 / this.fast, s = o.s; this.made.knife++;
    const z = this.zone({x: o.x, y: o.y, r: s.r * this.mul.area, life: 12, every: .04, k: 0, kind: 'moon', leg: o.back ? 3 : 0, ang: o.ang, keen, dmg: o.dmg * (keen ? this.keenMul() : 1), src: 'batblade', spin: 0,
      move(z, real) {
        const dt = real * w.fast; z.spin += dt * 15; const h = o.home(), v = 330;
        if (z.leg === 0) { const k = Math.max(.25, 1 - z.t / T * .7); z.x += Math.cos(o.ang) * v * 1.35 * k * dt; z.y += Math.sin(o.ang) * v * 1.35 * k * dt; if (z.t >= T) { z.leg = 1; if (w.aug.babyteeth) { const l = w.near(z.x, z.y, 340).slice().sort((a, b) => (a.x - z.x) ** 2 + (a.y - z.y) ** 2 - (b.x - z.x) ** 2 - (b.y - z.y) ** 2).slice(0, 4); if (l.length) w.fire('babyteeth'); for (const f of l) w.knife({x: z.x, y: z.y, ang: atan(f.y - z.y, f.x - z.x), dmg: o.dmg * .6, src: 'batblade', pierce: 2, range: 300, kid: true}); } z.at = z.t + (s.hang || 0) + .06; z.round = o.round ? atan(z.y - h.y, z.x - h.x) : null; z.turned = 0; } }
        else if (z.leg === 1) { if (z.t >= z.at) z.leg = o.round ? 2 : o.visit ? 10 : 3; else if (s.hang && (z.hk = (z.hk || 0) - real) <= 0) { z.hk = .25; z.go = (z.go || 0) + 1; } }
        else if (z.leg === 2) { const R = Math.max(90, hyp(z.x - h.x, z.y - h.y) + (o.range * .62 - hyp(z.x - h.x, z.y - h.y)) * Math.min(1, dt * 5)), a = v * 1.25 / R * dt; z.round += a; z.turned += a; z.x = h.x + Math.cos(z.round) * R; z.y = h.y + Math.sin(z.round) * R; if (z.turned >= TAU) z.leg = o.visit ? 10 : 3; }
        else if (z.leg >= 10) { let q = z.to; if (!q || !w.shades.includes(q)) { z.seen ||= new Set(); q = null; let bd = 1e12; for (const c of w.shades) if (!z.seen.has(c.id)) { const d = (c.x - z.x) ** 2 + (c.y - z.y) ** 2; if (d < bd) { bd = d; q = c; } } z.to = q; } if (!q) { z.leg = 3; z.v = 400; } else { const dx = q.x - z.x, dy = q.y - z.y, d = hyp(dx, dy) || 1, go = 560 * dt; if (d < go + 10) { z.seen.add(q.id); z.to = null; z.leg++; q.hitT = w.t; } else { z.x += dx / d * go; z.y += dy / d * go; } } }          // New Moon: from Shadow to Shadow, and only then home
        else { const dx = h.x - z.x, dy = h.y - z.y, d = hyp(dx, dy) || 1; z.v = Math.min(620, (z.v || 200) + 700 * dt); if (h.moving && -(Math.cos(h.face) * dx + Math.sin(h.face) * dy) / d > .5) z.met = (z.met || 0) + dt; if (d < z.v * dt + 14) { z.gone = true; if (w.aug.meethalfway && !o.back && z.met >= .25) { const a = w.abilities.find(a => a.id === 'batblade'); if (a && a.cd > .05) { a.cd = .05; w.fire('meethalfway'); } } o.caught?.(z); return; } z.x += dx / d * z.v * dt; z.y += dy / d * z.v * dt; }
      },
      tick(z) { const key = 'moon' + z.id + '.' + z.leg + '.' + (z.go || 0); for (const f of w.near(z.x, z.y, z.r).slice()) if (w.touch(f, key, 9)) { const x = f.x, y = f.y, first = keen && !z.struck; if (keen) { z.vx = Math.cos(o.ang); z.vy = Math.sin(o.ang); w.keenHit(f, z, x, y); } w.hit(f, z.dmg * (w.aug.longshot ? 1 + .6 * Math.min(1, hyp(x - o.x, y - o.y) / o.range) : 1), {src: 'batblade', crit: keen}); if (keen && f.dead) { w.goodArm(); w.callBack(f); } w.fxn('tick', x, y, {keen, ang: z.ang, big: true}); if (first && w.res.knife >= 3) for (const q of [-.5, .5]) w.knife({x, y, ang: o.ang + q, dmg: o.dmg, src: 'batblade', pierce: 3, range: 260, kid: true}); } w.strikeLamps(z.x, z.y, z.r); }});
    return z;
  };
}

// ── what each of the twelve does. The same shape as kit.js: cast when its time is up (false holds it), step every tick, own once when learned
const src = id => ({src: id}), line = (w, x, y, a, len, wd) => w.grid.line(x, y, a, len, wd, []).slice();
export const NK = {
  // ═════════ KNIFE
  razorknife: {cast(w, ab, s) {
    const seek = w.forkIs(ab, 'heartseeker'), f0 = seek ? w.toughest(s.range) : w.nearest(s.range); if (!f0) return false; const seen = new Set(), gap = ab.ult ? .125 : .07; w.act('throw', w.aim(f0), ab.ult ? .5 : .26);
    if (ab.ult && otherKey(ab.id, ab.with) === 'shadow' && !w.shades.includes(ab.st.twin)) ab.st.twin = w.shade({x: w.p.x, y: w.p.y, dmg: s.dmg * N.shadeShare, src: ab.id, life: 1e9, free: true, follow: .7});
    if (ab.ult && otherKey(ab.id, ab.with) === 'slash') { const p = w.p, r = 104 * w.slashReach(); w.fxn('cut', p.x, p.y, {r, ang: w.aim(f0), arc: TAU}); w.cut(w.near(p.x, p.y, r), s.dmg, src(ab.id)); }
    if (ab.ult && otherKey(ab.id, ab.with) === 'veil' && !(ab.st.hide > w.t)) { ab.st.hide = w.t + 4; w.vanish(1); }
    const toss = i => { const p = w.p, f = seek ? w.toughest(s.range) : w.nearest(s.range, q => !seen.has(q.id)) || w.nearest(s.range); if (!f) return; seen.add(f.id); if (!i) w.mirror(f, s.dmg, ab.id); const a = w.aim(f), k = {x: p.x, y: p.y, dmg: s.dmg, src: ab.id, pierce: s.pierce, speed: s.speed, range: s.range * 1.1, grow: seek ? .25 : 0, det: ab.ult && otherKey(ab.id, ab.with) === 'detonate'};
      w.knife({...k, ang: a}); if (w.forkIs(ab, 'bothways')) w.knife({...k, ang: a + Math.PI}); w.fxn('flick', p.x, p.y, {ang: a});
      if (ab.st.twin && w.shades.includes(ab.st.twin) && i % 2 === 0) { const t = ab.st.twin, g = w.nearestTo(t.x, t.y, s.range); if (g) { t.ang = atan(g.y - t.y, g.x - t.x); t.hitT = w.t; t.act = 'throw'; w.knife({...k, x: t.x, y: t.y, ang: t.ang, shade: true}); } } };
    for (let i = 0; i < s.n; i++) if (i) w.later(i * gap, () => toss(i)); else toss(0);
  }},
  batblade: {cast(w, ab, s) {
    const f = w.nearest(s.range * 1.35); if (!f) return false; const p = w.p, a0 = w.aim(f); w.act('hurl', a0, .42);
    const go = (a, dmg, again) => w.moon({x: p.x, y: p.y, ang: a, range: s.range * Math.sqrt(w.mul.area) * (1 + (w.knack.deepsleeves || 0) / 100), dmg, s, home: () => p, round: w.forkIs(ab, 'longwayround'), visit: ab.ult, caught: () => { if (!w.forkIs(ab, 'caught') || again) return; const g = w.nearest(s.range * 1.35); if (g) { w.act('hurl', w.aim(g), .3); w.mirror(g, dmg * .6, ab.id); go(w.aim(g), dmg * .6, true); } }});
    w.mirror(f, s.dmg, ab.id); for (let i = 0; i < s.n; i++) go(a0 + (i - (s.n - 1) / 2) * .7, s.dmg, false);
  }},
  flock: {cast(w, ab, s) {
    const f = w.nearest(380); if (!f) return false; const p = w.p, a0 = w.aim(f), roost = w.forkIs(ab, 'homeroost'); w.act('scatter', a0, .36); w.mirror(f, s.dmg, ab.id);
    for (let i = 0; i < s.n; i++) w.later(i * .04, () => w.knife({x: p.x, y: p.y, ang: a0 + (i - (s.n - 1) / 2) * .5, dmg: s.dmg, src: ab.id, pierce: s.hits, speed: s.speed, life: 5, r: 13, kind: 'bat', seek: true, wants: w.keys.has('mark') ? 'mark' : null, mark: ab.ult, grow: w.forkIs(ab, 'tasteforit') ? .25 : 0,
      end: h => { if (!roost) return; ab.st.home = (ab.st.home || []).filter(b => b.till > w.t).slice(-11); ab.st.home.push({till: w.t + 3, dmg: h.dmg * .7}); }}));
  }, step(w, ab, s, dt) { const st = ab.st; if (!st.home?.length) { st.on = 0; return; } st.home = st.home.filter(b => b.till > w.t); st.on = st.home.length ? 1 : 0; st.a = (st.a || 0) + dt * 4.2; const p = w.p, n = st.home.length; st.home.forEach((b, i) => { const a = st.a + i / n * TAU, R = 78 * w.mul.area; b.x = p.x + Math.cos(a) * R; b.y = p.y + Math.sin(a) * R; b.a = a + 1.57; for (const f of w.near(b.x, b.y, 15).slice()) if (w.touch(f, 'roost', .4)) { w.hit(f, b.dmg, src(ab.id)); w.push(f, a, 90); w.fxn('tick', f.x, f.y, {ang: b.a}); } }); }},

  // ═════════ SLASH
  shadowslash: {cast(w, ab, s) {
    const long = w.forkIs(ab, 'longnight'), r0 = s.r * (w.slashReach() / w.mul.area) * (long ? 1.35 : 1), f = w.nearest(r0 * .95); if (!f) return false; const p = w.p, a0 = w.aim(f);
    const go = (a, mul, back, far1 = 1) => { const r = r0 * far1, arc = Math.min(TAU, s.arc), l = w.grid.cone(p.x, p.y, a, r, arc, []).slice(); w.fxn('cut', p.x, p.y, {r, ang: a, arc, back, big: ab.ult}); const far = long ? l.filter(q => hyp(q.x - p.x, q.y - p.y) > r * .6) : [], tip = far.length ? new Set(far) : null; w.cut(l, s.dmg * mul, {src: ab.id, tip});
      if (ab.ult) { const m = l.filter(q => !q.dead && q.markT > 0).slice(0, 24); if (m.length) for (const t of [.09, .18]) w.later(t, () => { for (const q of m) if (!q.dead) w.fxn('nick', q.x, q.y - q.z, {ang: a + t * 9}); w.cut(m, s.dmg * mul * .7, src(ab.id)); }); }
      w.strikeLamps(p.x + Math.cos(a) * r * .5, p.y + Math.sin(a) * r * .5, r * .5); };
    w.act(ab.casts % 2 ? 'slashB' : 'slashA', a0, .34); go(a0, 1, ab.casts % 2 === 1); if (s.back && !ab.ult) w.later(.12, () => go(a0 + Math.PI, 1, false)); if (w.forkIs(ab, 'crosscut')) w.later(.17, () => { w.act(ab.casts % 2 ? 'slashA' : 'slashB', a0, .3); go(a0, .8, ab.casts % 2 === 0, 1.4); });
    for (const q of w.shades) if (!q.dash && w.t - q.hitT > .3 && w.near(q.x, q.y, q.r * w.slashReach()).length) w.shadeCut(q);
  }},
  bladehalo: {cast(w, ab, s) {
    if (ab.ult) return false; const p = w.p, r = s.r * w.slashReach() / w.mul.area; if (!w.nearest(r * .92)) return false; w.act('spin', undefined, .5);
    const away = w.forkIs(ab, 'keepaway'), pulse = () => { w.fxn('halo', p.x, p.y, {r}); for (const [t, back] of [[.1, false], [.36, true]]) w.later(t, () => { const l = w.near(p.x, p.y, r).slice(); w.cut(l, s.dmg, src(ab.id)); if (!back) for (const f of l) if (!f.dead) { w.push(f, w.aim(f), away ? 340 : 170); if (!away) continue; f.slow = Math.min(f.slow, f.boss ? .8 : .5); f.slowT = Math.max(f.slowT, 2); } w.strikeLamps(p.x, p.y, r); }); };
    pulse(); if (ab.rank >= 5) w.later(.62, pulse); if (w.forkIs(ab, 'heldopen')) { ab.st.on = 2; ab.st.r = r; ab.st.dmg = s.dmg; }
  }, step(w, ab, s, dt) {
    const st = ab.st; if (ab.ult) { st.on = 1; st.r = s.r * w.slashReach() / w.mul.area; } if (!(st.on > 0)) return; if (!ab.ult) st.on -= dt; st.a = (st.a || 0) + dt * 5; const p = w.p, R = st.r, l = [];
    for (const f of w.near(p.x, p.y, R + 14)) if (hyp(f.x - p.x, f.y - p.y) > R - 46 - f.r) l.push(f);
    const on = l.filter(f => w.touch(f, 'halo', ab.ult ? haloGap(w, ab) : .4)); if (ab.ult) for (const f of on) if (f.markT > 0) w.detonate(f, 0); if (on.length) w.cut(on, ab.ult ? s.dmg : (st.dmg || s.dmg) * .6, src(ab.id));          // everybody the ring reaches at this moment is one Slash
    for (const f of on) if (!f.dead) { w.fxn('nick', f.x, f.y, {ang: w.aim(f) + 1.57}); if (w.forkIs(ab, 'keepaway')) { w.push(f, w.aim(f), 260); f.slow = Math.min(f.slow, f.boss ? .8 : .5); f.slowT = Math.max(f.slowT, 2); } }
  }},

  cutthroat: {cast(w, ab, s) {
    const p = w.p, r = s.r * w.slashReach() / w.mul.area, l = w.near(p.x, p.y, r).slice().sort((a, b) => b.hp - a.hp).slice(0, ab.ult ? 5 : ab.rank >= 5 ? 2 : 1); if (!l.length) return false; w.act(ab.casts % 2 ? 'slashB' : 'slashA', w.aim(l[0]), .3, true);
    l.forEach((f, i) => w.later(i * .07, () => { if (!f.dead) w.throat(ab, f, s.dmg); }));
  }},

  // ═════════ SHADOW
  shadowstep: {cast(w, ab, s) {
    const p = w.p, now = ab.st.now ?? null; if (p.air > 0 || now === null && (!p.moving || w.near(p.x, p.y, 175).length < 2 && !w.near(p.x, p.y, 70).length)) return false;
    let best = s.len, bn = 1e9; const a = now ?? p.face; for (const k of [1, .8, 1.2, .6]) { const n = w.near(p.x + Math.cos(a) * s.len * k, p.y + Math.sin(a) * s.len * k, 62).length + (k === 1 ? -.5 : 0); if (n < bn) { bn = n; best = s.len * k; } }          // it picks the emptiest spot within its reach to come out at
    const T = .16, x0 = p.x, y0 = p.y, amb = w.forkIs(ab, 'ambush'), leave = (x, y) => w.shade({x, y, dmg: s.dmg * N.shadeShare, src: ab.id, ang: a, hail: amb ? 2 : 0});
    ab.st.on = T; ab.st.vx = Math.cos(a) * best / T; ab.st.vy = Math.sin(a) * best / T; ab.st.n = (ab.st.n || 0) + 1; ab.st.dmg = s.dmg; p.inv = Math.max(p.inv, T + (w.forkIs(ab, 'nobodythere') ? 1 : .2)); w.act('step', a, .3, true); w.fxn('dash', x0, y0, {ang: a, len: best, w: s.w});
    if (w.aug.twoexits) for (const q of w.shades) { if (q.follow || q.brief || q.dash) continue; const f = w.nearestTo(q.x, q.y, 420); if (!f) continue; w.fire('twoexits'); const b = atan(f.y - q.y, f.x - q.x); q.dash = {vx: Math.cos(b) * s.len * 1.2 / .2, vy: Math.sin(b) * s.len * 1.2 / .2, t: .2, w: s.w * w.mul.area, dmg: s.dmg * .6, n: ab.st.n}; q.ang = b; w.fxn('dash', q.x, q.y, {ang: b, len: s.len * 1.2, w: s.w, shade: true}); }
    leave(x0, y0); if (ab.rank >= 5) w.later(T + .05, () => leave(p.x, p.y));
    if (ab.ult) for (let i = 0, at = []; i < 4; i++) { const c = w.thickest(420, 90, at) || w.thickest(420, 90) || {x: x0 + Math.cos(i * 1.57) * 150, y: y0 + Math.sin(i * 1.57) * 150}, b = i ? a + i * 1.57 : a, sx = c.x - Math.cos(b) * s.len * .5, sy = c.y - Math.sin(b) * s.len * .5; at.push(c); for (const q of w.shades.filter(q => q.pack === i)) w.dropShade(q); w.shade({x: sx, y: sy, dmg: s.dmg * N.shadeShare, src: ab.id, free: true, pack: i, ang: b, dash: {vx: Math.cos(b) * s.len / .2, vy: Math.sin(b) * s.len / .2, t: .2, w: s.w * w.mul.area, dmg: s.dmg}}); w.fxn('dash', sx, sy, {ang: b, len: s.len, w: s.w, shade: true}); }
  }, step(w, ab, s, dt) { const st = ab.st; if (!(st.on > 0)) return; const p = w.p, d = Math.min(dt, st.on); st.on -= dt; p.x += st.vx * d; p.y += st.vy * d; const l = w.near(p.x, p.y, s.w * .5 * w.mul.area + 8).filter(f => w.touch(f, 'step' + st.n, 9)); if (l.length) w.cut(l, st.dmg, src(ab.id)); }},
  shadowanchor: {cast(w, ab, s) {
    const f = w.nearest(420); if (!f) return false; const p = w.p, a = w.aim(f), fan = w.forkIs(ab, 'openhand'); w.act('plant', a, .4);
    for (let i = 0; i < s.n; i++) { const q = (i - (s.n - 1) / 2) * 84; w.shade({x: p.x - Math.sin(a) * q, y: p.y + Math.cos(a) * q, dmg: s.dmg * N.shadeShare, src: ab.id, life: s.life, ang: a, lure: w.forkIs(ab, 'decoy'), throws: {dmg: s.dmg * (fan ? .6 : 1), rate: s.rate, n: fan ? 3 : 1, pierce: s.pierce}}); }
  }},
  smoke: {cast(w, ab, s) {
    const p = w.p, van = w.forkIs(ab, 'vanish'), at = []; if (van) { if (!w.nearest(230)) return false; at.push({x: p.x, y: p.y}); } for (let i = at.length; i < s.n; i++) { const c = w.thickest(340, s.r, at); if (c) at.push(c); } if (!at.length) return false; w.act('toss', at[0].x === p.x ? undefined : atan(at[0].y - p.y, at[0].x - p.x), .4);
    for (const c of at) { const mine = van && c === at[0]; w.fxn('can', p.x, p.y, {x2: c.x, y2: c.y, t: .3}); w.later(.3, () => {
      w.fxn('smoke', c.x, c.y, {r: s.r}); const q = w.shade({x: c.x, y: c.y, dmg: s.dmg * N.shadeShare * 2.4, src: ab.id, life: s.life, lure: mine}); if (mine) w.hidT = w.t + 1.5;          // a short window, not stealth
      w.zone({x: c.x, y: c.y, r: s.r, life: s.life, every: .5, k: .05, kind: 'smoke', ult: ab.ult, rain: 0, move: (z, dt) => { if (mine) { z.x = p.x; z.y = p.y; } if (!ab.ult || (z.rain -= dt) > 0) return; z.rain = .15; const a = w.rnd() * TAU, d = Math.sqrt(w.rnd()) * z.r * .8, x = z.x + Math.cos(a) * d, y = z.y + Math.sin(a) * d, f = w.nearestTo(x, y, 280); if (f) w.knife({x, y, ang: atan(f.y - y, f.x - x), dmg: s.dmg * 1.6, src: ab.id, pierce: 3, shade: true}); },
        tick: z => { for (const f of w.near(z.x, z.y, z.r).slice()) { if (f.air > 0) continue; f.dimT = w.t + .7; f.slow = Math.min(f.slow, f.boss ? .8 : .5); f.slowT = Math.max(f.slowT, .7); if (!w.touch(f, 'smoke', .45)) continue; const n = f.smokeT > w.t ? f.smokeN = Math.min(8, f.smokeN + 1) : f.smokeN = 0; f.smokeT = w.t + .8; w.hit(f, s.dmg * (w.forkIs(ab, 'choke') ? 1.2 ** n : 1), src(ab.id)); } },
        end: z => { if (w.keys.has('mark')) for (const f of w.near(z.x, z.y, z.r).slice()) w.addMark(f, s.dmg * 2, src(ab.id)); }}); }); }
  }},

  // ═════════ MARK
  deathmark: {cast(w, ab, s) {
    const f = w.toughest(s.range); if (!f) return false; const store = ab.rank >= 5 ? 2 : 1, hold = w.forkIs(ab, 'grudge'), list = (ab.ult ? w.foes.filter(q => !q.dead && w.inView(q)) : w.near(f.x, f.y, 260)).filter(q => q !== f).sort((a, b) => (a.x - f.x) ** 2 + (a.y - f.y) ** 2 - (b.x - f.x) ** 2 - (b.y - f.y) ** 2).slice(0, ab.ult ? 999 : s.n); w.act('point', w.aim(f), .42);
    const was = ab.st.held; if (was && was !== f) was.markHold = false; ab.st.held = hold ? f : null;          // one grudge at a time: the last one's Mark runs out and pays like any other. The Mark lands a moment later, so it asks again then: he may have used it on somebody else since, or given it up
    if (hold && f.markT > 0) { const d = f.markDmg * w.markPay(); f.markDmg = 0; w.paid.mark++; w.fxn('markend', f.x, f.y, {r: f.r}); w.callName(f, d / w.markPay(), ab.id); w.payMark(f, d, ab.id); }
    [f, ...list].forEach((q, i) => w.later(Math.min(.35, i * .03), () => { if (q.dead) return; w.addMark(q, s.dmg, {src: ab.id, store, holds: true}); if (q === f) { q.markHold = ab.st.held === q; q.markDet = !hold; w.fxn('doom', q.x, q.y, {f: q}); } if (q === f && ab.ult) w.later(.25, () => { if (!q.dead && w.detonate(q, 0) && hold && !q.dead) { w.addMark(q, 0, {src: ab.id, store, holds: true}); q.markHold = ab.st.held === q; } }); }));
  }},
  grapple: {cast(w, ab, s) {
    const p = w.p, a0 = w.busiest(s.len, s.w); if (a0 === null) return false; w.act('hook', a0, .5);
    const shoot = (a, hx, hy) => { const l = line(w, p.x, p.y, a, s.len, s.w * w.mul.area), x = hx ?? p.x + Math.cos(a) * s.len * .55, y = hy ?? p.y + Math.sin(a) * s.len * .55; w.fxn('hook', p.x, p.y, {ang: a, len: s.len, w: s.w}); w.strikeLamps(x, y, s.len * .45);
      for (const f of l) { if (f.dead) continue; if (f.markT > 0 && w.keys.has('detonate')) w.detonate(f, 0); if (f.dead) continue; w.addMark(f, s.dmg, {src: ab.id, holds: true}); w.later(.08, () => { if (!f.dead) w.pull(f, x, y, .3, 16); }); if (w.forkIs(ab, 'reeledin')) w.later(.4, () => { f.stunT = Math.max(f.stunT, f.boss ? .3 : 1.5); }); }
      if (w.forkIs(ab, 'tripwire')) { const x0 = p.x, y0 = p.y; w.zone({x: x0, y: y0, ang: a, len: s.len, w: 14, life: 4, every: .08, k: .3, kind: 'wire', tick() { for (const f of w.grid.line(x0, y0, a, s.len, 14, []).slice()) if (w.touch(f, 'wire', 2)) { f.stunT = Math.max(f.stunT, f.boss ? .1 : .5); w.addMark(f, s.dmg * .5, {src: ab.id, holds: true}); w.fxn('tick', f.x, f.y, {ang: a}); } }}); } };
    if (ab.ult) { for (let i = 0; i < 3; i++) { const m = a0 + i * TAU / 3 + TAU / 12, x = p.x + Math.cos(m) * s.len * .5, y = p.y + Math.sin(m) * s.len * .5; for (const q of w.shades.filter(q => q.pack === 'g' + i)) w.dropShade(q); shoot(m - TAU / 12, x, y); shoot(m + TAU / 12, x, y); w.later(.2, () => w.shade({x, y, dmg: s.dmg * .8, src: ab.id, free: true, pack: 'g' + i})); } return; }
    shoot(a0); if (ab.rank >= 5) shoot(a0 + Math.PI);
  }},

  // ═════════ DETONATE
  blackout: {cast(w, ab, s) {
    const p = w.p, R = s.far * w.mul.area * (1 + (w.have.mark || 0) * .006), inDark = f => (f.x - p.x) ** 2 + (f.y - p.y) ** 2 < R * R, seen = () => w.foes.filter(f => !f.dead && f.markT > 0 && inDark(f)), m = seen(); if (m.length < s.wait && !w.near(p.x, p.y, s.r * .8).length) return false; const fuse = w.forkIs(ab, 'slowfuse'); w.act('blackout', undefined, .7, true);
    const dark = first => { w.fxn('blackout', p.x, p.y, {r: R}); if (seen().length < s.wait) for (const f of w.near(p.x, p.y, s.r).slice()) w.addMark(f, s.dmg, {src: ab.id, holds: true}); if (w.forkIs(ab, 'pitchdark')) for (const f of w.foes) if (!f.dead && inDark(f)) f.stunT = Math.max(f.stunT, f.boss ? .3 : 1.5);
      const l = seen().map(f => [f, hyp(f.x - p.x, f.y - p.y)]).sort((a, b) => a[1] - b[1]), gap = Math.min(.035, .7 / l.length); l.forEach(([f], i) => w.later(.18 + i * gap, () => { if (f.dead || !(f.markT > 0)) return; const again = fuse && w.detonate(f, 0, s.boost, {keep: true}); if (!fuse) w.detonate(f, 0, s.boost); else if (again) w.later(1, () => { if (!f.dead) w.detonate(f, 0, s.boost * .5); }); }));
      w.strikeLamps(p.x, p.y, s.r);
      if (ab.rank >= 5) w.later(fuse ? 2 : 1.05, () => { const l = ab.ult && !first.last ? w.foes.filter(f => !f.dead && inDark(f)).sort((a, b) => (a.x - p.x) ** 2 + (a.y - p.y) ** 2 - (b.x - p.x) ** 2 - (b.y - p.y) ** 2).slice(0, 90) : w.near(p.x, p.y, s.r * 1.3).slice(); for (const f of l) w.addMark(f, s.dmg, {src: ab.id, holds: true}); }); };
    dark({}); if (ab.ult) for (const i of [1, 2]) w.later(i * (fuse ? 2.3 : 1.5), () => { w.act('blackout', undefined, .6, true); dark({last: i === 2}); });
  }},
  hollowcloak: {
    own(w, ab) {
      const old = w.onBlock; w.onBlock = f => { old?.(f); w.as(ab, () => { const p = w.p, s = ab.s, r = s.r; p.inv = Math.max(p.inv, s.safe); w.act('burst', undefined, .5, true); w.fxn('cloak', p.x, p.y, {r}); if (w.forkIs(ab, 'givenback')) w.heal(12);
        const burst = (x, y) => { const l = w.near(x, y, r).slice(); for (const q of l) if (q.markT > 0) w.detonate(q, 0); w.cut(l, s.dmg, src(ab.id)); for (const q of l) { if (q.dead) continue; w.push(q, atan(q.y - y, q.x - x), 230); if (w.forkIs(ab, 'nothinginside')) w.addMark(q, s.dmg, src(ab.id)); } w.strikeLamps(x, y, r); };
        burst(p.x, p.y); if (ab.ult) w.shade({x: p.x, y: p.y, dmg: s.dmg * N.shadeShare, src: ab.id, free: true, onGo: q => { w.fxn('cloak', q.x, q.y, {r, shade: true}); burst(q.x, q.y); }}); }); };
    },
    cast(w, ab, s) { const p = w.p; if (p.guards >= s.guards) return false; w.addGuard(1); w.act('wrap', undefined, .4); w.fxn('wrap', p.x, p.y, {}); },
  },

  // ═════════ VEIL
  fade: {cast(w, ab, s) {
    const p = w.p; if (!ab.st.now && w.near(p.x, p.y, s.r).length < 3) return false; w.act('wrap', undefined, .4, true); ab.st.at = {x: p.x, y: p.y}; burstAt(w, ab, s, p.x, p.y, 1); w.vanish(s.life * (ab.st.now || 1));
    if (ab.ult) for (let i = 0; i < 3; i++) { const a = p.face + i * TAU / 3; w.shade({x: p.x + Math.cos(a) * 52, y: p.y + Math.sin(a) * 52, dmg: s.dmg * N.shadeShare, src: ab.id, free: true, pack: 'f' + i, lure: true, life: 5}); }
  }, unveil(w, ab, s) { const at = ab.st.at; if (at && w.forkIs(ab, 'lastseen')) burstAt(w, ab, s, at.x, at.y, 2); if (at && w.aug.freshstart) { w.fire('freshstart'); for (const a of w.abilities) if (a !== ab && !a.silent) a.cd -= 1; burstAt(w, ab, s, w.p.x, w.p.y, 1); } ab.st.at = null; }},
  outofnowhere: {cast(w, ab, s) {
    const p = w.p, l = w.near(p.x, p.y, s.range).slice(); if (!l.length) return false; const d = f => (f.x - p.x) ** 2 + (f.y - p.y) ** 2, alone = f => w.near(f.x, f.y, 62).length < 2; w.act('point', w.aim(l[0]), .4);
    const pick = w.forkIs(ab, 'pickthemoff'), only = new Set(pick ? l.filter(alone) : []), one = w.forkIs(ab, 'overkill'); l.sort((a, b) => one ? b.hp - a.hp : (only.has(b) - only.has(a)) || d(a) - d(b));
    for (let i = 0; i < s.n; i++) w.later(i * .07, () => { const f = one ? l.find(f => !f.dead) : l[i % l.length]; if (f && !f.dead) { w.fxn('strike', f.x, f.y - f.z, {ang: w.rnd() * TAU, r: f.r}); w.hit(f, s.dmg * (only.has(f) ? 2 : 1), src(ab.id)); if (ab.ult) { const g = w.nearestTo(f.x, f.y, 320, q => q !== f); if (g) w.knife({x: f.x, y: f.y, ang: atan(g.y - f.y, g.x - f.x), dmg: s.dmg * .6, src: ab.id, pierce: 2}); } } if (i === s.n - 1) w.vanish(s.life); });
  }},
  lightsout: {cast(w, ab, s) {
    const p = w.p, you = w.host || p, c = ab.ult ? p : w.thickest(330, s.r); if (!c || ab.ult && !w.nearest(260)) return false; w.act('toss', c === p ? undefined : atan(c.y - p.y, c.x - p.x), .4); const x0 = c.x, y0 = c.y, blind = w.forkIs(ab, 'blindfold');
    const T = .25 / w.fast; w.fxn('can', p.x, p.y, {x2: x0, y2: y0, t: T}); w.later(T, () => { w.fxn('lightsout', x0, y0, {r: s.r}); w.zone({x: x0, y: y0, r: s.r, r0: s.r, life: s.life, every: .5, k: .05, kind: 'dark', spreads: w.forkIs(ab, 'spreadingdark'),
      move(z) { if (ab.ult) { z.x = p.x; z.y = p.y; } if ((you.x - z.x) ** 2 + (you.y - z.y) ** 2 < z.r * z.r) w.vanish(.25, true); },
      tick(z) { for (const f of w.near(z.x, z.y, z.r).slice()) { if (blind) { f.dimT = w.t + .7; f.slow = Math.min(f.slow, f.boss ? .85 : .6); f.slowT = Math.max(f.slowT, .7); } w.hit(f, s.dmg, src(ab.id)); } }});
      if (ab.ult) for (const i of [0, 1]) { for (const q of w.shades.filter(q => q.pack === 'n' + i)) w.dropShade(q); w.shade({x: p.x, y: p.y, dmg: s.dmg * 2, src: ab.id, life: s.life, free: true, pack: 'n' + i, follow: i ? 1.2 : -1.2}); } });
  }},
  // its time is up, but it waits for a Veil to end
  lastbreath: {cast(w, ab) { ab.st.set = true; return false; }, unveil(w, ab, s) {
    if (!ab.st.set) return; const p = w.p, l = w.near(p.x, p.y, s.range).slice().sort((a, b) => b.hp - a.hp).slice(0, s.n); if (!l.length) return; ab.st.set = false; if (!w.nowIn) s = w.primed(ab, s); ab.idleT = 0; ab.cd = w.rest(ab); ab.casts++; if (!w.nowIn) { ab.st.own = w.t; w.twice(ab); } const k = 1 + .2 * Math.min(10, w.ambushed); w.act('point', w.aim(l[0]), .4, true);
    l.forEach((f, i) => w.later(.05 + i * .06, () => { if (f.dead) return; const x = f.x, y = f.y; w.fxn('kill', x, y - f.z, {ang: 1.2, r: f.r, big: true}); if (ab.ult) w.addMark(f, s.dmg * .3, {src: ab.id, holds: true}); w.hit(f, s.dmg * k, src(ab.id)); if (w.forkIs(ab, 'foregone') && !f.dead && !f.boss && !f.final && f.hp < f.maxHp * .25) w.hit(f, f.hp + 1, src(ab.id));
      if (w.forkIs(ab, 'guiltbyassociation')) { const m = w.near(x, y, 190).filter(q => q !== f && !q.dead).sort((a, b) => (a.x - x) ** 2 + (a.y - y) ** 2 - (b.x - x) ** 2 - (b.y - y) ** 2).slice(0, 4); m.forEach((q, j) => w.later(.05 + j * .04, () => { if (!q.dead) { w.fxn('strike', q.x, q.y - q.z, {ang: j, r: q.r}); w.hit(q, s.dmg * k * .5, src(ab.id)); } })); } }));
  }},
};
// Fade: blades all round a spot, once
function burstAt(w, ab, s, x, y, k) { w.fxn('fade', x, y, {r: s.r}); for (const f of w.near(x, y, s.r).slice()) w.hit(f, s.dmg * k, {src: ab.id}); w.strikeLamps(x, y, s.r); }
const haloGap = (w, ab) => w.tiedOn('onegoodtrick', ab.id) ? .25 : .5;
function opt0(l) { let n = 0; for (const f of l) if (!f.dead) n++; return n === 1; }          // is there only one of them left?
Object.assign(NK, NK2); NK2.kit = NK;          // what Boons set off by themselves (nightpool.js)
