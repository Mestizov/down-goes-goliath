import {D, POWER} from '../data/oathless.js';
// Oathless's feet: Dashes, Afterimages, turning round, and the path walked. oath.js holds the sword and the loop, and calls in here.
//
// A Dash (`dash`) moves him in one or more straight stretches; nothing can hurt him meanwhile. One use of an ability is one Dash, however many stretches it has, and
// everything that counts Dashes counts it once. What it sets off comes at its end (`dashed`). `use` is the object all its parts share: who it hits for, how many it killed, whether it ate.
// An Afterimage (`sendOut`, `runLines`) is a line that is Cut a moment after it is drawn. Its Cuts carry `img`, and never go through useCut, so they are not Cut attacks: they let out no Counter
// and count toward no card about Cut attacks. That is what keeps cards that send Afterimages from setting each other off.
// The other limits: one Dash a second (but Wrong One Dashes whenever he is hit), a dozen Afterimages at one time, and a copy of an ability (`cur.copy`) sets off nothing.
const hyp = Math.hypot, atan = Math.atan2, TAU = Math.PI * 2, STARTED = ['walkpast', 'zigzag'];
const gap = (a, b) => Math.abs(atan(Math.sin(a - b), Math.cos(a - b)));
const thru = (x, y, a, len) => ({x: x - Math.cos(a) * len / 2, y: y - Math.sin(a) * len / 2, a, len});          // the line of that length through the middle of something

export function installFeet(W) {
  const P = W.prototype;
  P.initFeet = function () {
    this.trail = [{t: 0, x: 0, y: 0}]; this.faces = []; this.dashNow = null; this.dashT = this.turnT = this.sharpAt = this.soonT = this.packT = -99; this.sharp = false; this.went = this.still = 0; this.at = {x: 0, y: 0};
    this.leads = this.imgKills = this.wolfKills = this.rushKills = this.plate = this.left = 0; this.mixed = {}; this.lastKind = null; this.stay = {n: 0, t: -9}; this.prey = null; this.wasRush = false;
  };
  P.find = function (id) { return this.abilities.find(a => a.id === id && !a.silent); };
  // does he hold any of these, abilities or Arts?
  P.holdsAny = function (ids) { return ids.some(id => this.aug[id] || this.find(id)); };
  // does anything he has send out Afterimages?
  P.sends = function () { const A = this.aug; return !!(A.closebehind || A.neveralone || A.followmylead || A.feedthemtoo) || this.abilities.some(a => !a.silent && a.def.home === 'image') || this.res.image >= 3; };
  P.oathSuits = function (k) { return (!k.needs || this.holdsAny(k.needs)) && (!k.sends || this.sends()) && !(k.id === 'runout' && this.aug.neverstop); };

  // ── Dashes
  P.starts = function (ab) { return STARTED.includes(ab.id); };          // the ones cards can make ready sooner
  P.canDash = function () { return !this.dashNow && this.t - this.dashT >= D.dashGap; };
  P.dashReach = function () { return (this.aug.overstep ? D.over : 1) * (1 + (this.knack.lightstep || 0) / 100); };
  // legs: [{a, len}] · o: {ab, w, inv, turn(i), end(use, lines)}
  P.dash = function (legs, o) {
    const p = this.p, k = this.dashReach(), use = {src: o.ab.id, killed: 0, saved: 0, ate: false}; this.dashT = this.t; this.attrK = 0;
    this.dashNow = {legs: legs.map(l => ({a: l.a, len: l.len * k})), i: -1, left: 0, o, use, lines: []}; p.inv = Math.max(p.inv, D.leg * legs.length + (o.inv ?? .2)); this.nextLeg(); return use;
  };
  P.nextLeg = function () { const d = this.dashNow, p = this.p, l = d.legs[++d.i]; d.left = D.leg; d.vx = Math.cos(l.a) * l.len / D.leg; d.vy = Math.sin(l.a) * l.len / D.leg; d.lines.push({x: p.x, y: p.y, a: l.a, len: l.len}); this.act('dash', l.a, .34, true); this.fxd('dashed', p.x, p.y, {ang: l.a, len: l.len, w: d.o.w || 60}); };
  P.stepDash = function (dt) {
    const d = this.dashNow, p = this.p; if (!d) return; const s = Math.min(dt, d.left); d.left -= dt; p.x += d.vx * s; p.y += d.vy * s; if (d.left > 0) return;
    const l = d.lines[d.i], was = this.cur; this.cur = d.o.ab;
    if (this.aug.overstep) { const hit = this.grid.line(l.x, l.y, l.a, l.len, 80, []).slice(); if (hit.length) this.fire('overstep'); for (const f of hit) if (!f.dead) this.push(f, l.a + (Math.sin(atan(f.y - l.y, f.x - l.x) - l.a) < 0 ? -1.2 : 1.2), 360); }
    d.o.turn?.(d.i, d.i === d.legs.length - 1); if (d.i < d.legs.length - 1) this.nextLeg(); else { this.dashNow = null; this.dashT = this.t; d.o.end?.(d.use, d.lines); this.dashed(d.use); } this.cur = was;
  };
  // what every Dash sets off, where it ends
  P.dashed = function (use) {
    const A = this.aug; this.made.image++; this.fired.dash = (this.fired.dash || 0) + 1; this.tieDash(); if (this.res.image >= 3) this.sendOut(D.imgThree, {src: use.src, use});
    if (A.drawonthemove) { const b = this.bestBlade(); if (b) { this.fire('drawonthemove'); this.echo(b, D.draw, null, true); } }
    if (A.allfootwork) { const f = this.find('firstcut'); if (f) { this.fire('allfootwork'); this.cur = f; this.onFoot = true; if (this.kit.firstcut.cast(this, f, f.s) !== false) f.casts++; this.onFoot = false; } }
  };
  P.allSooner = function (sec) { for (const ab of this.abilities) if (!ab.silent && this.starts(ab)) ab.cd -= sec; };
  P.dashKill = function (use, n) { if (!use || !n) return; use.killed += n; if (!this.aug.neverlaststep || use.saved >= D.lastMost) return; const s = Math.min(n * D.last, D.lastMost - use.saved); use.saved += s; this.fire('neverlaststep'); this.allSooner(s); };
  // a foe that reaches him in the middle of a Dash is one more meal (world.js, hurt)
  P.eatOnTheWay = function (f) { const d = this.dashNow; if (!d || !this.aug.eatenontheway || d.use.ate || this.p.dead) return false; d.use.ate = true; this.fire('eatenontheway'); this.devoured(f); return true; };
  // Wrong One: the hit lands on something that was never there. No Devour was ready, or that would have taken it
  P.slipAway = function () {
    const ab = this.find('wrongone'), p = this.p; if (!ab || !(ab.st.ready > 0) || this.dashNow) return false; const s = ab.s, x = p.x, y = p.y; if (ab.st.ready >= this.slips(ab)) ab.cd = s.cd; ab.st.ready--; ab.casts++; this.kindNow(ab); this.used(ab);
    let a = 0, best = 1e9; const turn = this.rnd() * TAU, far = 170 * this.dashReach(); for (let i = 0; i < 12; i++) { const q = turn + i / 12 * TAU, n = this.near(x + Math.cos(q) * far, y + Math.sin(q) * far, 110).length; if (n < best) { best = n; a = q; } }
    const was = this.cur; this.cur = ab; const use = this.dash([{a, len: 170}], {ab, inv: .5}); this.fxd('image', x, y, {ang: a + Math.PI, len: 0, w: s.r, r: s.r, t: D.imgRun});
    this.later(D.imgRun, () => { this.fxd('arc', x, y, {r: s.r, ang: a, arc: TAU, shade: true}); this.imageCut(this.near(x, y, s.r).slice(), s.dmg, {src: ab.id, use}, a); this.strikeLamps(x, y, s.r); });
    if (this.forkIs(ab, 'catchmethen')) this.startRush(3); if (this.forkIs(ab, 'lookcloser')) this.runLines(Array.from({length: Math.min(D.imgMost, 3 + this.moreOut())}, (_, i) => { const b = a + Math.PI + (i - 1) * .7; return thru(x, y, b, 260); }), {src: ab.id, use, dmg: s.dmg * .6});
    if (ab.ult) for (const o of this.abilities) if (!o.silent && this.starts(o)) o.cd = 0; this.cur = was; return true;
  };
  P.slips = function (ab) { return ab.ult ? 2 : 1; };

  // ── Afterimages
  P.imgDmg = function () { return (D.imgBase + D.imgGrow * this.level) * this.mul.dmg * this.growth({image: 1}); };          // one that an Art sends: it grows with your level
  P.moreOut = function () { if (this.cur?.copy) return 0; if (this.aug.onemoreofyou) this.fire('onemoreofyou'); return (this.aug.onemoreofyou ? 1 : 0) + Math.floor((this.have.image || 0) / POWER.more); };
  // n of them, each through a different crowd near him. o: src, dmg, len, w · see  how far off the crowds may be · use  the Dash it belongs to · bare  no more than n · back  it also runs back to him · chain  one that kills sends one more
  P.sendOut = function (n, o = {}) {
    const p = this.p, at = [], lines = [], len = o.len || D.imgLen * this.mul.area; if (!o.bare) n += this.moreOut(); n = Math.min(D.imgMost, n);
    for (let i = 0; i < n; i++) { const c = this.thickest(o.see || D.imgSee, 80, at); if (c) at.push(c); else if (!at.length) break; const q = c || at[i % at.length], a = atan(q.y - p.y, q.x - p.x) + (i % 2 ? -.45 : .45) * (c ? 1 : 2.4); lines.push(thru(q.x, q.y, a, len)); }
    if (lines.length) this.runLines(lines, o); return lines.length;
  };
  P.runLines = function (lines, o = {}) {
    const dmg = o.dmg ?? this.imgDmg(), w = (o.w || D.imgWide * this.mul.area) * this.cutReach(), src = o.src || 'image', run = o.run || D.imgRun;
    const pass = () => lines.map(l => this.grid.line(l.x, l.y, l.a, l.len, w, []).slice()); this.made.image += lines.length; for (const l of lines) this.fxd('image', l.x, l.y, {ang: l.a, len: l.len, w, t: run});
    this.later(run, () => {
      const lists = pass(), many = new Map(); if (o.together) for (const l of lists) for (const f of l) many.set(f, (many.get(f) || 0) + 1);
      lists.forEach((l, i) => { const {x, y, a, len} = lines[i]; this.fxd('sheathed', x, y, {ang: a, len, w, shade: true}); let n = 0;
        if (o.together) { n += this.imageCut(l.filter(f => many.get(f) >= 3), dmg * 1.5, {...o, src, part: true}, a); l = l.filter(f => many.get(f) < 3); } const rest = this.imageCut(l, dmg, {...o, src, part: !!o.together}, a); n += rest; if (o.together) this.imageKills(n, {...o, src}); this.strikeLamps(x + Math.cos(a) * len / 2, y + Math.sin(a) * len / 2, len / 2);
        if (n && o.chain?.left > 0) { o.chain.left--; this.sendOut(1, {...o, bare: true, back: false}); }
        if (o.back) { const p = this.p, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len; this.runLines([{x: ex, y: ey, a: atan(p.y - ey, p.x - ex), len: Math.min(420, hyp(p.x - ex, p.y - ey) + 30)}], {...o, dmg: dmg * .7, back: false, w: o.w}); } });
    });
  };
  P.imageCut = function (list, dmg, o, ang) {
    const n = this.strike(list, dmg, {src: o.src, cut: true, each: true, img: true, made: o.made, ang}).killed; this.imageKills(n, o); return n;
  };
  // what the kills of one Afterimage add up to
  P.imageKills = function (n, o) {
    const A = this.aug; if (!n || o.part) return; this.paid.image += n; this.hunger -= n * POWER.nip * (this.have.image || 0); this.dashKill(o.use, n);
    if (this.cur?.mute) return; if (A.borrowedteeth) for (this.imgKills += n; this.imgKills >= D.teeth; this.imgKills -= D.teeth) { this.fire('borrowedteeth'); this.hunger -= D.teethGive; } if (A.twostepsahead && n >= 3 && this.t - this.soonT >= 1) { this.soonT = this.t; this.fire('twostepsahead'); this.allSooner(D.soon); }
  };
  // a use of an ability that something else set off. It sets off nothing itself. by: whose damage and kills these are, if not its own · mute: its card says that it doesn't set off other cards. Returns false when it had nobody in reach
  P.echo = function (a, share, by, mute) { const fake = Object.assign(Object.create(a), {copy: true, by, mute}), was = this.cur, p = this.p; fake.s = {...a.s, dmg: a.s.dmg * share}; this.cur = fake; this.fxd('echo', p.x, p.y, {ang: p.face}); const out = this.kit[a.id].cast(this, fake, fake.s); this.cur = was; return out; };

  // ── what the smaller cards add to a hit, in percent
  P.oathKnack = function (f, o) {
    const N = this.knack, p = this.p; let k = (o.img && N.secondlook || 0) + (o.wolf && N.wolfsshare || 0); if (N.neversame && this.mixed[o.src]) k += N.neversame; if (N.coldedge && o.cut && this.t - (this.hurtAt || 0) > 8) k += N.coldedge;
    if (N.farside && hyp(f.x - p.x, f.y - p.y) - f.r > this.sOf('firstcut').r * this.cutReach()) k += N.farside;
    if (N.stayonit && (f.boss || f.final)) { const s = this.stay; if (s.id !== f.id || this.t - s.t > 3) { s.id = f.id; s.n = 0; } k += N.stayonit * s.n; s.t = this.t; s.n = Math.min(10, s.n + 1); } return k;
  };

  P.stepFeet = function (dt) {
    const p = this.p, A = this.aug, t = this.t; this.stepDash(dt); this.went = hyp(p.x - this.at.x, p.y - this.at.y); this.at.x = p.x; this.at.y = p.y; this.still = this.went > .05 ? 0 : this.still + dt;
    // the path, ten points a second
    const T = this.trail; if (t - T[T.length - 1].t >= .1) { T.push({t, x: p.x, y: p.y}); while (T.length > 2 && T[1].t < t - 8.2) T.shift(); }
    // a sharp turn: 90 degrees or more within half a second
    const F = this.faces; while (F.length && F[0].t < t - D.turnFor) F.shift(); if (p.moving) { if (F.some(q => gap(q.a, p.face) >= D.turn)) { this.turnT = t; F.length = 0; if (A.sharpturn && t - this.sharpAt >= D.sharpGap) { this.sharpAt = t; this.sharp = true; } } F.push({t, a: p.face}); }
    // a Rush ends
    const on = this.rushT > 0; if (this.wasRush && !on && !A.neverstop) { if (A.catchbreath && this.rushKills >= D.breath) { this.fire('catchbreath'); this.heal(Math.min(D.breathMost, Math.floor(this.rushKills / D.breath))); } if (this.knack.runout) for (const a of this.abilities) if (a.cd > 0 && a.id !== 'wrongone') a.cd *= 1 - this.knack.runout / 100; this.rushKills = 0; } this.wasRush = on;
    if (A.nameyourtarget && !((this.preyK = (this.preyK || 0) - dt) > 0)) { this.preyK = .25; const o = this.find('onestroke'), far = o && o.s.range * this.cutReach(), f = this.prey; if (!o) this.prey = null; else if (!f || f.dead || hyp(f.x - p.x, f.y - p.y) > far + f.r) this.prey = this.toughest(far); }
  };
}

// ── the abilities that are feet: Afterimage's six, Second Thought, Long Stride
const line = (w, l, wd) => w.grid.line(l.x, l.y, l.a, l.len, wd, []).slice();
const close = w => { const p = w.p; return p.moving && (w.near(p.x, p.y, 175).length >= 2 || w.near(p.x, p.y, 75).length > 0); };
const stun = (l, sec, boss) => { for (const f of l) f.stunT = Math.max(f.stunT, f.boss ? boss : sec); };
// you Cut everyone you passed in a Dash, a moment later: a Cut attack like any other
const cutPassed = (w, ab, lines, wd, dmg, use) => { const passed = lines.map(l => line(w, l, wd)), a = lines[0].a; w.later(.35, () => { if (w.sharp) { wd *= D.sharp; lines.forEach((l, i) => { passed[i] = [...new Set([...passed[i], ...line(w, l, wd)])]; }); } const U = w.useCut(a), go = (k, again) => lines.forEach((l, i) => { w.fxd('sheathed', l.x, l.y, {ang: l.a, len: l.len, w: wd, shade: again}); const out = w.strike(again ? line(w, l, wd) : passed[i], dmg * k, {src: ab.id, cut: true, ang: l.a, at: U.at}); w.dashKill(use, out.killed); w.strikeLamps(l.x + Math.cos(l.a) * l.len / 2, l.y + Math.sin(l.a) * l.len / 2, l.len / 2); }); go(U.k, false); if (U.again) w.later(.35, () => go(U.k * D.twin, true)); }); };
// is a point inside a closed path?
const inside = (f, pts) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if (a.y > f.y !== b.y > f.y && f.x < (b.x - a.x) * (f.y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; };
const side = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const cross = (a, b, c, d) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
const loopOf = pts => { for (let j = pts.length - 2; j > 1; j--) for (let i = 0; i < j - 1; i++) if (cross(pts[i], pts[i + 1], pts[j], pts[j + 1])) return pts.slice(i + 1, j + 1); return null; };

export const FEET = {
  walkpast: {cast(w, ab, s) {
    if (!w.canDash() || !close(w)) return false; const p = w.p, wd = s.w * w.cutReach();
    w.dash([{a: p.face, len: s.len}], {ab, w: wd, inv: w.forkIs(ab, 'nofootprints') ? 1 : .2, end: (use, lines) => { if (w.forkIs(ab, 'heldbreath')) stun(line(w, lines[0], wd), 1.5, .4); cutPassed(w, ab, lines, wd, s.dmg, use); if (s.images) w.sendOut(s.images, {src: ab.id, use, dmg: s.dmg * .8}); }}); w.startRush(s.rush);
  }},
  alreadythere: {cast(w, ab, s) {
    const p = w.p, o = {src: ab.id, dmg: s.dmg, len: s.len, w: s.w, back: w.forkIs(ab, 'andbackagain'), chain: ab.ult && !w.cur?.copy ? {left: 10} : null}; if (!w.nearest(D.imgSee)) return false; w.act('point', w.aim(w.nearest(D.imgSee)), .3);
    if (!w.forkIs(ab, 'alltogether')) { w.sendOut(s.n, o); return; } const c = w.thickest(D.imgSee, 90), n = Math.min(D.imgMost, s.n + w.moreOut()), a = w.rnd() * TAU; w.runLines(Array.from({length: n}, (_, i) => thru(c.x, c.y, a + i * TAU / n + (n % 2 ? 0 : .2 * (i % 2)), s.len)), {...o, together: true});
  }},
  zigzag: {cast(w, ab, s) {
    if (!w.canDash() || !close(w)) return false; const p = w.p, straight = w.forkIs(ab, 'straightthroughthem'), wd = s.w * w.cutReach(), a = p.face; let use;
    use = w.dash(Array.from({length: s.n}, (_, i) => ({a: straight ? a : a + (i % 2 ? .9 : -.9), len: s.len})), {ab, w: wd, inv: ab.ult ? 1 : .2,
      turn: (i, last) => { if (w.forkIs(ab, 'sharpcorner')) stun(w.near(p.x, p.y, 95 * w.mul.area).slice(), 1, .2); w.sendOut(1, {src: ab.id, dmg: s.dmg, use, see: 300, bare: !last}); }, end: (use, lines) => { if (straight) cutPassed(w, ab, lines, wd, s.dmg, use); }});
  }},
  whereyouwere: {cast(w, ab, s) {
    const p = w.p, from = w.t - s.life, pts = w.trail.filter(q => q.t >= from).map(q => ({x: q.x, y: q.y})); pts.push({x: p.x, y: p.y});
    // in stretches of a hundred steps or so, so that it can be drawn and counted
    const lines = []; let a = pts[0]; for (let i = 1; i < pts.length; i++) { const b = pts[i], len = hyp(b.x - a.x, b.y - a.y); if (len < 70 && (i < pts.length - 1 || len < 12)) continue; lines.push({x: a.x, y: a.y, a: atan(b.y - a.y, b.x - a.x), len}); a = b; }
    const wd = s.w * w.cutReach(), all = () => [...new Set(lines.flatMap(l => line(w, l, wd)))], loop = w.forkIs(ab, 'fullcircle') && loopOf(pts); let x0, y0, x1, y1; if (loop) { x0 = Math.min(...loop.map(q => q.x)); x1 = Math.max(...loop.map(q => q.x)); y0 = Math.min(...loop.map(q => q.y)); y1 = Math.max(...loop.map(q => q.y)); }
    const ring = () => loop ? w.near((x0 + x1) / 2, (y0 + y1) / 2, hyp(x1 - x0, y1 - y0) / 2).filter(f => inside(f, loop)) : []; if (!lines.length || !all().length && !ring().length) return false; w.act('point', lines[lines.length - 1].a, .3);
    const go = (list, flip, k = 1) => { const n = list.length, each = Math.min(.06, .4 / n); w.fxd('path', p.x, p.y, {pts: flip ? pts.slice().reverse() : pts, w: wd, t: D.imgRun + each * n, loop: !!loop && !flip}); w.made.image++; list.forEach((l, i) => w.later(i * each, () => { const q = flip ? {x: l.x + Math.cos(l.a) * l.len, y: l.y + Math.sin(l.a) * l.len, a: l.a + Math.PI, len: l.len} : l; w.fxd('image', q.x, q.y, {ang: q.a, len: q.len, w: wd, t: D.imgRun, part: i > 0}); }));
      w.later(D.imgRun + each * n, () => { for (const l of list) w.fxd('sheathed', l.x, l.y, {ang: l.a, len: l.len, w: wd, shade: true}); const hit = all(), o = {src: ab.id}; w.imageCut(hit, s.dmg * k, o, p.face); if (loop && !flip) { w.fxd('arc', (x0 + x1) / 2, (y0 + y1) / 2, {r: Math.min(260, hyp(x1 - x0, y1 - y0) / 2), ang: 0, arc: TAU, shade: true}); w.imageCut(ring(), s.dmg * 2, o, p.face); } }); };
    go(lines, false); const own = s.back ? 1 : 0; for (let i = 0; i < Math.min(D.imgMost, own + w.moreOut()); i++) w.later(.25 * (i + 1), () => go(lines.slice().reverse(), i % 2 === 0, i < own ? 1 : D.pathMore));
  }, step(w, ab, s, dt) { if (w.forkIs(ab, 'notimetowait') && w.rushing() && ab.cd > 0) ab.cd -= dt * w.mul.tempo * w.hands(); }},
  // it has no moment of its own: it gets ready, and then waits to be hit (slipAway)
  wrongone: {step(w, ab, s, dt) { const st = ab.st; st.ready ??= 0; if (st.ready >= w.slips(ab)) { ab.cd = 0; return; } ab.cd -= dt * w.mul.tempo * w.hands(); if (ab.cd <= 0) { st.ready++; ab.cd = st.ready < w.slips(ab) ? s.cd : 0; } }},
  allatonce: {cast(w, ab, s) {
    const p = w.p, first = w.toughest(340); if (!first) return false; const seen = new Set(), copy = !!w.cur?.copy, wait = .5;
    const one = f => { seen.add(f.id); const n = Math.min(D.imgMost, s.n + w.moreOut()), a = w.rnd() * TAU, from = w.aim(f); if (w.forkIs(ab, 'nobodymoves')) f.stunT = Math.max(f.stunT, f.boss ? .3 : wait); w.runLines(Array.from({length: n}, (_, i) => thru(f.x, f.y, a + i * TAU / n + (n % 2 ? 0 : .15 * (i % 2)), s.len)), {src: ab.id, dmg: s.dmg, w: s.w, run: wait});
      if (f === first && !copy && w.forkIs(ab, 'andyou') && w.canDash()) { const wd = 74 * w.mul.area * w.cutReach(); w.dash([{a: from, len: (Math.hypot(f.x - p.x, f.y - p.y) + f.r + 50) / w.dashReach()}], {ab, w: wd, end: (use, lines) => cutPassed(w, ab, lines, wd, s.dmg * 3 * (w.aug.allfootwork ? D.footHit : 1), use)}); } };
    w.act('point', w.aim(first), .35); one(first); if (ab.ult) for (let i = 1; i < 4; i++) w.later(i * .45, () => { const f = w.toughest(400, seen); if (f) one(f); });
  }},
  secondthought: {cast(w, ab, s) {
    const copy = !!w.cur?.copy, st = ab.st, p = w.p; if (!copy && (w.turnT <= (st.used ?? -99) || w.t - w.turnT > 1)) return false; const wd = s.w * w.reachNow(), L = s.len * w.reachNow(), round = w.forkIs(ab, 'pivot'), R = L * .5; if (!w.near(p.x, p.y, round ? R : L).length) return false;
    if (!copy) st.used = w.turnT; const a0 = p.face, U = w.useCut(a0), x = p.x, y = p.y; w.act('drawB', a0, .3); let hit = 0;
    const cut = (a, k, shade) => { w.fxd('stroke', x, y, {ang: a, len: L, w: wd, shade}); hit += w.strike(w.grid.line(x, y, a, L, wd, []).slice(), s.dmg * k, {src: ab.id, cut: true, each: ab.ult, ang: a, at: U.at}).n; w.strikeLamps(x + Math.cos(a) * L / 2, y + Math.sin(a) * L / 2, L / 2); };
    const go = (k, shade) => { if (round) { const q = R * (s.back ? 1.2 : 1); w.fxd('arc', x, y, {r: q, ang: a0, arc: TAU, shade, big: ab.ult}); hit += w.strike(w.near(x, y, q).slice(), s.dmg * k, {src: ab.id, cut: true, ang: a0, at: U.at}).n; w.strikeLamps(x, y, q); } if (ab.ult) for (let i = -2; i <= 2; i++) cut(a0 + i * .3, k, shade); else if (!round) cut(a0, k, shade); if (s.back && !round) cut(a0 + Math.PI, k, shade); };
    go(U.k, false); if (U.again) w.later(.35, () => go(U.k * D.twin, true)); if (hit >= 5 && w.forkIs(ab, 'onyourheel')) { const a = w.find(ab.id); w.later(.02, () => { a.cd = 0; }); }          // ab can be a copy (echo)
  }},
  longstride: {cast(w, ab, s) { if (!w.cur?.copy) return false; return FEET.longstride.cut(w, ab, s, 1); }, cut(w, ab, s, k) {
    const p = w.p, st = ab.st, wide = w.forkIs(ab, 'runningjump') && (st.n = (st.n || 0) + 1) % 4 === 0, r = s.r * w.reachNow() * (wide ? 2 : 1), l = w.near(p.x, p.y, r).slice(), x = p.x, y = p.y, old = ab.ult && st.last; st.last = {x, y}; if (!l.length && !(old && w.near(old.x, old.y, r).length)) return false;
    const U = w.useCut(p.face), go = (k, shade) => { for (const c of old ? [{x, y}, old] : [{x, y}]) { w.fxd('arc', c.x, c.y, {r, ang: p.face, arc: TAU, shade: shade || c === old, big: wide}); w.strike(w.near(c.x, c.y, r).slice(), s.dmg * k, {src: ab.id, cut: true, ang: p.face, at: U.at, push: wide ? 340 : 0, from: c}); w.strikeLamps(c.x, c.y, r); } }; go(U.k * k, false); if (U.again) w.later(.35, () => go(U.k * k * D.twin, true));
  }, step(w, ab, s) {
    const st = ab.st, need = s.steps * D.step; if (w.still > 1) st.run = 0; st.d = (st.d || 0) + w.went; if (st.d < need) return; st.d %= need; const k = w.forkIs(ab, 'groundcovered') ? 1 + .05 * Math.min(12, st.run || 0) : 1; st.run = (st.run || 0) + 1; ab.casts++; w.kindNow(ab); w.act(st.run % 2 ? 'drawA' : 'drawB', w.p.face, .25); FEET.longstride.cut(w, ab, s, k); w.used(ab);
  }},
};
