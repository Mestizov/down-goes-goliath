// Writes src/ui/symbols.js, the symbol of every ability, from picks.mjs. The pictures come from the npm package @iconify-json/game-icons, which is only data:
// unpack it anywhere and run: node tools/symbols/make.mjs <folder>/icons.json
import fs from 'node:fs'; import {PICKS} from './picks.mjs';
const lib = JSON.parse(fs.readFileSync(process.argv[2])).icons, bare = n => { if (!lib[n]) throw Error('No symbol called ' + n); return lib[n].body.replace(/ fill="currentColor"/g, ''); };
const one = q => Array.isArray(q) ? (([n, size, x, y, turn = 0, flip]) => `<g transform="translate(${Math.round(x)} ${Math.round(y)}) rotate(${turn}) scale(${flip ? -size : size} ${size}) translate(-256 -256)">${bare(n)}</g>`)(q) :
  (q.over ? `<path fill="var(--tile)" d="${q.over}"/>` : '') + (q.d ? `<path fill-rule="evenodd" d="${q.d}"/>` : '');
const draw = p => typeof p === 'string' ? bare(p) : (Array.isArray(p) ? p : [p]).map(one).join('');
fs.writeFileSync(new URL('../../src/ui/symbols.js', import.meta.url), `// The symbol of every ability. Made by tools/symbols/make.mjs: change tools/symbols/picks.mjs, not this file.
// Most are from game-icons.net, under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/), some of them changed. Who drew them: assets/symbols-credits.txt
export const SYMBOL = {\n${Object.entries(PICKS).map(([id, p]) => `  ${id}: ${JSON.stringify(draw(p)).replace(/'/g, "\\'").replace(/\\"/g, '"').replace(/^"|"$/g, "'")}`).join(',\n')}\n};\n`);
