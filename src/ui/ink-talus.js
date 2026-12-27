// Talus's cards: he hit the street and it rears up behind them like a wave, fire in its cracks, with a car on its back
import {tuft, rnd, mix} from './ink-wolf.js';
import {plume} from './ink-spirit.js';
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
// The street rears up like a wave. OUT is its back, IN the hollow under the crest, both from the ground to the tip: across in widths, up in heights. Slabs of road ride up it and break apart at the top
const OUT = [[-.66, -.12], [-.46, .06], [-.25, .3], [-.07, .66], [.09, .93], [.25, .96], [.36, .8], [.385, .58]], IN = [[.5, -.14], [.35, -.02], [.215, .13], [.155, .32], [.165, .5], [.225, .62], [.31, .645], [.365, .555]];
const along = (l, k) => { const f = Math.max(0, Math.min(.9999, k)) * (l.length - 1), i = Math.floor(f), u = f - i, p = j => l[Math.max(0, Math.min(l.length - 1, i + j))], g = z => { const [a, b, c, d] = [p(-1)[z], p(0)[z], p(1)[z], p(2)[z]]; return b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a))); }; return [g(0), g(1)]; };
const ROAD = ['#150d0a', '#2b1d17', '#463128', '#6b4c3a', '#a07850', '#e2bf8c', '#fff0cf'], DUST = ['#5a3c2c', '#8d6444', '#c49a68', '#f0d5a4'];
// x: the middle, y: the top of the cards, wide: how far it may spread, high: the room above, up: how far it has risen
export function street(c, x, y, wide, high, t, up = 1) {
  const T = Math.floor(t * 12) / 12, B = Math.floor(t * 12) % 3, few = wide < 560, w = few ? wide * 1.25 : Math.min(wide, high * 5.4), S = Math.min(high / 250, 1.25), X0 = x - (few ? wide * .02 : 0);
  // a point of the wave: k up along it, q from its back to its hollow
  const at = (k, q) => { const a = along(OUT, k), b = along(IN, k), roll = Math.sin(T * .8 - k * 5) * .022 * (1 - k * .3), lean = Math.sin(T * .42) * .022 * k * k; return [X0 + (mix(a[0], b[0], q) + lean - (1 - up) * .12 * k) * w, y + 22 - (mix(a[1], b[1], q) + roll + Math.sin(T * .42 + 1) * .02 * k) * high * .9 * (.12 + .88 * up)]; };
  const dir = (k, q) => { const a = at(k - .02, q), b = at(k + .02, q); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  // dust thrown up behind it
  for (const [k, l, wd, ph] of [[.3, 330, 46, 1], [.48, 380, 54, 3], [.64, 330, 40, 5], [.16, 280, 40, 7]]) { const [a, b] = at(k, .05); plume(c, a, b, dir(k, 0) - 1.5 - k * .7, l * S * up, wd * S, .7, ph, T * .7, DUST, .34 * up, 5); }
  // the fire under the road shows wherever the road has cracked
  const rim = []; for (let i = 0; i <= 30; i++) rim.push(at(i / 30, 0)); for (let i = 30; i >= 0; i--) rim.push(at(i / 30, 1)); const [hx, hy] = at(.62, .8), g = c.createRadialGradient(hx, hy, 10, hx, hy, w * .5); g.addColorStop(0, '#ffe08a'); g.addColorStop(.22, '#ff9a2a'); g.addColorStop(.55, '#d9480f'); g.addColorStop(1, '#5e1a06'); fill(c, rim, g);
  const N = 25, M = 9, flow = (T * .16) % 1, base = Math.floor(T * .16);
  for (let i = -1; i < N; i++) for (let m = 0; m < M; m++) {
    const id = (i - base) * 17 + m * 131, r = z => rnd(id + z), k0 = (i + flow) / N, km = k0 + .5 / N, sh = (m % 2) * .5 / N; if (km + sh < 0 || km > 1) continue;
    const broke = Math.max(0, (km - .5) / .5), q0 = m / M, q1 = (m + 1) / M, jit = z => (r(z) - .5) * .28, C = at(km + sh, (q0 + q1) / 2), size = .97 - broke * .26 - r(9) * .07, turn = broke * (r(4) - .5) * .8, lift = broke * broke * 12 * S * (r(5) - .2);
    const P = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b], z) => { const p = at(k0 + sh + (a + jit(z)) / N, mix(q0, q1, b + jit(z + 4) * .8)), dx = (p[0] - C[0]) * size, dy = (p[1] - C[1]) * size, co = Math.cos(turn), si = Math.sin(turn); return [C[0] + dx * co - dy * si, C[1] + dx * si + dy * co - lift]; });
    const qm = (q0 + q1) / 2, light = 3.1 - qm * 4.2 + broke * 1.1 + (r(6) - .5) * 1.3 + (qm > .7 ? (qm - .7) * 4 : 0), tone = Math.max(0, Math.min(5, light)), d = dir(km, qm);
    fill(c, P, ROAD[Math.floor(tone)]); c.save(); path(c, P); c.clip(); const L = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), D = Math.hypot(P[3][0] - P[0][0], P[3][1] - P[0][1]);
    for (let e = 0; e < 7; e++) { const a = rnd(id + e * 3 + 20), b = (e + rnd(id + e + 40)) / 7; tuft(c, mix(mix(P[0][0], P[1][0], a * .6), mix(P[3][0], P[2][0], a * .6), b), mix(mix(P[0][1], P[1][1], a * .6), mix(P[3][1], P[2][1], a * .6), b), d + (rnd(id + e + 60 + B * 7) - .5) * .2, L * (.4 + .5 * rnd(id + e + 50)), Math.max(1.2, D * .07), .05, ROAD[Math.max(0, Math.min(6, Math.round(tone + (b < .4 ? 1.5 : -1))))]); }
    // the painted line down the middle of the road
    if (m === 3 && (((i - base) % 2) + 2) % 2) fill(c, [[0, .26], [1, .26], [1, .74], [0, .74]].map(([a, b]) => [mix(mix(P[0][0], P[1][0], a), mix(P[3][0], P[2][0], a), b), mix(mix(P[0][1], P[1][1], a), mix(P[3][1], P[2][1], a), b)]), broke > .2 ? '#ffe7b0' : '#ffb02e'); c.restore();
    tuft(c, P[0][0], P[0][1], Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0]), L, 1.8 * S, 0, qm > .72 ? '#ff9a2a' : ROAD[Math.min(6, Math.floor(tone) + 2)]);
  }
  // what breaks off the crest hangs in front of it, and turns
  for (let i = 0; i < (few ? 12 : 26); i++) { const f = (T * (.035 + rnd(i) * .03) + rnd(i + 7)) % 1, k = .62 + rnd(i + 3) * .38, [a, b] = at(k, .1 + rnd(i + 5) * .6), X = a + f * w * (.03 + .24 * rnd(i + 11)), Y = b - Math.sin(f * Math.PI * .85) * high * .2 * rnd(i + 13) + f * f * high * .5, z = (7 + 24 * rnd(i + 17) ** 2) * S * Math.sin(Math.PI * Math.min(1, f * 1.1 + .05)) * up; if (z < 1) continue; const l = Array.from({length: 5}, (_, e) => { const o = e * 1.257 + T * (.4 + rnd(i)) + i, R = z * (.75 + .5 * rnd(i * 5 + e)); return [X + Math.cos(o) * R, Y + Math.sin(o) * R * .8]; }); fill(c, l, ROAD[1 + i % 3]); fill(c, [l[0], l[1], [X, Y]], i % 3 ? '#ff9a2a' : ROAD[5]); fill(c, [l[1], l[2], [X, Y]], ROAD[4]); tuft(c, X, Y, 2.6 + rnd(i), z * 3.4, z * .3, .2, 'rgba(255,154,42,.55)'); }
  // the car goes up with it, and the hydrant and the manhole cover come down
  const ride = (kind, X, Y, a, z) => { c.save(); c.translate(X, Y); c.rotate(a); c.scale(z, z); THING[kind](c, B); c.restore(); }; const ck = few ? .53 : .41, [ax, ay] = at(ck, 0), ca = dir(ck, 0);
  ride('car', ax - 26 * S, ay - 30 * S + Math.sin(T * 1.1) * 6 * S, ca + .1 + Math.sin(T * .7) * .07, S * (few ? .62 : .94) * up);
  const [bx, by] = at(1, .5); ride('cover', bx + w * .075, by + 24 * S + Math.sin(T * .9) * 8 * S, T * .5, S * (few ? .42 : .6) * up); if (!few) ride('hydrant', bx + w * .03, by - high * .3 + Math.sin(T * .8 + 2) * 8 * S, .7 + Math.sin(T * .6) * .15, S * .62 * up);
}
