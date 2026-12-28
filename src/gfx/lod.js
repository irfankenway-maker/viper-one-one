// Less geometry where nobody can see it: big meshes cut into squares that can be left out, and plainer shapes for things far away.
import * as THREE from 'three';
// One mesh that covers the whole map becomes many, so that only the ones in the picture are drawn. The mesh itself stays, empty, and carries them: hiding it hides them all.
export function chunk(mesh, S = 1500, rim = 4500) {   // beyond the rim the land is one piece for each quarter
  const g = mesh.geometry, P = g.attributes.position, ix = g.index, n = ix ? ix.count : P.count, at = (i) => (ix ? ix.getX(i) : i), M = new Map();
  for (let i = 0; i < n; i += 3) { const a = at(i), b = at(i + 1), c = at(i + 2), x = (P.getX(a) + P.getX(b) + P.getX(c)) / 3, z = (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3, k = Math.abs(x) > rim || Math.abs(z) > rim ? (x > 0 ? 1e6 : 2e6) + (z > 0 ? 1 : 2) : Math.floor(x / S) * 4096 + Math.floor(z / S); let L = M.get(k); if (!L) M.set(k, L = []); L.push(a, b, c); }
  const A = P.count > 65535 ? Uint32Array : Uint16Array, v = new THREE.Vector3();
  for (const L of M.values()) { const q = new THREE.BufferGeometry(), box = new THREE.Box3(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new THREE.BufferAttribute(new A(L), 1)); for (const i of L) box.expandByPoint(v.fromBufferAttribute(P, i)); q.boundingBox = box; q.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); const m = new THREE.Mesh(q, mesh.material); m.matrixAutoUpdate = false; m.renderOrder = mesh.renderOrder; m.name = mesh.name; mesh.add(m); }
  g.setDrawRange(0, 0); return mesh;
}
// The same shape from fewer triangles: corners that share a cube of `cell` metres become one, and triangles that lose their area go. `part` keeps things apart that move apart.
export function coarse(g, cell, part = null) {
  const P = g.attributes.position, N = g.attributes.normal, ix = g.index, n = ix ? ix.count : P.count, at = (i) => (ix ? ix.getX(i) : i), W = new Map(), id = new Int32Array(P.count).fill(-1), sum = [];
  const key = (i) => { if (id[i] >= 0) return id[i]; const k = Math.round(P.getX(i) / cell) + ',' + Math.round(P.getY(i) / cell) + ',' + Math.round(P.getZ(i) / cell) + ',' + (part ? part(i) : 0); let j = W.get(k); if (j === undefined) { W.set(k, j = sum.length); sum.push([0, 0, 0, 0]); } const s = sum[j]; s[0] += P.getX(i); s[1] += P.getY(i); s[2] += P.getZ(i); s[3]++; return id[i] = j; };
  for (let i = 0; i < n; i++) key(at(i)); const keep = [], had = new Set();
  for (let i = 0; i < n; i += 3) { const a = at(i), b = at(i + 1), c = at(i + 2), x = id[a], y = id[b], z = id[c]; if (x === y || y === z || x === z) continue; const lo = Math.min(x, y, z), k = lo === x ? `${x},${y},${z}` : lo === y ? `${y},${z},${x}` : `${z},${x},${y}`; if (had.has(k)) continue; had.add(k); keep.push(a, b, c); }
  const q = new THREE.BufferGeometry(); for (const k in g.attributes) { const a = g.attributes[k]; if (a.isInstancedBufferAttribute) continue; const s = a.itemSize, o = new Float32Array(keep.length * s); keep.forEach((i, j) => { for (let c = 0; c < s; c++) o[j * s + c] = k === 'position' && c < 3 ? sum[id[i]][c] / sum[id[i]][3] : a.getComponent(i, c); }); q.setAttribute(k, new THREE.BufferAttribute(o, s)); }
  void N; return q;
}
// How much detail there is right now: 1 is everything this picture quality has. In a hot moment it goes down fast and comes back slowly (main.js decides).
export const DETAIL = { v: 1 };
// The slower of two worlds: a late picture costs more than a tree far away. Looks four times a second, and only takes detail away when the device itself is what is slow, not a limiter or a full battery saver.
export class Ease {
  constructor() { this.reset(); }
  reset() { this.want = 1; this.gaps = []; this.span = 0; this.good = 0; this.vain = 0; this.rest = 0; this.low = 1; DETAIL.v = 1; }
  // real: seconds since the last picture; full: seconds a picture may take; chip, work: ms the graphics chip and the processor need, chip 0 when nobody tells
  step(real, dt, { full, chip, work, tick = 16.7, known = false, on }) {
    if (!on) { if (this.want < 1 || DETAIL.v < 1) this.reset(); return DETAIL.v; }
    this.gaps.push(real); this.span += real; if (this.span >= .25 && this.gaps.length > 5) {
      const g = this.gaps, late = g.filter((x) => x > full + tick * .0007).length / g.length, ms = full * 1000, need = Math.max(chip, work), told = chip > 0 || work > ms * .85, mean = this.span / g.length; this.gaps = []; this.span = 0; this.rest = Math.max(0, this.rest - .25);
      if (late > .08 && (told ? need > ms * (known ? .62 : .5) : mean > full * 1.08 && !this.rest)) { this.want = Math.max(.7, this.want - (late > .25 || need > ms * 1.1 ? .2 : .1)); this.good = 0; if (!told && this.want <= .7 && ++this.vain > 10) { this.vain = 0; this.rest = 40; } }   // half a picture did not help: something else holds them back, so the detail comes back
      else if (late < .03 && need < ms * .8) { if (++this.good > 10) this.want = Math.min(1, this.want + .02); if (this.want > .75) this.vain = 0; } else this.good = this.rest ? this.good + 1 : 0;
      if (this.rest) this.want = Math.min(1, this.want + .02);
    }
    const d = this.want - DETAIL.v; DETAIL.v += Math.max(-dt * .7, Math.min(dt * .08, d)); return DETAIL.v;
  }
}
