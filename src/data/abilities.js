import {ABILITIES as NIGHT} from './nightveil.js';
import {ABILITIES as OATH} from './oathless.js';
import {ABILITIES as MORE} from './more.js';
import {growFrom} from './ways.js';
// Talus's first thirty; the other 21 are in more.js. You carry six. `tags` is what makes them work with the Augments: how the attack reaches (Projectile, Melee, Cleave) and what
// damage it does (Physical, Shock). What an ability is (Crack, Charge...) is its home keyword. A fork may change the tags.
//
// He is a bruiser: he smashes, claps, grabs, throws and tears up the street, and the more he
// hits and gets hit the harder he hits. Everything here fires by itself, so everything here either kills or keeps him alive.
//
// PACE. Each ability takes its rhythm from the Vampire Survivors weapon that works most like it (`vs`), read off that weapon's own
// page on https://vampire.survivors.wiki/w/Weapons on 22 December 2026 and checked against the game's data files:
//   Fire Wand 3.0 · Bone 3.0 · Runetracer 3.0 · Cherry Bomb 3.0 · Greatest Jubilee 3.0 · Axe 4.0 · Flames of Misspell 4.0
//   Santa Water 4.5 (2 s puddles, a hit every 0.5) · Lightning Ring 4.5 · Shadow Pinion 6.0 · King Bible 3 s on, 3 s off
//   Peachone 4 s on, a volley a second · Laurel 10, down to 8 · Pentagram 90, down to 60
// The rest have no twin there (vs: null). Most of those wait 6 seconds, the slow end of the same range. Pile Driver was the Whip until it became
// a punch on one foe; it goes twice as fast to make up for it. The Pentagram's 90 is cut to 20 for a run half as long with a clock that ends at 2.4 times the speed.
// As in the source, ranks make a blow bigger, wider or more numerous. They do not make it come faster, except for
// Roar, Thunderclap, Flywheel, Immovable and Earthquake, whose twins get faster too. At rank 1 most do roughly 2 to 12 damage a second to
// a foe in reach; the ones that pick a single foe (Beatdown, Haymaker, Skyhook) reach about 20 on it.
//
//   base   the numbers at rank 1            r2, r4  steady climb (numbers)
//   a / b  rank 3: choose ONE of two forks  r5      mastery
// makes / uses   which keywords it puts on foes, and which it spends or feeds on. A fork can add its own.
// needs          it is only offered once he has this keyword. No `needs`: it can start its own keyword.
// first          simple enough to be one of the first two he learns.
// tags           see above; { } in a fork: {proj: true, melee: false}
// through        a Projectile that never stops at a foe, so Ricochet has nothing to bounce. A fork can have it too.
// also           what it does on top once he has another keyword: {launch: '…'}. Not shown, and not done, before that.
// {name} in a text is filled from the ability's live numbers, so what a card says is what the fight does.
const A = (id, name, home, tags, shape, o) => ({id, name, home, tags: tags.split(' '), type: tags, shape, makes: [], uses: [], needs: [], first: false, vs: null, ...o});

export const ABILITIES = [          // Talus's thirty, then Nightveil's twelve (nightveil.js) and Oathless's sixteen (oathless.js). heroes.js says who may be offered what
  // ───────────── CRACK: break it
  A('piledriver', 'Pile Driver', 'crack', 'melee phys', 'the nearest foe', {vs: null, makes: ['crack'],
    text: 'Punches the nearest foe and applies 1 Crack. Every 3rd punch is a two-fisted AoE slam that deals 60% more damage.',
    base: {cd: .6, dmg: 9, r: 150, hammer: 1.6, wave: 92, cracks: 1, back: 0},
    r2: ['*Every punch also hits the nearest foe on your other side*', {back: '+1'}], r4: ['+50% damage, 10% wider', {dmg: 1.5, r: 1.1, wave: 1.1}], r5: ['*Every 3rd punch lands twice*', {}],
    a: {id: 'breaker', name: 'Breaker', text: '*Every punch applies 2 Cracks instead of 1.* The 3rd punch no longer deals AoE damage.', makes: ['crack']},
    b: {id: 'longfault', name: 'Long Fault', text: 'The 3rd punch *also hits every foe in a line behind the target* for 75% of its damage and applies 1 Crack.', makes: ['crack']}}),
  A('crater', 'Crater', 'crack', 'melee cleave phys', 'blast around you', {vs: 'Axe', first: true, makes: ['crack'], also: {launch: 'Foes in the air take double damage.'},
    text: 'Smashes the ground for AoE damage around you and applies {cracks} Cracks.',
    base: {cd: 4, dmg: 24, r: 112, cracks: 2},
    r2: ['20% wider, +35% damage', {r: 1.2, dmg: 1.35}], r4: ['Twice the damage, 15% wider', {dmg: 2, r: 1.15}], r5: ['*Leaves a pit for 3 seconds that slows foes and applies 1 Crack every second*', {}],
    a: {id: 'aftershock', name: 'Aftershock', text: '*A second smash follows 0.6 seconds later*, 30% wider, for 60% of the damage.'},
    b: {id: 'meteor', name: 'Meteor', text: '*Throws a chunk of street at the biggest crowd* instead of smashing the ground around you.', tags: {proj: true, melee: false}}}),
  A('faultline', 'Fault Line', 'crack', 'cleave phys', 'long line', {vs: 'Shadow Pinion', makes: ['crack'],
    text: 'Splits the street in a long line toward the biggest crowd. Damages every foe on the line, stuns them for {stun} seconds and applies 1 Crack.',
    base: {cd: 6, dmg: 36, len: 430, w: 56, cracks: 1, stun: .8},
    r2: ['35% wider, +35% damage', {w: 1.35, dmg: 1.35}], r4: ['+80% damage, 25% longer', {dmg: 1.8, len: 1.25}], r5: ['*A second line splits the street behind you*', {}],
    a: {id: 'branching', name: 'Branching Fault', text: 'When the line hits a foe that already has a Crack, *two side lines split off* for 60% damage. This happens for up to 6 foes.', uses: ['crack']},
    b: {id: 'openground', name: 'Open Ground', text: '*The line stays open for 3.5 seconds.* It slows foes on it and deals 28% of its damage every half second.'}}),
  A('rubble', 'Rubble Throw', 'crack', 'proj phys', 'thrown at the nearest', {vs: 'Axe', makes: ['crack'], uses: ['crack'],
    text: 'Throws a slab of street at the nearest foe, Cracked foes first. Shatters foes that already have a Crack, and applies 1 Crack to the others.',
    base: {cd: 4, dmg: 28, n: 1, pierce: 4, speed: 290},
    r2: ['+1 slab', {n: '+1'}], r4: ['Twice the damage, +2 pierce', {dmg: 2, pierce: '+2'}], r5: ['+1 slab, +40% damage', {n: '+1', dmg: 1.4}],
    a: {id: 'shrapnel', name: 'Shrapnel', text: 'When a slab Shatters a foe, *4 shards fly out of it*. Each shard applies 1 Crack.', makes: ['crack']},
    b: {id: 'boulder', name: 'Boulder', text: '*Throws one huge boulder instead of slabs.* It rolls through every foe in its path for more damage and applies 1 Crack, but no longer Shatters.', through: true, makes: ['crack'], ranks: {4: 'Twice the damage', 5: 'A bigger stone, 70% more damage'}}}),
  A('beatdown', 'Beatdown', 'crack', 'melee phys', 'the highest-HP foe', {vs: 'Fire Wand', first: true, makes: ['crack'],
    text: 'Punches the highest-HP foe in range {blows} times. Each punch applies 1 Crack.',
    base: {cd: 3, dmg: 20, blows: 3, range: 320},
    r2: ['+1 punch, +25% damage', {blows: '+1', dmg: 1.25}], r4: ['+2 punches, +60% damage', {blows: '+2', dmg: 1.6}], r5: ['+3 punches', {blows: '+3'}],
    a: {id: 'staydown', name: 'Stay Down', text: '*Keeps punching the same foe until it dies.* Each time the punches Shatter it, the next ones deal 15% more damage, up to 5 times.', uses: ['crack']},
    b: {id: 'whosnext', name: "Who's Next", text: 'When a punch Shatters the foe, *you move on to the next highest-HP foe* and get 2 extra punches.', uses: ['crack']}}),

  // ───────────── CHARGE: what is in his arms gets into them
  A('overdrive', 'Overdrive', 'charge', 'proj shock', 'stream of shots', {vs: 'Peachone', through: true, makes: ['charge'],
    text: 'Throws a piercing shockwave at the nearest foe every half second for {dur} seconds. Each hit applies 1 Charge.',
    base: {cd: 5, dur: 3, dmg: 11, rate: .5, range: 290, w: 32, waves: 1},
    r2: ['Waves 50% wider, +30% damage', {w: 1.5, dmg: 1.3}], r4: ['Lasts 1.5 seconds longer, +40% damage', {dur: '+1.5', dmg: 1.4}], r5: ['*Throws three waves at a time instead of one*', {waves: '+2'}],
    a: {id: 'redline', name: 'Redline', text: '*Every foe you kill while Overdrive runs makes Overdrive last 0.1 seconds longer*, up to 5 extra seconds.'},
    b: {id: 'backdraft', name: 'Backlash', text: '*When Overdrive ends, every burning foe near you Overloads*.', uses: ['charge']}}),
  A('liveground', 'Live Ground', 'charge', 'cleave shock', 'zones on the ground', {vs: 'Santa Water', first: true, makes: ['charge'],
    text: 'Sets the ground on fire under the biggest crowd for {life} seconds. Every half second, it damages foes standing on it and applies 1 Charge.',
    base: {cd: 4.5, dmg: 7, r: 66, n: 1, life: 2.5},
    r2: ['+1 patch', {n: '+1'}], r4: ['+1 patch, +60% damage', {n: '+1', dmg: 1.6}], r5: ['*Patches follow the nearest foe*, and last 1 second longer', {life: '+1'}],
    a: {id: 'slowburn', name: 'Slow Burn', text: '*Patches last twice as long.*'},
    b: {id: 'powderkeg', name: 'Powder Keg', text: '*When a patch burns out, it explodes* for 5 times its damage in an AoE.', also: {launch: 'If a foe Crashes on a patch, the patch explodes at once for 8 times its damage.'}}}),
  A('roar', 'Roar', 'charge', 'cleave shock', 'cone', {vs: 'Flames of Misspell', first: true, makes: ['charge'],
    text: 'Roars at the nearest foe. Damages every foe in a wide cone and applies {charges} Charge.',
    base: {cd: 4, dmg: 12, r: 190, arc: 1.7, charges: 3},
    r2: ['20% further, +35% damage', {r: 1.2, dmg: 1.35}], r4: ['+2 Charge, 20% further, ready 0.5 seconds sooner', {charges: '+2', r: 1.2, cd: '-.5'}], r5: ['+40% damage, and *every roar happens twice*', {dmg: 1.4}],
    a: {id: 'fulllungs', name: 'Full Lungs', text: '*Every 3rd roar hits all around you* instead of only in front.', also: {force: 'While you have 50 Force or more, every roar hits all around you.'}},
    b: {id: 'whiteheat', name: 'White Heat', text: '*Foes can hold 20 Charge instead of 10*, and burn 2 seconds longer. This works with all your abilities, not only Roar.'}}),
  A('flashpoint', 'Flashpoint', 'charge', 'cleave shock', 'setting it all off', {makes: ['charge'], uses: ['charge'], needs: ['charge'],
    text: "Overloads every burning foe around you. Applies 2 Charge to the foes around you that aren't burning.",
    base: {cd: 6, dmg: 22, r: 165},
    r2: ['15% wider, +40% damage', {r: 1.15, dmg: 1.4}], r4: ['+60% damage, 25% wider', {dmg: 1.6, r: 1.25}], r5: ['Overloads caused by Flashpoint deal 50% more damage', {}],
    a: {id: 'wildfire', name: 'Half Measures', text: '*Foes that survive their Overload keep half their Charge* instead of losing all of it.'},
    b: {id: 'crucible', name: 'Pressure Crack', text: '*Foes that Flashpoint Overloads get 1 Crack for every 2 Charge they had.*', makes: ['crack']}}),
  A('debris', 'Debris Field', 'charge', 'melee phys', 'orbit', {vs: 'King Bible', first: true, makes: ['charge'], uses: ['charge'],
    text: '{n} glowing chunks of street orbit you for {dur} seconds. Each hit deals damage and applies 2 Charge. Foes that already have 6 or more Charge Overload instead.',
    base: {cd: 3, dur: 4, n: 2, dmg: 15, orbit: 94, spin: 2, r: 34},
    r2: ['+1 chunk', {n: '+1'}], r4: ['+1 chunk, twice the damage, orbits 50% further out', {n: '+1', dmg: 2, orbit: 1.5}], r5: ['*The chunks never stop orbiting you*', {}],
    a: {id: 'outerring', name: 'Outer Ring', text: '*A second, wider ring of chunks orbits you* in the other direction.'},
    b: {id: 'letfly', name: 'Let Fly', text: 'Every 4 seconds, *the chunks also fly outward*. The chunks Overload burning foes and apply 3 Charge to the others.', also: {force: 'The chunks also fly outward when you Burst.'}}}),

  // ───────────── LAUNCH: throw it
  A('thunderclap', 'Thunderclap', 'launch', 'cleave shock', 'cone', {vs: 'Flames of Misspell', first: true, makes: ['launch'],
    text: 'Claps at the nearest foe. Damages every foe in a wide cone and Launches them away from you.',
    base: {cd: 4, dmg: 13, r: 178, arc: 2.0, throw: 150},
    r2: ['15% further and wider, +30% damage', {r: 1.15, arc: 1.15, dmg: 1.3}], r4: ['+40% damage, 20% further, ready 0.5 seconds sooner', {dmg: 1.4, r: 1.2, cd: '-.5'}], r5: ['Foes Launched by the clap Crash for 60% more damage', {}],
    a: {id: 'backblast', name: 'Backblast', text: '*Also claps in a cone behind you.*'},
    b: {id: 'implosion', name: 'Implosion', text: '*Launches foes toward one spot in front of you* instead of away from you, so they land on each other.', uses: ['launch']}}),
  A('skyvault', 'Skyvault', 'launch', 'melee cleave phys', 'jump and smash', {makes: ['launch'],
    text: 'When 2 or more foes are close, you jump and slam down for AoE damage that Launches every foe hit. You can steer the jump, and nothing can hurt you in the air.',
    base: {cd: 6, dmg: 40, r: 112, air: .7},
    r2: ['20% wider, +35% damage', {r: 1.2, dmg: 1.35}], r4: ['+70% damage, 15% wider', {dmg: 1.7, r: 1.15}], r5: ['*Jumping up also damages and Launches the foes near you*, for 60% of the damage', {}],
    a: {id: 'again', name: 'Again', text: 'Landing on 5 or more foes *makes you jump again at once*, up to 2 extra jumps.'},
    b: {id: 'spike', name: 'Spike', text: '*Your landing also knocks nearby foes out of the air.* Those foes Crash for double damage.', uses: ['launch']}}),
  A('skyhook', 'Skyhook', 'launch', 'melee phys', 'the nearest foe', {vs: 'Cherry Bomb', first: true, makes: ['launch'],
    text: 'Uppercuts the nearest foe and Launches it. Its Crash has a 50% wider AoE.',
    base: {cd: 3, dmg: 36, n: 1, range: 165},
    r2: ['+1 target', {n: '+1'}], r4: ['+1 target, +75% damage', {n: '+1', dmg: 1.75}], r5: ['+2 targets, +30% damage', {n: '+2', dmg: 1.3}],
    a: {id: 'juggle', name: 'Juggle', text: '*Skyhook hits foes in the air first*, for double damage. If no foe is in the air, it Launches the nearest foe and hits that foe again in the air.', uses: ['launch']},
    b: {id: 'bowling', name: 'Bowling', text: '*Knocks the foe forward instead of up*, and that foe hits every foe in its path.'}}),
  A('upheaval', 'Upheaval', 'launch', 'cleave phys', 'random strikes', {vs: 'Lightning Ring', first: true, makes: ['launch'],
    text: '{n} slabs of street erupt under random foes on screen. Each slab deals AoE damage and Launches the foes on it.',
    base: {cd: 4.5, dmg: 17, r: 62, n: 2},
    r2: ['+1 slab, 20% wider', {n: '+1', r: 1.2}], r4: ['+1 slab, +60% damage', {n: '+1', dmg: 1.6}], r5: ['*Each slab falls back down 0.6 seconds later* and hits again for 60% damage', {}],
    a: {id: 'ripple', name: 'Ripple', text: 'When a slab hits 4 or more foes, *another slab erupts next to it*, up to 4 extra slabs each time.'},
    b: {id: 'breakwater', name: 'Breakwater', text: '*Slabs stay standing for 3 seconds.* Foes that walk into one are knocked back and get 1 Crack.', makes: ['crack']}}),
  A('swat', 'Swat', 'launch', 'cleave phys', 'everything in the air', {uses: ['launch'], makes: ['launch'], needs: ['launch'],
    text: 'Smacks up to {n} foes out of the air. Those foes Crash at once, and each smack also damages the foes on the ground below. If fewer than 3 foes are in the air, Swat first Launches up to 5 foes.',
    base: {cd: 6, dmg: 32, r: 74, n: 8},
    r2: ['+3 foes, +35% damage', {n: '+3', dmg: 1.35}], r4: ['+5 foes, +60% damage', {n: '+5', dmg: 1.6}], r5: ['*Each hit also Launches the foes on the ground below*', {}],
    a: {id: 'bothhands', name: 'Both Hands', text: 'Hits up to 12 more foes, but with a 20% smaller AoE.'},
    b: {id: 'hothands', name: 'Heavy Hands', text: 'The AoE is 25% wider and *stuns the foes on the ground for 1.5 seconds*.', also: {charge: 'Each hit also applies 3 Charge.'}}}),

  // ───────────── TREMOR: shake it until it comes apart
  A('groundpound', 'Ground Pound', 'tremor', 'cleave shock', 'spreading ring', {vs: 'Greatest Jubilee', first: true, makes: ['tremor'],
    text: 'Pounds the ground and sends out a shockwave in a ring around you. The shockwave damages every foe it passes and applies Tremor.',
    base: {cd: 3, dmg: 6, r: 185},
    r2: ['20% wider, +35% damage', {r: 1.2, dmg: 1.35}], r4: ['+60% damage, 20% wider', {dmg: 1.6, r: 1.2}], r5: ['+40% damage, 15% wider', {dmg: 1.4, r: 1.15}],
    a: {id: 'secondwave', name: 'Second Wave', text: '*A second shockwave follows half a second later.*'},
    b: {id: 'fracture', name: 'Fracture', text: '*Foes that already have a Tremor also get 1 Crack.*', makes: ['crack'], uses: ['tremor']}}),
  A('hammerblow', 'Hammerblow', 'tremor', 'melee cleave phys', 'the highest-HP foe', {vs: 'Lightning Ring', first: true, makes: ['tremor'],
    text: 'Hits the highest-HP foe in range with a huge AoE blow that applies Tremor. That Tremor starts with double the stored damage.',
    base: {cd: 4.5, dmg: 40, r: 66, range: 400, n: 1},
    r2: ['25% wider, +30% damage', {r: 1.25, dmg: 1.3}], r4: ['+80% damage, 20% wider', {dmg: 1.8, r: 1.2}], r5: ['+1 blow on a different foe', {n: '+1'}],
    a: {id: 'spreadlove', name: 'One Each', text: '*2 extra blows, each on a different foe.* All blows have a 20% smaller AoE and deal 60% damage.'},
    b: {id: 'concussion', name: 'Concussion', text: 'Stuns every foe hit for 1.2 seconds. *Foes that already have a Tremor Quake at once*.', uses: ['tremor']}}),
  A('epicenter', 'Epicenter', 'tremor', 'cleave shock', 'a spot that keeps pulsing', {vs: 'Peachone', first: true, makes: ['tremor'],
    text: 'Punches a hole in the street where you stand that lasts {life} seconds. The hole pulses every second, dealing AoE damage and applying Tremor.',
    base: {cd: 7, dmg: 5.5, r: 124, life: 4, rate: 1},
    r2: ['20% wider, +35% damage', {r: 1.2, dmg: 1.35}], r4: ['+40% damage, lasts a second longer', {dmg: 1.4, life: '+1'}], r5: ['The hole pulses 40% more often', {rate: .714}],
    a: {id: 'twin', name: 'Twin Epicenters', text: '*Opens two holes, one on each side of you.* Each pulse also hits every foe between them.'},
    b: {id: 'answering', name: 'Answering Shock', text: '*The hole pulses an extra time whenever a foe Quakes near it*.', uses: ['tremor']}}),
  A('pinball', 'Pinball', 'tremor', 'proj phys', 'bouncing', {vs: 'Bone', makes: ['tremor'], uses: ['tremor'],
    text: 'Punches a nearby foe, which bounces into {bounce} others. Each hit deals damage and applies Tremor. Foes that already have a Tremor Quake instead.',
    base: {cd: 3, dmg: 20, n: 1, bounce: 4, speed: 320},
    r2: ['+2 bounces, +30% damage', {bounce: '+2', dmg: 1.3}], r4: ['Twice the damage, +2 bounces', {dmg: 2, bounce: '+2'}], r5: ['Punches 2 more foes at the same time, and they bounce too', {n: '+2'}],
    a: {id: 'keepsgoing', name: 'Keeps Going', text: "*Hits that cause a Quake don't use up a bounce*, up to 8 times.", uses: ['tremor']},
    b: {id: 'bowlover', name: 'Bowl Over', text: '*Every hit stuns for 1 second*.', also: {launch: 'Every hit also Launches the foe.'}}}),
  A('earthquake', 'Earthquake', 'tremor', 'cleave shock', 'everything in sight', {vs: 'Pentagram', uses: ['tremor'], makes: ['tremor'], needs: ['tremor'],
    text: 'Every foe on screen with a Tremor Quakes. Each Quake is 10% stronger for every other foe that had a Tremor, up to 5 times the damage. Earthquake also damages the foes near you, and applies Tremor to those that have none.',
    base: {cd: 20, dmg: 90, r: 230, loud: .1},
    r2: ['30% wider around you, +40% damage', {r: 1.3, dmg: 1.4}], r4: ['Ready 5 seconds sooner', {cd: '-5'}], r5: ['Each Quake is 15% stronger for every other foe instead of 10%, up to 8 times the damage', {loud: 1.5}],
    a: {id: 'swallowed', name: 'Swallowed', text: "*Foes left below 30% HP by their Quake die at once.* Bosses don't."},
    b: {id: 'neversettles', name: 'Never Settles', text: '*Foes that survive their Quake get a new Tremor 1 second later*.', makes: ['tremor']}}),

  // ───────────── PILE: grab them, heap them up, hit the heap
  A('clothesline', 'Clothesline', 'pile', 'melee cleave phys', 'long swing', {vs: 'Runetracer', first: true, makes: ['pile'],
    text: 'Swings your arm in a long line at the nearest foe. Damages every foe hit and applies Pile.',
    base: {cd: 3, dmg: 30, len: 245, w: 74},
    r2: ['20% longer, +35% damage', {len: 1.2, dmg: 1.35}], r4: ['+60% damage, 25% longer and wider', {dmg: 1.6, len: 1.25, w: 1.25}], r5: ['+60% damage, and *a second swing follows 0.3 seconds later* for half the damage', {dmg: 1.6}],
    a: {id: 'botharms', name: 'Both Arms', text: '*Also swings in a line behind you.*'},
    b: {id: 'rough', name: 'Rough Handling', text: '*Foes dragged into your Pile get 2 Cracks*. If Break Apart then blows up your Pile, the foes in it get 2 more.', makes: ['crack'], uses: ['pile']}}),
  A('undertow', 'Undertow', 'pile', 'cleave phys', 'pull', {uses: ['pile'], needs: ['pile'],
    text: 'Damages every foe around you and pulls them to you. Foes in your Pile are pulled from twice as far away.',
    base: {cd: 6, dmg: 22, r: 225},
    r2: ['20% further, +35% damage', {r: 1.2, dmg: 1.35}], r4: ['+60% damage, 20% further', {dmg: 1.6, r: 1.2}], r5: ['*Pulls the foes in and damages them a second time 0.7 seconds later*', {}],
    a: {id: 'headtohead', name: 'Head to Head', text: '*Foes slam into each other when they reach you* and take damage again: 25% more for each foe there, up to 12.'},
    b: {id: 'roundup', name: 'Round Up', text: '*Also applies Pile to every foe it pulls in.*', makes: ['pile']}}),
  A('ragdoll', 'Rag Doll', 'pile', 'melee cleave phys', 'swinging orbit', {vs: 'King Bible', first: true, makes: ['pile'],
    text: 'Grabs the nearest foe and swings it around you for {dur} seconds, then throws it. Damages every foe it hits and applies Pile.',
    base: {cd: 3, dur: 3, dmg: 16, orbit: 114, r: 35, spin: 3.8, hands: 1},
    r2: ['Swings 15% further out, +40% damage', {orbit: 1.15, r: 1.15, dmg: 1.4}], r4: ['+50% damage, swings 1.5 seconds longer', {dmg: 1.5, dur: '+1.5'}], r5: ['*Swings two foes at once, one in each hand*', {hands: '+1'}],
    a: {id: 'longreach', name: 'Long Reach', text: 'Swings 50% further out and hits a 35% wider area.'},
    b: {id: 'liveweight', name: 'Special Delivery', text: '*Throws the foe into the biggest crowd, where it explodes* for 4 times the damage and applies Pile.', also: {charge: 'Each hit of the swing also applies 1 Charge.'}}}),
  A('fastball', 'Fastball', 'pile', 'proj cleave phys', 'thrown at the crowd', {first: true, makes: ['pile'],
    text: "Throws a foe into the biggest crowd for AoE damage. Applies Pile and roots every foe hit for {root} seconds, so they can't move.",
    base: {cd: 6, dmg: 30, r: 112, root: 2, range: 400, n: 1},
    r2: ['20% wider, +35% damage', {r: 1.2, dmg: 1.35}], r4: ['+60% damage, 25% wider', {dmg: 1.6, r: 1.25}], r5: ['*Throws two foes at once, at two crowds*', {n: '+1'}],
    a: {id: 'dogpile', name: 'Dogpile', text: 'Foes rooted by Fastball *take 35% more damage from everything*.'},
    b: {id: 'comehere', name: 'Come Here', text: '*Rooted foes are pulled to you* when the root ends.'}}),
  A('breakapart', 'Break Apart', 'pile', 'cleave phys', 'spending every Pile', {uses: ['pile'], makes: ['pile'], needs: ['pile'], also: {launch: 'The foes from the Pile are also Launched.'},
    text: 'Blows up every foe in your Pile for AoE damage around each one. This empties your Pile. If your Pile holds fewer than 3 foes, foes near you are Piled first.',
    base: {cd: 6, dmg: 36, r: 72},
    r2: ['20% wider, +35% damage', {r: 1.2, dmg: 1.35}], r4: ['20% wider, +75% damage', {r: 1.2, dmg: 1.75}], r5: ['Explosions deal 5% more damage for every foe that was in the Pile, up to 3 times the damage', {}],
    a: {id: 'splinters', name: 'Splinters', text: '*Every explosion applies 1 Crack.*', makes: ['crack']},
    b: {id: 'heapagain', name: 'Heap Again', text: '*Foes that survive the explosions are Piled again.*', makes: ['pile']}}),

  // ───────────── FORCE: the more he takes, the harder he hits
  A('flywheel', 'Flywheel', 'force', 'melee cleave phys', 'shield and spin', {vs: 'Laurel', first: true, makes: ['force'],
    text: 'Gives you a Guard and spins you for {dur} seconds. The spin hits every foe around you every half second and knocks them back. A Guard blocks one hit, and that hit still fills your Force bar.',
    base: {cd: 11, dur: 2, dmg: 24, r: 84},
    r2: ['20% wider, +35% damage, ready a second sooner', {r: 1.2, dmg: 1.35, cd: '-1'}], r4: ['+60% damage, spins half a second longer', {dmg: 1.6, dur: '+.5'}], r5: ['+40% damage, ready 2 seconds sooner', {dmg: 1.4, cd: '-2'}],
    a: {id: 'perfectcatch', name: 'Perfect Catch', text: '*Hits blocked by your Guard give twice as much Force*.'},
    b: {id: 'friction', name: 'Keep Spinning', text: '*Every spin lasts twice as long.*', also: {charge: 'Each hit of the spin also applies 1 Charge to the foe it hits.'}}}),
  A('immovable', 'Immovable', 'force', 'melee cleave phys', 'shield that answers', {vs: 'Laurel', first: true, makes: ['force'],
    text: 'Gives you a Guard every {grow} seconds. When any Guard blocks a hit, you strike back for AoE damage around you.',
    base: {grow: 20, dmg: 30, r: 142},
    r2: ['15% wider, +40% damage, new Guard 2 seconds sooner', {r: 1.15, dmg: 1.4, grow: '-2'}], r4: ['+60% damage, new Guard 3 seconds sooner', {dmg: 1.6, grow: '-3'}], r5: ['+40% damage, and *you also strike when you Burst*', {dmg: 1.4}],
    a: {id: 'shaken', name: 'Twice Over', text: '*Every strike hits again half a second later.*', also: {tremor: 'Strikes also apply Tremor.'}},
    b: {id: 'getoff', name: 'Get Off', text: '*Strikes stun every foe hit for 1 second*.', also: {launch: 'Your strikes also Launch every foe hit.'}}}),
  A('haymaker', 'Haymaker', 'force', 'melee cleave phys', 'heavy line', {vs: 'Fire Wand', first: true, makes: ['force'], uses: ['force'],
    text: 'Throws a huge punch at the nearest foe that hits every foe in a line. The fuller your Force bar, the more damage it deals, up to 3 times as much.',
    base: {cd: 3, dmg: 26, len: 175, w: 72},
    r2: ['25% longer, +35% damage', {len: 1.25, dmg: 1.35}], r4: ['+80% damage, 20% longer', {dmg: 1.8, len: 1.2}], r5: ['*Punches a second time 0.3 seconds later*', {}],
    a: {id: 'followthrough', name: 'Follow Through', text: 'While you have 60 Force or more, *the punch reaches 50% further*.', also: {launch: 'The punch then also Launches every foe hit.'}},
    b: {id: 'secondnature', name: 'Second Nature', text: '*Every kill with this punch gives you 4 Force.*', makes: ['force']}}),
  A('payback', 'Payback', 'force', 'melee cleave phys', 'healing and rage', {vs: 'Victory Sword', makes: ['force'],
    text: 'When you take damage, you hit back for AoE damage around you, at most once every {cd} seconds. The lower your HP, the harder you hit. You also heal {back}% of the HP you lost over 4 seconds.',
    base: {cd: 2, dmg: 36, r: 140, back: 35},
    r2: ['20% wider, +35% damage', {r: 1.2, dmg: 1.35}], r4: ['+60% damage, and heals 50% of the HP you lost instead of 35%', {dmg: 1.6, back: '+15'}], r5: ['Once per run, *a killing blow leaves you at 40% HP instead*, with a full Force bar', {}],
    a: {id: 'badtemper', name: 'Bad Temper', text: 'Below half HP, *you also hit back every 3 seconds without being hurt*.'},
    b: {id: 'thickhide', name: 'Thick Hide', text: '*No single hit can take more than 12% of your max HP*, and every hit on you gives 40 extra Force.'}}),
  A('kineticburst', 'Kinetic Burst', 'force', 'cleave shock', 'huge blast', {uses: ['force'], makes: ['force'], needs: ['force'],
    text: 'Sets off a small blast around you that deals 40% of Kinetic Burst\'s damage. Every time you Burst, a huge blast around you also deals twice Kinetic Burst\'s damage.',
    base: {cd: 4, dmg: 50, r: 165, small: .4},
    r2: ['15% wider, +40% damage', {r: 1.15, dmg: 1.4}], r4: ['+60% damage, 20% wider', {dmg: 1.6, r: 1.2}], r5: ['*Every huge blast gives you 30 Force*', {}],
    a: {id: 'doubletap', name: 'Double Tap', text: '*A second huge blast follows 0.35 seconds later* for 60% of the damage.'},
    b: {id: 'shockfront', name: 'Shockfront', text: '*After the huge blast, a wave rolls out twice as far* and hits the foes the blast missed.', also: {launch: 'The wave also Launches.'}}}),
  ...MORE, ...NIGHT, ...OATH,
];
growFrom(ABILITIES.filter(a => !a.who));
export const BY_ID = Object.fromEntries(ABILITIES.map(a => [a.id, a]));
export const RANKS = 5, SLOTS = 6, FIRST = 'piledriver';
