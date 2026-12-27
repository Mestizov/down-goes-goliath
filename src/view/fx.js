import {SHAPE as K, PAL} from './gl.js';
import {KW} from '../data/keywords.js';
import {LENS} from './stage.js';
import {nightEvent} from './fxnight.js';
import {oathEvent} from './fxoath.js';
import {stage, grow, kwOf} from './anime.js';
import {LOOK, stroke, rim} from './looks.js';
import {BY_ID} from '../data/abilities.js';
import {gearEvent, TINT} from './gearfx.js';
// Turns what the simulation says happened into drawings, for the flat view and the 3D one alike: everything has a real height (z).
// House rules, from the references: the brightest moment sits in the first quarter of an effect; it dies by breaking up, not by
// fading; white is saved for contact; danger owns pink-red and nothing of Talus's uses it; and there is a light budget, so
// when the screen is full, new effects skip their flash and come in thinner.
const TAU = Math.PI * 2, R = Math.random, rr = (a, b) => a + R() * (b - a), CH = 30;          // CH: the height of a fist
const kwPal = {crack: PAL.crack, charge: PAL.charge, launch: PAL.launch, tremor: PAL.tremor, pile: PAL.pile, force: PAL.force, burn: PAL.charge, knife: PAL.steel, slash: PAL.slash, shadow: PAL.shade, mark: PAL.eye, detonate: PAL.det, cut: PAL.blade, devour: PAL.maw, rush: PAL.haste, image: PAL.haste, veil: PAL.veil};
const rgb = Object.fromEntries(Object.entries(KW).map(([k, v]) => [k, v.rgb])); rgb.gear = [1, .88, .72];

const bright = c => { const m = 1 / Math.max(c[0], c[1], c[2], .01); return m > 1 ? c.map(v => v * m) : c; };
// Events that belong to a keyword, not to the ability that set them off: these look the same whoever does them. Everything else is drawn with the ability's own stroke and rim
const KEYED = new Set(['num', 'shatter', 'boom', 'crash', 'quake', 'det', 'ambush', 'mark', 'markend', 'letout', 'devour', 'rush', 'burst', 'full', 'veil', 'unveil', 'tick', 'hungry', 'block', 'level', 'hurt', 'die', 'dead', 'unleash', 'stand', 'shade', 'shadego', 'finish', 'cross', 'image', 'eaten', 'howl']), keyed = e => KEYED.has(e.k) || e.shade && (e.k === 'sheathed' || e.k === 'dashed');
const ROUND = new Map([[K.slam, 1.25], [K.seismic, 1], [K.swirl, 1], [K.blast, 1.1], [K.glass, .8]]), ARC = new Set([K.swipe, K.cone, K.cut]), OWNS = {shadowslash: K.cut, lastbreath: K.cut, firstcut: K.cut, roar: K.cone, crater: K.cracks, epicenter: K.cracks, earthquake: K.cracks, faultline: K.cracks};
export class FX {
  constructor(r) { this.r = r; this.set = {shake: 1, flash: 1, nums: true}; this.clear(); }
  clear() { this.ground = []; this.air = []; this.top = []; this.parts = []; this.nums = []; this.props = []; this.wait = []; this.trauma = 0; this.kx = this.ky = 0; this.zoom = 0; this.freeze = 0; this.rest = 0; this.red = 0; this.lum = 0; this.t = 0; this.gilt = 0; this.dark = 0; this.images = []; this.sound = []; this.giants = []; this.stands = []; this.stepT = {}; this.stageT = {}; this.clashT = 0; this.recent = []; this.holes = []; this.look = null; this.rides = {}; this.burst = null; this.pickups = 0; this.drops = 0; this.nextDrop = this.nextGem = this.nextKill = 0; this.pitch = 0; this.rich = false; this.collector = this.dropAt = null; }
  // ── building blocks
  s(layer, kind, x, y, z, hw, hh, o) {
    const me = this.look; if (me) { const l = LOOK[me.src], mine = OWNS[me.src] === kind, n = (me.ult ? 6 : me.rk || 1) >> 1; if (mine) ; else if (kind === K.cracks) return null; else if (ROUND.has(kind)) { hw *= ROUND.get(kind); hh = hw; kind = K.rim; o = {...o, p0: l.rim[0], p1: l.rim[1] + n, p2: 0}; } else if (ARC.has(kind)) { kind = K.rim; o = {...o, p0: l.rim[0], p1: l.rim[1] + n, p2: Math.min(3.14, o.p0 || 3.14)}; } else if (kind === K.punch) { kind = K.stroke; hh *= .8; o = {...o, p0: l.st[0], p1: l.st[1] + (l.st[1] > 1 ? n : 0)}; } }
    const L = this[layer]; if (L.length > (layer === 'ground' ? 150 : 130)) { if (o.minor) return null; L.splice(0, 8); } let a = o.alpha ?? 1, t0 = o.t0 || 0; const area = hw * hh * 3 / (1000 * 563); if (layer !== 'ground' && !o.key) { if (this.lum > .32) { a *= .62; t0 = Math.max(t0, .2); } if (this.lum > .7 && o.minor) return null; this.lum += area * a; } const e = {kind, x, y, z, hw, hh, rot: o.rot || 0, t: t0 * o.life, life: o.life, seed: o.seed ?? R() * 40, p0: o.p0 || 0, p1: o.p1 || 0, p2: o.p2 || 0, pal: o.pal ?? 0, alpha: a, follow: o.follow || null, grow: o.grow || 0, rev: !!o.rev}; L.push(e); return e; }
  after(d, fn) { this.wait.push({t: this.t + d, fn}); }
  p(spr, x, y, o) { if (this.parts.length > 520) return; this.parts.push({spr, x, y, z: o.z || 0, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, rot: o.rot || 0, vr: o.vr || 0, w: o.size || 14, k: o.k || 1, t: 0, life: o.life || .5, g: o.g || 0, drag: o.drag || 0, c: o.c || [1, 1, 1], a: o.a ?? 1, end: o.end ?? 0, rest: o.rest || 0, stretch: o.stretch || 1}); }
  // ordinary hits come many times a second in a late build, so together they only shake the screen this much. The rare big moments go all the way
  shake(n, ax = 0, ay = 0) { const top = n >= .8 ? 1 : .5, k = v => Math.max(-9, Math.min(9, v)); this.trauma = Math.max(this.trauma, Math.min(top, this.trauma + n)); this.kx = k(this.kx + ax); this.ky = k(this.ky + ay); }
  // The game stops for a moment, and the player with it, so only for what happens a few times a run: an Unleashing, a boss falling, a screen-clearing pickup, the end.
  // It did so for every heavy blow, up to twice a second. Those keep their shake, sparks, rubble and sound, and the foe they hit squashes harder (scene.js, foe).
  hold(sec) { if (sec < .1 || this.rest > 0 && sec < .16) return; this.rest = 3; this.after(.05, () => { this.freeze = Math.max(this.freeze, sec); }); }
  rocks(x, y, n, r, v = 1, big = 1) { for (let i = 0; i < n; i++) { const a = R() * TAU, d = rr(.2, 1) * r; this.p('rock' + (i & 3), x + Math.cos(a) * d * .6, y + Math.sin(a) * d * .6, {vx: Math.cos(a) * rr(40, 150) * v, vy: Math.sin(a) * rr(30, 110) * v, vz: rr(150, 380) * v, g: 1050, rot: R() * 6, vr: rr(-12, 12), size: rr(9, 20) * big, life: rr(.7, 1.3), rest: .5}); } }
  dust(x, y, n, r, pal = PAL.dust, size = 26) { for (let i = 0; i < n; i++) { const a = i / n * TAU + R() * .6, d = r * rr(.75, 1), z = rr(.7, 1.25) * size; this.s('air', K.puff, x + Math.cos(a) * d, y + Math.sin(a) * d, z * .4, z, z, {life: rr(.32, .55), pal, minor: true, alpha: .92, grow: .5}); } }
  sparks(x, y, z, n, v, c, ang = null, spread = TAU) { for (let i = 0; i < n; i++) { const a = (ang ?? 0) + (R() - .5) * spread, q = rr(.4, 1) * v; this.p('spark', x, y, {z, vx: Math.cos(a) * q, vy: Math.sin(a) * q, rot: a, size: rr(12, 26), life: rr(.12, .28), drag: 5, c, a: 0, stretch: 1.3}); } }
  slam(x, y, r, o = {}) {
    const pal = o.pal ?? PAL.force, big = Math.min(1.6, r / 130), heavy = !o.small;
    this.s('ground', K.cracks, x, y, 0, r * .92, r * .92, {life: heavy ? 4.5 : 1.4, pal, p0: 7 + Math.floor(R() * 4), minor: !heavy});
    this.s('ground', K.slam, x, y, 0, r * 1.06, r * 1.06, {life: heavy ? .46 : .3, pal, key: heavy});
    this.rocks(x, y, Math.round((heavy ? 9 : 3) * big * (o.burst ? 1.7 : 1)), r * .7, heavy ? 1 : .7, heavy ? 1.1 : .8); this.dust(x, y, heavy ? 5 : 2, r * .95, PAL.dust, heavy ? 17 * big : 13);
    if (heavy) { this.shake(.2 + .16 * big + (o.burst ? .22 : 0), 0, 5 + 5 * big); this.zoom += .012 * big * (o.burst ? 2 : 1); }
    if (o.burst) { this.after(.07, () => this.s('ground', K.slam, x, y, 0, r * 1.32, r * 1.32, {life: .5, pal: PAL.force, key: true})); this.sparks(x, y, 14, 16, 620, [1, .72, .3]); this.s('ground', K.light, x, y, 0, r * 1.7, r * 1.7, {life: .3, pal: PAL.force, alpha: .7}); this.hold(.085); }
    else if (heavy && r > 95) this.hold(.04);
  }
  spark(x, y, z, r, pal = PAL.force, o = {}) { this.s('air', K.spark, x, y, z, r, r, {life: .2, pal, rot: R() * 6, p0: o.n || 7, ...o}); }
  charge(x, y, n, r) { for (let i = 0; i < n; i++) { const a = R() * TAU, d = R() * r; this.p('mote', x + Math.cos(a) * d, y + Math.sin(a) * d, {vx: rr(-40, 40), vy: rr(-20, 20), vz: rr(80, 240), g: 160, rot: rr(-.4, .4), size: rr(7, 14), life: rr(.35, .8)}); } }
  bigFist(e, lv, o) { const c = Math.cos(e.ang), s = Math.sin(e.ang), k = c < 0 ? -1 : 1; this.p('fist' + lv, e.x + c * 34, e.y + s * 34, {z: CH, vx: c * e.r * 5.2, vy: s * e.r * 5.2, drag: 5, rot: e.ang, size: o.size, life: .2, end: 1.15, k}); for (let i = 1; i <= o.ghosts; i++) this.after(i * .024, () => this.p('ghost', e.x + c * 26, e.y + s * 26, {z: CH, vx: c * e.r * 4.6, vy: s * e.r * 4.6, drag: 5, rot: e.ang, size: o.size * .92, life: .2, a: 0, c: [.62, .62, .62], k})); }

  // whatever an Unleashed ability does has a gold edge to it
  gild(e) { if (this.t < (this.gilt || 0)) return; this.gilt = this.t + .09; const r = Math.min(e.r, 460); this.s('ground', K.light, e.x, e.y, 0, r * 1.25, r * 1.25, {life: .3, pal: PAL.tremor, alpha: .3, minor: true}); this.sparks(e.x, e.y, 14, 7, 560, [1, .86, .4]); }
  // ── one event from the simulation
  // An immediate contact, then one accent at three and another at eight inside a short sweep.
  finishMob(e, w) {
    const hero = w.hero || 'talus', a = Math.atan2(e.y - w.p.y, e.x - w.p.x);
    const pal = w.night ? PAL.slash : w.oath ? PAL.haste : PAL.force;
    const tint = w.night ? [.78,.56,1] : w.oath ? [.48,.8,1] : [1,.68,.22];
    if (!this.burst || this.t - this.burst.start > .32) this.burst = {start: this.t, n: 0};
    const n = ++this.burst.n;
    if (n === 3 || n === 8) {
      const big = n === 8, r = big ? 92 : 61;
      this.sound.push([hero + (big ? 'Rush' : 'Pack'), 1]);
      this.s('ground', K.slam, e.x, e.y, 0, r, r, {life: .31, pal, alpha: .68 * this.set.flash, minor: true});
      this.sparks(e.x, e.y, e.r, big ? 12 : 7, big ? 330 : 245, tint);
      this.shake(big ? .15 : .075);
      this.nextKill = this.t + .095;
    } else if (this.t >= this.nextKill) {
      this.sound.push([hero + 'Kill', n === 1 ? .92 : .66]);
      this.nextKill = this.t + .075;
      if (w.night || w.oath) {
        const angle = a + (w.night ? .6 : -.78);
        this.p('spark', e.x, e.y, {z: e.r, life: .15, rot: angle, size: w.oath ? 30 : 19,
          stretch: w.oath ? 2.8 : 2, c: tint, a: 0});
        if (w.night) this.sparks(e.x, e.y, e.r, 3, 188, tint, a, .8);
      } else this.rocks(e.x, e.y, 3, e.r, .7, .65);
    }
  }
  rewards() {
    if (this.drops && this.t >= this.nextDrop) {
      const e = this.dropAt;
      this.sound.push(['drop', this.drops > 1 ? .64 : .43]);
      this.spark(e.x, e.y, 13, 12, PAL.tremor, {minor: true, alpha: .62 * this.set.flash});
      this.nextDrop = this.t + .115;
    }
    this.drops = 0;
    if (!this.pickups || this.t < this.nextGem) return;
    const p = this.collector, big = this.rich || this.pickups >= 4;
    this.pitch = this.t - this.nextGem > .43 ? 0 : Math.min(6, this.pitch + 1);
    this.sound.push([big ? 'haul' : 'gem', big ? 1 : .8, 1 + .053 * this.pitch]);
    const r = big ? 35 : 19, pal = big ? PAL.tremor : PAL.launch;
    this.s('ground', K.slam, p.x, p.y, 0, r, r, {life: .16, pal, minor: true, alpha: .62 * this.set.flash});
    this.sparks(p.x, p.y, 12, big ? 7 : 3, big ? 145 : 85, big ? [1,.83,.34] : [.48,.9,1]);
    this.nextGem = this.t + .074;
    this.pickups = 0; this.rich = false;
  }
  event(e, w) { if (e.src && !kwOf.has(e.src)) kwOf.set(e.src, BY_ID[e.src]?.home); if (!stage(this, e, w)) { this.look = LOOK[e.src] && !keyed(e) ? e : null; this.draw(e, w); this.look = null; } grow(this, e, w); }
  draw(e, w) {
    if (e.k === 'gear') return gearEvent(this, e, w);
    const p = w.p, pal = kwPal[e.kw] ?? PAL.force, S = this.sound, lv = w.force >= 100 ? 2 : w.force >= 45 ? 1 : 0;
    if (e.ult && e.r && !e.small) this.gild(e); if (w.night ? nightEvent(this, e, w) : w.oath && oathEvent(this, e, w)) return;
    switch (e.k) {
      case 'num': return this.number(e);
      // his fists
      case 'swipe': { const big = e.n === 2, q = big ? 1.25 : 1.08, x = e.x + Math.cos(e.ang) * e.r * .72, y = e.y + Math.sin(e.ang) * e.r * .72; this.s('air', K.swipe, e.x, e.y, CH, e.r * q, e.r * q * (e.n === 1 ? -1 : 1), {life: big ? .27 : .2, rot: e.ang, p0: big ? 1.25 : 1.02, pal: PAL.force, key: true}); this.spark(x, y, CH, big ? 46 : 30); this.sparks(x, y, CH, 4, 420, [1, .75, .4], e.ang, 1.6); this.shake(.05, Math.cos(e.ang) * 3, Math.sin(e.ang) * 3); S.push(['punch', big ? 1 : .6]); return; }
      case 'jab': { if (e.src === 'piledriver') { const c = Math.cos(e.ang), s = Math.sin(e.ang); this.s('air', K.punch, e.x - c * 34, e.y - s * 34, CH, 52, 24, {life: .2, rot: e.ang, pal: PAL.crack, key: true}); this.s('ground', K.slam, e.x, e.y, 0, 30, 30, {life: .3, pal: PAL.crack}); this.spark(e.x, e.y, CH, 26, PAL.force, {life: .13}); this.shake(.03); S.push(['punch', .7]); return; } const c = Math.cos(e.ang), s = Math.sin(e.ang), k = c < 0 ? -1 : 1, ox = rr(-15, 15), oz = CH + rr(-17, 17); this.p('fist' + lv, e.x + ox - c * 20, e.y - s * 20, {z: oz, vx: c * 260, vy: s * 260, rot: e.ang, size: 46 + e.r * .35, life: .09, end: 1, k}); if (R() < .6) this.p('ghost', e.x + ox - c * 44, e.y - s * 44, {z: oz, vx: c * 300, vy: s * 300, rot: e.ang, size: 42, life: .1, a: 0, c: [.7, .7, .7], k}); this.spark(e.x + ox, e.y, oz, 22 + e.r * .3, PAL.force, {life: .13}); this.shake(.022); S.push(['jab', 1]); return; }
      case 'punch': { const c = Math.cos(e.ang), s = Math.sin(e.ang), q = e.full, l = q >= 1 ? 2 : q > .4 ? 1 : 0; this.s('air', K.punch, e.x + c * e.r * .5, e.y + s * e.r * .5, CH, e.r * .56, e.w * (.8 + .35 * q), {life: .28, rot: e.ang, pal: PAL.force, key: true}); this.bigFist(e, l, {size: 58 + 44 * q, ghosts: 2 + l}); this.spark(e.x + c * e.r * .8, e.y + s * e.r * .8, CH, 44 + 40 * q, PAL.force, {key: true}); this.shake(.1 + .2 * q, c * (6 + 8 * q), s * (6 + 8 * q)); if (q >= 1) this.hold(.05); S.push(['punch', 1.1 + q * .5]); return; }
      case 'lash': { const c = Math.cos(e.ang), s = Math.sin(e.ang); this.s('air', K.punch, e.x + c * e.r / 2, e.y + s * e.r / 2, CH, e.r / 2, e.w * .9, {life: .26, rot: e.ang, pal: PAL.pile, key: true}); this.s('air', K.swipe, e.x, e.y, CH, e.r * 1.02, e.r * 1.02, {life: .24, rot: e.ang, p0: .34, pal: PAL.pile, key: true}); if (e.src !== 'clothesline') this.bigFist(e, lv, {size: 64, ghosts: 3}); this.shake(.08, c * 5, s * 5); S.push(['whoosh', 1], ['punch', .7]); return; }
      case 'hook': if (e.src === 'pinball') { this.s('ground', K.slam, e.x, e.y, 0, 46, 46, {life: .3, pal: PAL.tremor}); this.spark(e.x, e.y, CH, 34, PAL.tremor, {minor: true}); this.shake(.03); S.push(['jab', 1.2]); return; } this.s('air', K.spark, e.x, e.y, CH + 6, 42, 42, {life: .2, pal: PAL.launch, p0: 6, rot: R() * 6}); this.p('fist' + lv, e.x, e.y, {z: 14, vz: 420, drag: 6, rot: -Math.PI / 2, size: 58, life: .16, end: 1.1}); this.p('ghost', e.x, e.y, {z: 2, vz: 380, rot: -Math.PI / 2, size: 54, life: .16, a: 0, c: [.6, .6, .6]}); this.sparks(e.x, e.y, CH, 5, 420, [.7, .92, 1]); S.push(['punch', .9]); return;
      case 'ding': this.spark(e.x, e.y, CH, 34, PAL.tremor, {minor: true}); this.s('ground', K.seismic, e.x, e.y, 0, e.r * 1.6, e.r * 1.6, {life: .22, pal: PAL.tremor, minor: true, p0: 1}); this.shake(.02); S.push(['jab', 1.2]); return;
      case 'grab': this.s('air', K.swirl, e.x, e.y, 20, 60, 60, {life: .25, pal: PAL.pile}); S.push(['whoosh', .8]); return;
      // Slams
      case 'ram': { const c = Math.cos(e.ang), s = Math.sin(e.ang); this.s('air', K.punch, e.x, e.y, CH, e.r * 1.1, e.r * .9, {life: .2, rot: e.ang, pal: PAL.charge, minor: true}); this.dust(e.x, e.y, 2 + Math.min(4, e.n), e.r * .5, PAL.dust, 20); this.sparks(e.x + c * 10, e.y + s * 10, CH, 5, 420, [1, .6, .25], e.ang, 1.2); S.push(['thud', .8]); return; }
      case 'stomp': this.s('ground', K.cracks, e.x, e.y, 0, e.r, e.r, {life: 1.3, pal: PAL.tremor, p0: e.n * 3, minor: true}); this.s('ground', K.seismic, e.x, e.y, 0, e.r, e.r, {life: .45, pal: PAL.tremor, alpha: .8}); this.rocks(e.x, e.y, 3 + e.n, e.r * .6, .7, .7); S.push(['thud', .7 + e.n * .1]); return;
      case 'slam': this.slam(e.x, e.y, e.r, {small: e.small, burst: e.burst, pal: e.quake ? PAL.tremor : e.sky ? PAL.launch : e.links ? PAL.pile : PAL.force}); if (e.sky && !e.src) this.props.push({spr: 'fist' + lv, down: true, x: e.x, y: e.y, z0: 0, t: .14, life: .14, size: e.r * 1.1, stay: .2, side: 0}); S.push([e.small ? 'thud' : 'slam', e.burst ? 1.3 : 1]); return;
      case 'fall': this.s('ground', K.tellRound, e.x, e.y, 0, e.r, e.r, {life: e.t, pal: PAL.force, alpha: .55, p1: 1}); this.props.push({spr: 'boulder', x: e.x, y: e.y, z0: 620, t: 0, life: e.t, size: e.r * .95, trail: PAL.charge, side: rr(-160, 160)}); return;
      case 'fist': this.s('ground', K.tellRound, e.x, e.y, 0, e.r, e.r, {life: e.t, pal: PAL.tremor, alpha: .5, p1: 1}); this.props.push({spr: 'fist' + Math.max(1, lv), down: true, x: e.x, y: e.y, z0: 520, t: 0, life: e.t, size: e.r * 2.3, stay: .3, side: 0, ghost: true}); return;
      case 'fastball': this.s('ground', K.tellRound, e.x, e.y, 0, e.r, e.r, {life: e.t, pal: PAL.pile, alpha: .5, p1: 1}); this.props.push({spr: 'slab', art: e.art, asize: e.size, x: e.x, y: e.y, x0: e.x0, y0: e.y0, arc: 150, t: 0, life: e.t, size: 62, stay: 0, side: 0}); S.push(['whoosh', 1]); return;
      case 'line': { const c = Math.cos(e.ang), s = Math.sin(e.ang), big = e.fault; this.s('ground', K.fault, e.x + c * e.r / 2, e.y + s * e.r / 2, 0, e.r / 2 * 1.04, e.w * .78, {life: big ? 1.15 : .7, rot: e.ang, pal: e.burst ? PAL.force : PAL.crack, key: true}); const n = Math.round(e.r / 55); for (let i = 1; i <= n; i++) this.after(i / n * .16, () => { const d = i / n * e.r; this.rocks(e.x + c * d, e.y + s * d, big ? 2 : 1, e.w * .4, .8, .9); if (i % 2) this.dust(e.x + c * d, e.y + s * d, 2, e.w * .4, PAL.dust, 20); }); if (big) { this.shake(e.burst ? .5 : .3, c * 7, s * 7); this.hold(e.burst ? .08 : .035); S.push(['slam', 1.1]); } else S.push(['thud', .8]); return; }
      case 'upheave': this.s('ground', K.cracks, e.x, e.y, 0, e.r * 1.05, e.r * 1.05, {life: 2.4, pal: PAL.launch, p0: 7, minor: true}); this.s('ground', K.slam, e.x, e.y, 0, e.r, e.r, {life: .3, pal: PAL.launch}); if (!e.src || e.src === 'upheaval') this.props.push({kind: 'pillar', x: e.x, y: e.y, t: 0, life: .5, size: e.r * 1.5}); this.rocks(e.x, e.y, 4, e.r * .6, 1, .9); this.dust(e.x, e.y, 3, e.r * .7, PAL.dust, 18); this.shake(.09, 0, 3); S.push(['slam', .7]); return;
      case 'leap': this.dust(e.x, e.y, 5, 44, PAL.dust, 15); this.s('ground', K.cracks, e.x, e.y, 0, 56, 56, {life: 1.6, pal: PAL.launch, p0: 6}); this.rocks(e.x, e.y, 4, 26); this.shake(.12); S.push(['whoosh', 1]); return;
      // energy and air
      case 'ignite': this.s('air', K.blast, e.x, e.y, 12, e.r * 1.05, e.r * 1.05, {life: .5, pal: PAL.charge, key: true}); this.s('ground', K.light, e.x, e.y, 0, e.r * 1.4, e.r * 1.4, {life: .35, pal: PAL.charge, alpha: .55}); this.charge(e.x, e.y, Math.min(16, 4 + e.r / 14), e.r); this.shake(.12 + e.r / 900); if (e.burst) this.hold(.08); S.push(['boom', 1]); return;
      case 'live': this.s('ground', K.slam, e.x, e.y, 0, e.r, e.r, {life: .34, pal: PAL.charge}); this.s('ground', K.light, e.x, e.y, 0, e.r * 1.6, e.r * 1.6, {life: .3, pal: PAL.charge, alpha: .7}); this.charge(e.x, e.y, 5, e.r); this.rocks(e.x, e.y, 2, e.r * .5, .7, .8); this.shake(.05); S.push(['fire', .7]); return;
      case 'roar': if (e.arc > 6) this.s('ground', K.seismic, e.x, e.y, 0, e.r * 1.05, e.r * 1.05, {life: .5, pal: PAL.charge, key: true}); this.s('air', K.cone, e.x, e.y, CH - 8, e.r * 1.1, e.r * 1.1, {life: .46, rot: e.ang, p0: e.arc > 6 ? 3.2 : e.arc / 2, pal: PAL.charge, key: true}); this.charge(e.x + Math.cos(e.ang) * e.r * .5, e.y + Math.sin(e.ang) * e.r * .5, 9, e.r * .6); this.shake(.24, Math.cos(e.ang) * 6, Math.sin(e.ang) * 6); S.push(['roar', 1]); return;
      case 'clap': { const c = Math.cos(e.ang), s = Math.sin(e.ang); if (e.imp) this.s('air', K.swirl, e.x + c * 95, e.y + s * 95, 16, e.r * .8, e.r * .8, {life: .34, pal: PAL.launch, key: true}); this.s('air', K.cone, e.x, e.y, CH - 8, e.r * 1.12, e.r * 1.12, {life: .34, rot: e.ang, p0: e.arc / 2, pal: PAL.launch, key: true}); this.spark(e.x + c * 44, e.y + s * 44, CH, 62, PAL.launch, {n: 9, key: true}); this.sparks(e.x + c * 44, e.y + s * 44, CH, 9, 640, [.7, .92, 1], e.ang, e.arc); this.shake(.24, c * 9, s * 9); this.hold(.04); S.push(['clap', 1]); return; }
      case 'pull': this.s('ground', K.swirl, e.x, e.y, 0, e.r * 1.05, e.r * 1.05, {life: .42, pal: PAL.pile, key: true}); this.shake(.12); S.push(['pull', 1]); return;
      case 'snap': this.s('air', K.glass, e.x, e.y, 24, e.r * 1.6, e.r * 1.6, {life: .32, pal: PAL.pile, key: true}); this.sparks(e.x, e.y, 24, 10, 520, [.85, .9, 1]); this.shake(.2); S.push(['snap', 1]); return;
      case 'unleash': this.s('top', K.lines, p.x, p.y, 0, 640, 400, {life: .7, pal: PAL.tremor, key: true, alpha: .8 * this.set.flash}); this.s('ground', K.light, p.x, p.y, 0, 520, 520, {life: .7, pal: PAL.tremor, alpha: .9}); for (let i = 0; i < 3; i++) this.after(i * .11, () => this.s('ground', i ? K.seismic : K.slam, p.x, p.y, 0, 230 + i * 130, 230 + i * 130, {life: .6, pal: PAL.tremor, key: true})); this.s('ground', K.cracks, p.x, p.y, 0, 210, 210, {life: 4.5, pal: PAL.tremor, p0: 11}); this.sparks(p.x, p.y, 24, 26, 760, [1, .86, .4]); this.rocks(p.x, p.y, 16, 120, 1.3, 1.2); this.shake(.9); this.zoom += .05; this.hold(.16); this.after(.05, () => S.push(['burst', 1.2], ['roar', 1.2])); return;
      case 'ring': { if (e.back) { this.s('ground', K.seismic, e.x, e.y, 0, e.r * 1.03, e.r * 1.03, {life: .55, pal: PAL.crack, key: true, rev: true}); S.push(['pull', .8]); return; } if (e.big) { this.s('ground', K.seismic, e.x, e.y, 0, e.r * 1.03, e.r * 1.03, {life: e.last ? .8 : .55, pal: PAL.tremor, key: true}); this.s('ground', K.cracks, e.x, e.y, 0, Math.min(190, e.r * .5), Math.min(190, e.r * .5), {life: 2, pal: PAL.tremor, p0: 9}); this.rocks(e.x, e.y, 5, 40); this.shake(e.last ? .6 : .14); if (e.last) { this.s('ground', K.light, e.x, e.y, 0, 420, 420, {life: .5, pal: PAL.tremor, alpha: .5}); this.hold(.07); } S.push([e.last ? 'quake' : 'slam', e.last ? 1.4 : .8]); } else { this.s('ground', K.seismic, e.x, e.y, 0, e.r, e.r, {life: .34, pal: PAL.tremor, p0: 1, minor: true}); this.rocks(e.x, e.y, 1, 16, .7, .8); S.push(['thud', .5]); } return; }
      // the guard
      case 'wheel': this.s('air', K.swipe, e.x, e.y, 20, e.r * 1.1, e.r * 1.1, {life: .3, pal: PAL.force, p0: 3.1, key: true}); S.push(['guard', .8]); return;
      case 'immovable': this.slam(e.x, e.y, e.r * .8, {small: true, pal: e.kw === 'tremor' ? PAL.tremor : PAL.force}); this.s('ground', K.seismic, e.x, e.y, 0, e.r * 1.1, e.r * 1.1, {life: .5, pal: e.kw === 'tremor' ? PAL.tremor : PAL.force, key: true}); this.shake(.22); S.push(['slam', .9]); return;
      case 'payback': { const q = .6 + e.hurt; rim(this, 'payback', e.ult ? 6 : e.rk || 1, e.x, e.y, e.r * 1.05, PAL.force, {life: .42, key: true}); for (let i = 0, n = 5 + Math.round(5 * e.hurt); i < n; i++) { const b = i / n * TAU + .2; stroke(this, 'payback', e.ult ? 6 : e.rk || 1, e.x + Math.cos(b) * e.r * .66, e.y + Math.sin(b) * e.r * .66, 20, b, e.r * .7, 38, e.hurt > .5 ? PAL.charge : PAL.force, {life: .34, key: true}); } this.rocks(e.x, e.y, Math.round(5 * q), e.r * .5); this.shake(.18 + .3 * e.hurt); if (e.hurt > .5) this.hold(.05); S.push(['roar', .7 + e.hurt * .6]); return; }
      case 'stand': this.s('top', K.lines, e.x, e.y, 0, 640, 400, {life: .5, pal: PAL.force, key: true, alpha: .85 * this.set.flash}); this.s('air', K.blast, e.x, e.y, 20, e.r, e.r, {life: .6, pal: PAL.force, key: true}); this.shake(.8); this.hold(.2); S.push(['burst', 1.3], ['roar', 1.3]); return;
      // payoffs
      case 'boom': this.s('air', K.blast, e.x, e.y, 12, e.r * 1.08, e.r * 1.08, {life: .4, pal: PAL.charge, minor: e.n < 4}); this.charge(e.x, e.y, 2 + Math.min(6, e.n / 2), e.r * .5); if (e.n >= 8) this.shake(.05); S.push(['boom', Math.min(1, .4 + e.n / 12)]); return;
      case 'shatter': this.s('air', K.glass, e.x, e.y, 14, e.r * 1.18, e.r * 1.18, {life: .34, pal: PAL.crack, minor: true}); for (let i = 0; i < 4; i++) { const a = R() * TAU; this.p('shard', e.x, e.y, {z: 10, vx: Math.cos(a) * rr(80, 260), vy: Math.sin(a) * rr(60, 200), vz: rr(60, 230), g: 850, rot: R() * 6, vr: rr(-14, 14), size: rr(14, 24), life: rr(.4, .7)}); } S.push(['shatter', .7]); return;
      case 'spit': this.spark(e.x, e.y, CH, 30, PAL.danger, {minor: true}); S.push(['whoosh', .5]); return;
      case 'crash': this.s('ground', K.slam, e.x, e.y, 0, e.r * 1.1, e.r * 1.1, {life: .32, pal: PAL.launch, minor: true}); this.rocks(e.x, e.y, 2, e.r * .4, .6, .7); this.dust(e.x, e.y, 2, e.r * .6, PAL.dust, 15); this.shake(.02, 0, .8); S.push(['thud', .45]); return;
      case 'quake': this.s('ground', K.seismic, e.x, e.y, 0, e.r, e.r, {life: .42, pal: PAL.tremor, minor: true, p0: 1, alpha: e.echo ? .6 : .95}); if (!e.echo) { this.s('ground', K.cracks, e.x, e.y, 0, e.r * .5, e.r * .5, {life: 1.2, pal: PAL.tremor, p0: 6, minor: true}); this.rocks(e.x, e.y, 2, e.r * .3, .8, .8); } this.shake(.015); S.push(['thud', .6]); return;
      case 'arc': { const n = 5, c = rgb[e.kw] || [1, 1, 1], a = Math.atan2(e.y2 - e.y, e.x2 - e.x), l = Math.hypot(e.x2 - e.x, e.y2 - e.y); if (e.kw === 'tremor') { this.s('ground', K.fault, (e.x + e.x2) / 2, (e.y + e.y2) / 2, 0, l / 2, 30, {life: .4, rot: a, pal: PAL.tremor, minor: true}); return; } for (let i = 0; i < n; i++) this.p('spark', e.x + Math.cos(a) * l / n * (i + .5) + rr(-5, 5), e.y + Math.sin(a) * l / n * (i + .5) + rr(-5, 5), {z: 18, rot: a + rr(-.4, .4), size: l / n * 1.3, life: .16, c, a: 0}); return; }
      case 'burst': this.s('top', K.lines, e.x, e.y, 0, 640, 400, {life: .3, pal: PAL.force, key: true, alpha: .5 * this.set.flash}); this.s('ground', K.light, e.x, e.y, 0, 300, 300, {life: .3, pal: PAL.force, alpha: .8}); this.zoom += .03; S.push(['burst', 1]); return;
      case 'full': this.s('ground', K.seismic, p.x, p.y, 0, 110, 110, {life: .45, pal: PAL.force, key: true, follow: p}); this.sparks(p.x, p.y, CH + 8, 10, 380, [1, .7, .25]); S.push(['full', 1]); return;
      // what happens to him, and to them
      case 'die': { const z = e.r * 1.9; if (e.big) { this.s('air', K.blast, e.x, e.y, e.r * .8, z * 2.4, z * 2.4, {life: .6, pal: PAL.launch, key: true}); this.s('ground', K.slam, e.x, e.y, 0, z * 2.6, z * 2.6, {life: .55, pal: PAL.force, key: true}); this.rocks(e.x, e.y, 16, z, 1.2, 1.3); this.shake(.5); this.hold(.11); S.push(['bossdie', 1]); return; } this.s('air', K.puff, e.x, e.y, e.r * .8, z, z, {life: .3, pal: w.night ? PAL.slash : w.oath ? PAL.haste : PAL.force, minor: true, alpha: .76}); this.p('dot', e.x + rr(-8, 8), e.y, {z: e.r, vz: 90, vx: rr(-60, 60), g: 200, size: 7, life: .35, c: [.45, .95, 1], a: 0}); this.finishMob(e, w); return; }
      case 'block': this.spark(e.x, e.y, CH, 72, PAL.force, {n: 9, key: true}); for (let i = 0; i < 5; i++) { const a = R() * TAU; this.p('pip', e.x, e.y, {z: CH, vx: Math.cos(a) * 190, vy: Math.sin(a) * 140, vz: rr(80, 220), g: 850, rot: R() * 6, vr: rr(-12, 12), size: 14, life: .5}); } this.shake(.2); this.hold(.05); S.push(['block', 1]); return;
      case 'hurt': this.spark(e.x, e.y, CH, 54, PAL.danger, {key: true}); this.red = Math.min(1, .45 + e.v / 40); this.shake(.26 + e.v / 120); S.push(['hurt', 1]); return;
      case 'dead': this.s('air', K.spark, e.x, e.y, CH, 150, 150, {life: .4, pal: PAL.danger, key: true, p0: 9}); this.shake(.8); this.hold(.25); S.push(['dead', 1]); return;
      case 'level': this.s('ground', K.seismic, p.x, p.y, 0, 150, 150, {life: .7, pal: PAL.launch, key: true, follow: p}); return;
      case 'take': if (e.what === 'gear') { this.sparks(e.x, e.y, 20, 9, 260, TINT[e.rar]); S.push(['gear', 1, 1 + e.rar * .06]); return; } this.p('glint', e.x, e.y, {z: 10, size: 60, life: .25, vr: 5, a: 0}); this.sparks(e.x, e.y, 10, 8, 300, [1, .95, .8]); S.push([{bread: 'eat', magnet: 'magnet', hush: 'hush', nova: 'burst'}[e.what] || 'chest', 1]); if (e.what === 'nova') { this.s('ground', K.slam, e.x, e.y, 0, 620, 620, {life: .8, pal: PAL.force, key: true}); this.shake(.6); this.hold(.1); } if (e.what === 'hush') this.s('ground', K.seismic, e.x, e.y, 0, 700, 700, {life: 1, pal: PAL.launch, key: true}); return;
      case 'xpDrop':
        if (!this.drops++) this.dropAt = e;
        return;
      case 'gem':
        this.pickups++; this.rich ||= e.v >= 10; this.collector = p;
        return;
      case 'lamp': this.s('air', K.glass, e.x, e.y, 46, 50, 50, {life: .3, pal: PAL.tremor}); this.s('air', K.light, e.x, e.y, 40, 120, 120, {life: .4, pal: PAL.tremor, alpha: .6}); S.push(['shatter', .8]); return;
      // Goliath
      case 'finale': this.shake(1); this.s('top', K.lines, p.x, p.y, 0, 640, 400, {life: .6, pal: PAL.danger, key: true, alpha: .7 * this.set.flash}); S.push(['quake', 1.6]); return;
      case 'giantslam': this.s('ground', K.slam, e.x, e.y + 40, 0, 190, 190, {life: .4, pal: PAL.danger, key: true}); this.rocks(e.x, e.y + 50, 8, 120, 1.2, 1.4); this.shake(.4, 0, 8); S.push(['giantSlam', 1.15]); return;
      case 'giantcrack': this.s('air', K.glass, e.x, e.y, 110, 330, 330, {life: .6, pal: PAL.danger, key: true}); this.s('ground', K.slam, e.x, e.y, 0, 330, 330, {life: .6, pal: PAL.force, key: true}); this.rocks(e.x, e.y, 22, 90, 1.4, 1.5); this.shake(1); this.hold(.16); S.push(['giantBreak', 1.15]); return;
      case 'hazard': { const h = e.h; if (h.kind === 'circle') { this.s('ground', K.slam, h.x, h.y, 0, h.r * 1.08, h.r * 1.08, {life: .4, pal: PAL.danger, key: true}); this.rocks(h.x, h.y, 5, h.r * .5); this.shake(.14); } else if (h.kind === 'line') { this.s('ground', K.fault, h.x + Math.cos(h.a) * h.len / 2, h.y + Math.sin(h.a) * h.len / 2, 0, h.len / 2, h.w * .8, {life: .7, rot: h.a, pal: PAL.danger, key: true}); this.shake(.1); } S.push(['slam', .8]); return; }
      case 'won': for (let i = 0; i < 7; i++) this.after(i * .16, () => { const a = R() * TAU, d = rr(0, 90); this.s('air', i % 2 ? K.blast : K.glass, e.x + Math.cos(a) * d, e.y, 100 + Math.sin(a) * d, 150 + i * 26, 150 + i * 26, {life: .6, pal: i % 2 ? PAL.force : PAL.tremor, key: true}); this.rocks(e.x, e.y, 14, 80, 1.5, 1.6); this.shake(.5); }); this.shake(1); this.hold(.3); S.push(['giantFall', 1.2]); return;
      case 'flood': S.push(['warn', .8]); return;
      case 'wall': this.shake(.2); S.push(['warn', .8]); return;
      case 'boss': S.push(['warn', 1]); return;
    }
  }
  number(e) {
    if (!this.set.nums || e.kw === 'burn') return; const N = this.nums; for (let i = N.length - 1; i >= 0 && i > N.length - 26; i--) { const q = N[i]; if (q.t < .13 && q.kw === e.kw && Math.abs(q.x - e.x) < 24 && Math.abs(q.y - e.y) < 24) { q.v += e.v; q.t = Math.min(q.t, .04); return; } }
    if (N.length > 64) { if (e.v < 40 && !e.big) return; N.shift(); } N.push({x: e.x + rr(-5, 5), y: e.y, z: 36, v: e.v, kw: e.kw, big: e.big, t: 0, vx: rr(-16, 16)});
  }

  update(dt) { // dt of real time; most drawings slow almost to a stop during a hold
    this.rewards(); this.rest -= dt; const q = this.freeze > 0 ? dt * .12 : dt; this.t += q; this.lum = Math.max(0, this.lum - dt * 2.6); this.red = Math.max(0, this.red - dt * 2.2); this.dark = Math.max(0, this.dark - dt * 1.5); this.trauma = Math.max(0, this.trauma - dt * 1.9); this.zoom *= Math.exp(-dt * 9); const e = Math.exp(-dt * 13); this.kx *= e; this.ky *= e;
    if (this.wait.length) { const due = this.wait.filter(a => a.t <= this.t); if (due.length) { this.wait = this.wait.filter(a => a.t > this.t); for (const a of due) a.fn(); } }
    for (const L of [this.ground, this.air, this.top]) { let n = 0; for (const s of L) { s.t += q; if (s.t >= s.life) continue; if (s.follow) { s.x = s.follow.x; s.y = s.follow.y; } L[n++] = s; } L.length = n; }
    let n = 0; for (const s of this.parts) { s.t += q; if (s.t >= s.life) continue; if (s.drag) { const d = Math.exp(-s.drag * q); s.vx *= d; s.vy *= d; } s.x += s.vx * q; s.y += s.vy * q; s.rot += s.vr * q; if (s.g) { s.vz -= s.g * q; s.z += s.vz * q; if (s.z < 0) { s.z = 0; if (s.rest && Math.abs(s.vz) > 60) { s.vz *= -s.rest * .7; s.vx *= .5; s.vy *= .5; s.vr *= .4; } else { s.vz = 0; s.vx = s.vy = s.vr = 0; s.g = s.rest ? 0 : s.g; } } } else s.z += s.vz * q; this.parts[n++] = s; } this.parts.length = n;
    n = 0; for (const s of this.nums) { s.t += q; if (s.t >= .62) continue; s.x += s.vx * q; s.z += (s.t < .1 ? 150 : 26) * q; this.nums[n++] = s; } this.nums.length = n;
    n = 0; for (const s of this.giants) { s.t += q; if (s.t < s.life) this.giants[n++] = s; } this.giants.length = n;
    n = 0; for (const s of this.props) { s.t += q; if (s.t >= s.life + (s.stay || 0)) continue; this.props[n++] = s; } this.props.length = n;
  }
  camera() { const s = this.trauma * this.trauma * 15 * LENS.small * this.set.shake, t = this.t * 47; return [(Math.sin(t * 1.3) + Math.sin(t * 2.1 + 1)) * .5 * s - this.kx * .9 * this.set.shake, (Math.sin(t * 1.7 + 2) + Math.sin(t * 2.6)) * .5 * s - this.ky * .9 * this.set.shake]; }
  drawShapes(L) { const g = this.r; for (const s of L) { const k = s.rev ? 1 - s.t / s.life : s.t / s.life, q = 1 + s.grow * k; g.fx(s.kind, s.x, s.y, s.z, s.hw * q, s.hh * q, s.rot, k, s.seed, s.kind === K.tellRound ? k : s.p0, s.p1, s.pal, s.alpha * (s.kind === K.light ? 1 - k : 1), s.p2); } }
  drawProps() {
    const g = this.r;
    for (const s of this.props) {
      if (s.draw) { s.draw(g, Math.min(1, s.t / s.life)); continue; }
      if (s.kind === 'pillar') { const k = s.t / s.life, up = k < .18 ? k / .18 * 1.12 : k < .3 ? 1.12 - (k - .18) : k < .7 ? 1 : Math.max(0, 1 - (k - .7) / .3); g.rise('pillar', s.x, s.y, s.size, up); continue; }
      const k = Math.min(1, s.t / s.life), land = s.t >= s.life, e = k * k; let x = s.x + (s.side || 0) * (1 - k), y = s.y, z = s.z0 ? s.z0 * (1 - e) : 0, rot = 0;
      if (s.x0 !== undefined) { x = s.x0 + (s.x - s.x0) * k; y = s.y0 + (s.y - s.y0) * k; z = Math.sin(k * Math.PI) * s.arc + 20 * (1 - k); rot = k * 11; if (land) continue; if (s.art) { g.body(s.art, s.asize, x, y, z, rot); continue; } }
      const after = land ? (s.t - s.life) / (s.stay || 1) : 0, sq = land ? 1 + .3 * Math.exp(-after * 9) * Math.cos(after * 22) : .9, a = after > .6 ? 1 - (after - .6) / .4 : 1;
      if (s.trail !== undefined && !land) for (let i = 1; i < 5; i++) g.fx(K.aura, x + (s.side || 0) * .1 * i, y, z + s.size * .5 + i * 26, 30 - i * 3, 46, 0, 0, i, 0, 0, s.trail, 1, 0);
      if (s.ghost && !land) for (let i = 1; i < 4; i++) g.spr('ghost', x, y, z + s.size * .45 + i * 46, s.size * .9, Math.PI / 2, [1, 1, 1], .8 - i * .2, 1, 0, 1);
      if (s.down) g.spr(s.spr, x, y, z + s.size * .42, s.size * sq, Math.PI / 2, [a, a, a], a, 1, !land && k > .8 ? .5 : 0, 1); else g.spr(s.spr, x, y, z + s.size * .46, s.size * sq, rot, [a, a, a], a, 1, !land && k > .75 ? .5 : 0, 1);
    }
  }
  // on pale paper, light can't be added: what used to glow is drawn in its full colour and fades out
  drawParts() { for (const s of this.parts) { const k = s.t / s.life, z = s.end ? 1 + (s.end - 1) * k : k > .72 ? 1 - (k - .72) / .28 : 1, fade = s.a === 0 ? 1 - k : 1; this.r.spr(s.spr, s.x, s.y, s.z, s.w * z, s.k < 0 ? s.rot + Math.PI : s.rot, s.a === 0 ? bright(s.c) : s.c, s.a === 0 ? fade : s.a, s.k, 0, s.stretch); } }
  drawNums() {
    const col = {null: [1, .97, .9], crack: [.88, .8, 1], charge: [1, .5, .34], launch: [.62, .9, 1], tremor: [1, .84, .4], pile: [.82, .87, .97], nova: [1, .84, .4], shadow: [.72, .62, 1], mark: [.96, .89, .4], detonate: [1, .9, .42]};
    for (const n of this.nums) { const v = Math.round(n.v), str = v >= 10000 ? (v / 1000).toFixed(0) + 'k' : v >= 1000 ? (v / 1000).toFixed(1) + 'k' : String(Math.max(1, v)), pop = n.t < .05 ? 1.55 - n.t * 6 : n.t < .1 ? 1.25 - (n.t - .05) * 5 : 1, end = n.t > .46 ? 1 - (n.t - .46) / .16 : 1, sz = Math.min(2, .62 + Math.log10(Math.max(1, n.v)) * .2 + (n.big ? .28 : 0)) * pop * .5 * LENS.small; this.r.text(str, n.x, n.y, n.z, sz, end, col[n.kw] || col.null, n.t < .04 ? .8 : 0); }
  }
}
