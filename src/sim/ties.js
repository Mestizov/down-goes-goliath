import {AUG} from '../data/augments.js';
// Cards that go on ONE of his abilities, whichever he likes: whatever he happened to find can become the build. All three fighters have some (`tie: true` in their data), and each
// fighter's own file does what they do. This one holds what is the same for all: the choice, how often they come up, and what happens when the ability goes.
//
// A card:   {kind: 'tie', tie: true, sort: (w, ab) => may it go on this ability?, text: '... {x} ...'}      {x} is the ability's name, or "the ability you pick" before he has chosen
//           note: (w, ab) => one more sentence for this ability, where the card works a little differently on it. ab is undefined until he has chosen
//           find: true   a rare find, all run long: no more often once an ability has a card, and its rarity still counts late in the run
//           It changes WHEN the ability goes off or WHAT it sets off. None of them only adds damage.
// w.tied      {card: ability}, both ids      tiesOn(ability)   the cards on it, Talus's Signature Move with them
// tie(card, ability)   puts one on, or moves it, and then calls onTie(card, ability, the one it was on), where a fighter has that
// Several can go on the same ability: that is the build. The ability he starts with never gets one. When he gives the ability up, he chooses again where they go.
export const TIES = {odds: 1, more: 2, rank: 2.2};          // how much more often: a card like this · once an ability has one · the ranks of an ability that has one

export function installTies(W) {
  const P = W.prototype;
  P.initTies = function () { this.tied = {}; };
  // "every nth foe it kills": kills that come before the card may go off again are kept for the next time, and up to n of those left over. One blast can kill far more than n
  P.leftOver = (kills, n) => Math.min(kills - n, n);
  P.tiesOn = function (id) { return this.augs.filter(c => this.tied[c] === id || c === 'signaturemove' && this.sign === id); };
  // has he taken a card for this ability already, of this kind or one that was made for it?
  P.cared = function (id, but) { return this.augs.some(c => c !== but && (this.tied[c] === id || c === 'signaturemove' && this.sign === id || AUG[c].own === id || AUG[c].kind === 'own' && !!AUG[c].needs?.includes(id))); };
  P.canTie = function (c, ab) { return !ab.silent && ab.id !== this.H.first && (!c.sort || !!c.sort(this, ab)); };
  // where a card can go: the ability that has cards already first, then by rank
  P.tieList = function (c) { return this.abilities.filter(a => this.canTie(c, a)).sort((a, b) => this.cared(b.id) - this.cared(a.id) || b.rank - a.rank); };
  P.tieWorks = function (c) { if (!this.aug[c.id]) return this.tieList(c).length > 0; const ab = this.abilities.find(a => a.id === this.tied[c.id]); return !!ab && this.canTie(c, ab); };
  P.tieOdds = function (c) { return TIES.odds * (!c.find && this.tieList(c).some(a => this.cared(a.id)) ? TIES.more : 1); };
  // the ability a card is on, or the only one it could go on. Nothing while that is still to be chosen
  P.tiedTo = function (c) { if (this.aug[c.id]) return this.abilities.find(a => a.id === this.tied[c.id]); const l = this.tieList(c); return l.length === 1 ? l[0] : undefined; };
  P.tieName = function (c) { return this.tiedTo(c)?.def.name || 'the ability you pick'; };
  P.tie = function (card, id) { const was = this.tied[card]; this.tied[card] = id; this.recount(); this.onTie?.(card, id, was); };
  // the cards that are on nothing: he chooses one ability for all of them. One that can't go there he puts on another, and with none it can go on it waits for one
  P.loose = function () { return this.augs.filter(c => AUG[c].tie && !this.tied[c]); };
  P.tieChoice = function () { const cards = this.loose(), l = [...new Set(cards.flatMap(c => this.tieList(AUG[c])))]; return {kind: 'tie', cards, options: l.map(a => ({type: 'tie', id: a.id, ab: a, cards: cards.filter(c => this.canTie(AUG[c], a))}))}; };
  P.takeTie = function (cards, id) { const ab = this.abilities.find(a => a.id === id); for (const c of cards) if (this.canTie(AUG[c], ab)) this.tie(c, id); if (this.loose().some(c => this.tieList(AUG[c]).length)) this.askTies(); };          // a card that can't go there is asked about again, if it can go on another
  // an ability he gave up, or that One Fist stopped, lets go of its cards
  P.untie = function (id) { for (const c in this.tied) if (this.tied[c] === id) this.tied[c] = null; this.askTies(); };
  // it changed (Unleashed, it never rests any more), so a card on it may have nothing left to do there: he chooses again. With no other ability for the card it stays, until he learns one
  P.retie = function (ab) { for (const c in this.tied) if (this.tied[c] === ab.id && AUG[c].tie && !this.canTie(AUG[c], ab) && this.tieList(AUG[c]).length) this.tied[c] = null; this.askTies(); };
  P.askTies = function () { if (this.loose().length && !this.pending.some(q => q.kind === 'tie')) this.pending.unshift({kind: 'tie'}); };
  const gain = P.gain; P.gain = function (id) { const ab = gain.call(this, id); for (const a of this.abilities) this.retie(a); if (this.loose().length) this.askTies(); return ab; };
}
