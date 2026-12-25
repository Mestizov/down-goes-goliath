import {AUGMENTS as NIGHT, FIGHT as NIGHT_FIGHT} from './nightveil.js';
// Talus's 69 Augments, from "Talus: keywords and Augments". An Augment belongs to the first keyword in `keys`.
//   change  changes a tag or a rule for the whole build, and costs something (14)
//   deep    works on one keyword        link    joins two keywords: one's payoff starts the other
//   tag     works on everything that is a Projectile, Melee, a Cleave, Physical or Shock, whatever it is
//   master  the reward for four Augments of one keyword. One a run (6)
// keys   the keywords it belongs to, first one first         tags   the other tags in its line of the design
// tier   how rare it is, see RARE below
// feeds  it puts this keyword on foes by itself, so it can also be how he gets that keyword
// need   he must have something with each of these tags for it to do anything (offers.js, works). `stops`: a Projectile that stops at a foe
const C = (id, name, kind, keys, tags, text, o) => ({id, name, kind, keys, tags, text, need: [], ...o});
export const FIGHT = {throwstreet: 'blunt', blunt: 'throwstreet', linedrive: 'raincheck', raincheck: 'linedrive', thunderhands: 'bareknuckles', bareknuckles: 'thunderhands', ...NIGHT_FIGHT};          // they undo each other: with one, the other is never offered

export const AUGMENTS = [
  // ── cards that change everything
  C('throwstreet', 'Throw the Street', 'change', ['crack'], ['melee', 'proj'], 'Pile Driver, Crater and Beatdown *throw slabs of street from a distance* instead of hitting up close. They count as Projectiles, not Melee.', {cost: 'Melee Augments stop working on them, they no longer fill your Force, and Pile Driver hits 30% softer.', costBare: 'Melee Augments stop working on them, and Pile Driver hits 30% softer.'}),
  C('linedrive', 'Line Drive', 'change', ['launch'], ['proj'], 'When you Launch a foe, it *flies into the thickest crowd nearby and Crashes there*, instead of going up. It counts as a Projectile.', {cost: 'No foe is ever up in the air, so cards about foes in the air stop working.'}),
  C('blunt', 'Blunt Instrument', 'change', [], ['proj', 'melee', 'cleave'], 'Your Projectile abilities no longer throw anything. *They swing it around you instead, and hit every foe close to you.* They count as Melee and Cleave, not Projectile.', {cost: 'They cannot reach foes far away, and Projectile Augments stop working on them.'}),
  C('tunnelvision', 'Tunnel Vision', 'change', [], ['cleave'], 'Your Cleave abilities *hit one foe instead of many*: the toughest one in reach, for double damage.', {need: ['ab:cleave'], cost: 'They no longer count as Cleave, and you clear crowds much more slowly.'}),
  C('thunderhands', 'Thunder Hands', 'change', [], ['phys', 'shock'], '*All your Physical damage becomes Shock*, so armor does not block it.', {need: ['phys'], cost: 'Those hits do 25% less damage, and Bad Bones and Can Opener stop working.'}),
  C('bareknuckles', 'Bare Knuckles', 'change', [], ['shock', 'phys'], '*All your Shock damage becomes Physical*, and hits 20% harder.', {need: ['shock'], cost: 'Armor blocks 60% of it, and Live Wire, Ringing Ears and Carry Through stop working.'}),
  C('stonebreaker', 'Stonebreaker', 'change', ['crack'], [], '*Foes no longer Shatter at five Cracks.* They keep collecting them, and each Crack makes the Shatter 6% stronger, up to 40 Cracks.', {cost: 'Foes only Shatter when they die, up to 20 a second, or when an ability or a card makes them.'}),
  C('meltdown', 'Meltdown', 'change', ['charge'], [], 'A foe *can hold 30 Charge instead of 10*, so it can burn much harder.', {cost: 'While a burning foe is near you, you burn too, but never below a quarter of your health.'}),
  C('raincheck', 'Rain Check', 'change', ['launch'], [], 'Foes you Launch *stay in the air as long as you keep walking*. When you stop, they all come down around you and Crash.', {cost: 'Nobody in the air Crashes until you stop, or until 8 seconds have passed. Bosses only stay up for 1 second.'}),
  C('slowboil', 'Slow Boil', 'change', ['tremor'], [], 'A Tremor *stores all the damage its foe takes instead of 30%*, so its Quake hits much harder.', {also: {charge: 'It stores nothing from an Overload.'}, cost: 'Foes no longer Quake after 3 seconds. They Quake when they die, or when an ability or a card makes them.'}),
  C('rollingstone', 'Rolling Stone', 'change', ['pile'], ['cleave', 'phys'], 'Your Pile *becomes a ball of foes that rolls after you*. It hurts every foe it rolls over and adds them to your Pile.', {cost: 'Hitting one foe no longer Crushes the rest, and the ball rolls past bosses without picking them up.'}),
  C('mountain', 'Mountain', 'change', ['force'], [], '*You take half damage from every hit*, and your Force bar fills twice as fast.', {cost: 'You walk a third slower.'}),
  C('holditin', 'Hold It In', 'change', ['force'], [], '*The fuller your Force bar, the harder your attacks hit*, up to double damage. What your attacks set off is not stronger.', {cost: 'You never Burst, and you are no longer offered cards about your Burst.'}),
  C('onefist', 'One Fist', 'change', [], [], 'Pick one of your abilities. *Every time that ability goes off, it goes off twice.*', {cost: 'Then pick two of your other abilities. They stop working for the rest of the run.'}),

  // ── Crack
  C('sorespot', 'Sore Spot', 'deep', ['crack'], [], 'Each time a foe Shatters, *its next Shatter needs one Crack less*, down to 2.'),
  C('cascade', 'Cascade', 'deep', ['crack'], [], 'When a foe Shatters, *every foe close to it gets 2 Cracks*. These can never be the last Crack before a Shatter.'),
  C('looseteeth', 'Loose Teeth', 'deep', ['crack'], ['proj', 'phys'], 'When a foe Shatters, *three pieces of it fly at the nearest foes* and hurt them. The pieces count as Projectiles.'),
  C('seeingstars', 'Seeing Stars', 'deep', ['crack'], [], 'A foe that Shatters *is stunned for 1 second*. Bosses for half as long.'),
  C('packedtight', 'Packed Tight', 'link', ['crack', 'pile'], [], 'When you Crack a foe in your Pile, *every other foe in the Pile gets the same number of Cracks*. Once per attack.'),
  C('shakenloose', 'Shaken Loose', 'link', ['crack', 'tremor'], [], 'When a foe with a Tremor Shatters, *it also Quakes at once*, and that Quake gives every other foe it hits 1 Crack.'),
  // ── Charge
  C('wildfire', 'Wildfire', 'deep', ['charge'], [], 'Every second, a burning foe *gives 1 Charge to the nearest foe that has not burned yet*.'),
  C('whitehot', 'White Hot', 'deep', ['charge'], [], 'A foe *Overloads as soon as it reaches 10 Charge*. It does not have to die first.'),
  C('backdraft', 'Backdraft', 'deep', ['charge'], [], 'When an Overload kills 3 or more foes, *it goes off a second time in the same place, twice as wide*.'),
  C('toohot', 'Too Hot to Touch', 'deep', ['charge'], [], 'When a burning foe hits you, *it hurts half as much, and the foe gets 3 Charge*.'),
  C('livewound', 'Live Wound', 'link', ['charge', 'crack'], [], 'When a burning foe Shatters, *it Overloads too*.'),
  C('livepile', 'Live Pile', 'link', ['charge', 'pile'], [], 'When you Charge a foe in your Pile, *every other foe in the Pile gets the same Charge*. Once per attack.'),
  // ── Launch
  C('personalspace', 'Personal Space', 'deep', ['launch'], [], 'When a foe right next to you hits you, *it is Launched*.'),
  C('carom', 'Carom', 'deep', ['launch'], [], 'A Crash *also Launches every other foe it hits*. When those come down, they do not Launch anyone else.'),
  C('jugglingact', 'Juggling Act', 'deep', ['launch'], [], 'Each hit on a foe in the air *makes its Crash 50% stronger*, for up to three hits.'),
  C('heavyweight', 'Heavyweight', 'deep', ['launch'], [], 'Armored foes and bosses *go up in the air when you Launch them*, like anyone else, and their Crash hits twice as hard.'),
  C('comet', 'Comet', 'link', ['launch', 'charge'], [], 'When a burning foe Crashes, *it Overloads where it lands*.'),
  C('hardlanding', 'Hard Landing', 'link', ['launch', 'tremor'], [], 'When a foe with a Tremor Crashes, *it Quakes at once, and the Quake hurts that foe twice as much*. A Tremor left by the blow that made it Crash waits for the next one.'),
  // ── Tremor
  C('domino', 'Domino', 'deep', ['tremor'], [], 'When a Quake hits another foe that has a Tremor, *that foe Quakes too*.'),
  C('onetoomany', 'One Too Many', 'deep', ['tremor'], [], 'When a foe that has a Tremor gets a new one, *it Quakes at once and then keeps the new Tremor*.'),
  C('walkaway', 'Walk Away', 'deep', ['tremor'], [], 'When a foe Quakes far from you, about half a screen away or more, *that Quake hits twice as hard*.'),
  C('rumble', 'Rumble', 'deep', ['tremor'], [], 'Every Quake *happens again a moment later*, half as strong.'),
  C('wobblyknees', 'Wobbly Knees', 'deep', ['tremor'], [], 'A foe with a Tremor *walks at half speed until it Quakes*.'),
  // ── Pile
  C('nextinline', 'Next in Line', 'deep', ['pile'], [], 'When a foe in your Pile dies, *the farthest foe on screen is dragged in*, up to 12 a second.'),
  C('squeezein', 'Squeeze In', 'deep', ['pile'], [], 'When a foe is dragged into your Pile, *every foe in the Pile takes damage*. At most once a second.'),
  C('deadweight', 'Dead Weight', 'deep', ['pile'], [], 'When a foe in your Pile dies, every other foe in the Pile *takes a quarter of its full health as damage*. Much less if it was a boss.'),
  C('humanshield', 'Human Shield', 'deep', ['pile'], [], 'Enemy shots that hit your Pile *stop there, and hurt a foe in it instead of you*.', {shots: true}),
  C('heave', 'Heave', 'link', ['pile', 'launch'], [], 'When you Launch one foe in your Pile, *every foe in the Pile is Launched with it*.'),
  // ── Force
  C('shorttemper', 'Short Temper', 'deep', ['force'], [], 'When your Burst hits 8 or more foes, *your bar starts half full instead of empty*.', {burst: true}),
  C('secondwind', 'Second Wind', 'deep', ['force'], [], 'When you Burst, *you heal half the health you lost since your last Burst*.', {burst: true}),
  C('handsup', 'Hands Up', 'deep', ['force'], [], 'While your Force bar is more than half full, *you get a Guard every 4 seconds*.'),
  C('stressfracture', 'Stress Fracture', 'link', ['force', 'crack'], [], 'Every foe your Burst hits *Shatters at once if it has at least 1 Crack*.', {burst: true}),
  C('rollingthunder', 'Rolling Thunder', 'link', ['force', 'tremor'], [], 'Your Burst *makes every foe with a Tremor it hits Quake at once*.', {burst: true}),
  C('deadlift', 'Dead Lift', 'link', ['force', 'pile'], [], 'Just before you Burst, *your whole Pile is dragged to you*.', {burst: true}),
  // ── Projectile, Melee and Cleave: a fist, a slab, a flying foe or a Quake, it is all the same to them
  C('ricochet', 'Ricochet', 'tag', [], ['proj'], 'When a Projectile hits a foe and would stop there, *it bounces to one more foe*.', {need: ['proj', 'stops']}),
  C('sweepup', 'Sweep Up', 'tag', ['pile'], ['proj'], 'When a Projectile hits a foe outside your Pile, *that foe is dragged into the Pile instead of taking damage*. When the Pile is full, Projectiles hurt as usual.', {need: ['proj'], feeds: 'pile'}),
  C('wastenothing', 'Waste Nothing', 'tag', [], ['proj', 'phys'], 'Where a Projectile stops, a chunk of street stays on the ground for 3 seconds. *Walk over it to throw it at the nearest foe.* Thrown chunks leave nothing behind.', {need: ['proj']}),
  C('upyougo', 'Up You Go', 'tag', ['launch'], ['melee'], 'Every fifth Melee attack *Launches everyone it hits instead of hurting them*.', {need: ['melee'], feeds: 'launch'}),
  C('onetwo', 'One-Two', 'tag', [], ['melee'], 'When a Melee attack hits only one foe, *it hits that foe a second time at once*. Pile Driver does not count.', {need: ['melee']}),
  C('outofmyway', 'Out of My Way', 'tag', [], ['melee', 'proj', 'phys'], 'When a Melee attack kills a foe, *its body flies into the nearest other foe and hurts it*.', {need: ['melee']}),
  C('returntosender', 'Return to Sender', 'tag', [], ['melee', 'proj'], 'Your Melee attacks *send enemy shots near you back at the foe that fired them*. Those count as your own Projectiles.', {need: ['melee'], shots: true}),
  C('unsteady', 'Unsteady', 'tag', ['tremor'], ['cleave'], 'Every 3 seconds, your Cleave attacks *leave a Tremor in every foe they hit*. Cleaves hurt half as much, except Quakes.', {need: ['ab:cleave'], feeds: 'tremor'}),
  C('packedhouse', 'Packed House', 'tag', [], ['cleave'], 'When a Cleave hits 8 or more foes, *it goes off a second time in the same place*. At most once every 3 seconds.', {need: ['cleave']}),
  C('standback', 'Stand Back', 'tag', [], ['cleave'], 'Every foe hit by one of your Cleave attacks *is pushed away from you*.', {need: ['cleave'], also: {pile: 'Your Pile stays where it is.'}}),
  // ── Physical and Shock
  C('badbones', 'Bad Bones', 'tag', ['crack'], ['phys'], 'Every Physical hit *gives the foe 1 Crack*, but does a third less damage.', {need: ['phys'], feeds: 'crack'}),
  C('canopener', 'Can Opener', 'tag', [], ['phys', 'cleave'], 'Your third Physical hit on an Armored foe *breaks its armor for good*, and hurts everyone around it.', {need: ['phys'], armored: true}),
  C('livewire', 'Live Wire', 'tag', ['charge'], ['shock'], 'A Shock attack on a foe that is not burning *gives it 2 Charge instead of hurting it*. What your attacks set off does not count.', {need: ['ab:shock'], feeds: 'charge'}),
  C('ringingears', 'Ringing Ears', 'tag', [], ['shock'], 'A foe hit by Shock *cannot shoot or run for 1 second*. Bosses for half as long.', {need: ['shock']}),
  C('carrythrough', 'Carry Through', 'tag', [], ['shock', 'cleave'], 'When a Shock hit lands on an Armored foe, *it also hits every foe in a line behind it*, for 70% of the damage.', {need: ['shock'], armored: true}),

  // ── Masters
  C('allfalldown', 'All Fall Down', 'master', ['crack'], [], 'When a boss or an Armored foe Shatters, *every Cracked foe on screen Shatters with it*. Once every 3 seconds.'),
  C('nevercools', 'Never Cools', 'master', ['charge'], [], 'Foes *burn until they die or Overload*.'),
  C('everybodyup', 'Everybody Up', 'master', ['launch'], [], 'Every twentieth foe you Launch *takes everyone on screen up with it*. Those come straight down again, and do not count toward the next twenty.'),
  C('shakyground', 'Shaky Ground', 'master', ['tremor'], [], 'Where a foe Quakes, *the street keeps shaking for 4 seconds* and hurts everyone who walks over it.'),
  C('bigpile', 'Big Pile', 'master', ['pile'], [], 'Your Pile *can hold any number of foes instead of 12*.'),
  C('seeingred', 'Seeing Red', 'master', ['force'], [], '*Each Burst is 15% wider than the one before*, up to two and a half times as wide. It starts over when no foe has been near you for 5 seconds.', {burst: true}),
  ...NIGHT,
];
// How rare each Augment is, one fixed rarity as a relic has (0 Common to 3 Legendary, `tier` on the card): the more it changes a run, the rarer. Cards that change a rule for the whole build are Rare or
// Legendary, and so is what added most damage over 20 seconds against a full street, with against without it, in 12 random builds. Masters come by themselves. How much less often a rare one comes up is in DEAL.aug (knacks.js).
const RARE = ['sorespot seeingstars toohot personalspace jugglingact onetoomany wobblyknees squeezein humanshield shorttemper secondwind handsup ricochet wastenothing outofmyway unsteady standback ringingears',
  'cascade looseteeth packedtight shakenloose wildfire whitehot backdraft livewound livepile carom heavyweight comet hardlanding domino rumble heave stressfracture rollingthunder deadlift upyougo onetwo returntosender packedhouse canopener livewire',
  'throwstreet linedrive blunt tunnelvision thunderhands bareknuckles stonebreaker meltdown raincheck walkaway deadweight sweepup badbones carrythrough',
  'slowboil rollingstone mountain holditin onefist nextinline allfalldown nevercools everybodyup shakyground bigpile seeingred'];
RARE.forEach((l, tier) => { for (const id of l.split(' ')) AUGMENTS.find(a => a.id === id).tier = tier; });
export const AUG = Object.fromEntries(AUGMENTS.map(a => [a.id, a]));
export const MASTER = Object.fromEntries(AUGMENTS.filter(a => a.kind === 'master').map(a => [a.keys[0], a]));
// Abilities come first. The first Augment waits until he carries a few of them, so there is something for it to change.
export const TALUS_LEVELS = [6, 10, 14, 18, 22, 26, 30, 34];          // Nightveil's Boons come at the same levels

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
