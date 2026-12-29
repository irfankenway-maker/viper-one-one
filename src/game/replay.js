// The best hit of a mission, shown again in slow motion when it is won. While flying it only writes down where things were, twenty times a second, into memory set aside once;
// afterwards it puts the same jet, the same weapon and the same target back and lets a camera ride along.
import * as THREE from 'three'; import { FLY } from './combat.js'; import { KIND } from './ground.js'; import { ARMS } from './arms.js'; import { floorAt } from './flight.js';
const V = THREE.Vector3, Q = THREE.Quaternion, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), N = 96, W = 9, EVERY = .05, UP = new V(0, 1, 0), A = new V(), B = new V(), D = new V(), QA = new Q(), QB = new Q(), E = new THREE.Euler(), M = new THREE.Matrix4();
// a track: the last N places of one thing. A row is time, place, turn, and one number to spare (the afterburner)
class Track {
  constructor() { this.b = new Float32Array(N * W); this.n = 0; }
  add(t, p, q, x = 0) { const o = (this.n++ % N) * W, b = this.b; b[o] = t; b[o + 1] = p.x; b[o + 2] = p.y; b[o + 3] = p.z; b[o + 4] = q.x; b[o + 5] = q.y; b[o + 6] = q.z; b[o + 7] = q.w; b[o + 8] = x; }
  copy() { const o = new Track(); o.b.set(this.b); o.n = this.n; return o; }
  get first() { return this.b[Math.max(0, this.n - N) % N * W]; } get last() { return this.b[(this.n - 1) % N * W]; }
  // where it was at time t; before the first place it stands there, after the last one it flies on
  at(t, p, q) { const b = this.b, lo = Math.max(0, this.n - N); let i = this.n - 2; while (i > lo && b[i % N * W] > t) i--; if (i < lo) i = lo; const j = Math.min(this.n - 1, i + 1), x = i % N * W, y = j % N * W, k = j === i ? 0 : clamp((t - b[x]) / Math.max(1e-4, b[y] - b[x]), 0, 30); p.set(b[x + 1] + (b[y + 1] - b[x + 1]) * k, b[x + 2] + (b[y + 2] - b[x + 2]) * k, b[x + 3] + (b[y + 3] - b[x + 3]) * k); if (q) { QA.set(b[x + 4], b[x + 5], b[x + 6], b[x + 7]); QB.set(b[y + 4], b[y + 5], b[y + 6], b[y + 7]); q.copy(QA).slerp(QB, Math.min(1, k)); } return b[x + 8]; }
}
const NAME = { msl: 'Missile', gun: 'Cannon' }, WORTH = { ace: 9, jet: 3, heli: 3.2, boat: 2.6, sam: 2.6, radar: 2.4, tank: 2.3, fuel: 2.8, ammo: 2.8 };
export class Replay {
  constructor(c, fl, fx, audio, cam) { Object.assign(this, { c, fl, fx, audio, cam }); this.own = new Track(); this.pool = []; this.on = false; this.clip = null; this.t = 0; }
  reset() { this.stop(); this.clip = null; this.own.n = 0; this.t = 0; }
  // called on every step of a flight
  record(dt) { if ((this.t += dt) < EVERY) return; this.t = 0; const { c, fl } = this, t = c.t; this.own.add(t, fl.p, fl.q, fl.ab); for (const s of c.shots) if (s.mine && s.kind !== 'bit' && !(s.wait > 0)) (s.log ||= new Track()).add(t, s.p, s.q); for (const g of c.targets) if (g.u) (g.log ||= new Track()).add(t, g.p, g.u.root.quaternion); }
  // a kill: is it the best one so far?
  hit(g, how) {
    const { c, fl } = this, last = this.clip; if (last && c.t - last.at < 1.1) last.n++; if (how === 'chain' || how === 'link' || how === 'friend' || g.boss || g.nest || g.kind === 'inf' || g.bi !== undefined || KIND[g.kind]?.base) return; const gun = how === 'gun', air = !!g.u; if (this.own.n < 30 || !air && g.y === undefined) return;
    let shot = null; if (!gun) { let d = 70; for (const s of c.shots) if (s.mine && s.kind !== 'bit' && s.log && s.log.n > 6) { const e = s.p.distanceTo(g.p); if (e < d) { d = e; shot = s; } } if (!shot) return; }
    const far = fl.p.distanceTo(g.p), worth = (WORTH[g.ace ? 'ace' : g.kind] || 2) + (gun ? 1 : 0) + clamp(far / 2500, 0, 1) + Math.random() * .8; if (last && worth < last.worth + Math.min(3, last.n - 1) * .8) return; if (air && !g.log) return;
    if (shot) shot.log.add(c.t, shot.p, shot.q); this.clip = { at: c.t, worth, n: 1, far, how: shot ? shot.kind : how, gun, air, own: this.own.copy(), shot: shot && shot.log.copy(), foe: air ? g.log.copy() : null, p: g.p.clone(), v: (g.vel || g.v3 || new V()).clone(), name: g.name || KIND[g.kind]?.name || '', scale: air ? g.u.root.scale.x : 1, look: air ? null : { kind: g.kind, p: g.p.clone(), y: g.y, yaw: g.yaw, pitch: g.pitch, roll: g.roll, turret: g.turret, el: g.el, burnt: 0, rec: 0, spin: g.spin, side: -1 } };
  }
  title() { const k = this.clip, a = ARMS.find((q) => q.id === k.how); return { how: NAME[k.how] || a?.name || 'Hit', who: k.name, far: Math.round(k.far / 10) * 10, n: k.n }; }
  play() {
    const { c, fx } = this, k = this.clip; if (!k) return false; this.on = true; this.age = 0; this.boomed = false; this.pre = k.gun ? 2.1 : clamp(k.at - k.shot.first + .05, .7, 3.4); this.x = -this.pre; this.rate = 1; this.cut = 0; this.eye = null; this.fire = 0; this.tick = 0;
    for (const s of c.shots) c.end(s); for (const g of [...c.targets, ...c.falling]) if (g.u) g.u.root.visible = false; c.shots = []; c.rounds.length = 0; fx.puffs.live.length = 0; fx.streaks.live.length = 0; fx.burns.list.length = fx.burns.flash.length = 0; for (const t of fx.trails.list) t.alive = false; fx.trails.list.length = 0;
    this.wrecks = c.ground.wrecks; c.ground.wrecks = []; if (!k.air) { fx.scars?.clear?.(); c.world?.repair?.(); for (const q of fx.cols) if (Math.hypot(q.p.x - k.p.x, q.p.z - k.p.z) < 260) { q.until = fx.now - 99; } for (const f of c.ground.fires) f.until = fx.now; c.ground.extra = [k.look]; }
    if (k.air) { this.u = c.unit(); this.u.root.scale.setScalar(1); this.u.power(.8); }
    if (k.shot) { const K = FLY[k.how], m = c.take(k.how === 'msl' ? 'msl' : c.shape[K.shape] ? K.shape : null); this.s = { mine: true, kind: k.how, p: new V(), v: new V(), q: new Q(), t: 1, mesh: m, fleet: m ? null : K.shape, big: 1, yaw: 0, pit: 0, tr: K.trail ? fx.trails.make({ w0: K.trail[0], w1: K.trail[1], life: K.trail[2], a: .9, step: K.trail[3] * .6 }) : null }; c.shots = [this.s]; if (m) m.visible = true; }
    // the second camera stands beside the target, on the side where nothing is in the way
    const dir = this.dir = new V(), far = k.air ? 42 : 62; (k.shot || k.own).at(k.at - .3, A); dir.copy(k.p).sub(A); if (dir.lengthSq() < 1) dir.set(0, 0, 1); dir.normalize(); const side = new V().crossVectors(dir, UP).normalize(); if (side.lengthSq() < .5) side.set(1, 0, 0); let best = -1e9; this.off = new V();
    for (let i = 0; i < 10; i++) { const s = i % 2 ? -1 : 1, a = (i >> 1) * .32 - .35, h = k.air ? 5 + (i >> 1) * 3 : 14 + (i >> 1) * 6; A.copy(side).multiplyScalar(s * Math.cos(a) * far).addScaledVector(dir, Math.sin(a) * far); A.y = k.air ? A.y * .4 + h : h; let clear = 0; for (let j = 1; j <= 5; j++) { B.copy(k.p).addScaledVector(A, j / 5); clear += Math.min(0, B.y - floorAt(B.x, B.z, 2, B.y) - 1.5); } const w = clear * 10 - i; if (w > best) { best = w; this.off.copy(A); } }
    return true;
  }
  stop() { if (!this.on) return; this.on = false; const { c } = this; if (this.u) { this.u.root.visible = false; c.jets.push(this.u); this.u = null; } for (const s of c.shots) c.end(s); c.shots = []; this.s = null; c.fx.burns.list.length = 0; c.ground.extra = null; c.ground.wrecks = this.wrecks || []; c.ground.draw(); }
  // one picture. Gives back how fast time runs, or 0 when it is over
  step(dt) {
    const { c, fl, fx, cam } = this, k = this.clip, near = k.gun ? -.75 : -.5; this.age += dt; const second = this.x > near || this.pre < 1.1; const want = second ? this.boomed ? .42 : .24 : clamp((this.pre + near) / 2.1, .35, 1); this.rate += (want - this.rate) * Math.min(1, dt * 9); const g = dt * this.rate; this.x += g; const t = k.at + this.x;
    // the jet
    fl.ab = k.own.at(t, fl.p, fl.q); fl.axes(); fl.v = 260; fl.vel.copy(fl.f).multiplyScalar(260);
    // the target, whole until it is hit; then it falls and burns
    if (k.air) { const R = this.u.root; if (!this.boomed) { k.foe.at(t, R.position, R.quaternion); this.wv = this.wv || new V(); } else { this.wv.y -= 11 * g; R.position.addScaledVector(this.wv, g); R.rotateZ(g * 3.4); R.rotateX(-g * .5); this.tick += g; while (this.tick > .02) { this.tick -= .02; fx.puffs.add({ x: R.position.x, y: R.position.y, z: R.position.z, s: 1.8, g: 4, life: 2.8, r: .04, gg: .038, b: .038, heat: 1, cool: .35, a: .8, drag: 1, up: 1 }); } } B.copy(R.position); } else B.copy(k.p);
    // the weapon
    if (this.s) { const s = this.s; if (!this.boomed) { k.shot.at(t - .02, A); k.shot.at(t, s.p, s.q); s.v.subVectors(s.p, A).multiplyScalar(50); if (s.v.lengthSq() < 1) s.v.copy(fl.f); if (this.x > -.12) s.p.lerp(B, clamp(1 + this.x / .12, 0, 1)); if (s.mesh) { s.mesh.position.copy(s.p); s.mesh.quaternion.copy(s.q); } else { E.setFromQuaternion(s.q, 'YXZ'); s.yaw = E.y; s.pit = E.x; } if (s.tr) fx.trails.push(s.tr, s.p.x, s.p.y, s.p.z, 1, fx.now); } }
    else if (!this.boomed && (this.fire -= g) < 0) { this.fire = .04; const m = c.jet.copter ? c.jet.muzzle(fl, A) : A.copy(c.jet.spec.gun ? D.set(...c.jet.spec.gun) : D.set(0, 0, 0)).applyQuaternion(fl.q).add(fl.p), v = D.copy(B).sub(m), d = v.length(); v.normalize(); fx.streaks.add({ x: m.x, y: m.y, z: m.z, vx: v.x * 1050, vy: v.y * 1050, vz: v.z * 1050, w: .10, min: .0012, len: .014, life: d / 1050, r: 30, g: 12, b: 3, fall: 0, drag: 0, fade: 0 }); }
    if (!this.boomed && this.x >= 0) { this.boomed = true; if (this.s) { c.end(this.s); c.shots = []; } if (k.air) { this.wv.copy(k.v).multiplyScalar(.8); this.u.burnt.value = 1; this.u.power(0); fx.boom(B.clone(), 1.5, { air: true, v: k.v.clone().multiplyScalar(.55) }); fx.debris(B.clone(), k.v.clone().multiplyScalar(.7), 12, .9, 40, .5); } else { fx.boom(B.clone(), k.how === 'crz' ? 2.4 : k.n > 2 ? 1.7 : 1.3); if (c.ground.extra) c.ground.extra[0].burnt = 1; fx.debris(B.clone().setY(B.y + 2), new V(0, 16, 0), 10, .8, 26, .5); } this.audio.quiet(false); this.audio.boom(45, 1.5, null); }
    c.motors(second ? .8 : .5); c.ground.draw();
    // the eye: first it rides behind the weapon (or the jet, for the cannon), then it waits beside the target
    if (!second) { const s = this.s; if (s) { D.copy(s.v).normalize(); A.crossVectors(D, UP).normalize(); this.at = (this.at || new V()).copy(s.p).addScaledVector(D, -9 - this.age).addScaledVector(A, 5.2).addScaledVector(UP, 2.4); } else this.at = (this.at || new V()).set(4.2, 3.4, 15).applyQuaternion(fl.q).add(fl.p); cam.fov = 54; D.copy(B).sub(this.at).normalize(); if (s) D.lerp(A.copy(s.p).sub(this.at).normalize(), .45).normalize(); A.copy(this.at).add(D); }
    else { const b = this.x; if (!this.foot) { this.foot = new V(); } this.foot.copy(k.p); if (k.air) this.foot.addScaledVector(k.v, b < 0 ? b : b * .62); this.at = (this.at || new V()).copy(this.foot).addScaledVector(this.off, (k.gun ? .95 : 1) + b * .10); const f = floorAt(this.at.x, this.at.z, 1, this.at.y) + 2.5; if (this.at.y < f) this.at.y = f; this.zoom = b < 0 ? (k.air ? 40 : 30) : this.zoom + (48 - this.zoom) * Math.min(1, dt * 3); cam.fov = this.zoom; A.copy(B); if (this.s && b < 0) A.addScaledVector(D.subVectors(this.s.p, B).clampLength(0, 40), .2); /* it leans toward what is coming */ if (this.boomed && k.air) A.lerp(this.foot, .35); }
    if (!this.boomed || second) { cam.position.copy(this.at); cam.up.copy(UP); if (this.boomed) { const j = Math.exp(-this.x * 5) * .5; cam.position.x += Math.sin(this.age * 61) * j; cam.position.y += Math.sin(this.age * 77) * j; } cam.lookAt(A); cam.rotateZ(second ? .04 : -.05); } cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    return this.x > 1.35 || this.age > 12 ? 0 : this.rate;
  }
}
