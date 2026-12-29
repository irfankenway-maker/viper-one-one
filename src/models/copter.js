// Our helicopter, dressed so that the rest of the game can treat it like one of the jets (see Jet in jet.js). The model itself is in heli.js.
import * as THREE from 'three'; import { loadHeli, Heli } from './heli.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export async function loadCopter(half) { const src = await loadHeli('apache', half); return { id: 'ah64', make: () => new Heli(src) }; }
const NO = { set() {}, visible: false }, none = () => { const o = new THREE.Object3D(); o.set = () => {}; return o; };
export class Copter {
  constructor(src) {
    this.src = src; this.id = 'ah64'; const h = this.h = src.make(), Z = h.spec, T = Z.rail; this.root = h.root; this.model = h.model; this.copter = true; this.spec = { ...Z, T, jacks: [[0, 5], [1.2, -1.5], [-1.2, -1.5]], flames: [] };
    this.parts = {}; this.coats = []; this.painted = 'std'; this.ab = 0; this.show = false; this.glowU = { value: 0 }; this.wear = h.wear; this.flame = NO; this.mist = none(); this.glass = h.glass || none(); this.strip = none(); this.root.add(this.strip); this.vap = { update() {}, off() {}, clean() {} }; this.ay = 0; this.ap = 0; this.spin = 1; this.lamps = h.lamps; this.sat = true; this.left = { agm: 8, aam: 4, rkt: 1 }; }
  paint() {} night(on) { this.lamps.mesh.visible = on; this.h.night?.(on); } open() {} carry() {}
  // what still hangs under its small wings
  load(o) { Object.assign(this.left, o); this.h.carry(this.left); } hurt(k) { this.h.hurt(k); }
  // where the next one leaves from, in the world. n: rockets go left and right in turn; of the others, how many are left after this one
  at(kind, n, fl, out) { const L = this.spec.T[kind], q = kind === 'rkt' ? L[n % L.length] : this.h.next(kind, n + 1); return out.fromArray(q).applyQuaternion(fl.q).add(fl.p); }
  // the gun under the nose looks where the eye looks
  look(dt, fl) { if (!fl.a) return; const v = V1.copy(fl.a).applyQuaternion(Q1.copy(fl.q).invert()); this.ay = Math.atan2(v.x, -v.z); this.ap = Math.asin(clamp(v.y, -1, 1)); }
  muzzle(fl, out) { const G = this.spec.gun, s = this.h.s; return out.fromArray(G.muzzle).applyEuler(E1.set(s.gp, -s.gy, 0, 'YXZ')).add(V1.fromArray(G.pivot)).applyQuaternion(fl.q).add(fl.p); }
  pose(dt, o = {}) { this.h.pose(dt, { e: o.e, a: o.a, rotor: this.spin, aim: [this.ay, this.ap] }); }
}
const V1 = new THREE.Vector3(), Q1 = new THREE.Quaternion(), E1 = new THREE.Euler();
