import {SHAPE as K, PAL} from './gl.js';
// How an ability grows, drawn. Every event says which ability it comes from (`src`), how far along that is (`rk`, 1 to 5; `fk`, the side chosen at 3)
// and whether it is Unleashed (`ult`); see P.whose in src/sim/kit.js. Each step adds a drawing, never more light:
//   1  the blow itself, one clean shape          2  a smear: the brush stroke the blow came along          3  the side: a = two thin strokes, b = one broad one
//   4  lines that point at the blow, and the pose is held with copies of it behind (scene3d.js, echoes)          5  ink: the blow lands as a black star
//   Unleashed  something giant does the same thing: Talus's own arm, one of Nightveil's Shadows, Oathless's sword or the jaws in it. It stays where the blow is
// When two different powers go off in the same place at the same moment, they are drawn as one star in both colours (`clash`).
const TAU = Math.PI * 2, R = Math.random, rr = (a, b) => a + R() * (b - a), clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, unit = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ── giants. A giant is a held body or a part of one, put somewhere by a matrix (4 columns, x · up · y). at(t) says where it is now, how far it has come apart, or null
// A part's own -y points along `dir`, its tip at (x, up, y)
export const aim = (x, up, y, dir, s, stretch = 1, roll = 0) => { const Y = dir.map(v => -v), ref = Math.abs(Y[1]) > .9 ? [0, 0, 1] : [0, 1, 0]; let X = unit(cross(ref, Y)), Z = cross(X, Y); if (roll) { const c = Math.cos(roll), q = Math.sin(roll), A = X; X = A.map((v, i) => v * c + Z[i] * q); Z = Z.map((v, i) => v * c - A[i] * q); } return [X[0] * s, X[1] * s, X[2] * s, 0, Y[0] * s * stretch, Y[1] * s * stretch, Y[2] * s * stretch, 0, Z[0] * s, Z[1] * s, Z[2] * s, 0, x, up, y, 1]; };
// a whole body, leaned back from the camera so that its outline is seen and not only the top of its head
const stand = (x, up, y, yaw, s, lean = .62) => { const c = Math.cos(yaw) * s, q = Math.sin(yaw) * s, C = Math.cos(lean), S = Math.sin(lean); return [c, -q * S, -q * C, 0, 0, C * s, -S * s, 0, q, c * S, c * C, 0, x, up, y, 1]; };
const giant = (fx, g) => { if (!fx.r.giants) return false; if (fx.giants.length > 9) fx.giants.shift(); fx.giants.push({t: 0, ...g}); return true; };

// what a heavy thing does to the street: a print of it, blocks thrown up, ink
export function impact(fx, x, y, r, o = {}) {
  fx.s('ground', K.dent, x, y, 0, r * .62, r * .62, {life: 3.2, pal: o.pal ?? PAL.force, rot: o.rot || 0, minor: true}); fx.s('ground', K.cracks, x, y, 0, r * 1.05, r * 1.05, {life: 2.6, pal: o.pal ?? PAL.force, p0: 9, minor: true});
  cubes(fx, x, y, Math.min(12, 4 + Math.round(r / 16)), r * .7, r / 95); ink(fx, x, y, 14, r * 1.45, {...o, flat: true}); fx.shake(Math.min(.22, .08 + r / 1100), 0, 3);
}
export const cubes = (fx, x, y, n, r, big = 1) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + R(), d = r * rr(.5, 1); fx.p('cube', x + Math.cos(a) * d, y + Math.sin(a) * d * .9, {vx: Math.cos(a) * rr(40, 150), vy: Math.sin(a) * rr(30, 120), vz: rr(200, 430), g: 980, rot: R() * 6, vr: rr(-9, 9), size: rr(9, 24) * Math.min(1.5, .7 + big * .4), life: rr(.6, 1), rest: .4}); } };
export const ink = (fx, x, y, z, r, o = {}) => fx.s(o.flat ? 'ground' : 'air', K.ink, x, y, o.flat ? 0 : z, r, r, {life: o.life || .3, pal: o.ult ? PAL.gild : PAL.ink, rot: R() * 6, p0: o.n || 9, key: true});
export const smear = (fx, x, y, z, a, L, w, pal, o = {}) => fx.s('air', K.smear, x, y, z, L / 2, w / 2, {life: .26, rot: a, pal, minor: true, ...o});

// Talus's arm out of the sky. t: how long until it lands (its shadow is there first), 0 for one that is already down when it is drawn
export function skyFist(fx, x, y, r, o = {}) {
  const T = o.t || 0, hold = o.hold ?? .36, side = o.side ?? (R() < .5 ? -1 : 1), d = unit([-side * rr(.2, .45), -.62, .74]), s = r / 17, part = side < 0 ? 'armL' : 'armR', roll = rr(-.3, .3), drop = Math.min(.17, T * .55), life = T + hold + .2;
  if (T) fx.props.push({t: 0, life: T, draw: (g, k) => { const q = r * (.35 + .75 * k); g.shadow(x, y, q, .35 + .5 * k); }});
  const ok = giant(fx, {part, life, at: t => { const b = T - t; if (b > drop) return null; if (b > 0) { const k = b / drop, q = 620 * k * k + 60 * k; return {m: aim(x - d[0] * q, -d[1] * q, y - d[2] * q, d, s * .94, 1 + .8 * k, roll), gone: 0}; } const u = -b, sq = u < .05 ? .74 + u * 5.2 : 1, out = clamp((u - hold) / .2), up = out * out * r * .8; return {m: aim(x - d[0] * up, -r * .12 - d[1] * up, y - d[2] * up, d, s, sq, roll), gone: out * .9}; }});
  if (!ok && T) fx.props.push({spr: 'fist2', down: true, x, y, z0: 520, t: 0, life: T, size: r * 2.1, stay: .3, side: 0, ghost: true});
  const land = () => { impact(fx, x, y, r, {pal: o.pal, ult: o.ult, rot: side * -.4}); if (o.S) fx.sound.push(['slam', Math.min(1.2, .6 + r / 200)]); }; if (T) fx.after(T, land); else land();
  if (T && ok) fx.after(Math.max(0, T - drop * .6), () => smear(fx, x + side * r * .6, y - r * 1.5, r * 1.3, Math.atan2(1, -side * .45), r * 3.2, r * 1.2, PAL.ink, {life: .2}));
}
// the same arm straight up out of the street
export function riseFist(fx, x, y, r, o = {}) {
  const s = r / 17, hold = o.hold ?? .26, lean = o.lean || [0, .25], d = unit([lean[0], .86, -lean[1]]), top = r * (o.high || 3.1), roll = rr(-.4, .4);
  giant(fx, {part: R() < .5 ? 'armL' : 'armR', life: hold + .32, at: t => { const u = clamp(t / .08), q = 1 - (1 - u) ** 3, out = clamp((t - hold) / .3), h = top * (q - out * out * .75) ; return {m: aim(x + d[0] * h, h * .86 - r * .6, y + d[2] * h, d, s, 1 + .5 * (1 - u), roll), gone: out * .7}; }});
  cubes(fx, x, y, 6, r * .7, r / 90); fx.s('ground', K.dent, x, y, 0, r * .55, r * .55, {life: 2, pal: o.pal ?? PAL.launch, p0: 1, minor: true}); fx.dust(x, y, 4, r * .8, PAL.dust, 18);
}
// the arm along the street, past him, at whatever he is hitting
export function sideFist(fx, x, y, a, len, r, o = {}) {
  const c = Math.cos(a), q = Math.sin(a), s = r / 17, hold = o.hold ?? .24, z = r * .8 + 6, spin = o.spin || 0, back = o.back ?? .15; if (o.beside) { const k = c >= 0 ? 1 : -1; x += q * k * o.beside; y -= c * k * o.beside; }          // past him, not over him
  giant(fx, {part: o.left ?? R() < .5 ? 'armL' : 'armR', life: hold + .26, at: t => { const u = clamp(t / .09), e = 1 - (1 - u) ** 3, out = clamp((t - hold) / .26), L = len * (back + (1 - back) * e) + out * 18, b = a + spin * (1 - Math.exp(-t * 9)), C = Math.cos(b), Q = Math.sin(b); return {m: aim(x + C * L, z, y + Q * L, unit([C, -.05, Q]), s, 1 + .7 * (1 - u), o.roll || 0), gone: out * .95}; }});
  if (!spin) smear(fx, x + c * len * .45, y + q * len * .45, z * .6, a, len * 1.05, r * 2.1, o.pal ?? PAL.force, {life: .3});
}
export const clapFists = (fx, x, y, a, r, o = {}) => { for (const q of [-1, 1]) sideFist(fx, x - Math.cos(a + q * 1.57) * r * 3.2, y - Math.sin(a + q * 1.57) * r * 3.2, a + q * 1.57, r * 2.9, r, {...o, left: q < 0}); ink(fx, x, y, r, r * 1.5, o); };
export const ringFists = (fx, x, y, R0, n, r, o = {}) => { const a0 = R() * TAU; for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, k = o.inward ? -1 : 1; if (o.up) riseFist(fx, x + Math.cos(a) * R0, y + Math.sin(a) * R0, r, {...o, lean: [Math.cos(a) * .55 * k, .2 - Math.sin(a) * .55 * k]}); else sideFist(fx, x + (o.inward ? Math.cos(a) * R0 * 1.5 : 0), y + (o.inward ? Math.sin(a) * R0 * 1.5 : 0), o.inward ? a + Math.PI : a, R0, r, o); } };

// one of a fighter's own held poses, giant, behind the blow. at: which pose. It comes up fast, stays, and comes apart
export function giantBody(fx, x, y, a, pose, s, o = {}) {
  const yaw = Math.PI / 2 - a, hold = o.hold ?? .42; giant(fx, {pose, shade: true, line: o.line, dye: o.dye, life: hold + .3, at: t => { const u = clamp(t / .1), e = 1 - (1 - u) ** 3, out = clamp((t - hold) / .3); return {m: stand(x, -(1 - e) * 40 * s, y, yaw, s * (.7 + .3 * e)), gone: .2 + out * .78 + (1 - u) * .3}; }});
}
// the sword, giant, straight down into the street, or swept across it
export function giantBlade(fx, x, y, a, r, o = {}) {
  const s = r / 42, hold = o.hold ?? .34, sweep = o.sweep || 0; if (!sweep) { const d = unit([Math.cos(a) * .35, -.82, .5]), T = o.t || 0; giant(fx, {part: 'blade', life: T + hold + .22, at: t => { const b = T - t, q = b > 0 ? Math.min(900, b * 5200) : 0, out = clamp((-b - hold) / .22); return q >= 900 ? null : {m: aim(x - d[0] * q, -r * .25 - d[1] * q, y - d[2] * q, d, s, 1 + (q > 0 ? .3 : 0), o.roll || 0), gone: out * .95}; }}); fx.after(T, () => { ink(fx, x, y, 12, r * .8, o); fx.s('ground', K.cracks, x, y, 0, r, r, {life: 2, pal: PAL.blade, p0: 6, minor: true}); cubes(fx, x, y, 4, r * .4, .7); }); return; }
  giant(fx, {part: 'blade', life: hold, at: t => { const k = 1 - (1 - clamp(t / (hold * .5))) ** 2.4, b = a + sweep * (k - .5), out = clamp((t - hold * .55) / (hold * .45)); return {m: aim(x + Math.cos(b) * r, 34, y + Math.sin(b) * r, unit([Math.cos(b), -.02, Math.sin(b)]), r / 30, .4, 1.57), gone: out * .95}; }});
}
// two jaws, giant, that shut on a place. They come out of the street on both sides of it
export function giantJaws(fx, x, y, r, a = 0, o = {}) {
  const hold = o.hold ?? .3, s = r / 62; for (const q of [0, 1]) giant(fx, {part: 'jaw', life: hold + .24, at: t => { const k = clamp(t / .11), f = 1.15 - 1.95 * k * k, out = clamp((t - hold) / .24), b = a + q * Math.PI, C = Math.cos(b), Q = Math.sin(b), c = Math.cos(f) * s, n = Math.sin(f) * s, O = r * (.92 + out * .3); return {m: [-Q * s, 0, C * s, 0, C * n, c, Q * n, 0, C * c, -n, Q * c, 0, x + C * O, 2, y + Q * O, 1], gone: out * .95}; }});
  fx.after(.1, () => { cubes(fx, x, y, 5, r * .5, .8); fx.shake(.08); });
}

// ── the clash: two powers in one place. Every pair looks like both of its powers
const POWER = {shatter: 'crack', boom: 'charge', crash: 'launch', quake: 'tremor', snap: 'pile', burst: 'force', det: 'eye', ambush: 'veil', letout: 'maw', bite: 'maw', image: 'haste', echo: 'haste', keen: 'steel'};
export function clash(fx, e) {
  const pw = e.k === 'tick' ? e.keen && 'keen' && 'steel' : POWER[e.k]; if (!pw || e.x === undefined) return; const t = fx.t, last = fx.recent; while (last.length && (t - last[0].t > .16 || last[0].t > t)) last.shift();
  const o = last.find(q => q.pw !== pw && Math.abs(q.x - e.x) < 80 && Math.abs(q.y - e.y) < 80); if (last.length < 24) last.push({pw, x: e.x, y: e.y, t}); if (!o || t < (fx.clashT || 0) && fx.clashT - t < 1) return; fx.clashT = t + .22;
  const x = (e.x + o.x) / 2, y = (e.y + o.y) / 2, r = 74 + Math.min(40, (e.r || 40) * .3); fx.s('air', K.clash, x, y, 26, r, r, {life: .42, pal: PAL[o.pw], p1: PAL[pw], rot: rr(-.5, .5), p0: 8, key: true});
  for (const [q, k] of [[o.pw, -1], [pw, 1]]) bits(fx, x + k * 14, y, q, k);
}
const bits = (fx, x, y, pw, k) => {
  const out = (spr, n, v, up, o) => { for (let i = 0; i < n; i++) { const a = (k < 0 ? Math.PI : 0) + rr(-1.1, 1.1); fx.p(spr, x, y, {z: 20, vx: Math.cos(a) * rr(.5, 1) * v, vy: Math.sin(a) * rr(.5, 1) * v, vz: rr(.5, 1) * up, g: 700, rot: R() * 6, vr: rr(-10, 10), life: rr(.35, .65), ...o}); } };
  if (pw === 'crack') out('shard', 4, 280, 230, {size: 26}); else if (pw === 'charge') out('mote', 6, 160, 260, {size: 15, g: 200}); else if (pw === 'tremor' || pw === 'launch') out('cube', 4, 170, pw === 'launch' ? 480 : 260, {size: 17}); else if (pw === 'maw') out('fang', 4, 220, 220, {size: 20}); else if (pw === 'eye' || pw === 'veil') out('scrap', 5, 200, 200, {size: 20}); else if (pw === 'steel') out('spark', 4, 420, 60, {size: 40, g: 0}); else out('rock1', 4, 220, 240, {size: 13});
};

// ── the steps. LINE: blows that go somewhere, [how far along the mark lands, how broad]. ROUND: blows that go off
const LINE = {swipe: [.75, .8], punch: [.8, 1], lash: [.85, .9], clap: [.6, 1.3], roar: [.55, 1.2], line: [.55, .7], cut: [.75, .8], arc: [.75, .8], stroke: [.8, .8], sheathed: [.6, .8], dash: [.6, .9], dashed: [.6, .9], heavy: [.6, 1.1], letout: [.6, 1], hook: [0, 1], jab: [0, .9], ding: [0, .9], strike: [0, .8], kill: [0, .9], iai: [0, 1]}, ROUND = {slam: 1, ring: .5, upheave: 1, ignite: .7, payback: .8, immovable: .8, pull: .6, snap: 1, halo: .9, cloak: .9, fade: .9, blackout: .4, bite: .9, snapshut: .9, beckon: .6, lightsout: .8, smoke: .8};
const COLOR = {crack: PAL.crack, charge: PAL.charge, launch: PAL.launch, tremor: PAL.tremor, pile: PAL.pile, force: PAL.force};
const SPOTS = new Set(['epicenter', 'wolftrap']);          // these go off in two places at once, and each place gets its own steps
export const kwOf = new Map();          // which power an ability belongs to; filled by fx.js from the cards
export function grow(fx, e, w) {
  clash(fx, e); const rk = e.ult ? 6 : e.rk || 1; if (rk < 2 || e.shade || e.small && rk < 4 && e.src !== 'epicenter') return; const L = LINE[e.k], O = ROUND[e.k]; if (!L && !O) return; const id = e.src + (O ? 'o' : '') + (SPOTS.has(e.src) ? Math.round(e.x / 70) : ''); if (fx.stepT[id] > fx.t && fx.stepT[id] < fx.t + 1) return; fx.stepT[id] = fx.t + .1;
  const pal = w.night ? PAL.shade : w.oath ? e.k === 'heavy' || e.k === 'letout' || e.k === 'bite' || e.k === 'beckon' ? PAL.maw : PAL.blade : COLOR[kwOf.get(e.src)] ?? PAL.force, side = rk >= 3 ? e.fk : null;
  if (L) { const len = Math.min(e.len || e.r || 90, 330), c = Math.cos(e.ang || 0), s = Math.sin(e.ang || 0), x = e.x + c * len * L[0], y = e.y + s * len * L[0], W = Math.min(110, (e.w || len * .5) * L[1]);
    const one = (off, wd) => smear(fx, x - c * len * .5 - s * off, y - s * len * .5 + c * off, 22, e.ang || 0, len * 1.25, wd, pal); if (side === 'a') { one(-W * .42, W * .55); one(W * .42, W * .55); } else one(0, side === 'b' ? W * 1.5 : W);
    if (rk >= 4) fx.s('ground', K.focus, x, y, 0, 118, 118, {life: .24, pal: PAL.ink, p0: 26, minor: true}); if (rk >= 5) ink(fx, x, y, 30, Math.min(86, 52 + W * .3), {ult: e.ult, n: 7});
  } else { const r = Math.min(e.r || 80, 240) * O, turn = R() * TAU; for (let i = 0; i < (side === 'a' ? 3 : 2); i++) fx.s('air', K.cut, e.x, e.y, 14, r * (side === 'b' ? 1.2 : 1.06), r * (side === 'b' ? 1.2 : 1.06), {life: .32, rot: turn + i * TAU / (side === 'a' ? 3 : 2), p0: side === 'b' ? 1.25 : .8, p2: side === 'b' ? 1 : 0, pal, minor: true});
    if (rk >= 4) fx.s('ground', K.focus, e.x, e.y, 0, r * 1.5, r * 1.5, {life: .26, pal: PAL.ink, p0: 34, minor: true}); if (rk >= 5) ink(fx, e.x, e.y, 16, Math.min(170, r * 1.05), {ult: e.ult, n: 13, flat: true}); }
}

// ── what each ability does of its own. Returns true when nothing else should be drawn for the event
export const every = (fx, id, s) => { if (fx.stageT[id] > fx.t && fx.stageT[id] < fx.t + 6) return false; fx.stageT[id] = fx.t + s; return true; };
const TALUS = {
  // the sky fists: one arm; then harder and faster; from 4 on the second arm follows the first into the same spot; Unleashed they rain
  hammerblow(fx, e) { if (e.k !== 'fist') return false; skyFist(fx, e.x, e.y, e.r * (e.ult ? 1.05 : .8 + (e.rk || 1) * .04), {t: e.t, pal: PAL.tremor, ult: e.ult, hold: .3 + .03 * (e.rk || 1)}); if (e.rk >= 4 || e.ult) for (const q of e.ult ? [-1, 1] : [1]) skyFist(fx, e.x + q * e.r * .7, e.y + rr(-.3, .3) * e.r, e.r * .55, {t: e.t + .09 + (q > 0 ? .05 : 0), pal: PAL.tremor, side: q, hold: .22}); return true; },
  // the hole throws up more of the street with every rank
  epicenter(fx, e) { if (e.k === 'ring') cubes(fx, e.x, e.y, 2 + 2 * Math.min(5, e.rk || 1), e.r * .45, .5 + .12 * (e.rk || 1)); return false; },
  swat(fx, e) { if (e.k !== 'slam') return false; const q = fx.stageT, most = e.ult ? 4 : e.rk >= 5 ? 3 : e.rk >= 3 ? 2 : 1; if (!(fx.t - q.swat < .25) || q.swat > fx.t) { q.swat = fx.t; q.swats = 0; } if (q.swats++ >= most) return false; skyFist(fx, e.x, e.y, Math.min(105, e.r * (e.ult ? .9 : .5 + .07 * (e.rk || 1))), {pal: PAL.launch, ult: e.ult, S: true, hold: .2 + .03 * (e.rk || 1)}); return true; },
};
const TALUS_ULT = {
  piledriver(fx, e) { if (e.k === 'swipe' && every(fx, e.src, .9)) sideFist(fx, e.x, e.y, e.ang, e.r * 1.25, 34, {beside: 34}); },
  crater(fx, e) { if (e.k === 'slam' && !e.small && every(fx, e.src, .5)) for (const q of [-1, 1]) skyFist(fx, e.x + q * e.r * .5, e.y + 14, Math.min(105, e.r * .5), {side: q, ult: true}); },
  faultline(fx, e) { if (e.k === 'line') { const n = fx.stageT.fl = ((fx.stageT.fl || 0) + 1) % 2; if (n) riseFist(fx, e.x + Math.cos(e.ang) * e.r * .62, e.y + Math.sin(e.ang) * e.r * .62, 40, {pal: PAL.crack, lean: [Math.cos(e.ang) * .5, .2 - Math.sin(e.ang) * .5]}); } },
  beatdown(fx, e) { if (/jab|swipe|hook/.test(e.k) && every(fx, e.src, .07)) { const a = R() * TAU; sideFist(fx, e.x - Math.cos(a) * 150, e.y - Math.sin(a) * 150, a, 140, 30, {hold: .1}); } },
  liveground(fx, e) { if ((e.k === 'ignite' || e.k === 'slam' || e.k === 'upheave') && every(fx, e.src, .16)) riseFist(fx, e.x, e.y, 38, {pal: PAL.charge}); },
  roar(fx, e) { if (e.k === 'roar') giantBody(fx, e.x, e.y - 60, e.ang || 1.57, 'echo', 1.9, {dye: [3.4, 1.1, .35], line: [1, .72, .25]}); },
  flashpoint(fx, e) { if (e.k === 'ignite' && every(fx, e.src, .12)) clapFists(fx, e.x, e.y, 1.57, 46, {ult: true, pal: PAL.charge}); },
  thunderclap(fx, e) { if (e.k === 'clap') clapFists(fx, e.x + Math.cos(e.ang) * 110, e.y + Math.sin(e.ang) * 110, e.ang, 54, {ult: true, pal: PAL.launch}); },
  skyvault(fx, e) { if (e.k === 'slam' && every(fx, e.src, .5)) skyFist(fx, e.x, e.y - 20, Math.min(130, e.r * .62), {ult: true, pal: PAL.launch}); },
  skyhook(fx, e) { if (e.k === 'hook') riseFist(fx, e.x, e.y, 50); },
  upheaval(fx, e) { if (e.k === 'upheave' && every(fx, e.src, .09)) riseFist(fx, e.x, e.y, 34); },
  groundpound(fx, e) { if (e.k === 'ring' && !e.back && every(fx, e.src, .6)) skyFist(fx, e.x, e.y - 24, 84, {ult: true, pal: PAL.tremor}); },
  epicenter(fx, e, w) { if (e.k !== 'slam' && every(fx, e.src, 1.2)) ringFists(fx, e.x, e.y, Math.min(150, (e.r || 130) * .8), 4, 30, {up: true, inward: true, pal: PAL.tremor}); },
  pinball(fx, e) { if (/ding|swipe|punch|jab/.test(e.k) && every(fx, e.src, .16)) { const a = e.ang ?? R() * TAU; sideFist(fx, e.x - Math.cos(a) * 110, e.y - Math.sin(a) * 110, a, 110, 28, {pal: PAL.tremor}); } },
  earthquake(fx, e) { if (e.k === 'ring' && e.big && every(fx, e.src, .5)) for (const q of [-1, 1]) skyFist(fx, e.x + q * 150, e.y - 20, 92, {side: q, ult: true, pal: PAL.tremor}); },
  clothesline(fx, e) { if (e.k === 'lash' && every(fx, e.src, .3)) sideFist(fx, e.x, e.y, e.ang - 1.2, e.r * 1.05, 42, {spin: 5.6, hold: .5, pal: PAL.pile}); },
  undertow(fx, e) { if (e.k === 'pull') ringFists(fx, e.x, e.y, Math.min(230, e.r * .6), 6, 34, {inward: true, pal: PAL.pile}); },
  fastball(fx, e) { if (e.k === 'fastball' && every(fx, e.src, .25)) sideFist(fx, e.x0, e.y0, Math.atan2(e.y - e.y0, e.x - e.x0), 130, 44, {pal: PAL.pile, beside: 44}); },
  breakapart(fx, e) { if ((e.k === 'snap' || e.k === 'slam') && every(fx, e.src, .22)) clapFists(fx, e.x, e.y, 1.57, 40, {ult: true, pal: PAL.pile}); },
  immovable(fx, e) { if (e.k === 'immovable') ringFists(fx, e.x, e.y, e.r * .62, 5, 34, {up: true, pal: PAL.tremor}); },
  haymaker(fx, e) { if (e.k === 'punch') sideFist(fx, e.x, e.y, e.ang, Math.min(330, e.r * .6), 74, {hold: .34, beside: 62}); },
  payback(fx, e) { if (e.k === 'payback') ringFists(fx, e.x, e.y, e.r * .85, 5, 32, {pal: PAL.force}); },
  kineticburst(fx, e) { if (e.k === 'slam' && !e.small) ringFists(fx, e.x, e.y, e.r * .8, 7, 46, {ult: true}); },
  rubble(fx, e) { if (e.k === 'slam' && every(fx, e.src, .4)) sideFist(fx, e.x, e.y, e.ang || 0, 120, 40, {beside: 40, pal: PAL.crack}); },
};
const plum = {dye: [1.15, 1.1, 1.25]}, face = (e, w) => e.ang ?? w.p.face;
const NIGHT_ULT = (fx, e, w) => {
  const id = e.src, a = face(e, w), big = (pose, o = {}) => giantBody(fx, e.x - Math.cos(a) * (o.back ?? 50), e.y - Math.sin(a) * (o.back ?? 50) - 46, a, pose, o.s || 1.75, {...plum, ...o});
  if (id === 'shadowslash' && e.k === 'cut' && !e.shade && every(fx, id, .5)) big(fx.t % 2 < 1 ? 'cut' : 'back');
  else if (id === 'deathmark' && e.k === 'doom') giantBody(fx, e.x, e.y - 70, 1.57, 'stand', 1.9, plum);
  else if ((id === 'cutthroat' || id === 'lastbreath') && /kill|strike/.test(e.k) && every(fx, id, .3)) giantBody(fx, e.x - Math.cos(a) * 70, e.y - Math.sin(a) * 70, a, 'cut', 1.6, plum);
  else if (id === 'outofnowhere' && e.k === 'strike' && every(fx, id, .12)) { const b = R() * TAU; giantBody(fx, e.x - Math.cos(b) * 60, e.y - Math.sin(b) * 60, b, 'back', 1.35, {...plum, hold: .2}); }
  else if (id === 'shadowstep' && e.k === 'dash' && !e.shade) giantBody(fx, e.x + Math.cos(a) * (e.len || 100) * .5, e.y + Math.sin(a) * (e.len || 100) * .5, a, 'dash', 1.6, plum);
  else if (id === 'grapple' && e.k === 'hook' && every(fx, id, .8)) big('throw', {s: 1.7}); else if ((id === 'blackout' || id === 'hollowcloak' || id === 'fade' || id === 'bladehalo') && /blackout|cloak|fade|halo/.test(e.k) && every(fx, id, .8)) giantBody(fx, e.x, e.y - 70, 1.57, id === 'bladehalo' ? 'cut' : 'stand', 1.8, plum);
};
const ghost = {dye: [2.3, 2.5, 2.8], line: [.96, .97, 1]}, blue = {dye: [1.1, 2.2, 1.9], line: [.5, .78, 1]};
const OATH_ULT = (fx, e, w) => {
  const id = e.src, a = face(e, w), c = Math.cos(a), s = Math.sin(a);
  if (id === 'firstcut' && e.k === 'arc' && !e.shade && every(fx, id, .45)) giantBlade(fx, e.x, e.y, a, Math.min(210, e.r * 1.1), {sweep: (e.back ? -1 : 1) * 2.6});
  else if (id === 'flyingcut' && /loose|stroke/.test(e.k) && every(fx, id, .5)) giantBlade(fx, e.x, e.y, a, 170, {sweep: 2.2});
  else if (id === 'onestroke' && e.k === 'iai') giantBlade(fx, e.x, e.y, a, 130, {ult: true});
  else if (id === 'thousandcuts' && /slit|iai|stroke/.test(e.k) && every(fx, id, .09)) giantBlade(fx, e.x, e.y, R() * TAU, 62, {hold: .2, ult: true});
  else if (id === 'openjaws' && /bite|devour/.test(e.k) && every(fx, id, .3)) giantJaws(fx, e.x, e.y, Math.min(150, e.r || 120), 0);
  else if (id === 'giveitback' && e.k === 'heavy') giantBlade(fx, e.x + c * e.r * .5, e.y + s * e.r * .5, a, e.r * .8, {ult: true, hold: .45});
  else if (id === 'comecloser' && e.k === 'beckon') giantJaws(fx, e.x, e.y, 120, 1.57, {hold: .4});
  else if (id === 'wolftrap' && /snapshut|bite|jawsopen/.test(e.k) && every(fx, id, .9)) giantJaws(fx, e.x, e.y, Math.min(130, e.r || 100), 0);
  else if (id === 'walkpast' && /sheathed/.test(e.k) && !e.shade) giantBlade(fx, e.x + c * e.len * .5, e.y + s * e.len * .5, a, 120, {ult: true});
  else if (id === 'afterimage' && /image|echo|arc/.test(e.k) && every(fx, id, 1.4)) giantBody(fx, e.x - c * 40, e.y - s * 40, a, 'cut', 1.7, blue);
};
// a move that has no blow of its own to draw on (a throw, a call): its steps show on the fighter. Called once as each move starts (scene3d.js, tick)
const CALLS = {razorknife: 'throw', batblade: 'throw', flock: 'stand', shadowanchor: 'back', smoke: 'throw', lightsout: 'stand', loosethepack: 'dash', burningsteps: 'dash'};
export function moved(fx, a, w) {
  if (a.src === 'rubble') { const an = a.ang ?? w.p.face, x = w.p.x + Math.cos(an) * 34, y = w.p.y + Math.sin(an) * 34, r = 40 + 5 * (a.rk || 1); fx.s('ground', K.dent, x, y, 0, r, r, {life: 1.6, pal: PAL.crack, minor: true}); cubes(fx, x, y, 3 + (a.rk || 1), r * .6, .7); }          // he tears the slab out of the street first
  if (!a.src || !(a.rk >= 4 || a.ult)) return; const p = w.p, an = a.ang ?? p.face; fx.s('ground', K.focus, p.x, p.y, 0, 96, 96, {life: .24, pal: PAL.ink, p0: 24, minor: true, follow: p});
  if (a.ult && CALLS[a.src] && every(fx, a.src, 1)) giantBody(fx, p.x - Math.cos(an) * 46, p.y - Math.sin(an) * 46 - 46, an, CALLS[a.src], 1.75, w.oath ? blue : plum);
}
export function stage(fx, e, w) {
  if (!e.src || e.src.length < 3) return false; if (w.night) { if (e.ult) NIGHT_ULT(fx, e, w); return false; } if (w.oath) { if (e.ult) OATH_ULT(fx, e, w); return false; }
  if (e.ult) TALUS_ULT[e.src]?.(fx, e, w); return TALUS[e.src]?.(fx, e, w) || false;
}
