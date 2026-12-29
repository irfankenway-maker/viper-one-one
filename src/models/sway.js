/* The pilot's body in a cockpit. The cockpit moves first and the head follows a moment later on a soft spring, so on the screen the panel leans into a roll, slides in a turn,
   rises under a pull, comes closer or draws back with the speed, and swings to rest in the exact middle. Only the cockpit moves: the world, and with it the aim, stays where it is. */
import * as THREE from 'three';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), E = new THREE.Euler(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), W = 7.2, Z = .58;   // how quick the spring is, and how much it is held back (1: no swinging)
export class Sway {
  constructor() { this.k = 1; this.x = new Float64Array(6); this.v = new Float64Array(6); this.to = new Float64Array(6); this.a = 0; this.A = new THREE.Vector3(); this.w0 = new THREE.Vector3(); this.R = new THREE.Vector3(); this.q0 = new THREE.Quaternion(); this.warm = false; }
  rest() { this.warm = false; this.A.set(0, 0, 0); this.R.set(0, 0, 0); this.x.fill(0); this.v.fill(0); this.a = 0; this.v0 = undefined; }
  step(dt, fl) {
    if (!(dt > 0)) return; const w = fl.w, h = Math.min(dt, .05), T = this.to, acc = (fl.v - (this.v0 ?? fl.v)) / dt; this.v0 = fl.v; this.a += (clamp(acc, -70, 70) - this.a) * (1 - Math.exp(-h * 6));
    const r = clamp(w.z / 2.6, -1, 1), y = clamp(w.y / .55, -1, 1), p = clamp(w.x / 1.0, -1, 1), g = clamp((fl.g - 1) / 7, -.4, 1), s = clamp(this.a / 45, -1, 1);
    if (fl.heli) { this.lift(dt, h, fl); return this.swing(h); }
    // metres: to the side, up, back. Then radians: nod, turn, lean
    T[0] = r * .020 + y * .012; T[1] = -g * .017; T[2] = s * .022; T[3] = -p * .013; T[4] = -y * .014; T[5] = -r * .030 - y * .008;
    this.swing(h);
  }
  // a helicopter slides and rises as much as it turns, so there the body answers every push: sideways, up and down, forward and back
  lift(dt, h, fl) {
    const { A, w0, q0, R, to: T } = this; if (!this.warm) { w0.copy(fl.vel); q0.copy(fl.q); this.warm = true; } P.subVectors(fl.vel, w0).divideScalar(dt); w0.copy(fl.vel); if (P.lengthSq() > 3600) P.setLength(60); P.applyQuaternion(Q.copy(fl.q).invert()); A.lerp(P, 1 - Math.exp(-h * 6));
    q0.invert().multiply(fl.q); const i = (q0.w < 0 ? -2 : 2) / dt, w = R.lerp(P.set(q0.x * i, q0.y * i, q0.z * i), 1 - Math.exp(-h * 14)); q0.copy(fl.q); /* how fast it turns, seen from the seat */
    const s = clamp(A.x / 16, -1, 1), u = clamp(A.y / 14, -1, 1), b = clamp(A.z / 16, -1, 1), r = clamp(w.z / 2, -1, 1), y = clamp(w.y / 1.2, -1, 1), p = clamp(w.x / 1.2, -1, 1);
    T[0] = -s * .022 + y * .008; T[1] = -u * .013; T[2] = -b * .022; T[3] = -p * .013 + b * .008; T[4] = -y * .014; T[5] = -r * .024 + s * .016;
  }
  swing(h) {
    const T = this.to; for (let i = 0; i < 6; i++) { this.v[i] += (W * W * (T[i] - this.x[i]) - 2 * Z * W * this.v[i]) * h; this.x[i] += this.v[i] * h; }
  }
  // moves the eye inside the cockpit
  lay(cam) { const { x, k } = this; if (!k) return; cam.position.x += x[0] * k; cam.position.y += x[1] * k; cam.position.z += x[2] * k; cam.quaternion.premultiply(Q.setFromEuler(E.set(x[3] * k, x[4] * k, x[5] * k, 'YXZ'))); }
}
