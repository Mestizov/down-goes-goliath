import {KW, mark, sign, esc, speak} from './words.js';
import {makersOf, abilityTip, bonusOf} from './cards.js';
// A small box beside what you point at: what a coloured word means and which of his attacks do it, or what an ability he carries does. With a mouse: point at the word, its sign or its chip. With a finger: hold it
// for a moment on a card, where a tap would take the card, or tap it anywhere else. The texts are in keywords.js, `terms`.
// fight() is the run on screen, or nothing on the title.
const HOLD = 350, GAP = 9, EDGE = 8;
export function installTips(root, box, fight) {
  const el = document.createElement('div'); el.className = 'tip on-dark'; el.hidden = true; el.setAttribute('role', 'tooltip'); box.append(el);
  let at = null, timer = 0, held = false; const word = e => e.target.closest?.('.with') || e.target.closest?.('.k,.sign,.chip') || e.target.closest?.('.kws [data-kw]') || e.target.closest?.('.icon[data-ab]:not(.pic .icon)') || e.target.closest?.('.pips') || e.target.closest?.('[data-st]');
  const hide = () => { clearTimeout(timer); at = null; el.hidden = true; };
  const show = t => {
    if (t === at) return; const w = fight(), k = t.dataset.kw || t.closest('[data-kw]')?.dataset.kw || [...t.classList].find(c => KW[c]); let html = ''; if (w) speak(w.hero);
    if (t.dataset.st) html = `<h4>${esc(t.querySelector('small').textContent)}</h4><p>${mark(t.dataset.tip)}</p>`; else if (t.matches('.with')) html = `<h4>With your build</h4><p>${t.lastElementChild.innerHTML}</p>`; else if (t.dataset.ab) html = w ? abilityTip(w, t.dataset.ab) : '';
    else if (k) {
      const d = KW[k], said = t.textContent.trim(), term = t.matches('.k') && Object.keys(d.terms || {}).find(n => said.startsWith(n)) || d.name, mine = w ? makersOf(w, k) : '';
      html = `<h4>${sign(k)} ${term}${term === d.name ? '' : ` <small>${d.name} keyword</small>`}</h4><p>${mark(d.terms?.[term] || d.short)}</p>${mine ? `<p class="mine">Your ${d.name}: ${esc(mine)}</p>` : ''}${w ? bonusOf(w, k) : ''}`;
    } else if (t.matches('.pips')) html = `<h4>Ranks</h4><p>Each diamond is a rank, up to 5. Filled ones you have.${t.querySelector('.new') ? ' The blinking ones are what this card gives you.' : ''} They say nothing about how rare a card is.</p>`;
    if (!html) return hide(); at = t; el.innerHTML = html; el.hidden = false;
    const r = t.getBoundingClientRect(), b = box.getBoundingClientRect(), wide = el.offsetWidth, h = el.offsetHeight, over = r.top - b.top - h - GAP;
    el.style.left = Math.max(EDGE, Math.min(b.width - wide - EDGE, r.left - b.left + r.width / 2 - wide / 2)) + 'px'; el.style.top = (over >= EDGE ? over : Math.min(b.height - h - EDGE, r.bottom - b.top + GAP)) + 'px';
  };
  root.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const t = word(e); if (t) show(t); else hide(); });
  root.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') hide(); });
  root.addEventListener('pointerdown', e => { held = false; if (e.pointerType !== 'touch') return; hide(); const t = word(e); if (t?.closest('button')) timer = setTimeout(() => { held = true; show(t); }, HOLD); });
  for (const n of ['pointerup', 'pointercancel']) root.addEventListener(n, () => clearTimeout(timer));
  // a finger that held a word was reading, not choosing
  root.addEventListener('click', e => { if (held) { held = false; e.stopImmediatePropagation(); e.preventDefault(); return; } if (e.pointerType === 'touch') { const t = word(e); if (t && !t.closest('button')) show(t); } }, true);
  root.addEventListener('scroll', hide, true);
  // for a key or a pad: open the box of this thing, or close it if it is open
  hide.toggle = t => { if (!t || t === at) hide(); else show(t); };
  return hide;
}
