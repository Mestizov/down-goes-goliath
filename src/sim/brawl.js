import {R} from '../data/keywords.js';
import {len as dist} from './len.js';
// What the 21 abilities of Talus's bigger pool do (data/more.js has their words and numbers). kit.js folds BK into K, so each has the same cast, step and own.
//   put(...)    a thing he leaves on the street: a zone with `put`. Foes stand on it, some of it he can walk into (`walk`), and cards about street things look for `put`
//   hurl(...)   Launches a foe so that it lands on a spot      hold/drop   a foe in his hands: `held` is the ability's own state, and `st.on` runs for as long as he holds anyone
const TAU = Math.PI * 2, d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2, src = id => ({src: id});
export const BOOK = 1.3, BOX_NEAR = 200, ALARM = 300;

export function installBrawl(W) {
  const P = W.prototype;
  P.put = function (o) { const more = 1 + (this.knack.heavythings || 0) / 100; return this.zone({put: true, every: .1, ...o, dmg: (o.dmg || 0) * more}); };
  P.walkedInto = function (z, r = z.r) { return !(this.p.air > 0) && dist(this.p.x - z.x, this.p.y - z.y) < r + this.p.r; };
  // a crowd as far away as he can still see it
  P.farCrowd = function (rad, least = 200, from = this.p) {
    const l = this.near(this.p.x, this.p.y, 900).filter(f => this.inView(f) && !(f.air > 0) && !f.held), tmp = []; let best = null, bs = 0; const tries = Math.min(18, l.length);
    for (let i = 0; i < tries; i++) { const f = l[(this.rnd() * l.length) | 0], d = dist(f.x - from.x, f.y - from.y); if (d < least) continue; const s = (this.grid.circle(f.x, f.y, rad, tmp).length + (f.boss ? 4 : 0)) * (.6 + Math.min(1, d / 700)); if (s > bs) { bs = s; best = {x: f.x, y: f.y}; } } return best;
  };
  P.hurl = function (f, x, y, o = {}) { return this.launch(f, {ang: Math.atan2(y - f.y, x - f.x), ...o, to: {x, y}}); };
  // a foe flies as a body and lands with a Crash. `hits` is what it does to those on the way
  P.throwBody = function (f, x, y, o) {
    const a = Math.atan2(y - f.y, x - f.x), d = Math.max(30, dist(x - f.x, y - f.y)), h = this.shoot({x: f.x, y: f.y, ang: a, speed: o.speed, life: d / o.speed, r: 20 * this.mul.area, pierce: 9999, src: o.src, kind: 'body', col: 'launch', art: f.art, size: f.size * f.T.scale, body: f.dead ? null : f, clean: true, n: 0, dmg: o.dmg, on: (q, h) => { h.n++; o.hits?.(q, h); },
      end: h => { if (h.body) { f.held = null; f.x = h.x; f.y = h.y; } else { f.x = h.x; f.y = h.y; } f.stunT = Math.max(f.stunT, .3); o.end(h, f); }}); h.seen.add(f.id); h.own = f.id; f.air = 0; f.z = 0; f.kx = f.ky = 0; if (!f.dead) f.held = h; return h;
  };
  P.landHard = function (f, dmg, src, mul = 1) { f.crashSrc = src; f.crashDmg = dmg * R.crashShare; f.crashWide = 1; f.tame = false; f.free = false; this.crash(f, mul); };
  P.hold = function (ab, f, sec) { f.held = ab.st; f.kx = f.ky = 0; ab.st.on = Math.max(ab.st.on || 0, sec); };
  P.drop0 = function (ab, f) { if (f.held === ab.st) f.held = null; };

  // ── what stands between him and a hit, before Guards and armor: returns what is left of it
  P.slip = function (dmg, f, o) {
    const p = this.p, close = f && !o.shot && !f.dead && dist(f.x - p.x, f.y - p.y) < f.r + p.r + 45, bob = this.abilities.find(a => a.id === 'bobandweave' && !a.silent);
    const lock = this.has('humanhelmet') && this.abilities.find(a => a.id === 'headlock')?.st; if (lock?.arms?.length && lock.helmet > 0) { lock.helmet--; p.inv = .5; this.boom('ding', p.x, p.y, 40); this.hit(lock.arms[0], dmg * 4, {src: 'headlock'}); return 0; }
    if (!bob || !close || bob.st.k > 0 && !(bob.st.free > this.t)) return dmg; let left; this.as(bob, () => { left = K0.duck(this, bob, dmg, f); }); return left;
  };
  // a punching bag swings into the foes around it
  P.swingBag = function (b, real = 0) {
    b.hits++; if (b.hits % 5 === 0 && !b.f.dead && this.has('goodform')) { this.swinging = true; this.hit(b.f, real, {src: 'punchingbag'}); this.swinging = false; }
    if (this.t < b.next) return; b.next = this.t + (b.ab.ult ? 1 / 6 : 1 / 3); const s = b.ab.s, f = b.f, x = f.x, y = f.y; this.later(.04, () => { this.boom('slam', x, y, s.r, {small: true}); this.blow(() => this.near(x, y, s.r).filter(q => q !== f), s.dmg + real * s.share / 100, {src: 'punchingbag', tremors: true, part: b.hits > 1}); }); };
  // Walk It Off: a part of the hit comes later. What is still to come is `this.owed`
  P.soak = function (d) { const ab = this.abilities.find(a => a.id === 'walkitoff' && !a.silent); if (!ab) return d; const late = d * Math.min(100, ab.s.part) / 100; this.owed = (this.owed || 0) + late; this.owedRate = this.owed / ab.s.time; return d - late; };
}

// ── shared by several of them
const K0 = {
  duck(w, ab, dmg, f) {
    const p = w.p, s = ab.s, half = w.forkIs(ab, 'takeone'), n = s.blows * (half ? 2 : 1); if (!(ab.st.free > w.t)) { ab.st.k = s.cd; if (ab.ult) ab.st.free = w.t + 2; } if (w.tally(ab)) ab.st.k = 0;
    w.boom('ding', p.x, p.y, 36); if (w.forkIs(ab, 'readhim')) f.book = true;
    for (let i = 0; i < n; i++) w.later(.06 + i * (half ? .045 : .07), () => { const g = f.dead ? w.nearest(150) : f; if (!g) return; const a = w.aim(g), go = q => { w.boom('jab', q.x, q.y - q.z, 26 + q.r * .5, {ang: a, x0: p.x, y0: p.y}); w.blow([q], s.dmg, {src: ab.id, cracks: 1, ang: a, part: i > 0}); }; w.act(i % 2 ? 'left' : 'right', a, .16); if (w.T[ab.id].proj) w.slab(ab, g, go, i % 2 ? 12 : -12); else go(g); });
    if (half) return dmg * .5; p.inv = .35; return 0;
  },
};
const swingIt = (w, ab, dmg, o) => { if (!w.nearest(130 * w.mul.area)) return false; w.swing(ab, dmg, o); };          // Blunt Instrument: it stays in his hand
// Volley's smack. A function of its own, not one kept on the ability: the last ones are still on their way when he has given Volley up
const smack = (w, ab, f, d) => { const p = w.p, s = ab.s, to = w.farthestSeen(p, q => q !== f && !q.held && !(q.air > 0)); if (!to) return false; const a = Math.atan2(to.y - f.y, to.x - f.x); w.act('right', a, .3, true); w.boom('hook', f.x, f.y, 44, {ang: a}); w.throwBody(f, to.x, to.y, {src: ab.id, speed: s.speed, dmg: d, hits(q, h) { w.blow([q], d * .7, {src: ab.id, at: h.at, ang: a, push: 160, part: true}); }, end(h, f) { w.landHard(f, d * 2.4, ab.id, w.forkIs(ab, 'serve') ? 1 + .15 * h.n : 1); if (!f.dead) w.hit(f, d, src(ab.id)); }}); return true; };

export const BK = {
  // ═════════ CRACK
  bobandweave: {own(w, ab) { ab.st.k = 0; }, step(w, ab, s, dt) { if (ab.st.k > 0) ab.st.k -= dt * w.quickNow(); ab.cd = Math.max(0, ab.st.k || 0); }},
  stopsign: {cast(w, ab, s) {
    const street = w.T.stopsign.proj, reach = s.r * .9 * (street ? 2.3 : 1), f = w.nearest(reach); if (!f) return false; const p = w.p, a = w.aim(f), st = ab.st, good = w.forkIs(ab, 'goodsign'), bad = w.forkIs(ab, 'badsign'), last = good ? s.n * 2 : bad ? 3 : s.n, i = st.n || 0, d = s.dmg * (good ? 1 + .05 * i : 1), all = ab.rank >= 5 && (st.all = (st.all || 0) + 1) % 4 === 0; st.n = i + 1; w.act(i % 2 ? 'left' : 'right', a, .4);
    const o = {src: ab.id, cracks: 1, push: 90}, arc = (b, part) => { const x = p.x, y = p.y, wide = all ? TAU : s.arc; w.boom(all ? 'wheel' : 'clap', x, y, s.r, {ang: b, arc: wide}); w.blow(() => w.grid.cone(x, y, b, s.r, wide, []), d, {...o, part}); w.strikeLamps(x + Math.cos(b) * s.r * .5, y + Math.sin(b) * s.r * .5, s.r * .6); };
    if (street) { const back = ab.ult && w.nearest(reach, q => Math.cos(w.aim(q) - a) < 0); for (const g of back ? [f, back] : [f]) w.slab(ab, g, q => { const x = q.x, y = q.y, r = s.r * .7; w.boom('slam', x, y, r, {small: true}); w.blow(() => w.near(x, y, r), d, o); }); } else { arc(a); if (ab.ult && !all) arc(a + Math.PI, true); }
    if (st.n < last) return; st.n = 0;
    const t = w.tag('proj', 'phys'), out = (x, y, b, back) => w.shoot({x, y, ang: b, speed: 520, life: back ? 1.2 : .85, r: 34 * w.mul.area, pierce: 999, src: ab.id, kind: 'slab', big: true, t, dmg: d * 2, clean: back, on(q, h) { w.blow([q], d * 2, {...o, t, at: h.at, ang: Math.atan2(h.vy, h.vx), push: 160, launch: ab.ult ? {dmg: d, ang: Math.atan2(h.vy, h.vx), throw: 60} : null}); }, end(h) { if (bad && !back) out(h.x, h.y, Math.atan2(p.y - h.y, p.x - h.x), true); }});
    w.later(.22, () => { const g = w.nearest(420), b = g ? w.aim(g) : a; w.act('hammer', b, .35, true); out(p.x, p.y, b); if (ab.ult) out(p.x, p.y, b + Math.PI); });
  }},
  manholecover: {cast(w, ab, s) {
    const p = w.p, st = ab.st; if (!w.T.manholecover.proj) return swingIt(w, ab, s.dmg * 1.5 * s.n, {cracks: 1}); st.out = (st.out || []).filter(h => !h.gone); if (ab.ult && st.out.length >= 3 || !w.nearest(700)) return false; const head = w.forkIs(ab, 'headsup'), off = w.forkIs(ab, 'offthearmor'), n = ab.ult ? 3 - st.out.length : s.n;
    const crowd = () => { const c = w.farCrowd(110, 80) || w.nearest(700); return c ? Math.atan2(c.y - p.y, c.x - p.x) : w.rnd() * TAU; }, turn = (h, a) => { const v = dist(h.vx, h.vy); h.vx = Math.cos(a) * v; h.vy = Math.sin(a) * v; h.seen.clear(); }; w.act('right', crowd(), .4);
    for (let i = 0; i < n; i++) st.out.push(w.shoot({x: p.x, y: p.y, ang: crowd() + i * .5, speed: s.speed, life: ab.ult ? 1e9 : s.life, lasts: true, r: s.size * w.mul.area, pierce: 1e9, src: ab.id, kind: 'slab', cover: true, clean: true, dmg: s.dmg, k: 1, again: 0, out: 0,
      fly(h, dt) {          // off the edges of what he can see, wherever he walks
        h.out += dt; const X = w.vw * .5, Y = w.vh * .5, x = h.x - p.x, y = h.y - p.y; let hit = false; if (Math.abs(x) > X) { h.x = p.x + Math.sign(x) * X; if (h.vx * x > 0) { h.vx = -h.vx; hit = true; } } if (Math.abs(y) > Y) { h.y = p.y + Math.sign(y) * Y; if (h.vy * y > 0) { h.vy = -h.vy; hit = true; } } if (hit) { h.seen.clear(); if (head && h.again < 3) turn(h, Math.atan2(p.y - h.y, p.x - h.x)); }
        if (head && h.again < 3 && h.out > .5 && dist(h.x - p.x, h.y - p.y) < 46 + p.r) { h.again++; h.out = 0; h.k *= 1.3; h.life = Math.max(h.life, 1.5); turn(h, crowd()); w.act('right', Math.atan2(h.vy, h.vx), .3); w.boom('punch', p.x, p.y, 60, {ang: Math.atan2(h.vy, h.vx), w: 40, full: 0}); }
      },
      on(q, h) { const tough = off && (q.boss || q.plated); if (!w.touch(q, 'cover' + h.id, .4)) return; w.blow([q], s.dmg * h.k * (tough ? 3 : 1), {src: ab.id, cracks: 1, tremors: ab.ult, at: {}, ang: Math.atan2(h.vy, h.vx), push: 90}); if (tough) turn(h, Math.atan2(h.y - q.y, h.x - q.x) + (w.rnd() - .5) * 1.2); },
      end(h) { h.gone = true; }}));
  }},
  headbutt: {cast(w, ab, s) {
    const p = w.p, f = w.nearest(s.range * (w.T.headbutt.proj ? 2.3 : 1)); if (!f) return false; const a = w.aim(f), red = w.forkIs(ab, 'seesred'), thick = w.forkIs(ab, 'thickskull'), cost = thick ? 0 : red ? 3 : 1, missing = 1 - p.hp / p.maxHp; if (cost) p.hp = Math.max(Math.min(p.hp, 1), p.hp - cost); if (thick) w.skullT = w.t + 2; w.act('hammer', a, .35, true);
    const o = {src: ab.id, cracks: s.cracks, stun: 1, push: 60, ang: a}, hurt = q => s.dmg * (red ? 1 + missing : 1) * (q.boss || q.plated ? s.tough : 1), go = g => { const x = g.x, y = g.y; w.boom('jab', x, y - g.z, 44 + g.r * .5, {ang: a, x0: p.x, y0: p.y}); w.blow([g], hurt, o);
      if (ab.ult) { w.boom('line', x, y, 260 * w.mul.area, {ang: a, w: 80}); w.blow(() => w.grid.line(x, y, a, 260 * w.mul.area, 90 * w.mul.area, []).filter(q => q !== g).sort((q, r) => (q.x - x) ** 2 + (q.y - y) ** 2 - (r.x - x) ** 2 - (r.y - y) ** 2).slice(0, 8), hurt, {...o, rep: true, part: true}); } w.strikeLamps(x, y, 50); };
    if (w.T.headbutt.proj) w.slab(ab, f, go); else go(f);
  }},

  // ═════════ CHARGE
  loosecable: {step(w, ab, s, dt) {          // each cable is a line that wants to be behind him, and swings past it when he turns
    const p = w.p, st = ab.st, tip = w.forkIs(ab, 'crackthewhip'), tie = w.forkIs(ab, 'tangledup'); st.c ||= []; while (st.c.length < s.n) st.c.push({a: p.face + Math.PI, v: 0}); st.len = s.len; st.k = (st.k || 0) - dt;
    st.c.forEach((c, i) => { const want = p.face + Math.PI + (i - (s.n - 1) / 2) * .55, off = Math.atan2(Math.sin(want - c.a), Math.cos(want - c.a)); if (i === 0) st.face ??= p.face; if (i === 0 && p.moving) { if (Math.abs(Math.atan2(Math.sin(p.face - (st.face ?? p.face)), Math.cos(p.face - (st.face ?? p.face)))) >= Math.PI / 4) { st.whip = w.t + .6; st.face = p.face; } else if ((st.faceT = (st.faceT || 0) - dt) <= 0) { st.faceT = .25; st.face = p.face; } } c.v += (p.moving ? off * 46 : 0) * dt; c.v *= Math.exp(-(p.moving ? 2.6 : 4) * dt); c.a += c.v * dt; });
    if (st.k > 0) return; st.k = .08; st.f = (st.f || 0) + 1;
    st.c.forEach((c, i) => { const fast = st.whip > w.t, ex = p.x + Math.cos(c.a) * s.len, ey = p.y + Math.sin(c.a) * s.len, l = w.grid.line(p.x, p.y, c.a, s.len, 26 * w.mul.area, []).filter(f => !f.held && !(f.air > 0) && w.touch(f, 'cable', s.gap)); if ((st.f + i) % 2 === 0) w.fxArc(p, {x: ex, y: ey}, 'charge'); if (!l.length) return;
      w.blow(l, f => s.dmg * (tip && fast && dist(f.x - p.x, f.y - p.y) > s.len * .7 ? 3 : 1), {src: ab.id, charges: 1, tremors: ab.ult, ang: c.a, on: tie ? f => { if (!f.dead && !f.boss) w.drag(f, p.x + Math.cos(c.a) * 60, p.y + Math.sin(c.a) * 60, 1, 30); } : null}); });
  }},
  fusebox: {cast(w, ab, s) {
    const f = w.nearest(330); if (!f) return false; const p = w.p, a0 = w.aim(f); w.act('hammer', a0, .4);
    for (let i = 0; i < s.boxes; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 1.6, z = w.put({x: p.x + Math.cos(a) * 85, y: p.y + Math.sin(a) * 85, r: 26, life: s.life, every: 1, k: .15, kind: 'fusebox', dmg: s.dmg, seenAt: -9,
      zap(z, first) { let at = z, n = 0; const hit = new Set(), arc = q => { w.fxArc(at, q, 'charge'); w.blow([q], z.dmg, {src: ab.id, charges: 2, part: n > 0 || !first}); hit.add(q.id); n++; at = q; };
        while (n <= s.n) { const free = q => !hit.has(q.id) && !q.held, q = w.nearestFrom(at, n ? 210 : 280, q => free(q) && q.charge > 0) || w.nearestFrom(at, n ? 210 : 280, free); if (!q) break; arc(q); }
        if (ab.ult && first) { for (const q of w.foes.filter(q => !q.dead && !q.held && q.charge > 0 && !hit.has(q.id) && w.inView(q)).slice(0, 40)) { at = z; arc(q); } w.addForce(Math.min(15, n)); } },
      tick(z) { w.boom('ignite', z.x, z.y, 40); z.zap(z, true); },
      move(z) { if (w.has('badconnection') && w.t > z.seenAt + 2 && w.walkedInto(z, 30)) { z.seenAt = w.t; w.act('right', Math.atan2(z.y - p.y, z.x - p.x), .3, true); for (let j = 0; j < 5; j++) w.later(j * .07, () => z.zap(z)); } }}); w.boom('live', z.x, z.y, 40); }
  }},
  jumpercables: {cast(w, ab, s) {
    const l = [], seen = new Set(); while (l.length < s.n) { const f = w.toughest(330, seen); if (!f) break; seen.add(f.id); if (!f.clamp && !f.held) l.push(f); if (seen.size > s.n + 12) break; } if (l.length < 2) return false; w.act('clap', w.aim(l[0]), .4); const short = w.forkIs(ab, 'shortcircuit'), lead = w.forkIs(ab, 'pulltheleads');
    const z = w.zone({x: l[0].x, y: l[0].y, r: 20, life: s.life, every: .5, k: .05, kind: 'cables', list: l, share: s.share / 100, tick(z) {
      const live = z.list = z.list.filter(f => !f.dead); if (live.length < 2) { z.gone = true; return; } z.x = live[0].x; z.y = live[0].y; w.blow(live, s.dmg, {src: ab.id, charges: 1});
      for (let i = 0; i < live.length; i++) { const f = live[i], g = live[(i + 1) % live.length]; if (live.length === 2 && i) break; w.fxArc(f, g, 'charge'); if (!short) continue; const d = dist(g.x - f.x, g.y - f.y); w.blow(w.grid.line(f.x, f.y, Math.atan2(g.y - f.y, g.x - f.x), d, 36 * w.mul.area, []).filter(q => !q.clamp && w.touch(q, 'short', .4)), s.dmg, {src: ab.id, charges: 1, part: true}); }
    }, end(z) { const live = z.list.filter(f => !f.dead); for (const f of z.list) if (f.clamp === z) f.clamp = null; if (!lead || live.length < 2) return; let x = 0, y = 0; for (const f of live) { x += f.x / live.length; y += f.y / live.length; } for (const f of live) { w.pull(f, x, y, .3, 14); f.stunT = Math.max(f.stunT, f.boss ? .25 : 1); } w.boom('pull', x, y, 90); w.later(.3, () => { w.boom('slam', x, y, 80, {small: true}); w.blow(live, s.dmg * 3, {src: ab.id}); }); }});
    for (const f of l) f.clamp = z; if (ab.ult) w.pileAdd(l, src(ab.id));
  }},

  // ═════════ LAUNCH
  compactcar: {cast(w, ab, s) {
    const p = w.p, c = w.T.compactcar.proj && w.farCrowd(s.r); if (!w.T.compactcar.proj) return swingIt(w, ab, s.dmg, {launch: {dmg: s.dmg, throw: 90}}); if (!c) return false; const a = Math.atan2(c.y - p.y, c.x - p.x), roll = w.forkIs(ab, 'keysin'), wide = ab.ult ? 3 : 1; w.act('hammer', a, .6, true);
    const up = (x, y, k = 1) => f => ({dmg: s.dmg * k, ang: Math.atan2(f.y - y, f.x - x), throw: 80, time: .8}), spot = (x, y, k) => () => ab.ult ? w.grid.line(x - Math.cos(a + 1.57) * s.r * 1.5 * k, y - Math.sin(a + 1.57) * s.r * 1.5 * k, a + 1.57, s.r * 3 * k, s.r * 1.5 * k, []) : w.near(x, y, s.r * k);
    if (ab.ult) { const L = dist(c.x - p.x, c.y - p.y), x = p.x, y = p.y; w.boom('line', x, y, L, {ang: a, w: s.r}); w.blow(() => w.grid.line(x, y, a, L, s.r * 1.2, []), s.dmg * .4, {src: ab.id, on(f) { if (!f.dead) w.push(f, a + (Math.sin(w.aim(f) - a) < 0 ? -1.4 : 1.4), 420); }}); }
    w.lob(c.x, c.y, s.r, (x, y, more) => {
      w.boom('slam', x, y, s.r * (ab.ult ? 1.5 : 1) * more); w.blow(spot(x, y, more), s.dmg, {src: ab.id, launch: up(x, y)}); w.strikeLamps(x, y, s.r);
      w.put({x, y, r: s.r * .55 * (ab.ult ? 1.4 : 1), life: s.life, kind: 'car', big: ab.ult, wide, a, dmg: s.dmg * .7, kicks: s.n, v: roll ? 330 : 0, rolls: roll, bait: w.forkIs(ab, 'alarmgoesoff') ? ALARM : 0, since: 0,
        move(z, dt) { z.since += dt; if (z.kicks > 0 && z.since > .35 && w.walkedInto(z)) { z.since = 0; z.kicks--; z.a = Math.atan2(z.y - p.y, z.x - p.x); z.v = 620; z.rolls = false; z.last = z.kicks <= 0; z.life = Math.max(z.life, z.t + 1.3); w.act('right', z.a, .35, true); w.boom('punch', z.x, z.y, 90, {ang: z.a, w: 60, full: 1}); }
          if (!(z.v > 0)) return; const q = dt * w.fast; z.x += Math.cos(z.a) * z.v * q; z.y += Math.sin(z.a) * z.v * q; if (z.rolls) { z.t = Math.min(z.t, z.life - .1); if (!w.inView(z)) z.gone = true; } else if ((z.v -= 520 * q) <= 0) { z.v = 0; if (z.last) z.gone = true; }
          const l = w.near(z.x, z.y, z.r).filter(f => !(f.air > 0) && !f.held && w.touch(f, 'car' + z.id, .7)); if (l.length) w.blow(l, z.dmg, {src: ab.id, t: w.tag('proj', 'cleave', 'phys'), at: {}, part: true, launch: f => ({dmg: z.dmg, ang: z.a + (Math.sin(Math.atan2(f.y - z.y, f.x - z.x) - z.a) < 0 ? -.8 : .8), throw: 60})}); }});
    }, .55);
  }},
  volley: {
    cast(w, ab, s) {
      if (!w.T.volley.proj) return swingIt(w, ab, s.dmg * (1 + .4 * (s.n - 1)), {launch: {dmg: s.dmg, throw: 70}}); const seen = new Set(), got = []; for (let i = 0; i < s.n; i++) { const f = w.nearest(150, q => !seen.has(q.id) && w.canGrab(q)) || w.nearest(150, q => !seen.has(q.id) && !q.held && !(q.air > 0)); if (!f) break; seen.add(f.id); got.push(f); } if (!got.length) return false; w.act('dive', w.aim(got[0]), .4);
      got.forEach((f, i) => { const heavy = !w.canGrab(f) || f.armor && !w.aug.heavyweight; w.blow([f], s.dmg, {src: ab.id, part: i > 0, launch: {dmg: s.dmg, ang: w.aim(f), throw: 0, time: .55}}); if (heavy) return; w.later(.42 + i * .1, () => { if (!f.held && !f.fly && !f.rain) smack(w, ab, f, s.dmg); }); }); },
    step(w, ab, s, dt) { const all = ab.ult, set = w.forkIs(ab, 'setup'); if (!all && !set || !w.T.volley.proj) return; if ((ab.st.k = (ab.st.k || 0) - dt) > 0) return; ab.st.k = .05; for (const f of w.near(w.p.x, w.p.y, 185).slice()) if (w.isUp(f) && f.air < .14 && !f.held && !f.boss && !f.rain && f.crashSrc !== ab.id && w.ration('volley', all ? 6 : 4)) smack(w, ab, f, s.dmg); }},
  longtoss: {cast(w, ab, s) {
    const p = w.p; if (!w.T.longtoss.proj) return swingIt(w, ab, s.dmg * s.n, {}); let to = null; for (const f of w.foes) if (!f.dead && !f.held && w.inView(f) && (!to || f.hp > to.hp)) to = f; if (!to || dist(to.x - p.x, to.y - p.y) < 90 && w.foes.length < 2) return false; const seen = new Set([to.id]), skip = w.forkIs(ab, 'skippingstones'), head = w.forkIs(ab, 'aimforthehead'); w.act('hammer', w.aim(to), .5, true);
    for (let i = 0; i < s.n; i++) w.later(i * .18, () => {
      if (to.dead) { let g = null; for (const f of w.foes) if (!f.dead && !f.held && w.inView(f) && (!g || f.hp > g.hp)) g = f; if (!g) return; to = g; } let f = null; for (const q of w.near(p.x, p.y, 220)) if (q !== to && !seen.has(q.id) && w.canGrab(q) && (!f || q.hp < f.hp)) f = q; const x0 = f ? f.x : p.x, y0 = f ? f.y : p.y, L = dist(to.x - x0, to.y - y0), k = ab.ult ? 3 : 1 + 2 * Math.min(1, L / 750), d = s.dmg * k; if (f) seen.add(f.id);
      const land = (x, y) => { const g = to; if (g.dead) return; w.boom('punch', g.x, g.y, 60, {ang: Math.atan2(y - y0, x - x0), w: 50, full: 1}); w.blow([g], d, {src: ab.id}); if (ab.ult) w.blow(() => w.near(g.x, g.y, 130 * w.mul.area).filter(q => q !== g), d * .5, {src: ab.id, part: true}); if (g.dead) return; if (head) { g.stunT = Math.max(g.stunT, g.boss ? .3 : 1); g.dazeT = w.t + 3; } w.landHard(g, d, ab.id); }, hits = (q, h) => { if (q === to || !skip || (h.sk = (h.sk || 0) + 1) > 3) return; w.boom('ding', q.x, q.y, 24); w.blow([q], d * .6, {src: ab.id, at: h.at, part: true, launch: {dmg: d * .6, ang: Math.atan2(h.vy, h.vx), throw: 40}}); };
      if (f) w.throwBody(f, to.x, to.y, {src: ab.id, speed: 700, dmg: d, hits, end(h, f) { land(h.x, h.y); if (!f.dead) w.hit(f, d * .5, src(ab.id)); }}); else w.shoot({x: x0, y: y0, ang: w.aim(to), speed: 700, life: Math.max(.05, L / 700), r: 20, pierce: 9999, src: ab.id, kind: 'slab', dmg: d, on: hits, end: h => land(h.x, h.y)}); });
  }},
  hydrant: {cast(w, ab, s) {
    const at = []; for (let i = 0; i < s.n; i++) { const c = w.thickest(420, s.r, at); if (c) at.push(c); } if (!at.length) return false; w.act('right', w.aim(at[0]), .4); const wet = w.forkIs(ab, 'wetstreet'), spray = w.forkIs(ab, 'highpressure');
    const jet = (x, y) => { w.boom('upheave', x, y, s.r); w.put({x, y, r: s.r, life: s.life, every: .2, k: .02, kind: 'hydrant', dmg: s.dmg, wet: wet ? s.r + 130 : 0, tick(z) {
      z.n = (z.n || 0) + 1; const l = w.near(z.x, z.y, z.r).filter(f => !(f.air > 0) && !f.held && w.touch(f, 'water', 2)); if (l.length) w.blow(l, z.dmg, {src: ab.id, charges: 0, launch: f => ({dmg: z.dmg * 1.6, ang: Math.atan2(f.y - z.y, f.x - z.x), throw: 40}), on(f, was) { if (ab.ult && was.burn && !f.dead) w.addCharge(f, 3, z.dmg, src(ab.id)); }}); if (z.n % 4 === 1) w.boom('upheave', z.x, z.y, z.r * .8, {small: true});
      if (wet) for (const f of w.near(z.x, z.y, z.wet)) f.wetT = w.t + .35;
      if (spray && z.n % 2) { if (z.n % 6 === 1) z.to = w.farCrowd(100, 60, z); const c = z.to; if (c) for (const f of w.near(z.x, z.y, z.r + 90).slice()) { w.push(f, Math.atan2(c.y - f.y, c.x - f.x), 130); if (w.touch(f, 'spray', 1)) w.hit(f, z.dmg * .3, src(ab.id)); } }
    }}); w.strikeLamps(x, y, s.r); };
    for (const c of at) if (ab.ult) { const a = w.rnd() * TAU; for (let i = -2; i <= 2; i++) w.later(Math.abs(i) * .1, () => jet(c.x + Math.cos(a) * i * s.r * 1.5, c.y + Math.sin(a) * i * s.r * 1.5)); } else jet(c.x, c.y);
  }},

  // ═════════ TREMOR
  punchingbag: {cast(w, ab, s) {
    const st = ab.st; st.bags = (st.bags || []).filter(b => !b.f.dead && b.until > w.t && b.f.bag === b); if (st.bags.length >= s.n) return false; const seen = new Set(st.bags.map(b => b.f.id)); let made = 0; while (st.bags.length < s.n) { const f = w.toughest(s.range, seen); if (!f) break; seen.add(f.id); if (f.held || f.fixed) continue; made++;
      const b = f.bag = {f, ab, until: ab.ult ? 1e9 : w.t + s.life * (f.boss ? 1 : w.holdK()), hits: 0, next: 0}; st.bags.push(b); w.boom('grab', f.x, f.y, 44); const a = w.aim(f); if (!f.boss) w.drag(f, w.p.x + Math.cos(a) * 85, w.p.y + Math.sin(a) * 85, .3); for (let i = 0; i < 3; i++) w.later(.3 + i * .35, () => { if (f.dead || f.bag !== b) return; w.act(i % 2 ? 'left' : 'right', w.aim(f), .2); w.boom('jab', f.x, f.y - f.z, 30 + f.r * .5, {ang: w.aim(f), x0: w.p.x, y0: w.p.y}); w.blow([f], s.dmg, {src: ab.id, part: i > 0}); w.swingBag(b, s.dmg); }); } if (!made) return false; w.act('left', w.aim(st.bags[0].f), .4);
  }, step(w, ab, s, dt) { const line = w.forkIs(ab, 'everybodylineup'); for (const b of ab.st.bags || []) { const f = b.f; if (f.dead || b.until < w.t || dist(f.x - w.p.x, f.y - w.p.y) > 420) { b.until = 0; if (f.bag === b) f.bag = null; continue; } if (!f.boss) f.rootT = Math.max(f.rootT, .1); if (line) for (const q of w.near(f.x, f.y, s.r * 1.5)) if (!q.boss && q !== f) q.stunT = Math.max(q.stunT, .12); } }},
  expresstrain: {cast(w, ab, s) {
    const p = w.p, seen = w.foes.filter(f => !f.dead && !f.held && w.inView(f)); if (seen.length < 3 && !seen.some(f => f.boss)) return false; w.act('hammer', undefined, .45); const gap = w.forkIs(ab, 'mindthegap'), cross = w.forkIs(ab, 'transferhere'), full = k => { let b = seen[0], bn = 0; for (let i = 0; i < Math.min(24, seen.length); i++) { const f = seen[(w.rnd() * seen.length) | 0]; let n = 0; for (const q of seen) if (Math.abs(q[k] - f[k]) < s.w / 2) n += q.boss ? 5 : 1; if (n > bn) { bn = n; b = f; } } return b[k]; };
    const y = full('y'), x = cross ? full('x') : 0, W0 = w.vw * 1.05, H0 = w.vh * 1.05, run = () => { const lane = (x0, y0, a, L, part) => { w.boom('line', x0, y0, L, {ang: a, w: s.w, fault: true}); w.blow(() => w.grid.line(x0, y0, a, L, s.w, []), s.dmg, {src: ab.id, tremors: true, charges: ab.ult ? 2 : 0, part, on(f) { if (!f.dead) { f.slow = Math.min(f.slow, .6); f.slowT = Math.max(f.slowT, 1); } }}); }; const x0 = p.x - W0 / 2, y0 = p.y - H0 / 2; lane(x0, y, 0, W0); if (!cross) return; lane(x, y0, Math.PI / 2, H0, true); for (const f of w.near(x, y, s.w * .9)) f.stunT = Math.max(f.stunT, f.boss ? .25 : 1); };
    run(); if (ab.rank >= 5) w.later(1.5, run);
    if (gap) w.zone({x: p.x, y, ang: 0, len: W0, w: s.w * .5, r: s.w, life: 4, every: 9, k: 9, kind: 'grave', sides: new Map(), move(z) { const h = s.w * .25; for (const f of w.foes) { if (f.dead || f.boss || f.fixed || f.held || f.air > 0 || Math.abs(f.y - y) > 130) continue; let q = z.sides.get(f.id); if (!q) z.sides.set(f.id, q = f.y < y ? -1 : 1); if ((f.y - y) * q < h) f.y = y + q * h; } }});
  }},
  drumroll: {
    own(w, ab) { ab.st.b = 0; w.hurtHooks.push(() => { if (ab.ult) ab.st.b = 0; }); },
    step(w, ab, s, dt) { const st = ab.st, p = w.p; if (p.moving && !ab.ult) { if (!st.walked) { st.walked = true; st.b = ab.rank >= 5 ? st.b / 2 : 0; } } else st.walked = false; st.fast = Math.min(ab.ult ? 10 : 5, 1.2 ** st.b); if (ab.cd > 0) ab.cd -= dt * w.quickNow() * (st.fast - 1); w.drumming = w.forkIs(ab, 'keepthebeat') && st.fast >= 5; },
    cast(w, ab, s) {
      const f = w.nearest(s.r * 1.7); if (!f) return false; const st = ab.st, p = w.p, a = w.aim(f), d = Math.min(s.r * .8, dist(f.x - p.x, f.y - p.y)), x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (ab.ult || !p.moving) st.b = Math.min(ab.ult ? 13 : 9, st.b + 1); st.n = (st.n || 0) + 1; const eighth = st.n % 8 === 0; w.act(st.n % 2 ? 'left' : 'right', a, .14); w.boom('slam', x, y, s.r, {small: true});
      w.blow(() => w.near(x, y, s.r), s.dmg, {src: ab.id, tremors: true, launch: ab.ult && eighth ? f => ({dmg: s.dmg * 2, ang: Math.atan2(f.y - p.y, f.x - p.x), throw: 60}) : null}); w.strikeLamps(x, y, s.r);
      if (eighth && w.forkIs(ab, 'marchingband')) { const x = p.x, y = p.y; w.boom('line', x, y, 340, {ang: a, w: 90}); w.blow(() => w.grid.line(x, y, a, 340 * w.mul.area, 90 * w.mul.area, []), s.dmg * 2, {src: ab.id, tremors: true, push: 340, ang: a, part: true}); }
    }},

  // ═════════ PILE
  headlock: {
    cast(w, ab, s) {
      const st = ab.st; st.arms = (st.arms || []).filter(f => !f.dead && f.held === st); if (st.arms.length >= s.n) return false; const ok = f => f.boss || w.canGrab(f), l = w.near(w.p.x, w.p.y, 200).filter(f => ok(f) && !f.held && !(f.air > 0)).sort((a, b) => b.hp - a.hp); if (!l.length) return false; let n = 0;
      for (const f of l) { if (n >= s.n || st.arms.length >= s.n) break; n++; w.boom('grab', f.x, f.y, 44); if (f.boss) { w.blow([f], s.dmg * 2, {src: ab.id, cracks: ab.ult ? 1 : 0, part: n > 1}); f.stunT = Math.max(f.stunT, .5); continue; } w.pileAdd([f], src(ab.id)); w.hold(ab, f, s.life * w.holdK()); st.arms.push(f); st.helmet = 2; st.k = .5; } w.act('left', w.aim(l[0]), .4);
    },
    step(w, ab, s, dt) {
      const st = ab.st, p = w.p; if (!st.arms?.length) { st.on = 0; return; } st.on = ab.ult ? 1 : st.on - dt; st.arms = st.arms.filter(f => !f.dead && f.held === st); st.arms.forEach((f, i) => { const a = p.face + (i ? -1.25 : 1.25); f.x = p.x + Math.cos(a) * 26; f.y = p.y + Math.sin(a) * 18; });
      if ((st.k -= dt) <= 0) { st.k = .5; st.arms.slice().forEach((f, i) => w.blow([f], s.dmg, {src: ab.id, cracks: ab.ult ? 1 : 0, part: i > 0, alone: true}));          // one Melee attack, on nobody but the ones he holds
        st.arms = st.arms.filter(f => !f.dead); if (ab.ult && st.arms.length < s.n) ab.cd = Math.min(ab.cd, .1); }
      if (st.on <= 0) { for (const f of st.arms) { w.drop0(ab, f); f.stunT = Math.max(f.stunT, .3); } st.arms = []; st.on = 0; } if (!st.arms.length) st.on = 0;
    }},
  dumpster: {cast(w, ab, s) {
    const p = w.p, c = w.thickest(420, 110); if (!c) return false; const a = Math.atan2(c.y - p.y, c.x - p.x), down = w.forkIs(ab, 'downhill'); w.act('hammer', a, .5, true); const x = c.x - Math.cos(a) * 60, y = c.y - Math.sin(a) * 60;
    w.boom('fall', x, y, s.r, {t: .25 / w.fast}); w.later(.25 / w.fast, () => { w.boom('slam', x, y, s.r, {small: true}); w.put({x, y, r: s.r, life: s.life, every: .1, k: .01, kind: 'dumpster', dmg: s.dmg, list: [], room: s.n, drives: ab.ult,
      move(z, dt) { for (const f of z.list) { f.x = z.x; f.y = z.y; } if (!z.drives && !z.to) return; if (z.drives && !z.to2) z.to2 = w.farCrowd(100, 60, z); const to = z.to || z.to2; if (!to) return; const d = dist(to.x - z.x, to.y - z.y), v = (z.to ? 420 : 200) * w.fast * dt; if (d <= v + 6) { z.to2 = null; if (z.to) z.gone = true; return; } z.x += (to.x - z.x) / d * v; z.y += (to.y - z.y) / d * v; if (!z.to) return; const l = w.near(z.x, z.y, z.r).filter(f => !(f.air > 0) && !f.held && w.touch(f, 'bin' + z.id, .8)); if (l.length) w.blow(l, z.dmg * .5, {src: ab.id, push: 200, ang: Math.atan2(to.y - z.y, to.x - z.x), part: true}); },
      tick(z) { if (z.to) return; if (z.drives && (z.lid = (z.lid ?? 1) - .1) <= 0) { z.lid = 1; z.list = z.list.filter(f => !f.dead); if (z.list.length) { w.boom('slam', z.x, z.y, z.r * 1.2, {small: true}); w.blow(z.list.slice(), z.dmg, {src: ab.id, part: true}); } z.list = z.list.filter(f => !f.dead); } for (const f of w.near(z.x, z.y, z.r).slice()) { if (z.list.length >= z.room) break; if (!w.canGrab(f)) continue; f.held = z; f.inBin = true; z.list.push(f); w.boom('grab', f.x, f.y, 26); } if (z.list.length >= z.room && !z.drives) { const to = down && w.farCrowd(100, 120, z); if (to) { z.to = to; z.life = z.t + 6; } else z.gone = true; } },
      end(z) { const slam = k => { const l = z.list.filter(f => !f.dead); w.boom('slam', z.x, z.y, z.r * 1.2, {small: true, links: true}); w.blow(l, z.dmg * k, {src: ab.id, launch: ab.ult ? f => ({dmg: z.dmg * .6, ang: f.id * 2.4, throw: 110}) : null}); }; for (const f of z.list) { if (f.held === z) f.held = null; f.inBin = false; const q = f.id * 2.4; f.x = z.x + Math.cos(q) * 20; f.y = z.y + Math.sin(q) * 20; f.stunT = Math.max(f.stunT, .5); } if (!z.list.length) return; w.pileAdd(z.list.filter(f => !f.dead), src(ab.id)); slam(1); const fin = () => { if (w.forkIs(ab, 'recycling')) w.heal(Math.min(6, z.list.filter(f => f.dead).length)); }; if (ab.rank >= 5) w.later(.35, () => { slam(1); fin(); }); else fin(); }}); });
  }},
  suplex: {cast(w, ab, s) {
    const p = w.p, st = ab.st, seen = new Set(); if (st.on > 0 || p.air > 0) return false; const pick = () => { let b = null; for (const f of w.near(p.x, p.y, 185)) if (!seen.has(f.id) && !f.held && (f.boss || w.canGrab(f)) && (!b || f.hp > b.hp)) b = f; return b; }; if (!pick()) return false; const n = ab.ult ? 6 : 1, turns = w.forkIs(ab, 'germansuplex') ? 3 : 1, top = w.forkIs(ab, 'offthetoprope'), T = ab.ult ? .2 : .34;
    let dir = w.aim(pick()); st.on = T * n * turns + 1; ab.cd = 0;
    const slam = (f, x, y, k) => { const boss = f?.boss, d = s.dmg * k * (boss ? 2 : 1), pct = f && !boss ? f.maxHp * s.share / 100 * k : 0; if (f && !boss) { w.drop0(ab, f); f.x = x; f.y = y; } w.boom('slam', x, y, s.r, {links: true}); w.act('hammer', undefined, .25, true); w.blow(() => { const l = w.near(x, y, s.r).filter(q => !q.held); if (f && !f.dead && !l.includes(f)) l.push(f); return l; }, d + pct, {src: ab.id, pile: true, cracks: ab.ult ? 1 : 0}); w.strikeLamps(x, y, s.r); };
    const one = i => { if (st !== ab.st) return; /* he gave it up between two throws */ const f = pick(); if (!f) return; seen.add(f.id); if (ab.ult) dir += 1.05; else dir = w.aim(f); if (!f.boss) w.hold(ab, f, st.on); w.boom('grab', f.x, f.y, 44); w.act('right', w.aim(f), T, true);
      for (let t = 0; t < turns; t++) w.later(T * (t + 1), () => { if (st !== ab.st) return; const a = dir + Math.PI + t * Math.PI, x = p.x + Math.cos(a) * 70, y = p.y + Math.sin(a) * 70, k = t ? .6 : 1; if (f.boss) { slam(f, f.x, f.y, k); return; } slam(f, x, y, k); if (t + 1 < turns && !f.dead && w.canGrab(f)) w.hold(ab, f, .1); });
      if (!f.boss) for (let q = 1; q < 6; q++) w.later(T * q / 6, () => { if (f.held === st && !f.dead) { f.x += (p.x - f.x) * .35; f.y += (p.y - f.y) * .35; } }); };
    const go = () => { for (let i = 0; i < n; i++) w.later(i * T * turns, () => one(i)); };
    if (top) { const c = w.thickest(260, s.r); if (c) { p.air = p.airT = .42; w.act('leap', undefined, .42, true); w.boom('leap', p.x, p.y, 40); st.jump = {x0: p.x, y0: p.y, x: c.x, y: c.y, t: 0}; w.later(.44, () => { w.boom('slam', p.x, p.y, s.r); w.blow(() => w.near(p.x, p.y, s.r).filter(q => !q.held), s.dmg * .6, {src: ab.id, pile: true}); go(); }); st.on += .5; return; } } go();
  }, step(w, ab, s, dt) { const st = ab.st, j = st.jump, p = w.p; if (j) { j.t += dt; const k = Math.min(1, dt / Math.max(dt, .42 - j.t + dt)); p.x += (j.x - p.x) * k; p.y += (j.y - p.y) * k; if (j.t >= .42) st.jump = null; } if (!(st.on > 0)) return; st.on -= dt; ab.cd = Math.max(ab.cd, .1); const busy = w.foes.some(f => f.held === st); if (st.on <= 0 || !busy && st.on < .9 && !st.jump) { st.on = 0; ab.cd = s.cd; for (const f of w.foes) if (f.held === st) f.held = null; } }},
  grouphug: {cast(w, ab, s) {
    const p = w.p, f = w.nearest(s.r * .9); if (!f || !ab.ult && w.near(p.x, p.y, s.r).length < 3 && !f.boss && (ab.st.wait = (ab.st.wait || 0) + 1) < 12) return false; ab.st.wait = 0; const a = w.aim(f), pop = w.forkIs(ab, 'popped'); let pulled = 0;
    if (ab.ult) { pulled = .35; w.boom('pull', p.x, p.y, s.r * 2); for (const q of w.foes) if (!q.dead && !q.held && !q.boss && !q.fixed && w.inView(q) && Math.cos(w.aim(q) - a) > 0) { w.pull(q, p.x, p.y, .35, 40); q.stunT = Math.max(q.stunT, .5); } } w.act('clap', a, .5, true);
    w.later(pulled, () => { const l = w.near(p.x, p.y, s.r).filter(q => !q.held && !(q.air > 0)).slice(0, 60), n = Math.round(s.life / .3), t = s.life;          // Good Grip makes any stun last longer (stepFoes)
      w.boom('pull', p.x, p.y, s.r); for (const q of l) if (!q.boss) { q.stunT = Math.max(q.stunT, t); w.pull(q, p.x, p.y, .25, 44); } w.pileAdd(l, src(ab.id)); if (w.forkIs(ab, 'warmandfuzzy')) w.heal(Math.min(6, Math.floor(l.length / 3)));
      for (let i = 0; i < n; i++) w.later(.1 + i * .3, () => { const on = l.filter(q => !q.dead); if (!on.length) return; w.boom('snap', p.x, p.y, 70); w.blow(on, s.dmg, {src: ab.id, tremors: ab.ult, part: i > 0, on: pop ? q => { if (!q.dead) return; const g = w.nearestFrom(q, 340, g => g !== q && !l.includes(g)) || w.nearestFrom(q, 340, g => g !== q); if (!g) return; w.shoot({x: q.x, y: q.y, ang: Math.atan2(g.y - q.y, g.x - q.x), speed: 460, life: .8, r: 18, pierce: 1, src: ab.id, kind: 'body', col: 'pile', art: q.art, size: q.size * q.T.scale, dmg: s.dmg * 4, t: w.tag('proj', 'phys')}); } : null}); }); });
  }},

  // ═════════ FORCE
  talktrash: {cast(w, ab, s) {
    const p = w.p; if (!w.nearest(s.r * .9)) return false; w.act('roar', undefined, .5, true); w.boom('roar', p.x, p.y, s.r, {ang: 0, arc: TAU}); const find = () => ab.ult ? w.foes.filter(f => !f.dead && !f.held && w.inView(f)) : w.near(p.x, p.y, s.r), l = find().slice(), top = w.forkIs(ab, 'sayittomyface') && w.toughestOf(l);
    for (const f of l) { f.trashT = w.t + s.life; f.trash = s.more * (f === top ? 2 : 1); } w.blow(l, s.dmg, src(ab.id)); w.addForce(Math.min(10, l.length)); if ((ab.st.said = (ab.st.said || 0) + 1) % 3 === 0 && w.forkIs(ab, 'isthatall')) w.addGuard(1);
  }, step(w, ab, s, dt) { if (!ab.ult || (ab.st.k = (ab.st.k || 0) - dt) > 0) return; ab.st.k = .1; const p = w.p, l = w.near(p.x, p.y, p.r + 26).filter(f => f.trashT > w.t && !(f.air > 0) && !f.held && w.touch(f, 'loud', 3)); if (l.length) w.blow(l, s.dmg, {src: ab.id, part: true, launch: f => ({dmg: s.dmg, ang: w.aim(f), throw: 90})}); }},
  seeingdouble: {
    own(w, ab) { w.onKill.seeingdouble = () => { if (w.forkIs(ab, 'bloodinyoureyes') && w.p.hp < w.p.maxHp / 2 && (ab.st.kills = (ab.st.kills || 0) + 1) % 4 === 0) w.heal(1); }; },
    step(w, ab, s, dt) { const p = w.p, k = ab.ult ? 1 : Math.min(1, Math.max(0, (1 - p.hp / p.maxHp) / .8)); ab.st.fast = 1 + 3 * k; if (ab.cd > 0) ab.cd -= dt * w.quickNow() * 3 * k; },
    cast(w, ab, s) {
      const p = w.p, l = w.near(p.x, p.y, s.range).filter(f => !(f.air > 0) || f.boss); if (!l.length) return false; const got = []; while (got.length < s.n && l.length) got.push(l.splice((w.rnd() * l.length) | 0, 1)[0]); const d = s.dmg * (w.forkIs(ab, 'swingingatnothing') ? 1 + .3 * (s.n - got.length) : 1), gap = .3 / ab.st.fast / Math.max(1, got.length);
      got.forEach((f, i) => w.later(i * gap, () => { if (f.dead) return; const a = w.aim(f); w.act(i % 2 ? 'left' : 'right', a, .12); w.boom('jab', f.x, f.y - f.z, 26 + f.r * .5, {ang: a, x0: p.x, y0: p.y}); w.blow([f], d, {src: ab.id, cracks: ab.ult ? 1 : 0, ang: a, push: 60, part: i > 0}); }));
    }},
  walkitoff: {
    own(w, ab) { w.owed = 0; w.killHooks.push(() => { if (!ab.silent && w.owed > 0) { const st = ab.st; if (!(st.offT > w.t)) { st.offT = w.t + 1; st.off = 0; } const n = Math.min(ab.s.boost, ab.s.most - st.off); if (n > 0) { st.off += n; w.owed = Math.max(0, w.owed - n); } } }); w.burstHooks.push(() => { if (w.forkIs(ab, 'didntfeel')) w.owed = 0; }); },
    step(w, ab, s, dt) {
      const p = w.p, st = ab.st; if (!(w.owed > 0)) return; const n = Math.min(w.owed, w.owedRate * dt); w.owed -= n; let hp = p.hp - n;
      if (hp < 1 && ab.ult && (st.safe > w.t || w.t > (st.next || 0)) && w.near(p.x, p.y, 260).some(f => f.charge > 0)) { if (!(st.safe > w.t)) { st.safe = w.t + 10; st.next = w.t + 40; w.boom('stand', p.x, p.y, 160); } hp = Math.max(1, Math.min(p.hp, 1)); }
      p.hp = hp; if (p.hp > 0) return; if (w.lastStand?.() || w.oneMore()) { w.owed = 0; return; } p.hp = 0; p.dead = true; w.over = {won: false, by: 'a hit you walked off'}; if (w.view) w.fx.push({k: 'dead', x: p.x, y: p.y});
    }},
};
