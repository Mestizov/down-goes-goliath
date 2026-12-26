import {World} from '../src/sim/world.js'; import {HEROES} from '../src/data/heroes.js'; import {BY_ID} from '../src/data/abilities.js'; import {AUG} from '../src/data/augments.js'; import {attrStats, PER} from '../src/data/attrs.js';
// The shared rules of powers (data/attrs.js, sim/attrs.js), tried on a fighter made up for it: Oathless with two powers
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } }, near = (a, b, m) => ok(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), `${m}: ${a}, not ${b}`);
const H = HEROES.oathless, first = BY_ID[H.first]; delete H.attrs; H.body = H.body.filter(b => !b.attr); for (const a of H.abilities) for (const d of [a, a.a, a.b, a.ult]) if (d) delete d.scale; const was = new World({seed: 5, hero: 'oathless'}).abilities[0].s.dmg; let half = 1;
H.attrs = [{id: 'x', name: 'X power', key: 'cut', text: '', base: 0, step: 10, live: (w, n) => n * half}, {id: 'y', name: 'Y power', key: 'rush', text: '', base: 25, step: 10}]; H.body = [...H.body, ...attrStats(H.attrs)];
const fresh = () => new World({seed: 5, hero: 'oathless'}); let w = fresh(), a = w.abilities[0];
near(a.s.dmg, was, 'an ability without a scale is left alone'); ok(!w.stats().some(b => b.attr), 'no stat card for a power nothing grows from');
first.scale = {x: 1}; w = fresh(); a = w.abilities[0]; near(a.s.dmg, was, 'no points, no growth'); ok(w.stats().some(b => b.id === 'x') && !w.stats().some(b => b.id === 'y'), 'stat cards only for what something grows from');
w.body.x = 5; w.recount(); near(a.s.dmg, was * (1 + 50 / PER), 'five cards of ten'); near(w.dmgAt(a, 1).dmg, a.s.dmg, 'the card says what it deals'); near(w.dmgAt(a, 1, {more: {x: 25}}).dmg, was * (1 + 75 / PER), 'and what a card would add');
const s = a.s, spare = w.dmgAt(a, 5); half = .5; for (let i = 0; i < 20; i++) w.stepAttrs(1 / 60); ok(a.s === s, 'a change on the move rewrites the numbers in place'); near(a.s.dmg, was * (1 + 25 / PER), 'only half counts'); near(w.dmgAt(a, 1).dmg, was * (1 + 50 / PER), 'cards count all of it'); half = 1; ok(spare.share.x > w.dmgAt(a, 1).share.x, 'a rank raises the share too');
first.scale = {best: .5}; w.recount(); near(a.s.dmg, was * (1 + .5 * 50 / PER), 'the highest one');
first.scale = {x: 1}; first.b.scale = {y: 2}; a.fork = 'b'; w.recount(); near(w.growth(a.scale), 1 + 2 * 25 / PER, 'the side he chose takes its place'); a.fork = null; delete first.b.scale;
const id = H.augments[0].id; AUG[id].attr = {x: 20, y: -100}; AUG[id].turn = {from: 'x', to: 'y', share: .5}; w.takeAugment(id); near(w.have.x, 70, 'a trade gives'); near(w.have.y, 25 - 100 + 35 > 0 ? 1 : 0, 'and takes, never below nothing');
console.log(bad ? `powers: ${bad} FAILED` : 'powers ok'); process.exit(bad ? 1 : 0);
