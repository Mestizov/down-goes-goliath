import {play} from './bot.mjs'; import {Hud} from '../src/ui/hud.js';
// The word under the clock has to follow the build: a player who takes nothing is swamped once the street fills up, one who builds is not, and nobody is on a rampage by the third minute.
let bad = 0; const no = m => { bad++; console.log('  FAIL', m); }, word = Hud.prototype.mooded, NAMES = ['Swamped', 'Holding', 'On top', 'Rampage'];
const share = (plan, seed) => { const me = {mood: {v: -1, next: -1, t: 0}}, n = {}; play({seed, plan, god: true, dt: 1 / 30, until: 840, each: (w, k) => { if (k % 5) return; const v = word.call(me, w); if (v < 0) return; const at = w.t < 180 ? 'early' : w.t < 480 ? 'mid' : 'late'; (n[at] ||= [0, 0, 0, 0])[v]++; }}); return Object.fromEntries(Object.entries(n).map(([k, a]) => [k, a.map(x => x / a.reduce((p, q) => p + q, 0))])); };
const say = a => a.map((x, i) => Math.round(x * 100) + '% ' + NAMES[i]).join(', '), out = [];
// Which cards turn up is luck, and about one finished build in ten really is weak, so the finished builds are judged together: six runs, averaged.
const mean = l => l[0].map((_, i) => l.reduce((n, a) => n + a[i], 0) / l.length), built = [11, 12, 13, 14, 15, 16].map(seed => share({aim: true}, seed));
for (const b of built) if (b.early[3] > .5) no('a new build is on a rampage in the first three minutes: ' + say(b.early));
const late = mean(built.map(b => b.late)); out.push(`built: early ${say(mean(built.map(b => b.early)))}; late ${say(late)}`); if (late[0] > .2 || late[2] + late[3] < .5) no('a finished build reads ' + say(late));
for (const seed of [11, 12]) { const none = share({none: true}, seed); out.push(`took nothing: late ${say(none.late)}`); if (none.late[0] < .7) no('someone who took nothing reads ' + say(none.late)); }
if (process.argv.includes('show')) console.log(out.join('\n')); console.log(bad ? bad + ' failures' : 'gauge ok: ' + out[0]); if (bad) process.exitCode = 1;
