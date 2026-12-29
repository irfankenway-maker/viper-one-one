// Our helicopter, dressed so that the rest of the game can treat it like one of the jets (see Jet in jet.js). The model itself is in heli.js.
import * as THREE from 'three'; import { loadHeli, Heli } from './heli.js'; import { HELIS } from '../data/helis.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let duel = null; export async function loadCopter(id, half) { const [src, foe] = await Promise.all([loadHeli(HELIS[id].model, half), duel ||= loadHeli('gunship', half).catch(() => { duel = null; })]); return { id, make: () => new Heli(src), foe: foe && (() => new Rival(foe)), maps: foe ? [foe.c, foe.n, foe.ao] : [] }; }
// the other gunship, for the duel. Without its model the small one of the enemy's fleet takes its place
export class Rival {
  constructor(src) { this.h = new Heli(src); this.root = this.h.root; this.root.visible = false; this.root.scale.setScalar(1.22); this.t = null; }
  place(t, dt, eye) { this.t = t; const R = this.root, h = this.h; R.position.copy(t.p); R.quaternion.setFromEuler(E1.set(t.pitch, t.yaw, t.roll + (t.rollK || 0), 'YXZ')); const v = V1.subVectors(eye, t.p).applyQuaternion(Q1.copy(R.quaternion).invert()).normalize(); h.hurt(t.burnt ? 1 : 1 - Math.min(1, t.hp / t.max)); h.pose(dt, { e: t.pitch * 2, a: -t.roll, rotor: t.burnt ? Math.max(.25, 1 - t.dead * .5) : 1, aim: [Math.atan2(v.x, -v.z), Math.asin(clamp(v.y, -1, 1))] }); }
  show(G) { const t = this.t; this.root.visible = !!t && (G.foes.includes(t) || G.wrecks.includes(t)); if (!this.root.visible) this.t = null; }
}
const NO = { set() {}, visible: false }, none = () => { const o = new THREE.Object3D(); o.set = () => {}; return o; };
export class Copter {
  constructor(src) {
    this.src = src; this.id = src.id; this.kit = HELIS[src.id]; const h = this.h = src.make(), Z = h.spec, T = Z.rail; this.root = h.root; this.model = h.model; this.copter = true; this.spec = { ...Z, T, jacks: [[0, 5], [1.2, -1.5], [-1.2, -1.5]], flames: [] };
    this.parts = {}; this.coats = []; this.painted = 'std'; this.ab = 0; this.show = false; this.glowU = { value: 0 }; this.wear = h.wear; this.flame = NO; this.mist = none(); this.glass = h.glass || none(); this.strip = none(); this.root.add(this.strip); this.vap = { update() {}, off() {}, clean() {} }; this.ay = 0; this.ap = 0; this.spin = 1; this.lamps = h.lamps; this.left = { agm: 8, aam: 4, rkt: 1 }; this.jacks = []; /* it stands on its own wheels */ h.want.gear = 1; h.pose(2); this.root.updateMatrixWorld(true); this.foot = Z.ground ? -Z.ground : -new THREE.Box3().setFromObject(h.model).min.y; h.want.gear = 0; h.pose(2); }
  paint(id) { this.h.paint(id); this.painted = this.h.painted; } night(on) { this.lamps.mesh.visible = on; this.h.night?.(on); } open() {} carry() {}
  // what still hangs under its small wings
  load(o) { Object.assign(this.left, o); this.h.carry(this.left); } hurt(k) { this.h.hurt(k); }
  // where the next one leaves from, in the world. n: rockets go left and right in turn; of the others, how many are left after this one
  at(kind, n, fl, out) { const L = this.spec.T[kind], q = kind === 'rkt' ? L[n % L.length] : this.h.next(kind, n + 1); return out.fromArray(q).applyQuaternion(fl.q).add(fl.p); }
  // from the pilot's seat only the small wings, what hangs under them and the engines are to be seen. The crew, the gun and the nose would float before the eye
  seated(on) { const P = this.h.parts, z = this.spec.eye.pilot[2]; if (!this.cut) { this.cut = []; const inv = this.root.matrixWorld.clone().invert(), M = new THREE.Matrix4(), v = new THREE.Vector3(); for (const k of ['body', 'kit']) { const o = P[k]; if (!o) continue; M.multiplyMatrices(inv, o.matrixWorld); const g = o.geometry, p = g.attributes.position, I = g.index, out = [], far = []; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); far.push(v.z > z + 2.2 || Math.abs(v.x) > 1.0 && v.z > z + .5); } const n = I ? I.count : p.count; for (let i = 0; i < n; i += 3) { const a = I ? I.getX(i) : i, b = I ? I.getX(i + 1) : i + 1, c = I ? I.getX(i + 2) : i + 2; if (far[a] && far[b] && far[c]) out.push(a, b, c); } const q = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) q.setAttribute(k, a); q.setIndex(out); q.boundingSphere = g.boundingSphere; this.cut.push([o, g, q]); } }
    for (const [o, g, q] of this.cut) o.geometry = on ? q : g; for (const k of ['gun', 'mount', 'tads', 'gearN']) if (P[k]) { if (on) { P[k].was = P[k].visible; P[k].visible = false; } else P[k].visible = P[k].was; } if (this.h.glass) this.h.glass.visible = !on; }
  // the gun under the nose looks where the eye looks
  look(dt, fl) { if (!fl.a) return; const v = V1.copy(fl.a).applyQuaternion(Q1.copy(fl.q).invert()); this.ay = Math.atan2(v.x, -v.z); this.ap = Math.asin(clamp(v.y, -1, 1)); }
  muzzle(fl, out) { const G = this.spec.gun, s = this.h.s; return out.fromArray(G.muzzle).applyEuler(E1.set(s.gp, -s.gy, 0, 'YXZ')).add(V1.fromArray(G.pivot)).applyQuaternion(fl.q).add(fl.p); }
  pose(dt, o = {}) { const W = this.h.want, still = o.e === undefined; /* no stick at all: it stands in the hangar */ W.gear = still || o.dock ? 1 : 0; W.doors = still || o.dock > 1 ? 1 : 0; if (still) { this.ay = this.ap = 0; this.h.pose(dt, { rotor: 0, aim: [0, 0] }); return; } this.h.pose(dt, { e: o.e, a: o.a, rotor: this.spin, aim: [this.ay, this.ap] }); }
}
const V1 = new THREE.Vector3(), Q1 = new THREE.Quaternion(), E1 = new THREE.Euler();
