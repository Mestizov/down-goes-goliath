// Fighters who are drawn rather than modelled: pictures taken of a very detailed model that never appears in the game (tools/sprites/), each with a second picture of which way every
// point faces, so the street can still light it, and a third of what may be recoloured. He is only ever seen from the side, like in a fighting game
const img = async s => { const i = new Image(); i.src = s; await i.decode(); return i; };
// how long the wind-up and the smear are still seen once a blow has landed, and how long before it he starts to gather himself, in seconds
const WIND = .034, SMEAR = .068, LEAD = .09;
// Every ability has three drawings of its own, called by the ability's name: wind-up, smear, hit (tools/sprites/handmoves.py). These use the one big punch for some of their blows as well, so that two in a row are never the same picture
const TURNS = new Set(['beatdown', 'piledriver', 'seeingdouble', 'drumroll', 'punchingbag']), PLAIN = {piledriver: /left|right/, compactcar: /right/, volley: /dive/};
// how big each is drawn (k), the colour and strength of the light along their edge, and for the slim two: when each picture of their one attack ends, as a part of the whole. "hes a bit too big still" (Christan,
// 26 December 2026) took Talus from 142 to 114; the other two stand a little under him
export const DRAWN = {talus: {file: 'talus-hand', k: 114}, nightveil: {file: 'nightveil-drawn', k: 92, pt: [.62, .42, 1], glow: 1, blow: [.03, .07, .13, .30, .40, .62, .78, .90]}, oathless: {file: 'oathless-drawn', k: 96, pt: [1, .22, .30], glow: .4, blow: [.03, .07, .13, .30, .40, .62, .78, .90]}};
export class Drawn {
  static async load(g, base, id) { const d = new Drawn(), q = DRAWN[id], n = base + q.file, [m, a, b, c] = await Promise.all([fetch(n + '.json').then(r => r.json()), img(n + '-a.webp'), img(n + '-b.webp'), img(n + '-c.webp')]); if (Math.max(m.w, m.h) > g.gl.getParameter(g.gl.MAX_TEXTURE_SIZE)) throw new Error('the pictures are too big for this device'); d.m = m; d.tex = [g.texture(9, a), g.texture(10, b), g.texture(11, c)]; d.W = m.w; d.H = m.h; d.k = q.k; d.q = q; return d; }
  // which picture he is in: a blow while one is being thrown, else running, else standing. As in a fighting game there is one side of him, and it is turned over when he looks the other way.
  // Straight up or down keeps the way he was looking, so he does not flicker
  // what he is in the middle of between two blows
  busy(w) { for (const b of w.abilities) if (b.def.id === 'ragdoll' && b.st.on > 0) { this.left = Math.cos(b.st.a) < 0; return 'ragdoll'; } else if (b.def.id === 'headlock' && b.st.arms?.length && !w.p.moving) return 'headlock'; return null; }
  wear(g) { this.tex.forEach((t, i) => g.use(9 + i, t)); }
  pick(w, t) {          // a very short blow is still seen for a quarter of a second, or its hit would be gone before it could be read
    const p = w.p, C = this.m.clips, a = p.anim, dur = a && C.move ? Math.max(a.dur, .26) : a?.dur, blow = a && !p.dead && w.t - a.t < dur, c = Math.cos(blow && a.ang !== undefined ? a.ang : p.face); if (Math.abs(c) > (this.left === undefined ? 0 : .2)) this.left = c < 0;
    if (blow && a !== this.last) { this.last = a; this.turn = !this.turn; } const u = blow ? w.t - a.t : 0, P = this.m.poses;
    if (C.move) {          // Talus: his attacks are timed as if animated by hand
      const name = blow ? a.name === 'land' ? 'land' : a.src : this.busy(w), own = P[name] !== undefined && !(blow && (PLAIN[name]?.test(a.name) || TURNS.has(name) && this.turn && a.name !== 'hammer'));
      if (blow) { this.led = undefined; this.ended = w.t; return this.blow(own ? P[name] * 3 : -1, u, dur); } if (own) return this.at('move', P[name] * 3 + 2, this.left, 1, 1 + .008 * Math.sin(t * 9));
      const n = this.due(w); if (n) return n[1] ? this.at('punch', 1, this.left) : this.at('move', P[n[0]] * 3, this.left);
    } else if (blow) { const i = this.q.blow.findIndex(e => u / a.dur < e); return this.at('punch', i < 0 ? C.punch.n - 1 : i, this.left); }
    return p.moving ? this.at('run', Math.floor((p.walked || 0) / (this.k * .0986)) % C.run.n, this.left) : this.at('idle', Math.floor(t * 9) % C.idle.n, this.left);
  }
  // one blow, from few drawings: a last glimpse of the wind-up, one smear, then the hit, which lands a little too far, gives, and is held; only then does he let go.
  // i: the first of the attack's three drawings, -1 for the plain punch, which has seven of its own
  blow(i, u, dur) {
    const e = u > SMEAR ? Math.exp(-(u - SMEAR) * 26) : 0, sx = 1 + .09 * e, sy = 1 - .06 * e, k = u / dur, held = Math.max(.16, .66 * dur);
    if (i >= 0) return u < WIND ? this.at('move', i, this.left) : u < SMEAR ? this.at('move', i + 1, this.left) : u < held ? this.at('move', i + 2, this.left, sx, sy) : this.at('punch', 6, this.left);
    return this.at('punch', u < WIND ? 1 : u < SMEAR ? 2 : k < .46 || u < .19 ? 3 : k < .62 ? 4 : k < .82 ? 5 : 6, this.left, sx, sy);
  }
  // he starts to wind up just before a blow is due, so that it still lands at the very moment the game says. Which attack, and whether it is the plain punch's turn. Not on the heels of the last one: late in a run he would never do anything else
  due(w) {
    const t = w.t; if (this.led !== undefined) { if (t - this.led < LEAD + .03) return this.next; if (t - this.led < .5) return null; } if (w.p.dead || t - (this.ended ?? -9) < .35) return null; let d = LEAD, n = null; for (const b of w.abilities) if (this.m.poses[b.id] !== undefined && !b.silent && !b.idle && !(b.st.on > 0) && b.cd > 0 && b.cd < d) { d = b.cd; n = b.id; }
    if (n) { this.led = t; this.next = [n, TURNS.has(n) && !this.turn]; return this.next; } return null;
  }
  // where a picture is on the sheet, how big, and where in it he stands
  at(clip, i, flip, sx1 = 1, sy1 = 1) {
    const q = this.m.f[this.m.clips[clip].at + i], k0 = this.k / this.m.ppm / (q[6] || 1),          // q[6]: a drawing kept smaller than the rest
      k = k0 * sx1, kh = k0 * sy1, [sx, sy, sw, sh, ox, oy] = q;
    let x0 = -ox * k, x1 = (sw - ox) * k, u0 = sx / this.W, u1 = (sx + sw) / this.W; if (flip) { [x0, x1] = [-x1, -x0]; [u0, u1] = [u1, u0]; } return {box: [x0, (oy - sh) * kh, x1, oy * kh], uv: [u0, sy / this.H, u1, (sy + sh) / this.H], flip, clip, i};
  }
}
