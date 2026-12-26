// Plays the game hundreds of times without drawing it, and says whether it meets its goals (tools/goals.mjs).
//   node tools/playtest.mjs [runs] [normal]         100 runs by each player on Hard: about seven minutes on four cores
//   node tools/playtest.mjs --hero nightveil        another fighter than Talus
//   node tools/playtest.mjs --set '{"hp": 1.4}'     Hard with other numbers than HARD in src/data/heroes.js: hp, hit, and street for what changes in the fighter's STREET
//   node tools/playtest.mjs 100 --against HEAD~3    the same again on an older version, side by side
//   node tools/playtest.mjs --seeds 1000 100        from seed 1000: fresh runs, to check a change that was tuned on others
//   node tools/playtest.mjs --only blind 200       one of the players, by the name in test/players.mjs
//   node tools/playtest.mjs 40 roles                everyone: the five, and the roles of people who are greedy, distracted, bad at games or new to them
//   node tools/playtest.mjs logs.json               the same page for real runs, from "Copy run logs" on the end screen
// Five players (test/bot.mjs). careful weighs every card by what it is worth right now and ranks up two abilities first. expert does too, and dodges two and a half times as quickly. average takes half of the cards at random. stubborn plays like careful, but wrote down
// five abilities before the run and takes no others: how much careful wins by over stubborn is what adapting is worth. blind takes any card at all. All but expert look four times a second, about as a person does.
// Runs are kept in .playtest/ under a fingerprint of the game's code, so a version is never played twice on the same seeds.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {createHash} from 'node:crypto'; import {fork, execFileSync} from 'node:child_process'; import {fileURLToPath, pathToFileURL} from 'node:url';
import {GOALS} from './goals.mjs'; import {PLAYERS} from '../test/players.mjs';
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url))), KEEP = path.join(ROOT, '.playtest'), END = 1150;

// ---- one run, and what is worth knowing about it ----
// h: his health in percent, second by second. forms: when each Unleashed form came. full: seconds with 300 or more foes on the street
const digest = r => {
  const h = r.h, low = Math.min(...h.slice(0, r.won ? undefined : -1)); let quiet = 0, from = 0, run = 0;          // the longest time in a row without falling under 80%, once the street has woken up
  for (let i = 180; i < h.length; i++) { run = h[i] >= 80 ? run + 1 : 0; if (run > quiet) { quiet = run; from = i - run + 1; } }
  return {...r, low, half: h.filter(x => x < 50).length, quiet, from};
};
async function play({root, seed, who, hard, hero, set}) {
  const at = f => import(pathToFileURL(path.join(root, f)).href), {World} = await at('src/sim/world.js'), {steer, judge, written} = await at('test/bot.mjs'), {PLAYERS, hands} = await at('test/players.mjs'), role = PLAYERS[who], {rng} = await at('src/sim/rng.js'), {HEROES} = await at('src/data/heroes.js'); if (set) HEROES[hero].hard = {...HEROES[hero].hard, ...JSON.parse(set)};
  const w = new World({seed, hard, hero, lean: true}), st = {way: 'auto'}, plan = {...(who === 'stubborn' && written(seed, hero)), few: 2}, rnd = rng(seed + 5e5), h = [], levels = []; let mx = 0, my = 0, n = 0, full = 0;
  while (!w.over && w.t < END) {
    while (w.choice) !role.cards || role.cards < 1 && rnd() < 1 - role.cards ? w.choose(rnd.int(w.choice.options.length)) : judge(w, plan);
    if (n++ % role.look === 0) [mx, my] = hands(w, st, role, steer, rnd); w.step(1 / 60, mx, my); w.fx.length = 0;
    if (w.t >= h.length + 1) { h.push(Math.round(w.p.hp / w.p.maxHp * 100)); if (w.foes.length >= 300) full++; while (levels.length < w.level) levels.push(h.length); }
  }
  return {seed, who, hard, won: !!w.over?.won, by: w.over?.won ? null : w.over?.by || 'time', t: Math.round(w.t), level: w.level, kills: w.kills, damage: Math.round(w.raw), h, levels, full,
    abilities: w.abilities.map(a => a.id + a.rank + (a.fork || '')), forms: w.abilities.filter(a => a.ult).map(a => Math.round(a.ultAt)).sort((a, b) => a - b), augments: w.augs, stats: w.body};
}
// a run log from a real player, in the same words
const real = r => ({seed: r.seed, who: 'real', hard: r.hard, won: r.end === 'won', by: r.end === 'won' ? null : r.end.replace('lost to ', ''), t: r.t, level: r.level, kills: r.kills, damage: r.damage, h: r.h || r.seconds.map(s => s[4]), levels: [], full: r.seconds ? r.seconds.filter(s => s[5] >= 300).length : null,
  abilities: r.abilities.map(a => a.split('*')[0]), forms: r.abilities.filter(a => a.includes('*')).map(a => +a.split('*')[1]).sort((a, b) => a - b), augments: r.augments, stats: r.stats});

// ---- the page ----
const mid = (l, k = .5) => { const s = l.filter(x => x != null).sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * k))] : null; }, mean = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0;
const pc = x => x == null ? '-' : Math.round(x) + '%', clock = s => s == null ? '-' : Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0'), won = R => R.filter(r => r.won);
// how far a share of n runs can be off by luck, 19 times in 20
const off = (R, x) => R.length ? 196 * Math.sqrt(Math.max(x * (1 - x), .25 / R.length) / R.length) : 0;
export const MEASURES = {
  wins: ['Wins', R => R.length ? 100 * won(R).length / R.length : null, (v, R) => R.length < 10 ? `${won(R).length} of ${R.length}` : `${pc(v)} ±${Math.round(off(R, v / 100))}`],
  low: ['Lowest health in a win', R => mid(won(R).map(r => r.low)), pc],
  close: ['Wins that fell under 25% health', R => won(R).length ? 100 * won(R).filter(r => r.low < 25).length / won(R).length : null, pc],
  half: ['Time under half health, in a win', R => mid(won(R).map(r => r.half)), clock],
  quiet: ['Longest time over 80% health, in a win', R => mid(won(R).map(r => r.quiet)), clock],
  from: ['  it begins at', R => mid(won(R).map(r => r.from)), clock],
  forms: ['Unleashed forms', R => R.length ? mean(R.map(r => r.forms.length)) : null, v => v == null ? '-' : v.toFixed(1)],
  first: ['First Unleashed', R => mid(R.map(r => r.forms[0])), clock],
  level: ['Level at the end of a win', R => mid(won(R).map(r => r.level)), v => v ?? '-'],
  full: ['Time with a full street, in a win', R => mid(won(R).map(r => r.full)), clock],
};
const PARTS = [[0, 180], [180, 360], [360, 540], [540, 720], [720, 900], [900, 9999]], name = ([a, b]) => a === 900 ? 'Goliath' : `${a / 60} to ${b / 60} min`;
const line = (what, cells) => console.log(what.padEnd(56) + cells.map(c => String(c).padEnd(18)).join(''));
function page(groups) {
  const G = Object.values(groups); line('', Object.entries(groups).map(([k, R]) => `${k} (${R.length})`));
  for (const [what, f, show] of Object.values(MEASURES)) line(what, G.map(R => show(f(R), R)));
  console.log('\nOf the runs that got there: died in it, and the lowest health of those that lived through it');
  for (const p of PARTS) line(name(p), G.map(R => { const in_ = R.filter(r => r.h.length > p[0]), dead = in_.filter(r => !r.won && r.t <= p[1]); return in_.length ? `${pc(100 * dead.length / in_.length)}, ${pc(mid(in_.filter(r => !dead.includes(r)).map(r => Math.min(...r.h.slice(p[0], p[1])))))}` : '-'; }));
}
function verdict(groups, hard, tag = '') {
  const rows = GOALS.filter(g => !!g.hard === hard && groups[g.who + tag]?.length && (!g.over || groups[g.over + tag]?.length)); if (!rows.length) return; console.log('\nGoals');
  for (const g of rows) { const [what, f, show] = MEASURES[g.what], R = groups[g.who + tag], v = g.over ? f(R) - f(groups[g.over + tag]) : f(R), ok = v != null && v >= (g.min ?? -Infinity) && v <= (g.max ?? Infinity), plain = x => g.what === 'wins' ? pc(x) : show(x); line(`${ok ? 'met   ' : 'MISSED'} ${g.who}: ${what.toLowerCase()}${g.over ? ' more than ' + g.over : ''}`, [g.over ? pc(v) : show(v, R), 'wanted ' + (g.min == null ? 'at most ' + plain(g.max) : g.max == null ? 'at least ' + plain(g.min) : plain(g.min) + ' to ' + plain(g.max))]); }
}

// ---- many runs at once, and none of them twice ----
const files = d => fs.readdirSync(d, {withFileTypes: true}).flatMap(e => e.isDirectory() ? files(path.join(d, e.name)) : [path.join(d, e.name)]).sort();
function print(root, set) { const h = createHash('sha1'); for (const f of [...files(path.join(root, 'src/sim')), ...files(path.join(root, 'src/data')), path.join(root, 'test/bot.mjs'), path.join(root, 'test/players.mjs')]) h.update(path.relative(root, f)).update(fs.readFileSync(f)); return h.update(play.toString() + (set || '')).digest('hex').slice(0, 12); }
// an older version, with today's players in it: only the game may differ
function older(ref) {
  const id = execFileSync('git', ['rev-parse', '--verify', ref + '^{commit}'], {cwd: ROOT, encoding: 'utf8'}).trim().slice(0, 12), dir = path.join(KEEP, 'game-' + id); fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(path.join(dir, 'test'), {recursive: true});
  execFileSync('tar', ['x', '-C', dir], {input: execFileSync('git', ['archive', id, 'src', 'package.json'], {cwd: ROOT, maxBuffer: 1 << 28})}); for (const f of ['test/bot.mjs', 'test/players.mjs']) fs.copyFileSync(path.join(ROOT, f), path.join(dir, f)); return dir;
}
async function runs(jobs) {
  fs.mkdirSync(KEEP, {recursive: true}); const prints = {}, done = [], todo = [];
  for (const j of jobs) { const id = prints[j.root] ??= print(j.root, j.set), f = path.join(KEEP, `${id}-${j.hero}-${j.hard ? 'hard' : 'normal'}-${j.who}-${j.seed}.json`); if (fs.existsSync(f)) done.push({...JSON.parse(fs.readFileSync(f, 'utf8')), tag: j.tag}); else todo.push({...j, f}); }
  if (done.length) console.error(`${done.length} of ${jobs.length} runs were played before.`); const t0 = Date.now(); let n = 0; const all = todo.length;
  await Promise.all(Array.from({length: Math.min(all, os.availableParallelism())}, () => new Promise((ok, no) => {
    const c = fork(fileURLToPath(import.meta.url), ['worker']); let job; const next = () => { job = todo.shift(); if (job) c.send(job); else { c.kill(); ok(); } };
    c.on('message', r => { if (r?.error) { c.kill(); return no(new Error(`${job.who}, seed ${job.seed}: ${r.error}`)); } if (r) { fs.writeFileSync(job.f, JSON.stringify(r)); done.push({...r, tag: job.tag}); if (++n % 20 === 0) console.error(`${n} of ${all}, about ${Math.ceil((Date.now() - t0) / n * (all - n) / 1000)} s to go`); } next(); });
  }))); if (all) console.error(`Played ${all} runs in ${Math.round((Date.now() - t0) / 1000)} s.\n`); return done.map(digest);
}

if (process.argv[2] === 'worker') { process.on('message', j => play(j).then(r => process.send(r), e => process.send({error: e.stack}))); process.send(null); }
else {
  const args = process.argv.slice(2), take = k => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, 2)[1]; }, ref = take('--against'), first = +(take('--seeds') || 1), only = take('--only'), hero = take('--hero') || 'talus', set = take('--set'), log = args.find(a => a.endsWith('.json'));
  if (log) { const R = [JSON.parse(fs.readFileSync(log, 'utf8'))].flat().filter(r => r.hero === hero).map(real).map(digest); page({'real runs': R}); }
  else {
    const n = +(args.find(a => /^\d+$/.test(a)) || 100), hard = !args.includes('normal'), jobs = [], roots = [['', ROOT]]; if (ref) roots.unshift([' before', older(ref)]);
    if (only && !PLAYERS[only]) throw new Error(`No player called ${only}. There are ${Object.keys(PLAYERS).join(', ')}.`);
    const WHO = only ? [only] : args.includes('roles') ? Object.keys(PLAYERS) : ['expert', 'careful', 'average', 'stubborn', 'blind']; for (let s = first; s < first + n; s++) for (const who of WHO) for (const [tag, root] of roots) jobs.push({root, seed: s, who, hard, tag, hero, set});
    const R = await runs(jobs), groups = {}; for (const who of WHO) for (const [tag] of roots) groups[who + tag] = R.filter(r => r.who === who && r.tag === tag);
    console.log(`${hero[0].toUpperCase() + hero.slice(1)} on ${hard ? 'Hard' : 'Normal'}, seeds ${first} to ${first + n - 1}\n`); page(groups); verdict(groups, hard);
  }
}
