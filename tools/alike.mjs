// How different do Talus's builds really play? One test player commits to each keyword in turn, on the same seeds, and this measures what the fight looked like.
//   node tools/alike.mjs [runs] [seed]             24 runs of each build: about two minutes on four cores
//   node tools/alike.mjs 24 100 --root <folder>    the same on another copy of the game
// apart   how far apart two builds are: the share of their damage that comes from different things (0 the same, 100 nothing in common), and the same for how far from him it lands
// screen  how many of the foes in sight get hurt in a second      one foe  the share of a second's damage that goes to its hardest-hit foe
import os from 'node:os'; import path from 'node:path'; import {fork} from 'node:child_process'; import {fileURLToPath, pathToFileURL} from 'node:url';
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url))), KEYS = ['crack', 'charge', 'launch', 'tremor', 'pile', 'force'], FAR = [130, 230, 360, 1e9], FROM = 300;
async function play({root, seed, key}) {
  const at = f => import(pathToFileURL(path.join(root, f)).href), {World} = await at('src/sim/world.js'), {steer, pick} = await at('test/bot.mjs');
  const w = new World({seed, lean: true}), st = {way: key}, kind = {}, near = FAR.map(() => 0), hit = w.hit; let sec = new Map(), next = FROM, wide = 0, one = 0, n = 0, m = 0, mx = 0, my = 0, still = 0, hurt = 0, close = 0;
  w.hit = function (f, d, o = {}) { const x = f.x, y = f.y, r = hit.call(this, f, d, o); if (r > 0 && this.t > FROM && !this.finale && o.kw !== 'nova') { const k = o.kw || o.src || 'other'; kind[k] = (kind[k] || 0) + r; const q = Math.hypot(x - this.p.x, y - this.p.y); near[FAR.findIndex(e => q < e)] += r; sec.set(f, (sec.get(f) || 0) + r); } return r; };
  while (!w.over && w.t < 1150) {
    while (w.choice) pick(w, {key, aim: true}); if (n++ % 15 === 0) [mx, my] = steer(w, st); w.step(1 / 60, mx, my); w.fx.length = 0;
    if (w.t >= next && !w.finale) { next++; const seen = w.foes.filter(f => w.inView(f)).length, all = [...sec.values()], sum = all.reduce((a, b) => a + b, 0); if (seen > 20 && sum > 0) { wide += Math.min(1, sec.size / seen); one += Math.max(...all) / sum; m++; still += !w.p.moving; hurt += w.p.hp / w.p.maxHp; close += w.near(w.p.x, w.p.y, 170).length; } sec = new Map(); }
  }
  return {key, seed, won: !!w.over?.won, t: w.t, kind, near, m, wide, one, still, hurt, close, ults: w.abilities.filter(a => a.ult).map(a => a.id), homes: w.abilities.map(a => a.def.home), full: w.fullness?.() || null, damage: w.raw};
}
if (process.argv[2] === 'worker') process.on('message', j => play(j).then(r => process.send(r), e => process.send({error: e.stack})));
else {
  const a = process.argv.slice(2), i = a.indexOf('--root'), root = i < 0 ? ROOT : path.resolve(a.splice(i, 2)[1]), runs = +(a[0] || 24), from = +(a[1] || 1), todo = Array.from({length: runs}, (_, s) => KEYS.map(key => ({root, seed: from + s, key}))).flat(), R = [];
  await Promise.all(Array.from({length: os.availableParallelism()}, () => new Promise((ok, no) => { const c = fork(fileURLToPath(import.meta.url), ['worker']), next = () => { const j = todo.shift(); if (j) c.send(j); else { c.kill(); ok(); } }; c.on('message', r => { if (r.error) { c.kill(); return no(new Error(r.error)); } R.push(r); next(); }); next(); })));
  const share = o => { const s = Object.values(o).reduce((a, b) => a + b, 0) || 1; return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v / s])); }, mix = (l, f) => { const o = {}; for (const r of l) for (const [k, v] of Object.entries(share(f(r)))) o[k] = (o[k] || 0) + v / l.length; return o; }, apart = (a, b) => 50 * [...new Set([...Object.keys(a), ...Object.keys(b)])].reduce((s, k) => s + Math.abs((a[k] || 0) - (b[k] || 0)), 0);
  const L = R.filter(r => r.m > 30), of = k => L.filter(r => r.key === k), per = (l, k) => l.reduce((s, r) => s + r[k], 0) / Math.max(1, l.reduce((s, r) => s + r.m, 0)), pc = x => Math.round(100 * x) + '%', w = 10, row = (n, c) => console.log(n.padEnd(8) + c.map(x => String(x).padStart(w)).join(''));
  row('', ['wins', 'screen', 'one foe', 'still', 'health', 'close', ...FAR.map((f, i) => f > 1e6 ? 'further' : '<' + f)]);
  for (const k of KEYS) { const l = of(k), all = R.filter(r => r.key === k), n = mix(l, r => r.near); row(k, [pc(all.filter(r => r.won).length / all.length), pc(per(l, 'wide')), pc(per(l, 'one')), pc(per(l, 'still')), pc(per(l, 'hurt')), per(l, 'close').toFixed(1), ...FAR.map((_, i) => pc(n[i] || 0))]); }
  const K = KEYS.map(k => mix(of(k), r => r.kind)), N = KEYS.map(k => mix(of(k), r => ({...r.near}))), pairs = KEYS.flatMap((_, i) => KEYS.slice(i + 1).map((_, j) => [i, i + 1 + j])), mean = l => l.reduce((a, b) => a + b, 0) / l.length;
  console.log('\nwhere the damage comes from'); KEYS.forEach((k, i) => console.log(k.padEnd(8) + Object.entries(K[i]).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([n, v]) => `${n} ${pc(v)}`).join('  ')));
  console.log(`\napart, by what does the damage: ${mean(pairs.map(([i, j]) => apart(K[i], K[j]))).toFixed(0)}    by how far away it lands: ${mean(pairs.map(([i, j]) => apart(N[i], N[j]))).toFixed(0)}    spread of screen hit: ${pc(Math.min(...KEYS.map(k => per(of(k), 'wide'))))} to ${pc(Math.max(...KEYS.map(k => per(of(k), 'wide'))))}`);
  console.log('Pile Driver Unleashed in ' + pc(R.filter(r => r.ults.includes('piledriver')).length / R.length) + ' of runs; its own hits are ' + pc(mean(L.map(r => share(r.kind).piledriver || 0))) + ' of the damage. All runs won: ' + pc(R.filter(r => r.won).length / R.length));
}
