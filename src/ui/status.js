import {D} from '../data/oathless.js';
import {KNACK} from '../data/knacks.js';
import {SIGN, KW} from './words.js';
// What is active on the player right now: a row of small icons above the health bar. statuses(w) says what to show, hud.js draws it.
//   id, name, d, col   what it is, its short name, its picture (a path in a 24 by 24 box) and its colour
//   fill   how much of it is left, or how far along it is, from 0 to 1      num   the number in the corner: seconds, or how many
//   wait   it is not ready yet      bad   it hurts you      tip   what it does, for the box that opens when you point at it
const ART = {
  answer: 'M12 0l3 8h8l-6.500 5 2.500 8.500-7-5-7 5 2.500-8.500L1 8h8z', start: 'M3 5l7 7-7 7V5zm9-4l10 11-10 11V1z', stance: 'M12 1l9 5v7c0 5-4 8-9 10-5-2-9-5-9-10V6zm0 5l-4 6h3v6l5-8h-4z',
  heavy: 'M2 22L13 11l-3-3 5-6 7 7-6 5-3-3L4 22z', shield: 'M12 1l9 3v7c0 6-4 10-9 12-5-2-9-6-9-12V4z', slow: 'M3 3h7v10l9 3c2 1 3 3 3 5H3zM13 3h8v2h-8zM14 7h7v2h-7z', heal: 'M9 2h6v7h7v6h-7v7H9v-7H2V9h7z', might: 'M12 1l10 10h-6v12H8V11H2z'};
const RED = '#ff6b7a', BLUE = '#7cc0ff', WHITE = '#eef2ff', GOLD = '#ffd27a', GREEN = '#8fe3a0', sec = v => v >= 9.5 ? Math.round(v) : Math.max(.1, v).toFixed(1);
// Talus: up to three stats, the ones he has most of. The chip fills as he fights the way the stat wants, and the number is what counts right now
function stances(w) {
  return w.H.attrs.filter(a => w.have[a.id] >= 8).sort((a, b) => w.have[b.id] - w.have[a.id]).slice(0, 3).map(a => { const v = w.ways[a.id]; return {id: a.id, name: a.name, d: SIGN[a.key], col: KW[a.key].col, fill: v, num: Math.round(w.pts(a.id)), wait: v < .5, tip: `${Math.round(w.pts(a.id))} of your ${Math.round(w.have[a.id])} ${a.name} counts right now. ${a.text}`}; });
}
export function statuses(w) {
  const out = [], p = w.p, A = w.aug, N = w.knack, add = o => out.push({fill: 1, num: '', ...o});
  if (w.ways) return stances(w);
  if (w.night && w.veiled) { const left = w.veilT - w.t; add({id: 'veil', name: 'Veiled', d: SIGN.veil, col: BLUE, num: sec(left), fill: Math.min(1, left / 2.5), tip: 'Foes lost sight of you. Your first hit on each foe is an Ambush that deals double damage. The number is the seconds left.'}); }
  if (!w.oath) return out;
  const max = w.jawsMax(), wait = w.wait(), full = p.guards >= max, soon = Math.max(0, w.hunger);
  add({id: 'devour', name: 'Devour', d: SIGN.devour, col: RED, fill: full ? 1 : p.guards ? 1 : 1 - soon / wait, num: p.guards ? max > 1 ? 'x' + p.guards : '' : Math.ceil(soon), wait: !p.guards,
    tip: p.guards ? `The sword will eat the next ${p.guards > 1 ? p.guards + ' hits' : 'hit'} on you.` : `The sword can Devour again in ${Math.ceil(soon)} seconds. Every foe you kill while you Rush makes it sooner.`});
  if (w.eaten > 0) add({id: 'counter', name: 'Counter', d: SIGN.cut, col: RED, num: w.eaten > 1 ? 'x' + w.eaten : '', tip: 'Your next Cut attack also fires a Counter, a huge slash.'});
  const more = Math.round((w.left + w.plate) * 100); if (more > 0) add({id: 'fed', name: 'Counter', d: ART.might, col: RED, num: '+' + more + '%', fill: Math.min(1, more / 120), tip: 'Your next Counter deals this much more damage, for the foes the sword ate or your Cuts killed.'});
  const wrong = w.find('wrongone'), ready = wrong?.st.ready || 0; if (wrong) add({id: 'wrongone', name: 'Wrong One', d: SIGN.image, col: KW.image.col, num: ready ? ready > 1 ? 'x2' : '' : Math.ceil(wrong.cd), fill: ready ? 1 : 1 - Math.min(1, wrong.cd / wrong.s.cd), wait: !ready, tip: ready ? 'The next hit on you only hits an Afterimage, unless a Devour is ready for it.' : 'Wrong One is not ready yet. The number is about how many seconds it takes.'});
  if (w.sharp) add({id: 'sharp', name: 'Reach', d: ART.start, col: WHITE, tip: 'Sharp Turn: your next Cut attack reaches 50% further.'});
  if (N.coldedge && w.t - (w.hurtAt || 0) > 8) add({id: 'coldedge', name: 'Cold Edge', d: ART.might, col: WHITE, num: '+' + N.coldedge + '%', tip: 'Cold Edge: your Cuts deal this much more damage until you lose HP.'});
  if (A.neverstop) add({id: 'rush', name: 'Rush', d: SIGN.rush, col: BLUE, tip: 'You always Rush. You walk 25% faster and your cooldowns run 20% faster.'});
  else if (w.rushT > 0) add({id: 'rush', name: 'Rush', d: SIGN.rush, col: BLUE, num: sec(w.rushT), fill: Math.min(1, w.rushT / D.rushMost), tip: 'You walk 25% faster and your cooldowns run 40% faster. The number is the seconds left.'});
  if (w.sprung && A.runningstart) add({id: 'start', name: 'x3 Cut', d: ART.start, col: WHITE, tip: 'Running Start: your next Cut attack deals triple damage.'});
  if (w.answers > 0) add({id: 'answer', name: 'x2 Cuts', d: ART.answer, col: WHITE, num: w.answers, fill: w.answers / D.answer, tip: 'The Answer: this many of your next Cut attacks deal double damage.'});
  const back = w.abilities.find(a => a.id === 'giveitback'), kept = back && !back.ult ? Math.min(3, w.meals - (back.st.was || 0)) : 0; if (kept > 0) add({id: 'giveback', name: 'Give Back', d: ART.heavy, col: RED, num: kept, fill: kept / 3, tip: `Give It Back: its next swing deals ${kept * (w.forkIs(back, 'withinterest') ? 120 : 60)}% more damage.`});
  if (w.hotT > w.t) add({id: 'stance', name: 'Stance', d: ART.stance, col: GOLD, num: sec(w.hotT - w.t), fill: (w.hotT - w.t) / D.lowFor, tip: 'Low Stance: your Attack abilities deal 40% more damage.'});
  if (A.thickfur && w.rushing()) add({id: 'fur', name: 'Half hits', d: ART.shield, col: BLUE, tip: 'Thick Fur: you take half damage while you Rush.'});
  if (N.notdone && p.hp < p.maxHp / 2) add({id: 'notdone', name: 'Not Done', d: ART.might, col: GOLD, num: '+' + N.notdone + '%', tip: KNACK.notdone.name + ': you deal more damage while you are below half HP.'});
  if (N.breather && w.t - (w.hurtAt || 0) > 5 && p.hp < p.maxHp) add({id: 'breather', name: 'Healing', d: ART.heal, col: GREEN, tip: 'Breather: you heal until you are hit.'});
  if (p.crowd >= 3) add({id: 'slowed', name: 'Slowed', d: ART.slow, col: '#ffb057', bad: true, tip: 'Foes are pressing against you. You walk up to 30% slower until you get clear.'});
  return out;
}
