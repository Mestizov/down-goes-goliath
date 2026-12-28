import {World} from '../src/sim/world.js';
import {BY_ID} from '../src/data/abilities.js';
import {AUG} from '../src/data/augments.js';
import {ULT, WAKES} from '../src/data/unleashed.js';
import {HEROES} from '../src/data/heroes.js';
import {rng} from '../src/sim/rng.js';
import {bondsOf, augmentBonds, scoreOf} from '../src/sim/bonds.js';
// A player made of simple rules: keep moving, away from bodies, toward gems and gifts, out of the marks on the ground.
// Talus's stats ask for six ways to move (src/data/ways.js). st.way is a keyword, or 'auto' for the one that goes with his highest stat. A bot that plays one still backs off when he is nearly dead
export function steer(w, st) {
  const goal = w.full && w.goalAt(), far = goal ? Math.hypot(goal.x - w.p.x, goal.y - w.p.y) : 0, own = !goal && w.ways && w.t > 45 && st.way && (st.way === 'auto' ? wayOf(w) : st.way); if (own && !w.finale) { const m = stance(w, st, own); if (m) return m; }
  if (goal && w.here.goal === 'hold' && !w.here.open && far < 90 && w.p.hp > w.p.maxHp * .4) return [0, 0];          // in the full run he goes for what the room asks
  if (!goal && w.aug.waitforit && !w.finale && w.p.hp > w.p.maxHp * .35) { const p = w.p, near = w.near(p.x, p.y, p.r + 34).length; if (near > 3 || w.t > (st.sit || 0) + 5) { if (!(w.t < st.go)) { st.go = w.t + 1.5; st.sit = w.t + 1.5; } } if (!(w.t < st.go) && !(w.hazards || []).length) return [0, 0]; }          // Wait for It: he stands still, and gets up for a moment when it gets tight or gems lie about
  const p = w.p; let bx = 0, by = 0, best = -1e9; st.a ??= 0; const list = w.grid.circle(p.x, p.y, 330, []);
  let gem = null, gd = 1e9; for (const g of w.gems) { const d = (g.x - p.x) ** 2 + (g.y - p.y) ** 2; if (d < gd && d > 900) { gd = d; gem = g; } }
  let it = null, id = 1e9; for (const q of w.items) { const d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2; if (d < id) { id = d; it = q; } }
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); let v = Math.cos(a - st.a) * 14;
    for (const f of list) { if (f.air > .3) continue; const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy) || 1, near = Math.max(0, 1 - (d - f.r) / (st.close ? 105 : 250)), to = (dx * c + dy * s) / d; if (to > -.2) v -= near * near * (to + .3) * (8 + f.dmg) * (f.wall ? 2 : 1); }
    if (it && id < 900 ** 2) { const d = Math.sqrt(id) || 1; v += ((it.x - p.x) * c + (it.y - p.y) * s) / d * 26; } else if (gem) { const d = Math.sqrt(gd) || 1; v += ((gem.x - p.x) * c + (gem.y - p.y) * s) / d * 20; }
    if (goal) v += ((goal.x - p.x) * c + (goal.y - p.y) * s) / (far || 1) * 34;
    if (w.hazards) for (const h of w.hazards) { const x = p.x + c * 90, y = p.y + s * 90; if (h.kind === 'circle' && Math.hypot(x - h.x, y - h.y) < h.r + 30) v -= 90; if (h.kind === 'line') { const u = (x - h.x) * Math.cos(h.a) + (y - h.y) * Math.sin(h.a), q = -(x - h.x) * Math.sin(h.a) + (y - h.y) * Math.cos(h.a); if (u > 0 && Math.abs(q) < h.w / 2 + 24) v -= 90; } if (h.kind === 'ring') { let q = Math.atan2(y - h.y, x - h.x) - h.a; const seg = Math.PI * 2 / h.gaps; q = ((q % seg) + seg) % seg; if (Math.hypot(p.x - h.x, p.y - h.y) > h.r) v += q < h.open ? 50 : 0; } }
    if (v > best) { best = v; bx = c; by = s; }
  }
  st.a = Math.atan2(by, bx); return [bx, by];
}
const wayOf = w => { let k = 'crack', n = 0; for (const a of w.H.attrs) if (w.have[a.id] > n) { n = w.have[a.id]; k = a.key; } return k; };
// where this way of playing wants him right now, or nothing: then he moves as anybody would
function stance(w, st, key) {
  const p = w.p, hp = p.hp / p.maxHp, list = w.near(p.x, p.y, 330), go = (x, y) => { const d = Math.hypot(x - p.x, y - p.y) || 1; st.a = Math.atan2(y - p.y, x - p.x); return [(x - p.x) / d, (y - p.y) / d]; }, shoots = (w.hazards || []).some(h => Math.hypot(h.x - p.x, h.y - p.y) < 400), gift = w.items.some(i => Math.hypot(i.x - p.x, i.y - p.y) < 700);
  if (shoots || gift) return null; let n = 0; for (const f of list) if (Math.hypot(f.x - p.x, f.y - p.y) - f.r < 110) n++;
  if (key === 'tremor') { st.hold = st.hold ? hp > .4 : hp > .65; const xp = w.gems.reduce((s, g) => s + (Math.hypot(g.x - p.x, g.y - p.y) < 420 ? 1 : 0), 0); if (w.t < (st.stay || 0) && st.hold) return [0, 0]; if (st.hold && n >= 1) { st.stay = w.t + (xp > 25 ? 2 : 4); st.next = w.t + 7; if (w.t < (st.was || 0) + 5) return [0, 0]; st.was = w.t + 2.5; } return null; }          // stands his ground a few seconds at a time, and fetches gems in between
  if (key === 'crack') { const t = w.target; if (!t || hp < (t.boss ? .3 : .45) || n > 14) return null; const d = Math.hypot(t.x - p.x, t.y - p.y) - t.r; if (d > 100) return go(t.x, t.y); if (d > 55) { const a = Math.atan2(p.y - t.y, p.x - t.x) + .7; return go(t.x + Math.cos(a) * (t.r + 85), t.y + Math.sin(a) * (t.r + 85)); } return null; }
  if (key === 'pile') { st.hold = st.hold ? hp > .5 : hp > .75; if (!st.hold || n > 12) return null; let x = 0, y = 0, m = 0; for (const f of list) if (!f.boss && !(f.air > 0)) { x += f.x; y += f.y; m++; } if (m > 5 && n < 7) return go(x / m, y / m); return null; }
  if (key === 'force') { if (hp < .28 || n > 9) return null; if (hp > .55) { const f = w.nearest(330); if (f && n < 3) return go(f.x, f.y); } return null; }
  return null;
}
// {none: true}: a player who takes nothing at all.
// {aim: true}: a player who reads the cards and builds toward Unleashed forms.
// plan: {want: [ability ids], forks: {id: 'a'|'b'}, augs: [ids]}  or {key: 'crack'}  or {} for a careless player
// gear: he wears what is of a higher tier than what he has on
function dress(w) { const c = w.choice; if (c.kind !== 'gear') return false; w.choose(c.item.rar > (w.worn[c.item.slot]?.rar ?? -1) ? 0 : 1); return true; }
export function pick(w, plan) {
  const c = w.choice, o = c.options; if (dress(w)) return; let bi = 0, bv = -1e9; if (plan.none && w.skip()) return;
  o.forEach((x, i) => {
    let v = w.rnd() * .5;
    if (x.type === 'new') { const d = x.def; if (plan.want) v += plan.want.includes(x.id) ? 20 - plan.want.indexOf(x.id) * .5 : -8; else if (plan.key) v += d.home === plan.key ? 14 : d.makes.includes(plan.key) || d.uses.includes(plan.key) ? 8 : 1; else v += 4; }
    if (x.type === 'rank') { v += 9 - Math.abs(3 - x.rank) * .2; if (plan.key && x.ab.def.home === plan.key) v += 2; if (plan.want && !plan.want.includes(x.id)) v -= 5; }
    if (x.type === 'fork') v += plan.forks?.[x.ab.id] === x.fork ? 10 : plan.key && [...(x.ab.def[x.fork].makes || []), ...(x.ab.def[x.fork].uses || [])].includes(plan.key) ? 5 : 0;
    if (x.type === 'augment') { v += plan.augs?.includes(x.id) ? 20 - plan.augs.indexOf(x.id) * .3 : 0; if (plan.key && AUG[x.id].keys.includes(plan.key)) v += 6; }
    if (x.type === 'both') v += 9; if (x.type === 'sign') v += x.ab.rank; if (x.type === 'tie') v += x.ab.rank + (x.id === plan.own ? 20 : 0) + 3 * w.tiesOn(x.id).length; if (x.type === 'knack') v += 3; if (x.type === 'lean') v += plan.key && w.H.attrs.find(a => a.id === x.id).key === plan.key ? 10 : 0; const at = x.type === 'body' && x.body.attr || x.type === 'knack' && x.knack.key && x.knack; if (at && w.ways) { const top = wayOf(w); v += at.key === (plan.key || top) ? 4 + (x.tier || 0) * 2 : 0; } v += (x.tier || 0) * 1.2;
    if (x.type === 'body') v += x.body.attr && !w.ways ? 2 + 12 * gain(w, {[x.id]: x.body.attr.step * (x.n || 1)}) : ['might', 'reach', 'tempo'].includes(x.id) ? 3 : 1.5;
    if (plan.aim) { const go = id => { const u = ULT[id]; return w.aug[u.link] ? 9 : AUG[u.link].keys.every(k => w.keys.has(k) || k === x.def?.home) ? 5 : 0; }; if (x.type === 'new') v += go(x.id) + (x.starts ? w.abilities.filter(a => AUG[ULT[a.id].link].keys.includes(x.def.home)).length * 4 : 0); if (x.type === 'rank') v += ({held: 9, open: 5}[w.path(x.ab).state] || 0) * .7 + x.rank * .4; if (x.type === 'augment') v += w.fits(x.id).reduce((n, a) => n + 8 + a.rank, 0); }
    if (v > bv) { bv = v; bi = i; }
  });
  if (plan.want && c.kind === 'ability' && bv < 1 && w.rerolls > 0) { w.reroll(); return; }
  w.choose(bi);
}
// A player who weighs every card by what it is worth right now, and reads the "With your build" line. With plan.want he has written down his abilities
// before the run and takes no others: the two of them together say what adapting is worth. With plan.main he builds the run around one ability he happens to find, the first one that has cards of its own, or the one it names. plan.key: he leans toward one keyword. plan.deaf: he does not read the line
const POWER = [0, .2, .46, .85, 1.8, 3.2];
// what these points would add to all the build deals, as a share of it: by what each ability has done so far
function gain(w, more) { let was = 0, now = 0; for (const a of w.abilities) if (!a.silent) { const d = w.dmgAt(a, a.rank), k = a.rank * (a.ult ? 2 : 1); was += k; now += k * w.growth(d.scale, w.points(more)) / w.growth(d.scale, w.have); } return now / Math.max(1, was) - 1; }
export const OWN = new Set(Object.values(AUG).filter(a => a.own).map(a => a.own));
export function judge(w, plan = {}) {
  if (dress(w)) return;
  const main = typeof plan.main === 'string' ? w.find(plan.main)?.id : plan.main && w.abilities.find(a => !a.silent && OWN.has(a.id))?.id, love = plan.main ? plan.love ?? 5 : 0;
  const c = w.choice, bonds = (d, o) => plan.deaf ? 0 : Math.min(8, scoreOf(bondsOf(w, d, o))), way = s => ({ready: 2.5, held: 1.6, open: .5, done: 4})[s] || 0, own = new Set(plan.want ? [...plan.want, w.H.first] : []), mine = id => !plan.want || own.has(id);
  const worth = (d, r, fork, o) => (w.ways && plan.key === d.home ? 1.6 : 1) * POWER[r] * (1 + .08 * bonds(d, {fork, ...o})) + way(w.path({id: d.id, rank: r}).state) * (.4 + .12 * r), has = a => (a.id === main ? 3 : 1) * (a.ult ? 9 : worth(a.def, a.rank, a.fork)), all = w.abilities.filter(a => !a.silent), sum = all.reduce((s, a) => s + Math.min(a.id === main ? 12 : 4, has(a)), 0);
  const K = w.ways ? null : plan.key, hk = d => !K ? 0 : d.home === K ? 1 : [...(d.makes || []), ...(d.uses || [])].includes(K) ? .4 : 0, left = Math.max(0, 1 - w.t / 900), free = w.abilities.length < 6, swap = (d, a) => worth(d, a.rank, null, {off: a}) - has(a) - .15 * a.rank, v = c.options.map(o => {
    if (plan.own) { if (o.type === 'new' && o.id === plan.own) return 30; if (o.type === 'rank' && o.id === plan.own) return 14; if (o.type === 'drop' && o.id === plan.own) return -99; if (o.type === 'augment' && ULT[plan.own].link === o.id) return 13; }          // one ability is the build
    if (o.type === 'tie') return (o.id === plan.own || o.id === main ? 99 : 0) + 3 * w.cared(o.id) + has(o.ab);
    if (o.type === 'both') return (o.id === main ? love : 0) + .35 * Math.min(4, has(o.ab)); if (o.type === 'sign') return o.id === main ? 99 : has(o.ab); if (o.type === 'rank') return (main === o.id ? love : 0) + hk(o.ab.def) * 1.5 + worth(o.ab.def, o.rank, o.ab.fork) - has(o.ab) + POWER[o.rank] * (o.boost || 0) + (mine(o.id) ? 0 : -9);
    if (o.type === 'new') return (!main && OWN.has(o.id) ? love : 0) + hk(o.def) * (plan.lean ? plan.lean + 1 : 5) + (mine(o.id) ? worth(o.def, o.rank || 1) * (1 + (o.boost || 0)) + (w.abilities.length < (plan.few ?? 4) ? plan.eager ?? .3 : o.rank > 2 ? 0 : -3) : -9);
    if (o.type === 'swap') return hk(o.def) * 2 + (mine(o.id) && !plan.want ? Math.max(...w.spare().map(a => swap(o.def, a) + POWER[a.rank] * ((o.boost || 0) - (a.boost || 0)))) : -9);
    if (o.type === 'drop') return (o.ab.id === main ? -99 : 0) - hk(o.ab.def) * 3 + swap(c.gives, o.ab) - POWER[o.ab.rank] * (o.ab.boost || 0);
    if (o.type === 'knack' && w.ways && (o.knack.attr || o.knack.ease || o.knack.turn)) { const id = o.knack.attr ? Object.keys(o.knack.attr)[0] : o.knack.ease || o.knack.turn[1], v = o.knack.v[o.tier], n = (o.knack.attr ? v : o.knack.ease ? w.have[id] * .2 : w.have[o.knack.turn[0]] * v / 100) / 50; return all.reduce((s, a) => s + Math.min(a.id === main ? 12 : 4, has(a)) * n * (a.scale[id] || 0) / a.grown, 0); }
    if (main && ['knownfor', 'askaround', 'practiced'].includes(o.id)) return 1.5; if (o.type === 'knack') { const like = K && o.knack.key === K ? .5 : 0, n = o.knack.v[o.tier] / 100, live = all.map(a => Math.min(a.id === main ? 12 : 4, has(a))), tag = o.knack.tag && all.reduce((s, a, i) => s + (w.T[a.id][o.knack.tag] ? live[i] : 0), 0), type = o.knack.type && all.reduce((s, a, i) => s + (a.def.type === o.knack.type ? live[i] : 0), 0), home = Math.max(...all.map(a => all.filter(b => b.def.home === a.def.home).length)); return like + (({underdog: n * .8, jack: n * w.keys.size * sum, onetrack: n * home * sum, trophies: n * 14 * left * sum, kickthem: n * .25 * sum, impression: n * .25 * sum, notdone: n * .2 * sum, thickofit: n * 4 * sum, grudge: n * .3 * sum, streetlight: n * .3 * sum, farside: n * .3 * sum, neversame: n * .6 * sum, coldedge: n * .3 * sum, practice: n * Math.max(0, ...live), oldhabits: n * 8 * left, stayonit: n * 3 * sum, secondlook: n * all.reduce((s, a, i) => s + (a.def.home === 'image' ? live[i] : 0), 0), quickfeet: n * sum * .5, lightstep: n * sum * .15})[o.id] ?? (type ? n * type : tag ? n * tag : o.knack.key ? n * .2 * sum : .25 + .25 * o.tier)); }
    if (o.type === 'fork') return (w.H.attrs && !w.ways && o.ab.def[o.fork].scale ? w.dmgAt(o.ab, 3, {fork: o.fork}).dmg / Math.max(.1, w.dmgAt(o.ab, 3, {fork: null}).dmg) - 1 : 0) + (plan.forks?.[o.ab.id] === o.fork ? 5 : 0) + bonds(o.ab.def, {fork: o.fork}) * .1;
    if (o.type === 'augment') return (main && o.aug.needs?.includes(main) ? love : 0) + (o.aug.tie ? (l => .2 * Math.max(...l.map(a => a.rank)) + (l.some(a => w.cared(a.id)) ? .6 : 0) + (l.some(a => a.id === plan.own || a.id === main) ? plan.own ? 12 : love : 0))(w.tieList(o.aug)) : 0) + (o.aug.own && !w.ways ? (plan.own === o.aug.own ? 12 : 0) + 1.5 + .4 * w.rank(o.aug.own) : o.aug.own ? 1 + .5 * Math.min(4, has(all.find(a => a.id === o.aug.own))) + (o.aug.own === main ? love : 0) : 0) + (main && ['signaturemove', ULT[main].link].includes(o.id) ? love - 2 : 0) + (K && (o.aug.keys.includes(K) || o.aug.tie && w.tieList(o.aug).some(a => a.def.home === K)) ? plan.lean ?? 4 : 0) + (o.aug.attr ? gain(w, o.aug.attr) * sum : 0) + (o.aug.turn ? gain(w, {[o.aug.turn.to]: w.have[o.aug.turn.from] * o.aug.turn.share}) * sum : 0) + w.fits(o.id).filter(a => mine(a.id)).reduce((n, a) => n + 2 + .5 * a.rank, 0) + (plan.augs?.includes(o.id) ? 3 : 0) + (plan.deaf ? 0 : .15 * scoreOf(augmentBonds(w, o.aug)));
    if (o.type === 'lean') return w.rnd() + (w.H.attrs.find(a => a.id === o.id).key === plan.key ? 5 : 0);
    if (o.type === 'body' && o.body.attr && w.ways) { const n = o.body.attr.step * (o.n || 1) / 50; let v = 0; for (const a of all) v += Math.min(a.id === main ? 12 : 4, has(a)) * n * ((a.scale[o.id] || 0) + (a.scale.best && w.have[o.id] >= w.attr('best') ? a.scale.best : 0)) / a.grown; return v * 1.2; }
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
  const w = given || new World({seed, hard, hero, lean: true}), st = {way: plan.key || 'auto'}; let mx = 0, my = 0, n = 0;
  while (!w.over && w.t < until) { while (w.choice) pick(w, plan); if (n++ % react === 0) [mx, my] = steer(w, st); w.step(dt, mx, my); if (god) { w.p.hp = w.p.maxHp; if (w.over && !w.over.won) { w.over = null; w.p.dead = false; } } each?.(w, n); if (!w.view) w.fx.length = 0; if (n > 200000) break; }
  return w;
}
