import {D} from '../data/oathless.js';
// What Oathless's cards do that go on an ability he chose (data/oathless.js, `tie`; the choice itself is in ties.js). Two moments start them:
//   used(ab)          the ability went off, by itself or because a card made it go off at once (`atOnce`). What a card or Muscle Memory made it do counts too (`useOnce`), but not a use whose card says that it doesn't set off other cards (`mute`)
//   tieKill(id, o)    it killed a foe. Wolves and Afterimages that one of these cards sent (`made`) are not counted
// Three Unleashed abilities never stop: for them `used` comes every 2 seconds, and "ready at once" makes them go off one time more (`atOnce`).
// Each card has a longest rate (`tieEvery`): however fast the ability is, it can't happen more often than its card says.
const NEVER = new Set(['thousandcuts', 'wolftrap', 'loosethepack']), ODD = new Set(['secondthought', 'longstride']);

export function installOathTies(W) {
  const P = W.prototype, on = (w, card, id) => w.aug[card] && w.tied[card] === id;
  P.stops = function (ab) { return !(ab.ult && NEVER.has(ab.id)); };
  // may this card do it now? card: whose turn it is · sec: how long until it may again
  P.tieEvery = function (card, sec) { const L = this.tieLast ||= {}; if (this.t - (L[card] ?? -99) < sec) return false; L[card] = this.t; this.fire(card); return true; };
  // his own turn sets its wait once it is over (kit.js), so a card that makes an ability ready in the middle of its turn does it a moment later
  P.readyNow = function (ab) { if (this.turn === ab) this.later(0, () => { ab.cd = 0; }); else ab.cd = 0; };
  // ready at once. Those that wait for a turn or for steps, and those that never stop, go off right now instead, and that is a use like any other
  P.atOnce = function (id) { const ab = this.find(id); if (!ab || id === 'wrongone' /* no card makes it ready sooner */) return; if (!this.stops(ab) || ODD.has(id)) this.useOnce(ab, 1); else this.readyNow(ab); };
  // a use that a card or Muscle Memory made: it counts like any other, if there was somebody in reach. by: as in echo
  P.useOnce = function (ab, share, by) { const was = this.mixed[ab.id], last = this.lastKind; this.kindNow(ab); if (this.echo(ab, share, by) === false) { this.mixed[ab.id] = was; this.lastKind = last; return false; } this.as(ab, () => this.used(ab)); return true; };
  // his highest-ranked Attack ability, for the cards that make it go off
  P.bestBlade = function (but) { let b = null; for (const a of this.abilities) if (a !== but && !a.silent && a.def.type === 'blade' && a.id !== 'afterimage' && !(this.aug.allfootwork && a.id === 'firstcut') && (!b || a.rank > b.rank)) b = a; return b; };
  P.used = function (ab) {
    const id = ab.id, A = this.aug; if (this.cur?.copy) return; if (A.lowstance && ab.def.type === 'trap') { this.hotT = this.t + D.lowFor; this.fire('lowstance'); }
    if (on(this, 'neveralone', id) && this.tieEvery('neveralone', D.aloneGap)) this.sendOut(1, {src: id, made: true});
    if (on(this, 'onething', id)) { const b = this.bestBlade(ab); if (b && this.tieEvery('onething', D.thingGap)) this.later(.15, () => this.echo(b, D.thing, null, true)); }
    if (on(this, 'swordsays', id) && (ab.st.says = (ab.st.says || 0) + 1) >= D.says && this.tieEvery('swordsays', D.saysGap)) { ab.st.says = 0; const f = this.nearest(D.outLen); this.letOut(f ? this.aim(f) : this.p.face, true); }
  };
  P.tieKill = function (id, o) {
    if (o.made || !this.tied || this.cur?.mute) return; if (on(this, 'morewhere', id)) this.tieKills = (this.tieKills || 0) + 1;          // stepMore does the rest
    if (on(this, 'calltheothers', id) && this.ration('others', D.others)) { this.fire('calltheothers'); this.pack(1, this.wolfDmg(), id, {made: true}); }
  };
  P.tieCounter = function () { if (this.aug.speaksecond) { this.fire('speaksecond'); this.atOnce(this.tied.speaksecond); } };
  P.tieDash = function () { if (this.aug.passingby && this.tieEvery('passingby', D.byGap)) this.atOnce(this.tied.passingby); };
  // kept until it can go off: a use whose foes die before the card may go off again would lose them otherwise
  P.stepMore = function () {
    const n = this.tieKills, t = this.t, L = this.tieLast ||= {}; if (!(n >= D.where) || t - (L.morewhere ?? -99) < D.whereGap || t < this.moreAt) return; const ab = this.aug.morewhere && this.find(this.tied.morewhere); if (!ab) return;
    const now = !this.stops(ab) || ODD.has(ab.id); if (!now && !(ab.cd > .25)) return; this.tieKills = this.leftOver(n, D.where);
    if (now && !this.useOnce(ab, 1)) { this.tieKills = n; this.moreAt = t + .1; return; }          // nobody in its reach: it waits for somebody
    L.morewhere = t; this.fire('morewhere'); if (!now) this.readyNow(ab);
  };
  P.stepKnow = function () {
    if (!(this.wolfKills >= D.know) || this.t - this.packT < D.knowGap || !this.aug.theyknowtheway || !this.nearest(D.wolfRange)) return; const a = this.find('loosethepack'); if (!a) return;
    this.wolfKills = this.leftOver(this.wolfKills, D.know); this.packT = this.t; this.fire('theyknowtheway'); this.echo(a, 1);
  };
  P.stepTies = function (dt) { this.stepMore(); this.stepKnow(); for (const ab of this.abilities) if (!ab.silent && !this.stops(ab) && (ab.st.beat = (ab.st.beat || 0) + dt) >= 2 && this.nearest(300)) { ab.st.beat = 0; this.kindNow(ab); this.used(ab); } };
}
