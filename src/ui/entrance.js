// How the cards come in. Talus throws three quick punches up through the floor, left, right, middle, and each one knocks its cards into place; Nightveil's are cut out of a cloud of smoke, and a red wolf bites Oathless's into place.
// Two canvases: one behind the cards, which scrolls with them, and one over everything, which never catches a click.
import {tuft, rnd} from './ink-wolf.js';
import {fist} from './ink-talus.js';
const INK = '#0d0a14', FIRST = 300, NEXT = 80, R = (a, b) => a + Math.random() * (b - a), clamp = v => Math.max(0, Math.min(1, v));
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

// a shape in ink: black outside, colour inside
const shape = (c, l, fill, w = 5) => { c.beginPath(); l.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (w) { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } c.fillStyle = fill; c.fill(); };
// ink smoke: dark billows cut by hand, light on one side, with a few scratches of light in them
const cloud = (c, l, dark, mid, lit) => { for (const [k, col, d] of [[1, lit, 0], [.965, mid, .045], [.88, dark, .13]]) { c.fillStyle = col; for (const [x, y, r, n = 0] of l) { if (r < 1) continue; c.beginPath(); for (let i = 0; i < 14; i++) { const a = i * .4488, q = r * k * (.95 + .1 * rnd(n + i)); c.lineTo(x + r * d * .6 + Math.cos(a) * q, y + r * d + Math.sin(a) * q); } c.fill(); } } for (const [x, y, r, n = 0] of l) if (r > 14) for (let i = 0; i < 5; i++) tuft(c, x - r * (.55 - i * .13), y - r * (.3 - i * .09) + r * .16, -.75 + rnd(n + i) * .2, r * (.55 + .3 * rnd(n + i * 2)), r * .022 + .8, .3, mid); };
// a blow: rays cut out of the dark
const rays = (c, x, y, r, n, cols, turn = 0) => { for (let i = 0; i < n; i++) tuft(c, x + Math.cos(turn + i / n * 6.283) * r * .12, y + Math.sin(turn + i / n * 6.283) * r * .12, turn + i / n * 6.283, r * (.55 + .5 * rnd(i + n)), r * .055 + 2, .04, cols[i % cols.length]); };

// ── Talus
const PUNCH = [190, 350, 530], punch = {
  beats: PUNCH, when: (i, n, wide) => n === 1 ? PUNCH[2] : n === 2 ? PUNCH[i] : PUNCH[wide ? [0, 2, 1][Math.floor(i * 3 / n)] : Math.floor(i * 3 / n)],
  make(b) { b.spin = R(-2, 2); b.bits = Array.from({length: 15}, () => { const a = R(-Math.PI, 0), v = R(.35, 1.15); return {a, v, r: R(5, 15), s: R(-9, 9), g: R(.0011, .0019), c: ['#0d0806', '#f6e3c2', '#ff8a1c'][Math.floor(R(0, 3))], k: Array.from({length: 6}, () => R(.65, 1.1))}; });
    const n = 30; b.rim = Array.from({length: n}, (_, i) => ({a: i / n * Math.PI * 2, out: R(46, 96), w: R(.75, 1.15), c: R(0, 1)})); b.cracks = Array.from({length: 13}, (_, i) => { const a = i / 13 * 6.283 + R(-.2, .2); let q = a, d = 40; const l = []; for (let j = 0; j < 5; j++) { l.push([q, d]); q += R(-.09, .09); d += R(16, 34); } return l; }); },
  // a point `d` outside the edge of the card, in the direction `a`
  edge(b, a, d) { const x = Math.cos(a), y = Math.sin(a), k = 1 / Math.max(Math.abs(x) / (b.w / 2), Math.abs(y) / (b.h / 2)); return [b.x + x * k * .94 + x * d, b.y + y * k * .96 + y * d]; },
  back(c, b, t) {
    const q = clamp(t / 90), gone = clamp((t - 900) / 500); if (t < 0 || gone >= 1) return; const S = b.s, e = (a, d) => this.edge(b, a, d * q * S); c.globalAlpha = 1 - gone;
    c.lineCap = 'round'; for (const l of b.cracks) { c.beginPath(); l.forEach((p, i) => { const z = e(...p); i ? c.lineTo(...z) : c.moveTo(...z); }); c.strokeStyle = '#ff8a1c'; c.lineWidth = 5 * S; c.stroke(); c.strokeStyle = INK; c.lineWidth = 3 * S; c.stroke(); }
    for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283, p = e(a, 4), o = e(a, 60 + 60 * rnd(i)); tuft(c, p[0], p[1], Math.atan2(o[1] - p[1], o[0] - p[0]), Math.hypot(o[0] - p[0], o[1] - p[1]), (i % 3 ? 5 : 11) * S, .06, ['#0d0806', '#f6e3c2', '#ff8a1c', '#0d0806', '#c4470c'][i % 5]); } c.globalAlpha = 1;
  },
  // the three fists: up from below in 90 ms, there for a moment, and down again
  over(c, t, W, H, boxes, up) {
    const wide = boxes.length > 1 && Math.abs(boxes[0].x - boxes[1].x) > 40; PUNCH.forEach((at, i) => { const q = t - at; if (q < -100 || q > 230) return; const own = boxes.filter(b => b.at === at), z = Math.min(W / 3.3, 340) / 240 * [1, 1, 1.25][i], x = own.length && wide ? own.reduce((a, b) => a + b.x, 0) / own.length : W * [.27, .73, .5][i], top = up + H * [.36, .36, .28][i] + 130 * z, low = up + H + 190 * z, k = q < 0 ? clamp(1 + q / 90) ** 1.6 : q < 70 ? 1 + .05 * Math.sin(q / 70 * 3.14) : 1 - clamp((q - 70) / 160) ** 1.7, y = low + (top - low) * k, f = Math.floor(t / 42);
      for (let e = 0; e < 26; e++) { const o = rnd(e + i * 30) * 2 - 1, n = e + f * 9; tuft(c, x + o * 175 * z, low + 40, -Math.PI / 2 + o * .05, (low - y) * (.5 + .55 * rnd(n)), (5 + 12 * rnd(e + 3)) * z, .01, ['#0d0806', '#ff8a1c', '#0d0806', '#f6e3c2', '#c4470c'][e % 5]); }
      c.save(); c.translate(x, y); c.rotate([.09, -.09, -.03][i]); c.scale(z * 1.14 * (i === 1 ? -1 : 1), z * (q < 0 ? 1.12 : 1)); fist(c, t / 1000, f % 3, clamp(1 - Math.abs(q) / 140)); c.restore();
      if (q >= 0 && q < 110) { const r = 250 * z * (.8 + q / 200); c.globalAlpha = 1 - q / 150; rays(c, x, y - 150 * z, r * 1.2, 30, ['#0d0806', '#ff8a1c', '#c4470c'], i); rays(c, x, y - 150 * z, r * .7, 20, ['#fff3dc', '#ff8a1c'], -i); c.globalAlpha = 1; } });
  },
  front(c, b, t, W, H) {
    const S = b.s;
    if (t < 0) return;
    if (t < 420) { const k = t / 420; c.globalAlpha = 1 - k; c.strokeStyle = '#ffe9c0'; c.lineWidth = 15 * S * (1 - k); c.beginPath(); c.ellipse(b.x, b.y, b.w * (.45 + .6 * k ** .5), b.h * (.45 + .4 * k ** .5), 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
    const dust = []; for (let i = 0; i < 9; i++) { const k = clamp((t - i * 9) / 620), side = i % 2 ? 1 : -1; dust.push([b.x + side * b.w * (.42 + k ** .5 * (.16 + i * .025)), b.y + b.h * .5 - i * 7 * S - k * 26 * S, (12 + i * 3.500) * S * Math.sin(Math.PI * k ** .6)]); } if (t < 640) cloud(c, dust.map((d, i) => [...d, i]), '#1c120c', '#b99a6c', '#f6e3c2');
    if (t < 1000) for (const p of b.bits) { const x = b.x + Math.cos(p.a) * (b.w * .4 + p.v * t * .62 * S), y = b.y + Math.sin(p.a) * (b.h * .4 + p.v * t * .75 * S) + p.g * t * t * S * .9, k = 1 - clamp((t - 720) / 280); shape(c, p.k.map((q, i) => { const a = i * 1.047 + p.s * t / 1000; return [x + Math.cos(a) * p.r * q * S * k, y + Math.sin(a) * p.r * q * S * k]; }), p.c, 4 * S); }
  },
  card: [[{opacity: 0, transform: 'translateY(75vh) scale(.9) rotate(5deg)', offset: 0}, {opacity: 1, transform: 'translateY(60vh) scale(.9) rotate(5deg)', offset: .05}, {transform: 'translateY(-34px) scale(1.05) rotate(-2.5deg)', filter: 'brightness(1.7)', offset: .4}, {transform: 'translateY(9px) scale(.985) rotate(.6deg)', filter: 'none', offset: .72}, {opacity: 1, transform: 'none', filter: 'none'}], 300, -80], sound: ['slam', .5], shake: 11
};

// ── Nightveil
const smoke = {
  make(b) { b.puffs = Array.from({length: 20}, () => ({x: R(-.55, .55), y: R(-.55, .52), r: R(.17, .33), at: R(-290, -170), life: R(430, 640), vx: R(-.05, .05), vy: R(-.09, -.02)})); b.cuts = [[-.62, -150], [.5, -85], [-1.02, -15]].map(([a, at]) => ({a: a + R(-.12, .12), at, dx: R(-.12, .12), dy: R(-.12, .12)})); b.bats = Array.from({length: 5}, () => ({a: R(-2.7, -.4), v: R(.35, .7), s: R(9, 17), p: R(0, 6), at: R(-30, 90)})); },
  back(c, b, t) { const l = []; for (let i = 0; i < 8; i++) { const k = clamp((t + 120 - i * 30) / 1500); if (k <= 0 || k >= 1) continue; l.push([b.x + (i / 7 - .5) * b.w * 1.25 + Math.sin(k * 5 + i) * 9, b.y + b.h * .52 - k * 30 * b.s, (20 + i * 11 % 18) * b.s * Math.sin(Math.PI * k ** .7) * 1.3]); } cloud(c, l, '#07040f', '#2a1660', '#7a55e8'); },
  front(c, b, t) {
    const l = [], z = Math.min(b.w, b.h * 1.1, 330); b.puffs.forEach((p, n) => { const q = (t - p.at) / p.life; if (q <= 0 || q >= 1) return; l.push([b.x + p.x * b.w + p.vx * (t - p.at) + p.x * b.w * .3 * q, b.y + p.y * b.h + p.vy * (t - p.at), z * p.r * Math.min(1, q * 5) * (1 - clamp((q - .35) / .65) ** 1.6), n + Math.floor(t / 84)]); }); cloud(c, l, '#07040f', '#4b2ba6', '#b49bff');
    for (const s of b.cuts) { const q = (t - s.at) / 210; if (q <= 0 || q >= 1) continue; const L = Math.hypot(b.w, b.h) * .72, from = q < .3 ? -1 : -1 + 2 * ((q - .3) / .7) ** 2, to = Math.min(1, -1 + q / .3 * 2), w = 17 * b.s * (1 - q * .75); c.save(); c.translate(b.x + s.dx * b.w, b.y + s.dy * b.h); c.rotate(s.a); for (const [m, col, o] of [[1.9, '#7a4dff', 7], [1, '#fff', 0]]) shape(c, [[from * L, 0], [(from + to) / 2 * L, -w * m], [to * L, 0], [(from + to) / 2 * L, w * m * .35]], col, o); c.restore(); }
    for (const v of b.bats) { const q = t - v.at; if (q <= 0 || q > 760) continue; const x = b.x + Math.cos(v.a) * (b.w * .3 + v.v * q), y = b.y + Math.sin(v.a) * (b.h * .3 + v.v * q) - q * .06, f = Math.sin(q / 34 + v.p) * .8, k = v.s * b.s * (1 - clamp((q - 480) / 280)); shape(c, [[0, -.35], [.3, -.7], [.45, -.2], [1.2, -.9 * f - .3], [2.3, -.6 * f], [1.7, .25 - .3 * f], [1.1, .2], [.6, .55], [0, .75], [-.6, .55], [-1.1, .2], [-1.7, .25 - .3 * f], [-2.3, -.6 * f], [-1.2, -.9 * f - .3], [-.45, -.2], [-.3, -.7]].map(p => [x + p[0] * k, y + p[1] * k]), '#07040f', 0); }
  },
  card: [[{clipPath: 'polygon(-20% 72%,120% 26%,120% 26%,-20% 72%)', filter: 'brightness(4)', offset: 0}, {clipPath: 'polygon(-20% 62%,120% 10%,120% 40%,-20% 86%)', filter: 'brightness(2)', offset: .35}, {clipPath: 'polygon(-20% -60%,120% -90%,120% 150%,-20% 190%)', filter: 'none'}], 230, -20], sound: ['cut', .8], first: ['smoke', .7]
};

// ── Oathless
// the wolf itself is in spirit.js: here is what its bite does to the cards
const bite = {
  make(b) { b.turn = R(0, 6); },
  back() {},
  front(c, b, t) { if (t >= 0 && t < 260) { const k = t / 260; for (let i = 0; i < 22; i++) { const a = b.turn + i * .2856, d = Math.max(b.w, b.h) * (.35 + .4 * k * rnd(i)); tuft(c, b.x + Math.cos(a) * d, b.y + Math.sin(a) * d * .8, a, 90 * b.s * (1 - k) * (.5 + rnd(i + 4)), 7 * (1 - k) + 1, .05, ['#0c0308', '#dc2a38', '#fff3dc'][i % 3]); } } },
  card: [[{opacity: 0, transform: 'scale(.92,.7)', offset: 0}, {opacity: 1, transform: 'scale(1.05,.9)', offset: .12}, {transform: 'scale(.98,1.03)', offset: .5}, {opacity: 1, transform: 'none'}], 240, 0], sound: ['snapjaw', 1], first: ['growl', .8], shake: 9, step: 25
};

const HOW = {talus: punch, nightveil: smoke, oathless: bite};
// when card i of n is in its place, in ms
export const landed = (hero, i, n, wide) => (HOW[hero].when ? HOW[hero].when(i, n, wide) + 200 : FIRST + i * NEXT);
// Plays it on a screen that has just been drawn. Gives back how long, in ms, no card can be taken by a key that was already on its way
export function enter(screen, hero, play) {
  const how = HOW[hero], dim = screen.querySelector('.dim'), list = dim && !dim.classList.contains('big') ? [...dim.querySelectorAll('.card,.got>div')] : []; if (!how || !list.length || still()) return 260;
  const W = dim.clientWidth, H = dim.clientHeight, s = Math.min(1, W / 900 + .25), step = Math.min(how.step || NEXT, 260 / list.length), T0 = performance.now();
  const boxes = list.map((el, i) => { let x = 0, y = 0; for (let e = el; e && e !== dim; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } const b = {el, w: el.offsetWidth, h: el.offsetHeight, x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2, s, at: how.when ? how.when(i, list.length, W > 640) : FIRST + i * step}; how.make(b, W); el.style.animationDelay = ''; const [k, d, off] = how.card; el.animate(k, {duration: d, delay: b.at + off, fill: 'backwards', easing: 'linear'}); return b; }).filter(b => b.y - b.h / 2 < H + 80);
  const px = Math.min(devicePixelRatio || 1, 1.5), sheet = (w, h, css) => { const c = document.createElement('canvas'); c.className = 'enter'; c.ariaHidden = 'true'; c.width = w * px; c.height = h * px; c.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;pointer-events:none;${css}`; return c; };
  const row = dim.querySelector('.cards,.got'), tall = Math.min(dim.scrollHeight, 2600), back = sheet(W, tall, ''), front = sheet(W, H, 'z-index:7'), cb = back.getContext('2d'), cf = front.getContext('2d'); dim.prepend(back); row.style.position = 'relative'; screen.append(front);
  if (how.first) play(...how.first); let hit = 0; const beats = how.beats || boxes.map(b => b.at), last = Math.max(...beats);
  const frame = now => {
    if (!front.isConnected) return; const t = now - T0, up = dim.scrollTop; cf.setTransform(px, 0, 0, px, 0, 0); cf.clearRect(0, 0, W, H); cf.translate(0, -up); cb.setTransform(px, 0, 0, px, 0, 0); cb.clearRect(0, 0, W, tall);
    for (const b of boxes) how.back(cb, b, t - b.at); how.over?.(cf, t, W, H, boxes, up); for (const b of boxes) how.front(cf, b, t - b.at, W, H);
    while (hit < beats.length && t >= beats[hit] - 10) { if (!how.step || !hit) play(how.sound[0], how.sound[1], 1 + hit * .07); hit++; const g = how.shake * s; if (g) row.animate([[0, 0], [-.6, 1], [.7, -.6], [-.3, .4], [0, 0]].map(p => ({translate: `${p[0] * g}px ${p[1] * g}px`})), {duration: 190}); }
    if (t < last + 1500) requestAnimationFrame(frame); else front.remove();
  }; requestAnimationFrame(frame); return last + 40;
}
