// Our helicopter, dressed so that the rest of the game can treat it like one of the jets (see Jet in jet.js). The model itself is in heli.js.
import * as THREE from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { lit } from '../gfx/common.js'; import { jetLights, RED, GREEN, WHITE } from '../world/lights.js';
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// a plain stand-in, so that the game runs without the real model
class Plain {
  constructor(g) { this.root = new THREE.Group(); const m = this.m = g.scene.clone(true); this.root.add(m); const mat = lit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 }), { jet: true, key: 'vcj' }); this.n = {}; m.traverse((o) => { if (o.isMesh) { o.material = mat; o.frustumCulled = false; } const k = /_(turret|gun|rotor|tail)$/.exec(o.name); if (k) this.n[k[1]] = o; }); this.spec = { reach: 11.5, tip: [2.6, -.6, 0], eye: { pilot: [0, 1.0, -4.2] }, gun: { pivot: [0, -1.15, -4.8], muzzle: [0, -1.15, -6.5] }, rail: { rkt: [[1.9, -.9, -1.5]], agm: [[1.3, -1, -1.4]], aam: [[2.6, -.5, -.6]] }, exhaust: [[.9, .9, 2.2], [-.9, .9, 2.2]] }; }
  rotor(k, dt) { if (this.n.rotor) this.n.rotor.rotation.y += dt * k * 26; if (this.n.tail) this.n.tail.rotation.x += dt * k * 60; } aim(y, p) { if (this.n.turret) this.n.turret.rotation.y = y; if (this.n.gun) this.n.gun.rotation.set(p, y, 0, 'YXZ'); } carry() {} hurt() {} night() {} pose() {} show() {} }
export async function loadCopter() { try { const m = await import('./heli.js'); if (m.loadHeli) return { id: 'ah64', make: () => new m.Heli(m.src || null), ...(await m.loadHeli('apache')) }; } catch (e) { console.warn('heli', e); } const g = await new GLTFLoader().loadAsync('models/heli.glb'); return { id: 'ah64', make: () => new Plain(g) }; }
const NO = { set() {}, visible: false }, none = () => { const o = new THREE.Object3D(); o.set = () => {}; return o; };
export class Copter {
  constructor(src) {
    this.src = src; this.id = 'ah64'; const h = this.h = src.make(src), Z = h.spec; this.root = h.root; this.model = h.model || h.m || h.root; this.copter = true; const T = Z.rail; this.spec = { ...Z, size: 1, reach: Z.reach || 11, gunAt: Z.gun, gun: Z.gun.muzzle, tip: Z.tip || [2.6, -.4, 0], jacks: Z.jacks || [[0, 5], [1.2, -1.5], [-1.2, -1.5]], flames: [], T };
    this.parts = {}; this.coats = []; this.painted = 'std'; this.ab = 0; this.show = false; this.glowU = { value: 0 }; this.wear = { value: 0 }; this.flame = NO; this.mist = none(); this.glass = none(); this.strip = none(); this.root.add(this.strip); this.vap = { update() {}, off() {}, clean() {} }; this.ay = 0; this.ap = 0; this.spin = 1;
    if (h.lamps) this.lamps = h.lamps; else { const s = this.spec.tip; this.lamps = jetLights([[-s[0], s[1], s[2], RED, 4], [s[0], s[1], s[2], GREEN, 3], [0, 1.2, 8, WHITE, 1.4, 1]]); this.root.add(this.lamps.mesh); this.lamps.mesh.visible = false; } this.sat = true; }
  paint() {} night(on) { this.lamps.mesh.visible = on; this.h.night?.(on); } open() {} carry() {}
  // what still hangs under its small wings
  load(o) { this.h.carry?.(o); } hurt(k) { this.h.hurt?.(k); }
  // where something is on it, in the world. n counts through the places, left and right in turn
  at(kind, n, fl, out) { const L = this.spec.T[kind], q = L[Math.floor(n / 2) % L.length], s = n % 2 ? -1 : 1; return out.set(Math.abs(q[0]) * s, q[1], q[2]).applyQuaternion(fl.q).add(fl.p); }
  // the gun under the nose looks where the eye looks
  look(dt, fl) { if (!fl.a) return; const v = V1.copy(fl.a).applyQuaternion(Q1.copy(fl.q).invert()), y = clamp(Math.atan2(-v.x, -v.z), -1.9, 1.9), p = clamp(Math.asin(clamp(v.y, -1, 1)), -1.05, .22); if (Math.abs(Math.atan2(-v.x, -v.z)) < 2.4) { this.ay += clamp(y - this.ay, -5 * dt, 5 * dt); this.ap += clamp(p - this.ap, -4 * dt, 4 * dt); } this.h.aim(this.ay, this.ap); }
  muzzle(fl, out) { const G = this.spec.gunAt, a = V1.fromArray(G.pivot), b = out.fromArray(G.muzzle).sub(a); return b.applyEuler(E1.set(this.ap, this.ay, 0, 'YXZ')).add(a).applyQuaternion(fl.q).add(fl.p); }
  pose(dt, o = {}) { this.h.rotor(this.spin, dt); this.h.pose?.(dt, o); const t = this.clock = (this.clock || 0) + dt; if (this.lamps.u) this.lamps.u.flash.value = (t * 1.1) % 1 < .06 ? 1 : 0; }
}
const V1 = new THREE.Vector3(), Q1 = new THREE.Quaternion(), E1 = new THREE.Euler(); void wrap; void damp;
