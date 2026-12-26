import {World} from '../sim/world.js';
import {startLog} from '../sim/log.js';
import {BY_ID} from '../data/abilities.js';
import {HEROES, HERO_IDS} from '../data/heroes.js';
import {Scene} from '../view/scene.js';
import {Scene3D} from '../view/scene3d.js';
import {Hud} from './hud.js';
import {choiceHtml, listHtml, buildHtml} from './cards.js';
import {ULT, WAKES} from '../data/unleashed.js';
import {time, star, KW} from './words.js';
import * as audio from './audio.js';
import * as phone from './phone.js';
import {installTips} from './tip.js';
// The shell: screens, input, the clock. The fight is in src/sim, the drawing in src/view.
const $ = s => document.querySelector(s), screen = $('#screen'), game = $('#game'), say = t => $('#say').textContent = t, Q = new URLSearchParams(location.search), STEP = 1 / 60;
const load = (k, d) => { try { return {...d, ...JSON.parse(localStorage.getItem(k) || '{}')}; } catch { return {...d}; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const set = load('talus.settings', {view: '3d', sharp: 'auto', shake: 1, flash: 1, nums: true, sound: .7, music: .35, hard: false, hero: 'talus'}), NONE = {time: 0, kills: 0, level: 0, wins: 0, hard: 0, fast: 0, forms: 0}, records = Object.fromEntries(HERO_IDS.map(id => [id, load(id + '.best', NONE)])), seen = load('talus.forms', {}), found = () => new Set(Object.keys(seen).filter(id => ULT[id]));
if (Q.has('view')) set.view = Q.get('view'); if (Q.has('hero')) set.hero = Q.get('hero'); if (!HEROES[set.hero]) set.hero = 'talus';
const views = {}, canvases = {'3d': $('#c3'), '2d': $('#c2')}; let scene, w, state = 'title', mode = '', back = null, banishing = false, sel = 0, openAt = 0, shown = null, q = 1, hud, tab = 'keys', ended = 0;

// The graphics card can drop a page's picture (sleep, a driver reset). Pause, then build that view again when it comes back.
for (const [n, c] of Object.entries(canvases)) { c.addEventListener('webglcontextlost', e => { e.preventDefault(); views[n]?.then(v => { v.dead = true; }, () => {}); if (n === set.view && state === 'play' && !mode) pause(); }); c.addEventListener('webglcontextrestored', () => { delete views[n]; if (n === set.view) useView(n); }); }

// ── the two views. Either can draw the same fight, so switching works in the middle of one.
async function useView(name) {
  if (!views[name]) { const c = canvases[name]; views[name] = (async () => { await Promise.all(['italic 900 40px Archivo', '900 40px Archivo'].map(f => document.fonts.load(f))).catch(() => {}); /* the numbers in the fight are drawn with them */ const v = new (name === '3d' ? Scene3D : Scene)(c); if (name === '3d') v.aa = set.sharp === 'full'; await v.load('assets/'); return v; })(); }
  const old = scene; let next; try { next = await views[name]; if (w) await next.wear?.(w.hero); } catch (e) { delete views[name]; if (name === '3d' && views['2d'] === undefined) { set.view = '2d'; return useView('2d'); }
    if (!scene) throw e; console.warn(e); if (set.view === name) { set.view = canvases['3d'].hidden ? '2d' : '3d'; apply(); hud.toast('That view did not load'); if (mode === 'settings') settings(back); else if (state === 'title' && !mode) title(); } return; }
  if (set.view !== name) return; if (old && old !== next) { old.fxs.sound.length = 0; } scene = next; scene.wear?.(w ? w.hero : set.hero)?.catch?.(() => {}); canvases['3d'].hidden = name !== '3d'; canvases['2d'].hidden = name !== '2d'; apply(); fit(); if (w && old !== next) scene.reset();
}
function apply() { if (scene) Object.assign(scene.fxs.set, {shake: set.shake, flash: set.flash, nums: set.nums}); audio.volume({sound: set.sound, music: set.music}); save('talus.settings', set); }
function fit() { if (!scene) return; const r = Math.min(devicePixelRatio || 1, set.sharp === 'full' ? 2 : 1.25); scene.quality = 1; const h = innerHeight * r, cap = set.sharp === 'full' ? 1440 : set.sharp === 'low' ? 540 : 900, k = Math.min(1, cap / h) * (set.sharp === 'auto' ? q : 1); scene.lean = set.sharp === 'low' || set.sharp === 'auto' && q < .75; scene.resize(innerWidth * r * k, h * k); }
// When frames run long, draw fewer pixels; when there is room again, take one step back up. It remembers a size that was too much.
// If fewer pixels change nothing, the screen itself is the slow part (a phone saving its battery), so it gets its pixels back.
const pace = {n: 0, sum: 0, good: 0, top: 1, ms: 16, was: null, slow: 21.5};
function governor(ms) { pace.ms += (ms - pace.ms) * .05; if (set.sharp !== 'auto' || ms > 200) return; pace.sum += ms; if (++pace.n < 45) return; const m = pace.sum / pace.n; pace.n = pace.sum = 0; if (pace.was && q <= pace.was.q - .19) { const s = pace.was; pace.was = null; if (m > s.m * .93) { q = s.q; pace.slow = m * 1.25; pace.top = 1; fit(); return; } } if (m > pace.slow && q > .5) { pace.was ||= {q, m}; pace.top = q - .1; q = Math.max(.5, q - .1); pace.good = 0; fit(); } else if (m < 17.6 && q < Math.min(1, pace.top) - .01 && ++pace.good > 8) { q = Math.min(1, q + .1); pace.good = 0; fit(); } else if (m > 18) pace.good = 0; }

// ── input: keys, a finger or mouse held down, or a gamepad. He only ever needs a direction.
const down = new Set(), DIRS = {KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0]}; let drag = null, padWas = 0;
function steer() {
  let x = 0, y = 0; for (const k of down) if (DIRS[k]) { x += DIRS[k][0]; y += DIRS[k][1]; } if (!x && !y && drag) { const dx = drag.x - drag.x0, dy = drag.y - drag.y0, l = Math.hypot(dx, dy); if (l > 8) { const m = Math.min(1, l / 44); x = dx / l * m; y = dy / l * m; } }
  const g = navigator.getGamepads?.().find?.(Boolean); if (g && !x && !y) { const [a, b] = g.axes; if (Math.hypot(a, b) > .22) { x = a; y = b; } } return [x, y];
}
function pad() { const g = navigator.getGamepads?.().find?.(Boolean); if (!g) return; const b = i => g.buttons[i]?.pressed, bits = (b(0) ? 1 : 0) | (b(14) || g.axes[0] < -.6 ? 2 : 0) | (b(15) || g.axes[0] > .6 ? 4 : 0) | (b(9) ? 8 : 0) | (b(3) ? 16 : 0) | (b(2) ? 32 : 0) | (b(1) ? 64 : 0) | (b(4) ? 128 : 0), hit = bits & ~padWas; padWas = bits; if (!hit) return; const main = () => screen.querySelector('.btn.main')?.click(); if (hit & 8) return state === 'play' ? pause() : main(); if (mode !== 'choice') { const l = [...screen.querySelectorAll('button:not([disabled])')], i = l.indexOf(document.activeElement); if (hit & 6 && l.length) l[(i + (hit & 4 ? 1 : i < 0 ? 0 : -1) + l.length) % l.length].focus(); else if (hit & 1) i < 0 ? main() : l[i].click(); else if (hit & 64) back?.(); return; } if (hit & 32) return act('skip'); if (hit & 64) return act('banish'); if (hit & 128) return noTip.toggle(screen.querySelector('.card.sel .with')); if (hit & 2) move(-1); if (hit & 4) move(1); if (hit & 1) pick(sel); if (hit & 16) act('reroll'); }
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; audio.wake(); const c = e.code; if (DIRS[c] && e.target.type !== 'range') { down.add(c); if (state === 'play' && (!mode || mode === 'choice')) e.preventDefault(); } if (e.repeat) return;
  if (c === 'Escape' || c === 'KeyP') { if (back) return back(); return pause(); } if (c === 'KeyV' && state === 'play') { set.view = set.view === '3d' ? '2d' : '3d'; useView(set.view); if (mode === 'settings') settings(back); return; } if (c === 'KeyF' && e.shiftKey) { hud.q.fps.hidden = !hud.q.fps.hidden; return; }
  if (state === 'title' && !mode && (c === 'Enter' || c === 'Space') && document.activeElement === document.body) return start(); if (mode !== 'choice') return;
  if (/^Digit[1-6]$/.test(c)) return pick(+c[5] - 1); if (c === 'ArrowLeft' || c === 'KeyA') return move(-1); if (c === 'ArrowRight' || c === 'KeyD') return move(1); if (c === 'Enter' || c === 'Space') { if (document.activeElement?.closest('#screen button')) return; e.preventDefault(); return pick(sel); } if (c === 'KeyR') return act('reroll'); if (c === 'KeyB') return act('banish'); if (c === 'KeyX') return act('skip'); if (c === 'KeyT') return noTip.toggle(screen.querySelector('.card.sel .with'));
});
addEventListener('keyup', e => down.delete(e.code)); const letGo = () => { down.clear(); drag = null; $('#stick').hidden = true; }; addEventListener('blur', () => { letGo(); if (state === 'play' && !mode && !bot) pause(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) letGo(); if (document.hidden && state === 'play' && !mode && !bot) pause(); audio.rest(document.hidden); }); addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 350)); addEventListener('pointerup', () => audio.wake());
const guard = phone.backButton(() => { if (state === 'title' && !mode) return false; if (state === 'play' && !mode) pause(); else if (mode === 'pause') clear(); else if (state === 'over') title(); else back?.(); return true; }); addEventListener('contextmenu', e => e.preventDefault());
game.addEventListener('pointerdown', e => { audio.wake(); if (state !== 'play' || mode || e.target.closest('button')) return; drag = {id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY}; const s = $('#stick'); s.hidden = false; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.firstChild.style.transform = ''; });
addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; drag.x = e.clientX; drag.y = e.clientY; const dx = drag.x - drag.x0, dy = drag.y - drag.y0, l = Math.hypot(dx, dy) || 1, m = Math.min(l, 44) / l; $('#stick').firstChild.style.transform = `translate(${dx * m}px,${dy * m}px)`; if (l > 90) { drag.x0 += dx / l * (l - 90); drag.y0 += dy / l * (l - 90); } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (drag && e.pointerId === drag.id) { drag = null; $('#stick').hidden = true; } });

// ── screens
const noTip = installTips(game, game, () => w);
const show = (html, m) => { noTip(); screen.innerHTML = html; mode = m; };
const clear = () => { noTip(); screen.innerHTML = ''; mode = ''; back = null; };
const up = v => Math.round(v * 100 - 100) + '%', hardly = H => { const [a, b] = [false, true].map(hard => new World({hero: H.id, hard}).street), last = H.hard.hp * b.late * (b.end || 1) / a.late / (a.end || 1); return `Hard: foes have ${up(H.hard.hp)} more HP${last > H.hard.hp + .01 ? `, rising to ${up(last)} more by the end,` : ''} and hit ${up(H.hard.hit)} harder.${H.hard.deal ? ' You see fewer rank cards while your build is small.' : ''}`; };
// the poster of each fighter: the giant name behind them, and the small line down the side
const POSTER = {talus: ['TALUS', 'ダウン・ゴーズ・ゴライアス'], nightveil: ['NIGHT<wbr>VEIL', 'ナイトヴェイル'], oathless: ['オースレス', 'OATHLESS']};
function title() {
  state = 'title'; w = null; shown = null; back = null; hud.el.hidden = true; audio.music(false); const H = HEROES[set.hero], best = records[H.id], mine = H.forms.filter(id => found().has(id)).length; game.dataset.hero = H.id; const seg = `<div class="seg"><button data-view="3d" class="${set.view === '3d' ? 'on' : ''}">3D</button><button data-view="2d" class="${set.view === '2d' ? 'on' : ''}">Flat</button></div>`;
  show(`<div class="title"><div class="name" aria-hidden="true">${POSTER[H.id][0]}</div><div class="art"></div><div class="sub" aria-hidden="true">${POSTER[H.id][1]}</div><div class="side"><h1 class="game">Down Goes Goliath</h1><div class="who" role="group" aria-label="Who fights">${HERO_IDS.map(id => `<button data-hero="${id}" class="${id} ${id === H.id ? 'on' : ''}" aria-pressed="${id === H.id}"><i></i><span>${HEROES[id].name}</span></button>`).join('')}</div><p class="line">${H.words.line}</p><div class="row"><button class="btn main" data-go="start"><span>Fight</span></button><button class="btn" data-go="list"><span>Abilities</span></button><button class="btn" data-go="settings"><span>Settings</span></button></div><div class="row"><span class="lab">View</span>${seg}<span class="lab" style="margin-left:14px">Mode</span><div class="seg"><button data-hard="" class="${set.hard ? '' : 'on'}">Normal</button><button data-hard="1" class="${set.hard ? 'on' : ''}" >Hard</button></div></div>${set.hard ? `<p class="note">${hardly(H)}</p>` : ''}${best.kills ? `<p class="best">Best run: ${best.wins ? `Goliath beaten ${best.wins === 1 ? 'once' : best.wins + ' times'}${best.hard ? ` (${best.hard} on Hard)` : ''}, ` : ''}${time(best.time)} survived, ${best.kills.toLocaleString('en')} down, level ${best.level}</p>` : ''}${mine ? `<p class="best" style="margin-top:4px">${star('on')} Unleashed ${mine} of ${H.forms.length} abilities so far${best.forms > 1 ? `, ${best.forms} in one run` : ''}</p>` : ''}<p class="keys">${phone.touch ? 'Hold a finger anywhere and drag to walk.' : 'Move with WASD, the arrow keys, or by holding the mouse. Esc pauses, V swaps the view.'}</p>${phone.waiting ? '<p class="row"><button class="btn" data-go="change"><span>Get the new version</span></button></p>' : phone.canInstall() ? '<p class="row"><button class="btn" data-go="install"><span>Put it on your home screen</span></button></p>' : phone.touch && phone.apple && !phone.installed() ? '<p class="keys">For the full screen: tap Share, then Add to Home Screen.</p>' : ''}</div></div>`, '');
}
const BACK = '<div class="row"><button class="btn main" data-go="back"><span>Back</span></button></div>';
const who = () => state === 'title' || !w ? set.hero : w.hero;          // whose abilities the list shows
function listScreen(from) { back = from; show(`<div class="veil"><div class="panel on-dark"><h2>${HEROES[who()].words.can}</h2><div id="list">${listHtml(tab, found(), who())}</div>${BACK}</div></div>`, 'list'); }
function settings(from) {
  back = from; const seg = (k, o) => `<div class="seg">${o.map(([v, n]) => `<button data-set="${k}" data-v='${JSON.stringify(v)}' class="${set[k] === v ? 'on' : ''}">${n}</button>`).join('')}</div>`, rng = k => `<input type="range" min="0" max="1" step="0.05" value="${set[k]}" data-range="${k}" id="r-${k}">`;
  show(`<div class="veil"><div class="panel"><h2>Settings</h2><div class="set" style="margin-top:16px"><span>View</span>${seg('view', [['3d', '3D'], ['2d', 'Flat']])}<span>Sharpness</span>${seg('sharp', [['auto', 'Keep it smooth'], ['full', 'Full'], ['low', 'Low']])}${set.sharp === 'full' && set.view === '3d' && scene?.aa === false ? '<span></span><small>Edges are smoothed from the next time the game loads.</small>' : ''}<label for="r-shake">Screen shake</label>${rng('shake')}<span>Flashes</span>${seg('flash', [[1, 'Full'], [.35, 'Soft'], [0, 'Off']])}<span>Damage numbers</span>${seg('nums', [[true, 'On'], [false, 'Off']])}<label for="r-sound">Sound</label>${rng('sound')}<label for="r-music">Music</label>${rng('music')}</div>${phone.version ? `<p class="keys">Version ${phone.version.version}, ${phone.version.date}</p>` : ''}${BACK}</div></div>`, 'settings');
}
function pause() {
  if (state !== 'play' || w.over) return; if (mode === 'choice' || mode === 'pause') { if (mode === 'pause') { clear(); } return; } back = null;
  show(`<div class="veil"><div class="panel on-dark"><h2>Paused</h2><div class="row"><button class="btn main" data-go="resume"><span>Keep fighting</span></button><button class="btn" data-go="list"><span>Abilities</span></button><button class="btn" data-go="settings"><span>Settings</span></button><button class="btn" data-go="quit"><span>End this run</span></button></div>${buildHtml(w)}</div></div>`, 'pause');
}
// ── the run log (src/sim/log.js). The last ten runs stay on this device, and go nowhere unless the player copies them. One question goes with each: did the build feel like his own work?
const FELT = {earned: 'I built it', lucky: 'I got lucky', never: 'It never came together'}; let felt = null;
const feltHtml = () => `<div class="row"><span class="lab">How did your build feel?</span><div class="seg">${Object.entries(FELT).map(([k, n]) => `<button data-felt="${k}" class="${felt === k ? 'on' : ''}" aria-pressed="${felt === k}">${n}</button>`).join('')}</div><button class="btn" data-go="logs"><span>Copy run logs</span></button></div>`;
const logs = () => { const l = load('talus.logs', {}).runs; return Array.isArray(l) ? l : []; };
function keepLog() { save('talus.logs', {runs: [...logs(), {when: new Date().toISOString().slice(0, 16), felt, ...w.runlog.report()}].slice(-10)}); }
function feel(k) { felt = k; const l = logs(); if (l.length) l[l.length - 1].felt = k; save('talus.logs', {runs: l}); screen.querySelectorAll('[data-felt]').forEach(b => { const on = b.dataset.felt === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
async function copyLogs() { const l = logs(), text = JSON.stringify(l); try { await navigator.clipboard.writeText(text); screen.querySelector('[data-go=logs] span').textContent = `Copied ${l.length} ${l.length === 1 ? 'run' : 'runs'}`; say('Copied'); } catch { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type: 'application/json'})); a.download = 'goliath-runs.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); } }
function finish() {
  state = 'over'; audio.music(false); const H = w.H, best = records[H.id], o = w.over, rec = !o.won && w.t > best.time; if (o.won) { best.wins++; if (w.hard) best.hard++; best.fast = best.fast ? Math.min(best.fast, w.t) : w.t; } best.time = Math.max(best.time, w.t); best.kills = Math.max(best.kills, w.kills); best.level = Math.max(best.level, w.level); const forms = w.abilities.filter(a => a.ult).length; best.forms = Math.max(best.forms, forms); if (!cheat) save(H.id + '.best', best);
  show(`<div class="veil"><div class="panel on-dark"><h2>${o.won ? w.hard ? H.words.wonHard : H.words.won : o.quit ? 'Called it' : H.words.lost}</h2><p style="font-size:18px;margin-top:6px">${o.won ? 'Thirty waves and the biggest thing in the city. All of them on the floor.' : o.quit ? 'You ended the run.' : `${o.by} got the last hit in.`}${rec && best.kills ? ' Your longest run yet.' : ''}</p><div class="nums"><span><b>${time(w.t)}</b>survived</span><span><b>${w.kills.toLocaleString('en')}</b>down</span><span><b>${w.level}</b>level</span><span class="${forms ? 'won' : ''}"><b>${forms}</b>Unleashed</span>${Object.entries({crack: ['Shatter', 's'], charge: ['Overload', 's'], launch: ['Crash', 'es'], tremor: ['Quake', 's'], force: ['Burst', 's'], knife: ['keen Knife', 's'], slash: ['Wide Cut', 's'], shadow: ['Shadow', 's'], detonate: ['Detonation', 's']}).filter(([k]) => H.keys.includes(k) && (w.keys.has(k) || w.paid[k])).map(([k, [n, s]]) => `<span><b>${w.paid[k].toLocaleString('en')}</b>${n === 'keen Knife' && w.paid[k] !== 1 ? 'keen Knives' : n + (w.paid[k] === 1 ? '' : s)}</span>`).join('')}</div>${cheat ? '' : feltHtml()}${buildHtml(w)}<div class="row"><button class="btn main" data-go="start"><span>Again</span></button><button class="btn" data-go="title"><span>Title</span></button></div></div></div>`, 'over'); if (!cheat) keepLog();
  screen.querySelector('[data-go=start]').focus({preventScroll: true});
}

// ── cards
const locked = () => performance.now() - openAt < (shown?.got?.[0]?.type === 'ult' ? 1300 : 260);                         // so a key held for walking does not take a card
// held keys and a resting thumb stay as they are, so he walks on when the card is taken
function choice() { if (shown !== w.choice) { shown = w.choice; banishing = false; sel = 0; openAt = performance.now(); const ult = shown.kind === 'chest' && shown.got.find(g => g.type === 'ult'); audio.play(ult ? 'unleash' : shown.kind === 'chest' ? 'chest' : 'level'); say(ult ? `${ult.ab.def.name} is Unleashed: ${ult.ab.def.ult.name}` : 'Choose a card'); if (ult && !cheat && !bot && !seen[ult.id]) { seen[ult.id] = 1; save('talus.forms', seen); } } show(choiceHtml(w, w.choice, banishing), 'choice'); mark(); }
function mark() { screen.querySelectorAll('.card').forEach((c, i) => c.classList.toggle('sel', i === sel)); }
function move(d) { document.activeElement?.blur?.(); const n = w.choice.options.length; sel = (sel + d + n) % n; audio.play('move'); mark(); }
function pick(i) { if (locked() || !w.choice || !w.choice.options[i]) return; if (banishing) { if (w.banish(i)) after(); return; } if (w.choose(i) !== false) { audio.play('pick'); after(); } }
function after() { shown = null; if (w.choice) choice(); else clear(); }
function act(a) { if (locked()) return; if (a === 'reroll' && w.reroll()) { audio.play('move'); after(); } else if (a === 'skip' && w.skip()) after(); else if (a === 'banish') { if (!banishing && (w.banishes <= 0 || !['ability', 'augment'].includes(w.choice.kind) || !w.choice.options.some(o => ['new', 'swap', 'augment', 'knack'].includes(o.type)))) return; banishing = !banishing; if (banishing) sel = w.choice.options.findIndex(o => ['new', 'swap', 'augment', 'knack'].includes(o.type)); choice(); } }
// a second finger makes no click while the first still steers, so its lift counts as one
let tapAt = -1e9; screen.addEventListener('pointerup', e => { if (e.pointerType !== 'touch' || e.isPrimary || mode !== 'choice') return; const b = e.target.closest('button'); if (b && !b.disabled) { b.click(); tapAt = performance.now(); } });
screen.addEventListener('focusin', e => { const c = e.target.closest('.card'); if (c && mode === 'choice') { sel = +c.dataset.i; mark(); } });
screen.addEventListener('click', e => {
  if (e.isTrusted && performance.now() - tapAt < 400) return;
  const b = e.target.closest('button'); if (!b) return; audio.wake(); const d = b.dataset; if (d.i !== undefined && mode === 'choice') return pick(+d.i);
  const again = s => { if (!e.detail) (screen.querySelector(s) || mode === 'choice' && screen.querySelector('.card.sel') || null)?.focus(); };          // a keyboard press keeps its place when the screen is drawn again
  if (d.felt) return feel(d.felt); if (d.act) { act(d.act); return again(`[data-act="${d.act}"]:not([disabled])`); } audio.play('move');
  if (d.hero || d.go) asked++; if (d.hero) { set.hero = d.hero; tab = 'keys'; apply(); dress()?.catch?.(() => {}); title(); return again('[data-hero].on'); } if (d.hard !== undefined) { set.hard = !!d.hard; apply(); title(); return again('[data-hard].on'); } if (d.view) { set.view = d.view; useView(d.view); title(); return again('[data-view].on'); } if (d.tab) { tab = d.tab; $('#list').innerHTML = listHtml(tab, found(), who()); $('.panel').scrollTop = 0; return again(`[data-tab="${d.tab}"]`); } if (d.set) { set[d.set] = JSON.parse(d.v); if (d.set === 'view') useView(set.view); if (d.set === 'sharp') { q = 1; pace.top = 1; } apply(); fit(); settings(back); return again(`[data-set="${d.set}"].on`); }
  const from = state === 'title' ? title : () => { mode = ''; pause(); }; ({start, title, list: () => listScreen(from), settings: () => settings(from), back: () => back?.(), change: () => phone.change(), install: () => phone.install(), logs: copyLogs, resume: clear, quit: () => { w.over = {quit: true}; finish(); }})[d.go]?.();
});
screen.addEventListener('input', e => { const k = e.target.dataset?.range; if (!k) return; set[k] = +e.target.value; apply(); if (k === 'sound') audio.play('punch'); });
screen.addEventListener('pointermove', e => { const c = e.target.closest?.('.card'); if (!c || mode !== 'choice' || +c.dataset.i === sel) return; sel = +c.dataset.i; mark(); });

// ── a run. ?auto lets the test player from test/bot.mjs steer and choose
let bot = null; const botS = {}; if (Q.has('auto')) import('../../test/bot.mjs').then(m => bot = m);
let cheat = false;
let asked = 0;          // counts up with every press that leaves the title, so a fight whose drawings come late does not start over something else
async function start() {
  if (!scene) return; const my = ++asked; audio.wake(); phone.full(); guard(); try { for (let n = 0; n < 4; n++) { const s = scene; await s.wear?.(set.hero); if (s === scene) break; } } catch (e) { console.error(e); if (my === asked) { screen.querySelector('.fail')?.remove(); screen.querySelector('[data-go=start]')?.closest('.row').insertAdjacentHTML('afterend', '<p class="note fail" role="alert">Those drawings did not load. Try again.</p>'); } return; } if (my !== asked) return;
  w = new World({lean: true, hard: set.hard, seed: Q.has('seed') ? +Q.get('seed') : (Math.random() * 1e9) | 0, view: true, vw: scene.VW, vh: scene.VH, hero: set.hero}); startLog(w, () => performance.now()); felt = null; game.dataset.hero = w.hero; scene.reset(); hud.reset(); hud.el.hidden = false; clear(); state = 'play'; shown = null; ended = 0; acc = 0; $('#stick').hidden = true; screen.blur?.();
  // for trying things out (a u at the end: Unleashed): ?build=crater5au,thunderclap3b&augs=brittle,cascade&at=600&god
  if (Q.has('build')) { cheat = true; w.abilities = []; for (const s of Q.get('build').split(',')) { const [, id, r, f, u] = /^([a-z]+)(\d?)([ab]?)(u?)$/.exec(s) || []; if (!BY_ID[id]) continue; const ab = w.gain(id); for (let i = 1; i < (+r || 1); i++) w.rankUp(ab, f || 'a'); if (u) { const l = ULT[id].any ? w.augs.find(a => WAKES[a]?.includes(id)) || ULT[id].link : ULT[id].link; if (!w.aug[l]) w.takeAugment(l); w.unleash(ab); } } } if (Q.has('augs')) { cheat = true; for (const a of Q.get('augs').split(',')) if (!w.aug[a]) w.takeAugment(a); } if (Q.has('at')) { cheat = true; w.t = +Q.get('at'); w.level = +(Q.get('level') || 1); } if (Q.has('god') || Q.has('auto')) cheat = true;
  hud.toast('Wave 1', 'They come from every side. Keep moving.'); window.world = w;
}
// the drawings of whoever is chosen are fetched as soon as the choice is made, so the fight can start at once
function dress() { game.dataset.hero = set.hero; return scene?.wear?.(set.hero); }
const SAY = {boss: () => 0, wall: () => hud.toast('Closing in', 'A wall of thorns. Break a way through.'), finale: () => hud.toast('Goliath', 'Watch the ground. Everything it does is marked first.'), level: e => e.quiet && hud.quiet(w, e.level)};
let last = 0, acc = 0, idle = 0, tick = 0;
function frame(t) {
  requestAnimationFrame(frame); if (phone.touch && t - last < 9.5) return; /* a 120 a second screen gets 60: half the battery */ const ms = t - last, dt = Math.min(.1, ms / 1000); last = t; if (!scene) return; pad(); audio.pump(); if (!w || state === 'title') return;
  if (scene.dead && state === 'play' && !mode) pause();          // nothing to see yet, so nothing happens yet
  const running = state === 'play' && !mode || state === 'over' && ended < 2.2; let drew = false; phone.awake(state === 'play');
  if (running) {
    governor(ms); if (Q.has('auto')) talus.frames.push(ms); acc += dt; let n = 0; const [mx, my] = state === 'play' ? (bot ? bot.steer(w, botS) : steer()) : [0, 0]; while (acc >= STEP && n < 4) { acc -= STEP; n++; const fx = scene.fxs; if (fx.freeze > 0) fx.freeze -= STEP; else { if (Q.has('god')) w.p.hp = w.p.maxHp; w.step(STEP, mx, my); for (const e of w.fx) SAY[e.k]?.(e); } scene.tick(w, STEP); if (w.over) { ended += STEP; continue; } if (w.choice) { if (bot) while (w.choice) bot.pick(w, {}); else break; } } if (n === 4) acc = 0;
    scene.draw(w, dt); drew = true; for (const [s, v] of scene.fxs.sound) audio.play(s, v); scene.fxs.sound.length = 0; if (++tick % 3 === 0 || w.choice) hud.update(w); if (!hud.q.fps.hidden && tick % 20 === 0) hud.q.fps.textContent = `${Math.round(1000 / pace.ms)} a second · ${w.foes.length} foes · ${scene.canvas.width}×${scene.canvas.height}`;
    audio.music(state === 'play', w.finale ? 3 : w.t > 540 ? 3 : w.t > 240 ? 2 : w.t > 60 ? 1 : 0); if (state === 'play' && w.over && ended > (w.over.won ? 2.6 : 1.7)) finish(); else if (state === 'play' && w.choice) choice();
  } else if (++idle % 6 === 0) scene.draw(w, dt);
}
hud = new Hud($('#hud'), pause); hud.onNews = s => audio.play(s); show('<div class="load">Loading…</div>', 'load');
useView(set.view).then(() => { apply(); dress()?.catch?.(() => {}); title(); requestAnimationFrame(frame); if (Q.has('go')) start(); phone.versions(() => { if (state === 'title' && !mode) title(); }, () => state === 'title' && !mode && !asked); }).catch(e => { console.error(e); show(`<div class="load"><p>The game could not start: ${String(e.message).slice(0, 200)}</p></div>`, 'load'); });
window.talus = {frames: [], get world() { return w; }, get scene() { return scene; }, set, pace, get mode() { return mode; }, get state() { return state; }};

