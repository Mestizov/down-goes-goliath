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
    rule: 'Sets off a Mark early. The foe takes double the stored damage, and nearby foes take up to 70% of that, less each in a big crowd. Only Marked foes can Detonate.'},
};
export const RESONANCE = {
  knife: {2: 'Every 5th Knife is keen instead of every 6th.', 3: 'Keen Knives split into 3 at the first foe they hit.'},
  slash: {2: 'Your Slashes have 25% more range.'},
  shadow: {2: 'You can have 1 more Shadow at a time.', 3: 'Shadows attack as soon as they appear.'},
  mark: {2: 'Marks store 35% instead of 20%.'},
  detonate: {2: 'Detonations have a 30% bigger AoE.'},
};
export const TYPES = {blade: 'Attack', trap: 'Trap', cover: 'Defense'};

// Tuning for the states. Everything scales from the hit that caused it. The caps are the manifesto's own rule for not blowing up:
// a chain needs a share under one, a limit on how deep it goes, and something that runs out.
export const N = {
  keen: 6, keenMul: 2, shadeKnife: 1 / 3,          // a Shadow's Knife counts for a third, so Knives that make Shadows that throw Knives still run dry
  wideAt: 5, wideMul: 1.25,          // a bonus against hurt foes would be the first half of Assassinate, which the manifesto keeps for later
  shadeCap: 3, shadeMax: 6, shadeLife: 4, shadeRate: 1.1, shadeR: 82, shadeShare: .6, shadeGap: .25, shadeGapAll: .5,          // shadeGap: seconds between two from one ability · shadeGapAll: between two that boons made
  markTime: 4, markLong: 8, markShare: .2, markSeed: .5, markFlat: 3, markCap: 1, markCapBoss: .06, cutGap: 3,
  detMul: 2, detFlat: 8, detR: 84, detSplash: .7, detGap: .6, packed: 8, genMax: 3, pyres: 10, soak: .5, grave: .5, graveRate: 10,
  honed: 3, sharp: 3, sharpGap: 2, openGap: .5, open: .6, openR: 72, crowd: 1.6, standGap: 8, walk: 60, interest: .15, slow: .7, shell: .5, shellGap: 3, patience: .25, patienceMax: 4, witness: 2, opening: 1.6, hot: 1.4, hotFor: 2, sooner: 1, angles: 1.2, faces: .07, lone: 3, stop: 3, close: 2, closeR: .75, bare: 1.35, bareHurt: 1.5,          // what the Boons that are not the manifesto's do, in the order they stand in below
  crossfire: 1, crossGap: 1, memory: .2, mirror: .6, passOn: 260,
};

// Nightveil on Normal, so that good picks show from the first minutes and the last ones still matter. The names are explained at STREET in sim/world.js
export const STREET = {weak: .62, slow: .65, worth: 2, early: 1.5, late: 2, form: 1.6, forms: 3};

const A = (id, name, home, type, shape, o) => ({id, name, home, type, shape, who: 'nightveil', makes: [], uses: [], needs: [], first: false, vs: null, ...o});
export const ABILITIES = [
  // ───────────── KNIFE
  A('razorknife', 'Razor Knife', 'knife', 'blade', 'the nearest foe', {vs: 'Knife', first: true, makes: ['knife'],
    text: 'Throws a Knife at the nearest foe. It pierces up to {pierce} foes.',
    base: {cd: 1, dmg: 13, n: 1, pierce: 2, speed: 430, range: 400},
    r2: ['+1 Knife', {n: '+1'}], r4: ['+1 Knife, +60% damage', {n: '+1', dmg: 1.6}], r5: ['Knives pierce every foe', {pierce: '+99'}],
    a: {id: 'bothways', name: 'Eyes Behind', text: '*Also throws the same Knives behind you.*'},
    b: {id: 'heartseeker', name: 'Heartseeker', text: '*Targets the highest-HP foe in range* instead of the nearest. Each foe a Knife pierces adds 25% damage to its next hit.'}}),
  A('batblade', 'Bat-Blade', 'knife', 'blade', 'out and back', {vs: 'Cross', first: true, makes: ['knife'],
    text: 'Throws a big boomerang blade at the nearest foe. It pierces every foe on the way out and again on the way back. Counts as a Knife.',
    base: {cd: 3, dmg: 19, r: 26, n: 1, range: 270, hang: 0},
    r2: ['+1 blade', {n: '+1'}], r4: ['Twice the damage', {dmg: 2}], r5: ['The blade stops at the far end for 1 second and keeps hitting foes there', {hang: '+1'}],
    a: {id: 'longwayround', name: 'The Long Way Round', text: '*The blade circles around you once before it comes back*, hitting every foe in its path.'},
    b: {id: 'caught', name: 'Caught', text: 'When the blade comes back, *you throw it again at the nearest foe* for 60% damage. Works once per throw.'}}),
  A('flock', 'Small Hours', 'knife', 'blade', 'homing', {vs: 'Runetracer', first: true, makes: ['knife'],
    text: 'Throws {n} small homing blades. Each one hits up to {hits} foes, one after another. They count as Knives.', also: {mark: 'The blades target Marked foes first.'},
    base: {cd: 3, dmg: 9, n: 3, hits: 3, speed: 330},
    r2: ['+1 blade', {n: '+1'}], r4: ['+3 hits per blade, +60% damage', {hits: '+3', dmg: 1.6}], r5: ['+2 blades', {n: '+2'}],
    a: {id: 'tasteforit', name: 'A Taste for It', text: 'Each hit makes that blade deal 25% more damage with its next hit.'},
    b: {id: 'homeroost', name: 'Home to Roost', text: 'After their last hit, *the blades orbit you for 3 seconds* and deal 70% damage to foes they touch.'}}),
  // ───────────── SLASH
  A('shadowslash', 'Shadow Slash', 'slash', 'blade', 'wide arc', {vs: 'Whip', first: true, makes: ['slash'],
    text: 'Slashes every foe in a wide arc toward the nearest foe.', also: {shadow: 'Your Shadows attack at the same time, and their attacks count as Slashes.'},
    base: {cd: 1.35, dmg: 14, r: 126, arc: 2.3, back: 0},
    r2: ['20% further, +30% damage', {r: 1.2, dmg: 1.3}], r4: ['Twice the damage', {dmg: 2}], r5: ['*Also Slashes behind you*', {back: '+1'}],
    a: {id: 'crosscut', name: 'Cross Cut', text: '*Slashes a second time* in the same direction, 40% further, for 80% damage.'},
    b: {id: 'longnight', name: 'Long Reach', text: 'Reaches 35% further. Foes at the outer edge take 50% more damage.'}}),
  A('bladehalo', 'Blade Halo', 'slash', 'cover', 'ring around you', {vs: 'Garlic and King Bible', first: true, makes: ['slash'],
    text: 'Slashes every foe around you twice with a ring of blades. The first Slash also knocks them back.', also: {shadow: 'Your Shadows\' attacks count as Slashes.'},
    base: {cd: 3.6, dmg: 11, r: 138},
    r2: ['20% wider, +30% damage', {r: 1.2, dmg: 1.3}], r4: ['Twice the damage', {dmg: 2}], r5: ['*Slashes four times instead of twice*', {}],
    a: {id: 'heldopen', name: 'Held Open', text: '*The ring stays out for 2 seconds* and keeps Slashing foes at its edge for 60% damage.'},
    b: {id: 'keepaway', name: 'Keep Away', text: 'Knocks foes back twice as far and *slows them by 50%* for 2 seconds. Bosses are slowed by 20%.'}}),
  // ───────────── SHADOW
  A('shadowstep', 'Shadow Step', 'shadow', 'cover', 'dash', {first: true, makes: ['shadow', 'slash'],
    text: 'Dashes the way you are walking when foes are close. Slashes every foe in your path and leaves a Shadow where you started. *You are invincible during the dash.*',
    base: {cd: 5, dmg: 20, len: 135, w: 46},
    r2: ['+40% damage, 25% further', {dmg: 1.4, len: 1.25}], r4: ['Twice the damage, 25% wider', {dmg: 2, w: 1.25}], r5: ['*Also leaves a Shadow where the dash ends*', {}],
    a: {id: 'ambush', name: 'Ambush', text: '*The Shadow you leave attacks at once* for double damage.'},
    b: {id: 'nobodythere', name: 'Nobody There', text: '*You stay invincible for 1 second* after the dash.'}}),
  A('shadowanchor', 'Shadow Anchor', 'shadow', 'trap', 'throws Knives by itself', {vs: 'Peachone', first: true, makes: ['shadow'], uses: ['knife'],
    text: 'Leaves a Shadow for {life} seconds. It throws a Knife at the nearest foe every {rate} seconds. 3 of its Knives count as 1 of yours toward your next keen Knife.', also: {slash: 'This Shadow\'s attacks count as Slashes.'},
    base: {cd: 6, dmg: 12, life: 5, rate: .8, pierce: 2, n: 1},
    r2: ['The Shadow lasts 2 seconds longer', {life: '+2'}], r4: ['Twice the damage, and its Knives pierce 1 more foe', {dmg: 2, pierce: '+1'}], r5: ['Leaves two Shadows', {n: '+1'}],
    a: {id: 'openhand', name: 'Open Hand', text: 'Throws 3 Knives in a fan instead of 1, for 60% damage each.'},
    b: {id: 'decoy', name: 'Decoy', text: '*Taunts nearby foes*, so they go for the Shadow instead of you. Doesn\'t work on bosses.'}}),
  A('smoke', 'Smoke Canister', 'shadow', 'cover', 'the biggest crowd', {vs: 'Santa Water', first: true, makes: ['shadow'],
    text: 'Throws a smoke grenade at the biggest crowd. The smoke damages foes inside, slows them by 50% and halves the damage they deal to you. It also leaves a Shadow inside.', also: {slash: 'This Shadow\'s attacks count as Slashes.', mark: 'Foes still inside when the smoke ends are Marked.'},
    base: {cd: 6, dmg: 5, r: 92, life: 4, n: 1},
    r2: ['20% wider, +40% damage', {r: 1.2, dmg: 1.4}], r4: ['Twice the damage, 1 second longer', {dmg: 2, life: '+1'}], r5: ['Throws two smoke grenades', {n: '+1'}],
    a: {id: 'choke', name: 'Choke', text: 'Foes take 20% more damage from the smoke for every half second they stay in it.'},
    b: {id: 'vanish', name: 'Vanish', text: '*The smoke goes off on you and follows you.* For 1.5 seconds, every foe goes for the Shadow instead of you. After that, only foes near the Shadow do. Doesn\'t work on bosses.'}}),
  // ───────────── MARK
  A('deathmark', 'Death Mark', 'mark', 'trap', 'the highest-HP foe', {first: true, makes: ['mark', 'detonate'],
    text: 'Marks the highest-HP foe near you and the {n} foes closest to it. Each Mark starts with {dmg} stored damage. *The highest-HP foe\'s Mark Detonates* after 4 seconds.',
    base: {cd: 4.5, dmg: 16, n: 4, range: 420},
    r2: ['+3 foes', {n: '+3'}], r4: ['Twice the damage, +3 foes', {dmg: 2, n: '+3'}], r5: ['*These Marks store twice as much damage*', {}],
    a: {id: 'grudge', name: 'Grudge', text: '*The highest-HP foe\'s Mark never runs out*, but no longer Detonates by itself. Each time you use Death Mark on that foe again, it takes all the stored damage.'},
    b: {id: 'wordgetsround', name: 'Word Gets Round', text: 'When a Marked foe dies, *its Mark jumps to the nearest foe without one*. It keeps half its stored damage and the time it had left.'}}),
  A('grapple', 'Grapple Line', 'mark', 'trap', 'a line', {first: true, makes: ['mark'],
    text: 'Fires a grappling line through the biggest group of foes. Pulls every foe hit together and Marks them. Each Mark starts with {dmg} stored damage.', also: {detonate: 'Foes that already have a Mark Detonate first.'},
    base: {cd: 5, dmg: 20, len: 330, w: 44},
    r2: ['25% longer, +35% damage', {len: 1.25, dmg: 1.35}], r4: ['Twice the damage, 40% wider', {dmg: 2, w: 1.4}], r5: ['*Also fires a line behind you*', {}],
    a: {id: 'reeledin', name: 'Reeled In', text: '*Stuns every foe hit for 1.5 seconds*, bosses for 0.3 seconds.'},
    b: {id: 'tripwire', name: 'Tripwire', text: '*The line stays on the ground for 4 seconds.* Foes that touch it are stunned for half a second and Marked, with half the stored damage.'}}),
  // ───────────── DETONATE
  A('blackout', 'Blackout', 'detonate', 'trap', 'every foe on screen', {vs: 'Pentagram', makes: ['detonate'], uses: ['mark'], needs: ['mark'],
    text: '*Detonates every Mark on screen.* If fewer than {wait} foes are Marked, it Marks every foe near you first.',
    base: {cd: 8, dmg: 12, wait: 4, r: 170, boost: 1},
    r2: ['Its Detonations deal 30% more damage', {boost: 1.3}], r4: ['Its Detonations deal 40% more damage', {boost: 1.4}], r5: ['*Marks every foe near you 1 second later*', {}],
    a: {id: 'pitchdark', name: 'Pitch Dark', text: '*Stuns every foe on screen for 1.5 seconds*, bosses for 0.3 seconds.'},
    b: {id: 'slowfuse', name: 'Slow Fuse', text: '*Every Mark Detonates twice.* The second time comes 1 second later, at half strength.'}}),
  A('hollowcloak', 'Hollow Cloak', 'detonate', 'cover', 'blocks a hit', {vs: 'Laurel', makes: ['detonate'], uses: ['mark'], needs: ['mark'],
    text: '*Blocks the next hit on you.* When it does, it deals AoE damage around you, knocks foes back and Detonates their Marks. You are then invincible for {safe} second.',
    base: {cd: 9, dmg: 30, r: 150, guards: 1, safe: 1},
    r2: ['20% wider, +40% damage', {r: 1.2, dmg: 1.4}], r4: ['Blocks two hits', {guards: '+1'}], r5: ['Ready again 3 seconds sooner', {cd: '-3'}],
    a: {id: 'nothinginside', name: 'Nothing Inside', text: '*Marks every foe that survives the AoE.*'},
    b: {id: 'givenback', name: 'Given Back', text: 'You heal 12 HP every time the cloak blocks a hit.'}}),
];

// The manifesto's fifteen boons, all of them, under their own names, and 27 more made on 25 December 2026, so that a build is a choice.
//   link    joins two keywords: what one does sets off the other      deep   works on one keyword
//   type    works on every Attack, Trap or Defense, whatever its keywords, or on how mixed a build is: these fit a build that had to change its mind
//   change  bends the whole build, and costs something
// `sure`: what it does is a number that always counts, so it never "goes off"
const link = (id, name, keys, text, o) => ({id, name, who: 'nightveil', kind: 'link', keys, text, ...o});
const deep = (id, name, key, text, o) => ({id, name, who: 'nightveil', kind: 'deep', keys: [key], text, ...o});
const kind = (id, name, types, text, o) => ({id, name, who: 'nightveil', kind: 'type', keys: [], types, text, ...o});
const change = (id, name, keys, text, cost, o) => ({id, name, who: 'nightveil', kind: 'change', keys, text, cost, ...o});
export const FIGHT = {onlyone: 'legion', legion: 'onlyone', countdown: 'openaccount', openaccount: 'countdown'};          // they undo each other: with one, the other is never offered
export const AUGMENTS = [
  link('conjurersedge', "Conjurer's Edge", ['knife', 'shadow'], 'Every {nth} Knife is keen. *Keen Knives leave a Shadow* next to the first foe they hit.'),
  link('pressganged', 'Press-Ganged', ['shadow', 'knife'], '*Your Shadows each throw a Knife every second* at the nearest foe. 3 of these count as 1 of yours toward your next keen Knife.'),
  link('mirrorblades', 'Mirror Blades', ['knife', 'shadow'], 'When you throw a Knife, *every Shadow throws one at the same foe* for 60% damage. These don\'t count toward your next keen Knife.'),
  link('brandingthrow', 'Branding Throw', ['knife', 'mark'], 'Every {nth} Knife is keen. *Keen Knives Mark every foe they hit.*'),
  link('cutdeep', 'Cut Deep', ['slash', 'mark'], '*Your Slashes Mark every foe they hit*, at most once every 3 seconds per foe.'),
  link('fuse', 'Fuse', ['slash', 'detonate'], '*Your Slashes Detonate Marked foes.*'),
  link('afterimageedge', 'Afterimage Edge', ['slash', 'shadow'], '*Your Shadows attack twice each time*, with 30% more range.'),
  link('crossfire', 'Crossfire Doctrine', ['knife', 'shadow'], 'When you and a Shadow hit the same foe within 1 second, *that foe takes the stronger hit again*. At most once a second per foe.'),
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
  deep('andagain', 'And Again', 'slash', 'When a Slash kills 3 or more foes, *it hits the survivors again*.'),
  deep('standin', 'Stand-In', 'shadow', 'When a foe would hit you, *your oldest Shadow takes the hit* and disappears. At most once every 8 seconds.'),
  deep('restless', 'Restless', 'shadow', '*Your Shadows chase the nearest foe* instead of standing still.', {sure: true}),
  deep('interest', 'Compound Interest', 'mark', 'The damage stored in a Mark grows by 15% every second.', {sure: true}),
  deep('heavyconscience', 'Heavy Conscience', 'mark', 'Marked foes are 30% slower and deal half damage to you.', {sure: true}),
  deep('shellshock', 'Shell Shock', 'detonate', '*Detonations stun every foe they hit* for half a second. At most once every 3 seconds per foe. Doesn\'t work on bosses.'),
  deep('patience', 'Patience', 'detonate', 'Detonations deal 25% more damage for every second the Mark was on the foe, up to double.'),
  kind('openingmove', 'Opening Move', ['blade'], 'Your Attack abilities deal 60% more damage to foes at full HP.'),
  kind('setup', 'Set-Up', ['trap', 'blade'], 'After you use a Trap ability, your Attack abilities deal 40% more damage for 2 seconds.'),
  kind('exitstrategy', 'Exit Strategy', ['cover'], 'Using a Defense ability *takes 1 second off the cooldown of all your other abilities*.'),
  kind('allangles', 'All Angles', ['blade', 'trap', 'cover'], 'You deal 20% more damage while you have an Attack, a Trap and a Defense ability.', {sure: true}),
  kind('manyfaces', 'Many Faces', [], 'You deal 7% more damage for each keyword you have.', {sure: true}),
  change('onlyone', 'Only One', ['shadow'], 'Your Shadow *lasts forever* and deals triple damage.', 'Your abilities can only have 1 Shadow at a time. Unleashed abilities can have more.', {sure: true}),
  change('openaccount', 'Open Account', ['mark'], '*Marks never run out* and keep storing damage.', 'Foes no longer take the stored damage after 4 seconds. It only hits the nearest foe when the Marked foe dies.', {sure: true, also: {detonate: 'You can still Detonate them.'}}),
  change('deadstop', 'Dead Stop', ['knife'], 'Your Knives deal triple damage.', 'They no longer pierce and stop at the first foe. Doesn\'t change the ability Bat-Blade.', {sure: true}),
  change('closework', 'Close Work', ['slash'], 'Your Slashes deal double damage.', 'Your Slashes have 25% less range.', {sure: true, also: {shadow: 'This also applies to your Shadows\' attacks.'}}),
  change('unhooded', 'Unhooded', [], 'You deal 35% more damage.', 'You take 50% more damage.', {sure: true}),
];
// One fixed rarity for each Boon, as relics have: 0 Common, 1 Uncommon, 2 Rare, 3 Legendary. The more it changes a run, or the more damage it added in the same
// fights with and without it, the rarer it is. No link boon is Legendary, because an ability needs its own to be Unleashed.
const RARE = ['followthrough honed goodarm pinpulled mirrorblades andagain markedmemory heavyconscience silentwitness chainreaction shellshock patience openingmove setup', 'brandingthrow openedup pressganged crossfire fuse crowdwork openwound flinch interest massgrave hollowreckoning pyre exitstrategy allangles', 'conjurersedge cutdeep afterimageedge countdown thelongdark standin restless manyfaces deadstop closework', 'legion onlyone openaccount unhooded'];
RARE.forEach((l, tier) => { for (const id of l.split(' ')) AUGMENTS.find(a => a.id === id).tier = tier; });

// What each ability turns into. A link boon unleashes one of them, so each form asks for a choice of its own; Razor Knife, which every run starts with, takes any link with Knife in it.
export const ULT = {
  razorknife: {link: 'conjurersedge', any: 'knife', name: 'Every Knife There Is', text: 'Throws a Knife every 0.125 seconds without stopping', by: {shadow: 'and a Shadow follows you and throws 1 Knife for every 2 of yours', mark: 'and every 3rd Knife is keen', slash: 'and also Slashes every foe near you', detonate: 'and the Knives Detonate every Marked foe they hit'}, other: 'and the other keyword in the link adds to it: with Shadow, a Shadow follows you and throws 1 Knife for every 2 of yours; with Mark, every 3rd Knife is keen; with Slash, it also Slashes every foe near you; with Detonate, the Knives Detonate every Marked foe they hit', set: {cd: .5, n: '+1'}},
  batblade: {link: 'mirrorblades', name: 'New Moon', text: 'The blade is twice as big. Before it comes back, *it flies to each of your Shadows* and hits every foe in its path.', set: {r: 2, dmg: 1.4}},
  flock: {link: 'brandingthrow', name: 'Cauldron', text: 'Throws 6 more blades, and *they Mark every foe they hit*.', set: {n: '+6', hits: '+2'}},
  shadowslash: {link: 'cutdeep', name: 'Last Thing They See', text: 'Slashes all around you with 40% more range. *Marked foes are hit 3 times instead of once.*', set: {r: 1.4, dmg: 1.2, arc: 3}},
  bladehalo: {link: 'fuse', name: 'Bladestorm', text: 'The ring of blades never goes away. *It Detonates every Marked foe it touches.*', set: {dmg: 2, r: 1.15}},
  shadowstep: {link: 'afterimageedge', name: 'Everywhere at Once', text: '*4 Shadows dash with you*, each through a different crowd, and stay where they stop. You can have up to 7 Shadows.', set: {len: 1.4, w: 1.3, dmg: 1.3}},
  shadowanchor: {link: 'pressganged', name: 'Firing Line', text: 'Leaves 3 Shadows. They throw twice as fast for double damage, and *their Knives pierce every foe*.', set: {n: '+1', rate: .5, dmg: 2, pierce: '+99'}},
  smoke: {link: 'conjurersedge', name: 'Nightfall', text: 'The smoke is 60% wider and *keeps throwing Knives at foes*.', set: {r: 1.6, life: '+1'}},
  deathmark: {link: 'massgrave', name: 'The Whole List', text: '*Marks every foe on screen* and Detonates the highest-HP foe near you at once.', set: {n: '+40'}},
  grapple: {link: 'silentwitness', name: 'No Way Out', text: 'Fires 6 lines all around you. *Leaves 3 Shadows and pulls every foe hit to one of them.*', set: {len: 1.2, dmg: 1.2}},
  blackout: {link: 'countdown', name: 'Longest Night', text: '*Goes off 3 times in a row* and Marks the 90 nearest foes in between.', set: {boost: 1.2, wait: .25}},
  hollowcloak: {link: 'hollowreckoning', name: 'Nobody Home', text: 'Blocks 2 more hits, and its AoE deals triple damage. Each block leaves a Shadow that *sets off the same AoE when it disappears*.', set: {guards: '+2', r: 1.3, dmg: 3}},
};
