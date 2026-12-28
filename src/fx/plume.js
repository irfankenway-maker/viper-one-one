// Burner flames and wing vapour as true volumes: a box around them, and the light added up along the way through it.
import * as THREE from 'three'; import { U } from '../gfx/common.js';
const VS = 'varying vec3 lp; varying vec3 lc; uniform vec3 boxA, boxB; void main() { vec3 p = mix(boxA, boxB, position); lp = p; lc = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }';
const HIT = 'vec2 hit(vec3 o, vec3 d) { vec3 a = (boxA - o) / d, b = (boxB - o) / d, m = min(a, b), n = max(a, b); return vec2(max(max(m.x, m.y), max(m.z, 0.)), min(min(n.x, n.y), n.z)); } float ig(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }';
const cube = new THREE.BoxGeometry(1, 1, 1).translate(.5, .5, .5);
export function flameSet(r = .44, L = 6.4, stretch = 1) {
  const u = { noise3: U.noise3, time: U.time, power: { value: 0 }, R: { value: r }, L: { value: L }, boxA: { value: new THREE.Vector3(-r * 1.7, -r * 1.7, -.1) }, boxB: { value: new THREE.Vector3(r * 1.7, r * 1.7, L) } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: VS, fragmentShader: /* glsl */`precision highp sampler3D; varying vec3 lp, lc; uniform vec3 boxA, boxB; uniform float time, power, R, L; uniform sampler3D noise3; ${HIT}
    void main() { vec3 d = normalize(lp - lc); vec2 h = hit(lc, d); if (h.y <= h.x) discard; float st = (h.y - h.x) / 14.; vec3 sum = vec3(0.); float t = h.x + st * ig(gl_FragCoord.xy + fract(time) * 60.);
      for (int i = 0; i < 14; i++, t += st) { vec3 p = lc + d * t; float z = p.z / L, r = length(p.xy) / R; if (z < 0.) continue; float n = texture(noise3, vec3(p.xy / R * .10, p.z * .16 - time * 5.)).r; float len = .30 + .70 * power;
        float w = 1. + .10 * sin(min(z * 5., 1.) * 3.14) - .45 * z; r /= w; r += (n - .5) * .9 * z; float zz = z / len; if (zz > 1.) continue; float fade = pow(1. - zz, 1.6);
        float sr = (r - .78) / .20, shell = exp(-sr * sr) * .5, body = exp(-r * r * 2.4); 
        float k = p.z / (R * 2.15) + .15, f = fract(k) - .5; float cell = floor(k); float dia = exp(-f * f * 34.) * exp(-r * r * (9. + 40. * abs(f))) * exp(-cell * .42) * step(cell, 7.); 
        vec3 c = mix(vec3(.30, .34, 1.0), vec3(1.25, .42, .14), smoothstep(.02, .42, zz)) * (body * .9 + shell) * fade; c += vec3(1.7, 1.0, .62) * dia * 5.5 * (1. - zz); c += vec3(1.6, .75, .32) * exp(-r * r * 3.) * exp(-p.z / R * 1.1) * .8; sum += c; }
      sum *= st / R * power * power * .75; gl_FragColor = vec4(sum / (1. + max(sum.r, sum.b) * .12), 1.); }` });
  const g = new THREE.Mesh(cube, m); g.frustumCulled = false; g.renderOrder = 60; g.set = (p, fl = 1) => { g.visible = m.visible = p > .03; /* the material too: whoever shows the whole jet again must not bring back a flame that is out */ u.power.value = p * fl; }; return g;
}
// Mist torn out of the air above the wings and off their edges in a hard turn
export function vapour(o = {}) {
  const u = { noise3: U.noise3, time: U.time, sunDir: U.sunDir, sunCol: U.sunCol, air: U.air, power: { value: 0 }, lsun: { value: new THREE.Vector3() }, boxA: { value: new THREE.Vector3(-4.9, -.25, -3.2) }, boxB: { value: new THREE.Vector3(4.9, 1.5, 7.5) } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, uniforms: u, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: VS, fragmentShader: /* glsl */`precision highp sampler3D; varying vec3 lp, lc; uniform vec3 boxA, boxB, sunCol, air[6]; uniform float time, power; uniform sampler3D noise3; ${HIT}
    float den(vec3 p) { float ax = abs(p.x); float le = -2.6 + max(0., ax - .9) * .95; float back = p.z - le; if (back < 0. || ax > 4.8) return 0.; float n = texture(noise3, vec3(p.x * .13, p.y * .16, p.z * .055 - time * 2.6)).r, n2 = texture(noise3, vec3(p.x * .42, p.y * .4, p.z * .16 - time * 5.)).r; 
      float lift = .10 + back * .10; float y = (p.y - .15 - lift * .8) / (.16 + back * .085); float d = exp(-y * y) * smoothstep(0., .9, back) * exp(-back * .30) * smoothstep(4.8, 3.6, ax) * smoothstep(.55, 1.2, ax); 
      float vx = ax - 1.25 - back * .05, vy = p.y - .55 - back * .06; d += 2.2 * exp(-(vx * vx + vy * vy) / (.03 + back * .035)) * exp(-back * .22) * smoothstep(0., 1.4, back); return d * smoothstep(.55 - power * .30, .85 - power * .25, n * .6 + n2 * .5); }
    void main() { vec3 d = normalize(lp - lc); vec2 h = hit(lc, d); if (h.y <= h.x) discard; float st = (h.y - h.x) / 14.; float t = h.x + st * ig(gl_FragCoord.xy + fract(time) * 50.), T = 1.; for (int i = 0; i < 14; i++, t += st) { T *= exp(-den(lc + d * t) * st * 1.5 * power); } float a = 1. - T; gl_FragColor = vec4((sunCol * .085 + air[2] * .93) * a, a); }` });
  const g = new THREE.Mesh(cube, m); g.frustumCulled = false; g.renderOrder = 58; g.visible = false; g.set = (p) => { u.power.value = Math.max(0, p - .03) / .97; /* starts from nothing, so it does not pop */ g.visible = m.visible = p > .03; /* worked out at nothing this still cost half a millisecond */ }; return g;
}
