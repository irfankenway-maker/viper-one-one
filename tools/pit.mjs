// Writes the cockpit layout as plain numbers for Blender: node tools/pit.mjs > layout.json
import { PANELS, ITEMS, SHEET, WHITE, frame, browAt, BROW, LIP, INN, INDEXP, HUDG, STICK, THROT, CARDP } from '../src/models/pit_layout.js';
console.log(JSON.stringify({ PANELS, ITEMS, SHEET, WHITE, LIP, INN, INDEXP, HUDG, STICK, THROT, CARDP, FRAMES: Object.fromEntries(Object.entries(PANELS).map(([k, p]) => [k, frame(p)])), BROWP: BROW.map(browAt) }));
