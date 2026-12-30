// Who holds which controller when two people play on one screen.
// One controller can show up twice: as itself and as the one that Steam makes of it. Both then press the same buttons at the same moment.
// So a player does not own a number, but every device that answered to the first press, and the one that moved last is read.
import { Input, known } from './input.js';
const STILL = { st: { x: 0, y: 0, up: 0, down: 0, lx: 0, ly: 0 } }, NONE = new Set(), TWIN = 110, APART = 240;
export class SeatInput extends Input {
  constructor() { super(STILL, true); this.ids = []; this.kind = 'pad'; this.keys = false; this.empty = NONE; }
  devs() { return this.keys ? [] : (this.all?.() || []).filter((p) => this.ids.includes(p.index)); }
  get here() { return this.keys || this.devs().length > 0; }
  // the keyboard belongs to this player as well: the keys come from the one who listens to them
  take(main) { this.keys = true; this.main = main; this.kind = 'keys'; this.k = main.k; this.hit = main.hit; }
  leave() { this.ids = []; if (this.keys) { if (this.heli) this.main.copter(false); this.k = new Set(); this.hit = new Set(); } this.keys = false; this.kind = 'pad'; }
  // the helicopter on the keyboard looks with the mouse, which only the one who listens to the page hears
  copter(on) { this.heli = !!on; this.L1 = 0; this.mx = this.my = 0; if (this.keys) { this.main.kind = 'keys'; this.main.gone = false; this.main.flying = !!on; this.main.copter(!!on); } }
  poll(dt) { const m = this.main; if (this.keys && this.heli && m) { this.mx = (m.st.mx || 0) / .0021; this.my = (m.st.my || 0) / .0021 * (m.invert ? -1 : 1); if (m.st.pause) this.gone = true; } const s = super.poll(dt); if (!this.keys) this.kind = 'pad'; return s; }
}
export class Pads {
  constructor(seats) { this.seats = seats; this.was = {}; this.hits = []; this.odd = {}; this.joined = null; for (const s of seats) s.all = () => this.list(); }
  list() { return known(navigator.getGamepads?.() || []); }
  start() { this.stop(); this.was = {}; for (const p of this.list()) this.was[p.index] = p.buttons.map((b) => b.pressed); this.clock = setInterval(() => this.scan(), 12); }
  stop() { clearInterval(this.clock); this.hits = []; }
  owner(i) { return this.seats.findIndex((s) => s.ids.includes(i)); }
  scan() {
    const now = performance.now(), L = this.list(); for (const s of this.seats) if (!s.flying && !s.keys) s.scan();
    for (const p of L) { const w = this.was[p.index] ||= []; p.buttons.forEach((b, i) => { if (b.pressed && !w[i]) this.hits.push({ i: p.index, b: i, t: now }); w[i] = b.pressed; }); }
    // two that were taken for one, but do not do the same: the second one is somebody else's
    for (const s of this.seats) for (const i of s.ids.slice(1)) { const a = L.find((p) => p.index === s.ids[0]), b = L.find((p) => p.index === i), k = s.ids[0] + '-' + i; if (a && b && a.buttons.some((q, j) => q.pressed) && b.buttons.some((q) => q.pressed) && a.buttons.some((q, j) => q.pressed !== !!b.buttons[j]?.pressed)) { this.odd[k] ||= now; if (now - this.odd[k] > APART) { s.ids = s.ids.filter((q) => q !== i); delete this.odd[k]; } } else delete this.odd[k]; }
    // a press is judged a moment later, when its twin has had time to answer too
    while (this.hits.length && now - this.hits[0].t > TWIN) { const h = this.hits[0], G = this.hits.filter((q) => q.b === h.b && q.t - h.t < TWIN); this.hits = this.hits.filter((q) => !G.includes(q)); const ids = [...new Set(G.map((q) => q.i))], own = ids.map((i) => this.owner(i)).filter((o) => o >= 0); this.press(ids, h.b, own); }
  }
  press(ids, b, own) {
    if (own.length) { /* a twin that was asleep joins its other half, unless two players pressed the same button */ if (new Set(own).size === 1) { const s = this.seats[own[0]], n = ids.filter((i) => this.owner(i) < 0); if (n.length && this.seats.every((q) => q.here)) for (const i of n) s.ids.push(i); } return; }
    this.fresh?.(ids, b); }
  // gives a player the devices of one controller
  give(k, ids) { const s = this.seats[k]; s.leave(); s.ids = ids; s.padIs = {}; s.gamepad(); s.padHit.clear(); s.nav = { up: true, down: true, left: true, right: true, ok: true, back: true, menu: true, prev: true, next: true }; s.hold(); }
  // does the browser know what it is?
  ps(k) { return this.list().some((p) => this.seats[k].ids.includes(p.index) && /054c|DualShock|DualSense|Wireless Controller|PLAYSTATION/i.test(p.id)); }
}
