// A mission over the whole of a large land: the enemy sits in many places at once, and the pilot takes them in any order, without a clock.
// Only the place that is near is really there. The others are a list of what stands in them, so that a whole island costs no more than one battle.
import * as THREE from 'three'; import { FIELDS, land } from './places.js'; import { focus } from '../world/layout.js'; import { THEME, FORM, GUEST, BIG, remix, sum, mix } from './field.js';
const rnd = (a, b) => a + Math.random() * (b - a), int = (v, a, b) => Number.isFinite(v) ? Math.max(a, Math.min(b, Math.floor(v))) : a;
// a place wakes when the jet is nearer than WAKE, and goes to sleep again when another one is much nearer. No two places are nearer to each other than GAP
const WAKE = 6200, ASLEEP = 7600, GAP = 4100, KEEP = 9000, KINDS = ['tank', 'apc', 'tech', 'aa', 'sam', 'radar', 'heli', 'fuel', 'ammo', 'inf', 'boat'];
const OURS = [{ name: 'HAMMER 2-6', apc: 2, inf: 2 }, { name: 'ANCHOR', apc: 1, tank: 1, inf: 2 }, { name: 'RAPTOR', tank: 2, inf: 2 }];
const at_ = (q) => { const f = FIELDS[q.at], [x, z] = land(f, 0, f.front); return new THREE.Vector3(x, 30, z); };
export const wide = {
  // lays the enemy out over the land: the places that belong to this mission, and others by chance, far from each other
  wideIn() {
    const s = this.step_, n = this.small ? s.few || 5 : s.n, e = Math.min(3, this.extra), L = [], far = (id) => L.every((q) => Math.hypot(FIELDS[id].o[0] - FIELDS[q.at].o[0], FIELDS[id].o[1] - FIELDS[q.at].o[1]) > GAP), add = (id) => { if (L.length < n && far(id)) L.push({ at: id }); };
    for (const id of mix(s.must || [])) add(id); for (const id of mix(s.spots)) add(id);
    for (const q of L) { const main = remix({ ...(s.must?.includes(q.at) && s.heart || THEME()) }), g = [{ o: main, f: 'scatter', m: 1 }]; let k = sum(main); const all = 11 + e * 2 + (s.must?.includes(q.at) ? 3 : 0); if (FIELDS[q.at].sea && Math.random() < .7) { main.boat = 2; k += 2; } while (k < all) { const o = { ...(s.theme && Math.random() < .5 ? s.theme[Math.floor(Math.random() * s.theme.length)] : THEME()) }; g.push({ o, f: FORM() }); k += sum(o); } q.g = g; q.air = Math.random() < .6 ? 2 : 1; }
    // somebody big waits over some of them, and one of the giants over one of the last
    const big = mix(L.filter((q) => !s.must || s.must.includes(q.at)).length > 2 && s.must ? L.filter((q) => s.must.includes(q.at)) : L).slice(0, this.small ? 2 : 4); for (const q of big) q.k = GUEST(); if (s.giant && !this.small) { const q = L.find((q) => !q.k) || L[0]; q.k = BIG(); }
    this.W = { L, on: -1, air: this.small ? 1 : 3, t: 0, few: 0, q: [], quiet: 0 }; this.wideMap(); this.wideStep(0, true); },
  // the list for the screen
  wideMap() { const W = this.W; if (!W) { this.c.sites = null; return; } this.c.sites = W.L.map((q, i) => ({ p: at_(q), name: FIELDS[q.at].name.toUpperCase().replace(/^THE /, ''), on: i === W.on, done: !!q.done })); },
  wideLeft() { return this.W ? this.W.L.reduce((n, q) => n + (q.done ? 0 : 1), 0) : 0; },
  // one place wakes up: our people, theirs, and a pair of fighters
  wake(i) {
    const { c } = this, W = this.W, q = W.L[i], f = FIELDS[q.at]; W.on = i; W.few = 0; W.t = 0; focus(f.o[0], f.o[1], KEEP); c.ground.open(q.at, { friends: OURS[i % OURS.length] }); this.plan = { g: q.g.map((g) => ({ ...g, o: { ...g.o } })), max: 26, air: 0 }; this.jobs = []; while (this.plan.g.length) this.send(this.plan.g.shift(), false, true); for (let k = 0; k < 4; k++) this.feed_(); if (q.air > 0) { const up = c.targets.filter((t) => t.u && t.hp > 0).length, n = Math.min(q.air, 3 - up); q.air = 0; if (n > 0) c.bandits(n, { ahead: true }); } if (q.k) { W.q.push(q.k); q.k = null; }
    this.addT = 6; this.airT = 14; this.newsT = 0; this.wideMap(); if (!c.cur) c.pickTarget(); this.show('ENEMY AT ' + f.name.toUpperCase()); this.r.say('wide_go'); },
  // what is left of it is written down, and nobody has to be drawn or moved any more
  sleep() { const { c } = this, W = this.W, q = W.L[W.on], G = c.ground, o = {}; if (!q) return; for (const J of this.jobs) o[J.k] = (o[J.k] || 0) + 1; for (const t of [...G.foes]) { if (t.hp > 0) o[t.kind] = (o[t.kind] || 0) + 1; const i = c.targets.indexOf(t); if (i >= 0) c.targets.splice(i, 1); if (c.cur === t) c.cur = null; } G.foes.length = 0; for (const F of G.areas) F.left = 0; this.jobs = []; this.plan = null; q.g = [{ o, f: 'scatter', m: 1 }]; if (!sum(o)) q.done = 1; W.on = -1; this.wideMap(); },
  wideStep(dt, first) {
    const { c, r } = this, W = this.W, { fl } = c, S = c.sky; if (!W) return; W.t += dt; W.quiet = c.alive.length ? 0 : W.quiet + dt; if (this.plan) this.feed(dt);
    if (W.q.length && !S.busy && (W.on < 0 || W.t > 9)) { const k = W.q.shift(); S.send(k); }
    // the place we are at: is it over? The last two or three do not have to be looked for
    if (W.on >= 0 && !first) { const q = W.L[W.on], G = c.alive.filter((t) => !t.u && !t.hv), near = this.wideD(W.on) < 4200; if (G.length !== W.had) { W.had = G.length; W.few = Math.max(0, W.few - 5); } if (G.length < 4 && near && !this.jobs.length) W.few += dt; if (G.length && W.few > 16 && !G.some((t) => t.run)) { for (const t of G) c.ground.flee(t); }
      if (!G.length && !this.jobs.length && W.t > 2) { q.done = 1; W.on = -1; this.plan = null; const n = this.wideLeft(), nm = FIELDS[q.at].name.toUpperCase(); c.score += 250; this.wideMap(); this.show(n ? `${nm}: CLEAR. ${n} ${n === 1 ? 'AREA' : 'AREAS'} LEFT` : `${nm}: CLEAR`); if (n) { r.drop('wide_', 'more_', 'gunship', 'foe_ground', 'last_one'); r.say(n === 1 ? 'wide_last' : n === Math.floor(W.L.length / 2) ? 'wide_half' : 'wide_clear', { force: true }); this.mark?.(); } } }
    if ((this.wideT = (this.wideT || 0) - dt) > 0 && !first) return; this.wideT = .5;
    let best = -1, bd = 1e9; W.L.forEach((q, i) => { if (q.done || i === W.on) return; const d = this.wideD(i); if (d < bd) { bd = d; best = i; } });
    if (W.on < 0) { if (best >= 0 && (bd < WAKE || first)) { this.wake(best); return; } focus(fl.p.x, fl.p.z, KEEP); } else if (best >= 0 && bd < WAKE - 900 && this.wideD(W.on) > ASLEEP) { this.sleep(); this.wake(best); return; }
    // on the way: now and then a pair of fighters
    if (W.on < 0 && best >= 0 && bd > WAKE + 1500 && W.air > 0 && W.quiet > 3) { W.air--; W.quiet = 0; c.bandits(2, { ahead: true }); r.say('bandits'); }
    if (best < 0 && W.on < 0 && !W.q.length) { W.end = (W.end || 0) + .5; if (W.end > 20) for (const t of c.alive) if (t.u && !t.stl && !t.leave) t.leave = 9; if (!c.alive.length && !S.any) this.clear(); } },
  wideD(i) { const f = FIELDS[this.W.L[i].at], p = this.c.fl.p; return Math.hypot(f.o[0] - p.x, f.o[1] - p.z); },
  wideSave() { const W = this.W; if (!W) return undefined; return { on: W.on, air: W.air, q: W.q, L: W.L.map((q) => ({ at: q.at, g: q.g, air: q.air, k: q.k || undefined, done: q.done || undefined })) }; },
  // from a file, so nothing in it is trusted
  wideLoad(x) {
    this.W = null; const s = this.step_; if (s?.k !== 'wide') { this.wideMap(); return; } if (this.state !== 'fight') { this.wideMap(); return; } const ok = (k) => typeof k === 'string' && this.guestOk(k), all = new Set([...(s.must || []), ...s.spots]);
    const L = (Array.isArray(x?.L) ? x.L.slice(0, 16) : []).filter((q) => q && all.has(q.at) && Array.isArray(q.g)).map((q) => ({ at: q.at, air: int(q.air, 0, 3), k: ok(q.k) ? q.k : null, done: q.done ? 1 : undefined, g: q.g.slice(0, 6).filter((g) => g && g.o && typeof g.o === 'object').map((g) => ({ o: Object.fromEntries(Object.entries(g.o).filter(([k]) => KINDS.includes(k)).map(([k, n]) => [k, int(n, 0, 14)])), f: typeof g.f === 'string' ? g.f : 'scatter', m: g.m ? 1 : undefined })) }));
    if (!L.length) { this.wideIn(); return; } const on = Number.isInteger(x.on) && L[x.on] && !L[x.on].done ? x.on : -1; this.W = { L, on, air: int(x.air, 0, 3), t: 5, few: 0, quiet: 0, q: (Array.isArray(x.q) ? x.q : []).filter(ok).slice(0, 4) }; const p = on >= 0 ? FIELDS[L[on].at].o : [this.c.fl.p.x, this.c.fl.p.z]; focus(p[0], p[1], KEEP); this.wideMap(); },
};
