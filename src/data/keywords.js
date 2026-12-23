import * as NV from './nightveil.js';
// Talus's six keywords (Nightveil's five are folded in at the end). Each is a STATE: some abilities put it there, others spend it. Nothing here is a flat bonus.
// All six are things a very strong, very angry man does to a crowd: he breaks it, burns it with the charge in his arms,
// throws it, shakes it, heaps it up, and gets stronger for it.
export const KW = {
  crack: {name: 'Crack', short: 'At 5 Cracks a foe Shatters, and that hurts everyone beside it.', col: '#cdb7ff', rgb: [.80, .70, 1], pay: 'Shatter',
    rule: 'Cracks stack on a foe. At 5 it Shatters: over half of every hit that Cracked it comes back at once, and bursts onto its neighbours.'},
  charge: {name: 'Charge', short: 'Charge stacks up to 10 and burns for 4 seconds.', col: '#ff5c3a', rgb: [1, .36, .22], pay: 'Overload',
    rule: 'The energy in his arms gets into whatever he hits. Charge stacks to 10 and burns for 4 seconds. An Overload spends it all as one blast.'},
  launch: {name: 'Launch', short: 'A Launched foe cannot hurt you, and it Crashes into whatever it lands on.', col: '#8fe3ff', rgb: [.52, .88, 1], pay: 'Crash',
    rule: 'A Launched foe is in the air and harmless. When it lands it Crashes into everything under it.'},
  tremor: {name: 'Tremor', short: 'A Tremor stores 30% of the damage a foe takes, then lets it go in a wave after 3 seconds.', col: '#ffd257', rgb: [1, .82, .32], pay: 'Quake',
    rule: 'A foe with a Tremor in it stores 30% of the damage it takes. After 3 seconds, or when it dies, it Quakes: that damage goes out in a wave.'},
  pile: {name: 'Pile', short: 'Piled foes are dragged together, and 30% of what hits one hits them all.', col: '#c3cbe0', rgb: [.76, .80, .90], pay: 'Crush',
    rule: 'Piled foes are dragged together and slowed, and 30% of what hits one hits all of them. A Pile holds 8.'},
  force: {name: 'Force', short: 'Hitting and being hit fill Force. The fuller it is, the harder he hits.', col: '#ff9a2e', rgb: [1, .60, .18], pay: 'Burst',
    rule: 'Hitting and being hit both fill Force. From 50 he hits 20% harder. At 100 the next Slam Bursts: double damage, 40% wider, and Force is spent.'},
};
for (const [k, v] of Object.entries(NV.KW)) KW[k] = {...v, who: 'nightveil'};
export const KEYS = Object.keys(KW);
export const TYPES = {strike: 'Strike', slam: 'Slam', guard: 'Defense', ...NV.TYPES};

// Tuning for the states themselves. All damage scales from the hit that caused it, so a keyword is as strong as its source.
export const R = {
  crackMax: 5, crackShare: .55, crackTime: 6, shatterR: 64, shatterSplash: .7, shatterHp: .04, shatterBossHp: .004, shatterFlat: 8,
  chargeMax: 10, chargeShare: .20, chargeTime: 4, chargeTick: .5, overR: 68, overMul: 1.35, overFlat: 6,
  airTime: .62, crashShare: .85, crashR: 48, crashFlat: 6, bossCrash: 1.7, bossCrashCd: .6,
  tremorTime: 3, tremorShare: .30, tremorSeed: .55, quakeR: 86,
  pileTime: 4.5, pileMax: 8, pileShare: .30, pileSlow: .65, pilePull: 26,
  forceMax: 100, forceStrike: 3, forceFoe: .8, forceCastMax: 9, forceBlock: 25, forceHurt: 15, forceHot: 1.2, burstDmg: 2, burstArea: 1.4, guardMax: 3,
  packed: 8, packedQuake: 6,          // a payoff's splash is shared out once it reaches more foes than this, so a packed street does not multiply it by itself
  genMax: 3,          // a payoff may set off another payoff, three deep. After that it is only damage.
};

// Resonance: how many abilities you hold from one keyword. Two gives reach, four gives a new rule.
export const RESONANCE = {
  crack: {2: 'Shatter reaches 35% further.', 4: 'Every Shatter throws 3 shards that Crack.'},
  charge: {2: 'Charge burns 50% longer.', 4: 'Charged foes pass Charge to a neighbour every second.'},
  launch: {2: 'Crash reaches 35% further.', 4: 'Launched foes hit everything they fly through.'},
  tremor: {2: 'Quakes reach 35% further.', 4: 'Quakes leave a Tremor in whatever they hit.'},
  pile: {2: 'A Pile holds 4 more foes.', 4: 'When a Piled foe dies, the nearest free foe is dragged in to take its place.'},
  force: {2: 'You gain 30% more Force.', 4: 'Bursts strike twice.'},
  ...NV.RESONANCE,
};
