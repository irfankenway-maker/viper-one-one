// The helicopters' own war: the six parts of a helicopter that can be made better for good, the cards won on the way, and the missions, which are made up from a number.
// Everything ends up in the same plain list of numbers as for the jets (war.js, power), plus a few of its own: cool, pods, racks, rkt, stunt, duck, calm, show.
import { FIELDS } from './places.js';
const pct = (k) => '+' + Math.round((k - 1) * 100) + '%', pct1 = (k) => '+' + ((k - 1) * 100).toFixed(1) + '%', less = (k) => Math.round((1 - 1 / k) * 100) + '%';
export const HPARTS = [
  { id: 'hgun', ic: 'gun', n: 'Gun', cost: 600, say: 'Every shell hits harder, and the barrel stays cool for longer.', k: (l) => 1 + .04 * l, c: (l) => 1 + .07 * Math.log(1 + l), now: (l) => `${pct(HPART.hgun.k(l))} damage, ${pct1(HPART.hgun.c(l))} firing time` },
  { id: 'hrkt', ic: 'load', n: 'Rockets', cost: 700, say: 'Bigger pods, and more in every rocket.', k: (l) => 1 + .04 * l, c: (l) => 2 * Math.min(12, l), now: (l) => `${pct(HPART.hrkt.k(l))} damage, ${HPART.hrkt.c(l)} more rockets` },
  { id: 'hmsl', ic: 'msl', n: 'Missiles', cost: 700, say: 'Bigger warheads for tank killers and air-to-air missiles, and the next one is ready sooner.', k: (l) => 1 + .04 * l, now: (l) => `${pct(HPART.hmsl.k(l))} damage, ${less(Math.sqrt(HPART.hmsl.k(l)))} shorter reload` },
  { id: 'harm', ic: 'arm', n: 'Armour', cost: 700, say: 'The helicopter takes more before it falls.', k: (l) => 1 + .04 * l, now: (l) => `${pct(HPART.harm.k(l))} toughness` },
  { id: 'hrot', ic: 'eng', n: 'Rotor', cost: 700, g: 1.11, say: 'Stunts are ready again sooner, and it flies a little faster.', k: (l) => 1 + .085 * Math.log(1 + l), now: (l) => `Stunts ${less(HPART.hrot.k(l))} sooner, ${pct1(1 + (HPART.hrot.k(l) - 1) * .4)} speed` },
  { id: 'hflr', ic: 'flare', n: 'Flares and sight', cost: 500, g: 1.11, say: 'Flares are ready again sooner, and missiles lock on faster.', k: (l) => 1 + .085 * Math.log(1 + l), now: (l) => `${pct1(HPART.hflr.k(l))} faster` },
];
export const HPART = Object.fromEntries(HPARTS.map((p) => [p.id, p]));
export const HPLAIN = { cool: 1, pods: 0, rkt: 1, stunt: 1, duck: 0, calm: 1, show: 0 };
export function hpower(u, lv) { const l = (id) => lv?.[id] || 0, P = HPART, k = (id) => P[id].k(l(id)); u.gun = k('hgun'); u.cool = P.hgun.c(l('hgun')); u.rkt = k('hrkt'); u.pods = P.hrkt.c(l('hrkt')); u.spc = k('hmsl'); u.fill = 1 / Math.sqrt(k('hmsl')); u.tough = k('harm'); u.stunt = 1 / k('hrot'); u.speed = 1 + (k('hrot') - 1) * .4; u.flare = 1 / k('hflr'); u.lock = k('hflr'); return u; }

// ---- the cards. r: 0 standard, 1 advanced, 2 prototype. max: how many times it can be taken
export const HCARDS = [
  { id: 'h_gun', n: 'Heavy shells', r: 0, ic: 'gun', t: 'Gun damage +15%', f: (u, n) => { u.gun *= 1 + .15 * n; } },
  { id: 'h_cool', n: 'Cold barrel', r: 0, ic: 'gun', t: 'The gun fires 20% longer before it is too hot', max: 4, f: (u, n) => { u.cool *= 1 + .20 * n; } },
  { id: 'h_pod', n: 'Fat pods', r: 0, ic: 'load', t: '6 more rockets in the pods', max: 4, f: (u, n) => { u.pods += 6 * n; } },
  { id: 'h_rkt', n: 'Angry rockets', r: 0, ic: 'bomb', t: 'Rocket damage +12%', f: (u, n) => { u.rkt *= 1 + .12 * n; } },
  { id: 'h_msl', n: 'Bigger warheads', r: 0, ic: 'msl', t: 'Missile damage +12%', f: (u, n) => { u.spc *= 1 + .12 * n; } },
  { id: 'h_load', n: 'Ground crew', r: 0, ic: 'load', t: 'Rockets and missiles are ready 10% sooner', max: 4, f: (u, n) => { u.fill *= Math.pow(.90, n); } },
  { id: 'h_arm', n: 'Armour plates', r: 0, ic: 'arm', t: 'You can take 10% more damage', f: (u, n) => { u.tough *= 1 + .10 * n; } },
  { id: 'h_rot', n: 'Fresh oil', r: 0, ic: 'eng', t: 'You fly 5% faster', max: 4, f: (u, n) => { u.speed *= 1 + .05 * n; } },
  { id: 'h_stn', n: 'Dance lessons', r: 0, ic: 'star', t: 'Stunts are ready 12% sooner', max: 4, f: (u, n) => { u.stunt *= Math.pow(.88, n); } },
  { id: 'h_lock', n: 'Sharp eyes', r: 0, ic: 'eye', t: 'Missiles lock on 20% faster, from 8% further away', max: 3, f: (u, n) => { u.lock *= 1 + .20 * n; u.reach *= 1 + .08 * n; } },
  { id: 'h_flr', n: 'Extra flares', r: 0, ic: 'flare', t: 'Flares are ready 12% sooner', max: 3, f: (u, n) => { u.flare *= Math.pow(.88, n); } },
  { id: 'h_duck', n: 'Heads down', r: 1, ic: 'eye', t: 'Dug-in soldiers stay down 2 seconds longer after a hit', max: 2, f: (u, n) => { u.duck += 2 * n; } },
  { id: 'h_calm', n: 'Field medic', r: 1, ic: 'plus', t: 'The people you protect lose health 12% slower', max: 3, f: (u, n) => { u.calm *= Math.pow(.88, n); } },
  { id: 'h_heal', n: 'Tape and hope', r: 1, ic: 'plus', t: 'Every kill repairs 2% of the helicopter', max: 2, f: (u, n) => { u.heal += 2 * n; } },
  { id: 'h_wide', n: 'Wide blast', r: 1, ic: 'bomb', t: 'Blasts reach 15% further around the hit', max: 3, f: (u, n) => { u.wide *= 1 + .15 * n; } },
  { id: 'h_fire', n: 'Explosive shells', r: 1, ic: 'gun', t: 'One shell in five bursts and scratches whatever is close by', max: 2, f: (u, n) => { u.burst += n; } },
  { id: 'h_chain', n: 'Chain reaction', r: 1, ic: 'boom', t: 'Whatever you destroy blows up and wounds what stands right beside it', max: 2, f: (u, n) => { u.chain += n; } },
  { id: 'h_cold', n: 'Cold exhaust', r: 1, ic: 'flare', t: 'Enemy missiles turn 8% worse', max: 3, f: (u, n) => { u.cold *= Math.pow(.92, n); } },
  { id: 'h_hot', n: 'On fire', r: 1, ic: 'star', t: 'During a streak of 6 or more, all damage +20%. One hit on you ends it', max: 2, f: (u, n) => { u.streak += .2 * n; } },
  { id: 'h_pay', n: 'War bonds', r: 1, ic: 'coin', t: 'You earn 15% more funds for the rest of this war', max: 3, f: (u, n) => { u.pay *= 1 + .15 * n; } },
  { id: 'h_cbu', n: 'Cluster warheads', r: 2, ic: 'boom', t: 'Your tank killers scatter five small charges where they hit', max: 1, f: (u) => { u.bits = true; } },
  { id: 'h_show', n: 'Showtime', r: 2, ic: 'star', t: 'A stunt that shakes off a missile cools the gun and fills the rocket pods', max: 1, f: (u) => { u.show = 1; } },
  { id: 'h_last', n: 'Not today', r: 2, ic: 'heart', t: 'Once in every mission, the hit that would bring you down leaves you at 30% instead', max: 1, f: (u) => { u.spare = 1; } },
  { id: 'h_ghost', n: 'Ghost', r: 2, ic: 'eye', t: 'For 1.5 seconds after your flares, nothing can hurt you', max: 1, f: (u) => { u.ghost = 1.5; } },
];

// ---- the missions. A number gives the map, the places, who waits there and what comes; an odd number ends with the other gunship
const LANDS = ['desert', 'city', 'snow', 'jungle', 'farm', 'canyon'];
// town: streets between houses, for soldiers dug in. open: room for tanks and for a camp. Places on one map lie close enough together for a short flight
export const AT = {
  desert: { town: ['h_sabil1', 'h_sabil2', 'h_sabil3'], open: ['h_wells', 'd_hwy', 'd_gate', 'd_wells', 'd_town'] },
  city: { town: ['h_old1', 'h_old2', 'h_old3'], open: ['stadium', 'south', 'avenue'] },
  snow: { town: ['h_velm1', 'h_velm2', 'h_velm3'], open: ['s_road', 's_rail', 's_village', 's_radar'] },
  jungle: { town: ['h_quay1', 'h_quay2'], open: ['j_port', 'j_bay', 'j_plant', 'j_bridge'] },
  farm: { town: ['h_hesk1', 'h_hesk2'], open: ['f_hesk', 'f_bridge', 'f_ford', 'f_vale', 'f_silo'] },
  canyon: { town: [], open: ['c_ford', 'c_bend', 'c_power'] },
};
const NAMES = ['LATE BREAKFAST', 'WRONG ADDRESS', 'LOUD NEIGHBOURS', 'NO PARKING', 'SECOND FLOOR, PLEASE', 'ROOM SERVICE', 'LOST LUGGAGE', 'EARLY CHECK-OUT', 'TWO TICKETS HOME', 'CUSTOMER COMPLAINTS', 'PLEASE HOLD', 'WET PAINT', 'THE QUIET CARRIAGE', 'OUT OF OFFICE', 'MIND THE STEP', 'KNOCK, KNOCK', 'SPECIAL DELIVERY', 'OPEN WINDOWS', 'DO NOT DISTURB', 'STANDING ROOM ONLY', 'FREE REFILLS', 'SHORT NOTICE', 'HOUSE CALL', 'BAD RECEPTION', 'FASTEN YOUR BELTS', 'NO REFUNDS', 'LUNCH IS LATE', 'SMALL TALK'];
const REGION = { desert: 'Hadar Basin', city: 'Port Meridian', snow: 'Karsk Range', jungle: 'Maravei Islands', farm: 'Brenholt Plain', canyon: 'Caldrin Canyon' };
const WHO = [['WOUNDED', 6, 'six wounded'], ['MEDICS', 5, 'five medics'], ['VILLAGERS', 8, 'eight villagers'], ['CREW', 4, 'a lost crew of four'], ['ENGINEERS', 6, 'six engineers'], ['RADIO TEAM', 4, 'a radio team']];
const dice = (n) => { let a = (n * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export const landOf = (seed) => LANDS[(seed >> 1) % LANDS.length], ends = (seed) => seed % 2 === 1;
const FOOT = { name: 'HAMMER 2-6', apc: 1, inf: 3, men: 7 }, FORCE = { name: 'HAMMER 2-6', apc: 1, tank: 1, inf: 3, men: 7 }, SQUAD = { kind: 'post', name: 'SQUAD', at: [0, 3], soft: true };
export function patrol(seed) {
  seed = Math.max(1, Math.floor(+seed) || 1); const R = dice(seed), pick = (L) => L[Math.floor(R() * L.length)], n = (a, b) => a + Math.floor(R() * (b - a + 1)), map = landOf(seed), A = AT[map], duel = ends(seed), gap = (a, b) => Math.hypot(FIELDS[a].o[0] - FIELDS[b].o[0], FIELDS[a].o[1] - FIELDS[b].o[1]), used = [];
  // the next place: not one we have been to, and not at the other end of the map
  const place = (L, from) => { let S = L.filter((k) => !used.includes(k)); if (!S.length) S = L.filter((k) => k !== used[used.length - 1]); if (from) { const near = S.filter((k) => gap(k, from) < 1900); S = near.length ? near : [...S].sort((a, b) => gap(a, from) - gap(b, from)).slice(0, 1); } const k = pick(S); used.push(k); return k; };
  const heli = () => ({ heli: n(1, 2) }), soft = () => pick([{ tech: 3 }, { tech: 2, inf: 1 }, { tech: 2, apc: 1 }, { inf: 2, tech: 1 }]), hard = () => pick([{ tank: 2, tech: 1 }, { tank: 1, apc: 2 }, { apc: 2, aa: 1 }, { tank: 2, aa: 1 }, { apc: 3 }]), plus = (a, b) => { const o = { ...a }; for (const k in b) o[k] = (o[k] || 0) + b[k]; return o; };
  const kinds = map === 'canyon' ? ['hold', 'hunt', 'lift'] : ['street', 'street', 'lift', 'hold', 'hunt'], arc = [], tell = []; let last = '', from = null; const steps = duel ? 2 : 3;
  for (let i = 0; i < steps; i++) {
    let k = pick(kinds.filter((q) => q !== last)); if (!i && k === 'hunt') k = map === 'canyon' ? 'hold' : 'street'; if (k === 'street' && from && !A.town.some((q) => gap(q, from) < 1900)) k = last === 'hold' ? 'lift' : 'hold'; last = k; const town = k === 'street' || k === 'lift' && A.town.length && R() < .7 && (!from || A.town.some((q) => gap(q, from) < 1900)), at = place(town ? A.town : A.open, from), name = FIELDS[at].name; from = at;
    if (k === 'street') { arc.push({ k: 'ground', at, friends: FOOT, guard: SQUAD, smoke: true, drain: 1, foes: [plus({ nest: n(3, 5) }, { tech: n(1, 2) }), plus({ nest: n(2, 3) }, soft()), plus({ nest: n(2, 3) }, R() < .5 ? hard() : heli()), R() < .5 ? plus(soft(), { nest: 2 }) : plus(heli(), { tech: 2 })], say: 'hw_street', clear: 'hw_street_c', obj: 'HAMMER IS PINNED DOWN: CLEAR THE HOUSES', done: pick(['THE STREET IS OURS', 'HAMMER IS MOVING AGAIN', 'THE HOUSES ARE QUIET']) }); tell.push(`free Hammer from the houses of ${name}`); }
    else if (k === 'lift') { const w = pick(WHO), to = [...A.open].filter((q) => q !== at && gap(q, at) > 420).sort((a, b) => gap(a, at) - gap(b, at)).slice(0, 2), T = pick(to.length ? to : A.open.filter((q) => q !== at)); used.push(T); from = T; arc.push({ k: 'lift', at, n: w[1], who: w[0], lz: [n(-6, 6), n(-20, 0)], to: T, out: [0, -10], drain: .8, foes: [town ? plus({ nest: n(2, 3) }, { tech: n(1, 3) }) : plus({ tech: n(2, 3) }, { inf: n(1, 2) }), plus(soft(), { apc: 1 }), plus({ heli: 2 }, R() < .5 ? { tech: 2 } : {})], say: 'hw_lift', clear: 'hw_lift_c', obj: `LAND AT THE GREEN SMOKE AND PICK UP THE ${w[0]}`, done: `THE ${w[0]} ${/CREW|TEAM/.test(w[0]) ? 'IS' : 'ARE'} SAFE` }); tell.push(`fly ${w[2]} away from ${name}`); }
    else if (k === 'hold') { const g = pick(['OUTPOST', 'AID STATION', 'CROSSING', 'FUEL STORE']); arc.push({ k: 'ground', at, friends: FORCE, guard: { kind: 'camp', name: g }, smoke: true, drain: 1, foes: [plus(soft(), { tech: 2 }), plus(hard(), { inf: 1 }), R() < .6 ? plus(heli(), { tech: 2 }) : plus(hard(), { tech: 1 }), hard()], say: 'hw_hold', clear: 'hw_hold_c', obj: `HOLD THE ${g}`, done: `THE ${g} HOLDS` }); tell.push(`hold ${name}`); }
    else { arc.push({ k: 'ground', at, friends: { name: 'HAMMER 2-6', apc: 2, inf: 2 }, midway: i > 0, foes: [plus(hard(), { fuel: n(1, 2), tech: 2 }), plus(heli(), { ammo: 1, apc: 1, tech: 1 }), plus(hard(), soft())], say: 'hw_hunt', clear: 'hw_hunt_c', obj: 'DESTROY THE COLUMN', done: 'THE COLUMN IS SCRAP' }); tell.push(`break up a column at ${name}`); }
  }
  if (duel) { arc.push({ k: 'duel', at: used.filter((q) => arc.some((s) => s.at === q)).pop() || from, name: 'KODIAK', foes: [], say: 'hw_duel', clear: 'hw_duel_c', obj: 'KODIAK IS BACK: BRING HIM DOWN', done: 'KODIAK IS DOWN. AGAIN' }); tell.push('deal with Kodiak'); }
  arc[arc.length - 1].last = true; const cap = (t) => t[0].toUpperCase() + t.slice(1);
  return { seed, map, name: pick(NAMES), place: REGION[map], brief: `${cap(tell.slice(0, -1).join(', '))}, then ${tell[tell.length - 1]}.`, arc };
}
export const newSeed = (duel, not = []) => { for (let i = 0; i < 60; i++) { const s = (1 + Math.floor(Math.random() * 4e6)) * 2 + (duel ? 1 : 0); if (!not.includes(landOf(s))) return s; } return duel ? 3 : 2; };
// the entry in the list of sorties. roll() makes it another mission
export const PATROL = { id: 'h_patrol', heli: true, patrol: true, what: 'Something new', suggest: ['bomb', 'agm', 'far'], peek: patrol, roll(seed = newSeed(Math.random() < .3, [PATROL.map])) { if (PATROL.seed !== +seed) Object.assign(PATROL, patrol(seed)); return PATROL; } };
// ---- what the war offers: two missions on two maps, or, when the time has come, the other gunship
const PERK = ['funds', 'rare'];
export function hroads(w, boss) { const not = (w.seen || []).slice(-2); if (boss) return [{ id: 'h_patrol', seed: newSeed(true, not), perk: 'two' }]; const a = { id: 'h_patrol', seed: newSeed(false, not), perk: 'plain' }; if (w.n === 1) return [a]; return [a, { id: 'h_patrol', seed: newSeed(false, [...not, landOf(a.seed)]), perk: w.n % 4 === 0 ? 'two' : PERK[Math.floor(Math.random() * 2)], hard: 2 }]; }
