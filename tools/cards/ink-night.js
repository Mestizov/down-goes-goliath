// Nightveil's cards: the moon, and what he does to it. A cut goes through it, the halves slide apart, smoke runs out, and it closes again
import {mix} from './ink-wolf.js';
import {tuft, rnd} from '../../src/ui/brush.js';
const INK = '#07040f';
function disc(c, r, B) {
  c.fillStyle = '#7f62d8'; c.fillRect(-r, -r, r * 2, r * 2); const n = Math.round(r / 1.9); for (let i = 0; i < n; i++) { const y = -r + i / n * 2 * r; tuft(c, -r * 1.25 + rnd(i * 3) * r, y + (rnd(i + B) - .5) * 1.5, -.07, r * (.8 + rnd(i * 3 + 1) * 1.5), r * (.012 + rnd(i * 3 + 2) * .032), .02, ['#a78cf5', '#c9b8ff', '#efe9ff', '#9576ea', '#dcd2ff'][i % 5]); }
  for (const [a, b, q] of [[-.36, -.3, .16], [.2, -.55, .09], [.38, .08, .22], [-.5, .3, .1], [-.06, .42, .13], [.02, -.1, .07]]) for (let i = 0; i < 9; i++) tuft(c, (a - q) * r + rnd(i + a * 9) * 6, (b - q * .7 + i * q * .18) * r, -.07, q * r * 2 * (.55 + .5 * rnd(i + b * 9)), q * r * .13, .03, i % 4 ? '#8465dc' : '#6a48c8');
  c.lineWidth = r * .03; c.strokeStyle = '#f4efff'; c.beginPath(); c.arc(0, 0, r * .985, 2.4, 5.3); c.stroke();
}
// the moon by itself, and the light round it in rings of strokes
export function moon(c, x, y, r) { c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip(); disc(c, r, 1); c.restore(); }
export function halo(c, x, y, r) { for (let i = 0; i < 66; i++) { const q = i * 2.399, k = rnd(i + 5), d = r * (1.05 + .34 * k ** 1.5); tuft(c, x + Math.cos(q) * d, y + Math.sin(q) * d, q + 1.5, r * (.34 + .3 * rnd(i + 9)), r * .022 * (1.3 - k), .2, k > .5 ? 'rgba(75,43,166,.55)' : i % 3 ? 'rgba(122,85,232,.5)' : 'rgba(180,155,255,.5)'); } }
// the smoke that runs out of a cut of angle a, and the wind takes it
export function smoke(c, x, y, r, a) { for (let i = 0; i < 64; i++) { const u = (rnd(i) - .5) * 1.9, X = x + Math.cos(a) * u * r, Y = y + Math.sin(a) * u * r, w = Math.sqrt(1 - u * u * .98), sway = Math.sin(i * .7) * .16; tuft(c, X - r * .06, Y, -.16 + sway + (rnd(i + 3) - .5) * .5, r * (.35 + 1.5 * rnd(i + 8) ** 2) * (.5 + .5 * w), r * (.022 + .05 * rnd(i + 6)), -.16 + sway, i % 5 === 0 ? '#2a1660' : i % 7 === 0 ? '#4b2ba6' : INK); } }
// a bat, w: its wings, from -1 to 1
export function bat(c, X, Y, s, w) { c.fillStyle = INK; c.beginPath(); [[0, -.35], [.3, -.8], [.45, -.2], [1.3, -.9 * w - .3], [2.6, -.55 * w], [1.8, .3 - .3 * w], [1.1, .2], [.6, .6], [0, .9], [-.6, .6], [-1.1, .2], [-1.8, .3 - .3 * w], [-2.6, -.55 * w], [-1.3, -.9 * w - .3], [-.45, -.2], [-.3, -.8]].forEach((p, k) => k ? c.lineTo(X + p[0] * s, Y + p[1] * s) : c.moveTo(X + p[0] * s, Y + p[1] * s)); c.fill(); }
// low cloud along the edge of the cards, in long strokes
export function cloudbank(c, x, y, wide, high, t) {
  const T = Math.floor(t * 12) / 12; for (let i = 0; i < 70; i++) { const f = (rnd(i) + T * (.008 + .012 * rnd(i + 3))) % 1, X = x + (f - .5) * wide * 1.2, Y = y - high * .2 * rnd(i + 5) ** 1.6 + 8, fade = Math.sin(f * 3.14); tuft(c, X, Y, -.04 + Math.sin(T * .5 + i) * .03, wide * (.1 + .16 * rnd(i + 8)) * fade, 5 + 11 * rnd(i + 1) * fade, -.05, ['#07040f', '#120a28', '#1d1144', '#07040f', '#2a1660'][i % 5]); }
}
