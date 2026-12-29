// Writes the F/A-18E's cockpit layout as plain numbers for Blender: node tools/pit18.mjs > layout.json
import * as L from '../src/models/pit18_layout.js';
const { PANELS, ITEMS, SHEET, WHITE, LIP, INN, INDEXP, HUDG, HEX, STICK, THROT, TURN, CARDP, DISP, BOXP, BOW, bow, frame } = L;
// the bow as a list of cuts, from the right foot over the top to the left one: point on its inner edge, outwards, and the same for its legs' slope
const CUTS = []; for (let a = -90; a <= 270; a += 5) CUTS.push([a, bow(a), bow(a, 1).map((q, i) => q - bow(a)[i])]);
console.log(JSON.stringify({ PANELS, ITEMS, SHEET, WHITE, LIP, INN, INDEXP, HUDG, HEX, STICK, THROT, TURN, CARDP, DISP, BOXP, BOW, CUTS, BROWP: [], FRAMES: Object.fromEntries(Object.entries(PANELS).map(([k, p]) => [k, frame(p)])) }));
