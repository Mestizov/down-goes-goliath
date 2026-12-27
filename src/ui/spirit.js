// Who looks over the cards: a wolf spirit for Oathless, Talus with his hands on the card, Nightveil crouched on its edge. Drawn in strokes, twelve pictures a second, like a hand-drawn film.
import {wolf, tuft, rnd} from './ink-wolf.js';
import {night} from './ink-night.js';
import {talus, hand} from './ink-talus.js';
const RIM = {talus: ['#f6e3c2', '#4fd67c', '#4b9bff', '#ff5fd6'], nightveil: ['#b49bff', '#5fe08a', '#5fa8ff', '#ff5fd6'], oathless: ['#0d0a10', '#1d8a42', '#1f62cf', '#d61f9c']};
// the edge of a card, by hand. Each fighter's hand: chisel cuts, splinters of glass, a wet brush
const EDGE = {
  talus(c, x, y, w, h, col, T, B) { const n = 7 + B * 31, side = (L, f) => { for (let d = 4, i = 0; d < L - 4; i++) { const r = rnd(i + n % 3 + L); f(d, 9 + r * 8, i); d += 6 + r * 3; } }; c.fillStyle = '#0d0806'; c.beginPath(); c.rect(x - 13, y - 13, w + 26, h + 26); c.rect(x + w, y, -w, h); c.fill('evenodd'); side(w, (d, l, i) => { tuft(c, x + d, y - 1, -1.4, l, 2, .1, i % 6 ? col : '#ff8a1c'); tuft(c, x + d, y + h + 1, 1.7, l, 2, .1, i % 6 ? col : '#ff8a1c'); }); side(h, (d, l, i) => { tuft(c, x - 1, y + d, 3.3, l, 2, .1, i % 6 ? col : '#ff8a1c'); tuft(c, x + w + 1, y + d, .16, l, 2, .1, i % 6 ? col : '#ff8a1c'); }); },
  nightveil(c, x, y, w, h, col, T, B) { for (const [px, py, a, L] of [[x, y, 0, w], [x + w, y, Math.PI / 2, h], [x + w, y + h, Math.PI, w], [x, y + h, -Math.PI / 2, h]]) for (let i = 0; i < 9; i++) { const n = i + L + a * 9, d = L * (rnd(n) * .75 - .06), l = L * (.2 + .34 * rnd(n + 1)), o = (rnd(n + 2) - .35) * 9; const X = px + Math.cos(a) * d + Math.sin(a) * o, Y = py + Math.sin(a) * d - Math.cos(a) * o; tuft(c, X, Y, a + (rnd(n + B * 5) - .5) * .012, l, 2 + rnd(n + 3) * 5, .01, i < 3 ? '#07040f' : i < 6 ? '#4b2ba6' : col); } },
  oathless(c, x, y, w, h, col, T, B) { for (const [px, py, a, L] of [[x - 14, y - 2, 0, w + 34], [x + w + 1, y - 12, Math.PI / 2, h + 30], [x + w + 12, y + h + 1, Math.PI, w + 30], [x - 1, y + h + 10, -Math.PI / 2, h + 26]]) for (let i = 0; i < 6; i++) { const n = i + L + a * 9, o = (i - 2.5) * 2.3; tuft(c, px + Math.sin(a) * o + Math.cos(a) * rnd(n) * 14, py - Math.cos(a) * o + Math.sin(a) * rnd(n) * 14, a + (rnd(n + B * 7) - .5) * .01, L * (.78 + .24 * rnd(n + 1)), i === 0 ? 3 : 2.6 + rnd(n + 2) * 3, (rnd(n + 3) - .5) * .012, i === 0 || i === 4 ? col : '#0d0a10'); } }
};
let lean = 0, at = null, alive = 0;
export function watch(screen, hero) {
  const dim = screen.querySelector('.dim'), row = dim?.querySelector('.cards'), my = ++alive; if (!row) return; const cards = [...row.children], px = Math.min(devicePixelRatio || 1, 2), sheet = z => { const c = document.createElement('canvas'); c.className = 'ink'; c.ariaHidden = 'true'; c.style.cssText = `position:absolute;left:0;top:0;pointer-events:none;z-index:${z}`; return c; }, back = sheet(0), front = sheet(4); row.append(back, front);
  row.style.position = 'relative'; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let last = -1, held = 0, was = '';
  const draw = now => {
    if (my !== alive || !row.isConnected) return; requestAnimationFrame(draw); const f = Math.floor(now / 1000 * 12); if (f === last) return; last = f; const t = calm ? 1 : now / 1000, T = f / 12, B = f % 3;
    const W = dim.clientWidth, rowX = row.offsetLeft, top = row.offsetTop, H = top + row.offsetHeight + 40, st = `left:${-rowX}px;top:${-top}px;width:${W}px;height:${H}px`; for (const c of [back, front]) { if (c.width !== Math.round(W * px) || c.height !== Math.round(H * px)) { c.width = W * px; c.height = H * px; } c.style.left = -rowX + 'px'; c.style.top = -top + 'px'; c.style.width = W + 'px'; c.style.height = H + 'px'; }
    const hv = cards.findIndex(c => c.matches(':hover')); held = hv >= 0 ? hv : Math.max(0, cards.findIndex(c => c.classList.contains('sel'))); if (calm) { const now = [W, H, held, ...cards.map(c => c.offsetLeft + ':' + c.offsetTop + ':' + c.offsetHeight)].join(); if (now === was) return; was = now; }
    const cb = back.getContext('2d'), cf = front.getContext('2d'); for (const c of [cb, cf]) { c.setTransform(px, 0, 0, px, 0, 0); c.clearRect(0, 0, W, H); }
    const box = c => ({x: rowX + c.offsetLeft, y: top + c.offsetTop, w: c.offsetWidth, h: c.offsetHeight}), b = box(cards[held]), cx = b.x + b.w / 2, want = (cx - W / 2) / (W / 2); lean = calm ? want : lean + (want - lean) * .38; at = at === null || calm ? cx : at + (cx - at) * .5;
    const Z = parseFloat(getComputedStyle(row).getPropertyValue('--sky')) || 260;
    if (hero === 'oathless') { const s = Z / 346; wolf(cb, W / 2 + lean * W * .1, top + 26 * s - 112 * s, s, t, lean); wolf(cf, W / 2 + lean * W * .1, top + 26 * s - 112 * s, s, t, lean, {snout: true}); }
    if (hero === 'talus') { const s = Z / 318; talus(cb, W / 2 + lean * W * .16, top + 34 * s, s, t, lean); const g = cb.createLinearGradient(0, top - 10, 0, top + 60 * s); g.addColorStop(0, '#0000'); g.addColorStop(1, '#000'); cb.globalCompositeOperation = 'destination-out'; cb.fillStyle = g; cb.fillRect(0, top - 10, W, 400); cb.globalCompositeOperation = 'source-over'; }
    if (hero === 'nightveil') { const s = Z / 322; night(cb, at, b.y + 2, s, t, at > W / 2 + 20 ? -1 : 1, lean); }
    cards.forEach((c, i) => { const r = box(c), tier = +(c.className.match(/(?:tier|gear)(\d)/)?.[1] || 0), up = i === held; cf.save(); if (up) { cf.shadowColor = {talus: '#ff8a1c', nightveil: '#8a5cff', oathless: '#ff2f45'}[hero]; cf.shadowBlur = 16 * px; } EDGE[hero](cf, r.x, r.y, r.w, r.h, RIM[hero][tier], T, B + i * 3); cf.restore(); });
    if (hero === 'talus') { const s = Math.min(.95, b.w / 330); hand(cf, b.x + 52 * s, b.y - 4, s, t, -1); hand(cf, b.x + b.w - 52 * s, b.y - 4, s, t, 1); }
  }; draw(performance.now());
}
