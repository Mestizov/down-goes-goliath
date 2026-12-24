import {S, ABILITIES, EMBERS, wait} from '../data/street.js';
import {BODY} from '../data/augments.js';
import {R, KEYS} from '../data/keywords.js';
import {RUN} from './world.js';
// The rebuilt Talus. Laid over the World's own functions, and steps aside for everybody else. Every number comes from S (data/street.js), read at the
// moment it is used, so the Sliders work in the middle of a fight; what is worked out ahead of time is put right by retune().
const hyp = Math.hypot, atan = Math.atan2, TAU = Math.PI * 2, EM = S.em, DEF = Object.fromEntries(ABILITIES.map(a => [a.id, a])), EMB = Object.fromEntries(EMBERS.map(e => [e.id, e]));
const segDist = (px, py, f) => { const c = Math.cos(f.a), s = Math.sin(f.a), dx = px - f.x, dy = py - f.y, u = Math.max(0, Math.min(f.len, dx * c + dy * s)); return hyp(dx - c * u, dy - s * u); };
export function installStreet(W) {
  const P = W.prototype, spawnWas = P.spawn, over = (name, fn) => { const was = P[name]; P[name] = function (...a) { return this.street ? fn.apply(this, a) : was?.apply(this, a); }; };
  Object.defineProperty(P, 'street', {get() { return this.hero === 'street'; }});
  over('gain', function (id) {
    if (id === 'street') { this.fis = []; this.waves = []; this.e = {}; this.embers = []; this.given = 0; this.jump = {have: S.jump.have, k: 0, n: 0, combo: 0, last: -9, to: null}; this.punchN = 0; this.punchK = .4; this.waveN = 0; this.castN = 0; this.tick = {broken: 2, metro: 1, guard: 4, steps: 0}; this.gore = 0; this.passed = 0; this.gravesT = 0; this.rerolls = S.luck.rerolls; this.p.hp = this.p.maxHp = this.hpWas = S.me.hp; this.gain('piledriver'); this.retune(); return null; }
    const ab = {id, def: DEF[id], s: {cd: 1}, rank: 1, fork: null, silent: false, cd: .6, st: {}, casts: 0, ult: false, born: this.t}; this.abilities.push(ab); this.recount(); return ab;
  });
  over('recount', function () {
    const b = this.body, m = this.mul, E = this.e; this.flags = {}; this.keys = new Set(); this.force = 0; for (const k of KEYS) this.res[k] = 0;
    m.dmg = 1 + .08 * (b.might || 0); m.area = (1.15 + .06 * (b.reach || 0)) * (E.bigger ? 1 + EM.bigger : 1); m.tempo = (1 + .053 * (b.tempo || 0)) / (E.shortbreath ? 1 - EM.shortbreath : 1); m.armor = 1.5 * (b.armor || 0); m.speed = (1 + .06 * (b.speed || 0)) * S.me.speed / RUN.speed; m.magnet = (1 + .3 * (b.magnet || 0)) * S.me.pickup / RUN.pickup; m.mend = .4 * (b.mend || 0);
    this.maxJumps = S.jump.have + (E.thirdjump ? EM.thirdjump : 0); this.jumpCd = S.jump.cd / (E.quicklegs ? EM.quicklegs : 1); for (const a of this.abilities) a.s.cd = wait(a.id, a.rank) / m.tempo;
  });
  // how much tougher than the game's own table everyone is at a moment: four points on the clock, joined by straight lines
  const curve = t => { const M = S.mob, l = [M.hp0, M.hp5, M.hp10, M.hp15], k = Math.min(2.999, Math.max(0, t / 300)), i = Math.floor(k); return l[i] + (l[i + 1] - l[i]) * (k - i); };
  P.foeK = f => ({hp: f.wall ? 1 : f.final ? S.mob.goliath : curve(f.at0) * (f.boss ? S.mob.boss : 1), dmg: S.mob.dmg, sp: f.fixed || f.wall ? 1 : S.mob.speed});
  // a slider moved: everyone already on the street changes with it, and so does he
  P.retune = function () {
    this.crowdK = S.mob.count; this.cap = S.mob.most; this.xpK = S.luck.xp; this.steep = 1 + S.luck.steep; this.grow = S.me.grow; this.safeT = S.me.safe; this.recount();
    for (const f of this.foes) { if (!f.k0) continue; const k = this.foeK(f), was = f.k0, q = k.hp / was.hp; f.hp *= q; f.maxHp *= q; if (f.gate) f.gate *= q; if (was.dmg > 0) f.dmg *= k.dmg / was.dmg; else f.dmg = f.T.dmg * (this.hard ? 1.5 : 1) * k.dmg; f.speed *= k.sp / was.sp; f.k0 = k; }
    if (this.hpWas !== S.me.hp) { const d = S.me.hp - this.hpWas; this.hpWas = S.me.hp; this.p.maxHp = Math.max(1, this.p.maxHp + d); this.p.hp = Math.min(this.p.maxHp, Math.max(1, this.p.hp + d)); }
  };
  over('path', () => ({state: 'never', got: false})); over('ready', () => []); over('ripe', () => []); over('fits', () => []); over('works', () => true); over('retag', () => {}); over('derive', () => {});
  P.see = function (k, x, y, r, o = {}) { if (this.view) this.fx.push({k, x, y, r, ...o}); };
  const up = (ab, k) => k * (1 + S.rankDmg * (ab.rank - 1));
  // one hit. what: which part of him did it
  P.sHit = function (f, k, src, o = {}) {
    if (f.dead) return 0; const E = this.e; let d = k * this.pow * S.power; if (E.giant && (f.boss || f.plated)) d *= 1 + EM.giant; if (E.crowd) d *= 1 + Math.min(EM.crowd * 15, EM.crowd * this.near(this.p.x, this.p.y, 160).length); if (o.fist && f.armor) d *= R.armor;
    return this.hit(f, d, {src, big: o.big});
  };
  P.thick = function (r, size) { const l = this.near(this.p.x, this.p.y, r).filter(f => !f.dead); if (!l.length) return null; let b = null, bn = -1; for (let i = 0; i < 7; i++) { const f = l[Math.floor(this.rnd() * l.length)], n = this.grid.circle(f.x, f.y, size, []).length; if (n > bn) { bn = n; b = f; } } return b; };
  // ── Fissures
  P.crackOpen = function (x, y, a, len, o = {}) {
    while (this.fis.length >= S.fis.cap) this.fis.shift(); const f = {x, y, a, id: this.fisN = (this.fisN || 0) + 1, len: len * S.fis.len * this.mul.area, t: 0, k: o.k || 1, src: o.src, last: -9}; this.fis.push(f); this.see('stopen', x, y, f.len, {ang: a, w: S.fis.width, tine: !!o.tine});
    for (const q of this.grid.line(x, y, a, f.len, S.fis.width * 2, []).slice()) this.sHit(q, S.fis.open * f.k, o.src); for (let i = 0; i <= 4 && this.lamps.length; i++) this.strikeLamps(x + Math.cos(a) * f.len * i / 4, y + Math.sin(a) * f.len * i / 4, S.fis.width);
    if (this.e.fork && !o.tine) { this.fire('fork'); const s = this.rnd() < .5 ? 1 : -1; this.crackOpen(x + Math.cos(a) * f.len, y + Math.sin(a) * f.len, a + s * .7, len * .6, {...o, k: (o.k || 1) * EM.fork, tine: true}); } return f;
  };
  // a Fissure is a trap: enough foes standing on it set it off, again and again, until its time is up. A boss is enough by itself
  P.trod = function (f) { let n = 0; for (const q of this.grid.line(f.x, f.y, f.a, f.len, S.fis.width * 1.4, [])) if ((n += q.boss ? S.fis.trap : 1) >= S.fis.trap) return true; return false; };
  P.erupt = function (f, k = 1, rep, n = 0, src = f.src) {
    const E = this.e, open = Math.max(n, this.fis.length), more = S.fis.more * (E.fullstreet ? EM.fullstreet : 1); let d = S.fis.hit * f.k * k * (1 + more * Math.max(0, open - 1)); 
    f.last = this.t; this.eruptN = (this.eruptN || 0) + 1; let l = this.grid.line(f.x, f.y, f.a, f.len, S.fis.blast * 2 * this.mul.area, []).slice(); if (E.bigone && open >= EM.bigone && this.t > (this.bigT || 0)) { this.bigT = this.t + 3; this.fire('bigone'); this.see('stquake', this.p.x, this.p.y, 760); l = this.near(this.p.x, this.p.y, 900).slice(); }
    if (E.deepcut) d *= 1 + Math.min(1, EM.deepcut * l.length); this.see('sterupt', f.x, f.y, f.len, {ang: f.a, w: S.fis.blast * this.mul.area, soft: k < .5 || rep}); const kills = []; for (const q of l) { this.sHit(q, d, src, {big: true}); if (q.dead) kills.push(q); }
    if (E.opengrave && kills.length && this.t > this.gravesT) { this.gravesT = this.t + .25; this.fire('opengrave'); for (const q of kills.slice(0, 2)) this.crackOpen(q.x - 35, q.y, this.rnd() * TAU, 70, {src: 'opengrave', k: EM.opengrave, tine: true}); }
    if (E.aftershock) { this.fire('aftershock'); this.sendWave(f.x + Math.cos(f.a) * f.len / 2, f.y + Math.sin(f.a) * f.len / 2, EM.aftershock, 150, {src: 'aftershock'}); }
    if (E.again && !rep) { this.fire('again'); this.later(.35, () => this.erupt(f, k * EM.again, true, 0, src)); }
  };
  // ── Shockwaves
  P.sendWave = function (x, y, k, max, o = {}) {
    if (this.waves.length > 60) return; const E = this.e; if (E.louder) k *= EM.louder; k *= S.wave.hit; if (E.bellbreaker) max = Math.max(max, EM.bellbreaker); this.waves.push({x, y, id: this.waveN, r: 10, max: max * S.wave.reach * this.mul.area, k, a: o.a, arc: o.arc, src: o.src, push: o.push, seen: new Set(), fseen: new Set(), back: false}); this.waveN++; this.see('stwave', x, y, max * S.wave.reach, {small: k < 2.4});
    if (E.rhythm && this.waveN % EM.rhythm === 0) this.readyNext('rhythm');
  };
  P.readyNext = function (by) { let b = null; for (const a of this.abilities) if (a.cd > .15 && a.id !== 'piledriver' && a.id !== 'footfall' && (!b || a.cd < b.cd)) b = a; if (b) { b.cd = 0; this.fire(by); } };
  P.stepWaves = function (dt) {
    const E = this.e; let n = 0; const count = this.waves.length;
    for (let i = 0; i < count; i++) {
      const w = this.waves[i], v = S.wave.speed * dt * (E.bellbreaker ? 1.8 : 1), r0 = w.r; w.r += w.back ? -v : v; const lo = w.back ? w.r : -1, inArc = (x, y) => { if (w.arc === undefined) return true; let d = Math.abs(atan(y - w.y, x - w.x) - w.a) % TAU; if (d > Math.PI) d = TAU - d; return d < w.arc; };
      for (const f of this.near(w.x, w.y, (w.back ? r0 : w.r) + 6).slice()) {
        if (f.dead || w.seen.has(f.id)) continue; const d = hyp(f.x - w.x, f.y - w.y); if (d < lo - f.r || !inArc(f.x, f.y)) continue; w.seen.add(f.id); if ((w.src === 'aftershock' || w.src === 'passiton') && !this.touch(f, 'chain', .4)) continue; let k = w.k * (w.back ? EM.rebound : 1);
        if (E.ringing) { f.ring = f.ringT > this.t ? Math.min(10, (f.ring || 0) + 1) : 0; f.ringT = this.t + 3; k *= 1 + EM.ringing * f.ring; }
        this.sHit(f, k, w.src); if (w.push && !f.dead) this.push(f, atan(f.y - w.y, f.x - w.x), w.push);
        if (f.dead && E.passiton && this.passed < 4) { this.passed++; this.fire('passiton'); this.sendWave(f.x, f.y, E.louder ? EM.passiton / 2 : EM.passiton, 95, {src: 'passiton'}); }
      }
      if (!w.back && w.arc === undefined && this.lamps.length) this.strikeLamps(w.x, w.y, w.r);
      if (E.setitoff) for (const g of this.fis) if (!w.fseen.has(g) && this.t - g.last >= 1) { const d = segDist(w.x, w.y, g); if (d <= w.r && inArc(g.x + Math.cos(g.a) * g.len / 2, g.y + Math.sin(g.a) * g.len / 2)) { w.fseen.add(g); this.fire('setitoff'); this.erupt(g, EM.setitoff); } }
      if (!w.back && w.r >= w.max) { if (!E.rebound) continue; w.back = true; w.seen = new Set(); w.fseen = new Set(); this.fire('rebound'); } else if (w.back && w.r <= 8) continue; this.waves[n++] = w;
    }
    const extra = this.waves.slice(count); this.waves.length = n; for (const e of extra) this.waves.push(e);
  };
  // ── the jump: plain. Only Embers look at it
  P.tryJump = function (a) {
    const J = this.jump, p = this.p, E = this.e; if (J.have < 1 || p.dead || J.mv) return false; J.have--; if (J.k <= 0) J.k = this.jumpCd; J.n++; const T = S.jump.time, d = Math.min(S.jump.len, a?.len ?? S.jump.len), ang = a?.ang ?? p.face; J.mv = {vx: Math.cos(ang) * d / T, vy: Math.sin(ang) * d / T, t: T}; p.air = p.airT = T;
    if (E.takeoff) { this.fire('takeoff'); for (const f of this.near(p.x, p.y, 95 * this.mul.area).slice()) { this.sHit(f, EM.takeoff, 'takeoff'); if (!f.dead && !f.boss) f.stunT = Math.max(f.stunT, .8); } } this.see('stjump', p.x, p.y, 95, {big: !!E.takeoff}); return true;
  };
  P.land = function () {
    const J = this.jump, p = this.p, E = this.e; p.inv = Math.max(p.inv, .15); J.combo = this.t - J.last < 3 ? Math.min(5, J.combo + 1) : 0; J.last = this.t; J.lands = (J.lands || 0) + 1; this.act('land', undefined, .3, true);
    let k = (E.hardlanding ? EM.hardlanding : 0) + (E.nofloor ? EM.nofloor : 0) + (E.bounce ? EM.bounce : 0) + (E.meteor ? 5 : 0); this.see('stland', p.x, p.y, k ? 115 * this.mul.area : 50, {big: k > 0}); if (k) { if (E.nofloor && J.combo) { k *= 1.3 ** J.combo; this.fire('nofloor'); } let r = 115 * this.mul.area; if (E.meteor && J.lands % 4 === 0) { r = EM.meteor; this.fire('meteor'); this.see('stquake', p.x, p.y, r); } const src = E.hardlanding ? 'hardlanding' : 'land'; let dead = 0; for (const f of this.near(p.x, p.y, r).slice()) { this.sHit(f, k, src, {big: true}); if (f.dead) dead++; } if (E.bounce && dead && J.have < this.maxJumps) { J.have++; this.fire('bounce'); } }
    if (E.stomp) { this.fire('stomp'); this.sendWave(p.x, p.y, EM.stomp, 240, {src: 'stomp'}); } if (E.breakfall) { this.fire('breakfall'); const a = this.rnd() * TAU, l = EM.breakfall; this.crackOpen(p.x - Math.cos(a) * l / 2, p.y - Math.sin(a) * l / 2, a, l, {src: 'breakfall'}); }
    if (E.running) for (let i = 0; i < EM.running; i++) this.readyNext('running'); if (E.safelanding && p.guards < EM.safelanding) { p.guards++; this.fire('safelanding'); }
  };
  // ── his fists
  P.punch = function (f, k, src, o = {}) {
    const E = this.e; if (E.heavyhands) k *= EM.heavyhands; this.sHit(f, k, src, {fist: true}); if (E.onetwo && o.alone && !f.dead) { this.fire('onetwo'); this.later(.09, () => this.sHit(f, k * EM.onetwo, src, {fist: true})); }
    if (E.knockout && !f.dead && f.hp < f.maxHp * EM.knockout) { if (!f.boss) { this.fire('knockout'); this.hit(f, f.hp + 1, {src: 'knockout'}); } else if (!(f.koT > this.t)) { f.koT = this.t + 2; this.fire('knockout'); this.sHit(f, 7, 'knockout'); } }
  };
  P.stepFists = function (dt) {
    const p = this.p, E = this.e, ab = this.abilities[0], od = this.odT > this.t; if ((this.punchK -= dt) > 0 || p.air > 0) return; if (this.lamps.length) this.strikeLamps(p.x, p.y, 75); const f = this.nearest(100 * this.mul.area); if (!f) { this.punchK = .08; return; }
    this.punchK = ab.cd = ab.s.cd = wait('piledriver') / this.mul.tempo / (E.quickhands ? 1 + EM.quickhands : 1) / (od ? 1.8 : 1); this.punchN++; const a = this.aim(f), third = this.punchN % 3 === 0; this.act(third ? 'hammer' : this.punchN % 3 === 1 ? 'left' : 'right', a, third ? .45 : .3); if (third) this.see('slam', f.x, f.y, 62 * this.mul.area, {small: true}); else this.see('jab', f.x, f.y - f.z, 24 + f.r * .5, {ang: a});
    if (third) { const l = this.near(f.x, f.y, 62 * this.mul.area).slice(), alone = l.length === 1; for (const q of l) this.punch(q, up(ab, S.dmg.third), 'piledriver', {alone}); } else this.punch(f, up(ab, S.dmg.piledriver), 'piledriver', {alone: true});
    if (od) this.sendWave(p.x, p.y, up(this.abilities.find(a => a.id === 'overdrive'), S.dmg.overdrive), 150, {src: 'overdrive'}); if (third && E.everyblow) { this.fire('everyblow'); this.sendWave(p.x, p.y, EM.everyblow, 170, {src: 'everyblow'}); }
  };
  const CAST = {
    faultline(w, ab) { const f = w.thick(420, 90); if (!f) return false; w.act('fault', w.aim(f), .6, true); w.crackOpen(w.p.x, w.p.y, w.aim(f), 400, {k: up(ab, S.dmg.faultline), src: ab.id}); },
    crater(w, ab) { const n = w.nearest(170); if (!n) return false; const a0 = w.aim(n), p = w.p; w.act('hammer', undefined, .55, true); w.see('slam', p.x, p.y, 110 * w.mul.area); for (const f of w.near(p.x, p.y, 110 * w.mul.area).slice()) w.sHit(f, up(ab, S.dmg.smash), ab.id); const near = w.near(p.x, p.y, 240).slice(), used = []; for (let i = 0; i < 3; i++) { let b = a0 + i * TAU / 3, bn = 0; for (let j = 0; j < 12; j++) { const q = a0 + j * TAU / 12; if (used.some(u => Math.cos(u - q) > .7)) continue; const m = near.filter(f => !f.dead && Math.cos(w.aim(f) - q) > .94).length; if (m > bn) { bn = m; b = q; } } used.push(b); w.crackOpen(p.x, p.y, b, 200, {k: up(ab, S.dmg.crater), src: ab.id}); } },
    sinkhole(w, ab) { let b = null, bn = 0; for (const g of w.fis) { const n = w.grid.line(g.x, g.y, g.a, g.len, S.fis.width * 2, []).length; if (n > bn) { bn = n; b = g; } } if (!b) return false; w.fis.splice(w.fis.indexOf(b), 1); w.act('fault', atan(b.y - w.p.y, b.x - w.p.x), .5, true); w.see('stsink', b.x, b.y, b.len, {ang: b.a, w: S.fis.width * 1.2 * w.mul.area}); for (const f of w.grid.line(b.x, b.y, b.a, b.len, S.fis.width * 2.4 * w.mul.area, []).slice()) w.sHit(f, up(ab, S.dmg.sinkhole), ab.id, {big: true}); },
    earthquake(w, ab) { if (!w.fis.length) return false; if (w.fis.length < 3) { ab.st.since ??= w.t; if (w.t - ab.st.since < 3) return false; } ab.st.since = undefined; /* he gives it three seconds to be worth it, then takes what is open */ const l = w.fis.slice(); w.act('hammer', undefined, .7, true); w.see('stquake', w.p.x, w.p.y, 420); const n = l.length; l.forEach((g, i) => w.later(i * .05, () => { const j = w.fis.indexOf(g); if (j < 0) return; w.erupt(g, up(ab, S.dmg.earthquake), false, n, ab.id); w.fis.splice(j, 1); })); },
    groundpound(w, ab) { if (!w.nearest(280)) return false; w.act('hammer', undefined, .45, true); w.see('slam', w.p.x, w.p.y, 70); w.sendWave(w.p.x, w.p.y, up(ab, S.dmg.groundpound), 270, {src: ab.id}); },
    thunderclap(w, ab) { const f = w.thick(420, 90); if (!f) return false; w.act('clap', w.aim(f), .45, true); w.see('clap', w.p.x, w.p.y, 170, {ang: w.aim(f), arc: 1.2}); w.sendWave(w.p.x, w.p.y, up(ab, S.dmg.thunderclap), 420, {src: ab.id, a: w.aim(f), arc: .6, push: 130}); },
    overdrive(w, ab) { if (!w.nearest(160)) return false; w.act('roar', undefined, .4); w.see('full', w.p.x, w.p.y, 0); w.odT = w.t + 3; },
    hammerblow(w, ab) { const l = w.near(w.p.x, w.p.y, 135 * w.mul.area).filter(f => !f.dead); if (!l.length) return false; const f = w.toughestOf(l); const a = w.aim(f); w.act('hammer', a, .5, true); w.see('punch', w.p.x, w.p.y, Math.max(90, hyp(f.x - w.p.x, f.y - w.p.y) + 30), {ang: a, w: 46, full: 1}); w.punch(f, up(ab, S.dmg.hammerblow), ab.id, {alone: l.length === 1}); },
    undertow(w, ab) { const l = w.near(w.p.x, w.p.y, 270 * w.mul.area).slice(); if (l.length < 2) return false; w.act('clap', undefined, .45, true); w.see('pull', w.p.x, w.p.y, 270 * w.mul.area); for (const f of l) { w.sHit(f, up(ab, S.dmg.undertow), ab.id); if (!f.dead) w.pull(f, w.p.x, w.p.y, .3, 60); } },
    upheaval(w, ab) { for (let i = 0; i < 3; i++) { const f = w.thick(380, 80); if (!f) return i > 0; if (!i) w.act('hammer', undefined, .5, true); const x = f.x, y = f.y; w.see('upheave', x, y, 82 * w.mul.area); for (const q of w.near(x, y, 82 * w.mul.area).slice()) { w.sHit(q, up(ab, S.dmg.upheaval), ab.id); if (!q.dead) q.stunT = Math.max(q.stunT, q.boss ? .2 : .8); } } },
  };
  over('stepKit', function (dt) {
    const p = this.p, E = this.e, J = this.jump, T = this.tick; this.passed = Math.max(0, this.passed - 4 * dt);
    if (J.have < this.maxJumps) { J.k -= dt; if (J.k <= 0) { J.have++; J.k = J.have < this.maxJumps ? this.jumpCd : 0; } }
    if (J.mv) { const m = J.mv, d = Math.min(dt, m.t); p.x += m.vx * d; p.y += m.vy * d; p.air = m.t -= dt; if (m.t <= 0) { J.mv = null; p.air = 0; this.land(); } }
    const od = this.abilities.find(a => a.id === 'overdrive'); if (od) od.st.on = Math.max(0, (this.odT || 0) - this.t); const life = this.fisLife = S.fis.life + (E.staysopen ? EM.staysopen : 0), look = (this.trapK = (this.trapK || 0) - dt) <= 0; if (look) this.trapK = .15;
    if (look && S.fis.bog < 1) for (const f of this.fis) for (const q of this.grid.line(f.x, f.y, f.a, f.len, S.fis.width * 1.4, [])) { q.slow = Math.min(q.slow, q.boss ? (1 + S.fis.bog) / 2 : S.fis.bog); q.slowT = Math.max(q.slowT, .2); }
    if (this.fis.length) { const due = []; for (const f of this.fis) { f.t += dt; if (f.t >= life) due.push(f); else if (look && f.t >= S.fis.arm && this.t - (f.trap ?? -99) >= S.fis.rearm && this.trod(f)) { f.trap = this.t; this.erupt(f); } } for (const f of due) { this.erupt(f); const i = this.fis.indexOf(f); if (i >= 0) this.fis.splice(i, 1); } }
    this.stepWaves(dt); if (p.dead) return;
    if (E.broken && (T.broken -= dt) <= 0) { T.broken = EM.broken; const f = this.thick(420, 90); if (f) { this.fire('broken'); const a = this.rnd() * TAU; this.crackOpen(f.x - Math.cos(a) * 85, f.y - Math.sin(a) * 85, a, 170, {src: 'broken'}); } }
    if (E.metronome && (T.metro -= dt) <= 0) { T.metro = EM.metronome; this.fire('metronome'); this.sendWave(p.x, p.y, 2.8, 190, {src: 'metronome'}); }
    if (E.ironskin && (T.guard -= dt) <= 0) { T.guard = EM.ironskin; if (!p.guards) { p.guards = 1; this.fire('ironskin'); } }
    this.stepFists(dt);
    for (const ab of this.abilities) {
      if (ab.id === 'piledriver') { ab.cd = Math.max(0, this.punchK); continue; } if (ab.id === 'footfall') { ab.s.cd = 1; const far = S.cd.footfall * S.slow * S.rankCd ** (ab.rank - 1) / this.mul.tempo; ab.cd = Math.max(0, 1 - (p.walked - T.steps) / far); if (p.walked - T.steps > far) { T.steps = p.walked; const c = p.face + Math.PI / 2; this.crackOpen(p.x - Math.cos(c) * 85, p.y - Math.sin(c) * 85, c, 170, {k: up(ab, S.dmg.footfall), src: ab.id}); } continue; }
      if ((ab.cd -= dt) > 0 || p.air > 0) continue; ab.idle = CAST[ab.id](this, ab) === false; if (ab.idle) { ab.cd = .15; continue; } ab.casts++; ab.cd = ab.s.cd = wait(ab.id, ab.rank) / this.mul.tempo;
      if (E.encore && ++this.castN % EM.encore === 0) { this.fire('encore'); this.later(.3, () => { if (!p.dead) CAST[ab.id](this, ab); }); }
    }
  });
  over('spawn', function (type, x, y, o = {}) { const f = spawnWas.call(this, type, x, y, o); f.at0 = this.t; const k = f.k0 = this.foeK(f); f.hp *= k.hp; f.maxHp *= k.hp; f.dmg *= k.dmg; f.speed *= k.sp; return f; });
  P.onStreetKill = function () { if (this.e.wind && ++this.gore >= EM.wind) { this.gore = 0; this.heal(1); } };
  over('kill', function (f, o) { f.dead = true; this.kills++; this.onStreetKill(); if (this.view) this.fx.push({k: 'die', x: f.x, y: f.y, r: f.r, art: f.art, big: f.boss, col: f.T.tint}); this.drop(f); });
  P.blockStreet = function () { if (this.e.notsofast) { this.fire('notsofast'); for (const f of this.near(this.p.x, this.p.y, 120).slice()) this.punch(f, EM.notsofast, 'notsofast'); } };
  Object.defineProperty(P, 'onBlock', {get() { return this.street ? this.blockStreet : this._ob; }, set(v) { this._ob = v; }});
  // ── choices: the same levels as Talus has now. Any Ember can turn up, whether it works yet or not
  const pickN = (w, pool, n, wt) => { const out = []; pool = pool.slice(); while (out.length < n && pool.length) { let s = 0; for (const x of pool) s += wt(x); let r = w.rnd() * s, i = 0; for (; i < pool.length - 1; i++) { r -= wt(pool[i]); if (r <= 0) break; } out.push(pool.splice(i, 1)[0]); } return out; };
  P.streetAbility = function () { const have = new Set(this.abilities.map(a => a.id)), ups = this.abilities.filter(a => a.rank < S.ranks).map(ab => ({type: 'rank', id: ab.id, ab, rank: ab.rank + 1})), fresh = this.abilities.length < S.slots ? ABILITIES.filter(d => !have.has(d.id) && !this.banned.has(d.id)).map(def => ({type: 'new', id: def.id, def})) : []; const out = pickN(this, [...ups, ...fresh], 3, o => o.def?.rare ? .35 : 1); if (out.length < 3) out.push(...pickN(this, BODY.filter(b => (this.body[b.id] || 0) < (b.max || 5)), 3 - out.length, () => 1).map(body => ({type: 'body', id: body.id, body}))); return {kind: 'ability', options: out}; };
  P.streetEmber = function (free) { const n = g => this.embers.filter(i => EMB[i].g === g && EMB[i].kind === 'deep').length, m = this.embers.some(i => EMB[i].kind === 'master'), pool = EMBERS.filter(e => !this.e[e.id] && !this.banned.has(e.id) && (e.kind !== 'master' || !m && n(e.g) >= 4)); return {kind: 'ember', free, options: pickN(this, pool, 3, e => e.kind === 'rare' ? S.luck.rare : 1).map(ember => ({type: 'ember', id: ember.id, ember}))}; };
  over('openChoice', function (q) { this.seen = new Set(); const c = q.kind === 'level' ? (q.level >= S.luck.first && (q.level - S.luck.first) % S.luck.every === 0 ? this.streetEmber() : this.streetAbility()) : q.kind === 'augment' ? this.streetEmber(true) : q.kind === 'chest' ? this.streetChest(q) : null; this.choice = c; if (c) c.level = q.level; if (c && !c.options.length) this.choice = null; });
  P.streetChest = function (q) { const n = this.rnd() * 100 < q.odds[0] ? 5 : this.rnd() * 100 < q.odds[1] ? 3 : 1, got = []; for (let i = 0; i < n; i++) { const c = this.streetAbility().options.filter(o => o.type !== 'new')[0]; if (!c) break; if (c.type === 'rank') c.ab.rank++; else this.body[c.id] = (this.body[c.id] || 0) + 1; got.push(c); } this.recount(); return {kind: 'chest', n, got, options: [{type: 'ok', id: 'ok'}]}; };
  P.takeStreet = function (id) { if (this.e[id]) return; this.e[id] = true; this.embers.push(id); if (id === 'thirdjump') this.jump.have += EM.thirdjump; if (id === 'tough') { const n = Math.round(this.p.maxHp * EM.tough); this.p.maxHp += n; this.heal(n); } this.recount(); };
  over('choose', function (i) { const c = this.choice, o = c?.options[i]; if (!o) return false; this.choice = null; this.p.inv = Math.max(this.p.inv, .8); if (o.type === 'new') this.gain(o.id); else if (o.type === 'rank') { o.ab.rank++; this.recount(); } else if (o.type === 'body') { this.body[o.id] = (this.body[o.id] || 0) + 1; if (o.id === 'health') { this.p.maxHp += 20; this.heal(20); } this.recount(); } else if (o.type === 'ember') this.takeStreet(o.id); return true; });
  over('stuck', () => false);
  // for trying things out: a build that is already most of the way there, at a moment of the run
  P.giveBuild = function (b, level = 20) { for (const a of b.want) if (!this.abilities.some(q => q.id === a)) this.gain(a); for (const a of this.abilities) a.rank = Math.max(a.rank, 3); for (const e of b.core) this.takeStreet(e); const up = Math.max(0, level - this.level); this.level += up; this.p.maxHp += up * S.me.grow; this.p.hp = this.p.maxHp; this.xp = 0; this.xpNeed = this.needFor(this.level); this.recount(); };
  P.goTo = function (t) { this.t = t; this.wave = -1; this.events = []; for (const f of this.foes) if (!f.boss) f.dead = true; };
  over('reroll', function () { const c = this.choice; if (!c || !['ability', 'ember'].includes(c.kind) || this.rerolls <= 0) return false; this.rerolls--; const n = c.kind === 'ember' ? this.streetEmber(c.free) : this.streetAbility(); n.level = c.level; this.choice = n; return true; });
  over('banish', function (i) { const c = this.choice, o = c?.options[i]; if (!o || this.banishes <= 0 || !['new', 'ember'].includes(o.type)) return false; this.banishes--; this.banned.add(o.id); const n = c.kind === 'ember' ? this.streetEmber(c.free) : this.streetAbility(); n.level = c.level; this.choice = n; return true; });
  over('skip', function () { const c = this.choice; if (!c || c.kind === 'chest') return false; this.choice = null; this.heal(15); return true; });
}
