// The run log: what was offered and taken, what set off what, and how the fight went second by second. It is there to answer one question:
// do his cards work together, and does the player notice? It only watches. A fight with a log and one without are the same fight (test/log.mjs).
//
// A payoff is a Shatter, Overload, Crash, Quake or Burst. A payoff can set off others: that whole family is one CASCADE.
//   by    what set it off just now: an attack, or another payoff      n, kills   how many payoffs and how many dead
//   len   how many steps the longest line in it had                   cards      how many of his abilities and Augments had a hand in it
// w.runlog.report() is the finished log, small enough to keep and to paste somewhere.
export const BIG = 10;          // a cascade with this many payoffs or kills is one a player sees
const LEFT = {shatter: ['addCrack', 'crackSrc', 'crack'], overload: ['addCharge', 'burnSrc', 'charge'], crash: ['launch', 'crashSrc', 'launch'], quake: ['addTremor', 'tremorSrc', 'tremor'], burst: [null, null, 'force']};
const name = o => o.type + ':' + o.id + (o.tier && o.type !== 'augment' ? '^' + o.tier : ''), bits = n => { let c = 0; for (; n; n &= n - 1) c++; return c; };

export function startLog(w, clock = () => 0, had = null) {          // had: the log so far, of a run that is picked up again at a door
  const from = new WeakMap(), left = new WeakMap(), ids = [], log = w.runlog = {picks: [], seconds: [], sets: {}, sizes: {}, big: [], byCards: {}, killsBy: {attack: 0, payoff: 0, pile: 0, burn: 0, pickup: 0}, payoffs: 0, ...had};
  let now = null, open = [], second = Math.floor(w.t), shown = 0, was = {raw: w.raw, kills: w.kills, payoffs: log.payoffs};
  const bit = id => { let i = ids.indexOf(id); if (i < 0) i = ids.push(id) - 1; return i < 30 ? 1 << i : 0; };
  const during = (node, fn) => { const old = now; now = node; try { return fn(); } finally { now = old; } };
  const wrap = (key, make) => { const old = w[key]; w[key] = make((...a) => old.apply(w, a)); };

  // whatever a payoff starts and that happens later still belongs to it
  const carry = (o, keys) => { const node = now; if (node) for (const k of keys) if (o[k]) { const fn = o[k]; o[k] = (...a) => during(node, () => fn.apply(o, a)); } return o; };
  wrap('later', old => (t, fn) => { const node = now; return old(t, node ? () => during(node, fn) : fn); });
  wrap('shoot', old => o => { const s = carry(old(o), ['on', 'end']); if (now) from.set(s.at, now); return s; });
  wrap('zone', old => o => carry(old(o), ['tick', 'end']));
  wrap('blow', old => (target, dmg, o = {}) => { const node = !now && o.at && from.get(o.at); return node ? during(node, () => old(target, dmg, o)) : old(target, dmg, o); });
  wrap('fire', old => id => { if (now) now.cards |= bit(id); return old(id); });
  for (const key of ['addCrack', 'addCharge', 'addTremor', 'launch']) wrap(key, old => (f, ...a) => { if (!(key === 'addTremor' && f.tremorT > 0)) { const l = left.get(f) || {}; l[key] = now; left.set(f, l); } return old(f, ...a); });
  wrap('kill', old => (f, o) => { if (now) now.root.kills++; const k = o?.kw; log.killsBy[k === 'nova' || k === 'gear' ? 'pickup' : k === 'burn' || k === 'pile' ? k : k ? 'payoff' : 'attack']++; return old(f, o); });
  for (const [kind, [leave, src, paid]] of Object.entries(LEFT)) wrap(kind, old => (f, ...a) => {
    const by = now, set = leave && left.get(f)?.[leave], node = {kind, cards: (by?.cards || 0) | (set?.cards || 0) | (src && f[src] ? bit(f[src]) : 0), len: (by?.len || 0) + 1, root: by?.root || {t: w.t, n: 0, kills: 0, len: 0, cards: 0}}, before = w.paid[paid], out = during(node, () => old(f, ...a));
    if (w.paid[paid] === before) return out;          // it was not ready to go off
    const r = node.root, edge = (by ? by.kind : 'attack') + '>' + kind; if (!r.n++) open.push(r); r.len = Math.max(r.len, node.len); r.cards |= node.cards; log.payoffs++; log.sets[edge] = (log.sets[edge] || 0) + 1; return out;
  });
  // a cascade is counted six seconds after it began: by then nearly every one has run out
  const close = all => { open = open.filter(r => { if (!all && w.t - r.t < 6) return true; const size = r.n >= 30 ? '30+' : r.n >= 10 ? '10-29' : r.n >= 3 ? '3-9' : String(r.n), c = bits(r.cards); log.sizes[size] = (log.sizes[size] || 0) + 1; log.byCards[c] = (log.byCards[c] || 0) + 1; if (r.n >= BIG || r.kills >= BIG) log.big.push([+r.t.toFixed(1), r.n, r.kills, r.len, c]); return false; }); };

  wrap('step', old => (...a) => { old(...a); const s = Math.floor(w.t); if (s <= second) return; second = s; log.seconds.push([s, Math.round(w.raw - was.raw), w.kills - was.kills, log.payoffs - was.payoffs, Math.round(w.p.hp / w.p.maxHp * 100), w.foes.length]); was = {raw: w.raw, kills: w.kills, payoffs: log.payoffs}; if (s % 5 === 0) close(false); });
  // every screen: what was on it, what he did, and how long the player looked at it
  wrap('openChoice', old => q => { old(q); shown = clock(); });
  const note = (c, did) => { log.picks.push({t: +w.t.toFixed(1), level: w.level, kind: c.kind, cards: c.options.map(name), did, ms: Math.round(clock() - shown)}); shown = clock(); };
  wrap('choose', old => i => { const c = w.choice, o = c?.options[i], done = old(i); if (done) note(c, c.kind === 'chest' ? 'got ' + c.got.map(name).join(' ') : name(o)); return done; });
  for (const key of ['reroll', 'skip']) wrap(key, old => () => { const c = w.choice, done = old(); if (done) note(c, key); return done; });
  wrap('banish', old => i => { const c = w.choice, o = c?.options[i], done = old(i); if (done) note(c, 'banish ' + name(o)); return done; });

  log.report = live => { if (!live) close(true);          // live: the run goes on, so nothing is closed
    const {report, ...rest} = log; return {hero: w.hero, seed: w.seed, hard: w.hard, ...(w.hyper ? {hyper: true} : {}), ...(w.full ? {full: true, ...(w.run ? {id: 'rooms-' + w.run} : {}), rooms: w.took || []} : {}), end: w.over?.part ? 'part' : w.over?.won ? 'won' : w.over?.quit ? 'quit' : w.over ? 'lost to ' + w.over.by : 'still going', t: Math.round(w.t), level: w.level, kills: w.kills, damage: Math.round(w.raw),
    abilities: w.abilities.map(a => a.id + a.rank + (a.fork || '') + (a.ult ? '*' + Math.round(a.ultAt) : '')), augments: w.augs, ...(Object.keys(w.tied).length ? {tied: w.tied} : {}), stats: w.body, ...(w.H.attrs ? {powers: Object.fromEntries(Object.entries(w.have).map(([k, v]) => [k, Math.round(v)]))} : {}), knacks: w.tiers, ...(w.gear ? {worn: Object.fromEntries(Object.entries(w.worn).filter(([, it]) => it))} : {}), ...(w.found.length ? {found: w.found} : {}), byAbility: Object.fromEntries(Object.entries(w.bySrc).map(([k, v]) => [k, Math.round(v)])), byKind: Object.fromEntries(Object.entries(w.dealt).map(([k, v]) => [k, Math.round(v)])), wentOff: w.fired, ...rest}; };
  return log;
}
