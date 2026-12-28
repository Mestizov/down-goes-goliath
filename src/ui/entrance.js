// How the cards come in. Every fighter has four ways and one is picked at random, never the same twice in a row. To see one: ?deal=skyhook
// Talus: three punches, a crack with a fist under every card, an uppercut that throws them up, one huge punch. Nightveil: smoke and cuts, one long cut, a swarm of bats, thrown knives. Oathless: the wolf's bite, the wolf running through, claws, scrolls.
// One canvas over everything, which never catches a click and is gone when they stand. No flash of white, nothing bright that fills the screen, small shakes: people see this a hundred times a day.
import {tuft, rnd} from './brush.js';
import {pic, stroke, SWIM} from './cardart.js';
const INK = '#0d0a14', R = (a, b) => a + Math.random() * (b - a), clamp = v => Math.max(0, Math.min(1, v));
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

// a shape in ink: black outside, colour inside
const shape = (c, l, fill, w = 5) => { c.beginPath(); l.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (w) { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } c.fillStyle = fill; c.fill(); };
// ink smoke: dark billows cut by hand, light on one side, with a few scratches of light in them
const cloud = (c, l, dark, mid, lit) => { for (const [k, col, d] of [[1, lit, 0], [.965, mid, .045], [.88, dark, .13]]) { c.fillStyle = col; for (const [x, y, r, n = 0] of l) { if (r < 1) continue; c.beginPath(); for (let i = 0; i < 14; i++) { const a = i * .4488, q = r * k * (.95 + .1 * rnd(n + i)); c.lineTo(x + r * d * .6 + Math.cos(a) * q, y + r * d + Math.sin(a) * q); } c.fill(); } } for (const [x, y, r, n = 0] of l) if (r > 14) for (let i = 0; i < 5; i++) tuft(c, x - r * (.55 - i * .13), y - r * (.3 - i * .09) + r * .16, -.75 + rnd(n + i) * .2, r * (.55 + .3 * rnd(n + i * 2)), r * .022 + .8, .3, mid); };
// a blow: rays cut out of the dark
const rays = (c, x, y, r, n, cols, turn = 0) => { for (let i = 0; i < n; i++) tuft(c, x + Math.cos(turn + i / n * 6.283) * r * .12, y + Math.sin(turn + i / n * 6.283) * r * .12, turn + i / n * 6.283, r * (.55 + .5 * rnd(i + n)), r * .055 + 2, .04, cols[i % cols.length]); };
const out = v => 1 - (1 - clamp(v)) ** 3, soft = v => (v = clamp(v), v * v * (3 - 2 * v)), third = (i, n) => Math.min(2, Math.floor(i * 3 / n));
const EMBER = ['#0d0806', '#ff8a1c', '#c4470c'], RED = ['#0c0308', '#b3202e', '#4a0713'];

// ── Talus
// his fist, knuckles up: x, y is its middle, z its size
const hand = (c, x, y, z, turn = 0, flip = 1) => { const p = pic('talus-fist'); if (!p) return; c.save(); c.translate(x, y); c.rotate(turn); c.scale(z * flip, z); c.drawImage(p, -153.3, -166.7, 306.7, 866.7); c.drawImage(p, 0, 1270, 460, 20, -153.3, 695, 306.7, 1200) /* the rest of a long arm */; c.restore(); };
const rubble = b => { b.bits = Array.from({length: 11}, () => ({a: R(-Math.PI, 0), v: R(.35, 1.15), r: R(5, 15), s: R(-9, 9), g: R(.0011, .0019), c: ['#0d0806', '#d8c3a0', '#ff8a1c'][Math.floor(R(0, 3))], k: Array.from({length: 6}, () => R(.65, 1.1))})); };
const flying = (c, b, t) => { const S = b.s; if (t > 0 && t < 460) for (const p of b.bits) { const x = b.x + Math.cos(p.a) * (b.w * .4 + p.v * t * .62 * S), y = b.y + Math.sin(p.a) * (b.h * .4 + p.v * t * .75 * S) + p.g * t * t * S * .9, k = 1 - clamp((t - 240) / 220); shape(c, p.k.map((q, i) => { const a = i * 1.047 + p.s * t / 1000; return [x + Math.cos(a) * p.r * q * S * k, y + Math.sin(a) * p.r * q * S * k]; }), p.c, 4 * S); } };
const dust = (c, b, t) => { if (t <= 0 || t > 340) return; const S = b.s, l = []; for (let i = 0; i < 9; i++) { const k = clamp((t - i * 7) / 325), side = i % 2 ? 1 : -1; l.push([b.x + side * b.w * (.42 + k ** .5 * (.16 + i * .025)), b.y + b.h * .5 - i * 7 * S - k * 26 * S, (12 + i * 3.5) * S * Math.sin(Math.PI * k ** .6), i]); } cloud(c, l, '#1c120c', '#8d7450', '#c4ab7e'); };
// the hole a card knocks in the ground: drawn once, then the browser opens it and lets it fade
function crater(row, b, at) {
  const c = document.createElement('canvas'), S = b.s, M = 130 * S, w = b.w + M * 2, h = b.h + M * 2; c.className = 'crater'; c.ariaHidden = 'true'; c.width = w; c.height = h; c.style.cssText = `left:${b.el.offsetLeft - M}px;top:${b.el.offsetTop - M}px;opacity:0`; const g = c.getContext('2d'); g.translate(w / 2, h / 2);
  const e = (a, d) => { const x = Math.cos(a), y = Math.sin(a), k = 1 / Math.max(Math.abs(x) / (b.w / 2), Math.abs(y) / (b.h / 2)); return [x * k * .94 + x * d * S, y * k * .96 + y * d * S]; }; g.lineCap = 'round';
  for (let i = 0; i < 13; i++) { let q = i / 13 * 6.283 + R(-.2, .2), d = 30; g.beginPath(); g.moveTo(...e(q, d)); for (let j = 0; j < 4; j++) { q += R(-.09, .09); d += R(14, 26); g.lineTo(...e(q, d)); } for (const [l, k] of [['#ff8a1c', 5], [INK, 3]]) { g.strokeStyle = l; g.lineWidth = k * S; g.stroke(); } }
  for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283, p = e(a, 4), o = e(a, 50 + 50 * rnd(i)); tuft(g, p[0], p[1], Math.atan2(o[1] - p[1], o[0] - p[0]), Math.hypot(o[0] - p[0], o[1] - p[1]), (i % 3 ? 5 : 11) * S, .06, ['#0d0806', '#d8c3a0', '#ff8a1c', '#0d0806', '#c4470c'][i % 5]); }
  row.append(c); c.animate([{opacity: 1, transform: 'scale(.8)'}, {opacity: 1, transform: 'none', offset: .07}, {opacity: 1, offset: .6}, {opacity: 0}], {duration: 1400, delay: at, fill: 'forwards'}).finished.then(() => c.remove(), () => 0);
}
const blast = (c, x, y, r, q, E) => { if (q < 0 || q > 130) return; c.globalAlpha = (1 - q / 130) * .85 * E.light; rays(c, x, y, r * (.8 + q / 260), 26, EMBER, x); c.globalAlpha = 1; };
// a crack that burns: it runs from one point to another
function rift(c, x, y, X, Y, k, w) {
  const l = new Path2D(), flat = Math.abs(X - x) > Math.abs(Y - y); l.moveTo(x, y); for (let i = 1; i <= 30 * clamp(k); i++) { const j = i / 30, h = (rnd(i * 37) - .5) * w * 4, a = x + (X - x) * j + (flat ? 0 : h), b = y + (Y - y) * j + (flat ? h : 0); l.lineTo(a, b); if (i % 5 === 1) { l.lineTo(a + w * 3, b - w * 2); l.lineTo(a + w * 2, b - w * 4); l.lineTo(a + w * 6, b - w * 6); l.moveTo(a, b); } }
  c.lineJoin = 'round'; for (const [q, col] of [[1.6, '#150c10'], [.78, '#d9560c'], [.26, '#ffb45a']]) { c.strokeStyle = col; c.lineWidth = q * w; c.stroke(l); }
}
// rings of a shock along the ground
const shock = (c, x, y, r, p, E) => { if (p < 0 || p > 1) return; c.save(); c.translate(x, y); c.scale(1, .38); c.globalAlpha = (1 - p) ** .7 * .8 * E.light; for (const [col, w] of [['#100916', 26], ['#d9560c', 16], ['#ffb45a', 6]]) { c.strokeStyle = col; c.lineWidth = w * (1 - p) + 1; c.beginPath(); c.arc(0, 0, r * Math.sqrt(p), 0, 7); c.stroke(); } c.restore(); };
const PUNCH = [190, 350, 530], up3 = [{opacity: 0, transform: 'translateY(75vh) scale(.9) rotate(5deg)', offset: 0}, {opacity: 1, transform: 'translateY(60vh) scale(.9) rotate(5deg)', offset: .05}, {transform: 'translateY(-34px) scale(1.05) rotate(-2.5deg)', offset: .4}, {transform: 'translateY(9px) scale(.985) rotate(.6deg)', offset: .72}, {opacity: 1, transform: 'none'}];
const TALUS = {
  // three fists: up from below in 90 ms, there for a moment, and down again
  original: {
    when: (i, n, wide) => n === 1 ? PUNCH[2] : n === 2 ? PUNCH[i] : PUNCH[wide ? [0, 2, 1][third(i, n)] : third(i, n)], sky: 540, clear: 235, hits: PUNCH.map((at, i) => [at, 9, 'slam', .5, 1 + i * .07]), make(b, E) { rubble(b); crater(E.row, b, b.at); },
    // with one or two cards, only the punches that carry one
    beats: E => PUNCH.filter(at => E.all.some(b => b.at === at)),
    over(c, t, E) { const {W, H, up, boxes, spread} = E; PUNCH.forEach((at, i) => { const q = t - at, own = boxes.filter(b => b.at === at); if (q < -100 || q > 230 || !E.all.some(b => b.at === at)) return; const z = Math.min(W / 3.3, 340) / 240 * [1, 1, 1.25][i], x = own.length && spread ? own.reduce((a, b) => a + b.x, 0) / own.length : W * [.27, .73, .5][i], top = up + H * [.36, .36, .28][i] + 130 * z, low = up + H + 190 * z, k = q < 0 ? clamp(1 + q / 90) ** 1.6 : q < 70 ? 1 + .05 * Math.sin(q / 70 * 3.14) : 1 - clamp((q - 70) / 160) ** 1.7, y = low + (top - low) * k;
      for (let e = 0; e < 18; e++) { const o = rnd(e + i * 30) * 2 - 1; tuft(c, x + o * 175 * z, low + 40, -Math.PI / 2 + o * .05, (low - y) * (.5 + .55 * rnd(e + 9)), (5 + 12 * rnd(e + 3)) * z, .01, ['#0d0806', '#d9701a', '#0d0806', '#c4470c'][e % 4]); } hand(c, x, y, z * 1.1, [.09, -.09, -.03][i], i === 1 ? -1 : 1); blast(c, x, y - 150 * z, 270 * z, q, E); }); },
    front(c, b, t) { dust(c, b, t); flying(c, b, t); }, card: () => [up3, 300, -80]
  },
  // the ground cracks from one side to the other, and a fist lifts each card out of it
  fault: {
    when: (i, n) => [250, 425, 600][third(i, n)], sky: 620, clear: 200, until: 560, hits: [[60, 0, 'slam', .25, .7], [250, 8, 'slam', .55, .9], [425, 8, 'slam', .55, 1], [600, 8, 'slam', .55, 1.1]], make: rubble, beats: E => E.all.map(b => b.at),
    over(c, t, E) { const {W, H, up, boxes, S, spread} = E, Y = spread ? E.Y : up + H * .6; if (t < 900) { c.globalAlpha = clamp((900 - t) / 260) * .9; rift(c, -10, Y, W + 20, Y, (t - 45) / 520, 9 * S); c.globalAlpha = 1; } for (const b of boxes) { const q = t - b.at; if (q < -125 || q > 200) continue; const k = q < 0 ? clamp((125 + q) / 125) ** 2 : 1 - clamp((q - 32) / 165) ** 2, low = up + H + 225 * S; hand(c, b.x, low - (low - b.y + 24 * S) * k, Math.min(1.05 * S, b.w / 250), -.07); blast(c, b.x, b.y - 130 * S, 230 * S, q, E); } },
    front(c, b, t, E) { shock(c, b.x, b.y + b.h * .3, b.w * .8, t / 340, E); flying(c, b, t); }, card: () => [[{transform: 'translateY(105%) rotate(-5deg)', opacity: 0}, {opacity: 1, transform: 'translateY(-26px) rotate(2deg)', offset: .52}, {transform: 'translateY(7px) rotate(-1deg)', offset: .74}, {transform: 'none', opacity: 1}], 335, -135]
  },
  // one uppercut from the corner of the street: the cards ride up on it and drop into place
  skyhook: {
    when: (i, n) => [340, 410, 480][third(i, n)], sky: 520, clear: 190, until: 660, hits: [[180, 7, 'slam', .6, .85], [340, 3, 'slam', .22, 1.1], [410, 3, 'slam', .22, 1.2], [480, 4, 'slam', .3, 1.3]], make: rubble, beats: E => E.all.map(b => b.at),
    over(c, t, E) { const {W, H, up, S} = E, k = t / 650; if (k >= 1) return; const x = W * (.17 + .71 * k), y = up + H * (1.35 - 2.1 * k + .37 * k * k); c.globalAlpha = clamp((1 - k) * 3) * .9; for (let j = 0; j < 17; j++) { c.strokeStyle = ['#c4560c', '#130912', '#c79a5e'][j % 3]; c.lineWidth = (3 + rnd(j) * 14) * S; c.beginPath(); c.moveTo(x + (j - 8) * 13 * S, y); c.quadraticCurveTo(x - W * .25, up + H * .93, W * .17 + (j - 8) * 24 * S, up + H + 70); c.stroke(); } c.globalAlpha = clamp((1 - k) * 5); hand(c, x, y, 1.34 * S, .49); c.globalAlpha = 1; },
    front(c, b, t) { flying(c, b, t); }, card: (b, E) => { const side = Math.sign(b.x - E.X) || Math.sign(b.i - 1); return [[{transform: `translate(${E.X - b.x}px,70vh) rotate(${side * 35}deg) scale(.36)`, opacity: 0}, {opacity: 1, transform: `translate(${(E.X - b.x) * .76}px,-14vh) rotate(${side * 14}deg) scale(.78)`, offset: .4}, {transform: `translateY(9px) rotate(${side * 2}deg)`, offset: .82}, {transform: 'none', opacity: 1}], 490, -290]; }
  },
  // one huge punch in the middle: the street breaks outward and the cards are thrown to their places
  aftershock: {
    when: (i, n) => i === Math.floor(n / 2) ? 255 : 480, sky: 500, clear: 210, until: 700, hits: [[255, 9, 'slam', .75, .8], [480, 4, 'slam', .25, 1.1]], make: rubble, beats: E => E.all.map(b => b.at),
    over(c, t, E) { const {W, H, up, S, X, Y} = E, q = t - 255; if (q >= 0 && q < 380) { c.globalAlpha = 1 - q / 380; for (let j = 0; j < 9; j++) { const a = j * 2.4; rift(c, X, Y, X + W * .6 * Math.cos(a), Y + H * .9 * Math.sin(a), q / 160, 5 * S); } c.globalAlpha = 1; } for (let j = 0; j < 3; j++) shock(c, X, Y, W * .7, (q - j * 70) / 380, E); if (q < 210) { const f = q < 0 ? clamp((q + 225) / 225) ** 2 : 1 - clamp((q - 50) / 160) ** 2, low = up + H + 290 * S; hand(c, X, low - (low - Y) * f, S * 1.75); } blast(c, X, Y - 200 * S, 380 * S, q, E); },
    front(c, b, t) { flying(c, b, t); }, card: (b, E) => { const x = E.X - b.x, y = E.Y - b.y, sx = Math.sign(b.x - E.X) * (Math.abs(x) > 40); return [[{transform: `translate(${x}px,${y}px) scale(.15)`, opacity: 0}, {opacity: 1, transform: `translate(${x * .52}px,${y * .52}px) scale(.52,1.1)`, offset: .35}, {transform: `translateX(${sx * 16}px) scale(1.04,.97)`, offset: .74}, {transform: 'none', opacity: 1}], 335, -135]; }
  }
};

// ── Nightveil
const NIGHT = ['#07040f', '#4b2ba6', '#8f79d8'];
// one cut of light, tapered at both ends. q: 0 to 1, it runs in and thins out behind itself
const slash = (c, x, y, a, L, w, q) => { if (q <= 0 || q >= 1) return; const from = q < .3 ? -1 : -1 + 2 * ((q - .3) / .7) ** 2, to = Math.min(1, -1 + q / .3 * 2), m = (from + to) / 2 * L; w *= 1 - q * .75; c.save(); c.translate(x, y); c.rotate(a); for (const [k, col, o] of [[1.9, '#6a42dd', 6], [1, '#d3c6ff', 0]]) shape(c, [[from * L, 0], [m, -w * k], [to * L, 0], [m, w * k * .35]], col, o); c.restore(); };
const bat = (c, x, y, k, f, col = '#07040f') => shape(c, [[0, -.35], [.3, -.7], [.45, -.2], [1.2, -.9 * f - .3], [2.3, -.6 * f], [1.7, .25 - .3 * f], [1.1, .2], [.6, .55], [0, .75], [-.6, .55], [-1.1, .2], [-1.7, .25 - .3 * f], [-2.3, -.6 * f], [-1.2, -.9 * f - .3], [-.45, -.2], [-.3, -.7]].map(p => [x + p[0] * k, y + p[1] * k]), col, 0);
const puffs = (c, l) => cloud(c, l, ...NIGHT), row3 = d => (i, n) => 300 + i * Math.min(d, 260 / n);
const NIGHTVEIL = {
  // cut out of a cloud of smoke
  smoke: {
    when: row3(80), sky: 180, clear: 250, first: ['smoke', .7], hits: [[290, 0, 'cut', .8, 1], [370, 0, 'cut', .7, 1.07], [450, 0, 'cut', .6, 1.14]], beats: E => E.all.map(b => b.at),
    make(b) { b.puffs = Array.from({length: 12}, () => ({x: R(-.55, .55), y: R(-.55, .52), r: R(.2, .38), at: R(-290, -190), life: R(360, 460), vx: R(-.05, .05), vy: R(-.09, -.02)})); b.cuts = [[-.62, -150], [.5, -85], [-1.02, -15]].map(([a, at]) => ({a: a + R(-.12, .12), at, dx: R(-.12, .12), dy: R(-.12, .12)})); b.bats = Array.from({length: 5}, () => ({a: R(-2.7, -.4), v: R(.35, .7), s: R(9, 17), p: R(0, 6), at: R(-30, 90)})); },
    front(c, b, t) { const l = [], z = Math.min(b.w, b.h * 1.1, 330); b.puffs.forEach((p, n) => { const q = (t - p.at) / p.life; if (q > 0 && q < 1) l.push([b.x + p.x * b.w * (1 + .3 * q) + p.vx * (t - p.at), b.y + p.y * b.h + p.vy * (t - p.at), z * p.r * Math.min(1, q * 5) * (1 - clamp((q - .35) / .65) ** 1.6), n]); }); puffs(c, l); for (const s of b.cuts) slash(c, b.x + s.dx * b.w, b.y + s.dy * b.h, s.a, Math.hypot(b.w, b.h) * .72, 15 * b.s, (t - s.at) / 210); for (const v of b.bats) { const q = t - v.at; if (q > 0 && q < 760) bat(c, b.x + Math.cos(v.a) * (b.w * .3 + v.v * q), b.y + Math.sin(v.a) * (b.h * .3 + v.v * q) - q * .06, v.s * b.s * (1 - clamp((q - 480) / 280)), Math.sin(q / 34 + v.p) * .8); } },
    card: () => [[{clipPath: 'inset(50% -14%)', transform: 'rotate(-9deg)'}, {clipPath: 'inset(36% -14%)', transform: 'rotate(-6deg)', offset: .35}, {clipPath: 'inset(-14%)', transform: 'none'}], 230, -20]
  },
  // one long cut through the dark, and the night opens along it
  onecut: {
    when: (i, n) => 330 + i * Math.min(70, 200 / n), sky: 160, clear: 200, until: 650, hits: [[180, 0, 'cut', 1, .8], [330, 3, 'smoke', .45, 1]], beats: E => E.all.map(b => b.at), make() {},
    over(c, t, E) { const {W, H, up, S, X, Y} = E, k = out(t / 190), g = 1 - soft((t - 330) / 380); if (g > 0) { c.globalAlpha = g * .92; const h = H * .3 * k * (1 + .5 * (1 - g)); c.fillStyle = '#07040f'; c.beginPath(); c.moveTo(X - W * .7, Y + H * .1); c.quadraticCurveTo(X - W * .1, Y - h * 2, X + W * .7, Y - H * .1); c.quadraticCurveTo(X + W * .1, Y + h * 2, X - W * .7, Y + H * .1); c.fill(); c.globalAlpha = 1; } const a = -Math.atan2(H * .1, W * .7); slash(c, X, Y, a, W * .62, 26 * S, (t - 170) / 330); for (let i = 0; i < 64; i++) { const u = i / 63 - .5, q = (t - 210 - (u + .5) * 130) / 480; if (q <= 0 || q >= 1) continue; const m = i % 2 ? 1 : -1, r = rnd(i + 3); tuft(c, X + u * W * 1.1, Y - u * H * .15 + m * 5 * S, a + m * (.12 + r * .5) + Math.sin(q * 3 + i) * .1, (90 + 210 * r) * S * out(q * 2), (5 + 19 * rnd(i + 9)) * S * (1 - q), m * .22, ['#07040f', '#2a1660', '#07040f', '#4b2ba6', '#120a28'][i % 5]); } },
    card: b => [[{clipPath: 'inset(52% -14% 48% -14%)', transform: `translate(-26px,${b.i % 2 ? 10 : -10}px)`}, {clipPath: 'inset(40% -14% 38% -14%)', transform: 'translate(-12px,0)', offset: .3}, {clipPath: 'inset(-14% -14% -14% -14%)', transform: 'none'}], 300, -40]
  },
  // bats pour in, close over the place where a card will be, and leave it behind
  bats: {
    when: row3(90), sky: 260, clear: 250, first: ['smoke', .55], hits: [[300, 0, 'smoke', .35, 1.2], [470, 0, 'smoke', .3, 1.35]], beats: E => E.all.map(b => b.at),
    make(b, E) { b.swarm = Array.from({length: 26}, (_, i) => { const a = R(0, 6.28), d = R(.05, .55), o = R(-2.9, -.2); return {x: b.x + Math.cos(a) * b.w * d, y: b.y + Math.sin(a) * b.h * d, fx: E.W * (b.i % 2 ? 1.15 : -.15) + R(-90, 90), fy: E.up + E.H * R(-.1, .5), ox: Math.cos(o) * E.W * .55, oy: Math.sin(o) * E.H * .9, bend: R(-160, 160), s: R(11, 27) * b.s, p: R(0, 6), late: R(-50, 50), c: i % 5 ? '#07040f' : '#2a1660'}; }); },
    front(c, b, t) { for (const v of b.swarm) { const q = t - v.late, f = Math.sin(q / 30 + v.p) * .85; if (q < -300 || q > 330) continue; if (q < 0) { const k = 1 - (-q / 300) ** 1.5; bat(c, v.fx + (v.x - v.fx) * k, v.fy + (v.y - v.fy) * k + Math.sin(k * 3.14) * v.bend, v.s * (.6 + .8 * k), f, v.c); } else { const k = (Math.max(0, q - 30) / 300) ** 1.2; bat(c, v.x + v.ox * k, v.y + v.oy * k, v.s * 1.4 * (1 - k), f, v.c); } } },
    card: () => [[{opacity: 0, transform: 'scale(.86)'}, {opacity: 1, transform: 'scale(1.02)', offset: .6}, {opacity: 1, transform: 'none'}], 230, -30]
  },
  // a thrown knife pins each card up; it swings and hangs still
  knives: {
    when: row3(110), sky: 200, clear: 250, until: 720, hits: [[295, 2, 'cut', .8, 1.2], [385, 2, 'cut', .7, 1.28], [480, 2, 'cut', .6, 1.36]], beats: E => E.all.map(b => b.at), make(b) { b.turn = R(-.5, .5); },
    front(c, b, t, E) { if (t < -170 || t > 720) return; const S = Math.max(.6, b.s) * 1.15, x = b.x, y = b.y - b.h / 2 + 8, a = -.62 + b.turn * .5, k = t < 0 ? 1 + t / 170 : 1, X = x - Math.cos(a) * E.W * .75 * (1 - k), Y = y - Math.sin(a) * E.W * .75 * (1 - k), q = t < 0 ? 0 : Math.sin(t / 22) * .1 * (1 - clamp(t / 260)); c.globalAlpha = 1 - clamp((t - 270) / 240); if (t < 60) { c.globalAlpha = .8; tuft(c, X, Y, a + Math.PI, 330 * S * k * (1 - clamp(t / 60)), 9 * S, 0, '#6a42dd'); c.globalAlpha = 1; }
      c.save(); c.translate(X, Y); c.rotate(a + q); c.scale(S, S); shape(c, [[8, 0], [-34, -9], [-86, -8], [-86, 7], [-40, 7]], '#a99bd0', 4); shape(c, [[8, 0], [-34, -9], [-86, -8], [-86, -2]], '#e2daf7', 0); shape(c, [[-86, -13], [-95, -13], [-95, 13], [-86, 13]], '#4b2ba6', 4); shape(c, [[-95, -6], [-138, -7], [-144, 0], [-138, 7], [-95, 6]], '#1b1038', 4); c.restore(); c.globalAlpha = 1; if (t >= 0 && t < 130) for (let i = 0; i < 7; i++) tuft(c, x, y, a + Math.PI + (i - 3) * .34, 60 * S * (1 - t / 130), 5 * S, 0, i % 2 ? '#8f79d8' : '#07040f'); },
    card: b => { const m = b.turn < 0 ? -1 : 1, r = v => `translateY(${v === 15 ? 12 : 0}px) rotate(${v * m}deg)`; return [[{opacity: 0, transform: r(15), transformOrigin: '50% 0'}, {opacity: 1, transform: r(13), transformOrigin: '50% 0', offset: .06}, {transform: r(-6), transformOrigin: '50% 0', offset: .4}, {transform: r(2.4), transformOrigin: '50% 0', offset: .7}, {opacity: 1, transform: r(0), transformOrigin: '50% 0'}], 420, -10]; }
  }
};

// ── Oathless
const scratch = (c, b, t) => { if (t < 0 || t > 260) return; const k = t / 260; for (let i = 0; i < 18; i++) { const a = b.turn + i * .349, d = Math.max(b.w, b.h) * (.35 + .4 * k * rnd(i)); tuft(c, b.x + Math.cos(a) * d, b.y + Math.sin(a) * d * .8, a, 90 * b.s * (1 - k) * (.5 + rnd(i + 4)), 7 * (1 - k) + 1, .05, ['#0c0308', '#b3202e', '#d9c4a4'][i % 3]); } };
const OATHLESS = {
  // the wolf comes out of the dark at you, its jaws over all the cards, shuts them, and leaves
  bite: {
    when: (i, n) => 300 + i * Math.min(25, 260 / n), sky: 430, clear: 40, until: 560, first: ['growl', .8], hits: [[290, 7, 'snapjaw', 1, 1]], beats: E => E.all.map(b => b.at), make(b) { b.turn = R(0, 6); },
    over(c, t, E) { const p = pic('oathless-bite'); if (!p || t > 570) return; const {W, H, up} = E, inn = clamp(t / 210) ** 1.8, o = out((t - 350) / 220), full = Math.min(W / 420, H / 330), S = (t < 210 ? .35 + (full - .35) * inn : full * (1 - .45 * o)) / 1.45, open = t < 210 ? inn : t < 300 ? 1 - ((t - 210) / 90) ** 2 : 0, i = open > .72 ? 0 : open > .2 ? 1 : 2; c.save(); c.globalAlpha = Math.min(1, t / 90) * (1 - clamp((t - 370) / 200)); c.translate(W / 2, up + H * (.36 - .2 * o)); c.scale(S, S); c.drawImage(p, i * 1000, 0, 1000, 960, -500, -440, 1000, 960); c.restore(); },
    front: scratch, card: () => [[{opacity: 0, transform: 'scale(.92,.7)', offset: 0}, {opacity: 1, transform: 'scale(1.05,.9)', offset: .12}, {transform: 'scale(.98,1.03)', offset: .5}, {opacity: 1, transform: 'none'}], 240, 0]
  },
  // it runs across in front of you, and the cards come with it
  run: {
    // its head passes a card's middle when the card comes
    when: (i, n, wide) => wide ? 200 + (i + .5) / n * 270 : 230 + i * 70, sky: 620, clear: 60, until: 820, first: ['growl', .9], hits: [[200, 4, 'smoke', .5, .8], [340, 4, 'smoke', .4, .9], [440, 3, 'snapjaw', .5, 1]], beats: E => E.all.map(b => b.at), make(b) { b.turn = R(0, 6); },
    over(c, t, E) { const {W, H, up, Y} = E, z = Math.max(W * .8, 620) / SWIM.w, x = W * ((t - 200) / 270), w = SWIM.w * z, i = stroke(Math.floor(t / 34)); if (x - w > W * 1.1) return; for (let e = 0; e < 26; e++) { const v = rnd(e + 5) * 2 - 1, l = W * (.25 + .5 * rnd(e)); tuft(c, x - w * (.25 + .5 * rnd(e + 2)), Y + v * SWIM.h * z * .34, Math.PI + v * .05, l, (4 + 10 * rnd(e + 8)) * E.S, .01, RED[e % 3]); } if (!i) return; c.save(); c.translate(x, Y + Math.sin(t / 90) * 14 * E.S); c.scale(-z, z); c.drawImage(i, -40, -SWIM.h * .5, SWIM.w, SWIM.h); c.restore(); },
    front: scratch, card: () => [[{opacity: 0, transform: 'translateX(-46vw) skewX(16deg) scale(.9)'}, {opacity: 1, transform: 'translateX(-20vw) skewX(12deg) scale(.95)', offset: .3}, {transform: 'translateX(20px) skewX(-4deg)', offset: .72}, {opacity: 1, transform: 'none'}], 340, -190]
  },
  // four claws rake the dark open, and the cards are behind it
  claws: {
    when: (i, n, wide) => 300 + (wide ? n - 1 - i : i) * Math.min(65, 220 / n), sky: 420, clear: 130, until: 640, first: ['growl', .7], hits: [[190, 6, 'cut', .9, .7], [260, 0, 'cut', .5, .8]], beats: E => E.all.map(b => b.at), make() {},
    over(c, t, E) { const {W, H, up, S} = E; for (let i = 0; i < 4; i++) { const q = (t - 120 - i * 18) / 500; if (q <= 0 || q >= 1) continue; const k = out(q / .32), g = 1 - soft((q - .36) / .6), o = (i - 1.5) * W * .17, x0 = W * .86 + o, y0 = up - 40, x1 = W * .14 + o, y1 = up + H + 40, a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0) * k, w = (58 - Math.abs(i - 1.4) * 10) * S * g; for (const [m, col] of [[1.5, '#0c0308'], [1, '#8f1626'], [.42, '#e0533f']]) tuft(c, x0, y0, a, L, w * m, .05, col); for (let e = 0; e < 7; e++) { const f = rnd(e + i * 9) * k; tuft(c, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, a + (rnd(e) - .5) * .7, 120 * S * g, 6 * S * g, .1, RED[e % 3]); } } },
    card: () => [[{clipPath: 'inset(-14% -14% -14% 100%)', transform: 'translate(34px,-34px)'}, {clipPath: 'inset(-14% -14% -14% 45%)', transform: 'translate(10px,-10px)', offset: .45}, {clipPath: 'inset(-14%)', transform: 'none'}], 280, -60]
  },
  // three scrolls: a brush draws the line, and the paper unrolls from it
  scroll: {
    when: row3(75), sky: 220, clear: 410, hits: [[90, 0, 'cut', .7, .6], [300, 0, 'smoke', .4, 1.5], [450, 0, 'smoke', .35, 1.6]], beats: E => E.all.map(b => b.at), make() {},
    front(c, b, t) { const T = t + 230, k = out(T / 200); if (T < 0 || t > 520) return; const x = b.x - b.w / 2 - 34 * b.s, top = b.y - b.h / 2 - 8, L = (b.w + 70 * b.s) * k; c.globalAlpha = 1 - clamp((t - 200) / 200); for (let i = 0; i < 6; i++) tuft(c, x, top + (i - 2.5) * 4 * b.s, (rnd(i) - .5) * .02, L * (.85 + .2 * rnd(i + 3)), (7 + 6 * rnd(i + 6)) * b.s, (rnd(i + 2) - .5) * .02, i % 3 ? '#0c0308' : '#a31a2b'); c.globalAlpha = 1; const u = clamp((t + 40) / 330); if (t > -40 && t < 400) { const y = top + b.h * (1 - (1 - u) ** 2), g = 1 - clamp((t - 290) / 110), r = 13 * b.s * (1 - u * .4), h = b.w / 2 + 16 * b.s; c.globalAlpha = g; shape(c, [[b.x - h, y - r], [b.x + h, y - r], [b.x + h, y + r], [b.x - h, y + r]], '#d9c8a4', 5 * b.s); shape(c, [[b.x - h, y + r * .2], [b.x + h, y + r * .2], [b.x + h, y + r], [b.x - h, y + r]], '#a88f62', 0); for (const m of [-1, 1]) shape(c, [[b.x + m * h, y - r * .7], [b.x + m * (h + 15 * b.s), y - r * .7], [b.x + m * (h + 15 * b.s), y + r * .7], [b.x + m * h, y + r * .7]], '#8f1626', 4 * b.s); c.globalAlpha = 1; } },
    card: () => [[{clipPath: 'inset(-14% -14% 100% -14%)'}, {clipPath: 'inset(-14% -14% 0 -14%)', offset: .99}, {clipPath: 'inset(-14%)'}], 330, -40, 'cubic-bezier(.5,1,.89,1)']
  }
};

const HOW = {talus: TALUS, nightveil: NIGHTVEIL, oathless: OATHLESS}, last = {}, forced = new URLSearchParams(location.search).get('deal');
const cardsOf = screen => { const dim = screen.querySelector('.dim'); return dim && !dim.classList.contains('big') ? [...dim.querySelectorAll('.card,.got>div')] : []; };
// picks how this screen comes in. Nothing for people who asked for less motion
export function deal(screen, hero) { if (still() || !cardsOf(screen).length) return null; const all = HOW[hero], names = Object.keys(all).filter(n => n !== last[hero]), name = all[forced] ? forced : names[Math.floor(Math.random() * names.length)]; last[hero] = name; return all[name]; }
export const ways = Object.fromEntries(Object.entries(HOW).map(([h, l]) => [h, Object.keys(l)]));
// The time alone is not enough: on a slow computer the last picture drawn can be an older one, with a fist still over a card. So this stays true until a picture from after that time has been drawn
let over = null;
export const covered = () => !!over?.isConnected;

// Plays it on a screen that has just been drawn. set: the player's own settings for shaking and flashes. Gives back how long, in ms, no card can be taken: until nothing covers them any more
export function enter(screen, how, set, play) {
  const dim = screen.querySelector('.dim'), row = dim.querySelector('.cards,.got'), list = cardsOf(screen), W = dim.clientWidth, H = dim.clientHeight, s = Math.min(1, W / 900 + .25), T0 = performance.now(), wide = W > 640;
  const E = {W, H, row, s, up: dim.scrollTop, S: Math.min(1.15, W / 1000 + .12, H / 640), X: W / 2, light: set.flash ? 1 : .4}, spot = (el, i) => { let x = 0, y = 0; for (let e = el; e && e !== dim; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return {el, i, w: el.offsetWidth, h: el.offsetHeight, x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2, s, at: how.when(i, list.length, wide)}; };
  E.all = list.map(spot); E.boxes = E.all.filter(b => b.y - b.h / 2 < H + 80); E.spread = E.boxes.length > 1 && Math.abs(E.boxes[0].x - E.boxes[1].x) > 40; E.Y = E.spread ? E.boxes.reduce((a, b) => a + b.y, 0) / E.boxes.length : E.up + H * .56;
  for (const b of E.all) { how.make?.(b, E); const [k, duration, off, easing = 'linear'] = how.card(b, E); b.el.style.animationDelay = ''; b.el.animate(k, {duration, delay: Math.max(0, b.at + off), fill: 'backwards', easing}); }
  // it is over before anybody can see how sharp it is: at most 1.4 million points
  const px = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(1.4e6 / (W * H))), v = document.createElement('canvas'), c = v.getContext('2d'); v.className = 'enter'; v.ariaHidden = 'true'; v.width = W * px; v.height = H * px; v.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;z-index:7;pointer-events:none`; screen.append(v); over = v;
  if (how.first) play(...how.first); const land = Math.max(...how.beats(E)), hits = how.hits.filter(h => h[0] <= land + 60), free = Math.max(land + how.clear, how.until || 0); let n = 0;
  const frame = now => {
    if (!v.isConnected) return; const t = now - T0; E.up = dim.scrollTop; c.setTransform(px, 0, 0, px, 0, 0); c.clearRect(0, 0, W, H); c.translate(0, -E.up); how.over?.(c, t, E); if (how.front) for (const b of E.boxes) how.front(c, b, t - b.at, E);
    for (; n < hits.length && t >= hits[n][0] - 10; n++) { const [, g, ...sound] = hits[n], m = g * s * (set.shake ?? 1); play(...sound); if (m) row.animate([[0, 0], [-.4, 1], [.5, -.5], [-.2, .25], [0, 0]].map(p => ({translate: `${p[0] * m}px ${p[1] * m}px`})), {duration: 190}); }
    if (t >= free && over === v) over = null;
    if (t < land + 920) requestAnimationFrame(frame); else v.remove();
  }; requestAnimationFrame(frame); return free;
}
