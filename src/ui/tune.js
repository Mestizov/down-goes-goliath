import {SLIDERS, BUILDS, FIRST, read, write, changed, setAll} from '../data/street.js';
import {big} from './words.js';
// The Sliders: every number the new Talus and his horde use, changeable while the fight goes on. What you change is kept in this browser.
const KEY = 'street.sliders', esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
export const play = {speed: 1, god: false, at: 0, build: -1};          // for trying things out. A run that used one of these does not count as a best run
export const OLD = {slow: 1.5, 'mob.hp10': 2.5, 'mob.hp15': 4.5, 'mob.goliath': 4.5};
try { setAll(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { setAll(); }
const show = (v, u) => { const d = v => String(+v.toFixed(Math.abs(v) < 10 ? 2 : 1)); return u[0] === '%' ? +(v * 100).toFixed(1) + '%' + u.slice(1) : u === 's' ? d(v) + ' s' : u[0] === 'x' ? '×' + d(v) + u.slice(1) : d(v) + u; };
export class Tune {
  // run() is the fight going on, or null. again() starts a new one
  constructor(el, {run, again, onToggle}) {
    this.el = el; this.run = run; this.onToggle = onToggle; this.open = false;
    el.innerHTML = `<div class="top"><h2>Sliders</h2><button data-t="close" aria-label="Close the sliders">✕</button></div><div class="live" aria-live="off"></div><div class="body2">
      <details open><summary>Try something</summary><div class="rows"><label><span>Game speed</span><output>×1</output><input type="range" id="t-speed" min="0.2" max="4" step="0.1" value="1"></label>
        <label class="pick"><span>Go to minute</span><select id="t-at">${[0, 2, 4, 6, 8, 9, 10, 12, 14, 15].map(m => `<option value="${m}">${m}:00${m === 15 ? ', Goliath' : ''}</option>`).join('')}</select></label><label class="pick"><span>Give him a build</span><select id="t-build"><option value="-1">None</option>${BUILDS.map((b, i) => `<option value="${i}">${esc(b.n)}</option>`).join('')}</select></label>
        <div class="btns"><button data-t="god" aria-pressed="false">Can’t die: off</button><button data-t="new">New run</button></div></div></details>
      <div class="btns"><button data-t="first">Reset all</button><button data-t="old">Test page numbers</button><button data-t="copy">Copy my numbers</button><button data-t="paste">Paste numbers</button></div><p class="msg" role="status"></p><div class="box" hidden><textarea rows="4" aria-label="Numbers to paste" placeholder="Paste them here"></textarea><button data-t="use">Use these</button></div>
      ${SLIDERS.map(([h, note, l], i) => `<details ${i < 2 ? 'open' : ''}><summary>${h}</summary>${note ? `<p>${note}</p>` : ''}<div class="rows">${l.map(([p, name, a, b, st, u]) => `<label data-p="${p}"><span>${esc(name)}</span><output></output><button data-t="back" data-of="${p}" aria-label="Reset ${esc(name)}">↺</button><input type="range" min="${a}" max="${b}" step="${st}" aria-label="${esc(name)}"></label>`).join('')}</div></details>`).join('')}</div>`;
    this.unit = Object.fromEntries(SLIDERS.flatMap(g => g[2].map(q => [q[0], q[5]]))); this.rows = Object.fromEntries([...el.querySelectorAll('[data-p]')].map(r => [r.dataset.p, r])); this.live = el.querySelector('.live'); this.msg = el.querySelector('.msg'); this.box = el.querySelector('.box'); this.again = again;
    el.addEventListener('input', e => { const p = e.target.closest('[data-p]')?.dataset.p; if (p) { write(p, +e.target.value); p === 'slow' ? this.waits() : this.put(p); this.done(); } else if (e.target.id === 't-speed') { play.speed = +e.target.value; e.target.previousElementSibling.textContent = show(play.speed, 'x'); } });
    el.addEventListener('change', e => { const w = run(), v = +e.target.value; if (e.target.id === 't-at') { play.at = v * 60; if (w && !w.over) { if (w.finale) again(); else { w.goTo(play.at); this.touched(w); } } } if (e.target.id === 't-build') { play.build = v; if (w && !w.over && v >= 0) { w.giveBuild(BUILDS[v]); this.touched(w); } } if (e.target.type !== 'textarea') e.target.blur(); });          // letting go gives the keys back to walking
    el.addEventListener('pointerdown', e => e.stopPropagation()); el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); this.press(b.dataset.t, b); if (b.dataset.t !== 'paste') b.blur(); }); this.fill();
  }
  touched(w) { w.odd = true; }
  press(t, b) {
    if (t === 'close') return this.toggle(false); if (t === 'back') { write(b.dataset.of, FIRST[b.dataset.of]); b.dataset.of === 'slow' ? this.waits() : this.put(b.dataset.of); return this.done(); } if (t === 'first') { setAll(); this.fill(); this.done(); return this.say('Everything is back where it started.'); } if (t === 'old') { setAll(OLD); this.fill(); this.done(); return this.say('Same speed and mobs as the test page.'); }
    if (t === 'god') { play.god = !play.god; b.textContent = 'Can’t die: ' + (play.god ? 'on' : 'off'); b.setAttribute('aria-pressed', play.god); return; } if (t === 'new') return this.again();
    if (t === 'copy') { const s = JSON.stringify(changed()), fail = () => { this.box.hidden = false; const a = this.box.firstChild; a.value = s; a.focus(); a.select(); this.say('Copy the text below.'); }; if (s === '{}') return this.say('Nothing is changed yet.'); try { navigator.clipboard.writeText(s).then(() => this.say('Copied. Paste it to Claude to make it permanent.'), fail); } catch { fail(); } return; }
    if (t === 'paste') { this.box.hidden = !this.box.hidden; if (!this.box.hidden) { this.box.firstChild.value = ''; this.box.firstChild.focus(); } return; }
    if (t === 'use') { let o; try { o = JSON.parse(this.box.firstChild.value); } catch {} if (!o || typeof o !== 'object' || Array.isArray(o)) return this.say('That isn’t a set of numbers.'); const n = setAll(o); this.fill(); this.done(); this.box.hidden = true; this.say(n === 1 ? '1 number changed.' : n + ' numbers changed.'); }
  }
  say(t) { this.msg.textContent = t; clearTimeout(this.sayK); this.sayK = setTimeout(() => this.msg.textContent = '', 5000); }
  put(p) { const r = this.rows[p], v = read(p); r.querySelector('input').value = v; r.querySelector('output').textContent = show(p.startsWith('cd.') ? v * read('slow') : v, this.unit[p]); r.classList.toggle('moved', v !== FIRST[p]); }
  waits() { for (const p in this.rows) if (p === 'slow' || p.startsWith('cd.')) this.put(p); }          // an ability's own slider shows the real wait, so it moves with the big one
  fill() { for (const p in this.rows) this.put(p); }
  done() { const w = this.run(); if (w?.street) w.retune(); try { localStorage.setItem(KEY, JSON.stringify(changed())); } catch {} }
  toggle(on = !this.open) { this.open = on; this.el.hidden = !on; this.onToggle?.(on); if (on) this.tick(true); }
  // how the fight is going, twice a second
  tick(now) {
    if (!this.open || !now && (this.k = (this.k || 0) + 1) % 30) return; const w = this.run(); if (!w) return this.set('<p>Start a run and move these while you fight.</p>'); if (!w.street) return this.set('<p>These only change the new Talus. This run is somebody else’s.</p>');
    let hp = 0; for (const f of w.foes) if (!f.wall && !f.dead) hp += f.hp; const d = Math.max(0, w.lead.dps); this.set(`<span><b>${big(d)}</b>damage a second</span><span><b>${big(hp)}</b>mob health out there</span><span><b>${d < 1 ? '–' : hp / d > 999 ? '999+' : (hp / d).toFixed(1)} s</b>to clear them all</span>`);
  }
  set(h) { if (this.was !== h) this.live.innerHTML = this.was = h; }
}
