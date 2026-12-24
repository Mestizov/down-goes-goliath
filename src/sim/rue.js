import {BASE, COMBO, KNIFE, CARDS, EMBERS, CURSES, STATS, EMBER_PICKS} from '../data/rue.js';
// Rue's rules (data/rue.js says what she is). She has her own damage, statuses and choices, because Cinderia's work differently from Talus's keywords.
// Everything here is laid over the World's own functions and steps aside when somebody else is playing, so nothing in this file can change their game.
const TAU = Math.PI * 2, hyp = Math.hypot, atan = Math.atan2, BY = Object.fromEntries(CARDS.map(c => [c.id, c])), EMB = Object.fromEntries(EMBERS.map(e => [e.id, e]));
const HURTS = ['dmg', 'stab', 'splash', 'spin'];          // numbers of a card that her attack power multiplies

export function installRue(W) {
  const P = W.prototype, over = (name, fn) => { const was = P[name]; P[name] = function (...a) { return this.rue ? fn.apply(this, a) : was?.apply(this, a); }; P[name].was = was; };
  Object.defineProperty(P, 'rue', {get() { return this.hero === 'rue'; }}); Object.defineProperty(P, 'cloaked', {get() { return this.night || this.rue; }});          // cloaked: drawn as the figure in the cloak

  over('gain', function (id) {
    if (id === 'rue') {
      this.shades = []; this.lures = []; this.hidT = 0; this.embers = []; this.emb = {}; this.curses = []; this.curse = {}; this.erosion = 0; this.given = 0; this.energy = BASE.energy; this.blow = {n: 0, cd: .4, idle: 0}; this.toss = {cd: .8, last: -9}; this.dash = {have: BASE.dashes, k: 0, n: 0, by: false}; this.statK = 0; this.bank2 = 0; this.leech = 0; this.gore = 0;
      this.p.hp = this.p.maxHp = BASE.hp; this.recount(); return null;
    }
    const ab = {id, def: BY[id], rank: 1, picks: [], fork: null, silent: false, cd: .5, st: {}, s: null, casts: 0, ult: false, born: this.t}; this.abilities.push(ab); this.recount(); return ab;
  });
  over('recount', function () {
    const b = this.body, m = this.mul, C = this.curse, E = this.emb; this.flags = {}; this.keys = new Set(); this.force = 0;
    m.dmg = this.attack = (1 + BASE.grow * (this.level - 1)) * (1 + .1 * (b.strength || 0)) * (C.dull ? .9 : 1); m.area = 1; m.tempo = 1 + .04 * (b.agility || 0); m.armor = 1.5 * (b.armor || 0); m.speed = BASE.speed * (1 + .05 * (b.speed || 0)) * (C.heavy ? .92 : 1); m.magnet = 1.3;
    this.maxEnergy = BASE.energy + (E.energy ? 2 : 0); this.regen = BASE.regen * (1 + .08 * (b.spirit || 0)) * (E.energy ? 1.25 : 1) * (C.breath ? .8 : 1); this.crit = BASE.crit + .02 * (b.agility || 0) + (E.vital ? .03 : 0); this.maxDash = BASE.dashes + (E.flexible ? 1 : 0); this.weak = 1;
    for (const ab of this.abilities) { ab.s = this.cardNumbers(ab.def, ab.picks); if (ab.s.weak) this.weak += ab.s.weak; }
  });
  // a card's numbers with these branches taken. raw: as Cinderia has them, without her level
  P.cardNumbers = function (def, picks, raw) {
    const s = {...def.base}; picks.forEach((k, i) => { for (const [q, v] of Object.entries(def.ups[i][k][1])) s[q] = typeof v === 'string' ? (s[q] || 0) + +v : s[q] * v; });
    if (!raw) { for (const q of HURTS) if (s[q]) s[q] *= this.attack; s.cd *= (this.curse.overthinking ? 1.2 : 1) / (1 + .04 * (this.body.spirit || 0)); } return s;
  };
  P.pw = function (n) { return n * this.attack; };
  P.card = function (id) { return this.abilities.find(a => a.id === id); };
  over('path', () => ({state: 'never', got: false})); over('ready', () => []); over('fits', () => []); over('works', () => true);

  // ── hits. o: src, melee, thrust, knife, dot, sure (a certain critical hit), crit (added chance), x, y (where the blow comes from)
  over('hit', function (f, dmg, o = {}) {
    if (f.dead || dmg <= 0 || f.shellT > 0) return 0;
    const E = this.emb, p = this.p, blow = o.src && !o.dot; let crit = false;
    if (blow) {
      const hidden = this.hidT > this.t; if (hidden && o.melee && E.unnerve && !this.struck) { this.struck = true; dmg *= 2.5; this.fire('unnerve'); }
      const c = this.crit + (o.crit || 0) + (o.thrust && E.heartpiercer ? .13 : 0) + (hidden && this.card('smoke')?.s.crit || 0); crit = o.sure || f.huntT > this.t || E.ambush && this.t < this.ambushT || this.rnd() < c; if (crit) dmg *= BASE.critMul;
      if (f.look !== undefined && Math.cos(atan(f.y - (o.y ?? p.y), f.x - (o.x ?? p.x)) - f.look) > .35) { dmg *= BASE.back; this.backs = (this.backs || 0) + 1; }
    }
    if (o.src) { if (f.breakT > this.t) dmg *= BASE.broken; if (f.psn > 0) dmg *= this.weak; }
    if (f.gate > 0 && f.hp - dmg <= f.gate) { dmg = f.hp - f.gate; f.shellT = 1.4; }          // Goliath cracks one layer at a time
    const real = Math.min(dmg, f.hp), key = o.src || 'other'; this.raw += real; f.hp -= dmg; f.flash = .09; this.bySrc[key] = (this.bySrc[key] || 0) + real; this.dealt[key] = (this.dealt[key] || 0) + real;
    if (this.view && real >= .5) this.fx.push({k: 'num', x: f.x, y: f.y - f.z, v: dmg, kw: o.dot ? o.kw : crit ? 'crit' : null, big: crit});
    if (f.hp <= 0) { this.slay(f, o); return real; }
    if (crit && E.critenergy && this.t > (this.windT || 0)) { this.windT = this.t + .25; this.addEnergy(1); this.fire('critenergy'); }
    if (o.melee) {
      const edge = !o.thrust; if (edge && E.vital && this.rnd() < .18) this.breakArmor(f, 6, 'vital'); if (edge && E.split && this.rnd() < .15) { this.wound(f, 3); this.fire('split'); }
      if (o.thrust && E.poisonthrust) { this.poison(f, 2, 'poisonthrust'); this.fire('poisonthrust'); } if (this.coatT > this.t) this.poison(f, this.card('coating').s.poison, 'coating');
      if (o.thrust && E.heartpiercer && this.finish(f, f.boss ? .08 : .16, 'heartpiercer')) return real;
    }
    if (E.throatseeker && f.wnd > 0) this.finish(f, f.boss ? .03 + .005 * f.wnd : .16 + .02 * f.wnd, 'throatseeker');
    return real;
  });
  P.finish = function (f, at, by) { if (f.dead || f.gate > 0 || f.shellT > 0 || f.hp > f.maxHp * at) return false; this.fire(by); this.bySrc[by] = (this.bySrc[by] || 0) + f.hp; this.raw += f.hp; f.hp = 0; this.slay(f, {src: by}); return true; };
  P.slay = function (f, o) {
    f.dead = true; this.kills++; const E = this.emb; for (const fn of this.killHooks) fn(f, o);
    if (E.deathfog && f.psn > 0) { this.fire('deathfog'); let n = 0; for (const q of this.near(f.x, f.y, 120).slice()) if (q !== f && !q.dead && n++ < 10) this.poison(q, 5, 'deathfog'); this.fxn('fog', f.x, f.y, {r: 120}); }
    if (E.killheal && ++this.gore >= 15) { this.gore = 0; this.heal(3); this.fire('killheal'); }
    if (f.huntT > this.t) { const h = this.card('hunt')?.s; if (h?.feast) this.addEnergy(h.feast); if (h?.pass) { const q = this.nearestTo(f.x, f.y, 320, q => q !== f && !q.dead && !(q.huntT > this.t)); if (q) { q.huntT = f.huntT; this.fxn('mark', q.x, q.y, {r: q.r}); } } }
    if (this.view) this.fx.push({k: 'die', x: f.x, y: f.y, r: f.r, art: f.art, big: f.boss, kw: null, col: f.T.tint}); this.drop(f);
  };
  P.addEnergy = function (n) { this.energy = Math.min(this.maxEnergy, this.energy + n); };
  // what stays on a foe. by: which card or Ember gets the credit
  P.poison = function (f, n, by) { if (f.dead) return; f.psn = Math.min(BASE.poison.max, (f.psn || 0) + n); f.psnT = this.t + BASE.poison.time; f.psnBy = by; this.poisoned = (this.poisoned || 0) + n; };
  P.wound = function (f, n) { if (f.dead) return; f.wnd = Math.min(BASE.wound.max, (f.wnd || 0) + n); f.wndT = this.t + BASE.wound.time; };
  P.breakArmor = function (f, sec) { if (f.dead) return; f.breakT = Math.max(f.breakT || 0, this.t + sec); this.held(f); };
  P.stun = function (f, sec, root) { if (f.dead || f.final) return; if (f.boss) { if (this.t < (f.sureT || 0)) return; f.sureT = this.t + 3; sec = Math.min(sec, .5); } if (root) f.rootT = Math.max(f.rootT, sec); else f.stunT = Math.max(f.stunT, sec); this.held(f); };
  // Shadow Pursuit answers all three of those. Its own stab never sets off another one
  P.held = function (f) { if (!this.emb.pursuit || this.rnd() >= .25) return; this.fire('pursuit'); this.later(.12, () => { if (f.dead) return; const a = this.rnd() * TAU; this.ghost(f.x - Math.cos(a) * 46, f.y - Math.sin(a) * 46, a, 'throw'); this.hit(f, this.pw(40), {src: 'pursuit', x: f.x - Math.cos(a) * 46, y: f.y - Math.sin(a) * 46}); }); };
  P.ghost = function (x, y, ang, act = 'cut', life = .42, o = {}) { const s = {id: ++this.ids, t: 0, x, y, ang, face: Math.cos(ang) < 0 ? -1 : 1, hitT: this.t, act, life, kk: 0, r: 78, ...o}; this.shades.push(s); if (this.shades.length > 14) this.shades.splice(this.shades.findIndex(q => !q.fights), 1); this.fxn('shade', x, y, {id: s.id}); return s; };
  P.hide = function (sec) { this.hidT = Math.max(this.hidT, this.t + sec); this.struck = false; this.lures = this.lures.filter(l => l.s); this.lures.push({x: this.p.x, y: this.p.y, till: this.hidT}); this.fxn('wrap', this.p.x, this.p.y, {}); };

  over('hurt', function (dmg, f, o) {
    const p = this.p, C = this.curse; if (this.hidT > this.t && f && !f.boss && !f.final) return false;
    if (f?.boss && C.giants) dmg *= 1.3; if (C.thin) dmg *= 1.15; if (this.emb.adversity && this.t < this.advT) { dmg *= .79; if (p.inv <= 0) this.fire('adversity'); }
    return P.hurt.was.call(this, dmg, f, o);
  });
  const spawn = P.spawn; P.spawn = function (...a) { const f = spawn.apply(this, a); if (this.rue && this.curse.crowded) f.hp = f.maxHp *= 1.15; return f; };

  // ── her own three moves
  // the dash is yours on Space. Until you use it she dashes by herself when something is about to touch her
  P.tryDash = function (mine) {
    const p = this.p, D = this.dash; if (mine) D.by = true; if (D.have < 1 || p.dead || this.mv) return false; const f = this.nearest(120); D.have--; if (D.k <= 0) D.k = BASE.dashCd; D.n++;
    const a = p.moving || !f ? p.face : this.aim(f) + Math.PI, E = this.emb, x0 = p.x, y0 = p.y; this.lunge(a, BASE.dashLen, BASE.dashTime, BASE.dashSafe + (E.evasion ? .25 : 0));
    if (E.evasion) this.fire('evasion'); if (E.ambush) { this.ambushT = this.t + BASE.dashTime + .7; this.fire('ambush'); } this.crossing = !!E.cross; if (E.cross) { this.blow.cd = Math.min(this.blow.cd, BASE.dashTime); }
    if (E.afterimage) { this.fire('afterimage'); this.ghost(x0, y0, a, 'cut', .5); this.around(x0, y0, 105, this.pw(36), {src: 'afterimage'}, true); }
    if (E.escape && this.rnd() < .25) { this.fire('escape'); this.hide(2.5); }
    if (E.poisonbomb) { this.fire('poisonbomb'); const x = x0 + Math.cos(a) * 250, y = y0 + Math.sin(a) * 250; this.fxn('can', x0, y0, {x2: x, y2: y, t: .3}); this.later(.3, () => this.cloud(x, y, 88, 6, 2, 'poisonbomb')); }
    if (E.bladewave && D.n % 3 === 0) { this.fire('bladewave'); for (const q of [-.35, 0, .35]) this.blade({x: x0, y: y0, ang: a + q, dmg: this.pw(40), src: 'bladewave', pierce: 1, r: 26, kind: 'wave'}); }
    return true;
  };
  P.lunge = function (a, len, time, safe) { const p = this.p; this.mv = {vx: Math.cos(a) * len / time, vy: Math.sin(a) * len / time, t: time}; p.inv = Math.max(p.inv, time + safe); this.act('step', a, time + .12, true); this.fxn('dash', p.x, p.y, {ang: a, len, w: 42}); };
  P.around = function (x, y, r, dmg, o, quiet) { const l = this.near(x, y, r).slice(); for (const f of l) this.hit(f, dmg, {...o, x, y}); this.strikeLamps(x, y, r); if (!quiet) this.fxn('halo', x, y, {r}); return l; };
  P.cloud = function (x, y, r, life, n, src) { this.zone({x, y, r, life, every: .5, k: .05, kind: 'venom', tick: z => { for (const f of this.near(z.x, z.y, z.r).slice()) this.poison(f, n, src); }}); this.fxn('fog', x, y, {r}); };
  // one blade in the air: thrown knives, waves, wheelblades
  P.blade = function (o) {
    const speed = o.speed || KNIFE.speed; return this.shoot({x: o.x + Math.cos(o.ang) * 16, y: o.y + Math.sin(o.ang) * 16, ang: o.ang, speed, life: (o.range || KNIFE.range) / speed, r: o.r || 12, pierce: o.pierce || 1, src: o.src, kind: o.kind || 'knife', keen: !!o.keen, shade: !!o.shade, dmg: o.dmg,
      on: (f, h) => { const x = f.x, y = f.y; this.hit(f, h.dmg, {src: o.src, knife: true, crit: o.crit, x: o.x, y: o.y}); if (o.poison) this.poison(f, o.poison, o.by || o.src); this.push(f, atan(h.vy, h.vx), 36); this.fxn('tick', x, y - f.z, {ang: atan(h.vy, h.vx), keen: o.keen, shade: o.shade, big: o.kind === 'wheel'});
        if (o.hop > 0) { const q = this.nearestTo(x, y, 230, q => !h.seen.has(q.id) && !q.dead); if (q) { this.fire('ricochet'); const b = this.blade({...o, x, y, ang: atan(q.y - y, q.x - x), hop: o.hop - 1, range: 260}); for (const id of h.seen) b.seen.add(id); } } }});
  };
  // what every knife she throws has on it, whichever card or move threw it
  P.honed = function () { const E = this.emb, c = this.card('coating')?.s, v = this.card('bladerain')?.s.venom, n = (E.venomknives ? 2 : 0) + (v ? 3 : 0) + (c?.knives && this.coatT > this.t ? c.poison : 0); return {pierce: E.straight ? 99 : 1, hop: E.ricochet && !E.straight ? 2 : 0, poison: n, by: E.venomknives ? 'venomknives' : v ? 'bladerain' : 'coating'}; };
  P.throwKnife = function (cost) {
    const f = this.nearest(KNIFE.range * .95); if (!f) return false; const p = this.p, E = this.emb, a = this.aim(f), hot = E.charged && this.t - this.toss.last > 1, dmg = this.pw(KNIFE.dmg) * (hot ? 2.5 : 1), n = E.fanthrow ? 3 : 1, e = this.honed();
    if (hot) this.fire('charged'); this.energy -= cost; this.toss.last = this.t; if (!(p.anim && this.t < p.anim.t + p.anim.dur)) this.act('throw', a, .2); this.fxn('flick', p.x, p.y, {ang: a});
    const volley = (x, y, ang, d, src, shade) => { for (let i = 0; i < n; i++) this.blade({x, y, ang: ang + (i - (n - 1) / 2) * .2, dmg: d, src, keen: hot && !shade, shade, ...e}); }; volley(p.x, p.y, a, dmg, 'throw');
    const copy = (d, src) => this.later(.1, () => { const s = this.ghost(p.x - Math.cos(a) * 40 - Math.sin(a) * 34, p.y - Math.sin(a) * 40 + Math.cos(a) * 34, a, 'throw'), g = this.nearestTo(s.x, s.y, KNIFE.range); if (g) s.ang = atan(g.y - s.y, g.x - s.x); volley(s.x, s.y, s.ang, d, src, true); });
    if (E.thrower) { this.fire('thrower'); copy(dmg * 1.5, 'thrower'); } if (E.summon && this.rnd() < .5) { this.fire('summon'); copy(dmg, 'summon'); }
    const rain = this.card('bladerain'); if (rain?.s.passive && this.t > (rain.st.free || 0)) { rain.st.free = this.t + 2.5; this.rain(rain); } return true;
  };
  P.rain = function (ab) { const s = ab.s, c = this.thickest(400, s.r); if (!c) return false; this.zone({x: c.x, y: c.y, r: s.r, life: s.life, every: .25, k: 0, kind: 'rain', tick: z => { for (const f of this.near(z.x, z.y, z.r).slice()) { this.hit(f, s.dmg, {src: 'bladerain', x: f.x, y: f.y}); this.poison(f, s.poison, 'bladerain'); } }}); return true; };

  P.stepCombo = function (dt) {
    const B = this.blow, E = this.emb, p = this.p; B.cd -= dt * this.mul.tempo * (this.coatT > this.t ? 1.15 + (this.card('coating').s.fast || 0) : 1); if (B.cd > 0) return; const cross = this.crossing, c = cross ? {...COMBO[0], dmg: 40, r: 135, arc: TAU, t: .34} : COMBO[B.n], thrust = !!c.thrust, flash = thrust && E.cross, f = this.nearest(thrust ? c.len * .85 : c.r * .95);
    if (!f) { B.idle += dt; if (B.idle > 1.2) B.n = 0; return; } B.idle = 0; const a = this.aim(f), dmg = this.pw(flash ? 48 : c.dmg); let l; B.cd = c.t;
    if (thrust) { const len = flash ? 290 : c.len, go = i => { l = this.grid.line(p.x, p.y, a, len, flash ? 84 : c.w, []).slice(); this.fxn('thrust', p.x, p.y, {ang: a, len, w: flash ? 84 : c.w}); for (const q of l) this.hit(q, dmg, {src: 'combo', melee: true, thrust: true}); this.act('throw', a, .24); }; go(); if (flash) this.fire('cross'); if (E.consecutive) { this.fire('consecutive'); for (const i of [1, 2]) this.later(i * .1, () => go(i)); } }
    else { l = this.grid.cone(p.x, p.y, a, c.r, Math.min(c.arc, TAU), []).slice(); this.act(cross ? 'spin' : B.n % 2 ? 'slashB' : 'slashA', a, cross ? .3 : .26); this.fxn('cut', p.x, p.y, {r: c.r, ang: a, arc: c.arc, back: B.n % 2 === 1, big: cross}); for (const q of l) { this.hit(q, dmg, {src: 'combo', melee: true}); this.push(q, this.aim(q), 60); } if (cross) this.fire('cross'); this.strikeLamps(p.x + Math.cos(a) * c.r * .5, p.y + Math.sin(a) * c.r * .5, c.r * .5); }
    if (l.length) {
      if (E.adversity) this.advT = this.t + 3; if (E.lifesteal && this.leech > 0) { const h = Math.min(this.leech, l.length * .3); this.leech -= h; this.heal(h); }
      if (E.summon && this.rnd() < .5) { this.fire('summon'); this.later(.12, () => { this.ghost(f.x - Math.cos(a + 1.9) * 52, f.y - Math.sin(a + 1.9) * 52, a + 1.9); for (const q of this.near(f.x, f.y, 70).slice()) this.hit(q, dmg, {src: 'summon', x: f.x - Math.cos(a + 1.9) * 52, y: f.y - Math.sin(a + 1.9) * 52}); }); }
      if (E.hate && ++this.bank2 >= 3) { this.bank2 = 0; this.fire('hate'); this.bolt(f, this.pw(45), 'hate'); }
      if (E.twin && !cross && B.n === 3) { this.fire('twin'); p.inv = Math.max(p.inv, .3); this.fxn('wrap', p.x, p.y, {}); for (const s of [-1, 1]) this.later(.08 + .08 * (s > 0), () => { this.ghost(p.x + Math.cos(a + s) * 60, p.y + Math.sin(a + s) * 60, a - s * .6); this.around(p.x, p.y, 128, this.pw(36), {src: 'twin'}, true); }); }
    }
    if (cross) this.crossing = false; else B.n = (B.n + 1) % COMBO.length;
  };
  P.bolt = function (f, dmg, src, root) { this.fxn('bolt', f.x, f.y, {r: 54}); for (const q of this.near(f.x, f.y, src === 'chain' ? 8 : 54).slice()) if (q !== f) this.hit(q, dmg * .6, {src, x: q.x, y: q.y}); this.hit(f, dmg, {src, x: f.x, y: f.y}); if (root) this.stun(f, root, true); };

  // ── the thirteen cards. false: nobody to use it on, so she keeps it
  const CAST = {
    raid(w, ab, s) { const a = w.busiest(s.len, s.w); if (a === null) return false; const p = w.p, x = p.x, y = p.y, l = w.grid.line(x, y, a, s.len, s.w, []).slice(); if (!l.length) return false; w.lunge(a, s.len, .2, .15);
      for (let i = 0; i < s.hits; i++) w.later(.06 + i * .06, () => { const d = s.len * ((i % 3) + .8) / 3.4; w.ghost(x + Math.cos(a) * d, y + Math.sin(a) * d, a + (i % 2 ? 2 : -2), 'cut', .34); for (const f of l) { if (f.dead) continue; w.hit(f, s.dmg, {src: 'raid', x, y}); if (s.broke && w.rnd() < s.broke) w.breakArmor(f, 6); } }); if (s.hide) w.later(.25, () => w.hide(s.hide)); },
    stabs(w, ab, s) { const f = w.toughest(s.range); if (!f) return false; const p = w.p, d = Math.max(10, hyp(f.x - p.x, f.y - p.y) - f.r - 20), a = w.aim(f); w.lunge(a, d, .12, .1 + s.n * .07);
      for (let i = 0; i < s.n; i++) w.later(.13 + i * .07, () => { w.act('throw', w.aim(f), .1, true); w.fxn('thrust', p.x, p.y, {ang: w.aim(f), len: 90, w: 30}); for (const q of s.wide ? w.near(f.x, f.y, s.r).slice() : [f]) w.hit(q, s.stab, {src: 'stabs', sure: !!s.sure}); });
      w.later(.16 + s.n * .07, () => { w.act('spin', a, .26, true); w.hit(f, s.dmg, {src: 'stabs'}); if (s.stun) w.stun(f, s.stun); for (const q of w.near(f.x, f.y, s.r).slice()) if (q !== f) { w.hit(q, s.splash, {src: 'stabs'}); if (s.stun) w.stun(q, s.stun); } w.fxn('halo', f.x, f.y, {r: s.r}); w.addEnergy(s.back); w.lunge(w.aim(f) + Math.PI, 90, .12, .15); }); },
    chain(w, ab, s) { const l = w.near(w.p.x, w.p.y, s.range).slice().sort((a, b) => b.hp - a.hp).slice(0, s.n); if (l.length < 2 && !l[0]?.boss) return false; w.act('point', w.aim(l[0]), .4); let was = w.p; l.forEach((f, i) => { const from = was; was = f; w.later(i * .05, () => { if (f.dead) return; w.fxArc(from, f, 'launch'); w.bolt(f, s.dmg, 'chain', s.hold); }); if (s.again) w.later(s.hold, () => { if (!f.dead) w.bolt(f, s.dmg, 'chain'); }); }); },
    hook(w, ab, s) { let f = null, far = 60; for (const q of w.near(w.p.x, w.p.y, s.range)) { const d = hyp(q.x - w.p.x, q.y - w.p.y); if (d > far && w.near(q.x, q.y, 80).length > 1 || q.boss && d > 60) { far = d; f = q; } } if (!f) return false; const p = w.p, a = w.aim(f), d = hyp(f.x - p.x, f.y - p.y); w.act('hook', a, .3, true); w.fxn('hook', p.x, p.y, {ang: a, len: d, w: 40}); w.hit(f, s.dmg, {src: 'hook'}); w.stun(f, s.stun); w.lunge(a, Math.max(20, d - f.r - 16), .16, .4);
      const spin = () => { w.act('spin', a, .3, true); for (const q of w.around(p.x, p.y, s.r, s.spin, {src: 'hook'})) { if (s.broke) w.breakArmor(q, 6); w.push(q, w.aim(q), 170); } }; w.later(.2, spin); if (s.twice) w.later(.45, spin); },
    boomerang(w, ab, s) { if (!w.nearest(s.orbit * 1.5)) return false; ab.st.on = s.life; w.act('spin', undefined, .3); },
    rapid(w, ab, s) { if (!w.nearest(400)) return false; for (let i = 0; i < s.n; i++) w.later(i * .07, () => { const f = w.nearest(KNIFE.range), p = w.p; if (!f) return; const a = w.aim(f), e = w.honed(); if (i % 3 === 0) { w.act('throw', a, .2); w.fxn('flick', p.x, p.y, {ang: a}); } for (const q of s.pair ? [-.08, .08] : [0]) w.blade({x: p.x, y: p.y, ang: a + q, dmg: s.dmg, src: 'rapid', ...e, pierce: Math.max(e.pierce, s.pierce || 1), crit: s.crit}); }); },
    fan(w, ab, s) { if (w.near(w.p.x, w.p.y, 230).length < 3 && !w.nearest(230, f => f.boss)) return false; const go = off => { const p = w.p, e = w.honed(); w.act('scatter', undefined, .36, true); for (let i = 0; i < s.n; i++) w.blade({x: p.x, y: p.y, ang: off + i / s.n * TAU, dmg: s.dmg, src: 'fan', ...e, pierce: Math.max(e.pierce, s.pierce), poison: e.poison + (s.poison || 0), by: s.poison ? 'fan' : e.by, range: 340}); w.fxn('flick', p.x, p.y, {ang: 0}); }; go(0); if (s.again) w.later(.3, () => go(Math.PI / s.n)); },
    bladerain(w, ab, s) { if (s.passive) return false; const ok = w.rain(ab); if (ok) w.act('toss', undefined, .4); return ok ? undefined : false; },
    coating(w, ab, s) { if (!w.nearest(200)) return false; w.coatT = w.t + s.life; w.fxn('fog', w.p.x, w.p.y, {r: 50}); },
    hunt(w, ab, s) { const l = w.near(w.p.x, w.p.y, s.range).slice().sort((a, b) => b.hp - a.hp).slice(0, s.n); if (!l.length) return false; for (const f of l) { f.huntT = w.t + s.life; w.fxn('mark', f.x, f.y, {r: f.r}); } w.act('point', w.aim(l[0]), .3); },
    clones(w, ab, s) { if (!w.nearest(320)) return false; const p = w.p; for (let i = 0; i < s.n; i++) { const a = i / s.n * TAU, c = w.ghost(p.x + Math.cos(a) * 50, p.y + Math.sin(a) * 50, a, 'cut', s.life, {fights: true, dmg: s.dmg, k: .1 * i, r: s.r}); if (s.lure) w.lures.push({x: c.x, y: c.y, s: c}); } w.act('burst', undefined, .4); },
    smoke(w, ab, s) { if (w.near(w.p.x, w.p.y, 170).length < 4 && w.p.hp > w.p.maxHp * .6) return false; if (!w.nearest(200)) return false; const p = w.p; w.hide(s.life); w.act('toss', undefined, .3); w.fxn('smoke', p.x, p.y, {r: s.r}); w.zone({x: p.x, y: p.y, r: s.r, life: s.life, every: .5, k: .05, kind: 'smoke', tick: z => { if (!s.slow && !s.poison) return; for (const f of w.near(z.x, z.y, z.r).slice()) { if (s.slow) { f.slow = Math.min(f.slow, f.boss ? .8 : .5); f.slowT = Math.max(f.slowT, .7); } if (s.poison) w.poison(f, s.poison, 'smoke'); } }}); },
    detonate(w, ab, s) { const l = w.near(w.p.x, w.p.y, s.range).filter(f => f.psn >= 4); let n = 0; for (const f of l) n += f.psn; if (n < 24) return false; w.act('burst', undefined, .4); for (const f of l.slice(0, 60)) { const d = s.dmg * f.psn; f.psn = Math.floor(f.psn * s.keep); w.fxn('pop', f.x, f.y, {r: s.r}); w.hit(f, d, {src: 'detonate', dot: true, kw: 'poison'}); let k = 0; for (const q of w.near(f.x, f.y, s.r).slice()) if (q !== f && !q.dead && k++ < 5) w.hit(q, d * .5, {src: 'detonate', dot: true, kw: 'poison'}); } if (s.feed) w.addEnergy(s.feed); },
  };

  over('stepKit', function (dt) {
    const p = this.p, E = this.emb, D = this.dash; if (this.rueLevel !== this.level) { this.rueLevel = this.level; this.recount(); }
    this.energy = Math.min(this.maxEnergy, this.energy + this.regen * dt); this.leech = Math.min(1.5, this.leech + 1.5 * dt);
    if (D.have < this.maxDash) { D.k -= dt; if (D.k <= 0) { D.have++; D.k = D.have < this.maxDash ? BASE.dashCd : 0; } }
    if (this.mv) { const m = this.mv, d = Math.min(dt, m.t); p.x += m.vx * d; p.y += m.vy * d; if ((m.t -= dt) <= 0) this.mv = null; }
    // foes turn to where they are going a moment late, so a dash past them, a shadow or a cloud of smoke opens their backs
    const hid = this.hidT > this.t, beat = (this.statK -= dt) <= 0; if (beat) this.statK += .5;
    for (const f of this.foes) {
      if (f.dead) continue; if (!(f.stunT > 0 || f.rootT > 0 || f.fixed) && (f.lookK = (f.lookK ?? f.id % 7 * .05) - dt) <= 0) { f.lookK = f.boss ? .6 : .35; const b = this.lures.length && this.lureFor(f, hyp(p.x - f.x, p.y - f.y)) || p; f.look = atan(b.y - f.y, b.x - f.x); }
      if (E.opener && !f.met && (f.x - p.x) ** 2 + (f.y - p.y) ** 2 < 260 * 260) { f.met = true; this.poison(f, 4, 'opener'); this.fire('opener'); }
      if (!beat) continue;
      if (f.psn > 0) { if (this.t > f.psnT) f.psn = 0; else this.hit(f, this.pw(f.psn * BASE.poison.dmg * .5), {src: f.psnBy, dot: true, kw: 'poison'}); }
      if (f.wnd > 0 && !f.dead) { if (this.t > f.wndT) f.wnd = 0; else this.hit(f, this.pw(f.wnd * BASE.wound.dmg * .5), {src: 'split', dot: true, kw: 'wound'}); }
    }
    if (this.lures.length) { let n = 0; for (const l of this.lures) { if (l.s) { if (!this.shades.includes(l.s)) continue; l.x = l.s.x; l.y = l.s.y; } else if (this.t > l.till) continue; this.lures[n++] = l; } this.lures.length = n; }
    this.stepShades(dt); if (p.dead) return;
    if (!D.by && D.have >= 1 && p.inv <= 0 && !hid && this.danger()) this.tryDash(false);
    let save = 0;
    for (const ab of this.abilities) {
      const s = ab.s; this.cur = ab; if (ab.id === 'boomerang') this.stepWheels(ab, s, dt); if (ab.cd > 0) { ab.cd -= dt; if (ab.cd > .8) continue; } if (s.passive) continue;
      if (ab.cd > 0 || this.energy < s.energy || this.mv) { save = Math.max(save, s.energy); continue; }
      ab.idle = CAST[ab.id](this, ab, s) === false; if (ab.idle) { ab.cd = .1; continue; } this.energy -= s.energy; ab.casts++; ab.cd = s.cd;
      if (E.wheel) { this.fire('wheel'); const f = this.nearest(400), a = f ? this.aim(f) : p.face; this.blade({x: p.x, y: p.y, ang: a, dmg: this.pw(55), src: 'wheel', pierce: 99, r: 30, speed: 360, range: 460, kind: 'wheel'}); }
    }
    this.cur = null; if (!this.mv) this.stepCombo(dt);
    const cost = KNIFE.cost + (E.thrower ? 1 : 0); if ((this.toss.cd -= dt * this.mul.tempo) <= 0 && this.energy >= cost && (!save || this.energy - cost >= save || this.energy >= this.maxEnergy - .01)) this.toss.cd = this.throwKnife(cost) ? KNIFE.cd : .1;
  });
  // is something about to touch her? The same warnings a player sees: bodies close by, and what is drawn on the ground
  P.danger = function () {
    const p = this.p; for (const f of this.near(p.x, p.y, p.r + 16)) if (!(f.stunT > 0) && !f.jump && f.dmg > 1) return true;
    if (this.hazards) for (const h of this.hazards) { if (h.kind === 'ring') { if (h.go && !h.hit && Math.abs(hyp(p.x - h.x, p.y - h.y) - h.r - 20) < 24) return true; continue; } if (h.dur - h.t > .12) continue; if (h.kind === 'circle') { if (hyp(p.x - h.x, p.y - h.y) < h.r + 6) return true; } else { const c = Math.cos(h.a), s = Math.sin(h.a), dx = p.x - h.x, dy = p.y - h.y, u = dx * c + dy * s; if (u > 0 && u < h.len && Math.abs(-dx * s + dy * c) < h.w / 2 + 6) return true; } } return false;
  };
  P.stepWheels = function (ab, s, dt) {
    const st = ab.st, p = this.p; if (!(st.on > 0)) return; st.on -= dt; st.a = (st.a || 0) + dt * 4.6; st.at = [];
    for (let ring = 0; ring < (s.outer ? 2 : 1); ring++) for (let i = 0; i < s.n; i++) { const a = (ring ? -st.a : st.a) + i / s.n * TAU, o = s.orbit * (ring ? 1.65 : 1), x = p.x + Math.cos(a) * o, y = p.y + Math.sin(a) * o; st.at.push([x, y, s.r]); for (const f of this.near(x, y, s.r).slice()) if (this.touch(f, 'wheel' + ring, .35)) { this.hit(f, s.dmg, {src: 'boomerang', x: p.x, y: p.y}); if (s.broke && !(f.breakT > this.t)) this.breakArmor(f, 4); this.fxn('tick', f.x, f.y, {ang: a + 1.57}); } }
  };
  P.stepShades = function (dt) {
    let n = 0; for (const s of this.shades) {
      s.t += dt; if (s.t >= s.life) { this.fxn('shadego', s.x, s.y, {}); continue; }
      if (s.fights) { const f = this.nearestTo(s.x, s.y, 420); if (f) { const d = hyp(f.x - s.x, f.y - s.y), a = atan(f.y - s.y, f.x - s.x); s.ang = a; s.face = Math.cos(a) < 0 ? -1 : 1; if (d > f.r + 34) { const v = Math.min(d, 330 * dt); s.x += Math.cos(a) * v; s.y += Math.sin(a) * v; } if ((s.k -= dt) <= 0 && d < s.r + f.r) { s.k = .55; s.hitT = this.t; this.fxn('cut', s.x, s.y, {r: s.r, ang: a, arc: 2.6, shade: true}); for (const q of this.grid.cone(s.x, s.y, a, s.r, 2.6, []).slice()) this.hit(q, s.dmg, {src: 'clones', x: s.x, y: s.y}); } } }
      this.shades[n++] = s;
    } this.shades.length = n;
  };

  // ── choices. Every even level deals Magic Cards, every odd one an Ember, until there is nothing left to deal
  const pickN = (w, pool, n, wt = () => 1) => { const out = []; pool = pool.slice(); while (out.length < n && pool.length) { let s = 0; for (const x of pool) s += wt(x); let r = w.rnd() * s, i = 0; for (; i < pool.length - 1; i++) { r -= wt(pool[i]); if (r <= 0) break; } out.push(pool.splice(i, 1)[0]); } return out; };
  const seenLess = (w, id) => w.seen?.has(id) ? .35 : 1;          // since Cinderia 0.6.5 a reroll leans towards what you have not been shown
  P.cardChoice = function () {
    const held = new Set(this.abilities.map(a => a.id)), up = this.abilities.filter(a => a.rank < BASE.levels).map(ab => ({type: 'up', id: ab.id, ab, rank: ab.rank + 1})), fresh = this.abilities.length < BASE.slots ? CARDS.filter(c => !held.has(c.id) && !this.banned.has(c.id)).map(def => ({type: 'card', id: def.id, def})) : [];
    return {kind: 'card', options: pickN(this, [...up, ...fresh], 3, o => (o.type === 'up' ? 1.6 : 1) * seenLess(this, o.id))};
  };
  P.emberChoice = function (free) { return {kind: 'ember', free, options: pickN(this, EMBERS.filter(e => !this.emb[e.id] && !this.banned.has(e.id)), 3, e => seenLess(this, e.id)).map(ember => ({type: 'ember', id: ember.id, ember, free}))}; };
  P.statChoice = function () { return {kind: 'stat', options: pickN(this, STATS.filter(b => (this.body[b.id] || 0) < b.max), 3).map(body => ({type: 'body', id: body.id, body}))}; };
  // the Herald's gift: Cinderia's Realm of Desire, which strengthens you or lifts a curse
  P.desire = function () { const o = [{type: 'gift', id: 'power'}, {type: 'gift', id: 'ember'}]; if (this.curses.length) o.unshift({type: 'gift', id: 'cure', curse: this.curses[this.curses.length - 1]}); return {kind: 'desire', options: o}; };
  P.levelChoice = function (level) { const cards = this.abilities.length < BASE.slots || this.abilities.some(a => a.rank < BASE.levels); if (level % 2 === 0 && cards) return this.cardChoice(); if (this.given < EMBER_PICKS) return this.emberChoice(); return cards ? this.cardChoice() : this.statChoice(); };
  over('openChoice', function (q) {
    this.seen = new Set(); const c = q.kind === 'level' ? this.levelChoice(q.level) : q.kind === 'augment' ? this.desire() : q.kind === 'chest' ? this.gear(q) : q.kind === 'branch' ? this.branchChoice(q.ab) : null; this.choice = c; if (c) c.level = q.level;
    if (c && !c.options.length) this.choice = null;
  });
  P.branchChoice = function (ab) { return {kind: 'branch', ab, options: [0, 1].map(side => ({type: 'branch', id: ab.id + side, ab, side}))}; };
  // a chest is gear: 1, 3 or 5 attributes, by the chest's own odds
  P.gear = function (q) { const n = this.rnd() * 100 < q.odds[0] ? 5 : this.rnd() * 100 < q.odds[1] ? 3 : 1, got = []; for (let i = 0; i < n; i++) { const [b] = pickN(this, STATS.filter(b => (this.body[b.id] || 0) < b.max), 1); if (!b) break; this.addStat(b.id); got.push({type: 'body', id: b.id, body: b}); } this.chests = (this.chests || 0) + 1; return {kind: 'chest', n, got, options: [{type: 'ok', id: 'ok'}]}; };
  P.addStat = function (id) { this.body[id] = (this.body[id] || 0) + 1; if (id === 'health') { this.p.maxHp += 20; this.heal(20); } this.recount(); };
  P.takeEmber = function (id, free) {
    const e = EMB[id]; if (!e || this.emb[id]) return; this.emb[id] = true; this.embers.push(id); if (!free) { this.erosion += e.erosion; while (this.erosion >= BASE.erosion) { this.erosion -= BASE.erosion; this.addCurse(); } } if (id === 'flexible') this.dash.have++; this.recount();
  };
  P.addCurse = function () { const l = CURSES.filter(c => !this.curse[c.id]); if (!l.length) return; const c = this.rnd.pick(l); this.curse[c.id] = true; this.curses.push(c.id); if (c.id === 'frail') { this.p.maxHp -= 20; this.p.hp = Math.min(this.p.hp, this.p.maxHp); } this.recount(); this.news = {curse: c}; };
  P.lift = function (id) { if (!this.curse[id]) return; delete this.curse[id]; this.curses.splice(this.curses.indexOf(id), 1); if (id === 'frail') this.p.maxHp += 20; this.recount(); };
  over('choose', function (i) {
    const c = this.choice, o = c?.options[i]; if (!o) return false; this.choice = null; this.p.inv = Math.max(this.p.inv, .8);
    if (o.type === 'card') this.gain(o.id); else if (o.type === 'up') { this.choice = this.branchChoice(o.ab); this.choice.level = c.level; } else if (o.type === 'branch') { o.ab.picks.push(o.side); o.ab.rank++; this.recount(); }
    else if (o.type === 'ember') { if (!o.free) this.given++; this.takeEmber(o.id, o.free); } else if (o.type === 'body') this.addStat(o.id);
    else if (o.type === 'gift') { if (o.id === 'cure') this.lift(o.curse); else if (o.id === 'power') for (const s of ['strength', 'agility', 'spirit']) { if ((this.body[s] || 0) < STATS.find(b => b.id === s).max) this.addStat(s); } else this.choice = this.emberChoice(true); } return true;
  });
  const again = (w, c) => { for (const o of c.options) w.seen.add(o.id); const n = c.kind === 'card' ? w.cardChoice() : c.kind === 'ember' ? w.emberChoice(c.free) : w.statChoice(); n.level = c.level; w.choice = n; return true; };
  over('stuck', () => false);
  over('reroll', function () { const c = this.choice; if (!c || !['card', 'ember', 'stat'].includes(c.kind) || this.rerolls <= 0) return false; this.rerolls--; return again(this, c); });
  over('banish', function (i) { const c = this.choice, o = c?.options[i]; if (!o || !['card', 'ember'].includes(o.type) || this.banishes <= 0) return false; this.banishes--; this.banned.add(o.id); return again(this, c); });
  over('skip', function () { const c = this.choice; if (!c || c.kind === 'chest' || c.kind === 'branch') return false; if (c.kind === 'ember' && !c.free) this.given++; this.choice = null; this.heal(15); return true; });          // turning down an Ember is a real choice: no Erosion
}
