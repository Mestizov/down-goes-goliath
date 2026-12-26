// [start, length] in frames at 48 kHz. Decode once, then play only the selected slice.
const clips = {
  talusKill: [[0,38681],[38681,34063]],
  nightveilKill: [[72744,29641],[102385,26756]],
  oathlessKill: [[129141,36609],[165750,32975]],
  jab: [[198725,26437],[225162,23225]],
  knife: [[248387,16493],[264880,18392]],
  katana: [[283272,28412],[311684,25616]],
  drop: [[337300,25170],[362470,25170]],
  gem: [[387640,13964],[401604,13964]],
  talusPack: [[415568,68609]],
  talusRush: [[484177,68609]],
  nightveilPack: [[552786,52922]],
  nightveilRush: [[605708,52922]],
  oathlessPack: [[658630,52922]],
  oathlessRush: [[711552,52922]],
  haul: [[764474,16340]],
  giantSlam: [[780814,69800]],
  giantBreak: [[850614,114816]],
  giantFall: [[965430,78495]],
  bossdie: [[1043925,51434]],
  slam: [[1095359,40345]],
};
const alias = {punch:'jab', tick:'knife', slit:'katana', cut:'knife', heavy:'slam'};
const gaps = {jab:.055, knife:.055, katana:.055, slam:.095, gem:.055, drop:.1, haul:.06, bossdie:.2};
const takes = {}, last = {};
let bank, playing = 0;
export async function loadImpacts(ctx) {
  try {
    const res = await fetch(new URL('../../assets/impact.flac', import.meta.url));
    if (!res.ok) throw Error('Impact bank unavailable');
    bank = await ctx.decodeAudioData(await res.arrayBuffer());
  } catch (err) { console.warn('Using synthesized sounds', err); }
}
export function impact(ctx, bus, name, volume, pitch) {
  const key = alias[name] || name, list = clips[key];
  if (!bank || !list) return false;
  const t = ctx.currentTime, important = /^(giant|boss)|Pack$|Rush$/.test(key);
  if (t - (last[key] ?? -2) < (gaps[key] ?? .065) || playing >= (important ? 28 : /Kill$|^haul$|^gem$/.test(key) ? 22 : 14)) return true;
  last[key] = t;
  const [start, frames] = list[takes[key] = ((takes[key] ?? -1) + 1) % list.length];
  const src = ctx.createBufferSource(), gain = ctx.createGain();
  src.buffer = bank;
  src.playbackRate.value = pitch * (.973 + Math.random() * .054);
  gain.gain.value = Math.min(1.25, volume);
  src.connect(gain).connect(bus);
  playing++;
  src.onended = () => { playing--; src.disconnect(); gain.disconnect(); };
  src.start(t, start / 48000, frames / 48000);
  return true;
}
