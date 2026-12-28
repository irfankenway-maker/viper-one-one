// What a bundle of parallel rays hits first. Goes over the triangles once for all rays together, where a Raycaster goes over all of them again for every ray: a few ms instead of a stall.
import * as THREE from 'three';
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
// meshes: with matrixWorld up to date. from: starting points in the world, dir: the one direction. Gives for each ray { point, normal (in the mesh's own space), object } or undefined, like Raycaster.intersectObjects(meshes, false)[0].
export function cast(meshes, from, dir) {
  const w = dir.clone().normalize(), u = new THREE.Vector3(Math.abs(w.x) < .9 ? 1 : 0, Math.abs(w.x) < .9 ? 0 : 1, 0).cross(w).normalize(), v = w.clone().cross(u), n = from.length, U = from.map((p) => p.dot(u)), V = from.map((p) => p.dot(v)), W = from.map((p) => p.dot(w)), best = new Float64Array(n).fill(Infinity), out = new Array(n);
  const u0 = Math.min(...U), u1 = Math.max(...U), v0 = Math.min(...V), v1 = Math.max(...V);
  for (const o of meshes) {
    const g = o.geometry, P = g.attributes.position, ix = g.index, all = ix ? ix.count : P.count, many = Array.isArray(o.material), X = new Float64Array(P.count * 3);
    for (let i = 0; i < P.count; i++) { o.getVertexPosition(i, A).applyMatrix4(o.matrixWorld); X[i * 3] = A.dot(u); X[i * 3 + 1] = A.dot(v); X[i * 3 + 2] = A.dot(w); }
    const flip = o.matrixWorld.determinant() < 0 ? -1 : 1, parts = many ? g.groups.map((q) => [Math.max(q.start, g.drawRange.start), Math.min(all, q.start + q.count, g.drawRange.start + g.drawRange.count), o.material[q.materialIndex]]) : [[Math.max(0, g.drawRange.start), Math.min(all, g.drawRange.start + g.drawRange.count), o.material]];
    for (const [s, e, m] of parts) { if (!m) continue; for (let i = s; i + 2 < e; i += 3) {
      const a = (ix ? ix.getX(i) : i) * 3, b = (ix ? ix.getX(i + 1) : i + 1) * 3, c = (ix ? ix.getX(i + 2) : i + 2) * 3, ax = X[a], ay = X[a + 1], bx = X[b], by = X[b + 1], cx = X[c], cy = X[c + 1];
      if ((ax < u0 && bx < u0 && cx < u0) || (ax > u1 && bx > u1 && cx > u1) || (ay < v0 && by < v0 && cy < v0) || (ay > v1 && by > v1 && cy > v1)) continue;
      const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (!area) continue; const front = area * flip < 0; if (m.side === THREE.FrontSide ? !front : m.side === THREE.BackSide ? front : false) continue;
      for (let r = 0; r < n; r++) { const x = U[r], y = V[r], k1 = ((bx - x) * (cy - y) - (cx - x) * (by - y)) / area, k2 = ((cx - x) * (ay - y) - (ax - x) * (cy - y)) / area, k3 = 1 - k1 - k2; if (k1 < 0 || k2 < 0 || k3 < 0) continue; const d = k1 * X[a + 2] + k2 * X[b + 2] + k3 * X[c + 2] - W[r]; if (d >= 0 && d < best[r]) { best[r] = d; out[r] = [o, a / 3, b / 3, c / 3]; } }
    } }
  }
  return Array.from(out, (h, r) => { if (!h) return undefined; const [o, a, b, c] = h; o.getVertexPosition(a, A); o.getVertexPosition(b, B); o.getVertexPosition(c, C); const normal = new THREE.Vector3().subVectors(C, B).cross(A.clone().sub(B)).normalize(); return { point: from[r].clone().addScaledVector(w, best[r]), normal, object: o }; });
}
