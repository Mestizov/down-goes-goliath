import {ABILITIES, FIRST} from './abilities.js';
import {AUGMENTS, TALUS_LEVELS, BODY} from './augments.js';
import {STREET as NIGHT_STREET, ATTRS as NIGHT_ATTRS} from './nightveil.js';
import {attrStats} from './attrs.js';
import {STREET as OATH_STREET, HARD as OATH_HARD} from './oathless.js';
import {ULT} from './unleashed.js';
import {KW} from './keywords.js';
import {DEAL, NIGHT_DEAL, KNACKS, NIGHT_KNACKS, OATH_KNACKS} from './knacks.js';
// Who there is to play. Ids (of abilities, boons and keywords) are never shared between two characters, so the tables in this folder
// hold everybody's, and this says whose is whose.
//   keywords   how many different ones a run may hold      opening   how many abilities before the rest of the deck opens up
//   statsFrom  how many abilities before a level-up offers stats
//   screens    the levels that bring a card screen (none given: all of them). On Normal every other level is a quiet one: no screen
//              (world.js, STREET, says what makes up for it). Hard has a screen on every level
//   deal       the rarities and the kinds of card a level-up deals, on Normal (knacks.js)      knacks   the ones this character can get
//   street     the same for this fighter: how weak low ranks are, how tough foes get, how many forms (Talus's is in world.js)
//   hard       on Hard: the same rules as on Normal, with foes this much tougher (none given: other rules, and foes tougher still)      innate   all the keywords are there from the start
//   attrs      the powers his abilities grow from (attrs.js)      firstLess   how much less often the ability he starts with comes up for a rank, on Normal, so it is not the heart of every build
//   levels     the levels that bring an Augment             words     how the screens talk about this character
const own = who => {
  const abilities = ABILITIES.filter(a => (a.who || 'talus') === who), keys = Object.keys(KW).filter(k => (KW[k].who || 'talus') === who);
  return {abilities, keys, augments: AUGMENTS.filter(a => (a.who || 'talus') === who), forms: abilities.map(a => a.id).filter(id => ULT[id])};
};
export const HEROES = {
  talus: {id: 'talus', name: 'Talus', ...own('talus'), first: FIRST, keywords: 3, opening: 3, statsFrom: 0, levels: TALUS_LEVELS, screens: n => n <= 7 || n % 4 === 0 || TALUS_LEVELS.includes(n), body: BODY, deal: DEAL, knacks: KNACKS, boon: 'Augment', boons: 'Augments', words: {
    line: 'Fifteen minutes, thirty waves, one very angry man. You walk, he does the hitting. Pick five abilities to go with his fists, make their keywords set each other off, then Unleash them.',
    can: 'What he can do', loose: 'Let him loose', won: 'Goliath is rubble', wonHard: 'Goliath is rubble, the hard way', lost: 'Put down',
    keys: 'Every attack has tags, and an Augment works on everything that has its tag. Six of the tags are keywords. You get up to three of those in a run: Crack, which he starts with, and two you pick. An Augment can bring one more.',
    forms: 'Not every ability can get there with the three keywords you have, so pick the ones that can.', links: 'Links between two keywords'}},
  nightveil: {id: 'nightveil', name: 'Nightveil', ...own('nightveil'), first: 'razorknife', keywords: 3, attrs: NIGHT_ATTRS, firstLess: .5, opening: 3, statsFrom: 0, levels: TALUS_LEVELS, screens: n => n <= 7 || n % 4 === 0 || TALUS_LEVELS.includes(n), street: NIGHT_STREET, deal: NIGHT_DEAL, knacks: NIGHT_KNACKS, boon: 'Boon', boons: 'Boons',
    body: [...attrStats(NIGHT_ATTRS), ...BODY.filter(b => b.id !== 'might').map(b => ({...b, name: {reach: 'Longer Reach', tempo: 'Quicker Hands', health: 'Hard to Kill', armor: 'Armor Shell', speed: 'Lighter Feet', magnet: 'Long Cloak', mend: 'Second Wind'}[b.id]}))], words: {
    line: 'Nothing here is a fair fight. You walk; the Knives, the Shadows, the Marks and the dark do the rest. Pick five abilities to go with the Razor Knife, let their keywords set each other off, then Unleash them.',
    can: 'What Nightveil can do', loose: 'Into the dark', won: 'Goliath never saw it coming', wonHard: 'Goliath never saw it coming, the hard way', lost: 'Found in the light',
    keys: 'Knives, Slashes and Shadows deal damage. A Veil hides you, so your next hits deal double damage. Marks store part of that damage, and Detonations deal it again. You get 3 of the 5 in a run, and Detonate comes with Mark: Knife, which every run starts with, and 2 you pick. An ability from outside your build can bring one more. Each has a power, and your abilities grow from the powers on their cards. For the bonuses below, an ability only counts for the first keyword on its card.',
    forms: 'The Boon you need may use a keyword you don\'t have yet, so pick an ability that brings it.', links: 'Links between two keywords'}},
  oathless: {id: 'oathless', name: 'Oathless', ...own('oathless'), first: 'firstcut', keywords: 3, opening: 3, statsFrom: 0, levels: TALUS_LEVELS, screens: n => n <= 7 || n % 4 === 0 || TALUS_LEVELS.includes(n), street: OATH_STREET, hard: OATH_HARD, innate: true, deal: DEAL, knacks: OATH_KNACKS, boon: 'Art', boons: 'Arts',
    body: BODY.map(b => ({...b, name: {might: 'Sharper Edge', reach: 'Longer Blade', tempo: 'Faster Draw', health: 'Harder to Kill', armor: 'Lacquered Plate', speed: 'Lighter Sandals', magnet: 'Wide Sleeves', mend: 'Slow Breath'}[b.id]})), words: {
    first: 'Your sword eats the next hit on you. Your next Cut fires a Counter, a huge slash, and then you Rush.',
    line: 'One sword, always hungry. It eats the next hit on you, and your next Cut answers with a huge Counter. Pick five abilities to go with First Cut, then Unleash them.',
    can: 'What Oathless can do', loose: 'Let it eat', won: 'Goliath, eaten', wonHard: 'Goliath, eaten the hard way', lost: 'Still hungry',
    keys: 'One sword with three powers, and you have all of them from the start. They feed each other. The sword Devours a hit. Your next Cut attack fires a Counter, a huge slash. That makes you Rush, and every foe you kill while you Rush makes the sword ready to Devour again sooner. For the bonuses below, an ability only counts for the first keyword on its card.',
    forms: 'Each of those links two of the three powers.', links: 'Links between two powers'}},
};
export const HERO_IDS = Object.keys(HEROES);
