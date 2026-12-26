import fs from 'node:fs';
// A card must not share its style name with another part of the screen: the health bar was once called "body", like the Conditioning card, and pulled the cards out of place.
const css = fs.readFileSync(new URL('../src/ui/style.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), js = fs.readFileSync(new URL('../src/ui/cards.js', import.meta.url), 'utf8');
const rules = [...css.matchAll(/([^{}]+)\{/g)].flatMap(m => m[1].split(',')).map(s => s.trim()), kinds = [...new Set([...js.matchAll(/wrap\(([^,]+),/g)].flatMap(m => m[1].match(/'([a-z]+)'/g) || []).map(s => s.slice(1, -1)))], bad = kinds.filter(k => rules.includes('.' + k));
if (kinds.length < 6) { console.log('found only', kinds); process.exitCode = 1; } else if (bad.length) { console.log('card styles used elsewhere:', bad.join(', ')); process.exitCode = 1; } else console.log(`style ok: ${kinds.length} kinds of card`);
// Every ability has a symbol of its own: no two share one, and none falls back to the mark of its keyword.
const {SYMBOL} = await import('../src/ui/symbols.js'), {BY_ID} = await import('../src/data/abilities.js'), ids = Object.keys(BY_ID), none = ids.filter(id => !SYMBOL[id]), seen = {}, twice = ids.filter(id => SYMBOL[id] && (seen[SYMBOL[id]] ||= id) !== id);
if (none.length || twice.length) { console.log('no symbol of their own:', [...none, ...twice].join(', ') + '. Add them to tools/symbols/picks.mjs'); process.exitCode = 1; } else console.log(`symbols ok: ${ids.length} abilities`);
