import {Hero, Build, finish, B, PIV, WHITE, hex, at, mix, sat, smooth, T, RX, RY, RZ, S, mul, ap, turnTo, held} from './hero3d.js';
// Nightveil in three dimensions, read off the ETTA 07 sheet the way Talus was read off his: one unit is one pixel of the turnaround (255 tall
// with the ears), and the cloak, the cape over the shoulders, the cowl and the armour wear the sheet's own pixels (tools/sheet/night-skin.html).
// The cloak is cloth: 17 columns round the body, cut into the sheet's long and short points. Poses can also throw it open like wings (fl) or
// draw it shut in front (wr).
const {sin, cos, PI, min, max, abs, hypot, atan2} = Math, TAU = PI * 2, D = PI / 180, N = 1024;
const AT = {back: [912, 136, 0, 0, 2.4], front: [322, 136, 360, 0, 2.4], faceF: [366, 482, 772, 0, 2.8], faceS: [558, 482, 772, 236, 2.8], faceB: [653, 474, 772, 468, 2.8], shell: [374, 648, 0, 500, 2.6], boot: [626, 742, 270, 500, 2.6], leg: [428, 250, 540, 470, 2.6]};
const uv = (part, x, y) => { const [sx, sy, u, v, k] = AT[part]; return [(u + (x - sx) * k) / N, (v + (y - sy) * k) / N]; };
const COAL = hex('#26222f'), COAL2 = hex('#191621'), PLUM = hex('#604e8c'), LILAC = hex('#a58ad4'), SHADE = hex('#3b3057'), EYE = hex('#f5e25a'), STEEL = hex('#c9c6de'), BR = [1.22, 1.2, 1.26], DIM = [.8, .78, .86], BLADE = 13;

export function buildNight() {
  const b = new Build();
  // ── head: a smooth dark cowl, the sheet's front, side and back wrapped round it
  const HD = [[209, 3.6, 7.6, -5], [213, 6, 9, -7.5], [218, 8.2, 10.2, -10], [223, 9.3, 11, -12], [228, 9.7, 11, -12.8], [233, 9, 9.8, -12], [237, 6.8, 7, -9], [239.6, 2.4, 2.4, -3.4]];
  const ring = (a0, a1, n, tex) => b.grid(HD.length, n, (i, j) => { const [y, w, f, r] = HD[i], a = mix(a0, a1, j / (n - 1)), c = cos(a), s = sin(a); return [[s * w, y, (c > 0 ? c * f : c * -r) + 1], tex(s * w, y, c > 0 ? c * f : c * -r), BR, 0, B.head]; });
  const hy = (y, t, u) => t + (239.6 - y) / 30.6 * (u - t);
  ring(-52 * D, 52 * D, 9, (X, y) => uv('faceF', 393.5 + X * 2.55, hy(y, 488.5, 561))); ring(52 * D, 140 * D, 6, (X, y, z) => uv('faceS', 590 - z * 2.5, hy(y, 488, 556))); ring(-140 * D, -52 * D, 6, (X, y, z) => uv('faceS', 590 - z * 2.5, hy(y, 488, 556))); ring(140 * D, 220 * D, 7, (X, y) => uv('faceB', 684 - X * 2.7, hy(y, 479, 534)));
  // the ears: tall, thin, a little back. Plum on the inside edge, coal outside
  for (const s of [-1, 1]) { const base = [[s * 3.4, 233.5, 3.6], [s * 9.9, 221, 1.5], [s * 8.8, 224, -8.5], [s * 4.6, 233.5, -7]], id = base.map((p, i) => b.vert(p, WHITE, i === 0 || i === 3 ? PLUM : COAL, 0, B.head)), t = b.vert([s * 10.4, 266, -5.5], WHITE, COAL2, 0, B.head); for (let i = 0; i < 4; i++) { const p = id[i], q = id[(i + 1) % 4]; if (s > 0) b.tri(p, t, q); else b.tri(p, q, t); } }
  // the eyes: the one bright thing on them. A slanted slit on the mask, and again a little higher so they can be seen from above
  for (const s of [-1, 1]) { const q = [[2.7, 219, 11.7], [6.6, 221.4, 9.6], [8.9, 226.6, 7.2], [4.6, 223, 11.2]].map(p => b.vert([s * p[0], p[1], p[2]], WHITE, EYE, 3, B.head)); b.tri(q[0], q[1], q[2], 1); b.tri(q[0], q[2], q[3], 1); }
  // ── collar: stands up behind the head and falls open in front
  const CA = [22, 42, 64, 90, 118, 150, 180, 210, 242, 270, 296, 318, 338], top = [205, 213, 222, 223, 221, 221, 220, 221, 221, 223, 222, 213, 205];
  b.grid(3, CA.length, (i, j) => { const a = CA[j] * D, u = i / 2, w = mix(14.5, 25, u), d = cos(a) > 0 ? mix(14, 17, u) : mix(12, 27, u), y = mix(200, top[j], u); return [[sin(a) * w, y, cos(a) * d - 1], WHITE, i === 2 ? PLUM : j % 3 === 0 ? SHADE : COAL, 2, B.chest]; }, true, true);
  b.grid(2, CA.length, (i, j) => { const a = CA[j] * D, w = 25 + i * .8, d = cos(a) > 0 ? 17 : 27 + i; return [[sin(a) * w, top[j] + i * 1.8, cos(a) * d - 1], WHITE, i ? LILAC : PLUM, 0, B.chest]; }, true);
  // ── body under the cloak: the armour shell
  const TOR = [[146, 17, 12, 0], [156, 16.5, 11.5, 0], [166, 19, 13, 1], [178, 25, 16, 1], [188, 29, 17.5, 1], [197, 27, 16, 0], [203, 13, 11, 0]]; b.grid(TOR.length, 13, (i, j) => { const [y, w, d, z] = TOR[i], a = j / 12 * TAU - PI, X = sin(a) * w; return [[X, y, cos(a) * d + z], uv('shell', 425 + X * .8, 736 - (y - 146) * 1.24), abs(a) > 1.7 ? DIM : BR, 0, B.chest]; });
  b.grid(3, 11, (i, j) => { const [y, w, d] = [[130, 17, 12], [140, 18, 13], [148, 17, 12.4]][i], a = j / 10 * TAU - PI; return [[sin(a) * w, y, cos(a) * d], uv('shell', 425 + sin(a) * 14, 750 - (y - 130) * .8), BR, 0, B.hips]; });
  // ── arms: plated, ending in claws
  const ARM = [[193, 3, 4], [188, 8, 9], [180, 8, 8.6], [168, 6.6, 7], [160, 6.8, 7.4], [154, 8, 8.4], [142, 6.8, 7], [130, 5.4, 5.8], [124, 7, 7.2], [120, 7.4, 6.6], [112, 6.4, 4.6]], sh = 34;
  for (const s of [-1, 1]) { const up = s < 0 ? B.armL : B.armR, fo = up + 1; b.grid(ARM.length, 8, (i, j) => { const [y, w, d] = ARM[i], a = j / 7 * TAU, lit = j === 1 || j === 5; return [[s * sh + sin(a) * w, y, -2 + cos(a) * d], WHITE, i === 5 || i === 8 ? LILAC : i > 8 ? COAL : lit ? PLUM : i % 2 ? SHADE : COAL, 0, up, fo, smooth(166, 152, y)]; }, false, false);
    for (let f = 0; f < 4; f++) b.spike([s * sh + (f - 1.5) * 3, 113, 1 + (f === 0 || f === 3 ? -1 : 0)], [s * sh + (f - 1.5) * 3.6, 103, 4.5], 1.8, SHADE, PLUM, fo); b.spike([s * (sh - 6), 118, 3], [s * (sh - 9), 110, 8], 2, SHADE, PLUM, fo); }
  // ── legs
  const LEG = [[150, 12, 12.6], [136, 13, 13.6], [118, 12, 12.6], [102, 10, 10.8], [90, 9.6, 11], [82, 10.6, 12], [74, 9, 10], [58, 10, 11], [40, 8, 8.8], [24, 7.2, 8], [18, 8.6, 9.4], [12, 8, 10]];
  for (const s of [-1, 1]) { const th = s < 0 ? B.thighL : B.thighR, X0 = s * 13; b.grid(LEG.length, 10, (i, j) => { const [y, w, d] = LEG[i], a = j / 9 * TAU, front = cos(a) > .3; return [[X0 + sin(a) * w, y, cos(a) * d], WHITE, i === 5 ? LILAC : i === 10 || i === 4 ? PLUM : front && (j === 1 || j === 8) && i > 5 ? PLUM : front ? SHADE : i % 2 ? COAL : COAL2, 0, ...(y > 100 ? [th, B.hips, smooth(138, 152, y) * .5] : [th, th + 1, 1 - smooth(68, 90, y)])]; });
    const F = th + 2, SH = [[-10, 7.6, 13], [0, 8.6, 14], [9, 9, 11], [18, 8.6, 8.4], [26, 7, 6.4], [31, 3.4, 4.4]]; b.grid(SH.length, 9, (i, j) => { const [z, w, h] = SH[i], q = j / 8, a = q * PI; return [[X0 - cos(a) * w * (j === 0 || j === 8 ? 1.12 : 1), j === 0 || j === 8 ? 0 : sin(a) * h + 1, z], WHITE, j === 3 || j === 5 ? (i > 1 ? PLUM : SHADE) : j === 4 && i > 2 ? LILAC : COAL2, 0, F]; }, false, true); const back = Array.from({length: 9}, (_, j) => { const a = j / 8 * PI; return b.vert([X0 - cos(a) * 8, sin(a) * 13 + (j % 8 ? 1 : 0), -10], WHITE, COAL2, 0, F); }); for (let j = 1; j < 8; j++) b.tri(back[0], back[j + 1], back[j]);
    const toe = Array.from({length: 9}, (_, j) => { const a = j / 8 * PI, e = j % 8 === 0; return b.vert([X0 - cos(a) * 3.4 * (e ? 1.12 : 1), e ? 0 : sin(a) * 4.4 + 1, 31], WHITE, SHADE, 0, F); }); for (let j = 1; j < 8; j++) b.tri(toe[0], toe[j], toe[j + 1]); }
  // ── the cape over the shoulders: out to two hard corners, then down to a cut hem, longest behind
  const ang = [12, 32, 52, 74, 96, 116, 138, 159, 180, 201, 222, 244, 264, 286, 308, 328, 348], nc = ang.length, MH = [176, 170, 179, 166, 176, 170, 180, 166, 158, 170, 180, 166, 176, 168, 180, 172, 178];
  // where on the sheet a point of the cloak is: `u` runs from the neck to the hem, each column to its own end, so no leg is ever drawn on the cloth
  const BE = [[143, 955, 994], [152, 942, 1006], [160, 933, 1015], [175, 938, 1011], [190, 933, 1014], [200, 930, 1018], [220, 922, 1029], [240, 923, 1042], [258, 924, 1051], [290, 931, 1043], [330, 931, 1041]], BY = [252, 296, 250, 233, 252, 282, 302, 315, 256];
  const RE = [[143, 432, 452], [150, 436, 462], [160, 440, 471], [180, 446, 469], [200, 448, 474], [220, 451, 480], [240, 456, 485], [255, 462, 486], [290, 468, 486]], LE = [[143, 428, 410], [150, 426, 398], [160, 424, 389], [180, 420, 392], [200, 416, 381], [215, 412, 370], [230, 404, 352], [250, 394, 342], [270, 386, 336]], RY_ = [224, 240, 248, 262, 268], LY = [224, 272, 246, 258, 262];
  const skin = (j, u, dup) => { const a = ang[j], back = a > 96 && a < 264 || a === 96 && dup || a === 264 && !dup; if (back) { const f = (j - 4) / 8, y = mix(143, BY[j - 4], u), [l, r] = at(BE, y); const e = 2 + 7 * smooth(.55, 1, u); return uv('back', mix(l + e, r - e, f), min(y, 300)); } const right = a < 180, f = (right ? j : 16 - j) / 4, y = mix(143, (right ? RY_ : LY)[right ? j : 16 - j], u), [i, o] = at(right ? RE : LE, y); return uv('front', mix(i, o + (right ? -1.5 : 1.5), f), y); };
  const COL = []; ang.forEach((a, j) => { COL.push([j, 0]); if (a === 96 || a === 264) COL.push([j, 1]); });
  b.grid(4, COL.length, (i, c) => { const [j, dup] = COL[c], a = ang[j] * D, sd = abs(sin(a)), w = [14, 31, 47, 48][i], d = (cos(a) > 0 ? [13, 18, 24, 26] : [11, 18, 25, 28])[i], y = i === 3 ? MH[j] : [204, 199, mix(190, 187, sd)][i]; return [[sin(a) * w, y, cos(a) * d - 1], skin(j, [0, .07, .16, .28][i], dup), BR, 2, B.chest]; }, true, true);
  // ── the cloak
  const HEM = [96, 60, 92, 52, 74, 30, 60, 18, 54, 12, 50, 22, 66, 38, 86, 56, 100], ROWS = 9, SK = [[10, 88, 40, 78], [40, 80, 39, 68], [70, 71, 38, 57], [100, 63, 36, 47], [130, 56, 34, 40], [160, 50, 30, 33], [182, 44, 24, 26], [202, 14, 12, 11]], cloth = {cols: nc, rows: ROWS, rest: [], open: [], shut: [], first: b.v.length, map: []};
  for (let i = 0; i < ROWS; i++) for (let j = 0; j < nc; j++) { const u = i / (ROWS - 1), y = mix(202, HEM[j], u), [w, f, k] = at(SK, y), a = ang[j] * D, d = cos(a) > 0 ? f : k, fold = 1 + .07 * u * (j % 2 ? 1 : -1), part = cos(a) > .3 ? mix(.55, 1.45, smooth(.35, .9, u)) : 1; cloth.rest.push([sin(a) * w * fold * part, y, cos(a) * d * fold - 1]);
    // thrown open: every point flies straight out at its own height. Shut: the front edges cross and the hem draws in
    const L = (202 - y) * 1.02, up = u < .15 ? 0 : 1; cloth.open.push(up ? [sin(a) * (30 + L * .92), 188 - L * .34 + (j % 2) * 5, cos(a) * (18 + L * .86) - 1] : cloth.rest[cloth.rest.length - 1]); const q = (ang[j] - 180) * 1.12 * D + PI; cloth.shut.push([sin(q) * w * mix(1, .62, u), y, cos(q) * d * mix(1, .74, u) - 1]); }
  b.grid(ROWS, COL.length, (i, c) => { const [j, dup] = COL[c], k = i * nc + j; cloth.map.push(k); return [cloth.rest[k].slice(), skin(j, i / (ROWS - 1), dup), BR, 2, -1]; }, true, true);
  // ── the bat-blade, held in the right hand and only there while a move calls for it. The outline is the one in the sheet's gear section
  const BL = [[0, 5], [5, 9], [8, 4], [22, 11], [42, 13], [66, 4], [52, 2], [38, -4], [26, -3], [17, -10], [9, -5], [0, -8]], pts = [...BL, ...BL.slice(1, -1).reverse().map(([x, y]) => [-x, y])], put = (z, col) => pts.map(([x, y], i) => b.vert([sh + z, 108 - x * .95, 4 + y * .95], WHITE, abs(x) > 40 || y < -3 ? STEEL : col, 0, BLADE)), mid = z => b.vert([sh + z, 108, 4], WHITE, SHADE, 0, BLADE);
  for (const z of [-1.2, 1.2]) { const p = put(z, z < 0 ? PLUM : SHADE), m = mid(z); for (let i = 0; i < p.length; i++) { const n = (i + 1) % p.length; b.tri(m, p[i], p[n], 1); } }
  const m = finish(b, cloth, {rest: [], first: b.v.length, rows: 0}); m.piv = PIV.map((p, i) => i >= 3 && i <= 6 ? [Math.sign(p[0]) * sh, p[1], p[2]] : p); m.piv[BLADE] = [sh, 108, 4]; m.sh = sh; m.verts.forEach(v => { if (v.bone === BLADE) v.n = [0, 0, 0]; }); return m;
}

// ───────────────────────────────────────── movement. On top of Talus's numbers: fl how far the cloak is thrown open, wr how far it is drawn shut, b how much of the blade is out
const BASE = {y: -2, hx: 0, hz: 0, cx: 3, cy: 0, cz: 0, dx: 2, dy: 0, L: [-27, -36, 4], R: [27, -36, 4], fL: [-22, 7, 0], fR: [23, -7, 0], g: 1, fl: 0, wr: 0, b: 0, u: 0, f: 0}, P = o => ({...BASE, ...o}), both = (x, y, z, o) => P({L: [-x, y, z], R: [x, y, z], ...o});
const flip = p => ({...p, hz: -p.hz, cy: -p.cy, cz: -p.cz, dy: -p.dy, L: [-p.R[0], p.R[1], p.R[2]], R: [-p.L[0], p.L[1], p.L[2]], fL: [-p.fR[0], p.fR[1], p.fR[2]], fR: [-p.fL[0], p.fL[1], p.fL[2]]});
const lunge = {fL: [-22, 34, 0], fR: [28, -34, 0]}, wide = {fL: [-38, 14, 0], fR: [38, -14, 0]};
const thr0 = P({cy: 46, cx: 2, R: [44, 44, -30], L: [-22, 20, 34], fl: .25, dy: -26, y: -6}), thr1 = P({cy: -44, cx: 16, hx: 6, R: [-4, 34, 78], L: [-34, 0, -18], fl: .3, dy: 20, y: -12, ...lunge});
const hur0 = P({cy: 70, cx: 0, cz: 8, R: [66, 34, -44], L: [-26, 26, 40], fl: .5, y: -10, b: 1.2, ...wide, dy: -40}), hur1 = P({cy: -62, cx: 20, hx: 8, R: [-26, 28, 72], L: [-50, 6, -34], fl: .55, y: -16, ...lunge, dy: 30});
const cutA0 = P({cy: 66, cx: 8, R: [70, 26, -26], L: [-24, 18, 34], fl: .2, y: -14, b: 1, ...wide, dy: -34}), cutA1 = P({cy: -72, cx: 22, hx: 8, R: [-44, 10, 62], L: [-46, 0, -28], fl: .34, y: -20, b: 1, ...lunge, dy: 36}), cutB0 = P({cy: -70, cx: 10, R: [-46, 34, 46], L: [-40, 6, -10], fl: .2, y: -14, b: 1, ...wide, dy: 34}), cutB1 = P({cy: 70, cx: 14, hx: 6, R: [82, 20, 8], L: [-34, 14, 20], fl: .36, y: -18, b: 1, ...lunge, dy: -34});
const wing = both(88, 40, 6, {cx: -10, y: 2, fl: 1, dx: 8, ...wide}), crouch = both(26, -40, 34, {cx: 34, hx: 14, y: -44, wr: .5, dx: 20, ...wide});
const MOVES = {
  throw: [[0, thr0], [.2, thr1], [.62, thr1], [1, BASE]], hurl: [[0, hur0], [.22, hur0], [.42, hur1], [.75, hur1], [1, BASE]],
  scatter: [[0, both(20, 24, 40, {cx: 16, y: -12, wr: .6})], [.24, both(84, 34, 30, {cx: 2, y: -8, fl: .9, dx: 6, ...wide})], [.7, both(80, 30, 26, {cx: 2, y: -8, fl: .7, ...wide})], [1, BASE]],
  slashA: [[0, cutA0], [.16, cutA1], [.6, cutA1], [1, BASE]], slashB: [[0, cutB0], [.16, cutB1], [.6, cutB1], [1, BASE]],
  spin: [[0, both(40, 20, 20, {cx: 8, y: -10, wr: .5})], [.2, both(92, 30, 0, {y: -8, fl: 1, b: 1, ...wide})], [.8, both(90, 26, 0, {y: -8, fl: 1, b: 1, ...wide})], [1, BASE]],
  step: [[0, P({cx: 58, hx: 24, y: -34, R: [30, 10, -60], L: [-30, 10, -60], fL: [-16, 44, 0], fR: [18, -60, 6], dx: 44, fl: .3})], [.6, P({cx: 54, hx: 22, y: -32, R: [32, 14, -62], L: [-32, 14, -62], fL: [-16, 40, 0], fR: [18, -56, 6], dx: 42, fl: .3})], [1, BASE]],
  plant: [[0, P({cx: 20, y: -20, R: [20, 60, 30]})], [.24, P({cx: 48, hx: 20, y: -58, R: [10, -86, 48], L: [-60, 0, -30], fL: [-24, 34, 0], fR: [30, -38, 0], dx: 30, fl: .5})], [.7, P({cx: 46, hx: 20, y: -56, R: [10, -84, 48], L: [-60, 0, -30], fL: [-24, 34, 0], fR: [30, -38, 0], dx: 30, fl: .4})], [1, BASE]],
  toss: [[0, P({cy: 30, cx: 18, R: [34, -36, -40], y: -12, fl: .2})], [.3, P({cy: -24, cx: -4, R: [12, 74, 56], L: [-30, 6, -10], y: -2, fl: .35, ...lunge})], [.7, P({cy: -22, cx: -2, R: [12, 70, 54], y: -2, fl: .3, ...lunge})], [1, BASE]],
  point: [[0, P({cx: 14, y: -8, R: [16, 10, 20], wr: .5})], [.2, P({cy: -14, cx: 4, R: [8, 52, 84], L: [-26, -6, 8], dy: 8, y: -3, fl: .2})], [.78, P({cy: -14, cx: 4, R: [8, 50, 82], L: [-26, -6, 8], dy: 8, y: -3, fl: .15})], [1, BASE]],
  hook: [[0, P({cy: 28, cx: 4, R: [30, 36, -10], y: -10, ...wide})], [.14, P({cy: -26, cx: 14, hx: 6, R: [4, 38, 84], L: [-6, 32, 50], y: -16, fl: .4, ...lunge})], [.45, P({cy: 14, cx: -10, R: [26, 26, 30], L: [-22, 24, 26], y: -14, fl: .5, ...lunge})], [.8, P({cy: 20, cx: -12, R: [30, 24, 20], L: [-22, 22, 20], y: -14, fl: .4, ...lunge})], [1, BASE]],
  blackout: [[0, crouch], [.2, crouch], [.38, {...wing, R: [70, 92, 0], L: [-70, 92, 0], y: 6}], [.82, {...wing, R: [72, 88, 0], L: [-72, 88, 0], y: 4}], [1, BASE]],
  burst: [[0, both(12, 30, 30, {cx: 26, y: -22, wr: 1})], [.18, {...wing, y: -8}], [.72, {...wing, y: -8, fl: .85}], [1, BASE]], wrap: [[0, both(30, 20, 30, {fl: .3})], [.3, both(10, 18, 18, {cx: 16, y: -8, wr: 1, dx: 14})], [.8, both(10, 18, 18, {cx: 14, y: -7, wr: 1, dx: 12})], [1, BASE]],
};
const FALLEN = [[0, both(60, 0, -20, {cx: -24, y: -10, dx: -30, fl: .4})], [.35, both(44, -60, 20, {cx: 24, y: -66, fL: [-20, -40, 0], fR: [22, -34, 0], dx: 24})], [1, both(40, -40, 60, {cx: 66, hx: 34, y: -112, fL: [-24, -70, 0], fR: [24, -64, 0], dx: 10, wr: .3})]];
// the poses of one ability each (see SIG in hero3d.js). Hers are all cloak: thrown wide, wrapped shut, or streaming behind a lunge
const deep = {fL: [-24, 58, 0], fR: [28, -62, 6]}, low = {fL: [-46, 26, 0], fR: [46, -22, 0]}, hold = (a, b, k = .16, e = .8, c = b) => [[0, a], [k, b], [e, c], [1, BASE]];
export const SIG = {
  razorknife: hold(P({cy: 58, cx: -4, R: [66, 50, -40], L: [-20, 30, 50], fl: .2, y: -10}), P({cy: -58, cx: 24, hx: 8, y: -22, R: [-10, 30, 86], L: [-74, 24, -40], fl: .55, ...deep, dy: 26, f: 10})),
  batblade: hold(P({cy: 84, cx: 12, y: -28, R: [78, 14, -50], L: [-10, 30, 56], fl: .7, ...low}), P({cy: -76, cx: 18, y: -20, R: [-60, 34, 66], L: [-70, 20, -40], fl: .8, ...deep, dy: 44, f: 12}), .2),
  flock: hold(both(10, 20, 40, {cx: 36, y: -36, wr: 1}), both(94, 62, 10, {cx: -20, u: 34, y: 4, fl: 1, dx: 14, fL: [-10, -20, 0], fR: [14, -34, 20]}), .24, .84),
  shadowanchor: hold(P({cx: 0, u: 26, R: [30, 90, 20], L: [-40, 40, 0], fl: .8}), P({cx: 56, hx: 24, y: -66, R: [6, -92, 44], L: [-86, 34, -20], ...deep, dx: 30, fl: .9}), .2, .84),
  smoke: hold(both(12, 24, 36, {cx: 20, y: -20, wr: .9}), P({cy: -30, cx: 34, y: -46, R: [30, -60, 60], L: [-60, 40, -20], ...low, wr: .5, dx: 16}), .24),
  deathmark: hold(P({cx: 10, y: -8, wr: .8, R: [14, 20, 20]}), P({cy: -20, cx: -8, y: 2, R: [2, 62, 88], L: [-24, -20, -10], fl: .5, fL: [-12, 6, 0], fR: [12, -8, 0], dy: 14}), .2, .9),
  cutthroat: hold(P({cx: 50, y: -40, u: 40, R: [60, 30, -50], L: [-30, 10, -40], fL: [-14, -40, 20], fR: [16, -52, 26], fl: .5, b: 1}), P({cy: -80, cx: 40, hx: 14, y: -44, R: [-60, 0, 50], L: [-60, 30, -40], ...deep, fl: .6, b: 1, f: 30, dy: 40}), .22, .86),
  fade: hold(both(80, 40, 0, {cx: -10, fl: 1, b: 1, ...low}), both(8, 26, 14, {cx: 30, y: -34, wr: 1, dx: 26, fL: [-12, 10, 0], fR: [12, -10, 0]}), .3, .86),
  outofnowhere: hold(P({cx: 40, y: -40, wr: .6, R: [40, 0, -40], b: 1}), P({cy: 70, cx: 16, y: -20, u: 24, R: [90, 30, 10], L: [-60, 40, -30], fL: [-20, 40, 20], fR: [24, -56, 24], fl: .7, b: 1, dy: -40}), .2),
  lightsout: hold(both(40, 104, 4, {cx: -16, y: 4, u: 20, fl: .9}), both(50, -20, 60, {cx: 34, y: -30, fl: 1, dx: 16, ...low}), .3, .88),
  // the second dozen
  whatgoesup: hold(both(24, -40, 30, {cx: 40, y: -46, wr: .7, ...low}), both(34, 104, 18, {cx: -22, y: 6, u: 26, fl: .7, fL: [-10, -10, 0], fR: [14, -40, 16]}), .24, .84),
  upyoursleeve: hold(P({cy: 40, cx: 26, y: -24, R: [-30, 30, 44], L: [30, 24, 40], wr: .8}), both(92, 20, 46, {cx: 10, hx: 6, y: -26, fl: .35, f: 8, ...deep}), .16, .84),
  downthehall: hold(P({cy: 80, cx: 10, y: -20, R: [80, 40, -30], L: [-20, 20, 40], b: 1, fl: .3, ...wide}), P({cy: -40, cx: 34, hx: 12, y: -34, R: [4, 30, 92], L: [-60, 20, -50], b: 1.1, fl: .25, ...deep, f: 22, dy: 20}), .14, .86),
  sameplacetwice: hold(P({cx: 6, y: -10, R: [30, 100, -10], L: [-30, 96, -6], b: 1, fl: .4, ...wide}), P({cx: 48, hx: 16, y: -38, R: [10, -30, 74], L: [-10, -26, 72], b: 1, fl: .22, ...low, f: 10}), .2, .8),
  tradingplaces: hold(P({cx: 30, y: -30, wr: 1}), P({cy: 60, cx: 10, y: -30, R: [88, 26, 14], L: [-70, 40, -30], fl: .3, b: 1, ...deep, dy: -34}), .16, .86),
  alltogether: hold(P({cx: 16, y: -10, wr: .9, R: [16, 30, 20]}), P({cy: -30, cx: -6, y: 4, R: [4, 40, 94], L: [-70, -10, -30], fl: .3, fL: [-16, 12, 0], fR: [18, -14, 0], dy: 22}), .2, .9),
  redstring: hold(both(8, 24, 60, {cx: 16, y: -12}), P({cy: 24, cx: -4, y: -8, R: [84, 46, 24], L: [-76, 8, 50], fl: .25, ...wide, dy: -20}), .24, .9),
  pinned: hold(P({cy: 60, cx: -16, y: 6, u: 30, R: [50, 96, -30], L: [-30, 40, 40], fl: .5, fL: [-14, -20, 10], fR: [18, -50, 20]}), P({cy: -60, cx: 48, hx: 18, y: -44, R: [-20, -10, 86], L: [-70, 36, -36], fl: .28, ...deep, f: 16, dy: 30}), .22, .86),
  wireddoor: hold(P({cx: 30, y: -40, R: [50, -50, 30], L: [-50, -50, 30], ...low}), both(78, -76, 26, {cx: 52, hx: 18, y: -70, fl: .35, dx: 24, ...low}), .24, .84),
  chainletter: hold(P({cy: 50, cx: 4, R: [-20, 40, 40], L: [-24, 10, 10], y: -8, wr: .3}), P({cy: -30, cx: 6, y: -4, R: [60, 60, 66], L: [-30, -30, -14], fl: .3, fL: [-16, 10, 0], fR: [20, -20, 0], dy: 18}), .18, .9),
  trapdoor: hold(both(30, 96, 10, {cx: -14, y: 6, u: 22, fl: .7}), both(64, -30, 40, {cx: 30, y: -34, fl: .6, dx: 14, ...low}), .24, .88),
  lastbreath: hold(P({cx: 30, y: -30, wr: 1}), P({cy: -84, cx: 30, hx: 12, y: -36, R: [-74, 20, 30], L: [-50, 20, -46], ...deep, fl: .7, b: 1, f: 34, dy: 50}), .14, .88),
};
export {BASE, lerpP, hold, held};
const lerpP = (a, b, k) => { const o = {}; for (const q in BASE) o[q] = Array.isArray(BASE[q]) ? [0, 1, 2].map(i => mix(a[q][i], b[q][i], k)) : mix(a[q], b[q], k); return o; };
export const keyed = (K, k) => { for (let i = 1; i < K.length; i++) if (k <= K[i][0]) { const u = (k - K[i - 1][0]) / (K[i][0] - K[i - 1][0] || 1); return lerpP(K[i - 1][1], K[i][1], 1 - (1 - sat(u)) ** 2.6); } return K[K.length - 1][1]; };

const pick = (S, M, a) => a && (S[a.src] && (a.name !== 'wrap' || a.src === 'fade') ? S[a.src] : M[a.name]);
export class Night extends Hero {
  // tip: how far the figure is leaned away from the camera, in radians. From straight above a cloak is a dark star; leaned back you see the ears, the collar and the cloak's cut
  constructor(scale = .66, tip = 0, m = buildNight(), moves = MOVES, sig = SIG) { super(scale, m); this.moves = moves; this.sig = sig; this.tip = tip; this.calm = 1; this.carries = 'step'; this.cur = {...BASE}; this.lean = [0, 0]; this.v = [0, 0]; }
  reset() { super.reset(); this.cur = {...BASE}; this.lean = [0, 0]; }
  target(w) {
    const p = w.p, t = w.t; if (p.dead) { this.deadT ??= this.t; return [keyed(FALLEN, sat((this.t - this.deadT) / .9)), 30]; }
    const br = sin(this.t * 1.9); let rate = 14, pose = P({y: -2 + br * .7, cx: 3 + br, dy: sin(this.t * .7) * 14});
    // running: low and level, arms folded back under the cloak. What moves is the cloak
    if (p.moving) { const f = p.walked / 21, s = sin(f), c = cos(f); pose = P({y: -13 + 4 * abs(c), hx: 12, cx: 24, cy: -s * 9, hz: s * 2, dx: 16, L: [-26, 2 + 8 * max(0, s), -26 + 20 * s], R: [26, 2 + 8 * max(0, -s), -26 - 20 * s], fL: [-13, 0, 0], fR: [13, 0, 0]}); pose.run = f; rate = 20; }
    const a = p.anim, M = pick(this.sig, this.moves, a); if (M && t < a.t + held(a)) { const q = keyed(M, (t - a.t) / held(a)); if (p.moving && a.name !== this.carries) { q.fL = pose.fL; q.fR = pose.fR; q.run = pose.run; q.y = max(q.y, -20); q.hx = q.hx * .5 + 5; } pose = q; rate = a.dur < .2 ? 80 : 52; }
    return [pose, rate];
  }
  update(w, dt) {
    const p = w.p, h = min(dt, 1 / 20); this.t += h; this.z = 0; const [goal, rate] = this.target(w), c = this.cur = lerpP(this.cur, goal, 1 - Math.exp(-h * rate));
    const a = p.anim, on = a && w.t < a.t + held(a), busy = on && a.ang !== undefined && this.moves[a.name], run = atan2(p.vx, p.vy), face = busy ? PI / 2 - a.ang : PI / 2 - p.face; let body = p.moving ? run : face, tw = 0; if (busy && p.moving && a.name !== this.carries) { tw = turnTo(body, face); if (abs(tw) > 1.25) { body += tw - Math.sign(tw) * 1.25; tw = Math.sign(tw) * 1.25; } }
    let spin = on && a.name === 'spin'; for (const ab of w.abilities) if (ab.id === 'bladehalo' && ab.st.on > 0 && (!ab.ult || w.t % 2 < .4)) { spin = true; c.fl = max(c.fl, .8); }
    if (spin) this.yaw += h * 17; else this.yaw += turnTo(this.yaw, body) * (1 - Math.exp(-h * (busy ? 30 : 13))); this.twist = mix(this.twist, tw, 1 - Math.exp(-h * 28)); const e = 1 - Math.exp(-h * 9); this.v = [mix(this.v[0], p.moving ? p.vx : 0, e), mix(this.v[1], p.moving ? p.vy : 0, e)]; this.pose(c, goal.run, p, h);
  }
  more(loc, c) { loc[2] = mul(loc[2], S(1.22)); loc[BLADE] = mul(mul(loc[B.foreR], T(0, 108 - 159, 6)), mul(RX(-.2), S(max(.001, c.b)))); }
  // The cloak. The same cloth as Talus's coat, but longer and looser: it is held at the neck and the shoulders, streams behind a run, flies out in a
  // spin, and is pulled toward whatever shape the pose asks for
  cloth(hip, chest, root, dt) {
    const {cloth: C} = this.m, k = this.k, n = C.rest.length, c = this.cur, fl = c.fl * this.calm, wr = c.wr, nc = C.cols, R = C.rows - 1, W = this.t, vx = this.v[0], vz = this.v[1], sp = min(1, hypot(vx, vz) / 160);
    const shape = C.rest.map((r, i) => { const o = C.open[i], s = C.shut[i], a = 1 - max(fl, wr); return [0, 1, 2].map(q => r[q] * a + (fl >= wr ? o[q] : s[q]) * max(fl, wr)); }), goal = shape.map((r, i) => ap(i < nc * 2 ? chest : hip, r));
    if (!this.nodes || hypot(goal[0][0] - this.nodes[0][0], goal[0][2] - this.nodes[0][2]) > 240 * k) { this.nodes = goal.map(g => g.slice()); this.old = goal.map(g => g.slice()); }
    const N_ = this.nodes, O = this.old, steps = dt > .02 ? 2 : 1; this.rl ??= (() => { const L = [], len = (a, b) => hypot(...[0, 1, 2].map(q => C.rest[a][q] - C.rest[b][q])); for (let i = 0; i < C.rows; i++) for (let j = 0; j < nc; j++) { const a = i * nc + j; if (i) L.push([a - nc, a, len(a - nc, a), 1]); if (j) L.push([a - 1, a, len(a - 1, a), .35]); } return L; })();
    for (let q = 0; q < steps; q++) {
      for (let i = 0; i < n; i++) { const r = Math.floor(i / nc), j = i % nc, g = goal[i]; if (r < 1) { N_[i] = g.slice(); O[i] = g.slice(); continue; } const u = r / R, a = N_[i], o = O[i], keep = r === 1 ? .8 : mix(.32, .05 + .16 * max(fl, wr), Math.sqrt(u)), wave = sin(W * (2.2 + sp * 7) + j * .8 - r * .7) * u * k * (.35 + sp * 1.1), lift = sp * u * k; for (let m = 0; m < 3; m++) { const v = (a[m] - o[m]) * .88; o[m] = a[m]; a[m] += v + (g[m] - a[m]) * keep + (m === 1 ? (-.13 * k + lift * .75) * u : m === 0 ? wave * .7 - vx * .0085 * u * k + .12 * u * k : wave * .4 - vz * .0085 * u * k); } if (a[1] < 1.5) a[1] = 1.5; }
      for (let it = 0; it < 2; it++) for (const [a, b, L, s] of this.rl) { const x = N_[a], y = N_[b], dx = y[0] - x[0], dy = y[1] - x[1], dz = y[2] - x[2], l = hypot(dx, dy, dz) || 1, f = (l - L * k) / l * .5 * s; if (s < 1 && (f < 0 || fl > .3)) continue; const wa = a < nc ? 0 : 1; x[0] += dx * f * wa; x[1] += dy * f * wa; x[2] += dz * f * wa; y[0] -= dx * f; y[1] -= dy * f; y[2] -= dz * f; }
      for (const j of [4, 6, 8, 11]) { const m = this.bones[j]; if (!m) continue; for (let i = nc * 2; i < n; i++) { const a = N_[i], dx = a[0] - m[3], dy = a[1] - m[7], dz = a[2] - m[11], l = hypot(dx, dy, dz), Q = (j < 8 ? 11 : 17) * k; if (l < Q && l > .1) { const f = (Q - l) / l; a[0] += dx * f; a[1] += dy * f; a[2] += dz * f; } } }
    }
    const d = this.data, unit = (a, b) => { const x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2], l = hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    C.map.forEach((id, i) => { const r = Math.floor(id / nc), j = id % nc, a = N_[id]; let v = [0, 0, 0]; if (r === R) v = unit(a, N_[id - nc]); if (j === 0) v = v.map((q, m) => q + unit(a, N_[id + 1])[m]); if (j === nc - 1) v = v.map((q, m) => q + unit(a, N_[id - 1])[m]); const o = (C.first + i) * 12; d[o] = a[0]; d[o + 1] = a[1]; d[o + 2] = a[2]; d[o + 3] = v[0]; d[o + 4] = v[1]; d[o + 5] = v[2]; });
  }
}
