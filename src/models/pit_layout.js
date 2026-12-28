// Where everything is in the cockpit, in metres from the pilot's eye (x right, y up, z back).
// One list for three readers: tools/pit.py builds the shapes, tools/pit_paint.mjs prints the labels, cockpit.js moves the needles and lights.
const D = Math.PI / 180;
// a panel: its middle, how far it leans back, how far it turns to the pilot, its size, and its place on the printed sheet (x, y, pixels per metre)
export const PANELS = {
  main: { at: [0, -.366, -.785], lean: 17.4, turn: 0, u: [-.285, .285], v: [-.095, .185], px: [0, 0, 2000] },
  icp: { at: [0, -.219, -.673], lean: 19, turn: 0, u: [-.1, .1], v: [-.071, .071], px: [1330, 0, 2600] },
  ped: { at: [0, -.350, -.724], lean: 18.3, turn: 0, u: [-.10, .10], v: [-.340, 0], px: [1288, 560, 2400], pale: 1 },
  ded: { at: [.1495, -.1745, -.6700], lean: 14, turn: -5, u: [-.0503, .0503], v: [-.0224, .0224], px: [1500, 1400, 2100] },
  wl: { at: [-.3063, -.3795, -.7156], lean: 16, turn: 18, u: [-.070, .060], v: [-.130, .120], px: [700, 560, 2200], poly: [[-.004, .112], [.047, .098], [.046, .02], [.024, -.116], [-.050, -.104], [-.050, -.075], [-.012, .03]], rim: [[-.010, .118], [.055, .103], [.055, .02], [.036, -.128], [-.058, -.112], [-.058, -.07], [-.020, .03]] },
  wr: { at: [.3021, -.3881, -.7127], lean: 16, turn: -18, u: [-.065, .070], v: [-.130, .120], px: [994, 560, 2100], pale: 1, poly: [[-.056, .114], [-.012, .114], [.018, .04], [.062, -.09], [.066, -.125], [-.032, -.125], [-.040, 0]] },
  al: { at: [-.3449, -.4982, -.5905], lean: 42, turn: 8, u: [-.115, .075], v: [-.135, .065], px: [700, 1130, 2100], poly: [[-.053, .061], [.071, .046], [.060, -.135], [-.114, -.135], [-.104, -.040]], rim: [[-.058, .072], [.106, .052], [.092, -.140], [-.118, -.140], [-.110, -.040]] },
  ar: { at: [.3474, -.4982, -.5905], lean: 42, turn: -8, u: [-.100, .110], v: [-.105, .070], px: [700, 1560, 1850], pale: 1, poly: [[-.096, .050], [.046, .066], [.108, -.040], [.108, -.105], [-.092, -.105]] },
  cl: { at: [-.392, -.566, -.050], lean: 90, turn: 0, roll: -7, u: [-.095, .095], v: [-.390, .390], px: [0, 560, 1800] },
  cr: { at: [.392, -.566, -.050], lean: 90, turn: 0, roll: 7, u: [-.095, .095], v: [-.390, .390], px: [350, 560, 1800] },
};
export const SHEET = 2048, WHITE = [1100, 1400, 64, 64], CARD = [1780, 560, 256, 256], BALL = [1780, 824, 256, 512], LAMPS = [1330, 376, 700, 176];
// axes of a panel in cockpit space: u to the right, v up the face, n out of it
export function frame(p) { const a = p.lean * D, t = p.turn * D, r = (p.roll || 0) * D, ct = Math.cos(t), st = Math.sin(t), ca = Math.cos(a), sa = Math.sin(a); let u = [ct, 0, -st], v = [-st * sa, ca, -ct * sa], n = [st * ca, sa, ct * ca]; if (r) { const c = Math.cos(r), s = Math.sin(r), U = u.map((q, i) => q * c + n[i] * s), N = n.map((q, i) => q * c - u[i] * s); u = U; n = N; } return { o: p.at, u, v, n }; }
export const at = (k, u, v, d = 0) => { const f = frame(PANELS[k]); return f.o.map((q, i) => q + f.u[i] * u + f.v[i] * v + f.n[i] * d); };
const screws = (L) => L.map(([u, v]) => ['scr', u, v]);
// kinds: scr u v | knob u v r h label marks | tog u v label up down | gtog (red guard) | btn u v w h text style | dial u v r face | lamp u v w h id text colour | rbtn u v r text style (round) | wknob (white knob) | slab u v w h (raised plate with screws) | plane, haz: printed only | txt u v size text align | plate u v w h depth | hole u v w h depth | line u0 v0 u1 v1 | mfd u v
export const ITEMS = {
  main: [
    ['mfd', -.187, .001, 'l'], ['mfd', .187, .001, 'r'],
    ['dial', -.1485, .1258, .042, 'rwr'], ['btn', -.2140, .1355, .0150, .0120, 'HAND\nOFF', 'k'], ['btn', -.2325, .1175, .0150, .0120, 'LAUNCH', 'k'], ['btn', -.2140, .1175, .0150, .0120, 'MODE', 'k'], ['btn', -.2510, .0985, .0150, .0120, 'SHIP\nU', 'k'], ['btn', -.2325, .0985, .0150, .0120, 'SYS\nTEST', 'k'], ['btn', -.2140, .0985, .0150, .0120, 'T', 'k'], ['knob', -.186, .0935, .005, .009, ''],
    ['dial', .1629, .0940, .021, 'sai'], ['knob', .1920, .0880, .0075, .013, 'PULL'], ['hole', .2304, .0960, .036, .017, .006, 'ff'], ['txt', .2304, .1105, 5.5, 'FUEL FLOW'], ['txt', .2304, .0820, 4.5, 'PPH'],
    ...screws([[-.262, .083], [.262, .083], [-.262, -.080], [.262, -.080], [-.262, .001], [.262, .001], [-.190, .160], [.140, .118], [.262, .118]]), ['line', -.262, .0845, -.110, .0845], ['line', .110, .0735, .262, .0735],
  ],
  ded: [['hole', 0, 0, .0925, .0345, .006, 'ded']],
  icp: [
    ...['COM\n1', 'COM\n2', 'IFF', 'LIST', 'A-A', 'A-G'].map((t, i) => ['rbtn', -.0687 + i * .02822, .0514, .0092, t]),
    ...[['1', 'T-ILS'], ['2', 'ALOW'], ['3', ''], ['4', 'STPT'], ['5', 'CRUS'], ['6', 'TIME'], ['7', 'MARK'], ['8', 'FIX'], ['9', 'A-CAL']].map(([a, b], i) => ['btn', -.0600 + (i % 3) * .0266, .0260 - (i / 3 | 0) * .0260, .0200, .0210, b ? b + '\n' + a : a, 'g']), ['btn', .0272, .0260, .0200, .0210, 'RCL', 'g'], ['btn', .0272, 0, .0200, .0210, 'ENTR', 'g'], ['btn', .0198, -.0260, .0200, .0210, 'M-SEL\n0', 'g'],
    ['wheel', -.0895, .0279, 'SYM', .046], ['wheel', -.0890, -.0330, 'BRT', .040], ['wheel', .0925, .0297, 'RET', .046], ['wheel', .0900, -.0330, 'CONT', .040],
    ['txt', -.0777, .0300, 5.8, 'S\nY\nM'], ['txt', -.0880, -.0020, 4, 'OFF'], ['txt', -.0755, -.0010, 5.8, 'I\nC\nP'], ['txt', -.0770, -.0310, 5.8, 'B\nR\nT'], ['txt', -.0750, -.0510, 4, 'OFF'], ['txt', .0765, .0355, 5.2, 'R\nE\nT'], ['txt', .0827, .0290, 5.2, 'D\nE\nP\nR'], ['txt', .0790, -.0240, 5.6, 'C\nO\nN\nT'],
    ['rbtn', .0650, .0204, .0078, 'WX', 'w'], ['btn', .0650, -.0095, .0125, .0265, '\u25b2\n\u25bc', 'g'], ['txt', .0520, -.0060, 5.8, 'F\nL\nI\nR'], ['line', .0525, .0390, .0525, .0110, 'w'], ['line', .0520, -.0230, .0520, -.0540, 'w'],
    ['btn', -.0600, -.0540, .0125, .0265, '\u25b2\n\u25bc', 'g'], ['tog', -.0200, -.0520], ['txt', -.0350, -.0520, 5.4, 'RTN'], ['txt', -.0038, -.0520, 5.4, 'SEQ'], ['txt', -.0200, -.0388, 7, '\u25b2'], ['txt', -.0200, -.0645, 7, '\u25bc'],
    ['tog', .0180, -.0520, '', '', '', 2], ['txt', .0190, -.0408, 4.6, 'DRIFT C/O'], ['txt', .0360, -.0520, 5.4, 'NORM'], ['txt', .0185, -.0650, 5.4, 'WARN RESET'], ['tog', .0625, -.0440, '', '', '', 2], ['txt', .0625, -.0310, 5.4, 'GAIN'], ['txt', .0760, -.0440, 5.4, 'LVL'], ['txt', .0625, -.0570, 5.4, 'AUTO'],
    ...screws([[-.0880, .0625], [.0920, .0625], [-.0850, -.0625], [.0865, -.0625]]),
  ],
  ped: [
    ['slab', 0, -.0480, .186, .088], ['slab', -.0700, -.1390, .046, .088], ['slab', 0, -.1390, .088, .092], ['slab', .0700, -.1390, .046, .088], ['slab', -.0730, -.2430, .046, .104], ['slab', 0, -.2430, .092, .104], ['slab', .0730, -.2430, .046, .104, 'd'], ['slab', 0, -.3180, .186, .036],
    ['dial', -.0461, -.0465, .0375, 'ias'], ['dial', .0454, -.0465, .0390, 'alt'], ['knob', -.0100, -.0800, .0060, .010, ''], ['knob', .0100, -.0800, .0060, .010, ''], ['tog', .0860, -.0790], ['txt', .0760, -.0790, 4, 'ELEC'], ['txt', -.0150, -.0690, 4, 'SET\nINDEX'],
    ['adi', 0, -.1390, .0300], ['tape', -.0690, -.1390, .0240, .0660, 'AOA'], ['tape', .0690, -.1390, .0240, .0660, 'VVI'], ['txt', -.0880, -.1330, 6.5, 'A\nO\nA'], ['txt', .0510, -.1330, 6.5, 'V\nV\nI'], ['dial', 0, -.2430, .0390, 'hsi'], ['knob', -.0390, -.2860, .0060, .012, ''], ['knob', .0390, -.2860, .0060, .012, ''],
    ['knob', .0560, -.2030, .0070, .014, ''], ['wknob', .0755, -.2420, .0105, .015, '', ['TEST', 'NORM', 'RSVR', 'INT\nWING', 'EXT\nWING', 'EXT\nCTR']], ['txt', .0535, -.2440, 5, 'F\nU\nE\nL\n \nQ\nT\nY'], ['txt', .0760, -.2720, 3.6, 'EXT FUEL TRANS'], ['vent', 0, -.3180, .014], ['knob', -.0600, -.3180, .009, .013, ''],
    ...screws([[-.0880, -.0090], [.0880, -.0090], [0, -.0090], [-.0880, -.0870], [-.0880, -.1010], [-.0520, -.1010], [.0520, -.1010], [.0880, -.1010], [-.0880, -.1770], [-.0520, -.1770], [.0520, -.1770], [.0880, -.1770], [-.0880, -.1960], [.0880, -.1960], [-.0880, -.2900], [.0880, -.2900], [-.0880, -.3310], [.0880, -.3310]]),
  ],
  wl: [
    ['txt', .0240, .0960, 4.6, 'RF'], ['tog', .0140, .0800], ['txt', .0140, .0935, 4, 'NORM'], ['txt', .0300, .0800, 4, 'QUIET'], ['txt', .0170, .0660, 4, 'SILENT'], ['txt', .0180, .0510, 5, 'ECM'], ['lamp', .0200, .0390, .0130, .0110, 'ecm', '\u25cf', '#59e07a'],
    ['txt', -.0020, .0420, 5, 'LASER\nARM'], ['tog', -.0060, .0220], ['txt', .0060, .0150, 4, 'OFF'], ['txt', .0190, .0225, 5, 'ALT REL'], ['rbtn', .0200, .0070, .0075, '', 'r'], ['txt', .0060, -.0100, 5, 'MASTER ARM'], ['tog', .0010, -.0260, '', '', '', 1], ['txt', .0190, -.0240, 4, 'OFF'], ['txt', -.0020, -.0400, 4, 'SIMULATE'],
    ['btn', -.0090, -.0550, .0200, .0170, 'STBY', 'k'], ['txt', .0120, -.0550, 5, 'ADV\nMODE'], ['txt', -.0290, -.0700, 5, 'ROLL'], ['tog', -.0330, -.0870], ['txt', -.0190, -.0850, 4, 'ATT\nHOLD'], ['txt', -.0320, -.1000, 3.6, 'STRG SEL'], ['txt', .0040, -.0720, 5, 'PITCH'], ['tog', -.0010, -.0890], ['txt', .0140, -.0870, 4, 'A/P\nOFF'], ['txt', .0020, -.1040, 3.6, 'ATT HOLD'], ['line', -.0380, -.0440, .0360, -.0440, 'w'],
    ...screws([[.0010, .1040], [.0400, .0930], [-.0440, -.0980], [.0180, -.1070]]),
  ],
  wr: [
    ['dial', -.0320, .0922, .0150, 'oil'], ['dial', -.0187, .0535, .0215, 'noz'], ['dial', -.0060, -.0018, .0262, 'rpm'], ['dial', .0130, -.0640, .0272, 'ftit'], ...screws([[-.0480, .1050], [.0560, -.1130], [-.0280, -.1130], [-.0400, .0200], [.0400, -.0260]]),
  ],
  al: [
    ['txt', -.0260, .0410, 3.8, 'EMER STORES\nJETTISON'], ['btn', -.0291, .0115, .0360, .0360, '', 'y'], ['knob', -.0291, .0115, .0115, .014, ''],
    ['plane', .0170, .0100, .056], ['lamp', .0170, .0370, .0090, .0085, 'gear', '\u25cf', '#8dffb8'], ['lamp', .0030, .0160, .0090, .0085, 'gear', '\u25cf', '#8dffb8'], ['lamp', .0310, .0160, .0090, .0085, 'gear', '\u25cf', '#8dffb8'], ['txt', .0170, .0090, 5, 'W\nH\nE\nE\nL\nS'],
    ['tog', -.0723, -.0300, 'GND JETT', 'ENABLE', 'OFF'], ['tog', -.0469, -.0310, 'BRAKES', 'CHAN 1', 'CHAN 2'], ['tog', -.0215, -.0330, 'PARKING\nBRAKE', '', 'OFF'], ['txt', -.0040, -.0330, 4.4, 'ANTI-SKID'], ['haz', .0560, .0330, .0180, .0140], ['gear', .0560, .0000], ['txt', .0400, -.0220, 5.4, 'L\nG'], ['txt', .0350, -.0480, 4.6, 'DN LOCK\nREL'], ['rbtn', .0350, -.0610, .0050, '', 'w'],
    ['hole', -.050, -.0720, .078, .026, .004, 'cm'], ['txt', -.076, -.0545, 4, 'CHAFF'], ['txt', -.034, -.0545, 4, 'FLARE'], ['knob', -.080, -.1080, .010, .014, 'PRGM', ['1', '2', '3', '4']], ['knob', -.040, -.1080, .010, .014, 'MODE', ['STBY', 'MAN', 'SEMI', 'AUTO']], ['tog', .000, -.1050, 'RWR', 'ON', 'OFF'], ['tog', .026, -.1050, 'JMR', 'ON', 'OFF'],
    ...screws([[-.0460, .0540], [.0640, .0400], [-.0900, -.0350], [.0540, -.1280], [-.1070, -.1280]]),
  ],
  ar: [
    ['slab', -.0544, .0191, .0600, .0520, 'k'], ['hole', -.0544, .0200, .0400, .0280, .006, 'comp'], ['dial', .0032, .0355, .0290, 'fuel'], ['dial', .0453, -.0350, .0150, 'hya'], ['dial', .0790, -.0480, .0150, 'hyb'], ['txt', .0453, -.0130, 5, 'HYD PRESS'], ['slab', -.0274, -.0300, .1060, .0420, 'k'],
    ...['FLCS FAULT', 'ENGINE FAULT', 'AVIONICS', 'SEAT NOT ARMED', 'ELEC SYS', 'SEC', 'EQUIP HOT', 'NWS FAIL', 'PROBE HEAT', 'FUEL OIL HOT', 'RADAR ALT', 'ANTI SKID', 'C ADC', 'INLET ICING', 'IFF', 'HOOK', 'STORES CONFIG', 'OVERHEAT', 'NUCLEAR', 'OBOGS'].map((t, i) => ['lamp', -.0649 + (i % 4) * .0250, -.0148 - (i / 4 | 0) * .0076, .0238, .0068, 'c' + i, t === 'NUCLEAR' ? 'ATF ENGAGED' : t, '#ffb020']), ...screws([[-.0780, .0400], [-.0310, .0400], [-.0780, -.0020], [-.0310, -.0020], [.0360, .0560], [.0980, -.0960], [-.0840, -.0960]]),
  ],
  cl: [
    ['slot', .012, .235, .014, .17], ['txt', .060, .300, 7, 'MAX AB'], ['txt', .060, .235, 7, 'MIL'], ['txt', .060, .165, 7, 'IDLE'],
    ['tog', -.070, .345, 'PROBE HEAT', 'ON', 'TEST'], ['btn', -.030, .345, .016, .016, 'FIRE\nTEST', 'k'], ['btn', .010, .345, .016, .016, 'MAL\nLTS', 'k'], ['knob', .060, .350, .011, .015, 'TRIM', ['L', 'R']],
    ['plate', -.030, .090, .110, .060, .004], ['txt', -.030, .112, 6, 'FUEL'], ['gtog', -.065, .086, 'MASTER', 'ON', 'OFF'], ['tog', -.030, .086, 'TANK INERT', 'ON', 'OFF'], ['knob', .008, .086, .011, .016, 'ENG FEED', ['OFF', 'NORM', 'AFT', 'FWD']],
    ['plate', .0, .010, .176, .070, .004], ['txt', 0, .038, 6, 'EPU    ELEC    AVTR'], ['gtog', -.065, .006, 'EPU', 'ON', 'OFF'], ['tog', -.030, .006, 'MAIN PWR', 'MAIN', 'OFF'], ['btn', .005, .006, .016, .012, 'CAUTION\nRESET', 'k'], ['tog', .038, .006, 'AVTR', 'ON', 'AUTO'], ['tog', .068, .006, 'ECM', 'OPR', 'STBY'],
    ['plate', 0, -.075, .176, .078, .004], ['txt', 0, -.043, 6, 'AUDIO 1'], ...['COMM 1', 'COMM 2', 'SECURE', 'MSL', 'TF', 'THREAT'].map((t, i) => ['knob', -.066 + (i % 6) * .0265, -.078, .0085, .014, t]), ['plate', 0, -.165, .176, .078, .004], ['txt', 0, -.133, 6, 'UHF BACKUP'], ['hole', -.020, -.150, .070, .018, .003], ...[0, 1, 2, 3, 4].map((i) => ['knob', -.066 + i * .030, -.180, .009, .015, '']), ['knob', .066, -.155, .010, .015, 'VOL'], ['plate', 0, -.262, .176, .090, .004], ['txt', 0, -.224, 6, 'MANUAL TRIM'], ['wheel', -.050, -.262, 'ROLL'], ['wheel', 0, -.262, 'PITCH'], ['knob', .050, -.262, .012, .015, 'YAW'],
    ...[.385, .300, .165, .055, -.032, -.118, -.212, -.312].flatMap((v) => screws([[-.089, v], [.089, v]])), ...[.130, .050, -.030, -.120, -.210, -.310].map((v) => ['line', -.095, v, .095, v]),
  ],
  cr: [
    ['txt', -.055, .372, 6, 'SNSR PWR'], ['tog', -.074, .345, 'LEFT HDPT', 'ON', 'OFF'], ['tog', -.040, .345, 'RIGHT HDPT', 'ON', 'OFF'], ['tog', .020, .345, 'FCR', 'ON', 'OFF'], ['tog', .056, .345, 'RDR ALT', 'RDR', 'OFF'],
    ['plate', -.055, .240, .066, .120, .004], ['txt', -.055, .288, 6, 'HUD'], ...[0, 1, 2].flatMap((j) => [0, 1].map((i) => ['tog', -.073 + i * .036, .262 - j * .036, ['SCALES', 'FPM', 'DED DATA', 'DEPR', 'VEL', 'ALT'][j * 2 + i], 'ON', 'OFF'])),
    ['plate', 0, .115, .176, .080, .004], ['txt', 0, .148, 6, 'INTERIOR LIGHTING'], ...['PRI INST', 'DED', 'FLOOD', 'CONSOLE', 'AOA'].map((t, i) => ['knob', -.066 + i * .033, .110, .010, .015, t, ['OFF', 'BRT']]), ['plate', 0, .020, .176, .090, .004], ['txt', 0, .058, 6, 'AIR COND'], ['knob', -.045, .016, .015, .018, 'TEMP', ['COLD', 'AUTO', 'WARM']], ['knob', .045, .016, .015, .018, 'AIR SOURCE', ['OFF', 'NORM', 'DUMP', 'RAM']], ['plate', 0, -.085, .176, .100, .004], ['txt', 0, -.042, 6, 'AVIONICS POWER'], ...['MMC', 'ST STA', 'MFD', 'UFC', 'MAP', 'GPS', 'DL'].map((t, i) => ['tog', -.074 + (i % 7) * .0245, -.070, t, 'ON', 'OFF']), ['knob', 0, -.115, .013, .017, 'INS', ['OFF', 'STOR', 'NORM', 'NAV', 'ATT']], ['plate', 0, -.195, .176, .100, .004], ['txt', 0, -.152, 6, 'OXYGEN'], ['dial', -.050, -.195, .022, 'oxy'], ['dial', 0, -.298, .020, 'clock'], ['tog', .005, -.195, 'SUPPLY', 'ON', 'OFF'], ['tog', .038, -.195, 'DILUTER', '100%', 'NORM'], ['tog', .070, -.195, 'EMER', 'EMER', 'NORM'],
    ...[.385, .310, .165, .070, -.030, -.140, -.250, -.340].flatMap((v) => screws([[-.089, v], [.089, v]])), ...[.158, .068, -.030, -.140, -.250].map((v) => ['line', -.095, v, .095, v]),
  ],
};
// the rim of the shield (its edge near the pilot, and where it meets the panel), right half, from the middle outwards and down
export const LIP = [[0, -.1515, -.688], [.2068, -.1515, -.688], [.2313, -.1602, -.6851], [.3345, -.2644, -.6494], [.3384, -.2846, -.6424], [.3320, -.3628, -.6157]], INN = [[0, -.1903, -.7804], [.2210, -.1903, -.7804], [.2329, -.1963, -.7784], [.3364, -.3068, -.7406], [.3413, -.3253, -.7342], [.3441, -.4146, -.7036]];
// warning lights on the inside of that rim: [side, part of the rim, how far along it, length, depth, id, text, colour, 1 = upright text]
export const BROW = [[-1, 2, .12, .038, .052, 'caut', 'MASTER\nCAUTION', '#ffb020'], [-1, 2, .46, .022, .030, 'tf', 'TF FAIL', '#ff4a30'], [-1, 2, .75, .020, .034, 'fack', 'F-ACK', '#f4f6ee'], [-1, 2, .92, .020, .034, 'msl', 'MISSILE\nLAUNCH', '#ff4a30'], [-1, 4, .20, .018, .034, 'low', 'ALT\nLOW', '#ff4a30', 1], [-1, 4, .55, .018, .034, 'iff', 'IFF\nIDENT', '#f4f6ee', 1],
  [1, 2, .27, .019, .046, 'fire', 'ENG\nFIRE', '#ff4a30'], [1, 2, .41, .019, .046, 'eng', 'ENGINE', '#ff4a30'], [1, 2, .55, .019, .046, 'hyd', 'HYD/OIL\nPRESS', '#ff4a30'], [1, 2, .69, .019, .046, 'can', 'FLCS\nDBU ON', '#ff4a30'], [1, 2, .83, .019, .046, 'toc', 'TO/LDG\nCONFIG', '#ff4a30']];
// middle of such a light, its axes to the right and up (as its text is read), and out of the surface
export function browAt([s, i, t, l, d, , , , up]) { const L = (a, b, q) => a.map((x, j) => x + (b[j] - x) * q), M = (p) => [p[0] * s, p[1], p[2]], N = (a) => { const h = Math.hypot(...a); return a.map((x) => x / h); }, S = (a, b) => a.map((x, j) => x - b[j]), X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const o = M(L(L(LIP[i], LIP[i + 1], t), L(INN[i], INN[i + 1], t), .47)), al = N(S(M(L(LIP[i], LIP[i + 1], t + .01)), M(L(LIP[i], LIP[i + 1], t)))), ou = N(S(M(L(LIP[i], LIP[i + 1], t)), M(L(INN[i], INN[i + 1], t)))); let u = up ? ou.map((x) => x * s) : al.map((x) => x * s), v = up ? al.map((x) => -x) : ou, n = N(X(u, v)); if (n[0] * o[0] + n[1] * o[1] + n[2] * o[2] > 0) n = n.map((x) => -x); return { o, u, v, n, w: up ? d : l, h: up ? l : d }; }
// needles: panel, u, v, length, turn at zero and at full (degrees, clockwise from the top), what it shows
export const NEEDLES = [
  ['ped', -.0461, -.0465, .029, 0, 330, 'ias'], ['ped', .0454, -.0465, .031, 0, 360, 'alt'], ['wr', -.0320, .0922, .0105, -135, 135, 'oil'], ['wr', -.0187, .0535, .0155, -135, 135, 'noz'], ['wr', -.0060, -.0018, .0195, -150, 150, 'rpm'], ['wr', .0130, -.0640, .0205, -135, 135, 'ftit'], ['ar', .0032, .0355, .021, -130, 130, 'fuel'], ['ar', .0453, -.0350, .0105, -120, 120, 'hya'], ['ar', .0790, -.0480, .0105, -120, 120, 'hyb'], ['cr', 0, -.298, .014, 0, 360, 'min'], ['cr', 0, -.298, .010, 0, 360, 'hour'], ['cr', -.050, -.195, .015, -120, 120, 'oxy'],
];
// the glass of the head-up display (its four corners), where the two hands work, and the card on the knee
export const HUDG = { bl: [-.0878, -.1445, -.6904], br: [.0878, -.1445, -.6904], tl: [-.0913, .0289, -.6230], tr: [.0913, .0289, -.6230], arc: .0195 }; // arc: how much the glass rises in the middle of its top edge
export const STICK = [.392, -.560, -.270], THROT = [-.380, -.563, -.250], CARDP = [1180, 1400, 280, 384];
// the two small posts beside the glass, and their six signs: too slow, right, too fast; and on the right ready, launch rail, off
export const INDEXP = { x: .1370, y: -.1205, z: -.6980, w: .0230, h: .0520 };
export const INDEX = [[-1, 1, 'aoa1', '\u2228', '#ff4a30'], [-1, 0, 'aoa2', 'O', '#59e07a'], [-1, -1, 'aoa3', '\u2227', '#ffc030'], [1, 1, 'rdy', 'RDY', '#6ab8ff'], [1, 0, 'nws', 'AR\nNWS', '#59e07a'], [1, -1, 'disc', 'DISC', '#ffc030']];
export const LIGHTS = [...BROW.map((b) => [b[5], b[6], b[7]]), ...Object.values(ITEMS).flat().filter((i) => i[0] === 'lamp').map((i) => [i[5], i[6], i[7]]), ...INDEX.map(([, , id, t, col]) => [id, t, col])].filter((l, i, a) => a.findIndex((m) => m[0] === l[0]) === i);
