import {loadImpacts, impact} from './impacts.js';
let ctx, out, fxBus, musicBus, noise, vol = {sound: .7, music: .35}, last = {}, live = 0;
const now = () => ctx.currentTime;
export function wake() {
  if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC(); loadImpacts(ctx); const c = ctx.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 5; c.attack.value = .003; c.release.value = .16; out = ctx.createGain(); out.gain.value = .85; out.connect(c); c.connect(ctx.destination); fxBus = ctx.createGain(); musicBus = ctx.createGain(); fxBus.connect(out); musicBus.connect(out);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; volume(vol);
}
// a phone in a pocket makes no sound and spends no battery on it
export function rest(off) { if (!ctx) return; (off ? ctx.suspend() : ctx.resume()).catch?.(() => {}); }
export function volume(v) { vol = {...vol, ...v}; if (ctx) { fxBus.gain.setTargetAtTime(vol.sound ** 1.6, now(), .03); musicBus.gain.setTargetAtTime(vol.music ** 1.6, now(), .1); } }
const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
function hiss(t, {f = 800, f2 = f, q = .8, type = 'bandpass', a = .002, d = .12, v = .4, to = fxBus}) { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + a + d); env(g, t, a, v, d); s.connect(b); b.connect(g); g.connect(to); s.start(t, Math.random() * .7); s.stop(t + a + d + .03); live++; s.onended = () => live--; }
function tone(t, {f = 100, f2 = f, type = 'sine', a = .002, d = .2, v = .5, to = fxBus}) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + a + d); env(g, t, a, v, d); o.connect(g); g.connect(to); o.start(t); o.stop(t + a + d + .03); live++; o.onended = () => live--; }
const r = (a, b) => a + Math.random() * (b - a);
// name: [shortest gap between two of them, how to play it]
const S = {
  jab: [.05, (t, v) => { hiss(t, {f: r(900, 1300), f2: 300, d: .05, v: .3 * v}); tone(t, {f: 170, f2: 70, d: .07, v: .4 * v}); }],
  punch: [.05, (t, v) => { hiss(t, {f: r(700, 1000), f2: 180, d: .09, v: .42 * v}); tone(t, {f: r(130, 160), f2: 45, d: .14, v: .7 * v}); }],
  whoosh: [.08, (t, v) => hiss(t, {f: 300, f2: r(1200, 1700), q: 1.6, a: .05, d: .12, v: .2 * v})],
  thud: [.06, (t, v) => { tone(t, {f: r(85, 105), f2: 36, d: .16, v: .6 * v}); hiss(t, {f: 320, f2: 90, type: 'lowpass', d: .1, v: .4 * v}); }],
  slam: [.08, (t, v) => { tone(t, {f: 92, f2: 28, d: .42, v: .95 * v}); hiss(t, {f: 2400, f2: 160, type: 'lowpass', d: .3, v: .5 * v}); hiss(t + .03, {f: 700, f2: 200, d: .28, v: .22 * v}); }],
  boom: [.07, (t, v) => { tone(t, {f: 120, f2: 34, d: .3, v: .7 * v}); hiss(t, {f: 1700, f2: 120, type: 'lowpass', d: .34, v: .5 * v}); }],
  fire: [.09, (t, v) => { hiss(t, {f: 500, f2: 1500, q: .6, a: .02, d: .2, v: .28 * v}); tone(t, {f: 200, f2: 90, type: 'sawtooth', d: .1, v: .12 * v}); }],
  roar: [.3, (t, v) => { for (const f of [74, 79, 112]) tone(t, {f, f2: f * .62, type: 'sawtooth', a: .05, d: .5, v: .2 * v}); hiss(t, {f: 420, f2: 230, q: 1.4, a: .05, d: .5, v: .5 * v}); }],
  clap: [.1, (t, v) => { hiss(t, {f: 2600, f2: 700, q: .5, d: .1, v: .7 * v}); hiss(t + .02, {f: 700, f2: 150, d: .3, v: .35 * v}); tone(t, {f: 150, f2: 50, d: .2, v: .5 * v}); }],
  pull: [.15, (t, v) => { hiss(t, {f: 1500, f2: 180, q: 2, a: .12, d: .16, v: .34 * v}); tone(t, {f: 60, f2: 120, a: .1, d: .12, v: .3 * v}); }],
  snap: [.05, (t, v) => { hiss(t, {f: 3200, f2: 1400, q: 1, d: .04, v: .3 * v}); }],
  quake: [.08, (t, v) => { tone(t, {f: 64, f2: 26, d: .55, v: .8 * v}); hiss(t, {f: 260, f2: 60, type: 'lowpass', a: .01, d: .5, v: .6 * v}); }],
  guard: [.1, (t, v) => { tone(t, {f: 330, f2: 340, type: 'triangle', d: .22, v: .22 * v}); tone(t + .05, {f: 495, type: 'triangle', d: .24, v: .18 * v}); }],
  block: [.1, (t, v) => { for (const f of [523, 787, 1170]) tone(t, {f, f2: f * .97, type: 'triangle', d: .3, v: .15 * v}); hiss(t, {f: 3000, f2: 900, d: .06, v: .4 * v}); tone(t, {f: 110, f2: 50, d: .15, v: .5 * v}); }],
  shatter: [.045, (t, v) => { hiss(t, {f: r(3800, 5200), f2: 2200, q: 1.4, d: .09, v: .3 * v}); for (let i = 0; i < 2; i++) tone(t + i * .018, {f: r(1500, 2900), f2: r(900, 1400), type: 'triangle', d: .06, v: .08 * v}); tone(t, {f: 120, f2: 60, d: .06, v: .3 * v}); }],
  burst: [.2, (t, v) => { tone(t, {f: 150, f2: 24, d: .8, v: 1 * v}); hiss(t, {f: 5200, f2: 120, type: 'lowpass', d: .6, v: .7 * v}); for (const f of [98, 147]) tone(t, {f, f2: f / 2, type: 'sawtooth', d: .4, v: .14 * v}); }],
  // Nightveil's: thin, quick and high, so that the low end is left for the Detonations
  knife: [.045, (t, v) => { hiss(t, {f: r(2600, 3400), f2: 5200, q: 2.2, a: .012, d: .05, v: .2 * v}); }],
  tick: [.05, (t, v) => { hiss(t, {f: r(3400, 4400), f2: 1900, q: 1.6, d: .035, v: .2 * v}); tone(t, {f: r(180, 220), f2: 90, d: .04, v: .2 * v}); }],
  keen: [.06, (t, v) => { tone(t, {f: r(2300, 2700), f2: 2000, type: 'triangle', d: .16, v: .09 * v}); hiss(t, {f: 5200, f2: 2600, q: 1.2, d: .06, v: .26 * v}); }],
  cut: [.055, (t, v) => { hiss(t, {f: r(1300, 1700), f2: r(4600, 5600), q: 1.5, a: .025, d: .09, v: .34 * v}); hiss(t + .045, {f: 900, f2: 260, d: .07, v: .3 * v}); }],
  dash: [.12, (t, v) => { hiss(t, {f: 260, f2: 2400, q: 1.1, a: .06, d: .14, v: .34 * v}); hiss(t + .07, {f: 5000, f2: 1800, q: 1.4, d: .1, v: .24 * v}); }],
  shade: [.1, (t, v) => { hiss(t, {f: 1500, f2: 240, q: 2.4, a: .09, d: .14, v: .24 * v}); tone(t, {f: 92, f2: 70, a: .06, d: .22, v: .22 * v}); }],
  shadego: [.12, (t, v) => { hiss(t, {f: 420, f2: 1900, q: 2, a: .05, d: .12, v: .14 * v}); }],
  mark: [.09, (t, v) => { tone(t, {f: 740, f2: 700, type: 'triangle', d: .1, v: .1 * v}); }],
  doom: [.2, (t, v) => { tone(t, {f: 98, f2: 62, type: 'sawtooth', d: .4, v: .18 * v}); tone(t, {f: 740, f2: 494, type: 'triangle', d: .34, v: .15 * v}); hiss(t, {f: 2600, f2: 500, d: .16, v: .26 * v}); }],
  det: [.045, (t, v) => { tone(t, {f: r(125, 150), f2: 38, d: .22, v: .62 * v}); hiss(t, {f: r(2600, 3400), f2: 260, type: 'lowpass', d: .16, v: .4 * v}); tone(t, {f: r(980, 1200), f2: 500, type: 'triangle', d: .07, v: .07 * v}); }],
  smoke: [.2, (t, v) => { hiss(t, {f: 3000, f2: 700, q: .5, a: .02, d: .6, v: .26 * v}); tone(t, {f: 120, f2: 60, d: .12, v: .4 * v}); }],
  hook: [.12, (t, v) => { hiss(t, {f: 900, f2: 4200, q: 2, a: .03, d: .12, v: .3 * v}); for (let i = 0; i < 4; i++) tone(t + .15 + i * .03, {f: 1500 - i * 130, type: 'triangle', d: .03, v: .07 * v}); }],
  cloak: [.12, (t, v) => { hiss(t, {f: 240, f2: 900, type: 'lowpass', a: .03, d: .2, v: .7 * v}); hiss(t + .03, {f: 1600, f2: 4200, q: 1.3, a: .02, d: .12, v: .26 * v}); tone(t, {f: 110, f2: 46, d: .2, v: .5 * v}); }],
  blackout: [.5, (t, v) => { hiss(t, {f: 3600, f2: 160, type: 'lowpass', a: .02, d: .16, v: .4 * v}); tone(t, {f: 180, f2: 40, type: 'sawtooth', a: .02, d: .16, v: .16 * v}); const h = t + .18; tone(h, {f: 130, f2: 24, d: .9, v: 1 * v}); hiss(h, {f: 4200, f2: 140, type: 'lowpass', d: .55, v: .6 * v}); for (const f of [370, 494]) tone(h, {f, f2: f * .5, type: 'triangle', d: .6, v: .12 * v}); }],
  // Oathless's: steel that rings, jaws that shut low and hard, and a howl
  katana: [.055, (t, v) => { hiss(t, {f: r(1700, 2200), f2: r(5600, 6800), q: 1.8, a: .02, d: .08, v: .3 * v}); tone(t + .03, {f: r(2900, 3300), f2: 2700, type: 'triangle', d: .12, v: .035 * v}); hiss(t + .04, {f: 800, f2: 240, d: .07, v: .28 * v}); }],
  slit: [.035, (t, v) => { hiss(t, {f: r(4200, 5600), f2: 7200, q: 2, a: .006, d: .04, v: .2 * v}); }],
  iai: [.1, (t, v) => { hiss(t, {f: 900, f2: 7600, q: 1.6, a: .03, d: .07, v: .36 * v}); tone(t + .05, {f: 2640, f2: 2560, type: 'triangle', d: .34, v: .07 * v}); tone(t + .05, {f: 3960, type: 'triangle', d: .2, v: .03 * v}); tone(t + .04, {f: 150, f2: 60, d: .1, v: .4 * v}); }],
  finish: [.08, (t, v) => { tone(t, {f: r(3400, 3800), f2: 3300, type: 'triangle', d: .1, v: .06 * v}); hiss(t, {f: 5200, f2: 2600, q: 1.4, d: .05, v: .2 * v}); }],
  snapjaw: [.07, (t, v) => { hiss(t, {f: 2400, f2: 500, d: .035, v: .5 * v}); tone(t, {f: r(120, 150), f2: 46, d: .1, v: .6 * v}); }],
  devour: [.15, (t, v) => { hiss(t, {f: 300, f2: 1300, q: 1.3, a: .06, d: .05, v: .4 * v}); S.snapjaw[1](t + .1, v * 1.2); for (const f of [62, 93]) tone(t + .1, {f, f2: f * .6, type: 'sawtooth', d: .3, v: .18 * v}); }],
  growl: [.4, (t, v) => { for (const f of [58, 66]) tone(t, {f, f2: f * 1.25, type: 'sawtooth', a: .06, d: .22, v: .15 * v}); hiss(t, {f: 240, f2: 420, q: 2, a: .06, d: .2, v: .24 * v}); }],
  letout: [.12, (t, v) => { hiss(t, {f: 500, f2: 5400, q: .8, a: .03, d: .16, v: .5 * v}); for (const f of [92, 138]) tone(t, {f, f2: f * .5, type: 'sawtooth', d: .4, v: .16 * v}); tone(t, {f: 120, f2: 30, d: .36, v: .85 * v}); tone(t + .05, {f: 2400, f2: 2200, type: 'triangle', d: .3, v: .05 * v}); }],
  heavy: [.1, (t, v) => { S.katana[1](t, v * .8); S.slam[1](t + .04, v * .75); }],
  howl: [.5, (t, v) => { tone(t, {f: 330, f2: 520, type: 'triangle', a: .14, d: .12, v: .13 * v}); tone(t + .22, {f: 520, f2: 410, type: 'triangle', a: .03, d: .4, v: .12 * v}); tone(t + .1, {f: 262, f2: 392, type: 'sine', a: .14, d: .4, v: .09 * v}); }],
  rush: [.3, (t, v) => { hiss(t, {f: 400, f2: 3600, q: 1, a: .08, d: .18, v: .3 * v}); tone(t, {f: 147, f2: 294, type: 'triangle', a: .05, d: .22, v: .16 * v}); }],
  full: [.6, (t, v) => { [196, 294, 392].forEach((f, i) => tone(t + i * .05, {f, type: 'sawtooth', d: .28, v: .1 * v})); hiss(t, {f: 500, f2: 3000, a: .12, d: .16, v: .16 * v}); }],
  die: [.05, (t, v) => { hiss(t, {f: r(500, 800), f2: 160, d: .07, v: .16 * v}); }],
  bossdie: [.2, (t, v) => { S.slam[1](t, v); S.boom[1](t + .12, v * .8); tone(t, {f: 220, f2: 40, type: 'sawtooth', d: .7, v: .2 * v}); }],
  hurt: [.15, (t, v) => { tone(t, {f: 190, f2: 60, type: 'square', d: .13, v: .22 * v}); hiss(t, {f: 900, f2: 200, d: .12, v: .5 * v}); }],
  dead: [1, (t, v) => { tone(t, {f: 130, f2: 26, type: 'sawtooth', d: 1.4, v: .35 * v}); tone(t, {f: 90, f2: 24, d: 1.2, v: .9 * v}); }],
  gem: [.035, (t, v) => { const f = 880 * 2 ** ([0, 2, 4, 7, 9, 12][gemN++ % 6] / 12); tone(t, {f, type: 'triangle', d: .07, v: .055}); }],
  eat: [.1, (t, v) => { [392, 523, 659].forEach((f, i) => tone(t + i * .06, {f, type: 'triangle', d: .16, v: .16 * v})); }],
  magnet: [.2, (t, v) => { tone(t, {f: 200, f2: 900, type: 'triangle', a: .1, d: .3, v: .2 * v}); }], hush: [.2, (t, v) => { tone(t, {f: 1400, f2: 500, type: 'sine', d: .6, v: .2 * v}); hiss(t, {f: 5000, f2: 1500, d: .5, v: .15 * v}); }],
  chest: [.2, (t, v) => { [262, 330, 392, 523, 659, 784].forEach((f, i) => tone(t + i * .075, {f, type: 'triangle', d: .28, v: .17 * v})); }],
  unleash: [1, (t, v) => { hiss(t, {f: 200, f2: 5200, q: .7, a: .5, d: .12, v: .34 * v}); tone(t, {f: 55, f2: 220, type: 'sawtooth', a: .5, d: .1, v: .16 * v}); const h = t + .62; tone(h, {f: 150, f2: 22, d: 1.3, v: 1.1 * v}); hiss(h, {f: 5200, f2: 110, type: 'lowpass', d: .9, v: .8 * v}); for (const f of [98, 147, 196, 294, 392]) tone(h, {f, f2: f * .995, type: 'sawtooth', d: 1.5, v: .085 * v}); [587, 784, 988, 1175].forEach((f, i) => tone(h + .14 + i * .09, {f, type: 'triangle', d: .5, v: .13 * v})); }],
  ready: [.6, (t, v) => { [392, 587, 784, 1175].forEach((f, i) => tone(t + i * .07, {f, type: 'triangle', d: .32, v: .16 * v})); }],
  warn: [.6, (t, v) => { for (const i of [0, .26]) { tone(t + i, {f: 116, f2: 110, type: 'sawtooth', a: .02, d: .2, v: .26 * v}); tone(t + i, {f: 174, f2: 165, type: 'sawtooth', a: .02, d: .2, v: .16 * v}); } }],
  level: [.2, (t, v) => { [294, 440, 587].forEach((f, i) => tone(t + i * .055, {f, type: 'sawtooth', d: .2, v: .09 * v})); S.thud[1](t, .7); }],
  pick: [.05, (t, v) => { S.punch[1](t, .8); tone(t, {f: 440, f2: 660, type: 'triangle', d: .12, v: .14 * v}); }], move: [.03, (t, v) => hiss(t, {f: 2200, d: .025, v: .1 * v})],
  // gear: small, dry sounds of the things themselves
  gear: [.2, (t, v) => { hiss(t, {f: 1200, f2: 3600, q: 1, a: .02, d: .12, v: .2 * v}); [330, 494, 740].forEach((f, i) => tone(t + .06 + i * .09, {f, type: 'triangle', d: .34, v: .15 * v})); }],
  rivets: [.2, (t, v) => { for (let i = 0; i < 4; i++) tone(t + i * .022, {f: r(1300, 2100), f2: 700, type: 'triangle', d: .05, v: .1 * v}); hiss(t, {f: 1500, f2: 400, d: .08, v: .24 * v}); }],
  caisson: [.3, (t, v) => { tone(t, {f: 98, f2: 74, d: .5, v: .5 * v}); tone(t, {f: 247, f2: 240, type: 'triangle', d: .6, v: .12 * v}); }], bell: [1, (t, v) => { for (const [f, k] of [[196, .2], [392, .1], [470, .07], [588, .05]]) tone(t, {f, f2: f * .995, type: 'triangle', d: 1.6, v: k * v}); }],
  fare: [.15, (t, v) => { tone(t, {f: 1760, type: 'triangle', d: .07, v: .06 * v}); tone(t + .07, {f: 2350, type: 'triangle', d: .16, v: .05 * v}); }], wire: [.1, (t, v) => { hiss(t, {f: r(4200, 6000), f2: 3000, q: 4, d: .06, v: .12 * v}); tone(t, {f: 118, type: 'sawtooth', d: .06, v: .05 * v}); }],
  stamp: [.3, (t, v) => { tone(t, {f: 210, f2: 80, d: .07, v: .3 * v}); hiss(t, {f: 1400, f2: 500, d: .04, v: .2 * v}); }], late: [.12, (t, v) => { tone(t, {f: 900, f2: 1500, type: 'triangle', d: .05, v: .07 * v}); hiss(t + .03, {f: 1000, f2: 260, d: .1, v: .26 * v}); }],
}; let gemN = 0;
export function play(name, v = 1, pitch = 1) {
  if (!ctx || ctx.state !== 'running' || vol.sound <= 0) return;
  if (impact(ctx, fxBus, name, v, pitch)) return;
  if (/Kill$/.test(name)) name = 'die';
  else if (/Pack$|Rush$/.test(name) || name === 'giantSlam') name = 'slam';
  else if (/^giant/.test(name)) name = 'bossdie';
  else if (name === 'haul' || name === 'drop') name = 'gem';
  const s = S[name]; if (!s) return; const t = now(); if (t - (last[name] ?? -9) < s[0] || live > 70) return; last[name] = t; s[1](t, Math.min(1.4, v || 1)); }

// The street's music: a slow stomp under a dirty bass. More of it joins in as the run goes on.
let beat = 0, nextT = 0, heat = 0, on = false; const BPM = 124, SIX = 60 / BPM / 4, RIFF = [0, 0, null, 0, null, 3, null, 0, null, 0, 5, null, 3, null, -2, null], ROOT = [41.2, 41.2, 49, 36.7];
export function music(state, level = 0) { on = state; heat = level; if (!on) nextT = 0; }
export function pump() {
  if (!ctx || ctx.state !== 'running' || !on || vol.music <= 0) return; const t = now(); if (nextT < t) nextT = t + .05;
  while (nextT < t + .16) {
    const s = beat % 16, bar = Math.floor(beat / 16), n = nextT, root = ROOT[(bar >> 1) % 4], to = musicBus;
    if (s % 8 === 0 || (heat > 1 && s === 10)) tone(n, {f: 130, f2: 40, d: .2, v: .8, to}); if (s === 4 || s === 12) { hiss(n, {f: 1800, f2: 900, q: .6, d: .13, v: .34, to}); tone(n, {f: 190, f2: 120, d: .08, v: .3, to}); }
    if (heat > 0 && (s % 2 === 0 || heat > 2)) hiss(n, {f: 8000, type: 'highpass', d: s % 4 === 2 ? .06 : .025, v: .08, to}); const q = RIFF[s]; if (q !== null && (heat > 0 || s % 4 === 0)) { const f = root * 2 ** (q / 12); tone(n, {f, type: 'sawtooth', d: .13, v: .2, to}); tone(n, {f: f * 2.005, type: 'square', d: .1, v: .06, to}); }
    if (heat > 1 && bar % 4 > 1 && s % 3 === 0) tone(n, {f: root * 4 * 2 ** ([0, 7, 10, 12, 15][(beat * 7) % 5] / 12), type: 'triangle', d: .16, v: .09, to}); nextT += SIX; beat++;
  }
}
