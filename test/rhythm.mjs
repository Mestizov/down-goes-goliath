import {World} from '../src/sim/world.js'; import {HERO_IDS} from '../src/data/heroes.js'; import {steer, judge} from './bot.mjs';
// Do a run's kills rise and fall like a Mad Forest run's? HIS is kills per minute in each of its 30 minutes, the average of three recorded runs.
// Half a minute of ours stands for one of those. Six runs each, because three can miss by chance. The fighters can't die here, so that every run has all 30 waves.
// `like` is 1 when the two lines rise and fall together. The three recorded runs score .96 to .99 against each other.
const HIS = [89, 179, 513, 302, 275, 67, 167, 758, 862, 323, 340, 2676, 672, 2215, 1119, 1536, 1490, 209, 449, 702, 2186, 492, 720, 831, 888, 737, 1279, 2882, 1429, 1239];
const like = (a, b) => { const l = q => { q = q.map(x => Math.log(x + 30)); const m = q.reduce((s, x) => s + x) / q.length; return q.map(x => x - m); }, x = l(a), y = l(b), dot = (p, q) => p.reduce((s, v, i) => s + v * q[i], 0); return dot(x, y) / Math.sqrt(dot(x, x) * dot(y, y)); };
let bad = 0; const out = [];
for (const hero of HERO_IDS) {
  const sum = Array(30).fill(0); for (const seed of [11, 12, 13, 21, 22, 23]) { const w = new World({seed, hero, lean: true}), st = {way: 'auto'}; let mx = 0, my = 0, n = 0, was = 0; while (w.t < 900) { while (w.choice) judge(w, {few: 2}); if (n++ % 15 === 0) [mx, my] = steer(w, st); w.step(1 / 60, mx, my); w.fx.length = 0; w.p.hp = Math.max(w.p.hp, w.p.maxHp * .5); if (w.over) { w.over = null; w.p.dead = false; } const i = Math.floor(w.t / 30); if (i > was) { sum[was] += w.kills / 3; if (i < 30) sum[i] -= w.kills / 3; was = i; } } }
  const k = like(sum, HIS); out.push(hero + ' ' + k.toFixed(2)); if (!(k > .88)) { bad++; console.log(`  FAIL ${hero}: ${k.toFixed(2)}, kills a minute ${sum.map(Math.round).join(' ')}`); }
}
console.log(bad ? bad + ' failures' : 'rhythm ok: ' + out.join(', ')); if (bad) process.exitCode = 1;
