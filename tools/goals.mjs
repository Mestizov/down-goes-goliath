// What tools/playtest.mjs holds the game to. who: careful (weighs every card), stubborn (the same, but keeps to five abilities he wrote down before the run), planner (builds toward Unleashed forms) or blind (takes any).
// what: a name from MEASURES. min and max: the range it should land in, in percent or in seconds. over: how far he should be ahead of that player.
// Hard, 26 December 2026: adapting to the cards should win the most, good play about 70% of the time, and random picks at most 20%. On fresh runs: careful 78 of 100, stubborn 58 of 100, blind 13 of 60. Before TALUS_DEAL (src/data/knacks.js)
// careful and stubborn won equally often. 100 runs can be off by 10 points either way, and the difference between two players by 13, so quote only runs that nothing was tuned on (--seeds).
export const GOALS = [
  {hard: true, who: 'careful', what: 'wins', min: 60},
  {hard: true, who: 'careful', over: 'stubborn', what: 'wins', min: 15},
  {hard: true, who: 'blind', what: 'wins', max: 20},
];
