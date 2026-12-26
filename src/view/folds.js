// Creases for what the fighters wear, as one small picture that repeats. The 3D view lays it over the body and lets it push the light up and down,
// and because the light is cut into hard steps, every crease comes out as an inked shadow with a bright ridge beside it, like the drawn cels.
// red: cloth, half grey is flat · green: hair, strand by strand · blue: the thin line along a ridge that catches the light
export function makeFolds(N = 512) {
  let s = 41; const R = (a = 0, b = 1) => a + (b - a) * ((s = s * 16807 % 2147483647) / 2147483647);
  const sheet = base => { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', {willReadFrequently: true}); g.fillStyle = base; g.fillRect(0, 0, N, N); return g; };
  // a stroke with pointed ends, drawn again on the far side of every border it crosses
  const stroke = (g, x, y, len, w, lean, bow, col) => { g.fillStyle = col; for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { const X = x + ox, Y = y + oy, mx = X + lean * .5 + bow, my = Y + len / 2; if (X > N + 120 || X < -120 || Y > N || Y + len < 0) continue; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(mx + w, my, X + lean, Y + len); g.quadraticCurveTo(mx - w, my - len * .06, X, Y); g.fill(); } };
  const cloth = sheet('#808080'), hair = sheet('#808080'), ridge = sheet('#000');
  // big folds first, then the small ones that run off them
  for (const [n, w0, w1, l0, l1] of [[9, 20, 36, 280, 500], [11, 10, 17, 160, 300], [10, 5, 8, 80, 160]]) for (let i = 0; i < n; i++) { const x = (i + R(-.3, .3)) / n * N, y = R(0, N), w = R(w0, w1), len = R(l0, l1), lean = R(-60, 60), bow = R(-26, 26); stroke(cloth, x, y, len, w, lean, bow, i % 3 ? '#303030' : '#444'); stroke(cloth, x - w * 1.25, y + len * .05, len * .8, w * .6, lean, bow, '#c4c4c4'); if (w > 6) stroke(ridge, x - w * 1.3, y + len * .12, len * .6, w * .2, lean, bow, '#fff'); }
  for (let i = 0; i < 130; i++) stroke(hair, R(0, N), R(0, N), R(160, 420), R(3, 9), R(-24, 24), R(-12, 12), ['#383838', '#c8c8c8', '#5a5a5a', '#e0e0e0'][i % 4]);
  const [a, b, c] = [cloth, hair, ridge].map(g => g.getImageData(0, 0, N, N)); for (let i = 0; i < a.data.length; i += 4) { a.data[i + 1] = b.data[i]; a.data[i + 2] = c.data[i]; } cloth.putImageData(a, 0, 0); return cloth.canvas;
}
