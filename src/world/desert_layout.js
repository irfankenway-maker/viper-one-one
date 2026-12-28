// The plan of the Hadar Basin: a dry basin with dunes, mesas, a refinery and pump fields, a highway, a small town and an airstrip.
// Like layout.js it only says where things are and how high the land is. Roads and yards lie at the same height as the city's streets, so everything that drives or stands works on both maps.
import { QUAY, HALF, rand, vnoise, Solids } from './layout.js';
const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const fbm = (x, y, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += vnoise(x, y) * a; x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return s / .94; };
export const HWY = { z: 0, half: 13 };                                                                             // the highway runs from edge to edge
export const REF = { x0: 700, x1: 1560, z0: -880, z1: -250 }, TOWN = { x0: -860, x1: -160, z0: 210, z1: 800 }, STRIP = { x0: 900, x1: 3150, z0: 1480, z1: 1960, run: 1640, half: 23, taxi: 1790 }, PUMPS = { x0: -2700, x1: -1500, z0: -1900, z1: -620 }, WELLS = { x0: -760, x1: 260, z0: -1900, z1: -900 }, DEPOT = { x0: 2160, x1: 2760, z0: -960, z1: -380 };
// levelled ground: k says how flat (1 dead level), b how far the slope around it reaches
const FLATS = [{ ...REF, k: 1, b: 190 }, { ...TOWN, k: 1, b: 170 }, { ...STRIP, k: 1, b: 260 }, { ...DEPOT, k: 1, b: 180 }, { ...PUMPS, k: .72, b: 420 }, { ...WELLS, k: .8, b: 360 }];
// roads: x0, z0, x1, z1, half width, 1 asphalt or 0 dirt. The highway itself stands in the shader
export const ROADS = [[1130, 0, 1130, -900, 6, 1], [700, -560, 1560, -560, 5.5, 1], [1560, -560, 2460, -560, 5, 0], [2460, 0, 2460, -960, 6, 1], [1900, 0, 1900, 1790, 6, 1], [-510, 0, -510, 820, 5, 0], [-860, 500, -160, 500, 5, 0], [-690, 230, -690, 790, 3.4, 0], [-330, 230, -330, 790, 3.4, 0], [-860, 330, -160, 330, 3.4, 0], [-860, 670, -160, 670, 3.4, 0], [-250, 0, -250, -1880, 4, 0], [-740, -1400, 250, -1400, 3.6, 0], [-2100, 0, -2100, -1880, 4.4, 0], [-2700, -1250, -1500, -1250, 3.6, 0], [-1500, -1250, -740, -1400, 3.6, 0], [-510, 820, -300, 1500, 3.6, 0]];
export const wadi = (z) => -1210 + 210 * Math.sin(z / 640 + .5) + 84 * Math.sin(z / 235);                          // middle of the dry river
const rect = (R, x, z) => Math.hypot(Math.max(R.x0 - x, 0, x - R.x1), Math.max(R.z0 - z, 0, z - R.z1));
// single table mountains that stand where one sees them from the fights: x, z, radius, height
export const BUTTES = [[2050, -1750, 270, 190], [2620, -1560, 170, 150], [-2950, 560, 240, 170], [3350, 420, 300, 210], [420, -2620, 330, 220], [-3300, -900, 260, 180], [-1750, 1130, 95, 118], [3300, -900, 160, 160]];
function level(x, z) { let m = ss(14, 170, Math.abs(z)); for (const F of FLATS) { const d = rect(F, x, z); if (d < F.b) m = Math.min(m, 1 - F.k * (1 - ss(0, F.b, d))); } for (const R of ROADS) if (R[5]) { const d = rect({ x0: Math.min(R[0], R[2]), x1: Math.max(R[0], R[2]), z0: Math.min(R[1], R[3]), z1: Math.max(R[1], R[3]) }, x, z); if (d < 330) m = Math.min(m, .06 + .94 * ss(8, 330, d + 90 * (vnoise(x / 130 + 5, z / 130) - .5) * ss(8, 60, d))); } return m; }
function dune(x, z) {                                                                                              // long slopes to the wind, steep ones behind the crest
  const u = x * .86 + z * .51, w = -x * .51 + z * .86, q = u / 430 + 1.5 * fbm(w / 1150 + 3, u / 2600, 3) + .16 * vnoise(w / 170, u / 500), f = q - Math.floor(q), i = Math.floor(q), a = 16 + 30 * vnoise(w / 640 + i * 7.3, i * 3.1), p = f < .7 ? Math.pow(f / .7, 1.45) : 1 - ss(0, 1, (f - .7) / .3) ; return a * p + 9 * vnoise(x / 700, z / 700);
}
let rock = 0; export const rockHere = () => rock;                                                                 // of the last place asked for: 1 bare rock, 0 sand
export function ground(x, z) {
  rock = 0;
  const far = Math.max(Math.abs(x), Math.abs(z)), m = level(x, z); if (m <= 0) return QUAY;
  let h = 2 + 11 * fbm(x / 820 + 5, z / 820, 4); const D = ss(900, 1700, z + .25 * x + 300 * (vnoise(x / 900, 3) - .5)) * ss(900, -100, x) + .75 * ss(2300, 3200, z) * ss(-200, 900, x); if (D > 0) h += Math.min(1, D) * dune(x, z);
  const wd = Math.abs(x - wadi(z)); if (wd < 620) h = (h + 8 * (1 - ss(140, 620, wd))) * ss(26, 82, wd);
  // rock: a broken edge, a foot of rubble, one or two steps
  const n = fbm(x / 1650 + 11.3, z / 1650 + 2.1, 5), ring = Math.max(ss(1900, 3100, -z), ss(2700, 3700, x) * (1 - .8 * ss(900, 1700, z)), ss(2900, 3800, -x) * (1 - ss(300, 1200, z)), ss(3300, 4200, far)), e = n + .20 * ring - .20; let k = 0;
  if (e > .36) k = 34 * ss(.40, .52, e) + (92 + 70 * vnoise(x / 2300, z / 2300)) * ss(.515, .55, e) + 78 * ss(.63, .66, e);
  for (const [bx, bz, r, H] of BUTTES) { const dx = x - bx, dz = z - bz; if (Math.abs(dx) > r * 2.2 || Math.abs(dz) > r * 2.2) continue; const d = Math.hypot(dx, dz) + r * .55 * (fbm(x / 210 + bx, z / 210, 3) - .5); k = Math.max(k, H * (.26 * (1 - ss(r * .8, r * 1.75, d)) + .52 * (1 - ss(r * .74, r * .74 + 46, d)) + .22 * (1 - ss(r * .5, r * .5 + 38, d)))); }
  rock = Math.max(ss(6, 26, k), ss(HALF, HALF + 500, far)); if (k > 0) { const g = 1 - Math.abs(2 * vnoise(x / 118 + 7, z / 118) - 1); h = h * (1 - ss(10, 90, k)) + k + ss(18, 90, k) * (g - .6) * 26; }
  if (far > HALF) { const r = 1 - Math.abs(fbm(x / 3400 + 3, z / 3400, 5) * 2 - 1); h += ss(HALF, 9000, far) * r * r * 620 * (.5 + fbm(x / 7000, z / 7000 + 7, 3)); }
  return QUAY + Math.max(0, h * m);
}
const in_ = (R, x, z, p = 0) => x > R.x0 - p && x < R.x1 + p && z > R.z0 - p && z < R.z1 + p;
const ZONES = [{ id: 'refinery', ...REF }, { id: 'town', ...TOWN }, { id: 'strip', ...STRIP }, { id: 'depot', ...DEPOT }];
export const zoneAt = (x, z, p = 0) => ZONES.find((q) => in_(q, x, z, p)) || null;
export const inCity = (x, z) => Math.abs(z) < 60 || !!zoneAt(x, z);
export const solids = new Solids();
// open, nearly level ground, where a side fight can stand
export const openAt = (x, z) => { if (Math.max(Math.abs(x), Math.abs(z)) > 3300 || zoneAt(x, z, 30)) return false; const h = ground(x, z); return h < 30 && [[60, 0], [-60, 0], [0, 60], [0, -60]].every(([a, b]) => Math.abs(ground(x + a, z + b) - h) < 7); };
export const VILLAGES = [[(TOWN.x0 + TOWN.x1) / 2, (TOWN.z0 + TOWN.z1) / 2]];
export const LANDMARKS = [];
export const DESERT = { id: 'desert', name: 'Hadar Basin', cell: 32, ground, zoneAt, inCity, openAt, solids, VILLAGES, LANDMARKS, box: [-3300, -2900, 3400, 3000, 240] };
