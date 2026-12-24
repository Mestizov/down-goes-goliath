// RUE, the third character: the starting heroine of Cinderia (MyACG Studio), rebuilt here to be played against Talus and Nightveil.
// It is her KIT that is copied, one to one as far as public sources go, not her drawings or sounds. docs/rue.md lists every number and where it comes from.
// `est: true` on a card means that no public source gives its main numbers, so they are ours. `known: true` on an Ember or a curse means that a player's guide does
//
// She does not use keywords, ranks or Unleashed forms. As in Cinderia she has:
//   three moves she always has   a five-hit combo, thrown knives that cost Energy, a dash
//   Magic Cards                  active skills, three slots, each upgraded three times, one of two ways each time
//   Embers                       passives, as many as you like. Each adds Erosion, and every 100 Erosion is a random curse for the rest of the run
// This file is plain data and imports nothing. sim/rue.js makes it happen, ui/ruecards.js shows it.

export const BASE = {hp: 130, speed: 1.1, energy: 6, regen: .8, crit: .05, critMul: 1.75, back: 1.3, dashes: 1, dashCd: 2.6, dashLen: 150, dashTime: .16, dashSafe: .12, broken: 1.25, slots: 3, levels: 4,
  poison: {dmg: 1, time: 6, max: 99}, wound: {dmg: 3, time: 6, max: 10}, grow: .03, erosion: 100};          // grow: Cinderia hands out power as gear between fights; here every level adds 3% damage instead

// the five blows. Damage and rhythm are ours
export const COMBO = [{dmg: 14, t: .28, r: 112, arc: 2.4}, {dmg: 14, t: .28, r: 112, arc: 2.4}, {dmg: 16, t: .30, r: 112, arc: 2.6}, {dmg: 20, t: .34, r: 122, arc: 3.4}, {dmg: 32, t: .46, len: 170, w: 58, thrust: true}];
export const KNIFE = {dmg: 30, cost: 1, cd: .42, speed: 640, range: 430};

const M = (id, name, energy, cd, text, base, ups, o = {}) => ({id, name, who: 'rue', text, base: {energy, cd, ...base}, ups, ...o});
// ups: three upgrades, each a left and a right branch: [text, numbers]. A number written '+2' adds, 1.5 multiplies
export const CARDS = [
  M('raid', 'Shadow Raid', 0, 8, 'Dashes through the crowd, untouchable. Her shadows strike everyone on the way {hits} times for {dmg}.', {dmg: 50, hits: 6, len: 240, w: 84, broke: 0}, [
    [['Strikes 50% wider', {w: 1.5}], ['Each strike has a 30% chance to break armor', {broke: '+.3'}]], [['+40% damage', {dmg: 1.4}], ['Ready 2 seconds sooner', {cd: '-2'}]], [['3 more strikes', {hits: '+3'}], ['She stays hidden for 2 seconds afterwards', {hide: '+2'}]]]),
  M('stabs', 'Deadly Serial Stabs', 2, 7, 'Dashes to the toughest foe, stabs it {n} times for {stab}, then kicks it for {dmg} and everyone around for {splash}. If it lands, she gets {back} Energy back.', {n: 4, stab: 24, dmg: 70, splash: 50, back: 4, range: 300, r: 92, stun: 0}, [
    [['2 more stabs', {n: '+2'}], ['The kick stuns for 1.5 seconds', {stun: '+1.5'}]], [['+40% damage', {dmg: 1.4, stab: 1.4, splash: 1.4}], ['Ready 2 seconds sooner', {cd: '-2'}]], [['The stabs hit everyone near the foe', {wide: '+1'}], ['Every stab is a critical hit', {sure: '+1'}]]]),
  M('chain', 'Chain Prison Curse', 3, 12, 'Lightning strikes {n} foes for {dmg} and chains them to the spot for {hold} seconds.', {dmg: 70, n: 5, hold: 5, range: 380}, [
    [['Chains hold 2 seconds longer', {hold: '+2'}], ['Lightning jumps to 2 more foes', {n: '+2'}]], [['+40% damage', {dmg: 1.4}], ['Costs 1 Energy less', {energy: '-1'}]], [['Strikes again when the chains break', {again: '+1'}], ['Jumps to 5 more foes', {n: '+5'}]]]),
  M('hook', 'Claw Hook', 2, 6, 'A chain hits the farthest foe in line for {dmg}, stuns for {stun} seconds and pulls her there. She arrives spinning: {spin} to everyone around.', {dmg: 30, spin: 45, stun: 1, range: 280, r: 112}, [
    [['Stuns half a second longer', {stun: '+.5'}], ['The chain reaches 40% further', {range: 1.4}]], [['+40% damage', {dmg: 1.4, spin: 1.4}], ['Ready 2 seconds sooner', {cd: '-2'}]], [['She spins twice', {twice: '+1'}], ['Arriving breaks armor for 6 seconds', {broke: '+1'}]]]),
  M('boomerang', 'Boomerang Blade', 2, 8, '{n} wheelblades circle her for {life} seconds. A touch deals {dmg}.', {dmg: 22, n: 3, life: 4, orbit: 104, r: 26, broke: 0}, [
    [['They stay 2 seconds longer', {life: '+2'}], ['A touch breaks armor', {broke: '+1'}]], [['+40% damage', {dmg: 1.4}], ['1 more blade', {n: '+1'}]], [['A second ring, further out', {outer: '+1'}], ['Bigger blades, 40% more damage', {r: 1.4, dmg: 1.4}]]], {est: true}),
  M('rapid', 'Rapid Dagger Throw', 2, 5, 'Throws {n} knives in a row for {dmg} each.', {dmg: 24, n: 6}, [
    [['Ready 60% sooner, so she keeps throwing while she has Energy', {cd: .4}], ['Its knives crit 25% more often', {crit: '+.25'}]], [['+40% damage', {dmg: 1.4}], ['3 more knives', {n: '+3'}]], [['Its knives go through everyone', {pierce: '+99'}], ['Two at a time', {pair: '+1'}]]], {est: true}),
  M('fan', 'Fan of Knives', 2, 6, 'Throws {n} knives all around her for {dmg} each. They go through {pierce} foes.', {dmg: 32, n: 14, pierce: 3}, [
    [['6 more knives', {n: '+6'}], ['A second fan follows', {again: '+1'}]], [['+40% damage', {dmg: 1.4}], ['Ready 2 seconds sooner', {cd: '-2'}]], [['Its knives go through everyone', {pierce: '+99'}], ['Each hit adds 3 Poison', {poison: '+3'}]]], {est: true}),
  M('bladerain', 'Poison Blade Rain', 3, 8, 'Poisoned blades rain on the thickest crowd for {life} seconds: {dmg} and {poison} Poison every quarter second.', {dmg: 9, r: 105, life: 2, poison: 2}, [
    [['Rains 30% wider', {r: 1.3}], ['Rains 1 second longer', {life: '+1'}]], [['+40% damage', {dmg: 1.4}], ['1 more Poison a hit', {poison: '+1'}]], [['Now passive: it falls by itself, for free, when she throws a knife', {passive: '+1'}], ['From now on every knife she throws adds 3 Poison', {venom: '+1'}]]], {est: true}),
  M('coating', 'Poison Coating', 1, 13, 'For {life} seconds every blow adds {poison} Poison and she attacks 15% faster.', {life: 8, poison: 2}, [
    [['Lasts 3 seconds longer', {life: '+3'}], ['1 more Poison a blow', {poison: '+1'}]], [['Knives are coated too', {knives: '+1'}], ['Ready 3 seconds sooner', {cd: '-3'}]], [['Poisoned foes take 12% more damage', {weak: '+.12'}], ['She attacks 30% faster instead of 15%', {fast: '+.15'}]]], {est: true}),
  M('hunt', "Predator's Hour", 2, 13, 'Marks the {n} toughest foes near her for {life} seconds. Every hit on a marked foe is a critical hit.', {life: 6, n: 3, range: 420}, [
    [['Lasts 3 seconds longer', {life: '+3'}], ['Marks 3 more', {n: '+3'}]], [['She gets 2 Energy when a marked foe dies', {feast: '+2'}], ['Ready 3 seconds sooner', {cd: '-3'}]], [['Poisoned foes take 12% more damage', {weak: '+.12'}], ['A marked foe that dies passes its mark on', {pass: '+1'}]]], {est: true}),
  M('clones', 'Shadow Clones', 3, 11, '{n} shadows fight beside her for {life} seconds. Each cut deals {dmg}.', {dmg: 26, n: 2, life: 6, r: 78}, [
    [['1 more shadow', {n: '+1'}], ['They stay 3 seconds longer', {life: '+3'}]], [['+40% damage', {dmg: 1.4}], ['Foes go for the shadows instead of her', {lure: '+1'}]], [['2 more shadows', {n: '+2'}], ['They hit 60% harder', {dmg: 1.6}]]], {est: true}),
  M('smoke', 'Smoke Bomb', 2, 14, 'Hides her for {life} seconds. Foes lose sight of her and go for the smoke instead. Bosses are not fooled.', {life: 4, r: 120}, [
    [['Lasts 1 second longer', {life: '+1'}], ['The smoke slows foes by half', {slow: '+1'}]], [['30% wider', {r: 1.3}], ['Ready 3 seconds sooner', {cd: '-3'}]], [['Poisons everyone inside: 3 a half second', {poison: '+3'}], ['She crits 25% more often while hidden', {crit: '+.25'}]]], {est: true}),
  M('detonate', 'Detonate Poison', 1, 8, 'Sets off all the Poison near her at once: {dmg} for every stack, and half as much to whoever stands beside.', {dmg: 4, range: 400, r: 70, keep: 0}, [
    [['+40% damage', {dmg: 1.4}], ['Leaves a third of the Poison on', {keep: '+.34'}]], [['Reaches 30% further', {range: 1.3, r: 1.3}], ['Ready 2 seconds sooner', {cd: '-2'}]], [['+60% damage', {dmg: 1.6}], ['Gives 2 Energy', {feed: '+2'}]]], {est: true}),
];

const E = (id, name, erosion, text, o = {}) => ({id, name, erosion, text, who: 'rue', ...o});
// tag: combo · knife · dash · shadow · poison · wound · general. needs: what has to be there for it to do anything
export const EMBERS = [
  E('pursuit', 'Shadow Pursuit', 30, 'When she stuns, chains or breaks the armor of a foe: 25% chance that a shadow stabs it for {40}.', {tag: 'shadow', needs: 'control', known: true}),
  E('twin', 'Shadow Twin Strike', 45, 'After the fourth blow she vanishes for a moment and two shadows cut everyone around for {36} each.', {tag: 'shadow', known: true}),
  E('thrower', 'Shadow Thrower', 40, 'A shadow throws every knife again at 150% damage. Knives cost 1 more Energy.', {tag: 'knife', known: true}),
  E('summon', 'Shadow Summon', 45, 'Every blow and every thrown knife has a 50% chance to call a shadow that repeats it.', {tag: 'shadow'}),
  E('afterimage', 'Left Behind', 25, 'A dash leaves a shadow that cuts everyone around it for {36}.', {tag: 'dash'}),
  E('bladewave', 'Blade Wave Release', 25, 'Every third dash sends out 3 blade waves for {40}.', {tag: 'dash'}),
  E('poisonbomb', 'Poison Bomb Dash', 30, 'A dash throws a poison bomb ahead: 2 Poison every half second for 6 seconds.', {tag: 'dash'}),
  E('ambush', 'Ambush', 25, 'Every hit is a critical hit for 0.7 seconds after a dash.', {tag: 'dash'}),
  E('escape', 'Escape', 30, 'After a dash, 25% chance to be hidden for 2.5 seconds.', {tag: 'dash', known: true}),
  E('flexible', 'Flexible', 35, '1 more dash.', {tag: 'dash', known: true}),
  E('evasion', 'Evasion Instinct', 20, 'Nothing can touch her for a quarter second longer after a dash.', {tag: 'dash'}),
  E('unnerve', 'Unnerve', 25, 'The first blow out of hiding deals 150% more damage.', {tag: 'combo', needs: 'hidden'}),
  E('critenergy', 'Second Wind', 40, 'A critical hit gives 1 Energy, four times a second at most.', {tag: 'knife'}),
  E('energy', 'Energy', 20, '2 more Energy at most, and it returns 25% faster.', {tag: 'knife'}),
  E('straight', 'Straight Throw', 25, 'Knives go through everyone.', {tag: 'knife'}),
  E('charged', 'Charged Throw', 25, 'A knife thrown after a second without one deals 150% more damage.', {tag: 'knife'}),
  E('fanthrow', 'Throwing Fan', 35, 'Throws 2 more knives, in a fan.', {tag: 'knife'}),
  E('venomknives', 'Poisoned Knives', 25, 'Knives add 2 Poison.', {tag: 'poison'}),
  E('ricochet', 'Ricochet', 25, 'A knife bounces on to 2 more foes.', {tag: 'knife'}),
  E('split', 'Split', 25, 'Slashes have a 15% chance to leave 3 Wounds.', {tag: 'wound', known: true}),
  E('throatseeker', 'Throatseeker', 40, 'Wounded foes under 16% health die at once (bosses: 3%). Each Wound raises that by 2% (bosses: 0.5%).', {tag: 'wound', needs: 'wound', known: true}),
  E('vital', 'Vital Strike', 25, 'Crits 3% more often. Slashes have an 18% chance to break armor for 6 seconds.', {tag: 'combo', known: true}),
  E('heartpiercer', 'Heartpiercer', 35, 'Her thrust crits 13% more often and kills foes under 16% health at once (bosses: 8%).', {tag: 'combo', known: true}),
  E('poisonthrust', 'Poison Thrust', 15, 'Her thrust adds 2 Poison.', {tag: 'poison', known: true}),
  E('consecutive', 'Consecutive Thrusts', 30, 'She thrusts three times instead of once.', {tag: 'combo'}),
  E('cross', 'Cross Slash', 35, 'The fifth blow becomes a Flash Strike right through the crowd, and the first blow after a dash a Cross Slash all around her.', {tag: 'combo'}),
  E('hate', 'Hate Cohesion', 40, 'Every third blow calls down lightning for {45}.', {tag: 'combo'}),
  E('deathfog', 'Death Poison Fog', 50, 'A foe that dies poisoned leaves 5 Poison on everyone near it.', {tag: 'poison', needs: 'poison', known: true}),
  E('opener', 'First Taste', 30, 'Foes that come near her for the first time get 4 Poison.', {tag: 'poison'}),
  E('adversity', 'Adversity Fighter', 20, 'For 3 seconds after a blow lands, she takes 21% less damage.', {tag: 'general', known: true}),
  E('wheel', 'Wheel of Judgment', 35, 'Every Magic Card she uses also throws a wheelblade through the crowd for {55}.', {tag: 'general'}),
  E('lifesteal', 'Lifesteal', 30, 'Blows heal her a little: up to 1.5 health a second.', {tag: 'general'}),
  E('killheal', 'Blood Price', 25, 'Every 15 foes she kills heal 3 health.', {tag: 'general'}),
];

// Cinderia's curses are named in few places. Overthinking is one, and bosses that hit harder, more damage taken and more foes to fight are described; the rest are ours
export const CURSES = [
  {id: 'overthinking', name: 'Overthinking', text: 'Magic Cards take 20% longer to be ready.', known: true},
  {id: 'giants', name: 'Fear of Giants', text: 'Bosses hit her 30% harder.', known: true},
  {id: 'thin', name: 'Thin Skin', text: 'She takes 15% more damage.', known: true},
  {id: 'crowded', name: 'Thick Blood', text: 'New foes have 15% more health.'},
  {id: 'breath', name: 'Short Breath', text: 'Energy returns 20% slower.'},
  {id: 'heavy', name: 'Heavy Boots', text: 'She walks 8% slower.'},
  {id: 'dull', name: 'Dull Blades', text: 'She deals 10% less damage.'},
  {id: 'frail', name: 'Frail', text: '20 less health.'},
];

// Strength, Agility and Spirit are Cinderia's own three. There they come from gear, so here they come from chests, and from level-ups once the cards and Embers are dealt
export const STATS = [
  {id: 'strength', name: 'Strength', text: '+10% damage', max: 40}, {id: 'agility', name: 'Agility', text: '+2% critical hits, attacks 4% faster', max: 15}, {id: 'spirit', name: 'Spirit', text: 'Energy returns 8% faster, cards are ready 4% sooner', max: 12},
  {id: 'health', name: 'Vitality', text: '+20 health, and heals 20', max: 12}, {id: 'armor', name: 'Leather', text: 'Every hit hurts 1.5 less', max: 4}, {id: 'speed', name: 'Light Boots', text: '+5% move speed', max: 4},
];
// level 2, 4, 6 … a Magic Card (3 cards + 9 upgrades), level 3, 5 … an Ember, ten in all: public guides build for 8 to 10. Then attributes
export const EMBER_PICKS = 10;

export const RUE = {id: 'rue', name: 'Rue', abilities: CARDS, keys: [], augments: [], forms: [], first: 'rue', keywords: 0, opening: 0, levels: [], temper: null, body: STATS, boon: 'Ember', boons: 'Embers', words: {
  line: 'The red-hooded assassin from Cinderia, rebuilt here to test. Five fast blows, knives that cost Energy and a dash. Take three Magic Cards and as many Embers as you dare: every 100 Erosion is a curse.',
  can: 'What Rue can do', won: 'Goliath bled out', wonHard: 'Goliath bled out, the hard way', lost: 'Rue fell'}};
