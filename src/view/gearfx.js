import {RARITY} from '../data/gear.js';
// How gear looks in the fight: the three things that lie on the ground, and what each named piece shows when it does its work.
// Each of the twelve has its own small drawing, made from what the piece is, and no ability of any fighter uses it. They stay small: the abilities are the show.
const TAU = Math.PI * 2, R = Math.random, rr = (a, b) => a + R() * (b - a), INK = '#14121c';
export const TINT = RARITY.map(r => [1, 3, 5].map(i => parseInt(r.color.slice(i, i + 2), 16) / 255)), LIES = {chest: 'gearcoat', amulet: 'gearamulet', ring: 'gearring'};
// drawn in greys, so that a tint gives them the colour of their tier
export function gearCells(cell, poly, disc, g) {
  const line = (w, c, pts) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.lineWidth = w; g.strokeStyle = c; g.stroke(); }, hoop = (r, w, c, oy = 0) => { g.beginPath(); g.arc(0, oy, r, 0, 7); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  cell('gearcoat', 68, 64, () => { poly([[-13, -26], [0, -17], [13, -26], [29, -14], [25, 4], [16, 2], [17, 26], [-17, 26], [-16, 2], [-25, 4], [-29, -14]], '#ffffff', 6); poly([[0, -17], [13, -26], [29, -14], [25, 4], [16, 2], [17, 26], [2, 26]], '#a9a9b4'); line(3, INK, [[0, -17], [1, 26]]); });
  cell('gearamulet', 52, 66, () => { line(7, INK, [[-17, -28], [-10, -8], [0, 2], [10, -8], [17, -28]]); line(3, '#ffffff', [[-17, -28], [-10, -8], [0, 2], [10, -8], [17, -28]]); poly([[0, -2], [14, 11], [0, 28], [-14, 11]], '#ffffff', 6); poly([[0, -2], [14, 11], [0, 28]], '#a9a9b4'); });
  cell('gearring', 54, 62, () => { hoop(16, 14, INK, 11); hoop(16, 7.5, '#ffffff', 11); poly([[-9, -26], [9, -26], [14, -15], [0, -1], [-14, -15]], '#ffffff', 6); poly([[0, -26], [9, -26], [14, -15], [0, -1]], '#a9a9b4'); });
  cell('gearbeam', 30, 150, () => { const l = g.createLinearGradient(0, 75, 0, -75); l.addColorStop(0, '#ffffff00'); l.addColorStop(.16, '#ffffffe0'); l.addColorStop(1, '#ffffff00'); g.fillStyle = l; g.beginPath(); g.moveTo(-12, 74); g.lineTo(-4, -74); g.lineTo(4, -74); g.lineTo(12, 74); g.fill(); });
  cell('raindrop', 18, 26, () => { poly([[0, -11], [6, 1], [5, 8], [0, 11], [-5, 8], [-6, 1]], '#8fc4e8', 3); poly([[0, -11], [-6, 1], [-5, 8], [-1, 5]], '#e4f5ff'); });
  cell('rivet', 24, 24, () => { disc(9, '#b9b2aa', 4); disc(4, '#f4efe6', 0, -2, -3); });
  cell('stitch', 26, 26, () => { for (const [w, c] of [[8, INK], [3.6, '#f2e6cf']]) { line(w, c, [[-8, -8], [8, 8]]); line(w, c, [[8, -8], [-8, 8]]); } });
  cell('porthole', 76, 76, () => { hoop(28, 15, INK); hoop(28, 9, '#c69a5b'); g.fillStyle = '#9fd0d055'; g.beginPath(); g.arc(0, 0, 23, 0, 7); g.fill(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; disc(2.6, '#ffeac2', 2, Math.cos(a) * 28, Math.sin(a) * 28); } line(4, '#ffffffc0', [[-13, 5], [2, -14]]); });
  cell('token', 26, 26, () => { disc(10, '#d8a83e', 4); disc(6.5, '#ffe9a6'); g.fillStyle = '#8b6318'; g.fillRect(-1.6, -5, 3.2, 10); });
  cell('razor', 60, 26, () => { poly([[-26, -7], [22, -9], [27, -2], [18, 7], [-26, 7]], '#dfe5ea', 4); poly([[-26, 1], [24, 1], [18, 7], [-26, 7]], '#8d98a3'); g.fillStyle = INK; g.fillRect(-15, -3, 26, 3.6); });
  cell('fogbell', 56, 62, () => { disc(5, '#8d7340', 4, 0, 23); poly([[-7, -25], [7, -25], [13, -10], [16, 10], [23, 19], [-23, 19], [-16, 10], [-13, -10]], '#c9a75a', 6); poly([[0, -25], [7, -25], [13, -10], [16, 10], [23, 19], [6, 19]], '#83682f'); });
  cell('fogring', 96, 40, () => { g.scale(1, .4); for (const [r, a] of [[43, '40'], [40, '90'], [36, '50']]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.lineWidth = 6; g.strokeStyle = '#dfe9e6' + a; g.stroke(); } });
  cell('wire', 54, 24, () => { const p = [[-24, 0], [-16, -7], [-10, 6], [-3, -7], [3, 6], [10, -7], [16, 6], [24, 0]]; line(8, '#7a3a10b0', p); line(3.4, '#ffe3a6', p); });
  cell('watch', 72, 72, () => { hoop(31, 9, INK); disc(31, '#efe6d24d'); hoop(31, 4, '#efe6d2'); hoop(26, 2.4, '#7b2230'); line(5, INK, [[0, 0], [0, -20]]); line(5, INK, [[0, 0], [14, 8]]); disc(3.5, '#7b2230'); });
  cell('passed', 60, 44, () => { for (const [w, c] of [[8, INK], [4, '#e8b54a']]) { g.lineWidth = w; g.strokeStyle = c; g.strokeRect(-23, -15, 46, 30); } line(8, INK, [[-11, 1], [-2, 8], [13, -8]]); line(4, '#e8b54a', [[-11, 1], [-2, 8], [13, -8]]); });
}
export function drawGear(r, it, t, high) {
  const c = TINT[it.gear.rar], s = 50 * high, b = Math.sin(it.t * 2.6) * 3, a = .5 + .13 * Math.sin(t * 4), k = 1 + it.gear.rar * .13;
  r.shadow(it.x, it.y + 4, s * .4, .8); r.spr('gearbeam', it.x, it.y - 1, 70 * high * k, 30 * high, 0, c.map(v => v * a), 0, 1, 0, 1); r.spr(LIES[it.gear.slot], it.x, it.y, 20 + b, s, 0, c, 1, 1, 0, 1);
}
export function gearEvent(F, e, w) {
  const S = F.sound, p = w.p, up = (spr, o) => F.p(spr, e.x, e.y, {z: 185, vz: 46, drag: 2, life: .75, size: 36, ...o}), out = (spr, n, v, o, x = e.x, y = e.y) => { const a0 = R() * TAU; for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU; F.p(spr, x, y, {z: 28, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8, rot: a, life: .5, size: 14, ...o}); } };
  switch (e.what) {
    case 'rainslick': out('raindrop', 9, 120, {vz: 210, g: 900, rot: 0, size: 19, life: .7, z: 90}); return;
    case 'rivetrow': out('rivet', 14, e.r / .3, {life: .32, size: 24, vr: 9, end: .8, z: 50}); S.push(['rivets', 1]); return;
    case 'stitchwork': for (let i = 0; i < 4; i++) F.after(i * .22, () => F.p('stitch', p.x + rr(-34, 34), p.y, {z: rr(50, 140), vz: 30, life: .7, size: 27, rot: rr(-.4, .4)})); return;
    case 'caisson': F.p('porthole', e.x, e.y + 2, {z: 75, life: .55, size: 130, end: 1.2, a: .9}); S.push(['caisson', 1]); return;
    case 'lostfare': out('token', 3, 60, {vz: 260, g: 950, vr: 8, life: .8, size: 25, rest: .4}); S.push(['fare', 1]); return;
    case 'razorsshare': F.p('razor', e.x - 26, e.y, {z: e.r * 1.4, vx: 330, drag: 5, life: .3, rot: -.35, size: 64, end: .7}); return;
    case 'fogbell': up('fogbell', {size: 74, z: 190, vz: 0, vr: 2.2, rot: -.6, life: 1}); for (let i = 0; i < 3; i++) F.after(i * .2, () => F.p('fogring', p.x, p.y, {z: 3, life: .62, size: e.r * .45, end: 4.4, a: .8})); S.push(['bell', 1]); return;
    case 'filament': { const dx = e.x2 - e.x, dy = e.y2 - e.y, l = Math.hypot(dx, dy) || 1, n = Math.max(1, Math.round(l / 60)); for (let i = 0; i < n; i++) { const q = (i + .5) / n; F.p('wire', e.x + dx * q, e.y + dy * q, {z: 34, rot: Math.atan2(dy, dx), size: l / n * 1.3, life: .26 + .05 * i, end: .85, k: i % 2 ? -1 : 1}); } S.push(['wire', .8]); return; }
    case 'stamp': up('passed', {size: 56, end: 1, life: .6, vz: 0, rot: -.14}); S.push(['stamp', 1]); return;
    case 'somewhere': F.p('watch', e.x, e.y, {z: 26, life: .34, size: 34, end: e.r * 2 / 34, vr: 5, a: .72}); S.push(['late', 1]); return;
  }
}
