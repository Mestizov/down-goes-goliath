// MAD FOREST, minute by minute, as recorded by two Vampire Survivors wikis (they agree on every row):
//   https://vampire.survivors.wiki/w/Mad_Forest   https://vampire-survivors.fandom.com/wiki/Mad_Forest
// Every number here is the source's own, in the source's own seconds. The run opens at the source's own speed: for three
// minutes a wave lasts a full minute. Over the next three the clock winds up to 17/7 times that, and stays there, which
// fits all 30 waves into 15 minutes without rushing the start.
//
// The source's spawn rule (https://vampire-survivors.fandom.com/wiki/Enemies):
//   every `every` seconds: if fewer than `min` are alive, spawn until there are `min`; otherwise spawn one of each kind.
//   at 300 or more alive, only bosses and events may spawn.
//
// foes: which kinds. boss: arrives with the wave. chest: [5-item %, 3-item %]. evo/arcana: what the source's chest is for.
// events: chance in % each time (100 = certain), how many times (the wikis' "x3"), seconds before the first and between them.
export const WAVES = 30, CAP = 300, START_SPAWNS = 10;
export const SLOW = {calm: 180, wound: 360, top: 17 / 7};
// how fast the source's clock runs at second t of a run, and what it reads (900 real seconds = 1800 of the source's)
export const rate = t => t <= SLOW.calm ? 1 : t >= SLOW.wound ? SLOW.top : 1 + (SLOW.top - 1) * (t - SLOW.calm) / (SLOW.wound - SLOW.calm);
export const clock = t => { const {calm, wound} = SLOW; if (t <= calm) return t; if (t <= wound) return calm + (t - calm) * (1 + rate(t)) / 2; return calm + (wound - calm) * (1 + SLOW.top) / 2 + (t - wound) * SLOW.top; };

const swarm = (chance, repeat, delay) => ({kind: 'swarm', foe: 'swarmling', n: 50, chance, repeat, delay});
const ghosts = (chance, repeat, delay) => ({kind: 'swarm', foe: 'swarmwisp', n: 20, chance, repeat, delay});
const wall = (chance, lasts, repeat = 1, delay = 0) => ({kind: 'wall', foe: 'thorn', n: 100, chance, repeat, delay, lasts});

export const TABLE = [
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
