// Nightveil's cards: the moon, and what he does to it. A cut goes through it, the halves slide apart, smoke runs out, and it closes again
import {tuft, rnd, mix} from './ink-wolf.js';
const INK = '#07040f', ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }, LOOP = 5.2;
const ANG = [-.42, .5, -.95, .16, -.24];
function disc(c, r, B) {
  c.fillStyle = '#7f62d8'; c.fillRect(-r, -r, r * 2, r * 2); const n = Math.round(r / 1.9); for (let i = 0; i < n; i++) { const y = -r + i / n * 2 * r; tuft(c, -r * 1.25 + rnd(i * 3) * r, y + (rnd(i + B) - .5) * 1.5, -.07, r * (.8 + rnd(i * 3 + 1) * 1.5), r * (.012 + rnd(i * 3 + 2) * .032), .02, ['#a78cf5', '#c9b8ff', '#efe9ff', '#9576ea', '#dcd2ff'][i % 5]); }
  for (const [a, b, q] of [[-.36, -.3, .16], [.2, -.55, .09], [.38, .08, .22], [-.5, .3, .1], [-.06, .42, .13], [.02, -.1, .07]]) for (let i = 0; i < 9; i++) tuft(c, (a - q) * r + rnd(i + a * 9) * 6, (b - q * .7 + i * q * .18) * r, -.07, q * r * 2 * (.55 + .5 * rnd(i + b * 9)), q * r * .13, .03, i % 4 ? '#8465dc' : '#6a48c8');
  c.lineWidth = r * .03; c.strokeStyle = '#f4efff'; c.beginPath(); c.arc(0, 0, r * .985, 2.4, 5.3); c.stroke();
}
let store, held = -1;
export function moon(c, x, y, r, t, wide) {
  const T = Math.floor(t * 12) / 12, B = Math.floor(t * 12) % 3; if (!store) store = document.createElement('canvas'); const R = Math.ceil(r), key = R * 3 + B; if (held !== key) { store.width = store.height = R * 2 + 8; const s = store.getContext('2d'); s.translate(R + 4, R + 4); s.beginPath(); s.arc(0, 0, R, 0, 7); s.clip(); disc(s, R, B); held = key; }
  const turn = Math.floor(T / LOOP), p = T / LOOP - turn, a = ANG[turn % ANG.length], open = ease((p - .13) / .1) * (1 - ease((p - .62) / .3)), gap = open * r * .13, slide = open * r * .2, nx = -Math.sin(a), ny = Math.cos(a);
  // light round it, in rings of strokes
  for (let i = 0; i < 66; i++) { const q = i * 2.399, k = rnd(i + 5), d = r * (1.05 + .34 * k ** 1.5); tuft(c, x + Math.cos(q) * d, y + Math.sin(q) * d, q + 1.5, r * (.34 + .3 * rnd(i + 9)), r * .022 * (1.3 - k), .2, k > .5 ? 'rgba(75,43,166,.55)' : i % 3 ? 'rgba(122,85,232,.5)' : 'rgba(180,155,255,.5)'); }
  // cloud behind the lower half
  for (const s of [-1, 1]) { c.save(); c.translate(x + nx * gap * s * .5 + Math.cos(a) * slide * s * .5, y + ny * gap * s * .5 + Math.sin(a) * slide * s * .5); c.rotate(a); c.beginPath(); c.rect(-r * 1.1, s > 0 ? 0 : -r * 1.1, r * 2.2, r * 1.1); c.clip(); c.rotate(-a); c.drawImage(store, -R - 4, -R - 4); c.restore(); }
  // smoke runs out of the cut, and the wind takes it
  if (open > .01) { c.lineWidth = gap * .9; for (let i = 0; i < 64; i++) { const u = (rnd(i) - .5) * 1.9, X = x + Math.cos(a) * u * r, Y = y + Math.sin(a) * u * r, w = Math.sqrt(1 - u * u * .98), sway = Math.sin(T * 1.7 + i * .7) * .16; tuft(c, X - r * .06, Y, -.16 + sway + (rnd(i + 3) - .5) * .5, r * (.35 + 1.5 * rnd(i + 8) ** 2) * open * (.5 + .5 * w), r * (.022 + .05 * rnd(i + 6)) * open, -.16 + sway, i % 5 === 0 ? '#2a1660' : i % 7 === 0 ? '#4b2ba6' : INK); } }
  // the stroke that does it: there and gone
  if (p > .1 && p < .2) { const k = (p - .1) / .1, L = Math.min(wide * .46, r * 3.1); c.save(); c.translate(x, y); c.rotate(a); const from = -1 + 2 * Math.max(0, k - .45) / .55, to = Math.min(1, -1 + k / .35 * 2), m = (from + to) / 2, w = r * .09 * (1 - k * .7); for (const [q, f] of [[1.9, '#7a4dff'], [1, '#fff']]) { c.fillStyle = f; c.beginPath(); c.moveTo(from * L, 0); c.quadraticCurveTo(m * L, -w * q, to * L, 0); c.quadraticCurveTo(m * L, w * q * .5, from * L, 0); c.fill(); } c.restore(); }
}
// bats that cross the moon in a loose stream
export function bats(c, x, y, r, t, wide) {
  const T = Math.floor(t * 12) / 12; for (let i = 0; i < 26; i++) { const v = .045 + rnd(i) * .03, f = (T * v + rnd(i + 4)) % 1, X = x + (f - .5) * wide * 1.1, Y = y + Math.sin(f * 7 + i) * r * .28 + (rnd(i + 7) - .5) * r * 1.25 - Math.sin(f * 3.14) * r * .12, s = r * (.03 + .055 * rnd(i + 2)), w = Math.sin(T * 13 + i * 2) * .9; c.fillStyle = Math.hypot(X - x, Y - y) < r * .97 ? INK : i % 3 ? '#2a1660' : '#4b2ba6'; c.beginPath(); [[0, -.35], [.3, -.8], [.45, -.2], [1.3, -.9 * w - .3], [2.6, -.55 * w], [1.8, .3 - .3 * w], [1.1, .2], [.6, .6], [0, .9], [-.6, .6], [-1.1, .2], [-1.8, .3 - .3 * w], [-2.6, -.55 * w], [-1.3, -.9 * w - .3], [-.45, -.2], [-.3, -.8]].forEach((p, k) => k ? c.lineTo(X + p[0] * s, Y + p[1] * s) : c.moveTo(X + p[0] * s, Y + p[1] * s)); c.fill(); }
}
// low cloud along the edge of the cards, in long strokes
export function cloudbank(c, x, y, wide, high, t) {
  const T = Math.floor(t * 12) / 12; for (let i = 0; i < 70; i++) { const f = (rnd(i) + T * (.008 + .012 * rnd(i + 3))) % 1, X = x + (f - .5) * wide * 1.2, Y = y - high * .2 * rnd(i + 5) ** 1.6 + 8, fade = Math.sin(f * 3.14); tuft(c, X, Y, -.04 + Math.sin(T * .5 + i) * .03, wide * (.1 + .16 * rnd(i + 8)) * fade, 5 + 11 * rnd(i + 1) * fade, -.05, ['#07040f', '#120a28', '#1d1144', '#07040f', '#2a1660'][i % 5]); }
}
