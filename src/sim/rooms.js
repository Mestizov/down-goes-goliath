import {ROOM, ROOMS, WAY, FULL} from '../data/forest.js';
import {rng} from './rng.js';
import {len as dist} from './len.js';
// The rooms of the full run. They lie side by side on one street, so walking through a door is just walking: the clock, his attacks and the bosses go on.
// w.here is the one he is in: its walls (x0, x1, y0, y1), what there is to do (need, got), and the door once it is open.
const STEP = {E: [1, 0], N: [0, -1], S: [0, 1]}, KEY = 46, RING = 165;
// What a saved run does not keep: the street itself, and what is worked out again from the cards
const SKIP = new Set(['H', 'hero', 'night', 'oath', 'kinds', 'seed', 'hard', 'hyper', 'fast', 'street', 'deal', 'rnd', 'view', 'vw', 'vh', 'full', 'walk', 'stretch', 'foes', 'shots', 'zones', 'gems', 'items', 'lamps', 'piles', 'heap', 'ball', 'litter', 'bullets', 'queue', 'fx', 'p', 'abilities', 'grid', '_l', '_s', 'choice', 'pending', 'over', 'table', 'tempo', 'lasts', 'row', 'events', 'log', 'runlog', 'here', 'run', 'bank', 'target', 'top', 'cur', 'passed', 'worn', 'loot', 'gear', 'giant', 'hazards', 'shades', 'trail', 'faces', 'lures', 'veilAt', 'at', 'frame', 'fallen', 'T', 'kindOf', 'belong', 'res', 'keys', 'mul', 'sore', 'soreT']);
const OF = ['id', 'rank', 'fork', 'silent', 'ult', 'ultAt', 'with', 'born', 'casts', 'boost', 'both', 'twice', 'quick', 'sawn', 'wait'];
const plain = (v, d = 0) => v === null || ['number', 'string', 'boolean'].includes(typeof v) || typeof v === 'object' && d < 4 && (Array.isArray(v) || v.constructor === Object) && Object.values(v).every(x => plain(x, d + 1));

export function installRooms(W) {
  const P = W.prototype;
  P.initRooms = function (from = null) { this.enterRoom(from?.i || 0, from); };
  // where he is told to go next, for the arrow and for the test player
  P.goalAt = function () {
    const q = this.here; if (!q) return null; if (q.open) return {x: q.door.x + q.door.dx * 90, y: q.door.y + q.door.dy * 90}; if (q.done) return null;
    const l = q.goal === 'locks' ? q.locks.filter(f => !f.dead) : q.goal === 'keys' || q.goal === 'hold' ? q.spots.filter(s => !s.done) : []; let best = null, bd = 1e18; for (const s of l) { const d = (s.x - this.p.x) ** 2 + (s.y - this.p.y) ** 2; if (d < bd) { bd = d; best = s; } } return best;
  };
  // anywhere in the room, off the walls and not right beside him
  P.spot = function () { const q = this.here; for (let i = 0; ; i++) { const s = {x: q.x0 + 120 + this.rnd() * (ROOM.w - 240), y: q.y0 + 120 + this.rnd() * (ROOM.h - 240)}; if (i > 20 || dist(s.x - this.p.x, s.y - this.p.y) > 350) return s; } };
  P.inside = function (f) { const q = this.here, x = Math.max(q.x0 + 30, Math.min(q.x1 - 30, f.x)), y = Math.max(q.y0 + 30, Math.min(q.y1 - 30, f.y)); return x === f.x && y === f.y ? f : Object.assign(Object.create(f), {x, y}); };
  P.enterRoom = function (i, from) {
    const R = ROOMS[i], way = WAY[i], back = WAY[i - 1], last = i === ROOMS.length - 1; let cx = 0, cy = 0; for (let k = 0; k < i; k++) { const [dx, dy] = STEP[WAY[k]]; cx += dx * (ROOM.w + ROOM.wall); cy += dy * (ROOM.h + ROOM.wall); }
    const hw = ROOM.w / 2, hh = ROOM.h / 2, [ox, oy] = STEP[way] || [0, 0], [ix, iy] = back ? STEP[back] : [0, 0], q = this.here = {i, last, name: R.name, goal: R.goal, secs: R.secs, need: R.n, got: 0, k0: this.kills, since: this.t, cx, cy, x0: cx - hw, x1: cx + hw, y0: cy - hh, y1: cy + hh, open: false, done: false, spots: [], locks: [], door: last ? null : {x: cx + ox * hw, y: cy + oy * hh, dx: ox, dy: oy}, came: back ? {x: cx - ix * hw, y: cy - iy * hh, dx: ix, dy: iy} : null};
    // things to walk to are spread out: each on its own part of the way round the room, whatever the seed
    const r = rng(this.seed * 977 + i * 31 + 5), turn = r() * 6.283; for (let k = 0; k < R.n && R.goal !== 'clear'; k++) { const a = turn + (k + (r() - .5) * .4) / R.n * 6.283, m = R.goal === 'keys' ? .5 + r() * .5 : .8, s = {x: cx + Math.cos(a) * hw * .84 * m, y: cy + Math.sin(a) * hh * .8 * m, t: 0, done: false}; if (R.goal === 'locks') { const f = this.spawn('lock', s.x, s.y); f.hp = f.maxHp = R.hp * (this.hard ? this.H.hard.hp : 1); q.locks.push(f); } else q.spots.push(s); }
    this.lamps.length = 0; for (let k = 0; k < 2; k++) { const s = this.spot(); this.lamps.push({x: s.x, y: s.y, hp: 1, ph: k * 2}); }
    if (from) { this.p.x = q.came ? q.came.x + ix * 70 : cx; this.p.y = q.came ? q.came.y + iy * 70 : cy; } if (this.view) this.fx.push({k: 'room', i, name: R.name});
  };
  P.stepRooms = function (dt) {
    const q = this.here, p = this.p; if (this.over) return;
    if (!q.done) {
      if (q.goal === 'clear') q.got = Math.min(q.need, this.kills - q.k0); else if (q.goal === 'locks') q.got = q.locks.filter(f => f.dead).length;
      else for (const s of q.spots) if (!s.done && dist(p.x - s.x, p.y - s.y) < (q.goal === 'keys' ? KEY : RING)) { s.t += dt; if (q.goal === 'keys' || s.t >= q.secs) { s.done = true; q.got++; if (this.view) this.fx.push({k: 'goalbit', x: s.x, y: s.y}); } }
      if (q.got >= q.need) { q.done = true; q.took = this.t - q.since; (this.took ||= []).push(Math.round(q.took)); q.open = !q.last; if (q.last) this.pending.push({kind: 'chest', odds: [0, 0]}); if (this.view) this.fx.push({k: 'door', last: q.last}); }
    }
    // the walls. An open door is a gap in one of them
    const d = q.door, at = q.open && Math.abs(d.dx ? p.y - d.y : p.x - d.x) < ROOM.door - p.r, far = ROOM.wall + 60; const x0 = q.x0 + p.r, x1 = q.x1 - p.r + (at && d.dx > 0 ? far : 0), y0 = q.y0 + p.r - (at && d.dy < 0 ? far : 0), y1 = q.y1 - p.r + (at && d.dy > 0 ? far : 0);
    p.x = Math.max(x0, Math.min(x1, p.x)); p.y = Math.max(y0, Math.min(y1, p.y));
    if (q.open && ((p.x - d.x) * d.dx + (p.y - d.y) * d.dy) > ROOM.wall / 2) this.nextRoom();
    if (this.t >= FULL.ends) this.over = {won: true, part: true};
  };
  // Through the door. The foes of the old room stay behind it. Bosses come after him, what lies on the ground comes with him
  P.nextRoom = function () {
    const p = this.p, i = this.here.i + 1, d = this.here.door; for (const f of this.foes) if (!f.boss && !f.held && !f.dead) { f.dead = true; this.unpile(f); } this.bullets.length = 0; for (const g of this.gems) g.pull = g.pull || 400; this.items.forEach((it, n) => { const deep = ROOM.wall + 150 + Math.floor(n / 8) * 60, side = (n % 8 - 3.5) * 60; it.x = d.x + d.dx * deep + d.dy * side; it.y = d.y + d.dy * deep + d.dx * side; });
    this.enterRoom(i); const c = this.here.came; if (c.dx) p.x = Math.max(p.x, c.x + p.r); else p.y = c.dy > 0 ? Math.max(p.y, c.y + p.r) : Math.min(p.y, c.y - p.r);
    this.heal(ROOM.heal); if (i % ROOM.chest === 0) this.pending.push({kind: 'chest', odds: [0, 0]}); this.saveSoon = true;
  };
  // A run is saved as he comes through a door and has no card screen open: what he holds how far he is, and the XP and drops on their way with him, and the bosses that came after him. Not the other foes
  P.saved = function () {
    const w = {}; for (const k of Object.keys(this)) { if (SKIP.has(k) || k === 'saveSoon' || typeof this[k] === 'function') continue; if (this[k] instanceof Set) w[k] = {set: [...this[k]]}; else if (plain(this[k])) w[k] = this[k]; }
    for (const it of this.items) if (it.gear) it.gear.once ||= `${this.run || 'door'}-${Math.random().toString(36).slice(2, 10)}`; /* a piece on the ground gets a mark, so going on twice does not find it twice */
    const {report, ...log} = this.runlog || {}; return JSON.parse(JSON.stringify({v: 1, run: this.run, log, hero: this.hero, seed: this.seed, hard: this.hard, hyper: this.hyper, worn: this.worn, room: this.here.i, w, xp: this.gems.reduce((n, g) => n + (g.gone ? 0 : g.v), 0), items: this.items.filter(it => plain(it)), bosses: this.foes.filter(f => f.boss && !f.dead && !f.T.still).map(f => ({type: f.type, hp: f.hp, maxHp: f.maxHp, scale: f.scale, chest: f.chest, augment: f.augment})), events: this.events.filter(e => plain(e)), p: {hp: this.p.hp, maxHp: this.p.maxHp, guards: this.p.guards}, abilities: this.abilities.map(a => Object.fromEntries(OF.filter(k => a[k] !== undefined).map(k => [k, a[k]])))}));
  };
  P.restore = function (s) {
    this.run = s.run;
    this.abilities = []; this.foes.length = 0; this.pending.length = 0; for (const a of s.abilities) Object.assign(this.gain(a.id), a); for (const [k, v] of Object.entries(s.w)) this[k] = v?.set ? new Set(v.set) : v;
    this.pending.length = 0; this.choice = null; this.first = false; Object.assign(this.p, s.p); this.wave = Math.floor(this.t / 60); this.events = s.events || []; this.initRooms({i: s.room}); this.recount(); Object.assign(this.p, s.p);
    const p = this.p, q = this.here; if (s.xp > 0) this.gems.push({x: p.x, y: p.y, v: s.xp, pull: 400, gone: false, born: this.t}); for (const it of s.items || []) this.items.push({...it});
    for (const [i, b] of (s.bosses || []).entries()) { const f = this.spawn(b.type, p.x + (q.cx > p.x ? 700 : -700), p.y + i * 120, {boss: true, scale: b.scale}); Object.assign(f, b); } return this;
  };
}
