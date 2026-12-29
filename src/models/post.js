// A firing post on the front of a house: a balcony of planks and beams with sandbags along its edge, broken doors behind it and the enemy's cloth hanging down. +z is the way out from the wall.
import * as THREE from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const M = (n) => new THREE.MeshStandardMaterial({ name: n });
const tint = (g, r, y, b, j = 0) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = 1 + j * Math.sin(Math.floor(i / 36) * 12.9 + 3); c[i * 3] = r * k; c[i * 3 + 1] = y * k; c[i * 3 + 2] = b * k; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g; };
const box = (w, h, d, x, y, z, rx = 0, rz = 0) => new THREE.BoxGeometry(w, h, d).rotateX(rx).rotateZ(rz).translate(x, y, z);
export function post(cover) {
  const root = new THREE.Group(), add = (L, name) => { const m = new THREE.Mesh(mergeGeometries(L), M(name)); m.name = 'post_hull'; root.add(m); };
  const wood = [], hole = [], rag = []; for (let i = 0; i < 6; i++) wood.push(tint(box(7.5 + (i % 3) * .14, .10, .27, (i % 2 ? .07 : -.05), -.05, .17 + i * .29), .20, .145, .09, .3)); for (const x of [-3.3, -1.1, 1.1, 3.3]) { wood.push(tint(box(.17, .19, 1.8, x, -.19, .9), .16, .115, .07)); wood.push(tint(box(.14, .14, 1.9, x, -.85, .78, -.82), .15, .105, .065)); }
  for (const x of [-2.3, 0, 2.3]) { hole.push(tint(box(1.34, 2.28, .10, x, 1.14, .03), .006, .006, .007)); wood.push(tint(box(1.62, .14, .20, x, 2.36, .06, 0, x * .012), .22, .16, .10)); for (const s of [-1, 1]) wood.push(tint(box(.13, 2.3, .19, x + s * .74, 1.15, .06), .22, .16, .10)); wood.push(tint(box(.62, 1.9, .06, x + 1.02, .98, .34, 0, .10), .25, .19, .12)); }
  const cloth = new THREE.PlaneGeometry(2.5, 1.9, 10, 6), p = cloth.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 4.2) * .07 * (1.2 - y)); } cloth.computeVertexNormals(); rag.push(tint(cloth.clone().translate(0, -1.08, 1.86), .30, .055, .035)); const back = cloth.toNonIndexed(); back.scale(1, 1, 1); const q = back.attributes.position.array; for (let i = 0; i < q.length; i += 9) for (let k = 0; k < 3; k++) { const t = q[i + 3 + k]; q[i + 3 + k] = q[i + 6 + k]; q[i + 6 + k] = t; } back.computeVertexNormals(); rag.push(tint(back.translate(0, -1.08, 1.85), .30, .055, .035));
  add(wood, 'plain'); add(hole, 'plain'); add(rag, 'cloth');
  if (cover) for (const i of [-1, 1]) { const c = cover.clone(true); c.traverse((o) => { if (o.isMesh) o.name = 'cover_hull'; }); c.position.set(i * 1.86, 0, 1.42); c.rotation.y = Math.PI; root.add(c); }
  return root;
}
