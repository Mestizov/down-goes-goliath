import {AUGMENTS as NIGHT} from './nightveil.js';
// Talus's 69 Augments, from "Talus: keywords and Augments". An Augment belongs to the first keyword in `keys`.
//   change  changes a tag or a rule for the whole build, and costs something (14)
//   deep    works on one keyword        link    joins two keywords: one's payoff starts the other
//   tag     works on everything that is a Projectile, Melee, a Cleave, Physical or Shock, whatever it is
//   master  the reward for four Augments of one keyword. One a run (6)
// keys   the keywords it belongs to, first one first         tags   the other tags in its line of the design
// feeds  it puts this keyword on foes by itself, so it can also be how he gets that keyword
// need   he must have something with each of these tags for it to do anything (offers.js, works). `stops`: a Projectile that stops at a foe
const C = (id, name, kind, keys, tags, text, o) => ({id, name, kind, keys, tags, text, need: [], ...o});
export const FIGHT = {throwstreet: 'blunt', blunt: 'throwstreet', linedrive: 'raincheck', raincheck: 'linedrive', thunderhands: 'bareknuckles', bareknuckles: 'thunderhands'};          // they undo each other: with one, the other is never offered

export const AUGMENTS = [
  // ── cards that change everything
  C('throwstreet', 'Throw the Street', 'change', ['crack'], ['melee', 'proj'], 'Your Melee Crack abilities throw slabs of street instead: they are Projectiles now. Crater\'s slab hits everyone around where it lands.', {cost: 'Melee Augments stop working on them, they no longer fill your Force, and Pile Driver hits 30% softer.', costBare: 'Melee Augments stop working on them, and Pile Driver hits 30% softer.'}),
  C('linedrive', 'Line Drive', 'change', ['launch'], ['proj'], 'Foes you Launch are Projectiles now. They fly into the thickest crowd instead of up, and Crash there.', {cost: 'Nobody is ever up in the air.'}),
  C('blunt', 'Blunt Instrument', 'change', [], ['proj', 'melee', 'cleave'], 'You keep hold of what you would throw, and swing it at everyone around you. Your Projectile abilities are Melee and Cleave now.', {cost: 'They cannot reach anyone far away, and Projectile Augments stop working on them.'}),
  C('tunnelvision', 'Tunnel Vision', 'change', [], ['cleave'], 'Your Cleave abilities hit only the toughest foe in reach, twice as hard.', {need: ['ab:cleave'], cost: 'They are not Cleaves any more, so you cannot clear a Swarm.'}),
  C('thunderhands', 'Thunder Hands', 'change', [], ['phys', 'shock'], 'All your Physical damage is Shock, so armor does not stop it.', {need: ['phys'], cost: 'You hit softer, and Bad Bones and Can Opener stop working.'}),
  C('bareknuckles', 'Bare Knuckles', 'change', [], ['shock', 'phys'], 'All your Shock damage is Physical, so it hits harder.', {need: ['shock'], cost: 'Armor blocks you, and Live Wire, Ringing Ears and Carry Through stop working.'}),
  C('stonebreaker', 'Stonebreaker', 'change', ['crack'], [], 'A foe can hold any number of Cracks, and each one makes its Shatter hit harder.', {cost: 'Foes only Shatter when they die, up to 20 a second, or when an ability or a card makes them.'}),
  C('meltdown', 'Meltdown', 'change', ['charge'], [], 'A foe can hold 30 Charge instead of 10.', {cost: 'You burn too while a burning foe is near you, down to a quarter of your health.'}),
  C('raincheck', 'Rain Check', 'change', ['launch'], [], 'Foes you Launch stay up while you walk. When you stop, they all come down around you.', {cost: 'Nobody in the air Crashes until you stop, or until 8 seconds have passed. A boss only stays up for 1 second.'}),
  C('slowboil', 'Slow Boil', 'change', ['tremor'], [], 'A Tremor stores all the damage its foe takes.', {also: {charge: 'It stores nothing from an Overload.'}, cost: 'Foes only Quake when they die, or when an ability or a card makes them.'}),
  C('rollingstone', 'Rolling Stone', 'change', ['pile'], ['cleave', 'phys'], 'Your Pile becomes a ball that rolls after you. It hurts everyone it rolls over and picks them up.', {cost: 'Hitting one foe no longer Crushes the rest, and the ball rolls past bosses without picking them up.'}),
  C('mountain', 'Mountain', 'change', ['force'], [], 'Every hit on you hurts half as much and fills your bar twice as fast.', {cost: 'You walk a third slower.'}),
  C('holditin', 'Hold It In', 'change', ['force'], [], 'The fuller your bar, the harder your attacks hit, up to twice as hard. What they set off hits as usual.', {cost: 'You never Burst, so you are no longer offered cards about your Burst.'}),
  C('onefist', 'One Fist', 'change', [], [], 'Pick one ability. It always goes off twice.', {cost: 'Pick two others. They stop working for good.'}),

  // ── Crack
  C('sorespot', 'Sore Spot', 'deep', ['crack'], [], 'Each time the same foe Shatters again, it needs one Crack less, down to 2.'),
  C('cascade', 'Cascade', 'deep', ['crack'], [], 'When a foe Shatters, everyone beside it gets 2 Cracks.'),
  C('looseteeth', 'Loose Teeth', 'deep', ['crack'], ['proj', 'phys'], 'When a foe Shatters, three pieces of it fly at the nearest foes. The pieces are Projectiles.'),
  C('seeingstars', 'Seeing Stars', 'deep', ['crack'], [], 'A foe that Shatters is stunned for 1 second. Bosses for half as long.'),
  C('packedtight', 'Packed Tight', 'link', ['crack', 'pile'], [], 'When you Crack a foe in your Pile, everyone in the Pile gets the same Cracks, once per attack.'),
  C('shakenloose', 'Shaken Loose', 'link', ['crack', 'tremor'], [], 'When a foe with a Tremor Shatters, it Quakes at once, and the Quake Cracks everyone it hits.'),
  // ── Charge
  C('wildfire', 'Wildfire', 'deep', ['charge'], [], 'Every second a foe burns, the nearest foe that has not burned yet gets 1 Charge.'),
  C('whitehot', 'White Hot', 'deep', ['charge'], [], 'A foe that reaches 10 Charge Overloads without having to die.'),
  C('backdraft', 'Backdraft', 'deep', ['charge'], [], 'An Overload that kills 3 or more foes goes off again, twice as wide.'),
  C('toohot', 'Too Hot to Touch', 'deep', ['charge'], [], 'When a burning foe hits you, it hurts half as much, and the foe gets 3 Charge.'),
  C('livewound', 'Live Wound', 'link', ['charge', 'crack'], [], 'When a burning foe Shatters, it Overloads too.'),
  C('livepile', 'Live Pile', 'link', ['charge', 'pile'], [], 'When you Charge a foe in your Pile, everyone in the Pile gets the same Charge, once per attack.'),
  // ── Launch
  C('personalspace', 'Personal Space', 'deep', ['launch'], [], 'When a foe right next to you hits you, it is Launched.'),
  C('carom', 'Carom', 'deep', ['launch'], [], 'Foes hit by a Crash are Launched too, but their own Crashes do not throw anyone up.'),
  C('jugglingact', 'Juggling Act', 'deep', ['launch'], [], 'Each time you hit a foe in the air, its Crash gets half again as strong, up to three times.'),
  C('heavyweight', 'Heavyweight', 'deep', ['launch'], [], 'Armored foes and bosses go up like anyone else, and Crash twice as hard.'),
  C('comet', 'Comet', 'link', ['launch', 'charge'], [], 'When a burning foe Crashes, it Overloads where it lands.'),
  C('hardlanding', 'Hard Landing', 'link', ['launch', 'tremor'], [], 'When a foe with a Tremor Crashes, it Quakes at once, and the Quake hurts that foe twice as much. A Tremor left by the blow that made it Crash waits for the next one.'),
  // ── Tremor
  C('domino', 'Domino', 'deep', ['tremor'], [], 'When a Quake hits another foe with a Tremor, that one Quakes too.'),
  C('onetoomany', 'One Too Many', 'deep', ['tremor'], [], 'When a foe with a Tremor gets another one, the old one Quakes at once, and the new one stays.'),
  C('walkaway', 'Walk Away', 'deep', ['tremor'], [], 'When a foe Quakes far from you, the Quake hits twice as hard.'),
  C('rumble', 'Rumble', 'deep', ['tremor'], [], 'Every foe that Quakes does it again a moment later, half as hard.'),
  C('wobblyknees', 'Wobbly Knees', 'deep', ['tremor'], [], 'A foe with a Tremor walks at half speed until it Quakes.'),
  // ── Pile
  C('nextinline', 'Next in Line', 'deep', ['pile'], [], 'When a foe in your Pile dies, the farthest foe on screen is dragged in, up to 12 a second.'),
  C('squeezein', 'Squeeze In', 'deep', ['pile'], [], 'When a foe is dragged into your Pile, everyone in it gets hurt, once a second.'),
  C('deadweight', 'Dead Weight', 'deep', ['pile'], [], 'When a foe in your Pile dies, the rest get hurt. The bigger it was, the more.'),
  C('humanshield', 'Human Shield', 'deep', ['pile'], [], 'Your Pile stops enemy shots, and a foe in it takes the hit.', {shots: true}),
  C('heave', 'Heave', 'link', ['pile', 'launch'], [], 'When you Launch a foe in your Pile, the whole Pile goes up with it.'),
  // ── Force
  C('shorttemper', 'Short Temper', 'deep', ['force'], [], 'When your Burst hits 8 or more foes, your bar starts half full instead of empty.', {burst: true}),
  C('secondwind', 'Second Wind', 'deep', ['force'], [], 'When you Burst, you heal half the health you lost since your last Burst.', {burst: true}),
  C('handsup', 'Hands Up', 'deep', ['force'], [], 'While your Force bar is more than half full, you raise a Guard every 4 seconds.'),
  C('stressfracture', 'Stress Fracture', 'link', ['force', 'crack'], [], 'Your Burst Shatters every Cracked foe it hits.', {burst: true}),
  C('rollingthunder', 'Rolling Thunder', 'link', ['force', 'tremor'], [], 'Your Burst makes every foe with a Tremor it hits Quake at once.', {burst: true}),
  C('deadlift', 'Dead Lift', 'link', ['force', 'pile'], [], 'Just before you Burst, your whole Pile is dragged to you.', {burst: true}),
  // ── Projectile, Melee and Cleave: a fist, a slab, a flying foe or a Quake, it is all the same to them
  C('ricochet', 'Ricochet', 'tag', [], ['proj'], 'When a Projectile would stop at a foe, it bounces to one more.', {need: ['proj', 'stops']}),
  C('sweepup', 'Sweep Up', 'tag', ['pile'], ['proj'], 'A foe outside your Pile that a Projectile hits is dragged into the Pile instead of hurt, as long as there is room.', {need: ['proj'], feeds: 'pile'}),
  C('wastenothing', 'Waste Nothing', 'tag', [], ['proj', 'phys'], 'Where a Projectile stops, it leaves a chunk of street for 3 seconds. Walk over it and you throw it. Chunks do not leave new chunks.', {need: ['proj']}),
  C('upyougo', 'Up You Go', 'tag', ['launch'], ['melee'], 'Every fifth Melee attack Launches everyone it hits instead of hurting them.', {need: ['melee'], feeds: 'launch'}),
  C('onetwo', 'One-Two', 'tag', [], ['melee'], 'When a Melee attack hits only one foe, you hit it again at once. Pile Driver does not count.', {need: ['melee']}),
  C('outofmyway', 'Out of My Way', 'tag', [], ['melee', 'proj', 'phys'], 'When a Melee attack kills a foe, its body flies into the next one.', {need: ['melee']}),
  C('returntosender', 'Return to Sender', 'tag', [], ['melee', 'proj'], 'When a Melee attack meets an enemy shot, the shot flies back as your own Projectile.', {need: ['melee'], shots: true}),
  C('unsteady', 'Unsteady', 'tag', ['tremor'], ['cleave'], 'Every 3 seconds, your Cleave attacks leave a Tremor in every foe they hit. Cleaves hurt half as much, except Quakes.', {need: ['ab:cleave'], feeds: 'tremor'}),
  C('packedhouse', 'Packed House', 'tag', [], ['cleave'], 'A Cleave that hits 8 or more foes goes off again in the same place, once every 3 seconds.', {need: ['cleave']}),
  C('standback', 'Stand Back', 'tag', [], ['cleave'], 'Everyone a Cleave hits is pushed away from you.', {need: ['cleave'], also: {pile: 'Your Pile stays where it is.'}}),
  // ── Physical and Shock
  C('badbones', 'Bad Bones', 'tag', ['crack'], ['phys'], 'A Physical hit hurts a third less, but gives the foe 1 Crack.', {need: ['phys'], feeds: 'crack'}),
  C('canopener', 'Can Opener', 'tag', [], ['phys', 'cleave'], 'Your third Physical hit on an Armored foe breaks its armor for good, and the pieces hit everyone around it.', {need: ['phys'], armored: true}),
  C('livewire', 'Live Wire', 'tag', ['charge'], ['shock'], 'A Shock attack on a foe that is not burning gives it 2 Charge instead of hurting it. What your attacks set off does not count.', {need: ['ab:shock'], feeds: 'charge'}),
  C('ringingears', 'Ringing Ears', 'tag', [], ['shock'], 'A foe hit by Shock cannot shoot or run for 1 second. Bosses for half as long.', {need: ['shock']}),
  C('carrythrough', 'Carry Through', 'tag', [], ['shock', 'cleave'], 'When a Shock hit lands on an Armored foe, the blow comes out the other side and hits everyone behind it.', {need: ['shock'], armored: true}),

  // ── Masters
  C('allfalldown', 'All Fall Down', 'master', ['crack'], [], 'When a boss or an Armored foe Shatters, every Cracked foe on screen Shatters with it. Once every 3 seconds.'),
  C('nevercools', 'Never Cools', 'master', ['charge'], [], 'Foes burn until they die or Overload.'),
  C('everybodyup', 'Everybody Up', 'master', ['launch'], [], 'Every twentieth foe you Launch takes everyone on screen up with it. Those come straight down again, and do not count toward the next twenty.'),
  C('shakyground', 'Shaky Ground', 'master', ['tremor'], [], 'Where a foe Quakes, the street keeps shaking for 4 seconds and hurts everyone who walks over it.'),
  C('bigpile', 'Big Pile', 'master', ['pile'], [], 'Your Pile has no limit. Everyone fits.'),
  C('seeingred', 'Seeing Red', 'master', ['force'], [], 'Every Burst is wider than the last one, until no foe has been near you for 5 seconds.', {burst: true}),
  ...NIGHT,
];
export const AUG = Object.fromEntries(AUGMENTS.map(a => [a.id, a]));
export const MASTER = Object.fromEntries(AUGMENTS.filter(a => a.kind === 'master').map(a => [a.keys[0], a]));
// Abilities come first. The first Augment waits until he carries a few of them, so there is something for it to change.
export const AUGMENT_LEVELS = [8, 13, 18, 26, 30, 34], TALUS_LEVELS = [6, 10, 14, 18, 22, 26, 30, 34];          // Nightveil's · Talus's, whose build is made of them

// Conditioning: plain numbers (VS-OPM's stat options do the same job).
// rarity   how often it comes up, 100 being as often as an ability. Each has the value of the passive item in Vampire Survivors that does the same thing:
//          Spinach 100, Candelabrador 100, Empty Tome 50, Hollow Heart 90, Armor 100, Wings 50, Attractorb 100, Pummarola 90 (vampire.survivors.wiki/w/Passive_items,
//          read on 24 December 2026). Weapons there are mostly 50 to 100 as well, so a stat and a weapon turn up about equally often.
export const BODY = [
  {id: 'might', name: 'Heavier Hands', text: '+8% damage', max: 8, rarity: 100}, {id: 'reach', name: 'Longer Reach', text: '+6% area', max: 5, rarity: 100},
  {id: 'tempo', name: 'Quicker Hands', text: '5% faster abilities', max: 5, rarity: 50}, {id: 'health', name: 'More of Him', text: '+20 health, and heals 20', max: 6, rarity: 90},
  {id: 'armor', name: 'Wrapped Arms', text: 'Every hit hurts 1.5 less', max: 4, rarity: 100}, {id: 'speed', name: 'Lighter Feet', text: '+6% move speed', max: 4, rarity: 50},
  {id: 'magnet', name: 'Long Coat', text: 'Picks up from 30% further', max: 4, rarity: 100}, {id: 'mend', name: 'Second Breath', text: 'Heals 0.4 health a second', max: 5, rarity: 90},
];
