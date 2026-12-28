// The first fight teaches the controls: one line at a time, with the buttons of what the player holds. Each is shown until it is done, once ever.
import { say } from './buttons.js';
const WORDS = {
  fly: { pad: 'Steer with the left stick. Pull back to climb', keys: 'Steer with W A S D or the arrow keys', touch: 'Steer with your left thumb, anywhere on this side' },
  gun: { pad: 'Close in, put the cross in the small circle and hold {gun}', keys: 'Close in, put the cross in the small circle and hold Space', touch: 'Close in: the cannon fires by itself' },
  msl: { pad: 'Press {fire} to fire. {n0} picks missiles', keys: 'Press F or the right mouse button to fire a missile', touch: 'Tap the missile button to fire' },
  arms: { pad: '{arms} picks a special weapon. {fire} fires it', keys: 'Press R for the special weapon, 1 2 3 to change it', touch: 'The button beside it is your special weapon' },
  spd: { pad: 'Hold {up} to go faster, {down} to brake. Both together in a turn: hard turn', keys: 'Hold Shift to go faster, Z to brake. Both together in a turn: hard turn', touch: 'Hold BOOST to go faster, BRAKE to slow down' },
  nv: { pad: 'It is dark. {nv} is night vision', keys: 'It is dark. Press N for night vision', touch: 'It is dark. Tap the goggles button, top right, for night vision' },
  flr: { pad: 'Missile! {flare} for flares, and turn hard', keys: 'Missile! Press C for flares and turn hard', touch: 'Missile! Tap FLARE and turn hard' },
};
export class Coach {
  constructor(read, write) { const old = read('taught', []); this.done = new Set(Array.isArray(old) ? old : []); if (this.done.has('msl')) { this.done.add('fly'); this.done.add('gun'); } this.seen = {}; this.write = write; this.k = null; this.t = 0; this.wait = 2; this.a = 0; }
  get green() { return !this.done.has('msl'); }
  ok(k) { if (!this.done.has(k)) { this.done.add(k); this.write('taught', [...this.done]); } if (this.k === k) { this.k = null; this.wait = 2.5; } }
  step(dt, c, s, kind) {
    if (Object.keys(WORDS).every((k) => this.done.has(k)) && !this.k) return null; if (Math.hypot(s.x, s.y) > .4) this.st = (this.st || 0) + dt; if (this.st > 1.2) this.ok('fly'); if (s.gun && c.inGun) this.ok('gun'); if (s.msl || s.fire && c.pick < 0) this.ok('msl'); if (s.spc || s.fire && c.pick >= 0) this.ok('arms'); if (s.up > .5 || s.down > .5) this.sp = (this.sp || 0) + dt; if (this.sp > .8) this.ok('spd'); if (s.flare && c.warn > 0) this.ok('flr'); if (s.nv && c.dark) this.ok('nv');
    if (this.k) { this.t += dt; if (this.t > 11 || this.k === 'flr' && !(c.warn > 0) && this.t > 2) { const n = this.seen[this.k] = (this.seen[this.k] || 0) + 1; if (n > 2 || this.k === 'gun' && kind === 'touch') this.ok(this.k); else { this.k = null; this.wait = 7; } return null; } return say(WORDS[this.k][kind] || WORDS[this.k].keys); }
    this.wait -= dt; const left = (k) => !this.done.has(k); let k = null; if (c.warn > 0 && left('flr')) k = 'flr'; else if (this.wait <= 0) { if (left('fly')) k = 'fly'; else if (c.dark && left('nv')) k = 'nv'; else if (left('msl') && c.cur && c.lock >= 1) k = 'msl'; else if (left('spd') && (!left('msl') || (this.all = (this.all || 0) + dt) > 18)) k = 'spd'; else if (left('arms') && !left('msl') && c.cur && c.cur.p.distanceTo(c.fl.p) < 3000) k = 'arms'; else if (left('gun') && !left('msl') && c.cur && c.cur.type === 'air' && c.cur.p.distanceTo(c.fl.p) < 1500) k = 'gun'; } if (k) { this.k = k; this.t = 0; } return null; }
}
