import {N, POWER} from '../data/nightveil.js';
import {ULT} from '../data/unleashed.js';
// Nightveil's second dozen abilities, and what the Boons that belong to one ability do (26 December 2026). night.js folds both in: NK2 has the same shape as NK there.
// Two more moments than kit.js knows: hid(w, ab, s) when a fresh Veil starts, and `st.now`, set by a Boon that uses an ability at once, whoever is near.
const TAU = Math.PI * 2, hyp = Math.hypot, atan = Math.atan2, src = id => ({src: id});
const d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2, slow = (f, k, boss, t) => { f.slow = Math.min(f.slow, f.boss ? boss : k); f.slowT = Math.max(f.slowT, t); }, stun = (f, t, boss) => { f.stunT = Math.max(f.stunT, f.boss ? boss : t); };
const standing = w => w.shades.filter(q => !q.follow && !q.brief && !q.dash);

export const THROWS = new Set(['razorknife', 'batblade', 'flock', 'whatgoesup', 'upyoursleeve']);          // Knife power adds Knives to these
export const NK2 = {
  // ═════════ KNIFE
  whatgoesup: {cast(w, ab, s) {
    if (ab.ult) return false; const p = w.p, f0 = w.nearest(400); if (!f0) return false; w.act('toss', undefined, .4); w.mirror(w.forkIs(ab, 'oneaddress') ? w.toughest(420) : f0, s.dmg, ab.id); w.fxn('flick', p.x, p.y, {ang: -1.57, src: ab.id});
    const one = w.forkIs(ab, 'oneaddress'), stay = w.forkIs(ab, 'leftstanding'), use = w.rainN = (w.rainN || 0) + 1, lead = .2;
    // they find their crowd a moment before they land, so their fall can be seen. A crowd that Knives of another use are falling on is left to them while another is at least half as big. A boss is never left
    const wave = () => { const real = w.p; w.p = p; land(); w.p = real; };          // a Shadow's Knives look for their crowd around that Shadow
    const land = () => {
      const on = w.rains = (w.rains || []).filter(q => w.t - q.t < .5), not = on.filter(q => q.use !== use), c0 = one ? w.toughest(420) : w.thickest(240, s.r) || w.thickest(420, s.r); if (!c0) return; const c1 = !one && not.length && !w.near(p.x, p.y, 420).some(f => f.boss || f.final) && (w.thickest(240, s.r, not) || w.thickest(420, s.r, not)), c = c1 && c1.n * 2 >= c0.n ? c1 : c0; if (!one) on.push({x: c.x, y: c.y, t: w.t, use});
      const at = Array.from({length: s.n}, (_, i) => { const a = w.rnd() * TAU, d = Math.sqrt(w.rnd()) * (one ? 14 : s.n > 1 ? s.r : 0); return {x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d, t: lead + i * .03}; }), wide = s.wide * w.mul.area * (s.big ? 1.8 : 1);
      w.fxn('rain', c.x, c.y, {src: ab.id, at, r: wide * .5}); for (const q of at) w.later(q.t, () => w.fallKnife(q.x, q.y, wide, s.dmg, ab.id, stay, true));
    };
    w.fxn('aloft', p.x, p.y, {src: ab.id, n: s.n * s.waves, t: 1.5}); for (let i = 0; i < s.waves; i++) w.later(1.5 - lead + i * .5, wave);
  }, step(w, ab, s, dt) {
    if (!ab.ult) return; if (w.aug.mirrorblades && (ab.st.m = (ab.st.m || 0) - dt) <= 0) { const f = w.forkIs(ab, 'oneaddress') ? w.toughest(420) : w.nearest(400); if (f) { ab.st.m = 1; w.mirror(f, s.dmg * (w.aug.onebigknife ? 6 : 1), ab.id); } }          // it never stops: the Shadows throw once a second
    if ((ab.st.k = (ab.st.k || 0) - dt * w.mul.tempo) > 0) return; const big = w.aug.onebigknife; ab.st.k = big ? 1 : 1 / 6; const c = w.forkIs(ab, 'oneaddress') ? w.toughest(420) : (w.thickest(240, s.r) || w.thickest(420, s.r)); if (!c) return;
    const a = w.rnd() * TAU, d = Math.sqrt(w.rnd()) * (w.forkIs(ab, 'oneaddress') ? 14 : s.r); w.fallKnife(c.x + Math.cos(a) * d, c.y + Math.sin(a) * d, s.wide * w.mul.area * (big ? 1.8 : 1), s.dmg * (big ? 6 : 1), ab.id, w.forkIs(ab, 'leftstanding'));
  }},
  // using it hides one more Knife. They leave in step, when somebody comes close
  upyoursleeve: {cast(w, ab, s) { const st = ab.st; if ((st.up || 0) >= s.n) return false; st.up = Math.min(s.n, (st.up || 0) + 1); ab.casts--; }, hid(w, ab, s) { ab.st.up = s.n; }, step(w, ab, s, dt) {
    const st = ab.st; if ((st.gap = (st.gap || 0) - dt) > 0 || !(st.up >= 1)) return; const f = w.nearest(s.r); if (!f) return; const p = w.p, all = Math.floor(st.up), full = all >= s.n && w.forkIs(ab, 'fullsleeve'), big = w.aug.onebigknife, n = big ? 1 : all, back = Math.min(.7, (ab.ult ? .5 : 0) + (w.forkIs(ab, 'nothinguphere') ? .5 : 0)), a0 = w.aim(f), wide = ab.ult ? TAU * (1 - 1 / n) : Math.min(1.7, .17 * (n - 1)); st.gap = .45; st.up -= all - Math.floor(all * back); ab.casts++; w.wentOff(ab, NK2.upyoursleeve, s, true);
    w.act('scatter', a0, .3); w.mirror(f, s.dmg * (big ? all : 1), ab.id); for (let i = 0; i < n; i++) w.knife({x: p.x, y: p.y, ang: a0 + (n > 1 ? (i / (n - 1) - .5) * wide : 0), dmg: s.dmg * (big ? all : 1), src: ab.id, pierce: s.pierce, range: s.range, speed: 480, keen: full});
  }},

  // ═════════ SLASH
  downthehall: {cast(w, ab, s) {
    const r0 = s.r * w.slashReach() / w.mul.area, go = r0 * 1.4, reach = r0 * .7 + go * s.n, f = w.nearest(reach); if (!f) return false; const p = w.p, x0 = p.x, y0 = p.y, a0 = w.aim(f), last = w.forkIs(ab, 'lastdoor'), back = w.forkIs(ab, 'meetinthemiddle'); w.act('slashA', a0, .4);
    const door = (a, i, mul) => { const end = last && i === s.n - 1, d = r0 * .7 + go * (i + (end ? .5 : 0)), x = x0 + Math.cos(a) * d, y = y0 + Math.sin(a) * d, r = r0 * (end ? 2 : 1); w.fxn('cut', x, y, {r, ang: a, arc: 3.6, back: i % 2 === 1, src: ab.id}); w.cut(w.near(x, y, r), s.dmg * mul * (end ? 2 : 1), src(ab.id)); w.strikeLamps(x, y, r); };
    for (let k = 0; k < (ab.ult ? 4 : 1); k++) for (let i = 0; i < s.n; i++) { const a = a0 + k * TAU / 4; w.later(i * .09, () => door(a, i, 1)); if (back) w.later((s.n * 2 - i) * .09, () => door(a, i, .6)); }
  }},
  sameplacetwice: {cast(w, ab, s) {
    const st = ab.st, k = w.slashReach() / w.mul.area, p = w.p, range = s.range * w.slashReach(); if (st.f && (st.f.dead || hyp(st.f.x - p.x, st.f.y - p.y) > range * 1.25 + st.f.r)) { if (!ab.ult) st.n = st.f.dead && w.forkIs(ab, 'takeitwithyou') ? Math.floor((st.n || 0) / 2) : 0; st.f = null; } if (ab.ult && w.t - (st.at ?? w.t) > 2) st.n = 0;
    const f = st.f || w.nearest(range); if (!f) return false; st.f = f; const a = w.aim(f), r = s.r * k + f.r * .6, n = st.n || 0; w.act(ab.casts % 2 ? 'slashB' : 'slashA', a, .26); w.fxn('cut', f.x, f.y, {r, ang: a + (ab.casts % 2 ? .8 : -.8), arc: TAU, back: ab.casts % 2 === 1, src: ab.id, n}); if (n >= s.most) w.fxn('nick', f.x, f.y - f.z, {ang: a + 1});
    const l = w.near(f.x, f.y, r); w.cut(l.includes(f) ? l : [f, ...l], s.dmg * (1 + .15 * n), src(ab.id)); st.n = Math.min(s.most, n + 1); st.at = w.t; st.top = st.n >= s.most;
  }},

  // ═════════ SHADOW
  tradingplaces: {cast(w, ab, s) {
    const p = w.p; { const l = w.near(p.x, p.y, 135); if (!ab.st.now && l.length < 5 && !l.some(f => f.boss || f.final)) return false; } const x0 = p.x, y0 = p.y, r = s.r * w.slashReach() / w.mul.area, lure = w.forkIs(ab, 'neitherherenorthere');
    const cut = (x, y, shade, q) => { const edge = shade && w.aug.afterimageedge, R = r * (edge ? 1.3 : 1), go = () => { w.fxn('cut', x, y, {r: R, ang: p.face, arc: TAU, shade, src: ab.id}); w.cut(w.near(x, y, R), s.dmg * (q ? w.shadeMul(q) : 1), shade ? {src: ab.id, shade: true, kw: 'shadow'} : src(ab.id)); w.strikeLamps(x, y, R); }; go(); if (edge) { w.fire('afterimageedge'); w.later(.16, go); } };
    const left = (x, y) => { if (w.forkIs(ab, 'badtrade')) for (const f of w.near(x, y, r * 1.2)) stun(f, 1.2, .3); };
    const swap = q => { const x = p.x, y = p.y; w.fxn('dash', x, y, {ang: atan(q.y - y, q.x - x), len: hyp(q.x - x, q.y - y), w: 40, src: ab.id}); p.x = q.x; p.y = q.y; q.x = x; q.y = y; q.hitT = w.t; q.act = 'cut'; p.inv = Math.max(p.inv, .35); left(x, y); if (lure) w.taunt(q, 2); cut(p.x, p.y); cut(x, y, true, q); };
    w.act('spin', undefined, .4, true); const l = standing(w).filter(q => d2(q, p) > 60 ** 2 && d2(q, p) < 700 ** 2).sort((a, b) => d2(b, p) - d2(a, p));
    if (l.length) { swap(l[0]); if (ab.ult) l.slice(1).forEach((q, i) => w.later((i + 1) * .16, () => { if (w.shades.includes(q)) { w.act('spin', undefined, .3, true); swap(q); } })); return; }
    let best = null, bn = 1e9; const a0 = w.rnd() * TAU; for (let i = 0; i < 12; i++) { const a = a0 + i / 12 * TAU, x = p.x + Math.cos(a) * 210, y = p.y + Math.sin(a) * 210, n = w.near(x, y, 95).length; if (n < bn) { bn = n; best = {x, y}; } }
    const q = w.shade({x: x0, y: y0, dmg: s.dmg * N.shadeShare, src: ab.id}); p.x = best.x; p.y = best.y; p.inv = Math.max(p.inv, .35); w.fxn('dash', x0, y0, {ang: atan(best.y - y0, best.x - x0), len: 210, w: 40, src: ab.id}); left(x0, y0); if (q && lure) w.taunt(q, 2); cut(p.x, p.y); cut(x0, y0, true, q);
  }},
  alltogether: {cast(w, ab, s) {
    let f = w.toughest(s.range); if (!f) return false; const p = w.p, cutter = w.keys.has('slash'); w.act('point', w.aim(f), .4);
    if (ab.ult) for (let i = 0; i < 3; i++) { for (const q of w.shades.filter(q => q.pack === 'a' + i)) w.dropShade(q); w.shade({x: p.x + Math.cos(i * 2.1) * 30, y: p.y + Math.sin(i * 2.1) * 30, dmg: s.dmg * N.shadeShare * .6, src: ab.id, free: true, pack: 'a' + i}); } else if (!standing(w).length) w.shade({x: p.x, y: p.y, dmg: s.dmg * N.shadeShare * .6, src: ab.id});
    const l = standing(w), hits = s.hits * (w.aug.afterimageedge ? 2 : 1); let on = 0; if (w.aug.afterimageedge) w.fire('afterimageedge'); l.forEach((q, i) => w.later(.08 + i * .07, () => {
      if (!w.shades.includes(q)) return; if (f.dead) { const g = w.forkIs(ab, 'taketurns') ? w.toughest(s.range) : null; if (!g) return; f = g; on = 0; } const a = i / l.length * TAU + 1; w.fxn('shadego', q.x, q.y, {src: ab.id}); q.x = f.x + Math.cos(a) * (f.r + 24); q.y = f.y + Math.sin(a) * (f.r + 24); q.ang = a + Math.PI; q.hitT = w.t; q.act = 'cut'; on++; if (w.forkIs(ab, 'nowheretogo')) slow(f, Math.max(.4, 1 - .15 * on), Math.max(.7, 1 - .075 * on), 2);
      for (let h = 0; h < hits; h++) w.later(h * .14, () => { if (f.dead) return; w.fxn('strike', f.x, f.y - f.z, {ang: a, r: f.r, shade: true, src: ab.id}); const d = s.dmg * w.shadeMul(q), m = ab.ult ? w.near(f.x, f.y, f.r + 46).slice() : [f], o = {src: ab.id, shade: true, kw: 'shadow'}; if (cutter) w.cut(m, d, o); else for (const g of m) w.hit(g, d, o); });
    }));
  }},

  // ═════════ MARK
  // each piece of string is a wire between two foes. A foe that dies leaves its end where it fell
  redstring: {cast(w, ab, s) {
    if (ab.ult) return false; const p = w.p, l = w.near(p.x, p.y, s.range).filter(f => w.inView(f)); if (!l.length) return false; const far = c => { let b = null, bd = -1; for (const f of l) { let d = 1e12; for (const q of c) d = Math.min(d, q === f ? -1 : d2(f, q)); if (d > bd) { bd = d; b = f; } } return bd > 0 ? b : null; }, ends = [far([p])]; while (ends.length < s.n) { const f = far(ends); if (!f) break; ends.push(f); } const alone = ends.length < 2;          // with only one foe about, you hold the other end
    w.act('hook', w.aim(ends[0]), .4); const at = [...(alone ? [p] : []), ...ends].map(f => ({f, x: f.x, y: f.y})), tie = {l: ends, till: w.t + s.life}, key = 'str' + (ab.st.n = (ab.st.n || 0) + 1), on = new Set(); if (w.forkIs(ab, 'itallconnects')) for (const f of ends) f.tie = tie; for (const f of ends) w.addMark(f, s.dmg, src(ab.id));
    for (let i = 1; i < at.length; i++) { const A = at[i - 1], B = at[i]; w.zone({x: A.x, y: A.y, ang: 0, len: 1, w: s.w, life: s.life, every: .1, k: .05, kind: 'wire', look: 'string', move(z) { for (const q of [A, B]) if (!q.f.dead) { q.x = q.f.x; q.y = q.f.y; } z.x = A.x; z.y = A.y; z.ang = atan(B.y - A.y, B.x - A.x); z.len = hyp(B.x - A.x, B.y - A.y); }, tick(z) { for (const f of w.grid.line(z.x, z.y, z.ang, z.len, s.w, []).slice()) { on.add(f); snag(w, ab, s, f, key, z.ang); } }}); }
    if (w.forkIs(ab, 'pullittight')) w.later(s.life, () => { let x = 0, y = 0; for (const q of at) { x += q.x / at.length; y += q.y / at.length; } for (const f of on) if (!f.dead) w.pull(f, x, y, .35, 14); w.fxn('doom', x, y, {f: {x, y, r: 20}, src: ab.id}); });
  }, step(w, ab, s, dt) {
    if (!ab.ult || (ab.st.k = (ab.st.k || 0) - dt) > 0) return; ab.st.k = .25; const p = w.p; let left = w.near(p.x, p.y, s.range * 1.5).filter(f => f.markT > 0 && w.inView(f)).slice(0, 26); if (left.length === 1) left.push(p); if (left.length < 2) { const l = w.near(p.x, p.y, s.range).filter(f => !(f.markT > 0)).slice(0, 2); for (const f of l) w.addMark(f, s.dmg, src(ab.id)); return; }
    let a = left.shift(); while (left.length) { let j = 0; for (let i = 1; i < left.length; i++) if (d2(left[i], a) < d2(left[j], a)) j = i; const b = left.splice(j, 1)[0], d = Math.sqrt(d2(a, b)); if (d < 330) { const ang = atan(b.y - a.y, b.x - a.x); w.zone({x: a.x, y: a.y, ang, len: d, w: s.w, life: .3, t: .1, every: 9, k: 9, kind: 'wire', look: 'string'}); for (const f of w.grid.line(a.x, a.y, ang, d, s.w, []).slice()) snag(w, ab, s, f, 'str', ang); } a = b; }
  }},
  pinned: {cast(w, ab, s) {
    const p = w.p, l = w.near(p.x, p.y, s.range).filter(f => !(f.nailT > w.t)).sort((a, b) => b.hp - a.hp).slice(0, s.n); if (!l.length) return false; w.act('throw', w.aim(l[0]), .35);
    const nail = f => { if (f.dead) return; f.nailT = w.t + s.life; if (!f.final) f.rootT = Math.max(f.rootT, f.boss ? .3 : s.life); f.kx = f.ky = 0; w.fxn('strike', f.x, f.y - f.z, {ang: w.aim(f), r: f.r, src: ab.id}); w.fxn('tick', f.x, f.y - f.z, {keen: true, ang: w.aim(f)}); w.addMark(f, s.dmg * .5, {src: ab.id, holds: true}); w.hit(f, s.dmg, src(ab.id)); if (!f.dead && w.forkIs(ab, 'anexample')) for (const q of w.near(f.x, f.y, 130 * w.mul.area)) if (q !== f) slow(q, .6, .85, s.life); };
    l.forEach((f, i) => w.later(.05 + i * .07, () => { const x = f.x, y = f.y, a = atan(y - p.y, x - p.x); nail(f); if (!w.forkIs(ab, 'twoforone')) return; let b = null, bd = 1e12; for (const q of w.grid.line(x, y, a, 260, 60, [])) if (q !== f && !(q.nailT > w.t) && d2(q, f) < bd) { bd = d2(q, f); b = q; } if (b) { w.fxArc(f, b, 'mark'); nail(b); } }));
  }},
  badfeeling: {cast() { return false; }, step(w, ab, s, dt) {
    const st = ab.st; st.on = 1; st.r = s.r; if ((st.k = (st.k || 0) - dt) > 0) return; st.k = .15; const p = w.p; for (const f of (ab.ult ? w.foes : w.near(p.x, p.y, s.r)).slice()) { if (f.dead || ab.ult && !w.inView(f)) continue; const by = d2(f, p) < (s.r + f.r) ** 2; if (by) slow(f, .8, .9, .3);
      if (!(w.t - f.feelAt < .3)) f.feelT = 0; f.feelAt = w.t; if (f.markT > 0) { f.feelT = 0; continue; } if ((f.feelT += .15) < (by ? ab.ult ? 0 : s.wait : 3) - .01) continue; f.feelT = 0; w.addMark(f, s.dmg, {src: ab.id, holds: true}); }
  }},

  // ═════════ DETONATE
  wireddoor: {cast(w, ab, s) {
    const p = w.p, l = ab.st.l = (ab.st.l || []).filter(z => !z.gone); if (ab.ult && !p.moving || !ab.ult && !w.nearest(420) || !ab.st.now && l.some(z => d2(z.at, p) < 60 ** 2)) return false; if (l.length >= s.n) { const z = l.shift(); z.gone = true; }
    if (!ab.ult) w.act('plant', undefined, .3); const at = {x: p.x, y: p.y}, held = w.forkIs(ab, 'heldatthedoor'), k = s.dmg / ab.s.dmg;          // k: this use is stronger or weaker than the ability itself is
    const z = w.zone({x: at.x - 30, y: at.y, at, ang: 0, len: 60, w: 14, r: s.r, life: s.stay, every: .1, k: .4, kind: 'wire', look: 'door', tick(z) { if (z.lit) return; const l = w.near(at.x, at.y, s.r * .62); if (l.length >= 3 || l.some(f => f.boss || f.final)) z.trip(0); }, trip(wait) {
      if (z.lit || z.gone) return; z.lit = true; if (held) { for (const f of w.near(at.x, at.y, s.r * 1.1)) stun(f, 1.5, .3); w.fxn('wrap', at.x, at.y, {src: ab.id}); } w.later(wait + (held ? 1 : .12), () => { if (z.gone) return; z.gone = true; const S = ab.s, o = l2 => l2.filter(q => !q.gone && !q.lit).sort((a, b) => d2(a.at, at) - d2(b.at, at))[0]; w.fxn('cloak', at.x, at.y, {r: S.r, src: ab.id}); for (const f of w.near(at.x, at.y, S.r).slice()) { if (f.dead) continue; if (f.markT > 0) w.detonate(f, 0, k, {by: ab.id}); if (!f.dead) w.hit(f, S.dmg * k, src(ab.id)); } w.strikeLamps(at.x, at.y, S.r); if (w.forkIs(ab, 'onesetsoffthenext')) o(ab.st.l || [])?.trip(.33); }); }}); l.push(z);
  }},
  chainletter: {cast(w, ab, s) {
    const p = w.p, ok = f => !f.dead && f.markT > 0 && !(f.detAt > w.t); let all = w.near(p.x, p.y, s.range).filter(ok);
    if (all.length < 3) { const l = w.near(p.x, p.y, s.range * .7).filter(f => !f.dead && !(f.markT > 0)).sort((a, b) => (a.detAt > w.t) - (b.detAt > w.t) || d2(a, p) - d2(b, p)).slice(0, 3); if (!(all.length + l.length)) return false; for (const f of l) w.addMark(f, s.dmg, {src: ab.id, holds: true}); all = w.near(p.x, p.y, s.range).filter(ok); if (!all.length) return false; } let f = ab.rank >= 5 ? all.reduce((a, b) => b.markDmg > a.markDmg ? b : a) : w.nearest(s.range, ok), i = 0, left = s.n, again = w.forkIs(ab, 'returnaddress'), half = 1, last = 0; w.act('point', w.aim(f), .5);
    const go = () => { const x = f.x, y = f.y; if (ok(f)) { last = (f.markDmg * N.detMul + N.detFlat * w.mul.dmg) * s.boost * w.markPay(); w.detonate(f, 0, s.boost * half * (1 + s.more * i), {by: ab.id}); i++; left--; } let q = left > 0 ? w.nearestTo(x, y, s.range, q => q !== f && ok(q)) : null; if (!q && again) { again = false; left = s.n; half = .5; q = w.nearestTo(x, y, s.range, ok); } if (q) { w.fxArc({x, y}, q, 'detonate'); f = q; w.later(.07, go); return; }
      for (let k = 0; k < Math.min(8, left) && !f.dead; k++) w.later(.08 + k * .07, () => { if (!f.dead) { w.fxn('tick', f.x, f.y - f.z, {ang: k, src: ab.id}); w.hit(f, last * .5, {src: ab.id, kw: 'detonate', gen: 2}); } });          // nobody left to send it on to
      if (w.forkIs(ab, 'passiton') && !w.nearest(s.range, q => q.markT > 0)) for (const q of w.near(x, y, 260).filter(q => !q.dead).sort((a, b) => d2(a, {x, y}) - d2(b, {x, y})).slice(0, 5)) w.addMark(q, s.dmg, {src: ab.id, holds: true}); }; go();
  }},

  // ═════════ VEIL
  // who falls is off the street altogether: nothing can find it. It comes back as the same foe
  trapdoor: {cast(w, ab, s) {
    const p = w.p, l = w.near(p.x, p.y, s.r).filter(f => !f.boss && !f.final && !f.fixed && !f.wall && !f.held && !(f.air > 0)).sort((a, b) => d2(a, p) - d2(b, p)).slice(0, s.n); if (l.length < (ab.st.now ? 1 : Math.min(3, s.n))) return false; w.fallen += l.length; w.act('blackout', undefined, .45, true); w.fxn('lightsout', p.x, p.y, {r: s.r * .8, src: ab.id});
    const at = l.map(f => ({x: f.x, y: f.y})); l.forEach((f, i) => { f.dead = f.below = true; w.fxn('shadego', f.x, f.y, {src: ab.id}); }); w.vanish(w.forkIs(ab, 'downwiththem') ? 2.2 : 1);          // after they fell: what the Veil sets off must not find them
    w.later(2, () => { w.fallen -= l.length; const v = w.veilAt; l.forEach((f, i) => { const a = i * 2.4, d = Math.sqrt(i) * (ab.ult ? 10 : 20), c = v || (ab.ult ? at[0] : at[i]); f.dead = f.below = false; f.x = c.x + (v || ab.ult ? Math.cos(a) * d : 0); f.y = c.y + (v || ab.ult ? Math.sin(a) * d : 0); f.kx = f.ky = 0; f.fell = false; w.foes.push(f); stun(f, 1, .3); w.hit(f, s.dmg, src(ab.id)); if (!f.dead && w.forkIs(ab, 'longwaydown') && f.hp < f.maxHp * .3) w.hit(f, f.hp + 1, src(ab.id)); f.fell = !f.dead; }); const c = v || at[0]; w.fxn('lightsout', c.x, c.y, {r: s.r * .6, src: ab.id}); });
  }},
};
function snag(w, ab, s, f, key, ang) { if (f.dead || !w.touch(f, key, ab.ult ? w.tiedOn('onegoodtrick', ab.id) ? .125 : .25 : .5)) return; w.addMark(f, s.dmg, src(ab.id)); w.hit(f, s.dmg, src(ab.id)); w.fxn('tick', f.x, f.y - f.z, {ang, src: ab.id}); }

export function installPool(W) {
  const P = W.prototype;
  P.initPool = function () { this.tagged = {deathmark: new WeakSet(), badfeeling: new WeakSet()}; this.fallen = 0; this.host = null; this.owed = false; this.moreT = this.overT = this.askT = this.hereT = this.hereAt = this.lookIn = this.lookOut = -99; this.primeT = false; this.alibi = null; this.trapN = 0; this.carpet = this.tally = this.tallyN = this.roll = 0; this.rollT = this.footT = this.receiptT = this.backT = this.callT = this.blinkT = this.outT = -99; this.dets = []; this.named = this.top = null; this.still = 0; this.sharedN = this.calmed = 0; this.seenN = 99; this.bossesDown = 0; };
  // The deck of this run (heroes.js, `deck`: the share of his cards that is in it). With so many cards, two that belong together would hardly ever meet. The rest stays away until the next run.
  // Every keyword keeps two abilities that can start it, and a link that Unleashes an ability of this deck is always in, and so are the cards made for one ability
  P.dealDeck = function (part) {
    if (!part) return; const some = l => { l = l.slice(); const out = []; for (let n = Math.ceil(l.length * part); n > 0 && l.length; n--) out.push(l.splice(this.rnd.int(l.length), 1)[0]); return out; }, H = this.H, stay = new Set([H.first]);
    for (const k of H.keys) { const l = H.abilities.filter(a => a.home === k && a.id !== H.first), firsts = l.filter(a => a.first), two = []; while (two.length < 2 && firsts.length) two.push(firsts.splice(this.rnd.int(firsts.length), 1)[0]); for (const a of [...two, ...some(l).slice(0, Math.max(0, Math.ceil(l.length * part) - two.length))]) stay.add(a.id); }
    const links = new Set([...stay].map(id => ULT[id]?.link)); for (const kind of new Set(H.augments.map(a => a.kind))) for (const a of some(H.augments.filter(a => a.kind === kind))) stay.add(a.id); for (const a of H.augments) if (a.own || links.has(a.id)) stay.add(a.id);
    for (const c of [...H.abilities, ...H.augments]) if (!stay.has(c.id)) this.banned.add(c.id); this.unseen = H.augments.filter(a => !stay.has(a.id)).map(a => a.id);
  };
  // ── using an ability. For Nightveil this stands in for the loop in kit.js
  P.nightKit = function (ab, k, s, dt, fast) {
    const A = this.aug, blade = ab.def.type === 'blade' && ab.id !== this.H.first, real = this.p; let q = null;
    if (blade && A.doublelife) { q = standing(this).pop(); if (!q) return; this.lend(q); }
    if (this.knack.emptystreet && this.seenN < 10) fast *= 1 + this.knack.emptystreet / 100; const S = this.primed(ab, s, blade, !!q); const trick = this.aug.onegoodtrick && this.tied.onegoodtrick; if (trick) fast *= trick === ab.id ? 2 : .75; k.step?.(this, ab, S, trick === ab.id && this.steadyOn(ab) ? dt * 2 : dt);
    if (k.cast && !((ab.cd > 0) && (ab.cd -= dt * fast) > 0)) { const n = ab.casts; ab.idle = k.cast(this, ab, S) === false; if (ab.idle) { ab.cd = .08; ab.idleT = this.steadyOn(ab) ? 0 : (ab.idleT || 0) + .08; } else { ab.casts++; ab.cd = this.rest(ab); if (ab.casts > n) this.wentOff(ab, k, S, blade); if (q && ab.casts > n) { this.fire('doublelife'); q.hitT = this.t; q.act = this.p.anim?.name?.startsWith('slash') ? 'cut' : 'throw'; if (this.p.anim?.ang !== undefined) q.ang = this.p.anim.ang; } } }
    this.giveBack(real);
  };
  // somebody else stands in for you while an ability goes off: it starts from there. What it does to you (a heal, a Guard, a moment nothing can hit you) is still yours
  P.lend = function (q) { this.host = this.p; this.p = Object.create(this.p, {x: {value: q.x, writable: true}, y: {value: q.y, writable: true}, anim: {value: null, writable: true}, face: {value: q.ang ?? this.p.face, writable: true}}); };
  P.giveBack = function (real) { const s = this.p; if (s === real) return; for (const k of Object.keys(s)) real[k] = s[k]; this.p = real; this.host = null; };
  P.rest = function (ab) { return (ab.s.cd || 1) * (this.aug.favoritetool && ab === this.favorite() ? .75 : 1); };
  // its numbers for this one use
  P.primed = function (ab, s, blade, lent) {
    let k = 1; const A = this.aug, big = this.oneBig(ab, s, ab.ult); if (blade && this.alibi) k *= 2; if (lent) k *= 1.6; if (this.knack.patienthand && ab.idleT >= .95) k *= 1 + this.knack.patienthand / 100; if (ab.id === 'deathmark' && this.tally) k *= 1 + this.tally * .04; if (ab.id === 'fade' && this.calmFor) k *= 1 + this.calmFor * .1; if (ab.id === 'cutthroat' && A.onaroll) k *= this.rolling(); if (k === 1 && !big) return s;
    const o = {...s, big}; if (o.dmg) o.dmg *= k * (big ? s.n : 1); if (o.boost) o.boost *= k; if (big) o.n = 1; return o;
  };
  P.oneBig = function (ab, s, ult) { return this.aug.onebigknife && s.n > 1 && (ab.id === this.H.first || ab.id === 'batblade' || ab.id === 'flock' || ab.id === 'whatgoesup' && !ult); };
  // how many Knives of this ability go into one huge Knife, for the cards: 0 when One Big Knife changes nothing about it. more: points a card would add
  P.inOne = function (ab, rank = ab.rank, more, fork = ab.fork) { if (this.aug.onebigknife && ab.def.id === 'shadowanchor' && (fork === 'a' || ab.both)) return 3; return !this.aug.onebigknife || !THROWS.has(ab.def.id) ? 0 : ab.def.id === 'whatgoesup' && ab.ult ? 6 : this.numbers(ab.def, rank, false, ab.ult).n + this.extraKnives(more); };
  P.extraKnives = function (more) { return Math.floor((this.points(more).knife || 0) / POWER.perKnife); };          // what Knife power adds to every throw
  P.rolling = function () { if (this.t - this.rollT > 5) this.roll = 0; return 1 + .1 * this.roll; };
  P.wentOff = function (ab, k, s, blade) {
    if (this.nowIn) return; const A = this.aug, type = ab.def.type; ab.idleT = 0; if (blade && this.alibi) { this.alibi = null; this.fire('alibi'); } if (ab.id === 'fade') this.calmFor = 0; if (type === 'cover' && A.alibi) this.alibi = ab; 
    const till = this.t + 3.5, again = () => { if (!this.abilities.includes(ab)) return; ab.st.now = 1; const ok = k.cast(this, ab, s) !== false; ab.st.now = null; if (!ok && this.t < till) this.later(.1, again); }; if (this.everyThird(ab)) this.later(.5, again);          // like `twice` below: it waits for somebody
  };
  // Two Jobs at Once
  P.everyThird = function (ab) { if (ab.def.type !== 'trap' || !this.aug.twojobs || ++this.trapN % 3) return false; this.fire('twojobs'); return true; };
  P.favorite = function () { let b = null; for (const a of this.abilities) if (!a.silent && (!b || a.rank >= b.rank)) b = a; return b; };
  P.sooner = function (id, by) { const a = this.abilities.find(a => a.id === id && !a.silent); if (!a || !(a.cd > 0)) return false; a.cd = Math.max(0, a.cd - by); return true; };
  P.useNow = function (id, how, use) { const a = this.abilities.find(a => a.id === id && !a.silent); if (!a) return false; a.st.now = how; const was = this.cur; this.cur = a; const ok = use(this, a, this.primed(a, a.s)) !== false; this.cur = was; a.st.now = null; if (ok) { a.idleT = 0; a.cd = this.rest(a); if (id === 'fade') this.calmFor = 0; this.also(a); } return ok; };
  // a Knife that comes down: it hits everybody where it lands, and with Left Standing it stays there
  P.fallKnife = function (x, y, r, dmg, src, stay, seen) {
    const keen = this.count(), h = {vx: 0, vy: 1, src, dmg: dmg * (keen ? this.keenMul() : 1)}; this.made.knife++; this.fxn('strike', x, y, {ang: 1.57, r: r * .5, fall: true, seen, keen, src});
    for (const f of this.near(x, y, r).slice()) { if (f.dead) continue; if (keen) this.keenHit(f, h, f.x, f.y); if (f.dead) continue; this.hit(f, h.dmg, {src}); if (keen && f.dead) { this.goodArm(); this.callBack(f); } } this.strikeLamps(x, y, r); if (stay) this.knife({x, y, ang: 1.57, dmg: dmg * .5, src, life: 3, speed: .01, r: 15, pierce: 1, kid: true, stuck: true});
  };
  // foes nearby go for this Shadow for a while
  P.taunt = function (s, time) { if (s.lure) return; s.lure = true; this.lures.push(s); this.later(time, () => { const i = this.lures.indexOf(s); if (i >= 0) { this.lures.splice(i, 1); s.lure = false; } }); };
  // Called Back: a second blade, from the body to your hand. It is never keen, so it can't call another
  P.callBack = function (f) { if (!this.aug.calledback || this.t < this.callT) return; const a = this.abilities.find(a => a.id === 'batblade'); if (!a) return; this.callT = this.t + 1.5; this.fire('calledback'); const p = this.p; this.moon({x: f.x, y: f.y, ang: atan(p.y - f.y, p.x - f.x), range: a.s.range, dmg: a.s.dmg * .6 * (this.inOne(a) || 1), s: a.s, home: () => p, back: true}); this.youToo(a); };

  // ── what the new Boons and Knacks do with a Slash, foe by foe
  P.cutMul = function (f, one) { const A = this.aug; let k = 1; if (A.reopened && this.t - f.detHit < 2) { k *= 2; this.fire('reopened'); } if (A.holdstill && f.markT > 0) { k *= 1 + Math.min(.75, f.markDmg / 1000); this.fire('holdstill'); } if (one && this.knack.cleanedge) k *= 1 + this.knack.cleanedge / 100; return k; };
  P.afterCut = function (f, o) {
    const A = this.aug; if (f.dead) { if (A.redcarpet && this.carpet < 40) { this.carpet++; this.fire('redcarpet'); } return; } if (!A.finishit || o.src === 'cutthroat' || f.hp > f.maxHp * .2 || !this.touch(f, 'finish', f.boss ? 3 : .5) || !this.ration('finish', 2)) return;
    const a = this.abilities.find(a => a.id === 'cutthroat'); if (a) { this.fire('finishit'); this.later(.06, () => { if (f.dead) return; this.throat(a, f, a.s.dmg * .6 * (this.aug.onaroll ? this.rolling() : 1)); this.youToo(a); }); }
  };
  P.wideCut = function (dmg, o) { const s = this.t >= this.footT && !o.shade && this.aug.samefootwork && standing(this).sort((a, b) => d2(a, this.p) - d2(b, this.p))[0]; if (!s) return; this.footT = this.t + 1; this.fire('samefootwork'); const edge = this.aug.afterimageedge, go = () => { if (!this.shades.includes(s)) return; const r = s.r * this.slashReach() * 1.2 * (edge ? 1.3 : 1); s.hitT = this.t; s.act = 'cut'; this.fxn('cut', s.x, s.y, {r, ang: this.p.face, arc: TAU, shade: true}); this.cut(this.near(s.x, s.y, r), dmg * .6 * this.shadeMul(s), {src: o.src, shade: true, kw: 'shadow'}); }; this.later(.12, go); if (edge) { this.fire('afterimageedge'); this.later(.28, go); } };
  // Cutthroat's own blow, and what its Boons make of a kill
  P.throat = function (ab, f, dmg) {
    const x = f.x, y = f.y, cold = this.forkIs(ab, 'frombehind') && this.t - f.meAt > 3, A = this.aug; this.fxn('kill', x, y - f.z, {ang: this.aim(f), r: f.r, big: cold}); this.cut([f], dmg * (cold ? 2 : 1), src(ab.id)); if (!f.dead) return; ab.cd = Math.min(ab.cd, .18); if (ab.ult && !(this.t - ab.st.hidT < 3)) { ab.st.hidT = this.t; this.vanish(1); }
    if (A.onaroll) { this.rolling(); this.roll = Math.min(10, this.roll + 1); this.rollT = this.t; this.fire('onaroll'); } if (A.nobodysaw) { const l = this.near(x, y, 260).filter(q => !q.dead).sort((a, b) => d2(a, f) - d2(b, f)).slice(0, 5); if (l.length) this.fire('nobodysaw'); for (const q of l) { this.addMark(q, dmg * .25, {src: ab.id, holds: true}); this.fxArc(f, q, 'mark'); } }
    if (this.forkIs(ab, 'nowitnesses')) { const q = 84 * this.slashReach(); this.fxn('cut', x, y, {r: q, ang: this.aim(f), arc: TAU}); this.cut(this.near(x, y, q), dmg * .6, src(ab.id)); }
  };
  // ── a Mark
  P.storeMul = function (f, o) { const A = this.aug; return (f.nailT > this.t ? 2 : 1) * (A.secondopinion && f === this.top ? 2 : 1) * (A.sameenemy && o.shade ? (this.fire('sameenemy'), 2) : 1); };
  P.shareMark = function (f, n) { if (f.tie) { if (f.tie.till < this.t) f.tie = undefined; else for (const q of f.tie.l) if (q !== f && !q.dead && q.markT > 0) q.markDmg = Math.min(this.markCap(q), q.markDmg + n * .3); } };
  P.receipt = function () { if (this.aug.keepthereceipt && this.t >= this.receiptT) { this.receiptT = this.t + .5; this.sharp = Math.max(this.sharp, 1); this.fire('keepthereceipt'); } };
  P.deadMark = function (f) {
    const A = this.aug; this.receipt(); if (f.boss && this.knack.paidinfull) this.heal(this.knack.paidinfull);
    if (A.silentwitness && this.t >= this.seenT) { this.seenT = this.t + N.witness; if (this.shade({x: f.x, y: f.y, dmg: this.boonDmg('shadow') * N.shadeShare * 1.4, src: f.markSrc, by: 'boon'})) this.fire('silentwitness'); }
    if (!this.markedBy('deathmark', f)) return; if (A.shortlist && this.sooner('deathmark', .4)) this.fire('shortlist'); if (A.runningtally && this.tally < 25 && ++this.tallyN % 25 === 0) { this.tally++; this.fire('runningtally'); }
  };
  // ── a Detonation: x, y where, f the foe it came out of
  P.wentUp = function (f, x, y, src, gen) {
    const A = this.aug, t = this.t; if (A.smallprint && !f.dead && (!f.boss && !f.final || this.touch(f, 'print', 1))) { this.fire('smallprint'); this.hit(f, f.maxHp * (f.boss || f.final ? .002 : .04), {src, kw: 'detonate', gen: gen + 1}); if (f.dead) this.longerBy(f); }
    if (A.hairtrigger && this.ration('hair', 6)) { const q = this.nearestTo(x, y, 340, q => q !== f && !q.dead && !(q.markT > 0)); if (q) { this.fire('hairtrigger'); this.knife({x, y, ang: atan(q.y - y, q.x - x), dmg: this.boonDmg('knife'), src, pierce: 2, kid: true}); } }
    if (A.lightsgoout) { this.dets = this.dets.filter(d => t - d < 1); this.dets.push(t); if (this.dets.length >= 5 && t >= this.outT) { this.outT = t + 6; this.dets = []; this.fire('lightsgoout'); this.vanish(1.5); } }
  };
  P.longerBy = function (f) { if (!this.aug.bodydouble) return; for (const s of this.shades) if (!s.brief && !s.follow && (s.more || 0) < 5 && d2(s, f) < 170 ** 2) { s.more = (s.more || 0) + .5; s.life += .5; this.fire('bodydouble'); } };
  // ── a Veil that has just begun, and an Ambush
  P.hidden = function () {
    const A = this.aug, p = this.p; this.calmed = this.sharedN = 0; this.tieVeil(); for (const a of this.abilities) if (!a.silent) NK2[a.id]?.hid?.(this, a, a.s);
    if (A.whereiwantyou) { const l = this.near(p.x, p.y, 230 * this.mul.area).filter(f => !f.boss && !f.final); if (l.length) this.fire('whereiwantyou'); for (const f of l) { this.pull(f, p.x, p.y, .28, 46); f.stunT = Math.max(f.stunT, .5); } }
  };
  P.ambushedOne = function (f, src) {
    const A = this.aug; if (A.comfortable && this.sharedN < 10) { this.sharedN++; this.sooner('fade', .4); this.calmFor = Math.min(10, (this.calmFor || 0) + 1); this.fire('comfortable'); } if (A.addtothelist) { const a = this.abilities.find(a => a.id === 'deathmark'); if (a) { this.fire('addtothelist'); this.addMark(f, a.s.dmg * (1 + this.tally * .04), {src: 'deathmark', store: a.rank >= 5 ? 2 : 1, holds: true}); } }
  };
  // ── a Shadow that is going, and how much one that has stood a while is worth
  P.shadeGone = function (s) {
    const A = this.aug; if (A.dooropen && this.sooner('shadowstep', .8)) this.fire('dooropen'); if (A.underthetable) { const l = this.near(s.x, s.y, 340).slice().sort((a, b) => d2(a, s) - d2(b, s)).slice(0, 3); if (l.length) this.fire('underthetable'); for (const f of l) this.knife({x: s.x, y: s.y, ang: atan(f.y - s.y, f.x - s.x), dmg: this.boonDmg('shadow') * .8 * this.shadeMul(s), src: s.src, pierce: 2, shade: true, kid: true}); }
  };
  P.aged = function (s, by) { return this.aug.longershadows && !s.brief ? 1 + by * Math.min(8, s.t) : 1; };
  // the same for whatever else a Shadow does than its own cuts, whose damage has Only One in it already
  P.shadeMul = function (s) { return this.aged(s, .12) * (s.lone ? N.lone : 1); };
  // ── a foe got through
  P.poolWound = function (f) {
    const A = this.aug, t = this.t, p = this.p; this.carpet = 0; this.tieWound();
    if (A.outtheback && t >= this.backT) { const a = f ? atan(p.y - f.y, p.x - f.x) : p.face; if (this.useNow('shadowstep', a, NK2.kit.shadowstep.cast)) { this.backT = t + 6; this.fire('outtheback'); } }
    if (A.badmoment && t >= this.blinkT && p.hp < p.maxHp / 2 && this.hpWas >= p.maxHp / 2 && p.hp > 0) { if (this.useNow('fade', 2, NK2.kit.fade.cast)) { this.blinkT = t + 20; this.fire('badmoment'); } }
  };
  P.stepPool = function (dt) {
    if (this.unseen && this.t > 420) { for (const id of this.unseen) this.banned.delete(id); this.unseen = null; }          // from minute 7 the Boons this run has not seen yet join in, so there is something new to find when the main abilities are done
    this.watchTies(dt); const A = this.aug, p = this.p; this.hpWas = p.hp; this.still = p.moving ? 0 : this.still + dt; if (A.slowexhale && this.veiled && !p.moving) this.veilT += dt / 2;
    if (A.waitforit && this.still >= .5) { this.calm = true; if (!this.veiled) this.fire('waitforit'); this.vanish(.3, true); this.calm = false; }
    if (A.paranoia && this.veiled && (this.mobT = (this.mobT || 0) - dt) <= 0) { this.mobT = 1; const d = this.boonDmg('mark') * 1.5; let n = 0; for (const f of this.foes.slice()) { if (f.dead || f.boss || f.final || !(f.markT > 0) || !this.inView(f)) continue; if (++n > 40) break; const q = this.nearestTo(f.x, f.y, 150, q => q !== f && !q.dead); if (q) { this.fire('paranoia'); f.face = q.x > f.x ? 1 : -1; this.fxn('tick', q.x, q.y - q.z, {ang: atan(q.y - f.y, q.x - f.x)}); this.hit(q, d, {src: f.markSrc || this.H.first, kw: 'mark', gen: 2}); } } }
  };
  // a few times a second (night.js, look): who is on screen, who is the toughest, and who is the one name on the list
  P.lookPool = function () {
    const A = this.aug; let n = 0, top = null; for (const f of this.foes) if (!f.dead && this.inView(f)) { n++; if (!top || f.hp > top.hp) top = f; } this.seenN = n; this.top = top;
    if (A.onename) { const p = this.p; let f = this.named; if (!f || f.dead || d2(f, p) > 620 ** 2) f = this.named = this.toughest(420); if (f && !(f.markT > 0)) { this.fire('onename'); this.addMark(f, 0, {src: this.H.first, holds: true}); } }
  };
  // ── the Boons you put on one ability (nightveil.js, kind `tie`; who chose what is in `tied`, ties.js)
  P.tiedOn = function (card, id) { return !!this.aug[card] && this.tied?.[card] === id; };
  P.tieOf = function (card) { const id = this.aug[card] && this.tied?.[card]; return id ? this.abilities.find(a => a.id === id && !a.silent) : null; };
  // the ones that never stop: they count as used every 3 seconds
  P.steadyOn = function (ab) { return ab.id === 'badfeeling' || ab.ult && ['whatgoesup', 'redstring', 'bladehalo'].includes(ab.id); };
  // an ability goes off outside its own turn, from you or from somebody else. When a card set it off by itself (a hit, eight kills, a Veil) that is one more use, and `also` counts it.
  // `casts` stays as it was: only what goes off in its own turn moves it, and Set-Up, Exit Strategy and I Was Never There go by that
  // The second of two (Once More, Two Jobs, a Shadow's) is not: those would set each other off without end
  P.goNow = function (ab, mul = 1, at = null) {
    if (this.nowIn || !ab) return false; let lent = false; if (this.aug.doublelife && ab.def.type === 'blade' && ab.id !== this.H.first) { at ||= standing(this).pop(); if (!at) return false; lent = true; }          // Double Life: these never go off from you
    const real = this.p, k = NK2.kit[ab.id], ult = ab.ult, cd = ab.cd, casts = ab.casts, mine = ab.st; if (this.steadyOn(ab)) ab.ult = false; const s = {...this.primed(ab, ab.s, false, lent)}; ab.ult = ult; if (at && !lent && ab.id === 'sameplacetwice') ab.st = ab.st2 ||= {}; const st = ab.st;          // a Shadow has a row of its own
    for (const x of ['dmg', 'boost']) if (s[x]) s[x] *= mul; let ok = true; this.nowIn = true; if (at) this.lend(at);
    this.as(ab, () => { const p = this.p;
      if (ab.id === 'upyoursleeve') { const was = st.up; st.up = s.n; st.gap = 0; k.step(this, ab, s, 0); ok = ab.casts > casts; if (!ok) st.up = was; }
      else if (ab.id === 'badfeeling') { const l = this.near(p.x, p.y, s.r).slice(); ok = l.length > 0; for (const f of l) { this.addMark(f, s.dmg, {src: ab.id, holds: true}); this.hit(f, s.dmg, src(ab.id)); } }
      else if (ab.id === 'lastbreath') { const was = st.set; st.set = true; k.unveil(this, ab, s); ok = ab.casts > casts; st.set = was; }
      else if (ab.id === 'hollowcloak') this.onBlock?.(null);
      else if (ab.id === 'wireddoor') { const l = (st.l || []).filter(z => !z.gone && !z.lit); if (at) { st.now = 1; ok = k.cast(this, ab, s) !== false; st.now = null; } else if (l.length) for (const z of l) z.trip(0); else ok = k.cast(this, ab, s) !== false; }          // a Shadow leaves a wire of its own
      else { if (this.steadyOn(ab)) ab.ult = false; st.now = ab.id === 'shadowstep' ? p.face : 1; ok = k.cast(this, ab, s) !== false; st.now = null; ab.ult = ult; } });
    ab.cd = cd; ab.casts = casts; ab.st = mine; if (at) this.giveBack(real); this.nowIn = false; if (ok && ab.id === 'fade') this.calmFor = 0; if (ok && lent) this.fire('doublelife'); return ok;
  };
  P.also = function (ab) { this.tieUsed(ab); this.twice(ab); };
  P.twice = function (ab) { if (this.everyThird(ab)) this.later(.5, () => this.whenAble(ab, this.t + 3)); };
  P.whenAble = function (ab, till) { if (this.abilities.includes(ab) && !this.goNow(ab) && this.t < till) this.later(.1, () => this.whenAble(ab, till)); };          // like Once More: it waits for somebody it can hit
  P.stepHere = function () {
    const ab = this.tieOf('whileimhere'), n = ab?.killN; if (!(n >= 8) || this.t - this.hereT < 1 || this.t < this.hereAt) return; const far = {fade: ab.s.r, hollowcloak: ab.s.r, shadowstep: 420, tradingplaces: 420}[ab.id]; if (far && !this.nearest(far)) return;          // these four go off with nobody there too
    ab.killN = this.leftOver(n, 8);
    if (this.goNow(ab)) { this.hereT = this.t; this.fire('whileimhere'); this.also(ab); } else { ab.killN = n; this.hereAt = this.t + .1; }          // nobody it can hit just then: it waits for somebody
  };
  P.watchTies = function (dt) {
    this.stepHere();
    if (this.aug.twojobs) for (const ab of this.abilities) if (ab.def.type === 'trap' && this.steadyOn(ab) && (ab.jobsT = (ab.jobsT || 0) + dt) >= 3) { ab.jobsT = 0; this.twice(ab); }
    if (!this.tied) return; const done = new Set(); for (const id in this.tied) { const ab = this.tieOf(id); if (!ab || done.has(ab)) continue; done.add(ab); let n = ab.casts - (ab.sawN ?? ab.casts); ab.sawN = ab.casts; if (this.steadyOn(ab) && (ab.steadyT = (ab.steadyT || 0) + dt) >= 3) { ab.steadyT = 0; n = 1; } if (n > 0) this.tieUsed(ab); }
  };
  // And One for You: also when a Boon makes the ability strike without a whole use of it
  P.youToo = function (ab) {
    const p = this.p, id = ab.id; if (!this.tiedOn('oneforyou', id)) return;
    const l = this.near(p.x, p.y, 380).slice().sort((a, b) => d2(a, p) - d2(b, p)).slice(0, 5); if (l.length) { this.fire('oneforyou'); this.mirror(l[0], this.boonDmg('knife') * 2, id); for (const f of l) this.knife({x: p.x, y: p.y, ang: this.aim(f), dmg: this.boonDmg('knife') * 2, src: id, pierce: 3}); }
  };
  P.tieUsed = function (ab) {
    const p = this.p, id = ab.id;
    if (this.tiedOn('oncemore', id) && (ab.moreN = (ab.moreN || 0) + 1) >= 3 && !this.owed && !(this.t - this.moreT < 1.5)) { ab.moreN = 0; this.owed = true; this.later(.4, () => this.onceMore(ab, this.t + 3)); }
    this.youToo(ab);
    if (this.tiedOn('overthere', id) && !(this.t - this.overT < 1)) { const q = standing(this).pop(); if (q) { this.overT = this.t; this.later(.15, () => { if (this.shades.includes(q) && this.goNow(ab, .5, q)) { q.hitT = this.t; q.act = 'cut'; this.fire('overthere'); } else this.overT = -99; }); } }
  };
  // with nobody it can hit just then, the second use waits for somebody, up to 3 seconds
  P.onceMore = function (ab, till) { if (this.tieOf('oncemore') === ab) { if (this.goNow(ab)) { this.moreT = this.t; this.fire('oncemore'); } else if (this.t < till) return this.later(.1, () => this.onceMore(ab, till)); } this.owed = false; };
  P.tieWound = function () { const ab = this.tieOf('hadtoask'); if (ab && !(this.t - this.askT < 3) && this.goNow(ab)) { this.askT = this.t; this.fire('hadtoask'); this.also(ab); } };
  // Last Breath goes off by itself when a Veil ends: then that is its use, not one more
  P.tieVeil = function (k = this.veiled ? 'lookIn' : 'lookOut') { const ab = this.tieOf('whiletheylook'); if (!ab || k === 'lookOut' && ab.st.own === this.t) return; if (this.nowIn) { this.later(0, () => this.tieVeil(k)); return; }          // the Veil began in the middle of what another Boon set off: right after it
    if (this.t - this[k] < 2) return; if (this.goNow(ab)) { this[k] = this.t; this.fire('whiletheylook'); this.also(ab); } };
  P.tieSlain = function (f, o) {
    const id = o.src, w = this; if (!id) return;
    if (this.tiedOn('whileimhere', id)) { const ab = this.tieOf('whileimhere'); ab.killN = (ab.killN || 0) + 1; }          // stepHere does the rest
    if (this.tiedOn('looseends', id) && this.ration('ends', 6)) { const l = this.near(f.x, f.y, 240).filter(q => q !== f && !q.dead).sort((a, b) => d2(a, f) - d2(b, f)).slice(0, 3), d = (this.tieOf('looseends').s.dmg || 20) * .5; if (l.length) this.fire('looseends'); for (const q of l) { this.addMark(q, d, {src: id, holds: true}); this.fxArc(f, q, 'mark'); } }
  };
  P.tieHitNight = function (f, o) { if (!this.tiedOn('cleanup', o.src) || f.dead || f.boss || f.final || !(f.hp > 0) || f.hp > f.maxHp * .15 || o.clean) return; this.later(.05, () => { if (f.dead || !this.ration('clean', 12)) return; this.fire('cleanup'); this.fxn('kill', f.x, f.y - f.z, {ang: this.aim(f), r: f.r}); this.hit(f, f.hp + 1, {src: o.src, cut: true, echo: true, clean: true}); this.afterCut(f, {src: o.src}); }); };
  // Knacks and Boons that only change how hard a hit is
  P.poolIn = function (f, dmg, o) {
    const N = this.knack; let k = 0; if (N.sharpeye) { if (!(f.loneAt > this.t)) { f.loneAt = this.t + .25; f.lone = this.near(f.x, f.y, f.r + 34).length < 2; } if (f.lone) k += N.sharpeye; } if (N.wronglead && f.baitT > this.t) k += N.wronglead; if (N.insidejob && (f.stunT > 0 || f.slowT > 0 || f.rootT > 0)) k += N.insidejob; if (N.lastpage && f.final) k += N.lastpage * this.bossesDown; return dmg * (1 + k / 100);
  };
}
