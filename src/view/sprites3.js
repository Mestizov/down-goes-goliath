// Fighters who are drawn rather than modelled: pictures taken of a very detailed model that never appears in the game (tools/sprites/), each with a second picture of which way every
// point faces, so the street can still light it, and a third of what may be recoloured. He is only ever seen from the side, like in a fighting game
const img = async s => { const i = new Image(); i.src = s; await i.decode(); return i; };
// a blow lands at once, so it starts from the wound-up arm; the straight arm is held longest. When each picture ends, as a part of the whole blow
const BLOW = [.05, .09, .14, .34, .46, .58, .68, .80, .90];
export const DRAWN = {talus: 'talus-drawn'};
export class Drawn {
  static async load(g, base, id) { const d = new Drawn(), n = base + DRAWN[id], [m, a, b, c] = await Promise.all([fetch(n + '.json').then(r => r.json()), img(n + '-a.webp'), img(n + '-b.webp'), img(n + '-c.webp')]); d.m = m; d.tex = [g.texture(9, a), g.texture(10, b), g.texture(11, c)]; d.W = m.w; d.H = m.h; d.k = 142; return d; }
  // which picture he is in: a blow while one is being thrown, else running, else standing. As in a fighting game there is one side of him, and it is turned over when he looks the other way.
  // Straight up or down keeps the way he was looking, so he does not flicker
  pick(w, t) {
    const p = w.p, C = this.m.clips, a = p.anim, blow = a && !p.dead && w.t - a.t < a.dur, c = Math.cos(blow && a.ang !== undefined ? a.ang : p.face); if (Math.abs(c) > (this.left === undefined ? 0 : .2)) this.left = c < 0;
    let clip = 'idle', i; if (blow) { const k = (w.t - a.t) / a.dur; clip = 'punch'; i = BLOW.findIndex(e => k < e); i = i < 0 ? C.punch.n - 1 : i + 2; }
    else if (p.moving) { clip = 'run'; i = Math.floor((p.walked || 0) / 14) % C.run.n; } else i = Math.floor(t * 9) % C.idle.n;
    const flip = this.left, q = this.m.f[C[clip].at + i], k = this.k / this.m.ppm, [sx, sy, sw, sh, ox, oy] = q;          // where it is on the sheet, how big, and where in it he stands
    let x0 = -ox * k, x1 = (sw - ox) * k, u0 = sx / this.W, u1 = (sx + sw) / this.W; if (flip) { [x0, x1] = [-x1, -x0]; [u0, u1] = [u1, u0]; } return {box: [x0, (oy - sh) * k, x1, oy * k], uv: [u0, sy / this.H, u1, (sy + sh) / this.H], flip, clip, i};
  }
}
