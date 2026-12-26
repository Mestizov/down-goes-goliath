import {World} from '../src/sim/world.js'; import {startLog} from '../src/sim/log.js'; import {play} from './bot.mjs';
// The run log may only watch: with it and without it, the same seed must be the same fight, blow for blow. And what it says must add up.
let bad = 0; const no = m => { bad++; console.log('  FAIL', m); }, sum = o => Object.values(o).reduce((a, b) => a + b, 0), until = 420, go = (seed, logged, hero) => { const w = new World({seed, hero}); if (logged) startLog(w); return play({w, plan: {aim: true}, until}); };
for (const [seed, hero] of [[5, 'talus'], [9, 'talus'], [5, 'nightveil'], [5, 'oathless']]) {
  const a = go(seed, false, hero), b = go(seed, true, hero); if (a.raw !== b.raw || a.kills !== b.kills || a.hurtTotal !== b.hurtTotal || a.level !== b.level) no(`seed ${seed}: the log changed the fight, ${a.kills} and ${b.kills} kills`);
  const r = b.runlog.report(); if (sum(r.killsBy) !== b.kills || r.kills !== b.kills) no(`seed ${seed}: ${sum(r.killsBy)} kills logged of ${b.kills}`); if (r.payoffs !== sum(r.sets)) no('payoffs do not add up'); if (hero === 'talus' && !r.payoffs) no('no payoff was logged');
  if (r.augments.some(id => !r.picks.some(p => p.did === 'augment:' + id))) no('an Augment was taken and not logged'); if (JSON.stringify(r).length > 200000) no('the log is too big to keep: ' + JSON.stringify(r).length);
  const kb = Math.round(JSON.stringify(r).length / 1024); console.log(`seed ${seed} ${hero}: ${r.payoffs} payoffs, ${r.big.length} big cascades, ${r.picks.length} screens, ${kb} KB`);
}
console.log(bad ? bad + ' things wrong' : 'The log only watches, and it adds up'); process.exitCode = bad ? 1 : 0;
