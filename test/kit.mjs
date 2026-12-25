import {World} from '../src/sim/world.js';
import {HEROES} from '../src/data/heroes.js';
const who = process.argv[2] || 'talus', H = HEROES[who], ABILITIES = H.abilities;          // node test/kit.mjs [talus|nightveil]
// Every ability, at every rank and on both forks, against a crowd: it must fire, do its job, and leave nothing broken.
const check = (ok, what) => { if (!ok) { bad++; console.log('  FAIL', what); } }; let bad = 0;
export function dummy(seed = 1, n = 40, o = {}) { const w = new World({seed, hero: who}); w.stepSpawner = () => {}; w.abilities = []; w.flags = {}; w.xpNeed = 1e9; for (let i = 0; i < n; i++) { const a = i * 2.4, d = 46 + Math.sqrt(i) * 30, f = w.spawn(o.type || 'husk', Math.cos(a) * d, Math.sin(a) * d); f.maxHp = f.hp = o.hp || 900; } return w; }
const sane = (w, tag) => { for (const f of w.foes) if (![f.x, f.y, f.hp, f.crackDmg, f.burn, f.tremor, f.markDmg ?? 0].every(Number.isFinite)) { check(false, tag + ' NaN on a foe'); return; } if (![w.p.x, w.p.y, w.p.hp, w.force].every(Number.isFinite)) check(false, tag + ' NaN on the hero'); };
const run = (w, sec, move = 0) => { for (let t = 0; t < sec; t += 1 / 60) { while (w.choice) w.choose(0); w.p.hp = Math.max(w.p.hp, 60); w.step(1 / 60, move, 0); } };
const out = {};
for (const a of ABILITIES) for (const fork of ['a', 'b']) for (const rank of [1, 3, 5]) {
  if (rank === 1 && fork === 'b') continue; const w = dummy(3); w.gain(a.id); const ab = w.abilities[0]; for (let i = 1; i < rank; i++) w.rankUp(ab, fork);
  if (who === 'nightveil') for (const f of w.foes) w.addMark(f, 30, {src: a.id}); else for (const f of w.foes) { w.addCharge(f, 7, 20, {src: a.id}); w.addTremor(f, 20, {src: a.id}); } if (who === 'talus') w.pileAdd(w.foes.slice(0, 8), {src: a.id}); run(w, 8, a.id === 'shadowstep' ? 1 : 0); if (w.shades) { check(w.shades.length <= 10, `${a.id} left ${w.shades.length} Shadows`); check(w.lures.every(s => w.shades.includes(s)), a.id + ' left a lure behind'); } sane(w, a.id + rank + fork);
  for (const [k, v] of Object.entries(ab.s)) check(typeof v !== 'number' || Number.isFinite(v), `${a.id} rank ${rank}${fork}: ${k} is ${v}`);
  for (const r of ['r2', 'r4', 'r5']) for (const k in a[r][1]) check(k in a.base, `${a.id} ${r} changes ${k}, which it does not have`);
  const d = w.bySrc[a.id] || 0; check(d > 0, `${a.id} rank ${rank}${fork} did no damage`); if (rank !== 3) out[a.id] = [...(out[a.id] || []), Math.round(d / 8)];
  check(!w.foes.some(f => f.held && !w.shots.some(s => s.body === f) && !(ab.st.on > 0)), a.id + ' left a foe held');
  for (const v of [a.text, a[fork].text]) check(!/\{\w+\}/.test(v.replace(/\{(\w+)\}/g, (m, k) => k in ab.s ? '1' : m)), a.id + ' text names a number that does not exist: ' + v);
}
for (const g of H.augments) { const w = dummy(5); for (const id of who === 'talus' ? ['piledriver', 'flashpoint', 'thunderclap', 'groundpound', 'clothesline', 'kineticburst'] : ['razorknife', 'shadowslash', 'shadowanchor', 'deathmark', g.id === 'exitstrategy' ? 'bladehalo' : 'grapple', 'blackout']) w.gain(id); w.takeAugment(g.id); w.force = 100; let fired = 0; const was = w.fire; w.fire = function (id) { if (id === g.id) fired++; return was.apply(this, arguments); }; if (who === 'nightveil') for (const f of w.foes) if (f.id % 2) f.hp = 40; run(w, who === 'talus' ? 12 : 30); if (who === 'nightveil' && g.id !== 'thelongdark' && !g.sure) check(fired > 0, g.id + ' never did anything'); sane(w, g.id); check(w.kills + w.foes.length >= 40, g.id + ' lost foes'); }
for (const b of H.body) { const w = dummy(6); w.gain(H.first); w.body[b.id] = b.max; w.recount(); run(w, 1); sane(w, b.id); }
console.log(Object.entries(out).map(([k, v]) => k.padEnd(13) + v.join('/')).join('\n')); console.log(bad ? bad + ' failures' : 'kit ok: ' + who); if (bad) process.exitCode = 1;
