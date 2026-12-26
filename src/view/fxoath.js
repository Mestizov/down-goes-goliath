import {SHAPE as K, PAL} from './gl.js';
import {LENS} from './stage.js';
import {giantBody} from './anime.js';
import {stroke as ownStroke, rim as ownRim, pick} from './looks.js';
// Oathless's effects, made the way fxnight.js makes Nightveil's. Three colours, one for each power: a Cut is white steel, what the sword Devours and
// lets out again is dark red around white teeth, and Rush is ghost blue, wolves and fires with it. The red is deeper than the pink that means danger, and never
// lies on the ground as a plain ring, so the two cannot be taken for each other.
const TAU = Math.PI * 2, R = Math.random, rr = (a, b) => a + R() * (b - a), WHITE = [1, 1, 1], PALE = [.92, .95, 1], BLUE = [.5, .77, 1], RED = [1, .3, .36], H = 30;
// one straight stroke: thin, white, there at once and gone
const stroke = (fx, x, y, z, a, L, o = {}) => { fx.p('spark', x, y, {z, rot: a, size: L * .3, stretch: 4, life: o.life || .13, c: o.c || PALE, a: 0}); fx.p('spark', x, y, {z, rot: a, size: L * .16, stretch: 6, life: (o.life || .13) * 1.5, c: WHITE, a: o.solid ?? .3}); };
// a ring of fangs round a place, k: 0 wide open, 1 shut
// lv: the level of what bites. The fangs grow with it, and from 4 on there is a second row inside the first
const teeth = (r, x, y, q, k, size, c = WHITE, a = 1, lv = 1) => { size *= .84 + .08 * lv; if (lv >= 4) teeth(r, x, y, q * .74, k, size * .5, [c[0] * .9, c[1] * .86, c[2] * .95], a); const n = Math.max(8, Math.round(q / 13)); for (let i = 0; i < n; i++) { const u = i / n * TAU + .2, d = q * (1 - .52 * k); r.spr('fang', x + Math.cos(u) * d, y + Math.sin(u) * d, 5, size * (i % 2 ? .8 : 1.1), u + Math.PI / 2, c, a, 1, 0, 1); } };
// two jaws that close, from above and below
const jaws = (fx, at, size, life = .3) => fx.props.push({t: 0, life, draw: (r, k) => { const o = k < .35 ? 1 - (k / .35) ** 2 : 0, q = k > .7 ? 1 - (k - .7) / .3 : 1, h = size * (.2 + .42 * o); if (q > .05) { r.spr('maw', at.x, at.y - 30 - h * .6, H + h * .5, size * q, 0, WHITE, 1, 1, k > .3 && k < .45 ? .7 : 0, 1); r.spr('maw', at.x, at.y - 30 + h * .6, H - h * .5, size * q, Math.PI, WHITE, 1, 1, k > .3 && k < .45 ? .7 : 0, 1); } }});

const lvOf = e => e.ult ? 6 : e.rk || 1;
export function oathEvent(fx, e, w) {
  const S = fx.sound, c = e.ang !== undefined ? Math.cos(e.ang) : 1, s = e.ang !== undefined ? Math.sin(e.ang) : 0;
  switch (e.k) {
    // Cut
    case 'arc': { const p = e.shade ? PAL.haste : PAL.blade, a = e.back ? -1 : 1; fx.s('air', K.cut, e.x, e.y, H, e.r * 1.04, e.r * 1.04 * a, {life: .27, rot: e.ang, p0: Math.min(3.14, e.arc / 2), p2: e.big ? 1 : 0, pal: p, key: !e.shade, minor: e.shade}); for (let i = 0; i < 3; i++) { const q = e.ang + (i / 2 - .5) * e.arc * .8; fx.p('spark', e.x + Math.cos(q) * e.r * .8, e.y + Math.sin(q) * e.r * .8, {z: H, vx: Math.cos(q) * 240, vy: Math.sin(q) * 240, rot: q + a * 1.35, size: rr(28, 48), life: rr(.12, .2), drag: 4, c: e.shade ? BLUE : PALE, a: 0}); } S.push(['katana', e.shade ? .5 : e.big ? 1.1 : .85]); return true; }
    case 'stroke': { const x = e.x + c * e.len / 2, y = e.y + s * e.len / 2; fx.s('air', K.punch, x, y, H, e.len / 2, e.w * .7, {life: .22, rot: e.ang, pal: e.shade ? PAL.haste : PAL.blade, key: !e.shade}); stroke(fx, x, y, H, e.ang, e.len); S.push(['katana', .9]); return true; }
    case 'loose': fx.p('spark', e.x + c * 30, e.y + s * 30, {z: H, rot: e.ang + 1.57, size: 90, life: .12, c: PALE, a: 0}); S.push(['katana', .8]); return true;
    case 'iai': { const a = e.ang + rr(-.5, .5), L = (e.big ? 330 : 230) + e.f * 3; stroke(fx, e.x, e.y, 24, a, L, {c: e.shade ? BLUE : PALE, life: .2, solid: 1}); fx.s('air', K.spark, e.x, e.y, 24, 46, 46, {life: .16, pal: PAL.blade, p0: 6, rot: a, minor: true}); if (e.r) fx.s('air', K.cut, e.x, e.y, 24, e.r * 1.05, e.r * 1.05, {life: .28, rot: R() * TAU, p0: 3.14, pal: PAL.blade}); fx.sparks(e.x, e.y, 24, 4, 460, PALE, a, .5); if (!e.shade) fx.shake(.04, c * 4, s * 4); S.push(['iai', e.shade ? .5 : 1]); return true; }
    case 'slit': stroke(fx, e.x, e.y, 22, e.ang, 74 + e.f * 2, {life: .12}); if (e.r) fx.s('air', K.cut, e.x, e.y, 22, e.r, e.r, {life: .2, rot: e.ang, p0: 3.14, pal: PAL.blade, minor: true}); S.push(['slit', .7]); return true;
    case 'finish': stroke(fx, e.x, e.y, 26, (e.ang ?? R() * 3) + 1.1, 104, {life: .16, solid: 1}); fx.p('glint', e.x, e.y, {z: 30, size: 34, life: .16, rot: R(), a: 0}); S.push(['finish', .6]); return true;
    case 'dashed': { const x = e.x + c * e.len / 2, y = e.y + s * e.len / 2; fx.s('air', K.punch, x, y, 24, e.len / 2, e.w * .6, {life: .26, rot: e.ang, pal: PAL.haste, key: !e.shade}); if (!e.shade) S.push(['dash', 1]); return true; }
    case 'sheathed': { const x = e.x + c * e.len / 2, y = e.y + s * e.len / 2; for (const q of [-.35, 0, .35]) stroke(fx, x - s * e.w * q, y + c * e.w * q, 24, e.ang + q * .12, e.len * (q ? .8 : 1.1), {life: .2, solid: q ? 0 : 1}); fx.s('air', K.punch, x, y, 24, e.len / 2, e.w * .7, {life: .24, rot: e.ang, pal: PAL.blade, key: !e.shade}); if (!e.shade) { fx.shake(.05, c * 3, s * 3); S.push(['iai', 1]); } return true; }
    // Devour
    case 'devour': jaws(fx, w.p, 124); fx.s('air', K.swirl, e.x, e.y - 30, 20, 86, 86, {life: .3, pal: PAL.maw, key: true}); fx.shake(.1); S.push(['devour', 1]); return true;
    case 'hungry': fx.p('fang', e.x - 9, e.y, {z: 92, vz: 26, size: 15, life: .5}); fx.p('fang', e.x + 9, e.y, {z: 92, vz: 26, size: 15, life: .5}); S.push(['growl', .5]); return true;
    case 'letout': { const L = e.len, x = e.x + c * L / 2, y = e.y + s * L / 2; fx.s('air', K.punch, x, y, H, L / 2 * 1.06, e.w * .86, {life: .4, rot: e.ang, pal: PAL.maw, key: true}); fx.s('air', K.cut, e.x + c * L * .3, e.y + s * L * .3, H, L * .72, e.w * .8, {life: .34, rot: e.ang, p0: 1.5, p2: 1, pal: PAL.maw, key: true}); if (fx.r.giants) giantBody(fx, e.x - c * 26, e.y - s * 26 - 30, e.ang, 'cut', 1.5, {dye: [3, .75, .7], line: [1, .42, .4], hold: .26}); else fx.p('wolf0', e.x + c * 40, e.y + s * 40, {z: H + 4, vx: c * L * 3.6, vy: s * L * 3.6, drag: 2, rot: e.ang, size: e.w * 1.9, life: .3, end: 1.15, c: [1, .5, .55], a: .85}); stroke(fx, x, y, H, e.ang, L * 1.15, {life: .22, solid: 1}); if (!e.again) fx.shake(.16, c * 7, s * 7); S.push(['letout', e.again ? .7 : 1]); return true; }
    // Clean Plate has no fangs: a pair of chopsticks takes each foe it eats off the street
    // Open Jaws: a row of mouths faces outward, one for every side. Come Closer: its own mark snaps shut round those it pulled in
    case 'bite': if (e.src === 'openjaws') { const n = 5 + lvOf(e); fx.props.push({t: 0, life: .4, draw: (r, k) => { const o = k < .4 ? 1 - (k / .4) ** 2 : 0, q = k > .75 ? (1 - k) * 4 : 1, z = 58 * q; for (let i = 0; i < n; i++) { const u = i / n * TAU + .3, d = e.r * (.45 + .4 * Math.min(1, k * 4)), x = e.x + Math.cos(u) * d, y = e.y + Math.sin(u) * d, h = 9 + 20 * o; r.spr('maw', x, y, 24 + h, z, 0, WHITE, 1, 1, 0, 1); r.spr('maw', x, y, 24 - h, z, Math.PI, WHITE, 1, 1, 0, 1); } }}); ownRim(fx, 'openjaws', lvOf(e), e.x, e.y, e.r, PAL.maw, {life: .36, key: true}); S.push(['snapjaw', 1]); return true; }
      if (e.src === 'comecloser') { ownRim(fx, 'comecloser', lvOf(e), e.x, e.y, e.r, PAL.maw, {life: .34, key: true}); S.push(['snapjaw', .9]); return true; }
      if (e.src === 'cleanplate') { ownRim(fx, 'cleanplate', lvOf(e), e.x, e.y, e.r * 1.6, PAL.maw, {life: .4, key: true}); S.push(['snapjaw', .8]); return true; } fx.props.push({t: 0, life: .32, draw: (r, k) => teeth(r, e.x, e.y, e.r, Math.min(1, k * 2.6) ** 2, 30, WHITE, k > .75 ? (1 - k) * 4 : 1)}); fx.s('ground', K.slam, e.x, e.y, 0, e.r, e.r, {life: .32, pal: PAL.maw, key: true}); S.push(['snapjaw', 1]); return true;
    case 'heavy': { const q = 1 + .12 * e.n; fx.s('air', K.cut, e.x, e.y, H, e.r * 1.08, e.r * 1.08, {life: .36, rot: e.ang, p0: Math.min(3.1, e.arc / 2), p2: 1, pal: PAL.maw, key: true}); fx.s('ground', K.slam, e.x + c * e.r * .45, e.y + s * e.r * .45, 0, e.r * .6 * q, e.r * .6 * q, {life: .36, pal: PAL.maw}); fx.rocks(e.x + c * e.r * .5, e.y + s * e.r * .5, 3 + e.n, e.r * .5, .9); fx.shake(.1 + .05 * e.n, c * 5, s * 5); S.push(['heavy', Math.min(1.3, .8 + .15 * e.n)]); return true; }
    case 'beckon': fx.s('ground', K.swirl, e.x, e.y, 0, e.r, e.r, {life: .42, pal: PAL.maw, key: true}); fx.s('ground', K.seismic, e.x, e.y, 0, e.r * .6, e.r * .6, {life: .3, pal: PAL.blade, p0: 1, minor: true}); S.push(['howl', 1]); return true;
    case 'jawsopen': fx.props.push({t: 0, life: e.t, draw: (r, k) => teeth(r, e.x, e.y, e.r, 1 - k, 26, WHITE, k, lvOf(e))}); S.push(['growl', .8]); return true;
    case 'snapshut': fx.props.push({t: 0, life: .26, draw: (r, k) => teeth(r, e.x, e.y, e.r, Math.sin(Math.min(1, k * 1.5) * Math.PI), 30, WHITE, 1, lvOf(e))}); fx.s('ground', K.slam, e.x, e.y, 0, e.r * .8, e.r * .8, {life: .24, pal: PAL.maw, minor: true}); S.push(['snapjaw', .6]); return true;
    // Rush
    case 'rush': if (e.on) { fx.s('ground', K.slam, e.x, e.y, 0, 92, 92, {life: .3, pal: PAL.haste, key: true}); fx.sparks(e.x, e.y, 26, 8, 460, BLUE); S.push(['rush', 1]); } return true;
    case 'howl': fx.s('ground', K.slam, e.x, e.y, 0, 56, 56, {life: .22, pal: PAL.haste, minor: true}); S.push(['howl', Math.min(.8, .3 + e.n * .08)]); return true;
    case 'snap': fx.s('air', K.spark, e.x, e.y, 22, e.big ? 50 : 26, e.big ? 50 : 26, {life: .15, pal: PAL.haste, rot: R() * 6, p0: 6, minor: true}); for (const q of [-1, 1]) fx.p('fang', e.x, e.y + q * 6, {z: 22 - q * 14, vz: q * 90, rot: q < 0 ? 0 : Math.PI, size: e.big ? 26 : 15, life: .13, end: .8}); if (e.big) fx.s('ground', K.slam, e.x, e.y, 0, e.r, e.r, {life: .26, pal: PAL.haste, minor: true}); S.push(['snapjaw', e.big ? .7 : .4]); return true;
    // an Afterimage sets out: a row of held poses along its line, each a drawing of a film, that snap into the Cut one after the other. e: ang, len, w, t (until it Cuts)
    case 'image': if (e.len) { const n = Math.max(3, Math.min(7, Math.round(e.len / 46))), T = e.t || .5; for (let i = 0; i < n; i++) { const d = e.len * (i + .5) / n, wait = i * .03; fx.images.push({x: e.x + c * d, y: e.y + s * d, ang: e.ang, wait, late: Math.max(.05, T - wait - .05 + i * .02), life: T - wait + .22}); } if (fx.images.length > 42) fx.images.splice(0, fx.images.length - 42); fx.s('air', K.smear, e.x + c * e.len / 2, e.y + s * e.len / 2, 16, e.len * .55, (e.w || 60) * .4, {life: .3, rot: e.ang, pal: PAL.haste, minor: true}); S.push(['shade', .7]); return true; }
    case 'path': { const P = e.pts || [], lv = lvOf(e), n = P.length, xy = q => Array.isArray(q) ? q : [q.x, q.y]; for (let i = 0; i + 1 < n; i++) { const [x0, y0] = xy(P[i]), [x1, y1] = xy(P[i + 1]), a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); fx.after(i / n * .22, () => { ownStroke(fx, 'whereyouwere', lv, (x0 + x1) / 2, (y0 + y1) / 2, 6, a, L * 1.15, Math.min(60, (e.w || 40) * (.5 + .07 * lv)), PAL.haste, {life: .6}); if (lv >= 4 && i % 2) ownStroke(fx, 'whereyouwere', lv, (x0 + x1) / 2, (y0 + y1) / 2, 5, a, L * 1.15, 26, PAL.ink, {life: .5}); }); } return true; }
    case 'eaten': pick(fx, e); return true;
    case 'echo': { const a = e.ang + rr(-1, 1), x = e.x + Math.cos(a) * 46, y = e.y + Math.sin(a) * 46; fx.images.push({x, y, ang: a}); if (fx.images.length > 8) fx.images.shift(); fx.s('ground', K.swirl, x, y, 0, 50, 50, {life: .3, pal: PAL.haste, minor: true}); S.push(['shade', .5]); return true; }
    case 'flare': fx.s('air', K.blast, e.x, e.y, 18, e.r, e.r, {life: .34, pal: PAL.haste, minor: true}); S.push(['fire', .7]); return true;
    case 'block': return true;          // the jaws are what it looks like
  }
  return false;
}

export function oathFloor(r, w, t) {
  const p = w.p; if (!p.dead) r.fx(K.light, p.x, p.y, 0, 112, 112, 0, 0, 0, 0, 0, w.rushing() ? PAL.haste : PAL.blade, w.rushing() ? .62 : .42, 0);
  for (const z of w.zones) {
    if (!r.vis(z)) continue; const k = z.t / z.life;
    if (z.kind === 'fire') { if (z.ult) r.fx(K.light, z.x, z.y, 0, z.r * 1.4, z.r * 1.4, 0, 0, 0, 0, 0, PAL.tremor, .3, 0); r.fx(K.embers, z.x, z.y, 0, z.r * 1.05, z.r * 1.05, 0, k, z.id * 1.7, 0, 0, z.cold ? PAL.launch : PAL.haste, z.hot ? 1 : .8, 0); }
    else if (z.kind === 'jaws') { const u = Math.min(1, z.t * 5) * Math.min(1, (1 - k) * 8 + (z.ult ? 1 : 0)); if (z.ult) r.fx(K.light, z.x, z.y, 0, z.r * 1.4, z.r * 1.4, 0, 0, 0, 0, 0, PAL.tremor, .5, 0); r.fx(K.ground, z.x, z.y, 0, z.r * u, z.r * u, 0, 0, z.id, 0, 0, PAL.maw, .8, 0); }
  }
}
export function oathFlying(r, w, t) {
  const p = w.p;
  for (const z of w.zones) if (r.vis(z)) { if (z.kind === 'jaws') teeth(r, z.x, z.y, z.r * Math.min(1, z.t * 5), .06 + .05 * Math.sin(t * 3 + z.id), 26, WHITE, 1, z.ult ? 6 : w.rank('wolftrap')); else if (z.kind === 'fire') for (let i = 0; i < 2; i++) r.fx(K.aura, z.x + Math.cos(z.id + i * 2.9) * z.r * .4, z.y + Math.sin(z.id * 1.7 + i * 2.9) * z.r * .4, z.r * .4, z.r * .34, z.r * (z.hot ? .62 : .46) * Math.min(1, (1 - z.t / z.life) * 4), 0, 0, z.id * 1.3 + i, 0, 0, z.cold ? PAL.launch : PAL.haste, .9, 0); }
  for (const s of w.shots) if (s.kind === 'crescent' && r.vis(s)) { const a = Math.atan2(s.vy, s.vx), q = s.r * 1.5, rk = w.rank(s.src); if (rk >= 2) r.fx(K.smear, s.x - Math.cos(a) * q * .9, s.y - Math.sin(a) * q * .9, 20, q * (.6 + .16 * rk), s.r * .7, a, .16, s.id, 0, 0, s.shade ? PAL.haste : PAL.blade, 1, 0); r.fx(K.cut, s.x - Math.cos(a) * q * .6, s.y - Math.sin(a) * q * .6, 26, q, q, a, .24 + (Math.floor(t * 20) % 2) * .03, s.id, 1.05, 0, s.shade ? PAL.haste : PAL.blade, 1, 1); }
  for (const s of w.wolves) if (r.vis(s)) { const q = (s.big ? 96 : 52) * Math.min(1, s.t * 8 + .3) * (1 + (LENS.small - 1) * .35); r.shadow(s.x, s.y + 4, q * .3, .5); r.fx(K.light, s.x, s.y, 0, q * .8, q * .8, 0, 0, 0, 0, 0, PAL.haste, .5, 0); r.spr('wolf' + (Math.floor(s.t * 9 + s.id) & 1), s.x, s.y, 18, q, s.a, WHITE, .92, 1, 0, 1); }
  if (p.dead) return;
  // the sword is holding something: it burns round them until the next Cut. Fangs circle while it is ready to eat
  if (w.eaten > 0) { const q = 1 + .22 * (w.eaten - 1); r.fx(K.aura, p.x, p.y + 3, 46, 40 * q, 62 * q, 0, 0, 1.7, 0, 0, PAL.maw, .32, 0); r.fx(K.light, p.x, p.y, 0, 100 * q, 100 * q, 0, 0, 0, 0, 0, PAL.maw, .7, 0); }
  for (let i = 0; i < p.guards; i++) { const a = t * 1.6 + i / p.guards * TAU, back = Math.sin(a) < 0 ? .7 : 1; for (const q of [-1, 1]) r.spr('fang', p.x + Math.cos(a) * 46 + q * 6, p.y - 20 + Math.sin(a) * 40, 44, 15, 0, [back, back, back], 1, 1, 0, 1); }
}
