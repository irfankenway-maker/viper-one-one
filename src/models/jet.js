// The F-16: loads the model, dresses it, and moves everything that moves on the real one.
import * as THREE from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { lit, U, SKY_GLSL } from '../gfx/common.js'; import { flameSet, vapour } from '../fx/plume.js'; import { jetLights, RED, GREEN, WHITE } from '../world/lights.js';
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const tex = (l, u, srgb) => l.loadAsync(u).then((t) => { t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t; });
export async function loadF16(half = false) {
  const L = new THREE.TextureLoader(), [g, c, n, ao] = await Promise.all([new GLTFLoader().loadAsync('models/f16.glb'), tex(L, `tex/f16_c${half ? '_s' : ''}.webp`, true), tex(L, `tex/f16_n${half ? '_s' : ''}.webp`), tex(L, 'tex/f16_ao.webp')]);
  return { scene: g.scene, c, n, ao };
}
export class Jet {
  constructor(src) {
    const g = this.root = new THREE.Group(), m = src.scene.clone(true); g.add(m); this.ab = 0; this.heat = 0; this.s = { e: 0, a: 0, r: 0, f: 0, b: 0, l: 0 }; const parts = this.parts = {};
    this.wear = { value: 0 }; this.glowU = { value: 0 }; this.fadeU = { value: 0 }; this.fadeAt = { value: new THREE.Vector3() };
    // see-through: holes punched in a fine pattern, the same for every part, so nothing has to be sorted. Weapons that have left the jet stay solid
    const FP = 'uniform float fadeK; uniform vec3 fadeAt;', FD = 'if (fadeK > .004 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) < fadeK * .70 && distance(wp, fadeAt) < 17.) discard;', FU = { fadeK: this.fadeU, fadeAt: this.fadeAt };
    const vc = (o, side = THREE.FrontSide) => lit(new THREE.MeshStandardMaterial({ vertexColors: true, side, ...o }), { jet: true, key: 'vcj', uniforms: FU, pars: FP, pre: FD });
    const mats = {
      skin: lit(new THREE.MeshStandardMaterial({ map: src.c, metalness: .04, roughness: .6, normalMap: src.n }), { jet: true, key: 'skin', uniforms: { aoT: { value: src.ao }, ...FU }, pars: 'uniform sampler2D aoT;' + FP, pre: FD + 'vec4 nr = texture2D(normalMap, vNormalMapUv); float ja = texture2D(aoT, vMapUv).r;', surf: `if (vMapUv.y > .80 && (vMapUv.x > .308 && vMapUv.x < .5 || vMapUv.x > .755 && vMapUv.x < .94 && vMapUv.y < .925)) diffuseColor.rgb = min(diffuseColor.rgb * 1.55, vec3(.62)); /* the fuel tanks wear a paler grey than the belly */ mapN = nr.xyz * 2. - 1.; mapN.z = sqrt(max(0., 1. - dot(mapN.xy, mapN.xy))); normal = normalize(tbn * mapN); roughnessFactor = clamp(nr.b + .08, .2, 1.); vec3 sw = max(dot(wn, sunDir), 0.) * mix(vec3(0.), vec3(-.13, .02, .22), step(sunCol.b * 2., sunCol.r)); diffuseColor.rgb *= 1. + sw; totalEmissiveRadiance += diffuseColor.rgb * sunCol * vec3(.8, 1., 1.3) * max(-wn.y, 0.) * .048 * ja; occ = max(ja, .22); occS = mix(.3, 1., ja); sunVis *= mix(.55, 1., smoothstep(.15, .6, ja));` }),
      stores: vc({ roughness: .52, metalness: .06 }), frame: vc({ roughness: .5, metalness: .1 }), cockpit: vc({ roughness: .62 }, THREE.DoubleSide), rubber: null,
      // the nozzle: uv.x marks the inside of the leaves and the pipe; lp.z runs from the flame holder (-1) to the lip (+.8)
      hot: lit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .44, metalness: .55, side: THREE.DoubleSide }), { jet: true, key: 'hot', uniforms: { glow: this.glowU, ...FU }, pars: 'uniform float glow; varying vec3 lp; varying float hin;' + FP, pre: FD, vpars: 'varying vec3 lp; varying float hin;', vert: 'lp = position; hin = uv.x;', surf: `float inn = step(.5, hin), deep = 1. - smoothstep(-1., .28, lp.z), an = atan(lp.y, lp.x); vec3 hp = vec3(cos(an) * 1.3, sin(an) * 1.3, lp.z * .35);
        float so = texture(noise3, hp * vec3(1.1, 1.1, .5)).r, s2 = texture(noise3, vec3(an * 2.6, lp.z * .22, .3)).r; diffuseColor.rgb *= mix(.80 + .45 * so, .45 + 1.05 * s2, inn); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.22, .98, .80), (1. - inn) * smoothstep(.35, .8, lp.z) * so * 1.2);
        roughnessFactor = mix(.72 + .20 * so, .85, inn); metalnessFactor = mix(.12, .05, inn); occ = mix(1., mix(.16, .75, smoothstep(-.9, .8, lp.z)), inn); occS = mix(.45, occ, inn); totalEmissiveRadiance += glow * mix(vec3(3.4, .80, .16), vec3(3.4, 1.5, .5), min(glow * .5, 1.)) * inn * (deep * (.20 + 5. * diffuseColor.r) + .08 + .22 * smoothstep(.8, .1, lp.z));` }),
      glass: null,
    };
    // tinted bubble: the sky mirrored in it, stronger at the edges, a little gold
    mats.glass = new THREE.ShaderMaterial({ transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, /* the picture's alpha keeps how much still shows through, for the clouds laid over it later */ depthWrite: false, side: THREE.FrontSide, uniforms: { sky: U.sky, sunDir: U.sunDir, sunCol: U.sunCol, haze: U.haze, air: U.air, ...FU }, vertexShader: 'varying vec3 wn, wp; void main() { vec4 p = modelMatrix * vec4(position, 1.); wp = p.xyz; wn = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * p; }',
      fragmentShader: SKY_GLSL + FP + 'varying vec3 wn, wp; void main() { ' + FD + ' vec3 n = normalize(wn), v = normalize(cameraPosition - wp); float c = max(dot(n, v), 0.); float F = .05 + .95 * pow(1. - c, 5.); vec3 r = reflect(-v, n); vec3 s = r.y > 0. ? skyAt(r, 2.) : hazeCol(r) * .30; vec3 h = normalize(sunDir + v); float sp = pow(max(dot(n, h), 0.), 1400.) * 260. + pow(max(dot(n, h), 0.), 90.) * .5; float near = smoothstep(.8, 5., distance(cameraPosition, wp)); F *= mix(.12, 1., near); sp *= near; vec3 tint = vec3(.085, .060, .026); float ed = pow(1. - c, 1.8); float a = min(.30 + .42 * ed + F * .5, .95); /* seen along the glass there is more of it, so the bubble has a dark rim against a bright sky */ gl_FragColor = vec4((s * F * 1.15 + tint * .55 + sunCol * sp * (F + .04)) , a); gl_FragColor.rgb /= max(a, .001); gl_FragColor.rgb = applyHaze(gl_FragColor.rgb, cameraPosition, wp); }' });
    m.traverse((o) => { if (!o.isMesh) return; const k = o.material.name; o.material = mats[k] || mats.stores; if (o.parent && !o.parent.isMesh) parts[o.name] = parts[o.name] || o; o.frustumCulled = false; if (k === 'glass') { o.renderOrder = 40; this.glass = o; } if (o.morphTargetInfluences) this.noz = o; });
    m.traverse((o) => { if (o.name && !parts[o.name]) parts[o.name] = o; }); this.model = m;
    this.flame = flameSet(); this.flame.position.set(0, .255, 14.55 - 8.6); { const f = this.flame.material; f.uniforms.fadeK = this.fadeU; f.fragmentShader = f.fragmentShader.replace('uniform float time', 'uniform float fadeK, time').replace(/1\.\);\s*\}\s*$/, '1.); gl_FragColor.rgb *= 1. - .75 * fadeK; }'); } g.add(this.flame); this.mist = vapour(); g.add(this.mist); this.stores = ['aam0', 'aam1', 'agm0', 'agm1', 'bomb00', 'bomb10', 'bomb01', 'bomb11', 'bomb02', 'bomb12'].map((n) => parts[n]).filter(Boolean);
    g.add(centreTank(mats.skin, mats.stores));
    // position lights and the strobe on the fin
    const lm = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }), sg = new THREE.SphereGeometry(.03, 8, 6), add = (c, x, y, z) => { const q = new THREE.Mesh(sg, lm(c)); q.position.set(x, y, z); g.add(q); return q; };
    this.red = add(0xff2010, -4.672, .335, .45); this.green = add(0x10ff60, 4.672, .335, .45); this.strobe = add(0xffffff, 0, 3.57, 6.0); this.red.material.color.multiplyScalar(6); this.green.material.color.multiplyScalar(4);
    this.lamps = jetLights([[-4.72, .335, .45, RED, 5], [4.72, .335, .45, GREEN, 3.2], [0, 3.60, 6.0, WHITE, 1.7, 1], [0, 3.2, 6.35, WHITE, .22]]); g.add(this.lamps.mesh); this.lamps.mesh.visible = false; this.model.updateMatrixWorld(true); this.strips();
    // hinge lines as printed by tools/f16.py
    const h = (x, y, z) => new THREE.Vector3(x, y, z).normalize(); this.hinge = { wingR_lef: h(3.175, 0, 2.227), wingL_lef: h(-3.175, 0, 2.227), wingR_flap: h(2.54, 0, .419), wingL_flap: h(2.54, 0, -.419) }; this.finAxis = h(0, 1.925, 1.324);
  }
  // formation lights: strips of pale yellow-green that glow on nose, spine and fin, laid on the skin where a ray from the side meets it
  strips() { const R = new THREE.Raycaster(), m = [], P = [], I = [], skin = []; this.model.traverse((o) => { if (o.isMesh && o !== this.glass) skin.push(o); }); const hit = (s, y, z) => { R.set(new THREE.Vector3(s * 7, y, z), new THREE.Vector3(-s, 0, 0)); return R.intersectObjects(skin, false)[0]; };
    for (const s of [-1, 1]) for (const [y, z, len, up] of [[.42, -5.6, .95, .10], [.75, 3.1, .95, .10], [2.35, 5.55, .10, .80]]) { const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const h = hit(s, y + b * up / 2, z + a * len / 2); return h && [h.point.x + s * .012, h.point.y, h.point.z]; }); if (c.some((q) => !q)) continue; const k = P.length / 3; P.push(...c.flat()); I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); this.strip = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(.42, .62, .16), side: THREE.DoubleSide, toneMapped: false })); this.strip.visible = false; this.strip.frustumCulled = false; this.root.add(this.strip); }
  // after dark the strips and the halos of the lamps are on
  night(on) { this.strip.visible = this.lamps.mesh.visible = on; }
  // what has just been fired is gone from its rail until the next one is ready
  carry(rail, bay) { const p = this.parts, show = (n, v) => { if (p[n]) p[n].visible = v; }; show('aam1', rail[0] <= 0); show('aam0', rail[1] <= 0); show('agm1', !(bay.agm > 0)); for (const n of ['bomb00', 'bomb01', 'bomb10']) show(n, !(bay.bomb > 0)); }
  // 0 solid .. 1 mostly see-through (three tenths of the pixels are left). Only a number changes, so it may be called every frame; shadows are drawn elsewhere and stay whole
  fade(k) { this.fadeU.value = clamp(k, 0, 1); if (k > 0) this.root.getWorldPosition(this.fadeAt.value); }
  // e, a, r: pitch, roll, yaw asked for (-1..1); ab: burner 0..1; brake 0..1; load: how hard the turn is
  pose(dt, { e = 0, a = 0, r = 0, ab = 0, brake = 0, load = 0, slow = 0 } = {}) {
    const s = this.s, p = this.parts, q = (o, ax, v) => o && o.quaternion.setFromAxisAngle(ax, v), X = AX, k = 11; s.e = damp(s.e, e, k, dt); s.a = damp(s.a, a, k, dt); s.r = damp(s.r, r, 7, dt); s.b = damp(s.b, brake, 5, dt); s.l = damp(s.l, clamp(load * .9 + slow * .6, 0, 1), 3, dt); this.ab = damp(this.ab, ab, ab > this.ab ? 5 : 3.5, dt);
    q(p.stabR, X, -.36 * s.e - .20 * s.a); q(p.stabL, X, -.36 * s.e + .20 * s.a); q(p.wingR_flap, this.hinge.wingR_flap, -.30 * s.a + .10 * s.l); q(p.wingL_flap, this.hinge.wingL_flap, .30 * s.a + .10 * s.l); q(p.rudder, this.finAxis, .4 * s.r);
    q(p.wingR_lef, this.hinge.wingR_lef, -.30 * s.l); q(p.wingL_lef, this.hinge.wingL_lef, .30 * s.l);
    for (const [n, d] of [['brakeRT', -1], ['brakeLT', -1], ['brakeRB', 1], ['brakeLB', 1]]) q(p[n], X, d * .85 * s.b);
    const t = U.time.value, fl = .9 + .1 * Math.sin(t * 61) + .06 * Math.sin(t * 143); this.flame.set(clamp(this.ab * 1.15 - .12, 0, 1), fl); this.glowU.value = .022 + this.ab * 1.15 * fl; if (this.noz) this.noz.morphTargetInfluences[0] = .12 + .88 * this.ab;
    this.strobe.visible = (t * 1.1) % 1 < .06; this.strobe.material.color.setScalar(5); this.lamps.u.flash.value = this.strobe.visible ? 1 : 0;
  }
}
const AX = new THREE.Vector3(1, 0, 0);
// The 300 gallon tank under the belly, between the two 370 gallon tanks that the model carries under the wings. Its place on the paint sheet comes from tools/tank300.py.
function centreTank(skin, stores) {
  const L = 5.2, R = .33, Y = -1.115, Z = -2.8, N = 28, q = [0, .012, .035, .075, .13, .20, .29, .40, .52, .62, .72, .80, .87, .93, .97, .99, 1], w = [.02, .16, .33, .53, .72, .87, .965, 1, 1, .985, .92, .82, .68, .48, .30, .17, .06], P = [], T = [], I = [];
  q.forEach((k, i) => { for (let j = 0; j <= N; j++) { const a = -Math.PI / 2 + j / N * Math.PI * 2; P.push(Math.cos(a) * R * w[i], Y + Math.sin(a) * R * w[i], Z + L * k); T.push(.761 + (.05 + L * k) * .0345, .80 + (1 - (.012 + .18 * j / N) - .80) * .6378); if (i && j < N) { const b = i * (N + 1) + j, c = b - N - 1; I.push(c, c + 1, b, c + 1, b + 1, b); } } });
  const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); t.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); t.setIndex(I); t.computeVertexNormals();
  // the pylon: thin, pointed in front and behind, leaning back
  const V = [], C = [], J = [], M = 10; [[-.50, -1.55, 1.35, .062], [-.70, -1.45, 1.25, .062], [-.83, -1.35, 1.15, .055]].forEach(([y, a, b, h], i) => { for (let j = 0; j < M * 2; j++) { const s = j < M ? 1 : -1, k = (j < M ? j : M * 2 - 1 - j) / (M - 1); V.push(s * h * Math.sin(k * Math.PI) ** .55, y, a + (b - a) * k); C.push(.17, .176, .176); if (i) { const n = (j + 1) % (M * 2), c = i * M * 2, d = c - M * 2; J.push(d + j, c + j, d + n, d + n, c + j, c + n); } } });
  const p = new THREE.BufferGeometry(); p.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); p.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); p.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(V.length / 3 * 2).fill(0), 2)); p.setIndex(J); p.computeVertexNormals();
  const g = new THREE.Group(); for (const [a, b] of [[t, skin], [p, stores]]) { const o = new THREE.Mesh(a, b); o.frustumCulled = false; g.add(o); } g.name = 'tank3'; return g;
}
