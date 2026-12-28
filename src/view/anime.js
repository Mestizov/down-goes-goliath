import {SHAPE as K, PAL} from './gl.js';
import {SHOW} from './nightmore.js';
import {LOOK, PART, lay, show, stroke, rim} from './looks.js';
// How an ability grows, drawn. Every event says which ability it comes from (`src`), how far along that is (`rk`, 1 to 5; `fk`, the side chosen at 3)
// and whether it is Unleashed (`ult`); see P.whose in src/sim/kit.js. Each step adds a drawing, never more light:
//   1  the blow itself, one clean shape          2  the stroke the blow came along, or a second ring          3  the side: a = two thin ones, b = one broad one
//   4  the same once more in ink, and the pose is held with copies of it behind (scene3d.js, echoes)          5  the ability's own thing, small and in ink
//   Unleashed  that thing as a giant. It stays where the blow is
// Which stroke, which ring and which thing belong to which ability: looks.js. No two share one
// When two different powers go off in the same place at the same moment, they are drawn as one star in both colours (`clash`).
const TAU = Math.PI * 2, R = Math.random, rr = (a, b) => a + R() * (b - a), clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, unit = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ── giants. A giant is a held body or a part of one, put somewhere by a matrix (4 columns, x · up · y). at(t) says where it is now, how far it has come apart, or null
// A part's own -y points along `dir`, its tip at (x, up, y)
export const aim = (x, up, y, dir, s, stretch = 1, roll = 0) => { const Y = dir.map(v => -v), ref = Math.abs(Y[1]) > .9 ? [0, 0, 1] : [0, 1, 0]; let X = unit(cross(ref, Y)), Z = cross(X, Y); if (roll) { const c = Math.cos(roll), q = Math.sin(roll), A = X; X = A.map((v, i) => v * c + Z[i] * q); Z = Z.map((v, i) => v * c - A[i] * q); } return [X[0] * s, X[1] * s, X[2] * s, 0, Y[0] * s * stretch, Y[1] * s * stretch, Y[2] * s * stretch, 0, Z[0] * s, Z[1] * s, Z[2] * s, 0, x, up, y, 1]; };
// a whole body, leaned back from the camera so that its outline is seen and not only the top of its head
const stand = (x, up, y, yaw, s, lean = .62) => { const c = Math.cos(yaw) * s, q = Math.sin(yaw) * s, C = Math.cos(lean), S = Math.sin(lean); return [c, -q * S, -q * C, 0, 0, C * s, -S * s, 0, q, c * S, c * C, 0, x, up, y, 1]; };
export const giant = (fx, g) => { if (!fx.r.giants) return false; if (fx.giants.length > 9) { const i = fx.giants.findIndex(q => !q.keep); fx.giants.splice(i < 0 ? 0 : i, 1); } /* keep: it goes along with something that is still there */ g.t = 0; fx.giants.push(g); return true; };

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
  const hold = o.hold ?? .3, s = r / 62; for (const q of [0, 1]) giant(fx, {part: o.part || 'jaw', life: hold + .24, at: t => { const k = clamp(t / .11), f = 1.15 - 1.95 * k * k, out = clamp((t - hold) / .24), b = a + q * Math.PI, C = Math.cos(b), Q = Math.sin(b), c = Math.cos(f) * s, n = Math.sin(f) * s, O = r * (.92 + out * .3); return {m: [-Q * s, 0, C * s, 0, C * n, c, Q * n, 0, C * c, -n, Q * c, 0, x + C * O, 2, y + Q * O, 1], gone: out * .95}; }});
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
const OWN = new Set(['whatgoesup', 'alltogether', 'pinned']);          // these draw their own steps (nightmore.js)
const SPOTS = new Set(['epicenter', 'wolftrap', 'downthehall', 'tradingplaces']);          // these go off in two places at once, and each place gets its own steps
export const kwOf = new Map();          // which power an ability belongs to; filled by fx.js from the cards
export function grow(fx, e, w) {
  clash(fx, e); const id = e.src, look = LOOK[id]; if (!look) return; const lv = e.ult ? 6 : e.rk || 1; if (look.on?.test(e.k) && (!e.shade || id === 'afterimage') && e.x !== undefined && !(e.back && e.k === 'ring')) show(fx, id, e, w);
  if (lv < 2 || e.shade || e.small && lv < 4 && id !== 'epicenter') return; const L = OWN.has(id) || e.x2 !== undefined && e.k === 'arc' ? 0 : LINE[e.k], O = ROUND[e.k]; if (!L && !O) return; const key = id + (O ? 'o' : '') + (SPOTS.has(id) ? Math.round(e.x / 70) : ''); if (fx.stepT[key] > fx.t && fx.stepT[key] < fx.t + 1) return; fx.stepT[key] = fx.t + .1;
  const pal = w.night ? PAL.shade : w.oath ? e.k === 'heavy' || e.k === 'letout' || e.k === 'bite' || e.k === 'beckon' ? PAL.maw : PAL.blade : COLOR[kwOf.get(id)] ?? PAL.force, side = lv >= 3 ? e.fk : null;
  if (L) { const len = Math.min(e.len || e.r || 90, 330), c = Math.cos(e.ang || 0), s = Math.sin(e.ang || 0), x = e.x + c * len * L[0], y = e.y + s * len * L[0], W = Math.min(76, (e.w || len * .5) * L[1] * .8);
    const one = (off, wd, p = pal, o) => stroke(fx, id, lv, x - c * len * .5 - s * off, y - s * len * .5 + c * off, 22, e.ang || 0, len * 1.25, wd, p, o); if (side === 'a') { one(-W * .42, W * .6); one(W * .42, W * .6); } else one(0, side === 'b' ? W * 1.6 : W);
    if (lv >= 4) fx.after(.07, () => one(0, W * .8, PAL.ink, {life: .2}));
  } else { const r = Math.min(e.r || 80, 240) * O; rim(fx, id, lv, e.x, e.y, r * (side === 'b' ? 1.25 : side === 'a' ? 1.12 : .74), pal, {life: .36}); if (side === 'a') rim(fx, id, lv, e.x, e.y, r * .7, pal, {life: .44, seed: 3, minor: true}); if (lv >= 4) fx.after(.08, () => rim(fx, id, lv, e.x, e.y, r * 1.34, PAL.ink, {life: .24, minor: true})); }
}

// ── what each ability does of its own. Returns true when nothing else should be drawn for the event
export const every = (fx, id, s) => { if (fx.stageT[id] > fx.t && fx.stageT[id] < fx.t + 6) return false; fx.stageT[id] = fx.t + s; return true; };
const wired = (fx, e) => { if (e.k !== 'arc') return false; const lv = e.ult ? 6 : e.rk || 1, dx = e.x2 - e.x, dy = e.y2 - e.y, a = Math.atan2(dy, dx); if (e.src !== 'loosecable') stroke(fx, e.src, lv, (e.x + e.x2) / 2, (e.y + e.y2) / 2, 20, a, Math.hypot(dx, dy) * 1.1, 20 + 4 * lv + (e.fk === 'b' && lv >= 3 ? 14 : 0), COLOR.charge, {life: .2}); return true; };
const struck = (fx, e, pal) => { const lv = e.ult ? 6 : e.rk || 1, c = Math.cos(e.ang), s = Math.sin(e.ang); fx.s('air', K.spark, e.x, e.y, 28, e.r * 1.05, e.r * 1.05, {life: .22, pal, p0: 6, rot: R() * 6, key: true}); rim(fx, e.src, lv, e.x, e.y, e.r * (1.1 + .13 * lv), pal, {life: .36}); stroke(fx, e.src, lv, e.x - c * e.r, e.y - s * e.r, 26, e.ang, e.r * (2 + .2 * lv), e.w * .8, pal); cubes(fx, e.x, e.y, 2 + lv, e.r * .5, .8); fx.shake(.1, c * 6, s * 6); fx.sound.push(['punch', 1.2]); return true; };
const TALUS = {
  // the lightning of the three that wire the street up: each has its own
  loosecable: wired, jumpercables: wired,
  // heat off his muscles: it leaves his raised arms, not his feet, and every rank throws more of it
  flex(fx, e) {
    const lv = e.ult ? 6 : e.rk || 1; if (e.k === 'arc') { const y = e.y - 62, y2 = e.y2 - 26, a = Math.atan2(y2 - y, e.x2 - e.x), l = Math.hypot(e.x2 - e.x, y2 - y) + 16; stroke(fx, 'flex', lv, e.x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2, 8, a, l, 28 + 4 * lv, PAL.charge, {life: .26}); return true; }
    if (e.k !== 'flex') return false; const R0 = 74 + 9 * lv, side = lv >= 3 ? e.fk : null; rim(fx, 'flex', lv, e.x, e.y, R0 * (side === 'b' ? 1.3 : 1), PAL.charge, {life: .42}); if (side === 'a') fx.after(.09, () => rim(fx, 'flex', lv, e.x, e.y, R0 * .66, PAL.force, {life: .4, seed: 3})); if (lv >= 4) fx.after(.07, () => rim(fx, 'flex', lv, e.x, e.y, R0 * 1.35, PAL.ink, {life: .26, minor: true}));
    fx.s('ground', K.light, e.x, e.y, 0, R0 * 1.2, R0 * 1.2, {life: .4, pal: PAL.charge, alpha: .5}); for (const q of [-1, 1]) fx.sparks(e.x + q * 34, e.y - 4, 74, 3 + lv, 260, [1, .7, .3]); fx.shake(.08 + .02 * lv + (e.near ? .05 : 0)); fx.sound.push(['fire', 1], ['thud', .6]); return true;
  },
  // what hits is the foe he threw, not his fist
  longtoss(fx, e) { return e.k === 'punch' && struck(fx, e, PAL.launch); },
  // a kick, and a cover knocked back out
  manholecover(fx, e) { return e.k === 'punch' && struck(fx, e, PAL.crack); },
  // no fist in this one: his forehead lands, and the street behind the foe takes what is left of it
  headbutt(fx, e) { if (e.k !== 'jab') return false; const lv = e.ult ? 6 : e.rk || 1, c = Math.cos(e.ang), s = Math.sin(e.ang); fx.s('air', K.spark, e.x, e.y, 30, e.r * 1.1, e.r * 1.1, {life: .2, pal: PAL.crack, p0: 5, key: true}); rim(fx, e.src, lv, e.x, e.y, e.r * (.95 + .12 * lv), PAL.crack, {life: .34}); for (const o of [-.5, 0, .5]) stroke(fx, e.src, lv, e.x + Math.cos(e.ang + o) * 62, e.y + Math.sin(e.ang + o) * 62, 18, e.ang + o, 70 + 8 * lv, 15 + 2 * lv, PAL.crack, {life: .22}); cubes(fx, e.x + c * 20, e.y + s * 20, 2 + lv, 30, .7); fx.shake(.1, c * 7, s * 7); fx.sound.push(['punch', 1.1], ['thud', .8]); return true; },
  // the car itself flies, end over end, and the dumpster comes down as a dumpster
  compactcar(fx, e, w) { if (e.k === 'punch') return struck(fx, e, PAL.launch); if (e.k !== 'fall' || !fx.r.giants) return false; const {x, y} = w.p, dx = e.x - x, dy = e.y - y, a = Math.atan2(dy, dx), s = e.r * .55 * (e.ult ? 1.4 : 1) / 58, lv = e.ult ? 6 : e.rk || 1; fx.s('ground', K.tellRound, e.x, e.y, 0, e.r, e.r, {life: e.t, pal: PAL.launch, alpha: .5, p1: 1}); for (let i = 0; i < (lv >= 5 ? 4 : lv >= 3 ? 2 : 1); i++) giant(fx, {part: PART.car, life: e.t + i * .035, dye: i ? [.6, .75, 1.3] : undefined, at: t => { t -= i * .035; if (t < 0) return null; const u = t / e.t; return {m: lay(x + dx * u, 40 + Math.sin(u * Math.PI) * (150 + 14 * lv) - 40 * u, y + dy * u, {yaw: -a + .5 * u, roll: u * TAU * (dx < 0 ? 1 : -1), s}), gone: i ? .3 + .16 * i : 0}; }}); return true; },
  dumpster(fx, e) { if (e.k !== 'fall' || !fx.r.giants) return false; fx.s('ground', K.tellRound, e.x, e.y, 0, e.r, e.r, {life: e.t, pal: PAL.pile, alpha: .5, p1: 1}); giant(fx, {part: PART.bin, life: e.t, at: t => ({m: lay(e.x, 560 * (1 - (t / e.t) ** 2), e.y, {s: e.r / 62, roll: .35 * (1 - t / e.t)}), gone: 0})}); return true; },
  // the sky fists: one arm; then harder and faster; from 4 on the second arm follows the first into the same spot; Unleashed they rain
  hammerblow(fx, e) { if (e.k !== 'fist') return false; skyFist(fx, e.x, e.y, e.r * (e.ult ? 1.05 : .8 + (e.rk || 1) * .04), {t: e.t, pal: PAL.tremor, ult: e.ult, hold: .3 + .03 * (e.rk || 1)}); if (e.rk >= 4 || e.ult) for (const q of e.ult ? [-1, 1] : [1]) skyFist(fx, e.x + q * e.r * .7, e.y + rr(-.3, .3) * e.r, e.r * .55, {t: e.t + .09 + (q > 0 ? .05 : 0), pal: PAL.tremor, side: q, hold: .22}); return true; },
  // the hole throws up more of the street with every rank
  epicenter(fx, e) { if (e.k === 'ring') cubes(fx, e.x, e.y, 2 + 2 * Math.min(5, e.rk || 1), e.r * .45, .5 + .12 * (e.rk || 1)); return false; },
};
// a move that has no blow of its own to draw on (a throw, a call): its steps show on the fighter. Called once as each move starts (scene3d.js, tick)
const CALLS = new Set(['flock', 'upyoursleeve']);
export function moved(fx, a, w) {
  const id = a.src, p = w.p, an = a.ang ?? p.face, lv = a.ult ? 6 : a.rk || 1; if (!LOOK[id]) return;
  if (id === 'upyoursleeve' && lv >= 2) { const n = a.ult ? 8 : lv >= 4 ? 5 : 3; for (let i = 0; i < n; i++) { const q = an + (a.ult ? i * TAU / n : (i - (n - 1) / 2) * .3); stroke(fx, id, lv, p.x + Math.cos(q) * 92, p.y + Math.sin(q) * 92, 24, q, 130, lv >= 3 && a.fk === 'b' ? 30 : 18, PAL.steel, {life: .24}); } }
  if (id === 'rubble') { const x = p.x + Math.cos(an) * 34, y = p.y + Math.sin(an) * 34, r = 40 + 5 * lv; rim(fx, id, lv, x, y, r, PAL.crack, {life: .9, minor: true}); cubes(fx, x, y, 3 + lv, r * .6, .7); }          // he tears the slab out of the street first
  if (CALLS.has(id)) show(fx, id, {x: p.x, y: p.y, ang: an, rk: a.rk, ult: a.ult}, w); if (lv >= 4) rim(fx, id, lv, p.x, p.y, 88, PAL.ink, {life: .26, minor: true, follow: p});
}
export function stage(fx, e, w) {
  if (!e.src || e.src.length < 3) return false; if (w.night) return SHOW[e.src]?.(fx, e, w) || false; return !w.oath && TALUS[e.src]?.(fx, e, w) || false;
}
