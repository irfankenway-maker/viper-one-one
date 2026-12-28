// What the air and the gun do to our own jet: the cloud that bursts off it at the speed of sound, hot air that shimmers behind the engine, and soot where the cannon fires.
// Nothing here is drawn, and nothing is worked out, while it cannot be seen.
import { cast } from '../gfx/cast.js'; import * as THREE from 'three'; import { U, lit } from '../gfx/common.js';
const A = new THREE.Vector3(), B = new THREE.Vector3(), SOUND = 340;
function cone() {
  const u = { noise3: U.noise3, time: U.time, sunCol: U.sunCol, air: U.air, power: { value: 0 }, boxA: { value: new THREE.Vector3(-6.6, -6.2, -2.6) }, boxB: { value: new THREE.Vector3(6.6, 6.6, 5.6) } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, uniforms: u, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec3 lp, lc; uniform vec3 boxA, boxB; void main() { vec3 p = mix(boxA, boxB, position); lp = p; lc = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
    fragmentShader: /* glsl */`precision highp sampler3D; varying vec3 lp, lc; uniform vec3 boxA, boxB, sunCol, air[6]; uniform float time, power; uniform sampler3D noise3;
      vec2 hit(vec3 o, vec3 d) { vec3 a = (boxA - o) / d, b = (boxB - o) / d, m = min(a, b), n = max(a, b); return vec2(max(max(m.x, m.y), max(m.z, 0.)), min(min(n.x, n.y), n.z)); }
      // a thin skin of mist that opens toward the tail and is cut off sharply where the shock stands
      float den(vec3 p) { float z = (p.z + 2.4) / 7.4; if (z < 0. || z > 1.) return 0.; float r = length(p.xy - vec2(0., .2)), a = texture(noise3, vec3(p.xy * .11, p.z * .05 - time * 1.9)).r, b = texture(noise3, vec3(p.xy * .34, p.z * .12 - time * 4.)).r; float R = 1.1 + 4.7 * pow(z, .8), q = (r - R + (a - .5) * .9) / (.22 + .55 * z); return exp(-q * q) * smoothstep(0., .45, z) * smoothstep(1., .93, z + (a - .5) * .06) * (.35 + 1.1 * smoothstep(.30, .72, a * .6 + b * .4)); }
      void main() { vec3 d = normalize(lp - lc); vec2 h = hit(lc, d); if (h.y <= h.x) discard; float st = (h.y - h.x) / 12., t = h.x + st * fract(52.9829189 * fract(dot(gl_FragCoord.xy + fract(time) * 50., vec2(.06711056, .00583715)))), T = 1.; for (int i = 0; i < 12; i++, t += st) T *= exp(-den(lc + d * t) * st * .62 * power); float a = 1. - T; gl_FragColor = vec4((sunCol * .085 + air[2] * .93) * a, a); }` });
  const g = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1).translate(.5, .5, .5), m); g.frustumCulled = false; g.renderOrder = 59; g.visible = false; return g;
}
export class Vapour {
  constructor(jet, pipe) { this.jet = jet; this.pipe = pipe; this.cone = cone(); jet.root.add(this.cone); this.k = 0; this.was = 0; this.black = 0; this.hot = 0; this.warm = 6; /* both are drawn unseen in the first frames, so that nothing has to be prepared in flight */ this.soot = this.stain(jet.root); }
  // a small sheet laid onto the skin of the jet behind the muzzle, on the side the gun is on: it follows the real shape
  stain(root) {
    root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), skin = []; root.traverse((m) => { if (m.isMesh && /^body/.test(m.name)) skin.push(m); }); if (!skin.length) return null; const [Z0, ZL, Y0, YL, side] = this.jet.spec.soot, top = side === 'top', R = side === 'right' ? -1 : 1, NX = 14, NY = 6, pos = [], nor = [], uv = [], idx = [], at = [], dir = new THREE.Vector3(top ? 0 : R, top ? -1 : 0, 0).transformDirection(root.matrixWorld), nm = new THREE.Matrix3(); let ok = 0;
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const z = Z0 + i / NX * ZL, y = Y0 + j / NY * YL; at.push(new THREE.Vector3(top ? y : -4 * R, top ? 4 : y, z).applyMatrix4(root.matrixWorld)); } const H = cast(skin, at, dir);
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const z = Z0 + i / NX * ZL, y = Y0 + j / NY * YL, h = H[j * (NX + 1) + i]; if (h) { ok++; B.copy(h.point).applyMatrix4(inv); nm.getNormalMatrix(h.object.matrixWorld); A.copy(h.normal).applyMatrix3(nm).normalize(); A.transformDirection(inv); } else { B.set(0, y, z); A.set(-R, 0, 0); } pos.push(B.x + A.x * .012, B.y + A.y * .012, B.z + A.z * .012); nor.push(A.x, A.y, A.z); uv.push(i / NX, j / NY); }
    if (ok < NX * NY * .7) return null; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('su', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); this.sk = { value: 0 };
    const m = lit(new THREE.MeshStandardMaterial({ color: 0x050404, roughness: 1, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), { key: 'soot', jet: true, uniforms: { sk: this.sk }, vpars: 'attribute vec2 su; varying vec2 vs;', vert: 'vs = su;', pars: 'varying vec2 vs; uniform float sk;', surf: 'float so = texture(noise3, vec3(vs.x * .22, vs.y * .9, .3)).r, sq = (vs.y - .5) / (.22 + .30 * vs.x); diffuseColor.a = clamp(exp(-sq * sq * 1.6) * (exp(-vs.x * 1.7) * 1.25 + .1) * smoothstep(0., .05, vs.x) * smoothstep(1., .7, vs.x) * smoothstep(0., .12, vs.y) * smoothstep(1., .88, vs.y) * (.55 + so * 1.1), 0., .93) * sk;' });
    const s = new THREE.Mesh(g, m); s.renderOrder = 3; s.visible = false; root.add(s); return s;
  }
  off() { this.k = this.hot = 0; this.cone.visible = false; this.pipe.look.heat.value.w = 0; }   // indoors: engine off, still air
  clean() { this.black = 0; this.k = 0; this.was = 0; }
  // on: flying. fl: our flight. gun: the cannon fires
  update(dt, on, fl, cam, gun) {
    const near = Math.exp(-(((fl.v - SOUND) / 24) ** 2)), wet = 1 - Math.min(1, Math.max(0, (fl.p.y - 1500) / 1500)) * .5; if (!on) this.k = 0; else this.k += (near * wet - this.k) * Math.min(1, dt * (near > this.k ? 12 : 3.2)); this.cone.material.uniforms.power.value = this.k; const warm = this.warm-- > 0; this.cone.visible = warm || this.k > .03;
    if (on && gun) this.black = Math.min(1, this.black + dt * .16); if (this.soot) { this.sk.value = this.black; this.soot.visible = warm || this.black > .02; }
    // hot air: a stretch of the picture behind the nozzle that wavers. The picture is only bent, nothing is drawn
    const H = this.pipe.look.heat.value, H2 = this.pipe.look.heatB.value; this.hot += ((on ? .35 + .65 * fl.ab : 0) - this.hot) * Math.min(1, dt * 5); A.set(0, this.jet.spec.flames[0][1], this.jet.spec.flames[0][2] + .65).applyQuaternion(fl.q).add(fl.p).applyMatrix4(cam.matrixWorldInverse); B.set(0, .9, 11.5).applyQuaternion(fl.q).add(fl.p).applyMatrix4(cam.matrixWorldInverse); if (this.hot < .02 || A.z > -2 || !this.jet.root.visible) { H.w = 0; return; } B.z = Math.min(B.z, -2);
    const s = 1 / Math.tan(cam.fov * Math.PI / 360); H2.set(B.x * s / -B.z, B.y * s / -B.z, 2.3 * s / -B.z); H.set(A.x * s / -A.z, A.y * s / -A.z, 1. * s / -A.z, this.hot);
  }
}
