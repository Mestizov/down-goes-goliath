// The numbers over the foes. Each fighter has lettering of their own, a way of their own of putting a number up, and a crit of their own. A crit (combat.js, `crit`) is always red.
//   Talus      blocks of concrete that drop into place            a crit: red blocks on a burst of broken street
//   Nightveil  a thin serif cut in two, that slides off sideways  a crit: red, with the cut that made it still shining behind
//   Oathless   slanted poster letters, drawn like a sword         a crit: red with a white edge, on one black stroke of a brush
const INK = '#14121c', CHARS = '0123456789k.', SETS = {talus: 'T', nightveil: 'N', oathless: 'O'};
export const NUM_FONTS = ['900 expanded 44px Archivo', 'italic 800 54px "Hud Serif"', '44px "Hud Gothic"'];
// what a number of no keyword is tinted. The keywords keep their colours, a little of them for everybody
const PLAIN = {T: [1, .87, .62], N: [.89, .84, 1], O: [1, .98, .94]};
const KEYED = {crack: [.88, .8, 1], charge: [1, .56, .30], launch: [.62, .9, 1], tremor: [1, .84, .4], pile: [.82, .87, .97], nova: [1, .84, .4], shadow: [.70, .58, 1], mark: [.96, .89, .4], detonate: [1, .78, .36]};

export function numCells(cell, S, g) {
  const glyph = (set, crit, h, pad, draw) => { for (const ch of CHARS) { g.font = NUM_FONTS['TNO'.indexOf(set)]; const adv = g.measureText(ch).width, w = Math.ceil(adv) + pad * 2; cell(set + (crit ? '!' : '') + ch, w, h, () => { g.font = NUM_FONTS['TNO'.indexOf(set)]; g.textAlign = 'center'; g.textBaseline = 'middle'; g.miterLimit = 3; draw(ch, w, h); }); S[set + (crit ? '!' : '') + ch].adv = adv; } };
  const two = (y0, y1, at, a, b) => { const l = g.createLinearGradient(0, y0, 0, y1); l.addColorStop(0, a); l.addColorStop(at, a); l.addColorStop(at + .01, b); l.addColorStop(1, b); return l; }, out = (ch, w, c, x = 0, y = 0) => { g.lineWidth = w; g.strokeStyle = c; g.strokeText(ch, x, y); };
  for (const crit of [false, true]) {
    glyph('T', crit, 58, 9, ch => { for (let i = 5; i > 0; i--) out(ch, 9, INK, i * .7, i); if (crit) { for (let i = 4; i > 0; i--) { g.fillStyle = '#7d0713'; g.fillText(ch, i * .7, i); } out(ch, 9, INK); out(ch, 4, '#fff1dc'); } else { for (let i = 4; i > 0; i--) { g.fillStyle = '#9a9a9a'; g.fillText(ch, i * .7, i); } out(ch, 4.5, INK); } g.fillStyle = crit ? two(-16, 16, .55, '#ff4a3a', '#e3101f') : two(-16, 16, .55, '#ffffff', '#d2d2d2'); g.fillText(ch, 0, 0); });
    glyph('N', crit, 66, 8, (ch, w, h) => { const half = (s, d) => { g.save(); g.beginPath(); g.moveTo(-w, s * h); g.lineTo(w, s * h); g.lineTo(w, -7 - s * .8); g.lineTo(-w, 9 - s * .8); g.closePath(); g.clip(); g.translate(d, 0); out(ch, crit ? 10 : 9.5, '#0d0720'); if (crit) out(ch, 3.6, '#ffe3ec'); g.fillStyle = crit ? s < 0 ? '#ff2b4a' : '#d90a30' : s < 0 ? '#ffffff' : '#c9c9c9'; g.fillText(ch, 0, 0); g.lineWidth = crit ? .6 : 1; g.strokeStyle = g.fillStyle; g.strokeText(ch, 0, 0); g.restore(); }; half(1, -1.8); half(-1, 1.8); });
    glyph('O', crit, 58, 12, ch => { g.transform(1, 0, -.24, 1, 0, 0); out(ch, crit ? 13 : 9, '#0d0a10'); if (crit) out(ch, 6.5, '#ffffff'); g.fillStyle = crit ? '#f0142a' : '#ffffff'; g.fillText(ch, 0, 0); if (!crit) { g.globalCompositeOperation = 'source-atop'; g.strokeStyle = '#8d8791'; g.lineWidth = 1.7; for (const [y, a, b] of [[7, -30, 3], [10.5, -6, 30], [14, -30, 12]]) { g.beginPath(); g.moveTo(a, y); g.lineTo(b, y - 3); g.stroke(); } } });
  }
  const poly = (pts, fill, line, ink = INK) => { g.beginPath(); pts.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a, b)); g.closePath(); if (line) { g.lineWidth = line; g.strokeStyle = ink; g.stroke(); } g.fillStyle = fill; g.fill(); };
  cell('T!', 200, 104, () => { const star = k => Array.from({length: 26}, (_, i) => { const a = i / 26 * Math.PI * 2, r = (i % 2 ? .62 + (i * 7 % 5) * .02 : .84 + (i * 5 % 4) * .05) * k; return [Math.cos(a) * 94 * r, Math.sin(a) * 47 * r]; }); poly(star(1), '#ff8a1c', 5); poly(star(.86), '#20141c'); });
  cell('N!', 230, 74, () => { poly([[-112, 30], [-20, 1], [112, -31], [24, 9]], '#5a32d6', 4, '#0d0720'); poly([[-104, 27], [-12, 1], [106, -29], [14, 6]], '#e9dcff'); });
  cell('O!', 220, 82, () => { g.fillStyle = '#0d0a10'; const top = [[-100, 6], [-78, -22], [-20, -29], [50, -33], [96, -30], [104, -20]], bot = [[84, -14], [108, -6], [76, 2], [102, 12], [60, 16], [80, 25], [10, 27], [-62, 34], [-94, 22]]; poly([...top, ...bot], '#0d0a10'); g.strokeStyle = '#0d0a10'; g.lineCap = 'round'; for (const [x, y, l, w] of [[70, -24, 36, 3], [66, 7, 40, 2.4], [40, 21, 58, 2.6], [-104, 14, 20, 3]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - l * .1); g.stroke(); } });
}

const say = v => v >= 10000 ? (v / 1000).toFixed(0) + 'k' : v >= 1000 ? (v / 1000).toFixed(1) + 'k' : String(Math.max(1, v)), clamp = v => Math.max(0, Math.min(1, v));
export const lifeOf = n => n.crit ? .9 : .62;
// where a number is and how big, a moment after it went up. They are read at a glance, so each settles within a tenth of a second
const MOVE = {
  T: (t, c) => { const q = clamp(t / .085); return {k: (c ? 2.5 : 1.8) - (c ? 1.5 : .8) * q * q, x: t < .2 && t > .085 ? Math.sin(t * 160) * (c ? 5 : 1.6) * (1 - t / .2) : 0, z: (1 - q) * 34 + Math.min(t, .3) * 26, wide: 1}; },
  N: (t, c, s) => { const q = 1 - Math.exp(-t * 15); return {k: 1.1 - .1 * q, x: s * ((c ? 34 : 20) * q + t * 22), z: 16 * q, wide: 1 + .9 * Math.exp(-t * 34)}; },
  O: (t, c) => { const q = 1 - Math.exp(-t * 26); return {k: c ? 1.35 - .35 * q : 1, x: (q - 1) * 26, z: 10 + (t > .12 ? (t - .12) * 46 : 0), wide: 2.1 - 1.1 * q}; },
};
export function drawNums(r, nums, hero, small) {
  const set = SETS[hero] || 'T', move = MOVE[set]; let bare = nums.reduce((q, n) => q + !!n.crit, 0) - 9;          // the newest nine crits have something behind them: more would be one big blot, so the older ones also shrink
  for (const last of [false, true]) for (const n of nums) {          // crits go on top
    if (!!n.crit !== last) continue; const plain = n.crit && --bare >= 0, t = n.t, L = lifeOf(n), m = move(t, n.crit, n.vx < 0 ? -1 : 1), end = clamp((L - t) / .16), str = say(Math.round(n.v));
    const sz = Math.min(2, .62 + Math.log10(Math.max(1, n.v)) * .2 + (n.big ? .22 : 0)) * (n.crit ? .60 : set === 'N' ? .54 : .48) * small * m.k * (plain ? .66 : 1);
    r.text(str, n.x + m.x * small * .6, n.y, n.z + m.z, sz, end, n.crit ? [1, 1, 1] : KEYED[n.kw] || PLAIN[set], n.crit && t < .04 ? .35 : 0, set + (n.crit ? '!' : ''), m.wide, n.crit && !plain);
  }
}
