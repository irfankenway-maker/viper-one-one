// Everything said on the radio. The words are in script1.js (the story) and script2.js (reactions), script80s.js (swagger); here they become
// LINES[event] = versions, each a list of [who, text], with an optional .if = what has to be true.
import a from './script1.js'; import b from './script2.js'; import h from './script3.js'; import e from './script80s.js';
import i from './script4.js'; import q from './script5.js'; import g from './script6.js'; import y from './script7.js';
// who: [name on the screen, class of the subtitle]. Classes: ally, ground, self, foe, and new: med (doctors), ace (the named enemy, always together with foe)
export const WHO = { S: ['SKYWATCH', 'ally'], V: ['VIPER 1-1', 'self'], H: ['HAMMER 2-6', 'ground'], J: ['SENTRY', 'ground'], N: ['ANCHOR', 'ground'], M: ['MERCY', 'med'], T: ['ATLAS 9', 'ally'], A: ['ENEMY PILOT', 'foe'], B: ['ENEMY PILOT', 'foe'], C: ['ENEMY PILOT', 'foe'], D: ['ENEMY COLUMN', 'foe'], K: ['DAGGER', 'ground'], W: ['WRAITH', 'foe ace'], R: ['REGENT', 'foe ace'], L: ['LANCET', 'foe ace'], G: ['TALON', 'foe ace'], U: ['HUSH', 'foe ace'], E: ['MANTLE', 'foe ace'], Q: ['KODIAK', 'foe ace'] };
// these people can only speak where they are
const THERE = { H: 'hammer', J: 'sentry', N: 'anchor', M: 'mercy' }, STORY = /^(hi|win|loss|ace|h[a-z]|coda)_|^(coda|tape)$|^(br|po|pw|st|ra|ai|rd|boss|mb|ec|ns)_|^plane_go/;
export const LINES = {}; let k = '';
for (const row of (a + b + h + i + q + g + y + e).split('\n')) { const s = row.trim(); if (!s) continue; if (s[0] === '#') { k = s.slice(2); LINES[k] = LINES[k] || []; continue; } const m = s.match(/^\?(\S+)\s+(.*)$/), v = (m ? m[2] : s).split(' | ').map((x) => [x[0], x.slice(3)]), c = m ? m[1].split(',') : []; if (!STORY.test(k)) for (const [w] of v) if (THERE[w] && !c.includes(THERE[w])) c.push(THERE[w]); if (c.length) v.if = c; if (/^h[a-z]_|_h_|_apache$|_nest$/.test(k)) v.heli = 1; /* written for the helicopter */ LINES[k].push(v); }
export const clipId = (who, text) => { let h = 5381; for (const c of who + text) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
