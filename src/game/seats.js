// Two pilots in one fight. Combat always works for one player: its fields (fl, hp, cur, bay ...) are the player's own.
// With a crew those fields are changed over: sit(i) puts the numbers of the other player in their place, and everything goes on as before.
// Without a crew (one player) nothing in here ever runs.
import { HARMS } from './hcombat.js';
const MINE = ['fl', 'jet', 'chase', 'cam', 'pad', 'up', 'lv', 'loadout', 'autoGun', 'both', 'hp', 'safe', 'lastHit', 'lastL', 'lastR', 'cur', 'lock', 'locks', 'sp', 'pick', 'bay', 'full', 'sent', 'pair', 'rail', 'flareN', 'flareT', 'decoy', 'fl8', 'fl8t', 'gunT', 'gunOn', 'gunK', 'gunHot', 'gunSaid', 'sight', 'ring', 'ringT', 'hot', 'inGun', 'rack', 'combo', 'comboT', 'best', 'warn', 'closest', 'seen', 'spcT', 'used', 'slipT', 'dead', 'spared', 'lowT', 'lost', 'big', 'tally', 'pairs', 'gnatN', 'airN', 'gndN', 'dist', 'focus', 'rn', 'rk', 'autoN',
  /* a helicopter: its gun, what hangs under its wings, and who sits in it */ 'kit', 'hgun', 'racks', 'cabin', 'heat', 'hotGun', 'ammo', 'fill', 'dry', 'shotT', 'nth', 'stunts', 'swing', 'swingT', 'been', 'jam_', 'tick', 'riders', 'board', 'wayTo', 'wayName'];
export const seats = {
  // L: what differs from the start, one for each player: { fl, jet, chase, cam, pad, up, lv, loadout }, and for helicopters copter: which one. Both begin fresh; null takes the crew off again
  man(L) {
    if (!L) { const w = this.solo_; this.duo = null; this.at = undefined; if (w) { Object.assign(this, w); this.solo_ = null; } return; }
    if (!this.solo_) { this.solo_ = {}; for (const k of MINE) this.solo_[k] = this[k]; } this.duo = null;
    const S = L.map(({ copter, ...o }) => { Object.assign(this, o); this.ring = null; this.seen = null; this.locks = []; this.fresh_(); this.pickNone_(); if (copter) this.aboard_(copter); const s = { score: 0, kills: { air: 0, ground: 0 }, downs: 0 }; for (const k of MINE) s[k] = this[k]; return s; });
    this.duo = S; this.at = S.length - 1; this.sit(0); },
  aboard_(K) { this.crew(K); this.racks = HARMS.map((a) => ({ ...a })); this.cabin = !!this.jet.spec.cabin; this.swing = this.wayTo = this.wayName = null; this.been = []; this.jam_ = this.tick = 0; },
  pickNone_() { this.cur = null; this.sight = null; this.hot = null; this.gunOn = false; this.gunSaid = false; this.lastL = this.t; },
  sit(i) { if (i === this.at || !this.duo[i]) return; const a = this.duo[this.at], b = this.duo[i]; for (const k of MINE) { a[k] = this[k]; this[k] = b[k]; } this.at = i; },
  // the numbers of a player, whoever sits there now
  of(i, k) { return i === this.at ? this[k] : this.duo[i][k]; },
  each(f) { for (let i = 0; i < this.duo.length; i++) { this.sit(i); f(i); } this.front(); },
  // the first one who still flies
  front() { for (let i = 0; i < this.duo.length; i++) if (!this.of(i, 'dead')) return this.sit(i); this.sit(0); },
  nearest(p) { let d = 1e18; for (let i = 0; i < this.duo.length; i++) if (!this.of(i, 'dead')) d = Math.min(d, p.distanceToSquared(this.duo[i].fl.p)); return d; },
  // whom something looks at: the nearer one, and it does not change its mind for nothing
  watch(t) { let b = -1, bd = 1e18; for (let i = 0; i < this.duo.length; i++) { if (this.of(i, 'dead')) continue; const d = t.p.distanceToSquared(this.duo[i].fl.p) * (i === t.seat ? .6 : 1); if (d < bd) { bd = d; b = i; } } t.seat = b < 0 ? 0 : b; this.sit(t.seat); },
  // a fighter stays with one player for a while. Nobody gets more hunters than their own difficulty allows, as long as the other one has room
  hunted(t, dt) {
    if (t.seat !== undefined && !this.of(t.seat, 'dead') && (t.seatT = (t.seatT || 0) - dt) > 0) { this.sit(t.seat); return; } t.seatT = t.idle ? .5 : 5 + Math.random() * 3; let b = -1, bd = 1e18;
    for (let i = 0; i < this.duo.length; i++) { if (this.of(i, 'dead')) continue; let n = 0; for (const q of this.targets) if (q !== t && q.u && !q.idle && q.seat === i) n++; const d = t.p.distanceTo(this.duo[i].fl.p) * (i === t.seat ? .8 : 1) + (t.idle ? 0 : n >= (this.of(i, 'lv').hunt || 2) ? 6000 : n * 700); if (d < bd) { bd = d; b = i; } }
    t.seat = b < 0 ? 0 : b; this.sit(t.seat); },
  // how many may hunt at a time, all together: never more than three
  hunters() { let n = 0; for (let i = 0; i < this.duo.length; i++) if (!this.of(i, 'dead')) n += this.of(i, 'lv').hunt || 2; return Math.min(3, n); },
};
