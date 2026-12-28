// The plan of Caldrin Canyon: a red canyon two hundred and thirty metres deep that a river has cut into a high plain, a great dam across it with a lake behind, a steel bridge from rim to rim,
// a copper mine, an airstrip on the north rim, a small town on the lake and a radar station on a mesa.
// Like layout.js it only says where things are and how high the land is. The floor of the canyon lies at the height of the city's streets, the river at nought, the plain at TOP.
import { QUAY, HALF, vnoise, Solids } from './layout.js';
const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const fbm = (x, y, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += vnoise(x, y) * a; x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return s / .94; };
const rect = (R, x, z) => Math.hypot(Math.max(R.x0 - x, 0, x - R.x1), Math.max(R.z0 - z, 0, z - R.z1));
export const TOP = 235, LAKE = 173;                                                                                    // the plain, and the water behind the dam
export const DAM = { x: 720, z: -30, R: 210, crest: 181, half: 168, base: 34, thick: 9 };                               // part of a circle about x, z that bends towards the lake
export const HIGH = { x: -1250, z0: -262, z1: 342, half: 7, y: TOP + 1.5 };                                            // the high bridge
export const HWY = { z: 1350, half: 7, x0: -4096, x1: 4096 }, STRIP = { x0: -2300, x1: -700, z0: -1480, z1: -1140, run: -1380, half: 20, taxi: -1290, apron: -1214, h: TOP }, MINE = { x0: -700, x1: -80, z0: 1640, z1: 2020, h: TOP }, PIT = { x: -1100, z: 1880, rx: 360, rz: 270 };
export const TOWN = { x0: 1230, x1: 1880, z0: 640, z1: 925, h: 177, ramp: 150 }, MESA = { x0: 1240, x1: 1900, z0: -1180, z1: -860, h: TOP + 62 }, YARD = { x0: 742, x1: 850, z0: 2, z1: 60 };
const FLATS = [STRIP, MINE, TOWN, MESA];
// smooth lines through points [x, value]
const line = (P) => (x) => { let i = 1; while (i < P.length - 2 && x > P[i + 1][0]) i++; const a = P[i - 1], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], t = Math.max(0, Math.min(1, (x - b[0]) / (c[0] - b[0]))), L = c[0] - b[0], m = (c[1] - a[1]) / (c[0] - a[0]) * L, n = (d[1] - b[1]) / (d[0] - b[0] || 1) * L, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * n; };
export const mid = line([[-6000, -900], [-4300, -500], [-3500, -150], [-2800, 330], [-2100, 420], [-1650, 210], [-1250, 40], [-900, -10], [-300, 10], [300, 0], [700, -22], [900, -30], [1300, 40], [1900, 330], [2600, 260], [3300, -160], [4300, -420], [6000, -900]]);
const wide = line([[-6000, 120], [-4300, 200], [-3300, 230], [-2500, 300], [-2050, 300], [-1600, 190], [-1250, 92], [-900, 215], [-500, 265], [200, 268], [560, 232], [760, 98], [900, 62], [1050, 110], [1500, 220], [2300, 210], [3300, 170], [4300, 150], [6000, 120]]);
const steepAt = (x) => 1 + 1.15 * ss(420, 80, Math.abs(x - 900)) + .55 * ss(420, 90, Math.abs(x + 1250));
const off = line([[-6000, 0], [-4300, 0], [-3300, 90], [-2800, -110], [-2150, -190], [-1650, 40], [-1250, 0], [-850, -120], [-450, -176], [200, -172], [520, -122], [700, -40], [800, -22], [900, -12], [1000, 0], [6000, 0]]);
export const riv = (x) => mid(x) + off(x) + 9 * Math.sin(x / 61) * ss(760, 600, x);                                     // middle of the river
// metres to the river and the pool under the dam, below nought in them
export function river(x, z) { const pool = Math.hypot((x - 866) / .8, z + 30) - 31; if (x > 800) return Math.max(pool, x < 880 ? pool : 40); const s = (riv(x + 4) - riv(x - 4)) / 8; return Math.min(pool, Math.abs(z - riv(x)) / Math.hypot(1, s) - 21 - 5 * Math.sin(x / 83) * ss(700, 500, x)); }
// the walls: rubble, a cliff, a ledge, a cliff, a ledge, a cliff. d: metres out from the floor
const WALL = [[0, 0], [30, 9], [62, 34], [80, 92], [142, 104], [164, 166], [226, 182], [246, 240], [2000, 2400]];
const wall = (d) => { let i = 0; while (i < WALL.length - 2 && d > WALL[i + 1][0]) i++; const a = WALL[i], b = WALL[i + 1]; return a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0]); };
// side canyons: x, z, half width, height of the floor, point after point
const SIDES = [[[-430, -120, 60, 0], [-330, -520, 46, 34], [-120, -900, 34, 92], [140, -1240, 22, 168], [330, -1420, 12, 226]], [[-2520, 480, 60, 0], [-2680, 860, 46, 40], [-3010, 1180, 30, 118], [-3260, 1240, 16, 222]], [[330, 170, 50, 0], [300, 520, 36, 46], [420, 820, 24, 128], [400, 1060, 12, 222]], [[1420, 0, 90, 60], [1130, -520, 62, 96], [880, -900, 40, 140], [760, -1300, 18, 224]], [[2560, 280, 90, 60], [2700, 700, 64, 110], [2520, 1080, 30, 190], [2500, 1200, 14, 230]], [[-1720, 160, 44, 0], [-1830, -250, 30, 70], [-1990, -620, 16, 200]], [[3060, 0, 80, 60], [3080, -620, 60, 110], [3420, -1080, 34, 180], [3500, -1300, 14, 230]]];
const SEG = SIDES.flatMap((L) => L.slice(1).map((b, i) => { const a = L[i]; return { a, dx: b[0] - a[0], dz: b[1] - a[1], l2: (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, w: b[2] - a[2], h: b[3] - a[3], x0: Math.min(a[0], b[0]) - 330, x1: Math.max(a[0], b[0]) + 330, z0: Math.min(a[1], b[1]) - 330, z1: Math.max(a[1], b[1]) + 330 }; }));
// mesas that stand on the plain: x, z, radius, height
export const BUTTES = [[-2860, -960, 150, 150], [-180, -1960, 240, 170], [560, -1850, 92, 128], [2360, -1560, 270, 190], [2660, -760, 120, 142], [2480, 1960, 250, 158], [700, 2140, 160, 132], [1480, 2360, 96, 168], [-2240, 2360, 280, 180], [-3060, 2040, 110, 120], [3060, 1500, 150, 116], [-3300, -2050, 330, 210], [-1500, -2480, 170, 150], [1500, -2360, 130, 176], [300, -2560, 74, 150], [3240, -2300, 190, 220], [-60, 2900, 220, 170], [-3560, 520, 150, 120]];
const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const butte = (b, H) => b < -90 ? 0 : b < 0 ? H * .30 * ((b + 90) / 90) ** 1.7 : b < 20 ? H * (.30 + .60 * b / 20) : H * Math.min(1, .90 + .10 * (b - 20) / 40);
const seg0 = (x, z, a, b, c, d) => { const X = c - a, Z = d - b, t = Math.max(0, Math.min(1, ((x - a) * X + (z - b) * Z) / (X * X + Z * Z))); return Math.hypot(x - a - X * t, z - b - Z * t); };
// the land as wind and water made it, the bed of the lake included
export function bare(x, z) {
  const n1 = vnoise(x / 236 + 5, z / 236) - .5, n2 = vnoise(x / 97, z / 97 + 3) - .5, n3 = vnoise(x / 41 + 8, z / 41) - .5, tight = Math.min(ss(90, 420, Math.hypot(x - 880, (z + 30) * .8)), ss(60, 330, Math.abs(x + 1250) + Math.abs(z - 40) * .4)), n0 = vnoise(x / 520 + 9, z / 520 + 2) - .5, gul = Math.max(0, .34 - Math.abs(vnoise(x / 148 + 3, z / 148 + 6) - .5)) , wob = 130 * n0 + 100 * n1 + 58 * n2 + 17 * n3 - 90 * Math.max(0, gul - .24), c = mid(x), sl = (mid(x + 5) - mid(x - 5)) / 10;
  let h = 0; { const d = (Math.abs(z - c) / Math.hypot(1, sl) - wide(x)) * steepAt(x) + wob * (.14 + .86 * tight); h = d > 0 ? wall(d) : 0; }
  if (h > 0) for (const s of SEG) { if (x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1) continue; const t = Math.max(0, Math.min(1, ((x - s.a[0]) * s.dx + (z - s.a[1]) * s.dz) / s.l2)), q = Math.hypot(x - s.a[0] - s.dx * t, z - s.a[1] - s.dz * t), d = (q - s.a[2] - s.w * t) * 1.35 + wob * .62; h = Math.min(h, s.a[3] + s.h * t + (d > 0 ? wall(d) : 0)); }
  const top = TOP - QUAY + 16 * (fbm(x / 640 + 2, z / 640, 3) - .5) + 4 * n2 - 8 * ss(.05, .0, Math.abs(vnoise((x + 260 * n0 + 190 * n1) / 610 + 40, (z + 240 * n1 + 90 * n2) / 610) - .5)); if (h > top) { h = top;
    if (Math.max(Math.abs(x), Math.abs(z)) < 4200) { for (const [X, Z, R, H] of BUTTES) { if (Math.abs(x - X) > R * 1.3 + 190 || Math.abs(z - Z) > R * 1.3 + 190) continue; const an = X * 1.7 + Z, ca = Math.cos(an), sa = Math.sin(an), u = (x - X) * ca + (z - Z) * sa, v = (z - Z) * ca - (x - X) * sa, b = R - Math.hypot(u * .78, v * 1.24) + (110 * n0 + 150 * n1 + 70 * n2 + 20 * n3) * Math.min(1, R / 190); if (b > -90) h = Math.max(h, top + butte(b, H)); } }
    else { const S = 1500, i0 = Math.floor(x / S), j0 = Math.floor(z / S); for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { if (hash(i, j) < .34) continue; const X = (i + .2 + .6 * hash(i + 7, j)) * S, Z = (j + .2 + .6 * hash(i, j + 7)) * S; if (Math.max(Math.abs(X), Math.abs(Z)) < 4700) continue; const R = 180 + 420 * hash(i + 3, j + 5), H = 110 + 260 * hash(i + 9, j + 2), b = (R - Math.hypot(x - X, z - Z) + 260 * n1 + 60 * n2) * .8; if (b > -90) h = Math.max(h, top + butte(b * .5, H)); } } }
  // the mine: a pit that goes down in four steps, and the heaps beside it
  { const a = (x - PIT.x) / PIT.rx, b = (z - PIT.z) / PIT.rz, q = Math.hypot(a, b); if (q < 1.1) { const d = (1 - q) * 300 + 16 * n2; if (d > 0) { const k = Math.min(3.999, d / 50), i = Math.floor(k); h -= 25 * (i + ss(.0, .34, k - i)); } } for (const [X, Z, R, H] of [[-1580, 1700, 120, 46], [-1600, 2010, 140, 52], [-1180, 2330, 150, 44]]) { const d = Math.hypot(x - X, z - Z); if (d < R) h += H * Math.min(1, (1 - d / R) * 2.1); } }
  for (const F of FLATS) { const M_ = F === MESA, R = M_ ? mix(58, 190, ss(110, 36, Math.abs(z + 1000)) * ss(20, -10, x - F.x0)) : F.ramp || 110, q = rect(F, x, z) - (M_ ? 46 * Math.max(0, n1 + .35 * n2 + .1) : 0); if (q < R) { const k = 1 - ss(0, R, q + (M_ && R < 80 ? 10 * n2 + 8 * n3 : 34 * n2 + 40 * n1) * Math.min(1, Math.max(0, q) / 40)); /* the mesa of the radar has cliffs all round and one road up, on the west side */ h = mix(h, F.h - QUAY, k); } }
  { const q = Math.abs(z - HWY.z) - 12; if (q < 90) h = mix(h, TOP - QUAY, 1 - ss(0, 90, q)); } for (const R of ROADS) if (R[5] === 1) { const q = seg0(x, z, R[0], R[1], R[2], R[3]) - 11; if (q < 70 && h > 190) h = mix(h, TOP - QUAY, 1 - ss(0, 70, q)); }
  if (h < 2 && h > -1) h += 2.4 * fbm(x / 120, z / 120, 2) * ss(8, 70, Math.min(...KEEP0.map((k) => rect(k, x, z)))) * (x > 600 ? 0 : 1); h += QUAY;
  if (x < 900 && Math.abs(z - c) < 330) { const r = river(x, z); if (r < 24) h = Math.min(h, r < 0 ? r * .24 : r * .135); } return h;
}
// what lies on the lake's side of the dam
const behind = (x, z) => x > 640 && x < 935 && Math.abs(z - DAM.z) < DAM.half + 40 ? Math.hypot(x - DAM.x, z - DAM.z) > DAM.R - 4 && x > DAM.x : x >= 935 || x > 480 && z < -480;
// roads: x0, z0, x1, z1, half width, 1 asphalt on the plain, 2 asphalt that follows the land, 0 a track
export const ROADS = [[-1250, 342, -1250, 1350, 5.5, 1], [-1250, -262, -1250, -1200, 5.5, 1], [-400, 1350, -400, 1660, 5, 1], [1575, 1350, 1575, 660, 5, 2], [1240, 785, 1870, 785, 5, 2], [1250, 700, 1860, 700, 3.6, 2], [1250, 875, 1860, 875, 3.6, 2], [-690, 1800, -90, 1800, 6, 0], [-690, 1800, -800, 1850, 6, 0], [-2700, 520, -2300, 505, 4, 0], [-2300, 505, -1900, 420, 4, 0], [-1900, 420, -1500, 205, 4, 0], [-1500, 205, -1080, 100, 4, 0], [-1080, 100, -620, 92, 4, 0], [-620, 92, 620, 88, 4.5, 0], [620, 88, 760, 40, 4.5, 0], [-700, -1200, 1130, -1010, 5, 0], [1130, -1010, 1250, -990, 5, 0], [1250, -990, 1890, -990, 5, 0], [2200, 1350, 2180, 2300, 4, 0], [-2600, 1350, -2700, 2500, 4, 0]];
export const seg = (x, z, R) => seg0(x, z, R[0], R[1], R[2], R[3]) - R[4];
export const roadGap = (x, z) => { let d = Math.abs(z - HWY.z) - HWY.half; for (const R of ROADS) d = Math.min(d, seg(x, z, R)); return d; };
// the ground of the fights: nothing stands in the way there. x0, z0, x1, z1
const KEEP0 = [{ x0: -640, x1: 640, z0: 15, z1: 165 }, { x0: -2560, x1: -1960, z0: 400, z1: 600 }];
export const KEEP = [[-640, 15, 640, 165], [-2560, 400, -1960, 600], [-2280, -1440, -720, -1180], [-690, 1700, -100, 1900], [-800, 1310, 900, 1390], [1240, 762, 1870, 810], [1260, -1080, 1890, -900]];
export const kept = (x, z, p = 0) => KEEP.some((k) => x > k[0] - p && x < k[2] + p && z > k[1] - p && z < k[3] + p);
// the heights the land is drawn with, one every 16 m; what the game asks for lies on the same triangles
export const M = 512; let HI = null; const W = M + 1;
export function heights() { if (HI) return HI; HI = new Float32Array(W * W); for (let j = 0, k = 0; j <= M; j++) for (let i = 0; i <= M; i++, k++) HI[k] = bare(i * 16 - HALF, j * 16 - HALF); return HI; }
// a square is cut along the diagonal that climbs less, so a cliff that runs across the grid has a straight edge and no teeth
export function drawn(x, z) { const H = HI || heights(), u = Math.max(0, Math.min(M - .001, (x + HALF) / 16)), v = Math.max(0, Math.min(M - .001, (z + HALF) / 16)), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * W + i; if (Math.abs(H[k] - H[k + W + 1]) < Math.abs(H[k + 1] - H[k + W])) return f > g ? H[k] * (1 - f) + H[k + 1] * (f - g) + H[k + W + 1] * g : H[k] * (1 - g) + H[k + W] * (g - f) + H[k + W + 1] * f; return f + g < 1 ? H[k] * (1 - f - g) + H[k + 1] * f + H[k + W] * g : H[k + W + 1] * (f + g - 1) + H[k + 1] * (1 - g) + H[k + W] * (1 - f); }
export const ground = (x, z) => { const h = Math.max(Math.abs(x), Math.abs(z)) >= HALF ? bare(x, z) : drawn(x, z); return h < LAKE && behind(x, z) ? LAKE : h; };
// metres to water, below nought on it. The lake counts too, though it lies high above the river
export const coast = (x, z) => { let c = 900; if (x < 900 && Math.abs(z - mid(x)) < 340) c = river(x, z); if (behind(x, z)) c = Math.min(c, (drawn(x, z) - LAKE) * 6); return c; };
export const onLake = (x, z) => behind(x, z) && drawn(x, z) < LAKE;
// is the river to be seen from e in the direction of its point x, z? Asked for the mirror in the water, which costs nothing while the walls hide it
export const wet = (x, z, e) => x < 900 && Math.abs(z - mid(x)) < 340 && river(x, z) <= 0 && [.35, .6, .8, .92].every((t) => e.y * (1 - t) > drawn(e.x + (x - e.x) * t, e.z + (z - e.z) * t) - 4);
const in_ = (R, x, z, p = 0) => x > R.x0 - p && x < R.x1 + p && z > R.z0 - p && z < R.z1 + p;
const ZONES = [{ id: 'strip', ...STRIP }, { id: 'mine', ...MINE }, { id: 'town', ...TOWN }, { id: 'radar', ...MESA }];
export const zoneAt = (x, z, p = 0) => ZONES.find((q) => in_(q, x, z, p)) || null;
export const inCity = (x, z) => !!zoneAt(x, z);
export const solids = new Solids();
export const slope = (x, z, d = 8) => Math.hypot(ground(x + d, z) - ground(x - d, z), ground(x, z + d) - ground(x, z - d)) / (2 * d);
export const openAt = (x, z) => { if (Math.max(Math.abs(x), Math.abs(z)) > 3200 || zoneAt(x, z, 30) || coast(x, z) < 30 || Math.abs(x - HIGH.x) < 60 && z > HIGH.z0 - 60 && z < HIGH.z1 + 60) return false; const h = ground(x, z); return [[50, 0], [-50, 0], [0, 50], [0, -50]].every(([a, b]) => Math.abs(ground(x + a, z + b) - h) < 6); };
// how thick the dry scrub and the junipers stand, 0 to 1; the ground is coloured by the same sum. Along the river it is green
export const green = (x, z) => { if (x > 700 || Math.abs(z - mid(x)) > 330 || kept(x, z, 6)) return 0; const c = river(x, z); return c < 5 || c > 74 ? 0 : ss(5, 12, c) * ss(74, 34, c) * ss(.36, .58, vnoise(x / 74 + 4, z / 74)); };
export const scrub = (x, z) => { if (kept(x, z, 4) || roadGap(x, z) < 3) return 0; const n = vnoise(x / 260 + 31, z / 260) * .6 + vnoise(x / 84, z / 84 + 12) * .4; return ss(.40, .66, n) * ss(.62, .34, slope(x, z)) * (coast(x, z) < 6 ? 0 : 1); };
export const VILLAGES = [[(TOWN.x0 + TOWN.x1) / 2, (TOWN.z0 + TOWN.z1) / 2]];
export const LANDMARKS = [];
export const CANYON = { id: 'canyon', name: 'Caldrin Canyon', cell: 16, high: 460, ground, coast, wet, slope, zoneAt, inCity, openAt, solids, VILLAGES, LANDMARKS, box: [-3300, -2300, 3300, 2500, 440] };
