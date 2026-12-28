// Talus's cards: he hit the street and it rears up behind them like a wave, fire in its cracks, and his fist comes up through it
import {mix} from './ink-wolf.js';
import {tuft, rnd} from '../../src/ui/brush.js';
import {plume} from './ink-spirit.js';
const O = '#ff8a1c';
const path = (c, l) => { c.beginPath(); l.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
const fill = (c, l, f) => { path(c, l); c.fillStyle = f; c.fill(); };
// his skin, from shadow to light
const SKIN = ['#1a0a0c', '#4c2018', '#87432c', '#bd6a42', '#e59a68', '#ffcb98', '#fff1d6'], INK = '#0d0508';
// his fist, knuckles up, the back of the hand to us: flat planes and hard black shadows, like his portrait. 0, 0 is its middle; it is 240 across. hot: how much the knuckles glow
export function fist(c, T, B, hot) {
  const S = SKIN, arm = [[-60, 96], [-96, 150], [-122, 226], [-128, 330], [-112, 1100], [112, 1100], [124, 330], [112, 226], [86, 156], [64, 96]], hand = [[-64, 112], [-84, 62], [-108, 14], [-114, -40], [-100, -92], [-78, -124], [-44, -132], [-27, -120], [-12, -142], [22, -144], [35, -128], [50, -138], [78, -130], [86, -114], [102, -112], [118, -84], [118, -34], [100, 24], [80, 66], [66, 112]];
  c.lineJoin = 'round'; for (const l of [arm, hand]) { path(c, l); c.strokeStyle = INK; c.lineWidth = 13; c.stroke(); }
  // forearm: the lit side, the long muscle, the dark side
  fill(c, arm, S[3]); fill(c, [[-60, 96], [-96, 150], [-122, 226], [-128, 330], [-112, 1100], [-60, 1100], [-84, 300], [-70, 200], [-36, 120]], S[4]); fill(c, [[-62, 104], [-92, 154], [-114, 228], [-116, 300], [-96, 240], [-72, 170], [-46, 116]], S[5]); fill(c, [[20, 100], [64, 96], [86, 156], [112, 226], [124, 330], [112, 1100], [10, 1100], [44, 320], [60, 230], [40, 160]], S[1]); fill(c, [[8, 110], [24, 170], [18, 260], [-14, 400], [-30, 400], [-4, 250], [-2, 160]], S[2]); fill(c, [[-20, 130], [-12, 200], [-34, 330], [-46, 330], [-30, 210]], INK); fill(c, [[60, 128], [84, 190], [100, 260], [104, 330], [86, 260], [66, 190]], S[2]);
  // the back of the hand
  fill(c, hand, S[3]); fill(c, [[-70, 70], [-60, 0], [-74, -70], [-40, -92], [-6, -60], [-16, 30], [-34, 108]], S[4]); fill(c, [[-52, 10], [-62, -62], [-40, -84], [-22, -56], [-34, 34], [-50, 70]], S[5]); fill(c, [[118, -84], [118, -34], [100, 24], [80, 66], [66, 112], [10, 112], [30, 60], [56, 10], [70, -50], [92, -94]], S[1]); fill(c, [[14, 104], [30, 46], [44, -20], [40, -78], [58, -84], [66, -40], [46, 40], [30, 108]], S[2]); fill(c, [[104, -60], [108, -30], [92, 18], [74, 50], [90, 0]], '#c4470c');
  // valleys between the tendons, and the wrist
  for (const [x, y, a, l, w] of [[-27, -118, 1.52, 150, 13], [35, -126, 1.78, 156, 14], [86, -112, 1.98, 142, 13]]) tuft(c, x, y, a, l, w, .05, INK); for (const [x, y, a, l, w, k] of [[-14, -92, 1.6, 120, 6, 6], [-54, -84, 1.42, 104, 7, 6], [48, -96, 1.84, 96, 5, 4]]) tuft(c, x, y, a, l, w, .05, S[k]); fill(c, [[-66, 108], [-30, 92], [4, 98], [34, 88], [68, 108], [36, 104], [4, 114], [-30, 106]], INK);
  // knuckles: a lit cap, a black fold under it, and heat in the cracks
  for (const [x, y, w, k] of [[-62, -108, 32, 5], [4, -122, 34, 5], [62, -116, 28, 4], [102, -94, 18, 2]]) { fill(c, [[x - w, y + 8], [x - w * .6, y - 18], [x, y - 22], [x + w * .7, y - 17], [x + w, y + 4], [x + w * .5, y + 22], [x - w * .4, y + 24]], S[k]); fill(c, [[x - w * .8, y + 2], [x - w * .45, y - 14], [x + w * .1, y - 17], [x - w * .1, y - 2], [x - w * .5, y + 10]], S[Math.min(6, k + 1)]); fill(c, [[x - w * .5, y + 22], [x + w * .1, y + 27], [x + w * .8, y + 14], [x + w * .2, y + 38]], INK); }
  // the thumb, folded against the side
  const th = [[-70, 58], [-112, 34], [-136, -8], [-138, -56], [-116, -84], [-90, -78], [-84, -44], [-88, -10], [-60, 24]]; path(c, th); c.lineWidth = 9; c.stroke(); fill(c, th, S[3]); fill(c, [[-112, 34], [-136, -8], [-138, -56], [-116, -84], [-108, -50], [-114, -10], [-94, 30]], S[5]); fill(c, [[-134, -26], [-132, -58], [-118, -76], [-116, -50], [-122, -18]], S[6]); fill(c, [[-90, -78], [-84, -44], [-88, -10], [-60, 24], [-70, 58], [-92, 12], [-100, -30]], S[1]); tuft(c, -134, -24, .3, 34, 6, .2, INK);
  // brushed edges, so that it belongs to the rest
  for (let i = 0; i < 26; i++) tuft(c, mix(-60, 60, rnd(i)) + (rnd(i + B * 9) - .5) * 2, mix(-40, 90, rnd(i + 3)), 1.55 + (rnd(i + 5) - .5) * .3, 26 + 26 * rnd(i + 7), 2.6, .08, S[[2, 6, 1, 4][i % 4]]);
  c.save(); c.globalCompositeOperation = 'lighter'; for (const [x, y] of [[-29, -118], [34, -126], [86, -112]]) { const r = 24 + hot * 46, g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(255,190,90,${.3 + hot * .6})`); g.addColorStop(1, 'rgba(255,90,10,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } c.restore(); for (const [x, y] of [[-29, -116], [34, -124], [86, -110]]) for (let e = 0; e < 4; e++) tuft(c, x, y, e * 1.571 + .2, (16 + hot * 34) * (e % 2 ? .6 : 1), 4 + hot * 3, 0, '#fff1c4');
}

// The street rears up like a wave. OUT is its back, IN the hollow under the crest, both from the ground to the tip: across in widths, up in heights. Slabs of road ride up it and break apart at the top
const OUT = [[-.66, -.12], [-.46, .06], [-.25, .3], [-.07, .66], [.09, .93], [.25, .96], [.36, .8], [.385, .58]], IN = [[.5, -.14], [.35, -.02], [.215, .13], [.155, .32], [.165, .5], [.225, .62], [.31, .645], [.365, .555]];
const along = (l, k) => { const f = Math.max(0, Math.min(.9999, k)) * (l.length - 1), i = Math.floor(f), u = f - i, p = j => l[Math.max(0, Math.min(l.length - 1, i + j))], g = z => { const [a, b, c, d] = [p(-1)[z], p(0)[z], p(1)[z], p(2)[z]]; return b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a))); }; return [g(0), g(1)]; };
const ROAD = ['#150d0a', '#2b1d17', '#463128', '#6b4c3a', '#a07850', '#e2bf8c', '#fff0cf'], DUST = ['#5a3c2c', '#8d6444', '#c49a68', '#f0d5a4'];
// x: the middle, y: the top of the cards, wide: how far it may spread, high: the room above, up: how far it has risen
// part: 'road' is the wave and the blast behind the fist, 'bits' what breaks off its crest, 'plates' the slabs round his arm
export function street(c, x, y, wide, high, t, part) {
  const up = 1;
  const T = Math.floor(t * 12) / 12, B = Math.floor(t * 12) % 3, few = wide < 560, w = few ? wide * 1.25 : Math.min(wide, high * 5.4), S = Math.min(high / 250, 1.25), X0 = x - (few ? wide * .02 : 0);
  // a point of the wave: k up along it, q from its back to its hollow
  const at = (k, q) => { const a = along(OUT, k), b = along(IN, k), roll = Math.sin(T * .8 - k * 5) * .022 * (1 - k * .3), lean = Math.sin(T * .42) * .022 * k * k; return [X0 + (mix(a[0], b[0], q) + lean - (1 - up) * .12 * k) * w, y + 22 - (mix(a[1], b[1], q) + roll + Math.sin(T * .42 + 1) * .02 * k) * high * .9 * (.12 + .88 * up)]; };
  const dir = (k, q) => { const a = at(k - .02, q), b = at(k + .02, q); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const road = () => {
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
  };
  // what breaks off the crest hangs in front of it, and turns
  if (part === 'bits') for (let i = 0; i < 26; i++) { const f = (T * (.035 + rnd(i) * .03) + rnd(i + 7)) % 1, k = .62 + rnd(i + 3) * .38, [a, b] = at(k, .1 + rnd(i + 5) * .6), X = a + f * w * (.03 + .24 * rnd(i + 11)), Y = b - Math.sin(f * Math.PI * .85) * high * .2 * rnd(i + 13) + f * f * high * .5, z = (7 + 24 * rnd(i + 17) ** 2) * S * Math.sin(Math.PI * Math.min(1, f * 1.1 + .05)) * up; if (z < 1) continue; const l = Array.from({length: 5}, (_, e) => { const o = e * 1.257 + T * (.4 + rnd(i)) + i, R = z * (.75 + .5 * rnd(i * 5 + e)); return [X + Math.cos(o) * R, Y + Math.sin(o) * R * .8]; }); fill(c, l, ROAD[1 + i % 3]); fill(c, [l[0], l[1], [X, Y]], i % 3 ? '#ff9a2a' : ROAD[5]); fill(c, [l[1], l[2], [X, Y]], ROAD[4]); tuft(c, X, Y, 2.6 + rnd(i), z * 3.4, z * .3, .2, 'rgba(255,154,42,.55)'); }
  // where his fist comes up through the road
  const z = high / 372, fx = X0 - .1 * w, shock = 0;
  if (part === 'road') { road();
  for (let i = 0; i < 46; i++) { const a = -Math.PI * (.04 + .92 * i / 45), r = rnd(i * 3 + 1); tuft(c, fx + Math.cos(a) * 60 * z, y + 14 + Math.sin(a) * 20 * z, a, (150 + 190 * r) * z * up * (1 + shock * .5), (6 + 9 * rnd(i + 4)) * z, (rnd(i + B * 40) - .5) * .02, [ROAD[0], '#d9480f', ROAD[0], '#ffb02e', ROAD[1]][i % 5]); }
  for (const m of [-1, 1]) plume(c, fx + m * 90 * z, y + 8, -Math.PI / 2 + m * .75, 260 * z * up, 44 * z, .8, 3 + m, T, DUST, .5 * up, 5);
  }
  // plates of road stand up round his arm, fire on their edges
  if (part === 'plates') for (const [k, l, wd, n] of [[-.98, 120, 74, 1], [.98, 126, 70, 2], [-.72, 116, 66, 3], [.74, 104, 72, 4], [-.44, 84, 64, 5], [.46, 90, 60, 6], [-.12, 58, 70, 7], [.18, 62, 58, 8]]) { const a = -Math.PI / 2 + k * 1.02 + shock * k * .16 + Math.sin(T * .9 + n) * .015, X = fx + k * 128 * z, Y = y + 12 + (1 - Math.abs(k)) * 6 * z, L = l * z * up * (1 + shock * .12), h = wd * z / 2, A = [Math.cos(a), Math.sin(a)], pt = (u, v) => [X + A[0] * L * u - A[1] * h * v, Y + A[1] * L * u + A[0] * h * v], top = [pt(0, -1), pt(.8 + rnd(n) * .14, -1.05), pt(1, -.2), pt(.88, .3 + rnd(n + 2) * .3), pt(.94, 1), pt(0, 1)]; fill(c, top.map(([a, b]) => [a - k * 12 * z, b + 7 * z]), '#ff8a1c'); fill(c, top.map(([a, b]) => [a - k * 5 * z, b + 3 * z]), INK); fill(c, top, ROAD[n < 3 ? 1 : 2]); fill(c, [pt(0, -1), pt(.8, -1), pt(.95, -.4), pt(.5, -.3), pt(0, -.5)], ROAD[3]); for (let e = 0; e < 7; e++) { const [p, q] = pt(rnd(n * 9 + e) * .6, mix(-.8, .7, e / 6)); tuft(c, p, q, a, L * .35, 2.2 * z + .5, .04, ROAD[e % 3 ? 4 : 0]); } if (n % 3 === 0) fill(c, [pt(.15, .05), pt(.7, .02), pt(.7, .32), pt(.15, .35)], '#ffb02e'); }
}
const soft = v => v * v * (3 - 2 * v);
