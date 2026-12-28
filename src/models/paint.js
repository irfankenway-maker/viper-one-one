// The paint shop. A scheme is laid over the printed grey of the F-16 in its shader: the panel lines, dirt and markings of the print stay, only the colours change.
import * as THREE from 'three';
const C = (h) => new THREE.Color(h);
// mode: 0 the grey as printed, 1 soft clouds, 2 hard splinters, 3 plain with coloured fin and tips. a, b, c: the three colours; d: the belly
export const PAINTS = [
  { id: 'std', n: 'Merrin grey', t: 'As she left the factory.', mode: 0, sw: 'linear-gradient(135deg,#5d6468 50%,#9aa2a6 50%)' },
  { id: 'sand', n: 'Sandstorm', t: 'Three browns for low flying over dry ground.', mode: 1, a: '#b0905f', b: '#7d5b3a', c: '#c8b48a', d: '#b9bcb8', sw: 'linear-gradient(135deg,#b0905f 34%,#7d5b3a 34% 67%,#c8b48a 67%)' },
  { id: 'wood', n: 'Tree line', t: 'Dark greens and earth, made for hills and forest.', mode: 1, a: '#44543a', b: '#2b3528', c: '#6d6242', d: '#8d9592', sw: 'linear-gradient(135deg,#44543a 34%,#2b3528 34% 67%,#6d6242 67%)' },
  { id: 'snow', n: 'First snow', t: 'White and ice blue in hard edges.', mode: 2, a: '#d4dade', b: '#7f97a8', c: '#a9bac4', d: '#c5ccd0', sw: 'linear-gradient(135deg,#d4dade 34%,#7f97a8 34% 67%,#a9bac4 67%)' },
  { id: 'aggr', n: 'Blue aggressor', t: 'The colours of the pilots who play the enemy in training.', mode: 2, a: '#5f87a8', b: '#26405e', c: '#93aebf', d: '#9fb4c0', sw: 'linear-gradient(135deg,#5f87a8 34%,#26405e 34% 67%,#93aebf 67%)' },
  { id: 'night', n: 'Midnight', t: 'Almost black, with a breath of blue.', mode: 3, a: '#20252b', b: '#20252b', c: '#2f4a66', d: '#2a2f35', sw: 'linear-gradient(135deg,#20252b 70%,#2f4a66 70%)' },
  { id: 'red', n: 'Red tail', t: 'Dark grey with a red fin and red wingtips. Everybody will know who it was.', mode: 3, a: '#4b5156', b: '#4b5156', c: '#a81d17', d: '#83898c', sw: 'linear-gradient(135deg,#4b5156 60%,#a81d17 60%)' },
  // the paints of one jet: they come with its proficiency
  { id: 'dusk', jet: 'f16', n: 'Dusk raider', t: 'Slate and plum, for the last light of the day.', mode: 1, a: '#4a4f60', b: '#2f3140', c: '#6b5a68', d: '#7d838c', sw: 'linear-gradient(135deg,#4a4f60 34%,#2f3140 34% 67%,#6b5a68 67%)' },
  { id: 'tiger', jet: 'f16', n: 'Tiger', t: 'Burnt orange and black in hard edges. Nobody hides in this.', mode: 2, a: '#b5631c', b: '#1b1a19', c: '#d99a3e', d: '#8c8780', sw: 'linear-gradient(135deg,#b5631c 34%,#1b1a19 34% 67%,#d99a3e 67%)' },
  { id: 'deep', jet: 'f18', n: 'Deep water', t: 'Three blues of the open sea.', mode: 1, a: '#37566f', b: '#1f3448', c: '#5f8299', d: '#93a5ae', sw: 'linear-gradient(135deg,#37566f 34%,#1f3448 34% 67%,#5f8299 67%)' },
  { id: 'dawn', jet: 'f18', n: 'First light', t: 'White with fins in the red of sunrise.', mode: 3, a: '#c9cdcf', b: '#c9cdcf', c: '#c2401f', d: '#dadddd', sw: 'linear-gradient(135deg,#c9cdcf 60%,#c2401f 60%)' },
  { id: 'ghost', jet: 'f35', n: 'Ghost', t: 'Cold pale greys that melt into cloud.', mode: 1, a: '#8b949a', b: '#6d777e', c: '#a5adb2', d: '#99a1a6', sw: 'linear-gradient(135deg,#8b949a 34%,#6d777e 34% 67%,#a5adb2 67%)' },
  { id: 'volt', jet: 'f35', n: 'Storm front', t: 'Near black with fins in electric blue.', mode: 3, a: '#23272c', b: '#23272c', c: '#1f6fb5', d: '#2c3137', sw: 'linear-gradient(135deg,#23272c 60%,#1f6fb5 60%)' },
  { id: 'gold', n: 'Legend', t: 'Black and gold. There is only one way to get it.', mode: 3, a: '#17181a', b: '#17181a', c: '#c08a24', d: '#1f2022', gold: 1, sw: 'linear-gradient(135deg,#17181a 55%,#c08a24 55%)' },
];
// T: where fin, wing tips, nose and tailplane begin on this aircraft (specs.js)
export const paintU = (T) => ({ pnT: { value: new THREE.Vector4(T[0], T[1], T[2], T[3]) }, pnQ: { value: new THREE.Vector3(T[4], T[5], T[6]) }, pnM: { value: 0 }, pnA: { value: C('#fff') }, pnB: { value: C('#fff') }, pnC: { value: C('#fff') }, pnD: { value: C('#fff') }, pnG: { value: 0 } });
export function setPaint(u, id) { const q = PAINTS.find((x) => x.id === id) || PAINTS[0]; u.pnM.value = q.mode; u.pnG.value = q.gold || 0; if (q.mode) { u.pnA.value.set(q.a); u.pnB.value.set(q.b); u.pnC.value.set(q.c); u.pnD.value.set(q.d); } }
export const PAINT_VP = 'attribute vec3 rp; attribute vec3 rn_; varying vec3 vrp; varying vec3 vrn;', PAINT_V = 'vrp = rp; vrn = rn_;';
export const PAINT_P = 'varying vec3 vrp; varying vec3 vrn; uniform float pnM, pnG; uniform vec4 pnT; uniform vec3 pnQ; uniform vec3 pnA, pnB, pnC, pnD;\nvec2 pnh(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }\n';
// det: how much lighter or darker the print is here than around here. That is all the wear and all the lettering
export const PAINT_S = `float pnGold = 0.; if (pnM > .5) { vec3 lm = vec3(.3, .59, .11); float near_ = dot(diffuseColor.rgb, lm), far_ = dot(texture2D(map, vMapUv, 5.).rgb, lm), det = clamp(near_ / max(far_, .012), .25, 1.9); vec3 q = vrp; vec3 col = pnA;
  if (pnM < 1.5) { vec3 w = q * vec3(.17, .10, .155); float n = texture(noise3, w + .13).r + .45 * texture(noise3, w * 2.3 + .7).r, n2 = texture(noise3, w * .9 + .51).r + .45 * texture(noise3, w * 2.1 + .27).r; float e = .012; col = mix(col, pnB, smoothstep(.70 - e, .70 + e, n)); col = mix(col, pnC, smoothstep(.80 - e, .80 + e, n2)); }
  else if (pnM < 2.5) { vec2 g = vec2(q.x * .95 + q.y * 1.3, q.z * .62 + q.x * .22) * .52, i = floor(g), f = fract(g); float d1 = 9., k = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(float(x), float(y)), h = pnh(i + o), r = o + h - f; float d = abs(r.x) + abs(r.y) * .8; if (d < d1) { d1 = d; k = fract(h.x * 7.3 + h.y * 3.1); } } col = k < .42 ? pnA : k < .72 ? pnB : pnC; }
  else { float fin = step(pnT.x, q.y) * step(pnT.y, q.z), tip = step(pnT.z, abs(q.x)), tail = step(pnQ.x, abs(q.x)) * step(pnQ.y, q.z), line = step(abs(abs(q.x) - pnQ.z), .05) * step(.75, q.y) * step(-1.5, q.z) * (1. - fin), nose = step(q.z, pnT.w); float k = max(max(fin, tip), max(tail, max(line * pnG, nose * pnG))); col = mix(pnA, pnC, k); pnGold = k * pnG; }
  col = mix(col, pnD, smoothstep(.25, .55, -normalize(vrn).y) * (1. - pnGold)); diffuseColor.rgb = col * mix(1., det, .85); }
`;
