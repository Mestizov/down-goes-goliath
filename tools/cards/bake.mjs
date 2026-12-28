// Bakes the pictures over the cards into assets/cards: node tools/cards/bake.mjs [names]. Needs the game's server (node server.mjs) and Playwright
import fs from 'node:fs'; import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright'), out = new URL('../../assets/cards/', import.meta.url), b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://127.0.0.1:4318/tools/cards/bake.html'); await p.waitForFunction(() => window.names); fs.mkdirSync(out, {recursive: true}); const want = process.argv.slice(2);
for (const n of (await p.evaluate(() => names)).filter(n => !want.length || want.includes(n))) { const u = await p.evaluate(n => bake(n, .82), n), f = Buffer.from(u.split(',')[1], 'base64'); fs.writeFileSync(new URL(n + '.webp', out), f); console.log(n, Math.round(f.length / 1024) + ' KB'); }
await b.close();
