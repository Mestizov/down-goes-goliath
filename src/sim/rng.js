// Seeded random, so any run can be played again exactly.
export function rng(seed = 1) {
  let a = seed >>> 0 || 1;
  const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.range = (a, b) => a + r() * (b - a); r.int = n => (r() * n) | 0; r.pick = arr => arr[(r() * arr.length) | 0]; r.chance = p => r() < p;
  r.sign = () => (r() < .5 ? -1 : 1);
  return r;
}
