import {World} from '../src/sim/world.js'; import {HEROES} from '../src/data/heroes.js'; import {AUG, FIGHT} from '../src/data/augments.js'; import {choiceHtml, buildHtml} from '../src/ui/cards.js';
// Many whole runs of nothing but choices. No card may name a keyword he does not have, unless the card is the one that starts it.
// It reads the finished card, words and all, exactly as the player sees it: level-ups, forks, chests, gifts, rerolls, banishes and the pause list.
const FORMS = {crack: /\b(Crack(s|ed|ing)?|Shatter(s|ed|ing)?)\b/, charge: /\b(Charge[sd]?|Overload(s|ed)?)\b/, launch: /\b(Launch(es|ed)?|Crash(es)?)\b/, tremor: /\b(Tremors?|Quakes?)\b/, pile: /\bPile[sd]?\b/, force: /\b(Force|Bursts?|Guards?)\b/,
  knife: /\b(Knife|Knives)\b/, slash: /\bSlash(es|ed|ing)?\b/, shadow: /\bShadows?\b/, mark: /\bMark(s|ed)?\b/, detonate: /\bDetonat(es?|ed|ing|ions?)\b/,
  veil: /\b(Veil(s|ed)?|Ambush(es|ed)?)\b/, cut: /\bCuts?\b/, devour: /\bDevour(s|ed|ing)?\b/, rush: /\bRush(es|ing)?\b/, image: /\b(Afterimages?|Dash(es)?)\b/};
const who = process.argv[2] || 'talus', H = HEROES[who], KEYS = H.keys, ABILITIES = H.abilities, NAMES = [...ABILITIES.map(a => a.name), ...H.augments.map(a => a.name)].filter(n => KEYS.some(k => FORMS[k].test(n)));          // node test/offers.mjs [talus|nightveil]. A name may hold the word (Razor Knife, Shadow Step): that teaches nothing
const words = h => bare(plain(h)), plain = h => h.replace(/<svg[^>]*?aria-label="([^"]*)"[\s\S]*?<\/svg>/g, ' $1 ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '), bare = t => NAMES.reduce((s, n) => s.replaceAll(n, '').replaceAll(n.replaceAll("'", '&#39;'), ''), t);
let masters = 0, forms = 0, could = 0, runs = 0, bad = 0, cards = 0, starts = 0, short = 0, shown = 0, allAb = 0; const tiers = [0, 0, 0, 0], no = m => { if (bad++ < 12) console.log('  FAIL', m); }, seen = new Set(), took = new Set(), most = {};
for (let seed = 1; seed <= 400; seed++) {
  let fresh = 0, far = 0;          // screens that offered a new ability · abilities he took from outside his build: each may bring a keyword more
  const w = new World({seed, hero: who}), wild = seed % 4 === 0;
  for (let level = 2; level <= 40; level++) {
    w.level = level; w.t = level * 24; const screens = [{kind: 'level', level}]; if (level % 3 === 0) screens.push({kind: 'chest', odds: [3, 10]}); if (level === 25 || level === 36) screens.push({kind: 'augment', gift: true}); let guard = 0;
    while (guard++ < 40) {
      if (!w.choice) { const q = w.pending.shift() || screens.shift(); if (!q) break; w.openChoice(q); if (!w.choice) continue; }
      if (w.choice.kind === 'chest') { const u = w.choice.got.filter(g => g.type === 'ult'); forms += u.length; if (u.length > 1) no('a chest Unleashed two'); if (u[0] && (u[0].ab.rank < 5 || u[0].ab.silent || !w.aug[u[0].ab.with])) no(u[0].id + ' was Unleashed too soon'); if (!u.length && w.ready().some(a => !w.choice.got.some(g => g.ab === a))) no('a chest passed over an ability that was ready'); const t = words(choiceHtml(w, w.choice, false)); for (const k of KEYS) if (!w.keys.has(k) && FORMS[k].test(t)) no('a chest at level ' + level + ' names ' + k); w.choose(0); continue; }
      if (w.rnd() < .1) w.reroll(); if (w.rnd() < .06) w.banish(0);
      const c = w.choice, keys = new Set(w.keys), kinds = c.options.map(o => o.outside ? 'far' : o.type), html = choiceHtml(w, c, false).split('<button class="card ').slice(1).map(s => s.split('</button>')[0]);
      if (html.length !== c.options.length) no('cards missing at level ' + level);
      c.options.forEach((o, i) => {
        cards++; const text = w.augs.reduce((t, id) => t.replaceAll(AUG[id].name, ''), words(html[i]).replaceAll(o.type === 'both' ? o.ab.def.a.name : '\0', '').replaceAll(o.type === 'both' ? o.ab.def.b.name : '\0', '') /* Crack the Whip */), name = o.type + ' ' + o.id + ' at level ' + level + ' with ' + [...keys]; seen.add(o.type === 'augment' ? 'aug ' + o.id : o.id);
        const out = !!o.outside, own = (o.type === 'new' || o.type === 'swap') && o.starts ? o.def.home : o.type === 'fork' || o.type === 'augment' ? o.starts : o.type === 'rank' ? KEYS.find(k => !keys.has(k) && text.includes('New keyword: ' + k[0].toUpperCase() + k.slice(1))) : null; if (own) { starts++; if (!/new keyword/i.test(text)) no(name + ' starts a keyword and does not say so'); if (o.type === 'new' && !out && w.held(new Set([...keys, ...(w.kinds ? o.def.makes : [o.def.home])])) > H.keywords || o.type === 'augment' && w.held(keys) > H.keywords) no(name + ' is a fourth keyword'); }
        if (o.type === 'new' && o.starts) for (const k of o.def.makes) if (!keys.has(k) && k !== own && !text.slice(0, 80).toLowerCase().includes(k)) no(name + ' brings ' + k + ' and does not say so');
        for (const k of KEYS) if (!keys.has(k) && k !== own && !(o.type === 'drop' && (o.ab.def.home === k || o.ab.def.uses.includes(k))) && !(own && (o.type === 'new' || out) && o.def.makes.includes(k)) && FORMS[k].test(text)) no(name + ' names ' + k + ': ' + text.match(FORMS[k])[0]);
        if (o.type === 'new' && w.abilities.length < 3 && !o.def.first) no(name + ' is not a first ability');
        if (o.type === 'body' && w.abilities.length < H.statsFrom) no(name + ': a stat before ' + H.statsFrom + ' abilities');
        if ((o.type === 'new' || o.type === 'rank') && !/class="step/.test(html[i])) no(name + ' does not say how it is Unleashed'); if (/undefined|NaN|\{\w+\}/.test(html[i])) no(name + ' has a hole in its text');
      });
      if (w.deal && c.kind === 'ability') { for (const o of c.options) if (o.type !== 'rest') { if (!(o.tier >= 0 && o.tier < 4)) no(o.id + ' has no rarity'); else tiers[o.tier]++; if (o.type === 'knack' && (w.knack[o.id] || o.knack.key && !keys.has(o.knack.key) || o.knack.tag && !w.abilities.some(a => !a.silent && w.T[a.id][o.knack.tag]))) no(o.id + ' was offered and does nothing'); } shown++; if (kinds.every(k => k !== 'body' && k !== 'knack')) allAb++; }
      for (const o of c.options) if (o.type === 'augment' && !w.works(o.aug) && !w.fits(o.id).length) no(o.id + ' was offered and does nothing');
      for (const o of c.options) if (o.type === 'augment') { if (FIGHT[o.id] && w.aug[FIGHT[o.id]]) no(o.id + ' was offered beside ' + FIGHT[o.id]); if (o.aug.burst && w.aug.holditin) no(o.id + ' was offered and he never Bursts'); if ((o.aug.kind === 'master') !== (c.kind === 'master')) no(o.id + ' turned up on the wrong screen'); }
      if (c.kind === 'master') { masters++; if (w.augs.some(id => AUG[id].kind === 'master')) no('a second Master was offered'); for (const o of c.options) if (w.augs.filter(id => AUG[id].keys[0] === o.aug.keys[0]).length < 4) no(o.id + ' was offered too soon'); }
      for (const a of w.abilities) if (w.path(a).state === 'shut' && w.abilities.length >= 6) no(a.id + ' waits for a keyword that cannot come');
      if (c.kind === 'augment' && c.options.length < 3) short++;
      if (w.held() > H.keywords + (who === 'talus' ? 1 : 0) + far) no('too many keywords at level ' + level + ': ' + [...w.keys] + ' from ' + w.abilities.map(a => a.id + a.rank + (a.fork || '') + (a.ult ? '*' + a.with : '') + (a.silent ? '-' : '')) + ' | ' + w.augs + ' far ' + far);
      if (c.options.some(o => o.type === 'new')) fresh++; let i = w.rnd.int(c.options.length); if (!wild) { const n = c.options.findIndex(o => o.type === 'new'); if (n >= 0) i = n; } const o = c.options[i]; if (o.type === 'new') took.add(o.id); if (o.outside && o.starts) far++; w.choose(i);
    }
    if (w.choice || screens.length) no('stuck at level ' + level); const list = words(buildHtml(w)); for (const k of KEYS) if (!w.keys.has(k) && !w.abilities.some(a => a.silent) && !w.augs.some(id => AUG[id].keys.includes(k)) && FORMS[k].test(list)) no('the pause list at level ' + level + ' names ' + k);
  }
  runs++; could += w.abilities.filter(a => a.ult || !['never', 'shut'].includes(w.path(a).state)).length; if (w.aug.onefist && (w.abilities.filter(a => a.twice).length !== 1 || w.abilities.filter(a => a.silent).length !== 2 || w.abilities.some(a => a.twice && a.silent))) no('One Fist did not double one and silence two');
  if (w.abilities.length < 5 && !(wild && fresh > 15)) no('seed ' + seed + ' ended with ' + w.abilities.length + ' abilities, ' + fresh + ' screens had a new one');          // who picks at random may pass them all by
  most[[...w.keys].length] = (most[[...w.keys].length] || 0) + 1;
}
for (const a of ABILITIES) if (a.id !== H.first && !took.has(a.id)) no(a.id + ' was never offered');
if (short) no(short + ' augment screens with fewer than three cards');
if (who === 'talus') { for (const a of H.augments) if (!seen.has('aug ' + a.id)) no(a.id + ' was never offered'); if (!masters) no('nobody ever got a Master'); }
console.log(bad ? bad + ' failures' : `offers ok: ${who}, ${cards} cards read, none names a keyword the run lacks; ${starts} start one; picking at random, ${(could / runs).toFixed(1)} abilities a run could be Unleashed and ${(forms / runs).toFixed(1)} were;${masters ? ` a Master in ${masters} of ${runs} runs;` : ''} keywords at the end: ${Object.entries(most).map(([k, n]) => k + ' in ' + n + ' runs').join(', ')}`); if (bad) process.exitCode = 1;
if (H.deal) {          // the rarities come up as they should: each one less often than the one before, and all of them
  const n = tiers.reduce((a, b) => a + b, 0), share = tiers.map(x => Math.round(100 * x / n)); if (!(tiers[0] > tiers[1] && tiers[1] > tiers[2] && tiers[2] > tiers[3] && share[3] >= 2 && share[3] <= 15)) { console.log('  FAIL rarities:', share.join(', ')); process.exitCode = 1; }
  for (const k of H.knacks) if (!seen.has(k.id)) { console.log('  FAIL', k.id, 'was never offered'); process.exitCode = 1; }
  console.log(`rarities ok: ${share.join('%, ')}%; ${Math.round(100 * allAb / shown)}% of level-ups hold only ability cards`);
}
