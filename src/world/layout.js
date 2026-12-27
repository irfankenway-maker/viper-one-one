// The plan of Port Meridian: where the land ends, where streets run, how high things are. No drawing here, so flight, enemies and tests can use it too.
export const QUAY = 3.2, HALF = 4096;
export const rand = (s) => { let a = s >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const fbm = (x, y, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += vnoise(x, y) * a; x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return s / .94; };
export const mid = (x) => 46 * Math.sin(x / 760) * ss(150, 700, Math.abs(x));                                    // middle of the strait; straight where the bridge stands
export const BR = { half: 172, deck: 21, ramp: 215, wide: 13 };                                                     // the bridge at x = 0: strait half width, deck height, ramp length, half deck width
// metres to the water, positive on land
export function coast(x, z) {
  const w = BR.half + ss(-800, -2700, x) * 1500 + 250 * ss(1350, 1750, x) * (1 - ss(2650, 3050, x)) - 70 * ss(3000, 4300, x);
  const a = Math.abs(z - mid(x) - 120 * ss(1350, 1750, x) * (1 - ss(2650, 3050, x))) - w, b = x + 2560 + 210 * Math.sin(z / 830 + 1) + 90 * Math.sin(z / 310) + ss(1800, 5000, Math.abs(z)) * 500; const k = 60, h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25;
}
export function ground(x, z) {                                                                                         // height of the bare land
  const c = coast(x, z), far = Math.max(Math.abs(x), Math.abs(z)); if (c < 0 && far > HALF - 200) return -14; const d = Math.max(ss(2500, 5200, Math.abs(z)), ss(3000, 5600, x)); if (d <= 0) return QUAY;
  const r = 1 - Math.abs(fbm(x / 2900 + 3, z / 2900, 5) * 2 - 1), m = fbm(x / 6100, z / 6100 + 7, 3); const near = ss(30, 1500, c); return QUAY + d * near * (r * r * 640 * (.35 + m) + 60 * fbm(x / 700, z / 700, 3)) * (1 + .9 * ss(5000, 14000, Math.hypot(x, z)));
}
// ---------- streets: straight lines, unevenly spaced. {c: middle, h: half width of the road, k: 0 street, 1 avenue, 2 main avenue}
function lines(seed, from, to, lo, hi, main) { const r = rand(seed), L = [{ c: 0, h: main, k: 2 }]; for (const s of [1, -1]) { let p = 0, n = 0; while (p < (s > 0 ? to : -from)) { p += lo + r() * (hi - lo); n++; L.push({ c: s * p, h: n % 4 === 0 ? 11 : 6.6 + (r() < .3 ? 1.6 : 0), k: n % 4 === 0 ? 1 : 0 }); } } return L.sort((a, b) => a.c - b.c); }
export const NS = lines(11, -2700, 3300, 128, 205, 13), EW0 = lines(23, -3200, 3200, 140, 215, 9).filter((l) => l.k !== 2);
// the quay roads on both sides of the strait run at the foot of the ramps
export const EW = [...EW0.filter((l) => Math.abs(l.c) > 470), { c: -400, h: 11, k: 1 }, { c: 400, h: 11, k: 1 }, { c: -228, h: 7, k: 0 }, { c: 228, h: 7, k: 0 }].sort((a, b) => a.c - b.c);
export const near = (L, v) => { let lo = 0, hi = L.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m].c < v) lo = m; else hi = m; } return Math.abs(L[lo].c - v) < Math.abs(L[hi].c - v) ? L[lo] : L[hi]; };
const g2 = (x, z, a, b, r) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r));
export const tallness = (x, z) => 26 + 250 * g2(x, z, 820, -1330, 560) + 120 * g2(x, z, 1250, -900, 430) + 190 * g2(x, z, -760, 1330, 520) + 90 * g2(x, z, 640, 1050, 600) + 60 * g2(x, z, -1300, -1200, 700);
export const inCity = (x, z) => coast(x, z) > 24 && x < 3150 && Math.abs(z) < 2900 && ground(x, z) < QUAY + 9;
export const PORT = { x0: 1480, x1: 2900, z0: 560, z1: 1000 };

export function SKIP(x, z) { return Math.abs(x) < 62 && Math.abs(z) < 470 || x > PORT.x0 && x < PORT.x1 && z > PORT.z0 - 80 && z < PORT.z1; }                 // nothing is built around the ramps and in the harbour yard
// ---------- blocks and lots
export function plan() {
  const r = rand(77), B = [], P = [], SW = 4.2;
  for (let i = 0; i < NS.length - 1; i++) for (let j = 0; j < EW.length - 1; j++) {
    const x0 = NS[i].c + NS[i].h + SW, x1 = NS[i + 1].c - NS[i + 1].h - SW, z0 = EW[j].c + EW[j].h + SW, z1 = EW[j + 1].c - EW[j + 1].h - SW, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; if (x1 - x0 < 24 || z1 - z0 < 24) continue;
    const T = tallness(cx, cz), u = r(); if (!inCity(cx, cz)) continue; const park = Math.hypot(cx + 560, cz + 900) < 210 || Math.hypot(cx - 200, cz - 1250) < 170 || u < .05 && T < 120, lot = !park && u > .945; if (park || lot) { P.push({ x0, x1, z0, z1, park }); continue; }
    const cut = (a, b, c, d, n) => {
      const w = b - a, h = d - c, big = T > 150 ? 78 : T > 70 ? 66 : 56; if (n < 4 && (w > big || h > big) && Math.max(w, h) > 26) { const f = .38 + r() * .24; if (w > h) { const m = a + w * f; cut(a, m, c, d, n + 1); cut(m, b, c, d, n + 1); } else { const m = c + h * f; cut(a, b, c, m, n + 1); cut(a, b, m, d, n + 1); } return; }
      const e = T > 90 ? 1.5 + r() * 3 : r() < .6 ? .4 : 2 + r() * 2; a += e; b -= e; c += e; d -= e; const X = (a + b) / 2, Z = (c + d) / 2; if (b - a < 11 || d - c < 11 || SKIP(X, Z)) return; if ([[a, c], [b, c], [a, d], [b, d]].some(([p, q]) => coast(p, q) < 30)) return; if (r() < .035) return;
      let H = tallness(X, Z) * (.42 + Math.pow(r(), 1.7) * 1.25); if (Math.abs(X) < 230 && Z < -180 && Z > -1150) H = Math.min(H, 20 + r() * 22); if (Math.abs(X) < 200 && Z > 180 && Z < 900) H = Math.min(H, 24 + r() * 24); H = Math.max(9, Math.min(H, Math.min(b - a, d - c) * 8.5)); B.push({ x0: a, x1: b, z0: c, z1: d, h: H, s: r(), t: T });
    }; cut(x0, x1, z0, z1, 0);
  }
  // two towers everybody can find their way by
  const top = (x, z, h, kind) => { let b = null, m = 1e9; for (const q of B) { const d = Math.hypot((q.x0 + q.x1) / 2 - x, (q.z0 + q.z1) / 2 - z) - Math.min(q.x1 - q.x0, q.z1 - q.z0) * 3; if (d < m) { m = d; b = q; } } if (b) { b.h = h; b.kind = kind; } }; top(820, -1330, 388, 'spire'); top(-760, 1330, 262, 'crown'); top(1130, -1080, 305, 'taper'); top(560, -1560, 282, 'slab');
  return { B, P };
}
// ---------- what can be hit: a grid of building boxes
export class Solids {
  constructor() { this.g = new Map(); this.n = 128; } key(i, j) { return i * 4096 + j; }
  add(b) { const n = this.n; for (let i = Math.floor(b.x0 / n); i <= Math.floor(b.x1 / n); i++) for (let j = Math.floor(b.z0 / n); j <= Math.floor(b.z1 / n); j++) { const k = this.key(i, j); let a = this.g.get(k); if (!a) this.g.set(k, a = []); a.push(b); } }
  at(x, z, pad = 0) { const a = this.g.get(this.key(Math.floor(x / this.n), Math.floor(z / this.n))); let h = 0; if (a) for (const b of a) if (x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad && b.h > h) h = b.h; return h; }
  hit(p, r = 0) { const a = this.g.get(this.key(Math.floor(p.x / this.n), Math.floor(p.z / this.n))); if (a) for (const b of a) if (p.y < b.h + r && p.y > (b.y0 || 0) - r && p.x > b.x0 - r && p.x < b.x1 + r && p.z > b.z0 - r && p.z < b.z1 + r) return b; return null; }
}
export const deckAt = (z) => { const a = Math.abs(z); return a < BR.half + 8 ? BR.deck : a < BR.half + 8 + BR.ramp ? BR.deck + (QUAY - BR.deck) * ss(0, 1, (a - BR.half - 8) / BR.ramp) : QUAY; };   // height of the road at x = 0
export const { B: BUILD, P: PARKS } = plan();
export const solids = new Solids(); for (const b of BUILD) solids.add(b);
export const top = (x, z, pad = 0) => Math.max(coast(x, z) > 0 || Math.max(Math.abs(x), Math.abs(z)) > HALF ? ground(x, z) : 0, solids.at(x, z, pad));
