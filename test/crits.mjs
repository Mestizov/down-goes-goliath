import {World} from '../src/sim/world.js';
// Every fighter lands both kinds of number, and only hits the rules make harder are crits (red, src/view/nums.js)
const COUNTS = {talus: e => e.kw === 'crack' || e.kw === 'force', nightveil: e => !e.kw || e.kw === 'shadow', oathless: e => e.kw === 'devour' || !e.kw}; let bad = 0; const no = m => { bad++; console.log('  FAIL', m); }, out = [];
for (const hero of Object.keys(COUNTS)) {
  const w = new World({hero, seed: 7, view: true}); w.stepSpawner = () => {}; w.p.maxHp = w.p.hp = 1e9; const nums = []; for (let i = 0; i < 60 * 40; i++) { while (w.foes.length < 14) { const a = i + w.foes.length * 2.4, f = w.spawn('husk', w.p.x + Math.cos(a) * 130, w.p.y + Math.sin(a) * 130); f.hp = f.maxHp = 1e5; } while (w.choice) w.choose(0); w.step(1 / 60, 0, 0); for (const e of w.fx) if (e.k === 'num') nums.push(e); w.fx.length = 0; }
  const crit = nums.filter(e => e.crit), rest = nums.filter(e => !e.crit), mean = l => l.reduce((s, e) => s + e.v, 0) / l.length; if (!crit.length || !rest.length) no(`${hero}: ${crit.length} crits, ${rest.length} others`); if (crit.some(e => !COUNTS[hero](e))) no(hero + ': a crit on a ' + crit.find(e => !COUNTS[hero](e)).kw); if (mean(crit) < mean(rest) * 1.5) no(`${hero}: a crit does ${mean(crit).toFixed(1)}, others ${mean(rest).toFixed(1)}`); out.push(`${hero} ${crit.length} of ${nums.length}`);
}
console.log(bad ? bad + ' failures' : 'crits: ' + out.join(', ')); process.exitCode = bad ? 1 : 0;
