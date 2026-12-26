// Run this before every upload: node tools/stamp.mjs
// It lists every file the game loads, with a short print of what is in it, in sw.js. If anything changed, the version number goes up by one.
import fs from 'node:fs'; import path from 'node:path'; import {createHash} from 'node:crypto'; import {fileURLToPath} from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), at = f => path.join(root, f), files = ['index.html', 'manifest.webmanifest'];
const walk = d => { for (const e of fs.readdirSync(at(d), {withFileTypes: true})) { const f = d + '/' + e.name; if (e.isDirectory()) walk(f); else if (!/-(rig|hand(-[abc])?)\./.test(e.name) && /\.(js|css|webp|png|json|bin|flac|woff2)$/.test(e.name)) files.push(f); } }; walk('src'); walk('assets');
// text is measured without its line ends, because git may change those
const print = f => { let b = fs.readFileSync(at(f)); if (/\.(js|css|json|html|webmanifest)$/.test(f)) b = Buffer.from(b.toString('utf8').replace(/\r\n/g, '\n')); return createHash('sha256').update(b).digest('hex').slice(0, 10); };
const sw = fs.readFileSync(at('sw.js'), 'utf8'), was = +/const VERSION = (\d+)/.exec(sw)[1], old = /const FILES = (.*);/.exec(sw)[1], ver = 'version.json';
const list = Object.fromEntries(files.sort().map(f => [f, print(f)])), before = {...JSON.parse(old)}; delete before[ver];
if (JSON.stringify(before) === JSON.stringify(list) && fs.existsSync(at(ver))) console.log('Nothing changed. Still version ' + was + '.');
else { const v = was + 1; fs.writeFileSync(at(ver), JSON.stringify({version: v, date: new Date().toISOString().slice(0, 10)}) + '\n'); list[ver] = print(ver);
  fs.writeFileSync(at('sw.js'), sw.replace(/const VERSION = \d+/, 'const VERSION = ' + v).replace(/const FILES = .*;/, () => 'const FILES = ' + JSON.stringify(list) + ';')); console.log(`Version ${v}: ${Object.keys(list).length} files, ${Object.keys(list).filter(f => before[f] !== list[f]).length} of them new or changed.`); }
