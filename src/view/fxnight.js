import {SHAPE as K, PAL} from './gl.js';
import {LENS} from './stage.js';
// Nightveil's effects: what fx.js does for Talus's fists, done for knives, shadows and marks. The rules are the same (the brightest moment first, things
// come apart instead of fading) with one more: steel is white and lilac, a Shadow is plum, and yellow is only ever a Mark, or what sets one off.
const TAU = Math.PI * 2, R = Math.random, rr = (a, b) => a + R() * (b - a), LILAC = [.78, .62, 1], PALE = [.95, .92, 1], GOLD = [1, .9, .38], PLUM = [.46, .36, .72], H = 30;
const scraps = (fx, x, y, n, v, z = 40) => { for (let i = 0; i < n; i++) { const a = R() * TAU; fx.p('scrap', x + Math.cos(a) * 12, y + Math.sin(a) * 8, {z: rr(8, z * 2), vx: Math.cos(a) * rr(20, v), vy: Math.sin(a) * rr(16, v * .8), vz: rr(30, 150), g: 60, drag: 2, rot: R() * 6, vr: rr(-7, 7), size: rr(12, 26), life: rr(.35, .75)}); } };
const smoke = (fx, x, y, n, r, size) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + R() * .6, d = r * rr(.6, 1), z = rr(.8, 1.3) * size; fx.s('air', K.cloud, x + Math.cos(a) * d, y + Math.sin(a) * d, z * .4, z, z, {life: rr(.4, .7), t0: .12, pal: PAL.smoke, minor: true, alpha: .8, grow: .6}); } };

export function nightEvent(fx, e, w) {
  const S = fx.sound, c = e.ang !== undefined ? Math.cos(e.ang) : 1, s = e.ang !== undefined ? Math.sin(e.ang) : 0;
  switch (e.k) {
    // Knives
    case 'flick': fx.p('spark', e.x + c * 26, e.y + s * 26, {z: H, vx: c * 260, vy: s * 260, rot: e.ang, size: 34, life: .1, c: PALE, a: 0}); S.push(['knife', .7]); return true;
    case 'tick': { const q = e.big ? 34 : e.keen ? 30 : 15; fx.s('air', K.spark, e.x, e.y, 22, q, q, {life: e.keen ? .2 : .14, pal: e.shade ? PAL.shade : PAL.steel, rot: R() * 6, p0: e.keen ? 7 : 5, minor: true}); fx.p('spark', e.x, e.y, {z: 22, rot: e.ang + 1.2, size: e.keen ? 74 : 38, life: .11, c: e.keen ? PALE : LILAC, a: 0}); if (e.keen) { fx.sparks(e.x, e.y, 22, 3, 380, PALE, e.ang, 1.1); S.push(['keen', .8]); } else S.push(['tick', .5]); return true; }
    case 'cross': for (const q of [-.75, .75]) fx.p('spark', e.x, e.y, {z: 24, rot: q, size: 92, life: .16, c: q < 0 ? PALE : [.62, .46, 1], a: 0, stretch: 1.1}); return true;
    case 'nick': fx.p('spark', e.x, e.y, {z: 24, rot: e.ang, size: 66, life: .12, c: PALE, a: 0}); fx.sparks(e.x, e.y, 24, 2, 300, LILAC, e.ang, .8); S.push(['tick', .4]); return true;
    // Slashes
    case 'cut': { const p = e.shade ? PAL.shade : PAL.slash, z = e.shade ? 24 : H, a = e.back ? -1 : 1; fx.s('air', K.cut, e.x, e.y, z, e.r * 1.04, e.r * 1.04 * a, {life: e.shade ? .3 : .27, rot: e.ang, p0: Math.min(3.1, e.arc / 2), p2: e.big ? 1 : 0, pal: p, key: !e.shade, minor: e.shade}); if (!e.shade) { for (let i = 0; i < 4; i++) { const q = e.ang + (i / 3 - .5) * e.arc * .8; fx.p('spark', e.x + Math.cos(q) * e.r * .8, e.y + Math.sin(q) * e.r * .8, {z, vx: Math.cos(q) * 260, vy: Math.sin(q) * 260, rot: q + a * 1.35, size: rr(30, 52), life: rr(.12, .22), drag: 4, c: i % 2 ? PALE : LILAC, a: 0}); } fx.shake(.03, c * 3, s * 3); } S.push(['cut', e.shade ? .45 : e.big ? 1.1 : .85]); return true; }
    case 'halo': for (const q of [0, 1]) fx.s('air', K.cut, e.x, e.y, H, e.r * (1 - q * .24), e.r * (1 - q * .24), {life: .34 + q * .06, rot: R() * TAU, p0: 3.14, p2: 1 - q, pal: PAL.slash, key: !q}); fx.sparks(e.x, e.y, H, 8, 520, LILAC); fx.shake(.06); S.push(['cut', 1]); return true;
    case 'dash': { const L = e.len, x = e.x + c * L / 2, y = e.y + s * L / 2; if (e.shade) { fx.s('air', K.punch, x, y, 22, L / 2, e.w * .55, {life: .24, rot: e.ang, pal: PAL.shade, minor: true}); S.push(['cut', .4]); return true; } fx.s('air', K.punch, x, y, 24, L / 2, e.w * .75, {life: .3, rot: e.ang, pal: PAL.slash, key: true}); for (const q of [-.5, 0, .5]) fx.p('spark', x - s * e.w * q * .7, y + c * e.w * q * .7, {z: 20 + R() * 18, rot: e.ang, size: L * rr(.7, 1), life: rr(.14, .24), c: q ? LILAC : PALE, a: 0, stretch: 1}); smoke(fx, e.x, e.y, 4, 20, 24); scraps(fx, e.x, e.y, 5, 90); fx.shake(.05, c * 5, s * 5); S.push(['dash', 1]); return true; }
    // Shadows
    case 'shade': smoke(fx, e.x, e.y, 3, 18, 22); scraps(fx, e.x, e.y, 3, 60); fx.p('eyes', e.x, e.y, {z: 74, size: 46, life: .3, end: 1.3}); S.push(['shade', .6]); return true;
    case 'shadego': scraps(fx, e.x, e.y, 7, 110, 46); smoke(fx, e.x, e.y, 2, 16, 20); S.push(['shadego', .4]); return true;
    // Marks and what they pay
    case 'mark': fx.p('eyemark', e.x, e.y, {z: 26 + e.r, size: 30 * LENS.small, life: .22, end: 1.7, a: 0, c: GOLD}); S.push(['mark', .45]); return true;
    case 'doom': fx.props.push({t: 0, life: .55, draw: (r, k) => { const f = e.f, q = k < .3 ? 1 + 3 * (1 - k / .3) ** 2 : 1, z = (r.top ? r.top(f) : f.r * 2.5) + 8; r.spr('eyemark', f.x, f.y + 4, z * .75, 84 * q, 0, [1, 1, 1], 1, 1, k > .28 && k < .42 ? .8 : 0, 1); }}); fx.after(.16, () => { fx.s('ground', K.swirl, e.x, e.y, 0, 90, 90, {life: .35, pal: PAL.eye}); fx.s('air', K.spark, e.x, e.y, 24, 58, 58, {life: .2, pal: PAL.eye, p0: 8}); fx.shake(.05); S.push(['doom', 1]); }); return true;
    case 'markend': fx.p('dot', e.x, e.y, {z: 20 + e.r, vz: 50, size: 8, life: .3, c: GOLD, a: 0}); return true;
    case 'det': { const g = Math.max(0, e.gen || 0), q = e.r / 100, first = !g && !e.small; fx.s('ground', K.slam, e.x, e.y, 0, e.r * 1.08, e.r * 1.08, {life: first ? .38 : .28, pal: PAL.det, minor: !first}); if (first || R() < .5) fx.s('air', K.glass, e.x, e.y, 20, e.r * .95, e.r * .95, {life: .3, pal: PAL.det, minor: true}); if (first) { fx.s('ground', K.light, e.x, e.y, 0, e.r * 1.5, e.r * 1.5, {life: .24, pal: PAL.eye, alpha: .5, minor: true}); smoke(fx, e.x, e.y, 3, e.r * .6, 22 * Math.min(1.4, q)); } for (let i = 0; i < (first ? 5 : 2); i++) { const a = R() * TAU; fx.p('spark', e.x + Math.cos(a) * e.r * .4, e.y + Math.sin(a) * e.r * .4, {z: 24, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420, rot: a, size: rr(22, 46), life: rr(.12, .24), drag: 5, c: i % 2 ? GOLD : LILAC, a: 0}); } fx.shake(first ? .04 + .03 * Math.min(2, q) : .012); S.push(['det', first ? Math.min(1.2, .7 + q * .2) : .4]); return true; }
    // the Veil: the light goes out where you stood
    case 'veil': fx.s('ground', K.swirl, e.x, e.y, 0, 92, 92, {life: .5, pal: PAL.veil, key: true}); smoke(fx, e.x, e.y, 7, 36, 32); scraps(fx, e.x, e.y, 10, 220); fx.p('eyes', e.x, e.y, {z: 112, size: 60, life: .4, end: 1.5, c: [.8, 1.1, 1.5]}); S.push(['cloak', .7]); return true;
    case 'unveil': smoke(fx, e.x, e.y, 3, 22, 22); fx.p('eyes', e.x, e.y, {z: 112, size: 64, life: .3, end: 1.6}); S.push(['shadego', .6]); return true;
    case 'ambush': { const a = R() * TAU; for (const q of [-.45, .45]) fx.p('spark', e.x, e.y, {z: 26, rot: a + q, size: 104 + e.r, life: .17, c: q < 0 ? PALE : [.56, .78, 1], a: 0, stretch: 1.1}); fx.s('air', K.spark, e.x, e.y, 24, 34, 34, {life: .18, pal: PAL.veil, p0: 7, minor: true}); S.push(['keen', .5]); return true; }
    case 'strike': fx.p('spark', e.x, e.y, {z: 26, rot: e.ang, size: 130, life: .14, c: PALE, a: 0, stretch: 1.1}); fx.sparks(e.x, e.y, 24, 3, 340, [.56, .78, 1], e.ang, .7); S.push(['cut', .5]); return true;
    case 'kill': for (const q of e.big ? [0, .25] : [0]) fx.p('spark', e.x, e.y, {z: 28, rot: e.ang + 1.1 + q, size: e.big ? 240 : 170, life: .2, c: q ? LILAC : PALE, a: 0, stretch: 1.3}); fx.s('air', K.spark, e.x, e.y, 26, 40 + e.r, 40 + e.r, {life: .2, pal: PAL.slash, p0: 5, key: e.big}); fx.sparks(e.x, e.y, 26, 6, 460, PALE, e.ang, .8); fx.shake(e.big ? .12 : .05, c * 4, s * 4); if (e.big) fx.hold(.03); S.push(['cut', e.big ? 1.1 : .9]); return true;
    case 'fade': for (const q of [0, 1, 2]) fx.s('air', K.cut, e.x, e.y, 18 + q * 12, e.r * (1 - q * .2), e.r * (1 - q * .2) * (q % 2 ? -1 : 1), {life: .26 + q * .05, rot: R() * TAU, p0: 1.7, pal: q ? PAL.veil : PAL.slash, key: !q}); smoke(fx, e.x, e.y, 5, e.r * .6, 26); fx.shake(.05); S.push(['cut', 1]); return true;
    case 'lightsout': fx.s('ground', K.slam, e.x, e.y, 0, e.r, e.r, {life: .35, pal: PAL.veil}); smoke(fx, e.x, e.y, 6, e.r * .7, 40); S.push(['blackout', .45]); return true;
    // gear
    case 'can': fx.props.push({spr: 'can', x: e.x2, y: e.y2, x0: e.x, y0: e.y, arc: 120, t: 0, life: e.t, size: 26 * LENS.small, stay: 0, side: 0}); S.push(['knife', .8]); return true;
    case 'smoke': smoke(fx, e.x, e.y, 9, e.r * .72, 44); fx.s('ground', K.slam, e.x, e.y, 0, e.r, e.r, {life: .3, pal: PAL.smoke}); scraps(fx, e.x, e.y, 6, 160); S.push(['smoke', 1]); return true;
    case 'hook': { const L = e.len, p = w.p; fx.props.push({t: 0, life: .5, draw: (r, k) => { const o = k < .28 ? 1 - (1 - k / .28) ** 2 : k < .4 ? 1 : 1 - ((k - .4) / .6) ** 1.6, x = e.x + c * L * o, y = e.y + s * L * o; rope(r, p.x, p.y, x, y, H, 6, [.05, .04, .08]); rope(r, p.x, p.y, x, y, H + .5, 2.6, LILAC); r.spr('claw', x, y, H + 1, 74, e.ang + .45, [1.35, 1.3, 1.5], 1, 1, k > .26 && k < .34 ? .7 : 0, 1); }}); fx.s('air', K.punch, e.x + c * L / 2, e.y + s * L / 2, H - 6, L / 2, e.w * .6, {life: .24, rot: e.ang, pal: PAL.shade}); S.push(['hook', 1]); return true; }
    case 'blackout': fx.dark = 1; fx.s('ground', K.swirl, e.x, e.y, 0, e.r * .8, e.r * .8, {life: .4, pal: PAL.shade, key: true}); fx.s('ground', K.light, e.x, e.y, 0, e.r * .9, e.r * .9, {life: .5, pal: PAL.eye, alpha: .3}); fx.after(.16, () => { fx.s('ground', K.seismic, e.x, e.y, 0, e.r, e.r, {life: .6, pal: PAL.det, key: true}); fx.shake(.5); fx.hold(.09); fx.zoom += .03; }); fx.p('eyes', e.x, e.y, {z: 92, size: 150, life: .5, end: 1.6, c: [1.2, 1.2, 1]}); scraps(fx, e.x, e.y, 22, 420, 60); S.push(['blackout', 1.1]); return true;
    // the cloak
    case 'cloak': { const p = PAL.shade; fx.s('ground', K.slam, e.x, e.y, 0, e.r * 1.04, e.r * 1.04, {life: .36, pal: p, key: !e.shade}); fx.s('air', K.cut, e.x, e.y, 26, e.r * .8, e.r * .8, {life: .32, rot: R() * TAU, p0: 3.14, p2: 1, pal: e.shade ? p : PAL.slash, key: !e.shade}); smoke(fx, e.x, e.y, e.shade ? 3 : 7, e.r * .6, 28); scraps(fx, e.x, e.y, e.shade ? 4 : 12, 260); if (!e.shade) { fx.shake(.16); fx.hold(.035); } S.push(['cloak', e.shade ? .5 : 1]); return true; }
    case 'wrap': smoke(fx, e.x, e.y, 6, 30, 26); scraps(fx, e.x, e.y, 6, 70); S.push(['shade', .8]); return true;
    // what Talus shows with his fists, shown here with blades: a block, a last stand, a level
    case 'block': fx.s('air', K.spark, e.x, e.y, H, 64, 64, {life: .2, pal: PAL.steel, p0: 9, key: true}); for (let i = 0; i < 6; i++) { const a = R() * TAU; fx.p('plate', e.x, e.y, {z: H, vx: Math.cos(a) * 200, vy: Math.sin(a) * 150, vz: rr(80, 220), g: 850, rot: R() * 6, vr: rr(-12, 12), size: 15, life: .5}); } fx.shake(.16); fx.hold(.04); S.push(['block', 1]); return true;
  }
  return false;
}

// a line drawn tight from one place to another
const rope = (r, x0, y0, x1, y1, z, w, c) => { const l = Math.hypot(x1 - x0, y1 - y0); if (l > 4) r.spr('px', (x0 + x1) / 2, (y0 + y1) / 2, z, w, Math.atan2(y1 - y0, x1 - x0), c, 1, 1, 0, l / w); };

// ── things that stay up between events. r is the view that is drawing (see stage.js)
export function nightFloor(r, w, t) {
  const p = w.p; if (w.veiled && r.vis(w.veilAt)) r.fx(K.swirl, w.veilAt.x, w.veilAt.y, 0, 54, 54, 0, .3 + .08 * Math.sin(t * 9), 3, 0, 0, PAL.veil, .9, 0);          // where foes think you are
  if (!p.dead) r.fx(K.light, p.x, p.y, 0, 112, 112, 0, 0, 0, 0, 0, PAL.slash, .52, 0);
  for (const s of w.shades) if (r.vis(s)) r.fx(K.light, s.x, s.y, 0, 74, 74, 0, 0, 0, 0, 0, PAL.slash, .26, 0);
  for (const z of w.zones) {
    const k = z.t / z.life; if (z.kind === 'pyre' && r.vis(z)) r.fx(K.embers, z.x, z.y, 0, z.r * 1.05, z.r * 1.05, 0, k, z.id * 1.7, 0, 0, PAL.det, .9, 0);
    else if (z.kind === 'smoke' && (r.vis(z))) { if (z.ult) r.fx(K.light, z.x, z.y, 0, z.r * 1.35, z.r * 1.35, 0, 0, 0, 0, 0, PAL.tremor, .5 * Math.min(1, z.t * 4), 0); r.fx(K.cloud, z.x, z.y, 0, z.r * 1.12, z.r * 1.12, 0, k, z.id * 1.7, 0, 0, PAL.smoke, 1, 0); }
    else if (z.kind === 'dark' && r.vis(z)) { const q = Math.min(1, z.t * 5, (z.life - z.t) * 3); r.fx(K.light, z.x, z.y, 0, z.r * 1.35, z.r * 1.35, 0, 0, 0, 0, 0, PAL.night, .95 * q, 0); r.fx(K.cloud, z.x, z.y, 0, z.r * 1.1 * q, z.r * 1.1 * q, 0, .3, z.id * 1.7, 0, 0, PAL.night, 1, 0); r.fx(K.swirl, z.x, z.y, 0, z.r, z.r, 0, .25 + .1 * Math.sin(t * 2), z.id, 0, 0, PAL.veil, .5 * q, 0); }
    else if (z.kind === 'wire') { const c = Math.cos(z.ang), s = Math.sin(z.ang); const L = z.len * Math.min(1, z.t * 8), q = Math.min(1, (1 - k) * 6); rope(r, z.x, z.y, z.x + c * L, z.y + s * L, 8, 5 * q, [.05, .04, .08]); rope(r, z.x, z.y, z.x + c * L, z.y + s * L, 9, 2.4 * q, Math.floor(t * 6) % 3 ? LILAC : PALE); }
    else if (z.kind === 'moon' && r.vis(z)) r.shadow(z.x, z.y + 4, 26, .7);
  }
}
export function nightMarks(r, w, t) {          // the eyes above a foe: Marked. They open wider the more damage is waiting in them, and blink when the Mark is about to go
  let n = 0; for (const f of w.foes) { if (!(f.markT > 0) || f.dead || f.held || !r.vis(f) || ++n > 450) continue; const top = r.top ? r.top(f) : f.z + f.r * 2.5 + (f.boss ? 30 : 0), full = Math.min(1, f.markDmg / Math.max(1, f.maxHp * (f.boss ? .1 : .7))), soon = f.markT < 1.2 && Math.floor(t * 10) % 2; r.spr('eyemark', f.x, f.y + 3, top, (21 + 17 * full) * (f.boss ? 1.5 : 1) * (1 + (LENS.small - 1) * .6), 0, soon ? [.55, .5, .4] : [1, 1, 1], 1, 1, full > .85 && Math.floor(t * 12) % 2 ? .45 : 0, 1); }
}
export function nightFlying(r, w, t) {
  const p = w.p;
  for (const s of w.shots) if (s.kind === 'knife' && r.vis(s)) { const an = Math.atan2(s.vy, s.vx), c = Math.cos(an), q = Math.sin(an), L = (s.keen ? 62 : 36) * (1 + .13 * (w.rank(s.src) - 1)), n = w.rank(s.src) >= 4 ? 2 : 0; for (let i = 1; i <= n; i++) r.spr('bat', s.x - c * i * 17, s.y - q * i * 17, 23, (s.keen ? 46 : 33) * (1.1 - i * .14), t * 24 + s.id * 1.7 - i, PLUM, 1, 1, 0, 1); r.spr('spark', s.x - c * L * .55, s.y - q * L * .55, 24, L * 1.5, an, s.shade ? PLUM : s.keen ? PALE : [.5, .42, .74], s.keen ? .2 : 0, 1, 0, 1); r.spr('bat', s.x, s.y, 24, (s.keen ? 46 : 33) * 1.15, t * 24 + s.id * 1.7, s.shade ? [.8, .62, 1.35] : s.keen ? [1.9, 1.9, 2] : [1.35, 1.3, 1.5], 1, 1, s.keen ? .25 : 0, 1); }
    else if (s.kind === 'bat' && r.vis(s)) { r.shadow(s.x, s.y + 4, 11, .5); r.spr('bat', s.x, s.y, 34 + Math.sin(t * 9 + s.id) * 3, 54, Math.atan2(s.vy, s.vx) + Math.PI / 2, s.keen ? [1.9, 1.9, 2] : [1.35, 1.25, 1.6], 1, 1, 0, .5 + .5 * Math.abs(Math.sin(t * 17 + s.id))); }
  for (const z of w.zones) if (z.kind === 'moon' && r.vis(z)) { const q = z.r * 1.15; if (z.src && w.abilities.some(a => a.id === z.src && a.ult)) r.fx(K.light, z.x, z.y, 0, q * 1.7, q * 1.7, 0, 0, 0, 0, 0, PAL.tremor, .55, 0); r.fx(K.cut, z.x, z.y, 22, q * 1.12, q * 1.12, z.spin, .22, z.id, 2.7, 0, z.keen ? PAL.steel : PAL.slash, .8, 0); r.spr('batblade', z.x, z.y, 26, q * 2, z.spin, z.keen ? [1.7, 1.7, 1.8] : [1.2, 1.15, 1.3], 1, 1, 0, 1); }
    else if (z.kind === 'smoke' && r.vis(z)) r.fx(K.cloud, z.x, z.y + 10, 40, z.r * .95, z.r * .8, 0, z.t / z.life, z.id * 1.7 + 9, 0, 0, PAL.smoke, .5, 0);
  for (const ab of w.abilities) { const st = ab.st; if (ab.silent || !(st.on > 0)) continue;
    if (ab.id === 'bladehalo' && st.r) { if (ab.ult) r.fx(K.light, p.x, p.y, 0, st.r * 1.4, st.r * 1.4, 0, 0, 0, 0, 0, PAL.tremor, .4, 0); for (let i = 0; i < 3; i++) { const a = (st.a || 0) + i / 3 * TAU, x = p.x + Math.cos(a) * st.r * .8, y = p.y + Math.sin(a) * st.r * .8; r.spr('batblade', x, y, 24, 58, a + 1.57, [1.25, 1.2, 1.4], 1, 1, 0, 1); } r.fx(K.cut, p.x, p.y, 22, st.r, st.r, (st.a || 0) - .5, .2, 3, 3.1, 0, PAL.slash, .5 * Math.min(1, st.on * 3), 0); }
    if (st.home) for (const b of st.home) if (b.x !== undefined) { r.shadow(b.x, b.y + 4, 10, .4); r.spr('bat', b.x, b.y, 30, 46, (b.a || 0) + 1.57, [1.35, 1.25, 1.6], 1, 1, 0, .5 + .5 * Math.abs(Math.sin(t * 15 + b.x * .01))); }
  }
  if (p.guards > 0 && !p.dead) for (let i = 0; i < p.guards; i++) { const a = t * 1.8 + i / p.guards * TAU, back = Math.sin(a) < 0; r.spr('plate', p.x + Math.cos(a) * 44, p.y + Math.sin(a) * 44, 44, back ? 18 : 22, 0, back ? [.7, .7, .78] : [1, 1, 1], 1, 1, 0, 1); }
}
