import {World} from '../src/sim/world.js';
import {BY_ID} from '../src/data/abilities.js';
import {AUG} from '../src/data/augments.js';
import {ULT, WAKES} from '../src/data/unleashed.js';
import {HEROES} from '../src/data/heroes.js';
import {rng} from '../src/sim/rng.js';
import {bondsOf, augmentBonds, scoreOf} from '../src/sim/bonds.js';
// A player made of simple rules: keep moving, away from bodies, toward gems and gifts, out of the marks on the ground.
export function steer(w, st) {
  const p = w.p; let bx = 0, by = 0, best = -1e9; st.a ??= 0; const list = w.grid.circle(p.x, p.y, 330, []);
  let gem = null, gd = 1e9; for (const g of w.gems) { const d = (g.x - p.x) ** 2 + (g.y - p.y) ** 2; if (d < gd && d > 900) { gd = d; gem = g; } }
  let it = null, id = 1e9; for (const q of w.items) { const d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2; if (d < id) { id = d; it = q; } }
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); let v = Math.cos(a - st.a) * 14;
    for (const f of list) { if (f.air > .3) continue; const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy) || 1, near = Math.max(0, 1 - (d - f.r) / (st.close ? 105 : 250)), to = (dx * c + dy * s) / d; if (to > -.2) v -= near * near * (to + .3) * (8 + f.dmg) * (f.wall ? 2 : 1); }
    if (it && id < 900 ** 2) { const d = Math.sqrt(id) || 1; v += ((it.x - p.x) * c + (it.y - p.y) * s) / d * 26; } else if (gem) { const d = Math.sqrt(gd) || 1; v += ((gem.x - p.x) * c + (gem.y - p.y) * s) / d * 20; }
    if (w.hazards) for (const h of w.hazards) { const x = p.x + c * 90, y = p.y + s * 90; if (h.kind === 'circle' && Math.hypot(x - h.x, y - h.y) < h.r + 30) v -= 90; if (h.kind === 'line') { const u = (x - h.x) * Math.cos(h.a) + (y - h.y) * Math.sin(h.a), q = -(x - h.x) * Math.sin(h.a) + (y - h.y) * Math.cos(h.a); if (u > 0 && Math.abs(q) < h.w / 2 + 24) v -= 90; } if (h.kind === 'ring') { let q = Math.atan2(y - h.y, x - h.x) - h.a; const seg = Math.PI * 2 / h.gaps; q = ((q % seg) + seg) % seg; if (Math.hypot(p.x - h.x, p.y - h.y) > h.r) v += q < h.open ? 50 : 0; } }
    if (v > best) { best = v; bx = c; by = s; }
  }
  st.a = Math.atan2(by, bx); return [bx, by];
}
// {none: true}: a player who takes nothing at all.
// {aim: true}: a player who reads the cards and builds toward Unleashed forms.
// plan: {want: [ability ids], forks: {id: 'a'|'b'}, augs: [ids]}  or {key: 'crack'}  or {} for a careless player
export function pick(w, plan) {
  const c = w.choice, o = c.options; let bi = 0, bv = -1e9; if (plan.none && w.skip()) return;
  o.forEach((x, i) => {
    let v = w.rnd() * .5;
    if (x.type === 'new') { const d = x.def; if (plan.want) v += plan.want.includes(x.id) ? 20 - plan.want.indexOf(x.id) * .5 : -8; else if (plan.key) v += d.home === plan.key ? 14 : d.makes.includes(plan.key) || d.uses.includes(plan.key) ? 8 : 1; else v += 4; }
    if (x.type === 'rank') { v += 9 - Math.abs(3 - x.rank) * .2; if (plan.key && x.ab.def.home === plan.key) v += 2; if (plan.want && !plan.want.includes(x.id)) v -= 5; }
    if (x.type === 'fork') v += plan.forks?.[x.ab.id] === x.fork ? 10 : plan.key && [...(x.ab.def[x.fork].makes || []), ...(x.ab.def[x.fork].uses || [])].includes(plan.key) ? 5 : 0;
    if (x.type === 'augment') { v += plan.augs?.includes(x.id) ? 20 - plan.augs.indexOf(x.id) * .3 : 0; if (plan.key && AUG[x.id].keys.includes(plan.key)) v += 6; }
    if (x.type === 'knack') v += 3; v += (x.tier || 0) * 1.2;
    if (x.type === 'body') v += x.body.attr ? 2 + 12 * gain(w, {[x.id]: x.body.attr.step * (x.n || 1)}) : ['might', 'reach', 'tempo'].includes(x.id) ? 3 : 1.5;
    if (plan.aim) { const go = id => { const u = ULT[id]; return w.aug[u.link] ? 9 : AUG[u.link].keys.every(k => w.keys.has(k) || k === x.def?.home) ? 5 : 0; }; if (x.type === 'new') v += go(x.id) + (x.starts ? w.abilities.filter(a => AUG[ULT[a.id].link].keys.includes(x.def.home)).length * 4 : 0); if (x.type === 'rank') v += ({held: 9, open: 5}[w.path(x.ab).state] || 0) * .7 + x.rank * .4; if (x.type === 'augment') v += w.fits(x.id).reduce((n, a) => n + 8 + a.rank, 0); }
    if (v > bv) { bv = v; bi = i; }
  });
  if (plan.want && c.kind === 'ability' && bv < 1 && w.rerolls > 0) { w.reroll(); return; }
  w.choose(bi);
}
// A player who weighs every card by what it is worth right now, and reads the "With your build" line. With plan.want he has written down his abilities
// before the run and takes no others: the two of them together say what adapting is worth. plan.deaf: he does not read the line
const POWER = [0, .2, .46, .85, 1.8, 3.2];
// what these points would add to all the build deals, as a share of it: by what each ability has done so far
function gain(w, more) { let was = 0, now = 0; for (const a of w.abilities) if (!a.silent) { const d = w.dmgAt(a, a.rank), k = a.rank * (a.ult ? 2 : 1); was += k; now += k * w.growth(d.scale, w.points(more)) / w.growth(d.scale, w.have); } return now / Math.max(1, was) - 1; }
export function judge(w, plan = {}) {
  const c = w.choice, bonds = (d, o) => plan.deaf ? 0 : Math.min(8, scoreOf(bondsOf(w, d, o))), way = s => ({ready: 2.5, held: 1.6, open: .5, done: 4})[s] || 0, own = new Set(plan.want ? [...plan.want, w.H.first] : []), mine = id => !plan.want || own.has(id);
  const worth = (d, r, fork, o) => POWER[r] * (1 + .08 * bonds(d, {fork, ...o})) + way(w.path({id: d.id, rank: r}).state) * (.4 + .12 * r), has = a => a.ult ? 9 : worth(a.def, a.rank, a.fork), all = w.abilities.filter(a => !a.silent), sum = all.reduce((s, a) => s + Math.min(4, has(a)), 0);
  const K = plan.key, hk = d => !K ? 0 : d.home === K ? 1 : [...(d.makes || []), ...(d.uses || [])].includes(K) ? .4 : 0, left = Math.max(0, 1 - w.t / 900), free = w.abilities.length < 6, swap = (d, a) => worth(d, a.rank, null, {off: a}) - has(a) - .15 * a.rank, v = c.options.map(o => {
    if (o.type === 'rank') return hk(o.ab.def) * 1.5 + worth(o.ab.def, o.rank, o.ab.fork) - has(o.ab) + POWER[o.rank] * (o.boost || 0) + (mine(o.id) ? 0 : -9);
    if (o.type === 'new') return hk(o.def) * 5 + (mine(o.id) ? worth(o.def, o.rank || 1) * (1 + (o.boost || 0)) + (w.abilities.length < (plan.few ?? 4) ? plan.eager ?? .3 : o.rank > 2 ? 0 : -3) : -9);
    if (o.type === 'swap') return hk(o.def) * 2 + (mine(o.id) && !plan.want ? Math.max(...w.spare().map(a => swap(o.def, a) + POWER[a.rank] * ((o.boost || 0) - (a.boost || 0)))) : -9);
    if (o.type === 'drop') return -hk(o.ab.def) * 3 + swap(c.gives, o.ab) - POWER[o.ab.rank] * (o.ab.boost || 0);
    if (o.type === 'knack' && K && o.knack.key === K) return 3; if (o.type === 'knack') { const n = o.knack.v[o.tier] / 100, live = all.map(a => Math.min(4, has(a))), tag = o.knack.tag && all.reduce((s, a, i) => s + (w.T[a.id][o.knack.tag] ? live[i] : 0), 0), type = o.knack.type && all.reduce((s, a, i) => s + (a.def.type === o.knack.type ? live[i] : 0), 0), home = Math.max(...all.map(a => all.filter(b => b.def.home === a.def.home).length)); return ({underdog: n * .8, jack: n * w.keys.size * sum, onetrack: n * home * sum, trophies: n * 14 * left * sum, kickthem: n * .25 * sum, impression: n * .25 * sum, notdone: n * .2 * sum, thickofit: n * 4 * sum, grudge: n * .3 * sum, streetlight: n * .3 * sum})[o.id] ?? (type ? n * type : tag ? n * tag : o.knack.key ? n * .2 * sum : .25 + .25 * o.tier); }
    if (o.type === 'fork') return (w.H.attrs && o.ab.def[o.fork].scale ? w.dmgAt(o.ab, 3, {fork: o.fork}).dmg / Math.max(.1, w.dmgAt(o.ab, 3, {fork: null}).dmg) - 1 : 0) + (plan.forks?.[o.ab.id] === o.fork ? 5 : 0) + bonds(o.ab.def, {fork: o.fork}) * .1;
    if (o.type === 'augment') return (K && o.aug.keys.includes(K) ? 4 : 0) + (o.aug.attr ? gain(w, o.aug.attr) * sum : 0) + (o.aug.turn ? gain(w, {[o.aug.turn.to]: w.have[o.aug.turn.from] * o.aug.turn.share}) * sum : 0) + w.fits(o.id).filter(a => mine(a.id)).reduce((n, a) => n + 2 + .5 * a.rank, 0) + (plan.augs?.includes(o.id) ? 3 : 0) + (plan.deaf ? 0 : .15 * scoreOf(augmentBonds(w, o.aug)));
    if (o.type === 'body' && o.body.attr) return gain(w, {[o.id]: o.body.attr.step * (o.n || w.worth)}) * sum + (K === o.id ? 1 : 0); if (o.type === 'body') return {might: .08, reach: .06, tempo: .05}[o.id] * sum * (o.n || w.worth) || .15 + .1 * (o.n || 1);
    return 0; });
  let b = 0; for (let i = 1; i < v.length; i++) if (v[i] + w.rnd() * .01 > v[b]) b = i; if (c.kind === 'ability' && v[b] < .4 && w.rerolls > 0) return void w.reroll(); w.choose(b);
}
// the five abilities a stubborn player writes down. For Talus from Crack and two more keywords, each of them usable with those three; for the others any five. With the cards that Unleash them
export function written(seed, hero = 'talus') {
  const r = rng(seed * 31 + 7), H = HEROES[hero], take = l => l.splice(r.int(l.length), 1)[0], rest = H.abilities.filter(d => d.id !== H.first), others = H.keys.filter(k => k !== 'crack' && rest.some(d => d.home === k)); let five = [];
  while (five.length < 5) { const left = [...others], ks = ['crack', take(left), take(left)], pool = hero === 'talus' ? rest.filter(d => ks.includes(d.home) && d.needs.every(k => ks.includes(k))) : [...rest]; five = []; while (five.length < 5 && pool.length) five.push(take(pool).id); }
  return {want: five, augs: [...five, H.first].map(id => ULT[id]?.link).filter(Boolean)};
}
// react: how many steps he takes to notice something. 6 at 60 a second is far better than a person; 45 is a slow one
export function play({seed = 1, plan = {}, until = 1200, each, god = false, hard = false, dt = 1 / 60, react = 6, hero = 'talus', w: given} = {}) {
  const w = given || new World({seed, hard, hero}), st = {}; let mx = 0, my = 0, n = 0;
  while (!w.over && w.t < until) { while (w.choice) pick(w, plan); if (n++ % react === 0) [mx, my] = steer(w, st); w.step(dt, mx, my); if (god) { w.p.hp = w.p.maxHp; if (w.over && !w.over.won) { w.over = null; w.p.dead = false; } } each?.(w, n); if (!w.view) w.fx.length = 0; if (n > 200000) break; }
  return w;
}
