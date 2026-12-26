// Talus's six stats, one for each keyword, and the six ways to play that go with them. An ability grows from the stat of its keyword (attrs.js does the sum),
// and a stat only counts in full while he moves the way it wants. Otherwise 40% of it counts. So a build changes what his feet do.
//   when   what fills it, for the card and the box over his health bar      gives   what it does besides damage, and what a player sees of it
//   fill, drain   seconds from empty to full while he does it, and back when he does not (src/sim/ways.js measures it)
export const FLOOR = .4, START = 20, RANK = 3, DEEP = 5;          // START: the points in the trade he takes at the start of a run      RANK: what each rank of an ability gives of its stat      DEEP: what an Augment gives of the stat of its keyword
const S = (id, name, key, o) => ({id, name, key, base: 0, step: 10, ...o, live: (w, n) => n * w.fullness(id), text: `${o.gives} ${name} counts in full while ${o.when}, and 40% of it counts otherwise.`});
export const ATTRS = [
  S('fists', 'Fists', 'crack', {card: 'Taped Knuckles', way: 'Boxer', when: 'you stay in punching range of the marked foe', gives: 'The toughest foe near you is marked. In punching range of it you throw extra punches at it and take less damage.', fill: 1.2, drain: 2.5}),
  S('heat', 'Heat', 'charge', {card: 'Short of Breath', way: 'Runner', when: 'you keep running', gives: 'At full speed you go shoulder first: foes in your way are hit and knocked aside.', fill: 1.8, drain: 1}),
  S('throw', 'Throw', 'launch', {card: 'Big Shoulders', way: 'Thrower', when: 'no foe is close to you', gives: 'Foes you Launch fly further and hit every foe in their path.', fill: 1.2, drain: 1}),
  S('weight', 'Weight', 'tremor', {card: 'Second Helping', way: 'Rock', when: 'you stand still', gives: 'While you stand still, the ground around you breaks every second, wider each time, and you take less damage.', fill: 1.5, drain: 1.5}),
  S('grip', 'Grip', 'pile', {card: 'Chalked Hands', way: 'Wrestler', when: 'many foes are close to you', gives: 'You grab foes near you into your Pile, it holds more of them, and you take less damage in a crowd.', fill: .8, drain: 1.2}),
  S('spite', 'Spite', 'force', {card: 'Long Memory', way: 'Brawler', when: 'you are at 40% HP or less', gives: 'The lower your HP, the wider your Bursts and the less damage you take.', fill: .5, drain: .8}),
];
export const ATTR = Object.fromEntries(ATTRS.map(a => [a.id, a])), STAT_OF = Object.fromEntries(ATTRS.map(a => [a.key, a.id]));

// What he can take at the start of a run: a lean, not a lock. Three of the six are on the table
const L = (id, name, text, cost) => ({id, name, text, cost});
export const LEANS = [
  L('fists', 'Bare-Knuckle Boxer', 'Your AoE is 12% smaller.', {area: -.12}),
  L('heat', 'Hot Head', 'You have 25 less max HP.', {hp: -25}),
  L('throw', 'Strong Arm', 'You have 25 less max HP.', {hp: -25}),
  L('weight', 'Immovable Object', 'You walk 12% slower.', {speed: -.12}),
  L('grip', 'Bear Hug', 'You take 10% more damage.', {hurt: .1}),
  L('spite', 'Sore Loser', 'You heal 30% less from everything.', {heal: -.3}),
];
export const LEAN = Object.fromEntries(LEANS.map(l => [l.id, l]));
// What an ability grows from: the stat of its keyword, unless it says otherwise here. `best` is whichever stat he has most of
export const SCALE = {piledriver: {best: .35}, debris: {heat: .7, fists: .3}, haymaker: {spite: .7, throw: .3}, epicenter: {weight: 1.2}, swat: {throw: 1.2}, undertow: {grip: 1.2}};
// Rank 3: the side of an ability that grows from another stat, or from two
export const FORKS = {
  meteor: {throw: 1}, aftershock: {weight: 1}, openground: {weight: 1}, boulder: {throw: 1}, whosnext: {fists: .7, spite: .5}, letfly: {throw: 1}, outerring: {heat: .6, grip: .6}, crucible: {heat: .6, fists: .6}, powderkeg: {heat: .6, throw: .6},
  fulllungs: {spite: 1}, implosion: {grip: 1}, spike: {weight: 1}, breakwater: {weight: 1}, hothands: {heat: 1}, bowling: {throw: 1.2}, fracture: {fists: 1}, concussion: {weight: .6, fists: .6}, bowlover: {throw: 1}, twin: {grip: .6, weight: .6},
  rough: {fists: 1}, headtohead: {grip: 1.2}, liveweight: {throw: 1}, dogpile: {grip: .6, fists: .6}, splinters: {fists: 1}, friction: {heat: 1}, getoff: {throw: 1}, shaken: {weight: 1}, followthrough: {throw: .6, spite: .6}, secondnature: {spite: 1.2}, thickhide: {weight: 1}, badtemper: {spite: 1.2}, shockfront: {throw: 1},
};
// Unleashing one adds half of the stat that goes with the other keyword in its link
export const formScale = other => STAT_OF[other] ? {[STAT_OF[other]]: .5} : {};
export function growFrom(abilities) { for (const d of abilities) { d.scale = SCALE[d.id] || d.scale || {[STAT_OF[d.home]]: 1}; for (const k of ['a', 'b']) if (FORKS[d[k].id]) d[k].scale = FORKS[d[k].id]; } }
