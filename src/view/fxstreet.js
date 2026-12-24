import {SHAPE as K, PAL} from './gl.js';
import {S as NUM} from '../data/street.js';
// What the new Talus leaves on the street: open Fissures, rolling Shockwaves, and the moments they go off. Orange-red is a Fissure, yellow is a Shockwave.
const TAU = Math.PI * 2, R = Math.random;
export function streetFloor(r, w, t) {
  const life = w.fisLife || NUM.fis.life, W = NUM.fis.width;
  for (const f of w.fis) {
    const c = Math.cos(f.a), s = Math.sin(f.a), x = f.x + c * f.len / 2, y = f.y + s * f.len / 2; if (!r.vis({x, y}) && !r.vis(f) && !r.vis({x: f.x + c * f.len, y: f.y + s * f.len})) continue;
    const open = Math.min(1, f.t / .3), rest = f.trap !== undefined && w.t - f.trap < NUM.fis.rearm, ready = f.t >= NUM.fis.arm && !rest, soon = life - f.t < .7, h = open < 1 ? open * .2 : soon ? .26 + .03 * Math.sin(t * 40) : ready ? .28 + .05 * Math.sin(t * 5 + f.id) : .48;          // bright: it will go off. Dull: it needs a moment
    r.fx(K.ground, x, y, 0, f.len / 2, W * .85, f.a, .2, f.id * 1.7, 1, 0, PAL.charge, ready || soon ? .8 : .5, 0); r.fx(K.fault, x, y, 0, f.len / 2 * 1.03, W * .95, f.a, h, f.id * 1.3, 0, 0, PAL.charge, 1, 0);
  }
  for (const q of w.waves) {
    if (q.r < 8) continue; const k = Math.min(1, q.r / q.max), T = .22 + .42 * k, R0 = .2 + .73 * (1 - (1 - T) ** 2.2);
    if (q.arc === undefined) { r.fx(K.seismic, q.x, q.y, 0, q.r / R0, q.r / R0, 0, T, q.id * 2.3, 1, 0, PAL.tremor, 1 - .35 * k, 0); r.fx(K.wave, q.x, q.y, 0, q.r, q.r, q.id, 0, q.id, 1, 0, PAL.tremor, .95 - .55 * k, 0); } else r.fx(K.swipe, q.x, q.y, 0, q.r, q.r, q.a, .32 + .4 * k, q.id, q.arc, 0, PAL.tremor, 1, 0);
  }
}
// true when the event was one of his
export function streetEvent(X, e, w) {
  const c = Math.cos(e.ang || 0), s = Math.sin(e.ang || 0), S = X.sound;
  switch (e.k) {
    case 'stopen': { const n = Math.min(6, Math.round(e.r / 70)); for (let i = 1; i <= n; i++) X.after(i / n * .16, () => { X.rocks(e.x + c * e.r * i / n, e.y + s * e.r * i / n, 1, e.w * .6, .8, .9); if (i % 2) X.dust(e.x + c * e.r * i / n, e.y + s * e.r * i / n, 1, e.w * .6, PAL.dust, 18); }); if (!e.tine) X.shake(.07, c * 3, s * 3); S.push(['thud', e.tine ? .4 : .8]); return true; }
    case 'sterupt': { const n = Math.max(1, Math.min(5, Math.round(e.r / 75))), x = e.x + c * e.r / 2, y = e.y + s * e.r / 2; X.s('ground', K.fault, x, y, 0, e.r / 2 * 1.06, e.w * 1.1, {life: .5, rot: e.ang, pal: PAL.force, key: !e.soft, minor: e.soft}); X.s('ground', K.light, x, y, 0, e.r * .75, e.w * 2.4, {life: .3, rot: e.ang, pal: PAL.charge, alpha: .7});
      for (let i = 0; i < n; i++) { const d = (i + .5) / n * e.r, px = e.x + c * d, py = e.y + s * d, z = e.w * (.95 + R() * .4); X.after(i * .022, () => { X.s('air', K.blast, px, py, z * .35, z, z, {life: .34, pal: PAL.charge, minor: i % 2 === 1 || e.soft}); X.rocks(px, py, e.soft ? 1 : 2, e.w * .5, 1.15, 1); }); } X.shake(e.soft ? .05 : .13, 0, 3); S.push(['boom', e.soft ? .5 : .9]); return true; }
    case 'stwave': if (!e.small) { X.s('ground', K.light, e.x, e.y, 0, 150, 150, {life: .25, pal: PAL.tremor, alpha: .55}); X.shake(.1); } S.push([e.small ? 'thud' : 'quake', e.small ? .4 : .7]); return true;
    case 'stsink': X.s('ground', K.fault, e.x + c * e.r / 2, e.y + s * e.r / 2, 0, e.r / 2 * 1.05, e.w * 1.5, {life: .9, rot: e.ang, pal: PAL.crack, key: true}); X.s('ground', K.swirl, e.x + c * e.r / 2, e.y + s * e.r / 2, 0, e.r * .5, e.r * .5, {life: .4, pal: PAL.crack}); for (let i = 0; i < 5; i++) X.dust(e.x + c * e.r * i / 4, e.y + s * e.r * i / 4, 2, e.w, PAL.dust, 24); X.shake(.3, 0, 6); X.hold(.04); S.push(['slam', 1.1]); return true;
    case 'stquake': X.s('ground', K.slam, e.x, e.y, 0, e.r, e.r, {life: .6, pal: PAL.charge, key: true}); X.s('ground', K.cracks, e.x, e.y, 0, Math.min(230, e.r * .6), Math.min(230, e.r * .6), {life: 3, pal: PAL.charge, p0: 10}); X.rocks(e.x, e.y, 10, 90, 1.2, 1.1); X.shake(.4); X.hold(.06); S.push(['quake', 1.3]); return true;
    case 'stjump': X.dust(e.x, e.y, 5, 28, PAL.dust, 20); if (e.big) X.s('ground', K.slam, e.x, e.y, 0, e.r, e.r, {life: .3, pal: PAL.launch}); S.push(['whoosh', .8]); return true;
    case 'stland': if (e.big) X.slam(e.x, e.y, e.r, {pal: PAL.launch}); else X.dust(e.x, e.y, 5, 30, PAL.dust, 18); S.push([e.big ? 'slam' : 'thud', .7]); return true;
  }
  return false;
}
