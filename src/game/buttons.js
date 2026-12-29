// Which button of the controller does what. The player can give every job another button; two jobs that meet simply change places.
export const JOBS = [['gun', 'Cannon', 0], ['fire', 'Fire the chosen weapon', 1], ['flare', 'Flares', 2], ['tgt', 'Next target, hold to look', 3], ['up', 'Faster', 7], ['down', 'Slower', 6], ['left', 'Rudder left', 4], ['right', 'Rudder right', 5], ['n0', 'Choose missiles', 13], ['n1', 'Choose special 1', 12], ['n2', 'Choose special 2', 14], ['n3', 'Choose special 3', 15], ['view', 'Cockpit', 11], ['nv', 'Night vision, next song', 8], ['flare2', 'Flares, second button', 10]];
const NAMES = ['A', 'B', 'X', 'Y', 'L1', 'R1', 'L2', 'R2', 'View button', 'Menu button', 'Left stick press', 'Right stick press', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right'], SHORT = ['A', 'B', 'X', 'Y', 'L1', 'R1', 'L2', 'R2', 'VW', '', 'L3', 'R3', '', '', '', ''];
export const BTN = {}; export const plainButtons = () => { for (const [k, , d] of JOBS) BTN[k] = d; }; plainButtons();
// what was saved counts only when it is whole: every job a button of its own
export function useButtons(o) { plainButtons(); if (!o || typeof o !== 'object') return; const v = JOBS.map(([k]) => o[k]); if (v.every((i) => Number.isInteger(i) && i >= 0 && i < 16 && i !== 9) && new Set(v).size === v.length) JOBS.forEach(([k], i) => { BTN[k] = v[i]; }); }
export function give(job, i) { if (!(i >= 0 && i < 16) || i === 9) return false; const had = JOBS.find(([k]) => k !== job && BTN[k] === i); if (had) BTN[had[0]] = BTN[job]; BTN[job] = i; return true; }
export const nameOf = (job) => NAMES[BTN[job]], shortOf = (job) => SHORT[BTN[job]];
// how far a drawing of the D-pad that points up has to turn, or null when the job is on another button
export const turnOf = (job) => ({ 12: 0, 13: 180, 14: -90, 15: 90 })[BTN[job]] ?? null;
const arms = () => (['n1', 'n2', 'n3'].every((k) => turnOf(k) !== null) ? 'D-pad ' + ['n1', 'n2', 'n3'].map((k) => nameOf(k).slice(6)).join(', ').replace(/, (?=\w+$)/, ' or ') : ['n1', 'n2', 'n3'].map(nameOf).join(', ').replace(/, (?=[^,]+$)/, ' or '));
// words with the player's own buttons in them: "Press {fire}"
export const say = (t) => t.replace(/\{(\w+)\}/g, (_, k) => (k === 'arms' ? arms() : nameOf(k)));
