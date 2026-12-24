import {play} from './bot.mjs';
// Whole runs by the test player. node test/balance.mjs [seeds] [god] [plan,plan]
export const PLANS = {
  crack: {key: 'crack'}, charge: {key: 'charge'}, launch: {key: 'launch'}, tremor: {key: 'tremor'}, pile: {key: 'pile'}, force: {key: 'force'}, careless: {}, aim: {aim: true},
  knife: {key: 'knife'}, slash: {key: 'slash'}, shadow: {key: 'shadow'}, mark: {key: 'mark'}, detonate: {key: 'detonate'},
  rue: {cards: ['rapid', 'fan', 'bladerain'], sides: {rapid: [0, 1, 0]}, embers: ['critenergy', 'straight', 'thrower', 'fanthrow', 'energy', 'summon', 'venomknives', 'deathfog', 'ambush']},          // Rue's knives (see pickRue in bot.mjs)
};
const seeds = +(process.argv[2] || 1), god = process.argv[3] === 'god', hard = process.argv[3] === 'hard', only = process.argv[4]?.split(',');
if (process.argv[1].endsWith('balance.mjs')) for (const [name, plan] of Object.entries(PLANS)) { if (only && !only.includes(name)) continue; for (let s = 1; s <= seeds; s++) {
  const at = {}, t0 = performance.now(); let low = 1, fin = 0; const w = play({seed: s * 7 + 1, plan, god, hard, until: 1100, each: (w, n) => { const m = Math.floor(w.t / 180) * 3; if (m && !at[m]) at[m] = 'L' + w.level + ' ' + w.kills + 'k ' + w.foes.length + 'f hp' + Math.round(w.p.hp); low = Math.min(low, w.p.hp / w.p.maxHp); if (w.finale && !fin) fin = w.t; } });
  const sum = Object.values(w.bySrc).reduce((a, b) => a + b, 0); console.log(name.padEnd(9), 's' + s, w.over?.won ? 'WON ' + (w.t - fin).toFixed(0) + 's boss' : w.over ? 'died ' + (w.t / 60).toFixed(1) + ' by ' + w.over.by : 'unfinished' + (w.giant ? ' boss ' + Math.round(w.giant.hp / w.giant.maxHp * 100) + '%' : ''), '| L' + w.level, w.kills + ' kills hurt ' + Math.round(w.hurtTotal) + ' healed ' + Math.round(w.healed) + ' blocks ' + (w.blocks || 0), '|', Object.entries(at).map(([k, v]) => k + 'm ' + v).join(' · '), '|', w.abilities.map(a => a.id + a.rank + ' ' + Math.round((w.bySrc[a.id] || 0) / sum * 100) + '%').join(' '), ((performance.now() - t0) / 1000).toFixed(1) + 's');
} }
