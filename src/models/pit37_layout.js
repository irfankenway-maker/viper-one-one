// The Su-37's cockpit, in the same words as pit_layout.js (the F-16's): places in metres from the pilot's eye (x right, y up, z back).
// Three readers: tools/pit37.py builds the shapes, tools/pit_paint.mjs prints the labels, cockpit37.js moves the needles, the screen and lights.
// The side consoles, the seat's surroundings and the axes are the F/A-18E's, with this jet's colour and words.
import { PANELS as P18, ITEMS as I18, HUDG, STICK, THROT, TURN } from './pit18_layout.js';
export { HUDG, STICK, THROT, TURN };
const D = Math.PI / 180, TEAL = '#56859a';
export const PANELS = {
  main: { ...P18.main, hue: TEAL, pale: 1, poly: [[-.255, -.185], [.255, -.185], [.276, -.120], [.276, .046], [.222, .135], [-.222, .135], [-.276, .046], [-.276, -.120]] },
  ufc: { at: [0, -.2190, -.7180], lean: 17, turn: 0, u: [-.066, .066], v: [-.036, .036], px: [1110, 0, 3400], hue: '#464c50', pale: 1 },
  ...Object.fromEntries(['wl', 'wr', 'ped', 'cl', 'cr'].map((k) => [k, { ...P18[k], hue: TEAL, pale: 1 }])),
};
export const SHEET = 2048, WHITE = [1820, 420, 64, 64], LAMPS = [1110, 420, 700, 176], CARD = [1690, 630, 256, 256], BALL = [1110, 630, 256, 512], CARDP = [1380, 630, 280, 384], DISP = [1690, 900, 160, 160];
export function frame(p) { const a = p.lean * D, t = p.turn * D, r = (p.roll || 0) * D, ct = Math.cos(t), st = Math.sin(t), ca = Math.cos(a), sa = Math.sin(a); let u = [ct, 0, -st], v = [-st * sa, ca, -ct * sa], n = [st * ca, sa, ct * ca]; if (r) { const c = Math.cos(r), s = Math.sin(r), U = u.map((q, i) => q * c + n[i] * s), N = n.map((q, i) => q * c - u[i] * s); u = U; n = N; } return { o: p.at, u, v, n }; }
export const at = (k, u, v, d = 0) => { const f = frame(PANELS[k]); return f.o.map((q, i) => q + f.u[i] * u + f.v[i] * v + f.n[i] * d); };
const screws = (L) => L.map(([u, v]) => ['scr', u, v]), both = (L) => L.flatMap(([u, v]) => [[-u, v], [u, v]]), RED = '#ff4a30', AMB = '#ffb020', GRN = '#59e07a', WHT = '#f4f2e6';
// words that belong to a carrier jet become this jet's own
const WORDS = { 'LAUNCH BAR': 'CHUTE', EXTEND: 'DROP', RETRACT: 'HOLD', HOOK: 'NOZZLES', CARRIER: 'MOVE', FIELD: 'FIXED', 'CARRIER    FIELD': 'FLAPS    CHUTE', 'SEL JETT': 'TANKS', FCES: 'NOZZLE', PROBE: 'REFUEL', 'KY-58': 'RADIO', FLIR: 'OPTICS', INS: 'NAV', CV: 'ALN' };
const own = (L) => L.map((i) => i.map((s) => typeof s === 'string' && WORDS[s] || s));
// the threat receiver: a small jet with a ring of eight lamps, the first one ahead, then clockwise
export const RING = { u: .1985, v: -.1350, w: .0470, h: .0285 };
const ring = Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return ['lamp', RING.u + Math.sin(a) * RING.w, RING.v + Math.cos(a) * RING.h, .0120, .0085, 's' + i, '\u25cf', i % 4 === 0 ? RED : AMB]; });
// kinds as in pit_layout.js, and crt: the thick black screen
export const ITEMS = {
  main: [
    // left: the black switch panel
    ['slab', -.1690, .0660, .178, .114, 'k'], ...[['RADAR', 'ON', 'STBY'], ['OPTICS', 'ON', 'OFF'], ['DATA', 'ON', 'OFF'], ['CHAFF', 'AUTO', 'MAN']].map((t, i) => ['tog', -.1960 + i * .0250, .1000, ...t]), ['gtog', -.0920, .1000, 'ARM', 'ON', 'SAFE'],
    ['knob', -.2280, .0620, .0095, .013, 'RANGE', ['5', '10', '20', '40']], ['knob', -.1960, .0620, .0070, .012, 'BRT'], ['gtog', -.1640, .0600, 'JETT', 'ON', 'SAFE'], ...[['GUN', 'FAST', 'SLOW'], ['FUZE', 'NOSE', 'TAIL']].map((t, i) => ['tog', -.1380 + i * .0230, .0600, ...t]), ['gtog', -.0920, .0600, 'EMERG', 'ON', 'OFF'],
    ['haz', -.2300, .0260, .0400, .0160], ...['NAV', 'AIR', 'GND', 'GUN', 'OFF'].map((t, i) => ['btn', -.1880 + i * .0235, .0260, .0200, .0130, t, i === 3 ? 'r' : 'k']),
    // round instruments
    ['dial', -.2140, -.0290, .0245, 'ias'], ['dial', -.1530, -.0290, .0245, 'alt'], ['adi', -.0690, -.0290, .0330], ['dial', .0050, -.0080, .0150, 'gee'], ['dial', .0540, -.0230, .0245, 'vvi'],
    ['dial', -.2140, -.0960, .0225, 'rpm'], ['dial', -.1560, -.0960, .0225, 'ftit'], ['dial', -.0690, -.1150, .0350, 'hsi'], ['dial', .0060, -.0550, .0165, 'clock'], ['dial', .0560, -.0880, .0230, 'fuel'],
    ['dial', .0050, -.1040, .0170, 'oil'], ['dial', -.2140, -.1520, .0185, 'hya'], ['dial', -.1610, -.1520, .0185, 'noz'], ['dial', .0100, -.1560, .0175, 'cab'], ['dial', .0580, -.1480, .0205, 'ralt'],
    ['knob', -.1040, -.1560, .0055, .010, ''], ['knob', -.0340, -.1560, .0055, .010, ''],
    // the strip of warning lights
    ...[['caut', 'CAUTION', AMB], ['firel', 'FIRE L', RED], ['firer', 'FIRE R', RED], ['low', 'ALT LOW', RED], ['spd', 'BRAKE', GRN], ['stby', 'NOZZLE', AMB], ['bll', 'HYD 1', RED], ['blr', 'HYD 2', RED], ['apu', 'FUEL', AMB]].map((l, i) => ['lamp', .1070, -.0100 - i * .0140, .0300, .0120, ...l]),
    // right: the radar, the small window with its keys, the threat receiver
    ['crt', .1660, .0660, .0860, .0860],
    ['hole', .1590, -.0410, .0480, .0560, .006, 'wpn'], ...Array.from({ length: 16 }, (_, i) => ['btn', .2030 + (i % 4) * .0180, -.0170 - (i / 4 | 0) * .0160, .0150, .0125, ['1', '2', '3', 'A', '4', '5', '6', 'B', '7', '8', '9', 'C', 'CLR', '0', 'ENT', 'D'][i], 'k']),
    ['slab', .1985, -.1350, .1470, .0800, 'k'], ['plane', RING.u, RING.v, .0340], ...ring, ['lamp', .1355, -.1130, .0200, .0110, 'sam', 'SAM', RED], ['lamp', .1355, -.1270, .0200, .0110, 'aaa', 'AAA', RED], ['lamp', .1355, -.1410, .0200, .0110, 'ai', 'AIR', RED], ['lamp', .1355, -.1550, .0200, .0110, 'cw', 'GUIDE', RED],
    ...screws(both([[.262, .044], [.262, .0040], [.262, -.0840], [.244, -.175], [.120, -.178]])),
  ],
  ufc: [
    ['knob', -.0450, .0080, .0115, .015, 'MODE', ['A', 'M', 'B', 'S']], ['txt', 0, .0290, 3.4, 'SIGHT'], ['tog', -.0180, .0060, 'NIGHT', 'ON', 'OFF'], ['tog', .0040, .0060, 'TEST', 'ON', 'OFF'], ['knob', .0420, .0130, .0095, .013, 'BRT', ['', '', '', '', '']],
    // what the weapons say
    ...[['lock', 'LOCK', GRN], ['shoot', 'SHOOT', AMB], ['strobe', 'MISSILE', RED]].map((l, i) => ['lamp', (i - 1) * .0360, -.0235, .0325, .0125, ...l]), ...screws(both([[.0600, .0300], [.0600, -.0300]])),
  ],
  ...Object.fromEntries(['wl', 'wr', 'ped', 'cl', 'cr'].map((k) => [k, own(I18[k])])),
};
// the edge over the panel: straight cuts, as the panel itself, right half from the middle outwards and down
export const LIP = [[0, -.1520, -.6980], [.1650, -.1520, -.6980], [.2420, -.1660, -.6930], [.3160, -.2500, -.6700], [.3260, -.3300, -.6450], [.3140, -.4000, -.6150]], INN = [[0, -.1680, -.7715], [.1800, -.1680, -.7715], [.2260, -.1710, -.7705], [.2810, -.2570, -.7480], [.2850, -.3100, -.7340], [.2800, -.4000, -.7090]];
// the round front bow: slimmer and wider than the F/A-18E's, so that more of the sky is glass
export const BOW = { x: .336, y: .246, c: -.105, zt: -.405, zb: -.510, foot: [.372, -.402], w: .032 };
export function bow(a, r = 0, d = 0) { // a: 0 right leg's top, 90 the highest point; below 0 or above 180 down the legs (90 more is the foot). r: outwards, d: towards the pilot
  const s = a > 90 ? -1 : 1, b = a > 90 ? 180 - a : a; let x, y, nx, ny; if (b >= 0) { const c = Math.cos(b * D), q = Math.sin(b * D); x = BOW.x * c; y = BOW.c + BOW.y * q; nx = c; ny = q; } else { const t = Math.min(1, -b / 90), k = t * t * (3 - 2 * t); y = BOW.c + (BOW.foot[1] - BOW.c) * t; x = BOW.x + (BOW.foot[0] - BOW.x) * k; nx = 1; ny = 0; }
  const k = (y + ny * r - BOW.foot[1]) / (BOW.c + BOW.y - BOW.foot[1]); return [s * (x + nx * r), y + ny * r, BOW.zb + (BOW.zt - BOW.zb) * k + d]; }
// the two small lit windows beside the sight's panel
export const WINP = { x: .0860, y: -.2190, z: -.7040, w: .0170, h: .0400 };
// needles: panel, u, v, length, turn at zero and at full (degrees, clockwise from the top), what it shows
export const NEEDLES = [
  ['main', -.2140, -.0290, .0180, 0, 330, 'ias'], ['main', -.1530, -.0290, .0190, 0, 360, 'alt'], ['main', .0050, -.0080, .0108, -150, 150, 'gee'], ['main', .0540, -.0230, .0185, -270, 90, 'vvi'], ['main', -.2140, -.0960, .0165, -150, 150, 'rpm'], ['main', -.2140, -.0960, .0125, -150, 150, 'rpm2'], ['main', -.1560, -.0960, .0165, -135, 135, 'ftit'], ['main', .0560, -.0880, .0165, -130, 130, 'fuel'],
  ['main', .0060, -.0550, .0125, 0, 360, 'min'], ['main', .0060, -.0550, .0085, 0, 360, 'hour'], ['main', .0050, -.1040, .0120, -135, 135, 'oil'], ['main', -.2140, -.1520, .0130, -120, 120, 'hya'], ['main', -.2140, -.1520, .0100, -120, 120, 'hyb'], ['main', -.1610, -.1520, .0130, -135, 135, 'noz'], ['main', .0100, -.1560, .0125, -120, 120, 'cab'], ['main', .0580, -.1480, .0150, -130, 130, 'ralt'],
  ['wr', .0640, .0440, .0165, -120, 120, 'hya'], ['wr', .0640, .0440, .0130, -120, 120, 'hyb'], ['wr', -.0680, -.0430, .0150, 0, 360, 'min'], ['wr', -.0680, -.0430, .0105, 0, 360, 'hour'], ['wr', -.0160, -.0430, .0145, -120, 120, 'cab'], ['cr', 0, .335, .0150, -100, 100, 'volt'],
];
export const WIN = ['win', '', WHT];
export const LIGHTS = [...Object.values(ITEMS).flat().filter((i) => i[0] === 'lamp').map((i) => [i[5], i[6], i[7]]), WIN];
// printed besides the panels: the round button on the left wall, and the pale glass of the two windows
export function extra(g, text) { const [x, y, w] = DISP, r = w / 2; g.fillStyle = '#8d1613'; g.fillRect(x, y, w, w); g.strokeStyle = '#e8e6da'; g.lineWidth = 7; g.beginPath(); g.arc(x + r, y + r, r * .80, 0, 7); g.stroke(); text('FLARE', x + r, y + r, 42, '#f4f2e8', 700);
  const i = LIGHTS.length - 1, X = LAMPS[0] + (i % 10) * 70, Y = LAMPS[1] + (i / 10 | 0) * 40, q = g.createLinearGradient(X, Y, X, Y + 40); q.addColorStop(0, '#cfd6d2'); q.addColorStop(1, '#6d7778'); g.fillStyle = q; g.fillRect(X, Y, 70, 40); }
