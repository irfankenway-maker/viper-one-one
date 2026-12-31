// Neon over the roofs and beside the roads: the signs of 1986. One picture holds them all, one drawing puts them everywhere. By day the tubes are pale, after dark they burn; a few have a loose wire.
import * as THREE from 'three'; import { U, SKY_GLSL } from '../gfx/common.js'; import { QUAY, BUILD, ground, rand } from './layout.js'; import { ROADS as R1 } from './desert_layout.js'; import { ROADS as R2 } from './snow_layout.js'; import { ROADS as R3 } from './jungle_layout.js'; import { ROADS as R4 } from './canyon_layout.js'; import { ROADS as R5 } from './farm_layout.js'; import { NIGHT, SOBER } from './world.js';
const P = '#ff3fa4', C = '#35e6ff', A = '#ffb340', V = '#a77bff', G = '#58ffb0', R = '#ff5148';
// two lines each: words, letters, colour. The town reads as if nobody had told it that there is a war on
const SIGNS = [
  [['Hotel', 's', C], ['MERIDIAN', 'b', P]], [['ARCADE', 'b', C], ['OPEN ALL NIGHT', 'c', P]], [['VIDEO', 'b', P], ['RENTALS', 'c', C]], [['Starlite', 's', P], ['DINER', 'b', C]],
  [['Roller', 's', A], ['DISCO', 'b', P]], [['TAPES', 'b', A], ['& RECORDS', 'c', C]], [['MOTEL', 'b', P], ['VACANCY', 'c', G]], [['Harbour', 's', C], ['LANES', 'b', A]],
  [['86.1 FM', 'b', C], ['RADIO SKYWATCH', 'c', P]], [['Flamingo', 's', P], ['COCKTAILS', 'c', C]], [['CINEMA', 'b', A], ['NOW SHOWING: VIPER', 'c', P]], [['SYNTH', 'b', V], ['CITY', 'b', C]],
  [['Tropic', 's', A], ['TAN', 'b', P]], [['NOODLES', 'b', R], ['24 HOURS', 'c', A]], [['GYM', 'b', P], ['HEADBANDS FREE', 'c', C]], [['Last', 's', A], ['GAS', 'b', R]] ];
const NX = 4, NY = 4, W = 512, H = 256;
function sheet() {
  const c = document.createElement('canvas'); c.width = W * NX; c.height = H * NY; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); g.lineJoin = g.lineCap = 'round';
  const tube = (draw, col, w) => { for (const [k, lw, a] of [[26, w * 1.6, .55], [9, w * 1.25, .9]]) { g.shadowColor = col; g.shadowBlur = k; g.strokeStyle = col; g.globalAlpha = a; g.lineWidth = lw; draw(); } g.shadowBlur = 0; g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = w * .42; draw(); };
  const paint = () => { g.clearRect(0, 0, c.width, c.height); SIGNS.forEach((L, i) => { g.save(); g.translate(i % NX * W, (i / NX | 0) * H); g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.fillStyle = 'rgba(14,8,26,.86)'; g.beginPath(); g.roundRect(20, 20, W - 40, H - 40, 26); g.fill();
    tube(() => { g.beginPath(); g.roundRect(24, 24, W - 48, H - 48, 24); g.stroke(); }, L[1][2], 7); g.textAlign = 'center'; g.textBaseline = 'middle';
    const tall = L.map(([, k]) => k === 'c' ? 50 : k === 's' ? 112 : 96), all = tall[0] + tall[1], y0 = H / 2 - all / 2; L.forEach(([w, k, col], j) => { let s = tall[j] * (k === 's' ? 1.05 : 1.12); const f = () => { g.font = k === 's' ? `400 ${s}px Yellowtail, cursive` : `700 ${s}px "Saira Condensed", sans-serif`; g.letterSpacing = k === 's' ? '0px' : k === 'c' ? '4px' : '7px'; }; f(); const m = g.measureText(w).width; if (m > W - 96) { s *= (W - 96) / m; f(); } const y = y0 + (j ? tall[0] : 0) + tall[j] / 2 + 2; tube(() => g.strokeText(w, W / 2, y), col, k === 'c' ? 5 : 7); }); g.restore(); }); t.needsUpdate = true; };
  paint(); Promise.all(['400 60px Yellowtail', '700 60px "Saira Condensed"'].map((f) => document.fonts.load(f))).then(paint, () => {}); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
import { vibe } from '../modern/vibe.js';
// the signs belong to 1986: in the style of today the roofs stay empty
const up = []; export const showNeon = () => { SOBER.value = vibe.modern ? 1 : 0; for (const m of up) m.visible = !vibe.modern; };
let tex = null; export const NEON = { value: 1 };
const VS = SKY_GLSL + /* glsl */`attribute vec4 iA; attribute vec4 iB; varying vec3 vQ; varying vec3 vP; varying vec2 vS; void main() { vec3 p = position * vec3(iB.x, iB.x * .5, 1.); float a = iA.w; p = vec3(cos(a) * p.x, p.y, -sin(a) * p.x) + iA.xyz; vP = p; vQ = vec3(uv, iB.y); vS = iB.zw; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const FS = SKY_GLSL + /* glsl */`uniform sampler2D map; uniform float night, on, time; varying vec3 vQ, vP; varying vec2 vS; void main() {
  vec2 q = vQ.xy; if (!gl_FrontFacing) q.x = 1. - q.x; vec4 c = texture2D(map, (vec2(mod(vQ.z, ${NX}.), ${NY - 1}. - floor(vQ.z / ${NX}.)) + q) / vec2(${NX}., ${NY}.)); if (c.a < .02) discard;
  float up = step(.5, q.y), n = fract(sin(floor(time * 13.) * 7.3 + vS.x * 91.) * 4375.5), bad = vS.y > .8 ? mix(1., step(.35, n), step(.62, fract(time * .17 + vS.x)) * up) : vS.y > .55 ? mix(1., .25 + .75 * step(.5, fract(time * .8 + vS.x)), 1. - up) : 1.;
  float k = on * smoothstep(.02, 1., night) * bad; vec3 l = c.rgb * c.rgb * (.35 * air[5] + k * vec3(5.2)); float hz = hazeAmt(cameraPosition, vP); vec3 d = normalize(vP - cameraPosition); gl_FragColor = vec4(mix(l * c.a, hazeCol(d) * c.a, hz * (1. - .35 * k)), c.a); }`;
// where they stand: x, y of the lower edge, z, turn, width, sign
const AWAY = { desert: [R1, [15, 6, 3, 13]], snow: [R2, [0, 7, 3, 10]], jungle: [R3, [12, 9, 6, 2]], canyon: [R4, [6, 4, 15, 3]], farm: [R5, [3, 15, 6, 5]] };
function places(id) {
  const r = rand(1986), L = []; if (AWAY[id]) { const [roads, S] = AWAY[id]; // on two poles beside the longer roads, where the ground is level
    for (const [x0, z0, x1, z1, w] of [...roads].sort((a, b) => Math.hypot(b[2] - b[0], b[3] - b[1]) - Math.hypot(a[2] - a[0], a[3] - a[1]))) { if (L.length >= 12) break; const l = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / l, dz = (z1 - z0) / l; for (const k of [.34, .66]) for (const q of [1, -1]) { const x = x0 + (x1 - x0) * k - dz * q * (w + 17), z = z0 + (z1 - z0) * k + dx * q * (w + 17), y = ground(x, z), a = Math.atan2(dx, dz); if (Math.max(Math.abs(x), Math.abs(z)) > 2900 || L.some((o) => Math.hypot(o[0] - x, o[2] - z) < 480) || Math.abs(y - ground(x0 + (x1 - x0) * k, z0 + (z1 - z0) * k)) > 2.5 || Math.abs(ground(x + 10, z) - ground(x - 10, z)) + Math.abs(ground(x, z + 10) - ground(x, z - 10)) > 3) continue; L.push([x, y + 13, z, a, 24, S[L.length % S.length], r(), r(), 15]); break; } }
    return L; }
  const B = BUILD.filter((b) => b.h > 22 && b.h < 92 && Math.min(b.x1 - b.x0, b.z1 - b.z0) > 20).map((b) => ({ b, x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, k: r() })).sort((a, b) => a.k - b.k);
  for (const { b, x, z } of B) { if (L.length >= 84) break; if (L.some((o) => Math.hypot(o[0] - x, o[2] - z) < 170)) continue; const w = Math.min(54, Math.max(30, Math.max(b.x1 - b.x0, b.z1 - b.z0) * 1.05)), along = b.x1 - b.x0 > b.z1 - b.z0; L.push([x, QUAY + b.h + 5, z, (along ? 0 : Math.PI / 2) + (r() < .5 ? Math.PI : 0), w, L.length % (SIGNS.length - 1), r(), r(), 9]); }
  return L;
}
export function buildNeon(scene, id) {
  const L = places(id); if (!L.length) return null; tex ||= sheet(); const g = new THREE.InstancedBufferGeometry(), v = [], uv = [], ix = [], quad = (x0, x1, y0, y1) => { const n = v.length / 3; v.push(x0, y0, 0, x1, y0, 0, x1, y1, 0, x0, y1, 0); uv.push(0, 0, 1, 0, 1, 1, 0, 1); ix.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  quad(-.5, .5, 0, 1); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const A = [], Q = [];
  for (const [x, y, z, a, w, s, p, q] of L) { A.push(x, y, z, a); Q.push(w, s, p, q); }
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(new Float32Array(Q), 4)); g.instanceCount = L.length;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { sky: U.sky, sunDir: U.sunDir, sunCol: U.sunCol, haze: U.haze, air: U.air, time: U.time, map: { value: tex }, night: NIGHT, on: NEON }, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }));
  m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = 40; m.name = 'neon'; m.userData.noShadow = true; scene.add(m);
  // steel legs
  const S = new THREE.InstancedMesh(new THREE.BoxGeometry(.7, 9, .7), new THREE.MeshBasicMaterial({ color: 0x15121c }), L.length * 2), M = new THREE.Matrix4(); L.forEach(([x, y, z, a, w, , , , h], i) => [-1, 1].forEach((d, j) => S.setMatrixAt(i * 2 + j, M.makeScale(1, h / 9, 1).setPosition(x + Math.cos(a) * w * .3 * d, y - h / 2 + 1, z - Math.sin(a) * w * .3 * d)))); S.name = 'neonlegs'; S.frustumCulled = false; S.userData.noShadow = true; scene.add(S); up.push(m, S); m.visible = S.visible = !vibe.modern;
  return m;
}
