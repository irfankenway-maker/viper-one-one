// The helicopters we bring in. They fly to the base with the player, wait outside while the sky is fought over, land their men at the gate and circle over it.
// They are only there to be seen: nothing can hit them, and what they fire hurts nobody.
import * as THREE from 'three'; import { land, standAt } from './places.js'; import { floorAt } from './flight.js';
const V = THREE.Vector3, GREEN = [.62, .72, .60], damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), rnd = (a, b) => a + Math.random() * (b - a), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), T1 = new V(), T2 = new V();
const N = 5, FORM = [[0, 0], [-34, 30], [34, 30], [-70, 62], [70, 62]];
export class Raiders {
  constructor(c) { this.c = c; this.on = false; this.name = 'DAGGER'; this.p = new V(); this.H = Array.from({ length: N }, (_, i) => ({ i, p: new V(), v: new V(), yaw: 0, pit: 0, roll: 0, spin: i, gun: rnd(1, 4), n: 0, down: 0, ph: i * 1.7, fl: 0 })); }
  reset() { this.on = false; this.f = null; this.t = 0; this.stage = 'in'; }
  // v: how far along the way they start; in front of the gate when a saved sortie goes on there
  start(f, stage = 'in') { this.on = true; this.f = f; this.stage = stage; this.t = 0; for (const h of this.H) { const [x, z] = land(f, FORM[h.i][0], (stage === 'in' ? -2150 : -260) - FORM[h.i][1]); h.p.set(x, Math.max(0, floorAt(x, z, 14)) + 62, z); h.v.set(f.dir[0] * 40, 0, f.dir[1] * 40); h.yaw = Math.atan2(-f.dir[0], -f.dir[1]); h.down = 0; } this.p.copy(this.H[0].p); }
  go(stage) { if (this.stage !== stage) { this.stage = stage; this.t = 0; } }
  step(dt) {
    if (!this.on) return; const { c, f } = this, { fx } = c; this.t += dt; const foes = c.ground.foes;
    for (const h of this.H) {
      const [fu, fv] = FORM[h.i]; let u, v, up, V_ = 46, look = null; h.spin += dt * 34; h.ph += dt;
      if (this.stage === 'in') { const lead = Math.min(-620, -2150 + this.t * 44); if (lead < -620) { u = fu; v = lead - fv; } else { const a = h.ph * .16 + h.i * 1.256; u = Math.sin(a) * 250; v = -760 + Math.cos(a) * 170; V_ = 38; } up = 58 + Math.sin(h.ph * .5) * 6; }
      else if (this.stage === 'home') { u = fu * 2; v = -400 - this.t * 48 - fv; up = 90; V_ = 58; }
      else if (h.i < 2 && this.t < 30) { u = h.i ? 30 : -30; v = -14; const D = Math.hypot(...land(f, u, v).map((q, k) => q - (k ? h.p.z : h.p.x))); up = D < 20 && this.t < 22 ? 1.7 : 34; look = 1; if (up < 2 && h.p.y - standAt(h.p.x, h.p.z) < 5) { h.down += dt; if (Math.random() < dt * 14) { const a = rnd(0, 6.283); fx.dust(h.p.x + Math.sin(a) * 8, standAt(h.p.x, h.p.z) + .4, h.p.z + Math.cos(a) * 8, 2.2); } } }
      else { const a = h.ph * .20 + h.i * 1.256; u = Math.sin(a) * 118; v = 30 + Math.cos(a) * 74; up = 44 + h.i * 7 + Math.sin(h.ph * .6) * 5; look = 1; V_ = 34; }
      const [x, z] = land(f, u, v), here = Math.max(0, floorAt(h.p.x, h.p.z, 8)), g = Math.max(here, floorAt(h.p.x + h.v.x * 1.5, h.p.z + h.v.z * 1.5, 8), floorAt(h.p.x + h.v.x * 3.2, h.p.z + h.v.z * 3.2, 10)) /* the ground they are coming to */, y = Math.max(standAt(x, z) + up, up > 5 ? g + 16 : 0); T1.set(x - h.p.x, y - h.p.y, z - h.p.z); const d = T1.length(), s = Math.min(V_ * 1.25, d * .55); T1.multiplyScalar(s / (d || 1)); h.v.lerp(T1, 1 - Math.exp(-dt * 1.1)); if (up > 5 && h.p.y < g + 14) h.v.y = Math.max(h.v.y, Math.min(26, (g + 16 - h.p.y) * 1.4)); h.p.addScaledVector(h.v, dt); if (up > 5 && h.p.y < here + 5) h.p.y += Math.min(here + 5 - h.p.y, 40 * dt); { const m = Math.max(0, floorAt(h.p.x, h.p.z, 3)) + 1.2; if (h.p.y < m) { h.p.y = m; h.v.y = Math.max(0, h.v.y); } } /* never into anything, landing or not */
      let q = null; if (look && foes.length) { if (!(h.tg?.hp > 0) || (h.tt = (h.tt || 0) - dt) < 0) { h.tg = foes[Math.random() * foes.length | 0]; h.tt = rnd(3, 6); } q = h.tg; } const sp = Math.hypot(h.v.x, h.v.z), want = q && sp < 40 ? Math.atan2(-(q.p.x - h.p.x), -(q.p.z - h.p.z)) : sp > 4 ? Math.atan2(-h.v.x, -h.v.z) : Math.atan2(-f.dir[0], -f.dir[1]); h.yaw += Math.max(-1, Math.min(1, wrap(want - h.yaw))) * Math.min(1, dt * 1.7);
      const S = Math.sin(h.yaw), K = Math.cos(h.yaw), ahead = -(h.v.x * S + h.v.z * K), side = h.v.x * K - h.v.z * S; h.pit = damp(h.pit, -Math.max(-.25, Math.min(.36, ahead / 110)), 2, dt); h.roll = damp(h.roll, -Math.max(-.32, Math.min(.32, side / 60)), 2, dt);
      if (q && h.p.distanceTo(q.p) < 520 && (h.gun -= dt) < 0) { if (h.gun < -1) h.gun = rnd(1.4, 4); else if ((h.n -= dt) <= 0) { h.n = .08; T2.set(h.p.x - S * 5, h.p.y - 1, h.p.z - K * 5); c.ground.tracer(T2, q, .07, 1); } }
      // the enemy shoots at them all the same: bursts beside them, and flares for the show
      if ((this.stage !== 'home' || this.t < 50) && (h.fl -= dt) < 0) { h.fl = rnd(3.5, 9); if (this.stage === 'home' || this.stage === 'in' && this.t > 5) { const a = rnd(0, 6.283); T2.set(h.p.x + Math.cos(a) * rnd(26, 60), h.p.y + rnd(-6, 26), h.p.z + Math.sin(a) * rnd(26, 60)); fx.burst(T2.clone(), .7, true); } for (let k = 0; k < 6; k++) fx.streaks.add({ x: h.p.x, y: h.p.y - 1, z: h.p.z, vx: h.v.x * .5 + rnd(-14, 14), vy: rnd(-3, 7), vz: h.v.z * .5 + rnd(-14, 14), w: .55, len: .02, life: rnd(1.4, 2.4), r: 26, g: 17, b: 8, fall: 7, drag: .5, fade: 1 }); }
    } this.p.copy(this.H[0].p); }
  draw(F) { if (!this.on) return; const e = this.c.cam.position; for (const h of this.H) { const s = 1 + Math.max(0, Math.min(1, (h.p.distanceTo(e) - 380) / 1100)) * .5; F.put('heli', h.p.x, h.p.y - 1.6, h.p.z, h.yaw, h.pit, h.roll, 0, 0, 0, 0, h.spin, s, GREEN); } }
}
