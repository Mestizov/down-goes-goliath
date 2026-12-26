// What tools/playtest.mjs holds the game to. who: expert (good cards, quick feet), careful (good cards, ordinary feet: nearest to a good player's real runs), average (half good cards), stubborn (careful, but keeps to five abilities he wrote down before the run) or blind (takes any).
// what: a name from MEASURES. min and max: the range it should land in, in percent or in seconds. over: how far he should be ahead of that player.
// 26 December 2026: on Normal about 55% wins for good cards or a plan, on Hard the same or fewer (we aim at 40%), and very few with random cards on both. Fresh runs on e5af2a5, careful and blind, of 80 to 240 each:
// Normal  Talus 56 and 6%, Nightveil 54 and 7%, Oathless 55 and 5%          Hard  Talus 44 and 10%, Nightveil 37 and 5%, Oathless 41 and 2%
// A plan is not one thing: five abilities written down before the run (stubborn) win less on Hard than a build around one keyword. 40 runs can be off by 15 points either way, so quote only runs that nothing was tuned on (--seeds).
export const GOALS = [
  {hard: false, who: 'careful', what: 'wins', min: 45, max: 65},
  {hard: false, who: 'blind', what: 'wins', max: 12},
  {hard: true, who: 'careful', what: 'wins', min: 30, max: 55},
  {hard: true, who: 'blind', what: 'wins', max: 12},
];
