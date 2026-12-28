// Health, contact damage, speed, knockback share and XP are Mad Forest's own values for the enemy that stands in the same
// place in the table (same wiki, each enemy's page). `src` names it. Looks, names and the final boss are this game's.
// armor: Armored, blocks most of a Physical hit. runs: a Chaser, sprints at you now and then. shoots: a Shooter, stays back and fires. These three are
// this game's, for the threats Talus's cards answer; Nightveil's cards do not know them yet, so in those runs they walk like everyone else.
// small: its health grows by `light` instead of `hps` (STREET in world.js), so it stays easy to mow down.
// perLevel: health is multiplied by Talus's level when it spawns ("HP x Level" in the source).
const S = 28;   // world units per metre of the drawings
const f = (art, src, hp, dmg, speed, kb, xp, r, o = {}) => ({art, src, hp, dmg, speed, kb, xp, r, scale: S, ...o});
export const FOES = {
  skitter1: f('skitter_a', 'Pipeestrello 1', 1, 5, 140, 1, 1, 13, {small: true, name: 'Skitter'}),
  skitter2: f('skitter_b', 'Pipeestrello 2', 5, 5, 140, 1, 1, 13, {small: true, name: 'Red Skitter'}),
  skitter3: f('skitter_c', 'Pipeestrello 3', 5, 5, 140, 1, 1, 13, {small: true, name: 'Bone Skitter'}),
  husk: f('husk_a', 'Zombie', 10, 10, 100, .8, 1, 16, {small: true, name: 'Husk', arts: ['husk_a', 'husk_b', 'husk_c']}),
  visor: f('visor_a', 'Skeleton', 15, 10, 100, 1, 2, 15, {small: true, name: 'Visor', arts: ['visor_a', 'visor_b']}),
  wisp: f('wisp_a', 'Ghost', 10, 5, 200, 0, 1.5, 14, {small: true, name: 'Wisp', arts: ['wisp_a', 'wisp_b'], float: true}),
  slag1: f('slag_a', 'Mudman 1', 70, 10, 100, .3, 2.5, 19, {small: true, name: 'Slag'}),
  slag2: f('slag_b', 'Mudman 2', 150, 10, 100, .3, 2.5, 19, {small: true, name: 'Verdigris Slag'}),
  reaver: f('reaver_a', 'Mantichana', 500, 20, 80, 0, 3, 30, {name: 'Reaver', armor: true}),
  gloomwing: f('gloomwing_a', 'Giant Bat', 270, 10, 140, .1, 2.5, 26, {name: 'Gloomwing', arts: ['gloomwing_a', 'gloomwing_b'], float: true}),
  hound: f('hound_a', 'Werewolf', 180, 14, 130, .8, 2, 22, {name: 'Street Hound', runs: true, arts: ['hound_a', 'hound_b']}),
  brute: f('brute_a', 'Big Mummy', 500, 20, 80, 0, 3, 32, {name: 'Brute', armor: true, arts: ['brute_a', 'brute_b']}),
  thorn: f('thorn_a', 'Flower Wall', 30, 1, 20, 1, 2, 17, {name: 'Thornstalk', arts: ['thorn_a', 'thorn_b'], perLevel: true}),
  bloom: f('bloom_a', 'Venus', 500, 20, 80, 0, 3, 30, {name: 'Gazebloom', shoots: true}),
  gilt0: f('skitter_c', 'Glowing Bat', 50, 10, 140, 1, 30, 19, {name: 'Gilt Skitter', scale: S * 1.45, tint: [1.0, .78, .32], perLevel: true}),
  silver0: f('skitter_c', 'Silver Bat', 50, 10, 140, 1, 30, 19, {name: 'Silver Skitter', scale: S * 1.45, tint: [.82, .92, 1.0], perLevel: true}),
  swarmling: f('skitter_a', 'Pipeestrello (swarm)', 1, 1, 700, 1, 1, 13, {small: true, name: 'Skitter Rush', arts: ['skitter_a', 'skitter_b', 'skitter_c'], fixed: true}),
  swarmwisp: f('wisp_b', 'Ghost (swarm)', 10, 5, 700, 0, 1.5, 14, {small: true, name: 'Wisp Rush', arts: ['wisp_a', 'wisp_b'], fixed: true, float: true}),
  // bosses: they never leave, and most carry a chest
  gilt: f('skitter_c', 'Glowing Bat', 50, 10, 140, 1, 30, 24, {name: 'Gilt Skitter', scale: S * 1.9, tint: [1.0, .78, .32], perLevel: true, boss: true}),
  silver: f('skitter_c', 'Silver Bat', 50, 10, 140, 1, 30, 24, {name: 'Silver Skitter', scale: S * 1.9, tint: [.82, .92, 1.0], perLevel: true, boss: true}),
  herald: f('visor_b', 'Glowing Bat (Arcana holder)', 50, 10, 140, 1, 30, 24, {name: 'The Herald', scale: S * 1.6, tint: [.9, .72, 1.0], perLevel: true, boss: true, augment: true}),
  reaverLord: f('reaver_b', 'Mantichana (boss)', 150, 20, 160, 0, 50, 44, {name: 'Reaver Lord', armor: true, scale: S * 1.5, perLevel: true, boss: true}),
  houndLord: f('hound_b', 'Werewolf (boss 1)', 200, 20, 130, .1, 2, 34, {name: 'Master Hound', runs: true, scale: S * 1.5, perLevel: true, boss: true}),
  bruteLord: f('brute_b', 'Big Mummy (boss)', 250, 20, 80, 0, 25, 48, {name: 'Warlord', armor: true, scale: S * 1.5, perLevel: true, boss: true}),
  bloomQueen: f('bloom_b', 'Giant Blue Venus', 150, 30, 160, 0, 50, 44, {name: 'The Blue Bloom', shoots: true, scale: S * 1.5, perLevel: true, boss: true}),
  // what keeps a door shut in the full run (rooms.js). It stands still, hurts nobody and can be hit like a boss
  lock: f('pillar', '', 1, 0, 0, 0, 0, 34, {name: 'Lock', boss: true, still: true}),
  // the end of the run: this one is ours, not the source's
  goliath: f('goliath_a', '', 1800, 30, 105, 0, 0, 92, {name: 'GOLIATH', scale: 31, perLevel: true, boss: true, final: true, arts: ['goliath_a']}),
};
// Which kinds arrive as a boss when the table names a normal kind in its boss column.
export const AS_BOSS = {reaver: {scale: 1.12, hp: 1}, gloomwing: {scale: 1.15, hp: 1}, bloom: {scale: 1.12, hp: 1}};
