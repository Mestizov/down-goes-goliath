// NIGHTVEIL, the second character. Everything in this file comes from two places:
//   the ETTA Assassin Manifesto   five keywords (Knife, Slash, Shadow, Mark, Detonate), six skills, and the fifteen boons, by name
//   the ETTA 07 design sheet      the bat-blades, the smoke canister, the grapple, the cloak and the yellow eyes: the other six skills
// The manifesto's idea of it: enemies do not die because Nightveil is strong. They die because the fight was rigged before they walked
// into it. So hardly anything here hits hard by itself. Knives and cuts put things ON foes and Shadows ON the street, and those pay out later.
//
// It is the same game underneath: six slots, ranks 1 to 5, a choice of two at rank 3, and rank 5 + a link boon + a boss's chest = Unleashed.
// This file is plain data and imports nothing. The other data files fold it in, heroes.js says who owns what, and sim/night.js makes it happen.

export const KW = {
  knife: {name: 'Knife', short: 'Every 6th Knife is keen and deals double damage.', col: '#dfe3f2', rgb: [.87, .89, .95], pay: 'Keen Knife', terms: {Knife: 'A thrown blade that pierces foes. Every 6th Knife you throw is keen and deals double damage. Knives from all your abilities count together.', Knives: 'Thrown blades that pierce foes. Every 6th one you throw is keen and deals double damage. Knives from all your abilities count together.'},
    rule: 'Thrown blades that pierce foes. Every 6th Knife is keen and deals double damage. Many Boons add effects to keen Knives.'},
  slash: {name: 'Slash', short: 'A melee AoE attack. If it hits 5 or more foes, it deals 25% more damage.', col: '#c08cff', rgb: [.75, .55, 1], pay: 'Wide Cut', terms: {Slash: 'A melee AoE attack. If it hits 5 or more foes, it deals 25% more damage.'},
    rule: 'Melee AoE attacks that hit every foe in range. A Slash that hits 5 or more foes deals 25% more damage.'},
  shadow: {name: 'Shadow', short: 'A copy of you that stands still for 4 seconds and attacks nearby foes. You can have 3 at a time.', col: '#8f7bff', rgb: [.56, .48, 1], pay: 'Shadow', terms: {Shadow: 'A copy of you that stands still for 4 seconds and attacks nearby foes about once a second. You can have 3 at a time. Foes can\'t hurt it.'},
    rule: 'A copy of you that stands still for 4 seconds and attacks nearby foes. Foes can\'t hurt it. You can have 3 at a time, and a new one replaces the oldest. A Shadow from a Boon never replaces one from an ability, and gets 1 extra place. Unleashed abilities can bring more, up to 7 in all.'},
  mark: {name: 'Mark', short: 'Stores 20% of the damage the foe takes, then deals it again after 4 seconds. If the foe dies first, the nearest foe takes it.', col: '#f5e94a', rgb: [.96, .91, .29], pay: 'Mark', terms: {Mark: 'Stores 20% of the damage the foe takes, then deals it again after 4 seconds. If the foe dies first, the nearest foe takes it.'},
    rule: 'A Mark stores 20% of the damage the foe takes. After 4 seconds it runs out and deals all of that again. If the foe dies first, the nearest foe takes it. Marking the same foe again adds stored damage and 4 more seconds, up to 8 in all.'},
  // The manifesto wants area damage only where a boon or skill says so. Here every Detonation is a blast, on purpose: without it Fuse does less
  // than no boon at all. It is shared out past eight foes, and nothing goes more than three deep.
  detonate: {name: 'Detonate', short: 'Sets off a Mark early. The foe takes double the stored damage, and nearby foes take up to 70% of that.', col: '#ffb066', rgb: [1, .69, .40], pay: 'Detonation', terms: Object.fromEntries(['Detonate', 'Detonating', 'Detonation'].map(k => [k, 'Sets off a Mark early. The foe takes double the stored damage, and nearby foes take up to 70% of that. Only Marked foes can Detonate.'])),
    rule: 'Sets off a Mark early. The foe takes double the stored damage, and nearby foes take up to 70% of that, less each in a big crowd. Only Marked foes can Detonate. The more Mark power you have, the bigger the AoE.', with: 'mark'},          // with: it goes with that one, and does not count toward how many keywords a run may hold
  // Not from the manifesto (26 December 2026), but from the name: the night, the veil, and what comes out of it. Vanish and Hollow Cloak were halfway there already
  veil: {name: 'Veil', short: 'Foes lose sight of you and go to the spot where the Veil started. Your first hit on each foe during the Veil is an Ambush that deals double damage. Bosses still see you.', col: '#8fc8ff', rgb: [.56, .78, 1], pay: 'Ambush', terms: {...Object.fromEntries(['Veil', 'Veiled', 'Veils'].map(k => [k, 'Foes lose sight of you and go to the spot where the Veil started. Your first hit on each foe during the Veil is an Ambush that deals double damage. Bosses still see you, but you can Ambush them.'])), ...Object.fromEntries(['Ambush', 'Ambushes', 'Ambushed'].map(k => [k, 'Your first hit on a foe during a Veil. It deals double damage, and more with Veil power.']))},
    rule: 'While you are Veiled, foes lose sight of you and go to the spot where the Veil started. Your first hit on each foe during a Veil is an Ambush that deals double damage. Foes you touch can still hurt you, and bosses still see you.'},
};
// The five powers (attrs.js). Each asks for its own way to move, and each does one more thing you can see
//   far, crowd  Knife power: how near a foe counts as near you, and how many of them take it down to half
//   grow, near, hurt, low, high, tough  Slash power: seconds of fighting close to go from lowest to highest, how close, how much of it a hit takes away, the two ends, and how much less damage you take at the top
//   apart, by   Shadow power: how far from your Shadows it counts in full, and what is left right beside one
//   marks, few, many  Mark power: how many Marked foes on screen for the most of it, and the two ends
//   keenest, dull, fade  Veil power: what it counts for in a Veil, what is left later on, and how many seconds that takes · stay, ambush: seconds of Veil and Ambush damage for each point
export const POWER = {far: 125, crowd: 6, grow: 10, near: 165, hurt: .5, low: .5, high: 1.5, tough: .4, apart: 190, by: .5, marks: 18, few: .5, many: 1.4, perKnife: 40, perShadow: 60, reach: .0022, blast: .008, keenest: 1.6, dull: .5, fade: 7, stay: .01, ambush: .012};
export const ATTRS = [
  {id: 'knife', name: 'Knife power', key: 'knife', base: 10, step: 18, text: 'Counts in full while no foe is near you. Each foe near you takes some of it away, down to half with 6 or more. Every 40 points also add 1 Knife to every throw of your Knife abilities.', big: 'With "One Big Knife", that Knife adds its damage to the huge Knife.', live: (w, n) => n * (1 - .5 * Math.min(1, (w.nearN || 0) / POWER.crowd))},
  {id: 'slash', name: 'Slash power', key: 'slash', base: 10, step: 18, text: 'Counts for 50% at first and climbs to 150% over 10 seconds of fighting close to foes. It drops again while no foe is close, and each hit from a foe takes away half of the climb. The higher it has climbed, the less damage you take, up to 40% less. Slash power also gives your Slashes more range.', live: (w, n) => n * (POWER.low + (POWER.high - POWER.low) * (w.streak || 0))},
  {id: 'shadow', name: 'Shadow power', key: 'shadow', base: 10, step: 18, text: 'Counts in full while you are far from your Shadows, and only half right beside one. When a foe hits you, you lose a Shadow. Every 60 points also let you have 1 more Shadow at a time.', live: (w, n) => n * (w.shadeAt ?? 1)},
  {id: 'mark', name: 'Mark power', key: 'mark', base: 10, step: 18, text: 'Counts for 50% with no Marked foe on screen and climbs to 140% with 18 or more.', also: {detonate: 'Mark power also gives your Detonations a bigger AoE.'}, live: (w, n) => n * (POWER.few + (POWER.many - POWER.few) * Math.min(1, (w.markN || 0) / POWER.marks))},
  {id: 'veil', name: 'Veil power', key: 'veil', base: 10, step: 18, text: 'Counts for 160% while you are Veiled. After that it fades to 50% in 7 seconds, until your next Veil starts. Veil power also makes your Veils longer and your Ambushes stronger.', live: (w, n) => n * (POWER.keenest - (POWER.keenest - POWER.dull) * Math.min(1, Math.max(0, w.t - (w.veilT ?? -9)) / POWER.fade))},
];
export const RESONANCE = {
  knife: {2: 'Every 5th Knife is keen instead of every 6th.', 3: 'Keen Knives split into 3 at the first foe they hit.'},
  slash: {2: 'Your Slashes have 25% more range.'},
  shadow: {2: 'You can have 1 more Shadow at a time.', 3: 'Shadows attack as soon as they appear.'},
  mark: {2: 'Marks store 35% instead of 20%.'},
  detonate: {2: 'Detonations have a 30% bigger AoE.'},
  veil: {2: 'Your Veils last 1 second longer, except the ones from Lights Out and Wait for It.', 3: 'You walk 30% faster while you are Veiled.'},
};
export const TYPES = {blade: 'Attack', trap: 'Trap', cover: 'Defense'};

// Tuning for the states. Everything scales from the hit that caused it. The caps are the manifesto's own rule for not blowing up:
// a chain needs a share under one, a limit on how deep it goes, and something that runs out.
export const N = {
  keen: 6, keenMul: 2, shadeKnife: 1 / 3,          // a Shadow's Knife counts for a third, so Knives that make Shadows that throw Knives still run dry
  wideAt: 5, wideMul: 1.25,          // a bonus against hurt foes would be the first half of Assassinate, which the manifesto keeps for later
  shadeCap: 3, shadeMax: 6, shadeLife: 4, shadeRate: 1.1, shadeR: 82, shadeShare: .5, shadeGap: .25, shadeGapAll: .5, stepGap: 1.5, behind: 3, sides: 3,          // shadeGap: seconds between two from one ability · shadeGapAll: between two that boons made · stepGap: seconds of walking for Footsteps · behind: Shadows of Right Behind You · sides: foes per Veil for Both Sides
  markTime: 4, markLong: 8, markShare: .2, markSeed: .5, markFlat: 3, markCap: 1, markCapBoss: .06, cutGap: 3,
  veilMul: 2, veilMulCold: 3, veilMore: 1, veilMost: 6, veilFast: 1.3, runFor: .25, runMost: 2, fromDark: 5,
  detMul: 2, detFlat: 8, detR: 62, detSplash: .7, detGap: .6, packed: 8, nameR: 240, nameCap: 2, genMax: 3, pyres: 10, soak: .5, grave: .5, graveRate: 10,
  honed: 3, sharp: 3, sharpGap: 2, openGap: .5, open: .6, openR: 72, crowd: 1.6, standGap: 8, walk: 60, interest: .15, slow: .7, shell: .5, shellGap: 3, patience: .25, patienceMax: 4, witness: 2, opening: 1.6, hot: 1.4, hotFor: 2, sooner: 1, angles: 1.2, faces: .07, lone: 3, stop: 3, close: 2, closeR: .75, bare: 1.35, bareHurt: 1.5,          // what the Boons that are not the manifesto's do, in the order they stand in below
  raw: 1.25, half: .5, thin: .8, frail: 40, heavy: .85, late: .87, bitter: 1.2,          // the five that trade one thing for a power, and those that turn half of one into another
  crossfire: 1, crossGap: 1, memory: .2, mirror: .6, passOn: 260,
};

// Nightveil on Normal, so that good picks show from the first minutes and the last ones still matter. The names are explained at STREET in sim/world.js
// 2026-12-27: about 30% wins for good play without gear and very few for any card at all, with the deaths spread from minute 2 to the end
export const STREET = {weak: .75, slow: .75, worth: 2, form: 2.2, forms: 3, hps: [[30, 1], [90, 2], [270, 2.2], [420, 3.7], [600, 5.7], [900, 10.5]], light: [[0, 1], [300, 1.6], [900, 2.6]], hits: [[0, 1.2], [60, 1.35], [180, 2], [360, 3.6], [600, 6.2], [900, 7.8]]};

const A = (id, name, home, type, shape, o) => ({id, name, home, type, shape, who: 'nightveil', makes: [], uses: [], needs: [], first: false, vs: null, ...o});
export const ABILITIES = [
  // ───────────── KNIFE
  A('razorknife', 'Razor Knife', 'knife', 'blade', 'the nearest foe', {scale: {knife: 1}, vs: 'Knife', first: true, makes: ['knife'],
    text: 'Throws a Knife at the nearest foe. The Knife pierces up to {pierce} foes.',
    base: {cd: 1, dmg: 13, n: 1, pierce: 2, speed: 430, range: 400},
    r2: ['+1 Knife', {n: '+1'}], r4: ['+1 Knife, +60% damage', {n: '+1', dmg: 1.6}], r5: ['Knives pierce every foe', {pierce: '+99'}],
    a: {id: 'bothways', name: 'Eyes Behind', text: '*Also throws the same Knives behind you.*'},
    b: {id: 'heartseeker', name: 'Heartseeker', scale: {best: 1}, text: 'Throws Razor Knife\'s Knives at the highest-HP foe in range instead of the nearest foe. *Razor Knife\'s damage grows from your highest power* instead of from Knife power. Your highest power is the one that counts for the most points at the moment you throw the Knife. Each Knife deals 25% more damage to every next foe it goes through.'}}),
  A('batblade', 'Bat-Blade', 'knife', 'blade', 'out and back', {scale: {knife: 1}, vs: 'Cross', first: true, makes: ['knife'],
    text: 'Throws a big boomerang blade at the nearest foe. The blade pierces every foe on the way out and again on the way back. It counts as a Knife.',
    base: {cd: 3, dmg: 22, r: 26, n: 1, range: 270, hang: 0},
    r2: ['+1 blade', {n: '+1'}], r4: ['Twice the damage', {dmg: 2}], r5: ['The blade stops at the far end for 1 second and keeps hitting foes there', {hang: '+1'}],
    a: {id: 'longwayround', name: 'The Long Way Round', scale: {best: .5, knife: .5}, text: '*The blade circles around you once before it comes back*, and hits every foe in its path. The blade\'s damage also grows from your highest power, the one that counts for the most points when you use the ability.'},
    b: {id: 'caught', name: 'Caught', text: 'When the blade comes back to you, *you throw it again at the nearest foe* for 60% damage. You don\'t throw it a third time. The cooldown starts with the first throw.'}}),
  A('flock', 'Small Hours', 'knife', 'blade', 'homing', {scale: {knife: 1}, vs: 'Runetracer', first: true, makes: ['knife'],
    text: 'Throws {n} small homing blades. Each blade hits up to {hits} foes, one after another. The blades count as Knives.', also: {mark: 'The blades target Marked foes first.'},
    base: {cd: 3, dmg: 11, n: 3, hits: 3, speed: 330},
    r2: ['+1 blade', {n: '+1'}], r4: ['+3 hits per blade, +60% damage', {hits: '+3', dmg: 1.6}], r5: ['+2 blades', {n: '+2'}],
    a: {id: 'tasteforit', name: 'A Taste for It', text: 'Each time a blade hits a foe, that blade deals 25% more damage from then on.'},
    b: {id: 'homeroost', name: 'Home to Roost', text: 'After their last hit, *the blades orbit you for 3 seconds* and deal 70% damage to foes they touch.'}}),
  // ───────────── SLASH
  A('shadowslash', 'Shadow Slash', 'slash', 'blade', 'wide arc', {scale: {slash: 1}, vs: 'Whip', first: true, makes: ['slash'],
    text: 'Slashes every foe in a wide arc toward the nearest foe.', also: {shadow: 'Your Shadows attack at the same time, and their attacks count as Slashes.'},
    base: {cd: 1.35, dmg: 14, r: 126, arc: 2.3, back: 0},
    r2: ['20% further, +30% damage', {r: 1.2, dmg: 1.3}], r4: ['Twice the damage', {dmg: 2}], r5: ['*Also Slashes behind you*', {back: '+1'}],
    a: {id: 'crosscut', name: 'Cross Cut', text: '*Slashes a second time* in the same direction, 40% further, for 80% damage.'},
    b: {id: 'longnight', name: 'Long Reach', text: 'Reaches 35% further. Foes in the outer 40% of its range take 50% more damage.'}}),
  A('bladehalo', 'Blade Halo', 'slash', 'cover', 'ring around you', {scale: {slash: 1}, vs: 'Garlic and King Bible', first: true, makes: ['slash'],
    text: 'Slashes every foe around you twice with a ring of blades. The first Slash also knocks them back.', also: {shadow: 'Your Shadows\' attacks count as Slashes.'},
    base: {cd: 4, dmg: 17, r: 138},
    r2: ['20% wider, +30% damage', {r: 1.2, dmg: 1.3}], r4: ['Twice the damage', {dmg: 2}], r5: ['*Slashes four times instead of twice*', {}],
    a: {id: 'heldopen', name: 'Held Open', text: '*The ring stays out for 2 seconds* and keeps Slashing foes at its edge for 60% damage.'},
    b: {id: 'keepaway', name: 'Keep Away', text: 'Knocks foes back twice as far and *slows them by 50%* for 2 seconds. Bosses are slowed by 20%.'}}),
  A('cutthroat', 'Cutthroat', 'slash', 'blade', 'one foe right next to you', {first: true, makes: ['slash'], scale: {slash: 1},
    text: 'Slashes the highest-HP foe right next to you, and only that foe. *If that foe dies, you can use Cutthroat again at once.*',
    base: {cd: 1.7, dmg: 75, r: 118},
    r2: ['+40% damage', {dmg: 1.4}], r4: ['Twice the damage', {dmg: 2}], r5: ['*Slashes the 2 highest-HP foes instead of 1*', {}],
    a: {id: 'frombehind', name: 'From Behind', text: '*Deals double damage to a foe you haven\'t hit in the last 3 seconds.*'},
    b: {id: 'nowitnesses', name: 'No Witnesses', scale: {slash: .7, best: .4}, text: 'When the foe dies, *you Slash every foe near the body* for 60% damage. Cutthroat\'s damage also grows from your highest power, the one that counts for the most points when you use the ability.'}}),
  // ───────────── SHADOW
  A('shadowstep', 'Shadow Step', 'shadow', 'cover', 'dash', {scale: {slash: .5, shadow: .5}, first: true, makes: ['shadow', 'slash'],
    text: 'Dashes the way you are walking when 2 foes are near you or 1 is right next to you. Slashes every foe in your path and leaves a Shadow where you started. *You are invincible during the dash.*',
    base: {cd: 5, dmg: 20, len: 135, w: 46},
    r2: ['+40% damage, 25% further', {dmg: 1.4, len: 1.25}], r4: ['Twice the damage, 25% wider', {dmg: 2, w: 1.25}], r5: ['*Also leaves a Shadow where the dash ends*', {}],
    a: {id: 'ambush', name: 'Welcoming Party', scale: {shadow: 1}, text: '*The Shadow you leave attacks at once* for double damage.'},
    b: {id: 'nobodythere', name: 'Nobody There', text: '*You stay invincible for 1 second* after the dash.'}}),
  A('shadowanchor', 'Shadow Anchor', 'shadow', 'trap', 'throws Knives by itself', {scale: {shadow: 1}, vs: 'Peachone', first: true, makes: ['shadow'], uses: ['knife'],
    text: 'Leaves a Shadow for {life} seconds. The Shadow throws a Knife at the nearest foe every {rate} seconds. 3 of its Knives count as 1 of yours toward your next keen Knife.', also: {slash: 'This Shadow\'s attacks count as Slashes.'},
    base: {cd: 6, dmg: 15, life: 5, rate: .8, pierce: 2, n: 1},
    r2: ['The Shadow lasts 2 seconds longer', {life: '+2'}], r4: ['Twice the damage, and its Knives pierce 1 more foe', {dmg: 2, pierce: '+1'}], r5: ['Leaves two Shadows', {n: '+1'}],
    a: {id: 'openhand', name: 'Open Hand', scale: {knife: .5, shadow: .5}, text: 'Throws *3 Knives in a fan* instead of 1, for 60% damage each. The damage also grows from your Knife power.'},
    b: {id: 'decoy', name: 'Decoy', text: '*Foes near this Shadow go for the Shadow* instead of you. Doesn\'t work on bosses.'}}),
  A('smoke', 'Smoke Canister', 'shadow', 'cover', 'the biggest crowd', {scale: {shadow: 1}, vs: 'Santa Water', first: true, makes: ['shadow'],
    text: 'Throws a smoke grenade at the biggest crowd. The smoke damages foes inside, slows them by 50% and halves the damage they deal to you. Smoke Canister also leaves a Shadow in the smoke.', also: {slash: 'This Shadow\'s attacks count as Slashes.', mark: 'Foes still inside when the smoke ends are Marked.'},
    base: {cd: 7, dmg: 5, r: 92, life: 4, n: 1},
    r2: ['20% wider, +40% damage', {r: 1.2, dmg: 1.4}], r4: ['Twice the damage, 1 second longer', {dmg: 2, life: '+1'}], r5: ['Throws two smoke grenades', {n: '+1'}],
    a: {id: 'choke', name: 'Choke', text: 'Foes take 20% more damage from the smoke for every half second they stay in it, up to 8 times.'},
    b: {id: 'vanish', name: 'Vanish', text: '*The smoke goes off on you and follows you.* For 1.5 seconds, every foe goes for the Shadow instead of you. After that, only foes near the Shadow do. Doesn\'t work on bosses.'}}),
  // ───────────── MARK
  A('deathmark', 'Death Mark', 'mark', 'trap', 'the highest-HP foe', {scale: {mark: 1}, first: true, makes: ['mark', 'detonate'],
    text: 'Marks the highest-HP foe near you and the {n} foes closest to it. Each Mark starts with {dmg} stored damage. *The highest-HP foe\'s Mark Detonates* after 4 seconds.', unit: 'stored in each Mark',
    base: {cd: 4.5, dmg: 21, n: 4, range: 420},
    r2: ['+3 foes', {n: '+3'}], r4: ['Twice the damage, +3 foes', {dmg: 2, n: '+3'}], r5: ['*These Marks store twice as much damage*', {}],
    a: {id: 'grudge', name: 'Grudge', text: '*The highest-HP foe\'s Mark never runs out*, but no longer Detonates by itself. Each time Death Mark Marks that foe again, the foe takes all the damage stored in that Mark.'},
    b: {id: 'wordgetsround', name: 'Word Gets Round', text: 'When a Marked foe dies, *its Mark jumps to the nearest foe without one*. The Mark keeps half its stored damage and the time it had left.'}}),
  A('grapple', 'Grapple Line', 'mark', 'trap', 'a line', {scale: {mark: 1}, first: true, makes: ['mark'],
    text: 'Fires a grappling line through the biggest group of foes. Pulls every foe hit together and Marks them. Each Mark starts with {dmg} stored damage.', also: {detonate: 'Foes that already have a Mark Detonate first.'}, unit: 'stored in each Mark',
    base: {cd: 4.5, dmg: 26, len: 330, w: 44},
    r2: ['25% longer, +35% damage', {len: 1.25, dmg: 1.35}], r4: ['Twice the damage, 40% wider', {dmg: 2, w: 1.4}], r5: ['*Also fires a line behind you*', {}],
    a: {id: 'reeledin', name: 'Reeled In', text: '*Stuns every foe hit for 1.5 seconds*, bosses for 0.3 seconds.'},
    b: {id: 'tripwire', name: 'Tripwire', text: '*The line stays on the ground for 4 seconds.* Foes that touch it are stunned for half a second and Marked, with half the stored damage.'}}),
  // ───────────── DETONATE
  A('blackout', 'Blackout', 'detonate', 'trap', 'a wide AoE around you', {scale: {mark: .5}, vs: 'Pentagram', makes: ['detonate'], uses: ['mark'], needs: ['mark'],
    text: '*Detonates every Mark in a wide AoE around you.* Mark power makes it wider. If fewer than {wait} foes are Marked, Blackout first Marks every foe near you.', unit: 'stored in each Mark',
    base: {cd: 8, dmg: 12, wait: 4, r: 170, far: 280, boost: 1},
    r2: ['Its Detonations deal 30% more damage', {boost: 1.3}], r4: ['Its Detonations deal 40% more damage', {boost: 1.4}], r5: ['*Marks every foe near you 1 second later*', {}],
    a: {id: 'pitchdark', name: 'Pitch Dark', text: '*Blackout also stuns every foe in its AoE for 1.5 seconds*, bosses for 0.3 seconds.'},
    b: {id: 'slowfuse', name: 'Slow Fuse', text: '*Every Mark that Blackout Detonates goes off a second time* 1 second later, at half strength.'}}),
  A('hollowcloak', 'Hollow Cloak', 'detonate', 'cover', 'blocks a hit', {scale: {mark: 1}, vs: 'Laurel', makes: ['detonate'], uses: ['mark'], needs: ['mark'],
    text: '*The cloak blocks the next hit on you.* When it blocks a hit, the cloak damages every foe around you, knocks those foes back and Detonates their Marks. You are then invincible for {safe} second.', also: {slash: 'The cloak\'s blow counts as a Slash.'},
    base: {cd: 10.5, dmg: 44, r: 150, guards: 1, safe: 1},
    r2: ['20% wider, +40% damage', {r: 1.2, dmg: 1.4}], r4: ['Blocks two hits', {guards: '+1'}], r5: ['Ready again 3 seconds sooner', {cd: '-3'}],
    a: {id: 'nothinginside', name: 'Nothing Inside', text: '*Marks every foe that survives the AoE.*'},
    b: {id: 'givenback', name: 'Given Back', text: 'You heal 12 HP every time the cloak blocks a hit.'}}),
  // ───────────── VEIL
  A('fade', 'Fade', 'veil', 'cover', 'where you stand', {first: true, makes: ['veil'], scale: {veil: 1},
    text: '*When 3 foes are close to you, you are Veiled for {life} seconds.* As the Veil starts, blades cut every foe around you for {dmg} damage.',
    base: {cd: 7, dmg: 54, r: 120, life: 2},
    r2: ['20% wider, +40% damage', {r: 1.2, dmg: 1.4}], r4: ['Twice the damage, and the Veil lasts half a second longer', {dmg: 2, life: '+.5'}], r5: ['Ready again 2 seconds sooner', {cd: '-2'}],
    a: {id: 'lastseen', name: 'Last Seen Here', text: 'When Fade\'s Veil ends, *blades cut every foe around the spot where you used Fade* for double damage.'},
    b: {id: 'coldtrail', name: 'Cold Trail', text: '*Every foe you kill while Veiled makes that Veil last a quarter second longer*, up to 2 seconds.'}}),
  A('outofnowhere', 'Out of Nowhere', 'veil', 'blade', 'one foe after another', {first: true, makes: ['veil'], scale: {veil: 1},
    text: 'Strikes {n} foes near you, one after another. *After the last strike, you are Veiled for {life} seconds.*',
    base: {cd: 4, dmg: 66, n: 3, range: 230, life: 1},
    r2: ['+1 strike, +20% damage', {n: '+1', dmg: 1.2}], r4: ['+1 strike, +60% damage', {n: '+1', dmg: 1.6}], r5: ['+2 strikes', {n: '+2'}],
    a: {id: 'pickthemoff', name: 'Pick Them Off', text: 'Strikes foes that stand alone first, and *deals double damage to a foe with no other foe next to it*.'},
    b: {id: 'overkill', name: 'Personal', scale: {veil: .6, best: .5}, text: '*All strikes hit the highest-HP foe near you.* The damage also grows from your highest power, the one that counts for the most points when you use the ability.'}}),
  A('lightsout', 'Lights Out', 'veil', 'trap', 'the biggest crowd', {first: true, makes: ['veil'], scale: {veil: 1},
    text: 'Puts out the light over the biggest crowd for {life} seconds. The dark deals {dmg} damage every half second to foes in it. *While you stand in it, you are Veiled.*',
    base: {cd: 7, dmg: 6, r: 105, life: 4},
    r2: ['20% wider, +30% damage', {r: 1.2, dmg: 1.3}], r4: ['Twice the damage', {dmg: 2}], r5: ['The dark stays 2 seconds longer', {life: '+2'}],
    a: {id: 'blindfold', name: 'Blind', text: '*Foes in the dark are 40% slower and deal half damage to you.* Bosses are 15% slower.'},
    b: {id: 'spreadingdark', name: 'It Spreads', text: '*The dark gets a little wider with every foe that dies in it*, up to twice as wide.'}}),
  A('lastbreath', 'Last Breath', 'veil', 'trap', 'when a Veil ends', {makes: [], uses: ['veil'], needs: ['veil'], scarce: 3, scale: {veil: 1},
    text: '*When a Veil ends, strikes the highest-HP foe near you.* Deals 20% more damage for each foe you Ambushed during that Veil, up to 10 foes.',
    base: {cd: 3, dmg: 170, n: 1, range: 300},
    r2: ['+40% damage', {dmg: 1.4}], r4: ['Twice the damage', {dmg: 2}], r5: ['Strikes 2 foes', {n: '+1'}],
    a: {id: 'foregone', name: 'Foregone Conclusion', text: '*If the strike leaves the foe below 25% HP, the foe dies at once.* Doesn\'t work on bosses.'},
    b: {id: 'guiltbyassociation', name: 'Guilt by Association', text: '*Also strikes the 4 foes nearest to each foe that Last Breath strikes*, for half damage.'}}),
  // ───────────── the second dozen (26 December 2026), after the weapons of the games this one learns from. They stand at the end because the sheet of icons goes by this order
  A('whatgoesup', 'What Goes Up', 'knife', 'trap', 'the biggest crowd, later', {scale: {knife: 1}, first: true, makes: ['knife'],
    text: 'Throws {n} Knives into the air. *After 1.5 seconds all the Knives come down on the biggest crowd near you.* Each Knife hits every foe where it lands. If Knives from another use started to come down less than half a second earlier and no boss is near you, these Knives come down on another crowd at least half as big, if there is one.',
    base: {cd: 4, dmg: 45, n: 6, r: 72, wide: 40, waves: 1},
    r2: ['+2 Knives', {n: '+2'}], r4: ['+3 Knives, +60% damage', {n: '+3', dmg: 1.6}], r5: ['*The Knives come down twice*, half a second apart', {waves: '+1'}],
    a: {id: 'oneaddress', name: 'One Address', text: '*All the Knives come down on the highest-HP foe near you* instead of on a crowd, no matter how soon after another use.'},
    b: {id: 'leftstanding', name: 'Left Standing', text: '*The Knives stay in the ground for 3 seconds.* The first foe that touches a Knife takes half that Knife\'s damage, and that Knife is gone.'}}),
  A('upyoursleeve', 'Up Your Sleeve', 'knife', 'blade', 'when a foe comes close', {scale: {knife: 1}, first: true, makes: ['knife'],
    text: '*Hides a Knife up your sleeve every {cd} seconds, up to {n}.* When a foe comes close, you throw all the hidden Knives at that foe in a fan.', also: {veil: 'When a Veil starts, your sleeve is full at once.'},
    base: {cd: .6, dmg: 31, n: 5, r: 122, range: 330, pierce: 3},
    r2: ['Holds 3 more Knives', {n: '+3'}], r4: ['Twice the damage', {dmg: 2}], r5: ['Hides a Knife 35% faster', {cd: .74}],
    a: {id: 'fullsleeve', name: 'Full Sleeve', text: 'If your sleeve is full when you throw, *every Knife of that throw is keen* and deals double damage.'},
    b: {id: 'nothinguphere', name: 'Nothing up Here', scale: {knife: .6, best: .5}, text: '*After every throw, half the Knives you threw go back up your sleeve.* The damage also grows from your highest power, the one that counts for the most points when you throw the hidden Knives.'}}),
  A('downthehall', 'Down the Hall', 'slash', 'blade', 'a line of Slashes', {scale: {slash: 1}, first: true, makes: ['slash'],
    text: 'Slashes {n} times toward the nearest foe, *each time one step further away from you*.',
    base: {cd: 2.4, dmg: 22, n: 3, r: 62},
    r2: ['+30% damage, 15% wider', {dmg: 1.3, r: 1.15}], r4: ['Twice the damage', {dmg: 2}], r5: ['+2 Slashes', {n: '+2'}],
    a: {id: 'lastdoor', name: 'Last Door', text: '*The last Slash is twice as wide* and deals double damage.'},
    b: {id: 'meetinthemiddle', name: 'Meet in the Middle', scale: {slash: .6, best: .5}, text: '*The Slashes then come back to you* from the far end, for 60% damage. The damage also grows from your highest power, the one that counts for the most points when you use the ability.'}}),
  A('sameplacetwice', 'Same Place Twice', 'slash', 'blade', 'the same foe again', {scale: {slash: 1}, first: true, makes: ['slash'],
    text: 'Slashes the nearest foe and every foe right beside it. *Each Slash in a row on the same foe deals 15% more damage*, up to {most} times. The bonus starts over when that foe dies or gets out of range.',
    base: {cd: .8, dmg: 30, r: 58, range: 128, most: 5},
    r2: ['+30% damage', {dmg: 1.3}], r4: ['+60% damage', {dmg: 1.6}], r5: ['The bonus adds up 10 times instead of 5', {most: '+5'}],
    a: {id: 'takeitwithyou', name: 'Take It With You', text: '*When the foe dies, half the bonus goes on to the next foe.*'},
    b: {id: 'learnedthepattern', name: 'Learned the Pattern', text: 'While the bonus is at its highest, *the foe you are Slashing deals half damage to you*.'}}),
  A('tradingplaces', 'Trading Places', 'shadow', 'cover', 'you and your Shadow', {scale: {shadow: .7, slash: .4}, first: true, makes: ['shadow', 'slash'],
    text: '*When 5 foes or a boss are close, you swap places with your farthest Shadow.* You Slash every foe around your new spot, and that Shadow Slashes every foe around the spot you left. If you have no Shadow, you leave a new one and step to the emptiest spot near you.',
    base: {cd: 6, dmg: 62, r: 112},
    r2: ['+40% damage, 20% wider', {dmg: 1.4, r: 1.2}], r4: ['Twice the damage', {dmg: 2}], r5: ['Ready again 2 seconds sooner', {cd: '-2'}],
    a: {id: 'badtrade', name: 'Bad Trade', text: '*Foes around the place you left are stunned* for 1.2 seconds, bosses for 0.3 seconds.'},
    b: {id: 'neitherherenorthere', name: 'Neither Here nor There', scale: {shadow: .5, best: .6}, text: '*Foes near the place you left go for the Shadow there* for 2 seconds. Doesn\'t work on bosses. The damage also grows from your highest power, the one that counts for the most points when you use the ability.'}}),
  A('alltogether', 'All Together Now', 'shadow', 'blade', 'the highest-HP foe', {scale: {shadow: 1}, first: true, makes: ['shadow'],
    text: '*All your Shadows jump to the highest-HP foe near you* and attack it one after another for {dmg} damage each. The Shadows stay there. If you have no Shadow, one appears.', also: {slash: 'These attacks count as Slashes.'},
    base: {cd: 4, dmg: 160, hits: 1, range: 400},
    r2: ['+40% damage', {dmg: 1.4}], r4: ['Twice the damage', {dmg: 2}], r5: ['*Each Shadow attacks twice*', {hits: '+1'}],
    a: {id: 'taketurns', name: 'Take Turns', text: 'If the foe dies before all your Shadows have attacked, *the Shadows that are left jump to the next highest-HP foe near you*.'},
    b: {id: 'nowheretogo', name: 'Nowhere to Go', text: '*The foe is slowed by 15% for each Shadow that attacks it*, up to 60%, for 2 seconds. Bosses are slowed by half as much.'}}),
  A('redstring', 'Red String', 'mark', 'trap', 'between two foes', {scale: {mark: 1}, first: true, makes: ['mark'],
    text: '*Stretches a string between the {n} foes that are furthest apart* near you, for {life} seconds. Every half second, each foe the string touches takes {dmg} damage and is Marked. The string moves with the foes. If only one foe is near, you hold the other end.',
    base: {cd: 5, dmg: 25, n: 2, life: 3, w: 18, range: 330},
    r2: ['Connects 3 foes', {n: '+1'}], r4: ['Twice the damage, 1 second longer', {dmg: 2, life: '+1'}], r5: ['Connects 5 foes', {n: '+2'}],
    a: {id: 'pullittight', name: 'Pull It Tight', text: '*When the string\'s time is up, every foe the string touched is pulled toward the middle of the string.* Doesn\'t work on bosses.'},
    b: {id: 'itallconnects', name: 'It All Connects', text: '*The foes the string connects share their Marks:* while it lasts, 30% of the damage stored in one connected foe\'s Mark is also stored in the Marks of the others.'}}),
  A('pinned', 'Pinned to the Wall', 'mark', 'blade', 'the highest-HP foe', {scale: {mark: .7, knife: .5}, first: true, makes: ['mark'],
    text: '*Pins the highest-HP foe near you in place for {life} seconds* and Marks it. While it is pinned, its Mark stores twice as much. Bosses are only pinned for 0.3 seconds, but their Mark stores twice as much for the full time.',
    base: {cd: 3, dmg: 165, n: 1, life: 1.5, range: 400},
    r2: ['0.5 seconds longer, +30% damage', {life: '+.5', dmg: 1.3}], r4: ['Twice the damage, 0.5 seconds longer', {dmg: 2, life: '+.5'}], r5: ['Also pins the foe with the next highest HP', {n: '+1'}],
    a: {id: 'anexample', name: 'An Example', text: '*Other foes near the pinned foe are 40% slower* while it is pinned. Bosses are 15% slower.'},
    b: {id: 'twoforone', name: 'Two for One', text: '*The blade goes through the pinned foe and also pins the next foe behind it.*'}}),
  A('badfeeling', 'Bad Feeling', 'mark', 'cover', 'foes that stay near you', {scale: {mark: 1}, vs: 'Garlic', first: true, makes: ['mark'],
    text: '*Marks every foe that has been near you for {wait} seconds.* Each Mark starts with {dmg} stored damage. Foes near you are 20% slower, bosses 10%.', unit: 'stored in each Mark',
    base: {cd: 1, dmg: 32, r: 128, wait: 1},
    r2: ['20% wider, +30% damage', {r: 1.2, dmg: 1.3}], r4: ['Twice the damage, 15% wider', {dmg: 2, r: 1.15}], r5: ['*Marks foes that have been near you for half a second* instead of 1', {wait: .5}],
    a: {id: 'getout', name: 'Get Out', text: '*Foes Marked this way deal 30% less damage to you.*'},
    b: {id: 'itfollowsthem', name: 'It Follows Them', text: '*When a foe Marked this way dies, its Mark jumps to the nearest foe without one.* The Mark keeps half its stored damage.'}}),
  A('wireddoor', 'Wired Door', 'detonate', 'trap', 'where you stand', {scale: {mark: 1}, vs: 'Mine', makes: ['detonate'], uses: ['mark'], needs: ['mark'],
    text: 'Leaves a wire where you stand. *When 3 foes or a boss are close to the wire, the wire goes off:* it deals {dmg} damage to every foe around it and Detonates their Marks. A wire waits for 12 seconds. You can have {n} at a time.',
    base: {cd: 3, dmg: 95, r: 104, n: 2, stay: 12},
    r2: ['20% wider, +40% damage', {r: 1.2, dmg: 1.4}], r4: ['+1 wire, twice the damage', {n: '+1', dmg: 2}], r5: ['+2 wires, and wires wait until foes set them off', {n: '+2', stay: '+999'}],
    a: {id: 'onesetsoffthenext', name: 'One Sets Off the Next', text: '*When a wire goes off, the nearest other wire goes off too*, a third of a second later.'},
    b: {id: 'heldatthedoor', name: 'Held at the Door', text: '*When foes set off a wire, it first stuns every foe around it for 1.5 seconds*, bosses for 0.3 seconds. The wire goes off 1 second later.'}}),
  A('chainletter', 'Chain Letter', 'detonate', 'blade', 'from Mark to Mark', {scale: {mark: .5}, makes: ['detonate'], uses: ['mark'], needs: ['mark'],
    text: '*Detonates the nearest Mark, then the Mark nearest to that one, and so on*, up to {n} Marks. Each Detonation deals 10% more damage than the last (15% from rank 4). If no Mark is left before {n} Detonations, each Detonation that is left over hits the last foe again, up to 8 times. Each of those hits deals half the damage of a Detonation on that foe, without the 10% (15% from rank 4) increases and without the Boon "Patience". If fewer than 3 foes near you are Marked, Chain Letter first Marks the 3 nearest foes that have no Mark.', unit: 'stored in each Mark',
    base: {cd: 3.2, dmg: 24, n: 4, more: .1, boost: 1.25, range: 360},
    r2: ['+2 Marks', {n: '+2'}], r4: ['+3 Marks, and each Detonation deals 15% more damage than the last', {n: '+3', more: 1.5}], r5: ['*Starts with the Mark near you that stores the most damage*, and each Detonation deals 20% more damage', {boost: 1.2}],
    a: {id: 'returnaddress', name: 'Return Address', text: 'If there are still Marks near the last foe when Chain Letter ends, *Chain Letter goes on through up to {n} more Marks*. Each of those Detonations deals half damage. If there is no Mark left near the last foe when Chain Letter ends, Chain Letter hits that foe {n} times instead, at most 8. The hits on the last foe are not halved again.'},
    b: {id: 'passiton', name: 'Pass It On', text: 'If there is no Mark left near you when Chain Letter ends, *it Marks the last foe it hit, if that foe survived, and the foes nearest to that spot*, 5 in all. Each Mark starts with {dmg} stored damage.'}}),
  A('trapdoor', 'Trapdoor', 'veil', 'trap', 'the nearest foes', {scale: {veil: 1}, first: true, makes: ['veil'],
    text: 'When 3 foes are near you, *you are Veiled for 1 second, and the {n} foes nearest to you fall into the dark for 2 seconds*, where nothing can hit them. The foes come back at the spot where your Veil started, take {dmg} damage and are stunned for 1 second. Your next hit on each of them is an Ambush. Bosses don\'t fall.',
    base: {cd: 6.5, dmg: 46, n: 4, r: 210},
    r2: ['+2 foes, +30% damage', {n: '+2', dmg: 1.3}], r4: ['+3 foes, twice the damage', {n: '+3', dmg: 2}], r5: ['Ready again 2 seconds sooner', {cd: '-2'}],
    a: {id: 'longwaydown', name: 'Long Way Down', text: '*Foes that are below 30% HP when they come back die at once.*'},
    b: {id: 'downwiththem', name: 'Down With Them', text: '*You stay Veiled until the foes that fell are back.*'}}),
];

// The manifesto's fifteen boons, all of them, under their own names, and the rest made on 25 and 26 December 2026, so that a build is a choice.
//   link    joins two keywords: what one does sets off the other      deep   works on one keyword
//   type    works on every Attack, Trap or Defense, whatever its keywords, or on how mixed a build is: these fit a build that had to change its mind
//   own     made for one ability, and only offered while you have it: three for each of five abilities, so that one lucky find can become the build
//   change  bends the whole build, and costs something
// `sure`: what it does is a number that always counts, so it never "goes off"
const link = (id, name, keys, text, o) => ({id, name, who: 'nightveil', kind: 'link', keys, text, ...o});
const deep = (id, name, key, text, o) => ({id, name, who: 'nightveil', kind: 'deep', keys: [key], text, ...o});
const kind = (id, name, types, text, o) => ({id, name, who: 'nightveil', kind: 'type', keys: [], types, text, ...o});
const turn = (id, name, from, to, text) => ({id, name, who: 'nightveil', kind: 'turn', keys: [from, to], text, turn: {from, to, share: N.half}, sure: true});
// what a Boon says besides its text while he has One Big Knife, after the words "With One Big Knife:"
const BIG_NOTE = {
  oneforyou: 'this works. You still throw separate Knives, one at each of those foes, and each of them is huge and pierces every foe.',
  mirrorblades: 'each Shadow throws a Knife of normal size for 60% of your huge Knife\'s damage.',
  pressganged: 'this works. Each of these Knives is huge and pierces every foe.',
  fromthedark: 'a huge Knife uses up only 1 of the 5.', followthrough: 'a huge Knife uses up only 1 of the 3.',
  underthetable: 'these Knives keep their normal size and pierce no more foes than usual.', hairtrigger: 'these Knives keep their normal size and pierce no more foes than usual.', babyteeth: 'these 4 Knives keep their normal size and pierce no more foes than usual. Each deals 60% of the damage of your one blade.', calledback: 'the second Bat-Blade deals 60% of the damage of your one blade.',
  nowarning: 'your huge Knives already pierce every foe, so this Boon doesn\'t change them. It still works on Knives of normal size.',
};
const often = (w, a) => a && w.steadyOn(a) ? `${a.def.name} never stops, so every 3 seconds count as one use.` : '';
const tie = (id, name, keys, text, o) => ({id, name, who: 'nightveil', kind: 'tie', tie: true, keys, text, ...o});
const only = (own, role, id, name, keys, text, o) => ({id, name, who: 'nightveil', kind: 'own', own, role, keys, text, ...o});          // one ability as the build. role: more (it comes back more often), sets (it sets something else off), by (something else sets it off)
const change = (id, name, keys, text, cost, o) => ({id, name, who: 'nightveil', kind: 'change', keys, text, cost, ...o});
export const FIGHT = {onlyone: 'legion', legion: 'onlyone', countdown: 'openaccount', openaccount: 'countdown', onebigknife: 'deadstop', deadstop: 'onebigknife', onename: 'secondopinion', secondopinion: 'onename'};          // they undo each other: with one, the other is never offered
export const AUGMENTS = [
  link('conjurersedge', "Conjurer's Edge", ['knife', 'shadow'], 'Every {nth} Knife is keen. *Keen Knives leave a Shadow* next to the first foe they hit.'),
  link('pressganged', 'Press-Ganged', ['shadow', 'knife'], '*Your Shadows each throw a Knife every second* at the nearest foe. 3 of these count as 1 of yours toward your next keen Knife.'),
  link('mirrorblades', 'Mirror Blades', ['knife', 'shadow'], 'When you throw a Knife, *every Shadow throws one at the same foe* for 60% damage. The Knives your Shadows throw this way don\'t count toward your next keen Knife.', {note: w => w.abilities?.some(a => a.id === 'whatgoesup' && a.ult) ? `What Goes Up never stops, so your Shadows throw for it ${w.aug.onegoodtrick && w.tied.onegoodtrick === 'whatgoesup' ? 'twice' : 'once'} a second.` : ''}),
  link('brandingthrow', 'Branding Throw', ['knife', 'mark'], 'Every {nth} Knife is keen. *Keen Knives Mark every foe they hit.*'),
  link('cutdeep', 'Cut Deep', ['slash', 'mark'], '*Your Slashes Mark every foe they hit*, at most once every 3 seconds per foe.'),
  link('fuse', 'Fuse', ['slash', 'detonate'], '*Your Slashes Detonate Marked foes.*'),
  link('afterimageedge', 'Afterimage Edge', ['slash', 'shadow'], '*Your Shadows Slash twice each time*, with 30% more range. The Knives they throw and the foes they dash through get nothing extra.'),
  link('crossfire', 'Crossfire Doctrine', ['knife', 'shadow'], 'When you and a Shadow hit the same foe within 1 second, *the stronger of the two hits lands on that foe a second time*. At most once a second per foe.'),
  link('hollowreckoning', 'Hollow Reckoning', ['shadow', 'detonate'], '*When a Shadow disappears, it Detonates every Mark near it.*'),
  link('massgrave', 'Mass Grave', ['mark', 'detonate'], '*Marked foes Detonate when they die*, at half strength. Chains up to 3 times, and at most 10 a second.'),
  deep('legion', 'Legion', 'shadow', '*Your abilities leave 2 Shadows instead of 1.* You can have 2 more Shadows at a time. Some Unleashed abilities still leave only 1.'),
  deep('thelongdark', 'The Long Dark', 'shadow', 'Your Shadows last 3 seconds longer.'),
  deep('markedmemory', 'Marked Memory', 'mark', 'Marks store an extra 20% of the damage the foe takes.'),
  deep('chainreaction', 'Chain Reaction', 'detonate', 'When a Detonation kills a Marked foe, *the 2 nearest Marks Detonate too*, at half strength.'),
  deep('pyre', 'Pyre', 'detonate', 'Detonations have a 30% bigger AoE and *leave burning ground* for 2 seconds.'),

  // ── not from the manifesto
  link('followthrough', 'Follow Through', ['knife', 'slash'], 'When a Slash hits 5 or more foes, *your next 3 Knives are keen* and deal double damage. At most once every 2 seconds.'),
  link('openedup', 'Opened Up', ['slash', 'knife'], 'Every {nth} Knife is keen. *Keen Knives also Slash every foe* around the first foe they hit for 60% of their damage. At most twice a second.'),
  link('pinpulled', 'Pin Pulled', ['knife', 'detonate'], 'Every {nth} Knife is keen. *Keen Knives Detonate every Marked foe they hit.*'),
  link('silentwitness', 'Silent Witness', ['mark', 'shadow'], 'When a Marked foe dies, *it leaves a Shadow*. At most once every 2 seconds.'),
  link('countdown', 'Countdown', ['mark', 'detonate'], '*Marks Detonate when they run out*, at half strength.'),
  link('openwound', 'Open Wound', ['mark', 'slash'], 'Marks *store all the damage from Slashes* instead of only part of it.'),
  link('flinch', 'Flinch', ['shadow', 'detonate'], 'When a foe Detonates near a Shadow, *that Shadow attacks at once*. At most once a second per Shadow.'),
  deep('honed', 'Honed', 'knife', 'Every {nth} Knife is keen. Keen Knives deal triple damage instead of double.', {sure: true}),
  deep('goodarm', 'Good Arm', 'knife', 'Every {nth} Knife is keen. When a keen Knife kills a foe, *your next Knife is keen too*.'),
  deep('crowdwork', 'Crowd Work', 'slash', 'Slashes that hit 5 or more foes deal 60% more damage instead of 25%, and *knock those foes back*.'),
  deep('andagain', 'And Again', 'slash', 'When a Slash kills 3 or more foes, *that Slash hits the surviving foes a second time*.'),
  // Shadows that come for one cut, called by what you do instead of by an ability
  deep('footsteps', 'Footsteps', 'shadow', 'Every 1.5 seconds you walk, *a Shadow steps out behind you*, attacks once and disappears.'),
  deep('behindyou', 'Right Behind You', 'shadow', 'When a foe hits you, *3 Shadows appear around you*, attack once and disappear.'),
  deep('standin', 'Stand-In', 'shadow', 'When a foe would hit you, *your oldest Shadow takes the hit instead* and disappears. At most once every 8 seconds.'),
  deep('restless', 'Restless', 'shadow', '*Your Shadows chase the nearest foe* instead of standing still.', {sure: true}),
  deep('interest', 'Compound Interest', 'mark', 'The damage stored in a Mark grows by 15% every second.', {sure: true}),
  deep('heavyconscience', 'Heavy Conscience', 'mark', 'Marked foes are 30% slower and deal half damage to you.', {sure: true}),
  deep('shellshock', 'Shell Shock', 'detonate', '*Detonations stun every foe they hit* for half a second. At most once every 3 seconds per foe. Doesn\'t work on bosses.'),
  deep('patience', 'Patience', 'detonate', 'Detonations deal 25% more damage for every second the Mark was on the foe, up to 100% more.'),
  kind('openingmove', 'Opening Move', ['blade'], 'Your Attack abilities deal 60% more damage to foes at full HP.'),
  kind('setup', 'Set-Up', ['trap', 'blade'], 'After you use a Trap ability, your Attack abilities deal 40% more damage for 2 seconds. A Trap ability only counts when it goes off by itself, not when another Boon sets it off.'),
  kind('exitstrategy', 'Exit Strategy', ['cover'], 'Using a Defense ability *takes 1 second off the cooldown of all your Attack and Trap abilities*. A Defense ability only counts when it goes off by itself, not when another Boon sets it off.'),
  kind('allangles', 'All Angles', ['blade', 'trap', 'cover'], 'You deal 20% more damage while you have an Attack, a Trap and a Defense ability.', {sure: true}),
  kind('manyfaces', 'Many Faces', [], 'You deal 7% more damage for each keyword you have.', {sure: true}),
  // ── the Veil
  link('fromthedark', 'From the Dark', ['knife', 'veil'], 'When a Veil starts, *your next 5 Knives are keen* and deal double damage.'),
  link('cutandrun', 'Cut and Run', ['slash', 'veil'], 'While you are Veiled, *your first 2 Slashes on each foe are both Ambushes*, instead of only the first. Your Slashes also reach 30% further.'),
  link('takemyplace', 'Take My Place', ['shadow', 'veil'], '*When a Veil starts, you leave a Shadow* where you stand. When the Veil is over, foes near that Shadow still go for the Shadow instead of you. Bosses don\'t.'),
  link('neversawit', 'Never Saw It Coming', ['mark', 'veil'], '*Your Ambushes Mark the foe they hit*, and all the damage of that Ambush is stored in the Mark, on top of what a Mark normally stores.'),
  link('bothsides', 'Both Sides', ['shadow', 'veil'], 'When you Ambush a foe, *a Shadow appears behind that foe and attacks once*, then disappears. At most 3 times for each Veil.'),
  deep('coldopen', 'Cold Open', 'veil', 'Your Ambushes deal triple damage instead of double.', {sure: true}),
  deep('unseen', 'Unseen', 'veil', 'Your Veils last 1 second longer, except the ones from Lights Out and Wait for It. *Nothing can hurt you in the first half second of a Veil.*', {sure: true}),
  // ── a lot of one power, for something you will miss
  change('nothingelse', 'Nothing Else Matters', ['knife'], '+45 Knife power.', 'Your AoE is 20% smaller.', {sure: true, attr: {knife: 45}}),
  change('bloodprice', 'Blood Price', ['slash'], '+45 Slash power.', 'You have 40 less max HP.', {sure: true, attr: {slash: 45}}),
  change('halfhere', 'Half Here', ['shadow'], '+45 Shadow power.', 'You walk 15% slower.', {sure: true, attr: {shadow: 45}}),
  change('obsession', 'Obsession', ['mark'], '+45 Mark power.', 'All your abilities take 15% longer to come back.', {sure: true, attr: {mark: 45}}),
  change('nothingbutnight', 'Nothing but Night', ['veil'], '+45 Veil power.', 'Foes deal 20% more damage to you.', {sure: true, attr: {veil: 45}}),
  // ── half of one power counts as another too
  turn('doubleedged', 'Double-Edged', 'knife', 'slash', '*Half your Knife power also counts as Slash power.*'),
  turn('samehand', 'The Same Hand', 'slash', 'shadow', '*Half your Slash power also counts as Shadow power.*'),
  turn('longmemory', 'Long Memory', 'shadow', 'mark', '*Half your Shadow power also counts as Mark power.*'),
  turn('quiethands', 'Quiet Hands', 'veil', 'knife', '*Half your Veil power also counts as Knife power.*'),
  turn('perfectalibi', 'Perfect Alibi', 'mark', 'veil', '*Half your Mark power also counts as Veil power.*'),
  change('onlyone', 'Only One', ['shadow'], 'Your Shadow *lasts forever* and deals triple damage.', 'Your abilities can only have 1 Shadow at a time. Unleashed abilities can have more.', {sure: true}),
  change('openaccount', 'Open Account', ['mark'], '*Marks never run out* and keep storing damage.', 'Foes no longer take the stored damage after 4 seconds. The stored damage only hits the nearest foe, when the Marked foe dies.', {sure: true, also: {detonate: 'You can still Detonate them.'}}),
  change('deadstop', 'Dead Stop', ['knife'], 'Your Knives deal triple damage.', 'Your Knives no longer pierce. Each Knife stops at the first foe it hits. Doesn\'t change the abilities Bat-Blade and What Goes Up.', {sure: true}),
  change('closework', 'Close Work', ['slash'], 'Your Slashes deal double damage.', 'Your Slashes have 25% less range.', {sure: true, also: {shadow: 'This also applies to your Shadows\' attacks.'}}),
  change('unhooded', 'Unhooded', [], 'You deal 35% more damage.', 'You take 50% more damage.', {sure: true}),
  // ── the second big batch, 26 December 2026
  link('nowarning', 'No Warning', ['knife', 'veil'], '*While you are Veiled, the Knives you throw pierce every foe.*'),
  link('underthetable', 'Under the Table', ['shadow', 'knife'], '*When a Shadow disappears, it throws a Knife at each of the 3 nearest foes.* These Knives don\'t count toward your next keen Knife.'),
  link('samefootwork', 'Same Footwork', ['slash', 'shadow'], 'When one of your Slashes hits 5 or more foes, *the Shadow nearest to you Slashes every foe around itself* for 60% of that Slash\'s damage. At most once a second.'),
  link('reopened', 'Reopened', ['slash', 'detonate'], '*Your Slashes deal double damage to foes that a Detonation hit in the last 2 seconds.*'),
  link('whichone', 'Which One', ['shadow', 'veil'], '*Your Shadows attack twice as fast while you are Veiled.*'),
  link('sameenemy', 'Same Enemy', ['shadow', 'mark'], '*The attacks of your Shadows store twice as much damage in a Mark.* Knives from your Shadows fly at Marked foes first.'),
  link('followthestring', 'Follow the String', ['knife', 'mark'], '*When a Knife hits a Marked foe, it turns toward the nearest other Marked foe.* At most 6 times for each Knife, and it doesn\'t pierce more foes than before.'),
  link('holdstill', 'Hold Still', ['mark', 'slash'], 'Your Slashes deal 1% more damage to a Marked foe for every 10 damage stored in its Mark, up to 75% more.'),
  link('paranoia', 'Paranoia', ['mark', 'veil'], '*While you are Veiled, Marked foes attack each other.* Each one hits the foe nearest to it once a second. Doesn\'t work on bosses.'),
  link('hairtrigger', 'Hair Trigger', ['detonate', 'knife'], '*Every Detonation throws a Knife* at the nearest foe without a Mark. At most 6 Knives a second. These Knives don\'t count toward your next keen Knife.'),
  link('lightsgoout', 'Lights Go Out', ['detonate', 'veil'], 'When 5 Marks Detonate within 1 second, *you are Veiled for 1.5 seconds*. At most once every 6 seconds.'),
  link('whereiwantyou', 'Right Where I Want You', ['veil', 'slash'], '*When a Veil starts, every foe near you is pulled in around you* and stunned for half a second. Doesn\'t work on bosses.'),
  link('bodydouble', 'Body Double', ['shadow', 'detonate'], 'When a Detonation kills a foe near a Shadow, *that Shadow lasts half a second longer*, up to 5 seconds longer in all.'),
  link('keepthereceipt', 'Keep the Receipt', ['mark', 'knife'], 'When a Mark runs out or a Marked foe dies, *your next Knife is keen*. At most once every half second.'),
  deep('longshot', 'Long Shot', 'knife', 'Your Knives deal more damage the further they have flown, up to 60% more at the end of their range.', {sure: true}),
  deep('redcarpet', 'Red Carpet', 'slash', 'Each foe a Slash kills makes your Slashes reach 1% further, up to 40%. *You lose the whole bonus when a foe hits you.*'),
  deep('longershadows', 'Longer Shadows', 'shadow', 'Your Shadows deal 12% more damage and reach 5% further for every second they have been there, up to 8 seconds.', {sure: true}),
  deep('secondopinion', 'Second Opinion', 'mark', '*The highest-HP foe on screen gets two Marks at a time instead of one.* Both store the damage it takes.', {sure: true}),
  deep('smallprint', 'Small Print', 'detonate', '*Your Detonations also take 4% of the max HP* of the Marked foe. Bosses lose 0.2%, at most once a second.'),
  deep('slowexhale', 'Slow Exhale', 'veil', '*Your Veils run out half as fast while you stand still.*', {sure: true}),
  deep('quietwork', 'Quiet Work', 'veil', '*Each foe you kill with an Ambush heals you for 1 HP*, up to 6 HP for each Veil.'),
  // ── one ability as the build
  only('shadowstep', 'more', 'dooropen', 'Leave the Door Open', ['shadow'], '*Each time one of your Shadows disappears, Shadow Step is ready 0.8 seconds sooner.*'),
  only('shadowstep', 'sets', 'twoexits', 'Two Exits', ['shadow', 'slash'], '*When you use Shadow Step, every Shadow you have dashes too*, toward the foe nearest to it, and Slashes every foe in its path for 60% damage.'),
  only('shadowstep', 'by', 'outtheback', 'Out the Back', ['shadow'], '*When a foe hits you, Shadow Step goes off at once*, away from that foe, even if it isn\'t ready. At most once every 6 seconds.'),
  only('batblade', 'more', 'meethalfway', 'Meet It Halfway', ['knife'], '*If you walk toward the blade while it comes back and catch it, Bat-Blade is ready at once.* You have to walk toward it for at least a quarter second.'),
  only('batblade', 'sets', 'babyteeth', 'Baby Teeth', ['knife'], '*At its furthest point, the blade of Bat-Blade throws a Knife at each of the 4 nearest foes* for 60% of Bat-Blade\'s damage. These Knives don\'t count toward your next keen Knife.'),
  only('batblade', 'by', 'calledback', 'Called Back', ['knife'], '*When a keen Knife kills a foe, a second Bat-Blade flies from there to you*, for 60% damage. At most once every 1.5 seconds. This Bat-Blade doesn\'t count toward your next keen Knife.'),
  only('cutthroat', 'more', 'onaroll', 'Name After Name', ['slash'], 'Each foe Cutthroat kills makes Cutthroat deal 10% more damage, up to 100% more. *You lose the whole bonus after 5 seconds without a Cutthroat kill.*'),
  only('cutthroat', 'sets', 'nobodysaw', 'Somebody Saw', ['slash', 'mark'], '*When Cutthroat kills a foe, the 5 foes nearest to the body are Marked.* Each Mark starts with a quarter of Cutthroat\'s damage.'),
  only('cutthroat', 'by', 'finishit', 'Finish What You Started', ['slash'], '*When one of your other Slashes leaves a foe below 20% HP, Cutthroat strikes it at once* for 60% damage, from any distance. At most twice a second, and at most once every 3 seconds for a boss.'),
  only('deathmark', 'more', 'shortlist', 'Short List', ['mark'], '*When a foe Marked by Death Mark dies, Death Mark is ready 0.4 seconds sooner.*'),
  only('deathmark', 'sets', 'runningtally', 'Running Tally', ['mark'], '*Every 25th foe that dies with a Mark from Death Mark makes Death Mark store 4% more damage for the rest of the run*, up to 100% more.'),
  only('deathmark', 'by', 'addtothelist', 'Add Them to the List', ['mark', 'veil'], '*Your Ambushes also put a Mark from Death Mark on the foe*, with all its stored damage.'),
  only('fade', 'more', 'comfortable', 'Comfortable in the Dark', ['veil'], '*Every foe you Ambush makes Fade ready 0.4 seconds sooner and its next cut deal 10% more damage*, up to 10 foes for each Veil.'),
  only('fade', 'sets', 'freshstart', 'Fresh Start', ['veil'], '*When the Veil from Fade ends, blades cut every foe around you again*, and all your other abilities are ready 1 second sooner.'),
  only('fade', 'by', 'badmoment', 'Bad Moment to Blink', ['veil'], '*When a hit takes you below half HP, Fade goes off at once*, and its Veil lasts twice as long. At most once every 20 seconds.'),
  kind('alibi', 'I Was Never There', ['cover', 'blade'], 'After you use a Defense ability, *your next Attack ability deals double damage*. Razor Knife doesn\'t count as that Attack ability. A Defense or Attack ability only counts when it goes off by itself, not when another Boon sets it off.'),
  kind('twojobs', 'Two Jobs at Once', ['trap'], '*Every 3rd use of a Trap ability goes off twice*, half a second apart. All your Trap abilities are counted together. A use set off by another Boon counts too, except a second use from "Once More, With Feeling" or "From Over There".'),
  kind('favoritetool', 'Favorite Tool', [], '*Your highest-ranked ability is ready 25% sooner.* If two abilities share the highest rank, it is the one you got last.', {sure: true, note: w => { const f = w.favorite?.(); return f && w.steadyOn(f) ? `${f.def.name} never stops, so this does nothing while it is your highest-ranked ability.` : ''; }}),
  change('doublelife', 'Double Life', ['shadow'], '*Your newest Shadow uses your Attack abilities instead of you*, from where it stands, for 60% more damage.', 'While you have no Shadow, your Attack abilities don\'t go off. Razor Knife always stays with you.'),
  change('onebigknife', 'One Big Knife', ['knife'], '*Every throw of your Knife abilities becomes one huge Knife* that pierces every foe and deals the damage of all the Knives it replaces. A Bat-Blade gets that damage, but not the bigger size. The Boon "And One for You" still throws separate Knives, up to 5, and each of them is huge and pierces every foe.', 'It counts as only 1 Knife toward your next keen Knife.', {sure: true}),
  change('onename', 'One Name', ['mark'], 'The highest-HP foe near you is always Marked. Its Mark also stores 60% of the damage you deal to foes near it. *When that Mark deals its damage or the foe dies, up to 24 foes near it take that damage too.* That Mark counts as 18 Marks for your Mark power.', 'No other foe can be Marked. An ability that would Mark another foe deals the stored damage to that foe at once instead, and the one Mark stores that damage too.'),
  // put on one ability you choose (ties.js), whichever you found: when it goes off, or what it sets off. {x} is its name
  tie('oncemore', 'Once More, With Feeling', [], '*Every 3rd time you use {x}, {x} goes off a second time.* A use set off by "You Had to Ask", "While I\'m Here", "While They Look for You", "Out the Back" or "Bad Moment to Blink" counts too. At most once every 1.5 seconds.', {note: often, find: true}),
  tie('hadtoask', 'You Had to Ask', [], '*When a foe hits you, {x} goes off at once*, even if {x} isn\'t ready. At most once every 3 seconds.'),
  tie('whileimhere', "While I'm Here", [], '*Every 8th foe that {x} kills makes {x} go off again at once.* At most once a second.', {sort: (w, a) => !['grapple', 'blackout', 'alltogether'].includes(a.id)}),
  tie('overthere', 'From Over There', ['shadow'], '*When you use {x}, your newest Shadow also uses {x}*, from where that Shadow stands, for half the damage. A use set off by "You Had to Ask", "While I\'m Here" or "While They Look for You" counts too. At most once a second.', {note: often, sort: (w, a) => a.def.type !== 'cover'}),
  tie('looseends', 'Loose Ends', ['mark'], '*When {x} kills a foe, the 3 foes nearest to the body are Marked.* Each Mark starts with half of the damage of {x}. Up to 6 kills a second.', {sort: (w, a) => a.id !== 'blackout'}),
  tie('oneforyou', 'And One for You', ['knife'], '*Every time you use {x}, you also throw a Knife at each of the 5 foes nearest to you.* A use set off by "You Had to Ask", "While I\'m Here", "While They Look for You", "Out the Back" or "Bad Moment to Blink" counts too. A second use from "Once More, With Feeling", "From Over There" or "Two Jobs at Once" doesn\'t.', {note: often}),
  tie('whiletheylook', 'While They Look for You', ['veil'], '*Each time a Veil starts, {x} goes off at once. When that Veil ends, {x} goes off again.* At most once every 2 seconds for the start, and once every 2 seconds for the end.', {sort: (w, a) => a.id !== 'fade' && a.id !== 'lastbreath'}),
  tie('cleanup', 'Clean Up After Yourself', ['slash'], '*When {x} leaves a foe below 15% HP, a Slash kills it at once*, up to 12 foes a second. Doesn\'t work on bosses.'),
  tie('onegoodtrick', 'One Good Trick', [], '*{x} is ready twice as fast.*', {cost: 'Your other abilities take a third longer to be ready.', sure: true}),
  change('waitforit', 'Wait for It', ['veil'], '*You are Veiled for as long as you stand still*, starting after half a second.', 'Veils that start any other way last half as long.'),
];
// One fixed rarity for each Boon, as relics have: 0 Common, 1 Uncommon, 2 Rare, 3 Legendary. The more it changes a run, or the more damage it added in the same
// fights with and without it, the rarer it is. No link boon is Legendary, because an ability needs its own to be Unleashed.
const RARE = ['followthrough honed goodarm pinpulled mirrorblades andagain markedmemory heavyconscience silentwitness chainreaction shellshock patience openingmove setup unseen footsteps bothsides underthetable sameenemy whereiwantyou bodydouble keepthereceipt longershadows slowexhale alibi oneforyou looseends hadtoask', 'behindyou brandingthrow openedup pressganged crossfire fuse crowdwork openwound flinch interest massgrave hollowreckoning pyre exitstrategy allangles fromthedark cutandrun takemyplace neversawit nothingelse bloodprice halfhere obsession nothingbutnight doubleedged samehand longmemory quiethands perfectalibi nowarning samefootwork reopened whichone holdstill hairtrigger lightsgoout longshot redcarpet smallprint quietwork dooropen outtheback meethalfway babyteeth onaroll nobodysaw shortlist addtothelist comfortable badmoment twojobs whileimhere cleanup overthere', 'conjurersedge cutdeep afterimageedge countdown thelongdark standin restless manyfaces deadstop closework coldopen followthestring paranoia secondopinion twoexits calledback finishit runningtally freshstart favoritetool onebigknife waitforit whiletheylook', 'legion onlyone openaccount unhooded doublelife onename onegoodtrick oncemore'];
RARE.forEach((l, tier) => { for (const id of l.split(' ')) AUGMENTS.find(a => a.id === id).tier = tier; });
for (const a of AUGMENTS) if (BIG_NOTE[a.id]) a.bigNote = BIG_NOTE[a.id];

// What each ability turns into. A link boon unleashes one of them, so each form asks for a choice of its own; Razor Knife, which every run starts with, takes any link with Knife in it.
export const ULT = {
  razorknife: {link: 'conjurersedge', any: 'knife', scale: k => ({[k === 'detonate' ? 'mark' : k]: .5}), name: 'Every Knife There Is', text: 'Throws a Knife every 0.125 seconds without stopping', by: {shadow: 'and a Shadow follows you and throws 1 Knife for every 2 of yours', mark: 'and every 3rd Knife is keen', slash: 'and also Slashes every foe near you', detonate: 'and the Knives Detonate every Marked foe they hit', veil: 'and every 4 seconds you are Veiled for 1 second'}, other: 'and the other keyword in the link adds to it: with Shadow, a Shadow follows you and throws 1 Knife for every 2 of yours; with Mark, every 3rd Knife is keen; with Slash, it also Slashes every foe near you; with Detonate, the Knives Detonate every Marked foe they hit; with Veil, you are Veiled for 1 second every 4 seconds', set: {cd: .5, n: '+1'}},
  batblade: {link: 'mirrorblades', scale: {shadow: .5}, name: 'New Moon', text: 'The blade is twice as big. Before it comes back, *it flies to each of your Shadows* and hits every foe in its path.', set: {r: 2, dmg: 1.4}},
  flock: {link: 'brandingthrow', scale: {mark: .5}, name: 'Cauldron', text: 'Throws 6 more blades, and *they Mark every foe they hit*.', set: {n: '+6', hits: '+2'}},
  shadowslash: {link: 'cutdeep', scale: {mark: .5}, name: 'Last Thing They See', text: 'Slashes all around you with 40% more range. *Marked foes are hit 3 times instead of once.*', set: {r: 1.4, dmg: 1.2, arc: 3}},
  bladehalo: {link: 'fuse', scale: {mark: .5}, name: 'Bladestorm', text: 'The ring of blades never goes away. *The ring Detonates every Marked foe it touches.*', set: {dmg: 2, r: 1.15}},
  shadowstep: {link: 'afterimageedge', scale: {shadow: .5}, name: 'Everywhere at Once', text: '*4 Shadows dash with you*, each through a different crowd, and stay where they stop. You can have up to 7 Shadows.', set: {len: 1.4, w: 1.3, dmg: 1.3}},
  shadowanchor: {link: 'pressganged', scale: {knife: .5}, name: 'Firing Line', text: 'Leaves 3 Shadows. These Shadows throw twice as fast for double damage, and *their Knives pierce every foe*.', set: {n: '+1', rate: .5, dmg: 2, pierce: '+99'}},
  smoke: {link: 'conjurersedge', scale: {knife: .5}, name: 'Nightfall', text: 'The smoke is 60% wider and *keeps throwing Knives at foes*. 3 of these count as 1 of yours toward your next keen Knife.', set: {r: 1.6, life: '+1'}},
  deathmark: {link: 'massgrave', scale: {mark: .5}, name: 'The Whole List', text: '*Marks every foe on screen* and Detonates the highest-HP foe near you at once.', set: {n: '+40'}},
  grapple: {link: 'silentwitness', scale: {shadow: .5}, name: 'No Way Out', text: 'Fires 6 lines all around you. *Leaves 3 Shadows and pulls every foe hit to one of them.*', set: {len: 1.2, dmg: 1.2}},
  blackout: {link: 'countdown', scale: {mark: .3}, name: 'Longest Night', text: '*Goes off 3 times in a row* and Marks the 90 nearest foes each time before the next one.', set: {boost: 1.2, wait: .25}},
  hollowcloak: {link: 'hollowreckoning', scale: {shadow: .5}, name: 'Nobody Home', text: 'Blocks 2 more hits, and its AoE deals triple damage. Each block leaves a Shadow that *sets off the same AoE when it disappears*.', set: {guards: '+2', r: 1.3, dmg: 3}},
  cutthroat: {link: 'cutandrun', scale: {veil: .5}, name: 'Every Last One', text: '*Slashes 5 foes instead of 1*, reaches 30% further, and when Cutthroat kills a foe, you are Veiled for 1 second. At most once every 3 seconds.', set: {r: 1.3}},
  fade: {link: 'takemyplace', scale: {shadow: .5}, name: 'Was Never Here', text: '*You leave 3 Shadows when you use Fade*, and the cut around you is 50% wider.', set: {r: 1.5, dmg: 1.5}},
  outofnowhere: {link: 'fromthedark', scale: {knife: .5}, name: 'Hit List', text: '*Three times as many strikes*, and each strike also throws a Knife from the foe it hits at another foe.', set: {n: 3}},
  lightsout: {link: 'takemyplace', scale: {shadow: .5}, name: 'Night Falls', text: 'The dark is 50% wider and *follows you*, so you stay Veiled as long as it lasts. Two Shadows stand in it.', set: {r: 1.5, dmg: 3.2}},
  lastbreath: {link: 'neversawit', scale: {mark: .5}, name: 'Nobody Leaves', text: '*Strikes 6 more foes*, and Marks each of them.', set: {n: '+6'}},
  whatgoesup: {link: 'nowarning', scale: {veil: .5}, name: 'Scattered Showers', text: '*Knives never stop raining* on the biggest crowd near you, 6 every second.', set: {dmg: 1.1}},
  upyoursleeve: {link: 'underthetable', scale: {shadow: .5}, name: 'Both Sleeves', text: '*Holds twice as many Knives and throws them in every direction.* Half of the Knives you throw go straight back up your sleeve.', set: {n: 2, dmg: 1.2}},
  downthehall: {link: 'samefootwork', scale: {shadow: .5}, name: 'Every Door on the Floor', text: '*Slashes down 4 halls at once*, one in each direction.', set: {dmg: 1.2, r: 1.1}},
  sameplacetwice: {link: 'reopened', scale: {mark: .5}, name: 'Down to the Bone', text: 'Same Place Twice is ready 40% sooner. The bonus adds up 15 times, and *a new foe no longer starts it over*. You only lose it after 2 seconds without hitting anything.', set: {most: '+5', r: 1.15, cd: .6}},
  tradingplaces: {link: 'whichone', scale: {veil: .5}, name: 'Musical Chairs', text: '*You swap with every Shadow you have, one after another*, and you and that Shadow both Slash each time.', set: {dmg: 1.4, r: 1.2}},
  alltogether: {link: 'sameenemy', scale: {mark: .5}, name: 'The Whole Neighborhood', text: '*Brings 3 more Shadows each time*, and each attack also hits every foe right beside the target.', set: {dmg: 1.3}},
  redstring: {link: 'followthestring', scale: {knife: .5}, name: 'The Whole Wall', text: '*Connects every Marked foe near you to the next one*, for as long as they are Marked. The strings deal damage 4 times a second.', set: {dmg: 3.2, w: 1.4}},
  pinned: {link: 'holdstill', scale: {slash: .5}, name: 'The Whole Gang', text: '*Pins the 8 highest-HP foes near you*, one after another.', set: {n: '+6', dmg: 1.2}},
  badfeeling: {link: 'paranoia', scale: {veil: .5}, name: 'Nobody Is Safe', text: '*Reaches the whole screen.* Foes near you are Marked at once, the others after 3 seconds.', set: {dmg: 1.5}},
  wireddoor: {link: 'hairtrigger', scale: {knife: .5}, name: 'Booby-Trapped Block', text: '*Leaves a wire every second while you walk*, and you can have up to 12.', set: {n: '+7', cd: .5, dmg: 1.2}},
  chainletter: {link: 'lightsgoout', scale: {veil: .3}, name: 'Reply to All', text: '*Detonates up to 40 Marks in a row*, and can Detonate the same foe again if that foe has been Marked again.', set: {n: '+31', range: 1.5}},
  trapdoor: {link: 'whereiwantyou', scale: {slash: .5}, name: 'No Floor', text: '*Every foe near you falls*, up to 60, and they all come back in one heap.', set: {n: '+51', r: 1.25, dmg: 1.3}},
};

// What an ability's card says while he has One Big Knife: `big` stands next to the text it takes the place of, on the ability, on its two sides and on its Unleashed form. {n} is how many Knives are in the huge one. cards.js picks between the two
const BIG = {
  razorknife: {text: 'Throws one huge Knife at the nearest foe. It pierces every foe and deals the damage of {n} Knives.', r2: 'The huge Knife deals the damage of 1 more Knife', r4: 'The huge Knife deals the damage of 1 more Knife, +60% damage', r5: 'Only more damage and speed: your huge Knife already pierces every foe',
    a: '*Also throws the same huge Knife behind you.*', b: 'Throws the huge Knife at the highest-HP foe in range instead of the nearest foe. *Razor Knife\'s damage grows from your highest power* instead of from Knife power. Your highest power is the one that counts for the most points at the moment you throw the Knife. The huge Knife deals 25% more damage to every next foe it goes through.',
    ult: 'Throws one huge Knife every 0.5 seconds without stopping, each with the damage of all the Knives in one throw of Razor Knife', by: {shadow: 'and a Shadow follows you and throws the same huge Knife each time you throw one'}},
  batblade: {text: 'Throws one boomerang blade at the nearest foe, with the damage of {n} blades. The blade pierces every foe on the way out and again on the way back. It counts as a Knife.', r2: 'The blade deals the damage of 1 more blade'},
  flock: {text: 'Throws one huge homing blade with the damage of {n} blades. It hits every foe it reaches, one after another. It counts as a Knife.', also: {mark: 'The blade targets Marked foes first.'}, r2: 'The huge blade deals the damage of 1 more blade', r4: '+60% damage. The 3 extra hits add nothing: your huge blade already hits every foe it reaches', r5: 'The huge blade deals the damage of 2 more blades',
    a: 'Each time the huge blade hits a foe, it deals 25% more damage from then on.', b: 'At the end of its flight, *the huge blade orbits you for 3 seconds* and deals 70% damage to foes it touches.', ult: 'The huge blade deals the damage of 6 more blades, and *it Marks every foe it hits*.'},
  whatgoesup: {text: 'Throws one huge Knife into the air, with the damage of {n} Knives. *After 1.5 seconds it comes down on the biggest crowd near you* and hits every foe where it lands. If a Knife from another use started to come down less than half a second earlier and no boss is near you, this Knife comes down on another crowd at least half as big, if there is one.', r2: 'The huge Knife deals the damage of 2 more Knives', r4: 'The huge Knife deals the damage of 3 more Knives, +60% damage', r5: '*The huge Knife comes down twice*, half a second apart',
    a: '*The huge Knife comes down on the highest-HP foe near you* instead of on a crowd, no matter how soon after another use.', b: '*Where the huge Knife lands, a Knife of normal size stays in the ground for 3 seconds.* The first foe that touches it takes half the huge Knife\'s damage, and it is gone.', ult: '*One huge Knife falls on the biggest crowd near you every second*, without stopping, with the damage of 6 Knives.'},
  upyoursleeve: {text: '*Hides a Knife up your sleeve every {cd} seconds, up to {n}.* When a foe comes close, you throw one huge Knife at that foe. It pierces every foe and deals the damage of all the Knives you had hidden.', r2: 'Holds 3 more Knives, for up to 3 more Knives of damage in the huge one',
    a: 'If your sleeve is full when you throw, *the huge Knife is keen* and deals double damage.', b: '*After every throw, half the Knives that went into the huge one go back up your sleeve.* The damage also grows from your highest power, the one that counts for the most points when you throw the huge Knife.', ult: '*Holds twice as many Knives and throws them all as one huge Knife.* Half of them go straight back up your sleeve.'},
  shadowanchor: {text: 'Leaves a Shadow for {life} seconds. The Shadow throws a huge Knife that pierces every foe at the nearest foe every {rate} seconds. 3 of its Knives count as 1 of yours toward your next keen Knife.', r4: 'Twice the damage', a: 'The Shadow\'s huge Knife deals *the damage of 3 Knives*, at 60% damage each. The damage also grows from your Knife power.', ult: 'Leaves 3 Shadows. These Shadows throw their huge Knives twice as fast for double damage.'},
  smoke: {ult: 'The smoke is 60% wider and *keeps throwing huge Knives that pierce every foe*. 3 of these count as 1 of yours toward your next keen Knife.'},
  outofnowhere: {ult: '*Three times as many strikes*, and each strike also throws a huge Knife, which pierces every foe, from the foe it hits at another foe.'},
};
for (const a of ABILITIES) { const b = BIG[a.id]; if (!b) continue; if (b.text) a.big = {text: b.text, ...(b.also && {also: b.also}), ...Object.fromEntries(['r2', 'r4', 'r5'].filter(r => b[r]).map(r => [r, [b[r], a[r][1]]]))}; for (const f of ['a', 'b']) if (b[f]) a[f].big = {text: b[f]}; if (b.ult) ULT[a.id].big = {text: b.ult, by: {...ULT[a.id].by, ...b.by}}; }
