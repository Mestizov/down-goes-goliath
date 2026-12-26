// Talus in three dimensions. Proportions are read off the design sheet's own turnaround (one unit is one pixel of it: he stands
// 244 tall), and he wears the sheet's own pixels: face, arms in their three charge states, shirt, trousers, coat front and back.
// The mesh is skinned here on the CPU (about 1500 corners); the skirt of the coat and the tie are a small cloth simulation.
const {sin, cos, PI, min, max, abs, hypot, atan2} = Math, TAU = PI * 2, D = PI / 180, sat = v => v < 0 ? 0 : v > 1 ? 1 : v, mix = (a, b, k) => a + (b - a) * k, smooth = (a, b, v) => { v = sat((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const at = (tab, y) => { for (let i = 1; i < tab.length; i++) if (y <= tab[i][0] || i === tab.length - 1) { const a = tab[i - 1], b = tab[i], k = (y - a[0]) / (b[0] - a[0]); return a.slice(1).map((v, j) => mix(v, b[j + 1], k)); } };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const B = {hips: 0, chest: 1, head: 2, armL: 3, foreL: 4, armR: 5, foreR: 6, thighL: 7, shinL: 8, footL: 9, thighR: 10, shinR: 11, footR: 12}, PIV = [[0, 150, 0], [0, 152, 0], [0, 212, 1], [-43, 197, -2], [-43, 159, -2], [43, 197, -2], [43, 159, -2], [-13, 146, 0], [-13, 79, 0], [-13, 14, 0], [13, 146, 0], [13, 79, 0], [13, 14, 0]];
const N = 1024, WHITE = [1012 / N, 1012 / N], IVORY = hex('#ede6e0'), SHADE = hex('#c3b7c4'), NAVY = hex('#2b2f5e'), NAVY2 = hex('#1f2248'), INK = hex('#1a1a24'), ORANGE = hex('#f57a00'), RUST = hex('#c65600'), SILVER = hex('#b9bcc6');
export const STRIDE = 12;                                                             // floats per corner: position, normal, uv, colour, kind

export class Build {
  constructor() { this.v = []; this.solid = []; this.sheet = []; }
  // kind: 0 plain · 1 arm (three charge states) · 2 two-sided coat (navy inside)
  vert(p, uv, col, kind, bone, bone2 = bone, w = 0) { this.v.push({p, uv, col, kind, bone, bone2, w, n: [0, 0, 0]}); return this.v.length - 1; }
  tri(a, b, c, sheet) { (sheet ? this.sheet : this.solid).push(a, b, c); }
  // rows of points, stitched. fn(i, j) -> vert arguments
  grid(rows, cols, fn, sheet, flip) { const id = []; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) id.push(this.vert(...fn(i, j))); for (let i = 1; i < rows; i++) for (let j = 1; j < cols; j++) { const a = id[(i - 1) * cols + j - 1], b = id[(i - 1) * cols + j], c = id[i * cols + j - 1], d = id[i * cols + j]; if (flip) { this.tri(a, c, b, sheet); this.tri(b, c, d, sheet); } else { this.tri(a, b, c, sheet); this.tri(b, d, c, sheet); } } return id; }
  box(x, y, z, w, h, d, col, bone) { const p = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(q => this.vert([x + q[0] * w / 2, y + q[1] * h / 2, z + q[2] * d / 2], WHITE, col, 0, bone)); for (const [a, b, c, e] of [[4, 5, 6, 7], [1, 0, 3, 2], [0, 4, 7, 3], [5, 1, 2, 6], [7, 6, 2, 3], [0, 1, 5, 4]]) { this.tri(p[a], p[b], p[c]); this.tri(p[a], p[c], p[e]); } }
  spike(base, tip, w, col, col2, bone, side = [1, 0, 0]) { // a flat-sided lock of hair or a torn end
    const d = tip.map((t, i) => t - base[i]), L = hypot(...d) || 1, u = side.map((s, i) => s - d[i] * (side[0] * d[0] + side[1] * d[1] + side[2] * d[2]) / L / L), ul = hypot(...u) || 1, a = u.map(q => q / ul * w), n = [d[1] * a[2] - d[2] * a[1], d[2] * a[0] - d[0] * a[2], d[0] * a[1] - d[1] * a[0]].map(q => q / L * .55);
    const P = [base.map((b, i) => b + a[i]), base.map((b, i) => b + n[i]), base.map((b, i) => b - a[i]), base.map((b, i) => b - n[i])], id = P.map((p, i) => this.vert(p, WHITE, i % 2 ? col : col2, 0, bone)), t = this.vert(tip, WHITE, col, 0, bone); for (let i = 0; i < 4; i++) this.tri(id[i], id[(i + 1) % 4], t); }
}

export function buildHero() {
  const b = new Build(), px = (x, y) => [x / N, y / N], TAUc = 10;
  // ── arms: the sheet's own arm, wrapped round. [sheet x, top, bottom], how thick, and how square
  const ARM = [[938, 456, 468, .5, 1], [943, 442, 483, .42, 1], [952, 438, 485, .54, 1], [965, 436, 484, .60, 1], [980, 433, 482, .62, 1], [1000, 432, 485, .59, 1], [1015, 433, 490, .54, 1], [1030, 439, 491, .49, 1], [1050, 439, 492, .50, 1], [1070, 440, 492, .54, 1], [1085, 445, 491, .60, 1], [1100, 449, 487, .64, 1], [1115, 450, 485, .64, 1], [1132, 451, 484.5, .58, 1], [1150, 453, 484.5, .53, 1], [1168, 454, 484.5, .52, 1], [1178, 445, 487, .50, .7], [1188, 438, 489.5, .50, .3], [1202, 431, 490, .46, .12], [1214, 431, 489, .46, .08], [1226, 436, 485, .45, .12], [1232, 442, 479, .42, .3], [1234, 459, 461, .4, 1]];
  for (const s of [-1, 1]) {
    const up = s < 0 ? B.armL : B.armR, fo = up + 1, piv = PIV[up], n = 11, turn = 38 * D;       // the picture faces outward and a little forward
    b.grid(ARM.length, n, (i, j) => { const [x, t, u, k, sq] = ARM[i], h = (u - t) / 2 * k, f = j / (n - 1) * TAU, m = f <= PI ? f / PI : 2 - f / PI, drop = (x - 965) * .337, mid = ((t + u) / 2 - 461.5) * -.3; let o = sin(f), z = cos(f); if (sq < 1) { const e = 1 / max(abs(o), abs(z)); const q = mix(e, 1, sq); o *= mix(1, q, .8); z *= mix(1, q, .8); } o *= x > 1176 ? .86 : 1; z = z * h + mid; o *= h; const X = o * cos(turn) + -z * sin(turn), Z = z * cos(turn) + o * sin(turn);
      const w = smooth(30, 47, drop); return [[piv[0] + s * X, piv[1] - drop, piv[2] + Z], px((x - 925) * 2, mix(t + 2.5, u - 2.5, m) * 2 - 854), [1, 1, 1], 1, up, fo, w]; }, false, s > 0); }
  for (const s of [-1, 1]) { const fo = s < 0 ? B.foreL : B.foreR, X = s * 43; b.spike([X - s * 3, 116, 9], [X - s * 12, 106.5, 9], 5, hex('#b9704f'), hex('#d8926c'), fo, [0, 1, 0]); }
  // ── torso: the torn shirt
  const TOR = [[150, 22, 15, 0], [158, 23, 16, 0], [168, 26, 17.5, 1], [178, 32, 20, 2], [188, 37, 22.5, 3], [197, 38, 22, 2], [204, 31, 18, 0], [209, 19, 13, -1], [213, 11, 10, 0]];
  b.grid(TOR.length, 15, (i, j) => { const [y, w, d, z] = TOR[i], a = j / 14 * TAU - PI, X = sin(a) * w, Z = cos(a) * d + z; return [[X, y, Z], px((max(-27, min(27, X / .8)) + 398 - 364) * 2 + 632, (723 + (194 - y) / .875 - 684) * 2 + 474), abs(a) > 1.7 ? [.6, .6, .6] : [1, 1, 1], 0, B.chest]; }, false);
  // shirt collar, belt
  for (const s of [-1, 1]) { const q = [[s * 3, 207, 14], [s * 15, 209, 9], [s * 11, 218, 5], [s * 6, 215, 10]].map((p, i) => b.vert(p, WHITE, i === 1 ? hex('#3a3548') : hex('#232030'), 0, B.chest)); if (s > 0) { b.tri(q[0], q[1], q[2], 1); b.tri(q[0], q[2], q[3], 1); } else { b.tri(q[0], q[2], q[1], 1); b.tri(q[0], q[3], q[2], 1); } }
  b.grid(2, 15, (i, j) => { const a = j / 14 * TAU - PI; return [[sin(a) * 23.5, 146.5 + i * 7, cos(a) * 16.5], WHITE, hex(j % 3 ? '#1b1822' : '#393446'), 0, B.hips]; }); b.box(0, 150, 17, 12, 8, 2.6, SILVER, B.hips); b.box(0, 150, 18.4, 7, 4, 1.4, hex('#f2f3f8'), B.hips);
  // ── trousers: pinstripes
  const PEL = [[132, 21, 13.5], [140, 24, 16], [148, 23.4, 16]]; b.grid(3, 13, (i, j) => { const [y, w, d] = PEL[i], a = j / 12 * TAU - PI; return [[sin(a) * w, y, cos(a) * d], px((574 + (sin(a) * .5 + .5) * 40 - 558) * 1.4 + 780, (700 + (148 - y) * .9 - 682) * 1.4 + 474), [1, 1, 1], 0, B.hips]; });
  const LEG = [[150, 14, 15.5], [138, 16, 17], [122, 16.6, 17.6], [104, 15.2, 16.4], [88, 13.4, 14.8], [78, 13, 14.6], [66, 13.4, 14.6], [48, 12.6, 14], [30, 12.8, 14.6], [17, 13.8, 16], [12, 14, 16.8]], EDGE = [[682, 577, 602], [700, 572, 603], [728, 567, 602], [768, 563.5, 590], [800, 562, 586], [830, 560, 579]];
  for (const s of [-1, 1]) { const th = s < 0 ? B.thighL : B.thighR, X0 = s * 13; b.grid(LEG.length, 11, (i, j) => { const [y, w, d] = LEG[i], a = j / 10 * TAU, m = a <= PI ? a / PI : 2 - a / PI, sy = 692 + (150 - y) / 138 * 138, [l, r] = at(EDGE, sy); const hipW = smooth(138, 152, y); return [[X0 - s * cos(a) * w, y, sin(a) * d], px((mix(l + 5, r - 5, m) - 558) * 1.4 + 780, (sy - 682) * 1.4 + 474), a > PI ? [.72, .72, .78] : [1, 1, 1], 0, ...(y > 100 ? [th, B.hips, hipW * .5] : [th, th + 1, smooth(90, 68, y) === 0 ? 1 - smooth(68, 90, y) : 1 - smooth(68, 90, y)])]; }, false, s < 0);
    // ── shoes: black, glossy
    const F = th + 2, X = X0, SH = [[-10, 8, 14], [0, 9.4, 15], [10, 9.8, 12], [20, 9.6, 9.4], [28, 7.8, 7], [33, 3.6, 4.8]]; b.grid(SH.length, 9, (i, j) => { const [z, w, h] = SH[i], q = j / 8, a = q * PI; return [[X - cos(a) * w * (j === 0 || j === 8 ? 1.12 : 1), j === 0 || j === 8 ? 0 : sin(a) * h + 1, z], WHITE, hex(j === 3 ? (i > 1 ? '#a7a4c4' : '#4a4660') : j === 5 && i === 3 ? '#8a86aa' : j < 1 || j > 7 ? '#0f0d15' : '#23202d'), 0, F]; }, false, true); const back = Array.from({length: 9}, (_, j) => { const a = j / 8 * PI; return b.vert([X - cos(a) * 8, sin(a) * 14 + (j % 8 ? 1 : 0), -10], WHITE, hex('#1b1922'), 0, F); }); for (let j = 1; j < 8; j++) b.tri(back[0], back[j + 1], back[j]); b.box(X, 2, -5, 16, 5, 10, hex('#0f0d15'), F); }
  // ── head
  const HD = [[204, 9, 8, -10], [213, 8.6, 8, -10], [217.5, 7.2, 11.4, -9], [219, 6.4, 13.4, -9], [222.5, 9.2, 13.8, -10], [227, 10, 13.2, -11.5], [231, 10.2, 12.4, -12.6], [235, 10.2, 13, -13], [239, 9.8, 12.2, -13], [243, 8.2, 9.4, -12], [246, 5, 4, -8]];
  const ring = (a0, a1, n, uv) => b.grid(HD.length, n, (i, j) => { const [y, w, f, r] = HD[i], a = mix(a0, a1, j / (n - 1)), c = cos(a), s = sin(a), sq = i > 2 && i < 9 ? .72 : 1, X = Math.sign(s) * Math.pow(abs(s), sq) * w, Z = c > 0 ? Math.pow(c, sq) * f : c * -r, skin = i < 3; return [[X, y, Z + 1], uv(X, y, Z), skin && i < 2 ? [.86, .82, .86] : [1, 1, 1], 0, B.head]; });
  const face = (X, y) => px((395 + X / .285 - 340) * 2 + 632, (min(561, 554 - (y - 218.5) / .25) - 438) * 2), prof = (X, y, Z) => px((717 + (Z - 14) / .25 - 598) * 2 + 632, (min(543, 541 - (y - 218.5) / .292) - 440) * 2 + 252);
  ring(-46 * D, 46 * D, 7, face); ring(46 * D, 180 * D, 7, prof); ring(-180 * D, -46 * D, 7, prof);
  { const q = [[0, 232, 13.4], [-2.4, 226, 14.6], [2.4, 226, 14.6], [0, 226.6, 17.4], [0, 224.6, 14.4]].map(p => b.vert(p, face(p[0], p[1]), [1, 1, 1], 0, B.head)); b.tri(q[0], q[1], q[3]); b.tri(q[0], q[3], q[2]); b.tri(q[1], q[4], q[3]); b.tri(q[3], q[4], q[2]); }
  for (const s of [-1, 1]) { b.box(s * 10.6, 229, -1.5, 2, 6.4, 4.4, hex('#d08a66'), B.head); b.box(s * 5.4, 231.6, 14.6, 8.4, .9, .8, INK, B.head); b.box(s * 5.4, 227.8, 14.6, 8.4, .8, .8, INK, B.head); b.box(s * 9.4, 229.7, 14.4, .8, 4.6, .8, INK, B.head); b.box(s * 1.4, 229.7, 15, .7, 4.4, .8, INK, B.head); b.box(s * 10.7, 231.3, 7, .7, .9, 15, INK, B.head); }
  // swept-back hair: dark on the crown, silver at the temples
  const DK = hex('#211e2a'), DK2 = hex('#3b374a'), SV = hex('#9a96c0'), SV2 = hex('#cfcdea');
  for (const [x, y, z, tx, ty, tz, w, g] of [[-4, 244, 8, -5, 252, -4, 3.4, 0], [0, 244.6, 9, 1, 254, -3, 3.6, 0], [4, 244, 8, 6, 251.5, -4, 3.4, 0], [-7, 242, 3, -11, 248, -10, 3.4, 0], [7, 242, 3, 11, 248, -10, 3.4, 0], [-3, 245, 1, -4, 251, -14, 4, 0], [3, 245, 1, 4, 251, -14, 4, 0], [0, 243, -6, 0, 246, -20, 4.4, 0], [-6, 240, -7, -9, 242, -19, 4, 0], [6, 240, -7, 9, 242, -19, 4, 0], [-9, 236, 1, -13, 238, -12, 3.4, 1], [9, 236, 1, 13, 238, -12, 3.4, 1], [-9.4, 232, -4, -13, 231, -15, 3, 1], [9.4, 232, -4, 13, 231, -15, 3, 1], [-4, 235, -11, -5, 232, -20, 4, 0], [4, 235, -11, 5, 232, -20, 4, 0], [0, 230, -11, 0, 225, -18, 4, 0], [-6, 228, -10, -8, 222, -15, 3.2, 0], [6, 228, -10, 8, 222, -15, 3.2, 0]]) b.spike([x, y, z], [tx, ty, tz], w, g ? SV : DK, g ? SV2 : DK2, B.head, abs(x) > 5 ? [0, 1, 0] : [1, 0, 0]);
  // ── coat, down to the belt. Columns run from one front edge round the back to the other.
  const ang = [36, 56, 78, 98, 118, 139, 160, 180, 200, 221, 242, 262, 282, 304, 324], nc = ang.length;
  const FL = [[690, 243, 226], [718, 241, 228], [738, 240, 225], [758, 236, 222], [778, 231, 213], [798, 225, 206], [818, 219, 202], [843, 214, 212]], FR = [[690, 264, 283], [718, 265.7, 283], [738, 267, 288], [758, 269, 295], [778, 274, 303], [798, 279, 312], [818, 283, 322], [843, 286, 290]], BW = [[30, 66], [62, 68], [85, 56], [105, 43], [120, 35], [135, 29], [150, 24.5], [165, 23], [195, 23], [205, 21], [215, 17]];
  const coatUV = (j, y) => { const a = ang[j]; if (a > 97 && a < 263) { const [w] = at(BW, y), k = (a - 180) / 82; return px((979.5 + k * w - 905) * 2 + 268, (337 - max(34, y) - 105) * 2 + 404); } const sy = min(840, 676 + (226 - y) / 1.19), rt = a < 180, [i, o] = at(rt ? FR : FL, sy), t = sat(((rt ? a : 360 - a) - 36) / 62); return px((mix(i + (rt ? 1 : -1), o + (rt ? -1.5 : 1.5), t) - 200) * 2, (sy - 672) * 2 + 404); };
  const CT = [[148, 27, 20.5, -1], [158, 28, 21, -1], [168, 31, 22, 0], [180, 37, 25, 0], [192, 42, 27, 0], [202, 39, 24.5, -1], [208, 27, 19, -2], [212, 17, 14, -2]];
  // the front/back pictures meet at the side seam, so that column is there twice
  const COL = []; ang.forEach((a, j) => { COL.push([j, 0]); if (a === 98 || a === 262) COL.push([j, 1]); }); const uvAt = (c, y) => { const [j, dup] = COL[c], a = ang[j]; if ((a === 98 && dup) || (a === 262 && !dup)) return coatUV(j, y); if (a === 98 || a === 262) { ang[j] = a === 98 ? 97 : 263; const q = coatUV(j, y); ang[j] = a; return q; } return coatUV(j, y); };
  b.grid(CT.length, COL.length, (i, c) => { const [y, w, d, z] = CT[i], a = ang[COL[c][0]] * D; return [[sin(a) * w, y, cos(a) * d + z], uvAt(c, y), [1, 1, 1], 2, B.chest]; }, true);
  // collar: high, navy, piped in ivory
  const CA = [40, 58, 84, 112, 146, 180, 214, 248, 276, 302, 320], CR = [[207, 17, 14.5, -1], [217, 21, 17.5, -2], [226, 25, 20.5, -3], [228.6, 26, 21.4, -3.4]]; b.grid(3, CA.length, (i, j) => { const [y, w, d, z] = CR[i], a = CA[j] * D, e = j === 0 || j === CA.length - 1; return [[sin(a) * w, y + (e ? -2 : 0), cos(a) * d * (e ? 1.12 : 1) + z], WHITE, e ? IVORY : j % 2 ? NAVY : NAVY2, 0, B.chest]; }, true); b.grid(2, CA.length, (i, j) => { const [y, w, d, z] = CR[i + 2], a = CA[j] * D, e = j === 0 || j === CA.length - 1; return [[sin(a) * w * 1.004, y + (e ? -2 : 0), cos(a) * d * (e ? 1.12 : 1) + z], WHITE, IVORY, 0, B.chest]; }, true);
  // torn shoulders
  let r = 5; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (const s of [-1, 1]) { const na = 9, cap = (u, k) => { const a = mix(-86, 86, k) * D, R = 23 - u * 2; return [s * (14 + u * 37), 187.5 - u * u * 8 + R * cos(a) + (1 - u) * 1.5, -2 + (19 + u * 2) * sin(a) * -1]; };
    b.grid(4, na, (i, j) => [cap(i / 3, j / (na - 1)), WHITE, (i + j) % 3 === 0 ? SHADE : IVORY, 0, B.chest], true, s > 0);
    for (let j = 0; j < 13; j++) { const k = (j + .5) / 13, p = cap(1, k), a = mix(-86, 86, k) * D, L = 9 + rnd() * 12, up = rnd() * 9 - 1, tip = [p[0] + s * L, p[1] + up * cos(a) - (1 - cos(a)) * 5, p[2] - sin(a) * L * .5], mid = p.map((q, i) => mix(q, tip[i], .62)); b.spike([p[0] - s * 3, p[1] - .5, p[2]], mid.map((q, i) => i === 1 ? q + 2 : q), 3.6, IVORY, SHADE, B.chest, [0, sin(a), cos(a)]); b.spike(mid.map((q, i) => i === 0 ? q - s * 3 : q), tip, 2.7, INK, hex('#33303f'), B.chest, [0, sin(a), cos(a)]); if (j % 3 === 1) b.spike(mid, [tip[0] - s * 1, tip[1] + 7, tip[2] + 3], 1.7, INK, INK, B.chest); } }
  // tie knot
  b.spike([0, 209.5, 13.4], [0, 199, 17.6], 5, ORANGE, RUST, B.chest); b.box(0, 206.5, 14.6, 7.4, 6, 4, ORANGE, B.chest);

  // ── cloth: the skirt of the coat, then the tie. These corners are not skinned; the simulation places them.
  const HEM = [26, 50, 38, 64, 44, 62, 50, 38, 50, 62, 44, 64, 38, 50, 26], ROWS = 7, cloth = {cols: nc, rows: ROWS, rest: [], first: b.v.length, map: []}, SK = [[26, 74, 45, -27], [60, 62, 40, -20], [90, 49, 33, -13], [120, 36, 26, -6], [148, 27, 20.5, -1]];
  for (let i = 0; i < ROWS; i++) for (let j = 0; j < nc; j++) { const y = mix(150, HEM[j], i / (ROWS - 1)), [w, d, z] = at(SK, y), a = ang[j] * D, fold = 1 + .05 * i / 6 * (j % 2 ? 1 : -1); cloth.rest.push([sin(a) * w * fold, y, cos(a) * d * fold + z]); }
  b.grid(ROWS, COL.length, (i, c) => { const k = i * nc + COL[c][0]; cloth.map.push(k); return [cloth.rest[k].slice(), uvAt(c, max(30, cloth.rest[k][1])), [1, 1, 1], 2, -1]; }, true, true);
  const tie = {rest: [], first: b.v.length, rows: 7}; for (let i = 0; i < 7; i++) { const u = i / 6, w = i === 6 ? .6 : 3 + u * 4.6; for (const s of [-1, 1]) tie.rest.push([s * w * .8 + u * u * 20, 201 - u * 44, 18.5 + sin(u * PI) * 8 + u * 5]); } b.grid(7, 2, (i, j) => [tie.rest[i * 2 + j].slice(), WHITE, i % 2 ? ORANGE : RUST, 0, -1], true, true);

  return finish(b, cloth, tie);
}
// what both characters' models need at the end
export function finish(b, cloth, tie) {
  // outline directions: solid parts swell along their averaged normal; sheets grow outwards only along their free edges
  const key = v => v.bone + ':' + v.p.map(q => Math.round(q * 50)).join(), sum = new Map(), add = (v, x, y, z) => { const k = key(v), q = sum.get(k) || [0, 0, 0]; q[0] += x; q[1] += y; q[2] += z; sum.set(k, q); }, V = b.v, sub = (a, c) => [a[0] - c[0], a[1] - c[1], a[2] - c[2]], X = (a, c) => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]];
  for (let i = 0; i < b.solid.length; i += 3) { const [p, q, s] = [0, 1, 2].map(j => V[b.solid[i + j]]), n = X(sub(q.p, p.p), sub(s.p, p.p)); for (const v of [p, q, s]) add(v, ...n); }
  const edges = new Map(); for (let i = 0; i < b.sheet.length; i += 3) for (let j = 0; j < 3; j++) { const a = V[b.sheet[i + j]], c = V[b.sheet[i + (j + 1) % 3]], o = V[b.sheet[i + (j + 2) % 3]], k = [key(a), key(c)].sort().join('|'); edges.set(k, edges.has(k) ? null : [a, c, o]); }
  cloth.edge = []; for (const e of edges.values()) if (e) { const [a, c, o] = e, d = sub(c.p, a.p), t = sub(o.p, a.p), L = hypot(...d) || 1, k = (d[0] * t[0] + d[1] * t[1] + d[2] * t[2]) / L / L, out = [0, 1, 2].map(i => a.p[i] + d[i] * k - o.p[i]), l = hypot(...out) || 1; for (const v of [a, c]) add(v, out[0] / l * 100, out[1] / l * 100, out[2] / l * 100); }
  for (const v of V) { const q = sum.get(key(v)) || [0, 0, 0], L = hypot(...q); v.n = L > 1e-6 ? q.map(c => c / L) : [0, 0, 0]; }
  return {verts: V, index: new Uint16Array([...b.solid, ...b.sheet]), solid: b.solid.length, sheet: b.sheet.length, cloth, tie};
}

// ───────────────────────────────────────── movement
// A pose. y: hips up/down · hx/hz hips pitch and roll · cx/cy/cz chest pitch, twist, roll · dx/dy head · L/R: where each fist is, measured
// u: off the ground · f: a lunge toward what he hits, both only drawn · from the belt (x, up, forward) · fL/fR: feet (x, forward, lift) · g: how much bigger the fists look (blows are drawn larger than life)
const BASE = {y: -4, hx: 2, hz: 0, cx: 4, cy: 0, cz: 0, dx: -4, dy: 0, L: [-60, -30, 10], R: [60, -30, 10], fL: [-27, 7, 0], fR: [27, -6, 0], g: 1, u: 0, f: 0}, P = o => ({...BASE, ...o}), both = (x, y, z, o) => P({L: [-x, y, z], R: [x, y, z], ...o});
const flip = p => ({...p, hz: -p.hz, cy: -p.cy, cz: -p.cz, dy: -p.dy, L: [-p.R[0], p.R[1], p.R[2]], R: [-p.L[0], p.L[1], p.L[2]], fL: [-p.fR[0], p.fR[1], p.fR[2]], fR: [-p.fL[0], p.fL[1], p.fL[2]]});
const wind = P({cy: -50, cx: -2, y: -9, L: [-46, 22, -44], R: [38, 30, 38], fL: [-28, -16, 0], fR: [26, 20, 0]}), hit = P({cy: 54, cx: 14, hx: 8, y: -12, L: [6, 36, 122], R: [54, 6, -22], fL: [-20, 36, 0], fR: [30, -34, 0], dy: -30, g: 1.34}), over = {...hit, cy: 62, L: [14, 32, 126], g: 1.42};
const rise = both(13, 106, -10, {cx: -18, hx: -6, y: 3, fL: [-22, 6, 0], fR: [22, -8, 6], dx: 12}), slam = both(17, -52, 66, {cx: 46, hx: 18, y: -40, fL: [-40, 24, 0], fR: [40, -22, 0], dx: -34, g: 1.36});
const REAR = P({cy: -30, cx: -16, R: [26, 108, -14], L: [-46, 30, 44], y: 2}), OPEN = both(92, 44, -4, {cx: -14, y: -6}), WIND = {hammer: rise, fault: REAR, clap: OPEN, left: wind, right: flip(wind)};
// What he will do next, so he can rear back in the instant before it: the blow itself lands the moment the move starts.
const NEXT = {crater: 'hammer', faultline: 'fault', liveground: 'hammer', flashpoint: 'hammer', upheaval: 'hammer', swat: 'hammer', hammerblow: 'hammer', epicenter: 'hammer', earthquake: 'hammer', fastball: 'hammer', kineticburst: 'hammer', thunderclap: 'clap', undertow: 'clap', haymaker: 'right', rubble: 'right', groundpound: 'right', clothesline: 'left', skyhook: 'right'};
// [share of the move's time, pose]. The body snaps to a blow and then holds it: the held picture is what the eye keeps.
const MOVES = {
  left: [[0, wind], [.1, hit], [.2, over], [.62, hit], [1, BASE]], right: null,
  hammer: [[0, rise], [.14, slam], [.72, slam], [1, BASE]],
  fault: [[0, REAR], [.12, P({cy: 34, cx: 50, hx: 20, y: -52, R: [4, -80, 58], L: [-72, 16, -34], fL: [-34, 34, 0], fR: [36, -36, 0], dx: -34, g: 1.4})], [.8, P({cy: 32, cx: 48, hx: 20, y: -50, R: [4, -78, 56], L: [-70, 12, -30], fL: [-34, 34, 0], fR: [36, -36, 0], dx: -32, g: 1.3})], [1, BASE]],
  clap: [[0, OPEN], [.14, both(8, 34, 84, {cx: 18, hx: 8, y: -14, fL: [-34, 26, 0], fR: [34, -22, 0], g: 1.3})], [.74, both(10, 34, 82, {cx: 16, hx: 8, y: -13, fL: [-34, 26, 0], fR: [34, -22, 0], g: 1.2})], [1, BASE]],
  roar: [[0, both(30, 22, 40, {cx: 24, y: -16, dx: 14})], [.16, both(78, -8, -26, {cx: -20, hx: -4, y: -8, dx: -26, fL: [-38, 10, 0], fR: [38, -8, 0], g: 1.15})], [.84, both(80, -4, -28, {cx: -22, hx: -4, y: -7, dx: -28, fL: [-38, 10, 0], fR: [38, -8, 0], g: 1.15})], [1, BASE]],
  guard: [[0, both(14, 36, 46, {cx: 12, y: -14, fL: [-34, 14, 0], fR: [34, -12, 0], g: 1.12})], [.85, both(12, 40, 46, {cx: 10, y: -12, fL: [-34, 14, 0], fR: [34, -12, 0], g: 1.12})], [1, BASE]],
  land: [[0, slam], [.5, P({y: -58, cx: 40, hx: 22, R: [16, -84, 50], L: [-80, 22, -30], fL: [-44, 30, 0], fR: [40, -30, 0], dx: -36, g: 1.3})], [1, BASE]],
}; MOVES.right = MOVES.left.map(([t, p]) => [t, flip(p)]); MOVES.dive = MOVES.hammer;
// The poses that belong to one ability each, so that it can be told by his outline alone. From above, that means arms far out, a body thrown one way, feet wide.
// A move under `left`/`right` is mirrored for the left hand. [share of the time, pose]: a short wind-up, then the held picture.
const low = {fL: [-46, 30, 0], fR: [46, -28, 0]}, deep = {fL: [-26, 52, 0], fR: [30, -56, 4]}, hold = (a, b, k = .14, e = .8, c = b) => [[0, a], [k, b], [e, c], [1, BASE]];
export const SIG = {
  crater: hold(both(16, 104, -16, {cx: -24, u: 34, y: 0, fL: [-22, -20, 30], fR: [22, -26, 34]}), both(46, -86, 44, {cx: 58, hx: 24, y: -62, ...low, dx: -10, g: 1.45})),
  faultline: hold(REAR, P({cy: 40, cx: 54, hx: 22, y: -58, R: [2, -84, 60], L: [-96, 58, -30], ...deep, dx: -34, g: 1.45, f: 12}), .12),
  rubble: hold(P({cy: 60, cx: 34, y: -34, R: [70, -70, -34], L: [-30, 10, 44], ...low}), P({cy: -58, cx: -12, y: -6, R: [-8, 84, 74], L: [-74, -10, -40], ...deep, g: 1.35, dy: 30}), .18),
  liveground: hold(both(24, 70, 24, {cx: 0, y: -10}), both(20, -88, 66, {cx: 62, hx: 26, y: -66, ...low, dx: -40, g: 1.3}), .16, .86),
  flashpoint: hold(both(10, 44, 52, {cx: 18, y: -22, cy: 0}), P({cy: -66, cx: -10, y: -4, R: [98, 78, 10], L: [-30, -8, 20], fL: [-34, 14, 0], fR: [34, -14, 0], dy: 62, g: 1.2}), .22, .86),
  debris: hold(both(30, -60, 40, {cx: 38, y: -44, ...low}), both(82, 74, -6, {cx: -20, y: 2, u: 16, dx: 16, fL: [-20, 0, -10], fR: [20, -6, -14]}), .3, .9),
  thunderclap: hold(both(100, 30, -30, {cx: -20, y: -10, ...low}), both(7, 30, 90, {cx: 24, hx: 10, y: -30, ...deep, g: 1.45, f: 14}), .12),
  skyhook: hold(P({cy: 64, cx: 30, y: -44, R: [54, -50, -30], L: [-20, 30, 50], ...low}), P({cy: -44, cx: -20, y: 4, u: 44, f: 14, R: [8, 112, 26], L: [-66, -30, -40], fL: [-16, -30, -20], fR: [20, 34, 44], g: 1.5, dx: 20}), .16, .74),
  upheaval: hold(both(34, -70, 48, {cx: 52, hx: 20, y: -56, ...low}), both(60, 94, 22, {cx: -22, hx: -6, y: 0, ...low, dx: 18, g: 1.35}), .2, .86),
  swat: hold(P({cy: -24, cx: -20, y: 0, u: 26, R: [40, 108, -20], L: [-70, 40, 20], fR: [20, -30, 26]}), P({cy: 48, cx: 40, hx: 16, y: -40, R: [-6, -40, 92], L: [-88, 44, -34], ...deep, g: 1.5, f: 10}), .16),
  groundpound: hold(P({cy: -40, cx: -14, y: 0, u: 26, R: [40, 104, -20], L: [-60, 20, 30], fL: [-16, 20, 34], fR: [20, -30, 20]}), P({cy: 26, cx: 56, hx: 24, y: -68, R: [12, -84, 48], L: [-100, 26, 0], fL: [-50, 40, 0], fR: [34, -50, 0], dx: -20, g: 1.5}), .13, .84),
  hammerblow: hold(both(70, 60, 10, {cx: -16, y: -2, dx: 20}), both(9, 34, 26, {cx: -12, y: 2, u: 40, dx: -8, fL: [-9, -8, 0], fR: [9, 4, 0]}), .2, .9),          // he hangs in the air with his arms crossed: the fists do the work
  epicenter: hold(P({cx: -12, y: 2, L: [-84, 40, 0], R: [84, 40, 0], fR: [30, 20, 60]}), both(92, -6, 0, {cx: 20, y: -56, fL: [-50, 0, 0], fR: [50, 4, 0], dx: -10}), .2, .86),
  pinball: hold(wind, P({cy: 76, cx: 8, hx: 6, y: -22, L: [22, 22, 128], R: [80, 40, -50], ...deep, dy: -46, g: 1.45, f: 22}), .12),
  earthquake: hold(both(70, 104, -10, {cx: -26, u: 50, y: 4, dx: 20, fL: [-34, -20, 30], fR: [34, -20, 30]}), both(34, -92, 58, {cx: 66, hx: 28, y: -80, fL: [-58, 34, 0], fR: [58, -30, 0], dx: -30, g: 1.6}), .16, .88),
  clothesline: hold(P({cy: 84, cx: 6, y: -20, L: [-60, 34, 40], R: [60, 0, -30], ...low}), P({cy: -44, cx: 10, y: -22, L: [-108, 40, 26], R: [40, 10, 40], ...deep, dy: 30, g: 1.4}), .1, .74, P({cy: -84, cx: 8, y: -22, L: [-108, 40, 0], R: [36, 10, 44], ...deep, dy: 50, g: 1.4})),
  undertow: hold(both(74, 40, 82, {cx: 26, y: -18, ...deep, g: 1.3}), both(34, -4, -34, {cx: -26, hx: -8, y: -30, fL: [-34, 40, 0], fR: [36, 30, 0], dx: 14, g: 1.15}), .3, .84),
  fastball: hold(P({cy: 78, cx: -18, y: 0, R: [66, 70, -60], L: [-10, 50, 74], fL: [-20, 44, 56], fR: [24, -20, 0]}), P({cy: -62, cx: 48, hx: 18, y: -34, R: [-30, -10, 92], L: [-70, 26, -44], fL: [-22, 58, 0], fR: [26, -50, 34], g: 1.35, f: 18}), .2),
  breakapart: hold(both(-16, 40, 56, {cx: 26, y: -24, ...low}), both(104, 52, -16, {cx: -22, y: -16, ...low, dx: 20, g: 1.3}), .2, .84),
  immovable: hold(both(60, 20, 30, {y: -10}), both(-14, 28, 34, {cx: -4, y: -26, fL: [-52, 6, 0], fR: [52, -4, 0], dx: -18, g: 1.15}), .14, .9),
  haymaker: hold(P({cy: 92, cx: -10, y: -26, R: [58, 34, -84], L: [-40, 40, 56], fL: [-30, 40, 0], fR: [34, -46, 0]}), P({cy: -72, cx: 26, hx: 10, y: -38, R: [-16, 30, 132], L: [-66, 26, -70], fL: [-28, 66, 0], fR: [32, -72, 6], dy: 34, g: 1.8, f: 34}), .14, .86),
  payback: hold(both(24, 30, 34, {cx: 40, hx: 14, y: -46, ...low}), both(96, 20, -36, {cx: -30, hx: -8, y: -20, fL: [-54, 14, 0], fR: [54, -10, 0], dx: -36, g: 1.3}), .14, .88),
  kineticburst: hold(both(16, 0, 34, {cx: 66, hx: 40, y: -40, u: 30, fL: [-12, 26, 50], fR: [12, 26, 50]}), both(98, 78, 0, {cx: -26, u: 54, y: 0, fL: [-54, -20, 10], fR: [54, -20, 10], dx: 24, g: 1.5}), .2, .86),
  // the bigger pool
  bobandweave: hold(P({cy: 30, cz: 34, cx: 34, y: -62, L: [-34, 34, 40], R: [44, 30, 34], fL: [-56, 20, 0], fR: [40, -20, 0], dx: 10}), P({cy: 62, cz: -26, cx: 4, hx: 6, y: -8, L: [30, 70, 104], R: [50, 26, 6], fL: [-34, 44, 0], fR: [40, -40, 20], g: 1.4, dy: -30}), .16),
  stopsign: hold(P({cy: -78, cz: 8, cx: 6, y: -24, L: [-66, 30, -40], R: [-30, 26, 40], ...low}), P({cy: 82, cz: -10, cx: 10, y: -22, L: [66, 36, 92], R: [96, 30, 44], ...deep, g: 1.35, f: 8}), .16, .8),
  'stopsign:hammer': hold(P({cy: 96, cx: -20, y: 0, R: [92, 90, -50], L: [36, 100, -40], fL: [-26, 40, 44], fR: [26, -30, 0]}), P({cy: -70, cx: 44, hx: 16, y: -34, R: [-44, 10, 90], L: [-90, 10, 10], ...deep, g: 1.4, f: 22}), .2),
  manholecover: hold(P({cy: 104, cx: 24, y: -48, R: [70, -40, -70], L: [-40, 30, 50], ...low, dy: -50}), P({cy: -84, cx: 2, y: -10, R: [-20, 56, 108], L: [-80, 40, -60], fL: [-24, 60, 0], fR: [30, -58, 26], g: 1.3, f: 14, dy: 40}), .2, .84),
  headbutt: hold(P({cx: -46, hx: -10, y: -6, L: [-70, 10, 30], R: [70, 10, 30], dx: -34, fL: [-28, 26, 0], fR: [28, -20, 0]}), P({cx: 74, hx: 34, y: -26, L: [-76, -10, -56], R: [76, -10, -56], ...deep, dx: 40, g: 1.05, f: 40}), .2, .8),
  fusebox: hold(P({cy: -40, cx: -8, y: 4, u: 14, R: [50, 110, 0], L: [-60, 20, 20]}), P({cy: 20, cx: 62, hx: 20, y: -74, R: [22, -96, 30], L: [-70, 96, -40], fL: [-60, 10, 0], fR: [46, -40, 0], dx: -30, g: 1.45}), .16, .84),
  jumpercables: hold(both(20, 20, 60, {cx: 20, y: -18}), P({cx: -14, y: -14, L: [-104, 84, 20], R: [104, 84, 20], fL: [-44, 10, 0], fR: [44, -10, 0], dx: 14, g: 1.35}), .2, .86),
  compactcar: hold(both(56, 108, -20, {cx: -30, hx: -8, y: -14, ...low, dx: 24, g: 1.3}), both(40, 44, 116, {cx: 50, hx: 18, y: -26, ...deep, g: 1.3, f: 20, dx: -26}), .4, .86),
  'compactcar:right': hold(P({cy: 20, cx: -20, L: [-70, 40, 30], R: [70, 50, -30], fR: [20, -40, 40]}), P({cy: -20, cx: -40, hx: -16, y: -2, L: [-84, 60, -10], R: [80, 40, -40], fL: [-20, -16, 0], fR: [14, 96, 62], dx: 26, f: 10}), .14, .8),
  volley: hold(P({cy: 70, cx: -20, y: -8, L: [-20, 70, 60], R: [70, 100, -40], fL: [-26, 34, 0], fR: [28, -30, 0]}), P({cy: -58, cx: 30, u: 34, y: 0, R: [-10, 76, 104], L: [-80, -20, -30], fL: [-16, -40, 40], fR: [22, -30, 60], g: 1.5}), .14, .8),
  longtoss: hold(P({cy: 88, cx: -30, y: -20, R: [90, 60, -76], L: [-30, 96, 60], fL: [-24, 56, 40], fR: [30, -36, 0], dx: 20}), P({cy: -50, cx: 60, hx: 26, y: -30, R: [-10, -40, 84], L: [-60, 40, -76], fL: [-26, 60, 0], fR: [22, -70, 60], g: 1.3, f: 26}), .24, .84),
  hydrant: hold(P({cy: 20, cx: 20, y: -30, L: [-60, 20, 40], R: [60, 10, 30], fR: [24, -40, 30]}), P({cy: -40, cx: -46, cz: 20, y: -4, L: [-96, 70, 10], R: [60, -10, -70], fL: [-18, -10, 0], fR: [40, 104, 80], dx: 30, f: 6}), .16, .84),
  punchingbag: hold(P({cy: 40, cx: 10, y: -16, L: [-24, 52, 44], R: [24, 50, 40], fL: [-24, 30, 0], fR: [26, -24, 0]}), P({cy: -76, cz: -12, cx: 6, y: -14, R: [-16, 48, 116], L: [-26, 58, 34], fL: [-24, 34, 0], fR: [30, -36, 10], g: 1.5, dy: 30, f: 10}), .12, .76),
  expresstrain: hold(P({cx: -20, y: 6, u: 20, L: [-60, 100, 0], R: [60, 100, 0], fR: [26, 20, 70]}), P({cy: -90, cx: 6, y: -44, L: [-110, 40, 0], R: [112, 40, 0], fL: [-60, 0, 0], fR: [60, 6, 0], dy: 80, g: 1.35}), .18, .88),
  drumroll: hold(P({cx: 26, y: -48, L: [-28, 74, 50], R: [30, -40, 70], ...low, dx: -20}), P({cx: 34, y: -56, L: [-26, -66, 76], R: [34, 92, 30], ...low, dx: -30, g: 1.4}), .3, .8),
  headlock: hold(P({cy: 50, cx: 20, y: -20, L: [-90, 40, 60], R: [40, 20, 40], ...low}), P({cy: -26, cz: -16, cx: 20, y: -20, L: [-26, 6, 40], R: [18, 14, 46], fL: [-48, 10, 0], fR: [48, -8, 0], dy: 20, g: 1.35}), .2, .86),
  dumpster: hold(both(70, 110, 0, {cx: -28, y: 4, ...low, dx: 26, g: 1.3}), both(64, -60, 40, {cx: 40, hx: 16, y: -48, fL: [-56, 16, 0], fR: [56, -12, 0], dx: -26, g: 1.4}), .4, .88),
  'suplex:right': hold(both(24, -40, 60, {cx: 50, hx: 20, y: -56, ...low}), both(28, 96, 10, {cx: -20, y: -4, fL: [-34, 10, 0], fR: [34, -8, 0], dx: 14, g: 1.3}), .5, .98),
  suplex: hold(both(28, 106, -10, {cx: -30, y: 0, ...low}), both(26, 60, -96, {cx: -92, hx: -40, y: -40, u: 6, fL: [-34, 34, 0], fR: [34, 34, 0], dx: -30, g: 1.35}), .16, .88),
  grouphug: hold(both(118, 40, 0, {cx: -18, y: -10, ...low, dx: 10, g: 1.3}), both(-20, 22, 50, {cx: 26, y: -22, fL: [-46, 6, 0], fR: [46, -6, 0], dx: 16, g: 1.4}), .3, .9),
  talktrash: hold(P({cx: 26, y: -16, L: [-40, 10, 30], R: [40, 20, 40]}), P({cy: -24, cz: 14, cx: -30, y: -6, L: [-94, 56, 30], R: [90, 66, 40], fL: [-40, 20, 0], fR: [36, -24, 0], dx: -20, dy: 24, g: 1.2}), .16, .88),
  seeingdouble: hold(P({cy: 60, cz: 26, cx: 12, y: -10, L: [-20, 60, -20], R: [84, -10, -50], fL: [-44, 0, 0], fR: [20, -30, 20]}), P({cy: 90, cz: -34, cx: 16, y: -20, L: [44, 60, 96], R: [100, -20, -40], fL: [-20, 40, 0], fR: [60, -20, 30], g: 1.6, dx: 20, dy: -50, f: 14}), .14),
};
export const held = a => a.dur * (a.ult ? 1.5 : a.rk >= 4 ? 1.35 : a.rk >= 3 ? 1.15 : 1);          // further along, a blow is held for longer
const sigOf = (S, M, a, mirror) => { const s = S[a.src + ':' + a.name] || S[a.src]; if (!s || a.name === 'leap' || a.name === 'land' || a.src === 'roar' || a.src === 'debris' && a.name !== 'hammer') return M[a.name]; return mirror && a.name === mirror ? s.flip ||= s.map(([t, p]) => [t, flip(p)]) : s; };
const CROUCH = both(52, -20, -30, {y: -46, cx: 34, hx: 14, dx: -20}), LEAP = P({R: [26, 104, 12], L: [-62, -20, -24], cy: -20, cx: -6, y: 0, fL: [-16, -22, -34], fR: [18, 24, 34]}), APEX = both(14, 108, -12, {cx: -22, fL: [-20, 12, 40], fR: [20, -14, 30], dx: 14, g: 1.15}), DIVE = both(16, -8, 92, {cx: 40, hx: 20, fL: [-18, -34, 34], fR: [18, -40, 24], dx: -24, g: 1.4});
const FALLEN = [[0, both(60, -10, -20, {cx: -24, y: -10, dx: -30})], [.35, both(50, -60, 20, {cx: 24, y: -66, fL: [-20, -40, 0], fR: [22, -34, 0], dx: 24})], [1, both(46, -40, 60, {cx: 66, hx: 34, y: -112, fL: [-24, -70, 0], fR: [24, -64, 0], dx: 10})]];
export {sigOf, B, PIV, WHITE, hex, at, mix, sat, smooth, T, RX, RY, RZ, S, mul, ap, turnTo};
const lerpP = (a, b, k) => { const o = {}; for (const q in BASE) o[q] = Array.isArray(BASE[q]) ? [0, 1, 2].map(i => mix(a[q][i], b[q][i], k)) : mix(a[q], b[q], k); return o; };
const keyed = (K, k) => { for (let i = 1; i < K.length; i++) if (k <= K[i][0]) { const u = (k - K[i - 1][0]) / (K[i][0] - K[i - 1][0] || 1); return lerpP(K[i - 1][1], K[i][1], 1 - (1 - sat(u)) ** 2.6); } return K[K.length - 1][1]; };
// 3×4 matrices, row by row
const I = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], mul = (a, b) => { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) o.push(a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0)); return o; };
const T = (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z], RX = a => [1, 0, 0, 0, 0, cos(a), -sin(a), 0, 0, sin(a), cos(a), 0], RY = a => [cos(a), 0, sin(a), 0, 0, 1, 0, 0, -sin(a), 0, cos(a), 0], RZ = a => [cos(a), -sin(a), 0, 0, sin(a), cos(a), 0, 0, 0, 0, 1, 0], S = k => [k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0];
const ap = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]];
// a bone that hangs from `a` toward `b`, its front kept toward `f`
const hang = (a, b, f) => { let y = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], L = hypot(...y) || 1; y = y.map(v => v / L); const d = f[0] * y[0] + f[1] * y[1] + f[2] * y[2]; let z = f.map((v, i) => v - y[i] * d); L = hypot(...z) || 1; z = z.map(v => v / L); const x = [y[1] * z[2] - y[2] * z[1], y[2] * z[0] - y[0] * z[2], y[0] * z[1] - y[1] * z[0]]; return [x[0], y[0], z[0], a[0], x[1], y[1], z[1], a[1], x[2], y[2], z[2], a[2]]; };
// two bones: where the middle joint goes
const ik = (a, t, l1, l2, pole) => { let d = [t[0] - a[0], t[1] - a[1], t[2] - a[2]], L = hypot(...d) || 1; const m = (l1 + l2) * .995; if (L > m) { t = a.map((v, i) => v + d[i] / L * m); L = m; } else L = max(L, abs(l1 - l2) + 1); d = [t[0] - a[0], t[1] - a[1], t[2] - a[2]].map(v => v / hypot(t[0] - a[0], t[1] - a[1], t[2] - a[2])); const k = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(max(0, l1 * l1 - k * k)), q = pole[0] * d[0] + pole[1] * d[1] + pole[2] * d[2]; let n = pole.map((v, i) => v - d[i] * q); const nl = hypot(...n) || 1; n = n.map(v => v / nl); return [a.map((v, i) => v + d[i] * k + n[i] * h), t]; };
const turnTo = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };

export class Hero {
  constructor(scale = .66, m = buildHero()) { this.k = scale; this.m = m; this.piv = m.piv || PIV; this.sh = m.sh || 43; const V = this.m.verts; this.data = new Float32Array(V.length * STRIDE); V.forEach((v, i) => { const o = i * STRIDE, d = this.data; d[o + 6] = v.uv[0]; d[o + 7] = v.uv[1]; d[o + 8] = v.col[0]; d[o + 9] = v.col[1]; d[o + 10] = v.col[2]; d[o + 11] = v.kind; }); this.cur = {...BASE}; this.yaw = 0; this.twist = 0; this.t = 0; this.hands = [[0, 0, 0], [0, 0, 0]]; this.bones = []; this.nodes = null; this.armed = new Set(); }
  reset() { this.nodes = null; this.cur = {...BASE}; this.deadT = undefined; }
  target(w) { // the pose the fight calls for right now, and how sharply to go there
    const p = w.p, t = w.t; if (p.dead) { this.deadT ??= this.t; return [keyed(FALLEN, sat((this.t - this.deadT) / .9)), 30, 0]; }
    if (p.air > 0) { const k = 1 - p.air / p.airT; return [k < .1 ? CROUCH : k < .42 ? LEAP : k < .74 ? APEX : DIVE, 26, sin(k * PI) * 105]; }
    let pose = BASE, rate = 14; const b = sin(this.t * 2.3); pose = P({y: -4 + b * .9, cx: 4 + b * 1.4, L: [-60, -30 + b * 1.6, 10], R: [60, -30 + b * 1.6, 10], dy: sin(this.t * .9) * 10});
    if (p.moving) { const f = p.walked / 21, s = sin(f), c = cos(f); pose = P({y: -9 + 5 * abs(c), hx: 9, cx: 13, cy: -s * 17, hz: s * 3, dx: -14, L: [-50, -8 + 14 * max(0, s), 10 + 46 * s], R: [50, -8 + 14 * max(0, -s), 10 - 46 * s], fL: [-17, 0, 0], fR: [17, 0, 0]}); pose.run = f; rate = 22; }
    let soon = null; for (const ab of w.abilities) { const n = NEXT[ab.id]; if (!n || ab.silent) continue; if (ab.cd > .6) this.armed.add(ab.id); if (this.armed.has(ab.id) && !ab.idle && ab.cd < .26) { soon = n; if (ab.cd <= 0) this.armed.delete(ab.id); } }
    const a = p.anim, M = a && sigOf(SIG, MOVES, a, a.src === 'pinball' || a.src === 'clothesline' ? 'right' : 'left'), dur = a ? held(a) : 0; if (M && t < a.t + dur) { const q = keyed(M, (t - a.t) / dur); if (p.moving && a.name !== 'land') { q.fL = pose.fL; q.fR = pose.fR; q.run = pose.run; q.y = max(q.y, -22); q.hx = q.hx * .5 + 4; q.f *= .5; } pose = q; rate = a.dur < .16 ? 80 : 58; } else if (soon) { const q = lerpP(pose, WIND[soon], .85); q.fL = pose.fL; q.fR = pose.fR; q.run = pose.run; pose = q; rate = 34; }
    return [pose, rate, 0];
  }
  update(w, dt) {
    const p = w.p, h = min(dt, 1 / 20); this.t += h; const [goal, rate, z] = this.target(w), e = 1 - Math.exp(-h * rate), c = this.cur = lerpP(this.cur, goal, e); this.z = z;
    // which way he faces: along his run, or squarely at what he is hitting. While running he twists at the waist first.
    const a = p.anim, busy = a && w.t < a.t + held(a) && a.ang !== undefined && MOVES[a.name], run = atan2(p.vx, p.vy), face = busy ? PI / 2 - a.ang : PI / 2 - p.face; let body = p.moving ? run : face, tw = 0;
    if (busy && p.moving) { tw = turnTo(body, face); if (abs(tw) > 1.25) { body += tw - Math.sign(tw) * 1.25; tw = Math.sign(tw) * 1.25; } } let spin = 0; for (const ab of w.abilities) if (ab.id === 'flywheel' && ab.st.on > 0 && (!ab.ult || w.t % 1.7 < .5)) spin = 1; else if (ab.id === 'ragdoll' && ab.st.on > 0 && ab.st.a !== undefined) { body = PI / 2 - ab.st.a; tw = 0; spin = 2; }
    if (spin === 1) this.yaw += h * 19; else this.yaw += turnTo(this.yaw, body) * (1 - Math.exp(-h * (spin ? 40 : busy ? 30 : 13))); this.twist = mix(this.twist, tw, 1 - Math.exp(-h * 28));
    if (spin === 2) { c.L = [-13, 18, 78]; c.R = [13, 18, 78]; c.cx = -10; c.hx = -6; }
    this.pose(c, goal.run, p, h);
  }
  // lays out the bones, then every corner
  pose(c, run, p, dt) {
    const k = this.k, lift = c.f || 0, root = mul(T(p.x + sin(this.yaw + this.twist) * lift, this.z + (c.u || 0), p.y + cos(this.yaw + this.twist) * lift), mul(this.tip ? mul(RX(-this.tip), RY(this.yaw)) : RY(this.yaw), S(k))), hips = mul(T(0, 150 + c.y, 0), mul(RX(c.hx * D), RZ(c.hz * D))), chest = mul(mul(hips, T(0, 2, 0)), mul(RY(this.twist + c.cy * D), mul(RX(c.cx * D), RZ(c.cz * D)))), head = mul(mul(chest, T(0, 60, 1)), mul(RY(-c.cy * D * .7 + c.dy * D), mul(RX(c.dx * D), S(1.1)))), loc = []; loc[0] = hips; loc[1] = chest; loc[2] = head;
    const c0 = cos(this.twist), s0 = sin(this.twist), waist = [0, 152 + c.y, 0], out = (x, z) => [x * c0 + z * s0, -x * s0 + z * c0];
    for (const [i, s, H] of [[3, -1, c.L], [5, 1, c.R]]) { const a = ap(chest, [s * this.sh, 45, -2]), [hx, hz] = out(H[0], H[2]), t = [hx, waist[1] + H[1], hz], pole = out(s * .9, H[2] > 60 ? -.2 : -.8), [el, end] = ik(a, t, 38, 43, [pole[0], H[1] > 60 ? .1 : -.55, pole[1]]), ax = [end[0] - a[0], end[1] - a[1], end[2] - a[2]], f = [cos(this.twist) * 0 + s0, .15, c0], bend = abs(ax[1]) > abs(ax[2]) * 1.3 ? f : [0, 1, 0]; loc[i] = hang(a, el, bend); loc[i + 1] = mul(hang(el, end, bend), S(1)); const g = c.g; if (g !== 1) loc[i + 1] = mul(loc[i + 1], [g, 0, 0, 0, 0, 1 + (g - 1) * .35, 0, 0, 0, 0, g, 0]); this.hands[s < 0 ? 0 : 1] = ap(mul(root, loc[i + 1]), [0, -46, 0]); }
    // feet: planted, or running. The stride follows the ground he covers, whichever way his body points
    let mx = 0, mz = 0; if (run !== undefined) { const v = hypot(p.vx, p.vy) || 1, cy = cos(this.yaw), sy = sin(this.yaw); mx = (p.vx * cy - p.vy * sy) / v; mz = (p.vx * sy + p.vy * cy) / v; }
    for (const [i, s, F, ph] of [[7, -1, c.fL, 0], [10, 1, c.fR, PI]]) { let x = F[0], zz = F[1], y = F[2], toe = 0; if (run !== undefined) { const f = run + ph, st = -cos(f) * 40, up = max(0, sin(f)); x += mx * st; zz += mz * st; y += up * 34; toe = up * .75 - max(0, -cos(f)) * .25; } const a = ap(hips, [s * 13, -4, 0]), t = [x, 14 + max(-14, y), zz], [kn, end] = ik(a, t, 67, 65, [s * .28, 0, 1]); loc[i] = hang(a, kn, [s * .25, 0, 1]); loc[i + 1] = hang(kn, end, [s * .3, 0, 1]); loc[i + 2] = mul(T(...end), mul(RY(s * .3), RX(toe))); }
    this.more?.(loc, c); const Q = this.piv, W = this.bones = loc.map(m => mul(root, m)), M = W.map((m, i) => mul(m, T(-Q[i][0], -Q[i][1], -Q[i][2])));
    this.cloth(M[0], M[1], root, dt);
    const V = this.m.verts, d = this.data; for (let i = 0; i < V.length; i++) { const v = V[i]; if (v.bone < 0) continue; const o = i * STRIDE, [x, y, z] = v.p, [nx, ny, nz] = v.n; let m = M[v.bone], X = m[0] * x + m[1] * y + m[2] * z + m[3], Y = m[4] * x + m[5] * y + m[6] * z + m[7], Z = m[8] * x + m[9] * y + m[10] * z + m[11], A = m[0] * nx + m[1] * ny + m[2] * nz, Bn = m[4] * nx + m[5] * ny + m[6] * nz, C = m[8] * nx + m[9] * ny + m[10] * nz; if (v.w > 0) { m = M[v.bone2]; const q = v.w, r = 1 - q; X = X * r + (m[0] * x + m[1] * y + m[2] * z + m[3]) * q; Y = Y * r + (m[4] * x + m[5] * y + m[6] * z + m[7]) * q; Z = Z * r + (m[8] * x + m[9] * y + m[10] * z + m[11]) * q; A = A * r + (m[0] * nx + m[1] * ny + m[2] * nz) * q; Bn = Bn * r + (m[4] * nx + m[5] * ny + m[6] * nz) * q; C = C * r + (m[8] * nx + m[9] * ny + m[10] * nz) * q; } d[o] = X; d[o + 1] = Y; d[o + 2] = Z; d[o + 3] = A / k; d[o + 4] = Bn / k; d[o + 5] = C / k; }
  }
  // Verlet cloth in the world, so running, turning and landing move it by themselves; each corner also remembers the shape the sheet draws
  cloth(hip, chest, root, dt) {
    const {cloth: C, tie: Q} = this.m, k = this.k, nS = C.rest.length, all = [...C.rest, ...Q.rest], n = all.length; const goal = all.map((r, i) => ap(i >= C.cols && i < nS ? hip : chest, r)); if (!this.nodes || hypot(goal[0][0] - this.nodes[0][0], goal[0][2] - this.nodes[0][2]) > 240 * k) { this.nodes = goal.map(g => g.slice()); this.old = goal.map(g => g.slice()); }
    const P = this.nodes, O = this.old, steps = dt > .02 ? 2 : 1, wind = this.t * 2.1; this.rl ??= (() => { const L = [], len = (a, b) => hypot(all[a][0] - all[b][0], all[a][1] - all[b][1], all[a][2] - all[b][2]); for (let i = 0; i < C.rows; i++) for (let j = 0; j < C.cols; j++) { const a = i * C.cols + j; if (i) L.push([a - C.cols, a, len(a - C.cols, a), 1]); if (j) L.push([a - 1, a, len(a - 1, a), .5]); } for (let i = 0; i < Q.rows; i++) { const a = nS + i * 2; L.push([a, a + 1, len(a, a + 1), 1]); if (i) { L.push([a - 2, a, len(a - 2, a), 1], [a - 1, a + 1, len(a - 1, a + 1), 1]); } } return L; })();
    for (let q = 0; q < steps; q++) {
      for (let i = 0; i < n; i++) { const r = i < nS ? Math.floor(i / C.cols) : (i - nS) >> 1, last = i < nS ? C.rows - 1 : Q.rows - 1; if (r === 0) { P[i] = goal[i].slice(); O[i] = goal[i].slice(); continue; } const u = r / last, a = P[i], o = O[i], g = goal[i], keep = i < nS ? mix(.34, .085, u) : mix(.4, .1, u), gust = sin(wind + i * .7 + g[0] * .01) * .5 * u * k; for (let j = 0; j < 3; j++) { const v = (a[j] - o[j]) * .86; o[j] = a[j]; a[j] += v + (g[j] - a[j]) * keep + (j === 1 ? -.16 * k * u : j === 0 ? gust : gust * .4); } if (a[1] < 1.5) a[1] = 1.5; }
      for (let it = 0; it < 2; it++) for (const [a, b, L, s] of this.rl) { const x = P[a], y = P[b], dx = y[0] - x[0], dy = y[1] - x[1], dz = y[2] - x[2], l = hypot(dx, dy, dz) || 1, f = (l - L * k) / l * .5 * s; if (f < 0 && s < 1) continue; const wa = a % 1e9 < C.cols && a < nS ? 0 : 1; x[0] += dx * f * wa; x[1] += dy * f * wa; x[2] += dz * f * wa; y[0] -= dx * f; y[1] -= dy * f; y[2] -= dz * f; }
      // knees push the coat out of the way
      for (const j of [8, 11]) { const m = this.bones[j]; if (!m) continue; for (let i = C.cols; i < nS; i++) { const a = P[i], dx = a[0] - m[3], dy = a[1] - m[7], dz = a[2] - m[11], l = hypot(dx, dy, dz), R = 19 * k; if (l < R && l > .1) { const f = (R - l) / l; a[0] += dx * f; a[1] += dy * f; a[2] += dz * f; } } }
    }
    const d = this.data, put = (i, a, nrm) => { const o = i * STRIDE; d[o] = a[0]; d[o + 1] = a[1]; d[o + 2] = a[2]; d[o + 3] = nrm[0]; d[o + 4] = nrm[1]; d[o + 5] = nrm[2]; }, unit = (a, b) => { const x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2], l = hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    C.map.forEach((id, i) => { const r = Math.floor(id / C.cols), j = id % C.cols; let nr = [0, 0, 0]; if (r === C.rows - 1) nr = unit(P[id], P[id - C.cols]); if (j === 0) nr = nr.map((v, q) => v + unit(P[id], P[id + 1])[q]); if (j === C.cols - 1) nr = nr.map((v, q) => v + unit(P[id], P[id - 1])[q]); put(C.first + i, P[id], nr); });
    for (let i = 0; i < Q.rows * 2; i++) { const a = P[nS + i], b = P[nS + (i ^ 1)]; let nr = unit(a, b); if (i >> 1 === Q.rows - 1) nr = nr.map((v, q) => v + unit(a, P[nS + i - 2])[q]); put(Q.first + i, a, nr); }
  }
}
