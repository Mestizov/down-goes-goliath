import {Build, finish, B, PIV, WHITE, hex, at, mix, sat, smooth, T, RX, RZ, S, mul, ap} from './hero3d.js';
import {Night, BASE as REST, lerpP, keyed, hold as holdN, held} from './night3d.js';
// Oathless in three dimensions, on the same bones as the other two (one unit is a 244th of their height). White hair in a high tail, a wolf's
// jaw for a mask, a charcoal coat with a red lining and teeth along its hem, one lacquered shoulder plate, and the sword, which is longer than
// any real one so that it can be read from up there. Face, coat and crest are painted by tools/oathless-art.html; the rest is flat colour.
// The skirt of the coat is Nightveil's cloth, cut shorter. The hair tail and the two ends of the scarf are ribbons (see `cloth` below).
const {sin, cos, PI, min, max, abs, hypot} = Math, TAU = PI * 2, D = PI / 180, N = 1024, STRIDE = 12, BLADE = 13;
const COAL = hex('#2b2a36'), COAL2 = hex('#1d1c27'), SLATE = hex('#3c3b4c'), RED = hex('#c4243c'), RED2 = hex('#8a1428'), RED3 = hex('#ef4a55'), HAIR = hex('#f1f2f8'), HAIR2 = hex('#b4b9cf'), STEEL = hex('#eef2ff'), STEEL2 = hex('#9aa3bd'), GOLD = hex('#d9a94a'), CREAM = hex('#d9d3cc'), SKIN = hex('#e2b79c');
const uv = (x, y) => [x / N, y / N], ONE = [1, 1, 1], DIM = [.8, .79, .86];

export function buildOath() {
  const b = new Build();
  // ── head: face and mask in front, hair all over the rest
  const HD = [[205, 7.6, 7, -8], [210, 8, 9.4, -9], [214, 8.8, 11.6, -10], [219, 9.6, 12.4, -11], [225, 10, 12.4, -12], [231, 10.1, 12, -12.6], [237, 9.4, 10.8, -12], [242, 7, 7.4, -9.6], [245, 3, 3, -5]];
  const ring = (a0, a1, n, tex, col) => b.grid(HD.length, n, (i, j) => { const [y, w, f, r] = HD[i], a = mix(a0, a1, j / (n - 1)), c = cos(a), s = sin(a), sq = i > 1 && i < 7 ? .78 : 1; return [[Math.sign(s) * abs(s) ** sq * w, y, (c > 0 ? c ** sq * f : c * -r) + 1], tex ? tex(a, y) : WHITE, col || ONE, 0, B.head]; });
  ring(-78 * D, 78 * D, 11, (a, y) => uv(130 + a / D * 1.5, 250 - (y - 204) * 5.8)); ring(78 * D, 282 * D, 9, null, HAIR2);
  { const q = [[0, 226, 12.8], [-1.9, 221, 13], [1.9, 221, 13], [0, 220.8, 15.6]].map((p, i) => b.vert(p, WHITE, i === 3 ? hex('#efc9b0') : SKIN, 0, B.head)); b.tri(q[0], q[1], q[3]); b.tri(q[0], q[3], q[2]); b.tri(q[1], q[2], q[3]); }
  // the mask: a wolf's lower jaw in black lacquer, standing off the face, with its teeth
  const MK = [[204, 7.8, 9.6], [209, 9.6, 14], [213.5, 10.2, 16], [217.5, 10.3, 14.6]], MA = [-84, -56, -30, -12, 0, 12, 30, 56, 84]; b.grid(MK.length, MA.length, (i, j) => { const [y, w, d] = MK[i], a = MA[j] * D, e = i === 3 && abs(MA[j]) < 20 ? -2.2 : 0; return [[sin(a) * w, y + e, cos(a) ** .8 * d + 1.4 - (i === 3 ? .6 : 0)], WHITE, i === 3 ? RED : i === 0 ? COAL2 : j % 2 ? COAL : COAL2, 0, B.head]; }, true);
  for (const s of [-1, 1]) for (const [x, y, z, h, w] of [[3.2, 212, 16.6, 6.4, 1.5], [6.2, 211.6, 14.4, 4.2, 1.2], [1, 211.4, 17.2, 3, .9]]) b.spike([s * x, y, z], [s * x * 1.04, y + h, z + .8], w, HAIR, CREAM, B.head);
  // hair: swept back off the brow to a knot high behind, with locks loose at the temples
  const lock = (x, y, z, tx, ty, tz, w, g) => b.spike([x, y, z], [tx, ty, tz], w, g ? HAIR2 : HAIR, g ? HAIR : HAIR2, B.head);
  for (const x of [-8.6, -6, -3, 0, 3, 6, 8.6]) { const u = 1 - (x / 11) ** 2; lock(x, 233 + 7 * u, 10.4 * u + 1, x * .55, 247.5 + 2.4 * u, -9, 4.2, 0); lock(x * 1.08, 236 + 5 * u, 2, x * .4, 244, -16, 4.6, 1); lock(x * 1.05, 228, -7, x * .3, 240, -18, 4.6, 0); }
  for (const s of [-1, 1]) { lock(s * 7.6, 238, 8.6, s * 15, 222, 13, 2.6, 0); lock(s * 9.6, 235, 5, s * 17.5, 214, 6, 3, 1); lock(s * 10, 232, 1, s * 16, 209, -4, 3, 0); lock(s * 3.6, 241, 10, s * 8.6, 229.5, 17.5, 2.2, 0); lock(s * 7, 240, -4, s * 17, 246, -14, 3.2, 0); lock(s * 5, 243, -8, s * 10, 254, -20, 3.4, 1); }
  b.box(0, 243, -15.5, 8, 8, 6, RED, B.head); b.box(0, 243, -15.5, 8.8, 2, 6.8, GOLD, B.head);
  // ── the coat over the chest. The painted picture has the open front down its two edges and the crest in its middle, on the back
  const TOR = [[148, 24, 17, 0], [158, 24.5, 17.5, 0], [168, 27, 18.5, 0], [178, 32, 20, 0], [188, 36.5, 21, 0], [196, 37, 20, -1], [203, 28, 16.5, -2], [209, 15, 12, -3]];
  b.grid(TOR.length, 17, (i, j) => { const [y, w, d, z] = TOR[i], a = j / 16 * TAU; return [[-sin(a) * w, y, cos(a) * d + z], uv(330 + j / 16 * 620, 20 + (209 - y) / 61 * 440), abs(a - PI) < 1.3 ? ONE : DIM.map(v => v * 1.2), 0, B.chest]; });
  // folded collar, and the scarf wound over it
  for (const s of [-1, 1]) b.grid(5, 3, (i, j) => { const u = i / 4, X = mix(15, -4, u) + (j - 1) * 3.2; return [[s * X, mix(206, 158, u), [12, 19.4, 21.4, 20.4, 19][i] + (s > 0 ? .9 : 0) + (j === 1 ? .8 : 0)], WHITE, j === 0 ? RED : CREAM, 0, B.chest]; }, true);
  for (const [y, w, d, z, h, c1, c2] of [[205, 21, 18.5, -1, 7, RED, RED2], [210, 16.5, 15.5, 0, 6, RED3, RED]]) b.grid(4, 13, (i, j) => { const a = j / 12 * TAU, u = i / 3 * PI, o = sin(u) * 3.4; return [[sin(a) * (w + o), y - cos(u) * h * .7 - cos(a) * 2.2 + (j % 3 === 1 ? 1 : 0), cos(a) * (d + o) + z], WHITE, j % 3 === 0 ? c2 : c1, 0, B.chest]; });
  // obi and cord
  b.grid(4, 15, (i, j) => { const y = [139, 142, 152, 155][i], e = i % 3 ? 1.4 : 0, a = j / 14 * TAU; return [[sin(a) * (24 + e), y, cos(a) * (17 + e)], WHITE, j % 4 === 1 ? RED2 : RED, 0, B.hips]; }); b.grid(2, 15, (i, j) => { const a = j / 14 * TAU; return [[sin(a) * 26.2, 146 + i * 2.6, cos(a) * 19.2], WHITE, GOLD, 0, B.hips]; }); b.box(0, 147, 20, 7, 7, 4, GOLD, B.hips);
  // ── arms: wide sleeves to the elbow with a red hem, then bound forearms with a plate on the back, then a glove
  const ARM = [[197, 5, 5], [193, 10, 11], [184, 11.6, 12.6], [172, 12.6, 14], [160, 14, 16.4], [154, 15.4, 18.6], [152.6, 15.6, 19], [154, 8, 8.6], [146, 7, 7.6], [130, 5.8, 6.2], [122, 5.6, 6], [120, 6.8, 7], [112, 6.4, 6.2], [106, 4.4, 4.6]], sh = 38;
  for (const s of [-1, 1]) { const up = s < 0 ? B.armL : B.armR, fo = up + 1; b.grid(ARM.length, 10, (i, j) => { const [y, w, d] = ARM[i], a = j / 9 * TAU; return [[s * sh + sin(a) * w, y, -2 + cos(a) * d], WHITE, i > 10 ? COAL2 : i > 6 ? (i % 2 ? CREAM : HAIR2) : i === 5 || i === 6 ? RED : j % 3 === 1 ? SLATE : COAL, 0, up, fo, i > 6 ? 1 : i > 3 ? smooth(176, 150, y) * .55 : 0]; });
    b.box(s * (sh + 6.4), 134, -1, 3, 22, 9, COAL, fo); b.box(s * (sh + 7.6), 134, -1, 2, 14, 3, GOLD, fo); b.spike([s * (sh - 5), 114, 3], [s * (sh - 6.5), 108, 8], 2.2, COAL, COAL2, fo); }
  // the shoulder plate: four rows of red lacquer, on the left only
  for (let k = 0; k < 4; k++) b.grid(3, 6, (i, j) => { const a = mix(-62, 62, j / 5) * D, y = 203 - k * 9.5 - i * 5.6 - (1 - cos(a)) * 3, o = 9 + k * 4.4 + i * 1.3; return [[-(27 + o * 1.05) + (1 - cos(a)) * 6, y, sin(a) * (17 + k * 1.2) - 2], WHITE, i === 2 ? GOLD : j % 2 ? RED : RED2, 0, k < 2 ? B.chest : B.armL, B.armL, k < 2 ? .45 : 0]; }, true, true);
  // ── hakama: wide, pleated, tied in at the shin
  const LEG = [[150, 13, 15], [138, 17, 18.5], [120, 19, 20.6], [100, 19.4, 21.4], [82, 19.4, 21.6], [64, 19.6, 22], [50, 18, 20.4], [43, 11, 12.4], [38, 8.4, 9.4], [24, 7.6, 8.6], [15, 7.8, 9]];
  for (const s of [-1, 1]) { const th = s < 0 ? B.thighL : B.thighR, X0 = s * 13; b.grid(LEG.length, 13, (i, j) => { const [y, w, d] = LEG[i], a = j / 12 * TAU, pl = i > 0 && i < 7 ? 1 + (j % 2 ? .06 : -.05) : 1; return [[X0 + sin(a) * w * pl, y, cos(a) * d * pl], WHITE, i > 7 ? (i % 2 ? CREAM : HAIR2) : i === 7 ? RED2 : j % 2 ? SLATE : COAL2, 0, ...(y > 100 ? [th, B.hips, smooth(138, 152, y) * .5] : [th, th + 1, 1 - smooth(66, 92, y)])]; });
    const F = th + 2, SH = [[-10, 7, 13], [0, 8, 13.4], [9, 8.6, 10], [19, 8.6, 7.6], [27, 6.6, 6], [31, 3, 4]]; b.grid(SH.length, 9, (i, j) => { const [z, w, h] = SH[i], q = j / 8, a = q * PI; return [[X0 - cos(a) * w, sin(a) * h + 3, z], WHITE, j === 4 && i > 1 ? HAIR2 : CREAM, 0, F]; }, false, true); b.box(X0, 1.6, 10, 20, 3.2, 44, hex('#7a5630'), F); b.spike([X0 - 7, 8, 8], [X0, 9, 24], 2, RED, RED2, F); b.spike([X0 + 7, 8, 8], [X0, 9, 24], 2, RED, RED2, F); }
  // ── the scabbard through the obi, on the left, its end behind
  { const n = 9, o = Array.from({length: n}, (_, i) => { const u = i / (n - 1), z = mix(26, -92, u); return [-29 - u * 7, 150 - u * 34 - sin(u * PI) * -5, z]; }); b.grid(n, 7, (i, j) => { const a = j / 6 * TAU, [x, y, z] = o[i], w = i === n - 1 ? 2.2 : 3.2; return [[x + cos(a) * w * .7, y + sin(a) * w * 1.5, z], WHITE, i < 1 || i === n - 1 ? GOLD : i === 2 ? RED : j % 3 ? COAL2 : SLATE, 0, B.hips]; }); }
  // ── the skirt of the coat: open in front, longest behind, its lining red
  const ang = [22, 40, 58, 78, 98, 119, 140, 160, 180, 200, 220, 241, 262, 282, 302, 320, 338], nc = ang.length, HEM = [58, 46, 54, 40, 48, 34, 40, 27, 34, 27, 40, 34, 48, 40, 54, 46, 58], ROWS = 8, SK = [[26, 66, 42, -56], [60, 54, 37, -42], [90, 44, 32, -31], [120, 34, 25, -23], [150, 26, 18.6, -18.6]], cloth = {cols: nc, rows: ROWS, rest: [], open: [], shut: [], first: b.v.length, map: []};
  for (let i = 0; i < ROWS; i++) for (let j = 0; j < nc; j++) { const u = i / (ROWS - 1), y = mix(152, HEM[j], u), [w, f, k] = at(SK, y), a = ang[j] * D, c = cos(a), fold = 1 + .08 * u * (j % 2 ? 1 : -1); cloth.rest.push([sin(a) * w * fold, y, (c > 0 ? c * f : c * -k) * fold]); const L = (152 - y) * .98; cloth.open.push(i < 2 ? cloth.rest[cloth.rest.length - 1] : [sin(a) * (27 + L * .9), 146 - L * .42 + (j % 2) * 5, c * (20 + L * .9)]); cloth.shut.push([sin(a) * w * mix(1, .72, u), y, (c > 0 ? c * f : c * -k) * mix(1, .8, u)]); }
  b.grid(ROWS, nc, (i, j) => { cloth.map.push(i * nc + j); return [cloth.rest[i * nc + j].slice(), uv(8 + (1 - j / (nc - 1)) * 980, 530 + i / (ROWS - 1) * 480), ONE, 2, -1]; }, true, true);
  // ── the sword: forward from the hand, edge down, a little curved. Brighter along the edge
  const hx = sh, hy = 111, hz = 3, L = 150, n = 12, bow = u => 10 * u * u, wid = u => u > .93 ? 5.4 * (1 - u) / .07 + .2 : 5.4 + 1.2 * (1 - u), P = [];
  for (let i = 0; i <= n; i++) { const u = i / n, z = hz + 13 + u * L, y = hy + bow(u); P.push([[hx, y + 2.4, z], [hx - 1.5, y + .8, z], [hx, y + 2.4 - wid(u) * 1.5, z + (u > .9 ? -3 : 0)], [hx + 1.5, y + .8, z]].map((p, k) => b.vert(p, WHITE, k === 0 ? STEEL2 : k === 2 ? hex('#ffffff') : STEEL, 0, BLADE))); }
  for (let i = 1; i <= n; i++) for (let k = 0; k < 4; k++) { const p = P[i - 1][k], q = P[i - 1][(k + 1) % 4], r = P[i][k], s = P[i][(k + 1) % 4]; b.tri(p, r, q); b.tri(q, r, s); }
  b.grid(3, 9, (i, j) => { const a = j / 8 * TAU, w = i === 1 ? 7 : 1; return [[hx + cos(a) * w * .8, hy + sin(a) * w, hz + 11.4 + i * .8], WHITE, GOLD, 0, BLADE]; }); b.box(hx, hy, hz - 3, 3.6, 5, 28, RED2, BLADE); for (let i = 0; i < 4; i++) b.box(hx, hy, hz - 13 + i * 6.4, 4.2, 5.6, 2, CREAM, BLADE); b.box(hx, hy, hz - 18, 4.6, 6, 3, GOLD, BLADE);
  // ── ribbons: [where it is tied, which bone, how long, how wide it starts and ends, colours, steps, how it falls]
  const ribbon = [[[0, 245, -18], 2, 78, 7.6, 3, HAIR, HAIR2, 9, -.2], [[-9, 208, -17], 1, 98, 7, 8.6, RED, RED2, 10, .5], [[8, 207, -18], 1, 74, 6.4, 7.6, RED3, RED2, 9, -.6]].map(([p, bone, len, w0, w1, c1, c2, rows, side]) => { const first = b.v.length; b.grid(rows, 3, (i, j) => [[p[0] + (j - 1) * 4, p[1] - i * 6, p[2] - i * 4], WHITE, j === 1 || i % 3 === 2 ? c1 : c2, 0, -1], true); return {p, bone, len, w0, w1, rows, side, first}; });
  const m = finish(b, cloth, {rest: [], first: b.v.length, rows: 0}); m.piv = PIV.map((p, i) => i >= 3 && i <= 6 ? [Math.sign(p[0]) * sh, p[1], p[2]] : p); m.piv[BLADE] = [hx, hy, hz]; m.sh = sh; m.ribbon = ribbon; return m;
}

// ───────────────────────────────────────── movement. Nightveil's numbers, except b: which way the sword points out of the hand (0 square to the arm, 1.5 in line with it)
const P = o => ({...REST, y: -4, cx: 4, dx: 0, L: [-34, -14, 14], R: [44, -30, 12], fL: [-20, 14, 0], fR: [24, -14, 0], b: .35, ...o});
const lunge = {fL: [-20, 42, 0], fR: [26, -42, 0]}, wide = {fL: [-38, 16, 0], fR: [38, -16, 0]};
const IDLE = P({}), aR = P({cy: 74, cx: 6, R: [74, 22, -30], L: [30, 14, 34], y: -14, b: 1.2, fl: .1, dy: -46, ...wide}), aL = P({cy: -70, cx: 18, hx: 8, R: [-52, 4, 52], L: [-46, 0, -26], y: -20, b: 1.45, fl: .42, dy: 40, ...lunge}), mid = P({cy: 0, cx: 16, hx: 6, R: [14, 18, 86], L: [-40, 4, -10], y: -18, b: 1.4, fl: .3, ...lunge});
const bL = P({cy: -78, cx: 8, R: [-56, 40, 34], L: [-44, 6, -16], y: -14, b: 1.2, fl: .1, dy: 46, ...wide}), bR = P({cy: 66, cx: 14, hx: 6, R: [88, 4, 14], L: [-30, 12, 26], y: -18, b: 1.45, fl: .42, dy: -36, ...lunge});
const UP = P({cx: -14, y: 2, R: [16, 100, -6], L: [2, 94, -8], b: 1.1, dx: 10, ...lunge}), DOWN = P({cx: 44, hx: 18, y: -44, R: [8, -56, 74], L: [-4, -50, 66], b: 1.2, fl: .5, dx: -26, fL: [-28, 44, 0], fR: [32, -44, 0]});
const LOW = P({cx: 50, hx: 22, y: -44, cy: 34, R: [30, -6, -52], L: [-20, -10, 40], b: 1.5, fl: .25, dx: 36, dy: -20, fL: [-16, 52, 0], fR: [18, -58, 6]}), SHEATH = P({cy: 34, cx: 26, hx: 10, y: -34, R: [-22, -2, 32], L: [-32, -8, 14], b: -2.4, fl: .1, dx: 14, ...wide}), GUARD = P({cy: 26, cx: 0, y: -14, R: [18, 34, 40], L: [-2, 58, 50], b: -.1, dx: 4, ...wide}), HOWL = P({cx: -20, y: -4, R: [60, -8, -26], L: [-56, 2, -20], b: .5, dx: -26, fl: .6, ...wide});
export const MOVES = {
  drawA: [[0, aR], [.1, mid], [.24, aL], [.66, aL], [1, IDLE]], drawB: [[0, bL], [.1, mid], [.24, bR], [.66, bR], [1, IDLE]],
  dash: [[0, LOW], [.5, LOW], [.6, aL], [.8, aL], [1, IDLE]], iai: [[0, SHEATH], [.24, SHEATH], [.36, mid], [.46, bR], [.8, bR], [1, IDLE]], sheathe: [[0, aL], [.3, SHEATH], [.86, SHEATH], [1, IDLE]],
  guard: [[0, IDLE], [.24, GUARD], [.8, GUARD], [1, IDLE]], devour: [[0, GUARD], [.3, {...GUARD, y: -20, cx: 10}], [.7, GUARD], [1, IDLE]], heavy: [[0, UP], [.2, UP], [.34, DOWN], [.8, DOWN], [1, IDLE]],
  beckon: [[0, IDLE], [.3, HOWL], [.75, HOWL], [1, IDLE]], point: [[0, IDLE], [.22, P({cy: -10, cx: 6, R: [10, 44, 84], L: [-30, -4, 0], b: 1.5, y: -10, fl: .2, ...lunge})], [.75, P({cy: -10, cx: 6, R: [10, 42, 82], L: [-30, -4, 0], b: 1.5, y: -10, fl: .15, ...lunge})], [1, IDLE]],
  toss: [[0, P({cy: -30, L: [-34, 10, -40], y: -10})], [.3, P({cy: 26, cx: 18, L: [-8, 6, 80], R: [44, -20, -20], b: .8, y: -18, fl: .2, ...lunge})], [.7, P({cy: 24, cx: 16, L: [-10, 4, 76], R: [44, -20, -20], b: .8, y: -18, ...lunge})], [1, IDLE]],
};
const FALLEN = [[0, P({cx: -20, y: -8, R: [50, 10, -20], L: [-50, 10, -10], dx: -20, fl: .3})], [.4, P({cx: 34, hx: 8, y: -74, R: [30, -58, 34], L: [-14, -30, 40], b: 1.1, fL: [-22, -40, 0], fR: [24, 30, 0], dx: 26})], [1, P({cx: 40, hx: 10, y: -80, R: [24, -60, 44], L: [16, -44, 48], b: 1.2, fL: [-22, -46, 0], fR: [24, 30, 0], dx: 34})]];

// the poses of one ability each (see SIG in hero3d.js). Theirs are kenjutsu: a long still wait, one stroke, and the end of the stroke held
const far = {fL: [-24, 62, 0], fR: [30, -66, 6]}, low = {fL: [-48, 28, 0], fR: [48, -24, 0]}, still = (a, b, k = .2, e = .84, c = b) => { const l = holdN(a, b, k, e, c); l[3] = [1, IDLE]; return l; };
export const SIG = {
  flyingcut: still(P({cy: 80, cx: 14, y: -26, R: [70, -20, -50], L: [20, 0, 40], b: 1.4, fl: .1, ...low}), P({cy: -86, cx: -6, y: -10, R: [-70, 78, 24], L: [-70, 20, -30], b: 1.5, fl: .7, ...far, dy: 56, f: 8}), .14),
  onestroke: [[0, SHEATH], [.2, {...SHEATH, y: -52, cx: 40}], [.28, mid], [.36, P({cy: 88, cx: 34, hx: 14, y: -46, R: [96, 6, -6], L: [-44, 20, 20], b: 1.5, fl: .6, ...far, dy: -60, f: 40})], [.9, P({cy: 88, cx: 34, hx: 14, y: -46, R: [96, 6, -6], L: [-44, 20, 20], b: 1.5, fl: .3, ...far, dy: -60, f: 40})], [1, IDLE]],
  thousandcuts: still(P({cy: -70, R: [-50, 40, 40], b: 1.4, ...low, y: -20, fl: .4}), P({cy: 10, cx: 30, y: -58, R: [-20, 0, 34], L: [-34, -6, 16], b: -2.4, dx: 30, fL: [-26, 40, 0], fR: [26, -50, -10], fl: .15}), .3, .92),
  giveitback: still(P({cx: -26, y: 4, u: 30, R: [20, 106, -20], L: [4, 100, -22], b: 1.6, fl: .4, fL: [-18, 20, 30], fR: [22, -30, 26]}), P({cx: 58, hx: 24, y: -62, R: [10, -70, 80], L: [-6, -62, 72], b: 1.3, fl: .7, dx: -20, ...far, f: 16}), .26, .88),
  comecloser: still(P({cx: 20, y: -20, R: [30, -10, 20]}), P({cy: 50, cx: -10, y: -10, L: [-20, 40, 92], R: [70, -30, -50], b: 1.5, dy: -44, fl: .4, ...low}), .24, .88),
  wolftrap: still(P({cx: -10, y: 4, u: 20, R: [20, 96, 10], L: [0, 92, 8], b: -1.2}), P({cx: 54, hx: 22, y: -62, R: [12, -34, 60], L: [-6, -28, 56], b: -.9, fl: .5, ...low, dx: 10}), .24, .88),
  loosethepack: still(P({cx: 30, y: -40, R: [30, -10, 30], ...low}), P({cx: -30, y: -30, hx: -4, R: [84, 10, 20], L: [-80, 20, 0], b: 1.5, dx: -34, fl: .8, ...low}), .24, .86),
  afterimage: still(P({cy: 40, cx: 40, y: -40, R: [40, 0, -50], b: 1.5, ...low}), P({cy: -40, cx: 20, y: -30, R: [-10, 20, 84], L: [-60, 10, -30], b: 1.5, fl: .5, ...far, f: 24}), .16, .8),
};
export class Oath extends Night {
  constructor(scale = .66, tip = 0) { super(scale, tip, buildOath(), MOVES, SIG); this.carries = 'dash'; }
  target(w) {
    const p = w.p, t = w.t; if (p.dead) { this.deadT ??= this.t; return [keyed(FALLEN, sat((this.t - this.deadT) / 1.1)), 30]; }
    const br = sin(this.t * 2), quick = w.rushing?.(); let rate = 14, pose = P({y: -4 + br * .8, cx: 4 + br * 1.2, R: [44, -30 + br, 12], dy: sin(this.t * .6) * 12});
    // running: low, the sword carried behind. While they Rush, lower still
    if (p.moving) { const f = p.walked / 21, s = sin(f), c = cos(f), q = quick ? 1 : 0; pose = P({y: -13 - q * 9 + 4 * abs(c), hx: 11 + q * 6, cx: 20 + q * 12, cy: 16 - s * 9, hz: s * 2, dx: 8 + q * 14, dy: -10, L: [-36, 0 + 8 * max(0, s), 8 + 34 * s], R: [50, 2, -34], b: 1.25, fl: q * .22, fL: [-15, 0, 0], fR: [15, 0, 0]}); pose.run = f; rate = 20; }
    const a = p.anim, M = a && (SIG[a.src] && a.name !== 'devour' ? SIG[a.src] : MOVES[a.name]); if (M && t < a.t + held(a)) { const q = keyed(M, (t - a.t) / held(a)); if (p.moving && a.name !== 'dash') { q.fL = pose.fL; q.fR = pose.fR; q.run = pose.run; q.y = max(q.y, -24); q.hx = q.hx * .5 + 5; } pose = q; rate = 60; }
    return [pose, rate];
  }
  more(loc, c) { loc[2] = mul(loc[2], S(1.14)); loc[BLADE] = mul(loc[B.foreR], mul(T(0, 111 - 159, 5), RX(c.b))); }
  cloth(hip, chest, root, dt) {
    super.cloth(hip, chest, root, dt); const k = this.k, d = this.data, head = mul(this.bones[2], T(-PIV[2][0], -PIV[2][1], -PIV[2][2])), right = [chest[0], chest[4], chest[8]], back = [-chest[2], 0, -chest[10]], bl = hypot(back[0], back[2]) || 1, wind = this.t * 3;
    for (const r of this.m.ribbon) {
      const o = ap(r.bone === 2 ? head : chest, r.p), L = r.len / (r.rows - 1) * k; if (!r.n || hypot(o[0] - r.n[0][0], o[2] - r.n[0][2]) > 240 * k) { r.n = Array.from({length: r.rows}, (_, i) => [o[0] + back[0] / bl * i * L * .7, o[1] - i * L * .7, o[2] + back[2] / bl * i * L * .7]); r.o = r.n.map(q => q.slice()); }
      for (let i = 0; i < r.rows; i++) { const a = r.n[i], q = r.o[i]; if (!i) { r.n[0] = o; continue; } const u = i / (r.rows - 1), wv = sin(wind + i * .9 + r.side * 4) * .34 * u * k; for (let m = 0; m < 3; m++) { const v = (a[m] - q[m]) * .87; q[m] = a[m]; a[m] += v + (m === 1 ? -.36 * k : (back[m] / bl * .34 + right[m] / k * r.side * .16) * k + right[m] / k * wv); } a[1] = max(a[1], 3); }
      for (let it = 0; it < 6; it++) for (let i = 1; i < r.rows; i++) { const a = r.n[i - 1], q = r.n[i], x = q[0] - a[0], y = q[1] - a[1], z = q[2] - a[2], l = hypot(x, y, z) || 1, f = (l - L) / l, wa = i === 1 ? 0 : .5; for (const [m, e] of [[0, x], [1, y], [2, z]]) { a[m] += e * f * wa; q[m] -= e * f * (1 - wa); } }
      // it lies flat to the sky, so it is as wide from the camera as it is long
      for (let i = 0; i < r.rows; i++) { const a = r.n[max(0, i - 1)], q = r.n[min(r.rows - 1, i + 1)], x = q[0] - a[0], z = q[2] - a[2], l = hypot(x, z), g = min(1, l / (L * .6)), sx = l > .01 ? mix(right[0] / k, z / l, g) : right[0] / k, sz = l > .01 ? mix(right[2] / k, -x / l, g) : right[2] / k, h = hypot(sx, sz) || 1, u = i / (r.rows - 1), w = mix(r.w0, r.w1, u) * (u < .12 ? .6 : 1) * (i === r.rows - 1 ? (r.bone === 2 ? .1 : .8) : 1) * k; for (let j = 0; j < 3; j++) { const e = j - 1, p = (r.first + i * 3 + j) * STRIDE, n = r.n[i]; d[p] = n[0] + sx / h * w * e; d[p + 1] = n[1] + (e ? 0 : 1.6 * k); d[p + 2] = n[2] + sz / h * w * e; d[p + 3] = sx / h * e; d[p + 4] = 0; d[p + 5] = sz / h * e; } }
    }
  }
  reset() { super.reset(); for (const r of this.m.ribbon) r.n = null; }
}
