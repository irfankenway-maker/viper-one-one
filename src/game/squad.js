// Cinder Squadron: five aces who come together. None of them takes more to shoot down than any other fighter; each has one trick that has to be learned. Methods of Combat.
// They enter in formation (nobody can be hurt), then two press while the others circle. With three left they break off, climb away and come back side by side. The last one is alone.
import * as THREE from 'three';
const V = THREE.Vector3, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), T1 = new V(), UP = new V(0, 1, 0);
// place: beside and behind the leader. mark: the paint (models/units.js)
export const ACES = { regent: { n: 'REGENT', at: [0, 0, 0], mark: 2 }, lancet: { n: 'LANCET', at: [-78, 9, 112], mark: 1 }, talon: { n: 'TALON', at: [78, 9, 112], mark: 1 }, hush: { n: 'HUSH', at: [-156, 20, 224], mark: 1 }, mantle: { n: 'MANTLE', at: [156, 20, 224], mark: 1 } };
const OWN = new Set(['enter', 'break', 'fan', 'flip']), all = Object.keys(ACES);
export const squad = {
  squadIn() {
    const { fl } = this, f = fl.f.clone().setY(0).normalize(), r = new V(-f.z, 0, f.x), y = Math.max(620, fl.p.y + 240), L = fl.p.clone().addScaledVector(f, 2900).addScaledVector(r, 130); L.y = y; const go = T1.set(fl.p.x + r.x * 90 + f.x * 500, fl.p.y + 70, fl.p.z + r.z * 90 + f.z * 500).sub(L).normalize().clone();
    this.squadOn(6.4); for (const k of all) { const t = this.member(k), A = ACES[k].at; t.ghost = true; t.p.copy(L).addScaledVector(r, A[0]).addScaledVector(f, A[2]); t.p.y += A[1]; t.f.copy(go); t.v = 330; t.mode = 'enter'; t.mt = 9; t.go = go; } this.emit('squadin', this.targets.find((t) => t.sq === 'regent')); },
  squadOn(intro) { this.squad = { intro, turn: 0, next: 0, wall: false, bar: { name: 'CINDER SQUADRON', phases: 5, t: { hp: 5, max: 5, ghost: true } } }; },
  member(k) { this.bandits(1, { sq: k }); const t = this.targets[this.targets.length - 1]; t.wait = true; t.fc = 6; if (k === 'mantle') t.pop = 3; t.u.mark.value = ACES[k].mark; return t; },
  // from a saved flight
  squadBack(k) { if (!ACES[k]) k = 'talon'; if (!this.squad) this.squadOn(0); return this.member(k); },
  own_(t) { return !!t.sq && OWN.has(t.mode); },
  squadStep(dt) {
    const S = this.squad; if (!S) return; const L = this.targets.filter((t) => t.sq && t.hp > 0), n = L.length; let hp = 0; for (const t of L) hp += t.hp / t.max; S.bar.t.hp = hp; S.bar.t.ghost = L.length > 0 && L.every((t) => t.ghost); if (!n) { this.squad = null; this.emit('squaddown'); return; }
    if (S.intro > 0) { S.intro -= dt; if (S.intro <= 0) for (const t of L) { for (const s of this.shots) if (s.mine && s.target === t) s.fooled = true; /* nothing fired at the entrance counts */ t.ghost = false; t.mode = 'cross'; t.mt = rnd(1, 2.5); } return; }
    if (!S.wall && n <= 3 && n > 1) { /* they pull back once, and return together */ S.wall = true; S.turn = 15; for (const t of L) { t.mode = 'break'; t.mt = 6.5; t.ghost = true; t.wait = false; t.pop = t.sq === 'mantle' ? 3 : 1; this.wall(t); for (const s of this.shots) if (s.mine && s.target === t) s.fooled = true; } this.lock = 0; this.emit('squadwall'); return; }
    // who presses: two at a time, one when only two are left, changing all the time. On the easy setting always one
    S.turn -= dt; const want = n > 2 && this.lv.wait < 1.3 ? 2 : 1, on = L.filter((t) => !t.wait); if (L.some((t) => t.mode === 'break' || t.mode === 'fan')) return; if (S.turn > 0 && on.length >= Math.min(want, n)) return;
    if (S.turn <= 0) for (const t of on) if (n > want) t.wait = true; S.turn = rnd(13, 17); let left = want - L.filter((t) => !t.wait).length; for (let i = 0; i < 5 && left > 0; i++) { const t = L.find((q) => q.sq === all[(S.next + i) % 5] && q.wait); if (!t) continue; left--; S.next = all.indexOf(t.sq) + 1; t.wait = false; t.mt = 9; t.mode = 'attack'; if (t.sq === 'lancet') { t.mode = 'fan'; t.fan = t.of = 3; t.ft = 0; t.mt = 10; } if (!this.dead && this.t - (S.told ?? -9) > 6) { S.told = this.t; this.emit('squadgo', t); } } },
  // where they want to go in these moments; false: fly like any other fighter
  squadWant(t, want, dt, d, seen) {
    const { fl, fx } = this; t.fc -= dt;
    if (t.mode === 'enter') { want.copy(t.go).multiplyScalar(300); if (t.mt < 1) want.addScaledVector(UP, 160); return true; }
    if (t.mode === 'break') { want.subVectors(t.p, fl.p).setY(0).normalize().multiplyScalar(400).addScaledVector(UP, t.mt > 3 ? 240 : 20); if (t.mt - dt <= 0 || d > 2300) for (const q of this.targets) if (q.sq && q.hp > 0 && q.mode === 'break') { /* all turn at the same moment */ q.mode = 'fan'; q.mt = 13; q.fan = q.of = 1; q.ft = 0; q.ghost = false; } return true; }
    if (t.mode === 'fan') { want.copy(fl.p).addScaledVector(fl.vel, Math.min(1.5, d / 700)).sub(t.p); t.ft -= dt; const nose = T1.subVectors(fl.p, t.p).normalize().dot(t.f); if (nose < -.3) /* flying straight away: pick a side */ want.set(want.x - t.f.z * d * t.sg, want.y, want.z + t.f.x * d * t.sg); if (t.fan > 0 && t.ft <= 0 && nose > .72 && d > 700 && d < 2900 && this.safe <= 0 && !this.dead) { t.ft = .42; this.squadShot(t, t.of > 1 ? (t.fan - 2) * .30 : 0, t.fan === t.of); if (!--t.fan) { t.mode = 'cross'; t.mt = 3; t.shoot = 9; } } else if (t.mt <= .1) { t.mode = 'cross'; t.mt = 3; } return true; }
    // Regent: with somebody close behind, the jet stands on its tail, all speed gone, and looks back at you
    if (t.mode === 'flip') { want.subVectors(fl.p, t.p); const nose = T1.subVectors(fl.p, t.p).normalize().dot(t.f); if (nose > .97 || t.mt <= .1) { if (nose > .9 && d > 420 && this.safe <= 0 && !this.dead) this.squadShot(t, 0, true); t.mode = 'attack'; t.mt = 2.5; t.fc = 14; } return true; }
    if (t.sq === 'regent' && !t.wait && t.fc <= 0 && seen > .9 && d < 1100 && d > 260) { t.mode = 'flip'; t.mt = 1.5; want.subVectors(fl.p, t.p); for (let i = 0; i < 6; i++) fx.puffs.add({ x: t.p.x, y: t.p.y, z: t.p.z, vx: t.vel.x * .5 + rnd(-9, 9), vy: t.vel.y * .5 + rnd(-9, 9), vz: t.vel.z * .5 + rnd(-9, 9), s: 2, g: 7, life: .9, r: .9, gg: .92, b: .95, a: .4 }); this.emit('squadflip', t); return true; }
    if (t.wait && t.mode !== 'evade') { t.mode = 'hold'; const a = Math.atan2(t.p.x - fl.p.x, t.p.z - fl.p.z) + .5 * t.sg; want.set(fl.p.x + Math.sin(a) * 1900, clamp(fl.p.y + 220 + t.off * 160, 420, 1350), fl.p.z + Math.cos(a) * 1900).sub(t.p); return true; }
    if (t.mode === 'hold') { t.mode = 'attack'; t.mt = 5; }
    if (t.sq === 'talon' && t.mode === 'attack') { want.copy(fl.p).addScaledVector(fl.vel, d / 900).sub(t.p); if (d < 300) { t.mode = 'cross'; t.mt = 2.4; } return true; }
    return false; },
  squadShot(t, side, call) { const c = Math.cos(side), s = Math.sin(side), v = t.vel.clone(); if (v.lengthSq() < 40000) v.copy(t.f).multiplyScalar(230); v.set(v.x * c + v.z * s, v.y, v.z * c - v.x * s); this.foeMissile(t.p.clone().addScaledVector(t.l, -1.5), v); this.fx.muzzle(t.p, 1.6, t.f); this.audio.launch(false, t.p); this.lastL = this.t; if (call) this.emit('launch', t); },
};
