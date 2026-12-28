// The ace: flies better than the others and opens with an attack of their own, but takes no more to shoot down (Irfan). Methods of Combat.
// Entrance (nobody can be hurt), then the fan: three missiles. With ROUNDS above 1 it is a duel in rounds: when a round is lost they break off behind a wall of flares, climb away out of reach,
// come back head-on with the fan again. Each missile follows the same law as every other: one hard turn beats all three.
import * as THREE from 'three';
const V = THREE.Vector3, rnd = (a, b) => a + Math.random() * (b - a), T1 = new V(), UP = new V(0, 1, 0);
export const ROUNDS = 1, ACE_HP = 100;                                             // strength of one round
export const duel = {
  // the entrance: out of the sun ahead, straight past the canopy
  aceIn(t, o) {
    const { fl } = this; this.ace = { t, phase: Math.min(o.phase || 1, ROUNDS), phases: ROUNDS, name: t.name, intro: o.quiet ? 0 : 5 }; t.ghost = !o.quiet; t.pop = ROUNDS > 1 ? 2 : 1; if (o.quiet) return; const f = T1.copy(fl.f).setY(0).normalize(); t.p.copy(fl.p).addScaledVector(f, 2700).addScaledVector(fl.r, 110); t.p.y = Math.max(520, fl.p.y + 260); t.f.subVectors(fl.p, t.p).normalize(); t.v = 330; t.mode = 'enter'; t.mt = 5; this.emit('acein', t); },
  // takes the blow. Returns true when this blow does not count, or ended the round instead of the fight
  aceHit(t, n) {
    const A = this.ace; if (!A || A.t !== t) return false; if (t.ghost) return true; const floor = t.max * (A.phases - A.phase) / A.phases; if (A.phase >= A.phases || t.hp - n > floor) return false; t.hp = Math.max(1, floor); t.hit = 1; A.phase++; t.ghost = true; t.mode = 'break'; t.mt = 6; t.pop = 2; this.wall(t); for (const s of this.shots) if (s.mine && s.target === t) s.fooled = true;
    this.fx.burst(t.p, 1.6, true); this.audio.boom(t.p.distanceTo(this.fl.p), 1, t.p); this.lock = 0; if (A.phase === A.phases) for (const q of this.targets) if (q.u && q !== t) { q.leave = 9; q.ghost = true; } /* the last round is for two */ this.emit('acephase', t, A.phase, A.phases); return true; },
  wall(t) { for (let i = 0; i < 16; i++) this.flares.push({ p: t.p.clone(), v: t.vel.clone().multiplyScalar(.6).add(new V(rnd(-60, 60), rnd(-20, 34), rnd(-60, 60))), t: rnd(0, .8), tr: this.fx.trails.make({ w0: .35, w1: 2.4, life: 1.6, a: .65, step: 5, hot: 1 }) }); },
  // where they want to go in these moments; false: fly like any other fighter
  aceWant(t, want, dt, d) {
    const A = this.ace, { fl, fx } = this; if (!A || A.t !== t) return false; if (A.intro > 0) { A.intro = Math.max(0, A.intro - dt); if (A.intro === 0) { t.ghost = false; t.mode = 'fan'; t.mt = 11; t.fan = 3; t.ft = 0; } }
    if (t.mode === 'enter') { want.copy(fl.p).addScaledVector(fl.r, 60).addScaledVector(fl.vel, .5).sub(t.p); if (d < 260 || want.dot(t.f) < 0) want.copy(t.f).multiplyScalar(300).addScaledVector(UP, 120); return true; }
    if (t.mode === 'break') { want.subVectors(t.p, fl.p).setY(0).normalize().multiplyScalar(400).addScaledVector(UP, t.mt > 3 ? 260 : 20); if (t.mt - dt <= 0 || (d > 2700 && t.mt < 4)) { t.mode = 'fan'; t.mt = 11; t.fan = 3; t.ft = 0; t.ghost = false; } return true; }
    if (t.mode === 'fan') { want.copy(fl.p).addScaledVector(fl.vel, Math.min(1.5, d / 700)).sub(t.p); t.ft -= dt; const nose = T1.subVectors(fl.p, t.p).normalize().dot(t.f); if (t.fan > 0 && t.ft <= 0 && nose > .72 && d > 700 && d < 2900 && this.safe <= 0 && !this.dead) { t.ft = .42; const side = (t.fan - 2) * .30, c = Math.cos(side), s = Math.sin(side), v = t.vel.clone(); v.set(v.x * c + v.z * s, v.y, v.z * c - v.x * s); this.foeMissile(t.p.clone().addScaledVector(t.l, -1.5), v); fx.muzzle(t.p, 1.6, t.f); this.audio.launch(false, t.p); this.lastL = this.t; if (t.fan === 3) { this.emit('acefan', t); this.emit('launch', t); } t.fan--; if (!t.fan) { t.mode = 'cross'; t.mt = 3; t.shoot = 9; } } return true; }
    return false; },
};
