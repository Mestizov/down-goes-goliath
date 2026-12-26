// A small box of drawing tools for the big pictures of the fighters: brush lines that swell and taper, locks of hair, folded cloth, polished metal
// and leather, and at the end the light and grain of an old film cel. Everything is drawn from numbers, with a fixed seed, so a picture always comes out the same.
let seed = 7; export const seeded = n => { seed = n; }; export const R = (a = 0, b = 1) => a + (b - a) * ((seed = seed * 16807 % 2147483647) / 2147483647);
const mix = (a, b, t) => a + (b - a) * t; export const lerp = (p, q, t) => [mix(p[0], q[0], t), mix(p[1], q[1], t)];
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// a smooth line through points, as many samples between each two as asked. closed: it comes back to where it began. A point with a third number that is 1 is a corner
export function curve(P, closed = false, n = 14) {
  const L = P.length, at = i => closed ? P[(i + L) % L] : P[Math.max(0, Math.min(L - 1, i))], out = [];
  for (let i = 0; i < (closed ? L : L - 1); i++) { const p1 = at(i), p2 = at(i + 1), p0 = p1[2] ? p1 : at(i - 1), p3 = p2[2] ? p2 : at(i + 2);
    for (let k = 0; k < n; k++) { const t = k / n, f = j => .5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t); out.push([f(0), f(1)]); } }
  if (!closed) out.push([at(L - 1)[0], at(L - 1)[1]]); return out;
}
const along = (S, t) => { const f = Math.max(0, Math.min(.99999, t)) * (S.length - 1), i = Math.floor(f); return lerp(S[i], S[Math.min(S.length - 1, i + 1)], f - i); };
export class Ink {
  constructor(w, h) { this.c = canvas(w, h); this.g = this.c.getContext('2d', {willReadFrequently: true}); this.g.lineJoin = this.g.lineCap = 'round'; this.w = w; this.h = h; }
  path(S) { const g = this.g; g.beginPath(); S.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); }
  fill(P, col, n) { this.path(curve(P, true, n)); this.g.closePath(); this.g.fillStyle = col; this.g.fill(); return this; }
  // draw inside a shape only
  inside(P, fn) { const g = this.g; g.save(); this.path(curve(P, true)); g.closePath(); g.clip(); fn(this); g.restore(); return this; }
  line(P, w, col, {a = .55, b = .55, wob = .12, n = 16} = {}) {      // a, b: how suddenly it starts and ends (0 blunt, 1 a long taper)
    const S = P.length > 1 && P.raw ? P : curve(P, false, n), A = [], B = [], ph = R(0, 9), N = S.length - 1;
    for (let i = 0; i <= N; i++) { const t = i / N, p = S[Math.max(0, i - 1)], q = S[Math.min(N, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, ta = a ? Math.min(1, t / a) : 1, tb = b ? Math.min(1, (1 - t) / b) : 1, k = w / 2 * Math.pow(ta, .75) * Math.pow(tb, .75) * (1 + wob * Math.sin(t * 17 + ph)); A.push([S[i][0] - dy / l * k, S[i][1] + dx / l * k]); B.push([S[i][0] + dy / l * k, S[i][1] - dx / l * k]); }
    this.path([...A, ...B.reverse()]); this.g.closePath(); this.g.fillStyle = col; this.g.fill(); return this;
  }
  outline(P, w, col, closed = true) { const S = curve(P, closed), n = S.length, ph = R(0, 9); const g = this.g; g.strokeStyle = col; for (let i = 0; i < n - (closed ? 0 : 1); i++) { g.lineWidth = w * (.62 + .38 * Math.sin(i / n * 23 + ph) * Math.sin(i / n * 7 + ph)); g.beginPath(); g.moveTo(...S[i]); g.lineTo(...S[(i + 1) % n]); g.stroke(); } return this; }
  // a torn, dry edge: brush hairs that run out of a shape's side. S: the side, d: which way, len: how far
  hairs(P, d, len, w, n, col) { const S = curve(P); for (let i = 0; i < n; i++) { const p = along(S, R()), l = len * R(.25, 1), j = R(-.22, .22), x = d[0] * Math.cos(j) - d[1] * Math.sin(j), y = d[0] * Math.sin(j) + d[1] * Math.cos(j); this.line([[p[0] - x * 6, p[1] - y * 6], [p[0] + x * l * .5, p[1] + y * l * .5], [p[0] + x * l, p[1] + y * l]], w * R(.4, 1), col, {a: .05, b: .9, n: 4}); } return this; }
  // light caught by something polished: a broken ribbon, its core white. The edges are ragged the way creased leather is
  gloss(P, w, {mid = '#6f74c8', core = '#f4f2ff', cut = .3, core2 = .42, rag = .5, seed: s} = {}) {
    const S = curve(P, false, 26), N = S.length - 1, a = R(0, 50), b = R(0, 50), nz = (t, k) => Math.sin(t * 9 * k + a) * .5 + Math.sin(t * 23 * k + b) * .3 + Math.sin(t * 61 * k + a * 2) * .2;
    const rib = (W, col, thr) => { let A = [], B = []; const flush = () => { if (A.length > 2) { this.path([...A, ...B.reverse()]); this.g.closePath(); this.g.fillStyle = col; this.g.fill(); } A = []; B = []; };
      for (let i = 0; i <= N; i++) { const t = i / N, p = S[Math.max(0, i - 1)], q = S[Math.min(N, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, env = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t))), .6), v = env * (1 + nz(t, 1) * rag) - thr * (.5 + .5 * Math.sin(t * 13 + b)); if (v <= .04) { flush(); continue; } const k1 = W / 2 * v * (1 + rag * .5 * nz(t, 3)), k2 = W / 2 * v * (1 - rag * .6 * nz(t, 4)); A.push([S[i][0] - dy / l * k1, S[i][1] + dx / l * k1]); B.push([S[i][0] + dy / l * k2, S[i][1] - dx / l * k2]); } flush(); };
    rib(w, mid, cut); rib(w * core2, core, cut * 1.7); return this;
  }
  // a lock of hair: root, tip, how far it bows, how wide. Strands run its whole length, and a band of light crosses it
  lock(a, b, bow, w, C, {n = 9, band = .38, ink = 3.4, end = .8, root = .08} = {}) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, S = curve([a, [a[0] + dx * .3 + nx * bow * .75, a[1] + dy * .3 + ny * bow * .75], [a[0] + dx * .66 + nx * bow, a[1] + dy * .66 + ny * bow], b], false, 12), N = S.length - 1;
    const side = (k, t0 = 0, t1 = 1) => { const out = []; out.raw = 1; for (let i = Math.floor(t0 * N); i <= Math.ceil(t1 * N); i++) { const t = i / N, p = S[Math.max(0, i - 1)], q = S[Math.min(N, i + 1)], ex = q[0] - p[0], ey = q[1] - p[1], m = Math.hypot(ex, ey) || 1, W = w / 2 * Math.pow(Math.min(1, t / .3 + root), .8) * Math.pow(1 - t, end); out.push([S[i][0] - ey / m * W * k, S[i][1] + ex / m * W * k]); } return out; };
    const A = side(1), B = side(-1), g = this.g; this.path([...A, ...[...B].reverse()]); g.closePath(); g.fillStyle = C.base; g.fill(); g.save(); g.clip();
    this.path([...side(C.dark ?? .1), ...[...B].reverse()]); g.closePath(); g.fillStyle = C.shade; g.fill();
    for (let i = 0; i < n; i++) { const k = R(-.95, .95), t0 = R(0, .5), s = side(k, t0, Math.min(1, t0 + R(.3, .7))); this.line(s, R(1, w * .07 + 1.4), k < (C.dark ?? .1) ? (R() < .6 ? C.deep : C.base) : (R() < .5 ? C.shade : C.lit), {a: .4, b: .8}); }
    for (let i = 0; i < n * .8; i++) { const k = R(-.7, .95), t0 = band + R(-.09, .05); this.line(side(k, Math.max(0, t0), Math.min(1, t0 + R(.1, .24))), R(1.5, w * .1 + 1.5), C.lit, {a: .5, b: .7}); }
    g.restore(); if (ink) { this.line(A, ink, C.ink, {a: .1, b: .3}); this.line(B, ink * 1.35, C.ink, {a: .1, b: .3}); } return this;
  }
  // cloth wound round something, between two edges: every fold is a dark hollow with a soft side, a hard side and a lit ridge above it
  cloth(top, bot, C, {folds = 14, drift = .25, w = 20, lights = 1, ink = 4, len = [.25, .7]} = {}) {
    const T = curve(top, false, 20), B = curve(bot, false, 20), at = (u, v) => lerp(along(T, u), along(B, u), v), g = this.g, poly = [...T, ...[...B].reverse()];
    this.path(poly); g.closePath(); g.fillStyle = C.base; g.fill(); g.save(); g.clip();
    this.path([...curve(Array.from({length: 9}, (_, i) => at(i / 8, .56 + .1 * Math.sin(i * 1.7))), false, 8), ...[...B].reverse()]); g.closePath(); g.fillStyle = C.shade; g.fill();
    for (let i = 0; i < folds; i++) { const v0 = (i + R(.2, .8)) / folds, u0 = R(-.1, .75), L = R(...len), d = R(-drift, drift), pt = (k, o = 0) => at(Math.max(0, Math.min(1, u0 + L * k)), v0 + d * k + .05 * Math.sin(k * 3 + i) + o), P = [pt(0), pt(.33), pt(.66), pt(1)], W = w * R(.6, 1.5), o = W / 160;
      this.line(P, W * 1.7, C.shade, {a: .5, b: .6}); this.line([pt(.04, .012), pt(.35, .016), pt(.66, .014), pt(.95, .01)], W * .85, C.deep, {a: .35, b: .7}); if (R() < .7) this.line([pt(.1, .02), pt(.4, .022), pt(.7, .02)], W * .3, C.ink, {a: .4, b: .8});
      if (v0 < .8 && R() < lights) { this.line([pt(.1, -o), pt(.4, -o * 1.05), pt(.72, -o)], W * .7, C.lit, {a: .5, b: .7}); if (R() < .6) this.line([pt(.22, -o), pt(.42, -o * 1.05), pt(.58, -o)], W * .28, C.hot, {a: .5, b: .6}); } }
    g.restore(); if (ink) { this.line(top, ink, C.ink, {a: .04, b: .04}); this.line(bot, ink * 1.4, C.ink, {a: .04, b: .04}); } return this;
  }
  star(x, y, r, turn = .12) { const g = this.g; g.save(); g.translate(x, y); g.rotate(turn); g.globalCompositeOperation = 'source-atop'; const q = g.createRadialGradient(0, 0, 0, 0, 0, r * .5); q.addColorStop(0, '#fffd'); q.addColorStop(.3, '#c9ccff66'); q.addColorStop(1, '#0000'); g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const l = i % 2 ? r : r * .72; g.beginPath(); g.moveTo(-r * .035, 0); g.lineTo(0, -l); g.lineTo(r * .035, 0); g.fill(); g.rotate(Math.PI / 2); } g.restore(); return this; }
  // the film: light bleeds out of what is white, the ink is never quite black, and there is grain
  film({bloom = .5, grain = 9} = {}) {
    const {w, h} = this, g = this.g, d = g.getImageData(0, 0, w, h), b = canvas(w >> 2, h >> 2), bg = b.getContext('2d'), hot = canvas(w, h), hg = hot.getContext('2d'), q = hg.createImageData(w, h);
    for (let i = 0; i < d.data.length; i += 4) { const m = Math.min(d.data[i], d.data[i + 1], d.data[i + 2]), k = Math.max(0, m - 205) / 50; q.data[i] = 214 * k; q.data[i + 1] = 206 * k; q.data[i + 2] = 255 * k; q.data[i + 3] = d.data[i + 3]; } hg.putImageData(q, 0, 0);
    bg.filter = 'blur(5px)'; bg.drawImage(hot, 0, 0, w >> 2, h >> 2); g.save(); g.globalCompositeOperation = 'source-atop'; const l = canvas(w, h), lg = l.getContext('2d'); lg.fillStyle = '#000'; lg.fillRect(0, 0, w, h); lg.drawImage(b, 0, 0, w, h);
    const e = g.getImageData(0, 0, w, h), f = lg.getImageData(0, 0, w, h); g.restore(); seed = 99;
    for (let i = 0; i < e.data.length; i += 4) { if (!e.data[i + 3]) continue; const n = (R() + R() - 1) * grain; for (let k = 0; k < 3; k++) { const v = e.data[i + k], a = f.data[i + k] * bloom; e.data[i + k] = 255 - (255 - v) * (255 - a) / 255 + n + (k === 2 ? 5 : 2) * (1 - v / 255); } } g.putImageData(e, 0, 0); return this;
  }
}
