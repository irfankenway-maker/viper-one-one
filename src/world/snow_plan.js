// What stands where in the Karsk Range. Only places, no drawing. Everything big enough to fly into is in solids too.
import { QUAY, rand, vnoise } from './layout.js';
import { STRIP, VILLAGE, DEPOT, SAW, SHELF, RAIL, HWY, ROADS, LANDMARKS, solids, ground, wood, roadGap, ice, kept } from './snow_layout.js';
const r = rand(8848), rr = (a, b) => a + (b - a) * r();
export const HOUSES = [], SHEDS = [], DOMES = [], PIERS = [], POSTS = [], LOGS = [], BANKS = [], CHURCH = { x: 648, z: 436, h: 41 }, MASTS = [], PORTALS = [], WRECKS = [], BUNKERS = [], FENCE = [], LIFT = [];
const put = (x, z, hx, hz, h, o = {}) => { solids.add({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, h: QUAY + h, ...o }); };
const shed = (x, z, w, d, h, o = {}) => { SHEDS.push({ x, z, w, d, h, s: r(), ...o }); put(x, z, w / 2, d / 2, h, o.arch ? { big: 1 } : {}); };
// ---------- the village: chalets along two streets, a church on the square
{
  const hit = (x, z, w, d) => HOUSES.some((h) => Math.abs(h.x - x) < (h.w + w) / 2 + 4.5 && Math.abs(h.z - z) < (h.d + d) / 2 + 4.5) || Math.abs(x - CHURCH.x) < w / 2 + 28 && Math.abs(z - CHURCH.z) < d / 2 + 22;
  for (let i = 0; i < 2600 && HOUSES.length < 92; i++) { const w = rr(10, 15), d = rr(9, 13), a = r() * 6.2832, q = HOUSES.length < 78 ? 26 + 170 * Math.pow(r(), .7) : rr(150, 300) /* close round the church, a few farms further out */, x = CHURCH.x + Math.cos(a) * q * 1.15, z = CHURCH.z + Math.sin(a) * q; if (x < VILLAGE.x0 + 12 || x > VILLAGE.x1 - 12 || z < VILLAGE.z0 + 12 || z > VILLAGE.z1 - 12 || roadGap(x, z) < Math.max(w, d) / 2 + 3.5 || hit(x, z, w, d) || kept(x, z, 10)) continue; const h = rr(5.4, 8.6); HOUSES.push({ x, z, w, d, h, s: r(), n: HOUSES.length }); put(x, z, w / 2, d / 2, h + 2.4); }
  put(CHURCH.x + 9, CHURCH.z, 14, 8, 15); put(CHURCH.x - 9, CHURCH.z, 4.5, 4.5, CHURCH.h);
}
// ---------- the airfield: sheds with round roofs, a small tower, banks of cleared snow beside the runway
for (let i = 0; i < 5; i++) shed(-1360 + i * 74, 1338, 46, 40, 15, { arch: 1 }); shed(-1720, 1336, 40, 18, 7); shed(-1790, 1336, 30, 16, 6); MASTS.push({ k: 'ctrl', x: -1600, z: 1336, h: 22 }); put(-1600, 1336, 12, 8, 24);
for (const e of [-1, 1]) for (let x = STRIP.x0 + 60; x < STRIP.x1 - 60; x += 21) if (r() < .84) BANKS.push([x + rr(-5, 5), STRIP.run + e * (STRIP.half + rr(9, 13)), rr(9, 15), rr(2.6, 4.6), rr(1.1, 2.4), rr(-.12, .12)]);
// ---------- the radar station: domes, masts and huts at the back of the shelf, guns at the front once stood in the rings
for (const [x, z, R] of [[-330, -1372, 15], [-190, -1366, 11], [-90, -1376, 9], [-700, -1370, 13]]) { DOMES.push({ x, z, R }); put(x, z, R * .8, R * .8, SHELF.h + R * 2, { big: 1 }); } MASTS.push({ k: 'dish', x: -520, z: -1378, h: 24 }, { k: 'mast', x: 20, z: -1384, h: 46 }, { k: 'mast', x: -830, z: -1390, h: 40 }); put(-520, -1378, 9, 7, SHELF.h + 34, { big: 1 }); for (const [x, w] of [[-440, 34], [-260, 24], [-600, 28], [-10, 26]]) { SHEDS.push({ x, z: -1356, w, d: 13, h: 6, s: r(), y: SHELF.h, low: 1 }); put(x, -1356, w / 2, 6.5, SHELF.h + 8, { big: 1 }); }
// ---------- the depot: three blast doors in the rock, earth-covered magazines beside the yard
export const DOORS = [1900, 2040, 2180].map((x) => ({ x, z: DEPOT.z0 + 6, w: 44, h: 26 })); for (const d of DOORS) put(d.x, d.z - 12, 30, 15, 36, { big: 1 }); for (const [x, z] of [[1812, -1010], [1812, -900], [1812, -790], [2268, -1010], [2268, -900], [2268, -790]]) { BUNKERS.push({ x, z, w: 58, d: 62, h: 11 }); put(x, z, 26, 28, 9); }
shed(1836, -716, 46, 16, 8); shed(2246, -716, 46, 16, 8); for (const x of [1930, 2150]) { MASTS.push({ k: 'watch', x, z: -688, h: 15 }); put(x, -688, 3, 3, 19); } for (const [a, b] of [[1768, 2022], [2058, 2312]]) FENCE.push([a, -674, b, -674]); FENCE.push([1768, -674, 1768, -1110], [2312, -674, 2312, -1110]);
// ---------- the sawmill
shed(2110, 640, 60, 30, 12); shed(2110, 720, 44, 24, 10); shed(2480, 640, 70, 32, 13); shed(2560, 760, 30, 40, 10); for (let i = 0; i < 26; i++) { const x = i % 2 ? rr(2400, 2590) : rr(2060, 2150), z = rr(700, 880); if (LOGS.some((l) => Math.hypot(l[0] - x, l[1] - z) < 23) || SHEDS.some((s) => Math.abs(s.x - x) < s.w / 2 + 11 && Math.abs(s.z - z) < s.d / 2 + 7)) continue; LOGS.push([x, z, rr(3, 5.5)]); put(x, z, 9, 5, 5); }
// ---------- the railway bridge over the whole valley: stone piers, arches between them, a train that has stopped
for (let z = RAIL.z0; z <= RAIL.z1 + 1; z += RAIL.gap) { const y = ground(RAIL.x, z); if (y > QUAY + RAIL.h - 4) continue; if (Math.abs(z) < 12) continue; PIERS.push([RAIL.x, z, y]); put(RAIL.x, z, 5.6, 4.2, RAIL.h, { big: 1 }); } solids.add({ x0: RAIL.x - 5, x1: RAIL.x + 5, z0: RAIL.z0, z1: RAIL.z1, h: QUAY + RAIL.h + 1.5, y0: QUAY + RAIL.h - 7, big: 1 });
for (const [x, dir] of [[HWY.x0 + 24, 1], [HWY.x1 - 24, -1]]) { PORTALS.push({ x, z: 0, dir }); put(x - dir * 60, 0, 72, 13, 15, { big: 1 }); }
// ---------- the lift up the southern slope: pylons and cabins
for (let i = 0; i <= 9; i++) { const x = 980 + i * 34, z = 730 + i * 128; LIFT.push([x, ground(x, z), z]); }
// ---------- lamps beside the roads, cars under snow
for (const R of [[HWY.x0 + 60, 0, HWY.x1 - 60, 0, HWY.half, 1], ...ROADS.filter((q) => q[5])]) { const L = Math.hypot(R[2] - R[0], R[3] - R[1]), dx = (R[2] - R[0]) / L, dz = (R[3] - R[1]) / L, town = R[0] >= 430 && R[0] < 1100 && R[1] < 720 && R[1] >= 0, st = town ? 44 : 118; for (let d = 30, i = 0; d < L - 10; d += st, i++) { const s = i % 2 ? 1 : -1, x = R[0] + dx * d - dz * s * (R[4] + 1.8), z = R[1] + dz * d + dx * s * (R[4] + 1.8); if (roadGap(x, z) > 1 && Math.abs(x - RAIL.x) > 12 && ice(x, z) > 2 && !solids.at(x, z, 1)) POSTS.push([x, z, Math.atan2(dz * s, -dx * s)]); } }
for (let i = 0; i < 400 && WRECKS.length < 44; i++) { const x = rr(VILLAGE.x0, VILLAGE.x1), z = rr(VILLAGE.z0, VILLAGE.z1), g = roadGap(x, z); if (g > .8 && g < 3 && !solids.at(x, z, 2.5) && !WRECKS.some((w) => Math.hypot(w[0] - x, w[1] - z) < 7)) WRECKS.push([x, z, r() * 6.28, r()]); }
// ---------- the forest: thick on the slopes, in clumps on the valley floor
// it is planted in clumps of five: far away a clump is one shape, near by every tree is its own
export const CLUMP = [[0, 0, 1.1], [7.2, 2.1, .84], [-3.4, 6.6, .95], [-6.3, -3.2, .78], [2.6, -7.1, .9]], CLUMPS = [], LONE = [];
{ const S = 23; for (let j = Math.floor(-2500 / S); j < 2700 / S; j++) for (let i = Math.floor(-3700 / S); i < 3700 / S; i++) { const x = (i + r()) * S, z = (j + r()) * S, k = wood(x, z); if (k < .25 || r() > k * .92) continue; const y = ground(x, z); if (y > 400 + 120 * vnoise(x / 200, z / 200)) continue; const e = Math.abs(ground(x + 6, z) - y) + Math.abs(ground(x, z + 6) - y); if (e > 9 || solids.at(x, z, 11)) continue; CLUMPS.push([x, y, z, r() * 6.28, 1.35 + .55 * r(), r()]); }
  // a group stands as one piece, tilted with the ground; where it would stand on a road only its other trees are left, one by one
  for (let i = CLUMPS.length - 1; i >= 0; i--) { const C = CLUMPS[i], [x, y, z, t, s, q] = C, c = Math.cos(t), d = Math.sin(t), P = CLUMP.map(([a, b, h], n) => [x + (a * c + b * d) * s, z + (b * c - a * d) * s, h, n]), ok = P.filter(([u, v]) => roadGap(u, v) > 3); if (ok.length < P.length) { for (const [u, v, h, n] of ok) LONE.push([u, ground(u, v), v, t + n * 1.7, s * h, (q + n * .21) % 1]); CLUMPS.splice(i, 1); } else C.push((ground(x + 9, z) - ground(x - 9, z)) / 18, (ground(x, z + 9) - ground(x, z - 9)) / 18); } }
LANDMARKS.push({ id: 'church', x: CHURCH.x, z: CHURCH.z, r: 260 }, { id: 'viaduct', x: RAIL.x, z: 0, r: 300 });
