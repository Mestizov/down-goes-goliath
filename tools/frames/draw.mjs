// Draws what the fighters hold their cards with, into assets/frames. Run: node tools/frames/draw.mjs (needs Playwright)
//   <hero>-<tier>.webp  the frame, cut in nine by border-image: 400 units square, the card's edge 48 in, the corners 96
//   <hero>-look.webp, <hero>-held.webp  the piece on top (or, for Talus, his fingers) at rest and on the card you hold
import {createRequire} from 'node:module'; import fs from 'node:fs';
const {chromium} = createRequire('/tmp/')('playwright'), OUT = new URL('../../assets/frames/', import.meta.url);
const N = 400, E = 48, S = 96, INK = '#0d0a14', RIM = [null, '#5fe08a', '#5fa8ff', '#ff5fd6'];
let seed = 1; const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const v = seed / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
const P = l => l.map(p => p.map(v => +v.toFixed(1)).join(',')).join(' ');
const poly = (l, fill, more = '') => `<polygon points="${P(l)}" fill="${fill}" ${more}/>`, line = (l, c, w, more = '') => `<polyline points="${P(l)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${more}/>`;
const ink = w => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
// the four sides in one frame of reference: `a` runs along the side, `d` is the distance out from the card's edge
const at = [(a, d) => [a, E - d], (a, d) => [N - E + d, a], (a, d) => [N - a, N - E + d], (a, d) => [E - d, N - a]];
const flip = s => `<g transform="translate(${N} 0) scale(-1 1)">${s}</g>`;

/* ── Talus: a slab torn out of the street */
function talus(t) {
  seed = 77 + t; let back = '', rock = '', hot = '';
  const bar = (x, y, dx, dy, bend) => { const x2 = x + dx, y2 = y + dy, x3 = x2 + bend[0], y3 = y2 + bend[1], l = [[x, y], [x2, y2], [x3, y3]]; let r = ''; for (let i = 0; i < 7; i++) { const k = i / 7, X = x + dx * k, Y = y + dy * k, n = Math.hypot(dx, dy); r += line([[X - dy / n * 3.4, Y + dx / n * 3.4], [X + dy / n * 3.4, Y - dx / n * 3.4]], '#4a2316', 1.7); } return line(l, INK, 12) + line(l, '#a4522c', 7.5) + line(l.map(p => [p[0] - 1.2, p[1] - 1.2]), '#f09a5c', 2) + r; };
  back += bar(66, 60, -12, -38, [-22, -14]) + bar(86, 60, 1, -36, [10, -17]) + bar(334, 62, 12, -40, [17, -10]) + bar(342, 74, 36, -14, [12, -13]) + bar(338, 326, 36, 10, [7, 20]) + bar(64, 322, -40, 6, [-12, 14]) + bar(76, 338, -12, 34, [-16, 10]);
  const out = [], mid = [], inn = [];
  for (let s = 0; s < 4; s++) { const n = [E - 8, 62, 78, S, 118, 139, 163, 184, 208, 229, 252, 276, N - S, 324, 338, N - E + 8]; for (const [i, a] of n.entries()) { const fix = a === S || a === N - S, c = i === 0 || i === n.length - 1; if (i === n.length - 1) continue; out.push(at[s](a, c ? 18 : fix ? 22 : i % 2 ? rnd(12, 20) : rnd(20, 33))); mid.push(at[s](a, c ? 6 : fix ? 7 : rnd(3, 11))); inn.push(at[s](c ? E : a, c ? -9 : fix ? -8 : rnd(-13, -5))); } }
  const lit = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], n = Math.hypot(x, y) || 1; return (x * .82 - y * .57) / n; };
  const shade = v => v > .55 ? '#fff6e6' : v > .15 ? '#d9cfc0' : v > -.35 ? '#a1968a' : '#665c5c';
  for (let i = 0; i < out.length; i++) { const j = (i + 1) % out.length, v = lit(out[i], out[j]); rock += poly([out[i], out[j], mid[j], mid[i]], shade(v + rnd(-.25, .25))) + poly([mid[i], mid[j], inn[j], inn[i]], shade(v * .4 + .1 + rnd(-.3, .3))); }
  // kerb paint, worn: orange and black on the lit faces of the top and the foot
  for (let i = 0; i < out.length; i++) { const j = (i + 1) % out.length, s = Math.floor(i / 15); if (s % 2 || i % 15 < 1 || i % 15 > 13) continue; const q = (p, m, k) => [p[0] + (m[0] - p[0]) * k, p[1] + (m[1] - p[1]) * k]; rock += poly([q(out[i], mid[i], .1), q(out[j], mid[j], .1), q(out[j], mid[j], .95), q(out[i], mid[i], .95)], i % 2 ? '#ff8a1c' : '#1a1118', 'opacity=".9"'); }
  for (let i = 0; i < 70; i++) { const p = at[i % 4](rnd(40, 360), rnd(-6, 14)); rock += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${rnd(.6, 1.9).toFixed(1)}" fill="${rnd() > .5 ? '#5a5050' : '#fff'}" opacity=".55"/>`; }
  const hole = (l, inside) => `<path d="M${P(l).replaceAll(' ', 'L')}ZM${P(inside.slice().reverse()).replaceAll(' ', 'L')}Z" fill="none" ${ink(4)}/>`;
  // the rarer the slab, the more light comes out of it
  const C = RIM[t], glow = [], runs = [0, 1, 2, 4][t];
  // each crack comes in from the outside, splits, and runs along the rim, thinner and thinner
  const vein = (l, w) => { const u = [], d = []; l.forEach((p, i) => { const q = l[Math.min(i + 1, l.length - 1)], o = l[Math.max(i - 1, 0)], x = q[0] - o[0], y = q[1] - o[1], n = Math.hypot(x, y) || 1, k = w * (1 - i / (l.length - 1)) / 2; u.push([p[0] - y / n * k, p[1] + x / n * k]); d.push([p[0] + y / n * k, p[1] - x / n * k]); }); return u.concat(d.reverse()); };
  const plan = [[], [72, 180, 320], [64, 140, 236, 330], [60, 118, 176, 232, 284, 338]][t];
  for (let s = 0; s < 4; s++) for (const a0 of plan) { if (t === 1 && s % 2 && a0 === 180) continue; const a = a0 + rnd(-6, 6), way = rnd() > .5 ? 1 : -1, len = runs * 9 + 20, mid = [a + way * 5, 7]; glow.push([[at[s](a - way * 3, 27), at[s](a + way * 4, 17), at[s](...mid)], 9]);
    for (const [w, k] of [[way, 1], [-way, .6]]) { const l = [at[s](...mid)]; for (let i = 1; i < 5; i++) l.push(at[s](Math.max(a0 < S ? 44 : S + 1, Math.min(a0 > N - S ? N - 44 : a0 < S ? S - 1 : N - S - 1, mid[0] + w * len * k * i / 4)), 4 + (i % 2 ? -1 : 1) * rnd(2, 6))); glow.push([l, 7]); } }
  if (t) hot = `<g filter="url(#glow)" opacity=".8">${glow.map(([l]) => line(l, C, 8)).join('')}</g>` + glow.map(([l, w]) => poly(vein(l, w + 5), INK, ink(2.5))).join('') + glow.map(([l, w]) => poly(vein(l, w + 1), C)).join('') + glow.map(([l, w]) => poly(vein(l, w - 4), '#fff')).join('');
  // a Legendary slab is coming apart
  if (t > 2) for (const [x, y, k] of [[30, 120, 9], [18, 300, 7], [372, 150, 8], [384, 280, 10], [250, 12, 8], [150, 390, 7], [120, 8, 6]]) back += poly([[x - k, y + 2], [x - 2, y - k], [x + k, y - 3], [x + k - 3, y + k - 1], [x - 4, y + k]], '#d9cfc0', ink(3)) + poly([[x + 1, y], [x + k, y - 3], [x + k - 3, y + k - 1]], '#665c5c');
  return `<g filter="url(#sh)">${back}</g>${rock}${hole(out, inn)}${hot}`;
}
// four fingers over the edge of the slab, from the left
function fingers() {
  let r = ''; const skin = ['#f6b98a', '#d98a5d', '#8f4a34', '#ffe0bd'];
  [[0, 40, 25], [1, 45, 27], [2, 43, 27], [3, 34, 23]].forEach(([i, l, h]) => { const y = 6 + [0, 25, 52, 79][i], x = l + 8;
    r += `<path d="M2 ${y + 2}L${x - 12} ${y}Q${x} ${y + 1} ${x} ${y + h / 2}Q${x} ${y + h} ${x - 13} ${y + h}L2 ${y + h - 2}Z" fill="${skin[0]}" ${ink(3.4)}/>` + poly([[4, y + h * .62], [x - 16, y + h * .66], [x - 3, y + h * .6], [x - 13, y + h - 2], [4, y + h - 3]], skin[1]) + poly([[4, y + h * .82], [x - 22, y + h * .86], [x - 14, y + h - 2], [4, y + h - 3]], skin[2]) + poly([[8, y + 4], [x - 16, y + 3], [x - 9, y + 6], [10, y + 8]], skin[3])
      + `<path d="M${x - 13} ${y + 7}L${x - 4.500} ${y + 8}L${x - 3} ${y + h * .5}L${x - 12} ${y + h * .56}Z" fill="#ffe9d2" stroke="#8f4a34" stroke-width="1.6"/>` + line([[17, y + 4], [14, y + h * .55]], skin[2], 2) + line([[21, y + 5], [19, y + h * .45]], skin[2], 1.4); });
  return r;
}

/* ── Nightveil: his cape around the card */
function night(t) {
  seed = 40; const C = RIM[t] || '#a78bff'; let r = '', rim = '';
  // the hem: points like a bat's wing. 208 wide between the corners, two and a half points each way so it can repeat
  const y0 = N - E - 5, hem = [[S - 4, y0], [S - 4, 372]]; let d = `M${S - 4} ${y0}L${S - 4} 366`; const pts = [];
  for (let i = 0; i < 4; i++) { const x = S + i * 52; d += `Q${x + 14} ${360} ${x + 26} ${i % 2 ? 392 : 397}Q${x + 38} ${360} ${x + 52} 366`; pts.push([x + 26, i % 2 ? 392 : 397]); } d += `L${N - S + 4} ${y0}Z`;
  r += `<path d="${d}" fill="#120a26" ${ink(3)}/>`; for (const [i, p] of pts.entries()) r += poly([[p[0] - 16, y0], [p[0] - 3, y0], [p[0], p[1] - 5]], '#3d2785') + poly([[p[0] - 13, y0], [p[0] - 8, y0], [p[0] - 1, p[1] - 12]], i % 2 ? '#7a59ea' : '#a78bff') + poly([[p[0] + 8, y0], [p[0] + 20, y0], [p[0] + 3, p[1] - 14]], '#241453');
  rim += `<path d="M${S} 366${d.slice(d.indexOf('Q'), d.lastIndexOf('L'))}" fill="none" stroke="${C}" stroke-width="${t ? 2.6 : 1.4}"/>`;
  // one side, then its mirror image: collar at the top corner, folds down, the longest point at the foot
  const half = `<path d="M${E + 5} 56L112 ${E + 5}L112 34Q84 39 66 20L38 2L42 24L10 12Q26 44 23 ${S}L21 ${N - S}Q22 338 4 396Q38 376 52 392Q62 372 ${S} 366L${S} ${y0}L${E + 5} ${y0}Z" fill="#120a26" ${ink(3.4)}/>`
    + poly([[38, 6], [64, 26], [92, 40], [112, 40], [112, 50], [62, 50]], '#3d2785') + poly([[40, 8], [62, 29], [82, 40], [60, 42], [47, 28]], '#8f6bff') + poly([[14, 16], [42, 30], [52, 56], [44, S], [36, S], [36, 50]], '#3d2785') + poly([[18, 20], [34, 30], [36, 60], [31, S], [26, S], [28, 50]], '#8f6bff') + poly([[52, 60], [52, S], [47, S]], '#241453')
    + poly([[26, S], [31, S], [30, N - S], [25, N - S]], '#8f6bff') + poly([[36, S], [44, S], [45, N - S], [37, N - S]], '#3d2785') + poly([[47, S], [52, S], [52, N - S], [49, N - S]], '#241453')
    + poly([[25, N - S], [30, N - S], [24, 350], [10, 390], [20, 344]], '#8f6bff') + poly([[37, N - S], [45, N - S], [46, 350], [36, 376], [38, 340]], '#3d2785') + poly([[50, 350], [58, 350], [55, 380]], '#6a48dc') + poly([[70, y0], [84, y0], [74, 366]], '#3d2785');
  const edge = line([[112, 34], [84, 36], [66, 20], [38, 2]], C, t ? 2.6 : 1.4) + line([[10, 12], [20, 44], [23, S], [21, N - S], [18, 340], [4, 396]], C, t ? 2.6 : 1.4);
  const top = poly([[S - 2, 34], [N - S + 2, 34], [N - S + 2, E + 5], [S - 2, E + 5]], '#120a26') + poly([[S - 2, 41], [N - S + 2, 41], [N - S + 2, 46], [S - 2, 46]], '#3d2785') + line([[S - 2, 34], [N - S + 2, 34]], INK, 3.4);
  rim += line([[S - 2, 34], [N - S + 2, 34]], C, t ? 2.6 : 1.4);
  // knives through the cape: two from Rare on, four on a Legendary
  const knife = (x, y, a, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M-6 0L-5 46L0 62L5 46L6 0Z" fill="#cfd6f2" ${ink(3)}/><path d="M0 0L0 58L4 45L5 0Z" fill="#7c86b8"/><path d="M-4 2L-3 40" stroke="#fff" stroke-width="1.6"/><path d="M-13 -5L13 -5L10 2L-10 2Z" fill="${C}" ${ink(2.6)}/><path d="M-4 -26L4 -26L5 -5L-5 -5Z" fill="#241453" ${ink(2.6)}/><circle cy="-29" r="4.600" fill="${C}" ${ink(2.4)}/></g>`;
  let k = ''; if (t > 1) k += knife(74, 352, 62, .8) + flip(knife(74, 352, 62, .8)); if (t > 2) k += knife(62, 34, -58, .85) + flip(knife(62, 34, -58, .85));
  return r + top + half + edge + flip(half + edge) + rim + k;
}
// the cowl that looks over the edge: 150 wide, the card's edge at 84
function cowl(held) {
  const eye = held ? '#ffe95a' : '#4b3a86', body = `<path d="M22 86Q20 56 42 44L22 2Q50 18 62 38L72 37L100 -2Q104 24 99 46Q124 56 126 86Z" fill="#120a26" ${ink(3.4)}/>`;
  return `<g transform="translate(1 4)">${held ? `<path d="M22 86Q20 56 42 44L22 2Q50 18 62 38L72 37L100 -2Q104 24 99 46Q124 56 126 86" fill="none" stroke="#a78bff" stroke-width="7" opacity=".55" filter="url(#glow)"/>` : ''}${body}` + poly([[25, 7], [50, 24], [58, 38], [47, 44]], '#3d2785') + poly([[29, 12], [48, 27], [50, 38], [45, 40]], '#8f6bff') + poly([[98, 6], [100, 26], [95, 46], [80, 40]], '#241453') + poly([[96, 10], [80, 38], [74, 38]], '#8f6bff') + poly([[30, 80], [33, 62], [48, 48], [62, 42], [56, 58], [44, 66]], '#3d2785') + poly([[36, 64], [50, 50], [60, 46], [50, 58]], '#c9b6ff') + poly([[116, 84], [112, 64], [98, 52], [104, 70]], '#3d2785')
    + (held ? `<g filter="url(#glow)" opacity=".9">${poly([[40, 66], [66, 78], [48, 78]], '#ffd400')}${poly([[108, 66], [82, 78], [100, 78]], '#ffd400')}</g>` : '') + poly(held ? [[40, 63], [67, 78], [48, 79]] : [[42, 71], [66, 78], [48, 77]], eye, ink(1.6)) + poly(held ? [[108, 63], [81, 78], [100, 79]] : [[106, 71], [82, 78], [100, 77]], eye, ink(1.6)) + (held ? poly([[48, 69], [60, 76], [52, 76]], '#fff') + poly([[100, 69], [88, 76], [96, 76]], '#fff') : '') + poly([[70, 70], [78, 70], [76, 86], [72, 86]], '#2c1a63') + '</g>';
}

/* ── Oathless: the wolf has it in its jaws */
function wolf(t) {
  seed = 5; const C = RIM[t] || '#c4243c'; let r = '', teeth = '';
  // fur in long shards, lying back from the mouth
  const side = [];
  const shard = (a, w, len, lean, c) => poly([at[3](a - w / 2, -4), at[3](a + w / 2, -4), at[3](a + lean, len)], c, ink(2.6)) + poly([at[3](a - w / 2 + 2, 2), at[3](a + 1, 2), at[3](a + lean * .9, len - 5)], t ? C : '#8a1f36', `opacity="${t ? .85 : .9}"`);
  let fur = ''; for (let i = 0; i < 8; i++) fur += shard(S + 13 + i * 26, 40, i % 2 ? 40 : 26, i % 2 ? 26 : 20, i % 2 ? '#2a0f1c' : '#1b0a14'); fur += shard(N - S + 16, 38, 34, 20, '#2a0f1c') + shard(S - 12, 38, 38, -14, '#2a0f1c') + shard(S - 34, 34, 34, -34, '#1b0a14');
  const ear = `<path d="M42 78L20 40L26 2L62 24L${S + 1} 36L${S + 1} ${E + 6}L52 ${E + 6}Z" fill="#1b0a14"/><path d="M42 78L20 40L26 2L62 24L${S} 36" fill="none" ${ink(3.4)}/>` + poly([[29, 9], [54, 28], [50, 46], [33, 42]], '#8a1f36') + poly([[31, 14], [46, 28], [44, 40], [36, 36]], '#e0394f') + poly([[62, 28], [S + 1, 40], [S + 1, 43], [60, 42]], '#4a1a2c');
  const jawL = `<path d="M40 330L34 366Q56 398 ${S + 1} 388L${S + 1} ${N - E - 6}L46 ${N - E - 6}Z" fill="#1b0a14"/><path d="M40 330L34 366Q56 398 ${S} 388" fill="none" ${ink(3.4)}/>` + poly([[40, 366], [60, 383], [S + 1, 382], [S + 1, 376], [64, 374]], '#4a1a2c');
  const back = `<rect x="${E - 9}" y="60" width="15" height="290" fill="#1b0a14"/>`;
  r += fur + back + flip(fur + back);
  r += poly([[S - 1, 36], [N - S + 1, 36], [N - S + 1, E + 7], [S - 1, E + 7]], '#1b0a14') + line([[S - 1, 36], [N - S + 1, 36]], INK, 3.4) + poly([[S - 1, 40], [N - S + 1, 40], [N - S + 1, 43], [S - 1, 43]], '#4a1a2c');
  r += poly([[S - 1, N - E - 7], [N - S + 1, N - E - 7], [N - S + 1, 388], [S - 1, 388]], '#1b0a14') + line([[S - 1, 388], [N - S + 1, 388]], INK, 3.4) + poly([[S - 1, 376], [N - S + 1, 376], [N - S + 1, 382], [S - 1, 382]], '#4a1a2c');
  r += ear + jawL + flip(ear + jawL);
  // gums, then teeth: seven to a side between the corners, and a fang near each corner
  r += `<rect x="52" y="${E}" width="296" height="9" fill="#d3122a"/><rect x="52" y="${E}" width="296" height="3" fill="#ff5468"/><rect x="52" y="${N - E - 9}" width="296" height="9" fill="#d3122a"/><rect x="52" y="${N - E - 3}" width="296" height="3" fill="#7d0a1a"/>`;
  const tooth = (x, w, l, up) => { const y = up ? N - E - 4 : E + 4, d = up ? -1 : 1; return poly([[x - w / 2, y], [x + w / 2, y], [x + 1, y + l * d]], '#fff6e4', ink(2.4)) + poly([[x + 1, y + d], [x + w / 2 - 1.500, y + d], [x + 1, y + (l - 4) * d]], '#d8b999'); };
  for (let i = 0; i < 8; i++) { teeth += tooth(S + 13 + i * 26, 20, i % 2 ? 15 : 19, 0) + tooth(S + 13 + i * 26, 18, i % 2 ? 12 : 16, 1); }
  const fang = tooth(78, 26, 36, 0) + tooth(59, 14, 18, 0) + tooth(76, 24, 31, 1) + tooth(58, 13, 15, 1); teeth += fang + flip(fang);
  // rarer: the fur is lit along its edge, and a Legendary wolf burns
  let rim = ''; if (t) { const e = line([[20, 40], [26, 2], [62, 24], [S, 36]], C, 2.8) + line([[34, 366], [52, 385], [S, 388]], C, 2.8); rim = e + flip(e) + line([[S, 36], [N - S, 36]], C, 2.8) + line([[S, 388], [N - S, 388]], C, 2.8); }
  if (t > 2) { let f = ''; for (let i = 0; i < 9; i++) { const a = 92 + i * 27, q = (x, d) => at[3](x, d).map(v => v.toFixed(1)).join(' '); f += [['#ff5fd6', 1], ['#ffb347', .68], ['#fff3c4', .4]].map(([c, k]) => `<path d="M${q(a - 13 * k, 4)}Q${q(a - 2, 24 * k)} ${q(a + 26 * k, 47 * k)}Q${q(a + 14 * k, 26 * k)} ${q(a + 17 * k, 4)}Z" fill="${c}"/>`).join(''); } fur = ''; r = f + flip(f) + r; }
  return r + rim + teeth;
}
// brow, eyes and nose above the card: 170 wide, the card's edge at 58
function brow(held) {
  const e = held ? '#ffd23c' : '#9c2438';
  const half = `<path d="M85 62L85 13L74 24L68 14L58 28L46 16L42 31L26 24L27 38L8 36L18 48L4 62Z" fill="#1b0a14"/><path d="M85 13L74 24L68 14L58 28L46 16L42 31L26 24L27 38L8 36L18 48L4 62" fill="none" ${ink(3.4)}/>` + poly([[70, 21], [74, 30], [72, 44], [62, 38], [60, 32]], '#4a1a2c') + poly([[48, 23], [54, 32], [50, 38], [42, 36]], '#4a1a2c') + poly([[30, 31], [40, 37], [28, 42], [22, 40]], '#4a1a2c') + poly([[85, 20], [85, 46], [77, 44], [78, 28]], '#c4243c')
    + poly([[26, 41], [66, 45], [74, 58], [40, 60], [28, 50]], '#0d0a14') + (held ? `<g filter="url(#glow)">${poly([[28, 42], [70, 57], [42, 59]], '#ff7a1c')}</g>` : '') + poly(held ? [[27, 41], [71, 57], [44, 60], [33, 52]] : [[36, 52], [68, 57], [44, 58]], e, ink(1.8)) + (held ? poly([[45, 48], [51, 50.500], [49, 59], [44, 57]], '#b3122a') + poly([[34, 46], [42, 49], [38, 52]], '#fff') : '');
  return `<g>${half}<g transform="translate(170 0) scale(-1 1)">${half}</g>${poly([[85, 20], [85, 46], [93, 44], [92, 28]], '#8a1f36')}<path d="M69 50L101 50L95 62L75 62Z" fill="#0d0a14" ${ink(2)}/>` + poly([[73, 52], [83, 52], [80, 56], [75, 56]], '#6b5a6a') + '</g>';
}

/* ── version B and C of each: other shapes altogether */
const LAMP = ['#8d8798', '#5fe08a', '#5fa8ff', '#ff5fd6'];
// Talus B: a steel sign, chamfered, with the buttons of his coat for bolts and hazard paint on the top and the foot
function steel(t) {
  const C = LAMP[t]; let r = `<path d="M66 18L334 18L382 66L382 334L334 382L66 382L18 334L18 66ZM60 ${E + 10}L${E + 10} 60L${E + 10} 340L60 ${N - E - 10}L340 ${N - E - 10}L${N - E - 10} 340L${N - E - 10} 60L340 ${E + 10}Z" fill-rule="evenodd" fill="#565266" ${ink(4)}/>`;
  for (const [y, k] of [[21, 1], [357, 0]]) for (let i = 0; i < 12; i++) { const x = S + i * 208 / 12; r += poly([[x, y + 22], [x + 17.4, y + 22], [x + 17.4 + 9, y], [x + 9, y]].map(p => [Math.min(N - S, Math.max(S, p[0])), p[1]]), i % 2 ? '#1a1118' : '#ff8a1c'); }
  r += poly([[66, 21], [S, 21], [S, 43], [60, 43]], '#ff8a1c') + poly([[N - S, 21], [334, 21], [340, 43], [N - S, 43]], '#1a1118') + poly([[60, 357], [S, 357], [S, 379], [66, 379]], '#ff8a1c') + poly([[N - S, 357], [340, 357], [334, 379], [N - S, 379]], '#1a1118');
  r += line([[S, 45], [N - S, 45]], INK, 3) + line([[S, 355], [N - S, 355]], INK, 3) + poly([[22, 68], [30, 72], [30, 328], [22, 332]], '#b9b4c8') + poly([[30, 72], [36, 74], [36, 326], [30, 328]], '#8a8599') + poly([[366, 70], [378, 66], [378, 334], [366, 330]], '#2f2c3d') + line([[E + 6, 66], [E + 6, 334]], t ? C : '#d9d5e4', 3) + line([[N - E - 6, 66], [N - E - 6, 334]], t ? C : '#77728a', 3);
  const bolt = (x, y, R) => `<g transform="translate(${x} ${y})"><circle r="${R}" fill="#2f2c3d" ${ink(4)}/><circle r="${R - 4}" fill="#a9a3bb"/><path d="M0 0L${-R + 4} -4A${R - 4} ${R - 4} 0 0 1 -4 ${-R + 4}Z" fill="#fff"/><path d="M0 0L${R - 4} 3A${R - 4} ${R - 4} 0 0 1 3 ${R - 4}Z" fill="#fff" opacity=".7"/><path d="M0 0L6 ${-R + 5}A${R - 4} ${R - 4} 0 0 1 ${R - 5} -5Z" fill="#5d5870"/><path d="M0 0L-6 ${R - 5}A${R - 4} ${R - 4} 0 0 1 ${-R + 5} 5Z" fill="#5d5870"/><circle r="${R * .32}" fill="${t ? C : '#d9d5e4'}" ${ink(2)}/></g>`;
  for (const [x, y] of [[52, 52], [348, 52], [52, 348], [348, 348]]) r += bolt(x, y, 25); for (let i = 0; i < 4; i++) for (const x of [29, 372]) r += `<circle cx="${x}" cy="${122 + i * 52}" r="5.500" fill="#d9d5e4" ${ink(2.4)}/>`;
  return r;
}
// Talus C: the comet itself. Black rock, burning on the outside
function meteor(t) {
  seed = 19; const hot = [['#ff5a1c', '#ff9a2e', '#ffe08a'], ['#1d9c4c', '#5fe08a', '#dcffe6'], ['#1f5fe0', '#5fb4ff', '#e2f3ff'], ['#c4149a', '#ff5fd6', '#ffe3f8']][t]; let r = '';
  for (const [n, k] of [[0, 1], [1, .7], [2, .4]]) for (let s = 0; s < 4; s++) for (let i = 0; i < 7; i++) { const a = E + 4 + i * 52 - 8, up = [1.15, .62, .5, .62][s], q = (x, d) => at[s](x, d).map(v => v.toFixed(1)).join(' '), dir = s === 1 ? -1 : 1, h = (i % 2 ? 40 : 28) * up * k + 8; r += `<path d="M${q(a - 28 * k, 2)}Q${q(a - 22 * k, h * .62)} ${q(a + (i % 2 ? 14 : -4) * dir * k, h + 4)}Q${q(a + 3 * k, h * .55)} ${q(a + 28 * k, 2)}Z" fill="${hot[n]}"/>`; }
  const o = [], m = []; for (let s = 0; s < 4; s++) for (let i = 0; i < 12; i++) { const a = [E, 70, S, 122, 148, 174, 200, 226, 252, 278, N - S, 330][i], f = a === S || a === N - S; o.push(at[s](a, i ? f ? 9 : rnd(2, 16) : 8)); m.push(at[s](i ? a : E + 8, f ? -9 : rnd(-14, -6))); }
  for (let i = 0; i < o.length; i++) { const j = (i + 1) % o.length; r += poly([o[i], o[j], m[j], m[i]], ['#2a2230', '#3d3344', '#1c1622'][Math.floor(rnd(3))]); }
  r += `<path d="M${P(o).replaceAll(' ', 'L')}ZM${P(m.slice().reverse()).replaceAll(' ', 'L')}Z" fill="none" ${ink(3.4)}/>` + line([...m, m[0]], hot[1], 3);
  for (let i = 0; i < 26; i++) { const s = i % 4, a = rnd(60, 340); r += line([at[s](a, 9), at[s](a + rnd(-8, 8), 0), at[s](a + rnd(-12, 12), -8)], hot[i % 2 + 1], 2.6); }
  return r;
}
// Nightveil B: the stone of a gothic window. The arch over it is a piece of its own, as wide as the card
function stone(t) {
  const C = RIM[t] || '#a78bff'; const col = `<path d="M22 72L22 340L12 352L12 392L70 392L70 352L60 340L60 72Z" fill="#241a45" ${ink(3.4)}/>` + poly([[25, 72], [33, 72], [33, 340], [25, 340]], '#8f7bd6') + poly([[33, 72], [42, 72], [42, 340], [33, 340]], '#4b3a86') + line([[54, 72], [54, 340]], C, 3) + poly([[15, 355], [67, 355], [67, 362], [15, 362]], '#8f7bd6') + poly([[15, 370], [67, 370], [67, 389], [15, 389]], '#3a2b6e') + poly([[12, 62], [70, 62], [64, 78], [18, 78]], '#6a57b0', ink(3)) + poly([[17, 65], [40, 65], [38, 70], [19, 70]], '#c9b6ff');
  let foot = `<rect x="68" y="${N - E - 8}" width="264" height="48" fill="#241a45"/><path d="M68 ${N - E - 8}H332M68 392H332" ${ink(3.4)} fill="none"/><rect x="68" y="${N - E - 5}" width="264" height="6" fill="#8f7bd6"/>`; for (let i = 0; i < 8; i++) foot += `<path d="M${S + 3 + i * 26} 388V376A10 12 0 0 1 ${S + 23 + i * 26} 376V388Z" fill="${t ? C : '#5a48a0'}" opacity=".75" ${ink(2)}/>`;
  return foot + col + flip(col) + `<rect x="60" y="${E - 3}" width="280" height="10" fill="#241a45"/>`;
}
function arch(t) {
  const C = RIM[t] || '#a78bff', W = 400, H = 120; let r = `<path d="M4 120V104Q90 92 150 48Q184 24 200 2Q216 24 250 48Q310 92 396 104V120Z" fill="#241a45" ${ink(4)}/><path d="M34 118Q120 100 170 56Q190 40 200 24Q210 40 230 56Q280 100 366 118Z" fill="#0d0720" ${ink(3)}/>` + line([[8, 105], [90, 86], [150, 50], [184, 24], [199, 6]], '#8f7bd6', 4) + `<path d="M40 117Q122 100 172 58Q191 41 200 28Q209 41 228 58Q278 100 360 117" fill="none" stroke="${C}" stroke-width="3"/>`;
  const pane = ['#5a32d6', '#7d4dff', '#3b2aa8', '#a13bd0', '#2f55c8']; for (let i = 0; i < 10; i++) { const a = -Math.PI + i * Math.PI / 5, b = a + Math.PI / 5; r += `<path d="M200 82L${200 + Math.cos(a) * 34} ${82 + Math.sin(a) * 34}A34 34 0 0 1 ${200 + Math.cos(b) * 34} ${82 + Math.sin(b) * 34}Z" fill="${t ? C : pane[i % 5]}" fill-opacity="${t ? .35 + i % 3 * .25 : 1}" ${ink(2.6)}/>`; }
  for (const d of [1, -1]) for (const [x, y, k] of [[56, 100, 1], [92, 106, .8], [122, 110, .6]]) r += poly([[200 + d * x, y - 16 * k], [200 + d * (x + 14 * k), y], [200 + d * x, y + 10 * k], [200 + d * (x - 14 * k), y]], t ? C : pane[Math.round(x) % 5], ink(2.4));
  r += `<circle cx="200" cy="82" r="15" fill="#efe8ff" ${ink(3)}/><circle cx="206" cy="78" r="12" fill="#2a1466"/>`;
  return r + [[200, 0], [60, 92], [340, 92]].map(([x, y]) => poly([[x - 5, y + 10], [x, y - 8 + 8], [x + 5, y + 10], [x, y + 16]], '#c9b6ff', ink(2))).join('');
}
// Nightveil C: a playing card between two long daggers, points down
function blades(t) {
  const C = RIM[t] || '#a78bff';
  const d = `<path d="M26 88L26 ${N - S}L38 392L50 ${N - S}L50 88Z" fill="#cfd6f2" ${ink(3.4)}/><path d="M39 88L50 88L50 ${N - S}L38 388Z" fill="#6f79ad"/>` + line([[31, 94], [31, 312], [36, 366]], '#fff', 2.4) + `<path d="M2 68L20 76H56L74 68L66 91H10Z" fill="${t ? C : '#6a48dc'}" ${ink(3.4)}/>` + poly([[10, 74], [22, 79], [54, 79], [50, 83], [16, 83]], '#fff', 'opacity=".5"') + `<path d="M29 26H47L50 76H26Z" fill="#241453" ${ink(3.4)}/>` + [34, 45, 56, 67].map(y => line([[29, y + 5], [47, y - 3]], '#8f6bff', 3)).join('') + `<circle cx="38" cy="18" r="14" fill="${t ? C : '#a78bff'}" ${ink(3.4)}/><path d="M38 9A9 9 0 1 0 46 22A8 8 0 0 1 38 9Z" fill="#fff" opacity=".85"/>`;
  const bar = `<path d="M52 ${E - 4}H348V${E + 4}H52ZM52 ${N - E - 4}H348V${N - E + 4}H52Z" fill="#120a26" ${ink(2.4)}/>` + line([[52, E], [348, E]], C, 2.4) + line([[52, N - E], [348, N - E]], C, 2.4);
  return bar + d + flip(d);
}
// Oathless B: the shrine gate. The rope across it is a piece of its own
function gate(t) {
  const C = t ? RIM[t] : '#ffd98a'; const post = `<path d="M30 58L26 372H62L58 58Z" fill="#c4141f" ${ink(3.4)}/>` + poly([[33, 60], [41, 60], [38, 368], [29, 368]], '#ff5a4e') + poly([[52, 60], [57, 60], [60, 368], [52, 368]], '#6e0a14') + `<path d="M18 354H70V394H18Z" fill="#1b1420" ${ink(3.4)}/>` + poly([[22, 358], [66, 358], [66, 364], [22, 364]], '#6b5a6a') + (t ? line([[45, 70], [44, 350]], C, 3) : '');
  const horn = `<path d="M0 6Q48 28 ${S + 1} 28V40H12Z" fill="#1b1420"/><path d="M12 40H${S + 1}V58H20Z" fill="#c4141f"/><path d="M${S} 28Q48 28 0 6L20 58H${S}" fill="none" ${ink(3.6)}/>` + line([[14, 40], [S, 40]], INK, 2.6) + poly([[20, 43], [S + 1, 43], [S + 1, 47], [21, 47]], '#ff5a4e') + line([[10, 14], [50, 29], [S, 32]], C, 3);
  const top = `<rect x="${S}" y="28" width="208" height="12" fill="#1b1420"/><rect x="${S}" y="40" width="208" height="18" fill="#c4141f"/><rect x="${S}" y="43" width="208" height="4" fill="#ff5a4e"/><path d="M${S} 28H${N - S}M${S} 58H${N - S}M${S} 40H${N - S}" ${ink(2.8)} fill="none"/>` + line([[S, 32], [N - S, 32]], C, 3);
  const foot = `<rect x="66" y="${N - E - 5}" width="268" height="10" fill="#1b1420"/>` + line([[66, N - E], [334, N - E]], C, 2.4);
  return foot + post + flip(post) + top + horn + flip(horn);
}
function rope(t) {
  let r = ''; const y = x => 14 + 26 * Math.sin(Math.PI * x / 400), zig = (x, k) => { const Y = y(x) + 6, w = 11 * k; return `<path d="M${x - w} ${Y}L${x + w} ${Y - 1}L${x + w * .8} ${Y + 15 * k}L${x + w * 1.700} ${Y + 14 * k}L${x + w * 1.500} ${Y + 32 * k}L${x + w * 2.300} ${Y + 31 * k}L${x + w * 1.400} ${Y + 52 * k}L${x + w * .2} ${Y + 48 * k}L${x + w * .6} ${Y + 33 * k}L${x - w * .4} ${Y + 32 * k}L${x} ${Y + 16 * k}L${x - w} ${Y + 16 * k}Z" fill="#fffaf0" ${ink(2.8)}/>` + poly([[x + w * .3, Y + 16 * k], [x + w * .8, Y + 15 * k], [x + w * .5, Y + 31 * k], [x + w * .1, Y + 31 * k]], t ? RIM[t] : '#d8c9b0'); };
  for (const [x, k] of [[62, .8], [150, 1], [262, 1], [344, .8]]) r += zig(x, k * .95);
  const l = []; for (let x = 0; x <= 400; x += 10) l.push([x, y(x)]); r += line(l, INK, 22) + line(l, '#d9b36a', 16) + line(l.map(p => [p[0], p[1] - 4]), '#f6dc9c', 4); for (let x = 6; x < 400; x += 13) r += line([[x - 5, y(x) + 7], [x + 5, y(x) - 7]], '#7d5a24', 2.6); return r;
}
// Oathless C: a banner hung from a drawn katana, with a cut tail
function scroll(t) {
  const C = t ? RIM[t] : '#d9a441';
  const hilt = `<path d="M0 30L58 26V44L0 48Z" fill="#1b1420" ${ink(3.4)}/>` + [8, 22, 36, 50].map(x => poly([[x - 5, 38], [x + 1, 31], [x + 7, 37], [x + 1, 44]], '#fff6ec', ink(1.8))).join('') + `<path d="M58 12L68 10V60L58 58Z" fill="${C}" ${ink(3.4)}/>` + poly([[69, 27], [80, 27], [80, 43], [69, 43]], '#e8b64a', ink(2.4)) + `<path d="M80 28H${S + 1}V42H80Z" fill="#e8ecfb"/>` + line([[80, 28], [S, 28]], INK, 3) + line([[80, 42], [S, 42]], INK, 3) + poly([[80, 36], [S + 1, 36], [S + 1, 41], [80, 41]], '#8f98c9');
  const blade = `<rect x="${S}" y="28" width="208" height="14" fill="#e8ecfb"/><rect x="${S}" y="36" width="208" height="5" fill="#8f98c9"/><path d="M${S} 28H${N - S}M${S} 42H${N - S}" ${ink(3)} fill="none"/><rect x="${S}" y="30.500" width="208" height="2" fill="#fff"/>`;
  const tip = `<path d="M${N - S - 1} 28L352 26Q382 22 398 6Q396 34 356 42L${N - S - 1} 42Z" fill="#e8ecfb"/><path d="M${N - S} 28L352 26Q382 22 398 6Q396 34 356 42L${N - S} 42" fill="none" ${ink(3)}/>` + poly([[N - S - 1, 36], [354, 35], [388, 22], [356, 41], [N - S - 1, 41]], '#8f98c9');
  const cloth = `<path d="M34 42H60V${N - E - 8}H${S + 1}V${N - E + 6}L64 374L34 396Z" fill="#b3122a"/><path d="M34 42V396L64 374L${S} ${N - E + 6}" fill="none" ${ink(3.4)}/>` + line([[41, 46], [41, 380], [63, 364], [S, 350 - 4]], C, 3) + poly([[50, 46], [56, 46], [56, 340], [50, 340]], '#6e0a1c') + line([[60, 44], [60, 344]], INK, 2.4);
  const tail = `<path d="M${S} ${N - E - 8}H${N - S}V${N - E + 6}L200 396L${S} ${N - E + 6}Z" fill="#b3122a"/><path d="M${S} ${N - E + 6}L200 396L${N - S} ${N - E + 6}" fill="none" ${ink(3.4)}/>` + line([[S, N - E - 2], [200, 384], [N - S, N - E - 2]], C, 3);
  return tail + cloth + flip(cloth) + blade + hilt + tip + [70, 330].map(x => `<path d="M${x - 7} 24H${x + 7}V56H${x - 7}Z" fill="#d3122a" ${ink(2.8)}/>`).join('');
}

/* ── what the cards come in with (src/ui/entrance.js): the wolf in two pieces that turn on (130, 214), and the comet's rock */
const tusk = (x, y, w, l) => poly([[x - w / 2, y], [x + w / 2, y], [x + w * .12, y + l]], '#fff6e4', ink(3)) + poly([[x + w * .12, y + Math.sign(l) * 2], [x + w / 2 - 2, y + Math.sign(l) * 2], [x + w * .12, y + l * .8]], '#d8b999');
function skull() {
  const w = [[372, 26], [330, 30], [262, 22], [206, 22], [166, 20], [300, 18], [234, 16]]; let r = '';
  r += `<path d="M150 216L392 190L396 176L150 180Z" fill="#7d0a1a"/>`; for (const [x, l] of [[372, 50], [338, 24], [306, 30], [272, 22], [240, 28], [208, 22], [178, 20]]) r += tusk(x, 184 + (392 - x) * .06, x === 372 ? 30 : 24, l);
  r += `<path d="M130 220L96 262L88 226L44 256L52 214L4 226L34 186L0 170L42 150L14 116L60 118L46 76L88 92L84 4L132 66L156 74L176 18L206 82L262 104L330 112L392 126L408 144L400 170L392 188L300 194L210 200L160 212Z" fill="#b3122a" ${ink(6)}/>`;
  r += poly([[90, 22], [124, 68], [112, 88], [96, 84]], '#4d0614') + poly([[176, 34], [198, 82], [172, 80], [164, 74]], '#4d0614') + poly([[206, 86], [262, 107], [330, 115], [390, 128], [402, 144], [330, 134], [250, 128], [196, 112]], '#ff4a5e') + poly([[212, 88], [262, 107], [320, 113], [260, 114]], '#ffb3a8') + poly([[150, 208], [210, 196], [300, 190], [392, 184], [396, 170], [300, 172], [214, 170], [170, 184]], '#6e0a1c');
  for (const l of [[[62, 122], [120, 112], [96, 136]], [[48, 152], [110, 142], [84, 168]], [[42, 186], [106, 174], [82, 200]], [[62, 212], [116, 200], [98, 228]]]) r += poly(l, '#6e0a1c'); for (const l of [[[66, 98], [128, 100], [100, 112]], [[30, 124], [84, 128], [60, 138]], [[14, 172], [62, 164], [46, 180]]]) r += poly(l, '#ff4a5e');
  r += poly([[372, 122], [394, 126], [408, 144], [402, 158], [378, 150]], INK) + poly([[380, 128], [394, 132], [398, 140], [384, 138]], '#6b5a6a') + poly([[196, 118], [262, 140], [256, 152], [214, 148]], INK) + `<g filter="url(#glow)">${poly([[206, 126], [256, 142], [220, 146]], '#ffb020')}</g>` + poly([[204, 124], [258, 142], [218, 147]], '#ffe95a') + poly([[230, 134], [240, 137], [236, 146], [226, 146]], '#b3122a') + line([[300, 138], [340, 146], [330, 156]], '#6e0a1c', 4) + line([[286, 148], [320, 158]], '#6e0a1c', 4);
  return `<g transform="translate(6 4)">${r}</g>`;
}
function jaw() {
  let r = ''; for (const [x, l] of [[352, -46], [322, -20], [292, -26], [262, -18], [232, -24], [204, -18]]) r += tusk(x, 238 + (x - 200) * .13, x === 352 ? 26 : 22, l);
  r += `<path d="M130 208L170 226L250 236L372 256L380 274L346 296L252 288L196 296L188 280L150 292L152 268L112 274L122 246L92 244Z" fill="#b3122a" ${ink(6)}/>` + poly([[176, 230], [250, 240], [368, 259], [366, 266], [250, 252], [190, 244]], '#ff4a5e') + poly([[196, 288], [252, 280], [340, 288], [368, 274], [300, 270], [220, 266]], '#6e0a1c') + poly([[126, 218], [168, 238], [150, 258], [128, 246]], '#6e0a1c');
  return `<g transform="translate(6 4)">${r}</g>`;
}
function rock() {
  return `<path d="M20 74L30 34L62 12L104 16L134 44L140 86L116 124L72 138L34 116Z" fill="#665c5c" ${ink(6)}/>` + poly([[24, 74], [32, 38], [62, 18], [70, 52], [48, 84]], '#d9cfc0') + poly([[62, 18], [102, 21], [112, 50], [70, 52]], '#fff6e6') + poly([[70, 52], [112, 50], [104, 92], [74, 100], [48, 84]], '#a1968a') + poly([[24, 74], [48, 84], [40, 112]], '#a1968a') + line([[62, 12], [70, 52], [48, 84], [58, 110], [44, 122]], '#ff8a1c', 5) + line([[70, 52], [104, 92], [138, 84]], '#ff8a1c', 5) + line([[74, 100], [104, 92], [112, 124]], '#ffd257', 4) + line([[62, 14], [70, 52], [104, 92]], '#ffe9a0', 2);
}

const defs = `<defs><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feOffset/></filter><filter id="glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="5"/></filter></defs>`;
const jobs = []; for (let t = 0; t < 4; t++) for (const [n, f] of [['talus', talus], ['nightveil', night], ['oathless', wolf]]) jobs.push([`${n}-${t}`, N, N, f(t)]);
jobs.push(['talus-held', 56, 112, fingers()]); for (const [k, h] of [['look', 0], ['held', 1]]) jobs.push([`nightveil-${k}`, 150, 92, cowl(h)], [`oathless-${k}`, 170, 64, brow(h)]);
for (let t = 0; t < 4; t++) jobs.push([`talus-b${t}`, N, N, steel(t)], [`talus-c${t}`, N, N, meteor(t)], [`nightveil-b${t}`, N, N, stone(t)], [`nightveil-arch${t}`, 400, 122, arch(t)], [`nightveil-c${t}`, N, N, blades(t)], [`oathless-b${t}`, N, N, gate(t)], [`oathless-rope${t}`, 400, 100, rope(t)], [`oathless-c${t}`, N, N, scroll(t)]);
jobs.push(['bite-skull', 420, 300, skull()], ['bite-jaw', 420, 310, jaw()], ['comet', 156, 150, rock()]);
const b = await chromium.launch(), p = await b.newPage(); fs.mkdirSync(OUT, {recursive: true});
for (const [name, w, h, body] of jobs) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}">${defs}${body}</svg>`;
  const url = await p.evaluate(async ([s, w, h]) => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); await i.decode(); const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', .86); }, [svg, w, h]);
  const buf = Buffer.from(url.split(',')[1], 'base64'); fs.writeFileSync(new URL(name + '.webp', OUT), buf); console.log(name, buf.length);
}
await b.close();
