import {SHAPE as K, PAL} from './gl.js';
import {every, cubes} from './anime.js';
import {show, stroke, rim} from './looks.js';
// How Nightveil's second dozen abilities look (their rules: src/sim/nightpool.js). MORE: what goes along with an ability from frame to frame, like the ones in
// lasting.js. SHOW: what one of their events draws of its own; true when nothing else should be drawn for it. lv: rank, or 6 once it is Unleashed
const TAU = Math.PI * 2, R = Math.random, WHITE = [1, 1, 1], STEEL = [1.35, 1.3, 1.5], KEEN = [1.9, 1.9, 2], PLUM = [.46, .36, .72], STRING = [.66, .1, .17], INK = [.05, .04, .08], GOLD = [1, .9, .38];
const lvOf = e => e.ult ? 6 : e.rk || 1, rope = (r, x0, y0, x1, y1, z, w, c) => { const l = Math.hypot(x1 - x0, y1 - y0); if (l > 4) r.spr('px', (x0 + x1) / 2, (y0 + y1) / 2, z, w, Math.atan2(y1 - y0, x1 - x0), c, 1, 1, 0, l / w); };
// a long blade standing on its point, a bat-shaped grip on top
const dagger = (r, x, y, z, size, c = STEEL, a = 1) => { r.spr('fang', x, y, z + size * .5, size * .72, 0, c === STEEL ? [.84, .79, 1.04] : c, a, 1, 0, .42); r.spr('bat', x, y, z + size * 1.0, size * .5, 0, c === STEEL ? [1.1, 1, 1.35] : c, a, 1, 0, 1); };
// a hole that opens in the street: a square of nothing with a lit edge, and the two leaves of the door
const hatch = (fx, x, y, q, life, eyes) => { (fx.holes ||= []).push({x, y, q, life, eyes, t0: fx.t}); if (fx.holes.length > 26) fx.holes.shift(); };
export function drawHoles(r) { const fx = r.fxs; if (!fx?.holes?.length) return; fx.holes = fx.holes.filter(h => fx.t >= h.t0 && fx.t < h.t0 + h.life); for (const {x, y, q, life, eyes, t0} of fx.holes) { const k = (fx.t - t0) / life, o = k < .16 ? k / .16 : k > .72 ? Math.max(0, 1 - (k - .72) / .28) : 1, w = q * 2; if (o < .04) continue;
  r.spr('px', x, y, 1, w * 1.1 * o, 0, [.62, .5, .95], 1, 1, 0, 1.1 / Math.max(.3, o)); r.spr('px', x, y, 1.6, w * o, 0, [.03, .02, .06], 1, 1, 0, 1 / Math.max(.3, o)); for (const s of [-1, 1]) r.spr('px', x + s * q * 1.42, y, 2.2, w * .92, 0, s < 0 ? [.3, .24, .46] : [.22, .17, .36], 1, 1, 0, .34 * o); if (eyes && o > .8) r.spr('eyes', x, y, 5, q * .9, 0, GOLD, 1, 1, 0, 1); } }

export const MORE = {
  // the Knives he has ready stand behind him like a hand of cards
  upyoursleeve(r, fx, w, t, ab, lv) {
    const p = w.p, n = Math.min(12, Math.floor(ab.st.up || 0)), full = n >= Math.min(12, ab.s.n); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * Math.min(.3, 2.6 / n), q = 46 + (lv >= 4 && i % 2 ? 9 : 0); r.spr('bat', p.x + Math.cos(a) * q, p.y - 26 + Math.sin(a) * q * .8, 34, 19 + lv, a + Math.PI / 2, full && lv >= 3 ? KEEN : STEEL, 1, 1, full && Math.floor(t * 8) % 8 === 0 ? .5 : 0, 1); }
  },
  // Knives that stay in the ground
  whatgoesup(r, fx, w, t, ab, lv) { let n = 0; for (const s of w.shots) if (s.stuck && s.src === ab.id && r.vis(s) && n++ < 150) { if (n < 60) r.shadow(s.x, s.y + 2, 8, .5); dagger(r, s.x, s.y, 0, s.big ? 74 : 40 + lv + 3 * heap(w, ab.id), s.keen ? KEEN : STEEL); } },
  // a string from foe to foe with a pin at both ends. 2: doubled · 3: drawn tight and humming (a), or hung with notes (b) · 4: it shivers, and leaves its last place behind
  redstring(r, fx, w, t, ab, lv) {
    let n = 0, all = w.zones.filter(z => z.look === 'string'); if (ab.ult) { if (all.length) fx.strings = {at: fx.t, all}; else if (fx.strings && fx.t - fx.strings.at < .14 && fx.t >= fx.strings.at) all = fx.strings.all; }          // Unleashed, they are strung anew four times a second, with a gap that would flicker
    for (const z of all) { if ( !r.vis({x: z.x + Math.cos(z.ang) * z.len / 2, y: z.y + Math.sin(z.ang) * z.len / 2}) || n++ > 30) continue;
      const c = Math.cos(z.ang), s = Math.sin(z.ang), grow = ab.ult ? 1 : Math.min(1, z.t * 7), L = z.len * grow, x1 = z.x + c * L, y1 = z.y + s * L, hum = lv >= 4 ? Math.sin(t * 50 + z.id) * 3 : 0, line = (o, wd, col) => rope(r, z.x - s * o, z.y + c * o, x1 - s * o, y1 + c * o, 28, wd, col);
      if (lv >= 4) line(-hum * 2.4, 3, [.34, .07, .12]); line(hum, 6 + Math.min(4, lv) * .5, INK); line(hum, 3 + Math.min(4, lv) * .4, STRING); if (lv >= 2) { const o = lv >= 3 && ab.fork === 'a' ? 9 : 6; line(o + hum, 4, INK); line(o + hum, 1.8, [.9, .84, .86]); }
      if (lv >= 3 && ab.fork !== 'a') for (let d = 34; d < L - 16; d += 46) r.spr('px', z.x + c * d, z.y + s * d + 9, 22, 15, Math.sin(t * 4 + d) * .25, [.96, .92, .8], 1, 1, 0, .8);
      for (const [x, y] of [[z.x, z.y], [x1, y1]]) { r.spr('dot', x, y, 34, 17 + lv, 0, INK, 1, 1, 0, 1); r.spr('dot', x, y, 35, 11 + lv, 0, STRING, 1, 1, 0, 1); }
      if (lv >= 5 && z.t > .1) for (const f of w.foes) if (f.flash > .03 && !f.dead) { const d = (f.x - z.x) * c + (f.y - z.y) * s; if (d > 0 && d < L && Math.abs(-(f.x - z.x) * s + (f.y - z.y) * c) < z.w + f.r && every(fx, 'inkstr' + z.id % 6, .8)) { rim(fx, 'redstring', lv, f.x, f.y, 40, PAL.ink, {life: .24, layer: 'air', z: 22}); break; } }
    }
    const z = n && w.zones.find(q => q.look === 'string'); if (z) show(fx, 'redstring', {x: z.x, y: z.y, ang: z.ang, len: z.len, rk: ab.rank, ult: ab.ult}, w);
  },
  // the blade stands in the foe for as long as it holds it
  pinned(r, fx, w, t, ab, lv) {
    for (const f of w.foes) if (f.nailT > w.t && !f.dead && r.vis(f)) { const S = (52 + 6 * lv) * (f.boss ? 1.5 : 1), top = Math.max(0, f.z + f.r * .8), left = f.nailT - w.t, fall = Math.max(0, .1 - (ab.s.life - left)) / .1; r.fx(K.dent, f.x, f.y, 0, f.r * 1.9, f.r * 1.9, 0, .2, f.id, 5, 0, PAL.steel, .9, 0);
      if (lv >= 4 && ab.s.life - left < .3) for (const i of [2, 1]) dagger(r, f.x, f.y + 3, top + i * 22, S, PLUM, .8); dagger(r, f.x + (left < .3 ? Math.sin(t * 60) * 2 : 0), f.y + 4, top + fall * 90, S, STEEL); }
  },
  // eyes all round, that open one after the other and look at whoever is near
  badfeeling(r, fx, w, t, ab, lv) {
    const p = w.p, q = (ab.st.r || ab.s.r) * (1 + .02 * Math.sin(t * 2)), n = 4 + lv, ring = (d, n, size, sp, seed) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + t * sp + seed, open = Math.min(1, Math.max(0, 1.5 + 1.6 * Math.sin(t * 1.3 + i * 2.1 + seed))); if (open < .12) continue; const x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; r.spr('eyes', x, y, 16, size * (.6 + .4 * open), 0, WHITE, 1, 1, open > .8 ? .25 : 0, 1); } };
    r.fx(K.swirl, p.x, p.y, 0, q, q, 0, .32 + .06 * Math.sin(t * 1.7), 7, 0, 0, PAL.shade, .4, 0); ring(q, n, 34 + 2 * lv, .16, 0); if (lv >= 2) r.fx(K.cut, p.x, p.y, 3, q * 1.03, q * 1.03, t * .5, .3, 5, lv >= 3 ? 2.2 : 1.3, ab.fork === 'b' && lv >= 3 ? 1 : 0, PAL.shade, .45, 0); if (lv >= 4) ring(q * .7, Math.ceil(n / 2), 26 + lv, -.24, 1.3);
    // whoever it is getting to: a pair of eyes comes up behind them
    let k = 0; for (const f of w.foes) if (f.feelT > .12 && !(f.markT > 0) && !f.dead && r.vis(f) && k++ < 24) { const u = Math.min(1, f.feelT / Math.max(.3, ab.ult ? 3 : ab.s.wait)); r.spr('eyes', f.x, f.y - 5, (r.top ? r.top(f) : f.r * 2.5) + 6, 12 + 16 * u, 0, [u, u, u * .8], u, 1, 0, 1); }
    if (ab.st.on !== 0) show(fx, 'badfeeling', {x: p.x, y: p.y, rk: ab.rank, ult: ab.ult}, w);
  },
  // two Knives in the ground and a wire between them. It is seen to be waiting; from 4 on something looks back
  wireddoor(r, fx, w, t, ab, lv) {
    for (const z of w.zones) if (z.kind === 'wire' && z.look === 'door' && r.vis(z.at)) { const {x, y} = z.at, h = 34 + 2 * lv, u = Math.min(1, z.t * 8), lit = z.lit && Math.floor(t * 24) % 2, col = lit ? GOLD : [.8, .7, 1];
      r.fx(K.ground, x, y, 0, z.r * .3 * u, z.r * .3 * u, 0, 0, z.id, 0, 0, PAL.shade, .7, 0); if (lv >= 3) r.fx(K.cut, x, y, 2, z.r * .62, z.r * .62, t * .8 + z.id, .3, z.id, ab.fork === 'a' ? .7 : 1.5, ab.fork === 'a' ? 0 : 1, PAL.shade, .7, 0);
      for (let i = 0; i < Math.min(3, 1 + (lv >= 2) + (lv >= 5)); i++) { const Z = 10 + i * 9; rope(r, x - h, y, x + h, y, Z, 4.5, INK); rope(r, x - h, y, x + h, y, Z + .5, lit ? 3 : 2, col); } if (lv >= 4) r.spr('eyes', x, y - 3, 30, 26 + lv, 0, z.lit ? WHITE : [.75, .68, .42], 1, 1, 0, 1); for (const s of [-1, 1]) dagger(r, x + s * h, y + 1, 0, (30 + 2 * lv) * u, STEEL); if (z.t < .4) r.spr('glint', x + (z.t * 5 - 1) * h, y, 14, 30, 0, WHITE, 1, 1, 0, 1); }
  },
};

// how many cards he has put on this ability: what falls is longer and brighter for each
const heap = (w, id) => Math.min(6, w.tiesOn(id).length);
const PALE = [1.5, 1.42, 1.9];
export const SHOW = {
  // up: a handful that shoots out of the picture. Down: a blade in the street, its fall drawn above it
  // Between the two they hang over the street, points down, so what is still to come can be seen: one use is a handful, a stacked build a whole sky of them
  whatgoesup(fx, e, w) {
    const lv = lvOf(e), q = heap(w, 'whatgoesup'); if (e.k === 'flick') { const n = Math.min(14, 4 + lv + 2 * q); for (let i = 0; i < n; i++) fx.p('bat', e.x + (i - (n - 1) / 2) * 9, e.y - 10, {z: 60, vx: (i - (n - 1) / 2) * 26, vz: 620 + R() * 260, rot: R() * 6, vr: 26, size: 26 + 2 * q, life: .5, a: 1, end: .5, c: STEEL}); if (lv >= 2) stroke(fx, 'whatgoesup', lv, e.x, e.y - 70, 60, -Math.PI / 2, 170, lv >= 3 ? 60 : 38, PAL.steel, {life: .22}); return true; }
    if (e.k === 'aloft') {
      const n = Math.min(26, e.n), at = Array.from({length: n}, () => [R() - .5, R(), R()]), T = e.t + .3;
      fx.props.push({t: 0, life: T, draw: (r, k) => { const p = w.p, t = k * T, o = Math.min(1, Math.max(0, (t - .22) / .3)) * Math.min(1, (T - t) / .22); if (o < .05) return; for (const [a, b, c] of at) dagger(r, p.x + a * w.vw * .94, p.y - w.vh * (.3 + .2 * b) + 5 * Math.sin(t * 5 + c * 6), 60 + 90 * (1 - o), 32 + 4 * q + 8 * c, STEEL, .8 * o); }}); return true;
    }
    // the fall itself: a long streak from above the picture down to where each one lands
    if (e.k === 'rain') {
      const D = .3, S = Math.min(120, Math.max(38, e.r * 2.3)) + 3 * lv + 5 * q, c = q >= 3 ? PALE : STEEL; for (const a of e.at) { const from = a.t - D; fx.props.push({t: 0, life: a.t + .02, draw: (r, k) => { const t = k * (a.t + .02) - from; if (t < 0) return; const z = 640 * Math.max(0, 1 - t / D), L = 110 + 22 * q; r.spr('px', a.x, a.y, z + S + L * .5, 3 + .5 * q, Math.PI / 2, [.62, .5, 1], .7, 1, 0, L / (3 + .5 * q)); for (const g of [2, 1]) dagger(r, a.x, a.y, z + g * S * .62, S * (1.1 - .1 * g), PLUM, .75 - .2 * g); dagger(r, a.x, a.y, z, S * 1.15, c); }}); } return true;
    }
    if (e.k !== 'strike' || !e.fall) return false; const S = Math.min(120, Math.max(38, e.r * 2.3)) + 3 * lv, x = e.x, y = e.y;
    fx.props.push({t: 0, life: .42, draw: (r, k) => { const c = e.keen ? KEEN : STEEL; if (k < .4 && !e.seen) { rope(r, x, y, x, y - 2, 60, 4, c); r.spr('spark', x, y, S * 1.5, 120 + 10 * lv, Math.PI / 2, e.keen ? WHITE : [.7, .62, .95], 0, 1, 0, .7); } if (lv >= 4 && k < .5 && !e.seen) for (const i of [2, 1]) dagger(r, x, y, i * S * .55 * (1 - k), S, PLUM, .8); if (k < .85) dagger(r, x, y, 0, S, c); }});
    fx.s('ground', K.dent, x, y, 0, S * .55, S * .55, {life: .8, pal: PAL.steel, minor: true}); if (lv >= 2) fx.s('ground', K.cracks, x, y, 0, S * .8, S * .8, {life: .7, pal: PAL.shade, p0: 6, minor: true}); if (lv >= 3 && R() < .5) cubes(fx, x, y, 2, S * .4, .5); if (lv >= 5 && every(fx, 'inkrain', .16)) rim(fx, 'whatgoesup', lv, x, y, S * .9, PAL.ink, {life: .22}); fx.sound.push(['tick', .7]);
    return true;
  },
  // the same foe again: each Slash in a row leaves one more stroke across it, turned a little further
  sameplacetwice(fx, e) {
    if (e.k !== 'cut') return false; const n = Math.min(8, e.n || 0); for (let i = 0; i <= n; i++) { const a = e.ang + i * TAU / 9 * 2; fx.after(i * .012, () => fx.p('spark', e.x, e.y, {z: 26, rot: a, size: (70 + 9 * i) * (e.r / 60), life: .14 + .02 * i, c: i % 2 ? [.78, .62, 1] : [.95, .92, 1], a: .2, stretch: 1.3})); }
    if (n >= 4) fx.s('ground', K.cracks, e.x, e.y, 0, e.r * (.6 + .05 * n), e.r * (.6 + .05 * n), {life: .5, pal: PAL.slash, p0: 5 + n, minor: true}); return false;
  },
  // a Shadow's stab, as many strokes as it has ranks
  alltogether(fx, e) {
    if (e.k !== 'strike') return false; const lv = lvOf(e), c = Math.cos(e.ang), s = Math.sin(e.ang), L = 84 + 8 * lv, one = (o, wd) => stroke(fx, 'alltogether', lv, e.x + c * 30 - s * o, e.y + s * 30 + c * o, 26, e.ang + Math.PI, L, wd, PAL.shade, {life: .2}); if (lv >= 3 && e.fk === 'a') { one(-9, 12); one(9, 12); } else one(0, lv >= 3 ? 36 : lv >= 2 ? 24 : 14);
    fx.p('spark', e.x, e.y, {z: 28, rot: e.ang, size: 74, life: .12, c: [.86, .78, 1], a: 0}); fx.sparks(e.x, e.y, 24, 2, 300, [.6, .46, 1], e.ang, .8); if (lv >= 4 && every(fx, 'focusall', .3)) rim(fx, 'alltogether', lv, e.x, e.y, 96, PAL.ink, {life: .26, minor: true}); if (lv >= 5 && every(fx, 'inkall', .14)) rim(fx, 'alltogether', lv, e.x, e.y, 58, PAL.ink, {life: .22, layer: 'air', z: 26}); fx.sound.push(['cut', .5]);
    return true;
  },
  // the blade on its way to the foe
  pinned(fx, e, w) {
    if (e.k !== 'strike') return false; const p = w.p, lv = lvOf(e), dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx); if (lv >= 2) { const one = (o, wd) => stroke(fx, 'pinned', lv, p.x + dx * .55 - Math.sin(a) * o, p.y + dy * .55 + Math.cos(a) * o, 30, a, d * .95, wd, PAL.steel, {life: .24}); if (lv >= 3 && e.fk === 'a') { one(-8, 11); one(8, 11); } else one(0, lv >= 3 ? 34 : 18); } else fx.p('spark', p.x + dx * .5, p.y + dy * .5, {z: 32, rot: a, size: d * .8, life: .12, c: [.95, .92, 1], a: 0});
    cubes(fx, e.x, e.y, 2 + Math.min(4, lv), e.r, .5); if (lv >= 5) rim(fx, 'pinned', lv, e.x, e.y, 54 + e.r, PAL.ink, {life: .3}); fx.shake(.05); fx.sound.push(['keen', 1]); return true;
  },
  trapdoor(fx, e) {
    const lv = lvOf(e); if (e.k === 'shadego') { if (!e.ult) hatch(fx, e.x, e.y, 19 + 2 * Math.min(5, lv), .62 + .04 * lv, lv >= 4); fx.p('scrap', e.x, e.y, {z: 40, vz: -60, size: 20, life: .3, rot: R() * 6}); if (lv >= 5 && every(fx, 'inkhatch', .3)) rim(fx, 'trapdoor', lv, e.x, e.y, 66, PAL.ink, {life: .3}); return true; }
    if (e.k === 'lightsout' && e.ult && every(fx, 'hatchgiant', 1)) { hatch(fx, e.x, e.y, Math.min(105, e.r * .45), 1.1, true); } return false;
  },
  chainletter(fx, e) {
    const lv = lvOf(e); if (e.k === 'arc') { const dx = e.x2 - e.x, dy = e.y2 - e.y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), one = (o, wd) => stroke(fx, 'chainletter', lv, e.x + dx * .5 - Math.sin(a) * o, e.y + dy * .5 + Math.cos(a) * o, 28, a, d * 1.05, wd, PAL.det, {life: .26}); if (lv >= 3 && e.fk === 'a') { one(-7, 11); one(7, 11); } else one(0, lv >= 3 ? 32 : lv >= 2 ? 20 : 10);
      // the letter itself: a sheet of paper that flies on to the next one
      fx.props.push({t: 0, life: .16, draw: (r, k) => { for (let i = lv >= 4 ? 2 : 0; i >= 0; i--) { const q = Math.max(0, k - i * .16), z = 34 + Math.sin(q * Math.PI) * 26; r.spr('px', e.x + dx * q, e.y + dy * q, z, 23, a * .2 + q * 5, i ? [.5, .4, .72] : [.97, .94, .84], 1, 1, 0, 1.4); if (!i) r.spr('dot', e.x + dx * q, e.y + dy * q, z + 1, 9, 0, STRING, 1, 1, 0, 1); } }}); return true; }
    if (e.k === 'det' && lv >= 5 && !e.gen) rim(fx, 'chainletter', lv, e.x, e.y, Math.min(120, e.r * .9), PAL.ink, {life: .3}); return false;
  },
};
