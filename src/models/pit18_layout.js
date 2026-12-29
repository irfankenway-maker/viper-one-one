// The F/A-18E's cockpit, in the same words as pit_layout.js (the F-16's): places in metres from the pilot's eye (x right, y up, z back).
// Three readers: tools/pit18.py builds the shapes, tools/pit_paint.mjs prints the labels, cockpit18.js moves the needles, screens and lights.
const D = Math.PI / 180;
// a panel: its middle, how far it leans back, how far it turns to the pilot, its size, and its place on the printed sheet (x, y, pixels per metre)
export const PANELS = {
  main: { at: [0, -.350, -.622], lean: 15, turn: 0, u: [-.318, .318], v: [-.185, .152], px: [0, 0, 1720], poly: [[-.280, -.185], [.280, -.185], [.318, -.120], [.318, .098], [.262, .152], [-.262, .152], [-.318, .098], [-.318, -.120]] },
  ufc: { at: [0, -.286, -.596], lean: 17, turn: 0, u: [-.076, .076], v: [-.068, .068], px: [1110, 0, 3000] },
  hbox: { at: [0, -.1800, -.5700], lean: 3, turn: 0, u: [-.1010, .1010], v: [-.0240, .0240], px: [620, 1140, 3400], hue: '#6f6a62' },
  wl: { at: [-.386, -.505, -.545], lean: 42, turn: 20, u: [-.100, .100], v: [-.090, .090], px: [1580, 0, 2200], pale: 1 },
  wr: { at: [.386, -.505, -.545], lean: 42, turn: -20, u: [-.100, .100], v: [-.090, .090], px: [0, 650, 2200], pale: 1 },
  ped: { at: [0, -.542, -.535], lean: 14, turn: 0, u: [-.085, .085], v: [-.170, 0], px: [450, 650, 2200], pale: 1 },
  cl: { at: [-.362, -.566, -.050], lean: 90, turn: 0, roll: -6, u: [-.095, .095], v: [-.260, .390], px: [0, 1056, 1500] },
  cr: { at: [.362, -.566, -.050], lean: 90, turn: 0, roll: 6, u: [-.095, .095], v: [-.260, .390], px: [300, 1056, 1500] },
};
export const SHEET = 2048, WHITE = [1820, 420, 64, 64], LAMPS = [1110, 420, 700, 176], CARD = null, BALL = [1110, 610, 256, 512], CARDP = [1380, 610, 280, 384], DISP = [1690, 610, 160, 160];
// axes of a panel in cockpit space: u to the right, v up the face, n out of it
export function frame(p) { const a = p.lean * D, t = p.turn * D, r = (p.roll || 0) * D, ct = Math.cos(t), st = Math.sin(t), ca = Math.cos(a), sa = Math.sin(a); let u = [ct, 0, -st], v = [-st * sa, ca, -ct * sa], n = [st * ca, sa, ct * ca]; if (r) { const c = Math.cos(r), s = Math.sin(r), U = u.map((q, i) => q * c + n[i] * s), N = n.map((q, i) => q * c - u[i] * s); u = U; n = N; } return { o: p.at, u, v, n }; }
export const at = (k, u, v, d = 0) => { const f = frame(PANELS[k]); return f.o.map((q, i) => q + f.u[i] * u + f.v[i] * v + f.n[i] * d); };
const screws = (L) => L.map(([u, v]) => ['scr', u, v]), both = (L) => L.flatMap(([u, v]) => [[-u, v], [u, v]]), RED = '#ff4a30', AMB = '#ffb020', GRN = '#59e07a';
const col = (u, L) => L.map(([v, h, id, t, c]) => ['lamp', u, v - .025, .0290, h, id, t, c]);
// kinds as in pit_layout.js
export const ITEMS = {
  main: [
    ['mfd', -.188, .046, 'l', 1.16], ['mfd', .188, .046, 'r', 1.16], ['mfd', 0, -.1020, 'c'],
    ...col(-.2950, [[.076, .017, 'firel', 'FIRE\nLEFT', RED], [.055, .017, 'caut', 'MASTER\nCAUTION', AMB], [.0375, .0105, 'bll', 'L BLEED', RED], [.0255, .0105, 'blr', 'R BLEED', RED], [.0135, .0105, 'spd', 'SPD BRK', GRN], [.0015, .0105, 'stby', 'STBY', AMB], [-.0105, .0105, 'low', 'ALT LOW', RED]]),
    ...col(.2950, [[.076, .017, 'firer', 'FIRE\nRIGHT', RED], [.055, .017, 'apu', 'APU\nFIRE', RED], [.0375, .0105, 'msl', 'MISSILE', RED], [.0255, .0105, 'sam', 'SAM', RED], [.0135, .0105, 'ai', 'AI', RED], [.0015, .0105, 'aaa', 'AAA', RED], [-.0105, .0105, 'cw', 'CW', RED]]),
    ['hole', -.186, -.0840, .128, .074, .006, 'ifei'], ...['MODE', 'QTY', '\u25b2', '\u25bc', 'ZONE', 'ET'].map((t, i) => ['btn', -.2385 + i * .0210, -.1420, .0155, .0110, t, 'k']), ['knob', -.2850, -.0840, .0080, .013, 'BRT'], ['txt', -.186, -.1610, 4.2, 'ENGINE   FUEL   TIME'],
    ['dial', .1290, -.0700, .0245, 'sai'], ['knob', .1650, -.0980, .0060, .012, ''], ['dial', .2170, -.0690, .0290, 'rwr'], ['knob', .2760, -.0575, .0065, .011, 'INT'], ['tog', .2760, -.0930, 'BIT', '', ''],
    ['dial', .1300, -.1385, .0195, 'ias'], ['dial', .1810, -.1385, .0195, 'alt'], ['dial', .2320, -.1385, .0195, 'vvi'],
    ...[-1, 1].flatMap((q) => [['knob', q * .188, .1430, .0058, .010, ''], ...[-2, -1, 1, 2].map((i) => ['btn', q * .188 + i * .0190, .1425, .0120, .0090, '', 'k'])]),
    ...screws(both([[.306, .100], [.306, -.026], [.262, .143], [.090, -.045], [.306, -.115], [.272, -.176], [.090, -.176]])), ['line', -.318, -.0425, -.095, -.0425], ['line', .095, -.0425, .318, -.0425],
  ],
  ufc: [
    ['hole', -.0215, .0440, .078, .0150, .004, 'pad'], ...[0, 1, 2, 3, 4].map((i) => ['hole', .0505, .0440 - i * .0172, .0400, .0135, .004, 'opt' + i]), ...[0, 1, 2, 3, 4].map((i) => ['btn', .0235, .0440 - i * .0172, .0085, .0100, '', 'k']),
    ...['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'ENT'].map((a, i) => ['btn', -.0560 + (i % 3) * .0210, .0255 - (i / 3 | 0) * .0166, .0175, .0140, a, 'k']),
    ...['A/P', 'IFF', 'TCN', 'ILS', 'D/L', 'BCN', 'ON\nOFF'].map((t, i) => ['btn', -.0600 + i * .0200, -.0420, .0165, .0100, t, 'k']),
    ['knob', -.0600, -.0575, .0068, .011, ''], ['knob', -.0340, -.0575, .0046, .009, ''], ['knob', -.0120, -.0575, .0046, .009, ''], ['tog', .0120, -.0570], ['knob', .0340, -.0575, .0046, .009, ''], ['knob', .0600, -.0575, .0068, .011, ''],
    ['txt', -.0470, -.0505, 2.7, 'COMM 1'], ['txt', .0470, -.0505, 2.7, 'COMM 2'], ...screws(both([[.0715, .0635], [.0715, -.0640]])),
  ],
  // the grey box over the keypad
  hbox: [['lamp', .0620, .0060, .0150, .0085, 'go', 'GO', GRN], ['lamp', .0620, -.0095, .0150, .0085, 'nogo', 'NO GO', AMB], ['tog', .0860, .0040, '', '', ''], ['txt', .0860, -.0125, 3.0, 'BIT'], ['line', -.1010, .0125, .0500, .0125], ...screws([[.0100, -.0170], [.0420, -.0170], [-.0900, -.0170]])],
  wl: [
    ['slab', -.0480, .0420, .092, .078, 'k'], ['slab', .0490, .0420, .092, .078, 'k'], ['slab', 0, -.0450, .190, .080, 'k'],
    ['gear', .0720, .0400], ['lamp', .0260, .0640, .0160, .0100, 'gear', 'NOSE', GRN], ['lamp', .0160, .0500, .0160, .0100, 'gearl', 'LEFT', GRN], ['lamp', .0360, .0500, .0160, .0100, 'gearr', 'RIGHT', GRN], ['lamp', .0160, .0320, .0160, .0100, 'half', 'HALF', GRN], ['lamp', .0360, .0320, .0160, .0100, 'full', 'FULL', AMB], ['txt', .0260, .0170, 4.4, 'LDG GEAR'],
    ['tog', -.0780, .0480, 'LAUNCH BAR', 'EXTEND', 'RETRACT'], ['tog', -.0480, .0480, 'FLAP', 'AUTO', 'FULL'], ['tog', -.0190, .0480, 'LIGHT', 'ON', 'OFF'], ['txt', -.0480, .0120, 4.4, 'CARRIER    FIELD'],
    ['rbtn', -.0740, -.0400, .0125, '', 'r'], ['txt', -.0740, -.0190, 4.2, 'EMERG\nJETT'], ['haz', -.0340, -.0400, .0300, .0300], ['knob', -.0340, -.0400, .0105, .014, ''], ['txt', -.0340, -.0190, 4.2, 'SEL JETT'], ['tog', .0080, -.0430, 'ANTI SKID', 'ON', 'OFF'], ['tog', .0390, -.0430, 'HOOK', 'CARRIER', 'FIELD'], ['tog', .0700, -.0430, 'SPIN', 'RCVY', 'NORM'],
    ...screws(both([[.0900, .0830], [.0920, -.0830], [.0920, .0000]])),
  ],
  wr: [
    ['slab', -.0350, .0420, .118, .078, 'k'], ['slab', .0640, .0420, .060, .078, 'k'], ['slab', 0, -.0450, .190, .080, 'k'],
    ...['CK SEAT', 'APU ACC', 'BATT SW', 'FCS HOT', 'GEN TIE', 'EXT TANK', 'FUEL LO', 'FCES', 'INLET', 'L GEN', 'R GEN', 'HYD'].map((t, i) => ['lamp', -.0710 + (i % 3) * .0360, .0680 - (i / 3 | 0) * .0175, .0330, .0145, 'c' + i, t, AMB]),
    ['dial', .0640, .0440, .0225, 'hya'], ['txt', .0640, .0130, 4.2, 'HYD PRESS'],
    ['dial', -.0680, -.0430, .0210, 'clock'], ['dial', -.0160, -.0430, .0210, 'cab'], ['tog', .0260, -.0430, 'L GEN', 'NORM', 'OFF'], ['tog', .0520, -.0430, 'BATT', 'ON', 'OFF'], ['tog', .0780, -.0430, 'R GEN', 'NORM', 'OFF'],
    ...screws(both([[.0900, .0830], [.0920, -.0830], [.0920, .0000]])),
  ],
  ped: [
    ['slab', 0, -.0390, .156, .066, 'k'], ['slab', 0, -.1210, .156, .084, 'k'], ['txt', 0, -.0120, 5, 'ECM'], ['knob', -.0520, -.0420, .0105, .014, 'MODE', ['OFF', 'STBY', 'REC', 'XMIT']], ['tog', -.0100, -.0420, 'DISPENSER', 'ON', 'OFF'], ['btn', .0220, -.0420, .0160, .0130, 'JETT', 'r'], ['tog', .0550, -.0420, 'AUX', 'REL', 'NORM'],
    ['vent', -.0400, -.1200, .020], ['vent', .0400, -.1200, .020], ['txt', 0, -.0890, 5, 'RUDDER PEDAL ADJ'], ...screws(both([[.0720, -.0120], [.0720, -.0670], [.0720, -.0860], [.0720, -.1560]])),
  ],
  cl: [
    ['txt', .064, .320, 7, 'MAX'], ['txt', .064, .245, 7, 'MIL'], ['txt', .064, .165, 7, 'IDLE'], ['slot', .024, .235, .014, .17], ['slot', -.010, .235, .014, .17],
    ['tog', -.070, .345, 'GEN TIE', 'NORM', 'RESET'], ['btn', -.032, .355, .016, .016, 'FIRE\nTEST', 'k'], ['knob', .066, .360, .011, .015, 'TRIM', ['L', 'R']], ['knob', -.066, .290, .011, .015, 'OXY', ['OFF', 'ON']], ['tog', -.066, .215, 'PROBE', 'EXT', 'RETR'],
    ['plate', 0, .092, .176, .070, .004], ['txt', 0, .120, 6, 'FUEL'], ['tog', -.064, .088, 'PROBE', 'EXTEND', 'RETR'], ['tog', -.022, .088, 'EXT TANKS', 'STOP', 'NORM'], ['tog', .022, .088, 'DUMP', 'ON', 'OFF'], ['gtog', .064, .088, 'EMERG', 'ON', 'OFF'],
    ['plate', 0, .006, .176, .080, .004], ['txt', 0, .038, 6, 'FLIGHT CONTROLS'], ['btn', -.060, .004, .018, .018, 'FCS\nRESET', 'k'], ['knob', -.015, .002, .014, .017, 'RUD TRIM', ['L', 'R']], ['gtog', .032, .002, 'GAIN', 'ORIDE', 'NORM'], ['btn', .066, .004, .018, .018, 'T/O\nTRIM', 'k'],
    ['plate', 0, -.084, .176, .080, .004], ['txt', 0, -.052, 6, 'VOLUME'], ...['ICS', 'RWR', 'WPN', 'TCN', 'MIDS', 'AUX'].map((t, i) => ['knob', -.066 + i * .0265, -.090, .0085, .014, t]),
    ['plate', 0, -.185, .176, .090, .004], ['txt', 0, -.148, 6, 'EXTERIOR LIGHTS'], ['knob', -.050, -.190, .012, .015, 'POSITION', ['OFF', 'BRT']], ['tog', 0, -.190, 'STROBE', 'BRT', 'DIM'], ['knob', .050, -.190, .012, .015, 'FORMATION', ['OFF', 'BRT']],
    ...screws(both([[.089, .382], [.089, .300], [.089, .150], [.089, .049], [.089, -.040], [.089, -.134], [.089, -.240]])), ...[.133, .049, -.040, -.134, -.236].map((v) => ['line', -.095, v, .095, v]),
  ],
  cr: [
    ['txt', 0, .376, 6, 'ELECTRICAL'], ['tog', -.060, .345, 'L GEN', 'NORM', 'OFF'], ['dial', 0, .335, .022, 'volt'], ['tog', .060, .345, 'R GEN', 'NORM', 'OFF'],
    ['plate', 0, .240, .176, .110, .004], ['txt', 0, .286, 6, 'AIR'], ['knob', -.055, .240, .013, .016, 'BLEED AIR', ['OFF', 'L', 'BOTH', 'R']], ['knob', 0, .240, .013, .016, 'MODE', ['OFF', 'AUTO', 'MAN']], ['knob', .055, .240, .013, .016, 'CABIN TEMP', ['COLD', 'HOT']], ['tog', -.030, .203], ['tog', .030, .203],
    ['plate', 0, .130, .176, .090, .004], ['txt', 0, .167, 6, 'INTERIOR LIGHTS'], ...['CONSOLES', 'INST', 'FLOOD', 'WARN', 'CHART'].map((t, i) => ['knob', -.066 + i * .033, .126, .010, .015, t, ['OFF', 'BRT']]),
    ['plate', 0, .025, .176, .098, .004], ['txt', 0, .066, 6, 'SENSORS'], ['tog', -.066, .025, 'FLIR', 'ON', 'STBY'], ['gtog', -.030, .025, 'LASER', 'ARM', 'SAFE'], ['knob', .016, .022, .013, .017, 'RADAR', ['OFF', 'STBY', 'OPR', 'EMER']], ['knob', .062, .022, .013, .017, 'INS', ['OFF', 'CV', 'GND', 'NAV', 'IFA']],
    ['plate', 0, -.085, .176, .100, .004], ['txt', 0, -.043, 6, 'KY-58'], ['knob', -.050, -.090, .013, .016, 'MODE', ['P', 'C', 'LD', 'RV']], ['knob', 0, -.090, .013, .016, 'FILL', ['Z', '1', '2', '3', '4', '5', '6']], ['knob', .050, -.090, .013, .016, 'POWER', ['OFF', 'ON']],
    ['plate', 0, -.195, .176, .096, .004], ['txt', 0, -.155, 6, 'DEFOG'], ['wheel', 0, -.200, ''], ...screws(both([[.089, .382], [.089, .300], [.089, .180], [.089, .080], [.089, -.030], [.089, -.140], [.089, -.248]])), ...[.300, .180, .078, -.030, -.140].map((v) => ['line', -.095, v, .095, v]),
  ],
};
// the rim of the shield (its edge near the pilot, and where it meets the panel), right half, from the middle outwards and down: rounder than the F-16's
export const LIP = [[0, -.1530, -.5850], [.1500, -.1540, -.5850], [.2150, -.1740, -.5800], [.2820, -.2320, -.5700], [.3300, -.2980, -.5600], [.3500, -.3600, -.5480], [.3420, -.4500, -.5300]], INN = [[0, -.2080, -.6700], [.1900, -.2080, -.6700], [.2580, -.2100, -.6680], [.3170, -.2500, -.6520], [.3230, -.3100, -.6340], [.3260, -.3650, -.6180], [.3220, -.4600, -.5930]];
// the round front bow: inner radius sideways and upwards, height of its middle, how far it stands ahead of the eye at the top and at the bottom, its legs
export const BOW = { x: .338, y: .351, c: -.264, zt: -.420, zb: -.475, foot: [.336, -.455], w: .050 };
export function bow(a, r = 0, d = 0) { // a: 0 right leg's top, 90 the highest point; below 0 or above 180 down the legs (90 more is the foot). r: outwards, d: towards the pilot
  const s = a > 90 ? -1 : 1, b = a > 90 ? 180 - a : a; let x, y, nx, ny; if (b >= 0) { const c = Math.cos(b * D), q = Math.sin(b * D); x = BOW.x * c; y = BOW.c + BOW.y * q; nx = c; ny = q; } else { const t = Math.min(1, -b / 90), k = t * t * (3 - 2 * t); y = BOW.c + (BOW.foot[1] - BOW.c) * t; x = BOW.x + (BOW.foot[0] - BOW.x) * k; nx = 1; ny = 0; }
  const k = (y + ny * r - BOW.foot[1]) / (BOW.c + BOW.y - BOW.foot[1]); return [s * (x + nx * r), y + ny * r, BOW.zb + (BOW.zt - BOW.zb) * k + d]; }
// the small box with lights on the bow, upper right, turned to the eye
export const BOXP = (() => { const o = bow(70, .034, .090), n = o.map((q) => -q / Math.hypot(...o)), h = Math.hypot(n[0], n[2]), u = [n[2] / h, 0, -n[0] / h], v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]; return { o, u, v, n, w: .021, h: .034 }; })();
export const BOX = [['lock', 'LOCK', GRN], ['shoot', 'SHOOT', AMB], ['strobe', 'MISSILE', RED]];
// needles: panel, u, v, length, turn at zero and at full (degrees, clockwise from the top), what it shows
export const NEEDLES = [
  ['main', .1300, -.1385, .0145, 0, 330, 'ias'], ['main', .1810, -.1385, .0155, 0, 360, 'alt'], ['main', .2320, -.1385, .0150, -270, 90, 'vvi'], ['wr', .0640, .0440, .0165, -120, 120, 'hya'], ['wr', .0640, .0440, .0130, -120, 120, 'hyb'], ['wr', -.0680, -.0430, .0150, 0, 360, 'min'], ['wr', -.0680, -.0430, .0105, 0, 360, 'hour'], ['wr', -.0160, -.0430, .0145, -120, 120, 'cab'], ['cr', 0, .335, .0150, -100, 100, 'volt'],
];
// the glass of the head-up display: the same place and size as in the F-16, so that hud.js fits both. arc: how much its flat top stands above them. HEX: where the posts end (part of the height) and half the width of the flat top
export const HUDG = { bl: [-.0838, -.1445, -.6904], br: [.0838, -.1445, -.6904], tl: [-.0913, .0289, -.6230], tr: [.0913, .0289, -.6230], arc: .0195 };
export const HEX = [.60, .0400];
export const STICK = [0, -.585, -.310], THROT = [-.336, -.560, -.250], TURN = 35; // TURN: the right hand comes in from the side
// the three signs left of the glass: too slow, right, too fast
export const INDEXP = { x: .1130, y: -.1180, z: -.6900, w: .0170, h: .0440 };
export const INDEX = [[-1, 1, 'aoa1', '\u2228', GRN], [-1, 0, 'aoa2', 'O', AMB], [-1, -1, 'aoa3', '\u2227', RED]];
export const LIGHTS = [...Object.values(ITEMS).flat().filter((i) => i[0] === 'lamp').map((i) => [i[5], i[6], i[7]]), ...BOX, ...INDEX.map(([, , id, t, c]) => [id, t, c])];
// printed besides the panels: the round button on the left wall
export function extra(g, text) { const [x, y, w] = DISP, r = w / 2; g.fillStyle = '#8d1613'; g.fillRect(x, y, w, w); g.strokeStyle = '#e8e6da'; g.lineWidth = 7; g.beginPath(); g.arc(x + r, y + r, r * .80, 0, 7); g.stroke(); text('DISP', x + r, y + r, 50, '#f4f2e8', 700); }
