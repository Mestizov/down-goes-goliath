import {TYPES} from './nightveil.js';
// OATHLESS, the third character: a masterless samurai with one hungry sword. An original character. The idea of a single enchanted sword whose three powers belong
// together comes from Enten, Chihiro Rokuhira's sword in the manga Kagurabachi: it cuts from afar, takes in attacks and gives them back, and strengthens the body.
// The wolf in this one, the names, the look and the loop below are the game's own.
//
// One kit, there from the first second (heroes.js, `innate`):
//   Cut      sword attacks. They finish what is nearly dead
//   Devour   the sword eats the next hit on you. The next Cut attack lets it out again: a huge slash
//   Rush     letting it out makes you Rush: faster feet, faster hands. Kills while you Rush make the sword hungry again sooner, and round it goes
//   Afterimage   copies of you that run through a crowd, Cut it and are gone. They come out when you Dash, and from the cards that send them
// Nothing in a run is about finding a keyword. The question is which part of the loop to feed.
// Every card starts, shortens or bends a step of the loop, and attacks answer to feet: how far you walked, which way you turned, the path you drew.
// A Dash is a word with an exact meaning, like Counter: Walk Past, Zigzag and Wrong One (and one side of All at Once). Whatever a run finds of these can be made the whole build.
// It is the same game underneath: six slots, ranks 1 to 5, a choice of two at rank 3, and rank 5 + a link Art + a boss's chest = Unleashed.
// This file is plain data. The other data files fold it in, heroes.js says who owns what, and sim/oath.js makes it happen.

const CUT = 'A sword attack. A Cut kills any foe it leaves below 15% HP. Bosses below 15% HP take double damage from Cuts instead.';
const DEVOUR = 'The sword eats the next hit on you, so that hit deals no damage. Your next Cut attack also fires a Counter. The sword is ready to Devour again after 26 seconds, or sooner with more Devour power.';
const COUNTER = 'A huge slash that goes through every foe in front of you. After the sword Devours a hit, your next Cut attack fires a Counter. You Rush each time you fire one.';
const RUSH = 'For 4 seconds you walk 25% faster and your cooldowns run 40% faster. You Rush each time you fire a Counter.';
const IMAGE = 'A copy of you that runs in a straight line through a crowd. At the end of its run, it Cuts every foe it passed and disappears. These Cuts are not your Cut attacks, so they don\'t fire Counters.';
const DASH = 'A burst of movement. Nothing can hurt you during it. Walk Past, Zigzag and Wrong One are your Dashes. Zigzag counts as one Dash, however often it turns. You can Dash once a second at most, except with Wrong One. Cards can\'t make Wrong One ready sooner.';
const same = (words, t) => Object.fromEntries(words.split(' ').map(w => [w, t]));
export const KW = {
  cut: {name: 'Cut', short: CUT, col: '#eef2ff', rgb: [.93, .95, 1], pay: 'Finishing Cut', terms: same('Cut Cuts', CUT), rule: 'Sword attacks. A Cut kills foes it leaves below 15% HP. Bosses below 15% HP take double damage from Cuts instead.'},
  devour: {name: 'Devour', short: DEVOUR, col: '#ff6b7a', rgb: [1, .42, .48], pay: 'Counter', terms: {...same('Devour Devours Devoured Devouring', DEVOUR), Counter: COUNTER}, rule: 'The sword eats the next hit on you, so that hit deals no damage. Your next Cut attack also fires a Counter, a huge slash through every foe in front of you, and you Rush. The sword is ready to Devour again after 26 seconds, or sooner with more Devour power. It can only hold one Devour ready at a time.'},
  rush: {name: 'Rush', short: RUSH, col: '#7cc0ff', rgb: [.49, .75, 1], pay: 'Rush', terms: same('Rush Rushes Rushing', RUSH), rule: 'You Rush for 4 seconds each time you fire a Counter. While you Rush, you walk 25% faster and your cooldowns run 40% faster. Every foe you kill while you Rush makes the next Devour ready a little sooner. The more Rush power you have, the sooner the next Devour is ready.'},
  image: {name: 'Afterimage', short: IMAGE, col: '#c6a4ff', rgb: [.78, .64, 1], pay: 'Afterimage', terms: {...same('Afterimage Afterimages', IMAGE), ...same('Dash Dashes', DASH)}, rule: 'A copy of you that runs in a straight line through a crowd. At the end of its run, it Cuts every foe it passed and disappears. These Cuts are not your Cut attacks: they don\'t fire Counters, and cards about Cut attacks don\'t count them. Afterimages hit hardest just after you Dash, and what they kill makes the next Devour ready a little sooner. Walk Past, Zigzag and Wrong One are your Dashes. Nothing can hurt you during a Dash, and you can Dash once a second at most.'},
};
export const RESONANCE = {
  cut: {2: 'Cuts kill foes left below 20% HP instead of 15%.', 3: 'Your Cuts have 25% more range.'},
  devour: {2: 'The sword can hold 2 Devours ready.', 3: 'Your Counters deal 50% more damage.'},
  rush: {2: 'The Rush from a Counter or from Head Start lasts 6 seconds instead of 4.', 3: 'You deal 20% more damage while you Rush.'},
  image: {2: 'Your Afterimages deal 25% more damage.', 3: 'When you Dash, 2 Afterimages also run out.'},
};
export {TYPES};

// The four powers (attrs.js). Every ability grows from the ones on its card, and each power asks for its own way to fight
//   edge, dull   Cut power: what each foe a Cut kills adds, and how much is lost in a second      full, gone   Devour power: seconds it stays at its most after a Devour, and seconds until it is at its least
//   low, high    the two ends of all four
//   eager        how many points of Devour power make the wait for the next Devour half as long      spree   how much sooner it is for each kill while you Rush, for each point of Rush power
//   hold, fade   Afterimage power: seconds it stays at its most after a Dash, and seconds until it is at its least      more   how many points of it send one more Afterimage each time      nip   how much sooner the next Devour is for each foe one kills, for each point
//   sips, sip    how many foes your Cuts must kill to heal you, and how much for each point of Cut power
export const POWER = {eager: 26, spree: .003, sips: 30, sip: .05, low: .5, high: 1.5, edge: .08, dull: .25, full: 5, gone: 8, hold: 2, fade: 4, more: 40, nip: .006, step: 18};
export const ATTRS = [
  {id: 'cut', name: 'Cut power', key: 'cut', base: 10, step: POWER.step, text: 'Counts for 50% at first, and each foe your Cuts kill brings it closer to 150%. Without a kill it fades back to 50% within 4 seconds. Every 30 foes your Cuts kill heal you for 1 HP for every 20 Cut power.', live: (w, n) => n * (POWER.low + (POWER.high - POWER.low) * (w.whet || 0))},
  {id: 'devour', name: 'Devour power', key: 'devour', base: 10, step: POWER.step, text: 'Counts for 150% for 5 seconds after the sword Devours a hit. Then it fades to 50% over the next 8 seconds. Devour power also sets how long the sword takes to be ready to Devour again: 26 seconds at 10 points, 18 at 26, 9 at 78.', live: (w, n) => n * (POWER.high - (POWER.high - POWER.low) * Math.min(1, Math.max(0, w.t - (w.ateT ?? -99) - POWER.full) / POWER.gone))},
  {id: 'rush', name: 'Rush power', key: 'rush', base: 10, step: POWER.step, text: 'Counts for 150% while you Rush, and only 50% while you don\'t. Every foe you kill while you Rush makes the next Devour ready 0.03 seconds sooner for every 10 Rush power.', live: (w, n) => n * (w.rushing?.() ? POWER.high : POWER.low)},
  {id: 'image', name: 'Afterimage power', key: 'image', base: 10, step: POWER.step, text: 'Counts for 150% for 2 seconds after you Dash. Then it fades to 50% over the next 4 seconds. Every foe your Afterimages kill makes the next Devour ready 0.06 seconds sooner for every 10 Afterimage power. Each time Afterimages run out, 1 more goes with them for every 40 Afterimage power.', live: (w, n) => n * (POWER.high - (POWER.high - POWER.low) * Math.min(1, Math.max(0, w.t - (w.dashT ?? -99) - POWER.hold) / POWER.fade))},
];

// Tuning
export const D = {
  line: .15, lineTwo: .05, lineMore: .1, bossLine: 2, wide: 1.25, reach: 1.2,
  hungry: 36, starve: .5, held: 3, outLen: 330, outW: 150, outMul: .5, outThree: 1.5, outBig: 1.5, outWeak: .6, outAgain: .6,
  rushFor: 4, rushTwo: 2, rushLong: 2, rushMost: 12, walk: 1.25, fast: 1.4, fastAlways: 1.2, rushDmg: 1.2, paws: 1.2, runOver: 2.2,
  answer: 3, answerMul: 2, twin: .5, party: 4, packed: 3, start: 3, scraps: 2, mercy: 1, fur: .5, meal: 8, wolfRange: 460,
  heavy: 1.75, low: 1.4, lowFor: 2, three: 1.2, ronin: 1.4, roninHp: .65, wound: 1.2, heavyBelly: .9, tired: 40, bare: 1.9, foot: 1.6,
  // Dashes and Afterimages.   gap: seconds between two Dashes · leg: how long a Dash takes · run: how long an Afterimage takes to run through · most: how many can run out at one time
  // where, whereGap, others, aloneGap, thing, thingGap, says, saysGap, byGap: the cards that go on an ability he chose (oathties.js)
  // base, grow: what one that an Art sends deals, and how much more with each level · len, wide: how far it runs, and how wide it Cuts
  dashGap: 1, leg: .15, imgRun: .4, imgMost: 12, imgBase: 10, imgGrow: 1.1, imgLen: 190, imgWide: 60, imgTwo: 1.25, imgThree: 2, imgSee: 400,
  behind: 2, soon: 1, wound2: 1.6, lead: 5, them: 3, teeth: 12, teethGive: 3, other: .5, left: .03, leftMost: .6, plate: .08, plateMost: 1.2, sharp: 1.5, sharpGap: 2, turn: 1.57, turnFor: .5,
  breath: 6, breathMost: 8, over: 1.3, last: .3, lastMost: 3, draw: .6, air: .5, know: 10, knowGap: 2, name: .15, nameMost: 2, lands: 2, footHit: 2, footWait: .5, thin: .6, step: 22, pathMore: .4,
  where: 10, whereGap: 2, others: 3, aloneGap: 1, thing: .5, thingGap: 2, says: 5, saysGap: 4, byGap: 3,
};

// Oathless on Normal. The names are explained at STREET in sim/world.js
export const STREET = {weak: .32, slow: .5, worth: 2, form: 2.1, forms: 3, rerolls: 6,
  hps: [[30, 1], [90, 1.25], [150, 1.25], [190, 1.65], [240, 1.7], [280, 3.2], [320, 4.2], [420, 5], [600, 8], [900, 13]], light: [[0, 1], [300, 1.5], [900, 3]], hits: [[150, 1], [190, 1.25], [280, 1.25], [330, 1.1], [360, 1.1], [480, 1.42]]};

const A = (id, name, home, type, shape, o) => ({id, name, home, type, shape, who: 'oathless', makes: [home], uses: [], needs: [], first: true, vs: null, ...o});
export const ABILITIES = [
  // ───────────── CUT
  A('firstcut', 'First Cut', 'cut', 'blade', 'wide arc', {scale: {cut: 1}, text: 'Cuts every foe in an arc toward the nearest foe.',
    base: {cd: 1.25, dmg: 10, r: 128, arc: 2.2, back: 0},
    r2: ['20% further, +30% damage', {r: 1.2, dmg: 1.3}], r4: ['+60% damage', {dmg: 1.6}], r5: ['*Also Cuts behind you*', {back: '+1'}],
    a: {id: 'twostrokes', name: 'Two Strokes', text: '*Cuts a second time* in the same direction for 70% damage.'},
    b: {id: 'straightthrough', scale: {cut: .7, devour: .7}, name: 'Straight Through', text: '*Cuts in a straight line twice as long* instead of an arc. The nearest foe in the line takes double damage.'}}),
  A('flyingcut', 'Flying Cut', 'cut', 'blade', 'a flying slash', {scale: {cut: 1}, text: 'Sends a Cut flying at the nearest foe. *The Cut goes through every foe in its path.*',
    base: {cd: 2.6, dmg: 17, r: 38, n: 1, speed: 400, range: 440},
    r2: ['25% wider, +25% damage', {r: 1.25, dmg: 1.25}], r4: ['+1 slash, +40% damage', {n: '+1', dmg: 1.4}], r5: ['+1 slash', {n: '+1'}],
    a: {id: 'widening', name: 'Widening', text: '*The slash grows as it flies*, up to twice its width.'},
    b: {id: 'bothsides', scale: {cut: .7, rush: .7}, name: 'Both Sides', text: '*Also sends the same slashes behind you.*'}}),
  A('onestroke', 'One Stroke', 'cut', 'blade', 'the highest-HP foe', {scale: {cut: 1}, text: 'Cuts the highest-HP foe in range for heavy damage.',
    base: {cd: 3.4, dmg: 115, range: 330, n: 1, r: 70},
    r2: ['+50% damage', {dmg: 1.5}], r4: ['Twice the damage', {dmg: 2}], r5: ['*Also Cuts the foe with the next highest HP*', {n: '+1'}],
    a: {id: 'andthenext', scale: {rush: 1}, name: 'And the Next', text: '*When One Stroke kills its target, it Cuts another foe at once*, up to 4 more times.'},
    b: {id: 'widestroke', name: 'Wide Stroke', text: '*Also Cuts every foe around the target* for 50% damage.'}}),
  A('thousandcuts', 'Cuts From Nowhere', 'cut', 'trap', 'random foes near you', {scale: {cut: .6, rush: .6}, text: 'Cuts {n} random foes near you.',
    base: {cd: 1.9, dmg: 17, n: 5, r: 250},
    r2: ['+2 foes', {n: '+2'}], r4: ['+3 foes, +60% damage', {n: '+3', dmg: 1.6}], r5: ['+4 foes', {n: '+4'}],
    a: {id: 'everylast', name: 'Every Last One', text: '*When there are fewer foes than Cuts, the Cuts that are left hit the same foes again.*'},
    b: {id: 'openair', name: 'Cross Cut', text: '*Each Cut also hits every foe around its target* for 60% damage.'}}),
  // it answers to feet: nothing but a turn sets it off
  A('secondthought', 'Second Thought', 'cut', 'blade', 'when you turn', {scale: {cut: 1}, text: '*Cuts a long line in front of you each time you turn sharply*, by 90 degrees or more. Ready again after {cd} seconds.',
    base: {cd: 1.3, dmg: 38, len: 270, w: 58, back: 0},
    r2: ['25% longer, +30% damage', {len: 1.25, dmg: 1.3}], r4: ['Twice the damage', {dmg: 2}], r5: ['*Also Cuts a line behind you.* With Pivot, the circle is 20% wider instead', {back: '+1'}],
    a: {id: 'onyourheel', name: 'On Your Heel', text: 'If Second Thought hits 5 or more foes, *it is ready again at once*.'},
    b: {id: 'pivot', scale: {cut: .7, rush: .7}, name: 'Pivot', text: '*Cuts a full circle around you* instead of a line.'}}),
  // ───────────── DEVOUR
  A('openjaws', 'Open Jaws', 'devour', 'cover', 'blocks a hit', {scale: {devour: 1}, text: '*Readies a Devour.* When the sword Devours a hit, the sword also bites every foe around you for {dmg} damage.',
    base: {cd: 12, dmg: 40, r: 140},
    r2: ['+50% damage', {dmg: 1.5}], r4: ['Twice the damage', {dmg: 2}], r5: ['Ready again 2 seconds sooner', {cd: '-2'}],
    a: {id: 'bitetwice', name: 'Bite Twice', text: '*The sword bites a second time* half a second later.'},
    b: {id: 'lickwounds', name: 'Lick Your Wounds', text: '*You heal 6 HP every time the sword Devours a hit.*'}}),
  A('giveitback', 'Give It Back', 'devour', 'blade', 'heavy swing', {scale: {devour: 1}, text: 'A heavy swing that hits every foe in a wide arc. *The swing deals 60% more damage for each hit the sword Devoured since the last swing*, up to 3 hits.',
    base: {cd: 4.2, dmg: 24, r: 158, arc: 3},
    r2: ['20% further, +30% damage', {r: 1.2, dmg: 1.3}], r4: ['Twice the damage', {dmg: 2}], r5: ['*Hits all around you*', {arc: '+4'}],
    a: {id: 'backatyou', name: 'Back at You', text: '*Knocks foes back and stuns them* for 1 second. Doesn\'t stun bosses.'},
    b: {id: 'withinterest', scale: {devour: 1.2}, name: 'With Interest', text: '*Each hit the sword Devoured counts as 2 hits* for Give It Back\'s extra damage, up to 6.'}}),
  A('comecloser', 'Come Closer', 'devour', 'cover', 'pulls foes in', {scale: {devour: 1}, text: '*Pulls every foe near you toward you*, damages each of those foes and readies a Devour. Bosses take the damage but aren\'t pulled.',
    base: {cd: 9, dmg: 24, r: 215},
    r2: ['20% wider, +35% damage', {r: 1.2, dmg: 1.35}], r4: ['Twice the damage', {dmg: 2}], r5: ['Ready again 1.5 seconds sooner', {cd: '-1.5'}],
    a: {id: 'stareddown', name: 'Stared Down', text: '*Foes that Come Closer hits deal half damage to you* for 3 seconds. Doesn\'t work on Goliath.'},
    b: {id: 'springtrap', name: 'Spring Trap', text: '*Half a second later, the sword bites every foe around you* for twice the damage of Come Closer.'}}),
  A('wolftrap', 'Wolf Trap', 'devour', 'trap', 'the biggest crowd', {scale: {devour: 1}, text: 'Opens a pair of jaws in the ground under the biggest crowd for {life} seconds. The jaws bite every foe inside once a second. *Every 10th foe that dies in the jaws readies a Devour.*',
    base: {cd: 6, dmg: 15, r: 100, life: 4, n: 1},
    r2: ['20% wider, +30% damage', {r: 1.2, dmg: 1.3}], r4: ['Twice the damage, 1 second longer', {dmg: 2, life: '+1'}], r5: ['Opens two pairs of jaws', {n: '+1'}],
    a: {id: 'dragdown', name: 'Dragged In', text: '*Each bite pulls foes toward the middle.* Doesn\'t work on bosses.'},
    b: {id: 'clamped', scale: {cut: 1}, name: 'Clamped', text: '*Stuns every foe inside* for 1.5 seconds when the jaws open, bosses for 0.3 seconds.'}}),
  A('cleanplate', 'Clean Plate', 'devour', 'trap', 'nearly dead foes', {scale: {devour: 1}, text: 'Bites the {n} foes near you with the lowest % of their HP left. *The sword eats each of those foes that is below {low}% HP.* Each foe the sword eats makes your next Counter deal 8% more damage, up to 120% more. Bosses can\'t be eaten.',
    base: {cd: 5, dmg: 24, r: 175, n: 6, low: 30},
    r2: ['+3 foes, +30% damage', {n: '+3', dmg: 1.3}], r4: ['Eats foes below 45% HP, twice the damage', {low: '+15', dmg: 2}], r5: ['+4 foes, 30% more range', {n: '+4', r: 1.3}],
    a: {id: 'stillchewing', name: 'Still Chewing', text: '*You heal 1 HP for every 2 foes the sword eats.*'},
    b: {id: 'eatinahurry', name: 'Eat in a Hurry', text: 'If Clean Plate eats 5 or more foes at once, *the next Devour is ready 3 seconds sooner*.'}}),
  // ───────────── RUSH
  A('loosethepack', 'Loose the Pack', 'rush', 'blade', 'homing wolves', {scale: {rush: 1}, text: 'Sends out {n} wolves. Each wolf runs down a foe and bites that foe for {dmg} damage. *While you Rush, you send 2 more wolves.*',
    base: {cd: 3, dmg: 27, n: 3},
    r2: ['+1 wolf', {n: '+1'}], r4: ['+1 wolf, +60% damage', {n: '+1', dmg: 1.6}], r5: ['+2 wolves', {n: '+2'}],
    a: {id: 'tasteofblood', name: 'Taste of Blood', text: '*A wolf that kills its foe runs at another one*, up to 3 more times.'},
    b: {id: 'alpha', scale: {devour: 1}, name: 'Alpha', text: 'Sends half as many wolves. *The wolves are bigger and hit every foe around their target* for triple damage.'}}),
  A('afterimage', 'Muscle Memory', 'rush', 'blade', 'repeats an ability', {scale: {rush: 1}, text: 'Hits every foe near you. *Then you use {n} of your other Attack or Trap abilities again*, chosen at random, for {share}% of the damage. While you Rush, you use 1 more of them again. Repeats don\'t fire a Counter by themselves.',
    base: {cd: 5.5, dmg: 28, r: 135, n: 1, share: 70},
    r2: ['The abilities that go off again deal another 20% of their damage', {share: '+20'}], r4: ['*1 more ability goes off again*', {n: '+1', dmg: 1.5}], r5: ['The abilities that go off again deal another 40% of their damage', {share: '+40'}],
    a: {id: 'beststudent', name: 'Best Side', text: '*Muscle Memory always repeats your highest-ranked other Attack or Trap abilities* instead of random ones.'},
    b: {id: 'threeofyou', name: 'All of It', text: '*2 more abilities go off again*, but every ability that goes off again deals 30% less damage.'}}),
  A('burningsteps', 'Burning Steps', 'rush', 'trap', 'where you walk', {scale: {rush: 1}, text: 'Leaves fires behind you as you walk. Each fire lasts {life} seconds and burns the foes around it. *While you Rush, the fire deals double damage.*',
    base: {cd: .9, dmg: 8, r: 54, life: 4, n: 1},
    r2: ['20% wider, +35% damage', {r: 1.2, dmg: 1.35}], r4: ['Twice the damage', {dmg: 2}], r5: ['*Leaves two fires side by side*', {n: '+1'}],
    a: {id: 'lastflare', name: 'Last Flare', text: '*Each fire also explodes when it goes out*, for 3 times its damage.'},
    b: {id: 'coldflame', scale: {devour: 1}, name: 'Cold Flame', text: '*Each fire slows the foes around it by 35%.* Bosses are slowed by 15%.'}}),
  A('longstride', 'Long Stride', 'rush', 'blade', 'every few steps', {scale: {rush: 1}, text: '*Cuts every foe around you each time you have covered {steps} steps.* Walking, Rushing and Dashes all count.',
    base: {dmg: 17, r: 98, steps: 15},
    r2: ['+35% damage, 15% wider', {dmg: 1.35, r: 1.15}], r4: ['Twice the damage', {dmg: 2}], r5: ['Needs a third fewer steps', {steps: .667}],
    a: {id: 'runningjump', name: 'Running Jump', text: '*Every 4th of these Cuts is twice as wide* and knocks foes back.'},
    b: {id: 'groundcovered', name: 'Ground Covered', text: 'Each Cut of Long Stride makes the next one deal 5% more damage, up to 60% more. *Standing still for 1 second takes all of that bonus away.*'}}),
  // ───────────── AFTERIMAGE
  A('walkpast', 'Walk Past', 'image', 'cover', 'Dash', {scale: {image: .6, cut: .6}, makes: ['image', 'cut', 'rush'], text: 'You Dash the way you are walking when foes are close. *Then you Cut every foe you passed, and an Afterimage runs* through the nearest crowd. You Rush for {rush} seconds.',
    base: {cd: 4.5, dmg: 50, len: 150, w: 84, rush: 1.5, images: 1},
    r2: ['+40% damage, 25% further', {dmg: 1.4, len: 1.25}], r4: ['Twice the damage', {dmg: 2}], r5: ['*2 more Afterimages*, each through a different crowd', {images: '+2'}],
    a: {id: 'heldbreath', name: 'Held Breath', text: '*Stuns every foe you pass* for 1.5 seconds, bosses for 0.4 seconds.'},
    b: {id: 'nofootprints', name: 'No Footprints', text: '*Nothing can hurt you for 1 more second* after the Dash.'}}),
  A('alreadythere', 'Already There', 'image', 'blade', 'runs through crowds', {scale: {image: 1}, text: '*Sends {n} Afterimages*, each through a different crowd near you.',
    base: {cd: 3.5, dmg: 34, n: 2, len: 190, w: 60},
    r2: ['+1 Afterimage', {n: '+1'}], r4: ['Twice the damage', {dmg: 2}], r5: ['+2 Afterimages', {n: '+2'}],
    a: {id: 'andbackagain', name: 'And Back Again', text: '*Each Afterimage also runs back to you*, and Cuts every foe on the way for 70% damage.'},
    b: {id: 'alltogether', name: 'All Together', text: '*All the Afterimages run through the biggest crowd*, from different sides. Foes that 3 or more of them pass take 50% more damage.'}}),
  A('zigzag', 'Zigzag', 'image', 'cover', 'Dash, and turn', {scale: {image: .6, rush: .6}, text: 'When foes are close, you Dash to the left and then to the right of the way you are walking. *At the end of each stretch, an Afterimage runs out* through the nearest crowd.',
    base: {cd: 4.4, dmg: 48, len: 95, w: 64, n: 2},
    r2: ['+35% damage, 20% further', {dmg: 1.35, len: 1.2}], r4: ['Twice the damage', {dmg: 2}], r5: ['*3 stretches* instead of 2', {n: '+1'}],
    a: {id: 'sharpcorner', name: 'Sharp Corners Only', text: '*Stuns every foe near you at the end of each stretch* for 1 second, bosses for 0.2 seconds.'},
    b: {id: 'straightthroughthem', scale: {image: .6, cut: .6}, name: 'Straight Through Them', text: 'All the stretches go straight ahead, and *you also Cut every foe you pass*.'}}),
  A('whereyouwere', 'Where You Were', 'image', 'trap', 'the path you walked', {scale: {image: 1}, text: '*An Afterimage runs the exact path you took during the last {life} seconds* and Cuts every foe on it. Extra Afterimages run the same path for 40% damage.',
    base: {cd: 4, dmg: 60, w: 84, life: 3, back: 0},
    r2: ['The Afterimage runs 1 more second of your path', {life: '+1'}], r4: ['Twice the damage, 40% wider', {dmg: 2, w: 1.4}], r5: ['*A second Afterimage runs the path the other way*', {back: '+1'}],
    a: {id: 'fullcircle', name: 'Full Circle', text: '*If your path crosses itself, every foe inside the loop is Cut too*, for double damage.'},
    b: {id: 'notimetowait', scale: {image: .7, rush: .7}, name: 'No Time to Wait', text: '*While you Rush, Where You Were is ready twice as fast.*'}}),
  A('wrongone', 'Wrong One', 'image', 'cover', 'Dash when you are hit', {scale: {image: .6, devour: .6}, text: '*When a foe hits you, the hit lands on an Afterimage instead.* You take no damage and Dash to the emptiest spot near you, and the Afterimage Cuts every foe around the spot you left. If a Devour is ready, the Devour takes the hit instead.',
    base: {cd: 12, dmg: 115, r: 145},
    r2: ['Ready 2 seconds sooner, +40% damage', {cd: '-2', dmg: 1.4}], r4: ['Twice the damage, 25% wider', {dmg: 2, r: 1.25}], r5: ['Ready 3 seconds sooner', {cd: '-3'}],
    a: {id: 'catchmethen', scale: {image: .6, rush: .6}, name: 'Catch Me Then', text: '*You Rush for 3 seconds* after the Dash.'},
    b: {id: 'lookcloser', name: 'Look Closer', text: '*3 more Afterimages run* through the foes you left behind.'}}),
  A('allatonce', 'All at Once', 'image', 'trap', 'the highest-HP foe', {scale: {image: .7, cut: .5}, text: '{n} Afterimages surround the highest-HP foe near you, and *all the Afterimages run through that foe at the same moment*.',
    base: {cd: 6, dmg: 52, n: 4, len: 180, w: 46},
    r2: ['+1 Afterimage, +25% damage', {n: '+1', dmg: 1.25}], r4: ['Twice the damage', {dmg: 2}], r5: ['+3 Afterimages', {n: '+3'}],
    a: {id: 'nobodymoves', name: 'Nobody Moves', text: '*Stuns that foe* from the moment the Afterimages surround it until they Cut it, bosses for 0.3 seconds.'},
    b: {id: 'andyou', name: 'And You', text: '*You Dash through that foe too*, and Cut every foe you pass for triple damage. This counts as a Dash, but cards that make your Dashes ready sooner don\'t work on All at Once.'}}),
];
const DASHES = ['walkpast', 'zigzag', 'wrongone'], STARTED = ['walkpast', 'zigzag'];          // the Dashes that a build may hold, and those that cards can make ready sooner

// Arts: what Augments are to Talus. link joins two of the powers · deep works on one · own belongs to one ability (of: any of these) and is only offered with it · needs the same for the others · type on a kind of ability, or on how mixed a build is · change bends the whole build, and costs something
const link = (id, name, keys, text, o) => ({id, name, who: 'oathless', kind: 'link', keys, text, ...o});
const deep = (id, name, key, text, o) => ({id, name, who: 'oathless', kind: 'deep', keys: [key], text, ...o});
const kind = (id, name, types, text, o) => ({id, name, who: 'oathless', kind: 'type', keys: [], types, text, ...o});
const own = (id, name, of, keys, text, o) => ({id, name, who: 'oathless', kind: 'own', of, needs: of, keys, text, ...o});
const change = (id, name, keys, text, cost, o) => ({id, name, who: 'oathless', kind: 'change', keys, text, cost, ...o});
// a card that goes on an ability he chooses. sort: may it go on this one? note: what is different there
const tie = (id, name, keys, text, sort, note) => ({id, name, who: 'oathless', kind: 'tie', tie: true, keys, text, sort, note});
const UNCUT = ['openjaws', 'giveitback', 'comecloser', 'wolftrap', 'cleanplate', 'loosethepack', 'afterimage', 'burningsteps'], quick = (w, ab) => ab.id !== 'wrongone' && ab.id !== 'burningsteps';          // the ones whose hits are not Cuts by themselves · the ones a card can make ready
const once = (w, ab) => !ab ? '' : !w.stops(ab) ? `${ab.def.name} never stops, so it goes off one extra time instead.` : ab.id === 'secondthought' ? 'Second Thought goes off right away, without a turn. The Cut from this card doesn\'t fire a Counter by itself.' : ab.id === 'longstride' ? 'Long Stride goes off right away, however many steps you took. The Cut from this card doesn\'t fire a Counter by itself.' : '';
const goesOff = (w, ab) => ab && !w.stops(ab) ? `${ab.def.name} never stops, so every 2 seconds count as one time.` : '';
export const FIGHT = {bareblade: 'shortwork', shortwork: 'bareblade', neverstop: 'keeprunning', keeprunning: 'neverstop'};
export const AUGMENTS = [
  link('answer', 'The Answer', ['devour', 'cut'], 'After the sword Devours a hit, *your next 3 Cut attacks deal double damage*.', {note: w => w.abilities?.some(a => a.id === 'afterimage') ? 'Attacks that Muscle Memory repeats don\'t get this and don\'t use it up.' : ''}),
  link('cutbothways', 'Cut Both Ways', ['devour', 'cut'], '*When the sword Devours a hit, the sword also Cuts every foe around you* for twice First Cut\'s damage.'),
  link('secondhelping', 'Second Helping', ['devour', 'cut'], '*Every Counter fires a second time*, for 60% damage.'),
  link('scraps', 'Scraps', ['cut', 'devour'], 'When a Cut attack kills 3 or more foes, *the next Devour is ready 2 seconds sooner*.'),
  link('headstart', 'Head Start', ['devour', 'rush'], '*You also Rush the moment the sword Devours a hit*, not only when you Counter.'),
  link('thickfur', 'Thick Fur', ['rush', 'devour'], '*You take half damage while you Rush.*'),
  link('theycome', 'They Come Running', ['devour', 'rush'], '*When the sword Devours a hit, 5 wolves run out.* They bite the foes around you.'),
  link('stillhungry', 'Still Hungry', ['rush', 'devour'], '*Kills while you Rush count twice* toward making the next Devour ready sooner.'),
  link('nomercy', 'No Mercy', ['cut', 'rush'], 'When a Cut attack kills 3 or more foes, *you Rush for 1 second longer*. If you weren\'t Rushing, you Rush for 1 second.'),
  link('twinshadow', 'Twin Shadow', ['rush', 'cut'], '*While you Rush, every 2nd Cut attack happens again* in the same place, for 50% damage.'),
  link('huntingparty', 'Hunting Party', ['cut', 'rush'], 'When a Cut kills a foe while you Rush, *a wolf runs out*. At most 4 a second.'),
  link('runningstart', 'Running Start', ['rush', 'cut'], '*Each time you start or lengthen a Rush, your next Cut attack deals triple damage.* The Rush from No Mercy doesn\'t count.'),
  link('leftovers', 'Leftovers', ['cut', 'devour'], 'While a Devour is ready, each foe your Cuts kill makes your next Counter deal 3% more damage, *up to 60% more*.'),
  link('sharpturn', 'Sharp Turn', ['cut', 'rush'], '*After you turn by 90 degrees or more, your next Cut attack reaches 50% further.* At most once every 2 seconds.'),
  link('catchbreath', 'Catch Your Breath', ['rush', 'devour'], '*When a Rush ends, you heal 1 HP for every 6 foes you killed during it*, up to 8 HP.'),
  link('closebehind', 'Close Behind', ['rush', 'image'], '*When you start to Rush, 2 Afterimages run out* through crowds near you. The Rush from No Mercy doesn\'t count.'),
  link('twostepsahead', 'Two Steps Ahead', ['image', 'rush'], 'When an Afterimage kills 3 or more foes, *your Dashes are ready 1 second sooner*. At most once a second.', {needs: STARTED}),
  link('samewound', 'Same Wound', ['cut', 'image'], '*Your own Cuts deal 60% more damage to foes an Afterimage Cut in the last 2 seconds.*', {sends: true}),
  link('followmylead', 'Follow My Lead', ['cut', 'image'], '*Every 5th Cut attack also sends an Afterimage* the same way.'),
  link('feedthemtoo', 'Feed Them Too', ['devour', 'image'], '*When the sword Devours a hit, 3 Afterimages run out* through crowds near you.'),
  link('borrowedteeth', 'Borrowed Teeth', ['image', 'devour'], '*Every 12th foe your Afterimages kill* makes the next Devour ready 3 seconds sooner.', {sends: true}),
  link('everyoneanswers', 'Everyone Answers', ['devour', 'image'], 'When you fire a Counter, *an Afterimage fires another Counter the opposite way*, for 50% damage.'),

  deep('shortwork', 'Short Work', 'cut', 'Cuts kill foes left below {line}% HP.', {sure: true}),
  deep('heavyhand', 'Heavy Hand', 'cut', 'A Cut attack that hits only 1 or 2 foes deals 75% more damage. Doesn\'t work with Flying Cut, Cuts From Nowhere, Counters or the Cuts of Afterimages. Each target of One Stroke counts as 1 foe.'),
  deep('longreach', 'Long Reach', 'cut', 'Your Cuts have 20% more range.', {sure: true}),
  deep('twomouths', 'Two Mouths', 'devour', '*The sword can hold 1 more Devour ready.*', {sure: true}),
  deep('goodmeal', 'Good Meal', 'devour', 'You *heal 8 HP* each time the sword Devours a hit.'),
  deep('bigbite', 'Big Bite', 'devour', 'Your Counters deal 50% more damage and are 30% wider.', {sure: true}),
  deep('keeprunning', 'Keep Running', 'rush', 'The Rush from a Counter or from Head Start lasts 2 seconds longer.', {sure: true}),
  deep('heavypaws', 'Heavy Paws', 'rush', 'You deal 20% more damage while you Rush.', {sure: true}),
  deep('runover', 'Run Them Over', 'rush', '*While you Rush, you hurt every foe you touch* and knock that foe back.'),

  deep('onemoreofyou', 'One More of You', 'image', '*Each time Afterimages run out, 1 more Afterimage goes with them.* When Muscle Memory or a card makes an ability go off again, the Afterimages that ability sends don\'t get 1 more.', {sends: true, sure: true, note: w => w.abilities?.some(a => a.id === 'zigzag') ? 'The Afterimages that Zigzag sends get only 1 more for the whole use, not 1 for each stretch.' : ''}),
  deep('overstep', 'Overstep', 'image', 'Your Dashes go 30% further, and *foes you Dash through are knocked aside*.', {needs: DASHES, sure: true}),

  // for one ability: more makes it happen more often · sets, it sets something else off · by, something else sets it off · joins ties it to the rest of the loop
  own('neverlaststep', 'Never the Last Step', STARTED, ['image'], '*Every foe a Dash or its Afterimages kill makes your Dashes ready 0.3 seconds sooner*, up to 3 seconds for each Dash.', {role: 'more'}),
  own('drawonthemove', 'Draw on the Move', DASHES, ['image', 'cut'], '*When you Dash, your highest-ranked Attack ability goes off where the Dash ends*, for 60% damage. Muscle Memory is never the ability that goes off. This extra use doesn\'t set off other cards.', {role: 'sets', types: ['blade']}),
  own('eatenontheway', 'Eaten on the Way', DASHES, ['image', 'devour'], '*If a foe touches you during a Dash, the sword Devours that hit*, even if no Devour is ready. At most once for each Dash.', {role: 'joins'}),
  own('answerwithyourfeet', 'Answer With Your Feet', STARTED, ['devour', 'image'], '*When you fire a Counter, your Dashes are ready at once.*', {role: 'by'}),
  own('nothingbutair', 'Nothing but Air', ['flyingcut'], ['cut'], '*Every 2nd First Cut also sends out a Flying Cut* for half damage. This extra Flying Cut doesn\'t set off other cards.', {role: 'by'}),
  own('theyknowtheway', 'They Know the Way', ['loosethepack'], ['rush'], '*Every 10th foe your wolves kill sends out the whole pack again.* At most once every 2 seconds.', {role: 'more'}),
  own('nameyourtarget', 'Name Your Target', ['onestroke'], ['cut'], 'One Stroke picks its next target in advance. *Every hit that foe takes from your other attacks makes One Stroke ready 0.15 seconds sooner*, up to 2 seconds each time.', {role: 'more'}),
  own('whereitlands', 'Where It Lands', ['wolftrap'], ['devour', 'cut'], '*A pair of jaws also opens where your Counter hits the most foes.* Those jaws stay for 2 seconds.', {role: 'by'}),

  // for whichever ability he likes (sim/ties.js; what they do: sim/oathties.js). They change when it goes off, or what it sets off
  tie('morewhere', 'More Where That Came From', ['cut'], 'Every 10th foe that {x} kills *makes {x} ready again at once*. At most once every 2 seconds.', quick, once),
  tie('speaksecond', 'Speak Second', ['devour'], '*{x} is ready at once each time you fire a Counter.*', quick, once),
  tie('passingby', 'Just Passing By', ['image'], '*{x} is ready at once each time you Dash.* At most once every 3 seconds.', (w, ab) => quick(w, ab) && !STARTED.includes(ab.id) && w.holdsAny(DASHES), once),
  tie('onething', 'One Thing Leads to Another', [], 'Each time {x} goes off, *your highest-ranked other Attack ability goes off too*, for 50% damage. Muscle Memory is never the ability that goes off. At most once every 2 seconds. This extra use doesn\'t set off other cards.', (w, ab) => !!w.bestBlade(ab), goesOff),
  tie('neveralone', 'Never Alone', ['image'], '*Each time {x} goes off, an Afterimage also runs* through the biggest crowd near you. At most once a second.', () => true, goesOff),
  tie('swordsays', 'The Sword Has the Last Word', ['devour'], '*Every 5th time {x} goes off, you fire a Counter*, even if the sword Devoured nothing. At most once every 4 seconds.', () => true, goesOff),
  tie('calltheothers', 'Call the Others', ['rush'], '*Each foe {x} kills sends out a wolf.* At most 3 a second. Kills by these wolves don\'t count.', () => true),
  tie('everyblade', 'Everything Is a Blade', ['cut'], '*Every hit from {x} counts as a Cut*, so {x} kills any foe it leaves below {line}% HP. Hits from {x} still don\'t fire Counters.', (w, ab) => UNCUT.includes(ab.id), w => w.aug.bareblade ? 'With Bare Blade, these hits don\'t kill foes that way.' : ''),

  kind('lowstance', 'Low Stance', ['trap', 'blade'], 'After you use a Trap ability, your Attack abilities deal 40% more damage for 2 seconds.'),
  kind('threeschools', 'Three Schools', ['blade', 'trap', 'cover'], 'You deal 20% more damage while you have an Attack, a Trap and a Defense ability.', {sure: true}),
  kind('firstfoot', 'First Foot Forward', [], 'First Cut deals 60% more damage and has 20% more range.', {sure: true}),

  change('bareblade', 'Bare Blade', ['cut'], 'Your Cuts deal 90% more damage.', 'Cuts no longer kill foes left below {line}% HP.', {sure: true}),
  change('starving', 'Starving', ['devour'], '*The sword is ready to Devour again in half the time.*', 'Your Counters deal 40% less damage.', {sure: true}),
  change('neverstop', 'Never Stop', ['rush'], '*You always Rush.*', 'Rush makes your cooldowns run 20% faster instead of 40%.', {sure: true}),
  change('noscabbard', 'No Scabbard', ['cut'], '+45 Cut power.', 'Foes deal 20% more damage to you.', {sure: true, attr: {cut: 45}}),
  change('fullbelly', 'Full Belly', ['devour'], '+45 Devour power.', 'You walk 10% slower.', {sure: true, attr: {devour: 45}}),
  change('norest', 'No Rest', ['rush'], '+45 Rush power.', 'You have 40 less max HP.', {sure: true, attr: {rush: 45}}),
  change('thinair', 'Thin Air', ['image'], '+45 Afterimage power.', 'You heal 40% less from everything.', {sure: true, attr: {image: 45}, sends: true}),
  change('allfootwork', 'All Footwork', ['image'], '*Your Dashes are ready in half the time and deal double damage.*', 'First Cut no longer goes off by itself, only when a Dash ends.', {needs: STARTED}),
  change('ronin', 'Ronin', [], 'You deal 40% more damage.', 'You have 35% less max HP.', {sure: true}),
];
// One fixed rarity for each Art: 0 Common, 1 Uncommon, 2 Rare, 3 Legendary. No link Art is Legendary, because an ability needs its own to be Unleashed
const RARE = ['answer scraps nomercy headstart heavyhand longreach goodmeal lowstance firstfoot leftovers sharpturn twostepsahead borrowedteeth overstep', 'cutbothways theycome runningstart huntingparty stillhungry shortwork bigbite keeprunning heavypaws threeschools catchbreath closebehind samewound feedthemtoo neverlaststep answerwithyourfeet theyknowtheway nameyourtarget whereitlands morewhere onething neveralone calltheothers everyblade',
  'secondhelping twinshadow thickfur twomouths runover bareblade starving noscabbard fullbelly norest followmylead everyoneanswers onemoreofyou drawonthemove eatenontheway nothingbutair thinair speaksecond passingby swordsays', 'neverstop ronin allfootwork'];
RARE.forEach((l, tier) => { for (const id of l.split(' ')) AUGMENTS.find(a => a.id === id).tier = tier; });

// What each ability turns into. First Cut takes any link with Cut in it
// An Unleashed form also grows from the other power in the link that did it
export const ULT = {
  firstcut: {link: 'answer', any: 'cut', name: 'The Last Cut', text: 'Cuts 35% more often and 40% further, in front of you and behind you', by: {devour: 'and every 6th First Cut readies a Devour', rush: 'and Cuts twice each time while you Rush', image: 'and every 3rd First Cut sends out an Afterimage'}, other: 'and the other keyword in the link adds to it: with Devour, every 6th First Cut readies a Devour; with Rush, First Cut Cuts twice each time while you Rush; with Afterimage, every 3rd First Cut sends out an Afterimage', set: {cd: .74, r: 1.4}},
  flyingcut: {link: 'twinshadow', name: 'Horizon', text: '*Sends 8 slashes in every direction* that fly 30% further.', set: {range: 1.3, r: 1.15, dmg: 1.2}},
  onestroke: {link: 'runningstart', name: 'The Duel', text: '*Cuts the 6 highest-HP foes in range*, one after another, with 40% more reach.', set: {n: '+4', range: 1.4, dmg: 1.2}},
  thousandcuts: {link: 'huntingparty', name: 'Cut to Ribbons', text: '*Never stops.* Cuts 16 random foes near you every second.', set: {dmg: 1.2, r: 1.2}},
  openjaws: {link: 'headstart', name: 'Bottomless', text: '*The sword can hold 2 more Devours ready*, and Open Jaws readies 2 at a time. The bite deals 50% more damage and is 40% wider.', set: {dmg: 1.5, r: 1.4}},
  giveitback: {link: 'secondhelping', name: 'Paid in Full', text: 'Swings twice. *Every swing deals damage as if the sword had just Devoured 3 hits.*', set: {r: 1.25, dmg: 1.2}},
  comecloser: {link: 'cutbothways', name: 'No Way Past', text: '*Pulls in every foe on screen* except bosses, then bites every foe around you 3 times.', set: {r: 1.3, dmg: .5}},
  wolftrap: {link: 'scraps', name: 'The Ground Is Hungry', text: '*The jaws never close, and they crawl to the biggest crowd near you.* The jaws also bite twice as often and are 40% wider.', set: {r: 1.4, dmg: 1.3}},
  walkpast: {link: 'followmylead', name: 'Gone Already', text: '*4 more Afterimages run out each time*, each through a different crowd. You Dash 30% further.', set: {len: 1.3, w: 1.3, dmg: 1.4, images: '+4'}},
  alreadythere: {link: 'closebehind', name: 'A Street Full of You', text: '*Every Afterimage that kills a foe sends out 1 more*, up to 10 each time you use Already There.', set: {dmg: 1.7}},
  zigzag: {link: 'twostepsahead', name: 'Can\'t Be Drawn', text: '*6 stretches in a row*, and nothing can hurt you until 1 second after the last one.', set: {n: '+3', dmg: 1.2}},
  whereyouwere: {link: 'samewound', name: 'Every Step You Took', text: '*The Afterimage runs your path of the last 8 seconds*, and Where You Were is ready again in less than half the time.', set: {life: '+4', cd: .42}},
  wrongone: {link: 'feedthemtoo', name: 'Which One Is It', text: '*Wrong One can be ready for 2 hits at a time.* Each hit it takes also makes all your other Dashes ready at once.', set: {dmg: 1.6, r: 1.25}},
  allatonce: {link: 'everyoneanswers', name: 'The Whole School', text: '*The Afterimages then go on to the foe with the next highest HP*, for 4 foes in a row.', set: {dmg: 1.1}},
  secondthought: {link: 'sharpturn', name: 'Never Turn Your Back', text: '*Cuts 5 lines in a fan, each more than twice as long.*', set: {len: 2.2}},
  cleanplate: {link: 'leftovers', name: 'Bottomless Stomach', text: '*A Counter no longer uses up all of Clean Plate\'s extra damage*, only a quarter of it. Clean Plate also bites 6 more foes at a time.', set: {n: '+6', dmg: 1.3, r: 1.2}},
  longstride: {link: 'catchbreath', name: 'Ten Thousand Steps', text: '*Needs half as many steps*, and each time it also Cuts every foe around the spot of the Cut before.', set: {steps: .5}},
  loosethepack: {link: 'theycome', name: 'The Whole Pack', text: '*A wolf runs out every 0.15 seconds without stopping.*', set: {dmg: 1.3}},
  afterimage: {link: 'thickfur', name: 'Second Nature', text: '*All your other Attack and Trap abilities go off again* each time.', set: {n: '+6', dmg: 1.5}},
  burningsteps: {link: 'stillhungry', name: 'Scorched Earth', text: 'The fires are 40% wider, *last 3 seconds longer* and always deal double damage.', set: {r: 1.4, dmg: 1.2, life: '+3'}},
};
for (const u of Object.values(ULT)) u.scale ||= k => ({[k]: .5});
