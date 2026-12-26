import {SHAPE as K, PAL} from './gl.js';
import {MORE} from './nightmore.js';
import {every} from './anime.js';
import {LOOK, show, stroke, rim, ride, stand, PART} from './looks.js';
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
  // ── what stands in the street, and what he throws of it: really there at every rank, bigger and with more round it as it grows
  stopsign(r, fx, w, t, ab, lv) { for (const s of w.shots) if (s.src === ab.id && s.big && r.vis(s)) { const a = Math.atan2(s.vy, s.vx); s.drawn = true; r.shadow(s.x, s.y + 4, s.r, .8); wake(r, ab.id, Math.max(2, lv), ab.fork, s.x, s.y, 26, a, s.r * (1.9 + .2 * lv), s.r * .9, PAL.crack, s.id); stand(fx, 'bentsign', s.x, s.y, {up: 28, yaw: t * 17 + s.id, lean: .35, s: s.r / 44 * (ab.ult ? 1.3 : 1)}); if (lv >= 5) contact(fx, w, ab.id, 'inks' + s.id % 8, s.x, s.y, s.r, 60); } },
  manholecover(r, fx, w, t, ab, lv) { for (const s of w.shots) if (s.src === ab.id && s.cover && r.vis(s)) {
    const a = Math.atan2(s.vy, s.vx), c = Math.cos(a), q = Math.sin(a), R = s.r * (ab.ult ? 1.35 : 1.1), ends = s.a0 !== undefined && Math.abs(Math.atan2(Math.sin(a - s.a0), Math.cos(a - s.a0))) > .5; s.drawn = true; s.a0 = a;
    if (ends) { rim(fx, ab.id, lv, s.x, s.y, R * (1.5 + .12 * lv), PAL.crack, {life: .3}); fx.sparks(s.x, s.y, 20, 4 + lv, 460, [1, .85, .5]); }
    r.shadow(s.x, s.y + 4, R, .8); wake(r, ab.id, Math.max(2, lv), ab.fork, s.x, s.y, 20, a, R * (1.6 + .3 * lv), R * .8, PAL.steel, s.id); stand(fx, PART.cover, s.x, s.y, {up: R * .75, yaw: -a, roll: -t * 9, lean: .85, s: R / 50}); if (lv >= 4) for (let i = 1; i <= (ab.ult ? 3 : 2); i++) stand(fx, PART.cover, s.x - c * R * i * .8, s.y - q * R * i * .8, {up: R * .75, yaw: -a, roll: -t * 9 + i * .5, lean: .85, s: R / 50 * (1 - .1 * i), gone: .3 + .18 * i, dye: [.62, .55, .8]});
    if (lv >= 5) contact(fx, w, ab.id, 'inkc' + s.id % 8, s.x, s.y, s.r, 56);
  } },
  // a real cable: every piece of it follows the one before, a little late
  loosecable(r, fx, w, t, ab, lv) {
    const st = ab.st, p = w.p, L = st.len || ab.s.len; for (const [i, c] of (st.c || []).entries()) {
      const n = Math.max(3, Math.round(L / 46)), seg = L / n, bend = Math.max(-1.1, Math.min(1.1, c.v * .16)), way = Math.cos(c.a), th = .8 + .05 * lv; let x = p.x, y = p.y, ex, ey; const pts = [];
      for (let k = 0; k < n; k++) { const u = k / (n - 1), b = c.a - bend * (u - .45) * 1.7 + .13 * Math.sin(t * 7 + k * 1.9 + i * 2); ex = x + Math.cos(b) * seg; ey = y + Math.sin(b) * seg; pts.push([x, y, b]); x = ex; y = ey; }
      pts.forEach(([X, Y, b], k) => stand(fx, k === n - 1 ? PART.tip : PART.cable, X, Y, {up: 7 + (k ? 0 : 20), roll: k ? 0 : -Math.atan2(20, seg), yaw: -b, sx: seg / 100, sy: th, s: 1}));
      const a = pts[n - 1][2]; r.fx(K.light, x, y, 0, 40 + 5 * lv, 40 + 5 * lv, 0, 0, 0, 0, 0, PAL.charge, .7, 0); if (Math.random() < .3 + .07 * lv) fx.sparks(x, y, 8, 2, 300, [1, .8, .35]);
      // the stroke lies along the cable, only while it whips
      const fast = Math.min(1, Math.abs(c.v) * L / 420); if (lv >= 2 && fast > .25) { const q = Math.sign(c.v), arc = (o, pal, k) => r.fx(K.stroke, p.x + Math.cos(c.a - q * o) * L * .62, p.y + Math.sin(c.a - q * o) * L * .62, 12, L * .5, (16 + 3 * lv) * k * fast, c.a - q * o, .2, i * 3 + Math.floor(t * 12), LOOK.loosecable.st[0], LOOK.loosecable.st[1] + (lv >> 1), pal, 1, 0); arc(.2, PAL.charge, lv >= 3 && ab.fork === 'b' ? 1.7 : 1); if (lv >= 3 && ab.fork === 'a') arc(.42, PAL.charge, .7); if (lv >= 4) arc(.6, PAL.ink, .8); }
      if (lv >= 5) { contact(fx, w, ab.id, 'inkl' + i, x, y, 40, 60); if (every(fx, 'livetip' + i, ab.ult ? .3 : .5)) rim(fx, ab.id, lv, x, y, ab.ult ? 84 : 56, PAL.charge, {life: .3, minor: true}); }
    }
  },
  fusebox(r, fx, w, t, ab, lv) { for (const z of w.zones) if (z.kind === 'fusebox' && r.vis(z)) { const u = Math.min(1, z.t / .12), beat = Math.max(0, 1 - (z.every - z.k) * 5), s = (.66 + .05 * lv + (ab.ult ? .25 : 0)) * (1 + .1 * beat); r.shadow(z.x, z.y + 2, 24 * s, .8); if (lv >= 3) r.fx(K.rim, z.x, z.y, 0, 34 + 8 * lv + 14 * beat, 34 + 8 * lv + 14 * beat, t * .6, .3, z.id, LOOK.fusebox.rim[0], LOOK.fusebox.rim[1] + (lv >> 1), PAL.charge, .55 + .45 * beat, 0); stand(fx, PART.box, z.x, z.y, {up: -70 * s * (1 - u) + (u === 1 ? 0 : 6), lean: .22, yaw: .25, roll: beat * .1 * Math.sin(t * 60), s, gone: Math.max(0, (z.t - z.life + .25) * 3.6)}); if (Math.random() < .2) fx.sparks(z.x, z.y + 6, 34 * s, 1, 220, [1, .85, .4]); } },
  jumpercables(r, fx, w, t, ab, lv) { for (const z of w.zones) if (z.kind === 'cables') { const l = z.list.filter(f => !f.dead && f.clamp === z); if (l.length < 2) continue; if (!laid.has(z)) { laid.add(z); let x = 0, y = 0; for (const f of l) { x += f.x / l.length; y += f.y / l.length; } show(fx, ab.id, {k: 'hooked', x, y, rk: ab.rank, ult: ab.ult}, w); }
    const jolt = Math.max(0, 1 - (z.every - z.k) * 6), H = f => 14 + f.r * 1.1 + (f.z || 0), k = .8 + .05 * lv; l.forEach((f, i) => { const g = l[(i + 1) % l.length]; stand(fx, PART.clamp, f.x + 4, f.y + 6, {up: H(f), roll: -.6 + .25 * jolt * Math.sin(t * 70), lean: .3, s: (.3 + f.r * .008) * k}); if (l.length === 2 && i) return; const dx = g.x - f.x, dy = g.y - f.y, d = Math.hypot(dx, dy) || 1, up = H(f), rise = H(g) - up; if (d > 900) return; stand(fx, PART.cord, f.x, f.y + 6, {up, yaw: -Math.atan2(dy, dx), roll: Math.atan2(rise, d), sx: Math.hypot(d, rise) / 100, sy: Math.max(.25, Math.min(1.1, 60 / d)) * (1 - .5 * jolt), s: k}); if (lv >= 2 && jolt > 0) r.fx(K.stroke, f.x + dx / 2, f.y + dy / 2, up - 8, d / 2, (13 + 3 * lv) * jolt, Math.atan2(dy, dx), .2, z.id + i, LOOK.jumpercables.st[0], LOOK.jumpercables.st[1] + (lv >> 1), PAL.charge, 1, 0); if (lv >= 4 && jolt > .5 && every(fx, 'jolt' + f.id, .3)) rim(fx, ab.id, lv, f.x, f.y, 36 + f.r, PAL.ink, {life: .22, minor: true}); }); } },
  compactcar(r, fx, w, t, ab, lv) { for (const z of w.zones) if (z.kind === 'car' && r.vis(z)) {
    const a = z.a, c = Math.cos(a), q = Math.sin(a), s = z.r / 58, fast = Math.min(1, (z.v || 0) / 420), sq = z.t < .12 ? .7 + z.t * 2.5 : 1; z.yaw ??= -a + .5; if (fast > 0) z.yaw += Math.atan2(Math.sin(-a - z.yaw), Math.cos(-a - z.yaw)) * .3; r.shadow(z.x, z.y + 4, z.r * 1.05, .9);
    if (fast > .1) { wake(r, ab.id, Math.max(2, lv), ab.fork, z.x, z.y, 14, a, z.r * (1.6 + .2 * lv) * fast, z.r * .9, PAL.launch, z.id); if (lv >= 4) for (let i = 1; i <= (ab.ult ? 3 : 2); i++) stand(fx, PART.car, z.x - c * z.r * i * .8 * fast, z.y - q * z.r * i * .8 * fast, {yaw: z.yaw, s, gone: .34 + .18 * i, dye: [.6, .75, 1.3]}); }
    stand(fx, PART.car, z.x, z.y, {yaw: z.yaw, lean: .1, s, sy: sq, up: fast > .1 ? Math.abs(Math.sin(t * 26)) * 3 : 0, roll: fast ? .03 * Math.sin(t * 30) : 0, gone: z.rolls ? 0 : Math.max(0, (z.t - z.life + .3) * 3)}); if (z.bait && every(fx, 'alarm' + z.id, .5)) rim(fx, ab.id, lv, z.x, z.y, z.r * 1.8, PAL.launch, {life: .5}); if (lv >= 5 && fast > .1) contact(fx, w, ab.id, 'inkv', z.x + c * z.r, z.y + q * z.r, z.r, 74);
  } },
  hydrant(r, fx, w, t, ab, lv) { for (const z of w.zones) if (z.kind === 'hydrant' && r.vis(z)) {
    const u = Math.min(1, z.t / .1), off = Math.max(0, (z.t - z.life + .3) * 3), h = (.5 + .035 * lv) * Math.min(1.15, z.r / 80) * (1 + .1 * Math.sin(t * 23 + z.id)) * (1 - off * .8), s = .62 + .02 * lv; if (z.wet) r.fx(K.light, z.x, z.y, 0, z.wet * 1.15, z.wet * 1.15, 0, 0, 0, 0, 0, PAL.launch, .45, 0);
    r.fx(K.rim, z.x, z.y, 0, z.r * 1.08, z.r * 1.08, -t * .5, .25 + .1 * Math.sin(t * 8), z.id, LOOK.hydrant.rim[0], LOOK.hydrant.rim[1] + lv, PAL.launch, .8, 0); if (lv >= 3) r.fx(K.rim, z.x, z.y, 0, z.r * (ab.fork === 'b' ? 1.4 : .62), z.r * (ab.fork === 'b' ? 1.4 : .62), t * .7, .3, z.id + 3, LOOK.hydrant.rim[0], LOOK.hydrant.rim[1] + lv, PAL.launch, .6, 0);
    r.shadow(z.x, z.y + 2, 20, .7); stand(fx, PART.plug, z.x, z.y, {lean: .2, s, up: -30 * (1 - u), roll: .05 * Math.sin(t * 50), gone: off}); stand(fx, PART.jet, z.x, z.y, {up: 58 * s, yaw: t * 3 + z.id, s: h, sy: u * (1 + .14 * Math.sin(t * 31 + z.id)), gone: .12 + off * .8}); if (lv >= 4 && !ab.ult) stand(fx, PART.jet, z.x, z.y, {up: 40 * s, yaw: -t * 2, s: h * 1.2, sy: u * .5, gone: .5 + off * .4, dye: [.7, .85, 1.3]});
  } },
  punchingbag(r, fx, w, t, ab, lv) { for (const b of ab.st.bags || []) { const f = b.f; if (f.dead || f.bag !== b || !r.vis(f)) continue; if (b.last !== b.hits) { b.last = b.hits; b.hitAt = t; } const age = t - (b.hitAt ?? -9), sway = Math.sin(age * 15) * Math.exp(-age * 3) * .22, s = (.62 + f.r * .013) * (f.boss ? 1.5 : 1) * (1 + .03 * lv + (ab.ult ? .2 : 0)); stand(fx, 'bagrig', f.x, f.y - 6, {s, lean: .12, roll: sway, sx: 1 + Math.abs(sway) * .3});
    if (age < .2 && b.hits) { if (lv >= 2) r.fx(K.rim, f.x, f.y, 0, ab.s.r * (.7 + 1.6 * age), ab.s.r * (.7 + 1.6 * age), 0, .2 + age, b.hits, LOOK.punchingbag.rim[0], LOOK.punchingbag.rim[1] + lv, PAL.tremor, 1, 0); if (lv >= 5 && every(fx, 'bag' + f.id, .3)) for (const o of ab.ult ? [0, 2.1, 4.2] : [0, Math.PI]) stroke(fx, ab.id, lv, f.x + Math.cos(o + b.hits) * ab.s.r * .6, f.y + Math.sin(o + b.hits) * ab.s.r * .6, 26, o + b.hits, ab.s.r, 34, PAL.ink, {life: .24}); }
  } },
  dumpster(r, fx, w, t, ab, lv) { for (const z of w.zones) if (z.kind === 'dumpster' && r.vis(z)) {
    const s = z.r / 62 * (1 + .03 * lv), n = z.list.filter(f => !f.dead).length, go = z.to || z.to2, roll = go ? .04 * Math.sin(t * 24) : n ? .02 * Math.sin(t * 40) : 0, x = z.x, y = z.y, sq = z.t < .1 ? .75 + z.t * 2.5 : 1; r.shadow(x, y + 5, z.r, .9);
    if (go && lv >= 2) { const a = Math.atan2(go.y - y, go.x - x); wake(r, ab.id, lv, ab.fork, x, y, 12, a, z.r * 1.9, z.r * .8, PAL.pile, z.id); } if (lv >= 3) r.fx(K.rim, x, y, 0, z.r * 1.35, z.r * 1.35, 0, .3 + .08 * Math.sin(t * 6), z.id, LOOK.dumpster.rim[0], LOOK.dumpster.rim[1] + (lv >> 1), PAL.pile, .8, 0);
    let i = 0; for (const f of z.list) if (!f.dead && i < 6) { const q = i++, bob = Math.abs(Math.sin(t * 9 + q * 1.7)) * 9; r.body(f.art, f.size * f.T.scale * .86, x + ((q % 3) - 1) * 29 * s, y + (q > 2 ? 8 : -9), 30 * s + bob, .3 * Math.sin(t * 7 + q)); }
    stand(fx, PART.bin, x, y, {s, sy: sq, roll, lean: .06}); stand(fx, PART.lid, x, y - 37 * s, {up: 62 * s, lean: -1.75 + .1 * Math.sin(t * 13) * (n > 0), roll, s});
  } },
  // what he is still walking off hangs on him: a plaster, bigger the more there is of it
  walkitoff(r, fx, w, t, ab, lv) { const p = w.p, k = Math.min(1, (w.owed || 0) / (p.maxHp * .35)); if (!(k > .01)) return; const a = p.moving ? Math.atan2(p.vy, p.vx) : p.face, c = Math.cos(a), s = Math.sin(a), R = 56 + 34 * k + 4 * lv; r.fx(K.rim, p.x, p.y, 0, R, R, t * .8, .3 + .06 * Math.sin(t * 9), 2, LOOK.walkitoff.rim[0], LOOK.walkitoff.rim[1] + (lv >> 1), PAL.force, .5 + .5 * k, 0); if (p.moving) wake(r, ab.id, lv, ab.fork, p.x - c * 26, p.y - s * 26, 16, a, 40 + 50 * k, 20 + 12 * k, PAL.force, 4); if (lv >= 5) beside(fx, 'walkitoff', 'plaster', () => w.owed > .5 && !p.dead, u => ({x: p.x - Math.cos(p.face) * 40, y: p.y - Math.sin(p.face) * 40, up: 136, roll: .1 * Math.sin(u * 6), lean: .4, s: (ab.ult ? 1.1 : .62) * (.7 + .3 * Math.min(1, w.owed / (p.maxHp * .35))) * Math.min(1, u * 8)}), ab.ult ? {} : {shade: true, dye: [.62, .55, .75], line: [1, .62, .2]}); },
  // the blade he has thrown, as big as it cuts
  batblade(r, fx, w, t, ab, lv) { for (const z of w.zones) if (z.kind === 'moon' && z.src === ab.id && r.vis(z)) { if (lv >= 2) { const n = lv >= 3 && ab.fork === 'a' ? 2 : 1; for (let i = 0; i < n; i++) r.fx(K.rim, z.x, z.y, 20, z.r * (1.5 + (lv >= 3 && ab.fork === 'b' ? .4 : 0) - i * .4), z.r * (1.5 + (lv >= 3 && ab.fork === 'b' ? .4 : 0) - i * .4), z.spin + i * 2, .25, z.id, LOOK.batblade.rim[0], LOOK.batblade.rim[1] + (lv >> 1), PAL.steel, .9, 0); } if (lv >= 5 && !z.rang && r.giants) { z.rang = true; ride(fx, 'rang', () => w.zones.includes(z), () => ({x: z.x, y: z.y, up: 26, lean: 1.25, roll: z.spin, s: z.r / (ab.ult ? 56 : 76)}), {most: 8}); } } },
};
// one thing that stays with him for as long as alive() says so
const beside = (fx, key, part, alive, f, o) => { const g = (fx.rides ||= {})[key]; if (g?.() || !alive() || !fx.r.giants) return; let on = true; fx.rides[key] = () => on && alive(); ride(fx, part, () => alive() || (on = false), f, o); };
export function drawLasting(r, w, t) { const fx = r.fxs; if (fx) fx.stands.length = 0; if (fx && !w.p.dead) for (const ab of w.abilities) (DRAW[ab.id] || MORE[ab.id])?.(r, fx, w, t, ab, level(ab)); }
