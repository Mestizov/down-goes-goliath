import {drawGear, TINT} from './gearfx.js';
import {drawLasting} from './lasting.js';
import {SHAPE as K, PAL} from './gl.js';
import {nightFloor, nightMarks, nightFlying} from './fxnight.js';
import {roomFloor, roomThings, roomArrow} from './roomview.js';
import {oathFloor, oathFlying} from './fxoath.js';
// Everything both views show besides the floor, the crowd and Talus himself. `r` is whichever view is drawing:
//   fx(kind, x, y, z, halfW, halfH, turn, t, seed, p0, p1, palette, alpha, p2)   an effect shape
//   spr(name, x, y, z, size, turn, colour, alpha, mirror, flash, stretch)       a drawn object
//   body(art, size, x, y, z, turn)  a foe that is being thrown about            rise(name, x, y, size, up)  street coming up
//   shadow(x, y, r, a) · text(…) · vis(o) · arrow(o, colour)
const TAU = Math.PI * 2, WHITE = [1, 1, 1], SIZE = {chest: 50, augment: 48, bread: 34, magnet: 34, hush: 32, nova: 44};

// THE CAMERA, for both views. It hangs high over the street, like the source's: he is about a tenth of the picture's height, and walking
// across the picture takes him about 14 seconds; in the source's own demo it is 13.
//   high   how much street fits in the picture (1 is the old, close camera)     pitch, fov   the 3D camera's tilt and lens, in degrees
//   small  how much bigger the little things are drawn, so gems, gifts, marks and numbers can still be read from up there
export const LENS = {high: 2.76, pitch: 70, fov: 24, get small() { return Math.sqrt(this.high); }};
// "make the mobs scale closer to our character size then zoom out" (Christan, 27 December 2026): how much bigger each foe is drawn than it was before that. The small ones most; bosses only
// as much as the camera went back. What can be hit, and how close a foe has to come to hurt, stay the same
export const swell = f => f.boss ? 1.2 : f.r < 18 ? 1.65 : 1.35;
export function frame(a) { const h = LENS.high; let H = 563 * h, W = H * a; if (W < 480 * h) { W = 480 * h; H = W / a; } if (W > 1240 * h) { W = 1240 * h; H = W / a; } return [W, H]; }

// THE HOUR. The run goes from noon to dusk, and Goliath comes out on bare poster paper, where only ink and red are left.
//   hue  what the light does to the street        air  the colour of the shade on everything solid        dusk  the colour of the shadows on the street, and how strong
const HOURS = [[0, {hue: [1, 1, 1], air: [.47, .40, .86], dusk: [.115, .10, .40, .74]}], [270, {hue: [1, .99, 1], air: [.47, .40, .86], dusk: [.115, .10, .40, .74]}], [450, {hue: [1.04, .87, .80], air: [.50, .34, .74], dusk: [.17, .08, .36, .74]}], [660, {hue: [.80, .72, .98], air: [.40, .34, .84], dusk: [.08, .06, .32, .78]}], [840, {hue: [.60, .60, .95], air: [.36, .34, .90], dusk: [.045, .04, .24, .80]}]], END = {hue: [1.14, 1.16, 1.03], air: [.46, .40, .74], dusk: [.05, .035, .10, .86]};
// the full run: a tint for each room instead of the hour
const TINT5 = [[1, 1, 1], [1.05, .95, .80], [.86, 1.04, .94], [1.06, .86, .94], [.92, .90, 1.10]];
export function hour(w) {
  if (w.finale) return END; if (w.full && w.here) return {...HOURS[0][1], hue: TINT5[w.here.i % 5]}; let i = 1; while (i < HOURS.length - 1 && w.t > HOURS[i][0]) i++; const [t0, a] = HOURS[i - 1], [t1, b] = HOURS[i], k = Math.max(0, Math.min(1, (w.t - t0) / (t1 - t0))), m = n => a[n].map((v, j) => v + (b[n][j] - v) * k); return {hue: m('hue'), air: m('air'), dusk: m('dusk')};
}

export function drawFloorFx(r, w, t) {
  const p = w.p; if (w.night) nightFloor(r, w, t); else if (w.oath) oathFloor(r, w, t); if (w.full) roomFloor(r, w, t);
  for (const z of w.zones) {
    const k = z.t / z.life; if (!(z.kind === 'grave' || z.kind === 'front' || r.vis(z))) continue;
    if (z.kind === 'live') r.fx(K.live, z.x, z.y, 0, z.r * 1.06, z.r * 1.06, 0, k, z.id * 1.7, 0, 0, PAL.charge, 1, 0);
    else if (z.kind === 'pit') r.fx(K.ground, z.x, z.y, 0, z.r, z.r, 0, k, z.id, 0, 0, PAL.crack, .9, 0);
    else if (z.kind === 'grave') r.fx(K.ground, z.x + Math.cos(z.ang) * z.len / 2, z.y + Math.sin(z.ang) * z.len / 2, 0, z.len / 2, z.w * .62, z.ang, k, z.id, 1, 0, PAL.charge, .95, 0);
    else if (z.kind === 'epi') { const q = (z.t % z.every) / z.every; r.fx(K.cracks, z.x, z.y, 0, z.r * .96, z.r * .96, 0, Math.min(.7, q * .55), z.id, 9, 0, PAL.tremor, 1, 0); r.fx(K.ground, z.x, z.y, 0, z.r * .34, z.r * .34, 0, k > .9 ? k : 0, z.id, 0, 0, PAL.tremor, 1, 0); r.fx(K.seismic, z.x, z.y, 0, z.r, z.r, 0, .35 + q * .5, z.id, 1, 0, PAL.tremor, .55, 0); }
    else if (z.kind === 'shaky') { const q = (z.t % z.every) / z.every; r.fx(K.ground, z.x, z.y, 0, z.r * .8, z.r * .8, 0, k, z.id, 0, 0, PAL.tremor, .7, 0); r.fx(K.seismic, z.x, z.y, 0, z.r, z.r, 0, .3 + q * .5, z.id, 1, 0, PAL.tremor, .5 * (1 - k * .6), 0); }
    else if (z.kind === 'front') { const q = (z.now || z.r) * 1.04; r.fx(K.slam, z.x, z.y, 0, q, q, 0, .5 + k * .3, z.id, 0, 0, PAL.force, 1, 0); }
  }
  // Fists: the marked foe wears a ring, which closes while he is in punching range of it
  if (w.target && !w.target.dead) { const f = w.target, q = w.ways.fists, s = (f.r + 34 - 12 * q) * (1 + .03 * Math.sin(t * 6)); r.fx(K.tellRound, f.x, f.y, 0, s, s, 0, 0, 0, q, 0, PAL.crack, .55 + .4 * q, 0); }
  if (w.hazards) for (const h of w.hazards) { if (h.kind === 'circle') r.fx(K.tellRound, h.x, h.y, 0, h.r, h.r, 0, 0, 0, h.t / h.dur, 0, PAL.danger, 1, 0); else if (h.kind === 'line') r.fx(K.tellLine, h.x + Math.cos(h.a) * h.len / 2, h.y + Math.sin(h.a) * h.len / 2, 0, h.len / 2, h.w / 2, h.a, 0, 0, h.t / h.dur, 0, PAL.danger, 1, 0); else { const q = h.t < .6 ? 235 : h.r + 16; r.fx(K.wave, h.x, h.y, 0, q, q, h.a, 0, 3, h.gaps, h.open, PAL.danger, h.t < .6 ? .3 + h.t * .6 : Math.min(1, (900 - h.r) / 60), 0); }          // before it sets off, its shape is drawn clear of Goliath so the gaps can be read
  }
  for (const ab of w.abilities) if (ab.id === 'flywheel' && ab.st.on > 0) r.fx(K.wheel, p.x, p.y, 10, ab.s.r, ab.s.r, 0, 0, 0, Math.min(1, ab.st.on * 4), 7, PAL.force, .8, 0);
}

export function drawPickups(r, w, t) {
  if (w.full) roomThings(r, w, t);
  for (const c of w.litter) if (r.vis(c)) { const left = 3 - (w.t - c.t), k = Math.min(1, left / .6), g = 56 + 8 * Math.sin(t * 6); r.fx(K.light, c.x, c.y, 0, g * k, g * k, 0, 0, 0, 0, 0, PAL.tremor, .75, 0); r.shadow(c.x, c.y + 3, 13 * k, .6); r.spr('chunk', c.x, c.y, 13 + Math.abs(Math.sin(t * 4 + c.x)) * 7, 40 * k, c.x, WHITE, 1, 1, 0, 1); }          // Waste Nothing: walk over it and he throws it. It hops in gold light like anything to pick up, and shrinks away: blinking looked like it was about to go off
  let trails = 0;
  for (const q of w.gems) if (r.vis(q)) {
    const bank = q === w.bank, n = bank ? 'gem2' : q.v < 2.4 ? 'gem0' : q.v < 10 ? 'gem1' : 'gem2';
    const age = Math.min(1, Math.max(0, (w.t - (q.born ?? -1)) / .28));
    const arc = Math.sin(age * Math.PI), rush = Math.min(1, q.pull / 650);
    const z = 6 + (q.pull ? rush * 10 : Math.sin(t * 3 + q.x) * 1.6) + arc * 13;
    const size = (bank ? 34 : n === 'gem2' ? 22 : n === 'gem1' ? 16 : 13) * LENS.small;
    if (rush && trails++ < 48) {
      const dx = q.x - w.p.x, dy = q.y - w.p.y, k = (4 + rush * 13) / Math.max(1, Math.hypot(dx, dy));
      for (let j = 2; j > 0; j--) r.spr('dot', q.x + j * dx * k, q.y + j * dy * k,
        z - j, size * (.7 - j * .17), 0, bank ? [1, .74, .22] : [.46, .91, 1], .81 - j * .24, 1, 0, 1);
    }
    r.spr(n, q.x, q.y, z, size * (1 + .22 * arc + .14 * rush), 0, WHITE, 1, 1, 0, 1);
  }
  for (const it of w.items) { if (it.kind === 'gear') { drawGear(r, it, t, LENS.small); continue; } const b = Math.abs(Math.sin(it.t * 3)) * 5, s = SIZE[it.kind] * LENS.small; r.shadow(it.x, it.y + 4, s * .45, .8); if (it.kind === 'chest' || it.kind === 'augment') r.fx(K.light, it.x, it.y, 0, 90, 90, 0, 0, 0, 0, 0, it.kind === 'augment' ? PAL.force : PAL.tremor, .45 + .15 * Math.sin(t * 5), 0); r.spr(it.kind, it.x, it.y, 14 + b, s, 0, WHITE, 1, 1, 0, 1); const g = (t * .6 + it.x * .013) % 1; if (g < .3) r.spr('glint', it.x + s * .26, it.y + 2, 14 + b + s * .3, s * .8 * Math.sin(g / .3 * Math.PI), 0, WHITE, 1, 1, 0, 1); }
  // something is ready to be Unleashed: whoever carries a chest shows it over its head, in gold light
  if (w.ready().length) for (const f of w.foes) if (f.boss && f.chest && !f.augment && !f.dead && r.vis(f)) { const z = (r.top ? r.top(f) : f.r * 3) + 34, q = 1 + .1 * Math.sin(t * 7); r.fx(K.light, f.x, f.y, 0, 150 * q, 150 * q, 0, 0, 0, 0, 0, PAL.tremor, .7, 0); r.spr('chest', f.x, f.y + 4, z, 66 * LENS.small * q, 0, WHITE, 1, 1, 0, 1); }
}

// the charge in a foe shows as energy coming off it
export function drawCharge(r, f, n) { const s = Math.min(1, .45 + f.charge * .05) * f.r * .95, H = s * 1.35, z = f.z + f.r; r.fx(K.aura, f.x, f.y + 2, z + H * .3, s, H, 0, 0, f.id * 1.31, 0, 0, PAL.charge, 1, 0); }

export function drawMarks(r, w, t) {
  if (w.night) nightMarks(r, w, t);
  let n = 0;
  for (const f of w.foes) {
    if (!(f.crack || f.tremorT > 0) || f.held || !r.vis(f) || ++n > 110) continue; const top = r.top ? r.top(f) : f.z + f.r * 2.5 + (f.boss ? 30 : 0);
    if (f.crack) { const k = f.crack / w.crackAt(f); r.spr('crackmark', f.x + (f.tremorT > 0 ? 9 : 0), f.y + 3, r.top ? top : f.z + f.r * 1.2, (9 + 17 * Math.min(1, k) ** 1.5) * (1 + (LENS.small - 1) * .6), r.top ? 0 : f.id % 6, k > .7 && Math.floor(t * 14) % 2 ? [1.3, 1.3, 1.3] : WHITE, k > .5 ? 1 : .6, 1, 0, 1); }
    if (f.tremorT > 0) { const soon = f.tremorT < .6 && !w.aug.slowboil; r.spr('tremormark', f.x + Math.sin(t * (soon ? 60 : 30) + f.id) * (soon ? 3 : 1), f.y + 3, top, (soon ? 25 : 14) * (1 + (LENS.small - 1) * .6), 0, WHITE, soon ? 1 : .65, 1, soon && Math.floor(t * 16) % 2 ? .6 : 0, 1); }
  }
  let ties = 0; for (const c of w.piles) for (let i = 0; i + 1 < c.m.length && ties < 200; i++) { const m = c.m[i], q = c.m[i + 1], dx = q.x - m.x, dy = q.y - m.y, zz = (m.z + q.z) / 2, d = Math.hypot(dx, dy); if (d > 520 || !(r.vis(m) || r.vis(q))) continue; ties++; r.fx(K.tie, m.x + dx / 2, m.y + dy / 2, zz + 13, d / 2 + 6, 11, Math.atan2(dy, dx), 0, i * 1.7, 0, 0, PAL.pile, 1, 0); }
}

// a foe under his arm (Headlock) kicks there; one he throws over his head (Suplex) goes up and behind him
export function drawHeld(r, w, f, t) {
  const ab = w.abilities.find(a => a.st === f.held), p = w.p, a = p.anim; if (!ab || !r.body) return; if (ab.id === 'headlock') { r.body(f.art, f.size * f.T.scale * .92, p.x + (f.x - p.x) * 1.7, p.y + (f.y - p.y) * 1.7 + 5, 46 + 3 * Math.sin(t * 21 + f.id), 0, p.face + Math.PI + .25 * Math.sin(t * 17 + f.id)); return; }
  if (ab.id !== 'suplex') return; const k = a?.src === 'suplex' && a.name === 'right' ? Math.min(1, (w.t - a.t) / a.dur) : 1, up = Math.sin(Math.min(1, k * 1.15) * Math.PI * .62), an = a?.ang ?? p.face, back = Math.max(0, k - .55) * 90, d = (1 - k) * 40 - back; r.shadow(p.x + Math.cos(an) * d, p.y + Math.sin(an) * d, f.r, .6); r.body(f.art, f.size * f.T.scale, p.x + Math.cos(an) * d, p.y + Math.sin(an) * d, 20 + 104 * up, 0, an + Math.PI * k);
}

export function drawFlying(r, w, t) {
  const p = w.p; drawLasting(r, w, t); if (w.night) nightFlying(r, w, t); else if (w.oath) oathFlying(r, w, t);
  // what an Unleashed ability throws, swings or spins has no blast to edge in gold, so gold light goes under it
  const won = new Set(); for (const ab of w.abilities) if (ab.ult) { won.add(ab.id); const o = !(ab.st.on > 0) ? 0 : ab.id === 'debris' ? ab.s.orbit * 1.6 : ab.id === 'ragdoll' ? ab.st.o : ab.id === 'flywheel' ? ab.s.r : ab.id === 'overdrive' ? 90 : 0; if (o) r.fx(K.light, p.x, p.y, 0, o * 1.45, o * 1.45, 0, 0, 0, 0, 0, PAL.tremor, .42, 0); }
  if (won.size) for (const s of w.shots) if (won.has(s.src) && r.vis(s)) r.fx(K.light, s.x, s.y, 0, s.r * 2.6, s.r * 2.6, 0, 0, 0, 0, 0, PAL.tremor, .6, 0);
  for (const s of w.shots) {
    if (s.kind === 'knife' || s.kind === 'bat' || s.kind === 'crescent' || !r.vis(s)) continue; const an = Math.atan2(s.vy, s.vx), c = Math.cos(an), q = Math.sin(an);
    if (s.kind === 'flame') r.fx(K.swipe, s.x - c * s.r, s.y - q * s.r, 26, s.r * 2, s.r * 2, an, .34 + (Math.floor(t * 14) % 2) * .06, s.id, .95, 0, PAL.charge, 1, 0);
    else if (s.kind === 'boulder') { r.shadow(s.x, s.y + 4, s.r, .9); if (!s.house) r.spr('boulder', s.x, s.y, s.r, s.r * 2.3, s.x * .02, WHITE, 1, 1, 0, 1); }
    else if (s.kind === 'body') { r.shadow(s.x, s.y + 3, 15, .7); r.fx(K.aura, s.x - c * 24, s.y - q * 24, 24, 17, 36, an - Math.PI / 2, 0, s.id, 0, 0, PAL[s.col || 'tremor'], 1, 1); r.body(s.art, s.size, s.x, s.y, 24, t * 17 * (c < 0 ? -1 : 1)); }
    else if (s.kind === 'chunk') { r.fx(K.aura, s.x - c * 16, s.y - q * 16, 22, 15, 30, an - Math.PI / 2, 0, s.id, 0, 0, PAL.charge, 1, 1); r.spr('chunk', s.x, s.y, 22, 36, t * 14, WHITE, 1, 1, 0, 1); }
    else if (s.kind === 'slab') { if (s.src === 'rubble' || s.drawn && r.giants) continue; r.spr('slab', s.x, s.y, 24, s.big ? 76 : 46, t * 16 + s.id, WHITE, 1, 1, 0, 1); } else r.spr('shard', s.x, s.y, 20, 30, an, WHITE, 1, 1, 0, 1);
  }
  for (const b of w.bullets) if (r.vis(b)) { const an = Math.atan2(b.vy, b.vx); r.fx(K.light, b.x, b.y, 0, 34, 34, 0, 0, 0, 0, 0, PAL.danger, .8, 0); r.fx(K.aura, b.x - Math.cos(an) * 10, b.y - Math.sin(an) * 10, 24, 17, 32, an - Math.PI / 2, 0, b.id || 1, 0, 0, PAL.danger, 1, 1); r.fx(K.spark, b.x, b.y, 24, 17, 17, t * 9, .3, 1, 6, 0, PAL.danger, 1, 1); }          // danger is the only thing in this colour
  for (const ab of w.abilities) { const s = ab.s, st = ab.st; if (ab.silent) continue;
    if (ab.id === 'debris' && st.on > 0 && st.a !== undefined) for (let ring = 0; ring < (st.outer ? 2 : 1); ring++) for (let i = 0; i < s.n; i++) { const a = (ring ? -st.a * .8 : st.a) + i / s.n * TAU, o = s.orbit * (ring ? 1.6 : 1), x = p.x + Math.cos(a) * o, y = p.y + Math.sin(a) * o, d = a + (ring ? -1 : 1) * Math.PI / 2; r.shadow(x, y + 3, 13, .55); r.fx(K.aura, x - Math.cos(d) * 14, y - Math.sin(d) * 14, 20, 12, 24, d - Math.PI / 2, 0, i * 3.1 + ring, 0, 0, PAL.charge, 1, 1); r.spr('chunk', x, y, 20 + Math.sin(t * 5 + i) * 3, s.r * 1.9, t * 3.4 + i, WHITE, 1, 1, 0, 1); }
    if (ab.id === 'ragdoll' && st.on > 0 && st.o) st.dolls.forEach((D, i) => { const a = st.a + i / st.dolls.length * TAU, x = p.x + Math.cos(a) * st.o * .86, y = p.y + Math.sin(a) * st.o * .86; r.fx(K.swipe, p.x, p.y, 20, st.o + st.r * .5, st.o + st.r * .5, a - .62, .62, i, .62, 0, PAL.pile, .8, 0); r.shadow(x, y + 3, 16, .7); r.body(D.art, D.size, x, y, 26, 0, a); });
  }
  if (p.guards > 0 && !p.dead && !w.night && !w.oath) for (let i = 0; i < p.guards; i++) { const a = t * 1.8 + i / p.guards * TAU, back = Math.sin(a) < 0; r.spr('pip', p.x + Math.cos(a) * 44, p.y + Math.sin(a) * 44, 44, back ? 17 : 21, 0, back ? [.7, .7, .78] : WHITE, 1, 1, 0, 1); }
}

// the light in his fists. `hands`: [x, y, z] each
export function drawFists(r, w, fx, hands, over) {
  const p = w.p, full = w.force >= 100, n = w.abilities.reduce((n, a) => n + (a.ult ? 1 : 0), 0); if (n && !p.dead && Math.random() < .05 + n * .05) { const a = Math.random() * TAU; fx.p('mote', p.x + Math.cos(a) * 26, p.y + Math.sin(a) * 26, {z: 6, vz: 60 + Math.random() * 90, size: 7 + n, life: .7, c: [1, .85, .35]}); }          // he smoulders gold, more with every ability Unleashed
  if (p.dead || !(over || full)) return; const pal = over ? PAL.charge : PAL.force, big = over ? 1.25 : 1;
  hands.forEach(([x, y, z], i) => { r.fx(K.light, x, y, z + .01, 36 * big, 36 * big, 0, 0, 0, 0, 0, pal, .6, 1); if (Math.random() < .3) fx.p('mote', x + (Math.random() - .5) * 12, y, {z: z + (Math.random() - .5) * 8, vx: -p.vx * .25, vz: 70 + Math.random() * 60, size: 6 + Math.random() * 6 * big, life: .3}); if (over) r.fx(K.aura, x, y + 1, z + 9, 13, 18, 0, 0, i * 5.3 + 1, 0, 0, PAL.charge, .95, 0); });
}
export function drawArrows(r, w) { if (w.full) roomArrow(r, w); const ripe = w.ready().length > 0, gold = [1.5, 1.2, .45]; for (const it of w.items) if (it.kind === 'gear') r.arrow(it, TINT[it.gear.rar]); else if (it.kind === 'chest' || it.kind === 'augment') r.arrow(it, it.kind === 'augment' ? [1, .6, .18] : ripe && w.t % .5 < .25 ? [2, 1.8, 1] : [1, .82, .34]); for (const f of w.foes) if (f.boss && !f.T.still) r.arrow(f, ripe && f.chest && !f.augment ? gold : [1, .25, .45]); }
export const overdriven = w => w.abilities.some(a => a.id === 'overdrive' && a.st.on > 0);
