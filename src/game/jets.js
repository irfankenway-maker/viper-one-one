// The aircraft you can fly. Each has a hangar, a war, weapons, paint and a proficiency of its own: what you earn in one jet stays with that jet.
// To add another one: a line in JETS, a model with the same names for its moving parts (models/jet.js), two paints in models/paint.js, and node scripts/swatches.mjs for the small pictures in the paint shop.
import { readHangar, readWar } from './war.js'; import { ARMS } from './arms.js'; import { HELIS } from '../data/helis.js';
const int = (v) => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
// mod: how it differs from the first jet, on the same list of numbers the hangar uses (war.js, PLAIN). Whatever is better in one place is worse in another
export const JETS = [
  { id: 'f16', n: 'F-16C Viper', short: 'F-16C', one: 'One engine, light and quick', say: 'The fast one. It speeds up hard, holds a tight turn at high speed, and its missiles are ready again quickly.', plus: ['Fastest', 'Tightest turns at speed', 'Quick missiles'], minus: ['Fewer bombs', 'Lighter skin'], mod() {},
    perks: { 5: ['Light on the stick', 'Turns 3% tighter', (u) => { u.turn *= 1.03; }], 10: ['Quick rails', 'Missiles are ready 6% sooner', (u) => { u.rail *= .94; }], 20: ['Gunfighter', 'Cannon damage +8%', (u) => { u.gun *= 1.08; }] }, paints: { 8: 'dusk', 25: 'tiger' } },
  { id: 'f18', n: 'F/A-18E Super Hornet', short: 'F/A-18E', one: 'Two engines, built for heavy loads', say: 'The strong one. Its big deck crew reloads special weapons sooner, it can take a few more hits, and still turns when it is slow. It is not as fast.', plus: ['Special weapons reload 10% sooner', 'Turns well when slow', 'Tougher'], minus: ['8% slower', 'Wider turns at speed', 'Slower missiles'],
    mod(u) { u.speed *= .92; u.turn *= .95; u.slow = .20; u.fill *= .90; u.tough *= 1.06; u.rail *= 1.10; },
    perks: { 5: ['Deck crew', 'Special weapons reload 6% sooner', (u) => { u.fill *= .94; }], 10: ['Carrier steel', 'Can take 4% more damage', (u) => { u.tough *= 1.04; }], 20: ['Nose on target', 'Locks on 10% faster', (u) => { u.lock *= 1.10; }] }, paints: { 8: 'deep', 25: 'dawn' } },
  { id: 'f35', n: 'F-35A Lightning II', short: 'F-35A', one: 'One engine, hard to see', say: 'The quiet one. Enemy missiles have trouble holding on to it, and it finds its own targets sooner and further out. It hides its weapons inside, so they take longer to reload.', plus: ['Enemy missiles turn worse', 'Locks on faster and further'], minus: ['Special weapons reload 12% later', '5% slower', 'Weaker cannon'],
    mod(u) { u.cold *= .88; u.lock *= 1.15; u.reach *= 1.12; u.speed *= .95; u.turn *= .97; u.gun *= .88; u.fill *= 1.12; },
    perks: { 5: ['Data link', 'Locks on 6% faster', (u) => { u.lock *= 1.06; }], 10: ['Cool skin', 'Enemy missiles turn 3% worse', (u) => { u.cold *= .97; }], 20: ['Clean release', 'Special weapon damage +6%', (u) => { u.spc *= 1.06; }] }, paints: { 8: 'ghost', 25: 'volt' } },
  { id: 'su37', n: 'Su-37 Terminator', short: 'Su-37', std: 'Yellow wingtips', one: 'Two engines whose nozzles swing', say: 'The dancer. Small front wings and swinging nozzles throw it around where others stall, and it reloads special weapons a little sooner. It is a big target and easy to see.', plus: ['Tightest turns when slow', 'Special weapons reload 6% sooner'], minus: ['Enemy missiles turn better', 'Lighter skin', '4% slower'],
    mod(u) { u.turn *= .97; u.slow = .34; u.fill *= .94; u.speed *= .96; u.cold *= 1.08; u.tough *= .94; },
    perks: { 5: ['Heat seeker', 'Locks on 6% faster', (u) => { u.lock *= 1.06; }], 10: ['Loose nozzles', 'Turns 3% tighter', (u) => { u.turn *= 1.03; }], 20: ['Long reach', 'Locks on 8% further out', (u) => { u.reach *= 1.08; }] }, paints: { 8: 'lagoon', 25: 'ember' } },
  { id: 'f14', n: 'F-14A Tomcat', short: 'F-14A', std: 'Sunset fins', one: 'Two engines, wings that sweep', say: 'The movie star. Its wings fold back as it speeds up, and the back seat picks out targets from very far away.', plus: ['Locks 22% further', 'Locks 10% faster', 'Turns well when slow'], minus: ['Widest turns at speed', 'Slower reload', 'Easier to hit'],
    mod(u) { u.reach *= 1.22; u.lock *= 1.10; u.slow = .24; u.turn *= .93; u.rail *= 1.10; u.cold *= 1.06; },
    perks: { 5: ['Back seat eyes', 'Locks on 6% faster', (u) => { u.lock *= 1.06; }], 10: ['Wings back', '3% faster', (u) => { u.speed *= 1.03; }], 20: ['Long arm', 'Special weapon damage +6%', (u) => { u.spc *= 1.06; }] }, paints: { 8: 'vice', 25: 'chrome' } },
];
// paints that every jet earns on its way up, on top of its own two
const LADDER = { 2: 'jungle', 3: 'check', 4: 'polar', 5: 'miami', 6: 'pirate', 7: 'mirage', 9: 'glass', 10: 'sunset', 11: 'wolf', 12: 'reef', 13: 'pine', 14: 'show', 15: 'dune', 16: 'wave', 17: 'cobalt', 18: 'flame', 19: 'fjord', 20: 'laser', 21: 'gull', 22: 'viper', 23: 'canal', 28: 'eagle' };
for (const j of JETS) j.paints = { ...LADDER, ...j.paints };
// what the helicopters earn on their way up: the plain ones, without drawings
for (const id in HELIS) HELIS[id].paints = { 2: 'jungle', 4: 'polar', 6: 'reef', 8: 'mirage', 9: 'glass', 11: 'pine', 13: 'dune', 15: 'cobalt', 17: 'fjord', 19: 'harbour' };
// ---- prestige: from a certain level on an aircraft may start over. Level and upgrades go back to the beginning; funds, weapons, paints and records stay, and so does what a rank brings. No last rank
export const STAR = { 1: 'star1', 2: 'star2', 3: 'star3', 5: 'star5', 7: 'star7', 10: 'star10', 15: 'star15' };
export const starAt = (star) => Math.min(30, 20 + star);   // the level it takes to go one rank further
export const starPay = (s) => 1 + .05 * s, starHit = (s) => 1 + .04 * Math.log(1 + s);   // funds and points; damage and toughness, which grow less and less
export function reborn(me) { const l = rate(me.xp).l; if (l < starAt(me.star)) return false; me.best = Math.max(me.best, l); me.star++; me.xp = 0; for (const k in me.hangar.lv) me.hangar.lv[k] = 0; return true; }
export const JET = Object.fromEntries(JETS.map((j) => [j.id, j])), ready = () => JETS.filter((j) => !j.soon);
// a jet or a helicopter
export const craftOf = (id) => JET[id] || HELIS[id];
// ---- proficiency. No last level; each one takes nine percent more than the one before
export const need = (l) => Math.round(800 * Math.pow(1.09, l - 1) / 50) * 50;
export function rate(xp) { let l = 1, x = int(xp); while (x >= need(l) && l < 9999) { x -= need(l); l++; } return { l, x, of: need(l), k: x / need(l), name: title(l) }; }
const NAMES = [[50, 'Legend'], [30, 'Master'], [20, 'Expert'], [10, 'Skilled'], [5, 'Qualified'], [1, 'Rookie']], title = (l) => NAMES.find((q) => l >= q[0])[1];
// what a level brings: funds always, sometimes more. paint: id, perk: [name, what it does]
export function gift(id, l) { const j = craftOf(id), p = j.perks[l]; return { funds: l % 10 === 0 ? 300 * l : 150 + 50 * l, perk: p ? { n: p[0], t: p[1] } : l === 30 ? { n: 'Head start', t: 'Every war begins with an upgrade of your choice' } : null, paint: j.paints?.[l] }; }
// the next few levels that bring more than funds
export function ahead(id, l, n = 3, best = 0) { const out = []; for (let i = l + 1; i < l + 60 && out.length < n; i++) { const g = gift(id, i); if (i <= best) g.paint = undefined; /* a paint from before the last prestige is still there */ if (g.perk || g.paint || (l >= 30 && i % 10 === 0)) out.push([i, g]); } return out; }
export function tune(u, id, l, star = 0) { const j = craftOf(id); if (!j) return u; if (star) { const k = starHit(star); for (const n of ['gun', 'msl', 'spc', 'rkt', 'tough']) if (Number.isFinite(u[n])) u[n] *= k; u.pay *= starPay(star); } j.mod?.(u); for (const k in j.perks) if (l >= +k) j.perks[k][2](u); return u; }
// ---- on disk: one drawer for every jet. total: points flown before there was a hangar; they belong to the F-16
export function readFleet(o, total, paints) { o = o && typeof o === 'object' && !Array.isArray(o) ? o : {}; const f = { v: 1, cur: ready().some((j) => j.id === o.cur) ? o.cur : 'f16', at: {} }, W = ARMS.filter((a) => a.cost).map((a) => a.id); for (const j of JETS) { const q = o.at?.[j.id], first = j.id === 'f16' && !q; f.at[j.id] = { hangar: readHangar(q?.hangar ?? (first ? null : {}), first ? total : 0, W, paints), war: readWar(q?.war), top: int(q?.top), xp: int(q?.xp ?? (first ? Math.min(30000, total / 10) : 0)), kills: int(q?.kills), wins: int(q?.wins), star: int(q?.star), best: int(q?.best), mine: typeof q?.mine === 'string' ? q.mine : typeof q?.hangar?.paint === 'string' ? q.hangar.paint : '' /* the paint it wore when paints began to be earned (0.10.1) stays with it */ }; } for (const id in HELIS) { const q = o.at?.[id]; f.at[id] = { hangar: readHangar(q?.hangar ?? {}, 0, [], paints, true), war: readWar(q?.war && { ...q.war, heli: true }), top: int(q?.top), xp: int(q?.xp), kills: int(q?.kills), wins: int(q?.wins), star: int(q?.star), best: int(q?.best), mine: '' }; } return f; }
