// Never reuse an effect (Christan): every ability has a look of its own in src/view/looks.js, and no two share a stroke, a rim or a giant thing
import {readFileSync} from 'fs';
import {HEROES} from '../src/data/heroes.js';
import {LOOK} from '../src/view/looks.js';
import {THINGS, makeThing} from '../src/view/things.js';
let bad = 0; const ok = (name, list) => { if (list.length) { bad++; console.log('  FAIL ' + name + ': ' + list.join(', ')); } };
const ids = Object.values(HEROES).flatMap(H => H.abilities.map(a => a.id)), twice = f => { const seen = {}; for (const id of ids) if (LOOK[id]) (seen[f(LOOK[id], id)] ||= []).push(id); return Object.values(seen).filter(l => l.length > 1).map(l => l.join(' = ')); };
ok('An ability has no look', ids.filter(id => !LOOK[id])); ok('A look belongs to no ability', Object.keys(LOOK).filter(id => !ids.includes(id)));
ok('Two abilities share a stroke', twice(l => l.st.join())); ok('Two abilities share a rim', twice(l => l.rim.join()));
for (const H of Object.values(HEROES)) for (const k of ['st', 'rim']) { const seen = {}; for (const a of H.abilities) if (LOOK[a.id]) (seen[LOOK[a.id][k][0]] ||= []).push(a.id); ok('Two abilities of one fighter are drawn by the same hand (' + k + ')', Object.values(seen).filter(l => l.length > 1).map(l => l.join(' = '))); }
// a thing is named in one place only, whether in looks.js or, for what lasts, in lasting.js
const code = readFileSync(new URL('../src/view/looks.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/view/lasting.js', import.meta.url), 'utf8'); ok('A thing is used more than once, or never', THINGS.filter(t => code.split("'" + t + "'").length !== 2));
ok('A thing has a broken corner', THINGS.filter(t => makeThing(t).verts.some(v => !v.p.every(Number.isFinite))));
console.log(bad ? bad + ' failures' : 'looks: ' + ids.length + ' abilities, ' + THINGS.length + ' things, nothing shared'); process.exit(bad ? 1 : 0);
