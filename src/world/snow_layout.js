// The plan of the Karsk Range: a deep valley with a frozen river and lake, a village, a small airfield, a depot cut into the rock and a radar station on a shelf.
// Like layout.js it only says where things are and how high the land is. The valley floor lies at the height of the city's streets, so everything that drives or stands works here too.
import { QUAY, HALF, rand, vnoise, Solids } from './layout.js';
const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const fbm = (x, y, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += vnoise(x, y) * a; x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return s / .94; };
const rect = (R, x, z) => Math.hypot(Math.max(R.x0 - x, 0, x - R.x1), Math.max(R.z0 - z, 0, z - R.z1));
export const HWY = { z: 0, half: 7, x0: -3040, x1: 3040 };                                                         // the valley road, from tunnel to tunnel
export const STRIP = { x0: -2560, x1: -760, z0: 1300, z1: 1740, run: 1640, half: 21, taxi: 1515, apron: 1400 }, VILLAGE = { x0: 430, x1: 1090, z0: 150, z1: 720 }, DEPOT = { x0: 1760, x1: 2320, z0: -1130, z1: -700 }, SAW = { x0: 2020, x1: 2620, z0: 560, z1: 900 };
export const SHELF = { x0: -960, x1: 170, z0: -1420, z1: -1070, h: 92 }, LAKE = { x: -2050, z: -560, rx: 640, rz: 330 }, RAIL = { x: 1480, z0: -900, z1: 860, h: 58, gap: 44 };
export const riv = (x) => -330 + 120 * Math.sin(x / 620 + .4) + 45 * Math.sin(x / 230);                           // middle of the river
export const lakeAt = (x, z) => { const a = (x - LAKE.x) / LAKE.rx, b = (z - LAKE.z) / LAKE.rz, q = Math.hypot(a, b) || 1e-6; return (q - 1) * Math.min(LAKE.rx, LAKE.rz) + 60 * (vnoise(x / 190 + 4, z / 190) - .5); };
// metres to the ice, below nought on it
export const ice = (x, z) => Math.min(lakeAt(x, z), Math.max(Math.abs(z - riv(x)) / Math.hypot(1, (riv(x + 4) - riv(x - 4)) / 8) - 21 - 7 * Math.sin(x / 97), -1700 - x, x - 2950));
// the floor of the valley: boxes that run into each other
const FLOOR = [{ x0: -2980, x1: 2980, z0: -600, z1: 600 }, { x0: -2820, x1: -1300, z0: -980, z1: 300 }, { x0: -2780, x1: -480, z0: 500, z1: 1860 }, { x0: 200, x1: 1200, z0: 0, z1: 900 }, { x0: 1720, x1: 2360, z0: -1130, z1: 0 }, { x0: 1820, x1: 2800, z0: 0, z1: 1060 }];
const FLATS = [STRIP, VILLAGE, DEPOT, SAW];
// roads: x0, z0, x1, z1, half width, 1 cleared asphalt or 0 a track in the snow
export const ROADS = [[-1500, 0, -1500, 1400, 5, 1], [740, 0, 740, 720, 4.5, 1], [430, 330, 1090, 330, 4, 1], [430, 540, 1090, 540, 3.6, 1], [2040, 0, 2040, -1120, 6, 1], [2280, 0, 2280, 880, 5, 1], [-900, -1240, 110, -1240, 5.5, 1], [-420, 0, -420, -600, 4, 0], [-420, -600, -820, -760, 4, 0], [-820, -760, -160, -900, 4, 0], [-160, -900, -560, -1080, 4, 0], [-560, -1080, -560, -1240, 4, 0], [-2050, 0, -2050, -250, 4, 0], [-300, 330, 430, 330, 4, 0], [-1500, 700, -700, 420, 3.6, 0], [-700, 420, -300, 330, 3.6, 0], [2280, 880, 2280, 1040, 4, 0]];
export const seg = (x, z, R) => { const dx = R[2] - R[0], dz = R[3] - R[1], t = Math.max(0, Math.min(1, ((x - R[0]) * dx + (z - R[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - R[0] - dx * t, z - R[1] - dz * t) - R[4]; };
const VAL = [HWY.x0, 0, HWY.x1, 0, HWY.half, 1];
export const roadGap = (x, z) => { let d = seg(x, z, VAL); for (const R of ROADS) d = Math.min(d, seg(x, z, R)); return d; };
// metres outside the floor of the valley; the mountains grow with it
export function out(x, z) {
  let d = 1e9; for (const F of FLOOR) { const e = rect(F, x, z), h = Math.max(90 - Math.abs(d - e), 0) / 90; d = Math.min(d, e) - h * h * 22; } d += 150 * (vnoise(x / 610 + 5, z / 610) - .5) + 130 * (vnoise(x / 330 + 2, z / 330) - .5) + 50 * (vnoise(x / 130, z / 130 + 8) - .5);
  for (const F of FLATS) d = Math.min(d, rect(F, x, z)); d = Math.min(d, Math.max(0, seg(x, z, VAL) - 12)); for (const R of ROADS) if (R[5] && R[1] !== -1240) d = Math.min(d, Math.max(0, seg(x, z, R) - 12));
  if (x > 1600 && x < 2480 && z < DEPOT.z0 - 4) d += (210 + 190 * vnoise(x / 120 + 3, z / 160)) * ss(0, 60, DEPOT.z0 - 4 - z) * ss(0, 170, x - 1600) * ss(0, 170, 2480 - x) * (1 - ss(120, 480, DEPOT.z0 - z));                     // the rock face over the depot
  return Math.max(0, d);
}
function level(x, z) { let m = ss(12, 110, seg(x, z, VAL)); for (const F of FLATS) m = Math.min(m, ss(0, 150, rect(F, x, z))); for (const R of ROADS) if (R[5]) m = Math.min(m, ss(8, 100, seg(x, z, R))); return m * ss(4, 74, ice(x, z)); }
export function ground(x, z) {
  const d = out(x, z), far = Math.max(Math.abs(x), Math.abs(z)); let h = 0; if (far < HALF) { const m = level(x, z); if (m > 0) h = m * (1.5 + 8 * fbm(x / 520 + 5, z / 520, 3)); }
  if (d > 0) {
    const e = d * d / (d + 260), r = 1 - Math.abs(2 * fbm(x / 1750 + 3.3, z / 1750 + 1.2, 4) - 1), base = 900 * (1 - Math.exp(-e / 900)) * (.36 + .62 * r * r), k = ss(40, 300, base), a = x + 120 * vnoise(x / 310 + 9, z / 310), b = z + 120 * vnoise(x / 290, z / 290 + 5), rg = (s) => 1 - Math.abs(2 * vnoise((a * .8 + b * .6) / s, (b * .8 - a * .6) / s) - 1);
    h += base + k * ((rg(520) - .5) * 160 + (rg(230) - .5) * 74 + (rg(98) - .5) * 26);
  }
  const q = rect(SHELF, x, z); if (q < 210) { const k = 1 - ss(0, 210, q); h = h * (1 - k) + SHELF.h * k; }
  return QUAY + Math.max(0, h);
}
const in_ = (R, x, z, p = 0) => x > R.x0 - p && x < R.x1 + p && z > R.z0 - p && z < R.z1 + p;
const ZONES = [{ id: 'village', ...VILLAGE }, { id: 'strip', ...STRIP }, { id: 'depot', ...DEPOT }, { id: 'saw', ...SAW }, { id: 'radar', ...SHELF }];
export const zoneAt = (x, z, p = 0) => ZONES.find((q) => in_(q, x, z, p)) || null;
export const inCity = (x, z) => Math.abs(z) < 40 && Math.abs(x) < 3000 || !!zoneAt(x, z);
export const solids = new Solids();
// the ground of the fights: no trees, nothing that stands in the way. x0, z0, x1, z1
export const KEEP = [[-1260, -90, -640, 90], [900, -90, 1420, 90], [-160, 240, 420, 420], [-430, -1320, 110, -1160], [1950, -1000, 2130, -420], [-2560, 1560, -760, 1740], [-2000, -660, -1440, -460], [2190, 120, 2370, 720]];
export const kept = (x, z, p = 0) => KEEP.some((k) => x > k[0] - p && x < k[2] + p && z > k[1] - p && z < k[3] + p);
// how thick the forest stands, 0 to 1. The ground shader reads the same sum from a picture, so that the wood goes on where trees are no longer drawn
export function wood(x, z) { if (kept(x, z, 24)) return 0; const d = out(x, z), n = vnoise(x / 240 + 31, z / 240) * .65 + vnoise(x / 88, z / 88 + 12) * .35; let k = d > 0 ? ss(8, 70, d) * ss(.36, .47, n) * (1 - ss(520, 700, d + 420 * (n - .5))) : 0; k = Math.max(k, ss(.60, .66, n) * (d > 0 ? 0 : 1)); if (k <= 0) return 0; return k * ss(10, 26, roadGap(x, z)) * ss(8, 24, ice(x, z)) * (zoneAt(x, z, 22) ? 0 : 1) * (z < RAIL.z0 - 20 || z > RAIL.z1 + 20 ? 1 : ss(10, 26, Math.abs(x - RAIL.x))); }
export const openAt = (x, z) => { if (Math.max(Math.abs(x), Math.abs(z)) > 3000 || zoneAt(x, z, 30) || Math.abs(x - RAIL.x) < 90) return false; const h = ground(x, z); return h < 24 && wood(x, z) < .2 && [[60, 0], [-60, 0], [0, 60], [0, -60]].every(([a, b]) => Math.abs(ground(x + a, z + b) - h) < 7); };
export const VILLAGES = [[(VILLAGE.x0 + VILLAGE.x1) / 2, (VILLAGE.z0 + VILLAGE.z1) / 2]];
export const LANDMARKS = [];
export const SNOW = { id: 'snow', name: 'Karsk Range', cell: 32, ground, zoneAt, inCity, openAt, solids, VILLAGES, LANDMARKS, box: [-3000, -1700, 3000, 1950, 360] };
void rand;
