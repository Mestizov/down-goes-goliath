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
    text: 'Throws a Knife at whatever is nearest. It hits up to {pierce} foes on its way.',
    base: {cd: 1, dmg: 13, n: 1, pierce: 2, speed: 430, range: 400},
    r2: ['+1 Knife', {n: '+1'}], r4: ['+1 Knife, +60% damage', {n: '+1', dmg: 1.6}], r5: ['Knives pass through everyone', {pierce: '+99'}],
    a: {id: 'bothways', name: 'Eyes Behind', text: '*Throws the same behind you as well*.'},
    b: {id: 'heartseeker', name: 'Heartseeker', text: 'Knives go for the toughest foe in reach, and hit 25% harder for every foe they passed on the way.'}}),
  A('batblade', 'Bat-Blade', 'knife', 'blade', 'out and back', {vs: 'Cross', first: true, makes: ['knife'],
    text: 'Throws the big blade, a Knife that cuts through everyone on the way out, turns, and cuts them again on the way back.',
    base: {cd: 3, dmg: 19, r: 26, n: 1, range: 270, hang: 0},
    r2: ['+1 blade', {n: '+1'}], r4: ['Twice the damage', {dmg: 2}], r5: ['Hangs at the far end for a second, spinning', {hang: '+1'}],
    a: {id: 'longwayround', name: 'The Long Way Round', text: 'It flies a full circle around you before it comes back.'},
    b: {id: 'caught', name: 'Caught', text: 'The moment you catch it, *it goes out again at the next foe*, at 60% damage.'}}),
  A('flock', 'Small Hours', 'knife', 'blade', 'hunts by itself', {vs: 'Runetracer', first: true, makes: ['knife'],
    text: 'Lets {n} small bat-blades go. Each is a Knife that hunts down {hits} foes, one after another.', also: {mark: 'They go for Marked foes first.'},
    base: {cd: 3, dmg: 9, n: 3, hits: 3, speed: 330},
    r2: ['+1 blade', {n: '+1'}], r4: ['+3 foes each, +60% damage', {hits: '+3', dmg: 1.6}], r5: ['+2 blades', {n: '+2'}],
    a: {id: 'tasteforit', name: 'A Taste for It', text: 'Every foe a blade hits makes its next hit 25% harder.'},
    b: {id: 'homeroost', name: 'Home to Roost', text: 'When they are done they circle you for 3 seconds and cut whatever comes close.'}}),
  // ───────────── SLASH
  A('shadowslash', 'Shadow Slash', 'slash', 'blade', 'wide arc', {vs: 'Whip', first: true, makes: ['slash'],
    text: 'Slashes a wide arc at whatever is nearest.', also: {shadow: 'Your Shadows cut with you, and their cuts are Slashes.'},
    base: {cd: 1.35, dmg: 14, r: 126, arc: 2.3, back: 0},
    r2: ['20% further, +30% damage', {r: 1.2, dmg: 1.3}], r4: ['Twice the damage', {dmg: 2}], r5: ['Slashes behind you as well', {back: '+1'}],
    a: {id: 'crosscut', name: 'Cross Cut', text: 'A second Slash comes straight back the other way, 40% further, at 80% damage.'},
    b: {id: 'longnight', name: 'Long Reach', text: 'Reaches 35% further, and hits hardest at the tip: 50% more to whoever is out there.'}}),
  A('bladehalo', 'Blade Halo', 'slash', 'cover', 'ring around you', {vs: 'Garlic and King Bible', first: true, makes: ['slash'],
    text: 'A ring of blades springs out all round you and snaps back, a Slash each way. Going out, it throws foes back.', also: {shadow: 'Your Shadows\' cuts are Slashes.'},
    base: {cd: 3.6, dmg: 11, r: 138},
    r2: ['20% wider, +30% damage', {r: 1.2, dmg: 1.3}], r4: ['Twice the damage', {dmg: 2}], r5: ['Springs out twice', {}],
    a: {id: 'heldopen', name: 'Held Open', text: 'The ring stays out for 2 seconds, turning, and Slashes whoever touches it.'},
    b: {id: 'keepaway', name: 'Keep Away', text: 'It throws them twice as far, and they walk at half speed for 2 seconds.'}}),
  // ───────────── SHADOW
  A('shadowstep', 'Shadow Step', 'shadow', 'cover', 'dash', {first: true, makes: ['shadow', 'slash'],
    text: 'When foes are close, dashes the way you are walking. Slashes everyone on the path, *nothing can touch you*, and a Shadow stays where you were.',
    base: {cd: 5, dmg: 20, len: 135, w: 46},
    r2: ['+40% damage, 25% further', {dmg: 1.4, len: 1.25}], r4: ['Twice the damage, 25% wider', {dmg: 2, w: 1.25}], r5: ['Leaves a Shadow at both ends', {}],
    a: {id: 'ambush', name: 'Ambush', text: 'The Shadow it leaves cuts everyone around it at once, for twice the damage.'},
    b: {id: 'nobodythere', name: 'Nobody There', text: '*Nothing can touch you for 1 second afterwards*.'}}),
  A('shadowanchor', 'Shadow Anchor', 'shadow', 'trap', 'stands and throws', {vs: 'Peachone', first: true, makes: ['shadow'], uses: ['knife'],
    text: 'Leaves a Shadow that throws a Knife every {rate} seconds for {life} seconds. Three of its Knives count as one of yours towards the next keen one.', also: {slash: 'Its cuts are Slashes.'},
    base: {cd: 6, dmg: 12, life: 5, rate: .8, pierce: 2, n: 1},
    r2: ['Stands 2 seconds longer', {life: '+2'}], r4: ['Twice the damage, and its Knives hit 1 more foe', {dmg: 2, pierce: '+1'}], r5: ['Leaves two', {n: '+1'}],
    a: {id: 'openhand', name: 'Open Hand', text: 'It throws three Knives in a fan instead of one, at 60% damage each.'},
    b: {id: 'decoy', name: 'Decoy', text: '*Foes near it go for the Shadow instead of you*. Bosses are not fooled.'}}),
  A('smoke', 'Smoke Canister', 'shadow', 'cover', 'cloud', {vs: 'Santa Water', first: true, makes: ['shadow'],
    text: 'Throws a canister into the thickest crowd. The smoke chokes foes: they walk at half speed and hit half as hard. A Shadow waits inside.', also: {slash: 'Its cuts are Slashes.', mark: 'Whoever is still in it when it clears is Marked.'},
    base: {cd: 6, dmg: 5, r: 92, life: 4, n: 1},
    r2: ['20% wider, +40% damage', {r: 1.2, dmg: 1.4}], r4: ['Twice the damage, 1 second longer', {dmg: 2, life: '+1'}], r5: ['Throws two', {n: '+1'}],
    a: {id: 'choke', name: 'Choke', text: 'A foe takes 20% more from the smoke every half second it stays inside.'},
    b: {id: 'vanish', name: 'Vanish', text: 'It goes off at your feet and stays around you. For 1.5 seconds *every foe loses sight of you* and goes for the Shadow it left. After that only those near the Shadow do. Bosses are not fooled.'}}),
  // ───────────── MARK
  A('deathmark', 'Death Mark', 'mark', 'trap', 'on the toughest', {first: true, makes: ['mark', 'detonate'],
    text: 'Marks the toughest foe near you and the {n} nearest to it. Each Mark starts out holding {dmg} damage. When the time is up, *the Mark on the toughest one Detonates*.',
    base: {cd: 4.5, dmg: 16, n: 4, range: 420},
    r2: ['+3 foes', {n: '+3'}], r4: ['Twice the damage, +3 foes', {dmg: 2, n: '+3'}], r5: ['These Marks store twice as much', {}],
    a: {id: 'grudge', name: 'Grudge', text: 'The Mark on the toughest foe *never runs out, so it no longer Detonates by itself*. Every time this comes round, that foe takes all of what the Mark holds, and it starts storing again.'},
    b: {id: 'wordgetsround', name: 'Word Gets Round', text: 'When a Marked foe dies, *its Mark also jumps to the nearest foe without one*, with half of what it held and the time it had left.'}}),
  A('grapple', 'Grapple Line', 'mark', 'trap', 'long line', {first: true, makes: ['mark'],
    text: 'Fires the grapple through the longest line of foes, drags them into one heap and Marks them. Each Mark starts out holding {dmg} damage.', also: {detonate: 'Anyone who already had a Mark is Detonated first.'},
    base: {cd: 5, dmg: 20, len: 330, w: 44},
    r2: ['25% longer, +35% damage', {len: 1.25, dmg: 1.35}], r4: ['Twice the damage, 40% wider', {dmg: 2, w: 1.4}], r5: ['Fires a second line the other way', {}],
    a: {id: 'reeledin', name: 'Reeled In', text: '*The heap cannot move for 1.5 seconds*.'},
    b: {id: 'tripwire', name: 'Tripwire', text: 'The line stays up for 4 seconds. Whoever crosses it trips and is Marked, with half as much in it.'}}),
  // ───────────── DETONATE
  A('blackout', 'Blackout', 'detonate', 'trap', 'everyone in sight', {vs: 'Pentagram', makes: ['detonate'], uses: ['mark'], needs: ['mark'],
    text: 'The lights go out and *every Mark in sight Detonates*, one after another. With fewer than {wait} foes Marked, it Marks everyone near you first.',
    base: {cd: 8, dmg: 12, wait: 4, r: 170, boost: 1},
    r2: ['Its Detonations hit 30% harder', {boost: 1.3}], r4: ['Its Detonations hit 40% harder still', {boost: 1.4}], r5: ['When the lights come back, everyone still near you is Marked', {}],
    a: {id: 'pitchdark', name: 'Pitch Dark', text: 'Foes cannot see: *nobody in sight moves for 1.5 seconds*.'},
    b: {id: 'slowfuse', name: 'Slow Fuse', text: '*The Marks are not used up*. They go off again a second later, at half strength.'}}),
  A('hollowcloak', 'Hollow Cloak', 'detonate', 'cover', 'answers a hit', {vs: 'Laurel', makes: ['detonate'], uses: ['mark'], needs: ['mark'],
    text: '*Swallows the next hit whole*. Then the cloak bursts open, throws everyone back and Detonates every Mark around you. Nothing can touch you for {safe} second.',
    base: {cd: 9, dmg: 30, r: 150, guards: 1, safe: 1},
    r2: ['20% wider, +40% damage', {r: 1.2, dmg: 1.4}], r4: ['Swallows two hits', {guards: '+1'}], r5: ['Ready again 3 seconds sooner', {cd: '-3'}],
    a: {id: 'nothinginside', name: 'Nothing Inside', text: '*Whoever it hits and does not kill is Marked*.'},
    b: {id: 'givenback', name: 'Given Back', text: 'Swallowing a hit heals 12 health.'}}),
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
  link('conjurersedge', "Conjurer's Edge", ['knife', 'shadow'], '*A keen Knife leaves a Shadow* beside the first foe it hits.'),
  link('pressganged', 'Press-Ganged', ['shadow', 'knife'], '*Every Shadow throws a Knife a second* at whoever is nearest to it. Three of those count as one of yours towards the next keen one.'),
  link('mirrorblades', 'Mirror Blades', ['knife', 'shadow'], 'Each time you throw, *every Shadow throws one Knife at the same foe*, at 60% damage. Those do not count towards a keen one.'),
  link('brandingthrow', 'Branding Throw', ['knife', 'mark'], '*A keen Knife Marks everyone it hits*.'),
  link('cutdeep', 'Cut Deep', ['slash', 'mark'], '*Slashes Mark*, once every 3 seconds on the same foe.'),
  link('fuse', 'Fuse', ['slash', 'detonate'], '*Slashing a Marked foe Detonates it*.'),
  link('afterimageedge', 'Afterimage Edge', ['slash', 'shadow'], '*Shadows cut twice* instead of once, and 30% further.'),
  link('crossfire', 'Crossfire Doctrine', ['knife', 'shadow'], 'When you and a Shadow both hit a foe within a second, *it takes the harder of the two hits again*. Once a second on the same foe.'),
  link('hollowreckoning', 'Hollow Reckoning', ['shadow', 'detonate'], 'When a Shadow runs out or makes room for another, *it Detonates every Mark near it*.'),
  link('massgrave', 'Mass Grave', ['mark', 'detonate'], '*A foe that dies Marked Detonates* at half strength, instead of passing its damage on. Up to three in a row, and 10 a second.'),
  deep('legion', 'Legion', 'shadow', 'Every Shadow an ability leaves *has a second one beside it*, and two more can stand at a time. A few Unleashed forms bring Shadows that come alone.'),
  deep('thelongdark', 'The Long Dark', 'shadow', 'Shadows stay 3 seconds longer.'),
  deep('markedmemory', 'Marked Memory', 'mark', 'Marks store another 20% of the damage a foe takes.'),
  deep('chainreaction', 'Chain Reaction', 'detonate', 'A Detonation that kills a Marked foe *also Detonates the two nearest Marks*, at half strength.'),
  deep('pyre', 'Pyre', 'detonate', 'Detonations reach 30% further, and *the ground where they go off burns* for 2 seconds.'),

  // ── not from the manifesto
  link('followthrough', 'Follow Through', ['knife', 'slash'], 'When a Slash hits 5 foes or more, *your next 3 Knives are keen*. At most once every 2 seconds.'),
  link('openedup', 'Opened Up', ['slash', 'knife'], '*A keen Knife also Slashes everyone* around the first foe it hits, for 60% of its damage. At most twice a second.'),
  link('pinpulled', 'Pin Pulled', ['knife', 'detonate'], '*A keen Knife Detonates every Marked foe it hits*.'),
  link('silentwitness', 'Silent Witness', ['mark', 'shadow'], 'When a Marked foe dies, *a Shadow appears where it fell*. At most once every 2 seconds.'),
  link('countdown', 'Countdown', ['mark', 'detonate'], '*A Mark that runs out Detonates*, at half strength.'),
  link('openwound', 'Open Wound', ['mark', 'slash'], 'A Marked foe *stores all the damage it takes from Slashes*, not just a share of it.'),
  link('flinch', 'Flinch', ['shadow', 'detonate'], 'When a Mark Detonates near a Shadow, *that Shadow cuts at once*. Each Shadow at most once a second.'),
  deep('honed', 'Honed', 'knife', 'Keen Knives hit three times as hard instead of twice.', {sure: true}),
  deep('goodarm', 'Good Arm', 'knife', 'When a keen Knife kills a foe, *your next Knife is keen too*.'),
  deep('crowdwork', 'Crowd Work', 'slash', 'A Slash that hits 5 foes or more hits 60% harder instead of 25%, and *pushes them away from you*.'),
  deep('andagain', 'And Again', 'slash', 'When a Slash kills 3 foes or more, *everyone else it hit is Slashed a second time*.'),
  deep('standin', 'Stand-In', 'shadow', 'When a foe would hit you, *your oldest Shadow takes the hit instead* and is gone. At most once every 8 seconds.'),
  deep('restless', 'Restless', 'shadow', '*Your Shadows walk to the nearest foe* instead of standing still.', {sure: true}),
  deep('interest', 'Compound Interest', 'mark', 'What a Mark has stored grows by 15% every second.', {sure: true}),
  deep('heavyconscience', 'Heavy Conscience', 'mark', 'Marked foes walk 30% slower, and their hits on you hurt half as much.', {sure: true}),
  deep('shellshock', 'Shell Shock', 'detonate', 'Everyone a Detonation hits *is stunned for half a second*. At most once every 3 seconds on the same foe, and never bosses.'),
  deep('patience', 'Patience', 'detonate', 'A Mark Detonates 25% harder for every second it has been on the foe, up to twice as hard.'),
  kind('openingmove', 'Opening Move', ['blade'], 'Your Attacks hit foes that are still at full health 60% harder.'),
  kind('setup', 'Set-Up', ['trap', 'blade'], 'For 2 seconds after one of your Traps goes off, your Attacks hit 40% harder.'),
  kind('exitstrategy', 'Exit Strategy', ['cover'], 'When one of your Defenses goes off, *all your other abilities are ready 1 second sooner*.'),
  kind('allangles', 'All Angles', ['blade', 'trap', 'cover'], 'While you carry an Attack, a Trap and a Defense, everything you do hits 20% harder.', {sure: true}),
  kind('manyfaces', 'Many Faces', [], 'You hit 7% harder for every different keyword you have.', {sure: true}),
  change('onlyone', 'Only One', ['shadow'], 'The Shadow your abilities leave *never runs out*, and its cuts hit three times as hard.', 'Your abilities can only keep one Shadow at a time. Unleashed forms are not held to that.', {sure: true}),
  change('openaccount', 'Open Account', ['mark'], '*Marks never run out*, so they keep on storing.', 'A Mark no longer pays by itself after 4 seconds. The foe has to die first.', {sure: true, also: {detonate: 'Detonating them works as before.'}}),
  change('deadstop', 'Dead Stop', ['knife'], 'Your Knives hit three times as hard.', 'They stop at the first foe they hit. The big blade of Bat-Blade is not changed.', {sure: true}),
  change('closework', 'Close Work', ['slash'], 'Your Slashes hit twice as hard.', 'They reach a quarter less far.', {sure: true, also: {shadow: 'The cuts of your Shadows do too.'}}),
  change('unhooded', 'Unhooded', [], 'You hit 35% harder.', 'Every hit on you hurts 50% more.', {sure: true}),
];

// What each ability turns into. A link boon unleashes one of them, so each form asks for a choice of its own; Razor Knife, which every run starts with, takes any link with Knife in it.
export const ULT = {
  razorknife: {link: 'conjurersedge', any: 'knife', name: 'Every Knife There Is', text: 'It never stops: a Knife every eighth of a second', by: {shadow: 'and a Shadow walks beside you and throws one for every two of yours', mark: 'and every 3rd one is keen', slash: 'and you Slash everyone close to you with every handful', detonate: 'and they Detonate the Marked foes they hit'}, other: 'and the other keyword in the link adds to it: with Shadow, a Shadow walks beside you and throws one for every two of yours; with Mark, every 3rd one is keen; with Slash, you Slash everyone close to you with every handful; with Detonate, they Detonate the Marked foes they hit', set: {cd: .5, n: '+1'}},
  batblade: {link: 'mirrorblades', name: 'New Moon', text: 'The blade is twice the size, and before it comes home it flies from Shadow to Shadow, cutting everyone in between.', set: {r: 2, dmg: 1.4}},
  flock: {link: 'brandingthrow', name: 'Cauldron', text: 'Six more bat-blades, and they Mark every foe they hit.', set: {n: '+6', hits: '+2'}},
  shadowslash: {link: 'cutdeep', name: 'Last Thing They See', text: 'Slashes all the way round, 40% further. A Marked foe is cut three times.', set: {r: 1.4, dmg: 1.2, arc: 3}},
  bladehalo: {link: 'fuse', name: 'Bladestorm', text: 'The ring never comes back in. It turns around you for good and Detonates every Mark it touches.', set: {dmg: 2, r: 1.15}},
  shadowstep: {link: 'afterimageedge', name: 'Everywhere at Once', text: 'Four Shadows step with you, each through a different crowd, and stay where they end up. With 7 Shadows standing, the oldest makes room.', set: {len: 1.4, w: 1.3, dmg: 1.3}},
  shadowanchor: {link: 'pressganged', name: 'Firing Line', text: 'Leaves three in a row. They throw twice as fast, twice as hard, and their Knives pass through everyone.', set: {n: '+1', rate: .5, dmg: 2, pierce: '+99'}},
  smoke: {link: 'conjurersedge', name: 'Nightfall', text: 'The cloud is 60% wider, and Knives come out of it the whole time.', set: {r: 1.6, life: '+1'}},
  deathmark: {link: 'massgrave', name: 'The Whole List', text: 'Marks everyone in sight, and Detonates the toughest one near you on the spot.', set: {n: '+40'}},
  grapple: {link: 'silentwitness', name: 'No Way Out', text: 'Six lines at once, all round. Everyone they catch is dragged to a Shadow.', set: {len: 1.2, dmg: 1.2}},
  blackout: {link: 'countdown', name: 'Longest Night', text: 'Goes out three times in a row, and in between Marks the 90 foes nearest to you.', set: {boost: 1.2, wait: .25}},
  hollowcloak: {link: 'hollowreckoning', name: 'Nobody Home', text: 'Swallows two more hits, and each time a Shadow takes your place. The burst hits three times as hard, and that Shadow does the same when it goes.', set: {guards: '+2', r: 1.3, dmg: 3}},
};
