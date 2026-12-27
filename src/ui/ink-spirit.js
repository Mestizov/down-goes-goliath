// Oathless's wolf spirit: a whole wolf, haunches, four paws and a brush of a tail, that swims round the cards. It crosses above them, dives behind them and comes up again on the other side. Ribbons stream from its fur, and pale smoke runs from its mouth
import {tuft, rnd, mix} from './ink-wolf.js';
const RED = ['#22040c', '#4a0713', '#7d0d1c', '#ad1423', '#d9222b', '#f4443a', '#ff7a5e'], SMOKE = ['#5f7396', '#8ba0c0', '#b4c5da', '#dfe8f2'];
const cl = v => Math.max(0, Math.min(1, v)), G = (x, y, a, b, p, q) => Math.exp(-(((x - a) / p) ** 2 + ((y - b) / q) ** 2)), LAP = 18, TOP = .76;
const soft = v => v * v * (3 - 2 * v);
// where it is on its lap: u is in laps, the crossing above the cards takes most of one
export function lap(u, wide, high) {
  u = ((u % 1) + 1) % 1; const L = wide * .5 + 130, sway = Math.sin(u * 6.283 * 3) * high * .13;
  if (u < TOP) { const k = u / TOP; return [mix(L, -L * .84, k), high * .43 + sway + Math.max(0, (k - .86) / .14) ** 2 * high * .55 + Math.max(0, (.1 - k) / .1) ** 2 * high * .55]; }
  const k = (u - TOP) / (1 - TOP), a = Math.PI * k; return [mix(-L * .84, L, soft(k)) - Math.sin(a * 2) * L * .2, high * 1.11 + sway + Math.sin(a) * high * 1.15];
}
// a ribbon: a soft band with lighter threads in it
function ribbon(c, pts, w, cols, alpha = 1) {
  const n = pts.length; if (n < 3) return; const nor = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; }), at = (i, q) => { const k = i / (n - 1), h = w * Math.sin(Math.PI * k ** .75) ** .8; return [pts[i][0] + nor[i][0] * h * q, pts[i][1] + nor[i][1] * h * q]; };
  const band = (q0, q1, col, al) => { c.globalAlpha = alpha * al; c.fillStyle = col; c.beginPath(); for (let i = 0; i < n; i++) c.lineTo(...at(i, q0)); for (let i = n - 1; i >= 0; i--) c.lineTo(...at(i, q1)); c.fill(); };
  band(-1, 1, cols[0], .55); band(-.75, .35, cols[1], .6); band(-.6, -.32, cols[2], .8); band(.1, .3, cols[2], .55); band(-.42, -.32, cols[3], .9); band(.62, .72, cols[1], .9); c.globalAlpha = 1;
}
// a thread of smoke or fur that curls as it goes: from a point, along an angle
const curl = (x, y, a, len, wind, ph, T, n = 22) => { const l = [[x, y]]; let q = a; for (let i = 1; i < n; i++) { const k = i / n; q = a + Math.sin(k * 6.5 - T * 1.5 + ph) * wind * (.25 + k) + Math.sin(k * 2.7 + T * .6 + ph * 2) * wind * .5; x += Math.cos(q) * len / n; y += Math.sin(q) * len / n; l.push([x, y]); } return l; };

// a plume: a faint broad veil and threads in it that part from each other toward the end
export function plume(c, x, y, a, len, w, wind, ph, T, cols, alpha, many = 6) {
  ribbon(c, curl(x, y, a, len * .86, wind, ph, T), w * 1.15, [cols[0], cols[0], cols[1], cols[1]], alpha * .45);
  for (let j = 0; j < many; j++) { const q = j / (many - 1) - .5, l = curl(x + rnd(ph + j) * w * .3, y + q * w * .5, a + q * .3, len * (.72 + .4 * rnd(ph + j * 3)), wind, ph + q * .75, T, 24), n = l.length, W = w * (.13 + .16 * rnd(ph + j * 5)); c.globalAlpha = alpha * (.5 + .4 * rnd(j + ph)); c.fillStyle = cols[1 + j % 3]; c.beginPath(); const e = (i, z) => { const p = l[Math.max(0, i - 1)], r = l[Math.min(n - 1, i + 1)], d = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1, h = W * Math.sin(Math.PI * (i / (n - 1)) ** .7) * z; c.lineTo(l[i][0] - (r[1] - p[1]) / d * h, l[i][1] + (r[0] - p[0]) / d * h); }; for (let i = 0; i < n; i++) e(i, 1); for (let i = n - 1; i >= 0; i--) e(i, -1); c.fill(); }
  c.globalAlpha = 1;
}

// ── the head, three quarters, looking down its nose to the left. Its nose is at -150, 58
const OUT = [[-156, 50], [-146, 38], [-118, 22], [-94, -4], [-92, -30], [-74, -58], [-34, -78], [16, -82], [62, -58], [98, -10], [108, 44], [82, 88], [40, 104], [-10, 100], [-60, 96], [-112, 92], [-146, 84], [-158, 68]];
const inside = (x, y) => { let r = false; for (let i = 0, j = OUT.length - 1; i < OUT.length; j = i++) { const [a, b] = OUT[i], [p, q] = OUT[j]; if ((b > y) !== (q > y) && x < (p - a) * (y - b) / (q - b) + a) r = !r; } return r; };
const lit = (x, y) => .5 + .34 * G(x, y, -100, 24, 34, 15) + .34 * G(x, y, -58, -40, 36, 15) + .26 * G(x, y, 8, -58, 40, 20) + .3 * G(x, y, 34, 34, 42, 26) + .16 * G(x, y, -96, 62, 36, 9) - .5 * G(x, y, -36, 6, 27, 13) - .34 * G(x, y, -84, 0, 11, 15) - .36 * G(x, y, -62, 44, 22, 14) - .55 * G(x, y, -80, 96, 80, 15) - .4 * G(x, y, 60, 96, 60, 20) - .16 * G(x, y, 90, -20, 26, 50);
const HAIR = []; { let n = 0; for (let y = -84; y < 106; y += 6.6) for (let x = -158; x < 110; x += 7.4) { n++; const X = x + rnd(n) * 7 - 3.5, Y = y + rnd(n + .5) * 6 - 3; if (inside(X, Y)) HAIR.push([X, Y, n]); } HAIR.sort((p, q) => Math.hypot(q[0] + 150, q[1] - 58) - Math.hypot(p[0] + 150, p[1] - 58)); }
function head(c, T, B, open) {
  const j = (n, k) => (rnd(n + B * 17.3) - .5) * k, P = (l, f) => { c.beginPath(); l.forEach((p, i) => i ? c.quadraticCurveTo(p[2] ?? p[0], p[3] ?? p[1], p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = f; c.fill(); }, tw = Math.max(0, Math.sin(T * 1.1) - .9) * 60;
  // the far ear, then the mane behind the face
  P([[-52, -56], [-58, -136, -66, -96], [-6, -74, -26, -112]], RED[1]); P([[-46, -62], [-54, -122, -58, -92], [-16, -74, -32, -100]], RED[3]);
  for (let i = 0; i < 64; i++) { const k = i / 63, a = mix(-1.15, 1.75, k), n = i + 300, X = 34 + Math.cos(a) * 66, Y = 14 + Math.sin(a) * 84; tuft(c, X + j(n, 3), Y, a * .72 + .1 + Math.sin(T * 2 + i * .3) * .1, 66 + rnd(n) * 62, 9, .12, RED[Math.max(0, Math.min(5, Math.round(3.4 - k * 2.8 + (rnd(n + 2) - .5) * 2)))]); }
  // the near ear, turned out, pale inside
  P([[8, -66], [44, -164 - tw * .2, 8, -120], [92, -46, 92, -104]], RED[1]); P([[20, -68], [45, -150, 18, -112], [80, -50, 80, -100]], RED[3]); P([[34, -64], [48, -128, 34, -98], [72, -52, 72, -92]], '#3a1a22'); for (let i = 0; i < 9; i++) tuft(c, 36 + i * 4.4, -52 - i, -1.45 + i * .02 + Math.sin(T * 2 + i) * .04, 52 - Math.abs(i - 4) * 5, 4.6, .1, ['#c98f86', '#e9c4b4', '#8f4a4c'][i % 3]); for (let i = 0; i < 8; i++) tuft(c, 14 + i * 3.4, -72 - i * 11, -1.2, 26, 5, .12, RED[4 + i % 2]);
  // the lower jaw, a little open
  const D = 10 + open * 46; P([[-10, 78], [-60, 92 + D, -30, 98 + D * .7], [-122, 88 + D, -96, 98 + D], [-134, 78 + D * .7, -136, 86 + D], [-60, 72, -96, 72]], RED[1]); P([[-22, 78], [-62, 82 + D * .8, -36, 88 + D * .6], [-116, 80 + D * .8, -92, 88 + D * .8], [-60, 72, -92, 72]], '#14020a'); for (let i = 0; i < 12; i++) tuft(c, -120 + i * 10, 90 + D * (1 - i / 14), .25 + i * .04, 34, 6, .12, RED[1 + i % 3]);
  for (const [x, l] of [[-122, 20], [-104, 9], [-92, 8]]) tuft(c, x, 84 + D * .75, -1.5, l * (.5 + open), 4, .05, '#fff3dc');
  P(OUT.map(p => p), RED[1]);
  for (const [x, y, n] of HAIR) { const q = lit(x, y) + (rnd(n + 7) - .5) * .2, a = Math.atan2(y - 58, x + 170) * .85 + (x > 0 ? (y - 10) * .004 : 0), d = Math.hypot(x + 150, y - 58), l = mix(9, 44, cl(d / 210)) * (.7 + .6 * rnd(n + 2)); tuft(c, x + j(n, 1.4), y + j(n + 1, 1.4), a + (rnd(n + 3) - .5) * .34 + Math.sin(T * 2 + x * .03) * .04, l, mix(2.6, 5.4, cl(d / 170)), .1, RED[Math.max(0, Math.min(6, Math.round(q * 6.4)))]); }
  // the upper lip and its teeth
  c.strokeStyle = '#14020a'; c.lineCap = 'round'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(-152, 78); c.quadraticCurveTo(-120, 94, -84, 86); c.quadraticCurveTo(-46, 82, -20, 66); c.stroke(); for (const [x, y, l, w] of [[-134, 86, 25, 5], [-120, 88, 10, 3.5], [-106, 88, 9, 3.5], [-92, 86, 12, 4], [-76, 84, 9, 3.5]]) tuft(c, x, y, 1.62, l * (.55 + open * .7), w, .05, '#fff3dc');
  // the nose
  P([[-160, 50], [-138, 42, -154, 40], [-132, 58, -128, 48], [-146, 74, -134, 72], [-161, 64, -160, 72]], '#120a14'); tuft(c, -156, 49, -.12, 17, 2.6, 0, '#8a86a4'); c.fillStyle = '#3f2a3c'; c.beginPath(); c.ellipse(-143, 62, 4, 2.6, .4, 0, 7); c.fill();
  // the eyes, half shut under the brow, on you
  const O = (T % 4.7) > 4.55 ? .12 : 1; for (const [x, y, s, r] of [[-86, -8, .6, .5], [-38, 0, 1, .16]]) { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, 1); P([[-24, 6], [22, -4, -4, -20], [-24, 6, 6, 17]], '#0d0207'); c.shadowColor = '#ffe27a'; c.shadowBlur = 26; P([[-17, 4], [16, -3, -3, -12 * O], [-17, 4, 4, 11 * O]], '#ffd34a'); if (O > .5) { c.fillStyle = '#fff9d8'; c.beginPath(); c.ellipse(-2, 0, 6.4, 6, 0, 0, 7); c.fill(); c.shadowBlur = 0; c.fillStyle = '#1a0508'; c.beginPath(); c.ellipse(-3, .5, 2.7, 3.1, 0, 0, 7); c.fill(); } c.restore(); }
  for (let i = 0; i < 8; i++) tuft(c, -70 + i * 7, -4 - i * 2.6 + Math.abs(i - 3), -.32 - i * .02, 30, 6, -.1, i % 3 ? '#14020a' : RED[1]); for (let i = 0; i < 6; i++) tuft(c, -68 + i * 9, -18 - i * 2, -.36, 26, 3.4, -.1, RED[6]); for (let i = 0; i < 4; i++) tuft(c, -92 + i * 3, -14 - i * 5, -.9, 17, 4, .1, RED[0]);
}
// a leg: its bones from the body down, each [angle, length, half its thickness at the start and at the end], and the paw. Returns its joints
function leg(c, x, y, bones, s, T, B, near) {
  const d = near ? 0 : -1.5, J = [[x, y]]; bones.forEach(([q, len], i) => J.push([J[i][0] + Math.cos(q) * len * s, J[i][1] + Math.sin(q) * len * s]));
  bones.forEach(([q, len, w0, w1], b) => { const [ox, oy] = J[b], n = Math.round(len * w0 / 62) + 26; for (let i = 0; i < n; i++) { const k = i / (n - 1), z = i + b * 97, v = rnd(z * 3) * 2 - 1, w = mix(w0, w1, k ** .8) * Math.min(1, .35 + k * 4) * s * (.9 - .1 * Math.abs(v)); tuft(c, ox + Math.cos(q) * len * s * k - Math.sin(q) * v * w, oy + Math.sin(q) * len * s * k + Math.cos(q) * v * w, q + v * .2 + (rnd(z + B * 9) - .5) * .06, (18 + 20 * rnd(z + 5)) * s * mix(1, .7, b / 2), (4 + w0 * .07) * s, .08, RED[Math.max(0, Math.min(6, Math.round(3.5 + d - v * (Math.cos(q) < 0 ? -1 : 1) * 1.6 + (rnd(z + 8) - .5) * 1.5)))]); } });
  const [q] = bones[bones.length - 1], [px, py] = J[J.length - 1]; c.save(); c.translate(px, py); c.rotate(q); c.scale(s, s * (Math.cos(q) < 0 ? -1 : 1)); for (let t = 0; t < 4; t++) { const yy = -15 + t * 10.5, xx = 12 + [0, 8, 9, 2][t]; c.fillStyle = RED[near ? 1 : 0]; c.beginPath(); c.ellipse(xx, yy, 20, 8, 0, 0, 7); c.fill(); c.fillStyle = RED[near ? 4 : 2]; c.beginPath(); c.ellipse(xx - 1, yy - 1.5, 16, 5.2, 0, 0, 7); c.fill(); tuft(c, xx - 8, yy - 3.5, 0, 20, 2.4, 0, RED[near ? 6 : 3]); tuft(c, xx + 17, yy, .1, 13, 3, .1, '#fff3dc'); } c.restore(); return J;
}
// half the thickness of the body from the neck to the tip of the tail: chest, tucked waist, haunches, the root of the tail, its brush
const SHAPE = [[0, 62], [.1, 92], [.19, 100], [.28, 84], [.36, 60], [.43, 74], [.49, 80], [.54, 50], [.585, 20], [.66, 27], [.76, 40], [.86, 33], [1, 3]];
const along = (l, k) => { let i = 1; while (i < l.length - 1 && k > l[i][0]) i++; const [a, b] = l[i - 1], [p, q] = l[i]; return mix(b, q, soft(cl((k - a) / (p - a)))); };
// u: its lap. s: its size. show: how much of it is there yet
export function spirit(c, x, y, wide, high, s, u, t, show = 1) {
  const T = Math.floor(t * 12) / 12, B = Math.floor(t * 12) % 3, N = 50, len = 1010 * s, V = (Math.abs(lap(u, wide, high)[0] - lap(u - .004, wide, high)[0]) + 1) / .004, sp = [];
  // the spine: where the head has been, bending like a swimmer's
  let q = u, last = lap(u, wide, high), run = 0; sp.push([last[0], last[1], 0]); for (let g = 0; g < 900 && sp.length < N; g++) { q -= .0009; const p = lap(q, wide, high); run += Math.hypot(p[0] - last[0], p[1] - last[1]); last = p; while (sp.length < N && run >= sp.length / (N - 1) * len) sp.push([p[0], p[1], sp.length / (N - 1)]); }
  const P = sp.map((p, i) => { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(sp.length - 1, i + 1)], h = Math.atan2(a[1] - b[1], a[0] - b[0]), wv = Math.sin(T * 2.3 - p[2] * 7) * (p[2] < .54 ? 20 * p[2] : 11 + (p[2] - .54) * 150) * s; return {x: x + p[0] - Math.sin(h) * wv, y: y + p[1] + Math.cos(h) * wv, k: p[2]}; });
  P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; p.h = Math.atan2(a.y - b.y, a.x - b.x); p.w = along(SHAPE, p.k) * s; });
  const way = Math.cos(P[2].h) < 0 ? 1 : -1, down = p => p.h - way * Math.PI / 2, on = (p, v) => [p.x + Math.cos(down(p)) * p.w * v, p.y + Math.sin(down(p)) * p.w * v]; c.save(); c.globalAlpha = show;
  // smoke that hangs in the water behind it
  for (const [i, v, l, w, ph] of [[14, -1.1, 420, 20, 1], [26, .9, 380, 17, 3.2], [36, -.6, 340, 14, 5]]) if (P[i]) { const [a, b] = on(P[i], v); plume(c, a, b, P[i].h + Math.PI + v * .5, l * s, w * 1.5 * s, 1, ph, T, SMOKE, .5 * show, 5); }
  // ribbons of fur stream from its back and from the brush of its tail
  for (const [k, v, l, w, n] of [[.12, -1, 330, 20, 1], [.22, -.95, 380, 22, 2], [.4, -.9, 300, 18, 3], [.5, -.9, 320, 19, 4], [.72, -.8, 260, 20, 5], [.78, .8, 280, 20, 6], [.86, -.5, 300, 21, 7], [.9, .6, 280, 19, 8], [.95, 0, 320, 20, 9]]) { const p = P[Math.min(P.length - 1, Math.round(k * (N - 1)))], [a, b] = on(p, v); plume(c, a, b, p.h + Math.PI + v * way * -.3, l * s, w * s, .75, n * 1.9, T, [RED[1 + n % 2], RED[3], RED[4], RED[5 + n % 2]], .95 * show, 5); }
  // its legs, angles from straight ahead toward the ground. It paddles: the front pair reaches, the hind pair kicks back
  const L = -way, g = T * 2.1, body = k => P[Math.min(P.length - 1, Math.round(k * (N - 1)))], fore = (ph, near) => { const p = body(.17), [a, b] = on(p, .38), r = .72 + .5 * Math.sin(g + ph), q = p.h + L * r, e = q + L * (.25 + .55 * Math.max(0, Math.cos(g + ph))); return leg(c, a, b, [[q, 118, 44, 26], [e, 98, 24, 15]], s, T, B, near); }, hind = (ph, near) => { const p = body(.47), [a, b] = on(p, .12), r = 1.72 + .34 * Math.sin(g + ph), f = Math.cos(g + ph) * .22; return leg(c, a, b, [[p.h + L * r, 112, 66, 30], [p.h + L * (r + .95 + f), 98, 31, 16], [p.h + L * (r + .28 + f * 2), 62, 15, 13]], s, T, B, near); };
  c.globalAlpha = show; hind(2.3, false); const [, , far] = fore(2.6, false);
  plume(c, far[0], far[1], body(.17).h + Math.PI, 200 * s, 14 * s, .9, 2, T, [RED[1], RED[2], RED[3], RED[4]], .8 * show, 4); c.globalAlpha = show;
  // the body, tail first: long hair laid along it, lit from above
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i], thin = cl((1 - p.k) * 1.8), m = p.k > .55 ? 14 : 19; for (let e = 0; e < m; e++) { const n = i * 31 + e * 7, v = mix(1.02, -1.02, (e + rnd(n)) / m), patch = Math.sin(p.k * 23 + v * 3) * .8 + Math.sin(p.k * 41 - v * 5) * .5, [a, b] = on(p, v), tone = 3.35 - v * 1.75 + patch + (rnd(n + 2) - .5) * 1.5 - (p.k > .5 ? .5 : 0); tuft(c, a, b, p.h + Math.PI - way * v * .34 + (rnd(n + 3) - .5) * .3 + Math.sin(T * 2.2 - p.k * 9 + e) * .05 + (rnd(n + B * 5) - .5) * .03, (46 + 46 * rnd(n + 4)) * s * (.6 + .4 * thin), (9.500 - Math.abs(v) * 2.500) * s * (.5 + .5 * thin), .1 * (rnd(n + 6) - .3), RED[Math.max(0, Math.min(6, Math.round(tone)))]); } }
  // stars in its coat
  for (let i = 0; i < 40; i++) { const p = P[Math.floor(6 + rnd(i) * 28)]; if (!p) continue; const [a, b] = on(p, rnd(i + 3) * 1.5 - .9), z = (.5 + .5 * Math.sin(T * 3 + i * 2)) * 2.4 * s + .5; c.fillStyle = i % 4 ? '#ffc9b4' : '#fff'; c.beginPath(); c.arc(a, b, z, 0, 7); c.fill(); }
  const hl = hind(0, true), fl = fore(0, true); for (const [[a, b], l, ph] of [[hl[2], 250, 1], [hl[3], 210, 5], [fl[1], 230, 2.4], [fl[2], 230, 0]]) plume(c, a, b, body(.3).h + Math.PI + .2 * L, l * s, 15 * s, 1, ph, T, [RED[2], RED[3], RED[4], RED[6]], .95 * show, 5);
  // the head, and smoke out of its mouth
  c.globalAlpha = show; const tilt = way > 0 ? Math.atan2(Math.sin(P[1].h - Math.PI), Math.cos(P[1].h - Math.PI)) : -P[1].h, sn = T % 6.2, open = sn > 3.4 && sn < 5 ? Math.sin((sn - 3.4) / 1.6 * Math.PI) : 0; const hs = s * 1.12, r = Math.max(-.8, Math.min(.8, tilt * .75 - .06 + Math.sin(T * .9) * .05));
  c.save(); c.translate(P[0].x, P[0].y - 14 * s); c.scale(way * hs, hs); c.rotate(r); c.shadowBlur = 0; head(c, T, B, open); c.restore();
  const spot = (a, b) => { const X = (a * Math.cos(r) - b * Math.sin(r)) * way * hs, Y = (a * Math.sin(r) + b * Math.cos(r)) * hs; return [P[0].x + X, P[0].y - 14 * s + Y]; };
  for (const [a, b, l, w, ph, off] of [[-40, 80, 470, 25, 0, -.12], [-60, 86, 390, 19, 2, .22], [-150, 66, 330, 13, 4, -1.5]]) plume(c, ...spot(a, b), (way > 0 ? 0 : Math.PI) + way * off, l * s, w * 1.5 * s, 1.05, ph, T, SMOKE, (.8 + open * .2) * show, 7); c.restore();
}
export const LAPTIME = LAP;
