import {AUG} from '../data/augments.js';
import * as NB from '../data/nightbonds.js';
import * as DB from '../data/oathbonds.js';
import {KW} from '../data/keywords.js';
import {TYPES} from '../data/nightveil.js';
const [USES, FEEDS, RIDES, LIVES, STEPS] = ['USES', 'FEEDS', 'RIDES', 'LIVES', 'STEPS'].map(k => ({...NB[k], ...DB[k]}));          // ids are never shared, so one table holds both
// The "With your build" line for Nightveil and Oathless. The same idea as bonds.js, which calls in here: every bond is {n, text}, n is how much it matters, *name* marks a card.
const and = (l, or = 'and') => l.length > 1 ? l.slice(0, -1).join(', ') + ` ${or} ` + l[l.length - 1] : l[0], star = a => `*${a.def.name}*`, aug = id => `*${AUG[id].name}*`;
const forkOf = a => a.fork && a.def[a.fork] || {}, live = w => w.abilities.filter(a => !a.silent), up = t => t[0].toUpperCase() + t.slice(1);
// what an ability puts on the street in this build
const makes = a => [...new Set([...a.def.makes, ...(forkOf(a).makes || []), ...(a.ult ? AUG[a.with].keys : [])])];
const detonates = a => ['wireddoor', 'chainletter'].includes(a.id) || a.id === 'blackout' || a.id === 'hollowcloak' || a.id === 'deathmark' && a.fork !== 'a';

// the Boons that count uses, and the uses of which types. An ability that never stops has none of its own, though another Boon can still set it off for Two Jobs at Once
const COUNTS = {setup: ['trap'], twojobs: ['trap'], exitstrategy: ['cover'], alibi: ['cover', 'blade']};
const endless = (w, id, a) => w.steadyOn(a) && !!COUNTS[id]?.includes(a.def.type), neverCounts = (w, id, a) => id === 'alibi' && a.id === w.H.first || id !== 'twojobs' && endless(w, id, a);
// does a Boon in hand do anything with this ability?
export function worksOn(w, id, a) {
  const b = AUG[id]; if (!w.works(b) || neverCounts(w, id, a)) return false; if (id === 'firstfoot' || id === 'allfootwork' && a.id === 'firstcut') return a.id === 'firstcut'; if (b.tie) return w.tied[id] === a.id; if (b.own) return a.id === b.own; if (b.needs) return b.needs.includes(a.id) || b.types?.includes(a.def.type) || false; if (b.id === 'followmylead' || b.id === 'samewound') return makes(a).includes('cut'); if (b.kind === 'type') return b.types.includes(a.def.type);
  if (LIVES[id]) return LIVES[id].some(k => makes(a).includes(k)); return b.keys.some(k => makes(a).includes(k));
}
export function bondsOf(w, d, {fork, off} = {}) {
  const out = [], add = (n, text) => out.push({n, text}), me = {def: d, id: d.id, fork}, mine = makes(me), held = live(w).filter(a => a.id !== d.id && a !== off), it = star(me), had = new Set(held.flatMap(makes)), by = k => held.filter(a => makes(a).includes(k));
  for (const k of mine) if (!had.has(k)) for (const a of held) for (const x of [a.def, forkOf(a)]) if (x.also?.[k]) add(3, `${star(a)} gets more: ${x.also[k][0].toLowerCase() + x.also[k].slice(1)}`);
  for (const [id, [k, text]] of Object.entries(USES)) {
    if (id === d.id) { const l = by(k); if (l.length) add(3, up(text.replace('{u}', it).replace('{m}', and(l.map(star))))); }
    else if (mine.includes(k)) { const a = held.find(a => a.id === id); if (a) add(3, up(text.replace('{u}', star(a)).replace('{m}', it))); }
  }
  const on = w.augs.filter(id => worksOn(w, id, me)); if (on.length) add(1 + Math.min(3, on.length), `Your ${w.H.boon}${on.length > 1 ? 's' : ''} ${and(on.map(aug))} ${on.length > 1 ? 'work' : 'works'} on ${it}.`);
  for (const k of mine) { const l = by(k), t = general(it, k, l, held.filter(a => !l.includes(a))); if (t) add(k === d.home ? 1 : .5, t); }
  if (d.id === 'afterimage') { const l = held.filter(a => a.def.type !== 'cover'); if (l.length) add(3, `${it} can use ${and(l.map(star), 'or')} again.`); } else if (d.type !== 'cover') { const a = held.find(a => a.id === 'afterimage'); if (a) add(3, `${star(a)} can use ${it} again.`); }
  if (!mine.includes('mark') && had.has('mark')) add(1, `The Marks from ${and(by('mark').map(star))} store part of the damage from ${it}.`);
  return out.sort((a, b) => b.n - a.n);
}
export function forkBonds(w, a, fork) { const was = new Set(bondsOf(w, a.def).map(b => b.text)); return bondsOf(w, a.def, {fork}).filter(b => !was.has(b.text) && !b.text.endsWith(` on ${star(a)}.`)); }
// what a keyword does with the rest of the build, whichever ability brings it
function general(it, k, same, rest) {
  if (k === 'knife') return same.length ? `The Knives from ${it} count with those from ${and(same.map(star))}, so you get keen Knives sooner.` : '';
  if (k === 'shadow') return same.length ? `The Shadows from ${it} count toward the same limit as those from ${and(same.map(star))}.` : `A Shadow from ${it} keeps attacking while you walk on.`;
  if (k === 'mark') return rest.length ? `The Marks from ${it} store part of the damage from ${and(rest.slice(0, 3).map(star))}.` : `The Marks from ${it} store part of the damage from all your abilities.`;
  if (k === 'veil') return rest.length ? `The Veils from ${it} let ${and(rest.filter(a => a.def.home !== 'shadow').slice(0, 3).map(star)) || 'your attacks'} Ambush foes.` : `The Veils from ${it} let your attacks Ambush foes.`;
  if (k === 'detonate') return same.length ? `${it} and ${and(same.map(star))} both Detonate your Marks.` : '';
  if (same.length && ['cut', 'devour', 'rush', 'image'].includes(k)) return `${it} and ${and(same.map(star))} count together for the ${KW[k].name} bonuses.`; return '';
}
// a Boon: what sets it off in this build, and which Boons in hand go with it
export function augmentBonds(w, a) {
  const out = [], add = (n, text) => out.push({n, text}), l = live(w);
  if (a.id === 'allangles' || a.id === 'threeschools') { const t = ['blade', 'trap', 'cover'].map(t => l.find(b => b.def.type === t)); add(2, `You have all three: ${and(t.map(star))}.`); }
  else if (a.id === 'firstfoot') add(2, `Your *First Cut* is rank ${w.rank('firstcut')}.`); else if (a.id === 'manyfaces') add(2, `You have ${w.keys.size} keywords now, so you deal ${7 * w.keys.size}% more damage.`);
  else if (a.id === 'favoritetool') { if (w.favorite()) add(2, `Your highest-ranked ability is ${star(w.favorite())} now.`); } else if (a.own) { const b = l.find(b => b.id === a.own); if (b) add(4, `Your ${star(b)} is rank ${b.rank}.`); const r = w.augs.filter(id => id !== a.id && AUG[id].own === a.own); if (r.length) add(3, `${aug(a.id)} goes with ${and(r.map(aug))}, made for the same ability.`); }
  else if (a.tie) { const t = w.tieList(a).find(b => w.cared(b.id, a.id)), r = t && w.augs.filter(id => id !== a.id && (w.tied[id] === t.id || AUG[id].own === t.id || AUG[id].kind === 'own' && AUG[id].needs?.includes(t.id))); if (t) add(4, `On ${star(t)}, ${aug(a.id)} goes with ${and(r.map(aug))}.`); }
  else if (a.needs) add(2, `${aug(a.id)} works on ${and(l.filter(b => a.needs.includes(b.id)).map(star))}.`);
  else if (a.kind === 'type') {
    const t = [...new Set(a.types)].map(t => [t, l.filter(b => b.def.type === t && !neverCounts(w, a.id, b))]).filter(([, m]) => m.length).map(([t, m]) => `${TYPES[t]}: ${and(m.map(star))}.`);
    for (const b of l) if (endless(w, a.id, b)) t.push(`${star(b)} never stops, so ${star(b)} ${a.id === 'twojobs' ? 'only counts when "You Had to Ask", "While I\'m Here" or "While They Look for You" sets it off' : `doesn't count for ${aug(a.id)}`}.`); if (t.length) add(2, t.join(' ')); }
  else for (const k of a.keys) { const m = l.filter(b => makes(b).includes(k) && (k !== 'detonate' || detonates(b) || b.ult)); if (m.length) add(2, `You get ${KW[k].name} from ${and(m.map(star))}.`); }
  if (out.length > 1 && a.kind !== 'type') out.splice(0, out.length, {n: 2, text: out.map((b, i) => i ? b.text.replace('You get ', '').replace(/\.$/, '') : b.text.replace(/\.$/, '')).join('; ') + '.'});
  for (const [p, s] of Object.entries(FEEDS)) {
    if (s.includes(a.id)) { const r = RIDES[p].filter(id => id !== a.id && w.aug[id] && w.works(AUG[id])); if (r.length) add(3, `Your ${w.H.boon}${r.length > 1 ? 's' : ''} ${and(r.map(aug))} ${r.length > 1 ? 'get' : 'gets'} more ${STEPS[p]} from ${aug(a.id)}.`); }
    if (RIDES[p].includes(a.id)) { const r = s.filter(id => id !== a.id && w.aug[id] && w.works(AUG[id]) && !RIDES[p].includes(id)); if (r.length) add(3, `Your ${w.H.boon}${r.length > 1 ? 's' : ''} ${and(r.map(aug))} ${r.length > 1 ? 'give' : 'gives'} ${aug(a.id)} more ${STEPS[p]}.`); }
  }
  return out.sort((a, b) => b.n - a.n);
}
