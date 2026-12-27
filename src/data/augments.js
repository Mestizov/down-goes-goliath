import {AUGMENTS as NIGHT, FIGHT as NIGHT_FIGHT} from './nightveil.js';
import {AUGMENTS as OATH, FIGHT as OATH_FIGHT} from './oathless.js';
import {AUGMENTS as MORE, FIGHT as MORE_FIGHT} from './more.js';
// Talus's first 69 Augments (48 more are in more.js), from "Talus: keywords and Augments". An Augment belongs to the first keyword in `keys`.
//   change  changes a tag or a rule for the whole build, and costs something (14)
//   deep    works on one keyword        link    joins two keywords: one's payoff starts the other
//   tag     works on everything that is a Projectile, Melee, a Cleave, Physical or Shock, whatever it is
//   own     belongs to one ability (`own`), and only comes up while he has it
//   master  the reward for four Augments of one keyword. One a run (6)
// keys   the keywords it belongs to, first one first         tags   the other tags in its line of the design
// tier   how rare it is, see RARE below
// feeds  it puts this keyword on foes by itself, so it can also be how he gets that keyword
// need   he must have something with each of these tags for it to do anything (offers.js, works). `stops`: a Projectile that stops at a foe
// notes for abilities he has now. once: what counts as one Melee attack, where one use hits more than once. whole: things he throws that leave no chunk
const held = (w, ids, ok = () => true) => (w.abilities || []).filter(a => ids.includes(a.id) && ok(a)), names = l => l.map(a => a.def.name).join(' or '), melee = w => a => w.T?.[a.id]?.melee;
const once = w => {
  const first = held(w, ['seeingdouble', 'bobandweave'], melee(w)), beat = held(w, ['beatdown'], melee(w))[0];
  return [first.length && `One use of ${names(first)} counts as one attack, and only the first foe it hits is Launched.`, held(w, ['grouphug'], melee(w)).length && 'One use of Group Hug counts as one attack.',
    beat && (beat.ult ? 'Each punch of Beatdown counts as one attack, and the hit on the foes around it as another.' : 'Each punch of Beatdown counts as one attack.')].filter(Boolean).join(' ');
};
const whole = w => {
  const foes = held(w, ['volley', 'longtoss'], () => !w.aug?.linedrive);
  return [foes.length && `Foes you throw with ${names(foes)} leave no chunk.`, held(w, ['manholecover']).length && 'The covers of Manhole Cover leave no chunk.'].filter(Boolean).join(' ');
};
const C = (id, name, kind, keys, tags, text, o) => ({id, name, kind, keys, tags, text, need: [], ...o});
export const FIGHT = {throwstreet: 'blunt', blunt: 'throwstreet', linedrive: 'raincheck', raincheck: 'linedrive', thunderhands: 'bareknuckles', bareknuckles: 'thunderhands', ...MORE_FIGHT, ...NIGHT_FIGHT, ...OATH_FIGHT};          // they undo each other: with one, the other is never offered

export const AUGMENTS = [
  // ── cards that change everything
  C('throwstreet', 'Throw the Street', 'change', ['crack'], ['melee', 'proj'], 'Your Melee Crack abilities *throw slabs of street from a distance* instead of hitting up close. Those abilities count as Projectiles instead of Melee.', {cost: "Your Melee Augments don't work with those abilities, those abilities no longer fill your Force bar, and Pile Driver deals 30% less damage.", costBare: "Your Melee Augments don't work with those abilities, and Pile Driver deals 30% less damage."}),
  C('linedrive', 'Line Drive', 'change', ['launch'], ['proj'], 'Foes you Launch *fly into the biggest crowd nearby and Crash there*, instead of going up. The flying foes count as Projectiles.', {cost: "Foes never go up in the air, so anything that needs a foe in the air doesn't work."}),
  C('blunt', 'Blunt Instrument', 'change', [], ['proj', 'melee', 'cleave'], 'Your Projectile abilities *swing around you and hit every foe close to you* instead of being thrown. Those abilities deal triple damage and count as Melee and Cleave.', {cost: "Those abilities can't reach foes far away, and your Projectile Augments don't work with them."}),
  C('tunnelvision', 'Tunnel Vision', 'change', [], ['cleave'], 'Your Cleave abilities *hit only the highest-HP foe in range* instead of an area, for 5 times the damage.', {need: ['ab:cleave'], cost: 'Those abilities no longer count as Cleave, and clear crowds much more slowly.'}),
  C('thunderhands', 'Thunder Hands', 'change', [], ['phys', 'shock'], '*All your Physical damage becomes Shock*, which ignores armor. That damage is also 15% higher.', {need: ['phys'], cost: "Doesn't work with these Augments: Bad Bones, Can Opener."}),
  C('bareknuckles', 'Bare Knuckles', 'change', [], ['shock', 'phys'], '*All your Shock damage becomes Physical* and deals 80% more damage.', {need: ['shock'], cost: "Armor blocks 60% of that damage. Doesn't work with these Augments: Live Wire, Ringing Ears, Carry Through."}),
  C('stonebreaker', 'Stonebreaker', 'change', ['crack'], [], '*Foes no longer Shatter at 5 Cracks.* Cracks keep stacking up to 40, and each one makes the Shatter deal 10% more damage. Bosses Shatter at 10.', {cost: 'Other foes only Shatter when they die, up to 20 every second, or when one of your cards Shatters them.'}),
  C('meltdown', 'Meltdown', 'change', ['charge'], [], '*Foes can hold 30 Charge instead of 10*, so they burn much harder. Your attacks also apply 50% more Charge.', {cost: 'You also burn while a burning foe is near you, but never below a quarter of your HP.'}),
  C('raincheck', 'Rain Check', 'change', ['launch'], [], 'Foes you Launch *stay in the air as long as you keep walking*. When you stop, they all Crash around you for double damage.', {cost: "Foes in the air don't Crash until you stop or 8 seconds pass. Bosses only stay up for 1 second."}),
  C('slowboil', 'Slow Boil', 'change', ['tremor'], [], 'Tremors *store 100% of the damage a foe takes instead of 30%*, so Quakes hit much harder.', {also: {charge: "Overload damage isn't stored."}, cost: 'Foes no longer Quake after 3 seconds, only when they die or when one of your cards makes them Quake.'}),
  C('rollingstone', 'Rolling Stone', 'change', ['pile'], ['cleave', 'phys'], 'Your Pile *becomes a ball of foes that rolls after you*. The ball damages every foe it rolls over and adds them to your Pile.', {cost: "Hitting one foe no longer Crushes the rest, and the ball can't pick up bosses."}),
  C('mountain', 'Mountain', 'change', ['force'], [], '*You take half damage from every hit*, and your Force bar fills twice as fast.', {cost: 'You move a third slower.'}),
  C('holditin', 'Hold It In', 'change', ['force'], [], '*Your attacks deal more damage the fuller your Force bar is*, up to double. Effects your attacks set off get no bonus.', {cost: 'You never Burst, and Burst Augments no longer come up.'}),
  C('onefist', 'One Fist', 'change', [], [], 'Choose one of your abilities. *That ability goes off twice every time.* Skyvault, Flashpoint, Overdrive, Debris Field, Break Apart, Rag Doll, Flywheel and the huge blast of Kinetic Burst go off once for double damage instead. For Headlock, this card only works on bosses. This card does nothing for Suplex, Punching Bag, Bob and Weave, Loose Cable and Walk It Off.', {cost: 'You then choose two other abilities that stop working for the rest of the run.'}),

  // ── Crack
  C('sorespot', 'Sore Spot', 'deep', ['crack'], [], 'Each time a foe Shatters, *that foe needs 1 Crack less for its next Shatter*, down to 2.'),
  C('cascade', 'Cascade', 'deep', ['crack'], [], "When a foe Shatters, *every foe near it gets 4 Cracks*. These Cracks can't cause a Shatter by themselves."),
  C('looseteeth', 'Loose Teeth', 'deep', ['crack'], ['proj', 'phys'], "When a foe Shatters, *5 pieces fly at the nearest foes* for half the Shatter's damage each. The pieces count as Projectiles."),
  C('seeingstars', 'Seeing Stars', 'deep', ['crack'], [], 'Shatters *stun every foe near them* for 1 second, bosses for half as long. Those foes also take 30% more damage from everything for 3 seconds.'),
  C('packedtight', 'Packed Tight', 'link', ['crack', 'pile'], [], 'When you Crack a foe in your Pile, *every other foe in the Pile gets the same number of Cracks*. Works once per attack.'),
  C('shakenloose', 'Shaken Loose', 'link', ['crack', 'tremor'], [], 'When a foe with a Tremor Shatters, *that foe also Quakes* for 3 times the damage. That Quake applies 1 Crack to every other foe it hits.'),
  // ── Charge
  C('wildfire', 'Wildfire', 'deep', ['charge'], [], "Every second, each burning foe *spreads 1 Charge to the 2 nearest foes that haven't burned yet*."),
  C('whitehot', 'White Hot', 'deep', ['charge'], [], 'Foes *Overload as soon as they reach 10 Charge*, instead of only when they die.'),
  C('backdraft', 'Backdraft', 'deep', ['charge'], [], 'When an Overload kills 3 or more foes, *that Overload goes off again in the same place, twice as wide*.'),
  C('toohot', 'Too Hot to Touch', 'deep', ['charge'], [], 'When a burning foe hits you, *you take half damage and that foe gets 3 Charge*.'),
  C('livewound', 'Live Wound', 'link', ['charge', 'crack'], [], 'When a burning foe Shatters, *that foe also Overloads* for double damage.'),
  C('livepile', 'Live Pile', 'link', ['charge', 'pile'], [], 'When you Charge a foe in your Pile, *every other foe in the Pile gets the same Charge*. Works once per attack.'),
  // ── Launch
  C('personalspace', 'Personal Space', 'deep', ['launch'], [], 'When a foe hits you up close, *you Launch every foe near you*.'),
  C('carom', 'Carom', 'deep', ['launch'], [], "Crashes *Launch every other foe they hit*. Those foes don't Launch anyone when they Crash."),
  C('jugglingact', 'Juggling Act', 'deep', ['launch'], [], "Each hit on a foe in the air *makes that foe's Crash deal 200% more damage*, up to 3 hits."),
  C('heavyweight', 'Heavyweight', 'deep', ['launch'], [], '*You can Launch Armored foes and bosses into the air.* Their Crash deals double damage.'),
  C('comet', 'Comet', 'link', ['launch', 'charge'], [], 'When a burning foe Crashes, *that foe also Overloads* for 50% more damage.'),
  C('hardlanding', 'Hard Landing', 'link', ['launch', 'tremor'], [], "When a foe with a Tremor Crashes, *that foe also Quakes*. The foe that Crashed takes 4 times the damage it would normally take from its own Quake. A Tremor from the same attack that made the foe Crash doesn't count."),
  // ── Tremor
  C('domino', 'Domino', 'deep', ['tremor'], [], 'When a Quake hits another foe with a Tremor, *that foe Quakes too* for 2.5 times the damage.'),
  C('onetoomany', 'One Too Many', 'deep', ['tremor'], [], 'Applying Tremor to a foe that already has one *makes that foe Quake at once* for double damage. The foe keeps the new Tremor.'),
  C('walkaway', 'Walk Away', 'deep', ['tremor'], [], '*Quakes far away from you deal double damage.* Far means about half a screen or more.'),
  C('rumble', 'Rumble', 'deep', ['tremor'], [], 'Every Quake *happens a second time* for half the damage.'),
  C('wobblyknees', 'Wobbly Knees', 'deep', ['tremor'], [], 'Foes with a Tremor *move at half speed until they Quake*.'),
  // ── Pile
  C('nextinline', 'Next in Line', 'deep', ['pile'], [], 'When a foe in your Pile dies, *the farthest foe on screen is pulled into the Pile*, up to 12 every second.'),
  C('squeezein', 'Squeeze In', 'deep', ['pile'], [], 'When a foe is pulled into your Pile, *every foe in the Pile takes heavy damage*. At most once every second.'),
  C('deadweight', 'Dead Weight', 'deep', ['pile'], [], 'When a foe in your Pile dies, *every other foe in the Pile takes damage equal to 25% of the dead foe\'s max HP*, or 3% if the dead foe was a boss. In a Pile of more than 12 foes, each takes less.'),
  C('humanshield', 'Human Shield', 'deep', ['pile'], [], 'Your Pile *blocks enemy shots*. A foe in the Pile takes the damage instead of you.', {shots: true}),
  C('heave', 'Heave', 'link', ['pile', 'launch'], [], 'When you Launch one foe in your Pile, *you Launch the whole Pile*. The other foes Crash for double damage.'),
  // ── Force
  C('shorttemper', 'Short Temper', 'deep', ['force'], [], 'Your Bursts deal 50% more damage. If a Burst hits 5 or more foes, *your Force bar starts three quarters full instead of empty*.', {burst: true}),
  C('secondwind', 'Second Wind', 'deep', ['force'], [], 'When you Burst, *you heal half the HP you lost since your last Burst*.', {burst: true}),
  C('handsup', 'Hands Up', 'deep', ['force'], [], 'While your Force bar is more than half full, *you get a Guard every 4 seconds*.'),
  C('stressfracture', 'Stress Fracture', 'link', ['force', 'crack'], [], 'Your Burst *Shatters every foe it hits that has at least 1 Crack*.', {burst: true}),
  C('rollingthunder', 'Rolling Thunder', 'link', ['force', 'tremor'], [], 'Your Burst *also makes every foe with a Tremor that it hits Quake* for 3 times the damage, even if the Burst kills it.', {burst: true}),
  C('deadlift', 'Dead Lift', 'link', ['force', 'pile'], [], 'Just before you Burst, *your whole Pile is pulled to you*.', {burst: true}),
  // ── Projectile, Melee and Cleave: a fist, a slab, a flying foe or a Quake, it is all the same to them
  C('ricochet', 'Ricochet', 'tag', [], ['proj'], 'Projectiles that stop at the foe they hit *bounce to one more foe*.', {need: ['proj', 'stops']}),
  C('sweepup', 'Sweep Up', 'tag', ['pile'], ['proj'], 'Projectiles *pull foes into your Pile instead of dealing damage*. Projectiles still deal damage to foes already in the Pile, and to every foe while the Pile is full.', {need: ['proj'], feeds: 'pile'}),
  C('wastenothing', 'Waste Nothing', 'tag', [], ['proj', 'phys'], "Projectiles leave a chunk of street where they stop, for 3 seconds. *Walk over a chunk to throw it at the nearest foe.* Thrown chunks don't leave another chunk.", {need: ['proj'], note: whole}),
  C('upyougo', 'Up You Go', 'tag', ['launch'], ['melee'], 'Every 3rd Melee attack *also Launches every foe it hits*.', {need: ['melee'], feeds: 'launch', note: once}),
  C('onetwo', 'One-Two', 'tag', [], ['melee'], "Melee attacks that hit only one foe *hit that foe a second time*. Doesn't work with Pile Driver.", {need: ['melee']}),
  C('outofmyway', 'Out of My Way', 'tag', [], ['melee', 'proj', 'phys'], 'Foes killed by your Melee attacks *fly at the nearest foe and damage up to 6 foes in their path*. Each body deals at least 2.5 times the damage of the hit that killed that foe.', {need: ['melee']}),
  C('returntosender', 'Return to Sender', 'tag', [], ['melee', 'proj'], 'Your Melee attacks *send nearby enemy shots back at the foe that fired them*. The shots you send back count as your Projectiles.', {need: ['melee'], shots: true}),
  C('unsteady', 'Unsteady', 'tag', ['tremor'], ['cleave'], 'Every 2 seconds, your Cleave attacks *also apply Tremor to every foe they hit*. Your Cleaves deal 25% less damage, except Quakes.', {need: ['ab:cleave'], feeds: 'tremor'}),
  C('packedhouse', 'Packed House', 'tag', [], ['cleave'], 'When a Cleave hits 5 or more foes, *that Cleave hits the same area a second time*. At most once every second.', {need: ['cleave']}),
  C('standback', 'Stand Back', 'tag', [], ['cleave'], 'Your Cleave attacks *knock back every foe they hit* and deal 20% more damage.', {need: ['cleave'], also: {pile: "Your Pile isn't knocked back."}}),
  // ── Physical and Shock
  C('badbones', 'Bad Bones', 'tag', ['crack'], ['phys'], 'Every Physical hit *also applies 1 Crack*, but deals a third less damage.', {need: ['phys'], feeds: 'crack'}),
  C('canopener', 'Can Opener', 'tag', [], ['phys', 'cleave'], 'Your 3rd Physical hit on an Armored foe *permanently breaks its armor* and damages every foe around it.', {need: ['phys'], armored: true}),
  C('livewire', 'Live Wire', 'tag', ['charge'], ['shock'], "Shock attacks *apply 2 Charge instead of damage to foes that aren't burning*. Effects your attacks set off don't count.", {need: ['ab:shock'], feeds: 'charge'}),
  C('ringingears', 'Ringing Ears', 'tag', [], ['shock'], 'Shock hits *stop foes from shooting or running for 1 second*, bosses for half as long. Those foes also deal half damage to you for 3 seconds.', {need: ['shock']}),
  C('carrythrough', 'Carry Through', 'tag', [], ['shock', 'cleave'], 'Shock hits on an Armored foe *also hit every foe in a line behind it* for 70% of the damage.', {need: ['shock'], armored: true}),

  // ── Masters
  C('allfalldown', 'All Fall Down', 'master', ['crack'], [], 'When a boss or an Armored foe Shatters, *every Cracked foe on screen Shatters too*. At most once every 3 seconds.'),
  C('nevercools', 'Never Cools', 'master', ['charge'], [], 'Burning foes *never stop burning, and gain 1 Charge every 2 seconds* until they die or Overload.'),
  C('everybodyup', 'Everybody Up', 'master', ['launch'], [], "Every 20th foe you Launch *Launches every foe on screen with it*. Those extra foes come straight back down and don't count toward the next 20."),
  C('shakyground', 'Shaky Ground', 'master', ['tremor'], [], 'Every Quake *leaves the ground shaking for 4 seconds*, which damages every foe that walks over it.'),
  C('bigpile', 'Big Pile', 'master', ['pile'], [], 'Your Pile *can hold any number of foes instead of 12*.'),
  C('seeingred', 'Seeing Red', 'master', ['force'], [], '*Every Burst is 50% wider and stronger than the last one*, up to 2.5 times. The bonus starts over when no foe has been near you for 5 seconds.', {burst: true}),
  ...MORE, ...NIGHT, ...OATH,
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
export const TALUS_LEVELS = [6, 10, 14, 18, 22, 26, 30];          // Nightveil's Boons and Oathless's Arts come at the same levels. What comes after them: LATE in heroes.js

// Conditioning: plain numbers (VS-OPM's stat options do the same job).
// rarity   how often it comes up, 100 being as often as an ability. Each has the value of the passive item in Vampire Survivors that does the same thing:
//          Spinach 100, Candelabrador 100, Empty Tome 50, Hollow Heart 90, Armor 100, Wings 50, Attractorb 100, Pummarola 90 (vampire.survivors.wiki/w/Passive_items,
//          read on 24 December 2026). Weapons there are mostly 50 to 100 as well, so a stat and a weapon turn up about equally often.
export const BODY = [
  {id: 'might', name: 'Heavier Hands', text: 'You deal 8% more damage', max: 8, rarity: 100}, {id: 'reach', name: 'Longer Reach', text: 'Your AoE is 6% bigger', max: 5, rarity: 100},
  {id: 'tempo', name: 'Quicker Hands', text: 'Your cooldowns run 5% faster', max: 5, rarity: 50}, {id: 'health', name: 'More of Him', text: '+20 max HP, and heals 20 HP', max: 6, rarity: 90},
  {id: 'armor', name: 'Wrapped Arms', text: 'Every hit on you deals 1.5 less damage', max: 4, rarity: 100}, {id: 'speed', name: 'Lighter Feet', text: 'You walk 6% faster', max: 4, rarity: 50},
  {id: 'magnet', name: 'Long Coat', text: 'You pick up XP from 30% further away', max: 4, rarity: 100}, {id: 'mend', name: 'Second Breath', text: 'You heal 0.4 HP a second', max: 5, rarity: 90},
];
