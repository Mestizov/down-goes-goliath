import {D} from '../data/oathless.js';
// What Oathless's cards do that go on an ability he chose (data/oathless.js, `tie`; the choice itself is in ties.js). Two moments start them:
//   used(ab)          the ability went off by itself. A copy (`cur.copy`) is not counted, so nothing here can set itself off
//   tieKill(id, o)    it killed a foe. Wolves and Afterimages that one of these cards sent (`made`) are not counted
// Three Unleashed abilities never stop: for them `used` comes every 2 seconds, and "ready at once" makes them go off one time more (`atOnce`).
// Each card has a longest rate (`tieEvery`): however fast the ability is, it can't happen more often than its card says.
const NEVER = new Set(['thousandcuts', 'wolftrap', 'loosethepack']), ODD = new Set(['secondthought', 'longstride']);

export function installOathTies(W) {
  const P = W.prototype, on = (w, card, id) => w.aug[card] && w.tied[card] === id;
  P.stops = function (ab) { return !(ab.ult && NEVER.has(ab.id)); };
  // may this card do it now? card: whose turn it is · sec: how long until it may again
  P.tieEvery = function (card, sec) { const L = this.tieLast ||= {}; if (this.t - (L[card] ?? -99) < sec) return false; L[card] = this.t; this.fire(card); return true; };
  // ready at once. Those that wait for a turn or for steps, and those that never stop, go off right now instead
  P.atOnce = function (id) { const ab = this.find(id); if (!ab) return; if (!this.stops(ab) || ODD.has(id)) this.echo(ab, 1); else ab.cd = 0; };
  P.used = function (ab) {
    const id = ab.id, A = this.aug; if (this.cur?.copy) return;
    if (on(this, 'neveralone', id) && this.tieEvery('neveralone', D.aloneGap)) this.sendOut(1, {src: id, made: true});
    if (on(this, 'onething', id)) { let b = null; for (const a of this.abilities) if (a !== ab && !a.silent && a.def.type === 'blade' && a.id !== 'afterimage' && !(A.allfootwork && a.id === 'firstcut') && (!b || a.rank > b.rank)) b = a; if (b && this.tieEvery('onething', D.thingGap)) this.later(.15, () => this.echo(b, D.thing)); }
    if (on(this, 'swordsays', id) && (ab.st.says = (ab.st.says || 0) + 1) >= D.says && this.tieEvery('swordsays', D.saysGap)) { ab.st.says = 0; const f = this.nearest(D.outLen); this.letOut(f ? this.aim(f) : this.p.face, true); }
  };
  P.tieKill = function (id, o) {
    if (o.made || !this.tied) return; if (on(this, 'morewhere', id) && (this.tieKills = (this.tieKills || 0) + 1) >= D.where && this.tieEvery('morewhere', D.whereGap)) { this.tieKills = 0; this.atOnce(id); }
    if (on(this, 'calltheothers', id) && this.ration('others', D.others)) { this.fire('calltheothers'); this.pack(1, this.wolfDmg(), id, {made: true}); }
  };
  P.tieCounter = function () { if (this.aug.speaksecond) { this.fire('speaksecond'); this.atOnce(this.tied.speaksecond); } };
  P.tieDash = function () { if (this.aug.passingby && this.tieEvery('passingby', D.byGap)) this.atOnce(this.tied.passingby); };
  P.stepTies = function (dt) { for (const ab of this.abilities) if (!ab.silent && !this.stops(ab) && (ab.st.beat = (ab.st.beat || 0) + dt) >= 2 && this.nearest(300)) { ab.st.beat = 0; this.used(ab); } };
}
