// Where everything is in the cockpit, in metres from the pilot's eye (x right, y up, z back).
// One list for three readers: tools/pit.py builds the shapes, tools/pit_paint.mjs prints the labels, cockpit.js moves the needles and lights.
const D = Math.PI / 180;
// a panel: its middle, how far it leans back, how far it turns to the pilot, its size, and its place on the printed sheet (x, y, pixels per metre)
export const PANELS = {
  main: { at: [0, -.250, -.665], lean: 12, turn: 0, u: [-.30, .30], v: [-.170, .080], px: [0, 0, 2200] },
  icp: { at: [0, -.246, -.612], lean: 24, turn: 0, u: [-.095, .095], v: [-.061, .061], px: [1330, 0, 3000] },
  ped: { at: [0, -.322, -.628], lean: 11, turn: 0, u: [-.10, .10], v: [-.340, 0], px: [1288, 560, 2400] },
  wl: { at: [-.352, -.345, -.628], lean: 10, turn: 26, u: [-.065, .065], v: [-.150, .150], px: [700, 560, 2200] },
  wr: { at: [.352, -.345, -.628], lean: 10, turn: -26, u: [-.065, .065], v: [-.150, .150], px: [994, 560, 2200] },
  al: { at: [-.385, -.506, -.500], lean: 48, turn: 6, u: [-.085, .085], v: [-.080, .080], px: [700, 1230, 2200] },
  ar: { at: [.385, -.506, -.500], lean: 48, turn: -6, u: [-.085, .085], v: [-.080, .080], px: [700, 1590, 2200] },
  cl: { at: [-.392, -.566, -.050], lean: 90, turn: 0, roll: -7, u: [-.095, .095], v: [-.390, .390], px: [0, 560, 1800] },
  cr: { at: [.392, -.566, -.050], lean: 90, turn: 0, roll: 7, u: [-.095, .095], v: [-.390, .390], px: [350, 560, 1800] },
};
export const SHEET = 2048, WHITE = [1100, 1400, 64, 64], CARD = [1780, 560, 256, 256], BALL = [1780, 824, 256, 512], LAMPS = [1330, 376, 700, 176];
// axes of a panel in cockpit space: u to the right, v up the face, n out of it
export function frame(p) { const a = p.lean * D, t = p.turn * D, r = (p.roll || 0) * D, ct = Math.cos(t), st = Math.sin(t), ca = Math.cos(a), sa = Math.sin(a); let u = [ct, 0, -st], v = [-st * sa, ca, -ct * sa], n = [st * ca, sa, ct * ca]; if (r) { const c = Math.cos(r), s = Math.sin(r), U = u.map((q, i) => q * c + n[i] * s), N = n.map((q, i) => q * c - u[i] * s); u = U; n = N; } return { o: p.at, u, v, n }; }
export const at = (k, u, v, d = 0) => { const f = frame(PANELS[k]); return f.o.map((q, i) => q + f.u[i] * u + f.v[i] * v + f.n[i] * d); };
const screws = (L) => L.map(([u, v]) => ['scr', u, v]);
// kinds: scr u v | knob u v r h label marks | tog u v label up down | gtog (red guard) | btn u v w h text style | dial u v r face | lamp u v w h id text colour | txt u v size text align | plate u v w h depth | hole u v w h depth | line u0 v0 u1 v1 | mfd u v
export const ITEMS = {
  main: [
    ['mfd', -.187, -.085, 'l'], ['mfd', .187, -.085, 'r'],
    ['dial', -.146, .034, .031, 'rwr'], ['btn', -.198, .056, .017, .013, 'HAND\nOFF', 'k'], ['btn', -.198, .038, .017, .013, 'LAUNCH', 'r'], ['btn', -.198, .020, .017, .013, 'MODE', 'k'], ['btn', -.220, .056, .017, .013, 'SHIP\nU', 'k'], ['btn', -.220, .038, .017, .013, 'SYS\nTEST', 'k'], ['btn', -.220, .020, .017, .013, 'T', 'k'], ['txt', -.209, .069, 5, 'THREAT WARNING'], ['knob', -.252, .038, .008, .012, 'DIM'],
    ['hole', .190, .054, .112, .032, .006], ['txt', .262, .054, 5, 'DED'], ['dial', .146, .012, .020, 'sai'], ['knob', .176, -.001, .006, .012, ''], ['dial', .222, .013, .018, 'ff'], ['txt', .222, -.0085, 4, 'FUEL FLOW PPH'],
    ...screws([[-.29, .07], [.29, .07], [-.29, -.02], [.29, -.02], [-.29, -.16], [.29, -.16], [-.108, .07], [.108, .07], [-.108, -.16], [.108, -.16], [-.172, .066], [.120, .034], [.250, .034]]), ['line', -.268, -.170, -.268, .08], ['line', .268, -.170, .268, .08], ['line', -.268, -.006, -.104, -.006], ['line', .104, -.0125, .268, -.0125],
  ],
  icp: [
    ...['COM\n1', 'COM\n2', 'IFF', 'LIST', 'A-A', 'A-G'].map((t, i) => ['btn', -.0675 + i * .027, .0465, .0205, .0205, t, 'c']),
    ...[['1', 'T-ILS'], ['2\u25b2', 'ALOW'], ['3', ''], ['\u25c04', 'STPT'], ['5', 'CRUS'], ['6\u25b6', 'TIME'], ['7', 'MARK'], ['8\u25bc', 'FIX'], ['9', 'A-CAL']].map(([a, b], i) => ['btn', -.0405 + (i % 3) * .0235, .023 - (i / 3 | 0) * .0205, .0195, .0165, b ? a + '\n' + b : a, 'p']), ['btn', .030, .023, .0195, .0165, 'RCL', 'p'], ['btn', .030, .0025, .0195, .0165, '0\nM-SEL', 'p'], ['btn', .030, -.018, .0195, .0165, 'ENTR', 'p'],
    ['wheel', -.082, .022, 'SYM'], ['wheel', -.082, -.018, 'BRT'], ['wheel', .082, .022, 'DEPR\nRET'], ['wheel', .082, -.018, 'CONT'], ['knob', -.030, -.044, .0075, .012, ''], ['txt', -.030, -.0325, 4, 'SEQ'], ['txt', -.048, -.044, 4, 'RTN'], ['btn', -.062, -.044, .010, .016, '\u25b2\n\u25bc', 'p'], ['tog', .004, -.046, 'DRIFT C/O', 'NORM', ''], ['tog', .034, -.046, 'FLIR', 'GAIN', 'LVL'], ['btn', .060, -.044, .013, .010, 'WX', 'k'], ['line', -.070, .0355, .070, .0355], ...screws([[-.089, .055], [.089, .055], [-.089, -.055], [.089, -.055]]),
  ],
  ped: [
    ['dial', -.049, -.046, .039, 'ias'], ['dial', .049, -.046, .039, 'alt'], ['knob', -.085, -.079, .006, .010, ''], ['knob', .085, -.079, .006, .010, ''],
    ['adi', 0, -.139, .040], ['tape', -.071, -.139, .026, .070, 'AOA'], ['tape', .071, -.139, .026, .070, 'VVI'], ['dial', 0, -.236, .043, 'hsi'], ['knob', -.040, -.279, .006, .012, 'HDG'], ['knob', .040, -.279, .006, .012, 'CRS'],
    ['knob', -.074, -.236, .012, .016, 'INSTR MODE', ['NAV', 'TCN', 'ILS']], ['knob', .074, -.236, .012, .016, 'FUEL QTY SEL', ['TEST', 'NORM', 'RSVR', 'INT', 'EXT']], ['tog', .074, -.281, 'EXT FUEL', 'NORM', 'WING'], ['lamp', -.074, -.281, .020, .012, 'mrk', 'MRK BCN', '#e8efe0'], ['vent', 0, -.316, .021], ['knob', -.060, -.317, .009, .013, 'RUD PED ADJ'],
    ...screws([[-.093, -.006], [.093, -.006], [-.093, -.094], [.093, -.094], [-.093, -.187], [.093, -.187], [-.093, -.331], [.093, -.331]]), ['line', -.1, -.092, .1, -.092], ['line', -.1, -.187, .1, -.187], ['line', -.1, -.293, .1, -.293],
  ],
  wl: [
    ['txt', 0, .052, 5, 'MASTER ARM'], ['tog', .0, .032, '', 'ARM', 'SIM', 1], ['tog', .038, .032, 'LASER', 'ARM', 'OFF'], ['btn', -.038, .032, .018, .016, 'ADV\nMODE', 'k'], ['btn', -.038, -.006, .015, .015, 'ALT\nREL', 'r'], ['tog', .0, -.010, 'ROLL', 'HDG', 'STRG'], ['tog', .038, -.010, 'PITCH', 'ALT', 'ATT'], ['knob', -.034, -.052, .010, .014, 'RF', ['NORM', 'QUIET', 'SILENT']], ['lamp', .022, -.048, .034, .015, 'ecm', 'ECM', '#7dffa0'], ['txt', 0, -.076, 5, 'AUTOPILOT'], ['tog', -.036, -.100, 'STORES', 'CAT I', 'CAT III'], ['gtog', .008, -.100, 'GND JETT', 'ENABLE', 'OFF'], ['tog', .044, -.100, 'HOOK', 'UP', 'DN'], ['line', -.065, .010, .065, .010], ['line', -.065, -.068, .065, -.068], ...screws([[-.058, .060], [.058, .060], [-.058, -.142], [.058, -.142], [-.058, -.068], [.058, -.068]]),
  ],
  wr: [
    ['dial', -.030, .052, .0245, 'oil'], ['dial', -.016, -.004, .0265, 'noz'], ['dial', .002, -.062, .0275, 'rpm'], ['dial', .020, -.118, .0245, 'ftit'], ['txt', -.040, -.086, 4.5, 'ENGINE'], ['tog', -.042, -.112, 'ENG DATA', 'ON', 'OFF'], ...screws([[-.058, .080], [.058, .040], [-.058, -.142], [.058, -.142], [.050, -.060], [-.056, -.030]]),
  ],
  al: [
    ['lamp', -.058, .058, .026, .011, 'gear', 'WHEELS', '#7dffa0'], ['gear', .056, .010], ['txt', .056, .070, 5, 'LG HANDLE'], ['hole', -.034, .024, .078, .026, .004], ['txt', -.060, .0415, 4, 'CHAFF'], ['txt', -.018, .0415, 4, 'FLARE'], ['knob', -.060, -.018, .010, .014, 'PRGM', ['1', '2', '3', '4']], ['knob', -.018, -.018, .010, .014, 'MODE', ['STBY', 'MAN', 'SEMI', 'AUTO']], ['tog', -.066, -.056, 'RWR', 'ON', 'OFF'], ['tog', -.040, -.056, 'JMR', 'ON', 'OFF'], ['tog', -.014, -.056, 'CH', 'ON', 'OFF'], ['tog', .012, -.056, 'FL', 'ON', 'OFF'], ['btn', .058, -.052, .022, .022, 'EMER\nJETT', 'y'], ['line', .030, -.08, .030, .08], ['line', -.085, .005, .030, .005], ...screws([[-.078, .072], [.078, .072], [-.078, -.072], [.078, -.072], [.023, .072]]),
  ],
  ar: [
    ['dial', -.052, .036, .027, 'fuel'], ['dial', .010, .044, .021, 'hya'], ['dial', .058, .044, .021, 'hyb'], ['dial', .058, -.004, .019, 'clock'], ['txt', .034, .070, 4, 'HYD PRESS   A        B'],
    ...['FLCS FAULT', 'ENGINE FAULT', 'AVIONICS', 'SEAT NOT ARMED', 'ELEC SYS', 'SEC', 'EQUIP HOT', 'NWS FAIL', 'PROBE HEAT', 'FUEL OIL HOT', 'RADAR ALT', 'ANTI SKID', 'C ADC', 'INLET ICING', 'IFF', 'HOOK', 'STORES CONFIG', 'OVERHEAT', 'NUCLEAR', 'OBOGS'].map((t, i) => ['lamp', -.063 + (i % 4) * .0262, -.0115 - (i / 4 | 0) * .0122, .0245, .0108, 'c' + i, t === 'NUCLEAR' ? 'ATF ENGAGED' : t, '#ffb020']), ...screws([[-.078, .072], [.078, .072], [-.078, -.074], [.078, -.074], [.050, -.040]]),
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
    ['plate', 0, .115, .176, .080, .004], ['txt', 0, .148, 6, 'INTERIOR LIGHTING'], ...['PRI INST', 'DED', 'FLOOD', 'CONSOLE', 'AOA'].map((t, i) => ['knob', -.066 + i * .033, .110, .010, .015, t, ['OFF', 'BRT']]), ['plate', 0, .020, .176, .090, .004], ['txt', 0, .058, 6, 'AIR COND'], ['knob', -.045, .016, .015, .018, 'TEMP', ['COLD', 'AUTO', 'WARM']], ['knob', .045, .016, .015, .018, 'AIR SOURCE', ['OFF', 'NORM', 'DUMP', 'RAM']], ['plate', 0, -.085, .176, .100, .004], ['txt', 0, -.042, 6, 'AVIONICS POWER'], ...['MMC', 'ST STA', 'MFD', 'UFC', 'MAP', 'GPS', 'DL'].map((t, i) => ['tog', -.074 + (i % 7) * .0245, -.070, t, 'ON', 'OFF']), ['knob', 0, -.115, .013, .017, 'INS', ['OFF', 'STOR', 'NORM', 'NAV', 'ATT']], ['plate', 0, -.195, .176, .100, .004], ['txt', 0, -.152, 6, 'OXYGEN'], ['dial', -.050, -.195, .022, 'oxy'], ['tog', .005, -.195, 'SUPPLY', 'ON', 'OFF'], ['tog', .038, -.195, 'DILUTER', '100%', 'NORM'], ['tog', .070, -.195, 'EMER', 'EMER', 'NORM'],
    ...[.385, .310, .165, .070, -.030, -.140, -.250, -.340].flatMap((v) => screws([[-.089, v], [.089, v]])), ...[.158, .068, -.030, -.140, -.250].map((v) => ['line', -.095, v, .095, v]),
  ],
};
// warning lights along the sloping edges of the shield: [side, how far along 0..1, id, text, colour]
export const BROW = [[-1, .10, 'caut', 'MASTER\nCAUTION', '#ffb020'], [-1, .32, 'tf', 'TF FAIL', '#ff4a30'], [-1, .54, 'msl', 'MISSILE\nLAUNCH', '#ff4a30'], [-1, .76, 'low', 'ALT LOW', '#ff4a30'], [1, .10, 'fire', 'ENG FIRE', '#ff4a30'], [1, .32, 'eng', 'ENGINE', '#ff4a30'], [1, .54, 'hyd', 'HYD/OIL\nPRESS', '#ff4a30'], [1, .76, 'can', 'FLCS\nDBU ON', '#ff4a30']];
export const browAt = (s, k) => { const a = [.292, -.196, -.655], b = [.418, -.318, -.590]; return a.map((q, i) => (q + (b[i] - q) * k) * (i ? 1 : s)); };
// needles: panel, u, v, length, turn at zero and at full (degrees, clockwise from the top), what it shows
export const NEEDLES = [
  ['ped', -.049, -.046, .031, 0, 330, 'ias'], ['ped', .049, -.046, .031, 0, 360, 'alt'], ['wr', -.030, .052, .018, -135, 135, 'oil'], ['wr', -.016, -.004, .020, -135, 135, 'noz'], ['wr', .002, -.062, .021, -150, 150, 'rpm'], ['wr', .020, -.118, .018, -135, 135, 'ftit'], ['ar', -.052, .036, .020, -130, 130, 'fuel'], ['ar', .010, .044, .015, -120, 120, 'hya'], ['ar', .058, .044, .015, -120, 120, 'hyb'], ['ar', .058, -.004, .013, 0, 360, 'min'], ['ar', .058, -.004, .009, 0, 360, 'hour'], ['main', .222, .013, .012, -120, 120, 'ff'], ['cr', -.050, -.195, .015, -120, 120, 'oxy'],
];
// the glass of the head-up display (its four corners), where the two hands work, and the card on the knee
export const HUDG = { bl: [-.099, -.162, -.650], br: [.099, -.162, -.650], tl: [-.135, .106, -.553], tr: [.135, .106, -.553] }, ARCH = .020;
export const STICK = [.392, -.560, -.270], THROT = [-.380, -.563, -.250], CARDP = [1180, 1400, 280, 384];
// the six signs on the posts beside the glass: too slow, right, too fast; and on the right ready, launch rail, off
export const INDEX = [[-1, 1, 'aoa1', '\u2228', '#ff4a30'], [-1, 0, 'aoa2', 'O', '#59e07a'], [-1, -1, 'aoa3', '\u2227', '#ffc030'], [1, 1, 'rdy', 'RDY', '#6ab8ff'], [1, 0, 'nws', 'AR\nNWS', '#59e07a'], [1, -1, 'disc', 'DISC', '#ffc030']];
export const LIGHTS = [...BROW.map(([, , id, t, col]) => [id, t, col]), ...Object.values(ITEMS).flat().filter((i) => i[0] === 'lamp').map((i) => [i[5], i[6], i[7]]), ...INDEX.map(([, , id, t, col]) => [id, t, col])];
