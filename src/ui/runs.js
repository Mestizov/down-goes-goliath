import {HEROES} from '../data/heroes.js';
import {BY_ID} from '../data/abilities.js';
import {AUG} from '../data/augments.js';
import {KNACK, TIERS} from '../data/knacks.js';
import {ULT} from '../data/unleashed.js';
import {LEAN} from '../data/ways.js';
import {icon, sign, esc, time, big, star, pips} from './words.js';
import {besides} from './cards.js';
import {gearRows} from './gear.js';
import {NAMED, BASE, SLOTS, isGear} from '../data/gear.js';
// The runs a player can go over. Every finished run is kept on this device, the last 40 of them. A page on claude.ai that may keep data (it declares `db`)
// also keeps them there, so they outlive a cleared browser. A run that was never finished (the tab was closed) is kept too: it is saved each time the page is hidden.
// A saved run is the report of the run log (src/sim/log.js) with `id`, `when` and `felt`. Whatever is read back may be old or odd, so nothing here trusts it.
export const MOST = 40;
const KEY = 'talus.logs', OPEN = 'talus.open', read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const idOf = r => r.id || `${r.when}-${r.seed}`.replace(/[^\w.-]/g, '-'), good = r => r && typeof r === 'object' && HEROES[r.hero] && typeof r.when === 'string';
const newest = l => l.sort((a, b) => a.when < b.when ? 1 : a.when > b.when ? -1 : 0);
let list = [], cloud = null, told = () => {};
// no room left: the oldest go first
function store() { for (let n = Math.min(MOST, list.length); n > 0; n = Math.floor(n * .7)) try { localStorage.setItem(KEY, JSON.stringify({runs: list.slice(0, n).reverse()})); return; } catch {} }
const send = r => cloud?.doc('runs/' + r.id).set(JSON.parse(JSON.stringify(r))).catch(e => console.warn('This run stays on this device only:', e?.code || e));
function add(r) { r.id = idOf(r); const i = list.findIndex(x => x.id === r.id); if (i < 0) list.unshift(r); else list[i] = r; newest(list); }
export const runs = () => list;
export function keep(r) { r.when = new Date().toISOString().slice(0, 19); add(r); list.length = Math.min(list.length, MOST); store(); try { localStorage.removeItem(OPEN); } catch {} send(r); return r; }
export function changed(r) { store(); send(r); }
// the run that is going on, in case the page never comes back
export function hold(r) { try { localStorage.setItem(OPEN, JSON.stringify({...r, when: new Date().toISOString().slice(0, 19), end: 'left'})); } catch {} }
export async function open(onNews) {
  told = onNews || told; const was = read(KEY)?.runs; for (const r of Array.isArray(was) ? was : []) if (good(r)) add(r); const left = read(OPEN); if (good(left)) { add(left); store(); } try { localStorage.removeItem(OPEN); } catch {}
  try {
    const db = await globalThis.claude?.use?.('db'); if (!db) return; const got = await db.collection('runs').orderBy('when', 'desc').limit(MOST).get(), there = new Set(got.docs.map(d => d.id)); cloud = db;
    const mine = list.filter(r => !there.has(r.id)); for (const d of got.docs) { const r = d.data(); if (good(r) && !list.some(x => x.id === d.id)) add(JSON.parse(JSON.stringify(r))); } store(); told(); for (const r of mine) await send(r);
  } catch (e) { console.warn('Runs are kept on this device only:', e?.code || e); }
}

// ── the two screens
const ended = r => r.end === 'part' ? 'Reached 10:00' : r.end === 'won' ? 'Beat Goliath' : r.end === 'left' ? 'Never finished' : r.end === 'quit' ? 'Ended early' : esc(String(r.end || '').replace(/^lost to/, 'Lost to'));
const day = s => { const d = new Date(s.length < 20 ? s + (s.length < 17 ? ':00Z' : 'Z') : s); return isNaN(d) ? '' : d.toLocaleString([], {month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'}); }, n = v => Number.isFinite(+v) ? +v : 0, arr = a => Array.isArray(a) ? a : [];
// 'openjaws5a*431': its id, its rank, the side taken at rank 3, and when it was Unleashed
// abilities that are no longer in the game, so that an old run still says what was in it
const GONE = {fusebox: {name: 'Fuse Box', form: 'Whole Block Goes Dark', a: {id: 'badconnection', name: 'Bad Connection'}, b: {id: 'closedcircuit', name: 'Closed Circuit'}}}, find = id => BY_ID[id] || GONE[id], formOf = id => ULT[id]?.name || GONE[id].form, pic = a => BY_ID[a.id] ? icon(a.id, a.at !== null ? 'gold' : '') : '<span class="icon none">◆</span>';
const built = r => arr(r.abilities).map(s => /^([a-z]+?)(\d)([ab]?)(?:\*(\d+))?$/.exec(s)).filter(m => m && find(m[1])).map(([, id, rank, fork, at]) => ({id, d: find(id), rank: +rank, fork, at: at === undefined ? null : +at}));
const label = a => a.at !== null ? formOf(a.id) : a.d.name;
export function runsHtml() {
  const l = list; if (!l.length) return '<p style="margin-top:12px">No runs yet. Every run you finish shows up here, with your build and each card you picked.</p>';
  return `<p style="margin-top:6px">Your last ${l.length === 1 ? 'run' : l.length + ' runs'}. Choose one to go over it.</p><div class="runs">${l.map((r, i) => `<button class="run ${r.end === 'won' ? 'won' : ''}" data-run="${i}"><span class="top"><b>${ended(r)}</b><span>${time(n(r.t))}</span></span><small>${HEROES[r.hero].name}, ${r.hard ? 'Hard' : 'Normal'}${r.hyper ? ' with Hyper' : ''}${r.full ? ', rooms' : ''} · level ${n(r.level)} · ${day(r.when)}</small><span class="had">${built(r).map(pic).join('')}</span></button>`).join('')}</div>`;
}
// 'rank:walkpast^2' in words
function card(s, r) {
  const [, type, id, tier] = /^([\w?]+):([\w:]+)(?:\^(\d))?$/.exec(s) || []; if (!type) return esc(s); const [a, side] = id.split(':'), d = find(a), H = HEROES[r.hero], rare = tier > 0 ? ` <small>${TIERS[tier]}</small>` : '';
  if (type === 'augment') return AUG[id] ? `${AUG[id].keys.map(k => sign(k)).join('')} ${esc(AUG[id].name)}` : esc(id); if (type === 'knack') return esc(KNACK[id]?.name || id) + rare; if (type === 'body') return esc(H.body.find(b => b.id === id)?.name || id) + rare;
  if (type === 'wear' || type === 'stow') return `${type === 'wear' ? 'Put on' : 'Kept for later:'} ${esc((NAMED[id] || BASE[id])?.name || id)}`; if (type === 'rest') return 'Rest'; if (type === 'lean') return esc(LEAN[id]?.name || id); if (type === 'both' && d) return `${esc(d.name)}: both sides`; if (type === 'fork' && d) return `${esc(d.name)}: ${esc(d[side]?.name || side)}`; if (!d) return esc(id); return `${{new: 'New: ', swap: 'Swap in ', drop: 'Give up ', ult: 'Unleashed: ', rank: 'Rank up '}[type] || ''}${esc(type === 'ult' ? formOf(a) : d.name)}${rare}`;
}
function took(p, r) {
  const did = String(p.did || ''), all = arr(p.cards); if (did.startsWith('got ')) return ['Chest: ' + did.slice(4).split(' ').map(s => card(s, r)).join(', '), []]; if (did === 'reroll') return ['Rerolled', all]; if (did === 'skip') return ['Skipped', all];
  if (/^(wear|stow):/.test(did)) return [`<b>${card(did, r)}</b>`, []]; if (did.startsWith('banish ')) return ['Banished ' + card(did.slice(7), r), []]; const i = all.indexOf(did); return [`<b>${card(did, r)}</b>`, all.filter((_, j) => j !== i)];
}
// health through the run. The line is stretched to the width there is, so the words around it are HTML
function health(r, forms) {
  const s = arr(r.seconds).filter(x => Array.isArray(x)), T = Math.max(1, n(r.t)); if (s.length < 5) return ''; const X = t => (t / T * 600).toFixed(1), Y = h => (100 - Math.max(0, Math.min(100, n(h)))).toFixed(1), pts = s.map(x => `${X(n(x[0]))} ${Y(x[4])}`), last = n(s[s.length - 1][0]), step = T > 480 ? 180 : 60, ticks = []; for (let t = 0; t <= T - step * .35; t += step) ticks.push(t);
  const low = s.reduce((a, b) => n(b[4]) < n(a[4]) ? b : a);
  return `<h3>Health</h3><p>Lowest: ${n(low[4])}% at ${time(n(low[0]))}.${forms.length ? ` ${star('on')} marks when an ability was Unleashed.` : ''}</p><div class="hpline" data-hp="${s.map(x => n(x[4])).join()}" data-t="${T}" data-from="${n(s[0][0])}"><i class="y" style="top:0">100%</i><i class="y" style="top:50%">50%</i><svg viewBox="0 0 600 100" preserveAspectRatio="none" role="img" aria-label="Health from the start of the run to the end. Lowest ${n(low[4])}% at ${time(n(low[0]))}."><path class="grid" d="M0 0H600M0 50H600M0 100H600"/><path class="area" d="M0 100L0 0L${pts.join('L')}L${X(last)} 100Z"/><path class="line" d="M0 0L${pts.join('L')}"/></svg>${forms.map(a => `<span class="at" style="left:${Math.min(100, a.at / T * 100)}%">${star('on')}</span>`).join('')}<span class="cross" hidden></span><b class="say" hidden></b>${ticks.map(t => `<i class="x" style="left:${t / T * 100}%">${time(t)}</i>`).join('')}</div>`;
}
// kills a minute, a bar for each wave (half a minute), on the same time scale as the health line. A row of `seconds` is written as its second ends, so row 30 belongs to the first bar.
// The run ends inside a second that never got a row: what the total has over the rows goes to the last bar. That bar is as wide as the part of the wave there was
const BAR = 30;
export function killsHtml(r) {
  const T = n(r.t), s = arr(r.seconds).filter(x => Array.isArray(x)); if (T < 60 || !s.length) return ''; const mins = Array(Math.ceil(T / BAR)).fill(0), put = (m, k) => { mins[Math.max(0, Math.min(mins.length - 1, m))] += Math.max(0, k) * 60 / BAR; };
  for (const x of s) put(Math.ceil(n(x[0]) / BAR) - 1, n(x[2])); put(mins.length - 1, n(r.kills) - mins.reduce((a, b) => a + b, 0) * BAR / 60);
  const whole = Math.floor(T / BAR), most = Math.max(...mins), at = mins.indexOf(most), step = [1, 2, 5].flatMap(k => [1, 10, 100, 1e3, 1e4, 1e5].map(z => k * z)).sort((a, b) => a - b).find(v => v * 4 >= most) || most / 4, rows = Math.max(1, Math.ceil(most / step)), top = rows * step, end = i => Math.min(T, (i + 1) * BAR);
  const every = T > 480 ? 180 : 60, ticks = []; for (let t = 0; t <= T - every * .35; t += every) ticks.push(t); const said = mins.map((k, i) => `${time(i * BAR)} to ${time(end(i))}: ${k.toLocaleString('en')}`);
  return `<h3>Kills per minute</h3><p>Each bar is half a minute${r.full ? '' : ', one wave'}. Average: ${Math.round(n(r.kills) / T * 60).toLocaleString('en')} a minute. Most: ${most.toLocaleString('en')}, from ${time(at * BAR)} to ${time(end(at))}.${whole < mins.length ? ` The last bar is only the final ${T - whole * BAR === 1 ? 'second' : T - whole * BAR + ' seconds'}.` : ''}</p><div class="hpline kpm" data-kills="${mins.join()}" data-t="${T}" role="img" aria-label="Kills a minute${r.full ? '' : ' in each wave'}. ${said.join('. ')}.">${Array.from({length: rows + 1}, (_, i) => `<i class="y" style="top:${100 - i / rows * 100}%">${(i * step).toLocaleString('en')}</i><s style="top:${100 - i / rows * 100}%"></s>`).join('')}${mins.map((k, i) => `<u${i < whole ? '' : ' class="part"'} style="left:${i * BAR / T * 100}%;width:${(end(i) - i * BAR) / T * 100}%"><em style="height:${k / top * 100}%"></em></u>`).join('')}<b class="say" hidden></b>${ticks.map(t => `<i class="x" style="left:${t / T * 100}%">${time(t)}</i>`).join('')}</div>`;
}
// called for every pointer that moves over one of the two graphs
export function point(e) {
  const h = e.target.closest?.('.hpline'); document.querySelectorAll('.hpline').forEach(b => { if (b !== h) { b.querySelectorAll('.cross,.say').forEach(x => x.hidden = true); b.querySelector('u.on')?.classList.remove('on'); } }); if (!h) return; const b = h.getBoundingClientRect(), k = Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)); if (h.dataset.kills) return minute(h, b.right - e.clientX < Math.min(14, b.width * 12 / h.dataset.t) ? h.dataset.t : k * h.dataset.t);          // a last bar of a few seconds is too thin to hit, so it borrows up to 12 seconds of the bar before it
   const l = h.dataset.hp.split(','), t = Math.round(k * h.dataset.t), i = Math.max(0, Math.min(l.length - 1, t - h.dataset.from)), c = h.querySelector('.cross'), s = h.querySelector('.say');
  c.hidden = s.hidden = false; c.style.left = k * 100 + '%'; s.textContent = `${time(t)}, ${l[i]}%`; s.style.left = `clamp(0px, calc(${k * 100}% - 45px), calc(100% - 92px))`;
}
function minute(h, t) {
  const l = h.dataset.kills.split(','), T = +h.dataset.t, i = Math.min(l.length - 1, Math.floor(t / BAR)), to = Math.min(T, (i + 1) * BAR), s = h.querySelector('.say'); h.querySelectorAll('u').forEach((u, j) => u.classList.toggle('on', i === j));
  s.hidden = false; s.textContent = `${time(i * BAR)} to ${time(to)}: ${i < Math.floor(T / BAR) ? (+l[i]).toLocaleString('en') + ' a minute' : (l[i] * BAR / 60).toLocaleString('en') + ' kills'}`; s.style.left = `clamp(0px, calc(${(i * BAR + to) / 2 / T * 100}% - 105px), calc(100% - 212px))`;
}
export function runHtml(i) {
  const r = list[i]; if (!r) return runsHtml(); const H = HEROES[r.hero], b = built(r), forms = b.filter(a => a.at !== null), dmg = r.byAbility || {}, sum = Math.max(1, Object.values(dmg).reduce((x, y) => x + n(y), 0)), rows = b.map(a => [a, n(dmg[a.id])]).sort((x, y) => y[1] - x[1]), most = Math.max(1, ...rows.map(x => x[1])), went = r.wentOff || {};
  const powers = r.powers ? (H.attrs || []).filter(a => r.powers[a.id] !== undefined).map(a => `<span>${a.key ? sign(a.key) : ''} ${esc(a.name)} <b>${n(r.powers[a.id])}</b></span>`).join('') : '', knacks = Object.entries(r.knacks || {}).filter(([k]) => KNACK[k]).map(([k, t]) => `${esc(KNACK[k].name)} (${TIERS[t]})`).join(', ');
  return `<div class="nums"><span><b>${time(n(r.t))}</b>survived</span><span><b>${n(r.kills).toLocaleString('en')}</b>down</span><span><b>${n(r.level)}</b>level</span><span class="${forms.length ? 'won' : ''}"><b>${forms.length}</b>Unleashed</span></div><p>${HEROES[r.hero].name}, ${r.hard ? 'Hard' : 'Normal'}${r.hyper ? ' with Hyper' : ''}, ${day(r.when)}</p>${health(r, forms)}${killsHtml(r)}
<h3>Build and damage</h3><div class="built">${rows.map(([a, v]) => `${pic(a)}<div><div class="top"><span><b>${esc(label(a))}</b> ${a.at !== null ? `<small>Unleashed at ${time(a.at)}</small>` : pips(a.rank)}</span><span>${big(v)} <small>${Math.round(v / sum * 100)}%</small></span></div>${a.fork ? `<small>${esc(a.d[a.fork].name)}</small>` : ''}<div class="bar"><i style="width:${v / most * 100}%"></i></div></div>`).join('')}${besides({counter: n(dmg.counter), arts: n(dmg.arts), image: n(dmg.image)}).map(([k, name, v]) => `<span class="icon none">${sign(k)}</span><div><div class="top"><b>${name}</b><span>${big(v)} <small>${Math.round(v / sum * 100)}%</small></span></div><div class="bar"><i style="width:${Math.min(100, v / most * 100)}%"></i></div></div>`).join('')}</div>${powers ? `<div class="powers" style="margin-top:10px">${powers}</div>` : ''}
${arr(r.augments).length ? `<h3>${H.boons}</h3><p>${r.augments.filter(k => AUG[k]).map(k => `<span class="had1">${AUG[k].keys.map(x => sign(x)).join('')} ${esc(AUG[k].name)}${r.tied?.[k] && find(r.tied[k]) ? ` <small>on ${esc(find(r.tied[k]).name)}</small>` : ''}${went[k] ? ` <small>went off ${went[k] === 1 ? 'once' : big(n(went[k])) + ' times'}</small>` : ''}</span>`).join('')}</p>` : ''}${knacks ? `<h3>Knacks</h3><p>${knacks}</p>` : ''}${gearRows(Object.fromEntries(SLOTS.map(s => [s, isGear(r.worn?.[s]) ? r.worn[s] : null])), arr(r.found).filter(isGear), went)}
<h3>Every card you picked</h3><div class="picks">${arr(r.picks).map(p => { const [did, rest] = took(p, r); return `<span class="when">${time(n(p.t))}</span><div>${did}${rest.length ? `<small>Passed on ${rest.map(s => card(s, r)).join(', ')}</small>` : ''}</div>`; }).join('')}</div>`;
}
