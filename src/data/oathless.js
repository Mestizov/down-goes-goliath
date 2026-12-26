import {TYPES} from './nightveil.js';
// OATHLESS, the third character: a masterless samurai with one hungry sword. An original character. The idea of a single enchanted sword whose three powers belong
// together comes from Enten, Chihiro Rokuhira's sword in the manga Kagurabachi: it cuts from afar, takes in attacks and gives them back, and strengthens the body.
// The wolf in this one, the names, the look and the loop below are the game's own.
//
// One kit, there from the first second (heroes.js, `innate`):
//   Cut      sword attacks. They finish what is nearly dead
//   Devour   the sword eats the next hit on you. The next Cut attack lets it out again: a huge slash
//   Rush     letting it out makes you Rush: faster feet, faster hands. Kills while you Rush make the sword hungry again sooner, and round it goes
// Nothing in a run is about finding a keyword. The question is which part of the loop to feed.
// It is the same game underneath: six slots, ranks 1 to 5, a choice of two at rank 3, and rank 5 + a link Art + a boss's chest = Unleashed.
// This file is plain data. The other data files fold it in, heroes.js says who owns what, and sim/oath.js makes it happen.

const CUT = 'A sword attack. It kills foes it leaves below 15% HP. Bosses below 15% HP take double damage from it instead.';
const DEVOUR = 'The sword eats the next hit on you, so it deals no damage. Your next Cut attack also fires a Counter. The sword is ready to Devour again after 26 seconds, or sooner with more Devour power.';
const COUNTER = 'A huge slash that goes through every foe in front of you. After the sword Devours a hit, your next Cut attack fires one. You Rush when it does.';
const RUSH = 'For 4 seconds you walk 25% faster and your cooldowns run 40% faster. You Rush each time you fire a Counter.';
const same = (words, t) => Object.fromEntries(words.split(' ').map(w => [w, t]));
export const KW = {
  cut: {name: 'Cut', short: CUT, col: '#eef2ff', rgb: [.93, .95, 1], pay: 'Finishing Cut', terms: same('Cut Cuts', CUT), rule: 'Sword attacks. A Cut kills foes it leaves below 15% HP. Bosses below 15% HP take double damage from Cuts instead.'},
  devour: {name: 'Devour', short: DEVOUR, col: '#ff6b7a', rgb: [1, .42, .48], pay: 'Counter', terms: {...same('Devour Devours Devoured Devouring', DEVOUR), Counter: COUNTER}, rule: 'The sword eats the next hit on you, so it deals no damage. Your next Cut attack also fires a Counter, a huge slash through every foe in front of you, and you Rush. The sword is ready to Devour again after 26 seconds, or sooner with more Devour power. It can only hold one Devour ready at a time.'},
  rush: {name: 'Rush', short: RUSH, col: '#7cc0ff', rgb: [.49, .75, 1], pay: 'Rush', terms: same('Rush Rushes Rushing', RUSH), rule: 'You Rush for 4 seconds each time you fire a Counter. While you Rush, you walk 25% faster and your cooldowns run 40% faster. Every foe you kill while you Rush makes the next Devour ready a little sooner. The more Rush power you have, the sooner.'},
};
export const RESONANCE = {
  cut: {2: 'Cuts kill foes left below 20% HP instead of 15%.', 3: 'Your Cuts have 25% more range.'},
  devour: {2: 'The sword can hold 2 Devours ready.', 3: 'Your Counters deal 50% more damage.'},
  rush: {2: 'You Rush for 6 seconds instead of 4.', 3: 'You deal 20% more damage while you Rush.'},
};
export {TYPES};

// The three powers (attrs.js). Every ability grows from the ones on its card, and each power asks for its own way to fight
//   edge, dull   Cut power: what each foe a Cut kills adds, and how much is lost in a second      full, gone   Devour power: seconds it stays at its most after a Devour, and seconds until it is at its least
//   low, high    the two ends of all three
//   eager        how many points of Devour power make the wait for the next Devour half as long      spree   how much sooner it is for each kill while you Rush, for each point of Rush power
//   sips, sip    how many foes your Cuts must kill to heal you, and how much for each point of Cut power
export const POWER = {eager: 26, spree: .003, sips: 30, sip: .05, low: .5, high: 1.5, edge: .08, dull: .25, full: 5, gone: 8, step: 18};
export const ATTRS = [
  {id: 'cut', name: 'Cut power', key: 'cut', base: 10, step: POWER.step, text: 'Climbs from 50% to 150% while your Cuts kill foes. It fades in 4 seconds without a kill. Every 30 foes your Cuts kill heal you for 1 HP for every 20 Cut power.', live: (w, n) => n * (POWER.low + (POWER.high - POWER.low) * (w.whet || 0))},
  {id: 'devour', name: 'Devour power', key: 'devour', base: 10, step: POWER.step, text: 'Counts for 150% for 5 seconds after the sword Devours a hit. Then it fades to 50% over the next 8 seconds. It also sets how long the sword takes to be ready again: 26 seconds at 10 points, 18 at 26, 9 at 78.', live: (w, n) => n * (POWER.high - (POWER.high - POWER.low) * Math.min(1, Math.max(0, w.t - (w.ateT ?? -99) - POWER.full) / POWER.gone))},
  {id: 'rush', name: 'Rush power', key: 'rush', base: 10, step: POWER.step, text: 'Counts for 150% while you Rush, and only 50% while you don\'t. Every foe you kill while you Rush makes the next Devour ready 0.03 seconds sooner for every 10 Rush power.', live: (w, n) => n * (w.rushing?.() ? POWER.high : POWER.low)},
];

// Tuning
export const D = {
  line: .15, lineTwo: .05, lineMore: .1, bossLine: 2, wide: 1.25, reach: 1.2,
  hungry: 36, starve: .5, held: 3, outLen: 330, outW: 150, outMul: .5, outThree: 1.5, outBig: 1.5, outWeak: .6, outAgain: .6,
  rushFor: 4, rushTwo: 2, rushLong: 2, rushMost: 12, walk: 1.25, fast: 1.4, fastAlways: 1.2, rushDmg: 1.2, paws: 1.2, runOver: 2.2,
  answer: 3, answerMul: 2, twin: .5, party: 4, packed: 3, start: 3, scraps: 2, mercy: 1, fur: .5, meal: 8, wolfRange: 460,
  heavy: 1.75, low: 1.4, lowFor: 2, three: 1.2, ronin: 1.4, roninHp: .65, wound: 1.2, heavyBelly: .9, tired: 40, bare: 1.9, foot: 1.6,
};

// Oathless on Normal. The names are explained at STREET in sim/world.js
export const STREET = {weak: .32, slow: .5, worth: 2, early: 1.7, late: 7, form: 2.1, forms: 3, flat: 34, gap: 20, end: 2.5, hit: 3.2, hitFrom: 170, hitTo: 600};

const A = (id, name, home, type, shape, o) => ({id, name, home, type, shape, who: 'oathless', makes: [home], uses: [], needs: [], first: true, vs: null, ...o});
export const ABILITIES = [
  // ───────────── CUT
  A('firstcut', 'First Cut', 'cut', 'blade', 'wide arc', {scale: {cut: 1}, text: 'Cuts every foe in an arc toward the nearest foe.',
    base: {cd: 1.25, dmg: 10, r: 128, arc: 2.2, back: 0},
    r2: ['20% further, +30% damage', {r: 1.2, dmg: 1.3}], r4: ['+60% damage', {dmg: 1.6}], r5: ['*Also Cuts behind you*', {back: '+1'}],
    a: {id: 'twostrokes', name: 'Two Strokes', text: '*Cuts a second time* in the same direction for 70% damage.'},
    b: {id: 'straightthrough', scale: {cut: .7, devour: .7}, name: 'Straight Through', text: '*Cuts in a straight line twice as long* instead of an arc. The nearest foe in the line takes double damage.'}}),
  A('flyingcut', 'Flying Cut', 'cut', 'blade', 'a flying slash', {scale: {cut: 1}, text: 'Sends a Cut flying at the nearest foe. *It goes through every foe in its path.*',
    base: {cd: 2.6, dmg: 15, r: 38, n: 1, speed: 400, range: 440},
    r2: ['25% wider, +25% damage', {r: 1.25, dmg: 1.25}], r4: ['+1 slash, +40% damage', {n: '+1', dmg: 1.4}], r5: ['+1 slash', {n: '+1'}],
    a: {id: 'widening', name: 'Widening', text: '*The slash grows as it flies*, up to twice its width.'},
    b: {id: 'bothsides', scale: {cut: .7, rush: .7}, name: 'Both Sides', text: '*Also sends the same slashes behind you.*'}}),
  A('onestroke', 'One Stroke', 'cut', 'blade', 'the highest-HP foe', {scale: {cut: 1}, text: 'Cuts the highest-HP foe in range for heavy damage.',
    base: {cd: 3.4, dmg: 84, range: 330, n: 1, r: 70},
    r2: ['+50% damage', {dmg: 1.5}], r4: ['Twice the damage', {dmg: 2}], r5: ['*Also Cuts the foe with the next highest HP*', {n: '+1'}],
    a: {id: 'andthenext', scale: {rush: 1}, name: 'And the Next', text: '*When it kills its target, it Cuts another foe at once*, up to 4 more times.'},
    b: {id: 'widestroke', name: 'Wide Stroke', text: '*Also Cuts every foe around the target* for 50% damage.'}}),
  A('thousandcuts', 'Cuts From Nowhere', 'cut', 'trap', 'random foes near you', {scale: {cut: .6, rush: .6}, text: 'Cuts {n} random foes near you.',
    base: {cd: 1.9, dmg: 17, n: 5, r: 250},
    r2: ['+2 foes', {n: '+2'}], r4: ['+3 foes, +60% damage', {n: '+3', dmg: 1.6}], r5: ['+4 foes', {n: '+4'}],
    a: {id: 'everylast', name: 'Every Last One', text: '*When there are fewer foes than Cuts, the rest hit the same foes again.*'},
    b: {id: 'openair', name: 'Cross Cut', text: '*Each one also Cuts every foe around its target* for 60% damage.'}}),
  // ───────────── DEVOUR
  A('openjaws', 'Open Jaws', 'devour', 'cover', 'blocks a hit', {scale: {devour: 1}, text: '*Readies a Devour.* When the sword Devours a hit, it also bites every foe around you for {dmg} damage.',
    base: {cd: 12, dmg: 40, r: 140},
    r2: ['+50% damage', {dmg: 1.5}], r4: ['Twice the damage', {dmg: 2}], r5: ['Ready again 2 seconds sooner', {cd: '-2'}],
    a: {id: 'bitetwice', name: 'Bite Twice', text: '*It bites a second time* half a second later.'},
    b: {id: 'lickwounds', name: 'Lick Your Wounds', text: '*You heal 6 HP every time the sword Devours a hit.*'}}),
  A('giveitback', 'Give It Back', 'devour', 'blade', 'heavy swing', {scale: {devour: 1}, text: 'A heavy swing that hits every foe in a wide arc. *It deals 60% more damage for each hit the sword Devoured since the last swing*, up to 3.',
    base: {cd: 4.2, dmg: 24, r: 158, arc: 3},
    r2: ['20% further, +30% damage', {r: 1.2, dmg: 1.3}], r4: ['Twice the damage', {dmg: 2}], r5: ['*Hits all around you*', {arc: '+4'}],
    a: {id: 'backatyou', name: 'Back at You', text: '*Knocks foes back and stuns them* for 1 second. Doesn\'t stun bosses.'},
    b: {id: 'withinterest', scale: {devour: 1.2}, name: 'With Interest', text: '*Each Devoured hit counts twice* for its bonus, up to 6.'}}),
  A('comecloser', 'Come Closer', 'devour', 'cover', 'pulls foes in', {scale: {devour: 1}, text: '*Pulls every foe near you toward you*, deals damage and readies a Devour.',
    base: {cd: 9, dmg: 24, r: 215},
    r2: ['20% wider, +35% damage', {r: 1.2, dmg: 1.35}], r4: ['Twice the damage', {dmg: 2}], r5: ['Ready again 1.5 seconds sooner', {cd: '-1.5'}],
    a: {id: 'stareddown', name: 'Stared Down', text: '*Foes it pulls deal half damage to you* for 3 seconds. Doesn\'t work on Goliath.'},
    b: {id: 'springtrap', name: 'Spring Trap', text: '*Half a second later, it bites every foe around you* for twice its damage.'}}),
  A('wolftrap', 'Wolf Trap', 'devour', 'trap', 'the biggest crowd', {scale: {devour: 1}, text: 'Opens a pair of jaws in the ground under the biggest crowd for {life} seconds. They bite every foe inside once a second. *Every 10th foe that dies in them readies a Devour.*',
    base: {cd: 6, dmg: 15, r: 100, life: 4, n: 1},
    r2: ['20% wider, +30% damage', {r: 1.2, dmg: 1.3}], r4: ['Twice the damage, 1 second longer', {dmg: 2, life: '+1'}], r5: ['Opens two pairs of jaws', {n: '+1'}],
    a: {id: 'dragdown', name: 'Dragged In', text: '*Each bite pulls foes toward the middle.* Doesn\'t work on bosses.'},
    b: {id: 'clamped', scale: {cut: 1}, name: 'Clamped', text: '*Stuns every foe inside* for 1.5 seconds when it opens, bosses for 0.3 seconds.'}}),
  // ───────────── RUSH
  A('walkpast', 'Walk Past', 'rush', 'cover', 'dash', {scale: {rush: .6, cut: .6}, makes: ['rush', 'cut'], text: 'Dashes the way you are walking when foes are close. You are invincible during the dash. *Half a second later, it Cuts every foe you passed.* You Rush for {rush} seconds.',
    base: {cd: 4.5, dmg: 34, len: 150, w: 74, rush: 1.5},
    r2: ['+40% damage, 25% further', {dmg: 1.4, len: 1.25}], r4: ['Twice the damage', {dmg: 2}], r5: ['*You Rush 1.5 seconds longer*', {rush: '+1.5'}],
    a: {id: 'heldbreath', name: 'Held Breath', text: '*Stuns every foe you pass* for 1.5 seconds, bosses for 0.4 seconds.'},
    b: {id: 'nofootprints', name: 'No Footprints', text: '*You stay invincible for 1 second* after the dash.'}}),
  A('loosethepack', 'Loose the Pack', 'rush', 'blade', 'homing wolves', {scale: {rush: 1}, text: 'Sends out {n} wolves. Each one runs down a foe and bites it for {dmg} damage. *While you Rush, it sends 2 more.*',
    base: {cd: 3, dmg: 21, n: 3},
    r2: ['+1 wolf', {n: '+1'}], r4: ['+1 wolf, +60% damage', {n: '+1', dmg: 1.6}], r5: ['+2 wolves', {n: '+2'}],
    a: {id: 'tasteofblood', name: 'Taste of Blood', text: '*A wolf that kills its foe runs at another one*, up to 3 more times.'},
    b: {id: 'alpha', scale: {devour: 1}, name: 'Alpha', text: 'Sends half as many wolves. *They are bigger and hit every foe around their target* for triple damage.'}}),
  A('afterimage', 'Afterimage', 'rush', 'blade', 'repeats an ability', {scale: {rush: 1}, text: 'Hits foes near you. *Then your afterimage uses {n} of your other Attack or Trap abilities*, chosen at random, for {share}% damage. While you Rush, it uses 1 more.',
    base: {cd: 5.5, dmg: 18, r: 135, n: 1, share: 60},
    r2: ['Your afterimage deals 20% more of their damage', {share: '+20'}], r4: ['*Your afterimage uses 1 more ability*', {n: '+1', dmg: 1.5}], r5: ['Your afterimage deals 40% more of their damage', {share: '+40'}],
    a: {id: 'beststudent', name: 'Best Side', text: '*Your afterimage always uses your highest-ranked abilities* instead of random ones.'},
    b: {id: 'threeofyou', name: 'Three of You', text: '*Your afterimage uses 2 more abilities*, but deals 30% less damage.'}}),
  A('burningsteps', 'Burning Steps', 'rush', 'trap', 'where you walk', {scale: {rush: 1}, text: 'Leaves fire behind you as you walk. It burns foes around it for {life} seconds. *While you Rush, the fire deals double damage.*',
    base: {cd: .9, dmg: 8, r: 54, life: 4, n: 1},
    r2: ['20% wider, +35% damage', {r: 1.2, dmg: 1.35}], r4: ['Twice the damage', {dmg: 2}], r5: ['*Leaves two fires side by side*', {n: '+1'}],
    a: {id: 'lastflare', name: 'Last Flare', text: '*Each fire also explodes when it goes out*, for 3 times its damage.'},
    b: {id: 'coldflame', scale: {devour: 1}, name: 'Cold Flame', text: '*Slows foes around it by 35%.* Bosses are slowed by 15%.'}}),
];

// Arts: what Augments are to Talus. link joins two of the powers · deep works on one · type on a kind of ability, or on how mixed a build is · change bends the whole build, and costs something
const link = (id, name, keys, text, o) => ({id, name, who: 'oathless', kind: 'link', keys, text, ...o});
const deep = (id, name, key, text, o) => ({id, name, who: 'oathless', kind: 'deep', keys: [key], text, ...o});
const kind = (id, name, types, text, o) => ({id, name, who: 'oathless', kind: 'type', keys: [], types, text, ...o});
const change = (id, name, keys, text, cost, o) => ({id, name, who: 'oathless', kind: 'change', keys, text, cost, ...o});
export const FIGHT = {bareblade: 'shortwork', shortwork: 'bareblade', neverstop: 'keeprunning', keeprunning: 'neverstop'};
export const AUGMENTS = [
  link('answer', 'The Answer', ['devour', 'cut'], 'After the sword Devours a hit, *your next 3 Cut attacks deal double damage*.'),
  link('cutbothways', 'Cut Both Ways', ['devour', 'cut'], '*When the sword Devours a hit, it also Cuts every foe around you* for twice First Cut\'s damage.'),
  link('secondhelping', 'Second Helping', ['devour', 'cut'], '*Every Counter fires a second time*, for 60% damage.'),
  link('scraps', 'Scraps', ['cut', 'devour'], 'When a Cut attack kills 3 or more foes, *the next Devour is ready 2 seconds sooner*.'),
  link('headstart', 'Head Start', ['devour', 'rush'], '*You also Rush the moment the sword Devours a hit*, not only when you Counter.'),
  link('thickfur', 'Thick Fur', ['rush', 'devour'], '*You take half damage while you Rush.*'),
  link('theycome', 'They Come Running', ['devour', 'rush'], '*When the sword Devours a hit, 5 wolves run out.* They bite the foes around you.'),
  link('stillhungry', 'Still Hungry', ['rush', 'devour'], '*Kills while you Rush count twice* toward making the next Devour ready sooner.'),
  link('nomercy', 'No Mercy', ['cut', 'rush'], 'When a Cut attack kills 3 or more foes, *you Rush for 1 second longer*. If you weren\'t Rushing, you Rush for 1 second.'),
  link('twinshadow', 'Twin Shadow', ['rush', 'cut'], '*While you Rush, every 2nd Cut attack happens again* in the same place, for 50% damage.'),
  link('huntingparty', 'Hunting Party', ['cut', 'rush'], 'When a Cut kills a foe while you Rush, *a wolf runs out*. At most 4 a second.'),
  link('runningstart', 'Running Start', ['rush', 'cut'], '*The first Cut attack of every Rush deals triple damage.*'),

  deep('shortwork', 'Short Work', 'cut', 'Cuts kill foes left below {line}% HP.', {sure: true}),
  deep('heavyhand', 'Heavy Hand', 'cut', 'A Cut that hits only 1 or 2 foes deals 75% more damage. Doesn\'t work with Flying Cut or Cuts From Nowhere.'),
  deep('longreach', 'Long Reach', 'cut', 'Your Cuts have 20% more range.', {sure: true}),
  deep('twomouths', 'Two Mouths', 'devour', '*The sword can hold 1 more Devour ready.*', {sure: true}),
  deep('goodmeal', 'Good Meal', 'devour', 'You *heal 8 HP* each time the sword Devours a hit.'),
  deep('bigbite', 'Big Bite', 'devour', 'Your Counters deal 50% more damage and are 30% wider.', {sure: true}),
  deep('keeprunning', 'Keep Running', 'rush', 'You Rush 2 seconds longer each time.', {sure: true}),
  deep('heavypaws', 'Heavy Paws', 'rush', 'You deal 20% more damage while you Rush.', {sure: true}),
  deep('runover', 'Run Them Over', 'rush', '*While you Rush, you hurt every foe you touch* and knock it back.'),

  kind('lowstance', 'Low Stance', ['trap', 'blade'], 'After you use a Trap ability, your Attack abilities deal 40% more damage for 2 seconds.'),
  kind('threeschools', 'Three Schools', ['blade', 'trap', 'cover'], 'You deal 20% more damage while you have an Attack, a Trap and a Defense ability.', {sure: true}),
  kind('firstfoot', 'First Foot Forward', [], 'First Cut deals 60% more damage and has 20% more range.', {sure: true}),

  change('bareblade', 'Bare Blade', ['cut'], 'Your Cuts deal 90% more damage.', 'Cuts no longer kill foes left below {line}% HP.', {sure: true}),
  change('starving', 'Starving', ['devour'], '*The sword is ready to Devour again in half the time.*', 'Your Counters deal 40% less damage.', {sure: true}),
  change('neverstop', 'Never Stop', ['rush'], '*You always Rush.*', 'Rush makes your cooldowns run 20% faster instead of 40%.', {sure: true}),
  change('noscabbard', 'No Scabbard', ['cut'], '+45 Cut power.', 'Foes deal 20% more damage to you.', {sure: true, attr: {cut: 45}}),
  change('fullbelly', 'Full Belly', ['devour'], '+45 Devour power.', 'You walk 10% slower.', {sure: true, attr: {devour: 45}}),
  change('norest', 'No Rest', ['rush'], '+45 Rush power.', 'You have 40 less max HP.', {sure: true, attr: {rush: 45}}),
  change('ronin', 'Ronin', [], 'You deal 40% more damage.', 'You have 35% less max HP.', {sure: true}),
];
// One fixed rarity for each Art: 0 Common, 1 Uncommon, 2 Rare, 3 Legendary. No link Art is Legendary, because an ability needs its own to be Unleashed
const RARE = ['answer scraps nomercy headstart heavyhand longreach goodmeal lowstance firstfoot', 'cutbothways theycome runningstart huntingparty stillhungry shortwork bigbite keeprunning heavypaws threeschools', 'secondhelping twinshadow thickfur twomouths runover bareblade starving noscabbard fullbelly norest', 'neverstop ronin'];
RARE.forEach((l, tier) => { for (const id of l.split(' ')) AUGMENTS.find(a => a.id === id).tier = tier; });

// What each ability turns into. First Cut takes any link with Cut in it
// An Unleashed form also grows from the other power in the link that did it
export const ULT = {
  firstcut: {link: 'answer', any: 'cut', name: 'The Last Cut', text: 'Cuts every foe around you, 50% more often and with 30% more range', by: {devour: 'and every 6th one readies a Devour', rush: 'and Cuts twice each time while you Rush'}, other: 'and the other keyword in the link adds to it: with Devour, every 6th one readies a Devour; with Rush, it Cuts twice each time while you Rush', set: {cd: .667, r: 1.3}},
  flyingcut: {link: 'twinshadow', name: 'Horizon', text: '*Sends 8 slashes in every direction* that fly 30% further.', set: {range: 1.3, r: 1.15, dmg: 1.2}},
  onestroke: {link: 'runningstart', name: 'The Duel', text: '*Cuts the 6 highest-HP foes in range*, one after another, with 40% more reach.', set: {n: '+4', range: 1.4, dmg: 1.2}},
  thousandcuts: {link: 'huntingparty', name: 'Cut to Ribbons', text: '*Never stops.* Cuts 16 random foes near you every second.', set: {dmg: 1.2, r: 1.2}},
  openjaws: {link: 'headstart', name: 'Bottomless', text: '*The sword can hold 2 more Devours ready*, and this readies 2 at a time. Its bite deals 50% more damage and is 40% wider.', set: {dmg: 1.5, r: 1.4}},
  giveitback: {link: 'secondhelping', name: 'Paid in Full', text: 'Swings twice. *It always counts as if the sword had just Devoured 3 hits.*', set: {r: 1.25, dmg: 1.2}},
  comecloser: {link: 'cutbothways', name: 'No Way Past', text: '*Pulls in every foe on screen*, then bites every foe around you 3 times.', set: {r: 1.3, dmg: .8}},
  wolftrap: {link: 'scraps', name: 'The Ground Is Hungry', text: '*The jaws never close. They crawl to the biggest crowd near you*, bite twice as often and are 40% wider.', set: {r: 1.4, dmg: 1.3}},
  walkpast: {link: 'nomercy', name: 'Gone Already', text: '*4 afterimages dash too*, each through a different crowd, and Cut every foe they pass.', set: {len: 1.3, w: 1.3, dmg: 1.4}},
  loosethepack: {link: 'theycome', name: 'The Whole Pack', text: '*A wolf runs out every 0.15 seconds without stopping.*', set: {dmg: 1.3}},
  afterimage: {link: 'thickfur', name: 'Army of One', text: '*Your afterimage uses all your other Attack and Trap abilities* each time.', set: {n: '+6', dmg: 1.5}},
  burningsteps: {link: 'stillhungry', name: 'Scorched Earth', text: 'The fires are 40% wider, *last 3 seconds longer* and always deal double damage.', set: {r: 1.4, dmg: 1.2, life: '+3'}},
};
for (const u of Object.values(ULT)) u.scale ||= k => ({[k]: .5});
