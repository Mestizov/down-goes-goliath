import {LATE} from '../data/heroes.js';
import {RANKS, SLOTS} from '../data/abilities.js';
import {AUG, MASTER, FIGHT} from '../data/augments.js';
import {MOMENT_OF, R, KW} from '../data/keywords.js';
import {ULT, WAKES, path} from '../data/unleashed.js';
import {ATTR} from '../data/ways.js';
import {rng} from './rng.js';
import {ONE_SIDE} from '../data/more.js';
import {otherSide} from './kit.js';
import {TIES} from './ties.js';
// Level-ups, augments, chests. The odds never change during a run: no pity, no ramps.
//   Owned abilities get the source's own check (30% on odd levels, 60% on even, rolled twice), then the rest is drawn from
//   everything you could still take. A new ability of a keyword you have counts 1.6 times (with `focus`, heroes.js: once, and 1.2 times more for each he has picked of it, so a build can find its own); a stat
//   counts what its twin in Vampire Survivors does (`rarity`, 100 = 1, as much as an ability). What leads to an Unleashed form counts
//   for more: twice for a link that one of his abilities needs and for an ability whose link he holds, one and a half times for an ability whose link he could still get.
//
// What CAN be offered opens up as he does. Nothing is ever offered that names a keyword he does not have, with one exception: an
// ability that STARTS a keyword (no `needs`), which is how he gets one, and its card says so.
//   the first two picks   only `first` abilities: they start a keyword and need nothing else to make sense
//   from the third        the rest of the keywords he has: what spends them, what feeds on them
//   an Augment            five of Talus's bring a keyword of their own (`feeds`), which may be a fourth one
//   three keywords        no new ones turn up, so the rest of the run goes into making those three work together
//   from outside          on Normal, once he has three keywords or six abilities, one screen in two holds an ability from outside the build. With a free slot it
//                         comes at the rank of his best one, up to 4; with none it takes the place, and the rank, of one he gives up. On Normal the
//                         source's own check for owned abilities works a third as often from his third ability on (`ownedLess`), so a plan made before the run is not enough
//   stats                 from the first level-up (heroes.js, `statsFrom`)
export const ODDS = {ownedOdd: .3, ownedEven: .6, kin: 1.6, more: 1.2, stat: 1, fit: 2, near: 1.5, wake: 5, outside: .5, strayMax: 4, ownedLess: 1 / 3, own: 1.5, ownMore: 2, fitDeck: 3.5, lateFrom: 420, needy: 3.5, tieTalus: .7};          // the last three: Nightveil's. own: a Boon made for one ability · fitDeck: a link that Unleashes one, which is harder to meet among a hundred Boons          // how many keywords a run may hold, and how many abilities make up the opening, is the character's own (heroes.js)
// Cards that would do nothing are never offered: a keyword nobody puts on foes, a tag none of his attacks have, a rule another card has replaced.
export const SHOTS_FROM = 630, ARMOR_FROM = 420;          // when the street starts to send enough foes that shoot, and enough in armor, for a card about them to be worth taking
export function installOffers(W) {
  const P = W.prototype;
  // Talus: every run is dealt a part of his cards (STREET, `pool`), so two runs in a row are not made of the same ones. The same share of each keyword's abilities, of each kind of Augment and of the
  // Knacks. What Unleashes an ability in the deal is always in it, and so are the cards that belong to one. `out` is what this run goes without
  P.dealPool = function () {
    const share = this.street.pool ?? 1; this.out = new Set(); if (!this.ways || share >= 1) return; const rnd = rng(this.seed * 7919 + 13), H = this.H, drop = (l, keep = () => false) => { const n = l.length - Math.ceil(l.length * share), free = l.filter(x => !keep(x)); for (let i = 0; i < n && free.length; i++) this.out.add(free.splice(rnd.int(free.length), 1)[0].id); };
    for (const k of H.keys) drop(H.abilities.filter(d => d.home === k), d => d.id === H.first); const wakes = a => (WAKES[a.id] || []).some(id => id !== H.first && !this.out.has(id));
    for (const kind of ['link', 'deep', 'tag', 'change']) drop(H.augments.filter(a => a.kind === kind), wakes); for (const a of H.augments) if (a.own && this.out.has(a.own)) this.out.add(a.id); drop(H.knacks);
  };
  P.openChoice = function (q) {
    if (q.kind === 'level') { if (this.H.levels.includes(q.level) || q.augment) this.choice = this.augmentChoice(q); else this.choice = this.abilityChoice(q); this.choice.level = q.level; }
    else if (q.kind === 'augment') { this.choice = this.augmentChoice({...q, level: this.level}); this.choice.level = this.level; } else if (q.kind === 'lean') this.choice = this.leanChoice(); else if (q.kind === 'master') this.choice = this.masterChoice(q); else if (q.kind === 'chest') this.choice = this.chest(q); else if (q.kind === 'tie') this.choice = this.tieChoice(); else if (q.kind === 'gear') { const it = q.item, id = it.named || it.base; this.choice = {kind: 'gear', item: it, options: [{type: 'wear', id, item: it}, {type: 'stow', id, item: it}]}; } else if (q.kind === 'fork') { if (q.ab.rank !== 2) return; this.choice = this.forkChoice(q.ab); }
    if (this.choice && !this.choice.options.length) this.choice = null;
  };
  P.forkChoice = function (ab) { return {kind: 'fork', ab, options: ['a', 'b'].map(k => ({type: 'fork', ab, fork: k, id: ab.id + ':' + k, starts: (ab.def[k].makes || []).find(x => !this.keys.has(x))}))}; };
  // Normal: a kind of card for each slot, then a card of that kind, then its rarity (`tier`). The numbers are the character's own (heroes.js, `deal`)
  // Two abilities at rank 5: from then on a new ability comes at rank 3 or more, and screens hold more of what changes the build and less of what only adds to it (heroes.js, LATE)
  P.isGrown = function () { return this.abilities.filter(a => a.rank >= RANKS).length >= LATE.at; };
  P.dealt3 = function () {
    const D = this.deal, G = this.isGrown() ? LATE : null, L = this.lull, out = [], used = new Set(this.passed), held = new Set(this.abilities.map(a => a.id)), few = this.abilities.length < this.H.opening;
    const one = (l, wt = () => 1) => { l = l.filter(d => !used.has(d.id)); let s = 0; for (const d of l) s += wt(d); let r = this.rnd() * s; for (const d of l) { r -= wt(d); if (r <= 0) return d; } return l[l.length - 1]; };
    const tier = odds => { const up = 1 + this.dry * D.luck, w = odds.map((x, i) => i > 1 ? x * up : x); let r = this.rnd() * w.reduce((a, b) => a + b, 0), i = 0; while (i < 3 && (r -= w[i]) > 0) i++; return i; };
    const lists = {
      rank: this.abilities.filter(a => a.rank < RANKS && this.sound(a)), fresh: this.abilities.length < SLOTS ? this.H.abilities.filter(d => !held.has(d.id) && this.open(d)) : [],
      stat: this.abilities.length >= this.H.statsFrom ? this.stats() : [], knack: few ? [] : (this.H.knacks || []).filter(k => this.suits(k)), far: this.outside(), art: G ? this.eligibleAugments() : [],
      both: this.ways ? this.abilities.filter(a => a.rank >= RANKS && !a.both && !ONE_SIDE.has(a.id) && this.sound(a) && (a.def[otherSide(a)].makes || []).every(k => this.keys.has(k))) : []};
    const make = {
      rank: (a, t) => ({type: 'rank', id: a.id, ab: a, tier: t, boost: D.boost[t], rank: Math.min(a.id === 'beatdown' && this.aug.stonebreaker && a.rank < 2 ? 2 : RANKS, a.rank + D.ranks[t])}),
      fresh: (d, t) => ({...this.fresh(d), tier: t, boost: D.boost[t], rank: G ? Math.max(G.start, D.start[t] + 1) : D.start[t]}), far: (d, t) => ({...this.stray(d), tier: t, boost: D.boost[t]}),
      stat: (b, t) => ({type: 'body', id: b.id, body: b, tier: t, n: D.stat[t]}), knack: (k, t) => ({type: 'knack', id: k.id, knack: k, tier: t}), art: a => this.show(a), both: a => ({type: 'both', id: a.id, ab: a, fork: otherSide(a), tier: 2})};
    const needy = d => (this.H.deck || this.ways) && d.needs.length ? ODDS.needy * (d.scarce || 1) : 1;          // one that needs a keyword can only turn up once he has it, so it comes up more often then
    const likes = {far: needy, art: a => this.artOdds(a), fresh: d => needy(d) * (this.H.focus ? 1 + ODDS.more * this.abilities.filter(a => a.id !== this.H.first && a.def.home === d.home).length : this.kin(d) ? ODDS.kin : 1) * ({held: ODDS.fit, open: ODDS.near}[this.path({id: d.id, rank: 1}, new Set([...this.keys, d.home, ...(this.kinds ? d.makes : [])])).state] || 1), stat: b => b.rarity * this.wants(b), rank: a => a.id === this.H.first ? D.first ?? this.H.firstLess ?? 1 : this.augs.some(c => this.tied[c] === a.id) ? TIES.rank : 1}, w = {}, got = new Set();
    for (const k in make) w[k] = (k === 'rank' && D.each ? Math.min(D.kinds.rank, D.each * lists.rank.reduce((n, a) => n + likes.rank(a), 0)) : G?.kinds[k] ?? D.kinds[k] ?? 0) * (L[k] || 1) * (few && k === 'fresh' ? D.early : 1);
    // what he leaned into at the start: until he has an ability that grows from it, the first card is one
    const L0 = this.lean && ATTR[this.lean].key, lean = L0 && few && !this.abilities.some(a => a.id !== this.H.first && a.def.home === L0) ? lists.fresh.filter(d => d.home === L0) : []; if (lean.length) { const d = this.rnd.pick(lean); used.add(d.id); got.add('fresh'); out.push(make.fresh(d, tier(D.own))); w.fresh *= D.again; }
    while (out.length < 3) {
      for (const k in w) if (!lists[k].some(d => !used.has(d.id))) w[k] = 0; let s = 0; for (const k in w) s += w[k]; if (!(s > 0)) break;
      let r = this.rnd() * s, k; for (const x in w) if (w[x] > 0) { k = x; if ((r -= w[x]) <= 0) break; }
      const d = one(lists[k], likes[k]), o = make[k](d, tier(k === 'far' ? D.far : D.own)); used.add(d.id); out.push(o); got.add(k); w[k] *= k === 'far' ? 0 : D.again;
    }
    for (const k in make) L[k] = got.has(k) ? D.after : Math.min(D.most, (L[k] || 1) * D.wait); this.dry = out.some(o => o.tier > 1) ? 0 : this.dry + 1;
    if (!out.length) out.push({type: 'rest', id: 'rest'}); return {kind: 'ability', options: out};
  };
  P.abilityChoice = function (q) {
    if (this.deal) return this.dealt3();
    const out = [], used = new Set(), add = o => { if (o && !used.has(o.id)) { used.add(o.id); out.push(o); } };
    const owned = this.abilities.filter(a => a.rank < RANKS && this.sound(a)), held = new Set(this.abilities.map(a => a.id)), free = this.abilities.length < SLOTS;
    const as = a => ({type: 'rank', id: a.id, ab: a, rank: Math.min(a.id === 'beatdown' && this.aug.stonebreaker && a.rank < 2 ? 2 : RANKS, a.rank + this.worth)});
    const far = this.outside(), other = far.length && this.rnd() < ODDS.outside ? this.stray(this.rnd.pick(far)) : null, most = other ? 2 : 3; if (other) used.add(other.id);
    const chance = (q.level % 2 ? ODDS.ownedOdd : ODDS.ownedEven) * (this.street && this.abilities.length >= this.H.opening ? ODDS.ownedLess : 1);
    for (let i = 0; i < 2; i++) if (owned.length && this.rnd() < chance) add(as(this.rnd.pick(owned)));
    const pool = owned.map(a => [as(a), 1]);
    if (free) for (const d of this.H.abilities) if (!held.has(d.id) && this.open(d)) pool.push([this.fresh(d), (this.kin(d) ? ODDS.kin : 1) * ({held: ODDS.fit, open: ODDS.near}[this.path({id: d.id, rank: 1}, new Set([...this.keys, d.home, ...(this.kinds ? d.makes : [])])).state] || 1)]);
    if (this.abilities.length >= this.H.statsFrom) for (const b of this.stats()) pool.push([{type: 'body', id: b.id, body: b}, ODDS.stat * b.rarity * this.wants(b) / 100]);
    while (out.length < most) { const left = pool.filter(([o]) => !used.has(o.id)); if (!left.length) break; let s = 0; for (const [, w] of left) s += w; let r = this.rnd() * s; for (const [o, w] of left) { r -= w; if (r <= 0) { add(o); break; } } }
    if (other) out.push(other); if (!out.length) out.push({type: 'rest', id: 'rest'});
    return {kind: 'ability', options: out};
  };
  // the stats a card or a chest may still give him: a power only once something of his grows from it
  P.stats = function () { return this.H.body.filter(b => (this.body[b.id] || 0) < b.max && (!b.attr || (!b.key || this.keys.has(b.key)) && this.abilities.some(a => !a.silent && (a.scale[b.id] || a.scale.best)))); };
  // the power most of his ranks grow from comes up more often (knacks.js, `wants`)
  P.wants = function (b) { if (!b.attr) return 1; const [low, by] = this.deal.wants; let all = 0, mine = 0; for (const a of this.abilities) if (!a.silent) for (const k in a.scale) { const n = a.rank * a.scale[k]; all += n; if (k === b.id) mine += n; } return low + (all ? by * mine / all : 0); };
  // does it share a keyword with something he picked? Oathless has all of his from the start, so there only what he picked counts
  P.kin = function (d) { return this.H.innate ? this.abilities.some(a => a.id !== this.H.first && a.def.home === d.home) : this.keys.has(d.home); };
  P.fresh = function (d) { return {type: 'new', id: d.id, def: d, starts: !this.keys.has(d.home) || this.kinds && d.makes.some(k => !this.keys.has(k))}; };
  // what a level-up would otherwise not offer him any more: abilities of a fourth keyword, or any at all once his six slots are taken
  P.outside = function () {
    if (!this.street || this.abilities.length < this.H.opening) return []; const full = this.abilities.length >= SLOTS; if (full && !this.spare().length) return [];
    return this.H.abilities.filter(d => !this.abilities.some(a => a.id === d.id) && !this.banned.has(d.id) && !this.out?.has(d.id) && d.needs.every(k => this.keys.has(k)) && (full ? this.spareFor(d).length > 0 : !this.open(d)) && (!this.H.focus || this.held(new Set([...this.keys, ...d.makes])) <= this.H.keywords + 1));          // with `focus`, a build that spreads over everything grows from nothing
  };
  P.stray = function (d) { return {...this.fresh(d), type: this.abilities.length >= SLOTS ? 'swap' : 'new', outside: true, rank: Math.min(ODDS.strayMax, Math.max(...this.abilities.map(a => a.rank)))}; };
  // the abilities he could give up: not his fists, and nothing that is Unleashed
  P.spare = function () { return this.abilities.filter(a => a.id !== this.H.first && !a.ult && !a.silent && !a.twice); };
  // Nightveil: nor the only one that Marks, while anything he keeps or takes Detonates them
  P.spareFor = function (d) { const all = this.abilities.filter(b => !b.silent), dets = d.needs.includes('mark') || this.keys.has('detonate'); return this.spare().filter(a => !this.night || !dets || a.def.makes.every(k => k !== 'mark') || d.makes.includes('mark') || all.some(b => b !== a && b.def.makes.includes('mark'))); };
  P.swapChoice = function (o, back) { return {kind: 'swap', gives: o.def, back, tier: o.tier, boost: o.boost || 0, level: back.level, options: this.spareFor(o.def).map(a => ({type: 'drop', id: a.id, ab: a}))}; };
  // what stops working without it: Augments, other abilities, and the keywords that go with it
  P.without = function (a, d) {          // the cards he put on it are not among them: they go to another ability (`ties`)
    const all = this.abilities, on = () => this.augs.filter(id => this.works(AUG[id])), was = on(), keys = this.keys, had = all.filter(b => b !== a && this.sound(b)); this.abilities = all.filter(b => b !== a); if (d) this.abilities.push({id: d.id, def: d, rank: a.rank, fork: null, st: {}}); this.derive();
    const now = on(), out = {ties: was.filter(id => AUG[id].tie && this.tied[id] === a.id), augs: was.filter(id => !now.includes(id) && !(AUG[id].tie && this.tied[id] === a.id)), keys: [...keys].filter(k => !this.keys.has(k)), abilities: had.filter(b => !this.sound(b))}; this.abilities = all; this.derive(); return out;
  };
  P.giveUp = function (a) { this.silence(a); this.abilities.splice(this.abilities.indexOf(a), 1); (this.gone ||= []).push(a); this.banned.add(a.id); this.recount(); };
  // a new ability that starts above rank 1. At rank 3 he chooses its fork first
  P.raise = function (ab, to, level) { while (ab.rank < to && ab.rank !== 2) this.rankUp(ab); if (ab.rank < to) { this.choice = this.forkChoice(ab); this.choice.level = level; this.choice.to = to; } };
  P.boost = function (ab, k) { if (k) { ab.boost = (ab.boost || 0) + k; this.recount(); } return ab; };
  // how many of the keywords a run may hold he has. One that goes with another (KW, `with`) is not counted
  P.held = function (keys = this.keys) { let n = 0; for (const k of keys) if (!KW[k].with) n++; return n; };
  P.open = function (d) {
    if (this.banned.has(d.id) || this.out?.has(d.id)) return false;
    if (this.abilities.length < this.H.opening && !d.first) return false;
    if (this.kinds) return d.needs.every(k => this.keys.has(k)) && this.held(new Set([...this.keys, ...d.makes])) <= this.H.keywords;          // two of Nightveil's bring two keywords at once
    return d.needs.every(k => this.keys.has(k)) && (this.keys.has(d.home) || this.held() < this.H.keywords);
  };
  // One Fist can silence the only ability that made a keyword. Whatever was living off that keyword is not offered again.
  P.sound = function (a) { return !a.silent && a.def.needs.every(k => this.keys.has(k)) && !(a.id === 'beatdown' && a.rank === 2 && this.aug.stonebreaker); };          // under Stonebreaker his punches break nothing, and both of Beatdown's forks live off that
  // the keywords he HAS: what his abilities really put on foes, and the Augments that do it by themselves. Everything the game offers is checked against
  // this set, and every "with Launch" clause on an ability or a fork wakes up the moment its keyword is in it. With it, the tags his attacks have now
  P.derive = function () {
    this.keys = new Set(this.H.innate ? this.H.keys : []); for (const ab of this.abilities) { if (ab.silent) continue; const d = ab.def, f = ab.fork && d[ab.fork], g = ab.both && d[otherSide(ab)]; for (const k of [...d.makes, ...(f?.makes || []), ...(g?.makes || []), ...(ab.ult ? AUG[ab.with].keys : [])]) this.keys.add(k); }
    this.retag(); const fed = this.augs.filter(id => AUG[id].feeds); for (let i = 0; i <= fed.length; i++) { this.tset = this.tagsNow(); for (const id of fed) if (AUG[id].need.every(t => this.tset.has(t))) this.keys.add(AUG[id].feeds); }
    this.belong = {}; for (const id of this.augs) { const k = AUG[id].keys[0]; if (k && AUG[id].kind !== 'master') this.belong[k] = (this.belong[k] || 0) + 1; }          // an Augment belongs to its first keyword
  };
  P.tagsNow = function () {
    const s = new Set(), A = this.aug, put = (t, ab) => { for (const k in t) if (t[k] === true) { s.add(k); if (ab) s.add('ab:' + k); } }; if (this.kinds) return s;
    for (const a of this.abilities) if (!a.silent) put(this.T[a.id], true);
    for (const k of this.keys) if (MOMENT_OF[k] && !(k === 'force' && A.holditin)) put(this.M[MOMENT_OF[k]]);
    if (A.linedrive && this.keys.has('launch') || A.looseteeth && this.keys.has('crack') || (A.outofmyway || A.returntosender) && s.has('melee')) put(this.tag('proj', 'phys', 'stops')); return s;
  };
  // what taking a card that changes everything would switch off, by name
  P.loses = function (a) {
    const on = () => this.augs.filter(id => this.works(AUG[id])), was = on(); this.aug[a.id] = true; this.derive(); const now = on(); delete this.aug[a.id]; this.derive();
    const out = was.filter(id => !now.includes(id)).map(id => AUG[id].name), b = this.abilities.find(x => x.id === 'beatdown' && !x.silent && x.fork); if (a.id === 'stonebreaker' && b) out.push(b.def[b.fork].name); return out;
  };
  // the abilities it would give other tags, so its card can name them
  P.turns = function (a) { if (this.kinds || this.aug[a.id]) return []; const tags = b => Object.keys(this.T[b.id]).filter(k => this.T[b.id][k] === true).sort().join(), l = this.abilities.filter(b => !b.silent), was = l.map(tags); this.aug[a.id] = true; this.retag(); const out = l.filter((b, i) => tags(b) !== was[i]); delete this.aug[a.id]; this.retag(); return out; };
  // three augments left and all three on the table: nothing to deal instead
  P.stuck = function (c) { return c.kind === 'augment' && c.options.length === 3 && c.options.every(o => o.type === 'augment') && this.eligibleAugments().length <= 3; };
  // never to be offered, whatever else he takes: banished, undone by a card he has, or a Master (that one comes by itself)
  P.barred = function (id) { return this.banned.has(id) || !!this.out?.has(id) || AUG[id].kind === 'master' || !!FIGHT[id] && !!this.aug[FIGHT[id]] || !!AUG[id].burst && !!this.aug.holditin; };
  P.eligibleAugments = function () { return this.H.augments.filter(a => !this.aug[a.id] && !this.barred(a.id) && (this.works(a) || this.wakes(a))); };
  // a card he cannot use yet is still worth having if it Unleashes something he carries
  P.lives = function (a) { return this.night ? this.nightWorks(a) : this.oath ? this.oathWorks(a) : true; };
  P.wakes = function (a) { return !!WAKES[a.id] && this.lives(a) && a.keys.every(k => this.keys.has(k)) && this.fits(a.id).length > 0; };
  P.works = function (a) {
    const A = this.aug, T = this.tset, have = !!A[a.id], spares = this.held() <= this.H.keywords; if (!a.keys.every(k => this.keys.has(k) || !have && k === a.feeds && spares)) return false; if (a.tie && !this.tieWorks(a)) return false;
    if (this.kinds) return this.lives(a);
    if (a.own && !this.mine(a.own) || A.livewiring && a.id === 'powersurge' || A.bigpile && a.id === 'makeroom' || A.rollingstone && a.id === 'turncoat' || A.linedrive && ['hangtime', 'airmail', 'throwafit'].includes(a.id)) return false; if (!have && (a.id === 'signaturemove' && this.abilities.length < 3 || a.id === 'twelverounds' && this.t > 480)) return false;
    if (a.burst && A.holditin) return false; const live = f => this.abilities.some(b => !b.silent && f(this.T[b.id]));
    if (a.id === 'throwstreet') return live(t => t.street) || this.abilities.some(b => !b.silent && b.def.home === 'crack' && this.T[b.id].melee); if (a.id === 'blunt') return have || live(t => t.proj);
    if (a.id === 'onetwo' && !this.abilities.some(b => !b.silent && b.id !== 'piledriver' && this.T[b.id].melee)) return false;
    if (a.id === 'onefist') return have || this.abilities.length >= 4; if (have && ['tunnelvision', 'thunderhands', 'bareknuckles'].includes(a.id)) return true;
    if (A.stonebreaker && (a.id === 'sorespot' || a.id === 'seeingstars') || A.linedrive && a.id === 'jugglingact') return false;          // nobody Shatters twice, or is ever in the air
    if (!have && (a.shots && this.t < SHOTS_FROM || a.armored && this.t < ARMOR_FROM)) return false;
    return a.need.every(t => T.has(t));
  };
  // a card about an ability he has comes up more often, and more often again once he holds another one about the same ability: whatever he found, he can make it the build (heroes.js, `funnel`)
  P.funnel = function (a) { const F = this.H.funnel; if (!F || !a.needs) return 1; const same = this.augs.some(id => AUG[id].needs?.some(n => a.needs.includes(n))) || a.needs.some(id => this.tiesOn(id).length > 0); return F.own * (same ? F.more : 1); };
  P.artOdds = function (a) { return a.tie ? this.tieOdds(a) * this.rarely(a) * (this.ways ? ODDS.tieTalus : 1) : a.own && !this.ways ? this.ownOdds(a) : this.fits(a.id).some(b => !this.H.focus || b.id !== this.H.first) ? this.H.deck ? ODDS.fitDeck : this.kinds ? ODDS.fit : ODDS.wake : this.rarely(a) * (this.ways ? this.ownK(a) : this.funnel(a)); };
  P.show = function (a) { return {type: 'augment', id: a.id, aug: a, tier: this.deal ? a.tier : undefined, starts: a.feeds && !this.keys.has(a.feeds) ? a.feeds : undefined}; };
  // a card made for one ability he has: more often than its rarity says, and twice as often again once he has another one for it
  P.ownOdds = function (a) { return ODDS.own * this.rarely(a) * (this.cared(a.own) ? ODDS.ownMore : 1) * (1 + (this.knack.trademark || 0) / 100); };
  // how often a card of its rarity comes up. With a deck, the rare ones come up as often as the rest once the main abilities are done (`lateFrom`)
  P.rarely = function (a) { return this.H.deck && !a.find && this.t > ODDS.lateFrom ? 1 : this.deal?.aug?.[a.tier] ?? 1; };
  P.augmentChoice = function (q) {
    // Nightveil and Oathless: while there is a free slot, one of the three opens a new keyword. The manifesto wants a way to turn in every offer, and it brings more Boons
    const l = this.kinds && this.abilities.length < SLOTS ? this.H.abilities.filter(d => d.first && !this.abilities.some(a => a.id === d.id) && this.open(d) && d.makes.some(k => !this.keys.has(k))) : [];
    // a rare Augment comes up less often (DEAL.aug), but never one that Unleashes something he carries
    const pool = this.eligibleAugments(), out = [], most = l.length ? 2 : 3; while (out.length < most && pool.length) { const wt = a => this.artOdds(a); let s = 0, i = 0; for (const a of pool) s += wt(a); let r = this.rnd() * s; for (; i < pool.length - 1; i++) { r -= wt(pool[i]); if (r <= 0) break; } out.push(this.show(pool[i])); pool.splice(i, 1); }
    let opens = false; while (out.length < 3 && l.length) { opens = true; out.push(this.fresh(l.splice(this.rnd.int(l.length), 1)[0])); }
    if (!out.length) return {...this.abilityChoice(q), gift: !!q.gift}; if (out.length < 3) for (const o of this.abilityChoice(q).options) if (out.length < 3 && o.type !== 'rest' && !out.some(p => p.id === o.id)) out.push(o);          // whatever is left of the screen is filled up
    return {kind: 'augment', gift: !!q.gift, options: out, opens};
  };
  // Unleashed: how far along each ability is, which ones he carries that a link would finish, and what the next chest will do
  // No new keyword can come once he has three, or once this ability has taken the last slot. An ability that cannot rank up any more never gets there either.
  P.path = function (a, keys = this.keys) { const full = this.held(keys) >= this.H.keywords || this.abilities.length + (this.abilities.some(b => b.id === a.id) ? 0 : 1) >= SLOTS, p = path(a.id, a.rank, keys, this.aug, a.ult && (a.with || ULT[a.id].link), id => !this.barred(id), full); if (a.def && !a.ult && a.rank < RANKS && !this.sound(a)) p.state = 'never'; return p; };
  P.fits = function (link) { return (WAKES[link] || []).map(id => this.abilities.find(a => { if (a.id !== id || a.silent || a.ult) return false; const p = this.path(a); return !p.got && p.state !== 'never'; })).filter(Boolean); };
  P.full = function () { return this.abilities.filter(a => a.ult).length >= (this.street?.forms ?? SLOTS); };          // he has Unleashed all he may
  P.ripe = function () { return this.full() ? [] : this.abilities.filter(a => !a.silent && !a.ult && this.path(a).state === 'ready'); };
  // Goliath carries nothing: once he is here, only a chest already on the street can still do it
  P.chestLeft = function () { return !this.over && (!this.finale || this.items.some(i => i.kind === 'chest') || this.pending.some(q => q.kind === 'chest')); };
  P.ready = function () { return this.chestLeft() ? this.ripe() : []; };
  P.unleash = function (a) { a.with = this.path(a).link.id; a.ult = true; a.ultAt = this.t; a.cd = Math.min(a.cd, .5); this.retie(a); this.recount(); const p = this.p; p.inv = Math.max(p.inv, 1.5); for (const f of this.near(p.x, p.y, 320).slice()) if (!f.dead && !f.held) this.push(f, this.aim(f), 340); if (this.view) this.fx.push({k: 'unleash', x: p.x, y: p.y, id: a.id}); };          // it clears a little room around him, so he sees the first blow land
  // Masters: four Augments of one keyword bring its Master, as a choice of its own. Skipped, it comes back with the next Augment of that keyword. One a run
  P.mastered = function () { return this.augs.some(id => AUG[id].kind === 'master'); };
  P.earned = function () { return this.kinds || this.mastered() ? [] : Object.keys(MASTER).filter(k => (this.belong[k] || 0) >= R.master && this.keys.has(k) && !(MASTER[k].burst && this.aug.holditin)); };
  P.masterChoice = function () { return {kind: 'master', options: this.earned().map(k => this.show(MASTER[k]))}; };
  // An ability that is ready is Unleashed by the chest's first item, one a chest, as in the source.
  // Oathless's never picks First Cut while another one is ready. Then
  // the source's chests: a chance at 5 items, else a chance at 3, else 1. Each item is a rank for something you carry, or a stat when nothing can rank up.
  P.chest = function (q) {
    const n = this.rnd() * 100 < q.odds[0] ? 5 : this.rnd() * 100 < q.odds[1] ? 3 : 1, got = [], at = new Map(this.abilities.map(a => [a, a.rank])), ripe = this.ripe(); if (ripe.length) { const others = this.oath ? ripe.filter(a => a.id !== this.H.first) : [], a = this.rnd.pick(others.length ? others : ripe); this.unleash(a); got.push({type: 'ult', id: a.id, ab: a}); }
    for (let i = got.length; i < n; i++) { const ok = this.abilities.filter(a => this.sound(a) && at.get(a) < RANKS && !(at.get(a) === 2 && a.wait)); if (!ok.length) { const b = this.stats(); if (!b.length) break; const x = this.rnd.pick(b); this.body[x.id] = (this.body[x.id] || 0) + 1; got.push({type: 'body', id: x.id, body: x}); continue; }
      const a = this.rnd.pick(ok); if (at.get(a) === 2) { a.wait = true; this.pending.unshift({kind: 'fork', ab: a}); got.push({type: 'fork?', id: a.id, ab: a, rank: 3}); continue; } at.set(a, at.get(a) + 1); a.rank++; this.habit(a); got.push({type: 'rank', id: a.id, ab: a, rank: a.rank}); }
    this.bodyApplied(got); this.recount(); this.chests = (this.chests || 0) + 1; return {kind: 'chest', n, got, options: [{type: 'ok', id: 'ok'}]};
  };
  P.bodyApplied = function (list) { for (const g of list) if (g.type === 'body' && g.id === 'health') { this.p.maxHp += 20; this.heal(20); } };

  P.choose = function (i) {
    const c = this.choice, o = c?.options[i]; if (!o) return false; this.choice = null; this.passed = null; this.p.inv = Math.max(this.p.inv, .8);
    if (o.type === 'new') this.raise(this.boost(this.gain(o.id), o.boost), o.rank || 1, c.level);
    else if (o.type === 'swap') this.choice = this.swapChoice(o, c);
    else if (o.type === 'drop') { const to = o.ab.rank; this.giveUp(o.ab); this.raise(this.boost(this.gain(c.gives.id), c.boost), to, c.level); }
    else if (o.type === 'knack') this.takeKnack(o.id, o.tier);
    else if (o.type === 'rank') this.raise(this.boost(o.ab, o.boost), o.rank, c.level);          // to: a card worth two ranks goes on after the fork
    else if (o.type === 'both') this.bothSides(o.ab);
    else if (o.type === 'fork') { o.ab.wait = false; this.rankUp(o.ab, o.fork); while (o.ab.rank < c.to) this.rankUp(o.ab); }
    else if (o.type === 'body') { for (let i = 0; i < (o.n || this.worth) && (o.n || (this.body[o.id] || 0) < o.body.max); i++) { this.body[o.id] = (this.body[o.id] || 0) + 1; this.bodyApplied([o]); } this.recount(); }
    else if (o.type === 'augment') this.takeAugment(o.id);
    else if (o.type === 'fist') { if (o.step) this.silence(o.ab); else o.ab.twice = true; this.recount(); if (o.step < 2) this.choice = this.fistChoice(o.step + 1); }
    else if (o.type === 'lean') this.takeLean(o.id); else if (o.type === 'sign') { this.sign = o.id; this.recount(); } else if (o.type === 'tie') this.takeTie(c.cards, o.id);
    else if (o.type === 'rest') this.heal(30); else if (o.type === 'wear') this.wear(o.item);
    return true;
  };
  // One Fist asks three times: which one goes off twice, then which two stop for good
  P.fistChoice = function (step) { return {kind: 'fist', step, options: this.abilities.filter(a => !a.silent && !a.twice).map(a => ({type: 'fist', id: a.id, ab: a, step}))}; };
  P.silence = function (a) { a.silent = true; this.untie(a.id); for (const f of this.foes) { if (f.held === a.st) f.held = null; if (f.bag?.ab === a) f.bag = null; } if (a.st.held) a.st.held.markHold = false; /* Grudge: that Mark runs out and pays like any other */ if (a.id === 'walkitoff') this.owed = 0; if (a.st.on > 0) for (const D of a.st.dolls || []) if (D.f && D.f.held === a.st) D.f.held = null; if (a.id === 'overdrive') this.odOn = 0; a.st = {}; };
  P.takeAugment = function (id, on) {          // on: the ability it goes on, for a card like that (ties.js). Without it he is asked, unless there is only one
    this.aug[id] = true; this.augs.push(id); this.recount(); if (AUG[id].tie) { const l = this.tieList(AUG[id]); if (on || l.length === 1) this.tie(id, on || l[0].id); else if (l.length) { this.choice = this.tieChoice(); return; } } if (id === 'onefist') { this.choice = this.fistChoice(0); return; } if (id === 'signaturemove') { this.choice = this.signChoice(); return; } if (id === 'lastmanstanding') { this.p.maxHp *= .6; this.p.hp = Math.min(this.p.hp, this.p.maxHp); }
    const k = AUG[id].keys[0]; if (AUG[id].kind !== 'master' && this.earned().includes(k)) this.pending.unshift({kind: 'master'});
  };
  const redo = c => c && (c.kind === 'ability' || c.kind === 'augment');
  P.reroll = function () { const c = this.choice; if (!redo(c) || this.rerolls <= 0 || this.stuck(c)) return false; this.rerolls--; if (this.ways && c.kind === 'ability') { this.passed ||= new Set(); for (const o of c.options) if (o.type === 'new' || o.type === 'swap') this.passed.add(o.id); } const lv = c.level; this.choice = c.kind === 'augment' ? this.augmentChoice({gift: c.gift, level: lv ?? this.level}) : {...this.abilityChoice({level: lv ?? this.level}), gift: c.gift}; this.choice.level = lv; return true; };
  P.banish = function (i) { const c = this.choice, o = c?.options[i]; if (!redo(c) || !o || this.banishes <= 0 || !['new', 'swap', 'augment', 'knack'].includes(o.type)) return false; this.banishes--; this.banned.add(o.id); const lv = c.level; this.choice = c.kind === 'augment' ? this.augmentChoice({gift: c.gift, level: lv ?? this.level}) : {...this.abilityChoice({level: lv ?? this.level}), gift: c.gift}; this.choice.level = lv; return true; };
  P.skip = function () { const c = this.choice; if (c?.kind === 'swap') { this.choice = c.back; return true; } if (!c || ['chest', 'fork', 'fist', 'lean', 'sign', 'tie', 'gear'].includes(c.kind)) return false; this.choice = null; this.heal(15); return true; };
}
