// The F-14A's front cockpit, in the same words as pit_layout.js (the F-16's): places in metres from the pilot's eye (x right, y up, z back).
// Three readers: tools/pit14.py builds the shapes, tools/pit_paint.mjs prints the labels, cockpit14.js moves the needles, the screens and lights.
// Side consoles, seat and axes are the F/A-18E's, edge and front bow the Su-37's; colour, words and the whole front panel are this jet's own.
import { PANELS as P18, ITEMS as I18 } from './pit18_layout.js'; import { frame, LAMPS } from './pit37_layout.js';
export { HUDG, STICK, THROT, TURN, SHEET, WHITE, LAMPS, CARD, BALL, CARDP, DISP, LIP, INN, BOW, bow, WINP, frame } from './pit37_layout.js';
const GREY = '#666b6d', DARK = '#4b5052';
export const PANELS = {
  main: { ...P18.main, hue: DARK, pale: 1, poly: [[-.255, -.185], [.255, -.185], [.276, -.120], [.276, .046], [.222, .135], [-.222, .135], [-.276, .046], [-.276, -.120]] },
  ufc: { at: [0, -.2190, -.7180], lean: 17, turn: 0, u: [-.066, .066], v: [-.036, .036], px: [1110, 0, 3400], hue: '#2a2d2f', pale: 1 },
  ...Object.fromEntries(['wl', 'wr', 'ped', 'cl', 'cr'].map((k) => [k, { ...P18[k], hue: GREY, pale: 1 }])),
};
export const at = (k, u, v, d = 0) => { const f = frame(PANELS[k]); return f.o.map((q, i) => q + f.u[i] * u + f.v[i] * v + f.n[i] * d); };
const screws = (L) => L.map(([u, v]) => ['scr', u, v]), both = (L) => L.flatMap(([u, v]) => [[-u, v], [u, v]]), RED = '#ff4a30', AMB = '#ffb020', GRN = '#59e07a', WHT = '#f4f2e6';
const WORDS = { 'APU ACC': 'WING SWEEP', 'BATT SW': 'OIL PRESS', 'FCS HOT': 'CADC', 'GEN TIE': 'SPOILERS', FCES: 'FLAP', INLET: 'RAMPS', SPIN: 'WINGS', RCVY: 'MAN', FLIR: 'CAMERA', LASER: 'GUN', 'KY-58': 'RADIO', MIDS: 'D/L', 'LAUNCH BAR': 'NOSE STRUT', EXTEND: 'EXTD', RETRACT: 'KNEEL', 'FCS\nRESET': 'WING\nRESET' };
const own = (L) => L.map((i) => i.map((s) => typeof s === 'string' && WORDS[s] || s));
// the threat receiver: a small jet with a ring of eight lamps, the first one ahead, then clockwise
export const RING = { u: .2180, v: -.1120, w: .0400, h: .0350 };
const ring = Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return ['lamp', RING.u + Math.sin(a) * RING.w, RING.v + Math.cos(a) * RING.h, .0120, .0085, 's' + i, '\u25cf', i % 4 === 0 ? RED : AMB]; });
// kinds as in pit_layout.js, and crt: a deep screen in a black frame ('vdi' the attitude screen, 'hsd' the round-the-jet screen)
export const ITEMS = {
  main: [
    // left: how fast, how high, how the wings stand, and the strips of both engines
    ['dial', -.1500, .0850, .0270, 'ias'], ['dial', -.2110, .0760, .0220, 'ralt'], ['dial', -.1500, .0170, .0270, 'alt'], ['dial', -.2200, .0170, .0270, 'sweep'], ['dial', -.1500, -.0480, .0240, 'vvi'], ['dial', -.2200, -.0480, .0240, 'aoa'],
    ['hole', -.1830, -.1280, .1300, .0760, .006, 'tape'], ['knob', -.1050, -.1650, .0060, .010, 'BRT'],
    ...[['caut', 'CAUTION', AMB], ['firel', 'FIRE L', RED], ['firer', 'FIRE R', RED], ['low', 'ALT LOW', RED], ['spd', 'BRAKE', GRN], ['stby', 'BURNER', AMB], ['wing', 'WINGS\nBACK', GRN], ['bll', 'HYD L', RED], ['blr', 'HYD R', RED], ['apu', 'FUEL', AMB]].map((l, i) => ['lamp', -.0935, .0820 - i * .0170, .0280, .0135, ...l]),
    // the middle: two screens, one above the other
    ['crt', 0, -.0340, .1040, .1040, 'vdi'], ['crt', 0, -.1450, .0660, .0660, 'hsd'],
    // right: spare horizon, fuel, compass, clock, cabin, the weapons window and the threat receiver
    ['adi', .1370, .0850, .0270], ['dial', .2020, .0850, .0225, 'fuel'], ['dial', .2130, .0130, .0330, 'hsi'], ['dial', .1420, .0220, .0175, 'clock'], ['dial', .1420, -.0230, .0175, 'cab'], ['tog', .0930, .0400, 'VDI', 'TV', 'NORM'], ['tog', .0930, .0050, 'HUD', 'ON', 'OFF'], ['tog', .0930, -.0300, 'CAMERA', 'ON', 'OFF'],
    ['hole', .1140, -.0960, .0480, .0560, .006, 'wpn'], ['knob', .0980, -.1500, .0060, .010, ''], ['knob', .1260, -.1500, .0060, .010, ''],
    ['slab', .2070, -.1120, .1240, .1020, 'k'], ['plane', RING.u, RING.v, .0340], ...ring, ...[['sam', 'SAM'], ['aaa', 'AAA'], ['ai', 'AIR'], ['cw', 'GUIDE']].map(([id, t], i) => ['lamp', .1590, -.0880 - i * .0160, .0220, .0125, id, t, RED]),
    ...screws(both([[.262, .044], [.262, -.0190], [.218, .1260], [.244, -.178], [.0820, .1200]])),
  ],
  // the weapons panel under the sight
  ufc: [
    ['gtog', -.0480, .0050, 'MASTER ARM', 'ON', 'SAFE'], ['txt', .0050, .0290, 3.4, 'ACM'], ['btn', -.0190, .0090, .0170, .0130, 'SW\nCOOL', 'k'], ['btn', .0020, .0090, .0170, .0130, 'MSL\nPREP', 'k'], ['btn', .0230, .0090, .0170, .0130, 'MSL\nMODE', 'k'], ['btn', .0490, .0090, .0200, .0180, 'JETT', 'r'],
    ...[['lock', 'LOCK', GRN], ['shoot', 'SHOOT', AMB], ['strobe', 'MISSILE', RED]].map((l, i) => ['lamp', (i - 1) * .0360, -.0235, .0325, .0125, ...l]), ...screws(both([[.0600, .0300], [.0600, -.0300]])),
  ],
  ...Object.fromEntries(['wl', 'wr', 'ped', 'cl', 'cr'].map((k) => [k, own(I18[k])])),
};
// needles: panel, u, v, length, turn at zero and at full (degrees, clockwise from the top), what it shows
export const NEEDLES = [
  ['main', -.1500, .0850, .0200, 0, 330, 'ias'], ['main', -.2110, .0760, .0160, -130, 130, 'ralt'], ['main', -.1500, .0170, .0205, 0, 360, 'alt'], ['main', -.2200, .0170, .0190, -120, 120, 'sweep'], ['main', -.1500, -.0480, .0180, -270, 90, 'vvi'], ['main', -.2200, -.0480, .0170, -130, 130, 'aoa'],
  ['main', .2020, .0850, .0160, -130, 130, 'fuel'], ['main', .1420, .0220, .0130, 0, 360, 'min'], ['main', .1420, .0220, .0090, 0, 360, 'hour'], ['main', .1420, -.0230, .0122, -120, 120, 'cab'],
  ['wr', .0640, .0440, .0165, -120, 120, 'hya'], ['wr', .0640, .0440, .0130, -120, 120, 'hyb'], ['wr', -.0680, -.0430, .0150, 0, 360, 'min'], ['wr', -.0680, -.0430, .0105, 0, 360, 'hour'], ['wr', -.0160, -.0430, .0145, -120, 120, 'cab'], ['cr', 0, .335, .0150, -100, 100, 'volt'],
];
export const LIGHTS = [...Object.values(ITEMS).flat().filter((i) => i[0] === 'lamp').map((i) => [i[5], i[6], i[7]]), ['win', '', WHT]];
// printed besides the panels: the round button on the left wall, and the pale glass of the two windows
export function extra(g, text) { const x = 1690, y = 900, w = 160, r = w / 2; g.fillStyle = '#8d1613'; g.fillRect(x, y, w, w); g.strokeStyle = '#e8e6da'; g.lineWidth = 7; g.beginPath(); g.arc(x + r, y + r, r * .80, 0, 7); g.stroke(); text('FLARE', x + r, y + r, 42, '#f4f2e8', 700);
  const i = LIGHTS.length - 1, X = LAMPS[0] + (i % 10) * 70, Y = LAMPS[1] + (i / 10 | 0) * 40, q = g.createLinearGradient(X, Y, X, Y + 40); q.addColorStop(0, '#8f9691'); q.addColorStop(1, '#434a4b'); g.fillStyle = q; g.fillRect(X, Y, 70, 40); }
