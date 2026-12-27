// Where the ground fights happen. Every field is a frame: o = the friendly line, dir = the way to the enemy (v), u = to the right of it.
// Spots that turn out to be inside a building or in the water are moved to the nearest free ground, so a field also works on land that is still being built.
import * as L from '../world/layout.js';
const { solids, coast, ground, deckAt, BR, QUAY, PORT } = L, N = [0, -1], S = [0, 1], E = [1, 0], W = [-1, 0];
export const standAt = (x, z) => Math.abs(x) < BR.wide + .6 && Math.abs(z) < BR.half + 8 + BR.ramp ? deckAt(z) + .25 : Math.max(QUAY, ground(x, z));
// front: how far away the enemy line stands. w: half width of the road. sam, radar: places beside the road. guard: what is protected
export const FIELDS = {
  bridge: { name: 'the bridge', o: [0, 62], dir: N, front: 262, w: 9, sam: [[-34, 372], [38, 398], [-40, 296]], radar: [44, 330], truck: [[30, 300], [36, 318], [-30, 330]], guard: [0, -92], side: 1 },
  avenue: { name: 'the avenue', o: [0, -452], dir: N, front: 176, w: 9, sam: [[-46, 134], [48, 136], [0, 372]], radar: [-4, 318], truck: [[-46, 142], [46, 146], [6, 306]], guard: [0, -64], side: 0 },
  south: { name: 'the south avenue', o: [0, 452], dir: S, front: 176, w: 9, sam: [[-46, 150], [48, 150], [0, 372]], radar: [-4, 318], truck: [[-40, 150], [42, 152], [6, 306]], guard: [0, -64], side: 0 },
  port: { name: 'the port', o: [1980, 632], dir: E, front: 178, w: 15, sam: [[60, 250], [-24, 330], [96, 190]], radar: [84, 330], truck: [[26, 226], [32, 244], [44, 264]], guard: [6, -58], side: 1 },
};
// the four new districts. The airport and the goods yard are fought over from two sides
const site = (id) => (Array.isArray(L.SITES) ? L.SITES : []).find((s) => s.id === id) || { guard: [0, 380] };
Object.assign(FIELDS, {
  stadium: { name: 'the Harbour Bowl', o: [-876, -752], dir: E, front: 170, w: 9, sam: [[-128, 26], [118, 40], [0, 262]], radar: [-132, -34], truck: [[-60, 100], [60, 96], [0, 232]], guard: site('stadium').guard, abs: true, side: 1 },
  power: { name: 'the power station', o: [2330, -496], dir: W, front: 176, w: 16, sam: [[50, 232], [-50, 252], [52, 124]], radar: [-50, 196], truck: [[30, 214], [38, 226], [-34, 150]], guard: site('power').guard, abs: true, side: 1 },
  airport: { name: 'the airfield', o: [-3310, 806], dir: S, front: 160, w: 17, sam: [[60, 214], [-70, 196], [20, 226]], radar: [-20, 216], truck: [[44, 176], [52, 188], [-52, 170]], guard: site('airport').guard, abs: true, side: 1 },
  airport2: { name: 'the airfield', o: [-3310, 754], dir: N, front: 160, w: 17, sam: [[-60, 214], [70, 220], [20, 236]], radar: [-20, 232], truck: [[-44, 176], [-52, 188], [52, 170]], guard: site('airport').guard, abs: true, side: 1 },
  rail: { name: 'the goods yard', o: [930, 2070], dir: E, front: 160, w: 15, sam: [[-56, 236], [58, 214], [56, 120]], radar: [54, 246], truck: [[30, 178], [40, 188], [-34, 172]], guard: site('rail').guard, abs: true, side: 1 },
  rail2: { name: 'the goods yard', o: [850, 2070], dir: W, front: 170, w: 15, sam: [[56, 236], [-58, 214], [-56, 120]], radar: [-54, 246], truck: [[-30, 178], [-40, 188], [34, 172]], guard: site('rail').guard, abs: true, side: 1 },
});
export const land = (f, u, v) => { const [dx, dz] = f.dir; return [f.o[0] - dz * u + dx * v, f.o[1] + dx * u + dz * v]; };
export const free = (x, z, r) => { if (Math.abs(x) < BR.wide - 2 && Math.abs(z) < BR.half + 8 + BR.ramp) return true; if (coast(x, z) < r + 3) return false; if (Math.abs(x) < BR.wide + 5 && Math.abs(z) < BR.half + 8 + BR.ramp - 20) return false; return !solids.at(x, z, r) && !solids.at(x + r, z, 1) && !solids.at(x - r, z, 1); };
const taken = []; export const clearSpots = () => { taken.length = 0; };
export function spot(x, z, r, keep = true) { const ok = (a, b) => free(a, b, r) && !taken.some((t) => Math.hypot(t[0] - a, t[1] - b) < t[2] + r); let X = x, Z = z; if (!ok(x, z)) { out: for (let d = 4; d < 90; d += 4) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + d * .1, p = x + Math.cos(a) * d, q = z + Math.sin(a) * d; if (ok(p, q)) { X = p; Z = q; break out; } } } if (keep) taken.push([X, Z, r]); return [X, Z]; }
export const lane = (x0, z0, x1, z1, r) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 8); for (let i = 0; i <= n; i++) if (!free(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, r)) return false; return true; };
export const LANDMARKS = L.LANDMARKS || [];
