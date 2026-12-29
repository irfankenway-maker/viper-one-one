// The helicopters: one class, and in HELI what is different from one to the next. Lengths in metres, nose toward -z, up +y, origin under the main rotor.
import * as THREE from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'; import { lit, U, SKY_GLSL } from '../gfx/common.js'; import { rest } from './jet.js'; import { paintU, setPaint, PAINT_P, PAINT_S } from './paint.js'; import { jetLights, RED, GREEN, WHITE } from '../world/lights.js';
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = Math.PI / 180, two = (x, y, z) => [[-x, y, z], [x, y, z]], quad = (x, d, y, h, z) => [-1, 1].flatMap((s) => [y, y + h].flatMap((q) => [-d, d].map((o) => [s * x + o, q, z])));
export const HELI = {
  apache: {
    file: 'apache', paint: [.95, 7.6, 2.6, -3.5, 1.6, 7, 0], size: 1.15, reach: 10, tip: [2.70, -.25, .15], eye: { pilot: [0, .67, -1.25], gunner: [0, .43, -2.65] },
    main: { at: [0, 1.85, 0], r: 7.32, hub: 1.05, blades: 4, chord: .53, turn: 1, cone: .035 }, tail: { at: [-.56, 2.07, 9.12], r: 1.40, hub: .22, blades: 4, chord: .25, turn: 1 },
    gun: { pivot: [0, -1.45, -2.18], muzzle: [0, 0, -1.45], yaw: [-86 * D, 86 * D], pitch: [-60 * D, 11 * D], rate: 2.4 }, sight: { yaw: [-120 * D, 120 * D], pitch: [-60 * D, 30 * D], rate: 4 },
    rail: { agm: quad(1.42, .20, -1.25, .34, -.6), aam: [-1, 1].flatMap((s) => [-.12, -.38].map((y) => [s * 2.775, y, -.58])), rkt: two(2.18, -.95, -.56) },
    exhaust: two(1.05, .47, 3.16), red: [-2.71, -.16, .15], green: [2.71, -.16, .15], strobe: [[0, 2.72, 9.62], [0, -1.2, 1.7]], back: [.02, 2.57, 10.02],
  },
  // the AH-1Z: four blades on two crossed yokes, on skids. Its sight is the ball on the tip of the nose
  ah1z: {
    file: 'ah1z', paint: [.75, 7.6, 2.2, -3.6, 1.2, 6, 0], size: 1.05, reach: 9.6, tip: [2.24, -.15, .30], eye: { pilot: [0, .47, -1.35], gunner: [0, .09, -2.77] },
    main: { at: [0, 1.91, 0], r: 7.315, hub: 1.42, blades: 4, chord: .60, turn: 1, cone: .035 }, tail: { at: [.41, 1.60, 8.95], r: 1.475, hub: .24, blades: 4, chord: .28, turn: 1 },
    gun: { pivot: [0, -1.25, -3.18], muzzle: [0, 0, -1.48], yaw: [-110 * D, 110 * D], pitch: [-50 * D, 18 * D], rate: 2.6 }, sight: { yaw: [-110 * D, 110 * D], pitch: [-60 * D, 40 * D], rate: 4 },
    rail: { agm: quad(1.74, .17, -.95, .31, -.5), aam: [-1, 1].flatMap((s) => [.005, -.305].map((y) => [s * 2.24, y, -1.24])), rkt: two(1.12, -.72, -.55) },
    exhaust: two(1.02, .70, 2.60), red: [-2.24, -.15, -.27], green: [2.24, -.15, -.27], strobe: [[0, .58, 4.60], [0, -1.26, -1.2]], back: [0, 1.95, 9.42], ground: -1.95,
  },
  // the Mi-24: five blades that turn the other way, a cabin with doors in two halves on each side, wheels that fold away (see move). No sight on the nose that turns
  mi24: {
    file: 'mi24', paint: [.9, 8.6, 3.21, -5, 1.9, 8, 0], size: 1.3, reach: 12, tip: [3.27, -.30, .65], eye: { pilot: [0, .30, -3.38], gunner: [0, -.32, -4.70] },
    main: { at: [0, 1.96, 0], r: 8.65, hub: 1.25, blades: 5, chord: .58, turn: -1, cone: .012 }, tail: { at: [-.64, 2.18, 10.74], r: 1.955, hub: .30, blades: 3, chord: .27, turn: 1 },
    gun: { pivot: [0, -1.48, -5.30], muzzle: [0, 0, -1.27], yaw: [-60 * D, 60 * D], pitch: [-60 * D, 20 * D], rate: 2.4 }, sight: { yaw: [-60 * D, 60 * D], pitch: [-60 * D, 20 * D], rate: 4 },
    rail: { agm: quad(3.17, .14, -1.10, .33, .26), aam: [[-2.59, -.79, -.02], [-2.29, -.79, -.02], [2.59, -.79, -.02], [2.29, -.79, -.02]], rkt: two(1.66, -.685, .04) },
    exhaust: two(.95, .91, .43), red: [-3.27, -.30, .62], green: [3.27, -.30, .62], strobe: [[0, 1.10, 6.50], [0, -1.66, -1.25]], back: [0, 2.52, 11.70],
    // axis and angle of each part that opens or folds, and how far it slides meanwhile; seats: where soldiers sit and stand in the cabin, door: where they climb in
    moves: { doors: { doorUR: [[0, 0, 1], 1.75], doorUL: [[0, 0, 1], -1.75], doorDR: [[0, 0, 1], -2.35], doorDL: [[0, 0, 1], 2.35] }, gear: { gearN: [[1, 0, 0], 1.45, [0, .16, 0]], gearR: [[1, 0, 0], 1.60, [-.88, .22, 0]], gearL: [[1, 0, 0], 1.60, [.88, .22, 0]] } },
    cabin: { door: two(.94, -1.12, -1.17), floor: -1.145, seats: [-1, 1].flatMap((s) => [0, 1, 2, 3].map((i) => [s * .20, -.68, -1.45 + i * .6])) }, ground: -2.10,
  },
  // the enemy's heavy gunship: our own design, five blades, two stepped bubbles; no missiles against aircraft, so no aam
  gunship: {
    file: 'gunship', size: 1.3, reach: 12, tip: [3.10, -.10, 0], eye: { pilot: [0, .38, -2.35], gunner: [0, .02, -3.80] },
    main: { at: [0, 2.12, 0], r: 8.6, hub: 1.30, blades: 5, chord: .58, turn: 1, cone: .005 }, tail: { at: [-.69, 1.88, 10.20], r: 1.75, hub: .30, blades: 3, chord: .30, turn: 1 },
    gun: { pivot: [0, -1.70, -4.15], muzzle: [0, 0, -1.50], yaw: [-80 * D, 80 * D], pitch: [-55 * D, 2 * D], rate: 1.8 }, sight: { yaw: [-110 * D, 110 * D], pitch: [-60 * D, 20 * D], rate: 3 },
    rail: { agm: quad(3.33, .09, -.85, .35, .15), aam: [], rkt: two(2.30, -1.026, -.75) },
    exhaust: two(.95, .77, 1.51), red: [-3.10, -.01, 0], green: [3.10, -.01, 0], strobe: [[0, 2.50, 10.0], [0, -1.52, 1.0]], back: [0, 2.42, 10.18],
  },
};
const tex = (l, u, srgb) => l.loadAsync(u).then((t) => { t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t; });
export async function loadHeli(id = 'apache', half = false) { const F = HELI[id].file, L = new THREE.TextureLoader(), q = half ? '_s' : '', [g, c, n, ao] = await Promise.all([new GLTFLoader().loadAsync(`models/${F}.glb`), tex(L, `tex/${F}_c${q}.webp`, true), tex(L, `tex/${F}_n${q}.webp`), tex(L, `tex/${F}_ao.webp`)]); return { id, half, scene: g.scene, c, n, ao }; }

// A rotor at speed: a thin, slightly coned disc in which each blade is a soft smear. It thickens where one looks along it, so it is there from the side too.
function disc(M, tail) {
  const N = tail ? 40 : 72, K = tail ? 5 : 9, P = [], I = []; for (let i = 0; i <= K; i++) for (let j = 0; j <= N; j++) { const r = M.hub + (M.r - M.hub) * i / K, a = j / N * Math.PI * 2; P.push(Math.cos(a) * r, (M.cone || 0) * r, Math.sin(a) * r); if (i < K && j < N) { const q = i * (N + 1) + j; I.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, uniforms: { sky: U.sky, sunDir: U.sunDir, sunCol: U.sunCol, haze: U.haze, air: U.air, on: { value: 0 }, ph: { value: 0 } },
    vertexShader: 'varying vec3 lp, wp, wn; void main() { lp = position; vec4 p = modelMatrix * vec4(position, 1.); wp = p.xyz; wn = normalize(mat3(modelMatrix) * vec3(0., 1., 0.)); gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: SKY_GLSL + `varying vec3 lp, wp, wn; uniform float on, ph; void main() { float r = length(lp.xz), a = atan(lp.z, lp.x), q = r / ${M.r.toFixed(3)}; vec3 n = normalize(wn), v = normalize(cameraPosition - wp); float c = abs(dot(n, v));
      float solid = ${(M.blades * M.chord / 6.2832).toFixed(4)} / r, w = .5 + .5 * cos(${M.blades.toFixed(1)} * (a + ph)); float smear = .62 + 1.5 * w * w * w; /* four soft fans that wander slowly round */
      float d = solid * smear * smoothstep(${M.hub.toFixed(2)}, ${(M.hub * 1.35).toFixed(2)}, r) * (1. - smoothstep(.985, 1., q)); float al = (1. - exp(-d * 2.6 / max(c, .24))) * on; float tip = smoothstep(.962, .97, q);
      vec3 alb = mix(vec3(.030, .031, .029), vec3(.34, .25, .05), tip * .8); float day = max(dot(sunDir, n) * sign(dot(n, v)), 0.) * .32 + .05; vec3 h = normalize(sunDir + v); float gl = pow(max(abs(dot(n, h)), 0.), 40.) * .05;
      vec3 col = alb * (sunCol * day + skyAt(dot(n, v) > 0. ? n : normalize(vec3(n.x, .12, n.z)), 5.) * .9) + sunCol * gl * .35; gl_FragColor = vec4(applyHaze(col, cameraPosition, wp), min(al, .85)); }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 41; o.visible = false; o.onBeforeRender = (r, s, c, geo, mat) => geo.setDrawRange(0, mat === m ? Infinity : 0); /* air throws no shadow */ return o;
}
const NOISE = 'float so = texture(noise3, hp * .22).r * .6 + texture(noise3, hp * .9).r * .4;';
export class Heli {
  constructor(src) {
    const Z = this.spec = HELI[src.id], g = this.root = new THREE.Group(), m = this.model = src.scene.clone(true), parts = this.parts = {}; this.id = src.id; this.src = src; g.add(m); this.wear = { value: 0 }; this.s = { e: 0, a: 0, gy: 0, gp: 0, sy: 0, sp: 0 }; this.turned = 0; this.spin = 1;
    const at = 'varying vec3 hp;', uni = { wear: this.wear }, vert = 'hp = (modelMatrix * vec4(position, 1.)).xyz - modelMatrix[3].xyz; hp = hp * mat3(modelMatrix);';
    const burnt = `if (wear > 0.) { ${NOISE} float hit = smoothstep(.78 - wear * .42, .86 - wear * .30, so); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012, .011, .010), hit * .88); roughnessFactor = mix(roughnessFactor, .95, hit); float ed = hit * (1. - hit) * 4.; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.22, .21, .19), ed * .35 * wear); }`;
    const mats = {
      skin: lit(new THREE.MeshStandardMaterial({ map: src.c, normalMap: src.n, metalness: .03, roughness: .7 }), { jet: true, key: 'heliskin', uniforms: { aoT: { value: src.ao }, ...uni, ...(this.coat = paintU()) }, pars: 'uniform sampler2D aoT; uniform float wear;' + PAINT_P + at, vpars: at, vert, pre: 'vec4 nr = texture2D(normalMap, vNormalMapUv); float ja = texture2D(aoT, vMapUv).r;', surf: PAINT_S + `mapN = nr.xyz * 2. - 1.; mapN.z = sqrt(max(0., 1. - dot(mapN.xy, mapN.xy))); normal = normalize(tbn * mapN); roughnessFactor = clamp(nr.b, .2, 1.); if (pnGold > 0.) { metalnessFactor = mix(metalnessFactor, .75, pnGold); roughnessFactor = mix(roughnessFactor, .3, pnGold); } ${burnt} totalEmissiveRadiance += diffuseColor.rgb * sunCol * vec3(.9, 1., 1.1) * max(-wn.y, 0.) * .05 * ja; occ = max(ja, .22); occS = mix(.3, 1., ja); sunVis *= mix(.55, 1., smoothstep(.15, .6, ja));` }),
      kit: lit(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .08, roughness: .62 }), { jet: true, key: 'helikit', uniforms: uni, pars: 'uniform float wear;' + at, vpars: at, vert, surf: `float bl_ = diffuseColor.b - diffuseColor.r; if (bl_ > .012 && diffuseColor.b > diffuseColor.g) { roughnessFactor = .10; metalnessFactor = .35; } /* the glass of the sensors shines */ ${burnt}` }),
      // flat panes, almost clear: one sees the crew behind them, and the sky in them at a slant
      glass: new THREE.ShaderMaterial({ transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, depthWrite: false, side: THREE.DoubleSide, uniforms: { sky: U.sky, sunDir: U.sunDir, sunCol: U.sunCol, haze: U.haze, air: U.air }, vertexShader: 'varying vec3 wn, wp; void main() { vec4 p = modelMatrix * vec4(position, 1.); wp = p.xyz; wn = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * p; }',
        fragmentShader: SKY_GLSL + 'varying vec3 wn, wp; void main() { vec3 v = normalize(cameraPosition - wp), n = normalize(wn); if (dot(n, v) < 0.) n = -n; float c = max(dot(n, v), 0.), F = .06 + .94 * pow(1. - c, 5.); vec3 r = reflect(-v, n), s = r.y > 0. ? skyAt(r, 1.) : hazeCol(r) * .30, h = normalize(sunDir + v); float sp = pow(max(dot(n, h), 0.), 900.) * 160. + pow(max(dot(n, h), 0.), 60.) * .3, a = min(.26 + .30 * pow(1. - c, 1.6) + F * .6, .95); vec3 q = (s * F * 1.2 + vec3(.020, .026, .022) + sunCol * sp * (F + .03)) / a; gl_FragColor = vec4(applyHaze(q, cameraPosition, wp), a); }' }),
    };
    m.updateMatrixWorld(true); const st = [], inv = m.matrixWorld.clone().invert(); m.traverse((o) => { if (!o.isMesh) return; const k = o.material.name; o.material = mats[k] || mats.kit; o.frustumCulled = false; if (k === 'glass') { o.renderOrder = 40; this.glass = o; } if (/^(agm|aam|rkt)\d$/.test(o.name)) st.push(o); else parts[o.name] = o; if (k === 'skin' && Z.paint) rest(o); });
    this.want = { doors: 0, gear: 0 }; this.now = {}; this.sets = {}; for (const [k, L] of Object.entries(Z.moves || {})) this.gather(k, L, m, inv); if (parts.cabin) parts.cabin.visible = false; /* 0: shut and folded away, 1: open and down */
    this.skin = mats.skin; this.bare = true; this.painted = 'std'; this.coats = []; m.traverse((o) => { if (o.isMesh && o.material === mats.skin && o.geometry.attributes.rp) this.coats.push(o); });   // what wears the paint (paintshop.js)
    // every missile in one mesh: what has been fired is simply left out of the list of triangles
    st.sort((a, b) => a.name < b.name ? -1 : 1); const G = st.map((o) => { const q = o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)); for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'color'].includes(k)) q.deleteAttribute(k); return q; });
    if (G.length) { let i0 = 0; this.runs = st.map((o, i) => { const n = G[i].index.count, r = { kind: o.name.slice(0, 3), i: +o.name.slice(3), a: i0, n }; i0 += n; return r; }); const q = mergeGeometries(G); this.all = q.index.array.slice(); this.stores = new THREE.Mesh(q, mats.kit); this.stores.frustumCulled = false; for (const o of st) o.removeFromParent(); m.add(this.stores); }
    this.main = new THREE.Group(); this.main.position.set(...Z.main.at); this.fan = disc(Z.main); this.main.add(this.fan); g.add(this.main); for (const k of ['rotor', 'blades']) if (parts[k]) this.main.attach(parts[k]);
    this.back = new THREE.Group(); this.back.position.set(...Z.tail.at); this.back.rotation.z = Math.PI / 2; this.fin = disc(Z.tail, 1); this.back.add(this.fin); g.add(this.back); this.a = { main: 0, tail: 0 }; if (parts.tail) this.tail = parts.tail;
    this.lamps = jetLights([[...Z.red, RED, 3.2], [...Z.green, GREEN, 2.2], ...Z.strobe.map((p) => [...p, WHITE, 1.2, 1]), [...Z.back, WHITE, .22]]); g.add(this.lamps.mesh); this.lamps.mesh.visible = false; this.carry({}); this.rotor(1, 0);
  }
  // parts that swing on a hinge, all of one kind in one mesh: they cost one draw call, and none once folded away. Their points are only worked out while they move
  gather(kind, L, m, inv) {
    const os = Object.keys(L).map((n) => this.parts[n]).filter(Boolean), gs = os.map((o) => { const q = o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)); if (kind === 'gear') q.deleteAttribute('uv'); return q; }); if (!os.length) return; const q = mergeGeometries(gs), mesh = new THREE.Mesh(q, os[0].material); mesh.frustumCulled = false; let a = 0;
    this.sets[kind] = { mesh, p0: q.attributes.position.array.slice(), n0: q.attributes.normal.array.slice(), L: os.map((o, i) => { const n = gs[i].attributes.position.count, [ax, an, sl] = L[o.name], r = { a, n, at: new THREE.Vector3().setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv), ax: new THREE.Vector3(...ax), left: /L$/.test(o.name), an, sl: new THREE.Vector3(...(sl || [0, 0, 0])) }; a += n; return r; }) }; for (const o of os) { o.removeFromParent(); delete this.parts[o.name]; } m.add(mesh); this.move(kind, 0);
  }
  // kind: 'doors' or 'gear'; k, q: 0 shut or folded away, 1 open or down, on the right and on the left. Set h.want.doors (a number, or [right, left]) and h.want.gear to have pose() do it at the real speed
  move(kind, k, q = k) {
    const S = this.sets[kind], o = this.now[kind]; if (!S || o && o[0] === k && o[1] === q) return; this.now[kind] = [k, q]; const P = S.mesh.geometry.attributes.position, N = S.mesh.geometry.attributes.normal; S.mesh.visible = kind === 'doors' || k > .01; if (kind === 'doors' && this.parts.cabin) this.parts.cabin.visible = k > 0 || q > 0;
    for (const r of S.L) { const v = r.left ? q : k, w = v * v * (3 - 2 * v), f = kind === 'gear' ? 1 - w : w; HQ.setFromAxisAngle(r.ax, r.an * f); for (let i = r.a; i < r.a + r.n; i++) { HV.fromArray(S.p0, i * 3).sub(r.at).applyQuaternion(HQ).add(r.at).addScaledVector(r.sl, f); P.setXYZ(i, HV.x, HV.y, HV.z); HV.fromArray(S.n0, i * 3).applyQuaternion(HQ); N.setXYZ(i, HV.x, HV.y, HV.z); } } P.needsUpdate = N.needsUpdate = true;
  }
  // how fast the rotors turn, 0 .. 1. Slow: solid blades. Fast: the eye only sees them as a disc.
  rotor(k, dt) {
    this.spin = k; const Z = this.spec, v = k * k * (3 - 2 * k); this.a.main += Z.main.turn * dt * 26 * v; this.a.tail += dt * 60 * v; const f = clamp((k - .38) / .27, 0, 1), P = this.parts;
    if (P.rotor) P.rotor.rotation.y = this.a.main; if (P.blades) { P.blades.rotation.y = this.a.main; P.blades.visible = f < 1; } if (this.tail) { this.tail.rotation.x = this.a.tail; this.tail.visible = f < 1; }
    this.turned += dt; for (const [o, w] of [[this.fan, 1.9 * Z.main.turn], [this.fin, 2.7]]) { o.visible = f > 0; o.material.uniforms.on.value = f; o.material.uniforms.ph.value = (this.turned * w) % (Math.PI * 2); }
  }
  // where the crew looks: radians, yaw to the right, pitch up. Gun and sensors follow at their own speed and stop where the real ones stop.
  aim(yaw, pitch, dt = 1 / 60) {
    const s = this.s, Z = this.spec, go = (v, to, R, r) => { const q = clamp(to, R[0], R[1]), d = r * dt; return v + clamp((q - v) * Math.min(1, dt * 14), -d, d); }; s.gy = go(s.gy, yaw, Z.gun.yaw, Z.gun.rate); s.gp = go(s.gp, pitch, Z.gun.pitch, Z.gun.rate); s.sy = go(s.sy, yaw, Z.sight.yaw, Z.sight.rate); s.sp = go(s.sp, pitch, Z.sight.pitch, Z.sight.rate); const P = this.parts;
    if (P.mount) P.mount.rotation.y = -s.gy; if (P.gun) P.gun.rotation.set(s.gp, -s.gy, 0, 'YXZ'); if (P.tads) P.tads.rotation.set(s.sp, -s.sy, 0, 'YXZ'); return this;
  }
  // the end of the barrel in the world, and which way it points
  muzzle(p, d) { const Z = this.spec.gun, o = this.parts.gun; o.updateWorldMatrix(true, false); if (d) d.set(0, 0, -1).transformDirection(o.matrixWorld); return p.set(...Z.muzzle).applyMatrix4(o.matrixWorld); }
  // how many are still on the rails; the last ones left hang closest to the body. rkt: 0 .. 1, or a count per pod [left, right]
  carry({ agm = 8, aam = 4, rkt = 1 } = {}) {
    const key = `${agm}|${aam}|${rkt}`; if (!this.stores || key === this.had) return; this.had = key; const R = Array.isArray(rkt) ? rkt : [rkt, rkt], ord = { agm: [2, 5, 3, 4, 0, 7, 1, 6], aam: [0, 2, 1, 3] }, on = (r) => r.kind === 'rkt' ? R[r.i] > 0 : ord[r.kind].indexOf(r.i) < (r.kind === 'agm' ? agm : aam);
    const ix = this.stores.geometry.index; let n = 0; for (const r of this.runs) if (on(r)) { ix.array.set(this.all.subarray(r.a, r.a + r.n), n); n += r.n; } ix.needsUpdate = true; this.stores.geometry.setDrawRange(0, n); this.stores.visible = n > 0;
  }
  // which rail the next one leaves from, in the helicopter's own space
  next(kind, left) { const R = this.spec.rail[kind], o = { agm: [2, 5, 3, 4, 0, 7, 1, 6], aam: [0, 2, 1, 3], rkt: [0, 1] }[kind]; return R[o[clamp(left - 1, 0, R.length - 1)]]; }
  paint(id) { if (this.coats.length) setPaint(this, id); }
  hurt(k) { this.wear.value = clamp(k, 0, 1); }
  night(on) { this.lamps.mesh.visible = on; }
  // e: nose up, a: bank right, -1 .. 1: the whole rotor leans the way the pilot pulls it
  pose(dt, { e = 0, a = 0, rotor = this.spin, aim = null } = {}) {
    const s = this.s; s.e = damp(s.e, e, 6, dt); s.a = damp(s.a, a, 6, dt); this.main.rotation.set(s.e * .07, 0, -s.a * .07); this.rotor(rotor, dt); for (const k in this.sets) { const [n, q] = this.now[k], w = this.want[k], R = w[0] ?? w, L = w[1] ?? w, go = (v, to) => v + clamp(to - v, -dt / 1.3, dt / 1.3); if (n !== R || q !== L) this.move(k, go(n, R), go(q, L)); } if (aim) this.aim(aim[0], aim[1], dt); const on = (U.time.value * 1.1) % 1 < .06; this.lamps.u.flash.value = on ? 1 : 0;
  }
}
const HV = new THREE.Vector3(), HQ = new THREE.Quaternion();
