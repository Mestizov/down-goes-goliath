import {KW, KEYS, TYPES, TAGS, RESONANCE} from '../data/keywords.js';
import {BY_ID} from '../data/abilities.js';
import {HEROES} from '../data/heroes.js';
// Turning rules into card text: live numbers filled in, keywords marked, keyword signs drawn.
const FORMS = {crack: 'Cracks|Cracked|Cracking|Crack|Shatters|Shattered|Shattering|Shatter', charge: 'Charges|Charged|Charge|Overloads|Overloaded|Overload', launch: 'Launches|Launched|Launch|Crashes|Crash', tremor: 'Tremors|Tremor|Quakes|Quake', pile: 'Piles|Piled|Pile(?! Driver)|Crushes|Crush', force: 'Force|Bursts|Burst|Guards|Guard',
  knife: 'Knives|Knife', slash: 'Slashes|Slashed|Slashing|Slash', shadow: 'Shadows|Shadow', mark: 'Marks|Marked|Mark', detonate: 'Detonates|Detonated|Detonating|Detonations|Detonation|Detonate', veil: 'Veiled|Veils|Veil|Ambushes|Ambushed|Ambush',
  cut: 'Cuts|Cut', devour: 'Devouring|Devoured|Devours|Devour|Counters|Counter', rush: 'Rushing|Rushes|Rush', image: 'Afterimages|Afterimage|Dashes|Dash'};
// Each character has words of their own, so only the words of the one on screen are coloured. speak() says who that is; every screen calls it first.
const WHO = {}, RES = {}; for (const k of KEYS) for (const f of FORMS[k].split('|')) WHO[f.replace('(?! Driver)', '')] = k; for (const h of Object.values(HEROES)) RES[h.id] = new RegExp('\\b(' + h.keys.map(k => FORMS[k]).join('|') + ')\\b', 'g');
let RE = RES.talus; export const speak = id => { RE = RES[id] || RE; };
export const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
// *stars* in a text underline what changes a rule: at most one phrase a card, never plain numbers
export const mark = s => esc(s).replace(RE, m => `<b class="k ${WHO[m]}">${m}</b>`).replace(/\*([^*]+)\*/g, '<u>$1</u>');
// the same text without the stars, for places that show it bare
export const plain = s => s.replaceAll('*', '');
const num = v => typeof v !== 'number' ? v : Math.abs(v) >= 20 ? Math.round(v) : +v.toFixed(1);
export const fill = (s, o) => mark(s.replace(/\{(\w+)\}/g, (m, k) => k in o ? num(o[k]) : m));
// a text with the "with Launch" clauses that are awake: those whose keyword he has. `all` names every one of them, for the move list.
export const told = (d, s, keys, all) => fill(d.text, s) + Object.entries(d.also || {}).filter(([k]) => all || keys.has(k)).map(([k, t]) => all ? ` <i>With ${KW[k].name}: ${fill(t, s)}</i>` : ` <u>${fill(t, s)}</u>`).join('');
export const SIGN = { // one simple mark for each keyword
  crack: 'M13 2 7 11l5 2-4 9 10-12-5-2 4-6z', charge: 'M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 2-2 2-5 1-9z', launch: 'M12 2l8 9h-5v4H9v-4H4zM8 17h8v2H8zM9.500 20.500h5v1.500h-5z', tremor: 'M1 13l4-7 4 10 3-14 3 18 4-11 2 4h2v2h-3.500L19 13l-4.500 11-2.700-14L9.500 21 5 10l-2.500 5H1z', pile: 'M8 3h8v5H8zM3 9.500h8.500v5.500H3zM12.500 9.500H21v5.500h-8.500zM1 16.500h7v5H1zM9 16.500h6.500v5H9zM16.500 16.500H23v5h-6.500z', force: 'M12 1l11 11-11 11L1 12zm0 6l-5 5 5 5 5-5z',
  knife: 'M22 2L9.500 9.500 7 17l7.500-2.500zM6 15.500l2.500 2.500-5.500 4-1.500-1.500z', slash: 'M3 21C4 11 11 4 22 2 15 7 12 10 11 14c-2 1-5 3-8 7z', shadow: 'M7.500 1l2.500 5h4l2.500-5 .8 8.500 4.700 12.500-4-2-2.500 3-3.500-3-3.500 3-2.500-3-4 2L6.700 9.500zM9 9l2 1.600L8.800 11zm6 0l-2 1.600 2.200.4z', mark: 'M1.500 5.500L10.800 11.500 8.800 16.800 4.300 14.200ZM22.500 5.500L13.200 11.500 15.200 16.800 19.700 14.200Z', detonate: 'M12 0l2 7 6-4-3.500 6.500L24 12l-7.500 2.500L20 21l-6-4-2 7-2-7-6 4 3.500-6.500L0 12l7.500-2.500L4 3l6 4z', veil: 'M1 9.5C6 16 18 16 23 9.5L21.500 14.500 23.500 17 21.500 18.500 19.500 15.800 17 16.900 17.800 20 15.400 20.600 14.600 17.500H9.400L8.600 20.600 6.200 20 7 16.900 4.500 15.800 2.500 18.500.5 17 2.500 14.500zM4 7C8 3 16 3 20 7l-1.600 1.200C15 5.500 9 5.500 5.600 8.200z',
  cut: 'M23 1L8 15.500l-2-1.200-1.600 1.600 1.800 2L2 21.500 2.500 22l4-3.800 2 1.800 1.600-1.600L9 16.500 23.500 1.800z', devour: 'M1 3h22v7l-3.500-4-3 7-3-7H12h-1.500l-3 7-3-7L1 10zM1 21h22v-6l-3.500 3-2-4-2.500 4h-6l-2.500-4-2 4L1 15z', rush: 'M2 4l9 8-9 8V15l3.500-3L2 9zM12 4l10 8-10 8v-5l4-3-4-3z',
  image: 'M14 1h8l-5 22H9zM7.500 4.500h4L7.600 21h-4zM2.800 8.500h2.200L2.200 19.500H0z'};
export const sign = (k, cls = '') => `<svg class="sign ${k} ${cls}" viewBox="0 0 24 24" role="img" aria-label="${KW[k].name}"><path d="${SIGN[k]}"/></svg>`;
// the mark of the Unleashed. Gold and this star mean nothing else anywhere in the game
export const star = (cls = '') => `<svg class="star ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0l2.700 7.200L21.500 4.500l-3.300 6.600L24 14.500l-7 1.200 1.200 7.300L12 19l-6.200 4 1.200-7.300-7-1.200 5.800-3.400L2.500 4.500l6.800 2.700z"/></svg>`;
export const nameOf = a => a.ult ? a.def.ult.name : a.def.name;
export const chip = k => `<span class="chip ${k}">${sign(k)}${KW[k].name}</span>`;
// one sheet of icons for each character: Talus's is 6 by 5, Nightveil's 5 by 6, Oathless's 5 by 4
const AT = {}, COLS = {talus: [6, 5], nightveil: [5, 6], oathless: [5, 4]}; for (const h of Object.values(HEROES)) h.abilities.forEach((a, i) => AT[a.id] = [i, h.id]);
export const icon = (id, cls = '') => { const [i, who] = AT[id], [c, r] = COLS[who]; if (i >= c * r) return `<span data-ab="${id}" class="icon ${cls}" style="background-image:none;display:grid;place-items:center;font-size:60%">${sign(BY_ID[id].home)}</span>`; /* no picture yet: the mark of its keyword */ return `<span data-ab="${id}" class="icon ${who === 'talus' ? '' : who} ${cls}" style="background-position:${i % c * 100 / (c - 1)}% ${Math.floor(i / c) * 100 / (r - 1)}%"></span>`; };
export const pips = (n, next, max = 5) => `<span class="pips" aria-label="Rank ${n} of ${max}">${Array.from({length: max}, (_, i) => `<i class="${i < n ? 'on' : i < (next || 0) ? 'new' : ''}"></i>`).join('')}</span>`;
export const typeName = d => TYPES[d.type];
// the tags of an attack, in words: 'Melee, Cleave, Physical'. `t` is a list of them, or the set the fight uses
export const tagNames = t => Object.keys(TAGS).filter(k => Array.isArray(t) ? t.includes(k) : t[k] === true).map(k => TAGS[k].name).join(', ');
export const forkKeys = (f, keys) => [...(f.makes || []), ...(f.uses || []), ...Object.keys(f.also || {}).filter(k => keys?.has(k))];
export const keysOf = (d, fork, keys) => [...new Set([d.home, ...forkKeys(d, keys), ...(fork ? forkKeys(d[fork], keys) : [])])];
export const time = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
export const big = v => v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : v >= 1e4 ? Math.round(v / 1e3) + 'k' : Math.round(v).toLocaleString('en');
export {KW, KEYS, RESONANCE};
