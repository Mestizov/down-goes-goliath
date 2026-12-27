import {ABILITIES, FIRST} from './abilities.js';
import {AUGMENTS, TALUS_LEVELS, BODY} from './augments.js';
import {STREET as NIGHT_STREET, ATTRS as NIGHT_ATTRS} from './nightveil.js';
import {STREET as OATH_STREET, ATTRS as OATH_ATTRS} from './oathless.js';
import {ULT} from './unleashed.js';
import {ATTRS} from './ways.js';
import {attrStats} from './attrs.js';
import {KW} from './keywords.js';
import {OATH_DEAL, TALUS_DEAL, HARD_DEAL, NIGHT_DEAL, KNACKS, NIGHT_KNACKS, OATH_KNACKS} from './knacks.js';
// Who there is to play. Ids (of abilities, boons and keywords) are never shared between two characters, so the tables in this folder
// hold everybody's, and this says whose is whose.
//   keywords   how many different ones a run may hold      opening   how many abilities before the rest of the deck opens up
//   statsFrom  how many abilities before a level-up offers stats
//   screens    the levels that bring a card screen (none given: all of them). Every other level is a quiet one: no screen
//              (world.js, STREET, says what makes up for it)
//   deal       the rarities and the kinds of card a level-up deals (knacks.js)      knacks   the ones this character can get
//   street     the same for this fighter: how weak low ranks are, how tough foes get, how many forms (Talus's is in world.js)
//   hard       what makes the street harder on Hard (HARD)      innate   all the keywords are there from the start
//   attrs      the powers his abilities grow from (attrs.js)      firstLess   how much less often the ability he starts with comes up for a rank, on Normal, so it is not the heart of every build
//   focus      his cards keep to a few keywords: one he has picked before comes up more often, one that spreads him over too many is not offered, and a Boon that fits only his first ability is not pushed
//   deck       the share of the cards that can turn up in one run: another part of them each time (nightpool.js, dealDeck)
//   funnel     how much more often a card about one ability comes up while he has it (own), and again once he holds another about the same one (more)
//   levels     the levels that bring an Augment             words     how the screens talk about this character
const own = who => {
  const abilities = ABILITIES.filter(a => (a.who || 'talus') === who), keys = Object.keys(KW).filter(k => (KW[k].who || 'talus') === who);
  return {abilities, keys, augments: AUGMENTS.filter(a => (a.who || 'talus') === who), forms: abilities.map(a => a.id).filter(id => ULT[id])};
};
// On Hard: how many times the health foes have (hp) and how many times as hard they hit (hit), what changes in their `street`, and what changes in the cards (deal). Everything else is as on Normal, and Goliath's share is in world.js (GIANT)
export const HARD = {
  talus: {hp: 1.25, hit: 1.15, deal: HARD_DEAL},
  nightveil: {hp: 1.3, hit: 1.34},
  oathless: {hp: 1.3, hit: 1.3},
};
// The second half of a run, the same for all of them, so that cards keep coming and keep changing the build
//   flat, gap    after level `flat` levels stop getting dearer, and every one brings a card, at most one every `gap` seconds (one lucky pickup can be worth ten levels)
//   every        every how manieth of those is a screen of Augments, Boons or Arts
//   at           once this many abilities are at rank 5, a new ability comes at rank `start` or more, and the other screens hold Augments, Boons and Arts too (art) and fewer cards that only add to what he has. kinds: how often each comes up from then on, where it differs from his own `deal`
export const LATE = {flat: 30, gap: 20, every: 2, at: 2, start: 3, kinds: {fresh: 4.5, art: 2.5, stat: 1, far: 2.8}};
export const HEROES = {
  talus: {id: 'talus', name: 'Talus', ...own('talus'), first: FIRST, keywords: 3, opening: 3, statsFrom: 0, levels: TALUS_LEVELS, screens: n => n <= 7 || n % 4 === 0 || TALUS_LEVELS.includes(n), body: [...attrStats(ATTRS).map((b, i) => ({...b, name: ATTRS[i].card})), ...BODY.filter(b => b.id !== 'might')], attrs: ATTRS, hard: HARD.talus, deal: TALUS_DEAL, knacks: KNACKS, boon: 'Augment', boons: 'Augments', words: {
    line: 'Fifteen minutes, thirty waves, one very angry man. You walk, he does the hitting. Pick five abilities to go with his fists, make their keywords set each other off, then Unleash them.',
    can: 'What he can do', loose: 'Let him loose', won: 'Goliath is rubble', wonHard: 'Goliath is rubble, the hard way', lost: 'Put down',
    keys: 'Every attack has tags, and an Augment works on everything that has its tag. Six of the tags are keywords. You get up to three of those in a run: Crack, which he starts with, and two you pick. An Augment can bring one more.',
    forms: 'Not every ability can get there with the three keywords you have, so pick the ones that can.', links: 'Links between two keywords'}},
  nightveil: {id: 'nightveil', name: 'Nightveil', ...own('nightveil'), first: 'razorknife', keywords: 3, attrs: NIGHT_ATTRS, firstLess: .5, focus: true, deck: .6, opening: 3, statsFrom: 0, levels: TALUS_LEVELS, screens: n => n <= 7 || n % 4 === 0 || TALUS_LEVELS.includes(n), street: NIGHT_STREET, hard: HARD.nightveil, deal: NIGHT_DEAL, knacks: NIGHT_KNACKS, boon: 'Boon', boons: 'Boons',
    body: [...attrStats(NIGHT_ATTRS), ...BODY.filter(b => b.id !== 'might').map(b => ({...b, name: {reach: 'Longer Reach', tempo: 'Quicker Hands', health: 'Hard to Kill', armor: 'Armor Shell', speed: 'Lighter Feet', magnet: 'Long Cloak', mend: 'Second Wind'}[b.id]}))], words: {
    line: 'Nothing here is a fair fight. You walk; the Knives, the Shadows, the Marks and the dark do the rest. Pick five abilities to go with the Razor Knife, let their keywords set each other off, then Unleash them.',
    can: 'What Nightveil can do', loose: 'Into the dark', won: 'Goliath never saw it coming', wonHard: 'Goliath never saw it coming, the hard way', lost: 'Found in the light',
    keys: 'Knives, Slashes and Shadows deal damage. A Veil hides you, so your next hits deal double damage. Marks store part of that damage, and Detonations deal it again. You get 3 of the 5 in a run, and Detonate comes with Mark: Knife, which every run starts with, and 2 you pick. An ability from outside your build can bring one more. Each has a power, and your abilities grow from the powers on their cards. For the bonuses below, an ability only counts for the first keyword on its card.',
    forms: 'The Boon you need may use a keyword you don\'t have yet, so pick an ability that brings it.', links: 'Links between two keywords'}},
  oathless: {id: 'oathless', name: 'Oathless', ...own('oathless'), first: 'firstcut', keywords: 4, attrs: OATH_ATTRS, firstLess: .5, focus: true, opening: 3, statsFrom: 0, levels: TALUS_LEVELS, screens: n => n <= 7 || n % 4 === 0 || TALUS_LEVELS.includes(n), street: OATH_STREET, hard: HARD.oathless, innate: true, funnel: {own: 1.6, more: 2}, deal: OATH_DEAL, knacks: OATH_KNACKS, boon: 'Art', boons: 'Arts',
    body: [...attrStats(OATH_ATTRS), ...BODY.filter(b => b.id !== 'might').map(b => ({...b, name: {reach: 'Longer Blade', tempo: 'Faster Draw', health: 'Harder to Kill', armor: 'Lacquered Plate', speed: 'Lighter Sandals', magnet: 'Wide Sleeves', mend: 'Slow Breath'}[b.id]}))], words: {
    first: 'Your sword eats the next hit on you. Your next Cut fires a Counter, a huge slash, and then you Rush.',
    line: 'One sword, always hungry. It eats the next hit on you, and your next Cut answers with a huge Counter. Pick five abilities to go with First Cut, then Unleash them.',
    can: 'What Oathless can do', loose: 'Let it eat', won: 'Goliath, eaten', wonHard: 'Goliath, eaten the hard way', lost: 'Still hungry',
    keys: 'You have four powers from the start, and they feed each other. The sword Devours a hit. Your next Cut attack fires a Counter, a huge slash. That makes you Rush, and every foe you kill while you Rush makes the sword ready to Devour again sooner. Afterimages are copies of you that run through crowds and Cut them, and they hit hardest just after you Dash. For the bonuses below, an ability only counts for the first keyword on its card.',
    forms: 'Each of those links two of the four powers.', links: 'Links between two powers'}},
};
export const HERO_IDS = Object.keys(HEROES);
