// Singapore at its true size: where the land is, how high it is and what stands in the way. The numbers come from sg_data.js; without them (before the map is chosen) there is open sea.
import { QUAY, HALF, Solids } from './layout.js'; import { unpack, asker } from './sg_data.js';
export const SG0 = { D: null, ask: null }; let going = null;
export const loadSG = () => going ||= unpack('sg/map.bin').then((D) => { SG0.D = D; SG0.ask = asker(D); index(D); return D; }).catch((e) => { going = null; throw e; });
export const ground = (x, z) => SG0.ask ? SG0.ask.ground(x, z) : QUAY, coast = (x, z) => SG0.ask ? SG0.ask.coast(x, z) : 200;
// ---------- the houses as boxes, worked out square by square when somebody first asks: 180,000 of them at once would take too long
const S = 128, T = 1024, tiles = new Map(), key = (i, j) => i * 4096 + j, FIX = []; export const cut = [];                              // cut: circles in which a landmark made by hand stands instead: x, z, radius
export const skipped = (x, z) => { for (const c of cut) if ((x - c[0]) ** 2 + (z - c[1]) ** 2 < c[2] * c[2]) return true; return false; };
function index(D) {   // which houses stand in which square of 1024 m
  let o = 0; const n = D.b_x.length, at = D.b_at = new Uint32Array(n + 1); D.b_all = new Uint8Array(n); const put = (k, w, i) => { let t = tiles.get(k); if (!t) tiles.set(k, t = { b: [], h: [] }); t[w].push(i); };
  for (let i = 0; i < n; i++) { at[i] = o; const m = D.b_n[i]; let x = 0, z = 0; for (let k = 0; k < m; k++) { x += D.b_vx[o + k]; z += D.b_vz[o + k]; } x = D.X0 + (D.b_x[i] + x / m) / 4; z = D.Z0 + (D.b_z[i] + z / m) / 4; put(key(Math.floor(x / T), Math.floor(z / T)), 'b', i); o += m + D.b_o[i * 3] + D.b_o[i * 3 + 1] + D.b_o[i * 3 + 2]; } at[n] = o;
  for (let i = 0; i < D.h_x.length; i++) put(key(Math.floor((D.h_x[i] + D.X0) / T), Math.floor((D.h_z[i] + D.Z0) / T)), 'h', i);
}
class Lazy extends Map {
  constructor() { super(); this.done = new Set(); }
  put(b) { for (let i = Math.floor(b.x0 / S); i <= Math.floor(b.x1 / S); i++) for (let j = Math.floor(b.z0 / S); j <= Math.floor(b.z1 / S); j++) { const k = key(i, j); let a = super.get(k); if (!a) super.set(k, a = []); a.push(b); } }
  get(k) { if (SG0.D) { const i = Math.round(k / 4096), j = k - i * 4096; for (let a = (i - 1) >> 3; a <= (i + 1) >> 3; a++) for (let b = (j - 1) >> 3; b <= (j + 1) >> 3; b++) { const t = key(a, b); if (!this.done.has(t)) { this.done.add(t); this.fill(t); } } } return super.get(k); }
  fill(t) {
    const D = SG0.D, L = tiles.get(t); if (!L) return;
    // a turned house is cut into a row of boxes along its length, so that nobody hits a corner that is not there
    const slab = (x, z, w, d, a, y, h, y0) => { const c = Math.cos(a), s = Math.sin(a), sk = Math.min(Math.abs(c), Math.abs(s)) > .12, n = sk ? Math.min(12, Math.max(1, Math.round(w / Math.max(d, 5)))) : 1; for (let i = 0; i < n; i++) { const u = ((i + .5) / n - .5) * w, X = x + c * u, Z = z + s * u, l = w / n / 2, q = d / 2, k = sk ? .92 : 1, hx = (Math.abs(c) * l + Math.abs(s) * q) * k, hz = (Math.abs(s) * l + Math.abs(c) * q) * k; this.put({ x0: X - hx, x1: X + hx, z0: Z - hz, z1: Z + hz, h: y + h, y, y0: y0 ? y + y0 : 0, map: true }); } };
    for (const i of L.h) { const x = D.h_x[i] + D.X0, z = D.h_z[i] + D.Z0; if (skipped(x, z)) continue; slab(x, z, D.h_w[i] / 4, D.h_d[i] / 4, D.h_a[i] / 256 * Math.PI, ground(x, z), D.h_h[i] / 10 + 1.2); }
    for (const i of L.b) { if (D.b_k[i] === 12) continue; const o = D.b_at[i], n = D.b_n[i], X = [], Z = []; let cx = 0, cz = 0, lb = 0, a = 0; for (let k = 0; k < n; k++) { X.push(D.X0 + (D.b_x[i] + D.b_vx[o + k]) / 4); Z.push(D.Z0 + (D.b_z[i] + D.b_vz[o + k]) / 4); cx += X[k] / n; cz += Z[k] / n; } if (skipped(cx, cz)) continue;
      for (let k = 0; k < n; k++) { const q = (k + 1) % n, l = Math.hypot(X[q] - X[k], Z[q] - Z[k]); if (l > lb) { lb = l; a = Math.atan2(Z[q] - Z[k], X[q] - X[k]); } } const c = Math.cos(a), s = Math.sin(a); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9, area = 0; for (let k = 0; k < n; k++) { const u = X[k] * c + Z[k] * s, v = Z[k] * c - X[k] * s, q = (k + 1) % n; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); area += X[k] * Z[q] - X[q] * Z[k]; }
      area = Math.abs(area) / 2; const w = u1 - u0, d = v1 - v0, y = low(X, Z), h = D.b_h[i] / 10, y0 = D.b_m[i] / 10; if (area > w * d * .72) { const u = (u0 + u1) / 2, v = (v0 + v1) / 2, x = u * c - v * s, z = u * s + v * c; w >= d ? slab(x, z, w, d, a, y, h, y0) : slab(x, z, d, w, a + Math.PI / 2, y, h, y0); continue; }
      // bent houses: strips across, each as deep as the house is there
      const st = Math.max(7, Math.min(w, d) / 5), nu = Math.min(24, Math.ceil(w / st)), du = w / nu; for (let k = 0; k < nu; k++) { const um = u0 + (k + .5) * du, cr = []; for (let e = 0; e < n; e++) { const q = (e + 1) % n, ua = X[e] * c + Z[e] * s, ub = X[q] * c + Z[q] * s; if ((ua > um) === (ub > um)) continue; const t = (um - ua) / (ub - ua); cr.push((Z[e] * c - X[e] * s) * (1 - t) + (Z[q] * c - X[q] * s) * t); } cr.sort((p, q) => p - q); for (let e = 0; e + 1 < cr.length; e += 2) { const v = (cr[e] + cr[e + 1]) / 2, x = um * c - v * s, z = um * s + v * c, l = cr[e + 1] - cr[e]; if (l > .5) l > du ? slab(x, z, l, du, a + Math.PI / 2, y, h, y0) : slab(x, z, du, l, a, y, h, y0); } }
    }
    for (const b of FIX) if (key(Math.floor((b.x0 + b.x1) / 2 / T), Math.floor((b.z0 + b.z1) / 2 / T)) === t) this.put(b);
  }
}
const low = (X, Z) => { let y = 1e9; for (let k = 0; k < X.length; k++) y = Math.min(y, ground(X[k], Z[k])); return y; };
export const tileOf = (i, j) => tiles.get(key(i, j)), allTiles = () => [...tiles.keys()].map((k) => { const i = Math.round(k / 4096); return [i, k - i * 4096]; });
export const solids = new Solids(); solids.g = new Lazy(); export const stand = (b) => { FIX.push(b); };                               // stand: a box of a landmark made by hand
// ---------- the front of a mission: everything stays close together round this point
export const MID = { x: 0, z: 0, r: 9000 };
const open = (x, z) => solids.at(x, z, 12) < 1;
export const openAt = (x, z) => coast(x, z) > 45 && open(x, z) && [[46, 0], [-46, 0], [0, 46], [0, -46]].every(([a, b]) => Math.abs(ground(x + a, z + b) - ground(x, z)) < 7 && open(x + a, z + b));
export const inCity = (x, z) => coast(x, z) > 0 && solids.at(x, z, 20) > 0;
export const VILLAGES = [], LANDMARKS = [], BOX = [-2600, -2600, 2600, 2600, 340];
void HALF;
export const SG = { id: 'singapore', name: 'Singapore', cell: 64, ground, coast, zoneAt: () => null, inCity, openAt, solids, VILLAGES, LANDMARKS, box: BOX, wide: true };
