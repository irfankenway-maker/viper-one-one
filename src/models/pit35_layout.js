// Where everything is in the F-35's cockpit, in metres from the pilot's eye (x right, y up, z back). Same idea and same words as pit_layout.js.
// Three readers: tools/pit35.py builds the shapes, tools/pit_paint.js prints the labels, cockpit35.js puts the screens and lights in place.
const D = Math.PI / 180;
export const PANELS = {
  main: { at: [0, -.2620, -.6880], lean: 15, turn: 0, u: [-.300, .300], v: [-.1210, .1160], px: [0, 0, 1700] },
  ped: { at: [0, -.4170, -.6480], lean: 14, turn: 0, u: [-.112, .112], v: [-.330, 0], px: [1040, 0, 2400] },
  wl: { at: [-.3800, -.3850, -.6000], lean: 32, turn: 24, u: [-.055, .055], v: [-.150, .120], px: [0, 420, 2400] },
  wr: { at: [.3800, -.3850, -.6000], lean: 32, turn: -24, u: [-.055, .055], v: [-.150, .120], px: [280, 420, 2400] },
  cl: { at: [-.392, -.566, -.050], lean: 90, turn: 0, roll: -7, u: [-.095, .095], v: [-.390, .390], px: [0, 1100, 1200] },
  cr: { at: [.392, -.566, -.050], lean: 90, turn: 0, roll: 7, u: [-.095, .095], v: [-.390, .390], px: [240, 1100, 1200] },
};
export const SHEET = 2048, WHITE = [1960, 1960, 64, 64], CARD = [1780, 800, 256, 256], BALL = [1780, 1060, 256, 512], LAMPS = [560, 420, 460, 360], CARDP = [560, 1100, 280, 384];
export function frame(p) { const a = p.lean * D, t = p.turn * D, r = (p.roll || 0) * D, ct = Math.cos(t), st = Math.sin(t), ca = Math.cos(a), sa = Math.sin(a); let u = [ct, 0, -st], v = [-st * sa, ca, -ct * sa], n = [st * ca, sa, ct * ca]; if (r) { const c = Math.cos(r), s = Math.sin(r), U = u.map((q, i) => q * c + n[i] * s), N = n.map((q, i) => q * c - u[i] * s); u = U; n = N; } return { o: p.at, u, v, n }; }
export const at = (k, u, v, d = 0) => { const f = frame(PANELS[k]); return f.o.map((q, i) => q + f.u[i] * u + f.v[i] * v + f.n[i] * d); };
const screws = (L) => L.map(([u, v]) => ['scr', u, v]);
// the wide display: its glass, and how it is shared out. Strip on top, four areas below, each with a place on the panel [u, v, w, h]
export const PCD = { w: .560, h: .2140, strip: .0210, gap: .0024 };
{ const top = PCD.h / 2, h = PCD.h - PCD.strip - PCD.gap, w = (PCD.w - 3 * PCD.gap) / 4; PCD.bar = [0, top - PCD.strip / 2, PCD.w, PCD.strip]; PCD.area = [0, 1, 2, 3].map((i) => [-PCD.w / 2 + w / 2 + i * (w + PCD.gap), -top + h / 2, w, h]); }
export const STBY = [.0300, -.0800, .0860, .0860];                                       // the small standby display on the pedestal
export const ITEMS = {
  main: [['hole', 0, 0, PCD.w + .004, PCD.h + .004, .005, 'pcd']],
  ped: [
    ['slab', 0, -.0800, .206, .124, 'k'], ['hole', ...STBY, .005, 'stby'], ['knob', -.0700, -.0460, .0085, .013, 'BRT'], ['knob', -.0700, -.0820, .0085, .013, 'BARO'], ['btn', -.0400, -.0460, .0130, .0130, 'STD', 'k'], ['btn', -.0400, -.0720, .0130, .0130, 'NAV', 'k'], ['btn', -.0400, -.0980, .0130, .0130, 'CAGE', 'k'], ['txt', -.0700, -.1210, 5, 'STANDBY'], ['txt', .0300, -.1330, 4.4, 'FLIGHT REFERENCE'],
    ['plate', 0, -.1950, .200, .078, .005], ['txt', -.0480, -.1690, 5, 'ALT GEAR'], ['txt', .0520, -.1690, 5, 'AIR VENT'], ['vent', .0520, -.2000, .0170], ['gtog', -.0720, -.2000, 'EXTEND', '', 'OFF'], ['tog', -.0300, -.2000, 'CANOPY', 'SHUT', 'OPEN'],
    ['plate', 0, -.2850, .200, .070, .005], ['txt', 0, -.2590, 5, 'PEDAL ADJUST'], ['knob', 0, -.2880, .0140, .018, ''], ['btn', -.0600, -.2880, .0160, .0160, 'FWD', 'k'], ['btn', .0600, -.2880, .0160, .0160, 'AFT', 'k'],
    ...screws([[-.1040, -.0080], [.1040, -.0080], [-.1040, -.1500], [.1040, -.1500], [-.0930, -.2270], [.0930, -.2270], [-.0930, -.3130], [.0930, -.3130]]),
  ],
  wl: [
    ['lamp', 0, .0960, .0440, .0190, 'caut', 'CAUTION', '#ffb020'], ['slab', 0, .0420, .092, .066, 'k'], ['txt', 0, .0680, 5, 'ENGINE'], ['gtog', -.0230, .0420, 'FUEL', 'ON', 'CUT'], ['tog', .0220, .0420, 'START', 'RUN', 'OFF'],
    ['slab', 0, -.0350, .092, .070, 'k'], ['knob', -.0220, -.0300, .0110, .016, 'LIGHTS', ['OFF', 'BRT']], ['knob', .0220, -.0300, .0110, .016, 'VOLUME', ['LO', 'HI']],
    ['btn', -.0300, -.0920, .0190, .0150, 'IDENT', 'k'], ['btn', 0, -.0920, .0190, .0150, 'EMCON', 'k'], ['btn', .0300, -.0920, .0190, .0150, 'MUTE', 'k'], ['tog', -.0200, -.1240, '', 'ARM', 'SAFE', 2], ['txt', .0160, -.1240, 5, 'MASTER ARM'],
    ...screws([[-.0480, .1130], [.0480, .1130], [-.0480, .0020], [.0480, .0020], [-.0480, -.1430], [.0480, -.1430]]),
  ],
  wr: [
    ['lamp', 0, .0960, .0440, .0190, 'msl', 'MISSILE', '#ff4a30'], ['haz', -.0200, .0300, .0420, .0900], ['gear', -.0200, .0330], ['txt', .0270, .0720, 5, 'GEAR'],
    ['lamp', .0270, .0500, .0120, .0110, 'gear', '\u25cf', '#8dffb8'], ['lamp', .0170, .0290, .0120, .0110, 'gear', '\u25cf', '#8dffb8'], ['lamp', .0370, .0290, .0120, .0110, 'gear', '\u25cf', '#8dffb8'], ['btn', .0270, .0030, .0200, .0140, 'LOCK', 'k'],
    ['slab', 0, -.0640, .092, .066, 'k'], ['txt', 0, -.0390, 5, 'WEAPON BAY DOORS'], ['tog', -.0240, -.0680, 'LEFT', 'AUTO', 'SHUT'], ['tog', .0240, -.0680, 'RIGHT', 'AUTO', 'SHUT'], ['btn', -.0240, -.1200, .0260, .0170, 'JETTISON', 'y'], ['txt', .0200, -.1200, 5, 'JETTISON'],
    ...screws([[-.0480, .1130], [.0480, .1130], [-.0480, -.0230], [.0480, -.0230], [-.0480, -.1430], [.0480, -.1430]]),
  ],
  cl: [
    ['slot', .012, .225, .016, .20], ['txt', .062, .305, 7, 'BURNER'], ['txt', .062, .235, 7, 'MIL'], ['txt', .062, .150, 7, 'IDLE'], ['tog', -.060, .345, 'TRIM', 'AUTO', 'MAN'], ['knob', -.055, .250, .012, .016, 'FRICTION', ['LO', 'HI']],
    ['plate', 0, .040, .176, .100, .004], ['txt', 0, .080, 6, 'POWER'], ['gtog', -.060, .034, 'BATTERY', 'ON', 'OFF'], ['tog', -.020, .034, 'GEN 1', 'ON', 'OFF'], ['tog', .020, .034, 'GEN 2', 'ON', 'OFF'], ['knob', .062, .034, .011, .016, 'FEED', ['OFF', 'AUTO']],
    ['plate', 0, -.085, .176, .100, .004], ['txt', 0, -.045, 6, 'RADIO'], ...['COM A', 'COM B', 'TONE', 'CREW'].map((t, i) => ['knob', -.060 + i * .040, -.090, .011, .016, t]), ['plate', 0, -.230, .176, .130, .004], ['txt', 0, -.175, 6, 'OXYGEN'], ['knob', -.040, -.235, .015, .018, 'FLOW', ['NORM', '100%']], ['gtog', .040, -.235, 'EMER', 'ON', 'OFF'],
    ...[.385, .105, -.022, -.150, -.310].flatMap((v) => screws([[-.089, v], [.089, v]])), ...[.110, -.020, -.150].map((v) => ['line', -.095, v, .095, v]),
  ],
  cr: [
    ['tog', -.060, .345, 'SEAT', 'UP', 'DOWN'], ['tog', .000, .345, 'ARM REST', 'UP', 'DOWN'], ['tog', .060, .345, 'DEFOG', 'ON', 'OFF'],
    ['plate', -.055, .235, .066, .130, .004], ['txt', -.055, .288, 6, 'HELMET'], ['knob', -.055, .250, .012, .016, 'BRIGHT', ['OFF', 'BRT']], ['tog', -.055, .198, 'ALIGN', 'ON', 'OFF'],
    ['plate', 0, .040, .176, .100, .004], ['txt', 0, .080, 6, 'CABIN'], ['knob', -.045, .034, .015, .018, 'TEMP', ['COLD', 'WARM']], ['knob', .045, .034, .015, .018, 'AIR', ['OFF', 'MAX']], ['plate', 0, -.085, .176, .100, .004], ['txt', 0, -.045, 6, 'SYSTEMS'], ...['SENSOR', 'LINK', 'MAP', 'RADAR'].map((t, i) => ['tog', -.060 + i * .040, -.090, t, 'ON', 'OFF']),
    ['plate', 0, -.230, .176, .130, .004], ['txt', 0, -.175, 6, 'LIGHTING'], ['knob', -.050, -.235, .013, .017, 'PANEL', ['OFF', 'BRT']], ['knob', 0, -.235, .013, .017, 'FLOOD', ['OFF', 'BRT']], ['knob', .050, -.235, .013, .017, 'OUTSIDE', ['OFF', 'BRT']],
    ...[.385, .150, .105, -.022, -.150, -.310].flatMap((v) => screws([[-.089, v], [.089, v]])), ...[.110, -.020, -.150].map((v) => ['line', -.095, v, .095, v]),
  ],
};
// the hood round the display: its edge near the pilot, and where it meets the panel; right half, from the middle outwards and down
export const LIP = [[0, -.1420, -.6660], [.2650, -.1420, -.6660], [.3120, -.1600, -.6610], [.3200, -.2100, -.6490], [.3180, -.3710, -.6080]], INN = [[0, -.1545, -.7150], [.2650, -.1545, -.7150], [.2960, -.1690, -.7110], [.3010, -.2100, -.7000], [.3000, -.3870, -.6530]];
// the thick bow of the canopy: its middle line on the right side, from the top down to the sill
export const BOW = [[0, .2860, -.600], [.110, .2720, -.603], [.205, .2230, -.612], [.280, .1330, -.625], [.338, .0050, -.642], [.388, -.1500, -.660], [.430, -.3000, -.676], [.462, -.4300, -.690]];
// where the helmet shows its flight data: a window without a frame, as wide as the F-16's glass. The hud keeps its names off it
export const VIEW = { bl: [-.0890, -.1440, -.6660], br: [.0890, -.1440, -.6660], tl: [-.0890, .0480, -.6660], tr: [.0890, .0480, -.6660] };
export const STICK = [.392, -.560, -.270], THROT = [-.380, -.563, -.250], NEEDLES = [];
export const LIGHTS = Object.values(ITEMS).flat().filter((i) => i[0] === 'lamp').map((i) => [i[5], i[6], i[7]]).filter((l, i, a) => a.findIndex((m) => m[0] === l[0]) === i);
