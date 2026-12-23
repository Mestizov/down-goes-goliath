import {RANKS, SLOTS} from '../data/abilities.js';
import {AUG} from '../data/augments.js';
import {ULT, WAKES, path} from '../data/unleashed.js';
// Level-ups, augments, chests. The odds never change during a run: no pity, no ramps.
//   Owned abilities get the source's own check (30% on odd levels, 60% on even, rolled twice), then the rest is drawn from
//   everything you could still take. A new ability of a keyword you have counts 1.6 times; a stat counts 0.2. What leads to an Unleashed form counts
//   for more: twice for a link that one of his abilities needs and for an ability whose link he holds, one and a half times for an ability whose link he could still get.
//
// What CAN be offered opens up as he does. Nothing is ever offered that names a keyword he does not have, with one exception: an
// ability that STARTS a keyword (no `needs`), which is how he gets one, and its card says so.
//   the first two picks   only `first` abilities: they start a keyword and need nothing else to make sense
//   from the third        the rest of the keywords he has: what spends them, what feeds on them
//   three keywords        no new ones turn up, so the rest of the run goes into making those three work together
//   stats                 not on a level-up before he carries three abilities
export const ODDS = {ownedOdd: .3, ownedEven: .6, kin: 1.6, body: .2, fit: 2, near: 1.5};          // how many keywords a run may hold, and how many abilities make up the opening, is the character's own (heroes.js)
// cards that would do nothing are never offered: a keyword nobody puts on foes, a Burst with no Slam to spend it, or a rule the temper has already replaced
const SLAM = new Set(['stressfracture', 'powersurge', 'rollingthunder', 'deadlift', 'overflow', 'temperforce']), CLASH = {hairline: 'tempercrack', deeptremor: 'tempertremor'};
export function installOffers(W) {
  const P = W.prototype;
  P.openChoice = function (q) {
    if (q.kind === 'level') { if (q.level === this.H.temper) this.choice = this.temperChoice(); else if (this.H.levels.includes(q.level)) this.choice = this.augmentChoice(q); else this.choice = this.abilityChoice(q); this.choice.level = q.level; }
    else if (q.kind === 'augment') { this.choice = this.augmentChoice({...q, level: this.level}); this.choice.level = this.level; } else if (q.kind === 'chest') this.choice = this.chest(q); else if (q.kind === 'fork') { if (q.ab.rank !== 2) return; this.choice = this.forkChoice(q.ab); }
    if (this.choice && !this.choice.options.length) this.choice = null;
  };
  P.forkChoice = function (ab) { return {kind: 'fork', ab, options: ['a', 'b'].map(k => ({type: 'fork', ab, fork: k, id: ab.id + ':' + k, starts: (ab.def[k].makes || []).find(x => !this.keys.has(x))}))}; };
  P.abilityChoice = function (q) {
    const out = [], used = new Set(), add = o => { if (o && !used.has(o.id)) { used.add(o.id); out.push(o); } };
    const owned = this.abilities.filter(a => a.rank < RANKS && this.sound(a)), held = new Set(this.abilities.map(a => a.id)), free = this.abilities.length < SLOTS;
    const as = a => ({type: 'rank', id: a.id, ab: a, rank: a.rank + 1});
    const chance = q.level % 2 ? ODDS.ownedOdd : ODDS.ownedEven;
    for (let i = 0; i < 2; i++) if (owned.length && this.rnd() < chance) add(as(this.rnd.pick(owned)));
    const pool = owned.map(a => [as(a), 1]);
    if (free) for (const d of this.H.abilities) if (!held.has(d.id) && this.open(d)) pool.push([this.fresh(d), (this.keys.has(d.home) ? ODDS.kin : 1) * ({held: ODDS.fit, open: ODDS.near}[this.path({id: d.id, rank: 1}, new Set([...this.keys, d.home, ...(this.night ? d.makes : [])])).state] || 1)]);
    if (this.abilities.length >= this.H.opening) for (const b of this.H.body) if ((this.body[b.id] || 0) < b.max) pool.push([{type: 'body', id: b.id, body: b}, ODDS.body]);
    while (out.length < 3) { const left = pool.filter(([o]) => !used.has(o.id)); if (!left.length) break; let s = 0; for (const [, w] of left) s += w; let r = this.rnd() * s; for (const [o, w] of left) { r -= w; if (r <= 0) { add(o); break; } } }
    if (!out.length) out.push({type: 'rest', id: 'rest'});
    return {kind: 'ability', options: out};
  };
  P.fresh = function (d) { return {type: 'new', id: d.id, def: d, starts: !this.keys.has(d.home) || this.night && d.makes.some(k => !this.keys.has(k))}; };
  P.open = function (d) {
    if (this.banned.has(d.id)) return false;
    if (this.abilities.length < this.H.opening && !d.first) return false;
    return d.needs.every(k => this.keys.has(k)) && (this.keys.has(d.home) || this.keys.size < this.H.keywords);
  };
  // One Fist can silence the only ability that made a keyword. Whatever was living off that keyword is not offered again.
  P.sound = function (a) { return !a.silent && a.def.needs.every(k => this.keys.has(k)) && !(a.id === 'beatdown' && a.rank === 2 && this.aug.tempercrack); };          // under Stonebreaker his punches break nothing, and both of Beatdown's forks live off that
  // what taking a temper would switch off, by name
  P.loses = function (a) {
    const on = () => this.augs.filter(id => this.works(AUG[id])), was = on(); this.aug[a.id] = true; const now = on(); delete this.aug[a.id];
    const out = was.filter(id => !now.includes(id)).map(id => AUG[id].name), b = this.abilities.find(x => x.id === 'beatdown' && !x.silent && x.fork); if (a.id === 'tempercrack' && b) out.push(b.def[b.fork].name); return out;
  };
  // three augments left and all three on the table: nothing to deal instead
  P.stuck = function (c) { return c.kind === 'augment' && c.options.length === 3 && c.options.every(o => o.type === 'augment') && this.eligibleAugments().length <= 3; };
  P.eligibleAugments = function () { return this.H.augments.filter(a => a.kind !== 'temper' && !this.aug[a.id] && !this.banned.has(a.id) && (this.works(a) || this.wakes(a))); };
  // a link he cannot use yet (no Slam, or Stonebreaker) is still worth having if it Unleashes something he carries
  P.wakes = function (a) { return a.kind === 'link' && a.keys.every(k => this.keys.has(k)) && this.fits(a.id).length > 0; };
  P.works = function (a) {
    if (this.aug.tempercrack && ['cascade', 'livewound', 'shakenloose'].includes(a.id) && !this.aug.stressfracture && !this.abilities.some(b => b.id === 'rubble' && !b.silent && b.fork !== 'b')) return false;          // under Stonebreaker nothing else Shatters
    if ((a.id === 'pyre' || a.id === 'chainreaction') && !this.aug.fuse && !this.aug.massgrave && !this.aug.hollowreckoning && !this.abilities.some(b => ['blackout', 'hollowcloak', 'grapple'].includes(b.id) || b.id === 'deathmark' && b.fork !== 'a')) return false;          // with Grudge, Death Mark never Detonates anything
    if (a.id === 'overflow' && this.abilities.some(b => b.id === 'kineticburst' && !b.silent)) return false;          // it spends Force the moment there is enough
    return !this.aug[CLASH[a.id]] && a.keys.every(k => this.keys.has(k)) && (!SLAM.has(a.id) || this.abilities.some(b => !b.silent && b.def.type === 'slam')); };
  P.augmentChoice = function (q) {
    // Nightveil: while there is a free slot, one of the three opens a new keyword. The manifesto wants a way to turn in every offer, and it brings more Boons
    const l = this.night && this.abilities.length < SLOTS ? this.H.abilities.filter(d => d.first && !this.abilities.some(a => a.id === d.id) && this.open(d) && d.makes.some(k => !this.keys.has(k))) : [];
    const pool = this.eligibleAugments(), out = [], most = l.length ? 2 : 3; while (out.length < most && pool.length) { const wt = a => this.fits(a.id).length ? ODDS.fit : 1; let s = 0, i = 0; for (const a of pool) s += wt(a); let r = this.rnd() * s; for (; i < pool.length - 1; i++) { r -= wt(pool[i]); if (r <= 0) break; } out.push({type: 'augment', id: pool[i].id, aug: pool[i]}); pool.splice(i, 1); }
    let opens = false; while (out.length < 3 && l.length) { opens = true; out.push(this.fresh(l.splice(this.rnd.int(l.length), 1)[0])); }
    if (!out.length) return {...this.abilityChoice(q), gift: !!q.gift}; if (out.length < 3) for (const o of this.abilityChoice(q).options) if (out.length < 3 && o.type !== 'rest' && !out.some(p => p.id === o.id)) out.push(o);          // three keywords fit nine augments at most, so the last screens are filled up
    return {kind: 'augment', gift: !!q.gift, options: out, opens};
  };
  // Unleashed: how far along each ability is, which ones he carries that a link would finish, and what the next chest will do
  // No new keyword can come once he has three, or once this ability has taken the last slot. An ability that cannot rank up any more never gets there either.
  P.path = function (a, keys = this.keys) { const full = keys.size >= this.H.keywords || this.abilities.length + (this.abilities.some(b => b.id === a.id) ? 0 : 1) >= SLOTS, p = path(a.id, a.rank, keys, this.aug, a.ult && (a.with || ULT[a.id].link), id => !this.banned.has(id), full); if (a.def && !a.ult && a.rank < RANKS && !this.sound(a)) p.state = 'never'; return p; };
  P.fits = function (link) { return (WAKES[link] || []).map(id => this.abilities.find(a => { if (a.id !== id || a.silent || a.ult) return false; const p = this.path(a); return !p.got && p.state !== 'never'; })).filter(Boolean); };
  P.ripe = function () { return this.abilities.filter(a => !a.silent && !a.ult && this.path(a).state === 'ready'); };
  // Goliath carries nothing: once he is here, only a chest already on the street can still do it
  P.chestLeft = function () { return !this.over && (!this.finale || this.items.some(i => i.kind === 'chest') || this.pending.some(q => q.kind === 'chest')); };
  P.ready = function () { return this.chestLeft() ? this.ripe() : []; };
  P.unleash = function (a) { a.with = this.path(a).link.id; a.ult = true; a.ultAt = this.t; a.cd = Math.min(a.cd, .5); this.recount(); const p = this.p; p.inv = Math.max(p.inv, 1.5); for (const f of this.near(p.x, p.y, 320).slice()) if (!f.dead && !f.held) this.push(f, this.aim(f), 340); if (this.view) this.fx.push({k: 'unleash', x: p.x, y: p.y, id: a.id}); };          // it clears a little room around him, so he sees the first blow land
  P.temperChoice = function () {
    const ok = this.H.augments.filter(a => a.kind === 'temper' && (a.keys.length ? this.res[a.keys[0]] > 0 && this.works(a) : this.abilities.length >= 4)), out = [], w = ok.map(a => a.keys.length ? this.res[a.keys[0]] : 1.2);
    while (out.length < 3 && ok.length) { let s = 0; for (const x of w) s += x; let r = this.rnd() * s, i = 0; for (; i < w.length - 1; i++) { r -= w[i]; if (r <= 0) break; } out.push({type: 'augment', id: ok[i].id, aug: ok[i]}); ok.splice(i, 1); w.splice(i, 1); }
    return {kind: 'temper', options: out};
  };
  // An ability that is ready is Unleashed by the chest's first item, one a chest, as in the source. Then
  // the source's chests: a chance at 5 items, else a chance at 3, else 1. Each item is a rank for something you carry, or a stat when nothing can rank up.
  P.chest = function (q) {
    const n = this.rnd() * 100 < q.odds[0] ? 5 : this.rnd() * 100 < q.odds[1] ? 3 : 1, got = [], at = new Map(this.abilities.map(a => [a, a.rank])), ripe = this.ripe(); if (ripe.length) { const a = this.rnd.pick(ripe); this.unleash(a); got.push({type: 'ult', id: a.id, ab: a}); }
    for (let i = got.length; i < n; i++) { const ok = this.abilities.filter(a => this.sound(a) && at.get(a) < RANKS && !(at.get(a) === 2 && a.wait)); if (!ok.length) { const b = this.H.body.filter(b => (this.body[b.id] || 0) < b.max); if (!b.length) break; const x = this.rnd.pick(b); this.body[x.id] = (this.body[x.id] || 0) + 1; got.push({type: 'body', id: x.id, body: x}); continue; }
      const a = this.rnd.pick(ok); if (at.get(a) === 2) { a.wait = true; this.pending.unshift({kind: 'fork', ab: a}); got.push({type: 'fork?', id: a.id, ab: a, rank: 3}); continue; } at.set(a, at.get(a) + 1); a.rank++; got.push({type: 'rank', id: a.id, ab: a, rank: a.rank}); }
    this.bodyApplied(got); this.recount(); this.chests = (this.chests || 0) + 1; return {kind: 'chest', n, got, options: [{type: 'ok', id: 'ok'}]};
  };
  P.bodyApplied = function (list) { for (const g of list) if (g.type === 'body' && g.id === 'health') { this.p.maxHp += 20; this.heal(20); } };

  P.choose = function (i) {
    const c = this.choice, o = c?.options[i]; if (!o) return false; this.choice = null; this.p.inv = Math.max(this.p.inv, .8);
    if (o.type === 'new') this.gain(o.id);
    else if (o.type === 'rank') { if (o.ab.rank === 2) { this.choice = this.forkChoice(o.ab); this.choice.level = c.level; } else this.rankUp(o.ab); }
    else if (o.type === 'fork') { o.ab.wait = false; this.rankUp(o.ab, o.fork); }
    else if (o.type === 'body') { this.body[o.id] = (this.body[o.id] || 0) + 1; this.bodyApplied([o]); this.recount(); }
    else if (o.type === 'augment') this.takeAugment(o.id);
    else if (o.type === 'rest') this.heal(30);
    return true;
  };
  // One Fist: what fires twice is his highest rank, Unleashed first. What goes quiet is whatever is furthest from its Unleashed form, so no progress is lost
  P.oneFist = function () { const near = a => ({done: 4, ready: 3, held: 2})[this.path(a).state] || 0, at = a => this.abilities.indexOf(a), s = this.abilities.slice().sort((a, b) => near(b) - near(a) || b.rank - a.rank || at(a) - at(b)), best = s.slice().sort((a, b) => b.rank - a.rank || near(b) - near(a) || at(a) - at(b))[0]; return {best, gone: s.filter(a => a !== best).slice(-2)}; };
  P.takeAugment = function (id) {
    this.aug[id] = true; this.augs.push(id);
    if (id === 'temperonefist') { const {best, gone} = this.oneFist(); best.twice = true; for (const a of gone) { a.silent = true; if (a.st.on > 0) for (const D of a.st.dolls || []) if (D.f && D.f.held === a.st) D.f.held = null; a.st = {}; } this.odOn = 0; }
    this.recount();
  };
  const redo = c => c && (c.kind === 'ability' || c.kind === 'augment');
  P.reroll = function () { const c = this.choice; if (!redo(c) || this.rerolls <= 0 || this.stuck(c)) return false; this.rerolls--; const lv = c.level; this.choice = c.kind === 'augment' ? this.augmentChoice({gift: c.gift, level: lv ?? this.level}) : {...this.abilityChoice({level: lv ?? this.level}), gift: c.gift}; this.choice.level = lv; return true; };
  P.banish = function (i) { const c = this.choice, o = c?.options[i]; if (!redo(c) || !o || this.banishes <= 0 || !['new', 'augment'].includes(o.type)) return false; this.banishes--; this.banned.add(o.id); const lv = c.level; this.choice = c.kind === 'augment' ? this.augmentChoice({gift: c.gift, level: lv ?? this.level}) : {...this.abilityChoice({level: lv ?? this.level}), gift: c.gift}; this.choice.level = lv; return true; };
  P.skip = function () { const c = this.choice; if (!c || c.kind === 'chest' || c.kind === 'fork') return false; this.choice = null; this.heal(15); return true; };
}
