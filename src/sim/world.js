import {rng} from './rng.js';
import {len as dist} from './len.js';
import {Grid} from './grid.js';
import {installCombat} from './combat.js';
import {installKit} from './kit.js';
import {installSpawner} from './spawner.js';
import {installOffers} from './offers.js';
import {installTies} from './ties.js';
import {installBoss} from './boss.js';
import {installNight} from './night.js';
import {installOath} from './oath.js';
import {installKnacks} from './knacks.js';
import {installAttrs} from './attrs.js';
import {installWays} from './ways.js';
import {installBrawl} from './brawl.js';
import {installBrawlCards} from './brawlcards.js';
import {installBrawlTies} from './brawlties.js';
import {installGear} from './gear.js';
import {R, KEYS} from '../data/keywords.js';
import {HEROES, LATE} from '../data/heroes.js';
import {FOES} from '../data/foes.js';
import {FULL} from '../data/forest.js';
import {installRooms} from './rooms.js';

// One run of the game, with no drawing in it. step(dt, mx, my) moves it on; fx is what just happened, for whoever is watching.
// Enemy speeds in the tables are the source's own numbers, and 100 there is not the player's speed. In the developer's browser demo
// (https://html-classic.itch.zone/html/5185382/main.364c22b224c8899d4d20.bundle.js) the player walks 82.5 pixels a second and a foe 0.231 for each point, so a foe needs 357
// to keep up. Measured in the released game: a bat (140) goes at 39% of the player's speed, a zombie (100) at 28%. The same sum.
export const RUN = {length: 900, hp: 160, speed: 160, pickup: 70, iframe: .5, grow: 4, xp: 1.0, sore: .2, soreFor: 3}, PACE = RUN.speed / 357;
// They start at the source's pace and strength, and stay there for the first minutes. After that the street wakes up: by 11:00
// they walk nearly twice as fast, and by 14:00 the big ones take two and a half times the punishment. (Ours: the source leaves this to its Curse stat.)
// a value over the run, from [second, value] pairs, straight between them
// sore: what a foe hits him for counts less the more he was hit for just before, counted without armor and cards, so that those take off exactly what they say: at `sore` of his max HP it is half. That memory fades to a third in `soreFor` seconds. So one hit hurts in full and a crowd wears him down instead of ending the run in a moment. Goliath's own hits always count in full
const curve = (l, t) => { let i = 0; while (i < l.length && t >= l[i][0]) i++; if (!i) return l[0][1]; if (i === l.length) return l[i - 1][1]; const [a, x] = l[i - 1], [b, y] = l[i]; return x + (y - x) * (t - a) / (b - a); };
const ramp = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
// Talus on Normal, so that good picks show from the first minutes
//   weak, slow   the damage and the pace of a rank 1 ability, as a share of what it has at rank 5. The ranks between climb evenly
//   worth        how many ranks a rank or a stat card gives, to make up for the levels without cards
//   hps, hits    how much more health the street has and how much harder it hits: [second, times] pairs, straight between them.
//   rerolls      a plan made before the run lives on them, so few of them make forcing one a gamble (Talus, the same 400 runs: 17% of planned ones won with 3 and 24% with 8, while adapting won about 26% either way)
//   pool         the share of his cards that a run is dealt (offers.js, dealPool). 60% and all of them won equally often, so every card is there
//   light        the same as hps for the small foes (`small` in foes.js). They stay weak while the big ones get tougher, so a wave of small ones is a flood he mows down and a wave of big ones is a wall
//   form         how much harder an Unleashed ability hits the street. Goliath has none of this
export const STREET = {weak: .4, slow: .5, worth: 2, form: 1.5, rerolls: 3, pool: 1,
  hps: [[30, 1], [90, 2.5], [270, 2.5], [420, 3.1], [600, 5.6], [900, 20]], hits: [[0, 1], [60, 1.4], [180, 1.8], [360, 2.3], [600, 3.4], [900, 4.7]],
  light: [[0, 1], [300, 1.5], [700, 2.8], [900, 9]]};
// Hard is the same game with a harder street: the same cards, rules and levels as on Normal. How much harder is each fighter's own (heroes.js, HARD). This is Goliath's share, the same for all of them
export const GIANT = {hp: 1.6, hit: 1.5};
// Hyper, on top of Normal or Hard (after Vampire Survivors' mode of that name): he and the foes walk this many times as fast, his abilities come round this much sooner and what they throw flies this much faster, just as far. The waves, the clock and Goliath stay as they are
export const HYPER = 1.65;
export const haste = t => 1 + .9 * ramp(t, 200, 660), tough = t => 1 + 1.5 * ramp(t, 300, 840);
const TAU = Math.PI * 2, ARCS = new Set(['loosecable', 'flex', 'jumpercables']);          // lightning and heat that are drawn as their own ability's

// The camera went back by this much on 27 December 2026, and foes come from just outside the picture, so they come from further away. They hurry over the strip that was added, or every wave would come later and thinner
const WIDER = 1.2, HURRY = 2.4;
export class World {
  constructor({seed = 1, hard = false, hyper = false, view = false, vw = 2784, vh = 1692, hero = 'talus', lean = false, worn = null, loot = null, full = false} = {}) {          // full: the source's 30 minutes in rooms (forest.js, rooms.js)
    this.H = HEROES[hero] || HEROES.talus; this.hero = this.H.id; this.night = this.hero === 'nightveil'; this.oath = this.hero === 'oathless'; this.kinds = this.hero !== 'talus';          // kinds: no tags, no armor and no shooters, and abilities are Attacks, Traps or Defenses
    this.seed = seed; this.hard = hard; this.hyper = hyper; this.fast = hyper ? HYPER : 1; this.street = {...(this.hero === 'talus' ? STREET : this.H.street), ...(hard && this.H.hard.street)}; this.deal = hard && this.H.hard.deal || this.H.deal; this.rnd = rng(seed); this.view = view; this.vw = vw; this.vh = vh;
    this.full = full; this.walk = full ? FULL.walk : RUN.speed; this.stretch = full ? RUN.length / FULL.length : 1; this.t = 0; this.ids = 0; this.foes = []; this.shots = []; this.zones = []; this.gems = []; this.items = []; this.lamps = []; this.piles = []; this.heap = null; this.ball = null; this.litter = []; this.bullets = []; this.queue = []; this.fx = [];
    this.p = {x: 0, y: 0, vx: 0, vy: 0, hp: RUN.hp, maxHp: RUN.hp, face: 0, side: 1, moving: false, inv: 0, guards: 0, air: 0, airT: 0, dead: false, walked: 0, anim: null, r: 15};
    this.force = 0; this.kills = 0; this.level = 1; this.xp = 0; this.xpNeed = xpFor(1); this.hurtTotal = 0; this.healed = 0;
    this.abilities = []; this.aug = {}; this.augs = []; this.body = {}; this.knack = {}; this.tiers = {}; this.have = {}; this.now = {}; this.res = Object.fromEntries(KEYS.map(k => [k, 0]));
    this.mul = {dmg: 1, area: 1, tempo: 1, speed: 1, magnet: 1, armor: 0, mend: 0};
    this.dealt = {}; this.bySrc = {}; this.fired = {}; this.raw = 0; this.lead = {k: 0, was: 0, dps: 0, sec: 12}; this.made = Object.fromEntries(KEYS.map(k => [k, 0])); this.paid = Object.fromEntries(KEYS.map(k => [k, 0]));
    this.grid = new Grid(); this._l = []; this._s = [];
    this.onKill = {}; this.killHooks = []; this.shatterHooks = []; this.crashHooks = []; this.quakeHooks = []; this.burstHooks = []; this.windHooks = []; this.hurtHooks = [];
    this.choice = null; this.pending = []; this.lull = {}; this.dry = 0; this.rerolls = this.street?.rerolls ?? 3; this.banishes = 3; this.banned = new Set();
    this.over = null; this.lateT = -99; this.lateN = 0; this.stormy = 0; this.frozen = 0;
    if (this.night) this.initNight(); if (this.oath) this.initOath(); if (this.hero === 'talus') { this.initWays(); this.initBrawl(); } this.initTies(); this.initSpawner(); this.dealPool(); this.gain(this.H.first); this.initGear(worn, loot); if (full) this.initRooms(); if (lean && this.ways) this.pending.push({kind: 'lean'});          // lean: the run opens with a choice of three stats. worn: {chest, amulet, ring}, loot: {has: [named pieces he owns]}, or nothing drops (gear.js)
  }
  // how far into the run he is, on the clock of the 15 minute run: what grows over a run (foes' health and blows) takes its time from here
  get age() { return this.t * this.stretch; }
  near(x, y, r) { return this.grid.circle(x, y, r, this._l); }
  later(delay, fn) { this.queue.push({t: this.t + delay, fn, cur: this.cur}); }          // cur: whose doing it is, so what an unleashed ability sets off later still looks like it
  has(id) { return !!this.flags?.[id]; }
  rank(id) { const a = this.abilities.find(a => a.id === id); return a && !a.silent ? a.rank : 0; }
  fxArc(a, b, kw) { if (this.view) this.fx.push({k: 'arc', x: a.x, y: a.y, x2: b.x, y2: b.y, kw, ...(this.cur?.def && ARCS.has(this.cur.id) ? this.whose() : null)}); }

  spawn(type, x, y, o = {}) {
    const T = FOES[type], S = T.final ? null : this.street, H = !this.hard ? {hp: 1, hit: 1} : T.final ? GIANT : this.H.hard; let hp = T.hp * (T.perLevel ? Math.max(1, this.level) : 1) * (o.hp || 1) * H.hp;
    if (S) hp *= T.small ? curve(S.light, this.age) : curve(S.hps, this.age) * tough(this.age);
    const f = {id: ++this.ids, type, T, art: T.arts ? T.arts[this.rnd.int(T.arts.length)] : T.art, x, y, z: 0, hp, maxHp: hp, dmg: T.dmg * H.hit, speed: T.speed * PACE * this.walk / RUN.speed * (T.final ? 1 : this.fast), r: T.r * (o.scale || 1), size: o.scale || 1, kb: T.kb, weight: T.kb <= .1 && T.hp >= 150 ? 1 : 0, xp: T.xp, armor: !this.kinds && !!T.armor, plated: !this.kinds && !!T.armor, opened: 0, shootK: 1 + this.ids * .37 % 2, sprint: 0, sprintK: 1 + this.ids * .73 % 4, deafT: 0,
      flits: !!T.float || (T.arts?.[0] || T.art).startsWith('skitter'), boss: !!(T.boss || o.boss), final: !!T.final, chest: o.chest || null, augment: !!T.augment, fixed: T.fixed ? {vx: o.vx, vy: o.vy} : null, life: o.life || 0, wall: o.wall || null,
      kx: 0, ky: 0, dragT: 0, face: 1, ph: this.rnd() * 6, flash: 0, dead: false, stunT: 0, rootT: 0, slowT: 0, slow: 1, pinned: false, near: 0,
      crack: 0, crackDmg: 0, crackSrc: null, breaking: false, sore: 0, shatT: 0, charge: 0, burn: 0, chargeT: 0, chargeK: 0, burnSrc: null, burnt: false, overT: 0,
      air: 0, airT: 0, crashDmg: 0, crashSrc: null, crashWide: 1, bowl: 0, juggle: 0, groundT: 0, rain: false, fly: null, tame: false, tremorT: 0, tremor: 0, tremorSrc: null, loose: false, quakeT: 0, loudT: 0, loud: 1, pile: null, balled: false, cd: null, veilN: 0, veilHits: 0, meAt: -9, markT: 0, markDmg: 0, markK: 1, markSrc: null, dimT: 0, 
      // Set later, by some foes only. They are named here so that every foe has the same shape: with a dozen shapes on the street, stepFoes took over twice as long.
      barbT: undefined, hot: undefined, tremorAt: undefined, stage: undefined, gate: undefined, jump: undefined, shellT: undefined, free: undefined, held: undefined, drop: undefined, smokeN: undefined, smokeT: undefined, markDet: undefined, markAt: undefined, markHold: undefined, detAt: undefined, imgAt: undefined, blastT: undefined, blastN: undefined, mourned: undefined, below: undefined, cross: undefined, spreadN: undefined, haul: undefined, nailT: undefined, rush: 1, tie: undefined, feelT: undefined, feelAt: undefined, detHit: undefined, fell: undefined, baitT: undefined, lone: undefined, loneAt: undefined, book: undefined, trashT: undefined, trash: undefined, clamp: undefined, bag: undefined, inBin: undefined, wetT: undefined, shook: undefined, settle: undefined, glass: 1, greeted: undefined};
    this.foes.push(f); if (this.ways) this.arrive(f); return f;
  }
  // 0 to 1: from 2:30 it grows to 3:10, and from 4:40 it fades until 6:00. The street's own waves are thinnest there
  // one hit per foe per `gap` seconds from a lasting source (a chunk of street, a spin, a swung body)
  touch(f, key, gap) { const c = f.cd || (f.cd = {}); if ((c[key] || 0) > this.t) return false; c[key] = this.t + gap; return true; }

  shoot(o) { const s = {id: ++this.ids, r: 12, pierce: 1, gen: 0, life: 1, kind: 'shard', at: {}, cur: this.ways || this.oath ? this.cur : null, ...o, vx: Math.cos(o.ang) * o.speed * this.fast, vy: Math.sin(o.ang) * o.speed * this.fast, seen: new Set()}; if (!s.lasts) s.life /= this.fast; /* lasts: its card gives it a time, not a distance */ if (this.ways) this.mailbox(s); this.shots.push(s); return s; }
  zone(o) { const z = {id: ++this.ids, t: 0, k: 0, every: .5, cur: this.cur, ...o}; if (this.knack.stayput && (z.put || z.kind === 'epi' || z.kind === 'live')) z.life *= 1 + this.knack.stayput / 100; this.zones.push(z); return z; }

  drop(f) {
    if (f.final || f.T?.still) return; if (this.full) f = this.inside(f);          // nothing falls where he can't get it
    if (f.chest) this.items.push({kind: f.augment ? 'augment' : 'chest', x: f.x, y: f.y, odds: f.chest, t: 0});
    this.dropGear(f); if (f.xp <= 0) return;
    const g = this.gems; if (g.length >= 400) { const red = this.bank && !this.bank.gone ? this.bank : (this.bank = g[0]); red.v += f.xp; if (!red.pull && (Math.abs(red.x - this.p.x) > this.vw / 2 || Math.abs(red.y - this.p.y) > this.vh / 2)) { red.x = f.x; red.y = f.y; } return; }   // the source's rule: past 400, XP piles into one gem. Ours: when it is out of sight it moves to the next foe that falls, so it is never lost
    g.push({x: f.x + (this.rnd() - .5) * 10, y: f.y + (this.rnd() - .5) * 10, v: f.xp, pull: 0, gone: false, born: this.t});
    if (this.view) this.fx.push({k: 'xpDrop', x: f.x, y: f.y, v: f.xp});
  }
  addXp(v) { if (this.gear) v *= 1 + this.gear.xp / 100; this.xp += v * RUN.xp * (1 + ((this.knack.quickstudy || 0) + (this.oath && this.rushing() && this.knack.longroad || 0)) / 100) * (this.t < 300 ? 1 + (this.knack.earlybird || 0) / 100 : 1); while (this.xp >= this.xpNeed) { this.xp -= this.xpNeed; this.level++; this.p.maxHp += RUN.grow; this.heal(RUN.grow * 2); this.xpNeed = xpFor(this.level, LATE.flat); const late = this.steady(this.level), quiet = late ? this.t - this.lateT < LATE.gap : this.quiet(this.level); if (late && !quiet) { this.lateT = this.t; this.lateN++; } if (!quiet) this.pending.push({kind: 'level', level: this.level, augment: late && this.lateN % LATE.every === 0}); if (this.view) this.fx.push({k: 'level', quiet, level: this.level}); } }
  // a level without a card screen: fewer choices, so each one counts, and a card is worth more
  quiet(level) { return !!this.H.screens && !this.H.screens(level); }
  steady(level) { return level > LATE.flat; }
  get worth() { return this.street?.worth || 1; }          // how many ranks one card is worth
  heal(n) { n *= this.mul.heal ?? 1; const p = this.p, was = p.hp; p.hp = Math.min(p.maxHp, p.hp + n); this.healed += p.hp - was; }

  hurt(dmg, f, o = {}) {
    const p = this.p, bare = dmg; if (this.oath && this.eatOnTheWay(f)) return false; if (p.dead || p.inv > 0 || p.air > 0 || this.giant?.dead) return false; if (this.night && !((dmg = this.nightHurt(dmg, f)) > 0)) return false; if (this.oath) dmg = this.oathHurt(dmg, f); if (this.ways && !((dmg = this.slip(dmg, f, o)) > 0)) return false;
    const S = this.street, worn = f && !f.final && S ? (this.sore || 0) * Math.exp((this.soreT - this.t) / RUN.soreFor || 0) : 0; const k = f && !f.final && S ? curve(S.hits, this.age) * (this.full ? curve(FULL.hits, this.t) : 1) * (this.row?.bite || 1) / (1 + worn / (RUN.sore * p.maxHp)) : 1; dmg *= k;
    const A = this.aug; if (f?.dazeT > this.t) dmg *= .5; if (!this.kinds && f && !o.shot && A.personalspace && !f.dead && dist(f.x - p.x, f.y - p.y) < f.r + p.r + 30) { this.fire('personalspace'); this.later(.01, () => { for (const q of this.near(p.x, p.y, p.r + 60).slice()) this.launch(q, {dmg: this.pow * 6, ang: this.aim(q), throw: 90}); }); }
    if (p.guards > 0) {
      p.guards--; p.inv = .5; this.addForce(R.forceBlock * (this.has('perfectcatch') ? 2 : 1)); this.blocks = (this.blocks || 0) + 1;
      if (this.view) this.fx.push({k: 'block', x: p.x, y: p.y});
      for (const q of this.near(p.x, p.y, 70)) this.push(q, Math.atan2(q.y - p.y, q.x - p.x), 260);
      this.onBlock?.(f); return false;
    }
    if (this.oath && this.slipAway(f)) return false;
    if (this.gear && this.caisson()) return false;
    let d = Math.max(1, dmg * this.braced() - this.mul.armor); if (this.has('thickhide')) d = Math.min(d, p.maxHp * .12); if (A.mountain) d *= .5; if (A.toohot && f?.charge > 0) { d *= .5; this.fire('toohot'); this.addCharge(f, 3, this.pow, {src: f.burnSrc}); } if (this.gear) d *= 1 - this.gear.take / 100; if (f && !f.final && S) { this.sore = worn + bare * k; this.soreT = this.t; } p.hp -= this.ways ? this.soak(d) : d; this.lost = (this.lost || 0) + d; this.addForce(R.forceHurt); this.knackHurt(); if (this.night) this.nightWound(f); if (p.hp <= 0 && (this.lastStand?.() || this.oneMore())) { this.hurtTotal += d; for (const fn of this.hurtHooks) fn(d, f); if (this.gear) this.gearHurt(d); return true; } p.inv = RUN.iframe; this.hurtTotal += d; if (this.view) this.fx.push({k: 'hurt', x: p.x, y: p.y, v: d});
    for (const fn of this.hurtHooks) fn(d, f); if (this.gear) this.gearHurt(d);
    if (p.hp <= 0 && this.giant?.dead) p.hp = 1;          // his answer to the last hit was the last hit: that is a win
    if (p.hp <= 0) { p.hp = 0; p.dead = true; this.over = {won: false, by: f?.T?.name || 'the street'}; if (this.view) this.fx.push({k: 'dead', x: p.x, y: p.y}); }
    return true;
  }

  step(dt, mx = 0, my = 0) {
    if (this.over || this.choice) return;
    if (this.pending.length) { this.openChoice(this.pending.shift()); if (this.choice) return; }
    this.t += dt; const p = this.p;
    // the player
    const ml = dist(mx, my), go = ml > .01; if (ml > 1) { mx /= ml; my /= ml; }
    let sp = this.walk * this.fast * this.mul.speed * (this.aug.mountain ? 2 / 3 : 1) * (this.oath ? this.pace() : this.night ? this.stride() : this.stride1());
    if (go && !(p.air > 0) && !(this.aug.holdontight && this.spinning()) && !this.gear?.mooringloop) sp *= 1 - .3 * Math.min(1, (p.crowd || 0) / 6);
    p.moving = go; if (go) { p.face = Math.atan2(my, mx); if (Math.abs(mx) > .1) p.side = mx > 0 ? 1 : -1; }
    let vx = mx * sp, vy = my * sp;
    p.vx = vx; p.vy = vy; p.x += vx * dt; p.y += vy * dt; p.walked += dist(vx, vy) * dt;
    p.inv = Math.max(0, p.inv - dt); if (this.mul.mend) this.heal(this.mul.mend * dt); this.knackStep(dt); if (this.gear) this.stepGear(dt); if (this.H.attrs) this.stepAttrs(dt);
    if (this.aug.meltdown && p.hp > p.maxHp * .25 && this.near(p.x, p.y, R.meltNear).some(f => f.charge > 0)) p.hp -= R.meltHurt * dt;
    if (this.aug.handsup && this.force > R.forceMax / 2 && this.t > (this.lwT || 0) && !p.guards) { this.lwT = this.t + 4; this.fire('handsup'); this.addGuard(1); }

    this.grid.build(this.foes);
    this.stepSpawner(dt); if (this.ways) { this.stepWays(dt); this.stepBrawl(dt); }
    if (this.queue.length) { const due = []; let n = 0; for (const q of this.queue) { if (q.t <= this.t && due.length < 260) due.push(q); else this.queue[n++] = q; } this.queue.length = n; for (const q of due) { this.cur = q.cur; q.fn(); } this.cur = null; }
    this.stepKit(dt); if (this.night) this.stepNight(dt); else if (this.oath) this.stepOath(dt); else { this.stepForce(dt); this.stepLitter(dt); this.stepBullets(dt); }
    this.stepShots(dt); this.stepZones(dt); this.stepFoes(dt); this.stepPiles(dt); this.stepPickups(dt); this.stepBoss(dt); if (this.full) this.stepRooms(dt);
    if (this.foes.length) { let n = 0; for (const f of this.foes) if (!f.dead) this.foes[n++] = f; this.foes.length = n; }
    if ((this.lead.k += dt) >= .5) this.stepLead();
  }
  // How is he doing? The health of everyone on the street, over the damage he does in a second: how long it would take to put them all down.
  stepLead() { const e = this.lead; let hp = 0; for (const f of this.foes) if (!f.boss && !f.wall) hp += f.hp; e.dps += ((this.raw - e.was) / e.k - e.dps) * .06; e.was = this.raw; e.k = 0; e.sec += (hp / Math.max(1, e.dps) - e.sec) * .1; }

  stepFoes(dt) {
    const p = this.p, A = this.aug, frozen = this.frozen > 0; if (frozen) this.frozen -= dt;
    let hitBy = null, crowd = 0; const foes = this.foes, half = (this.frame = (this.frame || 0) + 1) & 1, wild = A.wildfire;
    const hold = this.ways ? 1 / this.holdK() : 1, surf = A.crowdsurfing, bait1 = this.ways && (this.baits || A.huddled && this.heap); const lures = this.night && (this.lures.length > 0 || this.veiled), quick = this.full ? 1 : haste(this.t), farX = this.vw * .5 + 260, farY = this.vh * .5 + 260, gone = dist(this.vw, this.vh) / 2 + 500, edgeX = this.vw / 2 / WIDER, edgeY = this.vh / 2 / WIDER;
    for (let i = 0; i < foes.length; i++) {
      const f = foes[i]; if (f.dead) continue; if (f.held) { if (f.flash > 0) f.flash -= dt; f.kx = f.ky = 0; f.dragT = 0; continue; }          // in his hands, or on its way out of them
      if (f.flash > 0) f.flash -= dt; if (f.stunT > 0) f.stunT -= f.boss ? dt : dt * hold; if (f.rootT > 0) { f.rootT -= f.boss ? dt : dt * hold; if (f.rootT <= 0) { f.pinned = false; if (f.haul) { f.haul = false; this.drag(f, p.x, p.y, .4, 46); } } }
      if (f.slowT > 0) { f.slowT -= dt; if (f.slowT <= 0) f.slow = 1; }
      if (f.deafT > 0) f.deafT -= dt;
      if (f.charge > 0) {          // burning only does damage: it is not a hit
        f.chargeK -= dt; if (!A.nevercools) f.chargeT -= dt;
        if (f.chargeK <= 0) {
          f.chargeK += R.chargeTick; if (!A.livewiring) this.hit(f, f.burn * R.chargeTick, {src: f.burnSrc, kw: 'burn'}); if (f.dead) continue; if (A.nevercools) this.stoke(f);
          if (wild && (f.spreadN = (f.spreadN || 0) + 1) % 2 === 0) for (let k = 0; k < 2; k++) { const q = this.nearestFrom(f, 200, q => q !== f && !q.burnt); if (q) { this.fire('wildfire'); this.addCharge(q, 1, 0, {perStack: f.burn / f.charge, src: f.burnSrc}); this.fxArc(f, q, 'charge'); } }
        }
        if (f.chargeT <= 0) { f.charge = 0; f.burn = 0; }
      }
      if (f.markT > 0) { this.stepMark(f, dt); if (f.dead) continue; }
      if (f.tremorT > 0) { if (!A.slowboil) f.tremorT -= dt; if (f.tremorT <= 0) { f.tremorT = .05; this.quake(f); if (f.dead) continue; } }
      if (f.T.still) { f.kx = f.ky = f.dragT = f.air = f.z = 0; const l = dist(p.x - f.x, p.y - f.y) || 1, m = f.r + p.r - 4 - l; if (m > 0 && !(p.air > 0)) { p.x += (p.x - f.x) / l * m; p.y += (p.y - f.y) / l * m; } continue; }          // a lock
      if (f.balled) continue;          // part of the ball now
      if (f.life > 0) { f.life -= dt; if (f.life <= 0) { f.dead = true; this.unpile(f); continue; } }

      if (f.air > 0) {                                                        // in the air: it flies, and cannot hurt anyone
        f.air -= dt;
        if (f.rain) { const a = f.id * 2.4, r = 70 + f.id % 7 * 20, k = Math.min(1, dt * 5); f.x += (p.x + Math.cos(a) * r - f.x) * k; f.y += (p.y + Math.sin(a) * r - f.y) * k; f.z += (110 + Math.sin(this.t * 3 + f.id) * 8 - f.z) * k; if (!p.moving) { f.rain = false; f.air = f.airT = .08 + this.rnd() * .3; f.kx = f.ky = 0; f.drop = f.z; } else if (f.air <= 0) this.crash(f); continue; }          // Rain Check: a storm over his head
        f.x += f.kx * dt; f.y += f.ky * dt; const k = Math.min(1, 1 - Math.max(0, f.air) / f.airT); f.z = f.drop ? f.drop * (1 - k * k) : Math.sin(k * Math.PI) * (f.fly ? 26 : 46 + 40 * Math.min(1.5, f.airT));
        if (f.bowl && Math.abs(f.kx) + Math.abs(f.ky) > 40) for (const q of this.near(f.x, f.y, f.r + 14).slice()) if (q !== f && !(q.air > 0) && this.touch(q, 'fly' + f.id, .5)) this.blow([q], (f.crashDmg + 6) * f.bowl, {src: f.crashSrc, t: this.tag('phys')});
        if (f.air <= 0 && !f.dead) { f.drop = 0; this.crash(f); }
        continue;
      }
      if (f.dragT > 0) { f.dragT -= dt; f.x += f.kx * dt; f.y += f.ky * dt; if (f.dragT <= 0) { f.kx = f.ky = 0; } }
      else if (f.kx || f.ky) { f.x += f.kx * dt; f.y += f.ky * dt; const e = Math.exp(-7 * dt); f.kx *= e; f.ky *= e; if (Math.abs(f.kx) + Math.abs(f.ky) < 4) f.kx = f.ky = 0; }
      const dx = p.x - f.x, dy = p.y - f.y, d = dist(dx, dy) || 1, bait = lures ? this.lureFor(f, d) : bait1 && this.baitFor(f), mad = f.trashT > this.t;
      if (f.fixed) { f.x += f.fixed.vx * dt; f.y += f.fixed.vy * dt; f.face = f.fixed.vx > 0 ? 1 : -1; if (d > gone) { f.dead = true; this.unpile(f); continue; } }
      else if (f.wall) { const w = f.wall; w.k += 0; f.x += dx / d * f.speed * dt * (f.stunT > 0 || frozen ? 0 : 1); f.y += dy / d * f.speed * dt * (f.stunT > 0 || frozen ? 0 : 1); }
      else if (!(f.stunT > 0 || f.rootT > 0 || frozen) && f.dragT <= 0) {
        let s = f.speed * (f.final ? 1 : quick) * f.slow * (f.pile && !f.boss ? R.pileSlow : 1) * dt; if (A.wobblyknees && f.tremorT > 0) s *= .5; if (mad) s *= 1.3; if (Math.abs(dx) > edgeX || Math.abs(dy) > edgeY) s *= this.full ? 1 : HURRY;
        if (!this.kinds) {
          if (f.T.runs) { if (f.sprint > 0) { f.sprint -= dt; s *= 1.8; } else if ((f.sprintK -= dt) <= 0 && f.deafT <= 0 && d < 620) { f.sprintK = 3.5 + this.rnd() * 2.5; f.sprint = 1; } }          // a Chaser: it runs you down
          if (f.T.shoots && f.deafT <= 0) { if ((f.shootK -= dt) <= 0 && d < 620 && this.bullets.length < 60) { f.shootK = 3 + this.rnd() * 2; this.enemyShot(f); } if (mad); else if (d < 330) s *= -.5; else if (d < 430) s = 0; }          // a Shooter: it stays back
        } if (bait) { const u = bait.x - f.x, v = bait.y - f.y, l = dist(u, v) || 1; if (l > f.r + 14) { f.x += u / l * s; f.y += v / l * s; } } else if (d > f.r + 6) { f.x += dx / d * s; f.y += dy / d * s; } f.face = dx > 0 ? 1 : -1; f.ph += dt * (f.flits ? .25 + f.slow * .95 : .2 + f.slow * .6 * quick * (f.final ? 1 : this.fast) * Math.min(1.25, f.T.speed / 130) * f.rush);          // legs keep step with the walk; wings and small legs stay quick
      }
      // shoulder room: half the crowd each step
      if ((i & 1) === half && !f.fixed && !f.final) {
        const list = this.grid; let n = 0; const cx = Math.floor(f.x / 72) & 63, cy = Math.floor(f.y / 72) & 63;
        for (let q = list.head[cy * 64 + cx]; q >= 0 && n < 7; q = list.next[q]) { const g = foes[q]; if (!g || g === f || g.dead || g.air > 0) continue; n++; const ex = f.x - g.x, ey = f.y - g.y, rr = (f.r + g.r) * .82, dd = ex * ex + ey * ey; if (dd < rr * rr && dd > .01) { const l = Math.sqrt(dd), k = (rr - l) / l * (g.final || g.weight > f.weight ? .5 : .28); f.x += ex * k; f.y += ey * k; } }
      }
      // out of sight: the horde does not lose him. Bosses included, except Goliath, who jumps.
      if (!f.fixed && !f.wall && !f.final && (Math.abs(f.x - p.x) > farX || Math.abs(f.y - p.y) > farY)) { this.unpile(f); const s = this.edge(.5); f.x = s.x; f.y = s.y; f.kx = f.ky = 0; f.dragT = 0; }
      if (surf && f.pile && !f.boss) continue;          // he stands on them
      if (d < f.r + p.r + 2 && !f.jump) { if (!f.fixed && !(p.air > 0)) crowd += f.weight >= 1 ? 2 : 1; if ((f.wall || f.final) && d < f.r + p.r - 4 && !(p.air > 0)) { const a = d > 1 ? Math.atan2(dy, dx) : p.face, m = Math.min(f.r + p.r - 4 - d, 420 * dt); p.x += Math.cos(a) * m; p.y += Math.sin(a) * m; } }
      if (d < f.r + p.r - 2 && !f.jump && !(f.stunT > 0) && !frozen && (!hitBy || f.dmg > hitBy.dmg)) hitBy = f;
    }
    p.crowd = crowd; if (hitBy && this.hurt(hitBy.dmg, hitBy) && !hitBy.final && !hitBy.wall) hitBy.stunT = Math.max(hitBy.stunT, .45);      // a foe that lands a hit checks its step, so one touch is one touch
  }

  stepShots(dt) {
    let n = 0; const count = this.shots.length;
    for (let i = 0; i < count; i++) {
      const s = this.shots[i]; this.cur = s.cur; s.life -= dt; if (s.life <= 0) { if (!this.kinds && !s.clean) this.drop1(s.x, s.y); s.end?.(s); continue; }
      if (s.seek) { let g = s.target; if (!g || g.dead || s.seen.has(g.id)) { g = null; let bd = 1e9; for (const f of this.near(s.x, s.y, 340)) if (!s.seen.has(f.id)) { const d = (f.x - s.x) ** 2 + (f.y - s.y) ** 2 - (s.love && f.tremorT > 0 || s.wants === 'mark' && f.markT > 0 ? 9e4 : 0); if (d < bd) { bd = d; g = f; } } s.target = g; } if (g) { const a = Math.atan2(g.y - s.y, g.x - s.x), v = dist(s.vx, s.vy); const k = Math.min(1, dt * 14); s.vx += (Math.cos(a) * v - s.vx) * k; s.vy += (Math.sin(a) * v - s.vy) * k; const l = dist(s.vx, s.vy) || 1; s.vx *= v / l; s.vy *= v / l; } else if (s.seen.size) { s.seen.clear(); if (s.own) s.seen.add(s.own); s.idle = (s.idle || 0) + 1; if (s.idle > 3) { s.end?.(s); continue; } } }
      s.x += s.vx * dt; s.y += s.vy * dt; s.fly?.(s, dt); let dead = false; this.mailed = !!s.mail; if (s.grows) s.r = s.r0 * (2 - s.life / s.full); if (s.body && !s.body.dead) { s.body.x = s.x; s.body.y = s.y; }
      for (const f of this.near(s.x, s.y, s.r).slice()) {
        if (f.dead || f.held || f.id === s.own || s.seen.has(f.id) || f.air > 0 && (this.kinds || f.fly)) continue; s.seen.add(f.id);
        if (s.on) { if (s.on(f, s) === false) { dead = true; break; } } else if (this.kinds) { this.hit(f, s.dmg, {src: s.src, kw: s.kw || null, gen: s.gen}); this.push(f, Math.atan2(s.vy, s.vx), 60); } else this.blow([f], s.dmg, {src: s.src, t: s.t, at: s.at, ready: s.ready, cracks: s.kind === 'shard' && s.cracks || 0, ang: Math.atan2(s.vy, s.vx), push: 60});
        if (--s.pierce <= 0) { if (!this.kinds && !s.clean && this.bounce(s)) break; dead = true; break; }
      }
      if (!dead) this.shots[n++] = s; else { if (!this.kinds && !s.clean) this.drop1(s.x, s.y); s.end?.(s); }
    }
    this.mailed = false; this.cur = null;
    const extra = this.shots.length > count ? this.shots.slice(count) : null; this.shots.length = n; if (extra) for (const e of extra) this.shots.push(e);   // keep what was thrown meanwhile
  }

  // Ricochet: a Projectile that would stop at a foe goes on to one more
  bounce(s) { if (!this.aug.ricochet || s.bounced) return false; const q = this.nearestFrom(s, 340, q => !s.seen.has(q.id) && q.id !== s.own && !q.held); if (!q) return false; s.bounced = true; s.pierce = 1; s.life = Math.max(s.life, .8); const v = dist(s.vx, s.vy) || 300, a = Math.atan2(q.y - s.y, q.x - s.x); s.vx = Math.cos(a) * v; s.vy = Math.sin(a) * v; if (s.seek) s.target = q; this.fire('ricochet'); return true; }
  // what a Shooter sends at you
  enemyShot(f) { const p = this.p, a = Math.atan2(p.y - f.y, p.x - f.x); this.bullets.push({x: f.x, y: f.y, a, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, r: 10, dmg: Math.min(16, f.dmg * .5), from: f, life: 5}); if (this.view) this.fx.push({k: 'spit', x: f.x, y: f.y}); }
  stepBullets(dt) {
    if (this.frozen > 0) return; const p = this.p, c = this.aug.humanshield && this.heap, landed = []; let n = 0;
    for (const b of this.bullets) { b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.life <= 0) continue; if (c) { const f = c.m.find(f => !f.dead && dist(f.x - b.x, f.y - b.y) < f.r + b.r + 4); if (f) { this.fire('humanshield'); this.hit(f, this.pow * 2, {src: c.src, kw: 'pile'}); continue; } } if (!(p.air > 0) && dist(p.x - b.x, p.y - b.y) < b.r + p.r) { landed.push(b); continue; } this.bullets[n++] = b; }
    this.bullets.length = n; for (const b of landed) this.hurt(b.dmg, b.from, {shot: true});          // only now: he may hit back, and Return to Sender takes shots off this list
  }

  stepZones(dt) {
    let n = 0; const count = this.zones.length;
    for (let i = 0; i < count; i++) { const z = this.zones[i]; z.t += dt; this.cur = z.cur; if (z.t >= z.life || z.gone) { z.end?.(z); this.cur = null; continue; } if (z.move) z.move(z, dt); this.cur = null; z.k -= dt; if (z.k <= 0) { z.k += z.every; this.cur = z.cur; z.tick?.(z); this.cur = null; } this.zones[n++] = z; }
    const extra = this.zones.length > count ? this.zones.slice(count) : null; this.zones.length = n; if (extra) for (const e of extra) this.zones.push(e);
  }
  stepPickups(dt) {
    const p = this.p, R0 = RUN.pickup * this.mul.magnet; let n = 0;
    for (const g of this.gems) {
      const dx = p.x - g.x, dy = p.y - g.y, d = dist(dx, dy); if (!g.pull && d < R0) g.pull = 160;
      if (g.pull) { g.pull = Math.min(900, g.pull + 900 * dt); if (d < 16 || g.pull * dt >= d) { g.gone = true; this.addXp(g.v); if (this.view) this.fx.push({k: 'gem', v: g.v}); continue; } g.x += dx / d * g.pull * dt; g.y += dy / d * g.pull * dt; }
      this.gems[n++] = g;
    }
    this.gems.length = n; n = 0;
    for (const it of this.items) { it.t += dt; if (dist(p.x - it.x, p.y - it.y) < 34) { this.take(it); continue; } this.items[n++] = it; } this.items.length = n;
    n = 0; for (const l of this.lamps) { if (l.hp <= 0 || Math.abs(l.x - p.x) > this.vw / 2 + 900 || Math.abs(l.y - p.y) > this.vh / 2 + 900) continue; this.lamps[n++] = l; } this.lamps.length = n;
  }
  take(it) {
    if (this.view) this.fx.push({k: 'take', x: it.x, y: it.y, what: it.kind, rar: it.gear?.rar});
    if (it.kind === 'chest') this.pending.push({kind: 'chest', odds: it.odds}); else if (it.kind === 'augment') this.pending.push({kind: 'augment', gift: true}); else if (it.kind === 'gear') { this.gotGear(it.gear); this.pending.push({kind: 'gear', item: it.gear}); }
    else if (it.kind === 'bread') { this.heal(40 + (this.knack.bigeater || 0)); this.fedT = this.t + 20; } else if (it.kind === 'magnet') { for (const g of this.gems) g.pull = g.pull || 300; }
    else if (it.kind === 'hush') { this.frozen = 6; } else if (it.kind === 'nova') { for (const f of this.foes.slice()) if (!f.boss && !f.dead && Math.abs(f.x - this.p.x) < this.vw * .55 && Math.abs(f.y - this.p.y) < this.vh * .55) this.hit(f, f.maxHp * 2, {src: null, kw: 'nova', gen: 9, shared: true}); }
  }
  // things in the world a blow can break
  strikeLamps(x, y, r) { for (const l of this.lamps) if (l.hp > 0 && (l.x - x) ** 2 + (l.y - y) ** 2 < (r + 18) ** 2) { l.hp = 0; if (this.view) this.fx.push({k: 'lamp', x: l.x, y: l.y}); const k = this.rnd(); const kind = k < .5 ? 'bread' : k < .72 ? 'magnet' : k < .88 ? 'hush' : 'nova'; this.items.push({kind, x: l.x, y: l.y, t: 0}); } }
}
// XP to the next level.
// The source asks for 5, then 10 more a level. Ours asks for 10, then 10 more: he starts stronger than a source character and its
// clock speeds up from the fourth minute on. The first level then comes after 15 to 40 seconds, level 10 around the third minute. From 20
// on each level asks for 15% more than the last. Chests hand out ranks too, so six abilities are full around minute 7 to 9.
export function xpFor(level, flat = 1e9) { level = Math.min(level, flat); const n = 10 * Math.min(level, 20); return level <= 20 ? n : Math.round(n * 1.15 ** (level - 20)); }

installCombat(World); installKit(World); installSpawner(World); installOffers(World); installTies(World); installBoss(World); installNight(World); installOath(World); installKnacks(World); installAttrs(World); installWays(World); installBrawl(World); installBrawlCards(World); installBrawlTies(World); installGear(World); installRooms(World);
