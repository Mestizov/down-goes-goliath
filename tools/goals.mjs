// What tools/playtest.mjs holds the game to. who: planner (reads his cards) or blind (takes any). what: a name from MEASURES. min and max: the range it should land in, in percent or in seconds.
// Proposed on 25 December 2026, after 200 runs on Hard: planner won 88%, blind 44%, and a planner's win had 10 minutes in a row over 80% health.
export const GOALS = [
  {hard: true, who: 'planner', what: 'wins', min: 55, max: 75},
  {hard: true, who: 'planner', what: 'low', max: 30},
  {hard: true, who: 'planner', what: 'quiet', max: 150},
  {hard: true, who: 'blind', what: 'wins', max: 20},
];
