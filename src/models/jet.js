// The F-16: loads the model, dresses it, and moves everything that moves on the real one.
import * as THREE from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { lit, U, SKY_GLSL } from '../gfx/common.js'; import { flameSet, vapour } from '../fx/plume.js';
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const tex = (l, u, srgb) => l.loadAsync(u).then((t) => { t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t; });
export async function loadF16(half = false) {
  const L = new THREE.TextureLoader(), [g, c, n, ao] = await Promise.all([new GLTFLoader().loadAsync('models/f16.glb'), tex(L, `tex/f16_c${half ? '_s' : ''}.webp`, true), tex(L, `tex/f16_n${half ? '_s' : ''}.webp`), tex(L, 'tex/f16_ao.webp')]);
  return { scene: g.scene, c, n, ao };
}
export class Jet {
  constructor(src) {
    const g = this.root = new THREE.Group(), m = src.scene.clone(true); g.add(m); this.ab = 0; this.heat = 0; this.s = { e: 0, a: 0, r: 0, f: 0, b: 0, l: 0 }; const parts = this.parts = {};
    this.wear = { value: 0 }; this.glowU = { value: 0 };
    const mats = {
      skin: lit(new THREE.MeshStandardMaterial({ map: src.c, metalness: .12, roughness: .5, normalMap: src.n }), { jet: true, key: 'skin', uniforms: { aoT: { value: src.ao } }, pars: 'uniform sampler2D aoT;', pre: 'vec4 nr = texture2D(normalMap, vNormalMapUv); float ja = texture2D(aoT, vMapUv).r;', surf: `mapN = nr.xyz * 2. - 1.; mapN.z = sqrt(max(0., 1. - dot(mapN.xy, mapN.xy))); normal = normalize(tbn * mapN); roughnessFactor = clamp(nr.b, .2, 1.); diffuseColor.rgb = max(diffuseColor.rgb, vec3(.028, .030, .033)); occ = max(ja, .30); occS = mix(.4, 1., ja); sunVis *= mix(.55, 1., smoothstep(.15, .6, ja));` }),
      stores: lit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .48, metalness: .1 }), { jet: true, key: 'vc' }), frame: lit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .2 }), { jet: true, key: 'vc' }),
      cockpit: lit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, side: THREE.DoubleSide }), { jet: true, key: 'vc' }), rubber: null,
      hot: lit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .75, side: THREE.DoubleSide }), { jet: true, key: 'hot', uniforms: { glow: this.glowU }, pars: 'uniform float glow; varying vec3 lp;', vpars: 'varying vec3 lp;', vert: 'lp = position;', surf: `float rr = length(lp.xy), inn = (1. - smoothstep(.30, .47, rr)) + step(lp.z, -.2) ; float ir = float(!gl_FrontFacing) * 0.; float deep = 1. - smoothstep(-.9, .75, lp.z); totalEmissiveRadiance += glow * vec3(3.4, .95, .22) * (deep * 1.6 + inn * .35) * step(rr, .475 + max(0., .0)); diffuseColor.rgb *= 1.6;` }),
      glass: null,
    };
    // tinted bubble: the sky mirrored in it, stronger at the edges, a little gold
    mats.glass = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.FrontSide, uniforms: { sky: U.sky, sunDir: U.sunDir, sunCol: U.sunCol, haze: U.haze }, vertexShader: 'varying vec3 wn, wp; void main() { vec4 p = modelMatrix * vec4(position, 1.); wp = p.xyz; wn = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * p; }',
      fragmentShader: SKY_GLSL + 'varying vec3 wn, wp; void main() { vec3 n = normalize(wn), v = normalize(cameraPosition - wp); float c = max(dot(n, v), 0.); float F = .05 + .95 * pow(1. - c, 5.); vec3 r = reflect(-v, n); vec3 s = r.y > 0. ? skyAt(r, 2.) : hazeCol(r) * .30; vec3 h = normalize(sunDir + v); float sp = pow(max(dot(n, h), 0.), 1400.) * 260. + pow(max(dot(n, h), 0.), 90.) * .5; vec3 tint = vec3(.085, .060, .026); float a = .24 + F * .7; gl_FragColor = vec4((s * F * 1.15 + tint * .55 + sunCol * sp * (F + .04)) , a); gl_FragColor.rgb /= max(a, .001); gl_FragColor.rgb = applyHaze(gl_FragColor.rgb, cameraPosition, wp); }' });
    m.traverse((o) => { if (!o.isMesh) return; const k = o.material.name; o.material = mats[k] || mats.stores; if (o.parent && !o.parent.isMesh) parts[o.name] = parts[o.name] || o; o.frustumCulled = false; if (k === 'glass') { o.renderOrder = 40; this.glass = o; } if (o.morphTargetInfluences) this.noz = o; });
    m.traverse((o) => { if (o.name && !parts[o.name]) parts[o.name] = o; }); this.model = m;
    this.flame = flameSet(); this.flame.position.set(0, 0, 14.55 - 8.6); g.add(this.flame); this.mist = vapour(); g.add(this.mist); this.stores = ['aam0', 'aam1', 'agm0', 'agm1', 'bomb00', 'bomb10', 'bomb01', 'bomb11', 'bomb02', 'bomb12'].map((n) => parts[n]).filter(Boolean);
    // position lights and the strobe on the fin
    const lm = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }), sg = new THREE.SphereGeometry(.05, 8, 6), add = (c, x, y, z) => { const q = new THREE.Mesh(sg, lm(c)); q.position.set(x, y, z); g.add(q); return q; };
    this.red = add(0xff2010, -4.62, .165, .9); this.green = add(0x10ff60, 4.62, .165, .9); this.strobe = add(0xffffff, 0, 3.28, 5.6); this.red.material.color.multiplyScalar(6); this.green.material.color.multiplyScalar(4);
    this.hinge = {}; for (const [k, a] of Object.entries({ wingR_lef: [4.55 - 1.36, 0, (8.6 - 10.12) - (8.6 - 8.02)], wingL_lef: [-(4.55 - 1.36), 0, (8.6 - 10.12) - (8.6 - 8.02)] })) this.hinge[k] = new THREE.Vector3(a[0], 0, -a[2]).normalize();
    this.finAxis = new THREE.Vector3(0, 1.6, 1.35).normalize();
  }
  // e, a, r: pitch, roll, yaw asked for (-1..1); ab: burner 0..1; brake 0..1; load: how hard the turn is
  pose(dt, { e = 0, a = 0, r = 0, ab = 0, brake = 0, load = 0, slow = 0 } = {}) {
    const s = this.s, p = this.parts, q = (o, ax, v) => o && o.quaternion.setFromAxisAngle(ax, v), X = AX, k = 11; s.e = damp(s.e, e, k, dt); s.a = damp(s.a, a, k, dt); s.r = damp(s.r, r, 7, dt); s.b = damp(s.b, brake, 5, dt); s.l = damp(s.l, clamp(load * .9 + slow * .6, 0, 1), 3, dt); this.ab = damp(this.ab, ab, ab > this.ab ? 5 : 3.5, dt);
    q(p.stabR, X, .36 * s.e - .20 * s.a); q(p.stabL, X, .36 * s.e + .20 * s.a); q(p.wingR_flap, X, -.30 * s.a + .10 * s.l); q(p.wingL_flap, X, .30 * s.a + .10 * s.l); q(p.rudder, this.finAxis, -.4 * s.r);
    q(p.wingR_lef, this.hinge.wingR_lef, -.30 * s.l); q(p.wingL_lef, this.hinge.wingL_lef, .30 * s.l);
    for (const [n, d] of [['brakeRT', 1], ['brakeLT', 1], ['brakeRB', -1], ['brakeLB', -1]]) q(p[n], X, d * .85 * s.b);
    const t = U.time.value, fl = .9 + .1 * Math.sin(t * 61) + .06 * Math.sin(t * 143); this.flame.set(clamp(this.ab * 1.15 - .12, 0, 1), fl); this.glowU.value = .10 + this.ab * 2.6 * fl; if (this.noz) this.noz.morphTargetInfluences[0] = .12 + .88 * this.ab;
    this.strobe.visible = (t * 1.1) % 1 < .06; this.strobe.material.color.setScalar(30);
  }
}
const AX = new THREE.Vector3(1, 0, 0);
