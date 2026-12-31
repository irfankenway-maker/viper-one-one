// What can hang under the wings, and how hard the enemy is. Three of the arms fly on every sortie.
// Nothing ever runs out: cd is how many seconds a weapon needs until it is ready again, each: that much more for every missile of the salvo.
// Long enough that whoever goes round all three always has one ready, and whoever stays with one has to wait for it.
// bays: how many loads hang ready at once; each is let go with its own press and reloads by itself. ring: the circle on the ground that shows what gets hit.
// on: what it can hit. aim 'pip': free-falling, aimed with the ground marker. range, cone, locks: it locks by itself on what is ahead.
export const ARMS = [
  { id: 'bomb', name: 'UGB', short: 'UGB', full: 'UGB, unguided bombs', blurb: 'Two bays with three heavy bombs each. Press once for one bay, twice for both. Each bay reloads by itself.', on: 'ground', cd: 9, bays: 2, aim: 'pip', dmg: 210, R: 75, ring: 72 },
  { id: 'gpb', name: 'GPB', short: 'GPB', full: 'GPB, guided penetration bomb', blurb: 'One heavy bomb that steers itself to the target it has locked. Smaller blast than the UGB, but far more damage. Two bays, one press each, and each reloads by itself.', on: 'ground', cd: 12, bays: 2, range: 3600, cone: .74, locks: 1, dmg: 520, R: 58 },
  { id: 'agm', name: 'XAGM', short: 'XAGM', full: 'XAGM, advanced air-to-ground missiles', blurb: 'Locks up to four ground targets and sends one missile at each. They climb over the roofs and dive.', on: 'ground', cd: 6, each: 2.5, range: 4400, cone: .76, locks: 4, dmg: 160, R: 18 },
  { id: 'rkt', name: 'RKT', short: 'RKT', full: 'RKT, rockets', blurb: 'Eight unguided rockets in one rush. Best from close by.', on: 'ground', cd: 7, aim: 'pip', dmg: 62, R: 13, ring: 20 },
  { id: 'cbu', name: 'SFFS', short: 'SFFS', full: 'SFFS, scattering bomb', blurb: 'Opens in the air and rains armour-piercing charges over a whole street. Two bays, one press each, and each reloads by itself.', on: 'ground', cd: 12.5, bays: 2, aim: 'pip', dmg: 58, R: 22, ring: 84 },
  { id: 'far', name: 'XMAA', short: 'XMAA', full: 'XMAA, advanced air-to-air missiles', blurb: 'Locks up to four aircraft at medium range and sends one missile at each.', on: 'air', cd: 6, each: 2.5, range: 5200, cone: .74, locks: 4, dmg: 104 },
  // to earn: bought once in the hangar, then they hang under the wings for good
  { id: 'hnt', name: 'QAAM', short: 'QAAM', full: 'QAAM, quick air-to-air missile', blurb: 'For close dogfights. Turns tighter than any jet, sees far to the side, and no flare can fool it.', on: 'air', cd: 9, range: 2800, cone: .25, locks: 1, dmg: 150, cost: 6000 },
  { id: 'lng', name: 'LAAM', short: 'LAAM', full: 'LAAM, long-range air-to-air missile', blurb: 'One very fast, very heavy missile that reaches an aircraft before it even sees you.', on: 'air', cd: 14, range: 9500, cone: .84, locks: 1, dmg: 300, cost: 9000 },
  { id: 'crz', name: 'LASM', short: 'LASM', full: 'LASM, long-range anti-ship missile', blurb: 'Fire it from the other side of the map. It skims the waves toward a ship, or finds its way over the roofs, and flattens what it hits.', on: 'ground', cd: 22, range: 9000, cone: .5, locks: 1, dmg: 460, R: 72, cost: 15000 },
];
// weapons that are gone (before 0.9.0), and what took their place: an old choice of three is still three
const NOW = { gbu: 'cbu', arm: 'agm', swm: 'agm', pod: 'lng', fae: 'bomb' };
export function today(lo) { if (!Array.isArray(lo)) return null; const out = []; for (const id of [...lo.map((q) => NOW[q] || q), 'bomb', 'agm', 'far']) if (ARMS.some((a) => a.id === id) && !out.includes(id) && out.length < 3) out.push(id); return out; }
export const USE = { air: 'AA', ground: 'AG', both: 'AA/AG' };                          // what a weapon is for, as written beside its name: anti-air, anti-ground, or both
export const ARM = Object.fromEntries(ARMS.map((a) => [a.id, a]));
export const LOADOUT = ['bomb', 'agm', 'far'];
export const canHit = (w, t) => w.kinds ? w.kinds.includes(t.kind) : w.on === 'both' || w.on === t.type;
export const LEVELS = { easy: { dmg: .45, wait: 1.7, turn: .82, seek: .50, see: .74, hp: .8, hunt: 1, guns: 2, walk: 13, time: 2400, pay: .8, name: 'Relaxed' }, normal: { dmg: 1, wait: 1, turn: 1, seek: .62, see: .86, hp: 1, hunt: 2, guns: 2, walk: 17, time: 1800, pay: 1, name: 'Normal' }, vet: { dmg: 1.3, wait: .82, turn: 1.09, seek: .71, see: .94, hp: 1.12, hunt: 3, guns: 3, walk: 20, time: 1500, pay: 1.25, name: 'Hard' }, hard: { dmg: 1.6, wait: .65, turn: 1.18, seek: .80, see: 1.02, hp: 1.25, hunt: 3, guns: 3, walk: 23, time: 1200, pay: 1.5, name: 'Ace' } };
