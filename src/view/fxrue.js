import {SHAPE as K, PAL, PALS, hex} from './gl.js';
import {LENS} from './stage.js';
import {INKS} from './fxnight.js';
// Rue's effects. She borrows Nightveil's cuts, shadows and smoke (fxnight.js) in her own colours, and adds knives, poison, lightning and thrusts.
// The rule for colour: red and ivory is hers, green is Poison, gold is a critical hit or a mark.
const TAU = Math.PI * 2, R = Math.random, rr = (a, b) => a + R() * (b - a), IVORY = [1, .95, .86], ROSE = [1, .5, .45], VENOM = [.62, 1, .36], GOLD = [1, .82, .36], H = 30;
const OWN = {slash: ['#fff6e6', '#ff8f7a', '#c02a3c', '#22090f'], shade: ['#e0697a', '#8e2438', '#3c1019', '#12060a'], det: ['#f6ffd2', '#9be24a', '#3f7d22', '#0c1a0a'], smoke: ['#9a6a78', '#5d3444', '#331824', '#14090f'], eye: ['#fff6d8', '#ffc65a', '#a8661a', '#1a0c08']}, TINT = {LILAC: ROSE, PALE: IVORY, PLUM: [.62, .2, .26]}, WAS = Object.fromEntries(Object.entries(INKS).map(([k, v]) => [k, v.slice()]));
// the effect shapes take their colours from one table on the graphics card. While Rue is out, the entries that are Nightveil's hold hers
export function tones(g, id) {
  const rue = id === 'rue', all = PALS.slice(); if (rue) for (const k in OWN) all[PAL[k]] = OWN[k]; for (const k in INKS) INKS[k].splice(0, 3, ...(rue ? TINT[k] : WAS[k]));
  const gl = g.gl, p = g.ps?.p || g.sh; gl.useProgram(p); gl.uniform3fv(gl.getUniformLocation(p, 'P'), new Float32Array(all.flat().flatMap(hex)));
}
// the cloth of the 3D figure: the same folds, from coal and plum to coal and crimson
export function redden(im) {
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), q = d.data;
  for (let i = 0; i < q.length; i += 4) { if (q[i] > 235 && q[i + 1] > 235 && q[i + 2] > 235) continue; const l = (q[i] * .3 + q[i + 1] * .5 + q[i + 2] * .2) / 255; q[i] = Math.min(255, 34 + l * 330); q[i + 1] = Math.min(255, 12 + l * l * 210); q[i + 2] = Math.min(255, 22 + l * l * 200 + l * 40); } g.putImageData(d, 0, 0); return c;
}
const drops = (fx, x, y, n, v) => { for (let i = 0; i < n; i++) { const a = R() * TAU; fx.p('dot', x + Math.cos(a) * 10, y + Math.sin(a) * 6, {z: rr(10, 40), vx: Math.cos(a) * rr(20, v), vy: Math.sin(a) * rr(16, v * .8), vz: rr(60, 190), g: 420, size: rr(5, 11), life: rr(.3, .6), c: i % 3 ? VENOM : [.9, 1, .7]}); } };

export function rueEvent(fx, e, w) {
  const S = fx.sound, c = e.ang !== undefined ? Math.cos(e.ang) : 1, s = e.ang !== undefined ? Math.sin(e.ang) : 0;
  switch (e.k) {
    case 'thrust': { const L = e.len, x = e.x + c * L * .5, y = e.y + s * L * .5; fx.s('air', K.punch, x, y, H, L / 2, e.w * .5, {life: .2, rot: e.ang, pal: PAL.slash, key: true}); fx.p('spark', x, y, {z: H, rot: e.ang, size: L * 1.1, life: .13, c: IVORY, a: 0}); fx.sparks(e.x + c * L, e.y + s * L, H, 3, 420, IVORY, e.ang, .7); fx.shake(.04, c * 5, s * 5); S.push(['cut', 1]); return true; }
    case 'fog': fx.s('ground', K.slam, e.x, e.y, 0, e.r, e.r, {life: .34, pal: PAL.det, minor: true}); drops(fx, e.x, e.y, 9, 150); S.push(['smoke', .5]); return true;
    case 'pop': fx.s('ground', K.slam, e.x, e.y, 0, e.r, e.r, {life: .3, pal: PAL.det, minor: true}); fx.s('air', K.spark, e.x, e.y, 24, 34, 34, {life: .16, pal: PAL.det, minor: true}); drops(fx, e.x, e.y, 3, 220); fx.shake(.012); S.push(['det', .5]); return true;
    case 'bolt': fx.s('air', K.spark, e.x, e.y, 26, e.r * .9, e.r * .9, {life: .18, pal: PAL.launch, p0: 8}); for (let i = 0; i < 3; i++) fx.p('spark', e.x + rr(-8, 8), e.y, {z: 34 + i * 46, rot: Math.PI / 2 + rr(-.35, .35), size: 74, life: .12 + i * .02, c: [.82, .95, 1], a: 0, stretch: 1.3}); fx.s('ground', K.light, e.x, e.y, 0, e.r * 1.5, e.r * 1.5, {life: .2, pal: PAL.launch, alpha: .6, minor: true}); S.push(['det', .6]); return true;
    case 'mark': fx.p('prey', e.x, e.y, {z: 30 + e.r, size: 38 * LENS.small, life: .24, end: 1.7, a: 0, c: GOLD}); S.push(['mark', .45]); return true;
    case 'smoke': fx.s('air', K.cloud, e.x, e.y, 26, e.r * .8, e.r * .7, {life: .6, t0: .1, pal: PAL.smoke, alpha: .8, grow: .5}); fx.s('ground', K.slam, e.x, e.y, 0, e.r, e.r, {life: .3, pal: PAL.smoke}); S.push(['smoke', 1]); return true;
  }
  return false;
}

export function rueFloor(r, w, t) {
  const p = w.p, hid = w.hidT > w.t; if (!p.dead) r.fx(K.light, p.x, p.y, 0, 118, 118, 0, 0, 0, 0, 0, w.coatT > w.t ? PAL.det : PAL.slash, hid ? .2 : .5, 0); for (const s of w.shades) if (r.vis(s)) r.fx(K.light, s.x, s.y, 0, 74, 74, 0, 0, 0, 0, 0, PAL.slash, .24, 0);
  if (hid) r.fx(K.swirl, p.x, p.y, 0, 60, 60, 0, .3 + .1 * Math.sin(t * 5), 3, 0, 0, PAL.shade, .8, 0);
  for (const z of w.zones) { if (!r.vis(z)) continue; const k = z.t / z.life; if (z.kind === 'venom') r.fx(K.cloud, z.x, z.y, 0, z.r * 1.12, z.r * 1.12, 0, k, z.id * 1.7, 0, 0, PAL.det, .75, 0); else if (z.kind === 'smoke') r.fx(K.cloud, z.x, z.y, 0, z.r * 1.12, z.r * 1.12, 0, k, z.id * 1.7, 0, 0, PAL.smoke, 1, 0); else if (z.kind === 'rain') { r.fx(K.light, z.x, z.y, 0, z.r * 1.2, z.r * 1.2, 0, 0, 0, 0, 0, PAL.det, .6, 0); r.fx(K.ground, z.x, z.y, 0, z.r, z.r, 0, k * .6, z.id, 0, 0, PAL.det, .55, 0); } }
}
// above a foe: the gold sight of Predator's Hour, a green drop that grows with the Poison. Under it: broken armor
export function rueMarks(r, w, t) {
  let n = 0; for (const f of w.foes) {
    if (f.dead || f.held || !r.vis(f)) continue; const hunt = f.huntT > w.t, broke = f.breakT > w.t; if (!hunt && !broke && !(f.psn > 0) || ++n > 260) continue; const top = r.top ? r.top(f) : f.z + f.r * 2.5 + (f.boss ? 30 : 0), q = (f.boss ? 1.5 : 1) * (1 + (LENS.small - 1) * .6);
    if (hunt) r.spr('prey', f.x, f.y + 3, top + 4, 34 * q, t * 1.5, [1, 1, 1], 1, 1, 0, 1); if (f.psn > 0) r.spr('drop', f.x + (broke ? -7 : 0), f.y + 3, top - (hunt ? 16 : 0), (9 + 11 * Math.min(1, f.psn / 25)) * q, 0, [1, 1, 1], 1, 1, 0, 1); if (broke) r.spr('crackmark', f.x + (f.psn > 0 ? 8 : 0), f.y + 3, top - (hunt ? 16 : 0), 18 * q, 0, [1, .75, .7], 1, 1, 0, 1);
  }
}
export function rueFlying(r, w, t) {
  const p = w.p;
  for (const s of w.shots) if (r.vis(s)) { const a = Math.atan2(s.vy, s.vx), c = Math.cos(a), q = Math.sin(a);
    if (s.kind === 'knife') { const L = s.keen ? 70 : 42; r.spr('spark', s.x - c * L * .6, s.y - q * L * .6, 24, L * 1.5, a, s.shade ? [.55, .16, .22] : ROSE, s.keen ? .3 : 0, 1, 0, 1); r.spr('dagger', s.x, s.y, 24, s.keen ? 62 : 46, a, s.shade ? [.75, .3, .36] : [1.1, 1.1, 1.1], 1, 1, s.keen ? .3 : 0, 1); }
    else if (s.kind === 'wheel') { r.shadow(s.x, s.y + 4, 20, .5); r.spr('wheelblade', s.x, s.y, 26, 84, t * 20, [1.15, 1.1, 1.1], 1, 1, 0, 1); }
    else if (s.kind === 'wave') r.fx(K.cut, s.x - c * 26, s.y - q * 26, 22, 44, 44, a, .24, s.id, 1.1, 0, PAL.slash, .9, 1); }
  for (const ab of w.abilities) if (ab.id === 'boomerang' && ab.st.on > 0 && ab.st.at) for (const [x, y, q] of ab.st.at) { r.shadow(x, y + 4, 16, .45); r.spr('wheelblade', x, y, 24, q * 2.5, t * 18, [1.1, 1.05, 1.05], 1, 1, 0, 1); }
  for (const z of w.zones) { if (!r.vis(z)) continue; if (z.kind === 'smoke') r.fx(K.cloud, z.x, z.y + 10, 40, z.r * .95, z.r * .8, 0, z.t / z.life, z.id * 1.7 + 9, 0, 0, PAL.smoke, .5, 0);
    if (z.kind === 'rain') for (let i = 0; i < 12; i++) { const n = Math.floor(z.t * 5 + i * .37), f = (z.t * 5 + i * .37) % 1, h = ((Math.sin((n * 13 + i * 7 + z.id) * 12.9898) * 43758.5) % 1 + 1) % 1, g = ((Math.sin((n * 5 + i * 17 + z.id) * 78.233) * 43758.5) % 1 + 1) % 1, d = Math.sqrt(h) * z.r * .9; r.spr('dagger', z.x + Math.cos(g * TAU) * d, z.y + Math.sin(g * TAU) * d, (1 - f) * 150, 40, Math.PI / 2, [.8, 1.25, .6], 1, 1, 0, 1); } }
}
