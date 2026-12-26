// What tools/playtest.mjs holds the game to. who: expert (good cards, quick feet), careful (good cards, ordinary feet: nearest to a good player's real runs), average (half good cards), stubborn (careful, but keeps to five abilities he wrote down before the run) or blind (takes any).
// what: a name from MEASURES. min and max: the range it should land in, in percent or in seconds. over: how far he should be ahead of that player.
// Hard, 26 December 2026: good play wins about 70% of the time, adapting to the cards wins the most, and random picks at most 20%. Fresh runs with HARD (src/data/heroes.js), careful, stubborn, average, blind: Talus 28, 23, 17 and 11 of 40;
// Nightveil 28, 21, 12 and 3 of 40; Oathless 24, 20, 20 and 16 of 40, so there random picks still win too much, and tougher foes do not change that. 40 runs can be off by 15 points either way, so quote only runs that nothing was tuned on (--seeds).
export const GOALS = [
  {hard: true, who: 'careful', what: 'wins', min: 55, max: 75},
  {hard: true, who: 'careful', over: 'stubborn', what: 'wins', min: 15},
  {hard: true, who: 'blind', what: 'wins', max: 20},
];
