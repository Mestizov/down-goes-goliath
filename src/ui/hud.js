import {icon, sign, time, big, mark, esc, KW, RESONANCE, speak} from './words.js';
import {state, meter} from './cards.js';
import {AUG, MASTER} from '../data/augments.js';
import {R} from '../data/keywords.js';
import {SLOTS} from '../data/abilities.js';
import {WAVES} from '../data/waves.js';
import {S} from '../data/street.js';
import {emberRow} from './streetcards.js';
// The numbers around the fight. Only touches the page when something it shows has changed.
export class Hud {
  constructor(el, onPause, onJump, onSlide) {
    this.el = el; el.innerHTML = `<div class="xp"><i></i></div><div class="kit"></div><div class="left on-dark"><div class="kws"></div><div class="augs"></div></div><div class="clock"><span></span><small></small><em class="lead"><s></s><s></s><s></s><s></s><b></b></em></div><div class="lv"></div><div class="fps" hidden></div><button class="slide">Sliders</button><button class="stop" aria-label="Pause">❚❚</button><button class="jumpbtn">Jump</button>
    <div class="giant" hidden><span>Goliath</span><div><i></i></div></div><div class="body"><div class="guards"></div><div class="hp"><u></u><i></i><b></b></div><div class="arms" role="img"><span><i></i></span><span><i></i></span><span><i></i></span></div><div class="jumps" hidden></div></div><div class="toasts"></div>`;
    const q = s => el.querySelector(s); this.q = {xp: q('.xp i'), kit: q('.kit'), augs: q('.augs'), kws: q('.kws'), lead: q('.clock .lead'), leadT: q('.clock .lead b'), clock: q('.clock span'), wave: q('.clock small'), lv: q('.lv'), hp: q('.hp'), hpi: q('.hp i'), hpu: q('.hp u'), hpt: q('.hp b'), arms: q('.arms'), a: [...el.querySelectorAll('.arms i')], guards: q('.guards'), giant: q('.giant'), gi: q('.giant i'), toasts: q('.toasts'), fps: q('.fps')}; q('.stop').onclick = onPause; q('.slide').onclick = e => { e.currentTarget.blur(); onSlide?.(); }; q('.jumpbtn').onpointerdown = e => { e.preventDefault(); onJump?.(); }; this.q.jumps = q('.jumps'); this.was = {};
  }
  reset() { this.was = {}; this.q.toasts.innerHTML = ''; this.wait = []; this.last = null; this.busy = 0; this.know = null; this.mood = {v: -1, next: -1, t: 0}; }
  on(key, val, fn) { if (this.was[key] !== val) { this.was[key] = val; fn(val); } }
  toast(big, small = '', cls = '') { const d = document.createElement('div'); d.className = 'toast ' + cls; d.innerHTML = big + (small ? `<small>${small}</small>` : ''); this.q.toasts.replaceChildren(d); this.busy = performance.now() + (cls ? 2700 : 2000); setTimeout(() => d.remove(), cls ? 3000 : 2500); }
  // News about the build waits its turn, so a warning is never covered. onNews plays its sound. `of` is the ability it is about: gold, and dropped if it is no longer true
  news(big, small, sound, of) { this.wait.push({big, small, sound, of}); if (this.wait.length > 4) this.wait.shift(); }
  // nothing is said while cards are up, and what they covered at once is said again afterwards
  tell(w) {
    const now = performance.now(); if (w.choice || w.over) { const l = this.last; this.last = null; if (l && now - l.at < 1500) { l.sound = null; this.wait.unshift(l); this.q.toasts.replaceChildren(); this.busy = 0; } return; }
    while (this.wait.length && now > this.busy) { const n = this.wait.shift(); if (n.of && state(w, n.of) !== 'is-ready') continue; n.at = now; this.last = n; this.toast(n.big, n.small, n.of ? 'news gold' : 'news'); if (n.sound) this.onNews?.(n.sound); }
  }
  // what has just come together since the last look: a keyword at 2 or 4, an ability that only needs a chest now
  watch(w) {
    speak(w.hero); const now = {res: {...w.res}, st: Object.fromEntries(w.abilities.map(a => [a.id, state(w, a)])), fired: {...w.fired}}, was = this.know; this.know = now; if (!was) return;
    for (const k in now.res) for (const n in RESONANCE[k]) if (now.res[k] >= n && was.res[k] < n) this.news(`${sign(k)} ${n} ${KW[k].name} abilities`, mark(RESONANCE[k][n]), 'full');
    for (const a of w.abilities) { if (now.st[a.id] === was.st[a.id]) continue; if (now.st[a.id] === 'is-ready') this.news(`${esc(a.def.name)} is ready`, w.ready().length > 1 ? "A boss's chest Unleashes one of those that are ready." : "The next boss's chest will Unleash it.", 'ready', a); }
    for (const id in now.fired) if (now.fired[id] !== was.fired[id]) { const e = this.links?.[id]; if (e) { e.classList.remove('lit'); void e.offsetWidth; e.classList.add('lit'); } }
  }
  // How it is going, in a word: how long he would need to put down everyone on the street (world.js, stepLead). It has to hold for two seconds before the word changes
  mooded(w) { const s = w.lead.sec, v = w.t < 40 || w.finale ? -1 : s < 8 ? 3 : s < 18 ? 2 : s < 45 ? 1 : 0, m = this.mood; if (v !== m.next) { m.next = v; m.t = w.t; } if (v !== m.v && (v < 0 || m.v < 0 || w.t - m.t > 2)) m.v = v; return m.v; }
  update(w) {
    const q = this.q, p = w.p, pct = v => Math.round(v * 200) / 200;
    this.on('xp', pct(Math.min(1, w.xp / w.xpNeed)), v => q.xp.style.transform = `scaleX(${v})`); this.on('t', time(w.t), v => q.clock.textContent = v); this.on('wave', w.finale ? 'Goliath' : `Wave ${Math.max(1, w.wave + 1)} of ${WAVES}`, v => q.wave.textContent = v); this.on('lv', w.level + '|' + w.kills, () => q.lv.innerHTML = `Level ${w.level} <small>${w.kills.toLocaleString('en')} down</small>`);
    this.on('hp', pct(Math.max(0, p.hp / p.maxHp)), v => { q.hpi.style.transform = q.hpu.style.transform = `scaleX(${v})`; q.hp.classList.toggle('low', v < .3); }); this.on('hpt', Math.ceil(p.hp) + ' / ' + p.maxHp, v => q.hpt.textContent = v);
    const fr = w.force >= 100 ? 1 : w.force / 100; q.a.forEach((e, i) => this.on('a' + i, pct(Math.min(1, Math.max(0, fr * 3 - i))), v => e.style.transform = `rotate(-45deg) scaleY(${v})`)); this.on('full', w.force >= 100, v => q.arms.classList.toggle('full', v)); this.on('fl', Math.floor(w.force / 25), () => q.arms.setAttribute('aria-label', `Force ${Math.round(w.force)} of 100`));
    this.on('arms', w.keys.has('force'), v => q.arms.hidden = !v); this.on('g', p.guards, n => q.guards.innerHTML = '<i></i>'.repeat(n));
    if ((this.n = (this.n || 0) + 1) % 5 === 0 || !this.know) this.watch(w); this.tell(w);
    this.on('lead', this.mooded(w), v => { q.lead.hidden = v < 0; q.lead.dataset.v = v; q.leadT.textContent = ['Swamped', 'Holding', 'On top', 'Rampage'][v] || ''; });
    this.on('kws', [...w.keys].map(k => k + (w.night ? w.res[k] : (w.belong[k] || 0) + '' + !!w.aug[MASTER[k].id])).join(), () => q.kws.innerHTML = [...w.keys].map(k => !w.night ? `<span title="${KW[k].name}">${sign(k)}${w.mastered() && !w.aug[MASTER[k].id] ? '' : Array.from({length: R.master}, (_, i) => `<i class="${i < (w.belong[k] || 0) ? 'on' : ''} ${i + 1 === R.master ? 'gate' : ''}"></i>`).join('')}</span>` /* four Augments of a keyword bring its Master */ : `<span title="${KW[k].name}">${sign(k)}${Array.from({length: Math.max(...Object.keys(RESONANCE[k]))}, (_, i) => `<i class="${i < w.res[k] ? 'on' : ''} ${RESONANCE[k][i + 1] ? 'gate' : ''}"></i>`).join('')}</span>`).join(''));
    this.on('kit', w.abilities.map(a => a.id + a.rank + state(w, a) + w.path(a).got).join(), () => { q.kit.innerHTML = Array.from({length: w.street ? Math.max(S.slots, w.abilities.length) : SLOTS}, (_, i) => { const a = w.abilities[i]; return a ? `<div class="slot ${state(w, a)}">${icon(a.id)}<div class="cool"></div>${meter(w, a)}</div>` : '<div class="slot empty"><span class="icon" style="background-image:none"></span></div>'; }).join(''); this.cool = [...q.kit.querySelectorAll('.cool')]; });
    w.abilities.forEach((a, i) => { const m = a.s.cd ? Math.min(1, Math.max(0, a.cd / a.s.cd)) : 0; this.on('c' + i, a.st.on > 0 ? 0 : Math.round(m * 24) / 24, v => { if (this.cool[i]) this.cool[i].style.transform = `scaleY(${v})`; }); });
    this.on('augs', w.augs.length, () => q.augs.innerHTML = w.augs.map(id => { const a = AUG[id]; return `<span data-id="${id}">${a.keys.map(k => sign(k)).join('') || '◆'} ${esc(a.name)}</span>`; }).join('')); if (this.linksN !== w.augs.length || !w.augs.length) { this.linksN = w.augs.length; this.links = Object.fromEntries([...q.augs.children].map(e => [e.dataset.id, e])); } this.on('emb', w.street ? w.embers.join() : '', v => { if (v) q.augs.innerHTML = w.embers.map(emberRow).join(''); });
    this.on('jn', w.street ? w.maxJumps : -1, n => { q.jumps.hidden = n < 0; q.jumps.innerHTML = n > 0 ? sign('launch').replace('aria-label="Launch"', 'aria-label="Jumps left"') + '<i></i>'.repeat(n) : ''; }); if (w.street) this.on('jk', w.jump.have + '|' + (w.jump.have < w.maxJumps ? Math.round((1 - w.jump.k / w.jumpCd) * 12) / 12 : 0), () => q.jumps.querySelectorAll('i').forEach((e, i) => e.style.setProperty('--k', i < w.jump.have ? 1 : i === w.jump.have ? Math.max(0, 1 - w.jump.k / w.jumpCd) * .85 : 0)));
    this.on('boss', !!w.giant, v => q.giant.hidden = !v); if (w.giant) this.on('gi', pct(Math.max(0, w.giant.hp / w.giant.maxHp)), v => q.gi.style.transform = `scaleX(${v})`);
  }
}
export {big};
