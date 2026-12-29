// The pilot. What is learned here goes along into every aircraft. A skill changes how a fight goes rather than how strong the jet is, and only a few of them can be carried at once.
// combat.js and flight.js read the grades (1 to 3) from c.up.sk; whatever is not carried is not there.
const int = (v) => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0, pc = (k) => Math.round((k - 1) * 100) + '%';
// v: the number for each grade. t: what it does, with the number of that grade in it
export const SKILLS = [
  { id: 'tail', b: 0, ic: 'eye', n: 'Tail chaser', v: [1.25, 1.40, 1.55], t: (v) => `You lock on ${pc(v)} faster to an aircraft you are behind` },
  { id: 'near', b: 0, ic: 'msl', n: 'Close quarters', v: [1.12, 1.18, 1.24], t: (v) => `Missiles fired at an aircraft from closer than 900 m hit ${pc(v)} harder` },
  { id: 'slip', b: 0, ic: 'jet', n: 'Slipstream', v: [1.05, 1.08, 1.11], t: (v) => `For six seconds after you shoot down an aircraft, you turn ${pc(v)} tighter` },
  { id: 'rail', b: 0, ic: 'load', n: 'Next, please', v: [4, 3, 2], t: (v) => `Every ${['', '', 'second', 'third', 'fourth'][v]} aircraft you shoot down makes both missiles ready at once` },
  { id: 'low', b: 1, ic: 'boom', n: 'Low and loud', v: [1.08, 1.12, 1.16], t: (v) => `Below 250 m, everything you fire hits ground targets ${pc(v)} harder` },
  { id: 'hand', b: 1, ic: 'gun', n: 'Steady hands', v: [1.15, 1.22, 1.30], t: (v) => `The cannon hits ground targets ${pc(v)} harder` },
  { id: 'first', b: 1, ic: 'bomb', n: 'First strike', v: [1.15, 1.22, 1.30], t: (v) => `After twelve seconds without a special weapon, the next one hits ${pc(v)} harder` },
  { id: 'back', b: 1, ic: 'plus', n: 'Waste nothing', v: [7, 6, 5], t: (v) => `Every ${v === 7 ? 'seventh' : v === 6 ? 'sixth' : 'fifth'} ground target you destroy makes every special weapon ready at once` },
  { id: 'cold', b: 2, ic: 'star', n: 'Cold blood', v: [45, 36, 28], t: (v) => `When a missile is about to reach you, flares go out on their own, on top of the ones you fire yourself. Ready again after ${v} seconds` },
  { id: 'wind', b: 2, ic: 'heart', n: 'Second wind', v: [5, 4, 3], t: (v) => `Below 40% health, the jet starts to repair itself ${v} seconds after the last hit instead of 7` },
  { id: 'dodge', b: 2, ic: 'flare', n: 'Shake it off', v: [2, 3, 4], t: (v) => `Every missile that misses you repairs ${v}% of the jet` },
  { id: 'keep', b: 2, ic: 'eng', n: 'Energy fighter', v: [.88, .80, .72], t: (v) => `Hard turns cost you ${Math.round((1 - v) * 100)}% less speed` },
];
export const SKILL = Object.fromEntries(SKILLS.map((s) => [s.id, s])), BRANCH = ['Hunter', 'Hammer', 'Survivor'], SAY = ['Against aircraft', 'Against ground targets', 'For staying alive'];
// ---- the level comes from every point ever flown, in any aircraft. It has no end; one skill point for each
export const need = (l) => Math.round(20000 * Math.pow(1.07, l - 1) / 500) * 500;
export function pilotRate(total) { let l = 1, x = int(total); while (x >= need(l) && l < 9999) { x -= need(l); l++; } return { l, x, of: need(l), k: x / need(l) }; }
const OPEN = [1, 3, 8, 15]; export const slots = (l) => OPEN.filter((q) => l >= q).length, nextSlot = (l) => OPEN.find((q) => q > l) || 0;
export const cost = (g) => g, spent = (P) => SKILLS.reduce((n, s) => { for (let g = 1; g <= (P.got[s.id] || 0); g++) n += cost(g); return n; }, 0) + P.vet * VET;
export const VET = 2, points = (P, l) => Math.max(0, l - spent(P)), vetK = (P) => 1 + .01 * P.vet;                  // what never ends: a little more pay for every two points
// learns a skill, or raises it. A new one is carried at once when there is room
export function learnSkill(P, id, l) { const g = P.got[id] || 0; if (!SKILL[id] || g >= 3 || points(P, l) < cost(g + 1)) return false; P.got[id] = g + 1; if (!g && P.on.length < slots(l)) P.on.push(id); return true; }
export function learnVet(P, l) { if (points(P, l) < VET) return false; P.vet++; return true; }
// takes a skill along or leaves it at home. With no room, the one chosen longest ago stays at home: its id comes back
export function carrySkill(P, id, l) { const i = P.on.indexOf(id); if (i >= 0) { P.on.splice(i, 1); return null; } if (!P.got[id]) return null; let out = null; if (P.on.length >= slots(l)) out = P.on.shift(); P.on.push(id); return out; }
export const forget = (P) => { P.got = {}; P.on = []; P.vet = 0; };
export const carried = (P) => Object.fromEntries(P.on.map((id) => [id, SKILL[id].v[P.got[id] - 1]]));
// ---- on disk. Damaged data, or more than the level allows, starts over with all points free
export function readPilot(o, l) { const P = { v: 1, got: {}, on: [], vet: 0 }; if (!o || typeof o !== 'object' || Array.isArray(o)) return P; for (const s of SKILLS) { const g = Math.min(3, int(o.got?.[s.id])); if (g) P.got[s.id] = g; } P.vet = int(o.vet); if (spent(P) > l) { forget(P); return P; } if (Array.isArray(o.on)) P.on = [...new Set(o.on)].filter((id) => P.got[id]).slice(0, slots(l)); return P; }
