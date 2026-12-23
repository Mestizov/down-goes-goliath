import {play} from './bot.mjs'; import {Hud} from '../src/ui/hud.js';
// The word under the clock has to follow the build: a player who takes nothing is swamped once the street fills up, one who builds is not, and nobody is on a rampage by the third minute.
let bad = 0; const no = m => { bad++; console.log('  FAIL', m); }, word = Hud.prototype.mooded, NAMES = ['Swamped', 'Holding', 'On top', 'Rampage'];
const share = (plan, seed) => { const me = {mood: {v: -1, next: -1, t: 0}}, n = {}; play({seed, plan, god: true, dt: 1 / 30, until: 840, each: (w, k) => { if (k % 5) return; const v = word.call(me, w); if (v < 0) return; const at = w.t < 180 ? 'early' : w.t < 480 ? 'mid' : 'late'; (n[at] ||= [0, 0, 0, 0])[v]++; }}); return Object.fromEntries(Object.entries(n).map(([k, a]) => [k, a.map(x => x / a.reduce((p, q) => p + q, 0))])); };
const say = a => a.map((x, i) => Math.round(x * 100) + '% ' + NAMES[i]).join(', '), out = [];
for (const seed of [11, 12]) {
  const aim = share({aim: true}, seed), none = share({none: true}, seed); out.push(`built: early ${say(aim.early)}; late ${say(aim.late)}`, `took nothing: late ${say(none.late)}`);
  if (aim.early[3] > .5) no('a new build is on a rampage in the first three minutes: ' + say(aim.early)); if (aim.late[0] > .2 || aim.late[2] + aim.late[3] < .5) no('a finished build reads ' + say(aim.late)); if (none.late[0] < .7) no('someone who took nothing reads ' + say(none.late));
}
if (process.argv.includes('show')) console.log(out.join('\n')); console.log(bad ? bad + ' failures' : 'gauge ok: ' + out[0]); if (bad) process.exitCode = 1;
