import {swarm, ghosts, wall} from './waves.js';
// The full run: MAD FOREST's own 30 minutes, minute for minute, broken up into rooms of about a minute. Beside the 15 minute run (waves.js), which stays as it is.
// These rows are the source's, unchanged: which foes, how many at least, the seconds between spawns, bosses, events and chests. Read off https://vampire.survivors.wiki/w/Mad_Forest
// Nothing of ours is on top: no `rush`, no `flood`, no `bite`, and foes don't walk faster later on. Foes and player keep the source's speeds to each other (PACE in world.js).
export const FOREST = [
  /*  0 */ {foes: ['skitter3'], min: 15, every: 1.0},
  /*  1 */ {foes: ['husk', 'skitter1'], min: 30, every: 1.0, boss: ['gilt'], chest: [0, 0]},
  /*  2 */ {foes: ['skitter1', 'skitter2', 'skitter3'], min: 50, every: 0.5, events: [swarm(100, 3, 5)]},
  /*  3 */ {foes: ['visor'], min: 40, every: 0.25, boss: ['gilt'], chest: [0, 5], events: [swarm(10, 2, 5)]},
  /*  4 */ {foes: ['visor', 'wisp'], min: 30, every: 1.0, events: [swarm(10, 2, 5)]},
  /*  5 */ {foes: ['slag2'], min: 10, every: 1.0, boss: ['reaver'], chest: [1, 5], events: [wall(100, 30)]},
  /*  6 */ {foes: ['husk', 'slag2'], min: 20, every: 0.5, events: [swarm(10, 2, 5)]},
  /*  7 */ {foes: ['skitter2', 'skitter3', 'slag1'], min: 80, every: 0.5, boss: ['gilt'], chest: [3, 10], events: [swarm(80, 6, 5)]},
  /*  8 */ {foes: ['husk'], min: 100, every: 1.5, boss: ['gloomwing'], events: [swarm(80, 3, 15)]},
  /*  9 */ {foes: ['gloomwing', 'husk'], min: 30, every: 0.5, boss: ['silver'], chest: [3, 10], events: [swarm(70, 3, 15)]},
  /* 10 */ {foes: ['slag1', 'slag2'], min: 10, every: 0.5, boss: ['reaverLord'], chest: [3, 10], events: [wall(100, 60)]},
  /* 11 */ {foes: ['visor'], min: 300, every: 0.1, boss: ['herald'], chest: [0, 0], events: [swarm(10, 2, 5)]},
  /* 12 */ {foes: ['hound', 'wisp', 'visor'], min: 20, every: 0.25, boss: ['gilt'], chest: [1, 5], events: [swarm(10, 2, 5)]},
  /* 13 */ {foes: ['hound', 'wisp', 'wisp'], min: 150, every: 0.5, events: [ghosts(70, 21, 1.2), ghosts(70, 21, 2.3)]},
  /* 14 */ {foes: ['gloomwing', 'hound'], min: 20, every: 0.1, boss: ['silver'], chest: [3, 10]},
  /* 15 */ {foes: ['hound', 'gloomwing', 'slag2'], min: 100, every: 0.1, boss: ['houndLord'], chest: [3, 10], events: [wall(80, 60)]},
  /* 16 */ {foes: ['reaver', 'slag1', 'slag2'], min: 100, every: 0.1, boss: ['gilt'], chest: [1, 5]},
  /* 17 */ {foes: ['brute'], min: 20, every: 1.0},
  /* 18 */ {foes: ['brute', 'slag1'], min: 60, every: 0.5, boss: ['silver'], chest: [3, 10]},
  /* 19 */ {foes: ['brute', 'slag1'], min: 100, every: 0.5},
  /* 20 */ {foes: ['brute', 'slag2', 'gloomwing'], min: 100, every: 0.1, boss: ['bruteLord'], chest: [3, 10], events: [swarm(70, 21, 1.2), swarm(70, 21, 2.3)]},
  /* 21 */ {foes: ['thorn'], min: 300, every: 0.1, boss: ['bloom', 'herald'], chest: [0, 0]},
  /* 22 */ {foes: ['thorn', 'brute'], min: 200, every: 0.1, boss: ['gilt'], chest: [3, 10]},
  /* 23 */ {foes: ['thorn', 'brute'], min: 300, every: 0.1, boss: ['silver'], chest: [3, 10]},
  /* 24 */ {foes: ['thorn', 'brute'], min: 300, every: 0.1, boss: ['bloom']},
  /* 25 */ {foes: ['bloom'], min: 100, every: 0.1, boss: ['bloomQueen'], chest: [3, 10], events: [wall(100, 10, 6, 10)]},
  /* 26 */ {foes: ['bloom', 'thorn'], min: 150, every: 0.1},
  /* 27 */ {foes: ['brute', 'slag1', 'slag2'], min: 300, every: 0.1, boss: ['gilt'], chest: [3, 10], events: [ghosts(100, 1, 0), ghosts(100, 20, 3)]},
  /* 28 */ {foes: ['gloomwing', 'gilt0'], min: 300, every: 0.1},
  /* 29 */ {foes: ['gilt0', 'silver0'], min: 300, every: 0.1, boss: ['gilt'], chest: [3, 10], events: [swarm(100, 1, 0), swarm(100, 20, 3)]},
];

// How the full run differs from the short one.
//   length   seconds until Goliath. tempo: the source's seconds in one of ours
//   walk     how fast he walks. Foes slow down with him, so who catches whom stays the source's
//   hits     how many times as hard the foes hit as in the short run at the same share of it: [second, times] pairs, straight between them
//   ends     where the test page stops: there are ten rooms so far
export const FULL = {length: 1800, tempo: 1, walk: 140, ends: 600, hits: [[60, 1], [180, 1.5], [600, 2.3], [1800, 2.3]]};

// ROOMS. They lie next to each other. The wave clock never stops for them: a room is left when its goal is done, however long that takes, and a slow one runs into the next minute's foes.
//   w, h     the size, wall to wall. door: half its width. The way from room to room is WAY: east, north or south
//   heal     what every door gives. chest: every so many doors there is a chest too, like a boss's
export const ROOM = {w: 2500, h: 1560, door: 110, wall: 60, heal: 10, chest: 5};
export const WAY = 'EENEESEEN';
//   goal: clear (put down n foes), keys (walk over n keys), locks (break n locks of `hp` health), hold (stand in n rings for `secs` seconds each)
//   A goal goes with the minute it falls in when a room takes a minute: many weak foes to put down, few tough ones to run past
export const ROOMS = [
  {name: 'The Corner', goal: 'clear', n: 40},
  {name: 'Laundry Row', goal: 'keys', n: 8},
  {name: 'Loading Dock', goal: 'clear', n: 230},
  {name: 'Pawn Shop', goal: 'locks', n: 3, hp: 2000},
  {name: 'Bus Stop', goal: 'hold', n: 2, secs: 18},
  {name: 'Back Alley', goal: 'keys', n: 10},
  {name: 'Chain Yard', goal: 'locks', n: 3, hp: 5500},
  {name: 'Bat Attic', goal: 'clear', n: 300},
  {name: 'Crossroads', goal: 'hold', n: 3, secs: 12},
  {name: 'The Gate', goal: 'locks', n: 4, hp: 9000},
];
