import {SHAPE as K, PAL} from './gl.js';
import {MORE} from './nightmore.js';
import {every} from './anime.js';
import {LOOK, show, stroke, rim, ride} from './looks.js';
// The steps of anime.js, for abilities whose blow is not one event: what is thrown, swung, orbits, or lies on the street. It is there for seconds,
// so the drawing goes along with it, frame by frame: 2 a smear behind it, 3 the side (two thin strokes, or one broad), 4 copies of it behind, 5 ink where it hits
const TAU = Math.PI * 2, WHITE = [1, 1, 1], DIM = [[.62, .56, .86], [.4, .36, .66]], laid = new WeakSet();
const level = ab => ab.ult ? 6 : ab.rank;
// a stroke behind something that moves along `a`
function wake(r, id, lv, fork, x, y, z, a, L, W, pal, seed) {
  if (lv < 2) return; const c = Math.cos(a), s = Math.sin(a), one = (off, w) => r.fx(K.stroke, x - c * L * .8 - s * off, y - s * L * .8 + c * off, z, L, w, a, .16, seed, LOOK[id].st[0], LOOK[id].st[1] + (lv >> 1), pal, 1, 0);
  if (lv >= 3 && fork === 'a') { one(-W * .6, W * .5); one(W * .6, W * .5); } else one(0, lv >= 3 ? W * 1.35 : W * .85);
}
// ink where it touches somebody. A foe that was hit just now is flashing
function contact(fx, w, of, id, x, y, r, size) {
  if (fx.stageT[id] > fx.t && fx.stageT[id] < fx.t + 6) return; for (const f of w.foes) if (f.flash > .03 && !f.held && !f.dead && (f.x - x) ** 2 + (f.y - y) ** 2 < (r + f.r) ** 2) { every(fx, id, .7); rim(fx, of, 5, (f.x + x) / 2, (f.y + y) / 2, size, PAL.ink, {life: .24, layer: 'air', z: 22}); return; }
}

const DRAW = {
  rubble(r, fx, w, t, ab, lv) {
    let n = 0; for (const s of w.shots) if (s.src === ab.id && s.kind !== 'shard' && r.vis(s) && n++ < 8) {
      const a = Math.atan2(s.vy, s.vx), c = Math.cos(a), q = Math.sin(a), big = s.kind === 'boulder', size = big ? s.r * 2.3 : s.big ? 76 : 40 + 5 * lv, R = size * .5;
      wake(r, ab.id, lv, ab.fork, s.x, s.y, big ? s.r * .6 : 20, a, R * (1.3 + .22 * lv), R * .8, PAL.steel, s.id);
      if (!laid.has(s)) { laid.add(s); if (lv >= 5 && r.giants) { s.house = true; ride(fx, 'corner', () => w.shots.includes(s), u => ({x: s.x, y: s.y, up: big ? s.r : 26, yaw: -a, roll: (c < 0 ? 1 : -1) * u * 7, lean: .3, s: size / 88}), {most: 6}); } if (lv >= 2) { const one = (off, W) => stroke(fx, ab.id, lv, s.x + c * 62 - q * off, s.y + q * 62 + c * off, 18, a, 150, W, PAL.steel, {life: .32}); if (lv >= 3 && ab.fork === 'a') { one(-R * .5, R * .36); one(R * .5, R * .36); } else one(0, Math.min(58, R * (lv >= 3 ? 1.3 : .75))); } }
      if (lv >= 4 && !s.house) for (const i of big ? [1] : [2, 1]) r.spr(big ? 'boulder' : 'slab', s.x - c * R * i * .95, s.y - q * R * i * .95, big ? s.r : 24, size * (1 - i * .07), big ? s.x * .02 - i * .4 : t * 16 + s.id - i * .7, DIM[i - 1], .9, 1, 0, 1);
      if (!big) { r.shadow(s.x, s.y + 4, size * .32, .7); if (!s.house) r.spr('slab', s.x, s.y, 24, size, t * 16 + s.id, WHITE, 1, 1, 0, 1); }
      if (lv >= 5) contact(fx, w, ab.id, 'ink' + s.id % 40, s.x, s.y, s.r, 40 + R * .8);
    }
  },
  debris(r, fx, w, t, ab, lv) {
    const st = ab.st, s = ab.s, p = w.p; if (!(st.on > 0) || st.a === undefined) return;
    for (let ring = 0; ring < (st.outer ? 2 : 1); ring++) for (let i = 0; i < s.n; i++) {
      const way = ring ? -1 : 1, o = s.orbit * (ring ? 1.6 : 1), a = (ring ? -st.a * .8 : st.a) + i / s.n * TAU, at = b => [p.x + Math.cos(b) * o, p.y + Math.sin(b) * o], [x, y] = at(a), back = Math.min(.8, TAU / s.n * .42);
      // the stroke bends round him with the orbit
      if (lv >= 2) { const arc = (q, broad) => r.fx(K.rim, p.x, p.y, 16, q * 1.1, q * 1.1 * way, a - way * back * .55, .3, 1.3, LOOK.debris.rim[0], LOOK.debris.rim[1] + lv + broad * 4, PAL.charge, 1, back * .62); if (lv >= 3 && ab.fork === 'a') { arc(o * 1.1, 0); arc(o * .96, 0); } else if (lv >= 3) r.fx(K.swipe, p.x, p.y, 16, o * 1.13, o * 1.13 * way, a - way * back * .55, .45, i * 3.1 + ring, back * .55, 0, PAL.charge, 1, 0); else arc(o * 1.07, 0); }
      if (lv >= 4) for (const k of s.n > 6 ? [1] : [2, 1]) { const [X, Y] = at(a - way * k * .17); r.spr('chunk', X, Y, 20, s.r * (1.8 - k * .22), t * 3.4 + i - k * .5, DIM[k - 1], .9, 1, 0, 1); }
      if (lv >= 5) contact(fx, w, ab.id, 'inkd' + ring + i, x, y, s.r, 34 + s.r * .6);
    }
    if (lv >= 5) beside(fx, 'debris', 'manhole', () => st.on > 0, u => { const b = -(st.a || 0) * .7, o = s.orbit * (ab.ult ? 1.35 : 1.2); return {x: p.x + Math.cos(b) * o, y: p.y + Math.sin(b) * o, up: 22, yaw: u * 6, lean: .35 + .2 * Math.sin(u * 5), s: ab.ult ? .72 : .4}; });
  },
  ragdoll(r, fx, w, t, ab, lv) {
    const st = ab.st, p = w.p; if (!(st.on > 0) || !st.o) return;
    st.dolls.forEach((D, i) => {
      const a = st.a + i / st.dolls.length * TAU, o = st.o, at = b => [p.x + Math.cos(b) * o * .86, p.y + Math.sin(b) * o * .86], [x, y] = at(a), arc = (q, k, broad) => r.fx(K.rim, p.x, p.y, 18, q * 1.1, q * 1.1, a - k * .8, .3, i * 5, LOOK.ragdoll.rim[0], LOOK.ragdoll.rim[1] + lv, PAL.pile, 1, k), k = .4 + .09 * lv;
      if (lv >= 2) { if (lv >= 3 && ab.fork === 'a') { arc(o * 1.12, k, 0); arc(o * .84, k * .8, 0); } else if (lv >= 3) { r.fx(K.swipe, p.x, p.y, 17, o * 1.3, o * 1.3, a - k * 1.3, .45, i * 5, k * 1.5, 0, PAL.pile, 1, 0); arc(o * .84, k, 0); } else arc(o * 1.08, k, 0); }
      if (lv >= 4) for (const j of [2, 1]) { const b = a - j * .3, [X, Y] = at(b); r.body(D.art, D.size * (1 - j * .16), X, Y, 22, 0, b); }
      if (lv >= 5) contact(fx, w, ab.id, 'inkr' + i, x, y, st.r, 58);
      // a hand from above has hold of him
      if (lv >= 5 && !i) beside(fx, 'ragdoll', 'grip', () => st.on > 0 && st.dolls.length, () => { const [X, Y] = at(st.a), z = ab.ult ? .95 : .5; return {x: X, y: Y - 4, up: 30 + 62 * z, roll: Math.PI - .5 * Math.cos(st.a), lean: .25, s: z}; });
    });
  },
  burningsteps(r, fx, w, t, ab, lv) {
    const p = w.p; for (const z of w.zones) {
      if (z.kind !== 'fire' || !r.vis(z)) continue; const pal = z.cold ? PAL.launch : PAL.haste, left = Math.min(1, (1 - z.t / z.life) * 4);
      if (!laid.has(z)) { laid.add(z); if (z.t < .3) {
        const a = p.face, c = Math.cos(a), s = Math.sin(a), L = 120 + 16 * lv, one = (off, W) => stroke(fx, ab.id, lv, p.x - c * L * .3 - s * off, p.y - s * L * .3 + c * off, 10, a, L, W, pal, {life: .34});
        if (lv >= 2 && !every(fx, 'stepsmear', .1)); else if (lv >= 3 && ab.fork === 'a') { one(-z.r * .4, z.r * .42); one(z.r * .4, z.r * .42); } else if (lv >= 2) one(0, z.r * (lv >= 3 ? 1.3 : .75));
        // the step itself stays in the fire a moment, a pose left behind
        if (lv >= 4 && every(fx, 'stepimage', .3)) { fx.images.push({x: z.x, y: z.y, ang: a, life: .9, late: .6, wait: 0}); if (fx.images.length > 42) fx.images.shift(); }
        show(fx, ab.id, {x: z.x, y: z.y, ang: a, rk: ab.rank, ult: ab.ult}, w);
      } }
      // more tongues, and taller ones, as it grows. Only while the fire is fresh, or a long walk becomes a wall of it
      const fresh = Math.min(1, (1.1 - z.t) * 4); if (fresh > 0) for (let i = 2; i < 2 + Math.min(4, lv - 1); i++) { const u = z.id * 1.3 + i * 2.4, d = z.r * (.3 + .13 * i); r.fx(K.aura, z.x + Math.cos(u) * d, z.y + Math.sin(u) * d, z.r * .32, z.r * .2, z.r * (.3 + .035 * lv) * (z.hot ? 1.3 : 1) * left * fresh, 0, 0, u, 0, 0, pal, .9, 0); }
      if (lv >= 5) contact(fx, w, ab.id, 'inkf' + z.id % 12, z.x, z.y, z.r, 46);
    }
  },
  // two pistons keep time with his fists
  overdrive(r, fx, w, t, ab, lv) { const st = ab.st, p = w.p; if (lv < 5) return; for (const o of [-1, 1]) beside(fx, 'overdrive' + o, 'piston', () => st.on > 0 && !p.dead, u => ({x: p.x + o * (ab.ult ? 62 : 48), y: p.y - 14, up: 0, lean: .3, s: ab.ult ? .8 : .44, sy: .72 + .4 * Math.abs(Math.sin(u * 13 + o)), gone: Math.max(0, .5 - u * 4)})); },
  // the wheel he makes when he spins is a real one
  flywheel(r, fx, w, t, ab, lv) { const st = ab.st, p = w.p; if (lv >= 5) beside(fx, 'flywheel', 'cog', () => st.on > 0 && !p.dead, u => ({x: p.x, y: p.y, up: 3, yaw: -u * 7, s: ab.s.r / (ab.ult ? 60 : 74), sy: ab.ult ? 1.3 : 1, gone: Math.max(0, .5 - u * 3)})); },
  // the blade he has thrown, as big as it cuts
  batblade(r, fx, w, t, ab, lv) { for (const z of w.zones) if (z.kind === 'moon' && z.src === ab.id && r.vis(z)) { if (lv >= 2) { const n = lv >= 3 && ab.fork === 'a' ? 2 : 1; for (let i = 0; i < n; i++) r.fx(K.rim, z.x, z.y, 20, z.r * (1.5 + (lv >= 3 && ab.fork === 'b' ? .4 : 0) - i * .4), z.r * (1.5 + (lv >= 3 && ab.fork === 'b' ? .4 : 0) - i * .4), z.spin + i * 2, .25, z.id, LOOK.batblade.rim[0], LOOK.batblade.rim[1] + (lv >> 1), PAL.steel, .9, 0); } if (lv >= 5 && !z.rang && r.giants) { z.rang = true; ride(fx, 'rang', () => w.zones.includes(z), () => ({x: z.x, y: z.y, up: 26, lean: 1.25, roll: z.spin, s: z.r / (ab.ult ? 56 : 76)}), {most: 8}); } } },
};
// one thing that stays with him for as long as alive() says so
const beside = (fx, key, part, alive, f) => { const g = (fx.rides ||= {})[key]; if (g?.() || !alive() || !fx.r.giants) return; let on = true; fx.rides[key] = () => on && alive(); ride(fx, part, () => alive() || (on = false), f); };
export function drawLasting(r, w, t) { const fx = r.fxs; if (fx && !w.p.dead) for (const ab of w.abilities) (DRAW[ab.id] || MORE[ab.id])?.(r, fx, w, t, ab, level(ab)); }
