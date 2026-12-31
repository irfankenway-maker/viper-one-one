// The plan of Port Meridian: where the land ends, where streets run, how high things are. No drawing here, so flight, enemies and tests can use it too.
export const QUAY = 3.2, HALF = 4096;
export const rand = (s) => { let a = s >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const fbm = (x, y, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += vnoise(x, y) * a; x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return s / .94; };
export const mid = (x) => 46 * Math.sin(x / 760) * ss(150, 700, Math.abs(x));                                    // middle of the strait; straight where the bridge stands
export const BR = { half: 172, deck: 21, ramp: 215, wide: 13 };                                                     // the bridge at x = 0: strait half width, deck height, ramp length, half deck width
// the airport stands on an island of its own in the bay, joined to the city by a causeway
export const AIR = { x0: -3790, x1: -2950, z0: 400, z1: 2480, run: -3650, half: 23, taxi: -3490, road: -2990, way: 2185, wide: 24 };
const slab = (x, z, x0, x1, z0, z1, r) => { const a = Math.min(x - x0, x1 - x), b = Math.min(z - z0, z1 - z); return a < r && b < r ? r - Math.hypot(r - a, r - b) : Math.min(a, b); };
// ---------- a second map stands beside this one. Whoever asks about the land gets the answer of the map that is in use; null is the city (desert_layout.js, world.js)
export let LAND = null;
// ---------- the ground of an enemy base: a levelled field with sloping sides that a raid lays over hill or sea (raid.js). Without a raid there is none
export let PAD = null; export const setPad = (p) => { PAD = p; };
export const bare = (fn) => { const p = PAD; PAD = null; try { return fn(); } finally { PAD = p; } };                 // asks about the land as it is without any base
const off = (x, z) => Math.hypot(Math.max(PAD.x0 - x, 0, x - PAD.x1), Math.max(PAD.z0 - z, 0, z - PAD.z1));
// metres to the water, positive on land
export function coast(x, z) { if (LAND) return LAND.coast ? LAND.coast(x, z) : 900; const c = coast0(x, z); if (!PAD?.sea || c > 0) return c; const d = off(x, z) - (PAD.h - QUAY) / PAD.k; return Math.max(c, d > 0 ? -d : 4 + Math.min(60, -d)); }
function coast0(x, z) { const c = shore(x, z); return x > -2150 || z < -200 || z > 3000 ? c : Math.max(c, slab(x, z, AIR.x0, AIR.x1, AIR.z0, AIR.z1, 90), slab(x, z, AIR.x1 - 40, -2380, AIR.way - AIR.wide, AIR.way + AIR.wide, 1)); }
function shore(x, z) {
  const w = BR.half + ss(-800, -2700, x) * 1500 + 250 * ss(1350, 1750, x) * (1 - ss(2650, 3050, x)) - 70 * ss(3000, 4300, x);
  const a = Math.abs(z - mid(x) - 120 * ss(1350, 1750, x) * (1 - ss(2650, 3050, x))) - w, b = x + 2560 + 210 * Math.sin(z / 830 + 1) + 90 * Math.sin(z / 310) + ss(1800, 5000, Math.abs(z)) * 500; const k = 60, h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25;
}
// how much of a beach the shore is: 0 a quay wall, 1 a full strip of sand. The same sum stands in the ground shader
export const beach = (x, z) => LAND || x > -1700 || x < -2940 ? 0 : Math.max(ss(1500, 1660, z) * ss(60, 150, Math.abs(z - AIR.way)), ss(1330, 1500, -z));
export const SAND = 26;
export function ground(x, z) { if (!PAD) return ground0(x, z); const d = off(x, z), h = PAD.h - d * PAD.k; return d > 260 ? ground0(x, z) : PAD.sea ? Math.max(coast0(x, z) > 0 ? ground0(x, z) : -14, h) : Math.max(ground0(x, z), h); }
function ground0(x, z) { if (LAND) return LAND.ground(x, z);                                                                                         // height of the bare land
  const c = coast(x, z), far = Math.max(Math.abs(x), Math.abs(z)); if (c < 0 && far > HALF - 200) return -14; const d = Math.max(ss(2500, 5200, Math.abs(z)), ss(3000, 5600, x)); if (d <= 0) return QUAY;
  const r = 1 - Math.abs(fbm(x / 2900 + 3, z / 2900, 5) * 2 - 1), m = fbm(x / 6100, z / 6100 + 7, 3); const near = ss(30, 1500, c); const h = d * near * (r * r * 640 * (.35 + m) + 60 * fbm(x / 700, z / 700, 3)) * (1 + .9 * ss(5000, 14000, Math.hypot(x, z)));
  const k = ss(45, 260, h); if (k <= 0) return QUAY + h; const a = x + 130 * vnoise(x / 310 + 9, z / 310), b = z + 130 * vnoise(x / 290, z / 290 + 5), rg = (s) => 1 - Math.abs(2 * vnoise((a * .8 + b * .6) / s, (b * .8 - a * .6) / s) - 1);   // ribs and gullies on the slopes
  return QUAY + h + k * ((rg(470) - .55) * 120 + (rg(205) - .55) * 46);
}
// height of the land as it is drawn: straight between the points of a 64 m grid (32 m in the desert)
export function land(x, z) { const C = LAND ? LAND.cell : 64, u = (x + HALF) / C, v = (z + HALF) / C, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, at = (a, b) => Math.max(QUAY, ground(a * C - HALF, b * C - HALF)); return f + g < 1 ? at(i, j) * (1 - f - g) + at(i + 1, j) * f + at(i, j + 1) * g : at(i + 1, j + 1) * (f + g - 1) + at(i + 1, j) * (1 - g) + at(i, j + 1) * (1 - f); }
// ---------- streets: straight lines, unevenly spaced. {c: middle, h: half width of the road, k: 0 street, 1 avenue, 2 main avenue}
function lines(seed, from, to, lo, hi, main) { const r = rand(seed), L = [{ c: 0, h: main, k: 2 }]; for (const s of [1, -1]) { let p = 0, n = 0; while (p < (s > 0 ? to : -from)) { p += lo + r() * (hi - lo); n++; L.push({ c: s * p, h: n % 4 === 0 ? 11 : 6.6 + (r() < .3 ? 1.6 : 0), k: n % 4 === 0 ? 1 : 0 }); } } return L.sort((a, b) => a.c - b.c); }
const A2 = 1001;                                                                                                      // the street that crosses the second bridge
export const NS = lines(11, -2700, 3300, 128, 205, 13).map((l) => Math.abs(l.c - A2) < 2 ? { ...l, h: 11, k: 1 } : l), EW0 = lines(23, -3200, 3200, 140, 215, 9).filter((l) => l.k !== 2);
// the quay roads on both sides of the strait run at the foot of the ramps
export const EW = [...EW0.filter((l) => Math.abs(l.c) > 470), { c: -400, h: 11, k: 1 }, { c: 400, h: 11, k: 1 }, { c: -228, h: 7, k: 0 }, { c: 228, h: 7, k: 0 }].sort((a, b) => a.c - b.c);
export const near = (L, v) => { let lo = 0, hi = L.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m].c < v) lo = m; else hi = m; } return Math.abs(L[lo].c - v) < Math.abs(L[hi].c - v) ? L[lo] : L[hi]; };
const g2 = (x, z, a, b, r) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r)), in_ = (R, x, z, p = 0) => x > R.x0 - p && x < R.x1 + p && z > R.z0 - p && z < R.z1 + p;
export const tallness = (x, z) => LAND ? 0 : 26 + 250 * g2(x, z, 820, -1330, 560) + 120 * g2(x, z, 1250, -900, 430) + 190 * g2(x, z, -760, 1330, 520) + 90 * g2(x, z, 640, 1050, 600) + 60 * g2(x, z, -1300, -1200, 700);
export const inCity = (x, z) => LAND ? LAND.inCity(x, z) : coast(x, z) > 24 && x > -2850 && x < 3150 && Math.abs(z) < 2900 && ground(x, z) < QUAY + 9;
export const PORT = { x0: 1480, x1: 2900, z0: 560, z1: 1000 };
// the second bridge: a steel arch at x = 1001. n and s are where its ramps touch the ground
export const BR2 = { x: near(NS, A2).c, wide: 11, deck: 21, a: -134, b: 223, n: -350, s: 386, top: 98 };
export const deck2At = (z) => z > BR2.a && z < BR2.b ? BR2.deck : BR2.deck + (QUAY - BR2.deck) * ss(0, 1, z < 0 ? (BR2.a - z) / (BR2.a - BR2.n) : (z - BR2.b) / (BR2.s - BR2.b));

// ---------- big places that swallow whole blocks: no streets run through them. Edges are the kerbs around them
const zone = (id, x0, x1, z0, z1) => { const a = near(NS, x0), b = near(NS, x1), c = near(EW, z0), d = near(EW, z1); return { id, x0: a.c + a.h, x1: b.c - b.h, z0: c.c + c.h, z1: d.c - d.h }; };
export const ZONES = [zone('stadium', -1257, -799, -931, -589), zone('power', 2028, 2531, -752, -400), zone('rail', 167, 1374, 1797, 2185), zone('square', -957, -799, 677, 889), zone('hotel', 1001, 1374, -400, -228)];
// where a side fight can stand, and the two streets that cross there
export const crossAt = (x, z) => { if (LAND) return LAND.openAt(x, z) ? [{ c: x, h: 9 }, { c: z, h: 9 }] : null; const l = near(NS, x), e = near(EW, z); return !inCity(l.c, e.c) || coast(l.c, e.c) < 45 || tallness(l.c, e.c) > 110 || zoneAt(l.c, e.c, 40) ? null : [l, e]; };
export const zoneAt = (x, z, p = 0) => LAND ? LAND.zoneAt(x, z, p) : ZONES.find((q) => in_(q, x, z, p)) || (x < AIR.x1 + 60 && coast(x, z) > 0 ? AIR : null);
// where the pieces of the landmarks stand; the drawing and the collision both read this
export const LM = {
  bowl: { x: -1106, z: -760, rx: 124, rz: 102, h: 40 }, cool: [[2106, -668], [2212, -668]], hall: { x0: 2278, x1: 2430, z0: -724, z1: -660, h: 30 }, boiler: { x0: 2300, x1: 2400, z0: -660, z1: -634, h: 52 }, stacks: [[2458, -700], [2490, -700]],
  station: { x0: 200, x1: 226, z0: 1812, z1: 1944 }, shed: { x0: 226, x1: 420, z0: 1818, z1: 1938 }, line: { z: 1876, x0: 1150, up: 1360, x1: 3260, y: QUAY + 9 },
  church: { x: -878, z0: 780, z1: 868 }, needle: { x: 254, z: 1290, h: 318 }, sails: [{ x: 1125, z: -318 }, { x: 1255, z: -318 }],
  terminal: { x0: -3150, x1: -3070, z0: 1240, z1: 1800 }, ctrl: { x: -3060, z: 1120 }, hangars: [[-3080, 520], [-3080, 610], [-3080, 700]],
};
const KEEP = [{ x0: -62, x1: 62, z0: -470, z1: 470 }, { x0: PORT.x0, x1: PORT.x1, z0: PORT.z0 - 80, z1: PORT.z1 }, { x0: BR2.x - 24, x1: BR2.x + 24, z0: BR2.n - 14, z1: BR2.s + 10 }, { x0: LM.line.up - 60, x1: LM.line.x1, z0: LM.line.z - 15, z1: LM.line.z + 15 }];
export function SKIP(x, z, p = 0) { return KEEP.some((k) => in_(k, x, z, p)); }                 // nothing is built around the ramps, in the harbour yard and under the railway

// ---------- what kind of town stands here
export const OLD = { x0: -1257, x1: -466, z0: 400, z1: 1029 };
export function district(x, z) {
  if (in_(OLD, x, z)) return 'old'; if (x > 1420 && (z < -228 && z > -1150 || z > 990 && z < 1399) || x > 1374 && x < 2100 && z > 1600 && z < 2185) return 'works';
  const T = tallness(x, z); if (T > 112) return z < 0 ? 'glass' : 'bank'; if (T > 58) return 'mid'; const s = coast(x, z); if (s < 210) return 'shore';
  if (x < -1420 && z > 1400 || x > 1700 && z > 1500 && z < 2350 || x < -1300 && z < -1690) return 'estate'; if (Math.abs(z) > 1940 || x > 2330) return 'terrace'; return 'court';
}
// ---------- battlefields: flat open ground. spots: x, z, yaw (0 looks to -z, like the jet); road: a way in for a column; guard: what is worth protecting stands here
const grid = (X, Z, yaw) => Z.flatMap((z, j) => X.map((x, i) => [x + (j % 2) * 9, z, yaw + ((i * 7 + j * 5) % 5 - 2) * .11]));
export const SITES = [
  { id: 'stadium', name: 'Harbour Bowl', x: -888, z: -760, r: 200, spots: grid([-950, -912, -874, -836], [-892, -848, -676, -632], -1.57), road: [[-605, -1539], [-605, -752], [-799, -752], [-850, -752]], guard: [-950, -760] },
  { id: 'power', name: 'Northgate Power Station', x: 2280, z: -520, r: 240, spots: grid([2070, 2140, 2210, 2350, 2420, 2490], [-548, -496, -444], 1.57), road: [[1374, -752], [2028, -752], [2028, -575], [2062, -575]], guard: [2284, -600] },
  { id: 'airport', name: 'Meridian Airport', x: -3300, z: 800, r: 320, spots: grid([-3400, -3340, -3280, -3220], [520, 600, 680, 860, 940, 1020], -1.57), road: [[-1727, 2185], [AIR.road, 2185], [AIR.road, 780], [-3150, 780]], guard: [-3180, 780] },
  { id: 'rail', name: 'Central Goods Yard', x: 900, z: 2070, r: 280, spots: grid([600, 680, 760, 1000, 1080, 1160], [2010, 2070, 2130], 0), road: [[-605, 2185], [0, 2185], [670, 2185], [670, 2150], [700, 2150]], guard: [880, 2000] },
];
const capAt = (x, z) => { let h = 1e9; for (const s of SITES) h = Math.min(h, 17 + Math.max(0, Math.hypot(x - s.x, z - s.z) - s.r) * .13); return h; };

// ---------- blocks and lots. Each lot: a box of ground, a height, a district and the kind of house that stands on it
export function plan() {
  const r = rand(77), B = [], P = [], K = [], SW = 4.2, rr = (a, b) => a + r() * (b - a);
  const put = (x0, x1, z0, z1, h, d, kind, o) => {
    const X = (x0 + x1) / 2, Z = (z0 + z1) / 2; if (x1 - x0 < 6 || z1 - z0 < 6 || KEEP.some((k) => x1 > k.x0 && x0 < k.x1 && z1 > k.z0 && z0 < k.z1)) return; for (const [p, q] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [X, Z]]) if (coast(p, q) < 30) return;
    if (Math.abs(X) < 230 && Z < -180 && Z > -1150) h = Math.min(h, 20 + r() * 22); if (Math.abs(X) < 200 && Z > 180 && Z < 900) h = Math.min(h, 24 + r() * 24); h = Math.min(h, capAt(X, Z)); B.push({ x0, x1, z0, z1, h: Math.max(6, h), s: r(), t: tallness(X, Z), d, kind, ...o });
  };
  // four rows of houses around a yard; a row that would stand in the water is left out, so the yard opens to the sea
  const ring = (x0, x1, z0, z1, dp, h, d, o) => { const g = r() < .35 ? rr(5, 12) : 0, m = (x0 + x1) / 2 + rr(-12, 12); put(x0, x1, z0, z0 + dp, h * rr(.9, 1.1), d, 'row', { ax: 0, ...o }); if (g) { put(x0, m - g, z1 - dp, z1, h * rr(.9, 1.1), d, 'row', { ax: 0, ...o }); put(m + g, x1, z1 - dp, z1, h * rr(.9, 1.1), d, 'row', { ax: 0, ...o }); } else put(x0, x1, z1 - dp, z1, h * rr(.9, 1.1), d, 'row', { ax: 0, ...o }); put(x0, x0 + dp, z0 + dp, z1 - dp, h * rr(.85, 1.1), d, 'row', { ax: 1, ...o }); put(x1 - dp, x1, z0 + dp, z1 - dp, h * rr(.85, 1.1), d, 'row', { ax: 1, ...o }); };
  const cut = (a, b, c, d, n, big, f) => { const w = b - a, h = d - c; if (n < 4 && (w > big || h > big) && Math.max(w, h) > 26) { const t = rr(.38, .62); if (w > h) { const m = a + w * t; cut(a, m, c, d, n + 1, big, f); cut(m, b, c, d, n + 1, big, f); } else { const m = c + h * t; cut(a, b, c, m, n + 1, big, f); cut(a, b, m, d, n + 1, big, f); } } else f(a, b, c, d); };
  for (let i = 0; i < NS.length - 1; i++) for (let j = 0; j < EW.length - 1; j++) {
    const x0 = NS[i].c + NS[i].h + SW, x1 = NS[i + 1].c - NS[i + 1].h - SW, z0 = EW[j].c + EW[j].h + SW, z1 = EW[j + 1].c - EW[j + 1].h - SW, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, h = z1 - z0; if (w < 24 || h < 24) continue;
    const T = tallness(cx, cz), u = r(), D = district(cx, cz); if (!inCity(cx, cz) || zoneAt(cx, cz)) continue; const park = Math.hypot(cx + 560, cz + 900) < 210 || Math.hypot(cx - 200, cz - 1250) < 170 || u < .05 && T < 120 && D !== 'works', lot = !park && u > .955 && D !== 'old'; if (park || lot) { P.push({ x0, x1, z0, z1, park }); K.push([i, j, park ? 1 : 2]); continue; }
    if (D === 'old') { K.push([i, j, 5]); const nx = Math.max(1, Math.round(w / 62)), nz = Math.max(1, Math.round(h / 58)), al = 4.4; for (let p = 0; p < nx; p++) for (let q = 0; q < nz; q++) { const j1 = rr(-3, 3), j2 = rr(-3, 3); ring(x0 + w * p / nx + (p ? al / 2 : 0), x0 + w * (p + 1) / nx - (p < nx - 1 ? al / 2 : 0) + (p < nx - 1 ? 0 : 0), z0 + h * q / nz + (q ? al / 2 : 0), z0 + h * (q + 1) / nz - (q < nz - 1 ? al / 2 : 0), rr(9.5, 12), rr(10, 16), D); } }
    else if (D === 'court') { K.push([i, j, 3]); const hh = rr(15, 24), split = Math.max(w, h) > 150 && r() < .6; if (split) { if (w > h) { const m = cx + rr(-14, 14); ring(x0, m - 5, z0, z1, 13, hh, D); ring(m + 5, x1, z0, z1, 13, hh * rr(.85, 1.15), D); } else { const m = cz + rr(-14, 14); ring(x0, x1, z0, m - 5, 13, hh, D); ring(x0, x1, m + 5, z1, 13, hh * rr(.85, 1.15), D); } } else { ring(x0, x1, z0, z1, 14, hh, D); if (r() < .6 && w > 100 && h > 100) put(cx - 14, cx + 14, cz - 24, cz + 24, rr(8, 15), D, 'hall'); } }
    else if (D === 'terrace') { K.push([i, j, 3]); const ax = w > h ? 0 : 1, len = ax ? h : w, dep = ax ? w : h, n = Math.max(2, Math.round(dep / 36)), st = dep / n; for (let q = 0; q < n; q++) { const o = st * (q + .5) + (q % 2 ? -1 : 1) * st * .16, gap = rr(.3, .7) * len; for (const [s, e] of r() < .75 ? [[0, gap - 4], [gap + 4, len]] : [[0, len]]) { if (r() < .06) continue; const H = rr(6.5, 9.5); ax ? put(x0 + o - 4.6, x0 + o + 4.6, z0 + s, z0 + e, H, D, 'row', { ax: 1 }) : put(x0 + s, x0 + e, z0 + o - 4.6, z0 + o + 4.6, H, D, 'row', { ax: 0 }); } } }
    else if (D === 'estate') { K.push([i, j, 3]); const m = r(); if (m < .4) { const n = Math.max(2, Math.floor(w / 44)); for (let q = 0; q < n; q++) { const X = x0 + w * (q + .5) / n, H = rr(28, 48), l = h * rr(.32, .42); put(X - 7, X + 7, z0 + 6, z0 + 6 + l, H, D, 'slab', { ax: 1 }); put(X - 7, X + 7, z1 - 6 - l, z1 - 6, H * rr(.6, 1.1), D, 'slab', { ax: 1 }); } } else if (m < .75) { const n = Math.max(2, Math.floor(h / 48)); for (let q = 0; q < n; q++) { const Z = z0 + h * (q + .5) / n; put(x0 + 6 + (q % 2) * 18, x1 - 24 + (q % 2) * 18, Z - 7, Z + 7, rr(24, 42), D, 'slab', { ax: 0 }); } } else for (const [p, q] of [[.22, .25], [.75, .22], [.28, .76], [.76, .72]]) { const X = x0 + w * p, Z = z0 + h * q; put(X - 13, X + 13, Z - 13, Z + 13, rr(48, 74), D, 'point'); } }
    else if (D === 'works') { K.push([i, j, 4]); if (r() < .2) { const n = Math.floor(w / 42), m = Math.floor(h / 42); for (let p = 0; p < n; p++) for (let q = 0; q < m; q++) if (r() < .85) { const R = rr(10, 17), X = x0 + w * (p + .5) / n, Z = z0 + h * (q + .5) / m; put(X - R, X + R, Z - R, Z + R, rr(9, 16), D, 'tank'); } } else cut(x0, x1, z0, z1, 0, 110, (a, b, c, d) => { if (r() < .1) return; const e = rr(4, 9); put(a + e, b - e, c + e, d - e, rr(8, 15), D, 'shed'); }); }
    else { const big = T > 150 ? 78 : T > 70 ? 66 : 58; cut(x0, x1, z0, z1, 0, big, (a, b, c, d) => { const e = T > 90 ? 1.5 + r() * 3 : r() < .6 ? .4 : 2 + r() * 2; a += e; b -= e; c += e; d -= e; if (b - a < 11 || d - c < 11 || r() < .035) return; const t = tallness((a + b) / 2, (c + d) / 2) * (D === 'shore' ? 1.2 : 1), H = Math.max(10, Math.min(t * (.42 + Math.pow(r(), 1.7) * 1.25), Math.min(b - a, d - c) * 8.5)); put(a, b, c, d, H, D, 'lot'); }); }
  }
  // villages in the hills: a church, a few lanes of houses that follow the slope
  const V = []; for (let n = 0; n < 900 && V.length < 18; n++) { const x = rr(-1900, 3950), z = (r() < .5 ? -1 : 1) * rr(3020, 3950) * (x > 3300 ? r() : 1), h = land(x, z); if (h < 12 || h > 120 || inCity(x, z) || coast(x, z) < 120 || V.some((q) => Math.hypot(q[0] - x, q[1] - z) < 620)) continue; if (Math.max(...[[70, 0], [-70, 0], [0, 70], [0, -70]].map(([a, b]) => Math.abs(land(x + a, z + b) - h))) > 17) continue; V.push([x, z]);
    const base = (a, b, c, d) => Math.max(land(a, c), land(b, c), land(a, d), land(b, d)) + .1, house = (a, b, w, d, H, ax, kind) => { const x0 = a - w / 2, x1 = a + w / 2, z0 = b - d / 2, z1 = b + d / 2, y = base(x0, x1, z0, z1); B.push({ x0, x1, z0, z1, h: H, y, s: r(), t: 0, d: 'village', kind, ax }); }; house(x, z, 9, 22, 9, 1, 'chapel'); for (let k = 0; k < 34; k++) { const a = r() * 6.283, q = 24 + 95 * Math.sqrt(r()), X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q * .8, ax = r() < .5 ? 1 : 0, w = ax ? 8 : rr(9, 15), d = ax ? rr(9, 15) : 8; if (B.slice(-40).some((b) => X + w / 2 + 3 > b.x0 && X - w / 2 - 3 < b.x1 && Z + d / 2 + 3 > b.z0 && Z - d / 2 - 3 < b.z1)) continue; house(X, Z, w, d, rr(5, 7.5), ax, 'row'); } }
  // four towers everybody can find their way by
  const top = (x, z, h, kind) => { let b = null, m = 1e9; for (const q of B) { if (q.kind !== 'lot') continue; const d = Math.hypot((q.x0 + q.x1) / 2 - x, (q.z0 + q.z1) / 2 - z) - Math.min(q.x1 - q.x0, q.z1 - q.z0) * 3; if (d < m) { m = d; b = q; } } if (b) { b.h = h; b.kind = kind; } }; top(820, -1330, 388, 'spire'); top(-760, 1330, 262, 'crown'); top(1130, -1080, 305, 'taper'); top(560, -1560, 282, 'slabtop');
  return { B, P, K, V };
}
// ---------- what can be hit: a grid of building boxes. y0: where the box begins, for things one can fly under
export class Solids {
  constructor() { this.g = new Map(); this.n = 128; } key(i, j) { return i * 4096 + j; }
  add(b) { const n = this.n; for (let i = Math.floor(b.x0 / n); i <= Math.floor(b.x1 / n); i++) for (let j = Math.floor(b.z0 / n); j <= Math.floor(b.z1 / n); j++) { const k = this.key(i, j); let a = this.g.get(k); if (!a) this.g.set(k, a = []); a.push(b); } return b; }
  drop(L) { const S = new Set(L); for (const [k, a] of this.g) { const b = a.filter((q) => !S.has(q)); if (b.length < a.length) this.g.set(k, b); } }
  at(x, z, pad = 0, y = 1e9) { const a = this.g.get(this.key(Math.floor(x / this.n), Math.floor(z / this.n))); let h = 0; if (a) for (const b of a) if (b.h > h && x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad && !(b.y0 && y < b.y0 - 2)) h = b.h; return h; }
  mark() { for (const a of this.g.values()) for (const b of a) b.map = true; }
  onMap(x, z, pad) { const a = this.g.get(this.key(Math.floor(x / this.n), Math.floor(z / this.n))); return !!a && a.some((b) => b.map && x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad); } // only what the plan of the map holds, not what is put up later
  hit(p, r = 0) { const a = this.g.get(this.key(Math.floor(p.x / this.n), Math.floor(p.z / this.n))); if (a) for (const b of a) if (p.y < b.h + r && p.y > (b.y0 || 0) - r && p.x > b.x0 - r && p.x < b.x1 + r && p.z > b.z0 - r && p.z < b.z1 + r) return b; return null; }
}
export const deckAt = (z) => { const a = Math.abs(z); return a < BR.half + 8 ? BR.deck : a < BR.half + 8 + BR.ramp ? BR.deck + (QUAY - BR.deck) * ss(0, 1, (a - BR.half - 8) / BR.ramp) : QUAY; };   // height of the road at x = 0
export const { B: BUILD, P: PARKS, K: BLOCKS, V: VILLAGES } = plan();
export const solids = new Solids(); for (const b of BUILD) solids.add(b);
// the landmarks, as boxes
{
  const add = (x, z, hx, hz, h, y0) => solids.add({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, h: QUAY + h, y0: y0 && QUAY + y0, big: 1 }), box = (b, h = b.h) => solids.add({ x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, h: QUAY + h, big: 1 });
  const W = LM.bowl; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.28318; add(W.x + Math.cos(a) * (W.rx - 18), W.z + Math.sin(a) * (W.rz - 18), 16, 16, W.h); }
  for (const [x, z] of LM.cool) { add(x, z, 34, 34, 34); add(x, z, 25, 25, 112); } box(LM.hall); box(LM.boiler); for (const [x, z] of LM.stacks) add(x, z, 4.5, 4.5, 158);
  box(LM.station, 24); add(LM.station.x0 + 3, LM.station.z0 + 9, 6, 6, 60); box(LM.shed, 25); { const L = LM.line; solids.add({ x0: L.up, x1: L.x1, z0: L.z - 6, z1: L.z + 6, h: L.y + 2 }); solids.add({ x0: L.x0 + 90, x1: L.up, z0: L.z - 6, z1: L.z + 6, h: L.y - 2 }); }
  const C = LM.church; add(C.x, (C.z0 + C.z1) / 2, 13, 44, 24); add(C.x, 838, 27, 9, 24); add(C.x, 838, 11, 11, 62); for (const s of [-1, 1]) add(C.x + s * 13, C.z0 + 5, 6, 6, 76);
  add(LM.needle.x, LM.needle.z, 7, 7, LM.needle.h - 40); add(LM.needle.x, LM.needle.z, 21, 21, 232, 196); for (const q of LM.sails) { add(q.x, q.z, 40, 13, 152); } add(1190, -318, 34, 8, 122, 104);
  for (let z = 850; z < 950; z += 45) add(-3060, z, 14, 14, 14); solids.add({ x0: -3212, x1: -3156, z0: 1210, z1: 1790, h: QUAY + 12, big: 1 }); solids.add({ x0: 1080, x1: 1300, z0: -345, z1: -292, h: QUAY + 10, big: 1 });
  box(LM.terminal, 20); add(LM.ctrl.x, LM.ctrl.z, 9, 9, 58); for (const [x, z] of LM.hangars) add(x, z, 34, 36, 24);
  for (let z = BR2.n; z < BR2.s; z += 8) { const y = deck2At(z + 4); solids.add({ x0: BR2.x - BR2.wide - 1.5, x1: BR2.x + BR2.wide + 1.5, z0: z, z1: z + 8, h: y, y0: y > QUAY + 9 ? y - 4 : 0 }); }
  for (let i = 0; i < 24; i++) { const t = (i + .5) / 24, z = BR2.a + (BR2.b - BR2.a) * t, y = arch(t); for (const s of [-1, 1]) solids.add({ x0: BR2.x + s * 13.6 - 2, x1: BR2.x + s * 13.6 + 2, z0: z - 7.5, z1: z + 7.5, h: y + 4, y0: Math.max(.1, y - 10) }); }
}
solids.mark();
export function arch(t) { const q = 2 * t - 1; return 4 + (BR2.top - 4) * (1 - q * q); }          // height of the arch along the bridge, t from 0 to 1
// height of whatever is below; with y given, things above that height that one can fly under do not count
export const top = (x, z, pad = 0, y = 1e9) => Math.max(coast(x, z) > 0 || Math.max(Math.abs(x), Math.abs(z)) > HALF ? ground(x, z) : 0, solids.at(x, z, pad, y));

// ---------- names for the radio
export const LANDMARKS = [
  { id: 'spire', name: 'Meridian Spire', x: 820, z: -1330, r: 45, h: 480 }, { id: 'needle', name: 'Signal Tower', x: LM.needle.x, z: LM.needle.z, r: 30, h: LM.needle.h }, { id: 'stadium', name: 'Harbour Bowl', x: LM.bowl.x, z: LM.bowl.z, r: 130, h: 52 },
  { id: 'cathedral', name: 'Saint Orin Cathedral', x: LM.church.x, z: 824, r: 50, h: 80 }, { id: 'old', name: 'Old Quarter', x: -860, z: 710, r: 380, h: 18 }, { id: 'power', name: 'Northgate Power Station', x: 2280, z: -620, r: 240, h: 160 },
  { id: 'airport', name: 'Meridian Airport', x: -3370, z: 1440, r: 900, h: 60 }, { id: 'rail', name: 'Central Station', x: 310, z: 1878, r: 120, h: 40 }, { id: 'yard', name: 'Central Goods Yard', x: 900, z: 2070, r: 280, h: 14 },
  { id: 'hotel', name: 'Twin Sails Hotel', x: 1190, z: -318, r: 110, h: 160 }, { id: 'arch', name: 'Arch Bridge', x: BR2.x, z: 44, r: 190, h: 102 }, { id: 'bridge', name: 'Strait Bridge', x: 0, z: 0, r: 190, h: 118 },
  { id: 'port', name: 'the docks', x: 2190, z: 780, r: 600, h: 70 }, { id: 'marina', name: 'the marina', x: 1190, z: -96, r: 140, h: 12 }, { id: 'park', name: 'Grand Park', x: -560, z: -900, r: 200, h: 12 },
];
// ---------- changing maps. Only what is known about the land changes here; world.js builds what one sees. The arrays and the grid keep their identity, so everybody who holds them sees the new map
const CITY = { g: solids.g, VILLAGES: [...VILLAGES], LANDMARKS: [...LANDMARKS], BR: { ...BR } }, fill = (a, b) => a.splice(0, a.length, ...b);
/* the middle of the fight and how far one may fly from it. Everywhere 0, 0, only in Singapore each mission has its own */ export const hub = { x: 0, z: 0, r: 6400 }, rim = { ...hub }, focus = (x, z, r) => { hub.x = x; hub.z = z; hub.r = r; }, centre = (x = 0, z = 0, r = 6400) => { focus(x, z, r); Object.assign(rim, hub); }; /* rim: how far the jet may fly. focus: a mission over a whole island moves the fight about inside it */
export function useLand(m) { if (m === LAND) return; LAND = m; solids.g = m ? m.solids.g : CITY.g; fill(VILLAGES, m ? m.VILLAGES : CITY.VILLAGES); fill(LANDMARKS, m ? m.LANDMARKS : CITY.LANDMARKS); Object.assign(BR, m ? { half: -60, wide: -1e5 } : CITY.BR); /* no bridge there */ }
// asks a question about one map while another is in use
export const onLand = (m, fn) => { const was = LAND, p = PAD; PAD = null; useLand(m); try { return fn(); } finally { useLand(was); PAD = p; } };
