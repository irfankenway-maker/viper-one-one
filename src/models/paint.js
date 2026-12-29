// The paint shop. A scheme is painted once over the printed grey of the jet, into a picture of its own (paintshop.js), and then costs nothing more in flight: the skin reads that picture instead of the grey one.
// The panel lines, dirt and lettering of the print stay, only the colours change.
import { bake, unbake } from './paintshop.js';
/* What a scheme can say:
  m      the pattern: clouds, shards (straight edged splinters), facet (torn patches of small straight edges), digital, stripes (tiger), scales, chips (the older splinters), plain
  c      its colours, up to four
  p      [size of the shapes, how much of the second colour, of the third, of the fourth]
  belly  the colour below, and b: [where it begins, how soft the edge is, how much it wanders]. b[0] about 0 paints the sides in the colour of the belly too
  nose   the colour of the radome
  e      the bright colour, and where it goes: fin [from this height, 0 to 1], tip and tail [metres inwards from the outer end], f: a thin line next to it
  metal  how much the whole paint shines; gold: the bright colour is metal
  art    a drawing on fins, sides or back (paintart.js) */
const low = [.40, .15, 0], sides = [-.32, .05, .55];
// A new one goes at the end of the list (or run scripts/swatches.mjs afterwards): the small pictures in the shop are kept in this order.
export const PAINTS = [
  { id: 'std', n: 'Merrin grey', t: 'As she left the factory.' },
  // ---- the plain ones: these come with levels or with a medal (LADDER in jets.js, COAT in records.js). Only the first paint is there from the start
  { id: 'pine', n: 'Pine splinter', t: 'Four forest colours in long straight splinters, for jets that hide on roads between the trees.', m: 'shards', c: ['#4a573f', '#2a3128', '#7a6b4b', '#7b8560'], p: [1.75, .30, .22, .20], belly: '#7f8a8e', b: low },
  { id: 'fjord', n: 'Fjord splinter', t: 'Snow, ice and cold rock. Made for the far north.', m: 'shards', c: ['#dfe5e8', '#7d95a6', '#a9bcc8', '#3f4e5b'], p: [1.6, .26, .26, .16], belly: '#c3ccd1', b: low },
  { id: 'dune', n: 'Dune splinter', t: 'Sand, clay and burnt earth in hard edges. The desert training squadron wears it.', m: 'shards', c: ['#bda482', '#80614a', '#d6c6a6', '#544338'], p: [1.7, .28, .24, .14], belly: '#cfc6b2', b: low },
  { id: 'harbour', n: 'Harbour digital', t: 'Small square steps of blue and grey that blur its edges from far away.', m: 'digital', c: ['#a7b1b8', '#74828d', '#cfd6d9', '#46535f'], p: [.17, .44, .34, .24], belly: '#b7c0c5', b: low },
  { id: 'iron', n: 'Red baroness', t: 'Torn patches of iron grey, with crimson fin tops and wingtips. Friends see you coming. So does everyone else.', m: 'facet', c: ['#6e767b', '#474d52', '#8f979b', '#2f3438'], p: [.62, .46, .30, .22], belly: '#8c9498', b: low, nose: '#a9afb2', e: '#b3161b', fin: .72, tip: .55, tail: .35, f: '#e9e6df' },
  { id: 'cobalt', n: 'Open ocean', t: 'Two deep blues for long patrols over water.', m: 'clouds', c: ['#38546f', '#1f3347'], p: [1.0, .50, 0, 0], belly: '#7f95a5', b: low, nose: '#4a5a67' },
  { id: 'lizard', n: 'Lizard', t: 'Two greens and a dark grey, right round the belly. Low and fast over farmland.', m: 'clouds', c: ['#525b40', '#2f382f', '#43474a'], p: [1.0, .46, .36, 0] },
  { id: 'negev', n: 'Dry river', t: 'Sand, brown and pale green over a sky blue belly.', m: 'clouds', c: ['#c4b190', '#8a6a4e', '#7f8768'], p: [.92, .44, .34, 0], belly: '#a9c0cc', b: low, nose: '#2a2b2b' },
  { id: 'pair', n: 'Quiet pair', t: 'Slate above, pale grey below, with a line that wanders along the sides.', m: 'plain', c: ['#56616b'], belly: '#a3adb4', b: sides, nose: '#7f898f' },
  { id: 'canal', n: 'Canal guard', t: 'Grey on grey, with big orange panels edged in black so nobody on your side makes a mistake.', m: 'clouds', c: ['#8f9aa1', '#5d6971'], p: [1.0, .48, 0, 0], belly: '#a8b1b6', b: low, e: '#e07a12', fin: .60, tip: 1.05, tail: .60, f: '#141414', lineW: .10 },
  { id: 'gull', n: 'Old navy', t: 'Gull grey over white, with a blue fin and yellow lightning. The colours of the carriers long ago.', m: 'plain', c: ['#9aa09f'], belly: '#eceeea', b: [-.12, .03, 0], nose: '#1b1c1d', e: '#1d3f7d', tip: .25, tail: .25, art: 'bolt', a: ['#1d3f7d', '#f2c21c', '#ffffff'] },
  { id: 'shark', n: 'Shark mouth', t: 'Ocean grey with teeth. Best seen from very close, and only once.', m: 'clouds', c: ['#5f6c74', '#3f4a52'], p: [1.0, .44, 0, 0], belly: '#b4bdc1', b: [.05, .06, .35], art: 'shark', a: ['#a3141a', '#f4f1e8', '#101112'] },
  // ---- these come with levels, the same ones for every jet (LADDER in jets.js)
  { id: 'jungle', n: 'Jungle digital', t: 'Square steps of leaf, moss and shadow.', m: 'digital', c: ['#535f43', '#2f382c', '#80865f', '#1a211c'], p: [.17, .46, .32, .24], belly: '#8a948c', b: low },
  { id: 'polar', n: 'Polar night', t: 'White, black and one grey. It breaks up against ice and open water.', m: 'facet', c: ['#e8ecee', '#23272b', '#8d979e'], p: [.80, .42, .36, 0], belly: '#d3d9dc', b: low, nose: '#23272b' },
  { id: 'reef', n: 'Reef', t: 'Turquoise, deep blue and pale water in torn patches.', m: 'facet', c: ['#4c7f8a', '#25445a', '#94b3b6', '#16293a'], p: [.66, .46, .30, .22], belly: '#a9bfc6', b: low },
  { id: 'mirage', n: 'Desert digital', t: 'Three sands in square steps, for the long hot afternoon.', m: 'digital', c: ['#bca686', '#8b7255', '#dacdb0', '#625040'], p: [.17, .44, .32, .22], belly: '#d0c9ba', b: low },
  { id: 'check', n: 'Checkmate', t: 'Black and yellow squares on the fin, and a band of them across the back.', m: 'plain', c: ['#7b868d'], belly: '#a5aeb3', b: sides, nose: '#5f686e', art: 'check', a: ['#f0bd16', '#121314'] },
  { id: 'glass', n: 'Dark glass', t: 'A dark coat with metal in it. It turns gold when the sun is low.', m: 'plain', c: ['#474c50'], metal: .55, e: '#2c3033', fin: .86, tip: .1, tail: .1 },
  { id: 'wolf', n: 'Wolf pack', t: 'A white wolf on a black fin, and winter patches behind it.', m: 'facet', c: ['#7d878d', '#555e64', '#a4adb2'], p: [.72, .42, .30, 0], belly: '#a7afb3', b: low, nose: '#5b6469', e: '#131518', tip: .5, tail: .4, f: '#dfe4e6', art: 'wolf', a: ['#131518', '#e9eef0', '#8b979e', '#e2a31c'] },
  { id: 'pirate', n: 'Black flag', t: 'Black fins, bones and no mercy.', m: 'plain', c: ['#83898b'], belly: '#d9dcd9', b: [-.12, .03, 0], nose: '#151617', e: '#151617', tip: .5, tail: .5, f: '#e8b41a', art: 'skull', a: ['#151617', '#f2efe6', '#e8b41a'] },
  { id: 'wave', n: 'Great wave', t: 'The sea climbs up the fin. Painted for the anniversary of the fleet.', m: 'clouds', c: ['#8a99a3', '#6b7b87'], p: [1.0, .46, 0, 0], belly: '#b2bcc2', b: low, e: '#123a66', tip: .6, tail: .5, f: '#f1f4f3', art: 'wave', a: ['#123a66', '#f1f4f3', '#4f93bd', '#d8412b'] },
  { id: 'show', n: 'Display team', t: 'White, red and blue in one long sweep. Smoke not included.', m: 'plain', c: ['#dfe1e0'], belly: '#16305f', b: [.10, .02, 0], nose: '#c4161c', e: '#c4161c', tip: .7, tail: .6, f: '#16305f', art: 'show', a: ['#c4161c', '#16305f', '#dfe1e0'] },
  { id: 'eagle', n: 'Golden jubilee', t: 'Deep blue with a golden eagle across the back. One jet in the wing may wear it, for one year.', m: 'plain', c: ['#15233f'], belly: '#7f8b97', b: [.25, .05, 0], nose: '#15233f', e: '#c8952c', gold: 1, tip: .35, tail: .3, f: '#f2efe6', art: 'eagle', a: ['#c8952c', '#15233f', '#f2dc9a'] },
  { id: 'flame', n: 'Hellrider', t: 'Black, and on fire from the nose to the wings.', m: 'plain', c: ['#141517'], belly: '#1d1f21', b: low, art: 'flame', a: ['#c2210f', '#f0760f', '#ffd23a'] },
  { id: 'viper', n: 'Viper skin', t: 'Scales from nose to tail, with the diamonds of a real viper down the back.', m: 'scales', c: ['#5f6d42', '#20291a', '#b3ab66', '#10140d'], p: [.30, 0, 0, 0], belly: '#c4bf8e', b: [.30, .10, 0], art: 'viper', a: ['#e9b312', '#0d0f0a', '#a3141a', '#f4f1e8'] },
  // ---- and these with medals
  { id: 'sand', n: 'Sandstorm', t: 'Three browns for low flying over dry ground.', m: 'clouds', c: ['#b0905f', '#7d5b3a', '#c8b48a'], p: [1, .46, .30, 0], belly: '#b9bcb8', b: low },
  { id: 'wood', n: 'Tree line', t: 'Dark greens and earth, made for hills and forest.', m: 'clouds', c: ['#44543a', '#2b3528', '#6d6242'], p: [1, .46, .30, 0], belly: '#8d9592', b: low },
  { id: 'snow', n: 'First snow', t: 'White and ice blue in hard edges.', m: 'chips', c: ['#d4dade', '#7f97a8', '#a9bac4'], belly: '#c5ccd0', b: low },
  { id: 'aggr', n: 'Blue aggressor', t: 'The colours of the pilots who play the enemy in training.', m: 'chips', c: ['#5f87a8', '#26405e', '#93aebf'], belly: '#9fb4c0', b: low },
  { id: 'night', n: 'Midnight', t: 'Almost black, with a breath of blue.', m: 'plain', c: ['#20252b'], belly: '#2a2f35', b: low, e: '#2f4a66', fin: 0, tip: 0, tail: 0 },
  { id: 'red', n: 'Red tail', t: 'Dark grey with a red fin and red wingtips. Everybody will know who it was.', m: 'plain', c: ['#4b5156'], belly: '#83898c', b: low, e: '#a81d17', fin: 0, tip: 0, tail: 0 },
  // the paints of one jet: they come with its proficiency
  { id: 'dusk', jet: 'f16', n: 'Dusk raider', t: 'Slate and plum, for the last light of the day.', m: 'clouds', c: ['#4a4f60', '#2f3140', '#6b5a68'], p: [1, .46, .30, 0], belly: '#7d838c', b: low },
  { id: 'tiger', jet: 'f16', n: 'Tiger', t: 'Burnt orange with black stripes, nose to tail. Nobody hides in this.', m: 'stripes', c: ['#d0701a', '#141312', '#e9a548'], p: [1, 0, 0, 0], belly: '#e6dcc6', b: [.35, .10, .3], nose: '#141312' },
  { id: 'deep', jet: 'f18', n: 'Deep water', t: 'Three blues of the open sea.', m: 'clouds', c: ['#37566f', '#1f3448', '#5f8299'], p: [1, .46, .30, 0], belly: '#93a5ae', b: low },
  { id: 'dawn', jet: 'f18', n: 'First light', t: 'White with fins in the red of sunrise.', m: 'plain', c: ['#c9cdcf'], belly: '#dadddd', b: low, e: '#c2401f', fin: 0, tip: 0, tail: 0 },
  { id: 'ghost', jet: 'f35', n: 'Ghost', t: 'Cold pale greys that melt into cloud.', m: 'clouds', c: ['#8b949a', '#6d777e', '#a5adb2'], p: [1, .46, .30, 0], belly: '#99a1a6', b: low },
  { id: 'volt', jet: 'f35', n: 'Storm front', t: 'Near black with fins in electric blue.', m: 'plain', c: ['#23272c'], belly: '#2c3137', b: low, e: '#1f6fb5', fin: 0, tip: 0, tail: 0 },
  { id: 'gold', n: 'Legend', t: 'Black and gold. There is only one way to get it.', m: 'plain', c: ['#17181a'], belly: '#1f2022', b: low, nose: '#c08a24', e: '#c08a24', fin: 0, tip: 0, tail: 0, gold: 1, art: 'pin', a: ['#c08a24'] },
  { id: 'lagoon', jet: 'su37', n: 'Cold lagoon', t: 'Long splinters in the blues of a northern sea, right up to the fins.', m: 'shards', c: ['#7fa8bd', '#3d6580', '#b9d3dc', '#24435a'], p: [1.8, .32, .24, .16], belly: '#b4cad4', b: low, nose: '#dfe6e8' },
  { id: 'ember', jet: 'su37', n: 'Embers', t: 'Burnt black in hard splinters, still glowing at every edge.', m: 'shards', c: ['#26282b', '#141517', '#3a3d41', '#4a2a1e'], p: [1.8, .34, .22, .10], belly: '#1d1f21', b: low, nose: '#141517', e: '#e2571a', fin: .70, tip: 1.0, tail: .55, f: '#f2b23a' },
  // ---- straight from 1986. They come with levels too
  { id: 'miami', n: 'Coast highway', t: 'White, with pink, peach and teal racing past. The surf shop wants its van back.', m: 'plain', c: ['#eceae4'], belly: '#dfe3e3', b: low, nose: '#19b1b8', f: '#19b1b8', art: 'miami', a: ['#ff3f97', '#ff9d52', '#19b1b8', '#5a2a86'] },
  { id: 'sunset', n: 'Endless summer', t: 'A whole evening from nose to tail, with the sun going down on the fin. Best flown towards the west.', m: 'plain', c: ['#5a1e6e'], belly: '#2a1246', b: low, nose: '#ffc45a', f: '#ffe3a0', art: 'sunset', a: ['#ffc45a', '#ff7a45', '#e8357f', '#5a1e78', '#241048'] },
  { id: 'laser', n: 'Laser grid', t: 'Midnight blue, with a grid from the inside of a computer. Nobody knows what it calculates.', m: 'plain', c: ['#0e0c22'], belly: '#100e26', b: low, nose: '#ff3fb4', f: '#38e4ff', art: 'laser', a: ['#ff3fb4', '#2fdcf6', '#0e0c22', '#8a3df0'] },
  { id: 'vice', jet: 'f14', n: 'Neon night', t: 'Midnight blue, hot pink ends and a line of turquoise. Best worn after sunset.', m: 'plain', c: ['#1c2340'], belly: '#2d3560', b: low, nose: '#11152a', e: '#e0357f', fin: .55, tip: .9, tail: .6, f: '#2fd0c8', lineW: .10 },
  { id: 'chrome', jet: 'f14', n: 'Silver screen', t: 'Bare polished metal with orange ends. The camera loves it.', m: 'plain', c: ['#b4b9bd'], metal: .8, belly: '#a2a8ad', b: low, nose: '#1a1c1f', e: '#e8641c', fin: .55, tip: .9, tail: .6, f: '#1a1c1f', lineW: .10 },
  // ---- prestige: these come with a rank (STAR in jets.js), for jets and helicopters alike. No drawings, so that they fit every aircraft
  { id: 'star1', star: 1, n: 'Bronze star', t: 'Dark steel with bronze ends. It says: I did all of this once already.', m: 'plain', c: ['#2b2f34'], metal: .35, belly: '#3a3f45', b: low, nose: '#a4662b', e: '#a4662b', gold: .8, fin: .5, tip: .8, tail: .5, f: '#ecd0a4', lineW: .08 },
  { id: 'star2', star: 2, n: 'Black square', t: 'Small steps of black and wine red. Hard to see, easy to remember.', m: 'digital', c: ['#24272b', '#121315', '#4a1218', '#6e1b22'], p: [.17, .46, .30, .22], belly: '#1b1d20', b: low, nose: '#121315' },
  { id: 'star3', star: 3, n: 'Snow leopard', t: 'White and silver splinters with gold at every end. It hides in snow, and nowhere else.', m: 'shards', c: ['#e9edef', '#aab6be', '#cdd6db', '#5e6b75'], p: [1.5, .28, .24, .10], belly: '#dfe5e8', b: low, nose: '#c79431', e: '#c79431', gold: .9, fin: .55, tip: .7, tail: .5, f: '#2a2d31', lineW: .08 },
  { id: 'star5', star: 5, n: 'Royal purple', t: 'Torn patches of violet and midnight with a golden edge. The king asked for it back. No.', m: 'facet', c: ['#4b2a7a', '#241448', '#7447a8', '#150c2c'], p: [.66, .46, .30, .22], belly: '#33206a', b: low, nose: '#d3a43c', e: '#d3a43c', gold: .9, fin: .66, tip: .6, tail: .4, f: '#f3e3b0', lineW: .06 },
  { id: 'star7', star: 7, n: 'White tiger', t: 'White with black stripes, nose to tail. There are only a few left in the wild.', m: 'stripes', c: ['#eef0f0', '#141517', '#c5d3dc'], p: [1, 0, 0, 0], belly: '#f4f5f4', b: [.35, .10, .3], nose: '#141517' },
  { id: 'star10', star: 10, n: 'Solid gold', t: 'All of it. Accounting has stopped answering the phone.', m: 'plain', c: ['#d2a03a'], metal: .92, belly: '#b9852a', b: low, nose: '#17181a', e: '#17181a', fin: .82, tip: .35, tail: .3, f: '#fff0c4', lineW: .06 },
  { id: 'star15', star: 15, n: 'Liquid night', t: 'Black chrome with a line of light. You see the sky in it before you see the aircraft.', m: 'plain', c: ['#1b2030'], metal: .95, belly: '#12141f', b: low, nose: '#0f1118', e: '#ff3fb4', fin: .72, tip: .4, tail: .35, f: '#38e4ff', lineW: .10 },
];
const sw = (q) => { const L = q.id === 'std' ? ['#5d6468', '#9aa2a6'] : [...q.c.slice(0, 3), ...(q.e ? [q.e] : [])]; return `linear-gradient(135deg,${L.map((c, i) => `${c} ${i * 100 / L.length}% ${(i + 1) * 100 / L.length}%`).join(',')})`; };
for (const q of PAINTS) q.sw = sw(q);   // for the shop, where there is no small picture of it
// T: where fin, wing tips, nose and tailplane begin on this aircraft (specs.js)
export const schemed = (id) => !!PAINTS.find((x) => x.id === id)?.m;
export const paintU = () => ({ pnM: { value: 0 } });
export function setPaint(jet, id) { const q = PAINTS.find((x) => x.id === id) || PAINTS[0]; if (jet.painted === q.id) return; const t = q.m ? bake(jet, q) : null; if (!t) unbake(jet); jet.painted = t ? q.id : 'std'; jet.skin.map = t || jet.src.c; jet.coat.pnM.value = t ? 1 : 0; }
// the picture's alpha says how much of the paint is metal
export const PAINT_P = 'uniform float pnM;\n';
export const PAINT_S = 'float pnGold = pnM * (1. - diffuseColor.a);\n';
