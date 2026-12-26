// Fighters who are drawn rather than modelled: pictures taken of a very detailed model that never appears in the game (tools/sprites/), each with a second picture of which way every
// point faces, so the street can still light it, and a third of what may be recoloured. Five sides are kept; the other three are the same pictures the other way round
const img = async s => { const i = new Image(); i.src = s; await i.decode(); return i; }, TAU = Math.PI * 2;
export const DRAWN = {talus: 'talus-drawn'};
export class Drawn {
  static async load(g, base, id) { const d = new Drawn(), n = base + DRAWN[id], [m, a, b, c] = await Promise.all([fetch(n + '.json').then(r => r.json()), img(n + '-a.webp'), img(n + '-b.webp'), img(n + '-c.webp')]); d.m = m; d.tex = [g.texture(9, a), g.texture(10, b), g.texture(11, c)]; d.W = m.w; d.H = m.h; d.k = 142; return d; }
  // which picture he is in: a blow while one is being thrown, else running, else standing. The side he shows only changes once he has turned well past it, so he does not flicker between two
  pick(w, t) {
    const p = w.p, C = this.m.clips, a = p.anim, blow = a && !p.dead && w.t - a.t < a.dur, face = blow && a.ang !== undefined ? a.ang : p.face; let d = ((Math.PI / 2 - face) / (TAU / 8) % 8 + 8) % 8; const off = Math.abs(((d - (this.side ?? -9)) % 8 + 12) % 8 - 4); if (this.side === undefined || off > .68 || blow && a !== this.last) this.side = Math.round(d) % 8;
    let clip = 'idle', i; if (blow) { this.last = a; const N = C.punch.n, k = Math.max(0, Math.min(.999, (w.t - a.t) / a.dur)); clip = 'punch'; i = Math.floor((k < .12 ? k / .12 * 2 : 2 + (k - .12) / .88 * (N - 2))); i = Math.min(N - 1, i); }
    else if (p.moving) { clip = 'run'; i = Math.floor((p.walked || 0) / 27) % C.run.n; } else i = Math.floor(t * 7) % C.idle.n;
    const s = this.side, flip = s > 4, q = this.m.f[C[clip].at + i * 5 + (flip ? 8 - s : s)], k = this.k / this.m.ppm, [sx, sy, sw, sh, ox, oy] = q;          // where it is on the sheet, how big, and where in it he stands
    let x0 = -ox * k, x1 = (sw - ox) * k, u0 = sx / this.W, u1 = (sx + sw) / this.W; if (flip) { [x0, x1] = [-x1, -x0]; [u0, u1] = [u1, u0]; } return {box: [x0, (oy - sh) * k, x1, oy * k], uv: [u0, sy / this.H, u1, (sy + sh) / this.H], flip, clip, i};
  }
}
