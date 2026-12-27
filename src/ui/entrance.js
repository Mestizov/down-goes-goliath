// How the cards come in. Talus's fall out of the sky as comets and leave craters, Nightveil's are cut out of a cloud of smoke, and a red wolf bites Oathless's into place.
// Two canvases: one behind the cards, which scrolls with them, and one over everything, which never catches a click.
const art = n => { const i = new Image(); i.src = new URL(`../../assets/frames/${n}.webp`, import.meta.url).href; return i; };
let ROCK, SKULL, JAW; const kept = {}, load = h => { if (HOW[h] && !kept[h]) kept[h] = [...['', 'b', 'c'].flatMap(v => [0, 1, 2, 3].map(t => `${h}-${v}${t}`)), ...{talus: ['talus-held'], nightveil: ['nightveil-look', 'nightveil-held', ...[0, 1, 2, 3].map(t => 'nightveil-arch' + t)], oathless: ['oathless-look', 'oathless-held', ...[0, 1, 2, 3].map(t => 'oathless-rope' + t)]}[h]].map(art); if (h === 'talus') ROCK ||= art('comet'); if (h === 'oathless') { SKULL ||= art('bite-skull'); JAW ||= art('bite-jaw'); } };
const INK = '#0d0a14', FIRST = 300, NEXT = 80, R = (a, b) => a + Math.random() * (b - a), clamp = v => Math.max(0, Math.min(1, v));
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const ready = load;                    // fetches a fighter's frames before the first card needs them

// a shape in ink: black outside, colour inside
const shape = (c, l, fill, w = 5) => { c.beginPath(); l.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (w) { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } c.fillStyle = fill; c.fill(); };
// a cloud of circles drawn as one: all the outlines, then the lit rims, then the shade inside
const cloud = (c, l, dark, mid, lit) => { for (const [k, col, d] of [[1, INK, 0], [1, lit, 0], [.9, mid, .13], [.8, dark, .27]]) { c.fillStyle = col; for (const [x, y, r] of l) { if (r < 1) continue; c.beginPath(); c.arc(x + r * d * .7, y + r * d, col === INK ? r + 4 : r * k, 0, 7); c.fill(); } } };
const star = (c, x, y, r, n, fill, turn = 0) => shape(c, Array.from({length: n * 2}, (_, i) => { const a = turn + i * Math.PI / n, q = r * (i % 2 ? .42 : 1); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), fill, 5);

// ── Talus
const comet = {
  make(b) { b.spin = R(-2, 2); b.bits = Array.from({length: 15}, () => { const a = R(-Math.PI, 0), v = R(.35, 1.15); return {a, v, r: R(5, 15), s: R(-9, 9), g: R(.0011, .0019), c: ['#d9cfc0', '#a1968a', '#ff9a2e'][Math.floor(R(0, 3))], k: Array.from({length: 6}, () => R(.65, 1.1))}; });
    const n = 30; b.rim = Array.from({length: n}, (_, i) => ({a: i / n * Math.PI * 2, out: R(46, 96), w: R(.75, 1.15), c: R(0, 1)})); b.cracks = Array.from({length: 13}, (_, i) => { const a = i / 13 * 6.283 + R(-.2, .2); let q = a, d = 40; const l = []; for (let j = 0; j < 5; j++) { l.push([q, d]); q += R(-.09, .09); d += R(16, 34); } return l; }); },
  // a point `d` outside the edge of the card, in the direction `a`
  edge(b, a, d) { const x = Math.cos(a), y = Math.sin(a), k = 1 / Math.max(Math.abs(x) / (b.w / 2), Math.abs(y) / (b.h / 2)); return [b.x + x * k * .94 + x * d, b.y + y * k * .96 + y * d]; },
  back(c, b, t) {
    const q = clamp(t / 90), heat = 1 - clamp((t - 200) / 900); if (t < 0) return; const S = b.s, e = (a, d) => this.edge(b, a, d * q * S);
    c.lineCap = 'round'; for (const l of b.cracks) { c.beginPath(); l.forEach((p, i) => { const z = e(...p); i ? c.lineTo(...z) : c.moveTo(...z); }); c.strokeStyle = INK; c.lineWidth = 6 * S; c.stroke(); if (heat > 0) { c.globalAlpha = heat; c.strokeStyle = '#ff8a1c'; c.lineWidth = 3 * S; c.stroke(); c.globalAlpha = 1; } }
    const step = Math.PI / b.rim.length; for (const r of b.rim) { const p = e(r.a - step * r.w, 6), o = e(r.a + step * r.w, 6), m = e(r.a + step * .2, r.out), i = e(r.a, 20), sun = Math.sin(r.a) * .6 + Math.cos(r.a) * .4; shape(c, [p, m, o], sun < -.35 ? '#a1968a' : sun < .3 ? '#7a7068' : '#4e4648', 4 * S); shape(c, [p, m, i], sun < -.35 ? '#f2e8d8' : sun < .3 ? '#b9ae9f' : '#6f6660', 0); }
    shape(c, Array.from({length: 40}, (_, i) => e(i / 40 * 6.283, 12)), '#1c1218', 4 * S); if (heat > 0) { c.globalAlpha = heat; c.strokeStyle = '#ff7a1c'; c.lineWidth = 9 * S; c.stroke(); c.strokeStyle = '#ffe08a'; c.lineWidth = 3 * S; c.stroke(); c.globalAlpha = 1; }
  },
  front(c, b, t, W, H) {
    const S = b.s, size = Math.min(b.w, b.h * 1.3) * .3;
    if (t < 0) { const k = clamp(1 + t / 300) ** 1.5; if (t < -300) return; const sx = b.x + W * .5, sy = Math.min(-size, b.y - H * .9), x = sx + (b.x - sx) * k, y = sy + (b.y - sy) * k, a = Math.atan2(sy - b.y, sx - b.x), r = size * (.55 + .45 * k);
      c.save(); c.translate(x, y); c.rotate(a); for (const [m, col, w] of [[1.38, '#ff5a1c', 6], [1.12, '#ff9a2e', 0], [.84, '#ffe08a', 0], [.5, '#fff', 0]]) { const l = [], n = 7, len = r * 5.4 * m; for (let i = 0; i <= n; i++) l.push([-r * .3 + len * i / n * (i % 2 ? .82 : 1), -r * m * (1 - i / n) * (i % 2 ? .62 : 1.02) + R(-3, 3)]); for (let i = n; i >= 0; i--) l.push([-r * .3 + len * i / n * (i % 2 ? .78 : 1), r * m * (1 - i / n) * (i % 2 ? .6 : 1.02) + R(-3, 3)]); l.push([-r * m * .98, r * .5 * m], [-r * m * 1.12, 0], [-r * m * .98, -r * .5 * m]); shape(c, l, col, w); }
      c.rotate(b.spin + t * .012); if (ROCK?.complete && ROCK.width) c.drawImage(ROCK, -r, -r * .96, r * 2, r * 1.92); c.restore(); return; }
    if (t < 420) { const k = t / 420; c.globalAlpha = 1 - k; c.strokeStyle = '#ffe9c0'; c.lineWidth = 15 * S * (1 - k); c.beginPath(); c.ellipse(b.x, b.y, b.w * (.45 + .6 * k ** .5), b.h * (.45 + .4 * k ** .5), 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
    if (t < 110) { const r = Math.min(b.w, b.h, 290) * (.5 + t / 210); star(c, b.x, b.y, r * 1.2, 11, '#ff8a1c', b.spin); star(c, b.x, b.y, r * .85, 9, '#fff6d8', -b.spin); }
    const dust = []; for (let i = 0; i < 9; i++) { const k = clamp((t - i * 9) / 620), side = i % 2 ? 1 : -1; dust.push([b.x + side * b.w * (.42 + k ** .5 * (.16 + i * .025)), b.y + b.h * .5 - i * 7 * S - k * 26 * S, (12 + i * 3.500) * S * Math.sin(Math.PI * k ** .6)]); } if (t < 640) cloud(c, dust, '#6f6660', '#a1968a', '#e6dccb');
    if (t < 1000) for (const p of b.bits) { const x = b.x + Math.cos(p.a) * (b.w * .4 + p.v * t * .62 * S), y = b.y + Math.sin(p.a) * (b.h * .4 + p.v * t * .75 * S) + p.g * t * t * S * .9, k = 1 - clamp((t - 720) / 280); shape(c, p.k.map((q, i) => { const a = i * 1.047 + p.s * t / 1000; return [x + Math.cos(a) * p.r * q * S * k, y + Math.sin(a) * p.r * q * S * k]; }), p.c, 4 * S); }
  },
  card: [[{opacity: 0, transform: 'scale(1.3) rotate(-5deg)', filter: 'brightness(5)', offset: 0}, {opacity: 1, transform: 'scale(1.14) rotate(-3deg)', filter: 'brightness(3)', offset: .1}, {transform: 'scale(.95) rotate(1deg)', filter: 'brightness(1.3)', offset: .42}, {transform: 'scale(1.02)', filter: 'none', offset: .7}, {opacity: 1, transform: 'none', filter: 'none'}], 260, 0], sound: ['slam', .5], shake: 9
};

// ── Nightveil
const smoke = {
  make(b) { b.puffs = Array.from({length: 20}, () => ({x: R(-.55, .55), y: R(-.55, .52), r: R(.17, .33), at: R(-290, -170), life: R(430, 640), vx: R(-.05, .05), vy: R(-.09, -.02)})); b.cuts = [[-.62, -150], [.5, -85], [-1.02, -15]].map(([a, at]) => ({a: a + R(-.12, .12), at, dx: R(-.12, .12), dy: R(-.12, .12)})); b.bats = Array.from({length: 5}, () => ({a: R(-2.7, -.4), v: R(.35, .7), s: R(9, 17), p: R(0, 6), at: R(-30, 90)})); },
  back(c, b, t) { const l = []; for (let i = 0; i < 8; i++) { const k = clamp((t + 120 - i * 30) / 1500); if (k <= 0 || k >= 1) continue; l.push([b.x + (i / 7 - .5) * b.w * 1.25 + Math.sin(k * 5 + i) * 9, b.y + b.h * .52 - k * 30 * b.s, (20 + i * 11 % 18) * b.s * Math.sin(Math.PI * k ** .7) * 1.3]); } cloud(c, l, '#1b1038', '#3d2785', '#7a59ea'); },
  front(c, b, t) {
    const l = [], z = Math.min(b.w, b.h * 1.1, 330); for (const p of b.puffs) { const q = (t - p.at) / p.life; if (q <= 0 || q >= 1) continue; l.push([b.x + p.x * b.w + p.vx * (t - p.at) + p.x * b.w * .3 * q, b.y + p.y * b.h + p.vy * (t - p.at), z * p.r * Math.min(1, q * 5) * (1 - clamp((q - .35) / .65) ** 1.6)]); } cloud(c, l, '#1b1038', '#35237a', '#8f6bff');
    for (const s of b.cuts) { const q = (t - s.at) / 210; if (q <= 0 || q >= 1) continue; const L = Math.hypot(b.w, b.h) * .72, from = q < .3 ? -1 : -1 + 2 * ((q - .3) / .7) ** 2, to = Math.min(1, -1 + q / .3 * 2), w = 17 * b.s * (1 - q * .75); c.save(); c.translate(b.x + s.dx * b.w, b.y + s.dy * b.h); c.rotate(s.a); for (const [m, col, o] of [[1.9, '#7a4dff', 7], [1, '#fff', 0]]) shape(c, [[from * L, 0], [(from + to) / 2 * L, -w * m], [to * L, 0], [(from + to) / 2 * L, w * m * .35]], col, o); c.restore(); }
    for (const v of b.bats) { const q = t - v.at; if (q <= 0 || q > 760) continue; const x = b.x + Math.cos(v.a) * (b.w * .3 + v.v * q), y = b.y + Math.sin(v.a) * (b.h * .3 + v.v * q) - q * .06, f = Math.sin(q / 34 + v.p) * .8, k = v.s * b.s * (1 - clamp((q - 480) / 280)); shape(c, [[0, -.35], [.3, -.7], [.45, -.2], [1.2, -.9 * f - .3], [2.3, -.6 * f], [1.7, .25 - .3 * f], [1.1, .2], [.6, .55], [0, .75], [-.6, .55], [-1.1, .2], [-1.7, .25 - .3 * f], [-2.3, -.6 * f], [-1.2, -.9 * f - .3], [-.45, -.2], [-.3, -.7]].map(p => [x + p[0] * k, y + p[1] * k]), '#6a48dc', 5 * b.s); }
  },
  card: [[{clipPath: 'polygon(-20% 72%,120% 26%,120% 26%,-20% 72%)', filter: 'brightness(4)', offset: 0}, {clipPath: 'polygon(-20% 62%,120% 10%,120% 40%,-20% 86%)', filter: 'brightness(2)', offset: .35}, {clipPath: 'polygon(-20% -60%,120% -90%,120% 150%,-20% 190%)', filter: 'none'}], 230, -20], sound: ['cut', .8], first: ['smoke', .7]
};

// ── Oathless
const wolf = {
  make(b, W) { b.way = b.x > W / 2 + 12 ? -1 : 1; b.bits = Array.from({length: 13}, () => ({a: R(0, 6.283), v: R(.3, 1), l: R(16, 44), w: R(5, 11)})); },
  back() {},
  head(c, b, x, open, alpha) { const z = Math.min(b.w * 1.85, b.h * 2.1) / 420; c.save(); c.globalAlpha = alpha; c.translate(b.x + b.way * x, b.y); c.scale(b.way * z, z); c.translate(-272, -218); for (const [i, a] of [[JAW, open * .8], [SKULL, -open]]) { c.save(); c.translate(136, 218); c.rotate(a); if (i?.complete && i.width) c.drawImage(i, -136, -218, i.width / 2, i.height / 2); c.restore(); } c.restore(); },
  front(c, b, t) {
    const far = -b.w * 2.1, reach = q => far * (1 - clamp(q)) ** 2.2;
    if (t < -290 || t > 760) return;
    if (t < 150) { const q = (t + 290) / 215, open = t < -75 ? .2 + .42 * clamp(q * 1.5) : t < 0 ? .62 * (1 - ((t + 75) / 75) ** 2) : -.035 * Math.exp(-t / 40); if (t < 0) { this.head(c, b, reach(q - .26), open, .22); this.head(c, b, reach(q - .13), open, .42); } this.head(c, b, reach(q), open, 1); }
    else if (t < 400) { const k = (t - 150) / 250; this.head(c, b, far * k ** 2, .1 + k * .3, 1 - k ** 2); }
    if (t >= 0 && t < 120) star(c, b.x, b.y, Math.min(b.w, b.h, 290) * (.45 + t / 260), 10, t < 45 ? '#fff' : '#ff3b50', b.way * .3);
    if (t >= 0 && t < 620) for (const p of b.bits) { const k = t / 620, d = (1 - (1 - k) ** 2.4) * p.v, x = b.x + Math.cos(p.a) * b.w * (.42 + d * .5), y = b.y + Math.sin(p.a) * b.h * (.42 + d * .3), l = p.l * b.s * (1 - k), n = p.w * b.s * (1 - k), X = Math.cos(p.a), Y = Math.sin(p.a); shape(c, [[x - X * l, y - Y * l], [x - Y * n, y + X * n], [x + X * l * .7, y + Y * l * .7], [x + Y * n, y - X * n]], '#d3122a', 4 * b.s); }
  },
  card: [[{opacity: 0, transform: 'scale(.72,.86)', filter: 'brightness(4)', offset: 0}, {opacity: 1, transform: 'scale(.9,1.04)', offset: .12}, {transform: 'scale(1.07,.93)', filter: 'none', offset: .4}, {transform: 'scale(.98,1.02)', offset: .7}, {opacity: 1, transform: 'none', filter: 'none'}], 270, 0], sound: ['snapjaw', 1], first: ['growl', .8], shake: 5
};

const HOW = {talus: comet, nightveil: smoke, oathless: wolf};
// Plays it on a screen that has just been drawn. Gives back how long, in ms, no card can be taken by a key that was already on its way
export function enter(screen, hero, play) {
  const how = HOW[hero], dim = screen.querySelector('.dim'), list = dim && !dim.classList.contains('big') ? [...dim.querySelectorAll('.card,.got>div')] : []; load(hero); if (!how || !list.length || still()) return 260;
  const W = dim.clientWidth, H = dim.clientHeight, s = Math.min(1, W / 900 + .25), step = Math.min(NEXT, 260 / list.length), T0 = performance.now();
  const boxes = list.map((el, i) => { let x = 0, y = 0; for (let e = el; e && e !== dim; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } const b = {el, w: el.offsetWidth, h: el.offsetHeight, x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2, s, at: FIRST + i * step}; how.make(b, W); el.style.animationDelay = ''; const [k, d, off] = how.card; el.animate(k, {duration: d, delay: b.at + off, fill: 'backwards', easing: 'linear'}); return b; }).filter(b => b.y - b.h / 2 < H + 80);
  const px = Math.min(devicePixelRatio || 1, 1.5), sheet = (w, h, css) => { const c = document.createElement('canvas'); c.className = 'enter'; c.ariaHidden = 'true'; c.width = w * px; c.height = h * px; c.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;pointer-events:none;${css}`; return c; };
  const row = dim.querySelector('.cards,.got'), tall = Math.min(dim.scrollHeight, 2600), back = sheet(W, tall, ''), front = sheet(W, H, 'z-index:7'), cb = back.getContext('2d'), cf = front.getContext('2d'); dim.prepend(back); row.style.position = 'relative'; screen.append(front);
  if (how.first) play(...how.first); let hit = 0; const last = boxes[boxes.length - 1].at;
  const frame = now => {
    if (!front.isConnected) return; const t = now - T0, up = dim.scrollTop; cf.setTransform(px, 0, 0, px, 0, 0); cf.clearRect(0, 0, W, H); cf.translate(0, -up); cb.setTransform(px, 0, 0, px, 0, 0); cb.clearRect(0, 0, W, tall);
    for (const b of boxes) how.back(cb, b, t - b.at); for (const b of boxes) how.front(cf, b, t - b.at, W, H);
    while (hit < boxes.length && t >= boxes[hit].at - 10) { play(how.sound[0], how.sound[1], 1 + hit * .07); hit++; const g = how.shake * s; if (g) row.animate([[0, 0], [-.6, 1], [.7, -.6], [-.3, .4], [0, 0]].map(p => ({translate: `${p[0] * g}px ${p[1] * g}px`})), {duration: 190}); }
    if (t < last + 1500) requestAnimationFrame(frame); else front.remove();
  }; requestAnimationFrame(frame); return last + 40;
}
