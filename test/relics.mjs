// Augments have one fixed rarity each, like relics: all of Talus's have one, a rarer one comes up less often, one that Unleashes something he carries does not, and Hard has them too.
import {World} from '../src/sim/world.js';
import {HEROES} from '../src/data/heroes.js';
let bad = 0; const ok = (v, m) => { if (!v) { bad++; console.log('  FAIL', m); } }, L = HEROES.talus.augments; ok(L.every(a => [0, 1, 2, 3].includes(a.tier)), 'one has no rarity');
const kit = (seed, hard) => { const w = new World({seed, hard}); w.t = 400; for (const id of ['crater', 'roar', 'thunderclap', 'fastball']) w.gain(id); w.recount(); return w; }, seen = [0, 0, 0, 0], pool = [0, 0, 0, 0]; let woke = 0, wake = 0, n = 0;
for (let s = 1; s <= 1500; s++) { const w = kit(s), P = w.eligibleAugments(), up = a => w.fits(a.id).length; if (s === 1) for (const a of P) if (up(a)) wake++; else pool[a.tier]++; const o = w.augmentChoice({level: 9}).options.filter(o => o.type === 'augment'); ok(o.every(x => x.tier === x.aug.tier), 'no rarity on a card'); for (const x of o) { n++; if (up(x.aug)) woke++; else seen[x.tier]++; } }
const each = seen.map((c, i) => c / pool[i] / 1500); ok(each.every((v, i) => !i || v < each[i - 1]), 'a rarer one is not rarer: ' + each); ok(woke / wake / 1500 > each[0], 'what Unleashes something is held back');
ok(kit(3, true).augmentChoice({level: 9}).options.every(o => o.type !== 'augment' || o.tier === o.aug.tier), 'no rarity on Hard');
console.log(bad ? bad + ' failures' : `relics ok: a card of each rarity is on ${each.map(v => (v * 100).toFixed(1) + '%').join(', ')} of screens, one that Unleashes something on ${(woke / wake / 15).toFixed(1)}%`); if (bad) process.exitCode = 1;
