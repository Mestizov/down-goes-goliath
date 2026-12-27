import {play} from './bot.mjs';
import {World} from '../src/sim/world.js'; import {clock, FAST, CAP, RISE, AHEAD, TABLE} from '../src/data/waves.js';
// Does the running game spawn what Mad Forest does? The rows below were read off the wikis on 22 December 2026, separately from
// src/data/waves.js: minute, enemy minimum, seconds between spawns, kinds of enemy, bosses, events as [name, chance %, times].
//   https://vampire.survivors.wiki/w/Mad_Forest   https://vampire-survivors.fandom.com/wiki/Mad_Forest
// The waves last half a minute, with the source's intervals in real seconds, so a wave has half its spawn moments, and an event that would come after its wave is left out.
// A wave fills up over RISE seconds, so its minimum is measured after that, and the first foes of a `flood` come AHEAD seconds early: checked on their own.
// Ours (src/data/waves.js): 50% for the bats of wave 20, four kinds in wave 27 and its ghosts closer together.
const S = 'swarm', W = 'wall', ROWS = [[15, 1, 1, 0], [30, 1, 2, 1], [50, .5, 3, 0, [S, 100, 3]], [40, .25, 1, 1, [S, 10, 2]], [30, 1, 2, 0, [S, 10, 2]], [10, 1, 1, 1, [W, 100, 1]], [20, .5, 2, 0, [S, 10, 2]], [80, .5, 3, 1, [S, 80, 5]], [100, 1.5, 1, 1, [S, 80, 1]], [30, .5, 2, 1, [S, 70, 1]],
  [10, .5, 2, 1, [W, 100, 1]], [300, .1, 1, 1, [S, 10, 2]], [20, .25, 3, 1, [S, 10, 2]], [150, .5, 3, 0, [S, 70, 34]], [20, .1, 2, 1], [100, .1, 3, 1, [W, 80, 1]], [100, .1, 3, 1], [20, 1, 1, 0], [60, .5, 2, 1], [100, .5, 2, 0],
  [100, .1, 3, 1, [S, 50, 34]], [300, .1, 1, 2], [200, .1, 2, 1], [300, .1, 2, 1], [300, .1, 2, 1], [100, .1, 1, 1, [W, 100, 2]], [150, .1, 2, 0], [300, .1, 4, 1, [S, 100, 17]], [300, .1, 2, 0], [300, .1, 2, 1, [S, 64, 10]]];
let bad = 0; if (clock(900) !== 1800 || clock(180) !== 360) { bad++; console.log('  FAIL the clock does not fit the waves into the run'); } const no = m => { bad++; console.log('  FAIL', m); }, out = [], RUNS = 4, DT = 1 / 30;
// 1. an empty street: every interval must bring exactly the minimum. 2. nobody dies: the street fills to 300 and stops. Events and bosses are counted over a dozen seeds.
const seen = ROWS.map(() => ({ticks: 0, made: 0, boss: 0, ev: {}, kinds: new Set(), odd: 0}));
for (let seed = 1; seed <= RUNS; seed++) {
  const w = new World({seed}); w.abilities = []; w.log = {tick(m, now, made) { const s = seen[m]; s.ticks++; if (w.t % 30 <= RISE) { s.rise = Math.max(s.rise || 0, made); return; } s.full = (s.full || 0) + 1; s.made += made; if (made !== Math.max(ROWS[m][0] - now, 0) && now < ROWS[m][0]) s.odd++; }, wave() {}, event(m, k) { const e = seen[Math.min(29, m)].ev; e[k] = (e[k] || 0) + 1; }};
  const spawn = w.spawn.bind(w); let boss = 0; w.spawn = (t, x, y, o) => { const f = spawn(t, x, y, o); if (f.boss && w.wave < 30 && !f.final) seen[w.wave].boss++; else if (!f.fixed && !f.wall && !f.final) { if (TABLE[w.wave + 1]?.flood && w.t % 30 >= 30 - AHEAD) seen[w.wave].early = (seen[w.wave].early || 0) + 1; else seen[w.wave].kinds.add(t); } return f; };
  while (w.t < 900 - DT) { w.t += DT; w.stepSpawner(DT); w.foes.length = 0; w.p.hp = 1e9; }
}
ROWS.forEach(([min, every, kinds, bosses, ev], m) => {
  const s = seen[m], ticks = s.ticks / RUNS, want = 60 / FAST / every, per = s.made / s.full; if (Math.abs(ticks - want) > Math.max(1.5, want * .02)) no(`minute ${m}: ${ticks.toFixed(1)} spawn moments, the source has ${want}`); if (Math.abs(per - min) > .5) no(`minute ${m}: ${per.toFixed(1)} a time, the source has ${min}`); if (s.kinds.size > kinds || s.kinds.size < 1) no(`minute ${m}: ${s.kinds.size} kinds, the source has ${kinds}`); if (s.boss !== bosses * RUNS) no(`minute ${m}: ${s.boss / RUNS} bosses, the source has ${bosses}`);
  if (s.rise > Math.max(min, kinds) + .5) no(`minute ${m}: ${s.rise} at once while it fills up`); if (ROWS[m + 1] && TABLE[m + 1].flood && !(s.early / RUNS > AHEAD / .15 * .9)) no(`minute ${m}: only ${s.early / RUNS} foes come ahead of the flood`);
  const got = ev ? (s.ev[ev[0]] || 0) / RUNS : Object.values(s.ev).reduce((a, b) => a + b, 0), exp = ev ? ev[1] / 100 * ev[2] : 0,
     room = ev && ev[1] < 100 ? 3.2 * Math.sqrt(ev[2] * ev[1] / 100 * (1 - ev[1] / 100) / RUNS) + .01 : .01; if (Math.abs(got - exp) > room) no(`minute ${m}: ${got.toFixed(2)} events, the source averages ${exp.toFixed(2)}`);
  out.push(`${String(m).padStart(2)}  ${String(min).padStart(3)} every ${every}s  ${ev ? ev[0] + ' ' + got.toFixed(1) + ' of ' + exp.toFixed(1) : ''}`);
});
{ const w = new World({seed: 3}); w.abilities = []; w.t = 331; let top = 0; for (let i = 0; i < 25 * 60; i++) { w.t += 1 / 60; w.stepSpawner(1 / 60); top = Math.max(top, w.regulars()); } if (top !== CAP && Math.abs(top - CAP) > 1) no(`nobody dying: ${top} on the street, the cap is ${CAP}`); }
// a flood comes from one side first and is all around him half a wave later
{ const w = new World({seed: 7}); w.abilities = []; w.t = 324; w.wave = 10; const part = (from, to) => { const l = []; const was = w.spawn.bind(w); w.spawn = (t, x, y, o) => { const f = was(t, x, y, o); if (t === 'visor' && !o) l.push(Math.cos(Math.atan2(y - w.p.y, x - w.p.x) - w.side)); return f; }; while (w.t < to) { w.t += 1 / 30; w.stepSpawner(1 / 30); w.foes.length = 0; } w.spawn = was; return [l.length, l.filter(c => c < 0).length / l.length]; }; const [n, back] = part(324, 330), [, late] = part(330 + 15, 355); if (!(n > 30) || back > 0 || !(late > .3)) no(`the flood at 5:30: ${n} foes ahead, ${back} of them from behind, ${late} from behind later`); }
// what is sized to the picture has to work in every picture: wide, square, a phone held upright
for (const [vw, vh] of [[2390, 1410], [2300, 1295], [1500, 1410], [1100, 2560], [1240, 620]]) {
  const mk = seed => { const w = new World({seed, vw, vh}); w.stepSpawner = () => {}; w.foes.length = 0; w.abilities = []; w.p.maxHp = w.p.hp = 1e9; return w; }, run = (w, s) => { for (let i = 0; i < s * 30; i++) w.step(1 / 30, 0, 0); };
  let made = 0, there = 0, seen = 0; for (let k = 0; k < 6; k++) { const w = mk(40 + k), was = new Set(); w.runEvent({kind: 'swarm', foe: 'swarmling', n: 20}); made += 20; run(w, .5); there += w.foes.length; for (let i = 0; i < 26; i++) { run(w, .5); for (const f of w.foes) if (w.inView(f)) was.add(f.id); } seen += was.size; if (w.foes.length) no(`${vw}x${vh}: ${w.foes.length} of a swarm still there after 13 seconds`); }
  if (there < made) no(`${vw}x${vh}: ${made - there} of ${made} in a swarm are gone half a second after they appear`); if (seen < made * .9) no(`${vw}x${vh}: only ${seen} of ${made} in a swarm ever cross the picture`);
  { const w = mk(3); w.runEvent({kind: 'wall', foe: 'thorn', n: 100, lasts: 30}); const l = w.foes.filter(f => f.wall); let gap = 0; l.forEach((f, i) => { const q = l[(i + 1) % l.length]; gap = Math.max(gap, Math.hypot(f.x - q.x, f.y - q.y) - f.r - q.r); }); if (l.length !== 100 || gap > w.p.r * 2) no(`${vw}x${vh}: the wall has a gap of ${gap.toFixed(0)}, he is ${w.p.r * 2} wide`); }
  { const w = mk(4); w.lamps = []; for (let i = 0; i < 8; i++) { const s = w.edge(.2); w.lamps.push({x: s.x, y: s.y, hp: 1, ph: 0}); } run(w, .2); if (w.lamps.length < 8) no(`${vw}x${vh}: street lamps vanish as they appear`); }
}
// every foe has the same shape from the start, or the street gets slow: a new property on a foe belongs in World.spawn too
for (const hero of ['talus', 'nightveil', 'oathless']) { const late = new Set(); let own = null; play({seed: 5, hero, god: true, until: 420, each: (w, k) => { own ??= new Set(Object.keys(w.spawn('husk', 1e6, 1e6, {life: 1e-6}))); if (k % 30 === 0) for (const f of w.foes) for (const key in f) if (!own.has(key)) late.add(key); }}); if (late.size) no(`${hero}: foes get ${[...late].join(', ')} later on, which World.spawn does not name`); }
if (process.argv[2] === 'v') console.log(out.join('\n')); console.log(bad ? bad + ' failures' : `spawns ok: 30 waves match; half a minute each`); if (bad) process.exitCode = 1;
