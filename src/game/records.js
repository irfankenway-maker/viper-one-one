// Medals and records: what this pilot has done, counted over every flight. A medal is given the moment it is earned, in the air.
const N = (v) => Number.isFinite(v) && v > 0 ? v : 0;
export const KEYS = ['air', 'ground', 'gunair', 'gun', 'msl', 'spc', 'aces', 'wins', 'sgrade', 'raids', 'nights', 'evaded', 'flown', 'streak', 'multi', 'clean', 'low', 'wars', 'depth', 'score', 'saved', 'boss', 'sam', 'top', 'levels', 'hard', 'star'];
// id, name, what to do, which count, how many, what it brings: a number of funds, or the name of a paint
export const MEDALS = [
  ['first', 'First blood', 'Destroy your first enemy', 'all', 1, 300], ['wings', 'Silver wings', 'Shoot down 25 aircraft', 'air', 25, 1500], ['ace5', 'Sky sweeper', 'Shoot down 150 aircraft', 'air', 150, 'aggr'], ['ace9', 'Lord of the air', 'Shoot down 750 aircraft', 'air', 750, 25000],
  ['tank1', 'Road block', 'Destroy 100 ground targets', 'ground', 100, 1500], ['tank2', 'Steel rain', 'Destroy 500 ground targets', 'ground', 500, 'sand'], ['tank3', 'Scorched earth', 'Destroy 2,500 ground targets', 'ground', 2500, 25000], ['gun1', 'Close enough', 'Shoot down 10 aircraft with the cannon', 'gunair', 10, 2000], ['gun2', 'Gunslinger', 'Shoot down 75 aircraft with the cannon', 'gunair', 75, 'red'],
  ['multi', 'Two birds', 'Destroy 3 targets within one second', 'multi', 3, 1000], ['multi2', 'Clean street', 'Destroy 6 targets within one second', 'multi', 6, 6000], ['str1', 'On a roll', 'A streak of 10 kills', 'streak', 10, 1500], ['str2', 'Unstoppable', 'A streak of 25 kills', 'streak', 25, 'night'],
  ['dodge', 'Not even close', 'Make 100 missiles miss you', 'evaded', 100, 3000], ['clean', 'Untouchable', 'Win a mission with less than 10% damage taken', 'clean', 1, 4000], ['s1', 'Flawless', 'Win a mission with grade S', 'sgrade', 1, 1500], ['s2', 'Perfectionist', 'Grade S in 15 missions', 'sgrade', 15, 'snow'],
  ['ace', 'Ace hunter', 'Shoot down 10 enemy aces', 'aces', 10, 4000], ['raid', 'Base breaker', 'Win 10 base raids', 'raids', 10, 'wood'], ['nite', 'Night owl', 'Win 5 missions after dark', 'nights', 5, 3000], ['low', 'Rooftop express', 'Fly low over your own troops 20 times', 'low', 20, 2000], ['sam', 'Blind them', 'Destroy 40 radars and launchers', 'sam', 40, 4000],
  ['war5', 'Five deep', 'Reach mission 5 of a war', 'depth', 5, 3000], ['war10', 'Long war', 'Reach mission 10 of a war', 'depth', 10, 12000], ['war20', 'Legend of Merrin', 'Reach mission 20 of a war', 'depth', 20, 'gold'], ['jet', 'One of a kind', 'Buy 25 hangar levels', 'levels', 25, 6000], ['hour', 'Ten hours', 'Fly for ten hours', 'flown', 36000, 10000],
].map(([id, n, t, k, goal, give]) => ({ id, n, t, k, goal, give }));
MEDALS.splice(-2, 0, ...[['boss1', 'Giant killer', 'Bring down a giant', 'boss', 1, 5000], ['boss2', 'Nothing too big', 'Bring down 10 giants', 'boss', 10, 20000]].map(([id, n, t, k, goal, give]) => ({ id, n, t, k, goal, give })));
// some bring a paint on top of the funds: it is there for every jet
const COAT = { gun1: 'shark', tank1: 'negev', s1: 'pair', low: 'lizard', war5: 'harbour', boss1: 'iron' }; for (const m of MEDALS) m.coat = COAT[m.id] || (typeof m.give === 'string' ? m.give : '');
export class Records {
  constructor(o) { this.s = {}; const q = o && typeof o === 'object' && !Array.isArray(o) ? o : {}; for (const k of KEYS) this.s[k] = N(q.s?.[k]); this.got = Array.isArray(q.got) ? MEDALS.filter((m) => q.got.includes(m.id)).map((m) => m.id) : []; this.near = []; this.hits = 0; this.fresh = []; }
  get data() { return { v: 1, s: this.s, got: this.got }; }
  val(k) { return k === 'all' ? this.s.air + this.s.ground : this.s[k] || 0; }
  up(k, v) { if (v > this.s[k]) this.s[k] = v; }
  // medals earned since the last look
  look() { const out = []; for (const m of MEDALS) if (!this.got.includes(m.id) && this.val(m.k) >= m.goal) { this.got.push(m.id); out.push(m); } return out; }
  begin() { this.near.length = 0; this.hits = 0; }
  on(ev, a, how, c) {
    const s = this.s; if (ev === 'kill') { if (a.boss && a.hv !== 1) { /* a piece of a giant is neither an aircraft nor a vehicle */ } else if (a.type === 'air') { s.air++; if (how === 'gun') s.gunair++; if (a.ace) s.aces++; } else s.ground++; if (a.kind === 'sam' || a.kind === 'radar') s.sam++; if (how === 'gun') s.gun++; else if (how === 'msl') s.msl++; else s.spc++; this.up('streak', c.combo); const t = c.t; this.near = this.near.filter((q) => t - q < 1); this.near.push(t); this.up('multi', this.near.length); }
    else if (ev === 'hurt') this.hits += a; else if (ev === 'evaded') s.evaded++; else if (ev === 'lowpass' && a) s.low++; else if (ev === 'friendsaved') s.saved++; else if (ev === 'bossdown' || ev === 'squaddown') s.boss++; }
  // a mission is over
  end(o) { const s = this.s; s.flown += N(o.time); this.up('top', o.score); if (!o.won) return; s.wins++; if (o.grade === 'S') s.sgrade++; if (o.raid) s.raids++; if (o.night) s.nights++; if (this.hits < 10) s.clean++; if (o.hard) s.hard++; }
}
