// MAD FOREST, minute by minute, as recorded by two Vampire Survivors wikis (they agree on every row):
//   https://vampire.survivors.wiki/w/Mad_Forest   https://vampire-survivors.fandom.com/wiki/Mad_Forest
// A run has the source's 30 waves in 15 minutes, half a minute each, so its rhythm of floods and quiet spells is the same from the first wave to the last.
// The minimums, the intervals, the bosses and the events are the source's own. Intervals and the gaps between events are in real seconds, so about as many
// foes fall in a minute as there. Goal: the kills per minute of three recorded Mad Forest runs (test/rhythm.mjs).
// Ours: `rush`, how many times as fast the foes of a wave walk. Our street is wider than the source's screen, so without it a flood arrives too slowly to be one. RUSH: a rush brings nobody past this share of his own walking speed, so he can walk away from a flood.
// An event that would come after its wave is over is left out.
// Also ours: the bat swarms of wave 21 come 50% of the time (70% there), the bat swarms of wave 30 60% (100% there), wave 28 has fewer Brutes, which filled the street and stopped its flood, and its ghosts come every 1.8 s (3 there), as the wave is half as long
//
// The source's spawn rule (https://vampire-survivors.fandom.com/wiki/Enemies):
//   every `every` seconds: if fewer than `min` are alive, spawn until there are `min`; otherwise spawn one of each kind.
//   at 300 or more alive, only bosses and events may spawn.
//
// foes: which kinds. boss: arrives with the wave. chest: [5-item %, 3-item %]. evo/arcana: what the source's chest is for.
// events: chance in % each time (100 = certain), how many times (the wikis' "x3"), seconds before the first and between them.
export const WAVES = 30, CAP = 300, START_SPAWNS = 10;
// the source's clock at second t of a run, and how fast it runs
export const FAST = 2, clock = t => t * FAST, RUSH = .95;
// Ours: a wave with more foes than the one before fills up over RISE real seconds, not at once. Before a `flood` its first foes already come for AHEAD seconds, and the screen says so.
// `bite`: how many times as hard the foes hit during a wave. Quiet waves hurt more and floods less than the source's, so that health goes down in steps and no single wave is a wall
// A flood comes from one side first and closes around him over ROUND seconds, so there is a way out of it.
export const RISE = 8, AHEAD = 6, ROUND = 15;

export const swarm = (chance, repeat, delay) => ({kind: 'swarm', foe: 'swarmling', n: 50, chance, repeat, delay});
export const ghosts = (chance, repeat, delay) => ({kind: 'swarm', foe: 'swarmwisp', n: 20, chance, repeat, delay});
export const wall = (chance, lasts, repeat = 1, delay = 0) => ({kind: 'wall', foe: 'thorn', n: 100, chance, repeat, delay, lasts});

export const TABLE = [
  /*  0 */ {foes: ['skitter3'], rush: 1.6, min: 15, every: 1.0},
  /*  1 */ {foes: ['husk', 'skitter1'], rush: 1.5, min: 30, every: 1.0, bite: 1.2, boss: ['gilt'], chest: [0, 0]},
  /*  2 */ {foes: ['skitter1', 'skitter2', 'skitter3'], rush: 1.3, min: 50, every: 0.5, bite: 1.2, events: [swarm(100, 3, 5)]},
  /*  3 */ {foes: ['visor'], min: 40, every: 0.25, bite: 1.2, boss: ['gilt'], chest: [0, 5], events: [swarm(10, 2, 5)]},
  /*  4 */ {foes: ['visor', 'wisp'], min: 30, every: 1.0, bite: 1.15, events: [swarm(10, 2, 5)]},
  /*  5 */ {foes: ['slag2'], min: 10, every: 1.0, bite: 1.3, boss: ['reaver'], chest: [1, 5], events: [wall(100, 30)]},
  /*  6 */ {foes: ['husk', 'slag2'], min: 20, every: 0.5, bite: 1.2, events: [swarm(10, 2, 5)]},
  /*  7 */ {foes: ['skitter2', 'skitter3', 'slag1'], min: 80, every: 0.5, bite: 1.2, boss: ['gilt'], chest: [3, 10], events: [swarm(80, 6, 5)]},
  /*  8 */ {foes: ['husk'], rush: 2.8, min: 100, every: 1.5, bite: 0.9, boss: ['gloomwing'], events: [swarm(80, 3, 15)]},
  /*  9 */ {foes: ['gloomwing', 'husk'], rush: 1.6, min: 30, every: 0.5, bite: 0.8, boss: ['silver'], chest: [3, 10], events: [swarm(70, 3, 15)]},
  /* 10 */ {foes: ['slag1', 'slag2'], min: 10, every: 0.5, bite: 0.9, boss: ['reaverLord'], chest: [3, 10], events: [wall(100, 60)]},
  /* 11 */ {foes: ['visor'], flood: 'Hundreds of Visors. They come from one side first.', rush: 2.1, min: 300, every: 0.1, bite: 0.85, boss: ['herald'], chest: [0, 0], events: [swarm(10, 2, 5)]},
  /* 12 */ {foes: ['hound', 'wisp', 'visor'], min: 20, every: 0.25, bite: 1.1, boss: ['gilt'], chest: [1, 5], events: [swarm(10, 2, 5)]},
  /* 13 */ {foes: ['hound', 'wisp', 'wisp'], flood: 'Street Hounds and Wisps, most of them from one side first.', rush: 2.2, min: 150, every: 0.5, events: [ghosts(70, 21, 1.2), ghosts(70, 21, 2.3)]},
  /* 14 */ {foes: ['gloomwing', 'hound'], min: 20, every: 0.1, bite: 1.1, boss: ['silver'], chest: [3, 10]},
  /* 15 */ {foes: ['hound', 'gloomwing', 'slag2'], rush: 1.8, min: 100, every: 0.1, bite: 0.85, boss: ['houndLord'], chest: [3, 10], events: [wall(80, 60)]},
  /* 16 */ {foes: ['reaver', 'slag1', 'slag2'], rush: 1.8, min: 100, every: 0.1, bite: 0.85, boss: ['gilt'], chest: [1, 5]},
  /* 17 */ {foes: ['brute'], min: 20, every: 1.0, bite: 1.2},
  /* 18 */ {foes: ['brute', 'slag1'], min: 60, every: 0.5, bite: 1.2, boss: ['silver'], chest: [3, 10]},
  /* 19 */ {foes: ['brute', 'slag1'], min: 100, every: 0.5, bite: 1.1},
  /* 20 */ {foes: ['brute', 'slag2', 'gloomwing'], rush: 1.8, min: 100, every: 0.1, boss: ['bruteLord'], chest: [3, 10], events: [swarm(50, 21, 1.2), swarm(50, 21, 2.3)]},
  /* 21 */ {foes: ['thorn'], flood: 'Hundreds of Thornstalks. They come from one side first.', rush: 2, min: 300, every: 0.1, boss: ['bloom', 'herald'], chest: [0, 0]},
  /* 22 */ {foes: ['thorn', 'brute'], rush: 1.6, min: 200, every: 0.1, boss: ['gilt'], chest: [3, 10]},
  /* 23 */ {foes: ['thorn', 'brute'], rush: 1.6, min: 300, every: 0.1, boss: ['silver'], chest: [3, 10]},
  /* 24 */ {foes: ['thorn', 'brute'], rush: 1.7, min: 300, every: 0.1, bite: 0.9, boss: ['bloom']},
  /* 25 */ {foes: ['bloom'], rush: 1.8, min: 100, every: 0.1, bite: 0.8, boss: ['bloomQueen'], chest: [3, 10], events: [wall(100, 10, 6, 10)]},
  /* 26 */ {foes: ['bloom', 'thorn'], rush: 1.8, min: 150, every: 0.1, bite: 0.8},
  /* 27 */ {foes: ['slag1', 'slag2', 'slag1', 'wisp', 'brute'], flood: 'Hundreds of foes, most of them from one side first.', rush: 2.5, min: 300, every: 0.1, bite: 0.9, boss: ['gilt'], chest: [3, 10], events: [ghosts(100, 1, 0), ghosts(100, 20, 1.8)]},
  /* 28 */ {foes: ['gloomwing', 'gilt0'], min: 300, every: 0.1, bite: 0.9},
  /* 29 */ {foes: ['gilt0', 'silver0'], min: 300, every: 0.1, bite: 0.9, boss: ['gilt'], chest: [3, 10], events: [swarm(100, 1, 0), swarm(60, 20, 3)]},
];
