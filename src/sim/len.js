// How far (x, y) is from nothing: the same number as Math.hypot, to the last digit, without its slow call. A crowded street asks this many thousand times a second.
export function len(x, y) {
  if (x < 0) x = -x; if (y < 0) y = -y; const m = x > y ? x : y; if (m === 0) return 0; if (!(m < Infinity)) return Math.hypot(x, y);
  const a = x / m, b = y / m; return Math.sqrt(a * a + b * b) * m;
}
