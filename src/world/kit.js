// Shapes that the landmarks and houses are put together from. A Kit writes into a Bag, moved and turned to where it stands.
// kinds of surface in the city shader: 0 windows, 1 flat roof, 2 trim and metal, 3 light, 4 roof tiles, 5 dark glass, 6 stone, 7 pool, 8 green, 9 solar, 10 seats, 11 road
export const K = { roof: 1, trim: 2, light: 3, tile: 4, glass: 5, stone: 6, pool: 7, green: 8, solar: 9, seats: 10, road: 11 };
const norm = (a, b, c) => { const l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
export class Kit {
  constructor(bag, x = 0, y = 0, z = 0, yaw = 0, s = 1) { this.g = bag; this.at(x, y, z, yaw, s); }
  at(x, y, z, yaw = 0, s = 1) { this.x = x; this.y = y; this.z = z; this.c = Math.cos(yaw); this.n = Math.sin(yaw); this.s = s; return this; }
  p(a) { const x = a[0] * this.s, z = a[2] * this.s; return [this.x + x * this.c + z * this.n, this.y + a[1] * this.s, this.z - x * this.n + z * this.c]; }
  d(a) { return [a[0] * this.c + a[2] * this.n, a[1], -a[0] * this.n + a[2] * this.c]; }
  // four corners, counter-clockwise from outside; the normal is worked out from them
  quad(a, b, c, d, col, kind = 2, uv, info) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], e = Math.hypot(...v) < 1e-3 || Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]) < 1e-3 ? w : v, n = norm(u[1] * e[2] - u[2] * e[1], u[2] * e[0] - u[0] * e[2], u[0] * e[1] - u[1] * e[0]);
    const W = Math.hypot(...u) * this.s, H = Math.hypot(...e) * this.s; uv = uv || [[0, 0], [W, 0], [W, H], [0, H]]; this.g.q(this.p(a), this.p(b), this.p(c), this.p(d), this.d(n), ...uv, info || [7, 40, 0, 0], col, kind);
  }
  // the same, seen from both sides
  leaf(a, b, c, d, col, kind = 2) { this.quad(a, b, c, d, col, kind); this.quad(b, a, d, c, col, kind); }
  box(x0, y0, z0, x1, y1, z1, col, kind = 2, info, bottom = false) {
    const q = (...a) => this.quad(...a, col, kind, null, info); q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]); q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], col, kind === 0 ? 1 : kind, null, info); if (bottom) q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
  }
  // walls with windows around a ring of points, bays and floors fitted to the wall. S: a row of STYLES
  walls(P, y0, y1, st, S, col, seed = 60, shop = 0, Q = P, bare = 0 /* bit by bit: walls without windows */) { this.g.part = Math.min(wide(P), y1 - y0) * this.s; const n = P.length, fl = Math.max(1, Math.round((y1 - y0) / S[1])) * S[1]; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], c = Q[(i + 1) % n], d = Q[i], w = Math.hypot(b[0] - a[0], b[1] - a[1]); if (w < .05) continue; if (bare >> i & 1) { this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], col, K.stone); continue; } const u = Math.max(1, Math.round(w / S[0])) * S[0]; this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], col, 0, [[0, 0], [u, 0], [u, fl], [0, fl]], [st, seed, shop, 0]); } this.g.part = 0; }
  cap(P, y, col, kind = 1, seed = 60) { const k = P.map((p) => { const w = this.p([p[0], y, p[1]]); return this.g.v(...w, w[0], w[2], 0, 1, 0, [7, seed, 0, 0], col, kind); }); const w = wide(P) * this.s; for (let i = 1; i < k.length - 1; i++) { this.g.i.push(k[0], k[i], k[i + 1]); this.g.z.push(w); } }
  // a turned shape: profile of [radius, height] from the bottom up; ex and ez stretch it to an ellipse; a0..a1 a part of the turn; inside: seen from within
  lathe(P, n, col, kind = 2, { cx = 0, cz = 0, ex = 1, ez = 1, a0 = 0, a1 = 6.283185, info = [7, 40, 0, 0], inside = false, pick = null } = {}) {
    let len = 0; const sg = inside ? -1 : 1, em = (ex + ez) / 2, big = Math.max(...P.map((q) => q[0])) * 2 * Math.min(ex, ez) * this.s; for (let j = 0; j + 1 < P.length; j++) {
      const [r0, y0] = P[j], [r1, y1] = P[j + 1], h = Math.hypot((r1 - r0) * em, y1 - y0); if (h < 1e-4) continue; const m = [(y1 - y0) / h, -(r1 - r0) * em / h], rows = [];
      for (let e = 0; e < 2; e++) { const r = e ? r1 : r0, y = e ? y1 : y0, row = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, c = Math.cos(a), s = Math.sin(a), l = Math.hypot(c / ex, s / ez), D = this.d(norm(c / ex / l * m[0], m[1], s / ez / l * m[0])); row.push(this.g.v(...this.p([cx + c * r * ex, y, cz + s * r * ez]), (a1 - a0) * i / n * Math.max(r0, r1) * em, len + e * h, D[0] * sg, D[1] * sg, D[2] * sg, info, pick ? pick(i / n, j) : col, kind)); } rows.push(row); }
      for (let i = 0; i < n; i++) { const a = rows[0][i], b = rows[0][i + 1], c = rows[1][i + 1], d = rows[1][i]; inside ? this.g.i.push(a, b, c, a, c, d) : this.g.i.push(a, c, b, a, d, c); this.g.z.push(big, big); } len += h; }
  }
  // a square bar between two points, t thick at a and t2 at b
  bar(a, b, t, col, kind = 2, t2 = t) { const d = norm(b[0] - a[0], b[1] - a[1], b[2] - a[2]), u = Math.abs(d[1]) > .95 ? [1, 0, 0] : [0, 1, 0], s = norm(d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]), w = [s[1] * d[2] - s[2] * d[1], s[2] * d[0] - s[0] * d[2], s[0] * d[1] - s[1] * d[0]], C = [[-1, -1], [1, -1], [1, 1], [-1, 1]], at = (p, [i, j], h) => p.map((v, k) => v + (s[k] * i + w[k] * j) * h / 2); for (let i = 0; i < 4; i++) { const e = C[i], f = C[(i + 1) % 4]; this.quad(at(a, f, t), at(a, e, t), at(b, e, t2), at(b, f, t2), col, kind); } }
  // a pitched roof over a box; ax: 0 the ridge runs along x, 1 along z. Returns the ridge height
  gable(x0, x1, z0, z1, y, h, ax, col, wall, o = .35, kind = 4, wk = 6) {
    if (ax) { const m = (x0 + x1) / 2, k = h * o / (m - x0); this.quad([x1 + o, y - k, z1 + o], [x1 + o, y - k, z0 - o], [m, y + h, z0 - o], [m, y + h, z1 + o], col, kind); this.quad([x0 - o, y - k, z0 - o], [x0 - o, y - k, z1 + o], [m, y + h, z1 + o], [m, y + h, z0 - o], col, kind); this.quad([x0, y, z1], [x1, y, z1], [m, y + h, z1], [m, y + h, z1], wall, wk); this.quad([x1, y, z0], [x0, y, z0], [m, y + h, z0], [m, y + h, z0], wall, wk); }
    else { const m = (z0 + z1) / 2, k = h * o / (m - z0); this.quad([x0 - o, y - k, z1 + o], [x1 + o, y - k, z1 + o], [x1 + o, y + h, m], [x0 - o, y + h, m], col, kind); this.quad([x1 + o, y - k, z0 - o], [x0 - o, y - k, z0 - o], [x0 - o, y + h, m], [x1 + o, y + h, m], col, kind); this.quad([x1, y, z1], [x1, y, z0], [x1, y + h, m], [x1, y + h, m], wall, wk); this.quad([x0, y, z0], [x0, y, z1], [x0, y + h, m], [x0, y + h, m], wall, wk); }
    return y + h;
  }
  // four slopes that meet in a point or, with t > 0, in a flat top
  hip(x0, x1, z0, z1, y, h, t, col, kind = 4, o = .3) { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, a = Math.max(.02, (x1 - x0) / 2 * t), b = Math.max(.02, (z1 - z0) / 2 * t), A = rectP(x0 - o, x1 + o, z0 - o, z1 + o), B = rectP(cx - a, cx + a, cz - b, cz + b); for (let i = 0; i < 4; i++) { const p = A[i], q = A[(i + 1) % 4], r = B[(i + 1) % 4], s = B[i]; this.quad([p[0], y, p[1]], [q[0], y, q[1]], [r[0], y + h, r[1]], [s[0], y + h, s[1]], col, kind); } if (t > .05) this.cap(B, y + h, col); }
  // a round roof along x between z0 and z1, seen from above and below
  vault(x0, x1, z0, z1, y, h, n, col, kind = 2, info) { this.g.part = Math.min(z1 - z0, x1 - x0) * this.s; const c = (z0 + z1) / 2, R = (z1 - z0) / 2, L = x1 - x0; let len = 0; for (let i = 0; i < n; i++) { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, A = [c + Math.cos(a) * R, y + Math.sin(a) * h], B = [c + Math.cos(b) * R, y + Math.sin(b) * h], w = Math.hypot(A[0] - B[0], A[1] - B[1]), uv = [[0, len], [L, len], [L, len + w], [0, len + w]]; this.quad([x0, A[1], A[0]], [x1, A[1], A[0]], [x1, B[1], B[0]], [x0, B[1], B[0]], col, kind, uv, info); this.quad([x1, A[1], A[0]], [x0, A[1], A[0]], [x0, B[1], B[0]], [x1, B[1], B[0]], col, kind, uv, info); len += w; } this.g.part = 0; }
  // the round end of a vault; dir: which way along x it looks
  fan(x, z0, z1, y, h, n, col, kind, dir) { this.g.part = Math.min(z1 - z0, h) * this.s; const c = (z0 + z1) / 2, R = (z1 - z0) / 2, C = [x, y, c]; for (let i = 0; i < n; i++) { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, A = [x, y + Math.sin(a) * h, c + Math.cos(a) * R], B = [x, y + Math.sin(b) * h, c + Math.cos(b) * R]; dir < 0 ? this.quad(C, A, B, B, col, kind) : this.quad(C, B, A, A, col, kind); } this.g.part = 0; }
  // a flat round plate facing along (dx, 0, dz)
  disc(x, y, z, r, dx, dz, col, kind, n = 16) { this.g.part = r * 2 * this.s; const u = [dz, -dx], C = [x, y, z], q = (t) => [x + u[0] * Math.cos(t) * r, y + Math.sin(t) * r, z + u[1] * Math.cos(t) * r]; for (let i = 0; i < n; i++) { const a = q(i / n * 6.2832), b = q((i + 1) / n * 6.2832); this.quad(C, a, b, b, col, kind); } this.g.part = 0; }
}
// the narrower side of the box around a ring of points
const wide = (P) => { const s = (k) => Math.max(...P.map((p) => p[k])) - Math.min(...P.map((p) => p[k])); return Math.max(.05, Math.min(s(0), s(1))); };
export const rectP = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
