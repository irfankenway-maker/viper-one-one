// The plan of the Maravei Islands: a long island with a volcanic ridge, a river that falls from it and runs to the sea, a harbour on a narrow strait, an airstrip cut out of the trees, a radar shelf, and smaller islands round a lagoon.
// Like layout.js it only says where things are and how high the land is. Flat land lies at the height of the city's streets, the sea at nought. The strait runs along z = 0, where the gunboats patrol.
import { QUAY, HALF, vnoise, Solids } from './layout.js';
const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const fbm = (x, y, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += vnoise(x, y) * a; x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return s / .94; };
const rect = (R, x, z) => Math.hypot(Math.max(R.x0 - x, 0, x - R.x1), Math.max(R.z0 - z, 0, z - R.z1));
const inner = (R, x, z) => Math.min(x - R.x0, R.x1 - x, z - R.z0, R.z1 - z);                                      // metres inside a box, below nought outside
export const PORT = { x0: -150, x1: 600, z0: -440, z1: -150 }, STRIP = { x0: -2400, x1: -1060, z0: -810, z1: -560, run: -700, half: 15, apron: -606 }, SHELF = { x0: 560, x1: 1260, z0: -1510, z1: -1270, h: 132 };
export const MEADOW = { x0: -1900, x1: -1330, z0: 820, z1: 1060 }, PLANT = { x0: -60, x1: 620, z0: 590, z1: 830 }, FUEL = { x0: 1470, x1: 2020, z0: 1130, z1: 1350 }, SHORE = { x0: -230, x1: 720, z0: 200, z1: 300 }, STILTS = { x0: -1090, x1: -850, z0: 770, z1: 1000 };
const HEAD = { x0: -1050, x1: -100, z0: -1700, z1: -330 };                                                        // the land about the river
export const FALL = { x: -650, z: -1206, h: 118, w: 15 }, BRIDGE = { z: -430, x0: -826, x1: -668, half: 5 };
// islands: middle, half sizes, how square, height of the hills
export const ISLES = [[-450, -1400, 2420, 1250, 3, 0], [250, 780, 800, 600, 2.4, 105], [-1660, 940, 560, 420, 2.4, 78], [2640, -330, 400, 640, 2.2, 215], [1760, 1240, 540, 390, 2.4, 62],
  [1290, 520, 96, 70, 2, 16], [1500, 350, 58, 74, 2, 12], [-880, 470, 88, 60, 2, 14], [-560, 1500, 130, 96, 2, 26], [-2560, 240, 150, 108, 2, 34], [-2780, 1200, 104, 84, 2, 18], [1080, 1760, 128, 100, 2, 24], [2560, 760, 110, 88, 2, 20], [-1240, 1640, 74, 60, 2, 10], [2300, -1500, 170, 210, 2, 74], [2980, 1500, 90, 70, 2, 12]];
// far islands, only to look at: middle, half sizes, height
export const FAR = [[-9200, -5200, 1900, 1200, 620], [-2600, -11800, 2600, 1100, 840], [7400, -8600, 1500, 1500, 960], [11600, -900, 1300, 900, 430], [8600, 6900, 2100, 900, 560], [-800, 10400, 1500, 700, 330], [-10800, 5200, 1700, 1300, 710], [4700, 12900, 2400, 1000, 640]];
export const riv = (z) => -720 + 70 * Math.sin(z / 170) + 30 * Math.sin(z / 71 + 1) * ss(-1120, -1000, z);       // middle of the river
const pool = (x, z) => Math.hypot((x - FALL.x) / 1.25, z + 1158) - 44;
// metres to the water of the river and the pool under the fall, below nought in it
export function river(x, z) { const p = pool(x, z); if (z < -1200 || z > -100) return p; const w = 25 + 5 * Math.sin(z / 93) + 46 * ss(-330, -150, z), a = Math.abs(x - riv(z)) / Math.hypot(1, (riv(z + 4) - riv(z - 4)) / 8) - w; return Math.min(p, z < -1150 ? 1e3 : a); }
// metres to the sea or the river, positive on land. Only what is natural
function shore0(x, z) {
  const x0 = x, z0 = z; { const u = 620 * (vnoise(x / 760 + 31, z / 760) - .5) + 210 * (vnoise(x / 290, z / 290 + 14) - .5), v = 560 * (vnoise(x / 700, z / 700 + 27) - .5) + 200 * (vnoise(x / 270 + 11, z / 270) - .5); x += u; z += v; }   // bays and capes
  let c = -1e4; const n = 90 * (vnoise(x0 / 300 + 7, z0 / 300) - .5) + 34 * (vnoise(x0 / 118, z0 / 118 + 5) - .5);
  for (const [X, Z, rx, rz, p] of ISLES) { const a = Math.abs(x - X) / rx, b = Math.abs(z - Z) / rz, m = Math.min(rx, rz); if (a > 3.2 && b > 3.2 && m < 300) continue; const q = p === 2 ? Math.hypot(a, b) : (a ** p + b ** p) ** (1 / p), e = (1 - q) * (q > 1 ? Math.min(m * 1.4, (rx * a + rz * b) / (a + b)) : m) + n * Math.min(1, m / 330); c = Math.max(c, e); }
  x = x0; z = z0; for (const F of [MEADOW, PLANT, FUEL, SHORE, STRIP, SHELF, HEAD]) { const q = 58 - rect(F, x, z) * .9 + n * .5; const h = Math.max(70 - Math.abs(c - q), 0) / 70; c = Math.max(c, q) + h * h * 17; }   // round everything that has to be land
  const s = Math.abs(z + 5 + 14 * Math.sin(x / 410)) - 150 - 16 * vnoise(x / 170, 3) + 2600 * ss(1050, 1900, Math.abs(x)); return Math.min(c, s);   // the strait
}
export const quay = (x, z) => inner(PORT, x, z);
const shore1 = (x, z) => Math.max(Math.min(shore0(x, z), river(x, z)), quay(x, z));
// worked out once every 16 m, and between the points a straight line: it is asked for thousands of times a second
export const M = 512; let CO = null, HI = null;
export function shores() { if (CO) return CO; CO = new Float32Array((M + 1) * (M + 1)); for (let j = 0, k = 0; j <= M; j++) for (let i = 0; i <= M; i++, k++) CO[k] = shore1(i * 16 - HALF, j * 16 - HALF); return CO; }
export function shoreAt(x, z) { const C = CO || shores(), u = Math.max(0, Math.min(M - 1e-3, (x + HALF) / 16)), v = Math.max(0, Math.min(M - 1e-3, (z + HALF) / 16)), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * (M + 1) + i; return (C[k] * (1 - f) + C[k + 1] * f) * (1 - g) + (C[k + M + 1] * (1 - f) + C[k + M + 2] * f) * g; }
// the bridge carries whatever drives over it, so to the game there is land under the deck
const deck = (x, z) => Math.min(x - BRIDGE.x0 + 30, BRIDGE.x1 + 30 - x, BRIDGE.half + 3.5 - Math.abs(z - BRIDGE.z) + 6);
export function coast(x, z) { const c = shoreAt(x, z); return c < 30 && Math.abs(z - BRIDGE.z) < 16 ? Math.max(c, deck(x, z)) : c; }
// roads: x0, z0, x1, z1, half width, 1 asphalt or 0 a track of red earth
export const ROADS = [[600, -300, -60, -300, 5, 1], [-60, -300, -480, -430, 4.5, 1], [-480, -430, -1040, -430, 4.5, 1], [-1040, -430, -1210, -590, 4.5, 1], [100, -300, 100, -430, 3.6, 1], [360, -300, 360, -430, 3.6, 1], [600, -300, 880, -620, 4, 0], [880, -620, 700, -830, 4, 0], [700, -830, 1130, -1010, 4, 0], [1130, -1010, 1010, -1270, 4, 0], [600, 706, -40, 716, 4, 0], [-40, 716, -170, 420, 4, 0], [-170, 420, -170, 250, 4, 0], [-170, 250, 700, 262, 4, 0], [-1330, 940, -1880, 930, 3.6, 0], [1490, 1240, 2000, 1246, 4, 0], [-1240, -610, -2360, -604, 3.6, 0]];
export const seg = (x, z, R) => { const dx = R[2] - R[0], dz = R[3] - R[1], t = Math.max(0, Math.min(1, ((x - R[0]) * dx + (z - R[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - R[0] - dx * t, z - R[1] - dz * t) - R[4]; };
export const roadGap = (x, z) => { let d = 1e9; for (const R of ROADS) d = Math.min(d, seg(x, z, R)); return d; };
const FLATS = [PORT, STRIP, MEADOW, PLANT, FUEL, SHORE];
// metres outside everything that has to lie flat
function low(x, z) { let d = 1e9; for (const F of FLATS) d = Math.min(d, rect(F, x, z)); for (const R of ROADS) if (R[5]) d = Math.min(d, Math.max(0, seg(x, z, R) - 10)); return d; }
// the land as nature made it, straight from the sea's edge: a beach of one in ten, then flat, then hills
export function bare(x, z) {
  const c = shoreAt(x, z); if (c <= 0) return Math.max(-14, c * .1); let h = 0; const f = low(x, z), wob = 70 * (vnoise(x / 210 + 4, z / 210) - .5) + 30 * (vnoise(x / 84, z / 84 + 3) - .5), k = ss(36, 330, c + wob) * ss(0, 240, f + wob * Math.min(1, f / 60));
  if (k > 0) {
    // ribs and gullies that run down from the ridge, as rain cuts them into old lava
    const a = x + 130 * (vnoise(x / 420 + 9, z / 420) - .5) + 46 * (vnoise(x / 130, z / 130) - .5), rib = (s, l, o) => 1 - Math.abs(2 * vnoise(a / s + o, z / l + o) - 1);
    if (z < -300 && x < 2050) { const e = ss(-2560, -1500, x) * (1 - ss(700, 1750, x)), t = z + 1840 + 130 * Math.sin(x / 610 + 1) + 90 * Math.sin(x / 260), w = t > 0 ? 560 : 400, top = 330 + 330 * Math.exp(-(((x + 1080) / 420) ** 2)) + 170 * Math.exp(-(((x + 60) / 300) ** 2)) + 120 * vnoise(x / 260, 9), r = Math.exp(-((Math.abs(t) / w) ** 1.45)); h = e * top * r; h += k * ss(30, 240, h) * ((rib(190, 760, 2) - .5) * 150 + (rib(83, 300, 6) - .5) * 52) + 74 * fbm(x / 460 + 2, z / 460, 3) * k; }
    else for (const [X, Z, rx, rz, , H] of ISLES) if (H) { const q = Math.hypot((x - X) / rx, (z - Z) / rz); if (q < 1.3) h = Math.max(h, H * 1.5 * Math.exp(-q * q * 3.2) * (.55 + .9 * fbm(x / 240 + X, z / 240, 3)) + H * .22 * (rib(120, 300, 4) - .5)); }
    // the valley of the river stays low, and ends in the wall that the water falls from
    const v = river(x, z), nr = Math.min(1, Math.max(0, (v - 24) / 330)); if (z < -100 && z > -1300) h *= nr * nr * (3 - 2 * nr) * .9 + .1 * Math.min(1, Math.max(0, v) / 60); h *= k;
  }
  if (Math.abs(x - FALL.x) < 420 && z < -1180 && z > -1700) { const s = Math.abs(x - FALL.x), H = (FALL.h + 34 * vnoise(x / 74 + 2, 4) * ss(16, 90, s)) * (1 - ss(150, 400, s + 60 * vnoise(x / 60, z / 60))); const cut = ss(0, 46, -1184 - z), side = ss(80, 250, s); h = Math.max(h * (cut + (1 - cut) * side), H * ss(-1196 - 10 * vnoise(x / 38, 1), -1236, z)); }
  const q = rect(SHELF, x, z); if (q < 230) { const m = 1 - ss(0, 230, q + 34 * (vnoise(x / 70, z / 70) - .5) * Math.min(1, q / 40)); h = h * (1 - m) + SHELF.h * m; }
  if (h < 3 && f > 0) h += 2.2 * fbm(x / 90, z / 90, 2) * ss(30, 90, c) * Math.min(1, f / 50);
  return Math.min(QUAY, c * .1) + Math.max(0, h) - (quay(x, z) > 6 && (z > PORT.z1 - 34 || x < PORT.x0 + 34 || x > PORT.x1 - 34) ? .9 : 0);                                       // the quay is a slab of its own, laid over the ground
}
// the heights the land is drawn with, one every 16 m; what the game asks for lies on the same triangles
export function heights() { if (HI) return HI; HI = new Float32Array((M + 1) * (M + 1)); for (let j = 0, k = 0; j <= M; j++) for (let i = 0; i <= M; i++, k++) HI[k] = bare(i * 16 - HALF, j * 16 - HALF); return HI; }
export function drawn(x, z) { const H = HI || heights(), u = Math.min(M - .001, (x + HALF) / 16), v = Math.min(M - .001, (z + HALF) / 16), i = u | 0, j = v | 0, f = u - i, g = v - j, W = M + 1, k = j * W + i; return f + g < 1 ? H[k] * (1 - f - g) + H[k + 1] * f + H[k + W] * g : H[k + W + 1] * (f + g - 1) + H[k + 1] * (1 - g) + H[k + W] * (1 - f); }
export const ground = (x, z) => { if (Math.max(Math.abs(x), Math.abs(z)) >= HALF) return far(x, z); const h = drawn(x, z); return h < QUAY && (quay(x, z) > 0 || Math.abs(z - BRIDGE.z) < BRIDGE.half + 1 && x > BRIDGE.x0 - 4 && x < BRIDGE.x1 + 4) ? QUAY : h; };
export function far(x, z) { let h = -14; for (const [X, Z, rx, rz, H] of FAR) { const q = Math.hypot((x - X) / rx, (z - Z) / rz); if (q > 1.15) continue; const r = 1 - Math.abs(2 * fbm(x / 1300 + X, z / 1300, 4) - 1); h = Math.max(h, H * (1 - q * q) * (.35 + .95 * r) + (1 - q) * 30 - 8); } return h; }
const in_ = (R, x, z, p = 0) => x > R.x0 - p && x < R.x1 + p && z > R.z0 - p && z < R.z1 + p;
const ZONES = [{ id: 'port', ...PORT }, { id: 'strip', ...STRIP }, { id: 'radar', ...SHELF }, { id: 'stilts', ...STILTS }];
export const zoneAt = (x, z, p = 0) => ZONES.find((q) => in_(q, x, z, p)) || null;
export const inCity = (x, z) => !!zoneAt(x, z);
export const solids = new Solids();
// the ground of the fights: no trees, nothing that stands in the way. x0, z0, x1, z1
export const KEEP = [[-1060, -500, -540, -360], [-2400, -770, -1060, -630], [600, -1470, 1240, -1290], [-1880, 850, -1340, 1010], [40, 610, 600, 790], [1480, 1160, 2010, 1320], [-220, 200, 420, 292], [-140, -280, 590, -165]];
export const kept = (x, z, p = 0) => KEEP.some((k) => x > k[0] - p && x < k[2] + p && z > k[1] - p && z < k[3] + p);
// open places in the forest: old gardens, burnt land, marsh. Each one is big enough for a fight at its edge
export const GLADES = [[-1780, -330, 120], [-300, -640, 130], [330, -640, 120], [1290, -480, 130], [-1500, -1010, 110], [160, 1090, 110], [-60, 460, 100], [2260, -80, 90], [1420, -820, 110], [-2140, -1060, 100]];
const glade = (x, z) => { let k = 1; for (const [X, Z, R] of GLADES) { const d = Math.hypot(x - X, z - Z) + 60 * (vnoise(x / 47, z / 47) - .5); if (d < R + 40) k = Math.min(k, ss(R * .72, R * 1.05, d)); } return k; };
// how thick the forest stands, 0 to 1. The ground shader reads the same sum from a picture, so that the forest goes on where trees are no longer drawn
// small islets are drawn with a narrow strip of sand, not a wide ring. Only the picture: the land itself, and where things stand, stay as they are
export const islet = (x, z) => { let m = 1; for (const [X, Z, rx, rz] of ISLES) if (rx < 180) m = Math.min(m, .22 + .78 * ss(1.5, 2.6, Math.hypot((x - X) / rx, (z - Z) / rz))); return m; };
export const beach = (x, z) => 8 + ss(30, 170, river(x, z)) * (-1 + 50 * ss(.36, .70, vnoise(x / 330 + 70, z / 330) * .8 + vnoise(x / 90, z / 90 + 31) * .2));
// metres to the sea, stretched so that the sand ends at 34 everywhere, whether the beach is wide or a mere strip
export const shelf = (x, z, c = shoreAt(x, z), narrow = 1) => { if (c <= 0 || c > 200) return c; const b = 8 + (beach(x, z) - 8) * narrow; return c < b ? c * 34 / b : c - b + 34; };
export function wood(x, z) { if (kept(x, z, 10 + 16 * vnoise(x / 26, z / 26))) return 0; const c = shelf(x, z); if (c < 30) return 0; if (in_(PORT, x, z, 14) || in_(STRIP, x, z, 6) || in_(SHELF, x, z, -14)) return 0; let k = ss(30, 62, c + 34 * (vnoise(x / 36, z / 36) - .5)) * ss(.10, .22, vnoise(x / 150 + 20, z / 150) * .7 + vnoise(x / 52, z / 52 + 3) * .3) * glade(x, z); if (k <= 0) return 0; return k * ss(6, 17, roadGap(x, z)) * (Math.hypot(x - FALL.x, (z + 1170) * .9) < 74 ? 0 : 1); }
export const openAt = (x, z) => { if (Math.max(Math.abs(x), Math.abs(z)) > 3000 || in_(PORT, x, z, 30) || in_(STILTS, x, z, 60)) return false; if (coast(x, z) < 58) return false; const h = ground(x, z); return h < 26 && wood(x, z) < .3 && [[46, 0], [-46, 0], [0, 46], [0, -46]].every(([a, b]) => Math.abs(ground(x + a, z + b) - h) < 7 && shoreAt(x + a, z + b) > 20); };
export const VILLAGES = [[-1000, 930], [220, -360]];
export const LANDMARKS = [];
export const JUNGLE = { id: 'jungle', name: 'Maravei Islands', cell: 16, ground, coast, zoneAt, inCity, openAt, solids, VILLAGES, LANDMARKS, box: [-2900, -2700, 2900, 1800, 700] };
