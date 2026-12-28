// The pictures a fighter's card screens need (made by tools/cards). They are fetched and unpacked when a run starts, so that the first cards don't wait for them
const NEED = {talus: ['talus-fist', 'talus-road', 'talus-bits', 'talus-plates'], nightveil: ['nightveil-moon', 'nightveil-halo', 'nightveil-smoke', 'nightveil-cloud', 'nightveil-bat'], oathless: ['oathless-swim', 'oathless-bite']}, have = {};
// the wolf swims in 24 pictures. Each becomes a small one of its own: cheaper to show than a corner of a big sheet
export const SWIM = {w: 1020, h: 510, n: 24}; const swim = [];
async function cut(sheet) { const small = Math.min(screen.width, screen.height) < 600 /* a phone: a quarter of the memory */; for (let i = 0; i < SWIM.n; i++) swim[i] = await createImageBitmap(sheet, i % 3 * SWIM.w, Math.floor(i / 3) * SWIM.h, SWIM.w, SWIM.h, small ? {resizeWidth: SWIM.w / 2, resizeHeight: SWIM.h / 2, resizeQuality: 'high'} : {}); }
export function ready(hero) { for (const n of NEED[hero]) if (!have[n]) { const i = have[n] = new Image(); i.src = `assets/cards/${n}.webp`; i.decode().then(async () => { if (n === 'oathless-swim') { await cut(i); have[n] = {done: true}; /* the sheet itself can go */ } else i.done = true; }).catch(() => { if (have[n] === i) delete have[n]; }); } }
// null while it is on its way
export const pic = n => have[n]?.done ? have[n] : null, stroke = i => pic('oathless-swim') && swim[i % SWIM.n];
