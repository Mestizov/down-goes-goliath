// Talus's cards: the moment after the punch. What stood in the street hangs in the air, cut into wood: black, with the light gouged out of it
import {tuft, rnd, mix} from './ink-wolf.js';
const K = '#0d0806', W = '#f6e3c2', O = '#ff8a1c', R = '#c4470c';
const path = (c, l) => { c.beginPath(); l.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
const fill = (c, l, f) => { path(c, l); c.fillStyle = f; c.fill(); };
// a black shape with cuts of light along it: from is where the light falls off, 0 to 1 down its height
function cut(c, l, {a = 1.75, len = 26, gap = 8, w = 3.4, edge = W, warm = 4, to = .55, row = len * .8, n = 0, j = 0} = {}) {
  fill(c, l, K); const xs = l.map(p => p[0]), ys = l.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  c.save(); path(c, l); c.clip(); for (let y = y0 - 4, r = 0; y < mix(y0, y1, to); y += row, r++) for (let x = x0 - 6, i = 0; x < x1 + 6; x += gap, i++) { const q = rnd(n + i * 7 + r * 31); const h = (y - y0) / (y1 - y0) / to; if (q < h * .7) continue; tuft(c, x + q * gap * .5 + j * (rnd(i + r + j * 9) - .5), y + (row > 12 ? (r % 2) * 5 + q * 5 : 0), a, len * (.6 + .6 * q) * (1 - h * .4), w * (1 - h * .35), row > 12 ? .1 : .02, (i + r) % warm === 2 ? O : h > .6 ? R : edge); } c.restore();
  c.strokeStyle = K; c.lineWidth = 4; c.lineJoin = 'round'; path(c, l); c.stroke();
}
const disc = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, ring = (c, x, y, r, w, f) => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); };
const THING = {
  car(c, j) {
    cut(c, [[-128, 6], [-122, -22], [-84, -30], [-52, -62], [34, -64], [66, -32], [112, -24], [130, -2], [128, 22], [-126, 24]], {j, a: .05, len: 62, gap: 46, row: 6.5, w: 2.3, to: 1, n: 3});
    fill(c, [[-70, -30], [-46, -55], [-12, -56], [-12, -30]], O); fill(c, [[-4, -30], [-4, -56], [30, -57], [52, -31]], '#ffd98a'); fill(c, [[-56, -31], [-40, -52], [-32, -52], [-48, -31]], '#fff8e4'); fill(c, [[8, -31], [20, -55], [28, -55], [16, -31]], '#fff8e4');
    fill(c, [[112, -20], [128, -8], [126, 2], [110, -4]], '#fff3dc'); fill(c, [[-124, -14], [-112, -16], [-114, 0], [-126, 0]], R); c.fillStyle = K; c.fillRect(-126, 8, 254, 5); c.fillStyle = W; c.fillRect(-8, -20, 14, 3.5);
    for (const x of [-76, 78]) { disc(c, x, 24, 27, K); ring(c, x, 24, 19, 3, W); disc(c, x, 24, 10, O); for (let i = 0; i < 6; i++) tuft(c, x, 24, i * 1.047 + .3, 17, 2.4, 0, K); }
    for (let i = 0; i < 5; i++) tuft(c, 128 + i * 2, -14 + i * 7, -.2 + i * .12, 60 + i * 5, 3, 0, i % 2 ? O : '#fff3dc');
  },
  hydrant(c, j) { cut(c, [[-24, 60], [-22, -30], [-28, -34], [-24, -46], [-12, -66], [12, -66], [24, -46], [28, -34], [22, -30], [24, 60]], {j, len: 26, gap: 60, row: 7, w: 2.6, to: 1.3, n: 9, a: .22}); cut(c, [[-44, -14], [-22, -16], [-22, 10], [-44, 8]], {j, gap: 6, len: 14, n: 4}); cut(c, [[44, -14], [22, -16], [22, 10], [44, 8]], {j, gap: 6, len: 14, n: 5}); disc(c, 0, -2, 14, K); ring(c, 0, -2, 11, 3, W); disc(c, 0, -2, 5, O); cut(c, [[-34, 58], [34, 58], [36, 72], [-36, 72]], {j, gap: 7, len: 10, n: 6}); for (let i = 0; i < 9; i++) tuft(c, -20 + i * 5, 74, 1.2 + i * .09 + j * .05, 34 + rnd(i) * 44, 5, .2, i % 3 ? '#ffd98a' : W); },
  cover(c, j) { disc(c, 0, 0, 52, K); ring(c, 0, 0, 46, 3, W); ring(c, 0, 0, 33, 2.500, O); for (let i = 0; i < 16; i++) tuft(c, Math.cos(i * .3927) * 36, Math.sin(i * .3927) * 36, i * .3927, 9, 3, 0, i > 8 ? W : R); for (let y = -3; y < 4; y++) for (let x = -3; x < 4; x++) if (Math.hypot(x, y) < 3.2) { c.fillStyle = (x + y) % 2 ? O : W; c.fillRect(x * 8 - 2.500, y * 8 - 2.500, 5, 5); } },
  light(c, j) { cut(c, [[-24, -62], [24, -62], [24, 62], [-24, 62]], {j, a: .12, len: 17, gap: 34, row: 7, to: 1.4, n: 11}); for (const [y, f] of [[-38, R], [0, O], [38, '#ffd98a']]) { disc(c, 0, y, 16, K); disc(c, 0, y, 12, f); tuft(c, -8, y - 5, .3, 13, 3, .3, '#fff8e4'); } for (const [y, s] of [[62, 1], [-62, -1]]) { fill(c, [[-5, y], [5, y], [4, y + s * 40], [12, y + s * 46], [-4, y + s * 56], [-2, y + s * 40]], K); tuft(c, 0, y + s * 4, s * 1.57, 34, 2.4, 0, W); } },
  road(c, j) { cut(c, [[-110, -18], [-84, -34], [-30, -28], [20, -38], [84, -30], [116, -10], [82, 4], [96, 22], [30, 34], [6, 20], [-40, 36], [-72, 12], [-104, 10]], {j, len: 20, gap: 8, to: .75, n: 21}); fill(c, [[-76, -16], [-34, -14], [-36, -6], [-80, -8]], O); fill(c, [[-6, -14], [36, -18], [36, -9], [-8, -5]], O); fill(c, [[60, -19], [92, -16], [86, -8], [60, -10]], O); },
  brick(c, j, n) { cut(c, Array.from({length: 7}, (_, i) => { const a = i * .8976, r = 20 + rnd(n + i) * 16; return [Math.cos(a) * r, Math.sin(a) * r * .8]; }), {j, len: 13, gap: 6, to: .7, n}); }
};
//      what      where, across and up     size, tilt
const SCENE = [['road', -.4, .34, .8, -.35], ['cover', -.255, .8, .72, .3], ['car', -.1, .52, 1.12, -.3], ['hydrant', .115, .7, .82, .5], ['light', .245, .4, .78, -.42], ['road', .4, .7, .72, .3], ['brick', -.33, .72, .8, 0], ['brick', -.18, .2, .9, 0], ['brick', .04, .2, .7, 0], ['brick', .17, .24, 1, 0], ['brick', .33, .24, .8, 0], ['brick', .33, .92, .6, 0], ['brick', -.45, .8, .7, 0], ['brick', .465, .3, .7, 0]];
// x: the middle, y: the top of the cards, wide: how far it may spread, high: the room above
export function street(c, x, y, wide, high, t, up = 1) {
  const T = Math.floor(t * 12) / 12, B = Math.floor(t * 12) % 3, few = wide < 560;
  // the blow itself, still in the air
  for (let i = 0; i < 74; i++) { const a = -Math.PI * (.03 + .94 * i / 73), r = rnd(i + 3), d = high * (.35 + .5 * r), X = x + Math.cos(a) * wide * .3; tuft(c, X, y + 14, Math.atan2(-Math.sin(-a) * high * 1.1, Math.cos(a) * wide * .4) , (d + 40) * up, 3 + r * 6, .02 * (rnd(i + B * 40) - .5), i % 5 === 0 ? 'rgba(246,227,194,.34)' : i % 2 ? 'rgba(196,71,12,.42)' : 'rgba(13,8,6,.8)'); }
  SCENE.forEach(([k, px, py, s, tilt], i) => { if (few && (i === 0 || i === 5 || i === 4 || i > 9)) return; const S = Math.min(high / 250, 1.25) * s, spread = few ? 1.55 : 1, hang = Math.sin(T * .9 + i * 1.9) * 7 * S, u = 1 - (1 - up) ** 2; c.save(); c.translate(x + px * wide * spread, y + 20 - (py * high * .86 + 24) * u + hang + (1 - u) * 60); c.rotate(tilt * u + Math.sin(T * .55 + i * 2.3) * .09 + (k === 'cover' ? T * .25 : 0) + (1 - up) * 2); c.scale(S, S); THING[k](c, B, i * 13 + 5); c.restore(); });
  // grit that rises slowly
  for (let i = 0; i < 34; i++) { const f = (T * (.05 + rnd(i) * .07) + rnd(i + 9)) % 1, X = x + (rnd(i + 20) - .5) * wide, s = 2 + rnd(i + 2) * 4; tuft(c, X, y - f * high * 1.05, i + T, s * 2.2 * (1 - f), s * (1 - f), .1, [W, O, K][i % 3]); }
}
