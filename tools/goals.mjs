// What tools/playtest.mjs holds the game to. who: careful (weighs every card), planner (builds toward Unleashed forms) or blind (takes any). what: a name from MEASURES. min and max: the range it should land in, in percent or in seconds.
// Hard, 26 December 2026: good picks should matter, and it should be harder than Normal. With Hard's old rules careful was not measured, planner won 98% and blind 73%. With Normal's rules and HARD
// (src/sim/world.js), 80 runs each: careful 60%, planner 35%, blind 18%. 80 runs can be off by 11 points either way, so the bar for careful sits under the 60% that is wanted.
export const GOALS = [
  {hard: true, who: 'careful', what: 'wins', min: 50},
  {hard: true, who: 'blind', what: 'wins', max: 20},
];
