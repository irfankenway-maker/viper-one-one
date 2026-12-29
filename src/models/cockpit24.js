// The pilot's seat of the Mi-24: a turquoise panel of round dials with needles that move, a map that turns, the gunsight on top, a small fan.
// The same outside as Cockpit64, on which it is built. The shape comes from tools/pit24.py, the places of the dials from pit24.json.
import * as THREE from 'three'; import { Cockpit64 } from './cockpit64.js'; import { Screens24, face, turnOf } from './pit24_screens.js'; import P from './pit24.json';
const V = THREE.Vector3, L = P.tilt * Math.PI / 180, HOOD = { tl: [-.13, .045, -.70], tr: [.13, .045, -.70], bl: [-.13, -.165, -.70], br: [.13, -.165, -.70] }, NIGHT = [1, .62, .50];
const at = (u, v, d) => new V(P.at[0] + u, P.at[1] + v * Math.cos(L) + d * Math.sin(L), P.at[2] - v * Math.sin(L) + d * Math.cos(L));
// flat pieces of the panel in one mesh, each showing its own part of one picture; [u, v, half width, half height, round?, x, y, w, h of the picture 0..1]
function pieces(list, d) {
  const p = [], t = [], ix = []; for (const [u, v, a, b, round, X, Y, W, H] of list) { const n = p.length / 3, pt = (x, y) => { p.push(...at(u + x * a, v + y * b, d).toArray()); t.push(X + (x * .5 + .5) * W, 1 - Y - (.5 - y * .5) * H); };
    if (round) { pt(0, 0); for (let i = 0; i < 28; i++) pt(Math.cos(i / 14 * Math.PI), Math.sin(i / 14 * Math.PI)); for (let i = 0; i < 28; i++) ix.push(n, n + 1 + i, n + 1 + (i + 1) % 28); } else { pt(-1, -1); pt(1, -1); pt(1, 1); pt(-1, 1); ix.push(n, n + 1, n + 2, n, n + 2, n + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.setIndex(ix); return g;
}
const M4 = new THREE.Matrix4(), T4 = new THREE.Matrix4(), TILT = new THREE.Matrix4().makeRotationX(-L), col = new THREE.Color();
export class Cockpit24 extends Cockpit64 {
  get file() { return 'models/pit24.glb'; } get hood() { return HOOD; } get tint() { return [1, .42, .30]; /* its instrument lighting is red */ } make() { return new Screens24(); }
  faces(G) {
    const plain = (map, k) => { const m = new THREE.MeshBasicMaterial({ map, toneMapped: false, color: new THREE.Color(k, k, k) }); this.lit.push([m, k]); return m; }, add = (g, m) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; G.add(o); return o; }, [W, H] = P.size;
    const dials = add(pieces(P.dials.map((d, i) => [d.u, d.v, d.r, d.r, 1, (i % 8) / 8, (i >> 3) / 2, 1 / 8, 1 / 2]), .0022), plain(face(), .86)), live = add(pieces(P.live.map(({ u, v, w, h, round, px: [a, b, c, d] }) => [u, v, w / 2, h / 2, round, a / W, b / H, c / W, d / H]), .0046), plain(this.screens.one.t, 1.0));
    // every hand of every dial is one copy of the same small shape
    const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute([-.045, -.22, 0, .045, -.22, 0, .055, .1, 0, .018, .90, 0, -.018, .90, 0, -.055, .1, 0], 3)); s.setIndex([0, 1, 2, 0, 2, 5, 5, 2, 3, 5, 3, 4]); this.hands = P.dials.flatMap((d) => Array.from({ length: d.hands || 1 }, (_, k) => ({ d, k, a: d.a0 * Math.PI / 180 })));
    const hm = new THREE.MeshBasicMaterial({ toneMapped: false }); this.lit.push([hm, .92]); const N = this.needles = new THREE.InstancedMesh(s, hm, this.hands.length); N.frustumCulled = false; this.hands.forEach((h, i) => N.setColorAt(i, col.set(h.k && h.d.id !== 'clock' ? '#ffb52e' : '#f4f3ea'))); G.add(N); this.panes = [dials, live, N, this.parts.fan]; this.turn(1);
  }
  light(k, dark) { super.light(k, dark); if (dark) for (const [m, b] of this.lit) m.color.setRGB(b * .42 * NIGHT[0], b * .42 * NIGHT[1], b * .42 * NIGHT[2]); else for (const [m, b] of this.lit) m.color.setScalar(b * Math.min(1, .35 + .65 * k)); }
  // each hand goes toward its value a little late, like the real ones
  turn(f, S) { const N = this.needles; this.hands.forEach((h, i) => { const { d, k } = h, to = S ? turnOf(d, this.screens.value(d.id, k, S, this.t)) : h.a; let q = to - h.a; if (d.a1 - d.a0 === 360) q = Math.atan2(Math.sin(q), Math.cos(q)); h.a += q * f; const r = d.r * (d.id === 'clock' && !k ? .62 : d.hands > 1 && k && d.id !== 'clock' ? .80 : .94); M4.makeTranslation(at(d.u, d.v, .0045 + k * .0012)).multiply(TILT).multiply(T4.makeRotationZ(-h.a)); T4.makeScale(r, r, 1); N.setMatrixAt(i, M4.multiply(T4)); }); N.instanceMatrix.needsUpdate = true; }
  move(dt, S) { this.turn(Math.min(1, dt * 7), S); this.parts.fan.rotation.z -= dt * 31; }
}
