import {SLOTS, SLOT, RARITY, NAMED, BASE, LOOT, nameOfGear, linesOf} from '../data/gear.js';
import {esc, big} from './words.js';
// Gear on the screens: the pictures, the choice when he walks over a piece, the Gear screen on the title, and the lists on the pause and end screens.
// The nine pictures, 48 by 48. `f` is filled with the colour of its tier, `d` is a darker part, `l` a line
const f = d => `<path class="f" d="${d}"/>`, d = p => `<path class="d" d="${p}"/>`, l = p => `<path class="l" d="${p}"/>`;
const PIC = {
  coat: f('M16 5l8 5 8-5 9 6 4 17-7 2-3-7 2 21H11l2-21-3 7-7-2 4-17z') + d('M16 5l8 5v34h-4l1-28zM32 5l-8 5 4 6z') + l('M24 10v34M28 22h4M28 29h4'),
  mail: f('M14 6q10 7 20 0l10 7-3 13-7-2v20H14V24l-7 2L4 13z') + l('M14 19q3 4 6 0t7 0 7 0M14 26q3 4 6 0t7 0 7 0M14 33q3 4 6 0t7 0 7 0') + d('M14 38h20v6H14z'),
  plate: f('M12 9l8-3q4 5 8 0l8 3 3 13-3 19-12 4-12-4-3-19z') + d('M24 14l9-3 3 11-3 17-9 3z') + l('M12 24q12 6 24 0M14 34q10 5 20 0') + f('M3 13q3-7 9-6l-1 11-7 3zM45 13q-3-7-9-6l1 11 7 3z'),
  charm: l('M8 3q4 16 16 17Q36 19 40 3') + f('M24 18l3 2 4-1 2 3 4 1v4l3 3-2 3 1 4-4 2-1 4-4-1-3 3-3-2-3 2-3-3-4 1-1-4-4-2 1-4-2-3 3-3v-4l4-1 2-3 4 1z') + d('M24 25a7 7 0 1 0 .1 0z'),
  talisman: l('M8 3l16 14L40 3') + f('M24 15l11 6v14l-11 7-11-7V21z') + d('M24 22l6 3v8l-6 4z') + l('M24 22l-6 3v8l6 4 6-4v-8z'),
  idol: l('M9 3l15 10L39 3') + f('M24 11q7 0 7 7 0 4-3 6l9 5-4 5-4-2 3 13h-6l-2-8-2 8h-6l3-13-4 2-4-5 9-5q-3-2-3-6 0-7 7-7z') + d('M19 29h10v5H19z') + l('M21 17v2M27 17v2'),
  band: f('M24 6a18 18 0 1 0 .1 0zM24 16a8 8 0 1 1-.1 0z') + d('M24 6a18 18 0 0 1 0 36v-10a8 8 0 0 0 0-16z') + l('M11 20q3-7 9-9'),
  signet: f('M24 18a13 13 0 1 0 .1 0zM24 24a7 7 0 1 1-.1 0z') + d('M11 4h26l3 13H8z') + l('M18 10h12M24 7v7'),
  loop: l('M6 30q4-16 18-8t18-6M6 18q4 16 18 8t18 6') + f('M24 9q7 0 7 6 0 4-4 6 6 2 6 9 0 9-9 9t-9-9q0-7 6-9-4-2-4-6 0-6 7-6zM24 14q-2 0-2 2t2 2 2-2-2-2zM24 26q-4 0-4 4t4 4 4-4-4-4z')
};
export const gearPic = it => `<svg class="gpic gear${it.rar}" viewBox="0 0 48 48" aria-hidden="true">${PIC[it.base]}</svg>`;
const text = it => `${linesOf(it).map(s => `<em>${esc(s)}</em>`).join('')}${it.named ? `<p>${esc(NAMED[it.named].text)}</p>` : ''}`, tier = it => `<span>${RARITY[it.rar].name}</span><span>${SLOT[it.slot]}</span>`;

// ── he walked over a piece
export function gearChoice(w, c) {
  const it = c.item, on = w.worn[it.slot], card = (i, it, foot) => `<button class="card gear ${it ? 'gear' + it.rar : 'none'}" data-i="${i}"><div class="tag">${it ? tier(it) : `<span>${SLOT[c.item.slot]}</span>`}</div><div class="pic">${it ? gearPic(it) : ''}<span class="key">${i + 1}</span></div><h3>${it ? esc(nameOfGear(it)) : 'Nothing'}</h3><div class="txt">${it ? text(it) : `You wear no ${SLOT[c.item.slot].toLowerCase()}.`}</div><div class="foot"><b>${foot}</b></div><i class="trim"></i></button>`;
  return `<div class="dim"><div class="head on-dark"><h2>You found gear</h2><p>It is yours to keep, even if you lose this run. What you don't wear waits under Gear on the title screen.</p></div><div class="cards">${card(0, it, on ? 'Wear this instead' : 'Wear it')}${card(1, on, on ? 'Keep wearing this' : 'Wear nothing here')}</div></div>`;
}

// ── lists
const row = (it, n = 1, tag = 'div', more = '', went = 0) => `<${tag} class="piece gear${it.rar}" ${more}>${gearPic(it)}<span><b>${esc(nameOfGear(it))}${n > 1 ? ` ×${n}` : ''}</b> <small>${RARITY[it.rar].name} ${SLOT[it.slot].toLowerCase()}</small><span class="txt">${text(it)}${went ? `<p>Went off ${went === 1 ? 'once' : big(went) + ' times'} this run.</p>` : ''}</span></span></${tag}>`;
// for the pause and end screens, and for a run gone over later. worn: {chest, amulet, ring}, fired: how often each rule went off
export const gearRows = (worn, found = [], fired = {}) => { const l = SLOTS.map(s => worn?.[s]).filter(Boolean); return (l.length ? `<h3>Gear worn</h3><div class="pieces">${l.map(it => row(it, 1, 'div', '', fired[it.named] || 0)).join('')}</div>` : '') + (found.length ? `<h3>Gear found this run</h3><p>All of it is yours to keep.</p><div class="pieces">${found.map(it => row(it)).join('')}</div>` : ''); };
const and = l => l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1], same = it => it.named || it.base + it.rar + JSON.stringify(it.mods);
export function gearScreen(items, worn) {
  const wears = new Set(SLOTS.map(s => worn[s]?.id).filter(Boolean)), can = RARITY.filter((_, i) => LOOT.odds[i] > 0).map(r => r.name);
  const slot = s => { const it = worn[s]; return `<h3>${SLOT[s]}</h3><div class="pieces">${it ? row(it, 1, 'button', `data-off="${s}" aria-pressed="true"`) : '<p class="piece none">Nothing worn</p>'}</div>`; };
  const shelf = s => { const by = new Map(); for (const it of items) if (it.slot === s && !wears.has(it.id)) { const k = same(it), g = by.get(k); if (g) g.n++; else by.set(k, {it, n: 1}); } const l = [...by.values()].sort((a, b) => b.it.rar - a.it.rar || nameOfGear(a.it).localeCompare(nameOfGear(b.it))); return l.length ? `<h3>${SLOT[s]}</h3><div class="pieces">${l.map(({it, n}) => row(it, n, 'button', `data-on="${esc(it.id)}"`)).join('')}</div>` : ''; };
  const rest = SLOTS.map(shelf).join('');
  return `<p style="margin-top:6px">Every fighter shares this gear. You keep every piece you find, even when you lose the run.</p><h2 class="sub">You wear</h2><div class="three">${SLOTS.map(s => `<div>${slot(s)}</div>`).join('')}</div><h2 class="sub">You found</h2>${rest ? `<p>Tap a piece to wear it. Tap one you wear to take it off.</p>${rest}` : `<p>${wears.size ? 'You wear everything you have found. Tap a piece above to take it off.' : 'Nothing yet.'}</p>`}
<h2 class="sub">Where it comes from</h2><p>Reaver Lord, Master Hound, Warlord and The Blue Bloom always drop a piece of gear. Every other boss has a ${Math.round(LOOT.other * 100)}% chance to. Walk over a piece to take it. Beating Goliath brings you one more, Rare or better, and every piece still on the ground.</p><p>This map can drop ${and(can)}.</p>`;
}
