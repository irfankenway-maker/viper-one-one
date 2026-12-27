// The time of day. One object holds everything that changes with it: where the light stands, the colours of air, shade and sea, lamps, exposure, stars.
// 'sunset' is the photographed sky; the other four are worked out on the graphics chip, once, when they are first needed.
import * as THREE from 'three'; import { U, SUN, aimSun, SUNSET } from './common.js'; import { fullTri } from './sky.js';
const C = (r, g, b, k = 1) => new THREE.Vector3(r * k, g * k, b * k);
/* el, az: the light that falls on things (sun or moon). sky: where the sun of the painted sky stands, how strong, how much high cloud.
   air: haze at most | shade from below | shade from above | clouds from below | sky in the sea at most | how light the day is (sea, foam, dark rooms)
   lamps: windows and street lights. expo: how long the film is lit. gain: what the goggles make of it */
export const TIMES = {
  dawn: { el: 7, az: 74, sun: [1, .60, .36, 5.6], sky: { el: 4.2, k: 26, hi: .62, mie: 1.1, warm: 0 }, air: [C(1.0, .74, .62), C(.14, .125, .135), C(.36, .41, .54), C(.27, .29, .38), C(.95, .74, .62), C(.92, .94, 1)], ground: [.17, .15, .15], haze: [1 / 8200, 1 / 520], lamps: .62, expo: .66, disc: [1, .62, .36], pit: .85, stars: 0 },
  noon: { el: 54, az: 148, sun: [1, .955, .87, 4.4], sky: { el: 54, k: 15, hi: .34, mie: .75, warm: 0 }, air: [C(.62, .74, .92), C(.20, .20, .19), C(.40, .50, .66), C(.46, .50, .56), C(.62, .78, 1.0), C(1.25, 1.3, 1.35)], ground: [.24, .235, .21], haze: [1 / 17000, 1 / 1100], lamps: .03, expo: .60, disc: [1, .96, .88], pit: 1.05, stars: 0 },
  sunset: { el: 9.98, az: -103, sun: [1, .60, .30, 7.2], air: SUNSET, ground: [.20, .165, .145], haze: [1 / 11500, 1 / 850], lamps: .85, expo: .62, disc: [1, .66, .34], pit: 1, stars: 0 },
  dusk: { el: 9, az: -103, sun: [1, .42, .30, .42], sky: { el: -3.6, k: 260, hi: .5, mie: 1.2, warm: .012 }, air: [C(.34, .20, .17), C(.035, .030, .036), C(.070, .085, .15), C(.075, .062, .070), C(.40, .27, .27), C(.16, .18, .24)], ground: [.045, .036, .034], haze: [1 / 11000, 1 / 800], lamps: 1.12, expo: 1.15, disc: [0, 0, 0], pit: .32, stars: .30, gain: 2.6 },
  night: { el: 25, az: 8, sun: [.60, .74, 1, .34], moon: true, sky: { el: 25, k: .20, hi: .30, mie: .9, warm: .016 }, air: [C(.060, .050, .050), C(.020, .015, .012), C(.018, .024, .040), C(.052, .036, .024), C(.075, .070, .075), C(.055, .062, .085)], ground: [.030, .021, .014], haze: [1 / 13000, 1 / 800], lamps: 1.3, expo: 1.5, disc: [.93, .97, 1], pit: .050, stars: 1, gain: 9 },
};
export const NAMES = Object.keys(TIMES), isTime = (t) => Object.hasOwn(TIMES, t);
const PAINT = /* glsl */`precision highp float; precision highp sampler3D; varying vec2 uv_; uniform sampler3D noise3; uniform vec3 s; uniform float az, k, hi, mie, warm;
const float RG = 6360e3, RT = 6455e3; const vec3 BR = vec3(5.80, 13.56, 33.1) * 1e-6, BO = vec3(.65, 1.88, .085) * 1e-6;
float far(vec3 o, vec3 d, float R) { float b = dot(o, d), h = b * b - dot(o, o) + R * R; return h < 0. ? -1. : -b + sqrt(h); }
vec3 den(float h) { return vec3(exp(-h / 8000.), exp(-h / 1200.) * mie, max(0., 1. - abs(h - 25000.) / 15000.)); }
vec3 ext(vec3 q) { return BR * q.x + 4.4e-6 * q.y + BO * q.z; }
// what is left of the sun's light at p; the edge of the earth's shadow is soft
vec3 lit(vec3 p) { float r = length(p), c = dot(p, s) / r, hz = -sqrt(max(0., 1. - RG * RG / (r * r))); float vis = smoothstep(-.012, .012, c - hz); if (vis <= 0.) return vec3(0.); float L = far(p, s, RT), st = L / 10., t = st * .5; vec3 o = vec3(0.); for (int i = 0; i < 10; i++, t += st) o += den(max(0., length(p + s * t) - RG)); return exp(-ext(o * st)) * vis; }
float cir(vec2 p) { vec2 w = vec2(texture(noise3, vec3(p * .021, .2)).r, texture(noise3, vec3(p * .021, .7)).r) - .5; p += w * 9.; float a = texture(noise3, vec3(p * vec2(.020, .060), .4)).r, b = texture(noise3, vec3(p * vec2(.075, .23), .6)).r, c = texture(noise3, vec3(p * .31, .1)).r, big = texture(noise3, vec3(p * .0085, .9)).r; return smoothstep(.62 - hi * .32, 1.02 - hi * .20, a * .55 + big * .42 + (b - .5) * .30 + (c - .5) * .12); }
void main() {
  float lat = (.5 - uv_.y * .56) * 3.14159265, lon = (uv_.x - .5) * 6.2831853 + az; vec3 d = vec3(cos(lat) * cos(lon), max(sin(lat), .0015), cos(lat) * sin(lon)); d = normalize(d); vec3 o = vec3(0., RG + 260., 0.);
  float L = far(o, d, RT), mu = dot(d, s), pr = .0597 * (1. + mu * mu), g = .78, pm = .1194 * (1. - g * g) * (1. + mu * mu) / ((2. + g * g) * pow(1. + g * g - 2. * g * mu, 1.5)); vec3 od = vec3(0.), sum = vec3(0.); float t = 0.;
  float up = smoothstep(-.16, .10, s.y); vec3 tw = mix(vec3(1.2, 3.4, 5.6), vec3(1.), smoothstep(-.03, .05, s.y)); /* after sunset the blue of the upper air rules */
  for (int i = 0; i < 28; i++) { float a = (float(i) + 1.) / 28.; float n = L * a * a * a, st = n - t; vec3 p = o + d * (t + st * .5); float h = length(p) - RG; vec3 q = den(max(h, 0.)); od += q * st; vec3 T = exp(-ext(od)), S = lit(p);
    // light that has bounced more than once fills the shaded air
    vec3 ms = (S * .055 + vec3(.0030, .0040, .0066) * up * tw * (.25 + .75 * smoothstep(-.1, .25, s.y))) ; sum += T * st * (BR * q.x * (S * pr + ms) + 4.0e-6 * q.y * (S * pm + ms)); t = n; }
  vec3 c = sum * k; float y = d.y;
  if (hi > 0. && y > .012) { float R = RG + 8800., tt = far(o, d, R); vec3 p = o + d * tt; float a = cir(p.xz / 1000.) * smoothstep(.012, .10, y); vec3 S = lit(p); float ph = .055 + .16 * pow(max(mu, 0.), 7.) + .5 * pow(max(mu, 0.), 90.); vec3 od2 = vec3(tt * .22, tt * .035 / max(y * 4., .3), 0.); vec3 q = (S * ph * k * exp(-ext(od2) * .8)) + c * .55; c = mix(c, q, a * (.62 - .25 * y)); }
  c += warm * vec3(1., .66, .38) * exp(-y * 7.) + warm * vec3(.10, .15, .26); /* the city's own glow on the lowest air, and the faint light every night sky has */
  gl_FragColor = vec4(log2(1. + 6. * max(c, 0.)) / log2(241.), 1.); }`;
const V3 = new THREE.Vector3();
export class Day {
  // night: the lamps' strength, shared by the whole city
  constructor(r, W, night, pipe, pit) { Object.assign(this, { r, W, night, pipe, pit }); this.photo = U.sky.value; this.now = 'sunset'; this.rt = null; this.box = null; this.gen = new THREE.PMREMGenerator(r); }
  get dark() { return this.now === 'night' || this.now === 'dusk'; }
  paint(k) { const T = TIMES[k], q = T.sky; this.rt ||= new THREE.WebGLRenderTarget(2048, 573, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true });
    this.mat ||= new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: 'varying vec2 uv_; void main() { uv_ = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: PAINT, uniforms: { noise3: U.noise3, s: { value: new THREE.Vector3() }, az: { value: 0 }, k: { value: 1 }, hi: { value: 0 }, mie: { value: 1 }, warm: { value: 0 } } });
    const u = this.mat.uniforms, e = q.el * Math.PI / 180, a = T.az * Math.PI / 180; u.s.value.set(Math.cos(e) * Math.sin(a), Math.sin(e), -Math.cos(e) * Math.cos(a)); u.az.value = Math.atan2(u.s.value.z, u.s.value.x); for (const n of ['k', 'hi', 'mie', 'warm']) u[n].value = q[n];
    if (!this.sc) { this.sc = new THREE.Scene(); const m = new THREE.Mesh(fullTri, this.mat); m.frustumCulled = false; this.sc.add(m); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); }
    const was = this.r.getRenderTarget(); this.r.setRenderTarget(this.rt); this.r.render(this.sc, this.cam); this.r.setRenderTarget(was); U.sky.value = this.rt.texture; }
  // everything follows from here. Nothing is made anew except the mirror picture of the sky, and the old one is thrown away
  set(k) {
    if (!isTime(k)) k = 'sunset'; if (k === this.now && this.env) return false; const T = TIMES[k], W = this.W; this.now = k; aimSun(T.el, T.az); U.haze.value.set(T.haze[0], T.haze[1], 1, Math.atan2(SUN.z, SUN.x)); if (T.sky) this.paint(k); else U.sky.value = this.photo;
    U.sunCol.value.setRGB(T.sun[0], T.sun[1], T.sun[2]).multiplyScalar(T.sun[3]); T.air.forEach((c, i) => U.air.value[i].copy(c)); this.night.value = T.lamps; W.sky.look(T); W.sun.color.copy(U.sunCol.value); this.pit.sun.color.copy(U.sunCol.value); W.sun.position.copy(SUN); W.sun.updateMatrixWorld();
    const old = this.env, env = this.env = W.sky.environment(this.r, this.gen, T.ground); W.scene.environment = env.texture; this.pit.scene.environment = env.texture; old?.dispose(); this.pit.light?.(T.pit, this.dark); W.aimShadow(); W.bakeShadow(); if (W.lights) W.lights.on(this.dark ? 1 : T.lamps > .5 ? .55 : 0);
    const L = this.pipe.look; L.expo.value = T.expo; L.nvGain.value = T.gain || 1; this.pipe.keep = 0; return true; }
}
