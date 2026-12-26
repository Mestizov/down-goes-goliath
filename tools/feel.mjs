// How does the card game feel? Whole runs by two test players, measured with the run log, on one page of numbers.
//   node tools/feel.mjs [runs] [hard]      30 of each takes about two minutes on four cores. Run it before and after a balance change.
//   node tools/feel.mjs logs.json          the same page for real runs: what "Copy run logs" on the end screen gives
// blind takes any card at all. planner ranks its cards up and builds toward Unleashed forms (test/bot.mjs, aim). The gap between them is what choosing well is worth.
import fs from 'node:fs'; import os from 'node:os'; import {fork} from 'node:child_process'; import {fileURLToPath} from 'node:url';
import {World} from '../src/sim/world.js'; import {startLog} from '../src/sim/log.js'; import {steer, pick} from '../test/bot.mjs'; import {rng} from '../src/sim/rng.js';
const REACT = 15;          // steps before he notices something: four looks a second, about a person
function run({seed, who, hard}) {
  const w = new World({seed, hard, lean: true}), st = {}, rnd = rng(seed + 5e5); startLog(w); let mx = 0, my = 0, n = 0;
  while (!w.over && w.t < 1150) { while (w.choice) who === 'blind' ? w.choose(rnd.int(w.choice.options.length)) : pick(w, {aim: true}); if (n++ % REACT === 0) [mx, my] = steer(w, st); w.step(1 / 60, mx, my); w.fx.length = 0; } return {who, ...w.runlog.report()};
}
const mid = l => { const s = l.filter(x => x != null).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : null; }, mean = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0, pc = x => Math.round(x * 100) + '%', clock = s => s == null ? 'never' : Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
const between = (R, a, b) => R.flatMap(r => r.seconds.filter(s => s[0] >= a && s[0] < b)), going = l => l.length ? pc(l.filter(s => s[3] > 0).length / l.length) : '-', rate = l => l.length ? String(mid(l.map(s => s[3]))) : '-';
const ROWS = [
  ['Wins', R => pc(R.filter(r => r.end === 'won').length / R.length)],
  ['Unleashed forms a run', R => mean(R.map(r => r.abilities.filter(a => a.includes('*')).length)).toFixed(1)],
  ['First Unleashed', R => clock(mid(R.map(r => Math.min(...r.abilities.map(a => +a.split('*')[1] || 9999))).map(t => t === 9999 ? null : t)))],
  ['First big cascade (10 payoffs or kills)', R => clock(mid(R.map(r => r.big.length ? Math.min(...r.big.map(b => b[0])) : null)))],
  ['Big cascades a minute', R => mean(R.map(r => r.big.length / (r.t / 60))).toFixed(1)],
  ['Cascades with 3 or more cards in them', R => { let a = 0, n = 0; for (const r of R) for (const [k, v] of Object.entries(r.byCards)) { n += v; if (+k >= 3) a += v; } return pc(a / Math.max(1, n)); }],
  ['Kills by payoffs', R => pc(mean(R.map(r => r.kills ? r.killsBy.payoff / r.kills : 0)))],
  ['Damage from his best ability', R => pc(mean(R.map(r => { const v = Object.values(r.byAbility); return Math.max(0, ...v) / Math.max(1, v.reduce((a, b) => a + b, 0)); })))],
  ...[[0, 180], [180, 360], [360, 540], [540, 720], [720, 900]].map(([a, b]) => [`Minutes ${a / 60} to ${b / 60}: seconds with a payoff, payoffs a second`, R => { const l = between(R, a, b); return going(l) + ', ' + rate(l); }]),
  ['Card screens a minute, minutes 6 to 9', R => (mean(R.filter(r => r.t > 540).map(r => r.picks.filter(p => p.t >= 360 && p.t < 540 && p.kind !== 'chest').length / 3))).toFixed(1)],
  ['Seconds spent on a card screen', R => { const m = mid(R.flatMap(r => r.picks.filter(p => p.kind !== 'chest' && p.ms > 0).map(p => p.ms))); return m == null ? '-' : (m / 1000).toFixed(1); }],
  ['The player said', R => { const f = {}; for (const r of R) if (r.felt) f[r.felt] = (f[r.felt] || 0) + 1; return Object.entries(f).map(([k, n]) => k + ' ' + n).join(', ') || '-'; }],
];
const page = groups => { const names = Object.keys(groups); console.log(''.padEnd(62) + names.map(n => `${n} (${groups[n].length})`.padEnd(16)).join('')); for (const [name, f] of ROWS) console.log(name.padEnd(62) + names.map(n => String(f(groups[n])).padEnd(16)).join('')); };
if (process.send) { process.on('message', j => process.send(run(j))); process.send(null); }
else if (process.argv[2]?.endsWith('.json')) page({'real runs': JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).filter(r => r.hero === 'talus')});
else {
  const n = +(process.argv[2] || 30), hard = process.argv.includes('hard'), jobs = [], done = []; for (let s = 1; s <= n; s++) for (const who of ['blind', 'planner']) jobs.push({seed: s, who, hard});
  await Promise.all(Array.from({length: Math.min(jobs.length, os.availableParallelism())}, () => new Promise(ok => { const c = fork(fileURLToPath(import.meta.url)); c.on('message', r => { if (r) done.push(r); if (jobs.length) c.send(jobs.shift()); else { c.kill(); ok(); } }); })));
  page({blind: done.filter(r => r.who === 'blind'), planner: done.filter(r => r.who === 'planner')});
}
