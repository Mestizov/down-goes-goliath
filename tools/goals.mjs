// What tools/playtest.mjs holds the game to. who: planner (reads his cards) or blind (takes any). what: a name from MEASURES. min and max: the range it should land in, in percent or in seconds.
// Hard, 25 December 2026: good picks should matter. Before, planner won 88% and blind 44%.
export const GOALS = [
  {hard: true, who: 'planner', what: 'wins', min: 60},
  {hard: true, who: 'blind', what: 'wins', max: 20},
];
