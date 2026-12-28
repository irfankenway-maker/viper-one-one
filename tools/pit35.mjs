// Writes the F-35's cockpit layout as plain numbers for tools/pit35.py: node tools/pit35.mjs > layout.json
import * as L from '../src/models/pit35_layout.js';
const { PANELS, ITEMS, SHEET, WHITE, LIP, INN, BOW, STICK, THROT, CARDP } = L; console.log(JSON.stringify({ PANELS, ITEMS, SHEET, WHITE, LIP, INN, BOW, STICK, THROT, CARDP, FRAMES: Object.fromEntries(Object.entries(PANELS).map(([k, p]) => [k, L.frame(p)])) }));
