// The first fight teaches the controls: one line at a time, with the buttons of what the player holds. Each is shown until it is done, once ever.
import { say, hsay } from './buttons.js';
const WORDS = {
  fly: { pad: 'Steer with the left stick. Pull back to climb', keys: 'Steer with W A S D or the arrow keys', touch: 'Steer with your left thumb, anywhere on this side' },
  gun: { pad: 'Close in, put the cross in the small circle and hold {gun}', keys: 'Close in, put the cross in the small circle and hold Space', touch: 'Close in: the cannon fires by itself' },
  msl: { pad: 'Press {fire} to fire. {n0} picks missiles', keys: 'Press F or the right mouse button to fire a missile', touch: 'Tap the missile button to fire' },
  arms: { pad: '{arms} picks a special weapon. {fire} fires it', keys: 'Press R for the special weapon, 1 2 3 to change it', touch: 'The button beside it is your special weapon' },
  spd: { pad: 'Hold {up} to go faster, {down} to brake. Both together in a turn: hard turn', keys: 'Hold Shift to go faster, Z to brake. Both together in a turn: hard turn', touch: 'Hold BOOST to go faster, BRAKE to slow down' },
  nv: { pad: 'It is dark. {nv} is night vision', keys: 'It is dark. Press N for night vision', touch: 'It is dark. Tap the goggles button, top right, for night vision' },
  flr: { pad: 'Missile! {flare} for flares, and turn hard', keys: 'Missile! Press C for flares and turn hard', touch: 'Missile! Tap FLARE and turn hard' },
};
// the helicopter is taught on its own
const HELI = {
  h_fly: { pad: 'Left stick flies. Right stick looks and aims', keys: 'W A S D flies. The mouse looks and aims', touch: 'Left thumb flies. Right thumb looks and aims' },
  h_gun: { pad: 'Hold {gun} for the gun. It never runs out, but it gets hot', keys: 'Hold the left mouse button for the gun. It never runs out, but it gets hot', touch: 'Hold the round button for the gun. Drag on it to aim' },
  h_aim: { pad: 'Hold {aim} to aim closer', keys: 'Hold the right mouse button to aim closer', touch: 'Tap AIM to aim closer' },
  h_rkt: { pad: 'Hold {fire} for rockets', keys: 'Hold E for rockets', touch: 'Hold RKT for rockets' },
  h_arm: { pad: '{prev} or {next} changes the weapon. Hellfire is for tanks', keys: 'Keys 1 2 3 change the weapon. Hellfire is for tanks', touch: 'The arrows change the weapon. Hellfire is for tanks' },
  h_stunt: { pad: 'Missile! {stunt} with the left stick to roll away. {flare} for flares', keys: 'Missile! Shift with A or D to roll away. C for flares', touch: 'Missile! STUNT rolls you out of the way' },
  h_slide: { pad: 'Their guns have found you. Left stick sideways: they cannot keep up', keys: 'Their guns have found you. A or D to slide sideways: they cannot keep up', touch: 'Their guns have found you. Left thumb sideways: they cannot keep up' },
  h_run: { pad: '{sprint} to sprint', keys: 'Press Q to sprint', touch: 'Tap SPRINT to sprint' },
  h_high: { pad: '{rise} or {sink} flies higher or lower', keys: 'R flies higher, Z lower', touch: 'The two arrows on the left fly higher or lower' },
};
export class Coach {
  constructor(read, write) { const old = read('taught', []); this.done = new Set(Array.isArray(old) ? old : []); if (this.done.has('msl')) { this.done.add('fly'); this.done.add('gun'); } this.seen = {}; this.write = write; this.k = null; this.t = 0; this.wait = 2; this.a = 0; }
  get green() { return !this.done.has('msl'); }
  ok(k) { if (!this.done.has(k)) { this.done.add(k); this.write('taught', [...this.done]); } if (this.k === k) { this.k = null; this.wait = 2.5; } }
  heli(dt, c, s, kind) {
    const add = (k, on, need = .8) => { if (on && !this.done.has(k) && ((this.n ||= {})[k] = (this.n[k] || 0) + dt) > need) this.ok(k); }; add('h_fly', Math.hypot(s.x, s.y) > .4 && (Math.hypot(s.lx, s.ly) > .1 || s.mx || s.my), 1.2); add('h_gun', s.gun, 1); add('h_aim', s.aim); add('h_rkt', s.fireHeld, .3); add('h_arm', s.sw || s.n1 || s.n2 || s.n3, 0); add('h_stunt', s.stunt, 0); add('h_high', s.rise, .3); add('h_run', c.fl.runs, .2); if (this.k === 'h_slide') add('h_slide', Math.abs(s.x) > .5, 1.4);
    if (this.k && !HELI[this.k]) this.k = null; if (this.k) { this.t += dt; if (this.t > 9 || this.k === 'h_stunt' && !(c.warn > 0) && this.t > 2.5) { const n = this.seen[this.k] = (this.seen[this.k] || 0) + 1; if (n > 1) this.ok(this.k); else { this.k = null; this.wait = 6; } return null; } return hsay(HELI[this.k][kind] || HELI[this.k].keys); }
    this.wait -= dt; const left = (k) => !this.done.has(k), near = c.cur && c.cur.p.distanceTo(c.fl.p) < 620; let k = null; if (c.warn > 0 && left('h_stunt')) k = 'h_stunt'; else if (left('h_slide') && c.t - (c.held ?? -9) < .4 && c.t > c.held - .1) k = 'h_slide'; else if (this.wait <= 0) k = left('h_fly') ? 'h_fly' : left('h_gun') && near ? 'h_gun' : left('h_rkt') && near ? 'h_rkt' : left('h_aim') && near ? 'h_aim' : left('h_arm') && !left('h_rkt') && near ? 'h_arm' : left('h_run') && c.wayTo ? 'h_run' : left('h_high') && !left('h_arm') ? 'h_high' : null; if (k) { this.k = k; this.t = 0; } return null; }
  step(dt, c, s, kind) {
    if (c.heli) return this.heli(dt, c, s, kind); if (this.k && HELI[this.k]) this.k = null;
    if (Object.keys(WORDS).every((k) => this.done.has(k)) && !this.k) return null; if (Math.hypot(s.x, s.y) > .4) this.st = (this.st || 0) + dt; if (this.st > 1.2) this.ok('fly'); if (s.gun && c.inGun) this.ok('gun'); if (s.msl || s.fire && c.pick < 0) this.ok('msl'); if (s.spc || s.fire && c.pick >= 0) this.ok('arms'); if (s.up > .5 || s.down > .5) this.sp = (this.sp || 0) + dt; if (this.sp > .8) this.ok('spd'); if (s.flare && c.warn > 0) this.ok('flr'); if (s.nv && c.dark) this.ok('nv');
    if (this.k) { this.t += dt; if (this.t > 11 || this.k === 'flr' && !(c.warn > 0) && this.t > 2) { const n = this.seen[this.k] = (this.seen[this.k] || 0) + 1; if (n > 2 || this.k === 'gun' && kind === 'touch') this.ok(this.k); else { this.k = null; this.wait = 7; } return null; } return say(WORDS[this.k][kind] || WORDS[this.k].keys); }
    this.wait -= dt; const left = (k) => !this.done.has(k); let k = null; if (c.warn > 0 && left('flr')) k = 'flr'; else if (this.wait <= 0) { if (left('fly')) k = 'fly'; else if (c.dark && left('nv')) k = 'nv'; else if (left('msl') && c.cur && c.lock >= 1) k = 'msl'; else if (left('spd') && (!left('msl') || (this.all = (this.all || 0) + dt) > 18)) k = 'spd'; else if (left('arms') && !left('msl') && c.cur && c.cur.p.distanceTo(c.fl.p) < 3000) k = 'arms'; else if (left('gun') && !left('msl') && c.cur && c.cur.type === 'air' && c.cur.p.distanceTo(c.fl.p) < 1500) k = 'gun'; } if (k) { this.k = k; this.t = 0; } return null; }
}
