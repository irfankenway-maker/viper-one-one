// The plan of the Brenholt Plain: rolling farmland with a slow river, three villages, a railway, a motorway, and Corrow Vale, the shallow valley where two lines of armour face each other.
// Like layout.js it only says where things are and how high the land is. The low ground lies at the height of the city's streets.
import { QUAY, HALF, rand, vnoise, Solids } from './layout.js';
const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const rect = (R, x, z) => Math.hypot(Math.max(R.x0 - x, 0, x - R.x1), Math.max(R.z0 - z, 0, z - R.z1));
const in_ = (R, x, z, p = 0) => x > R.x0 - p && x < R.x1 + p && z > R.z0 - p && z < R.z1 + p;
export const MOTO = { z: 1180, half: 14.5, over: 420 }, RAIL = { z: -1560, half: 5 }, VALE = { x: 900, z: -330, w: 400, l: 720 };   // over: where a lane crosses the motorway on a bridge
export const HESK = { x0: -2020, x1: -1480, z0: 130, z1: 500 }, DORNBY = { x0: 560, x1: 1180, z0: -1960, z1: -1600 }, OSTLEY = { x0: 1540, x1: 2060, z0: 420, z1: 760 }, MARL = { x0: -2240, x1: -1700, z0: -1480, z1: -1190 };
// middle of the river Vessa and how far it is to its water, below nought in it
export const riv = (z) => -890 + 120 * Math.sin(z / 540 + .3) + 46 * Math.sin(z / 211 + 1.7) - 60 * ss(1500, 3200, Math.abs(z));
export const river = (x, z) => Math.abs(x - riv(z)) / Math.hypot(1, (riv(z + 4) - riv(z - 4)) / 8) - 19 - 5 * Math.sin(z / 131) - 9 * Math.exp(-(((z + 420) / 60) ** 2));
export const FORD = -420, BRIDGES = [{ z: 560, half: 5, k: 'road' }, { z: MOTO.z, half: 15, k: 'moto' }, { z: RAIL.z, half: 4.5, k: 'rail' }].map((b) => ({ ...b, x: riv(b.z) }));
// metres to the water; bridges and the ford carry whatever drives over them
export function coast(x, z) { const c = river(x, z); if (c > 30) return Math.min(c, 900); for (const b of BRIDGES) if (Math.abs(z - b.z) < b.half + 3) return Math.max(c, 14); return Math.abs(z - FORD) < 26 ? Math.max(c, 14) : c; }
// roads: x0, z0, x1, z1, half width, 1 asphalt or 0 a farm track
export const ROADS = [[-3900, 560, -2020, 560, 4, 1], [-2020, 560, 420, 560, 4, 1], [420, 560, 1540, 600, 4, 1], [1540, 600, 2060, 600, 4, 1], [2060, 600, 3900, 330, 4, 1], [-1750, 560, -1750, 130, 3.6, 1], [-1750, 130, -1960, -1190, 3.6, 1], [-2020, 330, -1480, 330, 3.4, 1],
  [-1960, -1190, -1960, -1540, 3.6, 1], [-1960, -1330, 300, -1450, 4, 1], [300, -1450, 1600, -1450, 4, 1], [1600, -1450, 3900, -1900, 4, 1], [860, -1450, 860, -1960, 3.8, 1], [560, -1760, 1180, -1760, 3.4, 1], [420, 560, 420, 1900, 4, 1], [420, 1900, 200, 3900, 4, 1], [1800, 600, 1800, 420, 3.4, 1],
  [420, 560, 380, -900, 3, 0], [380, -900, 640, -1450, 3, 0], [1420, 590, 1430, -900, 3, 0], [1430, -900, 1180, -1450, 3, 0], [380, -330, 1430, -330, 3, 0], [-1690, -420, 380, -420, 3, 0], [2300, 565, 2500, -700, 3, 0], [2500, -700, 2300, -1590, 3, 0], [-2500, 560, -2750, 2300, 3, 0], [-2750, 2300, -900, 2500, 3, 0], [-900, 2500, 330, 2300, 3, 0], [1540, 600, 1700, 2600, 3, 0]];
export const seg = (x, z, R) => { const dx = R[2] - R[0], dz = R[3] - R[1], t = Math.max(0, Math.min(1, ((x - R[0]) * dx + (z - R[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - R[0] - dx * t, z - R[1] - dz * t) - R[4]; };
export const roadGap = (x, z) => { let d = Math.min(Math.abs(z - MOTO.z) - MOTO.half, Math.abs(z - RAIL.z) - RAIL.half); for (const R of ROADS) d = Math.min(d, seg(x, z, R)); return d; };
const ZONES = [{ id: 'hesk', ...HESK }, { id: 'dornby', ...DORNBY }, { id: 'ostley', ...OSTLEY }, { id: 'marl', ...MARL }];
export const zoneAt = (x, z, p = 0) => ZONES.find((q) => in_(q, x, z, p)) || null, inCity = (x, z) => !!zoneAt(x, z);
// the ground of the fights: no trees, no hedges, nothing in the way. x0, z0, x1, z1
export const KEEP = [[500, -640, 1090, -440], [760, -220, 1340, -20], [-2160, 520, -1420, 690], [220, -1530, 820, -1350], [-160, 1130, 480, 1290], [1160, 1130, 1760, 1290], [-2060, -1180, -1420, -1010], [-1320, 500, -640, 650], [-1320, -500, -600, -340], [1980, 560, 2600, 760]];
export const kept = (x, z, p = 0) => KEEP.some((k) => x > k[0] - p && x < k[2] + p && z > k[1] - p && z < k[3] + p);
// how much the land may roll here: not at all on roads that carry traffic, in the villages and by the river, a little where the fights are
function free(x, z) { let m = ss(10, 170, Math.abs(z - MOTO.z) - MOTO.half) * ss(8, 150, Math.abs(z - RAIL.z)) * ss(20, 260, river(x, z)); for (const q of ZONES) m = Math.min(m, ss(0, 190, rect(q, x, z))); for (const k of KEEP) m = Math.min(m, .22 + .78 * ss(0, 170, Math.hypot(Math.max(k[0] - x, 0, x - k[2]), Math.max(k[1] - z, 0, z - k[3])))); return m; }
export function bare(x, z) {
  const a = vnoise(x / 940 + 3, z / 880 + 8), b = vnoise(x / 410 + 11, z / 450 + 2), c = vnoise(x / 170, z / 170 + 20); let h = 44 * a * a + 17 * b + 4 * c - 6; const u = Math.abs(x - VALE.x) / VALE.w, t = 1 - ss(VALE.l * .8, VALE.l * 1.5, Math.abs(z - VALE.z));
  if (t > 0 && u < 2.6) { const v = 21 * ss(.42, 1.12, u) * (1 - .55 * ss(1.3, 2.6, u)) + 2.4 * b; h = h * (1 - t * (1 - ss(1.5, 2.6, u))) + v * t * (1 - ss(1.5, 2.6, u)); }   // two long swells with the vale between them
  h = Math.max(0, h) * free(x, z); const e = river(x, z); return QUAY + h - 2.2 * ss(6, -9, e) - .5 * ss(60, 4, e);
}
// far away: low wooded hills on the horizon
export function far(x, z) { const d = Math.max(Math.abs(x), Math.abs(z)) - HALF, k = ss(0, 2600, d), a = vnoise(x / 2300 + 5, z / 2300 + 1), b = vnoise(x / 900, z / 900 + 7); return QUAY + (26 * a + 9 * b) * ss(0, 500, d) + k * 250 * a * a * (.6 + .6 * b) * ss(1200, 7000, d); }
// heights are worked out once every 16 m, and the game asks for the same triangles that are drawn
export const M = 512; let HI = null;
export function heights() { if (HI) return HI; HI = new Float32Array((M + 1) * (M + 1)); for (let j = 0, k = 0; j <= M; j++) for (let i = 0; i <= M; i++, k++) { const x = i * 16 - HALF, z = j * 16 - HALF, e = ss(HALF - 500, HALF - 16, Math.max(Math.abs(x), Math.abs(z))); HI[k] = e < 1 ? bare(x, z) * (1 - e) + QUAY * e : QUAY; } return HI; }
export function drawn(x, z) { const H = HI || heights(), u = Math.max(0, Math.min(M - .001, (x + HALF) / 16)), v = Math.max(0, Math.min(M - .001, (z + HALF) / 16)), i = u | 0, j = v | 0, f = u - i, g = v - j, W = M + 1, k = j * W + i; return f + g < 1 ? H[k] * (1 - f - g) + H[k + 1] * f + H[k + W] * g : H[k + W + 1] * (f + g - 1) + H[k + 1] * (1 - g) + H[k + W] * (1 - f); }
export const ground = (x, z) => { if (Math.max(Math.abs(x), Math.abs(z)) >= HALF) return far(x, z); const h = drawn(x, z); if (h < QUAY && river(x, z) < 30) for (const b of BRIDGES) if (Math.abs(z - b.z) < b.half + 1) return QUAY; return h; };
export const solids = new Solids();
// ---------- the fields: the plain is cut into blocks, the blocks into uneven strips. P: four corners, k: what grows there, a: which way it was ploughed, t: a shade of its own
// k: 0 ripe wheat, 1 stubble, 2 young green, 3 ploughed earth, 4 meadow, 5 beet, 6 rape in flower
export const FIELD = [], EDGES = [];
{
  const r = rand(2207), rr = (a, b) => a + (b - a) * r(), n = 13, S = HALF * 2 / n, C = [], lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) C.push([i * S - HALF + (i % n ? rr(-150, 150) : 0), j * S - HALF + (j % n ? rr(-150, 150) : 0)]);
  const KIND = [0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 6]; let last = -1; const leaf = (P) => { const a = lerp(P[0], P[3], .5), b = lerp(P[1], P[2], .5), c = lerp(P[0], P[1], .5), d = lerp(P[3], P[2], .5), lng = len(a, b) > len(c, d) ? [a, b] : [c, d]; let k = KIND[Math.floor(r() * 13)]; if (k === last) k = KIND[Math.floor(r() * 13)]; last = k; FIELD.push({ P, k, a: Math.atan2(lng[1][1] - lng[0][1], lng[1][0] - lng[0][0]), t: r() }); };
  const cut = (P, t, s) => s ? [[P[0], lerp(P[0], P[1], t), lerp(P[3], P[2], t), P[3]], [lerp(P[0], P[1], t), P[1], P[2], lerp(P[3], P[2], t)]] : [[P[0], P[1], lerp(P[1], P[2], t), lerp(P[0], P[3], t)], [lerp(P[0], P[3], t), lerp(P[1], P[2], t), P[2], P[3]]];
  const split = (P, d) => { const w = (len(P[0], P[1]) + len(P[3], P[2])) / 2, h = (len(P[0], P[3]) + len(P[1], P[2])) / 2, A = w * h; if (d > 0 && r() < .42 && A < 210000 && Math.max(w, h) > 230) { const m = 2 + Math.floor(r() * 4), s = w < h ? 1 : 0; let Q = P; for (let i = m; i > 1; i--) { const [a, b] = cut(Q, 1 / i * rr(.72, 1.3), s); leaf(a); Q = b; } leaf(Q); return; } if (d > 4 || A < rr(42000, 150000)) return leaf(P); const s = w * rr(.8, 1.25) > h ? 1 : 0, t = rr(.34, .66), [a, b] = cut(P, t, s); if (r() < .62) EDGES.push(s ? [a[1], a[2]] : [a[3], a[2]]); split(a, d + 1); split(b, d + 1); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; if (r() < .8 && j) EDGES.push([C[k], C[k + 1]]); if (r() < .8 && i) EDGES.push([C[k], C[k + n + 1]]); split([C[k], C[k + 1], C[k + n + 2], C[k + n + 1]], 0); }
}
// ---------- woods: middle, half sizes, turn
export const WOODS = [[-300, -950, 260, 130, .4], [1950, -480, 210, 330, .2], [-1420, 960, 250, 110, -.3], [120, 160, 130, 190, .5], [2520, 1560, 330, 200, .3], [-2560, -560, 260, 330, -.2], [-460, 1720, 300, 170, .5], [1500, -2120, 380, 170, -.2], [-1250, -2200, 330, 210, .3], [1080, 1840, 210, 150, .1], [-2900, 1500, 300, 260, .4], [2860, -1150, 230, 300, 0], [160, -2560, 260, 190, .6], [-1300, 2700, 420, 220, .1], [3200, 700, 200, 260, .3]];
export function wood(x, z) {
  let k = 0; for (const [X, Z, a, b, t] of WOODS) { const dx = x - X, dz = z - Z; if (Math.abs(dx) + Math.abs(dz) > 900) continue; const c = Math.cos(t), s = Math.sin(t), q = Math.hypot((c * dx + s * dz) / a, (c * dz - s * dx) / b) + .55 * (vnoise(x / 95 + X, z / 95) - .5); k = Math.max(k, 1 - ss(.90, 1.02, q)); }
  const e = river(x, z); if (e > 5 && e < 40) k = Math.max(k, (1 - ss(12, 30, e)) * ss(.50, .62, vnoise(x / 120 + 40, z / 120)));                                              // alders along the river
  if (k <= 0 || Math.max(Math.abs(x), Math.abs(z)) > 3900 || kept(x, z, 14) || zoneAt(x, z, 6)) return 0; return k * ss(4, 12, roadGap(x, z)) * ss(3, 7, e);
}
export const openAt = (x, z) => { if (Math.max(Math.abs(x), Math.abs(z)) > 3000 || zoneAt(x, z, 50) || coast(x, z) < 58) return false; const h = ground(x, z); return wood(x, z) < .1 && [[46, 0], [-46, 0], [0, 46], [0, -46]].every(([a, b]) => Math.abs(ground(x + a, z + b) - h) < 6 && wood(x + a, z + b) < .3); };
export const VILLAGES = [[-1750, 330], [870, -1770], [1800, 590]];
export const LANDMARKS = [];
// still: the only water is the river, which is drawn with the land. No sea, no mirror
export const FARM = { id: 'farm', name: 'Brenholt Plain', cell: 16, ground, coast, still: true, zoneAt, inCity, openAt, solids, VILLAGES, LANDMARKS, box: [-2900, -2700, 2900, 2300, 260] };
