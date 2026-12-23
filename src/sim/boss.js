import {FOES} from '../data/foes.js';
// Goliath: the only thing in the run that attacks from a distance. Everything it does is drawn on the ground first, for long enough
// that a player at normal speed who sees it has a good third of a second to spare on the way out.
const TAU = Math.PI * 2;
export const GIANT = {every: [3.6, 3.0, 2.5], ring: 24, clap: 32, line: 28, far: 460};
export function installBoss(W) {
  const P = W.prototype;
  P.startFinale = function () {
    this.finale = true; this.events = []; for (const f of this.foes) if (!f.boss || f.type !== 'goliath') { if (f.chest) { const a = Math.atan2(f.y - this.p.y, f.x - this.p.x); this.items.push({kind: f.augment ? 'augment' : 'chest', x: this.p.x + Math.cos(a) * 240, y: this.p.y + Math.sin(a) * 240, odds: f.chest, t: 0}); } /* what it carried is still his */ f.dead = true; if (f.pile) { f.pile.m.splice(f.pile.m.indexOf(f), 1); f.pile = null; } }
    this.foes = this.foes.filter(f => !f.dead); this.hazards = []; for (const g of this.gems) g.pull = g.pull || 300;
    this.giant = this.spawn('goliath', this.p.x, this.p.y - this.vh * .5 - 60, {}); this.giant.stage = 0; this.giant.gate = this.giant.maxHp * 2 / 3; this.giantK = 3; this.giantN = 0; this.finaleAt = this.t; if (this.view) this.fx.push({k: 'finale'});
  };
  P.hazards = null;
  P.stepBoss = function (dt) {
    const p = this.p, b = this.giant, hard = this.hard ? 1.5 : 1; if (!this.hazards) return;
    if (!(this.frozen > 0)) { let n = 0; for (const h of this.hazards) {
      h.t += dt;
      if (h.kind === 'ring') { if (h.t < .6) { this.hazards[n++] = h; continue; } if (!h.go) { h.go = true; if (this.view) this.fx.push({k: 'giantslam', x: h.x, y: h.y}); } const was = h.r; h.r += h.v * dt; const d = Math.hypot(p.x - h.x, p.y - h.y); if (!h.hit && h.r < 860 && d > was - 14 && d < h.r + 14) { let a = Math.atan2(p.y - h.y, p.x - h.x) - h.a; a = ((a % TAU) + TAU) % TAU; const seg = TAU / h.gaps, open = a % seg < h.open; const g = p.guards; if (!open && (this.hurt(h.dmg * hard, b) || p.guards < g)) h.hit = true; } if (h.r > 900) continue; }
      else if (h.t >= h.dur) { let on = false; if (h.kind === 'circle') on = Math.hypot(p.x - h.x, p.y - h.y) < h.r + 6; else { const c = Math.cos(h.a), s = Math.sin(h.a), dx = p.x - h.x, dy = p.y - h.y, u = dx * c + dy * s; on = u > 0 && u < h.len && Math.abs(-dx * s + dy * c) < h.w / 2 + 6; } if (on) this.hurt(h.dmg * hard, b); if (this.view) this.fx.push({k: 'hazard', h}); continue; }
      this.hazards[n++] = h;
    } this.hazards.length = n; }
    if (!b) return;
    if (b.dead) { if (!this.over) { this.giant = null; this.over = {won: true}; if (this.view) this.fx.push({k: 'won', x: b.x, y: b.y}); } return; }
    if (b.shellT > 0) b.shellT -= dt; const stage = b.gate > 0 && b.hp <= b.gate * 1.0001 ? b.stage + 1 : b.stage; b.art = ['goliath_a', 'goliath_b', 'goliath_c'][stage];
    if (stage > b.stage) { b.stage = stage; b.gate = stage === 1 ? b.maxHp / 3 : 0; if (this.view) this.fx.push({k: 'giantcrack', x: b.x, y: b.y, stage}); this.runEvent({kind: 'wall', foe: 'thorn', n: 100, lasts: 24}); this.items.push({kind: 'bread', x: b.x, y: b.y + 120, t: 0}); }
    // too big to grab, but it does get caught up in a Pile beside it, and then what hits the Pile hits Goliath
    if (!b.pile && this.piles.length && (b.pileK = (b.pileK || 0) - dt) <= 0) { b.pileK = .25; const c = this.piles.find(c => c.m.some(f => !f.dead && Math.hypot(f.x - b.x, f.y - b.y) < 330)); if (c) { c.m.push(b); b.pile = c; } }
    if (this.frozen > 0) return;
    if (b.jump) { const j = b.jump; j.t += dt; const u = Math.min(1, j.t / j.dur); b.x = j.x0 + (j.x1 - j.x0) * u; b.y = j.y0 + (j.y1 - j.y0) * u; b.z = Math.sin(u * Math.PI) * 240; if (u >= 1) { b.z = 0; b.jump = null; if (this.view) this.fx.push({k: 'giantslam', x: b.x, y: b.y}); } return; }
    this.giantK -= dt; if (this.giantK > 0) return; this.giantK = GIANT.every[stage] * (this.t - this.finaleAt > 120 ? .6 : 1); 
    if (Math.hypot(p.x - b.x, p.y - b.y) > GIANT.far) { const x = p.x + p.vx * .5, y = p.y + p.vy * .5; b.jump = {t: 0, dur: 1.57, x0: b.x, y0: b.y, x1: x, y1: y}; this.hazards.push({kind: 'circle', x, y, r: 135, t: 0, dur: 1.57, dmg: GIANT.clap}); return; }          // walk away from it and it comes to you
    const k = this.giantN++ % 3;
    if (k === 0) for (let i = 0; i <= (stage > 1 ? 1 : 0); i++) this.later(i * .7, () => { if (b.dead) return; this.hazards.push({kind: 'ring', x: b.x, y: b.y, r: 95, v: 235, t: 0, a: this.rnd() * TAU, gaps: 4, open: 1.0 - .12 * stage, dmg: GIANT.ring}); });          // it stands still for .6 s first, so the gaps can be read
    else if (k === 1) for (let i = 0; i < 3 + stage; i++) this.later(i * .53, () => { if (b.dead) return; const lead = .69 * (i % 2); this.hazards.push({kind: 'circle', x: p.x + p.vx * lead, y: p.y + p.vy * lead, r: 92, t: 0, dur: 1.32, dmg: GIANT.clap}); });
    else { const a0 = Math.atan2(p.y - b.y, p.x - b.x), m = 5 + stage * 2; for (let i = 0; i < m; i++) this.hazards.push({kind: 'line', x: b.x, y: b.y, a: a0 + i / m * TAU, len: 900, w: 62, t: 0, dur: 1.25, dmg: GIANT.line}); }
  };
}
