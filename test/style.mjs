import fs from 'node:fs';
// A card must not share its style name with another part of the screen: the health bar was once called "body", like the Conditioning card, and pulled the cards out of place.
const css = fs.readFileSync(new URL('../src/ui/style.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), js = ['cards', 'ruecards'].map(f => fs.readFileSync(new URL(`../src/ui/${f}.js`, import.meta.url), 'utf8')).join('');
const rules = [...css.matchAll(/([^{}]+)\{/g)].flatMap(m => m[1].split(',')).map(s => s.trim()), kinds = [...new Set([...js.matchAll(/wrap\(([^,]+),/g)].flatMap(m => m[1].match(/'([a-z]+)'/g) || []).map(s => s.slice(1, -1)))], bad = kinds.filter(k => rules.includes('.' + k));
if (kinds.length < 6) { console.log('found only', kinds); process.exitCode = 1; } else if (bad.length) { console.log('card styles used elsewhere:', bad.join(', ')); process.exitCode = 1; } else console.log(`style ok: ${kinds.length} kinds of card`);
