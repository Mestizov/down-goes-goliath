import {World} from '../src/sim/world.js';
import {BY_ID} from '../src/data/abilities.js';
import {AUG} from '../src/data/augments.js';
import {ULT, WAKES} from '../src/data/unleashed.js';
// A player made of simple rules: keep moving, away from bodies, toward gems and gifts, out of the marks on the ground.
export function steer(w, st) {
  const p = w.p; let bx = 0, by = 0, best = -1e9; st.a ??= 0; const list = w.grid.circle(p.x, p.y, 330, []);
  let gem = null, gd = 1e9; for (const g of w.gems) { const d = (g.x - p.x) ** 2 + (g.y - p.y) ** 2; if (d < gd && d > 900) { gd = d; gem = g; } }
  let it = null, id = 1e9; for (const q of w.items) { const d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2; if (d < id) { id = d; it = q; } }
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); let v = Math.cos(a - st.a) * 14;
    for (const f of list) { if (f.air > .3) continue; const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy) || 1, near = Math.max(0, 1 - (d - f.r) / 250), to = (dx * c + dy * s) / d; if (to > -.2) v -= near * near * (to + .3) * (8 + f.dmg) * (f.wall ? 2 : 1); }
    if (it && id < 900 ** 2) { const d = Math.sqrt(id) || 1; v += ((it.x - p.x) * c + (it.y - p.y) * s) / d * 26; } else if (gem) { const d = Math.sqrt(gd) || 1; v += ((gem.x - p.x) * c + (gem.y - p.y) * s) / d * 20; }
    if (w.hazards) for (const h of w.hazards) { const x = p.x + c * 90, y = p.y + s * 90; if (h.kind === 'circle' && Math.hypot(x - h.x, y - h.y) < h.r + 30) v -= 90; if (h.kind === 'line') { const u = (x - h.x) * Math.cos(h.a) + (y - h.y) * Math.sin(h.a), q = -(x - h.x) * Math.sin(h.a) + (y - h.y) * Math.cos(h.a); if (u > 0 && Math.abs(q) < h.w / 2 + 24) v -= 90; } if (h.kind === 'ring') { let q = Math.atan2(y - h.y, x - h.x) - h.a; const seg = Math.PI * 2 / h.gaps; q = ((q % seg) + seg) % seg; if (Math.hypot(p.x - h.x, p.y - h.y) > h.r) v += q < h.open ? 50 : 0; } }
    if (v > best) { best = v; bx = c; by = s; }
  }
  st.a = Math.atan2(by, bx); return [bx, by];
}
// {none: true}: a player who takes nothing at all.
// {aim: true}: a player who reads the cards and builds toward Unleashed forms.
// plan: {want: [ability ids], forks: {id: 'a'|'b'}, augs: [ids]}  or {key: 'crack'}  or {} for a careless player
// Rue has choices of her own. plan: {cards: [ids], sides: {id: [0, 1, 0]}, embers: [ids]}, or {} for a careless player
export function pickRue(w, plan) {
  const c = w.choice; let bi = 0, bv = -1e9; if (plan.none && w.skip()) return;
  c.options.forEach((o, i) => { let v = w.rnd(); const at = (l, id) => l?.includes(id) ? 20 - l.indexOf(id) * .3 : 0; if (o.type === 'card') v += at(plan.cards, o.id); if (o.type === 'up' && plan.cards) v += plan.cards.includes(o.id) ? 6 : 0; if (o.type === 'branch') v += plan.sides?.[o.ab.id]?.[o.ab.rank - 1] === o.side ? 9 : 0; if (o.type === 'ember') v += at(plan.embers, o.id); if (o.type === 'body' && plan.cards) v += {strength: 3, agility: 2, spirit: 1}[o.id] || 0; if (v > bv) { bv = v; bi = i; } });
  if (bv < 1.1 && w.rerolls > 0 && (c.kind === 'card' && plan.cards || c.kind === 'ember' && plan.embers)) { w.reroll(); return; } w.choose(bi);
}
export function pick(w, plan) {
  if (w.rue) return pickRue(w, plan);
  const c = w.choice, o = c.options; let bi = 0, bv = -1e9; if (plan.none && w.skip()) return;
  o.forEach((x, i) => {
    let v = w.rnd() * .5;
    if (x.type === 'new') { const d = x.def; if (plan.want) v += plan.want.includes(x.id) ? 20 - plan.want.indexOf(x.id) * .5 : -8; else if (plan.key) v += d.home === plan.key ? 14 : d.makes.includes(plan.key) || d.uses.includes(plan.key) ? 8 : 1; else v += 4; }
    if (x.type === 'rank') { v += 9 - Math.abs(3 - x.rank) * .2; if (plan.key && x.ab.def.home === plan.key) v += 2; if (plan.want && !plan.want.includes(x.id)) v -= 5; }
    if (x.type === 'fork') v += plan.forks?.[x.ab.id] === x.fork ? 10 : plan.key && [...(x.ab.def[x.fork].makes || []), ...(x.ab.def[x.fork].uses || [])].includes(plan.key) ? 5 : 0;
    if (x.type === 'augment') { v += plan.augs?.includes(x.id) ? 20 - plan.augs.indexOf(x.id) * .3 : 0; if (plan.key && AUG[x.id].keys.includes(plan.key)) v += 6; }
    if (x.type === 'body') v += ['might', 'reach', 'tempo'].includes(x.id) ? 3 : 1.5;
    if (plan.aim) { const go = id => { const u = ULT[id]; return w.aug[u.link] ? 9 : AUG[u.link].keys.every(k => w.keys.has(k) || k === x.def?.home) ? 5 : 0; }; if (x.type === 'new') v += go(x.id) + (x.starts ? w.abilities.filter(a => AUG[ULT[a.id].link].keys.includes(x.def.home)).length * 4 : 0); if (x.type === 'rank') v += ({held: 9, open: 5}[w.path(x.ab).state] || 0) * .7 + x.rank * .4; if (x.type === 'augment') v += w.fits(x.id).reduce((n, a) => n + 8 + a.rank, 0); }
    if (v > bv) { bv = v; bi = i; }
  });
  if (plan.want && c.kind === 'ability' && bv < 1 && w.rerolls > 0) { w.reroll(); return; }
  w.choose(bi);
}
// react: how many steps he takes to notice something. 6 at 60 a second is far better than a person; 45 is a slow one
export function play({seed = 1, plan = {}, until = 1200, each, god = false, hard = false, dt = 1 / 60, react = 6, hero = 'talus', w: given} = {}) {
  const w = given || new World({seed, hard, hero}), st = {}; let mx = 0, my = 0, n = 0;
  while (!w.over && w.t < until) { while (w.choice) pick(w, plan); if (n++ % react === 0) [mx, my] = steer(w, st); w.step(dt, mx, my); if (god) { w.p.hp = w.p.maxHp; if (w.over && !w.over.won) { w.over = null; w.p.dead = false; } } each?.(w, n); if (!w.view) w.fx.length = 0; if (n > 200000) break; }
  return w;
}
