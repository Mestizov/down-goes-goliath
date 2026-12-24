import {ABILITIES, FIRST} from './abilities.js';
import {AUGMENTS, AUGMENT_LEVELS, TEMPER_LEVEL, BODY} from './augments.js';
import {ULT} from './unleashed.js';
import {KW} from './keywords.js';
import {RUE} from './rue.js';
// Who there is to play. Ids (of abilities, boons and keywords) are never shared between two characters, so the tables in this folder
// hold everybody's, and this says whose is whose.
//   keywords   how many different ones a run may hold      opening   how many abilities before the rest of the deck opens up
//   temper     the level of the one Temper, or null        words     how the screens talk about this character
const own = who => {
  const abilities = ABILITIES.filter(a => (a.who || 'talus') === who), keys = Object.keys(KW).filter(k => (KW[k].who || 'talus') === who);
  return {abilities, keys, augments: AUGMENTS.filter(a => (a.who || 'talus') === who), forms: abilities.map(a => a.id).filter(id => ULT[id])};
};
export const HEROES = {
  talus: {id: 'talus', name: 'Talus', ...own('talus'), first: FIRST, keywords: 3, opening: 3, levels: AUGMENT_LEVELS, temper: TEMPER_LEVEL, body: BODY, boon: 'Augment', boons: 'Augments', words: {
    line: 'Fifteen minutes, thirty waves, one very angry man. You walk, he does the hitting. Pick five abilities to go with his fists, make their keywords set each other off, then Unleash them.',
    can: 'What he can do', loose: 'Let him loose', won: 'Goliath is rubble', wonHard: 'Goliath is rubble, the hard way', lost: 'Put down',
    keys: 'Every ability puts keywords on foes or spends them. You get up to three in a run: Crack, which he starts with, and two you pick. A build is those three feeding each other.',
    forms: 'With your three keywords, six or seven abilities can get there, so pick the ones that can.', links: 'Links, one for every pair of keywords'}},
  nightveil: {id: 'nightveil', name: 'Nightveil', ...own('nightveil'), first: 'razorknife', keywords: 5, opening: 3, levels: AUGMENT_LEVELS, temper: null, boon: 'Boon', boons: 'Boons',
    body: BODY.map(b => ({...b, name: {might: 'Keener Edge', reach: 'Longer Reach', tempo: 'Quicker Hands', health: 'Hard to Kill', armor: 'Armor Shell', speed: 'Lighter Feet', magnet: 'Long Cloak', mend: 'Second Wind'}[b.id]})), words: {
    line: 'Nothing here is a fair fight. You walk; the Knives, the Shadows and the Marks do the rest. Pick five abilities to go with the Razor Knife, let their keywords set each other off, then Unleash them.',
    can: 'What Nightveil can do', loose: 'Into the dark', won: 'Goliath never saw it coming', wonHard: 'Goliath never saw it coming, the hard way', lost: 'Found in the light',
    keys: 'Knives, cuts and Shadows hurt a little and leave something behind. Marks remember it and Detonations collect it. Every run starts with Knife, and the abilities you pick open the rest. Knife and Slash need a Shadow or a Mark between them: no Boon joins just those two. For the bonuses below, an ability counts only for the first sign on its card.',
    forms: 'The Boon you need may want a keyword you do not have yet, so pick an ability that brings it.', links: 'Links between two keywords'}},
  rue: RUE,          // plays by rules of her own: data/rue.js and sim/rue.js
};
export const HERO_IDS = Object.keys(HEROES);
