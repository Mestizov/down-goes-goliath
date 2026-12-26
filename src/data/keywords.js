import * as NV from './nightveil.js';
import * as DB from './oathless.js';
// `terms`: what each coloured word means, for the box that opens when you point at it (src/ui/tip.js). Without them it shows `short`.
// Talus's six keywords (Nightveil's five and Oathless's five are folded in at the end), and the tags every one of his attacks carries.
// The design is "Talus: keywords and Augments": every attack has tags, and an Augment works on everything that has its tag.
export const KW = {
  crack: {name: 'Crack', short: 'Cracks stay on a foe. The fifth one Shatters it.', col: '#cdb7ff', rgb: [.80, .70, 1], pay: 'Shatter',
    rule: 'Cracks stay on a foe. The fifth one Shatters it: a heavy blow to that foe and every foe beside it, and armor does not stop it. Then its Cracks start again from zero.', walk: 'Stay close to one tough foe.',
    terms: {Crack: 'Cracks stay on a foe. The fifth one Shatters it.', Shatter: 'A heavy blow to the foe and every foe beside it. Armor does not stop it. It takes five Cracks.'}},
  charge: {name: 'Charge', short: 'A Charged foe burns for 4 seconds. If it dies burning, it Overloads.', col: '#ff5c3a', rgb: [1, .36, .22], pay: 'Overload',
    rule: 'A Charged foe burns for 4 seconds. More Charge burns harder, up to 10. If it dies burning, it Overloads: a blast that hurts every foe around it and gives them 2 Charge. Only a foe that was already burning can Overload.', walk: 'Run along the edge of the crowd so the fire spreads inward.',
    terms: {Charge: 'A Charged foe burns for 4 seconds. More Charge burns harder, up to 10. If it dies burning, it Overloads.', Overload: 'A burning foe that dies blows up. It hurts every foe around it and gives them 2 Charge.'}},
  launch: {name: 'Launch', short: 'A Launched foe cannot hurt you. When it lands, it Crashes.', col: '#8fe3ff', rgb: [.52, .88, 1], pay: 'Crash',
    rule: 'A Launched foe goes up in the air, where it cannot hurt you but you can still hit it. When it lands, it Crashes and hurts itself and every foe under it. Armored foes and bosses are too heavy to go up. They Crash where they stand, half as hard.', walk: 'Let them come close, then throw them.',
    terms: {Launch: 'A Launched foe goes up in the air and cannot hurt you. When it lands, it Crashes.', Crash: 'A Launched foe lands, and hurts itself and every foe under it. Armored foes and bosses do not go up. They Crash where they stand, half as hard.'}},
  tremor: {name: 'Tremor', short: 'A Tremor stores part of the damage a foe takes. After 3 seconds it Quakes.', col: '#ffd257', rgb: [1, .82, .32], pay: 'Quake',
    rule: 'A Tremor stores part of all the damage its foe takes, starting with the hit that left it. After 3 seconds, or when the foe dies, it Quakes: that damage hits the foe and every foe around it. A foe can only have one Tremor, and Tremors do not store damage from Quakes.', walk: 'Cut through the crowd and let it blow up behind you.',
    terms: {Tremor: 'A Tremor stores part of the damage its foe takes. After 3 seconds, or when the foe dies, it Quakes.', Quake: 'All the damage a Tremor stored hits the foe and every foe around it.'}},
  pile: {name: 'Pile', short: 'You have one Pile. Hit one foe in it, and the rest take 30% of that hit.', col: '#c3cbe0', rgb: [.76, .80, .90], pay: 'Crush',
    rule: 'You have one Pile, and it holds 12 foes. Every foe you Pile is dragged into it and slowed. When you hit one of them, you Crush the rest: they all take 30% of that hit. If one attack hits several of them, only the hardest hit counts. A boss is too heavy to drag, so the Pile comes to the boss.', walk: 'Circle the crowd to herd it together.',
    terms: {Pile: 'Foes you Pile are dragged together and slowed, up to 12 of them. Hit one, and you Crush the rest.', Crush: 'When you hit one foe in your Pile, the rest take 30% of that hit.'}},
  force: {name: 'Force', short: 'Getting hit fills your bar, and so do Melee attacks. When it is full, you Burst.', col: '#ff9a2e', rgb: [1, .60, .18], pay: 'Burst',
    rule: 'A hit on you fills your bar a lot, and a Melee attack that lands fills it a little. When it is full, you Burst: a blast that hits every foe around you. Then it starts again from empty. With no foe near you, the bar slowly drains. You can Burst once every 2 seconds. A Guard blocks one hit, you can only have one at a time, and a blocked hit still fills the bar.', walk: 'Dive in and take hits.',
    terms: {Force: 'Getting hit fills your bar, and so do Melee attacks. When it is full, you Burst.', Burst: 'A blast that hits every foe around you when your Force bar is full. At most once every 2 seconds.', Guard: 'Blocks one hit. You can only have one at a time.'}},
};
for (const [k, v] of Object.entries(NV.KW)) KW[k] = {...v, who: 'nightveil'};
for (const [k, v] of Object.entries(DB.KW)) KW[k] = {...v, who: 'oathless'};
export const KEYS = Object.keys(KW);
export const TYPES = NV.TYPES;

// How an attack reaches, and what damage it does. With the six keywords these make the eleven tags.
export const TAGS = {
  proj: {name: 'Projectile', rule: 'Flies at a foe.'}, melee: {name: 'Melee', rule: 'Only hits what is right next to you.'}, cleave: {name: 'Cleave', rule: 'Hits every foe in an area at once.'},
  phys: {name: 'Physical', rule: 'Hits hard, but armor blocks most of it.'}, shock: {name: 'Shock', rule: 'Hits softer, but goes straight through armor.'},
};
// The big moments have tags too, so Augments work on them. Burning and Crushing only do damage: they are not hits and have none.
export const MOMENTS = {shatter: ['cleave', 'phys'], overload: ['cleave', 'shock'], crash: ['cleave', 'phys'], quake: ['cleave', 'shock'], burst: ['cleave', 'shock']};
export const MOMENT_OF = {crack: 'shatter', charge: 'overload', launch: 'crash', tremor: 'quake', force: 'burst'};

// Tuning for the states themselves. All damage scales from the hit that caused it, so a keyword is as strong as its source.
// What a card or a Burst does by itself scales from P.pow (combat.js), which grows with his level.
export const R = {
  again: 1,                  // the same foe can only Shatter, Overload, Quake or be Launched again after this long
  crackMax: 5, crackShare: .55, shatterR: 64, shatterSplash: .7, shatterHp: .04, shatterBossHp: .004, shatterFlat: 10, stoneEach: .1, stoneMax: 40, stoneRate: 20, stoneBoss: 10,
  chargeMax: 10, chargeShare: .20, chargeTime: 4, chargeTick: .5, overR: 68, overMul: 1.6, overFlat: 6, overSplash: .6, overGives: 2, meltMax: 30, meltHurt: 2, meltNear: 190,
  airTime: .62, crashShare: 1.05, crashR: 48, crashFlat: 6, crashSplash: .8, crashHeavy: .5, juggle: 2, juggleMax: 3, lineSpeed: 520, lineFar: 420, rainMax: 8,
  tremorTime: 3, tremorShare: .30, tremorSeed: .55, quakeR: 86, quakeSelf: .6, landed: 4, farAway: 300,          // landed: how much harder a Hard Landing's Quake hits the foe that lands
  pileMax: 12, pileShare: .30, pileSlow: .65, pilePull: 46, bossPile: .03, lineRate: 12,          // stoneRate, lineRate: how many dying foes a second Shatter under Stonebreaker, and how many Next in Line drags in
  forceMax: 100, forceMelee: 2.2, forceBlock: 25, forceHurt: 25, forceNear: 260, forceDrain: 4, burstGap: 2, burstR: 190, burstDmg: 5, guardMax: 1, redMax: 2.5,
  armor: .4, thunder: 1.15, bare: 1.8, blunt: 3, tunnel: 5, street: .7, unsteadyGap: 2, unsteadyFor: .5,          // what is left of a Physical hit on armor · what the two damage swaps do to a hit · Tunnel Vision · Pile Driver's slab under Throw the Street · Unsteady: how often, and for how long, Cleave attacks leave Tremors
  hand: .33,                 // what a payoff leaves behind on others is worth this much of it: each step of a chain is weaker, so none can grow by itself
  packed: 8, packedQuake: 6,          // a payoff's splash is shared out once it reaches more foes than this, so a packed street does not multiply it by itself
  master: 4,                 // this many Augments of one keyword and its Master is offered
};
// Nightveil and Oathless have bonuses for holding several abilities of a keyword. Talus has Masters instead.
export const RESONANCE = Object.fromEntries(Object.keys(KW).map(k => [k, NV.RESONANCE[k] || DB.RESONANCE[k] || {}]));
