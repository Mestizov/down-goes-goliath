import {World} from '../src/sim/world.js';
import {HEROES} from '../src/data/heroes.js';
// Every ability, given up in the middle of what it does: at rank 3 and unleashed, at three moments after it went off. Blows it still has on their way must not break the game, and nobody may stay frozen in a grip that is gone.
// Once a swap at the wrong moment ended the run: Volley's last smacks were looked up on an ability that no longer had any. And Suplex kept grabbing foes that nobody would ever throw.
const who = process.argv[2] || 'talus', H = HEROES[who]; let bad = 0, n = 0;          // node test/swap.mjs [talus|nightveil|oathless]
const run = (w, sec) => { for (let t = 0; t < sec - 1e-6; t += 1 / 60) { while (w.choice) w.choose(0); w.p.hp = w.p.maxHp; w.step(1 / 60, Math.floor(w.t / .8) % 2 ? -1 : 1, 0); w.fx.length = 0; } };
const broken = w => [w.p.x, w.p.y, w.p.hp, ...w.foes.flatMap(f => [f.x, f.y, f.hp]), ...w.shots.flatMap(s => [s.x, s.y])].some(v => !Number.isFinite(v));
for (const d of H.abilities) for (const how of ['a', 'b', 'unleashed']) for (const wait of [.05, .25, .5]) {
  n++; const name = `${d.id} (${how}, given up ${wait} s after it went off)`, w = new World({seed: 5, hero: who}); w.stepSpawner = () => {}; w.xpNeed = 1e9; w.p.maxHp = w.p.hp = 1e6;
  for (let i = 0; i < 36; i++) { const f = w.spawn('husk', Math.cos(i * 2.4) * (46 + Math.sqrt(i) * 30), Math.sin(i * 2.4) * (46 + Math.sqrt(i) * 30)); f.maxHp = f.hp = 3000; }
  const ab = w.abilities.find(a => a.id === d.id) || w.gain(d.id); while (ab.rank < (how === 'unleashed' ? 5 : 3)) w.rankUp(ab, how === 'a' ? 'a' : 'b'); if (how === 'unleashed') w.unleash(ab);
  try { const was = ab.casts; while (ab.casts === was && w.t < 5) run(w, 1 / 60); run(w, wait); w.giveUp(ab); run(w, 4); if (broken(w)) { bad++; console.log('  FAIL', name + ': something is nowhere'); }
    if (w.foes.some(f => f.held && !f.dead && !w.zones.includes(f.held) && !w.shots.some(s => s.body === f))) { bad++; console.log('  FAIL', name + ': a foe stays frozen'); }
    if (w.foes.some(f => f.markHold && !f.dead)) { bad++; console.log('  FAIL', name + ': a Mark that never runs out, and nobody left to end it'); } } catch (e) { bad++; console.log('  FAIL', name + ': ' + e.message); }
}
console.log(bad ? `${bad} of ${n} failed` : `swap ok: ${who}, ${n} swaps`); if (bad) process.exitCode = 1;
