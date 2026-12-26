import {PER} from '../data/attrs.js';
import {AUG} from '../data/augments.js';
import {KNACK} from '../data/knacks.js';
import {otherKey} from '../data/unleashed.js';
// The powers of a fighter who has them (data/attrs.js). this.have: the points of each. this.now: how much of that counts at this moment
export function installAttrs(W) {
  const P = W.prototype;
  // the points of each, with `more` on top: what a card would add
  P.points = function (more = {}) {
    const out = {}, L = this.H.attrs || [], add = (o, k = 1) => { for (const id in o || {}) if (id in out) out[id] += o[id] * k; };
    for (const a of L) out[a.id] = (a.base || 0) + a.step * (this.body[a.id] || 0); add(more);
    for (const id of this.augs) add(AUG[id].attr); for (const id in this.knack) add(KNACK[id].attr, this.knack[id]);
    const was = {...out}; for (const id of this.augs) for (const t of [AUG[id].turn || []].flat()) if (t.from in was && t.to in out) out[t.to] += Math.max(0, was[t.from]) * t.share;          // from what it was before any of these, so two that point at each other do not run away
    for (const id in out) out[id] = Math.max(0, out[id]); return out;
  };
  P.attr = function (id) { return id === 'best' ? Math.max(0, ...Object.values(this.now)) : this.now[id] || 0; };
  // what an ability grows from. fork: the side he chose · link: the Boon that Unleashed it, or nothing
  P.scaleOf = function (def, fork, link) {
    const s = {...(fork && def[fork].scale || def.scale)}; if (link) { const u = def.ult.scale, more = typeof u === 'function' ? u(otherKey(def.id, link)) : u; for (const k in more || {}) s[k] = (s[k] || 0) + more[k]; } return s;
  };
  P.growth = function (scale, vals = this.now) { let g = 1; for (const k in scale) g += scale[k] * (k === 'best' ? Math.max(0, ...Object.values(vals)) : vals[k] || 0) / PER; return g; };
  P.liveNow = function () { for (const a of this.H.attrs) this.now[a.id] = a.live ? Math.max(0, a.live(this, this.have[a.id])) : this.have[a.id]; };
  P.countAttrs = function () { this.have = this.points(); this.now ||= {}; if (this.H.attrs) this.liveNow(); };
  // The numbers of an ability that is out are rewritten where they are: a lasting one keeps hold of them
  P.stepAttrs = function (dt) {
    if ((this.attrK = (this.attrK || 0) - dt) > 0) return; this.attrK = .25; this.liveNow();
    for (const ab of this.abilities) { const g = this.growth(ab.scale), k = g / ab.grown; if (Math.abs(k - 1) < .005) continue; if (ab.s.dmg) ab.s.dmg *= k; if (ab.s.boost) ab.s.boost *= k; ab.grown = g; }
  };
  // For the cards: what an ability deals at this rank, with everything counted in full. o: fork, more (points a card would add), boost (extra damage the card gives)
  P.dmgAt = function (ab, rank, o = {}) {
    const fork = 'fork' in o ? o.fork : ab.fork, link = ab.ult ? ab.with : null, low = this.knack.underdog && this.lowest() === ab ? this.knack.underdog / 100 : 0, top = this.knack.practice && this.highest() === ab ? this.knack.practice / 100 : 0, s = this.numbers(ab.def, rank, true, ab.ult, (ab.boost || 0) + low + top + (o.boost || 0), {bare: true}), scale = this.scaleOf(ab.def, fork, link), flat = s.dmg || 0;
    const pts = this.points(o.more); return {flat, scale, pts, dmg: flat * this.growth(scale, pts), share: Object.fromEntries(Object.entries(scale).map(([k, w]) => [k, flat * w / PER]))};
  };
}
