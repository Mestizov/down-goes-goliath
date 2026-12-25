// A hash grid over the foes, rebuilt every step. Queries write into a reused list.
import {len as dist} from './len.js';
const C = 72, N = 64, M = N - 1;
export class Grid {
  constructor() { this.head = new Int32Array(N * N).fill(-1); this.next = new Int32Array(2048); this.items = []; this.maxR = 0; }
  build(foes) {
    this.head.fill(-1); foes = this.items = foes.slice(); this.maxR = 0;
    if (this.next.length < foes.length) this.next = new Int32Array(foes.length * 2);
    for (let i = 0; i < foes.length; i++) { const f = foes[i], k = ((Math.floor(f.y / C) & M) * N) + (Math.floor(f.x / C) & M); this.next[i] = this.head[k]; this.head[k] = i; if (f.r > this.maxR) this.maxR = f.r; }
  }
  // every living foe whose body touches the circle
  circle(x, y, r, out) {
    out.length = 0; const R = r + this.maxR, x0 = Math.floor((x - R) / C), x1 = Math.floor((x + R) / C), y0 = Math.floor((y - R) / C), y1 = Math.floor((y + R) / C);
    if (x1 - x0 >= N || y1 - y0 >= N) { for (const f of this.items) if (!f.dead) { const dx = f.x - x, dy = f.y - y, q = r + f.r; if (dx * dx + dy * dy <= q * q) out.push(f); } return out; }
    for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++)
      for (let i = this.head[((gy & M) * N) + (gx & M)]; i >= 0; i = this.next[i]) { const f = this.items[i]; if (f.dead) continue; const dx = f.x - x, dy = f.y - y, q = r + f.r; if (dx * dx + dy * dy <= q * q) out.push(f); }
    return out;
  }
  // every living foe touching a line of width w
  line(x, y, ang, len, w, out) {
    const c = Math.cos(ang), s = Math.sin(ang), mx = x + c * len / 2, my = y + s * len / 2; this.circle(mx, my, len / 2 + w / 2, out);
    let n = 0; for (const f of out) { const dx = f.x - x, dy = f.y - y, a = dx * c + dy * s, b = Math.abs(-dx * s + dy * c); if (a > -f.r && a < len + f.r && b < w / 2 + f.r) out[n++] = f; }
    out.length = n; return out;
  }
  cone(x, y, ang, r, arc, out) {
    this.circle(x, y, r, out); if (arc >= 6.2) return out; let n = 0;
    for (const f of out) { const dx = f.x - x, dy = f.y - y, d = dist(dx, dy) || 1; let a = Math.atan2(dy, dx) - ang; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) <= arc / 2 + Math.asin(Math.min(1, f.r / d))) out[n++] = f; }
    out.length = n; return out;
  }
}
