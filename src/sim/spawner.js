import {FAST as SHORT, RISE, AHEAD, ROUND, RUSH, TABLE, WAVES, CAP, START_SPAWNS} from '../data/waves.js';
import {FOREST, FULL} from '../data/forest.js';
import {FOES, AS_BOSS} from '../data/foes.js';
import {RUN, PACE, haste} from './world.js';
import {len as dist} from './len.js';
// Runs the Mad Forest table. `F` is the source's own clock.
export const FINAL_ROW = {foes: ['husk', 'visor'], min: 45, every: 1.0};      // company for the last fight (not from the source)
const SWARMED = 420;
export function installSpawner(W) {
  const P = W.prototype;
  P.initSpawner = function () { this.wave = -1; this.spawnK = 0; this.events = []; this.lampK = 0; this.log = null; this.finale = false; this.table = this.full ? FOREST : TABLE; this.tempo = this.full ? FULL.tempo : SHORT; this.lasts = this.full ? FULL.length : RUN.length; };
  P.regulars = function () { let n = this.fallen || 0; for (const f of this.foes) if (!f.dead && !f.boss && !f.fixed && !f.wall) n++; return n; };
  P.alive = function () { let n = 0; for (const f of this.foes) if (!f.dead) n++; return n; };
  // a point just outside the picture, on any of the four sides
  P.edge = function (margin = 0) {
    const p = this.p, w = this.vw / 2 + 50 + margin * 60, h = this.vh / 2 + 60 + margin * 60, r = this.rnd() * (w * 2 + h * 2) * 2; const u = r % (w * 4 + h * 4);
    if (u < w * 2) return {x: p.x - w + u, y: p.y - h}; if (u < w * 4) return {x: p.x - w + (u - w * 2), y: p.y + h}; if (u < w * 4 + h * 2) return {x: p.x - w, y: p.y - h + (u - w * 4)}; return {x: p.x + w, y: p.y - h + (u - w * 4 - h * 2)};
  };
  P.stepSpawner = function (dt) {
    const TABLE = this.table, FAST = this.tempo, F = this.t * FAST, m = Math.floor(F / 60);
    if (this.t >= this.lasts) { if (!this.finale) this.startFinale(); }
    else if (m !== this.wave && m < WAVES) this.startWave(m);
    const row = this.finale ? FINAL_ROW : TABLE[this.wave]; this.row = row;
    if (this.first === undefined) { this.first = false; if (!this.full) for (let i = 0; i < START_SPAWNS; i++) { const a = i * 2.4 + this.seed, d = 340 + i * 75; this.spawn(row.foes[i % row.foes.length], this.p.x + Math.cos(a) * d, this.p.y + Math.sin(a) * d); } }          // the first few are already on the street, each a little further off, so they come one after another
    const into = (F - this.wave * 60) / FAST, next = this.finale ? null : TABLE[this.wave + 1], climb = this.finale || this.full ? 1 : Math.min(1, into / RISE), had = TABLE[this.wave - 1]?.min || 0;          // how far into the wave, in real seconds
    if (next?.flood && 60 / FAST - into <= AHEAD) { if (this.told !== this.wave) { this.told = this.wave; this.aheadK = 0; this.side = this.rnd() * Math.PI * 2; if (this.view) this.fx.push({k: 'flood', text: next.flood}); } this.aheadK -= dt; while (this.aheadK <= 0) { this.aheadK += .15; if (this.alive() < CAP) this.spawnRegular(next.foes[0], Math.PI / 3); } }
    const wide = row.flood && into < ROUND ? Math.PI * (1 + 2 * into / ROUND) / 3 : 0;          // how far to either side of its front a flood reaches: a third of the circle at first
    this.spawnK -= dt;
    while (this.spawnK <= 0) {
      this.spawnK += row.every; const alive = this.alive(); if (alive >= CAP) { this.capped = (this.capped || 0) + 1; continue; }
      const now = this.regulars(), min = row.min > had ? Math.round(had + (row.min - had) * climb) : row.min; let made = 0;
      if (now < min) { const n = Math.min(min - now, CAP - alive); for (let i = 0; i < n; i++) { this.spawnRegular(row.foes[i % row.foes.length], wide); made++; } }
      else for (const k of row.foes) { this.spawnRegular(k, wide); made++; }
      this.log?.tick(this.wave, now, made);
    }
    if (this.events.length) { let n = 0; for (const e of this.events) { if (e.at > F) { this.events[n++] = e; continue; } if (this.rnd() * 100 < e.chance) this.runEvent(e); } this.events.length = n; }
    this.lampK -= dt * FAST; if (this.lampK <= 0) { this.lampK = 1; if (this.lamps.length < 10 && this.rnd() < .1) { const s = this.full ? this.spot() : this.edge(.2); if (!this.lamps.some(l => dist(l.x - s.x, l.y - s.y) < 200)) this.lamps.push({x: s.x, y: s.y, hp: 1, ph: this.rnd() * 6}); } }
  };
  P.spawnRegular = function (type, wide = 0) { let s = this.edge(this.rnd()); for (let i = 0; wide && i < 40 && Math.cos(Math.atan2(s.y - this.p.y, s.x - this.p.x) - this.side) < Math.cos(wide); i++) s = this.edge(this.rnd()); const f = this.spawn(type, s.x, s.y); if (this.full) return f; const v = f.speed * haste(this.t), k = Math.max(1, Math.min(this.row?.rush || 1, RUSH * RUN.speed * this.fast / v)); f.speed *= k; f.rush = k; return f; };
  P.startWave = function (m) {
    this.wave = m; const FAST = this.tempo, row = this.table[m], F = m * 60; this.spawnK = 0; if (this.view) this.fx.push({k: 'wave', m});
    for (const b of row.boss || []) { const s = this.edge(0), T = FOES[b], as = T.boss ? {} : AS_BOSS[b] || {}; const last = b === row.boss[row.boss.length - 1]; const f = this.spawn(b, s.x, s.y, {boss: true, scale: as.scale, hp: as.hp, chest: row.chest && last ? row.chest : null}); if (this.view) this.fx.push({k: 'boss', name: f.T.name}); }
    for (const e of row.events || []) for (let i = 0; i < e.repeat && (i + 1) * e.delay * FAST < 60; i++) this.events.push({...e, m, at: F + (i + 1) * e.delay * FAST});
    this.log?.wave(m);
  };
  P.runEvent = function (e) {
    const p = this.p; this.log?.event(e.m ?? this.wave, e.kind);
    if (e.kind === 'swarm') {
      const a = this.rnd() * Math.PI * 2, D = Math.min(this.vw / 2 / Math.abs(Math.cos(a) || 1e-6), this.vh / 2 / Math.abs(Math.sin(a) || 1e-6)) + 190, cx = p.x + Math.cos(a) * D, cy = p.y + Math.sin(a) * D, b = a + Math.PI + (this.rnd() - .5) * .3, v = FOES[e.foe].speed * PACE * this.walk / RUN.speed * this.fast, life = Math.min(13, (D * 2 + 240) / v);          // gone once they have crossed the view
      const n = Math.min(e.n, SWARMED - this.foes.length);          // several rushes can overlap; past this many on the street the next one comes in thinner
      for (let i = 0; i < n; i++) { const r = Math.sqrt(this.rnd()) * 105, q = this.rnd() * 6.283; this.spawn(e.foe, cx + Math.cos(q) * r, cy + Math.sin(q) * r, {vx: Math.cos(b) * v, vy: Math.sin(b) * v, life}); }
    } else if (e.kind === 'wall') {
      const rx = Math.min(930, this.vw * .5 + 110), ry = Math.min(930, this.vh * .5 - 40), w = {k: 0};          // a hundred stalks leave no gap he fits through up to 930 out, and from up here he sees the ring close
      for (let i = 0; i < e.n; i++) { const q = i / e.n * Math.PI * 2; this.spawn(e.foe, p.x + Math.cos(q) * rx, p.y + Math.sin(q) * ry, {wall: w, life: Math.max(7, e.lasts / this.tempo)}); }
      if (this.view) this.fx.push({k: 'wall'});
    }
  };
}
