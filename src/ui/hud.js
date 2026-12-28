import {icon, sign, time, big, mark, esc, KW, RESONANCE, speak} from './words.js';
import {state, meter} from './cards.js';
import {AUG, MASTER} from '../data/augments.js';
import {statuses} from './status.js';
import {R} from '../data/keywords.js';
import {SLOTS} from '../data/abilities.js';
import {WAVES} from '../data/waves.js';
import {RUN} from '../sim/world.js';
import {FULL} from '../data/forest.js';
// The full run (src/sim/rooms.js): what the room asks for, in full or as one short line with the count
const n1 = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
export function goalText(w, short) {
  const q = w.here, left = q.need - q.got; if (short && q.open) return 'The door is open'; if (short && q.done) return `Hold out until ${time(FULL.ends)}`;
  if (short) return `Room ${q.i + 1}. ${{clear: 'Foes put down', keys: 'Keys', locks: 'Locks broken', hold: 'Rings held'}[q.goal]}: ${q.got} of ${q.need}`;
  return {clear: `Put down ${n1(q.need, 'foe')}.`, keys: `Pick up ${n1(q.need, 'key')}: walk over them.`, locks: `Break ${n1(q.need, 'lock')}. Your attacks hit them like foes.`, hold: `Stand in ${n1(q.need, 'ring')} for ${q.secs} seconds each. Leaving a ring stops its count but doesn't reset it.`}[q.goal];
}
// The numbers around the fight. Only touches the page when something it shows has changed.
export class Hud {
  constructor(el, onPause) {
    this.el = el; el.innerHTML = `<div class="xp"><i></i></div><div class="kit"></div><div class="left on-dark"><div class="kws"></div><div class="pows"></div><div class="augs"></div></div><div class="clock"><span></span><small></small><em class="lead"><s></s><s></s><s></s><s></s><b></b></em></div><div class="lv"></div><div class="fps" hidden></div><button class="stop" aria-label="Pause">❚❚</button>
    <div class="giant" hidden><span>Goliath</span><div><i></i></div></div><div class="body"><div class="status"></div><div class="guards"></div><div class="bar"><span class="mug" aria-hidden="true"></span><div class="hp"><u></u><i></i><s></s><b></b></div></div><div class="arms" role="img"><div class="fist"><i></i><b></b></div><small>Force</small></div></div><div class="toasts"></div>`;
    const q = s => el.querySelector(s); this.q = {xp: q('.xp i'), kit: q('.kit'), augs: q('.augs'), kws: q('.kws'), pows: q('.pows'), lead: q('.clock .lead'), leadT: q('.clock .lead b'), clock: q('.clock span'), wave: q('.clock small'), lv: q('.lv'), hp: q('.hp'), hpi: q('.hp i'), hpu: q('.hp u'), hpt: q('.hp b'), arms: q('.arms'), fist: q('.fist'), heat: q('.fist i'), force: q('.fist b'), guards: q('.guards'), status: q('.status'), giant: q('.giant'), gi: q('.giant i'), toasts: q('.toasts'), fps: q('.fps')}; q('.stop').onclick = onPause; this.was = {};
  }
  reset() { this.was = {}; this.q.status.replaceChildren(); this.chips = {}; this.q.toasts.innerHTML = ''; this.wait = []; this.last = null; this.busy = 0; this.know = null; this.mood = {v: -1, next: -1, t: 0}; }
  on(key, val, fn) { if (this.was[key] !== val) { this.was[key] = val; fn(val); } }
  toast(big, small = '', cls = '') { const d = document.createElement('div'); d.className = 'toast ' + cls; d.innerHTML = big + (small ? `<small>${small}</small>` : ''); this.q.toasts.replaceChildren(d); this.busy = performance.now() + (cls ? 2700 : 2000); setTimeout(() => d.remove(), cls ? 3000 : 2500); }
  // News about the build waits its turn, so a warning is never covered. onNews plays its sound. `of` is the ability it is about: gold, and dropped if it is no longer true
  news(big, small, sound, of) { this.wait.push({big, small, sound, of}); if (this.wait.length > 4) this.wait.splice(this.wait[0].now ? 1 : 0, 1); }
  // what can't wait: next on the screen, and shown again if cards open over it
  first(big, small) { this.wait.unshift({big, small, now: true}); this.busy = 0; }
  // a level without cards: what it gave, and when the next cards come. Several at once are said as one
  quiet(w, level) { let next = level + 1; while (w.quiet(next)) next++; this.wait = this.wait.filter(n => !n.level); this.news('Level ' + level, `${RUN.grow} more max HP, and heals ${RUN.grow * 2} HP.${w.steady(next) ? '' : ` Next cards at level ${next}.`}`); this.wait[this.wait.length - 1].level = level; }
  // nothing is said while cards are up, and what they covered at once is said again afterwards
  tell(w) {
    const now = performance.now(); if (w.choice || w.over) { const l = this.last; this.last = null; if (l && now - l.at < 1500) { l.sound = null; this.wait.unshift(l); this.q.toasts.replaceChildren(); this.busy = 0; } return; }
    if (w.litter.length && !this.was.litter) { this.was.litter = true; this.news('Waste Nothing', 'Walk over the chunks on the ground to throw them.'); }
    while (this.wait.length && now > this.busy) { const n = this.wait.shift(); if (n.of && state(w, n.of) !== 'is-ready') continue; n.at = now; this.last = n; this.toast(n.big, n.small, n.of ? 'news gold' : 'news'); if (n.sound) this.onNews?.(n.sound); }
  }
  // what has just come together since the last look: a keyword at 2 or 4, an ability that only needs a chest now
  watch(w) {
    speak(w.hero); const now = {res: {...w.res}, st: Object.fromEntries(w.abilities.map(a => [a.id, state(w, a)])), fired: {...w.fired}}, was = this.know; this.know = now; if (!was) return;
    for (const k in now.res) for (const n in RESONANCE[k]) if (now.res[k] >= n && was.res[k] < n) this.news(`${sign(k)} ${n} ${KW[k].name} abilities`, mark(RESONANCE[k][n]), 'full');
    for (const a of w.abilities) { if (now.st[a.id] === was.st[a.id]) continue; if (now.st[a.id] === 'is-ready') this.news(`${esc(a.def.name)} is ready`, w.ready().length > 1 ? "A boss's chest Unleashes one of those that are ready." : "The next boss's chest will Unleash it.", 'ready', a); }
    for (const id in now.fired) if (now.fired[id] !== was.fired[id]) { const e = this.links?.[id]; if (e) { e.classList.remove('lit'); void e.offsetWidth; e.classList.add('lit'); } }
  }
  // the icons above the health bar. One that has just come on pops, and one that ran out is gone at once
  showStatus(w) {
    const l = statuses(w), on = new Set(l.map(s => s.id)); for (const id in this.chips) if (!on.has(id)) { this.chips[id].el.remove(); delete this.chips[id]; }
    l.forEach((s, i) => {
      let c = this.chips[s.id]; if (!c) { const el = document.createElement('span'); el.dataset.st = s.id; el.style.setProperty('--c', s.col); el.innerHTML = `<em><u></u><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${s.d}"/></svg><b></b></em><small></small>`; c = this.chips[s.id] = {el, u: el.querySelector('u'), b: el.querySelector('b'), n: el.querySelector('small'), was: {}}; }
      const k = c.was, set = (key, v, fn) => { if (k[key] !== v) { k[key] = v; fn(v); } }; if (this.q.status.children[i] !== c.el) this.q.status.insertBefore(c.el, this.q.status.children[i] || null);
      set('cls', (s.wait ? 'wait ' : 'on ') + (s.bad ? 'bad' : ''), v => c.el.className = v); set('num', String(s.num), v => { c.b.textContent = v; c.b.className = v.length > 3 ? 'long' : ''; }); set('name', s.name, v => c.n.textContent = v); set('fill', Math.round(Math.max(0, Math.min(1, s.fill)) * 24) / 24, v => c.u.style.transform = `scaleY(${v})`); c.el.dataset.tip = s.tip;
    });
  }
  powered(w) { let s = ''; for (const a of w.H.attrs || []) s += '|' + Math.round(w.now[a.id]) + '/' + Math.round(w.have[a.id]); return s; }
  // How it is going, in a word: how long he would need to put down everyone on the street (world.js, stepLead). It has to hold for two seconds before the word changes
  mooded(w) { const s = w.lead.sec, v = w.t < 40 || w.finale ? -1 : s < 8 ? 3 : s < (w.ways ? 24 : 18) ? 2 : s < (w.ways ? 60 : 45) ? 1 : 0, m = this.mood; if (v !== m.next) { m.next = v; m.t = w.t; } if (v !== m.v && (v < 0 || m.v < 0 || w.t - m.t > 2)) m.v = v; return m.v; }
  update(w) {
    const q = this.q, p = w.p, pct = v => Math.round(v * 200) / 200;
    this.on('xp', pct(Math.min(1, w.xp / w.xpNeed)), v => { q.xp.style.transform = `scaleX(${v})`; q.lv.style.setProperty('--xp', v); }); this.on('t', time(w.t), v => q.clock.textContent = v); this.on('wave', w.full && w.here && !w.finale ? goalText(w, true) : w.finale ? 'Goliath' : `Wave ${Math.max(1, w.wave + 1)} of ${WAVES}`, v => { q.wave.textContent = v; q.wave.classList.toggle('goal', !!w.full); }); this.on('lv', w.level + '|' + w.kills, () => q.lv.innerHTML = `<span class="rank"><em>Level</em> <b>${w.level}</b></span> <small>${w.kills.toLocaleString('en')} down</small>`);
    this.on('hp', pct(Math.max(0, p.hp / p.maxHp)), v => { q.hpi.style.transform = q.hpu.style.transform = `scaleX(${v})`; q.hp.classList.toggle('low', v < .3); q.hp.style.setProperty('--gone', 1 - v); if (v < (this.hpWas ?? 0) - .02) { const e = q.hp.parentNode; e.classList.remove('struck'); void e.offsetWidth; e.classList.add('struck'); } this.hpWas = v; }); this.on('hpt', Math.ceil(p.hp) + ' / ' + p.maxHp, v => q.hpt.textContent = v);
    // Force: his fist, cold concrete that heats up from the wrist to the knuckles. It hits when he Bursts
    const fo = Math.floor(Math.min(100, w.force)); this.on('heat', Math.floor(fo / 2), v => q.heat.style.clipPath = `inset(${92 - v * 1.72}% 0 0)`); this.on('fo', fo, v => q.force.textContent = v); this.on('full', w.force >= 100, v => q.arms.classList.toggle('full', v)); this.on('bursts', w.paid.force || 0, n => { if (n && !matchMedia('(prefers-reduced-motion:reduce)').matches) q.fist.animate([{transform: 'none'}, {transform: 'translateY(9px) scale(.94)', offset: .15}, {transform: 'translateY(-16px) scale(1.18)', offset: .4}, {transform: 'none'}], {duration: 380, easing: 'ease-out'}); }); this.on('fl', Math.floor(w.force / 25), () => q.arms.setAttribute('aria-label', `Force ${Math.round(w.force)} of 100`));
    this.on('arms', w.keys.has('force'), v => q.arms.hidden = !v); this.showStatus(w); this.on('g', w.oath ? 0 : p.guards, n => q.guards.innerHTML = '<i></i>'.repeat(n));
    if ((this.n = (this.n || 0) + 1) % 5 === 0 || !this.know) this.watch(w); this.tell(w);
    this.on('lead', this.mooded(w), v => { q.lead.hidden = v < 0; q.lead.dataset.v = v; q.leadT.textContent = ['Swamped', 'Holding', 'On top', 'Rampage'][v] || ''; });
    this.on('kws', [...w.keys].map(k => k + (w.kinds ? w.res[k] : (w.belong[k] || 0) + '' + !!w.aug[MASTER[k].id])).join(), () => q.kws.innerHTML = [...w.keys].map(k => !w.kinds ? `<span data-kw="${k}">${sign(k)}${w.mastered() && !w.aug[MASTER[k].id] ? '' : Array.from({length: R.master}, (_, i) => `<i class="${i < (w.belong[k] || 0) ? 'on' : ''} ${i + 1 === R.master ? 'gate' : ''}"></i>`).join('')}</span>` /* four Augments of a keyword bring its Master */ : `<span data-kw="${k}">${sign(k)}${Array.from({length: Math.max(...Object.keys(RESONANCE[k]))}, (_, i) => `<i class="${i < w.res[k] ? 'on' : ''} ${RESONANCE[k][i + 1] ? 'gate' : ''}"></i>`).join('')}</span>`).join(''));
    // his powers: how much of each counts right now. Lit while all of it does, dimmer the less there is
    this.on('pows', (w.H.attrs || []).filter(a => !a.key || w.keys.has(a.key)).map(a => a.id).join() + this.powered(w), () => q.pows.innerHTML = (w.ways ? [] /* Talus's sit over his health bar (status.js) */ : w.H.attrs || []).filter(a => !a.key || w.keys.has(a.key)).map(a => { const n = Math.round(w.now[a.id]), all = Math.round(w.have[a.id]); return `<span data-kw="${a.key || ''}" class="${n > all ? 'up' : n < all * .75 ? 'low' : ''}">${a.key ? sign(a.key) : ''}<b>${n}</b></span>`; }).join(''));
    this.on('kit', w.abilities.map(a => a.id + a.rank + state(w, a) + w.path(a).got).join(), () => { q.kit.innerHTML = Array.from({length: SLOTS}, (_, i) => { const a = w.abilities[i]; return a ? `<div class="slot ${state(w, a)}">${icon(a.id)}<div class="cool"></div>${meter(w, a)}</div>` : '<div class="slot empty"><span class="icon" style="background-image:none"></span></div>'; }).join(''); this.cool = [...q.kit.querySelectorAll('.cool')]; });
    w.abilities.forEach((a, i) => { const m = a.s.cd ? Math.min(1, Math.max(0, a.cd / a.s.cd)) : 0; this.on('c' + i, a.st.on > 0 ? 0 : Math.round(m * 24) / 24, v => { if (this.cool[i]) { this.cool[i].style.transform = `scaleY(${v})`; this.cool[i].style.setProperty('--c', v); } }); });
    this.on('augs', w.augs.length, () => q.augs.innerHTML = w.augs.map(id => { const a = AUG[id]; return `<span data-id="${id}">${a.keys.map(k => sign(k)).join('') || '◆'} ${esc(a.name)}</span>`; }).join('')); if (this.linksN !== w.augs.length || !w.augs.length) { this.linksN = w.augs.length; this.links = Object.fromEntries([...q.augs.children].map(e => [e.dataset.id, e])); } this.on('boss', !!w.giant, v => q.giant.hidden = !v); if (w.giant) this.on('gi', pct(Math.max(0, w.giant.hp / w.giant.maxHp)), v => q.gi.style.transform = `scaleX(${v})`);
  }
}
export {big};
