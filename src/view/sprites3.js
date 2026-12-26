// Fighters who are drawn rather than modelled: pictures taken of a very detailed model that never appears in the game (tools/sprites/), each with a second picture of which way every
// point faces, so the street can still light it, and a third of what may be recoloured. He is only ever seen from the side, like in a fighting game
const img = async s => { const i = new Image(); i.src = s; await i.decode(); return i; };
// a blow lands at once, so it starts from the wound-up arm; the straight arm is held longest. When each picture ends, as a part of the whole blow
const BLOW = [.05, .09, .14, .34, .46, .58, .68, .80, .90];
// Every ability has a pose of its own, called by the ability's name (tools/sprites/poses.py, MOVES). These use the one big punch for some of their blows as well, so that two in a row are never the same picture
const TURNS = new Set(['beatdown', 'piledriver', 'seeingdouble', 'drumroll', 'punchingbag']), PLAIN = {piledriver: /left|right/, compactcar: /right/, volley: /dive/}, HIGH = new Set(['crater', 'piledriver', 'groundpound', 'earthquake', 'rubble', 'compactcar', 'epicenter', 'dumpster', 'suplex', 'drumroll', 'expresstrain', 'fusebox']);          // HIGH: these come from over his head
// how big each is drawn (k), the colour and strength of the light along their edge, and for the slim two: when each picture of their one attack ends, as a part of the whole. "hes a bit too big still" (Christan,
// 26 December 2026) took Talus from 142 to 114; the other two stand a little under him
export const DRAWN = {talus: {file: 'talus-drawn', rig: 'talus-rig', hand: 'talus-hand', k: 114}, nightveil: {file: 'nightveil-drawn', k: 92, pt: [.62, .42, 1], glow: 1, blow: [.03, .07, .13, .30, .40, .62, .78, .90]}, oathless: {file: 'oathless-drawn', k: 96, pt: [1, .22, .30], glow: .4, blow: [.03, .07, .13, .30, .40, .62, .78, .90]}};
export class Drawn {
  static async load(g, base, id) { const d = new Drawn(), q = DRAWN[id], n = base + (q.hand && /[?&]hand\b/.test(globalThis.location?.search || '') ? q.hand : q.file), [m, a, b, c] = await Promise.all([fetch(n + '.json').then(r => r.json()), img(n + '-a.webp'), img(n + '-b.webp'), img(n + '-c.webp')]); d.m = m; d.tex = [g.texture(9, a), g.texture(10, b), g.texture(11, c)]; d.W = m.w; d.H = m.h; d.k = q.k; d.q = q; return d; }
  // which picture he is in: a blow while one is being thrown, else running, else standing. As in a fighting game there is one side of him, and it is turned over when he looks the other way.
  // Straight up or down keeps the way he was looking, so he does not flicker
  // what he is in the middle of between two blows
  busy(w) { for (const b of w.abilities) if (b.def.id === 'ragdoll' && b.st.on > 0) { this.left = Math.cos(b.st.a) < 0; return 'ragdoll'; } else if (b.def.id === 'headlock' && b.st.arms?.length && !w.p.moving) return 'headlock'; return null; }
  // how soon the next plain punch is due
  due(w) { let d = 9; for (const b of w.abilities) if ((TURNS.has(b.id) || PLAIN[b.id]) && !b.idle && b.cd > 0 && b.cd < d) d = b.cd; return d; }
  wear(g) { this.tex.forEach((t, i) => g.use(9 + i, t)); }
  pick(w, t) {
    const p = w.p, C = this.m.clips, a = p.anim, blow = a && !p.dead && w.t - a.t < a.dur, c = Math.cos(blow && a.ang !== undefined ? a.ang : p.face); if (Math.abs(c) > (this.left === undefined ? 0 : .2)) this.left = c < 0;
    if (blow && a !== this.last) { this.last = a; this.turn = !this.turn; } let sx1 = 1, sy1 = 1, name = blow ? a.name === 'land' ? 'land' : a.src : this.busy(w); const P = this.m.poses, own = P?.[name] !== undefined && !(blow && (PLAIN[name]?.test(a.name) || TURNS.has(name) && this.turn && a.name !== 'hammer'));
    // timed as by hand (?hand, on trial): he winds up just before the blow is due, one smear, then the hit is held, and only then does he let go
    if (C.punch.hand && !own) { const u = blow ? w.t - a.t : -1, due = blow || name ? 9 : this.due(w); if (blow || due < .13) { const T = [.034, .068, Math.max(.19, .46 * (a?.dur || 0)), Math.max(.25, .62 * (a?.dur || 0)), .82 * (a?.dur || 0)], i = !blow ? due > .06 ? 0 : 1 : 1 + (T.findIndex(e => u < e) + 6) % 6, e = u > .068 ? Math.exp(-(u - .068) * 26) : 0; return this.at('punch', i, this.left, 1 + .09 * e, 1 - .06 * e); } }
    let clip = 'idle', i; if (own) { const k = blow ? (w.t - a.t) / a.dur : 1, u = blow ? w.t - a.t : 9; clip = 'move'; i = P[name]; if (k < .10 && HIGH.has(name)) i = P.over; else { const e = Math.exp(-Math.max(0, u - .1 * (HIGH.has(name) ? a?.dur || 0 : 0)) * 17); sx1 = 1 + .13 * e; sy1 = 1 - .09 * e; if (u > .12) sy1 += .008 * Math.sin(t * 38) * Math.max(0, 1 - k); } }          // it lands a little too far, and gives
    else if (blow) { const k = (w.t - a.t) / a.dur; clip = 'punch'; const own = this.q.blow, B = own || BLOW; i = B.findIndex(e => k < e); i = i < 0 ? C.punch.n - 1 : own ? i : i + 2; }
    else if (p.moving) { clip = 'run'; i = Math.floor((p.walked || 0) / (this.k * .0986)) % C.run.n; } else i = Math.floor(t * 9) % C.idle.n;
    return this.at(clip, i, this.left, sx1, sy1);
  }
  // where a picture is on the sheet, how big, and where in it he stands
  at(clip, i, flip, sx1 = 1, sy1 = 1) {
    const q = this.m.f[this.m.clips[clip].at + i], k0 = this.k / this.m.ppm, k = k0 * sx1, kh = k0 * sy1, [sx, sy, sw, sh, ox, oy] = q;
    let x0 = -ox * k, x1 = (sw - ox) * k, u0 = sx / this.W, u1 = (sx + sw) / this.W; if (flip) { [x0, x1] = [-x1, -x0]; [u0, u1] = [u1, u0]; } return {box: [x0, (oy - sh) * kh, x1, oy * kh], uv: [u0, sy / this.H, u1, (sy + sh) / this.H], flip, clip, i};
  }
}
