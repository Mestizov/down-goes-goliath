import {SHAPE as K, PAL} from './gl.js';
import {ROOM} from '../data/forest.js';
import {LENS} from './stage.js';
// The rooms of the full run (src/sim/rooms.js), in both views: walls of broken street, the door, and what there is to do. `r` is whichever view is drawing (stage.js)
const WHITE = [1, 1, 1], GAP = 74, RING = 165;
const seen = (r, x, y) => r.vis({x, y});
export function roomFloor(r, w, t) {
  const q = w.here, d = q.door;
  if (q.goal === 'hold') for (const s of q.spots) if (seen(r, s.x, s.y)) r.fx(K.tellRound, s.x, s.y, 0, RING, RING, 0, 0, 0, s.done ? 1 : s.t / q.secs, 0, s.done ? PAL.mint || PAL.tremor : PAL.tremor, s.done ? .3 : .9, 0);
  if (q.goal === 'locks') for (const f of q.locks) if (!f.dead && r.vis(f)) r.fx(K.tellRound, f.x, f.y, 0, 74, 74, 0, 0, 0, f.hp / f.maxHp, 0, PAL.danger, .8, 0);
  if (q.open) { const k = .55 + .2 * Math.sin(t * 5); for (let i = 0; i < 2; i++) r.fx(K.light, d.x + d.dx * i * 90, d.y + d.dy * i * 90, 0, 190, 190, 0, 0, 0, 0, 0, PAL.tremor, k, 0); }
}
export function roomThings(r, w, t) {
  const q = w.here, d = q.door, c = q.came, wall = (x, y, k) => { if (seen(r, x, y)) r.rise('pillar', x, y, 104 + 22 * Math.abs(Math.sin(k * 12.9 + q.i)), 1); };
  const gap = (x, y) => d && q.open && Math.abs((d.dx ? y - d.y : x - d.x)) < ROOM.door && Math.abs(d.dx ? x - d.x : y - d.y) < 80, m = ROOM.wall / 2;
  for (let x = q.x0 - m, i = 0; x <= q.x1 + m; x += GAP, i++) { if (!gap(x, q.y0 - m)) wall(x, q.y0 - m, i); if (!gap(x, q.y1 + m)) wall(x, q.y1 + m, i + 90); }
  for (let y = q.y0 - m + GAP, i = 0; y < q.y1 + m - 20; y += GAP, i++) { if (!gap(q.x0 - m, y)) wall(q.x0 - m, y, i + 40); if (!gap(q.x1 + m, y)) wall(q.x1 + m, y, i + 140); }
  if (q.goal === 'keys') for (const s of q.spots) if (!s.done && r.vis(s)) { const b = 16 + 6 * Math.sin(t * 4 + s.x), z = 44 * LENS.small; r.shadow(s.x, s.y + 4, z * .4, .7); r.fx(K.light, s.x, s.y, 0, 95, 95, 0, 0, 0, 0, 0, PAL.tremor, .6, 0); r.spr('key', s.x, s.y, b + 12, z, Math.sin(t * 2 + s.y) * .25, WHITE, 1, 1, 0, 1); }
  for (const f of q.locks) if (!f.dead && r.vis(f)) { const e = f.flash > 0 ? Math.sin(t * 90) * 4 : 0; r.rise('pillar', f.x + e, f.y, 150, f.flash > 0 ? 1.08 : 1); r.fx(K.light, f.x, f.y, 60, 80, 80, 0, 0, 0, 0, 0, PAL.danger, .55, 1); }
}
// the arrow at the edge of the picture: gold to the open door, white to what the room asks for
export const roomArrow = (r, w) => { const g = w.goalAt(); if (g) r.arrow(g, w.here.open ? [1.6, 1.3, .4] : [1.3, 1.3, 1.3]); };
