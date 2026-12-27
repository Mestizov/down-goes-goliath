import {AUG} from '../data/augments.js';
import {KNACK} from '../data/knacks.js';
import {PUSH} from '../data/more.js';
import {R} from '../data/keywords.js';
import {K} from './kit.js';
import {len as dist} from './len.js';
// What the Augments and Knacks of Talus's bigger pool do (data/more.js has the words). The fight calls in here from hit, launch, spawn and so on, only for Talus.
// Two rules keep a build from feeding itself without end: what a card sets off never counts toward that card again, and everything that repeats has a limit that its text names.
const add = (o, k, n) => (o[k] = (o[k] || 0) + n);
export const OWN_KIN = 2, SIGN_KIN = 3, SIGN = {dmg: 1.4, rest: .7, pace: 2};
export function installBrawlCards(W) {
  const P = W.prototype;
  P.mine = function (id) { return this.abilities.find(a => a.id === id && !a.silent); };
  P.fired1 = function (id) { if (!(this.lit?.[id] > this.t)) { (this.lit ||= {})[id] = this.t + 1; this.fire(id); } };          // for a card that is at work all the time: counted once a second
  P.holdK = function () { return 1 + (this.knack.holdthem || 0) / 100; };
  P.initBrawl = function () {
    this.owed = 0; this.owedRate = 0; this.skullT = 0; this.drumming = false; this.boxed = false; this.heapCracks = 0; this.grudgeOn = null; this.baits = null; this.came = 0; this.pumped = 0; this.fedT = 0;
    this.shatterHooks.push((f, src) => {
      if (this.aug.chiponshoulder && this.ration('chip', 1)) { this.fire('chiponshoulder'); this.addForce(4); this.heal(1); }
      const b = this.aug.tagin && src !== 'beatdown' && this.mine('beatdown'); if (b && add(b.st, 'tags', 1) % 6 === 0) { const q = this.toughestOf(this.near(f.x, f.y, 130).filter(q => q !== f && !q.held)); if (q) { this.fire('tagin'); this.goOff(b, () => { const n = b.s.blows, hit = K.beatdown.punch(this, b); for (let i = 0; i < n; i++) this.later(.1 + i * .16, () => { if (!q.dead) hit(q); }); }); } }
    });
    this.crashHooks.push((x, y, f) => {
      const A = this.aug, p = this.p, d = dist(x - p.x, y - p.y), v = A.noelevator && f.crashSrc !== 'skyvault' && d < 260 && this.mine('skyvault'); if (v && v.cd > 0 && (v.st.sped || 0) < 3) { v.st.sped = (v.st.sped || 0) + .3; v.cd -= .3; this.fired1('noelevator'); }
      const c = A.rebound && d < 150 && this.mine('clothesline'); if (c && this.t > (c.st.back || 0)) { const was = c.st.back; c.st.back = this.t + 1.5; if (this.goOff(c)) this.fire('rebound'); else c.st.back = was; }          // set before the swing: the bodies it throws Crash too
    });
    this.hurtHooks.push((d, f) => { this.tieSore(); if (d >= 10) this.counter(); if (this.knack.adrenaline && d >= 8) this.pumped = this.t + 3; if (this.aug.longmemories && f) this.grudgeOn = f; });
    const old = this.onBlock; this.onBlock = f => { old?.(f); this.tieSore(); this.counter(); const w = this.aug.revolvingdoor && this.mine('flywheel'); if (w) { w.st.door = 2; this.fire('revolvingdoor'); this.boom('wheel', this.p.x, this.p.y, w.s.r); } };
    this.killHooks.push((f, o) => {
      const A = this.aug, p = this.p, N = this.knack; if (this.grudgeOn === f) { this.grudgeOn = null; if (A.longmemories && this.keys.has('force')) { this.fire('longmemories'); this.addForce(R.forceMax / 4); } }
      if (A.notfinished && o.src === 'beatdown' && !o.kw) { const b = this.mine('beatdown'); if (b) b.st.more = Math.min(12, (b.st.more || 0) + 1); }
      const d = A.pickthatup && dist(f.x - p.x, f.y - p.y) < 240 && this.mine('debris'); if (d && add(d.st, 'near', 1) % 6 === 0) { const l = d.st.plus ||= []; if (l.length < 5) { l.push(this.t + 8); this.fire('pickthatup'); if (!(d.st.on > 0)) d.st.on = .2; } }
      if (N.spareparts && f.xp > 0 && this.rnd() * 100 < N.spareparts && this.onStreet(f)) { const x = f.xp; this.gems.push({x: f.x + 8, y: f.y + 8, v: x, pull: 0, gone: false}); }
      if (N.scartissue && f.boss) { p.maxHp += N.scartissue; this.heal(N.scartissue); }
    });
  };
  P.onStreet = function (f) { return this.zones.some(z => (z.put || z.kind === 'epi' || z.kind === 'live') && dist(f.x - z.x, f.y - z.y) < z.r + f.r); };
  P.counter = function () { const h = this.aug.counterpunch && this.mine('haymaker'); if (!h || this.t < (h.st.answer || 0)) return; h.st.answer = this.t + 2; this.later(.05, () => { if (this.goOff(h, () => K.haymaker.cast(this, h, h.s, 1))) this.fire('counterpunch'); else h.st.answer = 0; }); };

  // ── what a foe takes from him, all of it one factor
  // what his cards for one ability add to it and to all it sets off
  P.pushOf = function (id) { if (this.pushN !== this.augs.length) { this.pushN = this.augs.length; this.push1 = {}; for (const a of this.augs) { const of = AUG[a].own || this.tied[a]; if (of) this.push1[of] = (this.push1[of] || 1) + (AUG[a].tie ? PUSH.tie : PUSH[of]) / 100; } } return this.push1[id] || 1; };
  P.onTie = function (card, id, was) { this.pushN = -1; this.onTie1?.(card, id, was); };
  P.brawlIn = function (f, dmg, o) {
    const A = this.aug, N = this.knack, t = this.t, mine = o.src && !o.kw; let k = o.src ? this.pushOf(o.src) : o.kw === 'force' ? this.pushOf('flywheel') : 1;
    if (f.book) k *= 1.3; if (f.trashT > t) k *= 1 + f.trash / 100; if (this.boxed) k *= 1.25; if (this.owed > 0 && this.has('useit')) k *= 1 + Math.min(50, this.owed) / 100;
    if (f.pile) { if (A.badneighbors && this.heapCracks) { k *= 1 + Math.min(40, this.heapCracks) / 100; this.fired1('badneighbors'); } if (this.has('noogie') && !f.held && this.mine('headlock')?.st.arms?.length) k *= 1.2; }
    if (f.air > 0) k *= (A.hangtime ? 1.3 : 1) * (1 + (N.highceiling || 0) / 100);
    if (A.seconddegree && f.burnt && !(f.charge > 0)) { k *= 1.25; this.fired1('seconddegree'); } if (A.longmemories && f === this.grudgeOn) k *= 1.4;
    if (A.livewiring && f.charge > 0) { k *= 1 + Math.min(.6, .04 * f.charge); this.fired1('livewiring'); }
    if (f.bag?.ab.ult) k *= 1 + Math.min(1, f.bag.hits / 100);
    if (A.twelverounds) k *= .8 + .05 * Math.floor((t - (this.rounds ??= t)) / 60);
    // knacks add up with each other
    let n = 0; if (N.bigtarget && f.plated) n += N.bigtarget; if (N.smallfry && !f.plated && !f.boss) n += N.smallfry; if (N.heldstill && (f.stunT > 0 || f.rootT > 0 || f.held)) n += N.heldstill; if (N.lastround && t >= 720) n += N.lastround; if (N.streetfood && this.fedT > t) n += N.streetfood; if (N.deepcracks && f.crack > 0) n += N.deepcracks * Math.min(5, f.crack); k *= 1 + n / 100;
    if (mine) { if (N.firstblood && f.boss && !f.greeted) { f.greeted = true; k *= N.firstblood; } if (N.cleanhit && this.rnd() * 100 < N.cleanhit) k *= 2; }
    return dmg * k;
  };
  // and what his hit does besides
  P.brawlOut = function (f, real, o) {
    if (real <= 0) return; this.tieHit(f, real, o);
    if (f.clamp && !this.sharing && !f.clamp.gone) { this.sharing = true; const z = f.clamp; for (const q of z.list) if (q !== f && !q.dead) this.hit(q, real * z.share, {src: 'jumpercables', kw: 'share'}); this.sharing = false; }
    const arm = f.held?.arms && !this.sharing && this.mine('headlock'); if (arm && f.held === arm.st) { this.sharing = true; this.as(arm, () => { for (const q of this.near(this.p.x, this.p.y, 120).slice(0, 12)) if (q !== f && !q.dead && !q.held) this.hit(q, real * arm.s.share / 100, {src: 'headlock', kw: 'share'}); }); this.sharing = false; }
    const b = f.bag; if (b && !this.swinging && o.kw !== 'burn' && o.src !== 'punchingbag') { this.swingBag(b, real); }
  };
  // a Tremor stores this much more of a hit
  P.stored = function (f, o) { const A = this.aug; let k = 1 + (this.knack.deafening || 0) / 100 / R.tremorShare; if (A.powersurge && o.kw === 'burn') { k *= 3; this.fired1('powersurge'); } if (A.standingonthem && f.pile) { k *= 1 + .06 * Math.min(20, f.pile.m.length); this.fired1('standingonthem'); } if (f.shook) k *= 2; return k; };
  // one attack of his on one foe, before it lands: damage
  P.attackK = function (f, o, t) {
    const A = this.aug; let k = 1; if (o.kw) return 1;
    if (A.elbowgrease && t.melee && o.src) { if (o.at.grease === undefined) { const l = this.greased ||= []; while (l.length && l[0] < this.t - 2) l.shift(); o.at.grease = Math.min(6, l.length); l.push(this.t); if (o.at.grease) this.fired1('elbowgrease'); } k *= 1 + .1 * o.at.grease; }
    if (this.mailed && t.proj) k *= 2; return k;
  };
  // and after it landed
  P.attackOn = function (f, o, t, full, by) {
    const A = this.aug; if (o.kw || !o.src) return; const tough = f.boss || f.plated;
    if (A.rubsomedirt && t.phys && tough && this.ration('dirt', 1)) { this.fire('rubsomedirt'); this.heal(1); }
    if (A.windup && t.melee && o.src !== 'haymaker' && (o.at.wound = (o.at.wound || 0) + 1) <= 10) { const h = this.mine('haymaker'); if (h?.cd > 0) { h.cd -= .05; this.fired1('windup'); } }
    if (f.dead) return;
    if (A.hardhead && t.melee && tough && this.force > R.forceMax / 2) { this.fired1('hardhead'); this.addCrack(f, 1, full, by); }
    if (A.settling && f.tremorT > 0 && (f.settle = (f.settle || 0) + 1) % 5 === 0) { this.fire('settling'); this.addCrack(f, 1, full, by); }
    if (this.mailed && t.proj) this.push(f, this.aim(f), 320);
  };
  // every 5th thing he throws is a mailbox
  P.fifth = function (src, t = this.T[src]) { if (!this.aug.somethingheavier || !src || !t?.proj || (this.mailN = (this.mailN || 0) + 1) % 5) return false; this.fire('somethingheavier'); return true; };
  P.mailbox = function (s) {
    if (!this.aug.somethingheavier) return; const end = s.end; if (end) s.end = h => { const was = this.mailed; this.mailed = !!h.mail; end(h); this.mailed = was; };          // where it lands it is still a mailbox, and what flew before it was not
    if (s.kind === 'shard' || !this.fifth(s.src, s.t || undefined)) return; s.mail = true; s.r *= 1.5; s.big = true;
  };
  // a Launch: how far, how long, and where to
  P.toss = function (f, o, heavy) {
    const A = this.aug; let k = 1; o = {...o}; if (A.glassjaw && f.crack > 0) { k = 1 + .15 * Math.min(5, f.crack); if (o.throw) o.throw *= k; this.fired1('glassjaw'); } if (f.wetT > this.t && o.throw) o.throw *= 2;
    if (A.throwafit && !heavy && !o.free && !o.to && !o.tame && !o.mirror && this.force > R.forceMax / 2) { const q = this.toughestOf(this.near(f.x, f.y, 300).filter(q => q !== f && !q.held)); if (q) { o.to = {x: q.x, y: q.y}; k *= 1.5; this.fired1('throwafit'); } }
    if (A.hangtime && !o.free) o.time = (o.time || R.airTime) + 1; f.glass = Math.max(f.air > 0 ? f.glass || 1 : 1, k); return o;
  };
  // Make Room: a full Pile lets its oldest foe go, for a new one
  P.makeSpace = function (f) {
    if (!this.aug.makeroom || !this.heap || this.heap.m.length < this.pileCap() || f.fixed || f.held || f.pile || !this.ration('room', 4)) return; const q = this.heap.m.find(q => !q.boss && !q.held && !(q.air > 0)); if (!q) return; const c = this.farCrowd(100, 160); this.unpile(q); if (!c) return; this.fire('makeroom'); this.boom('hook', q.x, q.y, 40, {ang: Math.atan2(c.y - q.y, c.x - q.x)}); this.hurl(q, c.x, c.y, {src: this.heap?.src, dmg: this.pow * 4, time: .8, wide: 1.3});
  };
  P.baitFor = function (f) {
    if (f.boss || f.wall) return null; if (this.aug.huddled && f.charge > 0 && !f.pile && this.heap) return this.heap; if (this.baits) for (const z of this.baits) if (dist(z.x - f.x, z.y - f.y) < z.bait + z.r) return z; return null;
  };
  P.quickNow = function () { return this.mul.tempo * this.haste1(); };          // how fast an ability with a clock of its own gets ready, as stepKit() does it for the others
  P.haste1 = function () { return this.pumped > this.t ? 1 + (this.knack.adrenaline || 0) / 100 : 1; };          // Got the Shakes
  P.stride1 = function () { const A = this.aug, w = this.mine('flywheel'); let k = this.haste1(); if (A.holdontight && w && (w.st.on > 0 || w.st.door > 0)) k *= 1.4; if (A.crowdsurfing && this.heap) k *= .85; return k; };
  P.braced1 = function () { const p = this.p, N = this.knack; return (this.skullT > this.t ? .8 : 1) * (this.drumming ? .75 : 1) * (N.stubborn && p.hp < p.maxHp * .3 ? 1 - N.stubborn / 100 : 1); };

  P.stepBrawl = function (dt) {
    this.stepAgain(); this.stepEndless(dt);
    const A = this.aug, p = this.p; if ((this.brawlK = (this.brawlK || 0) - dt) <= 0) {
      this.brawlK = .1; this.boxed = this.has('closedcircuit') && this.zones.some(z => z.kind === 'fusebox' && dist(z.x - p.x, z.y - p.y) < 200); const b = this.zones.filter(z => z.bait > 0); this.baits = b.length ? b : null;
      let n = 0; if (A.badneighbors && this.heap) for (const f of this.heap.m) n += f.crack; this.heapCracks = n; if (this.drumming && !this.mine('drumroll')) this.drumming = false;
      if (A.huddled && this.heap) for (const f of this.near(this.heap.x, this.heap.y, 60).slice()) if (f.charge > 0 && !f.pile && !f.boss && !(f.air > 0) && this.pileAdd([f], {src: f.burnSrc})) this.fire('huddled');
    }
    if (A.boilingover && (this.boilK = (this.boilK || 0) - dt) <= 0) { this.boilK = .5; let n = 0; for (const f of this.near(p.x, p.y, R.forceNear)) if (f.charge > 0 && ++n >= 10) break; if (n) { this.fired1('boilingover'); this.addForce(.25 * n); } }
    if (A.airmail && (this.mailK = (this.mailK || 0) - dt) <= 0) { this.mailK = .25; for (const f of this.foes) if (!f.dead && f.air > 0 && f.charge > 0) { let n = 0; for (const q of this.near(f.x, f.y, 62).slice()) if (q !== f && !(q.air > 0) && this.touch(q, 'mail', .24)) { this.addCharge(q, 1, 0, {perStack: f.burn / f.charge, src: f.burnSrc, ready: true}); n++; } if (n) this.fired1('airmail'); } }
    if (A.turncoat && this.heap && (this.coatK = (this.coatK || 0) - dt) <= 0) { this.coatK = 1; const c = this.toughestOf(this.heap.m.filter(f => !f.boss)); if (c) { const l = this.near(c.x, c.y, 260).filter(q => !q.pile && !q.held).sort((a, b) => (a.x - c.x) ** 2 + (a.y - c.y) ** 2 - (b.x - c.x) ** 2 - (b.y - c.y) ** 2).slice(0, 3), src = this.heap.src; if (l.length) this.fire('turncoat'); for (const q of l) { this.boom('jab', q.x, q.y, 34, {ang: Math.atan2(q.y - c.y, q.x - c.x), x0: c.x, y0: c.y}); this.hit(q, this.pow * 3 * this.pays('grip'), {src, kw: 'pile'}); } } }
    const v = A.leapfrog && this.mine('skyvault'); if (v && this.closeBy >= 8 && !(p.air > 0) && this.t > (v.st.frog || 0) && this.goOff(v)) { v.st.frog = this.t + 4; this.fire('leapfrog'); }
    const r = A.anyonewilldo && this.mine('ragdoll'); if (r && !(r.st.on > 0) && this.t > (r.st.any || 0) && this.near(p.x, p.y, p.r + 6).some(f => this.canGrab(f)) && this.goOff(r)) { r.st.any = this.t + 3; this.fire('anyonewilldo'); }
  };
  // a new foe
  P.arrive = function (f) { if (this.aug.finecracks && !f.fixed && !f.final && !f.wall && (this.came = (this.came || 0) + 1) % 3 === 0) { this.fire('finecracks'); f.crack = Math.min(2, this.crackAt(f) - 1); f.crackDmg = this.pow * .5; } };
  // Crowd Surfing: the Pile is under his feet, wherever he goes
  P.surf = function (c, dt) { const p = this.p; let i = 0; this.fired1('crowdsurfing'); for (const f of c.m) { if (f.boss || f.air > 0 || f.held) continue; const a = f.id * 2.4, r = 14 + (i++ % 12) * 6, k = Math.min(1, dt * 9); f.x += (p.x + Math.cos(a) * r - f.x) * k; f.y += (p.y + Math.sin(a) * r * .7 - f.y) * k; } };

  // ── Signature Move: one ability he picks
  P.signChoice = function () { return {kind: 'sign', options: this.abilities.filter(a => !a.silent && a.id !== this.H.first && !a.def.quiet).map(a => ({type: 'sign', id: a.id, ab: a}))}; };
  // when he gives that ability up he chooses again, as he does for the cards in ties.js
  const untie = P.untie; P.untie = function (id) { untie.call(this, id); if (this.sign === id) { this.sign = null; this.pending.unshift({kind: 'sign'}); } };
  const open = P.openChoice; P.openChoice = function (q) { if (q.kind !== 'sign') return open.call(this, q); const c = this.signChoice(); if (c.options.length) this.choice = c; };
  // the pace and the damage of an ability that cards of his change by themselves, at the end of recount()
  P.personal = function (ab, s) {
    const N = this.knack, sig = this.sign; let pace = 1 + (ab.quick || 0) / 100; if (sig) { if (sig === ab.id) pace *= SIGN.pace; if (s.dmg) s.dmg *= sig === ab.id ? SIGN.dmg : SIGN.rest; }
    if (N.knownfor && ab === this.known) { if (s.dmg) s.dmg *= 1 + N.knownfor / 100; if (s.boost) s.boost *= 1 + N.knownfor / 100; } for (const k of ['cd', 'gap', 'grow']) if (s[k]) s[k] /= pace; if (ab.id === 'immovable' || ab.id === 'loosecable') s.pace = pace;
  };
  P.famous = function () { let b = null; for (const a of this.abilities) if (!a.silent && a.id !== this.H.first && (!b || a.rank > b.rank)) b = a; return b; };
  // ── how often a card that belongs to one ability comes up
  P.ownK = function (a) { const id = a.own; if (!id) return 1; return (this.augs.some(x => AUG[x].own === id || this.tied[x] === id) ? OWN_KIN : 1) * (this.sign === id ? SIGN_KIN : 1) * (1 + (this.knack.askaround || 0) / 100); };
}
