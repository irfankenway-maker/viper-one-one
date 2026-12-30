// Every vehicle on the ground, and what stands around them. One loaded shape per kind, one draw call per kind: turret, gun, wheels, dish and rotors are moved in the shader.
import * as THREE from 'three'; import { coarse, DETAIL } from '../gfx/lod.js'; import { lit } from '../gfx/common.js';
export const CAP = { tank: 28, apc: 28, aa: 9, sam: 5, radar: 3, tech: 24, fuel: 12, ammo: 12, medic: 6, heli: 10, bandit: 7, cargo: 1, boat: 38, camp: 1, cover: 48, post: 12, gbu: 6, cbu: 4, arm: 3, rkt: 26, samm: 5 };
const PART = { hull: 0, turret: 1, gun: 2, wheel: 3, rotor: 4, tail: 5 }, MAT = { paint: 0, dark: 1, rubber: 1, metal: 2, glass: 3, lamp: 4, cloth: 5, hot: 2, plain: 6 };
const VP = /* glsl */`attribute vec4 aP, aT, iA, iB, iC, iD, iE; varying vec3 lp, ln, vTint; varying float vM, vBurn;
vec3 rY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x); }
vec3 rX(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
vec3 rZ(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z); }
void pose(inout vec3 p, inout vec3 n) { float k = aP.w;
  if (k > 4.5) { p = aP.xyz + rX(p - aP.xyz, iC.z * 3.); n = rX(n, iC.z * 3.); }
  else if (k > 3.5) { p = aP.xyz + rY(p - aP.xyz, iC.z); n = rY(n, iC.z); }
  else if (k > 2.5) { p = aP.xyz + rX(p - aP.xyz, iC.z); n = rX(n, iC.z); }
  else if (k > .5) { if (k > 1.5) { vec3 q = p - aP.xyz; q.z += iC.y; p = aP.xyz + rX(q, iB.w); n = rX(n, iB.w); }
    p = aT.xyz + rY(p - aT.xyz, iB.z); n = rY(n, iB.z); if (iD.y > .01 || iD.w != 0.) { p = aT.xyz + rZ(p - aT.xyz, iD.w); n = rZ(n, iD.w); p += iD.xyz; } }
  p = rY(rX(rZ(p, iB.y), iB.x), iA.w) * iC.w + iA.xyz; n = rY(rX(rZ(n, iB.y), iB.x), iA.w); }`;
const PAR = 'varying vec3 lp, ln, vTint; varying float vM, vBurn;';
const SURF = /* glsl */`vec3 b = vColor.rgb; float n1 = texture(noise3, lp / 4.).r, n2 = texture(noise3, lp / .8).r, n3 = texture(noise3, lp / 13. + .4).r;
if (vM < .5) { b *= vTint; b = mix(b, b * vec3(.52, .60, .48), smoothstep(.50, .53, n1)); b = mix(b, b * vec3(1.22, 1.16, 1.02), smoothstep(.55, .57, n3)); b *= .78 + .44 * n2; b = mix(b, vec3(.25, .205, .14), (1. - smoothstep(.2, 1.5, lp.y)) * .8 * n2 * 1.3); b = mix(b, vec3(.30, .27, .22), smoothstep(.62, .8, n2) * .35 * step(.6, ln.y)); roughnessFactor = .84; }
else if (vM < 1.5) { b *= .7 + .6 * n2; b = mix(b, vec3(.16, .13, .09), (1. - smoothstep(.0, 1.2, lp.y)) * .6 * n2); roughnessFactor = .92; }
else if (vM < 2.5) { b *= .7 + .5 * n2; roughnessFactor = .38 + .3 * n1; metalnessFactor = .7; }
else if (vM < 3.5) { b = vec3(.015, .02, .024); roughnessFactor = .06; metalnessFactor = .2; }
else if (vM < 4.5) { totalEmissiveRadiance += b * 5.; }
else if (vM < 5.5) { b *= vTint * (.82 + .3 * n2); roughnessFactor = .97; }
else { b *= .84 + .24 * n2; b *= 1. - .18 * smoothstep(.55, .75, n1); roughnessFactor = .58; }          // plain paint: ambulances, boats, aircraft, weapons
float bn = vBurn * smoothstep(.12, .45, n1 + vBurn * .32); b = mix(b, vec3(.013, .012, .012), bn); roughnessFactor = mix(roughnessFactor, .95, bn); metalnessFactor *= 1. - bn;
if (vBurn > .02) { totalEmissiveRadiance *= 1. - bn; totalEmissiveRadiance += vBurn * vec3(2.4, .5, .06) * smoothstep(.60, .74, texture(noise3, lp / 1.3 + vec3(0., -time * .3, 0.)).r) * .8; }
diffuseColor.rgb = b;`;
let mat = null; const material = () => mat ||= lit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), { key: 'fleet', vpars: VP, nvert: 'vec3 P_ = position; lp = position; ln = normal; vM = aT.w; vBurn = iC.x; vTint = iE.rgb; pose(P_, objectNormal);', vert: 'transformed = P_;', pars: PAR, surf: SURF });
// all the meshes of a loaded model melted into one, each corner remembering which part it belongs to
function weld(root) {
  root.updateMatrixWorld(true); const L = []; let tp = new THREE.Vector3(), n = 0; root.traverse((o) => { if (!o.isMesh) return; const name = /_(hull|turret|gun|wheel|rotor|tail)/.exec(o.name) || /_(hull|turret|gun|wheel|rotor|tail)/.exec(o.parent?.name || ''); const p = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld), k = PART[name?.[1]] ?? 0; if (k === 1) tp = p; L.push({ o, p, k }); const i = o.geometry.index; n += i ? i.count : o.geometry.attributes.position.count; });
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), A = new Float32Array(n * 4), T = new Float32Array(n * 4), v = new THREE.Vector3(); let j = 0;
  for (const { o, p, k } of L) { const g = o.geometry, a = g.attributes, ix = g.index, m = ix ? ix.count : a.position.count, mt = MAT[o.material.name] ?? 0, nm = new THREE.Matrix3().getNormalMatrix(o.matrixWorld);
    for (let i = 0; i < m; i++, j++) { const q = ix ? ix.getX(i) : i; v.fromBufferAttribute(a.position, q).applyMatrix4(o.matrixWorld); P[j * 3] = v.x; P[j * 3 + 1] = v.y; P[j * 3 + 2] = v.z; v.fromBufferAttribute(a.normal, q).applyMatrix3(nm).normalize(); N[j * 3] = v.x; N[j * 3 + 1] = v.y; N[j * 3 + 2] = v.z; for (let c = 0; c < 3; c++) C[j * 3 + c] = a.color ? a.color.getComponent(q, c) : .4; A[j * 4] = p.x; A[j * 4 + 1] = p.y; A[j * 4 + 2] = p.z; A[j * 4 + 3] = k; T[j * 4] = tp.x; T[j * 4 + 1] = tp.y; T[j * 4 + 2] = tp.z; T[j * 4 + 3] = mt; } }
  return { P, N, C, A, T, n };
}
const FAR = 250, EYE = new THREE.Vector3(), FW = new THREE.Vector3(), WHITE = [1, 1, 1], NOPOP = [0, 0, 0, 0];
export class Fleet {
  constructor(src, scene) {
    this.kinds = {}; this.group = new THREE.Group(); this.group.name = 'fleet'; scene.add(this.group);
    for (const [kind, cap] of Object.entries(CAP)) { const s = src[kind] || src[{ aa: 'apc', tech: 'apc', medic: 'apc' }[kind] || 'tank'], w = weld(s), g = new THREE.InstancedBufferGeometry(), set = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(a, k)); set('position', w.P, 3); set('normal', w.N, 3); set('color', w.C, 3); set('aP', w.A, 4); set('aT', w.T, 4); const I = ['iA', 'iB', 'iC', 'iD', 'iE'].map((n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }); const last = (g, I, name) => { g.instanceCount = 0; const m = new THREE.Mesh(g, material()); m.frustumCulled = false; m.name = name; this.group.add(m); return { g, m, I, cap, n: 0 }; }; const K = this.kinds[kind] = last(g, I, 'fleet-' + kind); if (w.n < 1800) continue;
      // the same thing far away, from a third of the triangles, with its own list
      const q = coarse(g, .3, (i) => w.A[i * 4 + 3]), f = new THREE.InstancedBufferGeometry(); for (const k in q.attributes) f.setAttribute(k, q.attributes[k]); K.far = last(f, ['iA', 'iB', 'iC', 'iD', 'iE'].map((n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); a.setUsage(THREE.DynamicDrawUsage); f.setAttribute(n, a); return a; }), 'far-' + kind); }
    // soft dark patches under everything, so that it stands on the ground
    const q = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); q.index = pl.index; q.setAttribute('position', pl.attributes.position); this.sn = 160; this.sA = new THREE.InstancedBufferAttribute(new Float32Array(this.sn * 4), 4); this.sB = new THREE.InstancedBufferAttribute(new Float32Array(this.sn * 4), 4); for (const a of [this.sA, this.sB]) a.setUsage(THREE.DynamicDrawUsage); q.setAttribute('iA', this.sA); q.setAttribute('iB', this.sB); q.instanceCount = 0;
    this.shade = new THREE.Mesh(q, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, vertexShader: 'attribute vec4 iA, iB; varying vec2 vu; varying vec3 vb; void main() { vu = position.xz; vb = iB.xyz; vec2 q = position.xz * (iB.xy + .9); float c = cos(iA.w), s = sin(iA.w); vec3 p = vec3(c * q.x + s * q.y, 0., c * q.y - s * q.x); p.y += -q.y * iB.w; gl_Position = projectionMatrix * viewMatrix * vec4(p + iA.xyz, 1.); }', fragmentShader: 'varying vec2 vu; varying vec3 vb; void main() { vec2 h = vb.xy + .9, d = h - abs(vu) * h; float a = smoothstep(0., 1.5, d.x) * smoothstep(0., 1.5, d.y); gl_FragColor = vec4(0., 0., 0., a * vb.z); }' })); this.shade.frustumCulled = false; this.shade.renderOrder = 9; this.group.add(this.shade); this.ns = 0; this.first = true;
  }
  begin(cam) { EYE.copy(cam.position); cam.getWorldDirection(FW); for (const k in this.kinds) { const K = this.kinds[k]; K.n = 0; if (K.far) K.far.n = 0; } this.ns = 0; this.fd = (FAR * DETAIL.v) ** 2; }
  // is it worth drawing? behind the eye or too far away: no
  seen(x, y, z, r = 12) { const dx = x - EYE.x, dy = y - EYE.y, dz = z - EYE.z, d = dx * FW.x + dy * FW.y + dz * FW.z; return d > -r && d < 5200; }
  put(kind, x, y, z, yaw, pitch = 0, roll = 0, turret = 0, el = 0, burnt = 0, rec = 0, spin = 0, scale = 1, tint = WHITE, pop = NOPOP) { let K = this.kinds[kind]; if (K.n + (K.far?.n || 0) >= K.cap || !this.seen(x, y, z)) return; if (K.far && (x - EYE.x) ** 2 + (y - EYE.y) ** 2 + (z - EYE.z) ** 2 > this.fd * scale * scale) K = K.far; const j = K.n++ * 4, [A, B, C, D, E] = K.I; const a = A.array, b = B.array, c = C.array, d = D.array, e = E.array; a[j] = x; a[j + 1] = y; a[j + 2] = z; a[j + 3] = yaw; b[j] = pitch; b[j + 1] = roll; b[j + 2] = turret; b[j + 3] = el; c[j] = burnt; c[j + 1] = rec; c[j + 2] = spin; c[j + 3] = scale; d[j] = pop[0]; d[j + 1] = pop[1]; d[j + 2] = pop[2]; d[j + 3] = pop[3]; e[j] = tint[0]; e[j + 1] = tint[1]; e[j + 2] = tint[2]; }
  shadow(x, y, z, yaw, hw, hl, a = .6, slope = 0) { if (this.ns >= this.sn || !this.seen(x, y, z, 6)) return; const j = this.ns++ * 4, A = this.sA.array, B = this.sB.array; A[j] = x; A[j + 1] = y + .09; A[j + 2] = z; A[j + 3] = yaw; B[j] = hw; B[j + 1] = hl; B[j + 2] = a; B[j + 3] = Math.tan(slope); }
  end() {
    if (this.first) { this.first = false; for (const k in this.kinds) for (const fd of [0, 1e12]) { this.fd = fd; this.put(k, EYE.x + FW.x * 30, -400, EYE.z + FW.z * 30, 0); } this.shadow(EYE.x + FW.x * 30, -400, EYE.z + FW.z * 30, 0, 1, 1); this.ns = 1; }      // the first picture draws one of each under the ground, so nothing has to be prepared in the middle of a fight
    for (const k in this.kinds) for (const K of [this.kinds[k], this.kinds[k].far]) { if (!K) continue; K.g.instanceCount = K.n; K.m.visible = K.n > 0; if (K.n) for (const a of K.I) { a.clearUpdateRanges(); a.addUpdateRange(0, K.n * 4); a.needsUpdate = true; } }
    this.shade.geometry.instanceCount = this.ns; this.shade.visible = this.ns > 0; if (this.ns) for (const a of [this.sA, this.sB]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.ns * 4); a.needsUpdate = true; }
  }
}
