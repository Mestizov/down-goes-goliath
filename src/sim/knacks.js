import {KNACK} from '../data/knacks.js';
import {ATTR} from '../data/ways.js';
import {AUGMENTS} from '../data/augments.js';
const MADE = new Set(AUGMENTS.map(a => a.own).filter(Boolean));          // the abilities with Boons of their own
// What the knacks he has do. this.knack holds {id: its number}. What they add to an attack is not added again to what the attack sets off.
const PAYS = {crack: 'weakspots', charge: 'kindling', burn: 'kindling', launch: 'hardstreet', tremor: 'foundations', pile: 'packedin', mark: 'coldcase', detonate: 'loudgoodbye'}, TAG = {brass: 'melee', goodarm: 'proj', shoulders: 'cleave', roughedges: 'phys', wiring: 'shock'}, TYPE = {blade: 'steadyhand', trap: 'homework', cover: 'sharpcorners'};
export function installKnacks(W) {
  const P = W.prototype;
  P.takeKnack = function (id, tier) { this.knack[id] = KNACK[id].v[tier]; this.tiers[id] = tier; if (id === 'goodeye') this.rerolls += this.knack[id]; if (KNACK[id].cost) this.pay(KNACK[id].cost); this.recount(); };
  P.suits = function (k) { return !this.knack[k.id] && !this.banned.has(k.id) && !this.out?.has(k.id) && (!k.needs || this.oath /* oathSuits asks */ || k.needs.some(id => this.mine(id))) && (!k.owned || this.H.augments.some(a => a.own && !this.aug[a.id] && !this.barred(a.id) && this.mine(a.own))) && !(k.until && this.t > k.until) && (!k.tag || this.tset.has('ab:' + k.tag)) && (!k.key || this.keys.has(k.key)) && (!this.oath || this.oathSuits(k)) && (!k.ease || this.have[k.ease] > 0) && (!k.turn || this.have[k.turn[0]] > 0 && this.keys.has(ATTR[k.turn[1]].key)) && (!k.climbs || this.abilities.length < 6 || this.abilities.some(a => !a.silent && a.rank < 5)) && (!k.type || this.abilities.some(a => a.def.type === k.type)) && this.abilities.length >= (k.many || 0) && (!k.lure || this.has('decoy') || this.has('vanish') || this.has('neitherherenorthere') || this.aug.takemyplace) && (k.id !== 'trademark' || this.abilities.some(a => MADE.has(a.id))) && !(k.id === 'packedin' && this.aug.rollingstone) && !(k.id === 'coldcase' && this.aug.countdown && this.aug.massgrave); };
  // damage for all his abilities, in recount(), and for one of them
  P.knackDmg = function () { const N = this.knack, live = this.abilities.filter(a => !a.silent), homes = {}; for (const a of live) homes[a.def.home] = (homes[a.def.home] || 0) + 1; return 1 + ((N.jack || 0) * this.keys.size + (N.onetrack || 0) * Math.max(0, ...Object.values(homes)) + (N.trophies || 0) * (this.trophies || 0)) / 100; };
  P.highest = function () { let b = null; for (const a of this.abilities) if (!a.silent && (!b || a.rank > b.rank)) b = a; return b; };
  P.lowest = function () { let b = null; for (const a of this.abilities) if (!a.silent && !a.ult && (!b || a.rank < b.rank)) b = a; return b; };
  P.knackHit = function (f, dmg, o) {
    const N = this.knack; if (f.boss || f.final) dmg *= 1 + (N.grudge || 0) / 100; if (o.kw && !this.oath && (o.kw !== 'shadow' || o.echo)) return dmg * (1 + (N[PAYS[o.kw]] || 0) / 100); if (!o.src) return dmg;
    let k = 0; if (N.kickthem && f.hp < f.maxHp * .3) k += N.kickthem; if (N.impression && f.hp >= f.maxHp) k += N.impression; if (N.notdone && this.p.hp < this.p.maxHp / 2) k += N.notdone; if (N.thickofit) k += N.thickofit * Math.min(10, this.closeN || 0);
    if (this.kinds) { const t = TYPE[this.kindOf[o.src]]; k += (N[t] || 0) + (o.cut && N.widestance || 0) + (o.shade && N.badcompany || 0) + (this.closeN ? 0 : N.streetlight || 0); if (this.oath) k += (o.cut && N.firmgrip || 0) + (o.kw === 'devour' && N.indigestion || 0) + (this.rushing() && N.fullspeed || 0) + this.oathKnack(f, o); }
    return dmg * (1 + k / 100);
  };
  P.knackTag = function (t) { let k = 0; for (const id in TAG) if (this.knack[id] && t[TAG[id]]) k += this.knack[id]; return 1 + k / 100; };
  P.knackKill = function (f) { const N = this.knack; if (N.goodwork && this.kills % 100 === 0) this.heal(N.goodwork); if (N.trophies && f.boss) { this.trophies = (this.trophies || 0) + 1; this.recount(); } };
  P.knackHurt = function () { this.hurtAt = this.t; const p = this.p, s = this.knack.elbowroom; if (s) for (const f of this.near(p.x, p.y, 150).slice()) { if (f.final) continue; this.push(f, this.aim(f), 420); f.stunT = Math.max(f.stunT, f.boss ? s * .25 : s); } };
  P.knackStep = function (dt) { const p = this.p; if (this.knack.breather && this.t - (this.hurtAt || 0) > 5) this.heal(this.knack.breather * dt); if ((this.knack.thickofit || this.knack.streetlight) && !((this.closeK = (this.closeK || 0) - dt) > 0)) { this.closeK = .25; this.closeN = this.near(p.x, p.y, 170).length; } };
  P.oneMore = function () { const v = this.knack.oneround; if (!v || this.oneDone) return false; this.oneDone = true; this.p.hp = this.p.maxHp * v / 100; this.p.inv = 1.5; for (const f of this.near(this.p.x, this.p.y, 240).slice()) this.push(f, this.aim(f), 420); if (this.view) this.boom('stand', this.p.x, this.p.y, 240); return true; };
}
