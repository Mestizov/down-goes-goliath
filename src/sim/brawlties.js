import {R} from '../data/keywords.js';
import {len as dist} from './len.js';
import {K} from './kit.js';
// What Talus's cards do that go on an ability he chose (data/more.js, `tie`; the choice itself is in ties.js). Two make it go off when something else happens (`again`), one gives something each time it
// goes off, and three work on its hits and kills. All of them also raise what it and everything it sets off deal (PUSH.tie, in pushOf), or on a late street nobody would feel them.
//   usedT(ab)              an ability went off by itself        goOff(ab, go)   a card set one off: counted like any other use        tieHit(f, real, o)   a hit of his landed, `real` is what it took
// What these cards send out carries `made`, and never counts for them again. Each has a longest rate, which its text names.
const ONCE = new Set(['skyvault', 'flashpoint', 'overdrive', 'debris', 'breakapart', 'ragdoll', 'flywheel', 'headlock', 'suplex', 'punchingbag']);          // under One Fist these go off once
const WALK = 'walkitoff';          // it deals no damage: while some of a hit is still to come, all his attacks count as its hits
export function installBrawlTies(W) {
  const P = W.prototype;
  P.tieEvery1 = function (card, sec) { const L = this.tieLast ||= {}; if (this.t - (L[card] ?? -99) < sec) return false; L[card] = this.t; this.fire(card); return true; };
  // ready at once. One that is still going starts over the moment it is done (`more`, kit.js). That is a use like any other: `counts`, because stepKit() leaves out a use that comes from `more`
  P.again = function (card, sec) { const ab = this.aug[card] && this.mine(this.tied[card]); if (!ab || ab.more || !(ab.cd > .25 || ab.st.on > 0) || !this.tieEvery1(card, sec)) return; ab.more = ab.counts = true; };
  // one more use. True when And Another One makes it go off again
  P.tally = function (ab) { ab.casts++; const n = this.knack.onemore; return n > 0 && ab.casts % n === 0; };
  P.went = function (ab) { if (this.tally(ab)) ab.more = true; this.saw(ab); };
  P.goOff = function (ab, go = () => K[ab.id].cast(this, ab, ab.s)) { let ok; this.as(ab, () => { ok = go() !== false; if (!ok) return; this.went(ab); if (ab.twice && !ONCE.has(ab.id)) this.later(.2, () => { if (go() !== false) this.went(ab); }); }); return ok; };
  P.usedT = function (ab) {
    if (ab.counts) { ab.counts = false; if (this.tally(ab)) ab.more = true; } this.saw(ab); if (ab.twice && !ONCE.has(ab.id)) this.later(.2, () => this.went(ab));          // One Fist: the second time is a use too
  };
  P.saw = function (ab) {
    if (ab.id === this.H.first && this.aug.onnine && (this.nine = (this.nine || 0) + 1) % 9 === 0) this.again('onnine', 2);
    if (this.aug.crowdpleaser && this.tied.crowdpleaser === ab.id && this.tieEvery1('crowdpleaser', 1)) this.addForce(8);
  };
  // one that never stops does not go off any more: every 3 seconds count as a use for Crowd Pleaser
  P.endless = ab => ab.id === 'debris' && ab.rank >= 5 || ab.ult && ['overdrive', 'flywheel', 'manholecover'].includes(ab.id);
  P.stepEndless = function (dt) { const ab = this.aug.crowdpleaser && this.mine(this.tied.crowdpleaser); if (ab && this.endless(ab) && (ab.st.beat3 = (ab.st.beat3 || 0) + dt) >= 3 && this.nearest(300)) { ab.st.beat3 = 0; if (this.tieEvery1('crowdpleaser', 1)) this.addForce(8); } };
  P.tieSore = function () { if (this.aug.personal) this.again('personal', 3); };
  P.ofIts = function (card, o) { const id = this.aug[card] && this.tied[card]; return !!id && !!o.src && (o.src === id || id === WALK && this.owed > 0) && !!this.mine(id); };
  P.tieHit = function (f, real, o) {
    if (o.made) return;
    if (f.hp <= 0) { const full = real - f.hp;          // the kill itself comes right after this
      if (this.ofIts('doitagain', o) && (this.tieKills = (this.tieKills || 0) + 1) % 10 === 0) this.later(0, () => this.again('doitagain', 2));          // a moment later: in the ability's own turn its wait has not started yet
      if (this.ofIts('thrownout', o) && !f.boss && !f.fixed && !(f.held && !f.held.arms) && this.ration('thrownout', 3)) {
        const id = this.tied.thrownout, o2 = {src: id, kw: 'share', made: true}; this.later(0, () => {
          const c = this.farCrowd(90, 60, f); if (!f.dead || !c) return; this.fire('thrownout');
          this.throwBody(f, c.x, c.y, {src: id, speed: 620, dmg: full, hits: q => this.hit(q, full * .5, o2), end: h => { this.boom('slam', h.x, h.y, 80, {small: true}); for (const q of this.near(h.x, h.y, 80 * this.mul.area).slice(0, 16)) if (!q.dead && !q.held) this.hit(q, full, o2); }});
        });
      }
      return;
    }
    if (o.kw) return;
    if (this.ofIts('mixedarts', o) && this.touch(f, 'mixed', 1)) this.mix(f, real, this.tied.mixedarts);
    if (this.ofIts('passiton', o) && this.touch(f, 'passed', .5)) {
      const id = this.tied.passiton, l = this.near(f.x, f.y, 130).filter(q => q !== f && !q.dead && !q.held).sort((a, b) => dist(a.x - f.x, a.y - f.y) - dist(b.x - f.x, b.y - f.y)).slice(0, 2); if (l.length) this.fired1('passiton');
      for (const q of l) this.hit(q, real * .5, {src: id, kw: 'share', made: true});
    }
  };
  // Mixed Martial Arts: the keyword of his highest-ranked other ability, but Pile Driver
  P.other1 = function (id) { let b = null; const own = this.abilities.find(a => a.id === id)?.def.home; for (const a of this.abilities) if (a.id !== id && a.id !== this.H.first && !a.silent && a.def.home !== own && this.keys.has(a.def.home) && (!b || a.rank > b.rank)) b = a; return b ? b.def.home : own === 'crack' ? null : 'crack'; };
  P.mix = function (f, real, id) {
    const k = this.other1(id), by = {src: id}; if (!k) return; this.fired1('mixedarts');
    if (k === 'crack') this.addCrack(f, 1, real, by); else if (k === 'charge') this.addCharge(f, 1, real, by); else if (k === 'tremor') this.addTremor(f, real, by); else if (k === 'pile') { if (!f.pile && !f.held) this.pileAdd([f], by); } else if (k === 'force') this.addForce(.5);
    else if (this.ration('mixup', 8)) this.launch(f, {src: id, dmg: real, ang: this.aim(f), throw: 50});
  };
}
