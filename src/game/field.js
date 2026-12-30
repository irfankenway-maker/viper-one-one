// The big fight on the ground: everything the enemy has stands on the map at once, in groups that are put together, placed and lined up by chance, never the same twice.
// When some fall, others come in far away from the player, until a fixed number is used up. The last two or three give up and drive off.
import { land, free, spot, lane } from './places.js'; import { NS, EW, near, inCity, tallness, zoneAt, hub } from '../world/layout.js'; 
// how far one group stands from the next, and how close its own members stand: close enough that one bomb (75 m) reaches several, wide enough that each has a box of its own
export const GAP = 130, CLOSE = 44, D = 54;
const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, sum = (o) => Object.values(o).reduce((s, n) => s + n, 0);
// a deck of cards: nothing comes again before everything was there once
const deck = (all) => { let L = [], was; return () => { if (!L.length) { L = mix(all); if (L.length > 1 && L[L.length - 1] === was) L.unshift(L.pop()); } return was = L.pop(); }; };
const THEME = deck([{ tank: 4, apc: 1 }, { aa: 2, tech: 3 }, { tech: 6 }, { fuel: 3, ammo: 1, tech: 2 }, { ammo: 2, apc: 2, tech: 2 }, { tank: 3, apc: 3 }, { radar: 1, sam: 1, aa: 1, tech: 2 }, { apc: 4, aa: 1 }, { tank: 2, apc: 1, tech: 3 }, { fuel: 2, tank: 3 }, { apc: 5 }, { tech: 3, aa: 1, ammo: 2 }]);
const FORM = deck(['column', 'line', 'ring', 'pairs', 'arc', 'scatter', 'wedge', 'scatter']);
// one of them in most fights: something nobody told you about
const ODD = deck([{ o: { fuel: 4, apc: 2 }, f: 'convoy', say: 'FUEL CONVOY ON THE MOVE' }, { o: { heli: 2, tech: 3 }, f: 'pairs', say: 'PAIR OF GUNSHIPS ON THE MAP' }, { o: { sam: 1, tech: 3 }, f: 'scatter', own: 1, say: 'HIDDEN LAUNCHER ON THE MAP' }, { o: { ammo: 4, aa: 1 }, f: 'ring', say: 'AMMUNITION DUMP ON THE MAP' }]);
// never more of a kind at a time than this: what is drawn is set aside beforehand, and too many guns or launchers would not be fair
const LIM = { tank: 13, apc: 13, tech: 14, aa: 5, sam: 3, radar: 2, heli: 4, fuel: 7, ammo: 7, inf: 3, boat: 6 }, SWAP = ['tank', 'apc', 'tech', 'apc', 'tech', 'tank', 'aa'], FORMS = ['column', 'line', 'ring', 'pairs', 'arc', 'scatter', 'wedge', 'convoy'];
// who drops in from above (heavies.js). The raid comes twice as often as the others: that is the one to stop for our people
const GUESTS = ['raid', 'gnat', 'seer', 'dog', 'wisp'], BIGS = ['sovereign', 'moonliner'], GUEST = deck(['raid', 'gnat', 'seer', 'raid', 'dog', 'wisp']), BIG = deck(BIGS);
// the same strength, other vehicles
const remix = (o) => { const q = {}, put = (k) => { q[k] = (q[k] || 0) + 1; }; for (const [k, n] of Object.entries(o)) for (let i = 0; i < n; i++) put(/tank|apc|tech|aa/.test(k) && Math.random() < .45 ? pick(SWAP) : k); return q; };
// where the members of a group stand: [right, ahead], about D metres from each other
function shape(form, n) {
  const s = Math.random() < .5 ? 1 : -1, a0 = rnd(0, 6.283); return Array.from({ length: n }, (_, i) => { const k = Math.ceil(i / 2), e = i % 2 ? 1 : -1; switch (form) { case 'column': case 'convoy': return [e * 3 * s, -i * D]; case 'line': return [(i - (n - 1) / 2) * D * s, 0]; case 'pairs': return [e * D / 2 * s, (i >> 1) * D * 1.15]; case 'wedge': return [e * k * D * .72 * s, k * D * .72]; case 'ring': { const R = n < 2 ? 0 : D / (2 * Math.sin(Math.PI / n)), a = a0 + i / n * 6.283; return [Math.cos(a) * R, Math.sin(a) * R]; } case 'arc': { const R = n < 2 ? 0 : D / (2 * Math.sin(Math.PI / 2 / (n - 1))), a = i / Math.max(1, n - 1) * Math.PI; return [Math.cos(a) * R * s, Math.sin(a) * R]; } default: { const a = rnd(0, 6.283), R = Math.sqrt(Math.random()) * (24 + n * 13); return [Math.cos(a) * R, Math.sin(a) * R]; } } }); }
// ---- methods of Ground
export const places = {
  // a free place near [u, v] of the frame F, on a street where there are houses, GAP metres from every other group and CLOSE metres from its own (knot). R: how far away it may be. Null: there is none
  place(F, u, v, R, r, knot) {
    const f = this.f, G = this.guard, [cx, cz] = land(F, u, v); for (let i = 0; i < 54; i++) { const d = i ? Math.sqrt(Math.random()) * R * Math.min(1, .2 + i / 30) : 0, a = rnd(0, 6.283); let X = cx + Math.cos(a) * d, Z = cz + Math.sin(a) * d, yaw = null; if (Math.max(Math.abs(X - hub.x), Math.abs(Z - hub.z)) > hub.r * .61) continue;
      if (inCity(X, Z) && !zoneAt(X, Z) && tallness(X, Z) > 0) { const l = near(NS, X), e = near(EW, Z), s = Math.random() < .5 ? 1 : -1; if (Math.abs(l.c - X) < Math.abs(e.c - Z)) { X = l.c + s * .45 * l.h; yaw = s > 0 ? 0 : Math.PI; } else { Z = e.c + s * .45 * e.h; yaw = s * Math.PI / 2; } if (tallness(X, Z) > 125) continue; }
      const x = X - f.o[0], z = Z - f.o[1], V = x * f.dir[0] + z * f.dir[1], U = Math.abs(x * f.dir[1] - z * f.dir[0]); if (F === f ? V < f.front - 40 : U < 260 && V > -160 && V < 90) continue; /* not among our own people */ if (G && Math.hypot(G.p.x - X, G.p.z - Z) < 150 || this.crowd(X, Z, knot) < GAP || !free(X, Z, r) || !lane(X - 9, Z, X + 9, Z, 2.4) && !lane(X, Z - 9, X, Z + 9, 2.4)) continue; return [X, Z, yaw]; } return null; },
  // one of the enemy at exactly this place. F: the frame of its group, none: the main field
  stand(kind, x, z, F, o = {}) {
    const f = this.f, G = F || f, c = this.c; let t; if (kind === 'heli') { const [u, v] = [(x - G.o[0]) * -G.dir[1] + (z - G.o[1]) * G.dir[0], (x - G.o[0]) * G.dir[0] + (z - G.o[1]) * G.dir[1]]; t = this.rec('heli', -1, x, z, { f: new this.c.fl.p.constructor(-G.dir[0], 0, -G.dir[1]), pu: u, pv: v, ph: rnd(0, 6), fd: F }); t.p.y = Math.max(60, t.y + rnd(50, 80)); }
    else { t = this.rec(kind, -1, x, z, { ...this.settle(G, x, z, {}), gx: x, gz: z, fd: F, yaw: Math.atan2(-G.dir[0], -G.dir[1]) + rnd(-.3, .3), ...o }); if (F) t.hold = !o.move; if (kind === 'sam') { t.s = 'rest'; t.st = rnd(3, 9); } }
    if (F) F.left++; else this.total++; this.foes.push(t); c.targets.push(t); return t; },
  // leaves the fight without being shot
  gone(t) { const i = this.foes.indexOf(t); if (i < 0) return; const { c } = this; this.foes.splice(i, 1); c.targets.splice(c.targets.indexOf(t), 1); if (t.fd) t.fd.left--; else this.kills++; if (c.cur === t) c.cur = null; if (t.type === 'ground') for (let k = 0; k < 5; k++) c.fx.puffs.add({ x: t.p.x + rnd(-3, 3), y: t.p.y + 1, z: t.p.z + rnd(-3, 3), vy: 2, s: 4, g: 7, life: 3.5, r: .5, gg: .49, b: .47, a: .6 }); },
  // the last ones turn around: vehicles drive off and are gone as soon as nobody looks, gunships fly away, and what cannot move is left to our own people
  flee(t) { if (t.run) return; if (t.kind === 'heli' || !/sam|radar/.test(t.kind) && t.gx !== undefined) { t.run = 11; t.burst = 0; } else this.c.kill(t, 'friend'); },
  fleeing(t, dt) {
    const { c } = this, fl = c.fl; t.run = Math.max(.01, t.run - dt); const dx = t.p.x - fl.p.x, dz = t.p.z - fl.p.z, d = Math.hypot(dx, dz) || 1, out = (dx * fl.f.x + dz * fl.f.z) / d < .3; if (t.run < 7 && (out || d > 2200) || t.run <= .011) { this.gone(t); return true; } if (t.kind === 'heli') { t.pv += dt * 70; t.shoot = 9; return false; }
    if ((t.mt -= dt) <= 0 || t.mt === undefined || Number.isNaN(t.mt)) { t.mt = 1; const far = [[1, 0], [-1, 0], [0, 1], [0, -1]].map((q) => [q[0] * dx / d + q[1] * dz / d + rnd(0, .3), q]).sort((a, b) => b[0] - a[0]); for (const [, q] of far) if (lane(t.p.x, t.p.z, t.p.x + q[0] * 34, t.p.z + q[1] * 34, 2.4)) { t.gx = t.p.x + q[0] * 40; t.gz = t.p.z + q[1] * 40; break; } } this.drive(t, dt, t.gx, t.gz); return false; },
};
// ---- methods of Mission
export const battle = {
  // what the enemy brings to this fight: { g: [groups still to come], air: fighters still to come, max: how many vehicles at a time }
  plan_() {
    const s = this.step_, e = this.extra, sky = !!s.sky, max = sky ? 20 : 34, all = max + (sky ? 2 : this.cut ? 2 : 4) + e * 3, main = remix(s.foes[0][1]), L = []; if (e > 1) main.tank = (main.tank || 0) + 1; let n = sum(main); while (n < 8) { const k = pick(SWAP); main[k] = (main[k] || 0) + 1; n++; }
    const add = (o, f, q) => { L.push({ o, f, ...q }); n += sum(o); }; for (const [, w] of s.foes.slice(1)) { const o = remix(w); while (sum(o) < 5) { const k = pick(SWAP); o[k] = (o[k] || 0) + 1; } add(o, FORM()); } const odd = Math.random() < .75 ? ODD() : null; if (odd) add({ ...odd.o }, odd.f, { say: odd.say, own: odd.own }); while (n < all) add({ ...THEME() }, FORM());
    const jets = this.jets_().reduce((q, [, k]) => q + k, 0); this.plan = { g: [{ o: main, f: 'scatter', m: 1 }, ...mix(L)], max, air: Math.max(sky ? 2 : 1, jets - 1) + (e > 1 ? 1 : 0) }; },
  // everybody takes their places. The main group is there at once, the others within half a second, one in every picture, so that nothing jerks
  muster() { const P = this.plan; let n = 0, i = 0; while (P.g.length && (!n || n + sum(P.g[0].o) <= P.max + 1)) n += this.send(P.g.shift(), false, i++ < 4); for (let i = 0; i < 6; i++) this.feed_(); this.c.bandits((this.step_.sky ? 6 : 5) - (this.gst ? 2 : 0), { ahead: true }); this.addT = 6; this.airT = 14; this.newsT = 0; this.few = 0; this.odd = this.jobs.odd ? 7 : 0; },
  // a group on its way: finds it a place and lines it up. far: well away from the player. ahead: where the player is looking, so that a fight opens with a view of most of them
  send(q, far, ahead) {
    const G = this.c.ground, n = sum(q.o), f = G.f; let F = null; if (!q.m) { F = G.area({ far, ahead, smoke: G.areas.filter((A) => A.col && A.left > 0).length < 2 }); if (!F) q = { ...q, m: 1 }; else if (q.f === 'convoy') F.run = 520; }
    const units = mix(Object.entries(q.o).flatMap(([k, m]) => Array(m).fill(k))), step = q.m ? 4 : n; /* on the main field they stand in knots of three or four */ for (let i = 0; i < n; i += step) { const L = units.slice(i, i + step), S = shape(q.m ? FORM() : q.f, L.length), K = { id: this.knots = (this.knots || 0) + 1, c: null }; L.forEach((k, j) => this.jobs.push({ k, F, K, own: q.own, move: q.f === 'column' || q.f === 'convoy', far, at: S[j] })); } if (F) F.left = 0; if (q.say) this.jobs.odd = q.say; return n; },
  // one of them takes the field
  feed_() {
    const J = this.jobs.shift(); if (!J) return; const G = this.c.ground, f = G.f; let { k, F } = J; const had = (q) => G.foes.reduce((s, t) => s + (t.kind === q ? 1 : 0), 0); if (had(k) >= (LIM[k] || 9)) { k = ['tech', 'apc', 'tank'].find((q) => had(q) < LIM[q]); if (!k) return; }
    if (k === 'inf' || k === 'boat') { G.foe(k, { late: !!J.far }); return; } const r = k === 'sam' || k === 'radar' ? 6 : 3.4; let p; if (k === 'heli') { const [u, v] = F ? J.at : [rnd(-260, 260), f.front * .66 + rnd(-40, 160)]; p = land(F || f, u, v); } else { /* the first of a knot finds the place, the others stand around it */ const K = J.K, Q = F || f, [u, v] = K.c || (F ? J.at : [rnd(-230, 230), f.front + rnd(-20, 330)]); if (K.c) p = G.place(Q, u + J.at[0] - K.at[0], v + J.at[1] - K.at[1], 55, r, K.id) || G.place(Q, u, v, 130, r, K.id); p ||= G.place(Q, u, v, 170, r, K.id) || G.place(Q, 0, F ? 0 : f.front + 160, 460, r, K.id); if (p && !K.c) { const x = p[0] - Q.o[0], z = p[1] - Q.o[1]; K.c = [x * -Q.dir[1] + z * Q.dir[0], x * Q.dir[0] + z * Q.dir[1]]; K.at = J.at; } } if (!p) return;
    const o = p[2] === null || p[2] === undefined || J.move ? {} : { yaw: p[2] + rnd(-.12, .12) }; if (J.move) o.move = true; if (J.own) o.own = true; if (J.K) o.knot = J.K.id; G.stand(k, p[0], p[1], F, o); },
  // in every step of the fight: those on their way arrive, and gaps are filled from far away
  feed(dt) {
    const P = this.plan, { c, r } = this; this.addT -= dt; this.airT -= dt; this.newsT -= dt; this.feed_(); if (this.jobs.odd && !this.jobs.length && (this.odd -= dt) <= 0) { this.show(this.jobs.odd); this.jobs.odd = null; } if (!P) return; let gnd = this.jobs.length, fly = 0; for (const t of c.targets) if (t.hp > 0) { if (t.u) fly++; else if (!t.hv) gnd++; }
    if (P.g.length && gnd <= P.max - 5 && this.addT <= 0) { const q = P.g.shift(); this.send(q, true); this.addT = 6; if (q.say) this.odd = 2; if (this.newsT <= 0) { this.newsT = 14; r.say(q.o.heli ? 'gunship' : q.o.sam ? 'sam_new' : 'more_ground'); } }
    if (P.air > 0 && fly <= 2 && this.airT <= 0) { const n = Math.min(P.air, 2 + (Math.random() < .4 ? 1 : 0)); P.air -= n; this.airT = 14; c.bandits(n, { far: true }); if (this.newsT <= 0) { this.newsT = 14; r.say('bandits'); } } },
  more() { return this.jobs.length + (this.plan ? this.plan.g.length + this.plan.air : 0) + (this.gst ? 1 : 0); },
  // is it over? Nobody has to look for the last truck, and nobody has to chase the last fighter home
  ending_(dt) {
    const { c } = this, P = this.plan, s = this.step_, L = c.alive, G = L.filter((t) => !t.u && !t.hv), A = L.filter((t) => t.u), end = (this.cut ? 90 : 110) - (s.sky ? 10 : 0) + this.extra * 6 + (s.wait || 0); if (s.k === 'last') return;
    if (this.t > end && !this.tired) { this.tired = true; P.g = []; P.air = 0; for (const t of G) t.hp = Math.min(t.hp, t.max * .5); for (const t of A) if (t.idle) t.leave = 9; }
    if (this.t > end + 12 && G.length) { this.t -= 3; const t = G.reduce((a, b) => a.p.distanceToSquared(c.fl.p) > b.p.distanceToSquared(c.fl.p) ? a : b); if (!t.run) c.kill(t, 'friend'); }
    this.guests(dt, G.length); if (P.g.length || this.jobs.length) { this.few = 0; return; } if (G.length !== this.had_) { this.had_ = G.length; this.few = Math.max(0, (this.few || 0) - 5); } if (G.length > 4) return; this.few += dt;
    if (G.length && this.few > 14 && !G.some((t) => t.run)) { this.show('THE LAST OF THEM ARE FALLING BACK'); for (const t of G) c.ground.flee(t); }
    if (!G.length && A.length) { if (this.few > 9 && !s.sky) { P.air = 0; for (const t of A) if (t.idle && !t.leave) t.leave = 9; } if (this.few > (s.sky ? 60 : 32)) { P.air = 0; for (const t of A) if (!t.leave) t.leave = 9; } } },
  // ---- somebody big comes to most fights: bombers, a gunship, a radar plane, jets no radar sees, a swarm, or a giant. Every kind turns up before one comes again.
  // They take the place of a few vehicles and fighters, so that there is not more to draw than before
  guestOk(k) { return GUESTS.includes(k) || BIGS.includes(k); },
  guest_() {
    const s = this.step_, P = this.plan; if (this.sortie.heli || this.sortie.base) return; const big = s.k !== 'last' && !s.sky && this.i > 0 && !this.giants && Math.random() < (this.cut ? .4 : .5); let k; if (big) { k = BIG(); this.giants++; } else { k = GUEST(); if (this.i === 0 && this.round < 2 && !this.gN && k === 'wisp') k = GUEST(); }
    this.gN++; this.gst = { k, at: rnd(9, 16) }; P.max -= 4; P.air = Math.max(0, P.air - (big ? 2 : 1)); let n = P.g.reduce((q, g) => q + sum(g.o), 0); while (P.g.length > 3 && n > P.max + 5) n -= sum(P.g.pop().o); },
  // when they come, and when they have had enough. gnd: how much is left on the ground
  guests(dt, gnd) {
    const { c } = this, S = c.sky; if (this.gst) { if (this.t > this.gst.at || this.t > 5 && gnd < 4) { const { k } = this.gst; this.gst = null; S.send(k); } return; } if (!S.busy || gnd || this.more()) { this.hvT = 0; return; }
    const big = S.big.on; if (!c.alive.some((t) => t.u && !t.leave && !t.idle)) this.hvT += dt; if (this.hvT > (big ? 70 : 45) && !this.tame) { this.tame = 1; S.tire(); } if (this.hvT > (big ? 130 : 80)) { this.hvT = 0; this.tame = 0; this.show('THEY ARE TURNING BACK'); S.recall(); } },
  // Free Play: one after the other, as often as the setting says
  visitors(dt, how = 'few') { const S = this.c.sky; if (how === 'none') return; if (S.busy || S.wispN) { this.fBig = Math.max(this.fBig ?? 0, how === 'many' ? 7 : 24); if (how !== 'many' || !(S.since > 40)) return; } if ((this.fBig = (this.fBig ?? 14) - dt) > 0) return; this.fBig = how === 'many' ? 10 : 34; S.send(Math.random() < .28 ? BIG() : GUEST()); },
  // what the radio and the screen say about them
  sky_(k, what) {
    const { r } = this; if (BIGS.includes(k)) return; const say = { in: { raid: 'ENEMY BOMBERS INBOUND', seer: 'RADAR PLANE ON THE MAP', dog: 'GUNSHIP OVER OUR PEOPLE', wisp: 'STEALTH JETS: NO LOCK FROM FAR AWAY', gnat: 'DRONE SWARM INBOUND' }, out: { raid: 'THE RAID IS BROKEN', seer: 'RADAR PLANE DOWN: THEIR AIM IS GONE', dog: 'GUNSHIP DOWN', wisp: 'NO MORE STEALTH JETS', gnat: 'SWARM DESTROYED' }, hit: { raid: 'BOMBS ON OUR PEOPLE', dog: 'THE GUNSHIP IS HITTING OUR PEOPLE' } }[what]?.[k];
    if (say) this.show(say); if (what === 'out') r.drop('sky_'); r.say('sky_' + k + '_' + what, { force: what !== 'hit' }); },
  // what has to be kept over a pause: those on their way are counted as one more group. x: from a file, so nothing in it is trusted
  planSave() { const P = this.plan; if (!P) return null; const o = {}; for (const J of this.jobs) o[J.k] = (o[J.k] || 0) + 1; return { g: [...(this.jobs.length ? [{ o, f: 'scatter' }] : []), ...P.g], air: P.air, max: P.max }; },
  planLoad(x) {
    this.jobs = []; this.addT = this.airT = 4; this.newsT = this.few = this.odd = 0; const s = this.step_; this.plan = null; if (this.state !== 'fight' || this.sortie.base || this.sortie.heli || this.kind !== 'ground' || !s.foes) return; const num = (v, a, b) => Number.isFinite(v) ? clamp(Math.floor(v), a, b) : a;
    if (x && Array.isArray(x.g)) this.plan = { g: x.g.slice(0, 12).filter((q) => q && q.o && typeof q.o === 'object').map((q) => ({ o: Object.fromEntries(Object.entries(q.o).filter(([k]) => LIM[k]).map(([k, n]) => [k, num(n, 0, 14)])), f: FORMS.includes(q.f) ? q.f : 'scatter', own: q.own ? 1 : undefined, say: typeof q.say === 'string' ? q.say.slice(0, 40) : undefined })).filter((q) => sum(q.o) > 0), air: num(x.air, 0, 6), max: num(x.max, 8, 34) };
    else this.plan = { g: s.foes.slice(this.w).map(([, o]) => ({ o: { ...o }, f: FORM() })), air: Math.max(0, this.jets_().length - this.jet), max: 34 }; },
  // Free Play: a few groups made up on the spot
  loose(n) { for (let i = 0; i < n; i++) this.send({ o: { ...THEME() }, f: FORM(), m: i ? 0 : 1 }); },
};
