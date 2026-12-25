import {KW, mark, sign} from './words.js';
// What a coloured word means, in a small box beside it. With a mouse: point at the word, its sign or its chip. With a finger: hold it
// for a moment on a card, where a tap would take the card, or tap it anywhere else. The texts are in keywords.js, `terms`.
const HOLD = 350, GAP = 9, EDGE = 8;
export function installTips(root, box) {
  const el = document.createElement('div'); el.className = 'tip on-dark'; el.hidden = true; el.setAttribute('role', 'tooltip'); box.append(el);
  let at = null, timer = 0, held = false; const word = e => e.target.closest?.('.k,.sign,.chip');
  const hide = () => { clearTimeout(timer); at = null; el.hidden = true; };
  const show = t => {
    if (t === at) return; const k = [...t.classList].find(c => KW[c]); if (!k) return hide(); at = t;
    const d = KW[k], said = t.textContent.trim(), term = t.matches('.k') && Object.keys(d.terms || {}).find(n => said.startsWith(n)) || d.name;
    el.innerHTML = `<h4>${sign(k)} ${term}${term === d.name ? '' : ` <small>${d.name} keyword</small>`}</h4><p>${mark(d.terms?.[term] || d.short)}</p>`; el.hidden = false;
    const r = t.getBoundingClientRect(), b = box.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, over = r.top - b.top - h - GAP;
    el.style.left = Math.max(EDGE, Math.min(b.width - w - EDGE, r.left - b.left + r.width / 2 - w / 2)) + 'px'; el.style.top = (over >= EDGE ? over : Math.min(b.height - h - EDGE, r.bottom - b.top + GAP)) + 'px';
  };
  root.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const t = word(e); if (t) show(t); else hide(); });
  root.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') hide(); });
  root.addEventListener('pointerdown', e => { held = false; if (e.pointerType !== 'touch') return; hide(); const t = word(e); if (t?.closest('button')) timer = setTimeout(() => { held = true; show(t); }, HOLD); });
  for (const n of ['pointerup', 'pointercancel']) root.addEventListener(n, () => clearTimeout(timer));
  // a finger that held a word was reading, not choosing
  root.addEventListener('click', e => { if (held) { held = false; e.stopImmediatePropagation(); e.preventDefault(); return; } if (e.pointerType === 'touch') { const t = word(e); if (t && !t.closest('button')) show(t); } }, true);
  root.addEventListener('scroll', hide, true);
  return hide;
}
