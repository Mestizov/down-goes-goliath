// Card texts underline what changes a rule, with *stars* (words.js, mark). At most one phrase a text, never plain numbers, and no star ever reaches the screen.
import {ABILITIES} from '../src/data/abilities.js';
import {AUGMENTS} from '../src/data/augments.js';
import {ULT} from '../src/data/unleashed.js';
import {mark, told} from '../src/ui/words.js';
const texts = [...AUGMENTS.map(a => a.text), ...Object.values(ULT).map(u => u.text), ...ABILITIES.flatMap(a => [a.text, a.r2?.[0], a.r4?.[0], a.r5?.[0], ...[a.a, a.b].flatMap(f => f ? [f.text, ...Object.values(f.ranks || {})] : [])])].filter(Boolean);
const bad = texts.filter(t => ![0, 2].includes(t.split('*').length - 1) || /\*[+\d%\s]*(more |extra )?damage\*/.test(t) || mark(t).includes('*')), n = texts.filter(t => mark(t).includes('<u>')).length;
for (const a of ABILITIES) if (told(a, a.base || {}, null, true).includes('*')) bad.push(a.id);
if (bad.length || n < 150) { console.log('underline:', n, bad); process.exitCode = 1; } else console.log(`underline ok: ${n} of ${texts.length} texts underline one thing`);
