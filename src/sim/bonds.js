import {AUG} from '../data/augments.js';
import {USES, SETS, RIDES} from '../data/bonds.js';
import {KW, MOMENTS, MOMENT_OF} from '../data/keywords.js';
import * as NB from './nightbonds.js';
// What a card would do with the build he has now: the "With your build" line (src/ui/cards.js), and what the test player goes by.
// Each bond is {n, text}: n is how much it matters (3: two cards change each other, 2: an Augment works on it, 1: true of the keyword), and *name* marks a card.
// Everything here is read off live tags and keywords, the same ones the fight uses, so a line never promises what does not happen.
const and = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0], star = a => `*${a.def.name}*`, aug = id => `*${AUG[id].name}*`;
const forkOf = a => a.fork && a.def[a.fork] || {}, makes = a => [...a.def.makes, ...(forkOf(a).makes || [])], uses = a => [a.id, forkOf(a).id].filter(id => USES[id]);
const put = (id, u, m) => { const s = USES[id][1].replace('{u}', u).replace('{m}', m); return s[0].toUpperCase() + s.slice(1); };

// does an Augment he holds work on an attack with these tags that makes these keywords?
export function worksOn(w, id, tags, made, of) {
  const a = AUG[id]; if (!w.works(a) || id === 'onefist') return false; if (a.tie) return w.tied[id] === of; if (a.own) return a.own === of; const need = a.need.map(t => t.replace('ab:', ''));
  if (need.length) return need.every(t => tags[t]);
  if (id === 'throwstreet') return !!tags.street; if (id === 'blunt') return false;
  return a.kind !== 'master' && made.includes(a.keys[0]);
}
// an ability with one of its forks, or before it has one. `off` is the ability he would give up for it
export function bondsOf(w, d, {fork, off} = {}) {
  if (w.kinds) return NB.bondsOf(w, d, {fork, off}); const out = [], add = (n, text) => out.push({n, text}), me = {def: d, id: d.id, fork}, made = [...new Set(makes(me))], tags = w.tagsFor(d, fork), held = w.abilities.filter(a => !a.silent && a.id !== d.id && a !== off), it = star(me);
  const had = new Set([...held.flatMap(a => [...makes(a), ...(a.ult ? AUG[a.with].keys : [])]), ...w.augs.filter(id => AUG[id].feeds && w.works(AUG[id])).map(id => AUG[id].feeds)]);
  for (const k of made) if (!had.has(k)) for (const a of held) for (const x of [a.def, forkOf(a)]) if (x.also?.[k]) add(3, `${star(a)} gets more: ${x.also[k][0].toLowerCase() + x.also[k].slice(1)}`);
  for (const k of made) for (const a of held) for (const id of uses(a)) if (USES[id][0] === k) add(3, put(id, star(a), it));
  for (const id of uses(me)) { const m = held.filter(a => makes(a).includes(USES[id][0])); if (m.length) add(3, put(id, it, and(m.map(star)))); }
  const on = w.augs.filter(id => worksOn(w, id, tags, made, d.id)); if (on.length) add(1 + Math.min(3, on.length), `${and(on.map(aug))} ${on.length > 1 ? 'work' : 'works'} on ${it}.`);
  for (const k of made) add(k === d.home ? 1 : .5, general(w, it, k, held));
  if (!made.includes('tremor') && had.has('tremor')) add(1, `The Tremors from ${from(held, 'tremor')} store part of the damage from ${it}.`);
  if (!made.includes('pile') && had.has('pile') && !tags.cleave) add(1, `When ${it} hits a foe in your Pile, the other foes in the Pile take 30% of that hit.`);
  if (!made.includes('force') && had.has('force') && tags.melee) add(1, `${it} is Melee, so its hits fill your Force bar.`);
  return out.sort((a, b) => b.n - a.n);
}
// only what a fork adds to that, or takes away
export function forkBonds(w, a, fork) {
  if (w.kinds) return NB.forkBonds(w, a, fork);
  const was = new Set(bondsOf(w, a.def).map(b => b.text)), l = bondsOf(w, a.def, {fork}).filter(b => !was.has(b.text) && !b.text.endsWith(` on ${star(a)}.`)), on = f => w.augs.filter(id => worksOn(w, id, w.tagsFor(a.def, f), makes({def: a.def, fork: f}), a.id)), old = on(), now = on(fork), more = now.filter(id => !old.includes(id)), less = old.filter(id => !now.includes(id));
  if (more.length) l.unshift({n: 2, text: `${and(more.map(aug))} ${more.length > 1 ? 'start' : 'starts'} working on ${star(a)}.`}); if (less.length) l.unshift({n: 0, text: `${and(less.map(aug))} ${less.length > 1 ? 'stop' : 'stops'} working on ${star(a)}.`}); return l;
}
const from = (held, k) => { const l = held.filter(a => makes(a).includes(k)); return l.length ? and(l.map(star)) : 'your Augments'; };
// what a keyword does with the rest of the build, whichever ability brings it
function general(w, it, k, held) {
  const same = held.filter(a => makes(a).includes(k)), rest = held.filter(a => !makes(a).includes(k)), melee = held.filter(a => w.T[a.id].melee), single = held.filter(a => !w.T[a.id].cleave), or = l => l.map(star).join(' or ');
  if (k === 'crack') return same.length ? `The Cracks from ${it} count together with those from ${and(same.map(star))}.` : `A foe that ${it} Cracks five times Shatters, armor or not.`;
  if (k === 'charge') return same.length ? `The Charge from ${it} adds to the Charge from ${and(same.map(star))}, so foes burn harder.` : rest.length ? `A foe that ${it} set burning Overloads when ${or(rest.slice(0, 2))} kills that foe.` : 'A foe that dies burning Overloads.';
  if (k === 'launch') return same.length ? `${it} keeps foes off you together with ${and(same.map(star))}.` : `Foes that ${it} Launches cannot hurt you while they are in the air, and they Crash on the others.`;
  if (k === 'tremor') return rest.length ? `The Tremors from ${it} store part of the damage from ${and(rest.slice(0, 3).map(star))}.` : `The Tremors from ${it} store part of the damage from all your abilities.`;
  if (k === 'pile') return single.length ? `Hit one foe in your Pile with ${or(single.slice(0, 2))}, and the other foes in the Pile take 30% of that hit.` : 'Hit one foe in your Pile, and the other foes in the Pile take 30% of that hit.';
  return melee.length ? `${and(melee.slice(0, 3).map(star))} ${melee.length > 1 ? 'fill' : 'fills'} the same Force bar.` : `You Burst when the Force from ${it} fills your bar.`;
}
// an Augment: which attacks it works on, and which Augments he holds go with it
export function augmentBonds(w, a) {
  if (w.kinds) return NB.augmentBonds(w, a); const out = [], add = (n, text) => out.push({n, text}), live = w.abilities.filter(b => !b.silent), need = a.need.map(t => t.replace('ab:', ''));
  if (a.tie) { const t = w.tieList(a).find(b => w.cared(b.id, a.id)), r = t && w.augs.filter(id => id !== a.id && (w.tied[id] === t.id || AUG[id].own === t.id || id === 'signaturemove' && w.sign === t.id)); if (t) add(3, `On ${star(t)}, ${aug(a.id)} goes with ${and(r.map(aug))}.`); }
  if (a.own) { const b = live.find(b => b.id === a.own), n = w.augs.filter(id => AUG[id].own === a.own && id !== a.id); if (b) add(3, `Your ${star(b)} is at rank ${b.rank} and did ${Math.round(100 * (w.bySrc[b.id] || 0) / Math.max(1, w.raw))}% of your damage so far.${n.length ? ` You also have ${and(n.map(aug))} for that ability.` : ''}`); }
  if (a.kind === 'tag') {
    const l = live.filter(b => need.every(t => w.T[b.id][t]) && !(a.id === 'onetwo' && b.id === 'piledriver')), only = a.need.some(t => t.startsWith('ab:')) || need.includes('melee') || need.includes('proj');
    const M = only ? [] : Object.keys(MOMENTS).filter(m => w.keys.has(Object.keys(MOMENT_OF).find(k => MOMENT_OF[k] === m)) && !(m === 'burst' && w.aug.holditin) && need.every(t => w.M[m][t])).map(m => 'every ' + m[0].toUpperCase() + m.slice(1));
    const all = [...l.map(star), ...M]; if (all.length) add(2, `Works on ${and(all)}.`);
  } else if (a.kind === 'link' || a.kind === 'deep') {
    const l = a.keys.map(k => [k, live.filter(b => makes(b).includes(k))]).filter(([, l]) => l.length); if (l.length) add(2, `You get ${l.map(([k, l]) => `${KW[k].name} from ${and(l.map(star))}`).join('; ')}.`);
  }
  for (const [p, l] of Object.entries(SETS)) { const P = p[0].toUpperCase() + p.slice(1); if (l.includes(a.id)) { const r = RIDES[p].filter(id => id !== a.id && w.aug[id]); if (r.length) add(3, `${and(r.map(aug))} ${r.length > 1 ? 'work' : 'works'} on those ${es(P)} too.`); } if (RIDES[p].includes(a.id)) { const s = l.filter(id => id !== a.id && w.aug[id] && !RIDES[p].includes(id)); if (s.length) add(3, `${and(s.map(aug))} ${s.length > 1 ? 'set' : 'sets'} off more ${es(P)} for ${aug(a.id)}.`); } }
  return out.sort((a, b) => b.n - a.n);
}
const es = p => p === 'Crash' ? 'Crashes' : p + 's';
export const scoreOf = l => l.reduce((s, b) => s + b.n, 0);
