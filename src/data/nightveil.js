// NIGHTVEIL, the second character. Everything in this file comes from two places:
//   the ETTA Assassin Manifesto   five keywords (Knife, Slash, Shadow, Mark, Detonate), six skills, and the fifteen boons, by name
//   the ETTA 07 design sheet      the bat-blades, the smoke canister, the grapple, the cloak and the yellow eyes: the other six skills
// The manifesto's idea of it: enemies do not die because Nightveil is strong. They die because the fight was rigged before they walked
// into it. So hardly anything here hits hard by itself. Knives and cuts put things ON foes and Shadows ON the street, and those pay out later.
//
// It is the same game underneath: six slots, ranks 1 to 5, a choice of two at rank 3, and rank 5 + a link boon + a boss's chest = Unleashed.
// This file is plain data and imports nothing. The other data files fold it in, heroes.js says who owns what, and sim/night.js makes it happen.

export const KW = {
  knife: {name: 'Knife', short: 'Every 6th Knife is keen: it hits twice as hard.', col: '#dfe3f2', rgb: [.87, .89, .95], pay: 'Keen Knife', terms: {Knife: 'A thrown blade that passes through foes. Every 6th Knife you throw is keen: it hits twice as hard. All your abilities that throw Knives count together.', Knives: 'Thrown blades that pass through foes. Every 6th one you throw is keen: it hits twice as hard. All your abilities that throw Knives count together.'},
    rule: 'Thrown blades that pass through foes. Every 6th Knife is keen: it hits twice as hard, and Boons give it more to do.'},
  slash: {name: 'Slash', short: 'A Slash that hits 5 foes or more hits a quarter harder.', col: '#c08cff', rgb: [.75, .55, 1], pay: 'Wide Cut', terms: {Slash: 'A cut that hits everyone in its reach at once. If it hits 5 foes or more, it hits all of them 25% harder.'},
    rule: 'Cuts up close that hit everyone in reach. A Slash that hits 5 foes or more hits all of them a quarter harder.'},
  shadow: {name: 'Shadow', short: 'A Shadow stands where it was left for 4 seconds and cuts whoever comes near. Three at a time.', col: '#8f7bff', rgb: [.56, .48, 1], pay: 'Shadow', terms: {Shadow: 'It stands where it was left for 4 seconds and cuts whoever comes near, about once a second. Three can stand at a time. Foes cannot hurt it.'},
    rule: 'A Shadow stands where it was left for 4 seconds and cuts whoever comes near. Nothing can hurt it. There can be 3 at a time: a new one takes the place of the oldest. One left by a Boon never pushes out one left by an ability, but there is always one place more for it. Unleashed forms can bring more, up to 7 in all.'},
  mark: {name: 'Mark', short: 'A Marked foe stores 20% of the damage it takes, and takes it again after 4 seconds. If it dies first, the nearest foe takes it.', col: '#f5e94a', rgb: [.96, .91, .29], pay: 'Mark', terms: {Mark: 'A Marked foe stores 20% of the damage it takes, and takes all of that again after 4 seconds. If it dies first, the nearest foe takes it.'},
    rule: 'A Marked foe stores 20% of the damage it takes from Knives, cuts and abilities. After 4 seconds the Mark runs out and the foe takes all of it. If it dies first, the nearest foe takes it. Marking it again adds to the Mark and gives it its 4 seconds back, up to 8 in all.'},
  // The manifesto wants area damage only where a boon or skill says so. Here every Detonation is a blast, on purpose: without it Fuse does less
  // than no boon at all. It is shared out past eight foes, and nothing goes more than three deep.
  detonate: {name: 'Detonate', short: 'Detonating a Mark sets it off early: the foe takes twice what it stored, and everyone around takes a share of that.', col: '#ffb066', rgb: [1, .69, .40], pay: 'Detonation', terms: Object.fromEntries(['Detonate', 'Detonating', 'Detonation'].map(k => [k, 'A Mark goes off early. The foe takes twice what the Mark stored, and everyone close by takes up to 70% of that. Only Marked foes can Detonate.'])),
    rule: 'Detonating a Mark sets it off early: the foe takes twice what it has stored, and everyone around takes up to 70% of that, less each in a big crowd. Only a Marked foe can be Detonated.'},
};
export const RESONANCE = {
  knife: {2: 'Every 5th Knife is keen instead of every 6th.', 3: 'A keen Knife splits in three at the first foe it hits.'},
  slash: {2: 'Slashes reach 25% further.'},
  shadow: {2: 'One more Shadow can stand at a time.', 3: 'A Shadow cuts the moment it appears.'},
  mark: {2: 'Marks store 35% instead of 20%.'},
  detonate: {2: 'Detonations reach 30% further.'},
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
  A('razorknife', 'Razor Knife', 'knife', 'blade', 'thrown at the nearest', {vs: 'Knife', first: true, makes: ['knife'],
    text: 'Throws a Knife at the foe nearest to you. The Knife hits up to {pierce} foes in its path.',
    base: {cd: 1, dmg: 13, n: 1, pierce: 2, speed: 430, range: 400},
    r2: ['+1 Knife', {n: '+1'}], r4: ['+1 Knife, +60% damage', {n: '+1', dmg: 1.6}], r5: ['Knives pass through everyone', {pierce: '+99'}],
    a: {id: 'bothways', name: 'Eyes Behind', text: 'Every Knife you throw with this ability also *sends a second Knife the opposite way*.'},
    b: {id: 'heartseeker', name: 'Heartseeker', text: 'You throw at the foe with the most health in reach, not the nearest. A Knife hits 25% harder for every foe it has already passed through.'}}),
  A('batblade', 'Bat-Blade', 'knife', 'blade', 'out and back', {vs: 'Cross', first: true, makes: ['knife'],
    text: 'Throws one big blade at the nearest foe. It cuts every foe it passes on the way out, turns, and cuts them again on the way back to you. It counts as a Knife.',
    base: {cd: 3, dmg: 19, r: 26, n: 1, range: 270, hang: 0},
    r2: ['+1 blade', {n: '+1'}], r4: ['Twice the damage', {dmg: 2}], r5: ['The blade stays at the far end for 1 second, cutting foes there', {hang: '+1'}],
    a: {id: 'longwayround', name: 'The Long Way Round', text: 'The big blade no longer comes straight back. After it flies out, *it circles you once*, cutting every foe it passes, and then returns to you.'},
    b: {id: 'caught', name: 'Caught', text: 'When the big blade returns to your hand, *you throw it a second time*, at the foe nearest to you, for 60% of its damage. That second throw is not repeated.'}}),
  A('flock', 'Small Hours', 'knife', 'blade', 'hunts by itself', {vs: 'Runetracer', first: true, makes: ['knife'],
    text: 'Lets {n} small blades go. Each blade is a Knife that flies to {hits} foes by itself, one after another.', also: {mark: 'The small blades go for Marked foes first.'},
    base: {cd: 3, dmg: 9, n: 3, hits: 3, speed: 330},
    r2: ['+1 blade', {n: '+1'}], r4: ['+3 foes each, +60% damage', {hits: '+3', dmg: 1.6}], r5: ['+2 blades', {n: '+2'}],
    a: {id: 'tasteforit', name: 'A Taste for It', text: 'Each time a small blade hits a foe, that blade\'s next hit does 25% more damage.'},
    b: {id: 'homeroost', name: 'Home to Roost', text: 'After its last hit, *each small blade comes back and circles you* for 3 seconds, cutting foes it touches for 70% of its damage.'}}),
  // ───────────── SLASH
  A('shadowslash', 'Shadow Slash', 'slash', 'blade', 'wide arc', {vs: 'Whip', first: true, makes: ['slash'],
    text: 'Slashes every foe in a wide arc in front of you, aimed at the nearest foe.', also: {shadow: 'Each time you Slash with this ability, your Shadows cut too, and the cuts of your Shadows are Slashes.'},
    base: {cd: 1.35, dmg: 14, r: 126, arc: 2.3, back: 0},
    r2: ['20% further, +30% damage', {r: 1.2, dmg: 1.3}], r4: ['Twice the damage', {dmg: 2}], r5: ['Slashes behind you as well', {back: '+1'}],
    a: {id: 'crosscut', name: 'Cross Cut', text: 'Right after the first Slash, *you Slash a second time* over the same arc. The second Slash reaches 40% further and does 80% of the damage.'},
    b: {id: 'longnight', name: 'Long Reach', text: 'This Slash reaches 35% further. Foes in the outer part of the arc take 50% more damage.'}}),
  A('bladehalo', 'Blade Halo', 'slash', 'cover', 'ring around you', {vs: 'Garlic and King Bible', first: true, makes: ['slash'],
    text: 'A ring of blades springs out around you, then snaps back. It Slashes every foe inside it twice: once going out, once coming back. Going out, it also pushes those foes away from you.', also: {shadow: 'The cuts of your Shadows are Slashes.'},
    base: {cd: 3.6, dmg: 11, r: 138},
    r2: ['20% wider, +30% damage', {r: 1.2, dmg: 1.3}], r4: ['Twice the damage', {dmg: 2}], r5: ['The ring springs out twice each time', {}],
    a: {id: 'heldopen', name: 'Held Open', text: 'After it springs out, *the ring of blades stays open around you for 2 seconds* and Slashes foes that touch its edge, for 60% of its damage.'},
    b: {id: 'keepaway', name: 'Keep Away', text: 'The ring pushes foes twice as far away from you. *Every foe it pushes then walks at half speed* for 2 seconds. Bosses are only slowed by a fifth.'}}),
  // ───────────── SHADOW
  A('shadowstep', 'Shadow Step', 'shadow', 'cover', 'dash', {first: true, makes: ['shadow', 'slash'],
    text: 'When foes are close, you dash in the direction you are walking. You Slash every foe in your path, *nothing can hurt you during the dash*, and you leave a Shadow where you started.',
    base: {cd: 5, dmg: 20, len: 135, w: 46},
    r2: ['+40% damage, 25% further', {dmg: 1.4, len: 1.25}], r4: ['Twice the damage, 25% wider', {dmg: 2, w: 1.25}], r5: ['Leaves a Shadow at both ends', {}],
    a: {id: 'ambush', name: 'Ambush', text: 'The Shadow you leave behind *cuts every foe around it right away*, for twice the damage of its normal cut.'},
    b: {id: 'nobodythere', name: 'Nobody There', text: '*Nothing can hurt you for 1 second* after the dash.'}}),
  A('shadowanchor', 'Shadow Anchor', 'shadow', 'trap', 'stands and throws', {vs: 'Peachone', first: true, makes: ['shadow'], uses: ['knife'],
    text: 'Leaves a Shadow next to you for {life} seconds. The Shadow throws a Knife at the nearest foe every {rate} seconds. Three Knives from a Shadow count as one of yours towards the next keen Knife.', also: {slash: 'The cuts of this Shadow are Slashes.'},
    base: {cd: 6, dmg: 12, life: 5, rate: .8, pierce: 2, n: 1},
    r2: ['The Shadow stays 2 seconds longer', {life: '+2'}], r4: ['Twice the damage, and its Knives hit 1 more foe', {dmg: 2, pierce: '+1'}], r5: ['Leaves two Shadows', {n: '+1'}],
    a: {id: 'openhand', name: 'Open Hand', text: 'The Shadow throws three Knives in a fan each time instead of one. Each does 60% of the damage.'},
    b: {id: 'decoy', name: 'Decoy', text: '*Foes near this Shadow walk to the Shadow instead of to you*. Bosses still come for you.'}}),
  A('smoke', 'Smoke Canister', 'shadow', 'cover', 'cloud', {vs: 'Santa Water', first: true, makes: ['shadow'],
    text: 'Throws a smoke canister into the biggest crowd near you. Foes inside the smoke take damage, walk at half speed and hit you half as hard. A Shadow stands inside the smoke.', also: {slash: 'The cuts of this Shadow are Slashes.', mark: 'Foes still inside when the smoke clears are Marked.'},
    base: {cd: 6, dmg: 5, r: 92, life: 4, n: 1},
    r2: ['20% wider, +40% damage', {r: 1.2, dmg: 1.4}], r4: ['Twice the damage, 1 second longer', {dmg: 2, life: '+1'}], r5: ['Throws two canisters', {n: '+1'}],
    a: {id: 'choke', name: 'Choke', text: 'For every half second a foe stays inside the smoke, the smoke does 20% more damage to that foe.'},
    b: {id: 'vanish', name: 'Vanish', text: 'The smoke goes off where you stand and *moves with you*. For the first 1.5 seconds every foe walks to the Shadow left in the smoke instead of to you. After that, only foes near that Shadow do. Bosses still come for you.'}}),
  // ───────────── MARK
  A('deathmark', 'Death Mark', 'mark', 'trap', 'on the toughest', {first: true, makes: ['mark', 'detonate'],
    text: 'Marks the foe with the most health near you, and the {n} foes nearest to it. Each Mark starts with {dmg} damage stored. After 4 seconds *the Mark on the first foe Detonates*. The other Marks run out as usual.',
    base: {cd: 4.5, dmg: 16, n: 4, range: 420},
    r2: ['+3 foes', {n: '+3'}], r4: ['Twice the damage, +3 foes', {dmg: 2, n: '+3'}], r5: ['These Marks store twice as much', {}],
    a: {id: 'grudge', name: 'Grudge', text: 'The Mark on the foe with the most health *never runs out and no longer Detonates by itself*. Instead, each time you use this ability on that foe again, the foe takes all the damage its Mark has stored, and the Mark starts storing from zero.'},
    b: {id: 'wordgetsround', name: 'Word Gets Round', text: 'When a Marked foe dies, *its Mark also moves to the nearest foe without a Mark*. The moved Mark keeps half of its stored damage and the time it had left.'}}),
  A('grapple', 'Grapple Line', 'mark', 'trap', 'long line', {first: true, makes: ['mark'],
    text: 'Fires a line through the most foes it can reach. The line pulls every foe it hits into one spot and Marks them. Each Mark starts with {dmg} damage stored.', also: {detonate: 'Foes on the line that already have a Mark are Detonated first.'},
    base: {cd: 5, dmg: 20, len: 330, w: 44},
    r2: ['25% longer, +35% damage', {len: 1.25, dmg: 1.35}], r4: ['Twice the damage, 40% wider', {dmg: 2, w: 1.4}], r5: ['Fires a second line the other way', {}],
    a: {id: 'reeledin', name: 'Reeled In', text: '*The foes you pull cannot move for 1.5 seconds*. Bosses are held for 0.3 seconds.'},
    b: {id: 'tripwire', name: 'Tripwire', text: 'The line stays on the ground for 4 seconds. *A foe that touches the line is stunned for half a second and Marked*. That Mark starts with half as much damage stored.'}}),
  // ───────────── DETONATE
  A('blackout', 'Blackout', 'detonate', 'trap', 'everyone in sight', {vs: 'Pentagram', makes: ['detonate'], uses: ['mark'], needs: ['mark'],
    text: '*Detonates every Mark on screen*, one after another. If fewer than {wait} foes are Marked, it Marks every foe near you first.',
    base: {cd: 8, dmg: 12, wait: 4, r: 170, boost: 1},
    r2: ['Its Detonations hit 30% harder', {boost: 1.3}], r4: ['Its Detonations hit 40% harder still', {boost: 1.4}], r5: ['1 second later, every foe near you is Marked', {}],
    a: {id: 'pitchdark', name: 'Pitch Dark', text: '*No foe on screen can move for 1.5 seconds*. Bosses are held for 0.3 seconds.'},
    b: {id: 'slowfuse', name: 'Slow Fuse', text: 'When this ability Detonates a Mark, *the Mark stays on the foe and Detonates again 1 second later*, at half strength.'}}),
  A('hollowcloak', 'Hollow Cloak', 'detonate', 'cover', 'answers a hit', {vs: 'Laurel', makes: ['detonate'], uses: ['mark'], needs: ['mark'],
    text: '*The next hit on you does no damage*. When that happens, the cloak bursts: it hurts and pushes away every foe around you, Detonates their Marks, and nothing can hurt you for {safe} second.',
    base: {cd: 9, dmg: 30, r: 150, guards: 1, safe: 1},
    r2: ['20% wider, +40% damage', {r: 1.2, dmg: 1.4}], r4: ['Blocks two hits', {guards: '+1'}], r5: ['Ready again 3 seconds sooner', {cd: '-3'}],
    a: {id: 'nothinginside', name: 'Nothing Inside', text: '*Every foe the burst hits and does not kill is Marked*.'},
    b: {id: 'givenback', name: 'Given Back', text: 'Each time the cloak blocks a hit, you heal 12 health.'}}),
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
  link('conjurersedge', "Conjurer's Edge", ['knife', 'shadow'], 'Every {nth} Knife you throw is keen. *A keen Knife leaves a Shadow* beside the first foe it hits.'),
  link('pressganged', 'Press-Ganged', ['shadow', 'knife'], '*Each of your Shadows throws a Knife every second* at the foe nearest to that Shadow. Three Knives from a Shadow count as one of yours towards the next keen Knife.'),
  link('mirrorblades', 'Mirror Blades', ['knife', 'shadow'], 'Each time you throw a Knife, *every Shadow throws a Knife at the same foe* for 60% of its damage. Knives thrown this way do not count towards the next keen Knife.'),
  link('brandingthrow', 'Branding Throw', ['knife', 'mark'], 'Every {nth} Knife you throw is keen. *A keen Knife Marks every foe it hits*.'),
  link('cutdeep', 'Cut Deep', ['slash', 'mark'], '*Your Slashes Mark every foe they hit*. The same foe can be Marked this way once every 3 seconds.'),
  link('fuse', 'Fuse', ['slash', 'detonate'], '*When you Slash a Marked foe, its Mark Detonates*.'),
  link('afterimageedge', 'Afterimage Edge', ['slash', 'shadow'], '*Each time a Shadow cuts, it cuts twice*, and its cuts reach 30% further.'),
  link('crossfire', 'Crossfire Doctrine', ['knife', 'shadow'], 'When you and one of your Shadows hit the same foe within 1 second, *that foe takes the harder of the two hits a second time*. At most once a second on the same foe.'),
  link('hollowreckoning', 'Hollow Reckoning', ['shadow', 'detonate'], 'When a Shadow disappears, *it Detonates every Mark near it*. A Shadow disappears when its time is up or when a new one takes its place.'),
  link('massgrave', 'Mass Grave', ['mark', 'detonate'], 'When a Marked foe dies, *its Mark Detonates* at half strength, instead of the nearest foe taking the stored damage. Up to three in a row, and at most 10 a second.'),
  deep('legion', 'Legion', 'shadow', 'Each time an ability leaves a Shadow, *it leaves a second Shadow beside it*. Two more Shadows can stand at a time. A few Unleashed forms still leave only one.'),
  deep('thelongdark', 'The Long Dark', 'shadow', 'Shadows stay 3 seconds longer.'),
  deep('markedmemory', 'Marked Memory', 'mark', 'Marks store another 20% of the damage a foe takes.'),
  deep('chainreaction', 'Chain Reaction', 'detonate', 'When a Detonation kills a Marked foe, *the two nearest Marks Detonate too*, at half strength.'),
  deep('pyre', 'Pyre', 'detonate', 'Detonations reach 30% further, and *the ground where a Mark Detonates burns* for 2 seconds.'),

  // ── not from the manifesto
  link('followthrough', 'Follow Through', ['knife', 'slash'], 'When one of your Slashes hits 5 foes or more, *your next 3 Knives are keen*, so each hits twice as hard. At most once every 2 seconds.'),
  link('openedup', 'Opened Up', ['slash', 'knife'], 'Every {nth} Knife you throw is keen. *A keen Knife also Slashes every foe* around the first foe it hits, for 60% of its damage. At most twice a second.'),
  link('pinpulled', 'Pin Pulled', ['knife', 'detonate'], 'Every {nth} Knife you throw is keen. *A keen Knife Detonates the Mark on every foe it hits*.'),
  link('silentwitness', 'Silent Witness', ['mark', 'shadow'], 'When a Marked foe dies, *a Shadow appears where that foe died*. At most once every 2 seconds.'),
  link('countdown', 'Countdown', ['mark', 'detonate'], 'When a Mark runs out of time, *that Mark Detonates* at half strength.'),
  link('openwound', 'Open Wound', ['mark', 'slash'], 'A Mark *stores all the damage the foe takes from Slashes*, not just 20% of it.'),
  link('flinch', 'Flinch', ['shadow', 'detonate'], 'When a Mark Detonates near a Shadow, *that Shadow cuts at once*. Each Shadow at most once a second.'),
  deep('honed', 'Honed', 'knife', 'Every {nth} Knife you throw is keen. Keen Knives hit three times as hard instead of twice.', {sure: true}),
  deep('goodarm', 'Good Arm', 'knife', 'Every {nth} Knife you throw is keen. When a keen Knife kills a foe, *your next Knife is keen too*.'),
  deep('crowdwork', 'Crowd Work', 'slash', 'A Slash that hits 5 foes or more hits 60% harder instead of 25%, and *pushes them away from you*.'),
  deep('andagain', 'And Again', 'slash', 'When one of your Slashes kills 3 foes or more, *every other foe that Slash hit is Slashed a second time*.'),
  deep('standin', 'Stand-In', 'shadow', 'When a foe would hurt you, *your oldest Shadow takes that hit instead* and disappears. At most once every 8 seconds.'),
  deep('restless', 'Restless', 'shadow', '*Your Shadows walk to the nearest foe* instead of standing still.', {sure: true}),
  deep('interest', 'Compound Interest', 'mark', 'The damage stored in a Mark grows by 15% every second.', {sure: true}),
  deep('heavyconscience', 'Heavy Conscience', 'mark', 'Marked foes walk 30% slower, and their hits on you hurt half as much.', {sure: true}),
  deep('shellshock', 'Shell Shock', 'detonate', '*Every foe a Detonation hits is stunned for half a second*. At most once every 3 seconds on the same foe. Bosses are never stunned.'),
  deep('patience', 'Patience', 'detonate', 'A Detonation hits 25% harder for every second the Mark has been on that foe, up to twice as hard.'),
  kind('openingmove', 'Opening Move', ['blade'], 'Your Attacks do 60% more damage to foes at full health.'),
  kind('setup', 'Set-Up', ['trap', 'blade'], 'When you use one of your Traps, your Attacks do 40% more damage for the next 2 seconds.'),
  kind('exitstrategy', 'Exit Strategy', ['cover'], 'When one of your Defenses goes off, *every other ability you have is ready 1 second sooner*.'),
  kind('allangles', 'All Angles', ['blade', 'trap', 'cover'], 'While you have at least one Attack, one Trap and one Defense, everything you do hits 20% harder.', {sure: true}),
  kind('manyfaces', 'Many Faces', [], 'You hit 7% harder for every different keyword you have.', {sure: true}),
  change('onlyone', 'Only One', ['shadow'], 'The Shadow your abilities leave *never disappears*, and its cuts hit three times as hard.', 'Your abilities can only keep one Shadow at a time. Unleashed forms are not held to that.', {sure: true}),
  change('openaccount', 'Open Account', ['mark'], '*Marks never run out*, so they keep on storing.', 'A foe no longer takes the stored damage after 4 seconds. When the foe dies, the nearest foe takes it.', {sure: true, also: {detonate: 'Detonating them works as before.'}}),
  change('deadstop', 'Dead Stop', ['knife'], 'Your Knives hit three times as hard.', 'Your Knives stop at the first foe they hit. The big blade of Bat-Blade still passes through foes, and does not hit harder.', {sure: true}),
  change('closework', 'Close Work', ['slash'], 'Your Slashes hit twice as hard.', 'Your Slashes reach 25% less far.', {sure: true, also: {shadow: 'The cuts of your Shadows do too.'}}),
  change('unhooded', 'Unhooded', [], 'You hit 35% harder.', 'Every hit on you hurts 50% more.', {sure: true}),
];
// One fixed rarity for each Boon, as relics have: 0 Common, 1 Uncommon, 2 Rare, 3 Legendary. The more it changes a run, or the more damage it added in the same
// fights with and without it, the rarer it is. No link boon is Legendary, because an ability needs its own to be Unleashed.
const RARE = ['followthrough honed goodarm pinpulled mirrorblades andagain markedmemory heavyconscience silentwitness chainreaction shellshock patience openingmove setup', 'brandingthrow openedup pressganged crossfire fuse crowdwork openwound flinch interest massgrave hollowreckoning pyre exitstrategy allangles', 'conjurersedge cutdeep afterimageedge countdown thelongdark standin restless manyfaces deadstop closework', 'legion onlyone openaccount unhooded'];
RARE.forEach((l, tier) => { for (const id of l.split(' ')) AUGMENTS.find(a => a.id === id).tier = tier; });

// What each ability turns into. A link boon unleashes one of them, so each form asks for a choice of its own; Razor Knife, which every run starts with, takes any link with Knife in it.
export const ULT = {
  razorknife: {link: 'conjurersedge', any: 'knife', name: 'Every Knife There Is', text: 'It never stops: a Knife every eighth of a second', by: {shadow: 'and a Shadow walks beside you and throws one for every two of yours', mark: 'and every 3rd one is keen', slash: 'and you Slash everyone close to you with every handful', detonate: 'and they Detonate the Marked foes they hit'}, other: 'and the other keyword in the link adds to it: with Shadow, a Shadow walks beside you and throws one for every two of yours; with Mark, every 3rd one is keen; with Slash, you Slash everyone close to you with every handful; with Detonate, they Detonate the Marked foes they hit', set: {cd: .5, n: '+1'}},
  batblade: {link: 'mirrorblades', name: 'New Moon', text: 'The big blade is twice the size. Before it returns to you, *it flies to each of your Shadows*, cutting every foe in between.', set: {r: 2, dmg: 1.4}},
  flock: {link: 'brandingthrow', name: 'Cauldron', text: 'Lets six more small blades go, and *the small blades Mark every foe they hit*.', set: {n: '+6', hits: '+2'}},
  shadowslash: {link: 'cutdeep', name: 'Last Thing They See', text: 'Slashes all the way round you and reaches 40% further. *A Marked foe is Slashed three times instead of once*.', set: {r: 1.4, dmg: 1.2, arc: 3}},
  bladehalo: {link: 'fuse', name: 'Bladestorm', text: 'The ring of blades stays open around you for the rest of the run and *Detonates every Mark it touches*.', set: {dmg: 2, r: 1.15}},
  shadowstep: {link: 'afterimageedge', name: 'Everywhere at Once', text: 'Each time you dash, *four Shadows dash too*, each through a different crowd, and stay where they stop. At most 7 Shadows can stand; after that the oldest disappears.', set: {len: 1.4, w: 1.3, dmg: 1.3}},
  shadowanchor: {link: 'pressganged', name: 'Firing Line', text: 'Leaves three Shadows in a row. They throw twice as often, their Knives hit twice as hard, and *their Knives pass through every foe*.', set: {n: '+1', rate: .5, dmg: 2, pierce: '+99'}},
  smoke: {link: 'conjurersedge', name: 'Nightfall', text: 'The smoke is 60% wider, and *Knives fly out of it at foes* the whole time.', set: {r: 1.6, life: '+1'}},
  deathmark: {link: 'massgrave', name: 'The Whole List', text: '*Marks every foe on screen*, and Detonates the Mark on the foe with the most health near you right away.', set: {n: '+40'}},
  grapple: {link: 'silentwitness', name: 'No Way Out', text: 'Fires six lines at once, all round you. *Three Shadows appear, and every foe a line hits is pulled to one of them*.', set: {len: 1.2, dmg: 1.2}},
  blackout: {link: 'countdown', name: 'Longest Night', text: '*Goes off three times in a row*. In between, it Marks the 90 foes nearest to you.', set: {boost: 1.2, wait: .25}},
  hollowcloak: {link: 'hollowreckoning', name: 'Nobody Home', text: 'Blocks two more hits. The burst hits three times as hard, and each block leaves a Shadow that *bursts the same way when it disappears*.', set: {guards: '+2', r: 1.3, dmg: 3}},
};
