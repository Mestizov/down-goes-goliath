import {rng} from './rng.js';
import {len as dist} from './len.js';
import {SLOTS, BASE, NAMED, LOOT, ROLLS, POOL, G, fresh} from '../data/gear.js';
import {K} from './kit.js';
import {powAt} from './combat.js';
// What worn gear does in a fight, and what the bosses leave. With nothing worn `this.gear` is null and the fight is the one it would be without any of this.
// Drops and chances have dice of their own, so what is found changes nothing about the run's own dice.
// flat: what gear deals is what its card says, Boons don't raise it (hit() in combat.js)
const BY = {src: null, kw: 'gear', gen: 9, shared: true, flat: true}, sooner = 1e-6;
// one piece: `odds` are the chances of each tier. has: ids of the named pieces he owns, which don't come again. When he has all of a tier, a Rare comes instead
export function rollGear(r, odds, has = new Set()) {
  let k = r() * odds.reduce((a, b) => a + b, 0), rar = 0; while (rar < odds.length - 1 && (k -= odds[rar]) >= 0) rar++;
  if (rar > 2) { const l = Object.values(NAMED).filter(d => d.rar === rar && !has.has(d.id)); if (l.length) { const d = r.pick(l); return {id: '', slot: d.slot, base: d.base, rar, mods: d.mods, named: d.id}; } rar = 2; }
  const slot = r.pick(SLOTS), base = r.pick(Object.keys(BASE).filter(b => BASE[b].slot === slot)), mods = {...BASE[base].mods}, free = POOL[slot].filter(s => !(s in mods));
  for (let i = 0; i < rar; i++) { const s = free.splice(r.int(free.length), 1)[0], [a, b] = ROLLS[s], v = a + r() * (b - a); mods[s] = s === 'regen' ? +v.toFixed(1) : Math.round(v); }
  return {id: '', slot, base, rar, mods};
}
// how long an ability still waits, for the Stationmaster's Stamp. Most count down `cd`; Payback, Bob and Weave and Immovable's Guard have a clock of their own; Loose Cable and Walk It Off never wait
const waitOf = (w, a) => a.silent || a.id === 'wrongone' || a.st.on > 0 ? 0 : K[a.id].cast ? a.cd : a.id === 'payback' || a.id === 'bobandweave' ? a.st.k || 0 : a.id === 'immovable' && w.p.guards < w.guardMax() ? a.s.grow - (a.st.g || 0) : 0;
const readyUp = a => { if (a.id === 'immovable') a.st.g = a.s.grow; else { a.cd = sooner; if (!K[a.id].cast) a.st.k = sooner; } };
export function installGear(W) {
  const P = W.prototype;
  P.initGear = function (worn, loot) {
    this.luck = rng(this.seed * 31 + 77); this.loot = loot; this.owned = new Set(loot?.has); this.found = []; this.worn = {chest: null, amulet: null, ring: null}; this.gear = null; this.gearT = {stitch: []};
    for (const s of SLOTS) if (worn?.[s]) this.wear(worn[s]); this.p.hp = this.p.maxHp;
  };
  P.wear = function (it) { const old = this.worn[it.slot]; this.worn[it.slot] = fresh(it); this.sumGear(); const d = (this.worn[it.slot].mods.hp || 0) - (old?.mods.hp || 0), p = this.p; p.maxHp += d; p.hp = Math.min(p.maxHp, p.hp + Math.max(0, d)); this.recount(); this.onWear?.(it); };
  P.sumGear = function () { const l = SLOTS.map(s => this.worn[s]).filter(Boolean), g = this.gear = l.length ? {hp: 0, take: 0, regen: 0, move: 0, dmg: 0, cdr: 0, xp: 0} : null; for (const it of l) { for (const [k, v] of Object.entries(it.mods)) g[k] += v; if (it.named) g[it.named] = true; } };
  // in recount(), before anything reads the numbers
  P.gearMul = function (m) { const g = this.gear; m.dmg *= 1 + g.dmg / 100; m.tempo *= 1 + g.cdr / 100; m.speed *= 1 + g.move / 100; m.mend += g.regen; };
  P.gearSay = function (k, x, y, o) { this.fire(k); if (this.view) this.fx.push({k: 'gear', what: k, x, y, ...o}); };

  // ── a hit on him
  P.caisson = function () { const T = this.gearT; if (!this.gear.caisson || T.caisson > this.t) return false; T.caisson = this.t + G.caisson.every; this.p.inv = .5; this.gearSay('caisson', this.p.x, this.p.y); return true; };
  P.gearHurt = function (d) {
    const g = this.gear, T = this.gearT, p = this.p; if (!(p.hp > 0)) return;
    if (g.rainslick) { p.inv = Math.max(p.inv, G.rainslick.safe); this.gearSay('rainslick', p.x, p.y); }
    if (g.stitchwork) { T.stitch.push({rate: d * G.stitchwork.part / 100 / G.stitchwork.over, until: this.t + G.stitchwork.over}); this.gearSay('stitchwork', p.x, p.y); }
    if (g.rivetrow) { this.gearSay('rivetrow', p.x, p.y, {r: G.rivetrow.r}); this.later(.02, () => { for (const f of this.near(p.x, p.y, G.rivetrow.r).slice()) this.hit(f, powAt(this.level) * G.rivetrow.pow, BY); }); }
    if (g.fogbell && p.hp < p.maxHp / 2 && !(T.fogbell > this.t)) { T.fogbell = this.t + G.fogbell.every; this.gearSay('fogbell', p.x, p.y, {r: G.fogbell.r}); for (const f of this.near(p.x, p.y, G.fogbell.r).slice()) if (!f.final) f.stunT = Math.max(f.stunT, f.boss ? G.fogbell.boss : G.fogbell.stun); }
  };
  P.stepGear = function (dt) {
    const g = this.gear, T = this.gearT, p = this.p;
    if (T.stitch.length) { T.stitch = T.stitch.filter(s => s.until > this.t); for (const s of T.stitch) this.heal(s.rate * dt); }
    if (g.drizzle && p.hp < p.maxHp / 2) this.heal((G.drizzle.low - NAMED.drizzle.mods.regen) * dt);
    if (g.stamp && this.t >= (T.stamp ??= this.t + G.stamp.every)) { let b = null, most = .25; for (const a of this.abilities) { const n = waitOf(this, a); if (n > most) { most = n; b = a; } } if (b) { readyUp(b); T.stamp = this.t + G.stamp.every; this.gearSay('stamp', p.x, p.y); } }
  };

  // ── a hit of his, and what dies of it
  P.gearHit = function (f, dmg, o) {
    const g = this.gear;
    if (g.filament && !o.flat && this.luck() * 100 < G.filament.odds && this.ration('filament', G.filament.rate)) { const x = f.x, y = f.y; this.later(.03, () => { const l = this.near(x, y, G.filament.r).filter(q => q !== f && !q.dead).sort((a, b) => dist(a.x - x, a.y - y) - dist(b.x - x, b.y - y)).slice(0, G.filament.n); for (const q of l) { this.gearSay('filament', x, y, {x2: q.x, y2: q.y}); this.hit(q, dmg * G.filament.part / 100, BY); } }); }
    if (g.razorsshare && !f.boss && f.hp > 0 && f.hp < f.maxHp * G.razorsshare.below / 100) { const left = f.hp; this.raw += left; this.dealt.gear = (this.dealt.gear || 0) + left; f.hp = 0; this.gearSay('razorsshare', f.x, f.y, {r: f.r}); }
  };
  P.gearKill = function (f, o) {
    const g = this.gear; if (g.lostfare && f.xp > 0 && this.luck() * 100 < G.lostfare.odds) { f.xp *= G.lostfare.times; this.gearSay('lostfare', f.x, f.y); }
    if (g.somewhere && !o?.pop && this.luck() * 100 < G.somewhere.odds && this.ration('somewhere', G.somewhere.rate)) { const x = f.x, y = f.y, d = f.maxHp * G.somewhere.part / 100; this.later(.08, () => { this.gearSay('somewhere', x, y, {r: G.somewhere.r}); for (const q of this.near(x, y, G.somewhere.r).slice()) this.hit(q, d, {...BY, pop: true}); }); }
  };

  // ── finding it
  P.dropGear = function (f) { if (this.loot && f.boss && !f.final && (LOOT.sure.includes(f.type) || this.luck() < LOOT.other)) { const it = this.newGear(LOOT.odds); if (!it.once || !this.loot.had?.(it.once)) this.items.push({kind: 'gear', x: f.x + 34, y: f.y + 20, t: 0, gear: it}); } };
  // `once` counts the pieces of a run that is saved at doors: going on from a door again does not drop a piece he already took home
  P.newGear = function (odds) { const it = rollGear(this.luck, odds, this.owned); if (this.run) it.once = `${this.run}-${this.drops = (this.drops || 0) + 1}`; if (it.named) this.owned.add(it.named); return it; };
  P.gotGear = function (it) { this.found.push(it); this.onLoot?.(it); };
  // he beat Goliath: Goliath's own piece, and whatever still lies on the street
  P.winGear = function () { if (!this.loot) return; for (const q of this.items) if (q.kind === 'gear') this.gotGear(q.gear); this.items = this.items.filter(q => q.kind !== 'gear'); this.gotGear(this.newGear(LOOT.goliath)); };
}
