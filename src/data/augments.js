import {AUGMENTS as NIGHT} from './nightveil.js';
// Augments. Three kinds:
//   link    joins two keywords: the payoff of one starts the other. There is one for every pair (15).
//   deep    changes the rule of one keyword (2 each, 12).
//   temper  one per run. Bends the whole kit and costs something real (7).
// You are only ever offered augments that do something for the abilities you hold (offers.js, works).
const link = (id, name, keys, text) => ({id, name, kind: 'link', keys, text});
const deep = (id, name, key, text, cost) => ({id, name, kind: 'deep', keys: [key], text, cost});
const temper = (id, name, key, text, cost) => ({id, name, kind: 'temper', keys: key ? [key] : [], text, cost});

export const AUGMENTS = [
  link('livewound', 'Live Wound', ['crack', 'charge'], 'When a Charged foe Shatters, everyone the Shatter hits catches all its Charge.'),
  link('brittle', 'Brittle Landing', ['crack', 'launch'], 'Crashes leave 2 Cracks on everything under them.'),
  link('shakenloose', 'Shaken Loose', ['crack', 'tremor'], 'Shattering a foe with a Tremor makes it Quake at once, and that Quake Cracks whatever it reaches.'),
  link('packedtight', 'Packed Tight', ['crack', 'pile'], 'Crack one Piled foe and the whole Pile Cracks.'),
  link('stressfracture', 'Stress Fracture', ['crack', 'force'], 'Burst Slams Shatter every Cracked foe they hit, whatever its count. Each Shatter gives 2 Force.'),
  link('comet', 'Comet', ['charge', 'launch'], 'Charged foes Overload where they land.'),
  link('carrierwave', 'Carrier Wave', ['charge', 'tremor'], 'When a Charged foe Quakes, its Charge rides the wave to everyone it reaches.'),
  link('livepile', 'Live Pile', ['charge', 'pile'], 'Charge burns the whole Pile: every tick also hits everyone else in it for 60%.'),
  link('powersurge', 'Power Surge', ['charge', 'force'], 'Burst Slams Overload every Charged foe they hit. Each Overload gives 3 Force.'),
  link('hardlanding', 'Hard Landing', ['launch', 'tremor'], 'A foe with a Tremor Quakes when it lands, 40% wider.'),
  link('heave', 'Heave', ['launch', 'pile'], 'Launch one Piled foe and the whole Pile goes up with it.'),
  link('hangtime', 'Hang Time', ['launch', 'force'], 'At 50 Force or more, Launched foes stay up twice as long and Crash 60% harder. Each Crash gives 1 Force.'),
  link('domino', 'Domino', ['tremor', 'pile'], 'When a Piled foe Quakes, every Tremor in its Pile Quakes too.'),
  link('rollingthunder', 'Rolling Thunder', ['tremor', 'force'], 'Burst Slams leave a Tremor in everything they hit. Each Quake gives 2 Force.'),
  link('deadlift', 'Dead Lift', ['pile', 'force'], 'A Burst Slam first drags every Piled foe into it, then Piles up everything it hits.'),

  deep('hairline', 'Hairline', 'crack', 'Foes Shatter at 3 Cracks instead of 5.', 'Each Shatter deals 20% less.'),
  deep('cascade', 'Cascade', 'crack', 'A Shatter leaves 2 Cracks on everyone it hits, so one can set off the next.', ''),
  deep('nevercools', 'Never Cools', 'charge', 'Charge never burns out on its own.', ''),
  deep('spillover', 'Spillover', 'charge', 'A foe that dies Charged passes its Charge to the 2 nearest.', ''),
  deep('carom', 'Carom', 'launch', 'A Crash throws everyone it hits into the air for a smaller Crash of their own.', ''),
  deep('heavyweight', 'Heavyweight', 'launch', 'Heavy foes are Launched like anyone else, bosses for half as long and half as far, and airborne foes take 35% more damage.', ''),
  deep('deeptremor', 'Deep Tremor', 'tremor', 'Tremors store 60% instead of 30%.', 'They take twice as long to Quake.'),
  deep('rumble', 'Rumble', 'tremor', 'Every Quake comes again a moment later at half strength.', ''),
  deep('bigpile', 'Big Pile', 'pile', 'A Pile holds up to 24 foes and shares 45%.', ''),
  deep('deadweight', 'Dead Weight', 'pile', 'When a Piled foe dies, a quarter of its full health hits everyone else in the Pile. For a boss, 3%.', ''),
  deep('overflow', 'Overflow', 'force', 'Force banks up to 200: two Bursts in a row.', ''),
  deep('handsup', 'Hands Up', 'force', 'Above 60 Force he raises a Guard every 4 seconds.', ''),

  temper('tempercrack', 'Stonebreaker', 'crack', 'Cracks stack to 20, and each one makes a foe take 6% more damage.', 'They never Shatter by themselves. Something has to break them.'),
  temper('tempercharge', 'Meltdown', 'charge', 'Charge has no limit and burns twice as fast.', 'It burns you too: 1.2 health a second, down to a quarter.'),
  temper('temperlaunch', 'Sky High', 'launch', 'Crashes deal double, and foes you Launch hang in the air twice as long.', 'Foes with both feet on the ground take 20% less from you.'),
  temper('tempertremor', 'Slow Boil', 'tremor', 'Tremors store everything: 100% of the damage.', 'They no longer Quake with time. The foe must die, or something must set it off.'),
  temper('temperpile', 'Crowd Crusher', 'pile', 'Piles share 80% of the damage.', 'Foes outside a Pile take 25% less from you.'),
  temper('temperforce', 'Mountain', 'force', 'Slams are 40% wider and each one raises a Guard, once every 3 seconds.', 'You move 25% slower.'),
  temper('temperonefist', 'One Fist', null, 'Your strongest ability fires twice, or hits twice as hard if it cannot.', 'The two abilities furthest from their Unleashed form fall silent for good.'),
  ...NIGHT,
];
// A link does two jobs: its own rule, and the last piece of two abilities' unleashed forms (unleashed.js).
export const AUG = Object.fromEntries(AUGMENTS.map(a => [a.id, a]));
// Abilities come first. The first augment waits until he carries a few of them, so there is something for it to change.
export const AUGMENT_LEVELS = [8, 13, 18, 26, 30, 34], TEMPER_LEVEL = 22;

// Conditioning: plain numbers, for when there is nothing better to take (VS-OPM's stat options do the same job).
export const BODY = [
  {id: 'might', name: 'Heavier Hands', text: '+8% damage', max: 8}, {id: 'reach', name: 'Longer Reach', text: '+6% area', max: 5},
  {id: 'tempo', name: 'Quicker Hands', text: '5% faster abilities', max: 5}, {id: 'health', name: 'More of Him', text: '+20 health, and heals 20', max: 6},
  {id: 'armor', name: 'Wrapped Arms', text: 'Every hit hurts 1.5 less', max: 4}, {id: 'speed', name: 'Lighter Feet', text: '+6% move speed', max: 4},
  {id: 'magnet', name: 'Long Coat', text: 'Picks up from 30% further', max: 4}, {id: 'mend', name: 'Second Breath', text: 'Heals 0.4 health a second', max: 5},
];
