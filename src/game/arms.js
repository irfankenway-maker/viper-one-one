// What can hang under the wings, and how hard the enemy is. Three of the arms fly on every sortie.
// on: what it can hit. aim 'pip': free-falling, aimed with the ground marker. range, cone, locks: it locks by itself on what is ahead.
export const ARMS = [
  { id: 'bomb', name: 'GP BOMB', short: 'BOMB', full: 'Free-fall bombs', blurb: 'Three heavy bombs at once. Put the marker on the target and let go.', on: 'ground', max: 12, load: 15, cd: 1.3, aim: 'pip', dmg: 210, R: 46 },
  { id: 'gbu', name: 'GUIDED BOMB', short: 'GBU', full: 'Guided bombs', blurb: 'One very big bomb that steers itself onto the target you locked.', on: 'ground', max: 8, load: 24, cd: 1.8, range: 3800, cone: .78, locks: 1, dmg: 340, R: 40 },
  { id: 'cbu', name: 'CLUSTER', short: 'CLSTR', full: 'Cluster bombs', blurb: 'Opens in the air and covers a whole street in small blasts.', on: 'ground', max: 6, load: 29, cd: 2.4, aim: 'pip', dmg: 58, R: 15 },
  { id: 'agm', name: 'ANTI-TANK', short: 'TANK', full: 'Anti-tank missile', blurb: 'Climbs over the roofs and dives onto one vehicle.', on: 'ground', max: 14, load: 18, cd: 2.2, range: 4200, cone: .80, locks: 1, dmg: 230, R: 22 },
  { id: 'arm', name: 'ANTI-RADAR', short: 'RADAR', full: 'Anti-radar missile', blurb: 'Very fast and very far, but it only follows radars, jammers, launchers and anti-air guns.', on: 'ground', kinds: ['radar', 'sam', 'aa', 'jam'], max: 6, load: 29, cd: 2.6, range: 7000, cone: .55, locks: 1, dmg: 260, R: 24 },
  { id: 'rkt', name: 'ROCKETS', short: 'RCKT', full: 'Rockets', blurb: 'Eight unguided rockets in one rush. Best from close by.', on: 'ground', max: 12, load: 11, cd: 1.5, aim: 'pip', dmg: 62, R: 13 },
  { id: 'far', name: 'LONG RANGE', short: 'LONG', full: 'Long-range air missiles', blurb: 'Locks up to four fighters at once, from far away.', on: 'air', max: 16, load: 22, cd: 5, range: 6500, cone: .74, locks: 4, dmg: 104 },
  { id: 'swm', name: 'SWARM', short: 'SWARM', full: 'Eight-target swarm', blurb: 'Eight small missiles that each pick their own target, in the air or on the ground.', on: 'both', max: 3, load: 44, cd: 6, range: 3600, cone: .70, locks: 8, dmg: 74, R: 14 },
  // to earn: bought once in the hangar, then they hang under the wings for good
  { id: 'hnt', name: 'HUNTER', short: 'HUNT', full: 'Hunter missiles', blurb: 'Turns tighter than any jet, sees far to the side, and no flare can fool it.', on: 'air', max: 8, load: 24, cd: 1.7, range: 2800, cone: .25, locks: 1, dmg: 150, cost: 6000 },
  { id: 'pod', name: 'GUN POD', short: 'POD', full: '30 mm gun pod', blurb: 'One long burst of heavy shells that tears tanks open and shreds fighters. It aims with your cannon.', on: 'both', max: 10, load: 16, cd: 2.4, aim: 'gun', dmg: 17, R: 6, cost: 9000 },
  { id: 'crz', name: 'CRUISE MISSILE', short: 'CRUIS', full: 'Cruise missile', blurb: 'Fire it from the other side of the map. It finds its own way and flattens a whole block.', on: 'ground', max: 4, load: 40, cd: 3, range: 9000, cone: .5, locks: 1, dmg: 460, R: 72, cost: 15000 },
  { id: 'fae', name: 'FUEL-AIR BOMB', short: 'FUEL', full: 'Fuel-air bomb', blurb: 'The biggest thing the jet can carry. A cloud of fuel, then fire from one end of the street to the other.', on: 'ground', max: 2, load: 60, cd: 4, aim: 'pip', dmg: 330, R: 125, cost: 25000 },
];
export const USE = { air: 'AA', ground: 'AG', both: 'AA/AG' };                          // what a weapon is for, as written beside its name: anti-air, anti-ground, or both
export const ARM = Object.fromEntries(ARMS.map((a) => [a.id, a]));
export const LOADOUT = ['bomb', 'agm', 'far'];
export const MSL = 60;                                                             // standard missiles carried; they come back slowly, and in a bunch after every fight
export const canHit = (w, t) => w.kinds ? w.kinds.includes(t.kind) : w.on === 'both' || w.on === t.type;
export const LEVELS = { easy: { dmg: .45, wait: 1.7, turn: .82, seek: .50, see: .74, hp: .8, time: 1020, pay: .8, name: 'Relaxed' }, normal: { dmg: 1, wait: 1, turn: 1, seek: .62, see: .86, hp: 1, time: 780, pay: 1, name: 'Normal' }, vet: { dmg: 1.3, wait: .82, turn: 1.09, seek: .71, see: .94, hp: 1.12, time: 690, pay: 1.25, name: 'Hard' }, hard: { dmg: 1.6, wait: .65, turn: 1.18, seek: .80, see: 1.02, hp: 1.25, time: 600, pay: 1.5, name: 'Ace' } };
