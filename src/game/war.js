// The long game: the war (missions in a row until you are shot down), the cards won on the way, and the hangar, where the jet itself keeps getting better.
// Everything a card or a hangar level does ends up in one plain list of numbers, `power`, which combat.js and flight.js read as c.up and fl.up.
import { ARMS, LOADOUT, LEVELS, today } from './arms.js'; import { SORTIES } from './sorties.js'; import { HPARTS, HPART, HCARDS, HPLAIN, hpower, hroads, landOf } from './hwar.js';
const int = (v, d = 0, a = 0, b = 1e9) => Number.isFinite(v) ? Math.max(a, Math.min(b, Math.floor(v))) : d, pct = (k) => '+' + Math.round((k - 1) * 100) + '%', pct1 = (k) => '+' + ((k - 1) * 100).toFixed(1) + '%';

// ---- the hangar: six parts, each without a last level. `now` says what a level gives, in words the pilot can feel
export const PARTS = [
  { id: 'eng', n: 'Engine', cost: 700, say: 'Faster, quicker to speed up, and tighter in a turn.', g: 1.11, k: (l) => 1 + .045 * Math.log(1 + l), now: (l) => `${pct1(PART.eng.k(l))} turning, ${pct1(1 + (PART.eng.k(l) - 1) * .7)} speed` },
  { id: 'gun', n: 'Cannon', cost: 600, say: 'Every shell hits harder.', k: (l) => 1 + .05 * l, now: (l) => `${pct(PART.gun.k(l))} damage` },
  { id: 'msl', n: 'Missiles', cost: 700, say: 'Bigger warheads for the standard missiles, and the next pair is ready sooner.', k: (l) => 1 + .04 * l, now: (l) => `${pct(PART.msl.k(l))} damage` },
  { id: 'arm', n: 'Armour', cost: 700, say: 'The jet takes more before it falls, and repairs itself faster.', k: (l) => 1 + .04 * l, now: (l) => `${pct(PART.arm.k(l))} toughness` },
  { id: 'spc', n: 'Special weapons', cost: 800, say: 'More damage from everything special, and they reload sooner.', k: (l) => 1 + .04 * l, now: (l) => `${pct(PART.spc.k(l))} damage, ${pct1(Math.sqrt(PART.spc.k(l)))} reload` },
  { id: 'flr', n: 'Flares and radar', cost: 500, say: 'Flares are ready again sooner, and every weapon locks on faster.', g: 1.11, k: (l) => 1 + .085 * Math.log(1 + l), now: (l) => `${pct1(PART.flr.k(l))} faster` },
];
export const PART = { ...Object.fromEntries(PARTS.map((p) => [p.id, p])), ...HPART }, partsOf = (h) => h?.heli ? HPARTS : PARTS;
export const price = (id, l) => Math.round(PART[id].cost * 2 * Math.pow((PART[id].g || 1.17) + .02, l) / 50) * 50;

// ---- the cards of a war. r: 0 standard, 1 advanced, 2 prototype. max: how many times it can be taken (no max: as often as you like)
export const CARDS = [
  { id: 'gun', n: 'Heavy shells', r: 0, ic: 'gun', t: 'Cannon damage +15%', f: (u, n) => { u.gun *= 1 + .15 * n; } },
  { id: 'msl', n: 'Bigger warheads', r: 0, ic: 'msl', t: 'Missile damage +10%', f: (u, n) => { u.msl *= 1 + .10 * n; } },
  { id: 'rel', n: 'Fast hands', r: 0, ic: 'load', t: 'Missiles are ready again 12% sooner', max: 4, f: (u, n) => { u.rail *= Math.pow(.88, n); } },
  { id: 'arm', n: 'Armour plates', r: 0, ic: 'arm', t: 'You can take 10% more damage', f: (u, n) => { u.tough *= 1 + .10 * n; } },
  { id: 'spc', n: 'Special delivery', r: 0, ic: 'bomb', t: 'Special weapon damage +12%', f: (u, n) => { u.spc *= 1 + .12 * n; } },
  { id: 'bay', n: 'Ground crew', r: 0, ic: 'load', t: 'Special weapons reload 10% sooner', max: 4, f: (u, n) => { u.fill *= Math.pow(.90, n); } },
  { id: 'eng', n: 'Hot section', r: 0, ic: 'eng', t: 'Speed and turning +4%', max: 4, f: (u, n) => { u.speed *= 1 + .04 * n; u.turn *= 1 + .04 * n; } },
  { id: 'lock', n: 'Sharp radar', r: 0, ic: 'eye', t: 'Lock on 20% faster, from 8% further away', max: 3, f: (u, n) => { u.lock *= 1 + .20 * n; u.reach *= 1 + .08 * n; } },
  { id: 'flr', n: 'Extra flares', r: 0, ic: 'flare', t: 'Flares are ready 12% sooner', max: 3, f: (u, n) => { u.flare *= Math.pow(.88, n); } },
  { id: 'heal', n: 'Field repairs', r: 1, ic: 'plus', t: 'Every kill repairs 2% of the jet', max: 2, f: (u, n) => { u.heal += 2 * n; } },
  { id: 'wide', n: 'Wide blast', r: 1, ic: 'bomb', t: 'Blasts reach 15% further around the hit', max: 3, f: (u, n) => { u.wide *= 1 + .15 * n; } },
  { id: 'fire', n: 'Explosive shells', r: 1, ic: 'gun', t: 'One cannon shell in five bursts and scratches whatever is close by', max: 2, f: (u, n) => { u.burst += n; } },
  { id: 'chain', n: 'Chain reaction', r: 1, ic: 'boom', t: 'Whatever you destroy blows up and wounds what stands right beside it', max: 2, f: (u, n) => { u.chain += n; } },
  { id: 'cool', n: 'Cold exhaust', r: 1, ic: 'flare', t: 'Enemy missiles turn 8% worse', max: 3, f: (u, n) => { u.cold *= Math.pow(.92, n); } },
  { id: 'hot', n: 'On fire', r: 1, ic: 'star', t: 'During a streak of 6 or more, all damage +20%. One hit on you ends it', max: 2, f: (u, n) => { u.streak += .2 * n; } },
  { id: 'pay', n: 'War bonds', r: 1, ic: 'coin', t: 'You earn 15% more funds for the rest of this war', max: 3, f: (u, n) => { u.pay *= 1 + .15 * n; } },
  { id: 'twin', n: 'Twin launch', r: 2, ic: 'msl', t: 'Every fourth missile brings a second, lighter one with it', max: 1, f: (u) => { u.twin = 4; } },
  { id: 'cbu', n: 'Cluster warheads', r: 2, ic: 'boom', t: 'Your missiles scatter five small charges where they hit', max: 1, f: (u) => { u.bits = true; } },
  { id: 'last', n: 'Not today', r: 2, ic: 'heart', t: 'Once in every mission, the hit that would bring you down leaves you at 30% instead', max: 1, f: (u) => { u.spare = 1; } },
  { id: 'thun', n: 'Friends in high places', r: 2, ic: 'jet', t: 'Every 15 kills, a friendly strike hits two ground targets close to you', max: 1, f: (u) => { u.call = 15; } },
  { id: 'ghost', n: 'Ghost', r: 2, ic: 'eye', t: 'For 1.5 seconds after your flares, nothing can hurt you', max: 1, f: (u) => { u.ghost = 1.5; } },
];
export const CARD = Object.fromEntries([...CARDS, ...HCARDS].map((c) => [c.id, c])), RARE = ['Standard', 'Advanced', 'Prototype'];

const PLAIN = { gun: 1, msl: 1, rail: 1, tough: 1, spc: 1, fill: 1, speed: 1, turn: 1, lock: 1, reach: 1, flare: 1, heal: 0, wide: 1, burst: 0, chain: 0, cold: 1, streak: 0, pay: 1, twin: 0, bits: false, spare: 0, call: 0, ghost: 0, repair: 1, slow: 0, ...HPLAIN };
export function power(hangar, war, tune) {
  const u = { ...PLAIN }, k = (id) => PART[id].k(hangar?.lv?.[id] || 0); if (hangar?.heli) hpower(u, hangar.lv); else { u.speed = 1 + (k('eng') - 1) * .7; u.turn = k('eng'); u.gun = k('gun'); u.msl = k('msl'); u.rail = 1 / Math.sqrt(k('msl')); u.tough = u.repair = k('arm'); u.spc = k('spc'); u.fill = 1 / Math.sqrt(k('spc')); /* half as much as the damage: no level may bring back the days of one weapon only */ u.flare = 1 / k('flr'); u.lock = k('flr'); }
  tune?.(u); if (war) for (const id in war.cards) CARD[id]?.f(u, war.cards[id]); return u; }

// ---- the enemy grows with every mission of a war, and never stops growing
export function foe(diff, n) { const L = LEVELS[diff] || LEVELS.normal, m = Math.max(0, n - 1); return m ? { ...L, hp: L.hp * (1 + .075 * m), dmg: L.dmg * (1 + .075 * m), wait: L.wait / (1 + Math.min(1.2, .05 * m)), turn: L.turn * (1 + Math.min(.35, .018 * m)), seek: L.seek + Math.min(.22, .013 * m), see: L.see + Math.min(.16, .009 * m) } : L; }

// ---- which missions the war offers. Two to choose from; the harder or longer one pays for it
export const PERKS = { funds: { t: '+60% funds', funds: 1.6 }, rare: { t: 'Better upgrades', rare: true }, two: { t: 'Two upgrades', two: true }, plain: { t: '' } };
const CITY = SORTIES.filter((s) => !s.roll && !s.boss && !s.free && !s.heli).map((s) => s.id), RAID = SORTIES.filter((s) => s.roll).map((s) => s.id), pick = (L) => L[Math.floor(Math.random() * L.length)];
export const BOSSES = SORTIES.filter((s) => s.boss).map((s) => s.id);
// a giant waits after every three to five missions. next: the mission it comes in
export function untilBoss(w) { const gap = () => 3 + Math.floor(Math.random() * 3); if (!(w.next > 0)) w.next = w.n < 3 ? gap() : w.n + 1 + Math.floor(Math.random() * 3); while (w.next < w.n) w.next = w.next + gap(); return w.next - w.n; }
const bossy = (r) => !!r && (BOSSES.includes(r.id) || r.id === 'h_patrol' && r.seed % 2 === 1);
export function roads(w) {
  if (w.heli) return hroads(w, untilBoss(w) === 0);
  const n = w.n, seen = w.seen || [], fresh = CITY.filter((id) => !seen.slice(-3).includes(id)), out = []; if (BOSSES.length && untilBoss(w) === 0) { let L = BOSSES.filter((b) => !(w.met || []).includes(b)); /* everyone once before anyone twice */ if (!L.length) { w.met = [w.boss].filter(Boolean); L = BOSSES.filter((b) => b !== w.boss); } w.boss = pick(L.length ? L : BOSSES); w.met = [...(w.met || []), w.boss]; return [{ id: w.boss, perk: 'two' }]; }
  out.push({ id: pick(fresh), perk: 'plain' }); if (n === 1) return out; const raid = n % 2 === 0 && RAID.length; out.push(raid ? { id: pick(RAID), perk: n % 4 ? 'rare' : 'two' } : { id: pick(fresh.filter((id) => id !== out[0].id)), perk: pick(['funds', 'rare']), hard: 2 }); return out; }

// three cards, all different. Better ones come more often the longer the war lasts
export function deal(w, rare) {
  const deck = w.heli ? HCARDS : CARDS, out = [], can = (c) => !(c.max && (w.cards[c.id] || 0) >= c.max) && !out.includes(c.id); for (let i = 0; i < 3; i++) { const x = Math.random() - (rare ? .25 : 0) - Math.min(.15, w.n * .012), r = (rare && i === 0) || x < .10 ? 2 : x < .40 ? 1 : 0; let L = deck.filter((c) => c.r === r && can(c)); if (!L.length) L = deck.filter(can); out.push(pick(L).id); } return out.sort((a, b) => CARD[a].r - CARD[b].r); }

// ---- what is kept on disk. Damaged or older data must still give a playable war
// head: a pilot who has mastered this jet starts with a card
export const newWar = (lo, head, heli) => { const w = { ...(heli ? { heli: true } : {}), v: 1, n: 1, cards: {}, seen: [], lo: [...(lo || LOADOUT)], score: 0, funds: 0, air: 0, ground: 0, time: 0, stage: 'road', picks: 0, offer: null, go: null }; w.roads = roads(w); if (head) { w.head = true; w.stage = 'card'; w.picks = 1; w.offer = deal(w); } return w; };
export function readWar(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null; const w = newWar(null, false, !!o.heli); w.n = int(o.n, 1, 1, 9999); for (const k in o.cards || {}) if (CARD[k] && k.startsWith('h_') === !!o.heli) w.cards[k] = int(o.cards[k], 1, 1, CARD[k].max || 999); if (Array.isArray(o.lo) && o.lo.length === 3) w.lo = today(o.lo); w.next = int(o.next, 0, 0, 99999) || undefined; if (w.next > w.n + 5) w.next = undefined; w.met = Array.isArray(o.met) ? o.met.filter((b) => BOSSES.includes(b)) : []; for (const k of ['score', 'funds', 'air', 'ground', 'time', 'picks']) w[k] = int(o[k]); if (Array.isArray(o.seen)) w.seen = o.seen.filter((x) => typeof x === 'string').slice(-6); if (typeof o.boss === 'string') w.boss = o.boss;
  const road = (r) => r && SORTIES.some((s) => s.id === r.id && !!s.heli === !!o.heli) && (!o.heli || Number.isFinite(r.seed)) && PERKS[r.perk] ? { id: r.id, perk: r.perk, hard: int(r.hard, 0, 0, 5), ...(Number.isFinite(r.seed) ? { seed: r.seed } : {}) } : null; w.roads = (Array.isArray(o.roads) ? o.roads.map(road).filter(Boolean) : []); w.go = road(o.go); w.offer = Array.isArray(o.offer) && o.offer.length && o.offer.every((id) => CARD[id] && id.startsWith('h_') === !!o.heli) ? o.offer.slice(0, 3) : null; if (o.head) w.head = true; w.stage = ['road', 'fly', 'card'].includes(o.stage) ? o.stage : 'road'; if (w.stage === 'card' && !w.offer) w.offer = deal(w); if (w.stage === 'fly' && !w.go) w.stage = 'road'; { const b = [w.go, ...w.roads].find(bossy); if (b && w.stage !== 'card' && w.next !== w.n) { w.next = w.n; w.boss = b.id; if (!o.heli && !w.met.includes(b.id)) w.met.push(b.id); } } /* a war from before the countdown, standing right before a giant */ if (!w.roads.length) w.roads = roads(w); return w; }
// a mission of the war is won: count it, and lay out the cards
export function won(w, r) { const p = PERKS[w.go?.perk] || PERKS.plain; w.score += r.score; w.air += r.air; w.ground += r.ground; w.time += r.time; w.seen = [...(w.seen || []), w.go?.seed && w.heli ? landOf(w.go.seed) : w.go?.id].filter(Boolean).slice(-6); w.picks = p.two ? 2 : 1; w.offer = deal(w, p.rare || p.two); w.rare = false; w.stage = 'card'; w.go = null; }
export function take(w, id) { if (w.stage !== 'card' || !w.offer?.includes(id)) return false; w.cards[id] = (w.cards[id] || 0) + 1; if (--w.picks > 0) { w.offer = deal(w); return true; } w.offer = null; if (w.head) { w.head = false; w.stage = 'road'; return true; } w.n++; w.stage = 'road'; w.roads = roads(w); return true; }
export const fundsFor = (w) => (PERKS[w.go?.perk]?.funds || 1) * (1 + .10 * (w.n - 1));

// ---- the hangar on disk
export function readHangar(o, total = 0, weapons = [], paints = [], heli = false) {
  const h = { v: 1, ...(heli ? { heli: true } : {}), funds: 0, lv: {}, own: [], paint: 'std' }, L = partsOf(h); for (const p of L) h.lv[p.id] = 0; if (!o || typeof o !== 'object') { h.funds = Math.min(20000, Math.round(total / 10)); return h; }   // the points flown before there was a hangar are worth something too
  h.funds = int(o.funds); for (const p of L) h.lv[p.id] = int(o.lv?.[p.id], 0, 0, 9999); if (Array.isArray(o.own)) { const own = o.own.map((id) => id === 'pod' ? 'lng' : id); if (own.includes('fae')) h.funds += 25000; /* a weapon that is gone is paid back */ h.own = weapons.filter((id) => own.includes(id)); } if (paints.includes(o.paint)) h.paint = o.paint; return h; }
export const locked = (h) => ARMS.filter((a) => a.cost && !h.own.includes(a.id));
