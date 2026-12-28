// The time of day. One object holds everything that changes with it: where the light stands, the colours of air, shade and sea, lamps, exposure, stars.
// 'sunset' starts from the photographed sky; the other four are worked out on the graphics chip, in a few milliseconds when a sortie starts.
import * as THREE from 'three'; import { U, SUN, aimSun } from './common.js'; import { fullTri } from './sky.js';
const C = (r, g, b, k = 1) => new THREE.Vector3(r * k, g * k, b * k);
/* THE TABLE: every value that differs between the times of day. Change the look here and nowhere else.
   el, az: the light that falls on things (sun or moon). sun: its colour and strength. expo: how long the film is lit. lamps: windows and street lights. gain: what the goggles make of it
   sky: how the painted sky is made. el: where its sun stands, k: strength, hi: high cloud, mie: dust, warm: glow of the city, then art: how far it is led towards these colours:
        photo: start from the photographed sunset instead, with this much colour. by: horizon near the sun, off: horizon away from it, mid: a hand above, top: overhead, glow: around the sun
   air: 0 haze at most | 1 shade from below | 2 shade from above | 3 clouds from below | 4 sky in the sea at most | 5 how light the day is (sea, foam, dark rooms)
        6 deep sea | 7 shallow sea | 8 clouds: light of the sky, light that seeps through, bright rims | 9 tint of thin haze: blue distance | 10 rim light on edges against the light | 11 light of the streets on low walls
        12 colour of the distance away from the sun | 13 and toward it | 14 low sky under the sun | 15 how much the haze glows around the sun. finish: colour of the shade, colour of the light, depth of contrast. rays: light shafts from the sun
   fill: how much the sky lights what is in the shade. ground: what comes back from below */
export const TIMES = {
  dawn: { rays: 0.95, finish: [[.90, .93, 1.20], [1.07, .99, .92], .40], el: 8, az: 74, sun: [1, .64, .52, 8.2], ground: [.21, .20, .27], fill: 1.6, haze: [1 / 11000, 1 / 560], lamps: .55, expo: .74, disc: [1, .62, .42], pit: .85, stars: 0,
    sky: { el: 5, k: 26, hi: .62, mie: .8, warm: 0, art: .88, by: C(1.50, .66, .42), off: C(.62, .46, .66), mid: C(.55, .42, .69), top: C(.12, .19, .50), glow: C(1.6, .70, .34) },
    air: [C(.92, .56, .62), C(.17, .155, .21), C(.43, .43, .72), C(.36, .27, .52), C(1.0, .60, .66), C(1, .95, 1.05), C(.018, .060, .130), C(.045, .135, .180), C(1.0, .42, .9), C(.80, .84, 1.12), C(1, .52, .42, 3), C(.12, .075, .06), C(.86, .92, 1.16), C(1.06, .92, .90), C(1.05, .92, .90), C(.95, .62, .40)] },
  noon: { rays: 0.34, finish: [[.84, .99, 1.15], [1.04, 1.01, .95], .42], el: 48, az: -122, sun: [1, .95, .86, 6.2], ground: [.24, .29, .36], fill: 1.35, haze: [1 / 21000, 1 / 1100], lamps: .03, expo: .74, disc: [1, .96, .88], pit: 1.05, stars: 0,
    sky: { el: 54, k: 15, hi: .34, mie: .6, warm: 0, art: .72, by: C(.66, .88, 1.06), off: C(.55, .82, 1.06), mid: C(.28, .53, .94), top: C(.075, .22, .60), glow: C(.55, .52, .45) },
    air: [C(.60, .80, 1.0), C(.22, .22, .20), C(.42, .56, .78), C(.70, .78, .92), C(.54, .76, 1.0), C(1.2, 1.25, 1.3), C(.014, .076, .122), C(.035, .195, .205), C(1.15, .62, .5), C(.66, .88, 1.18), C(1, .95, .85, .5), C(0, 0, 0), C(.90, 1, 1.08), C(1, 1, 1), C(1, 1, 1), C(.30, .28, .22)] },
  // the look players know, made richer. Its sky is the photograph; before 0.3.5 it had sun 1 .60 .30 x 7.2 and air 1.15 .88 .60 | .13 .115 .11 | .42 .46 .56 | .33 .345 .40 | 1 .74 .50
  sunset: { rays: 0.95, finish: [[.80, .97, 1.22], [1.08, .99, .88], .42], el: 7.4, az: -103, sun: [1, .58, .29, 9.2], ground: [.17, .13, .20], fill: 1.25, haze: [1 / 14000, 1 / 850], lamps: .85, expo: .62, disc: [1, .62, .28], pit: 1, stars: 0,
    sky: { photo: 1.08, el: 7.4, k: 1, hi: 0, mie: 1, warm: 0, art: .52, by: C(1.85, .78, .42), off: C(.62, .52, .64), mid: C(.42, .46, .70), top: C(.11, .22, .52), glow: C(1.9, .72, .34) },
    air: [C(1.15, .78, .54), C(.13, .115, .15), C(.37, .39, .62), C(.43, .36, .52), C(1.10, .72, .50), C(1, 1, 1.05), C(.010, .055, .120), C(.032, .105, .150), C(.90, .40, 1.2), C(.80, .88, 1.15), C(1, .55, .26, 4), C(.10, .055, .03), C(.80, .96, 1.22), C(1.10, .85, .80), C(1.12, .83, .82), C(1.10, .62, .22)] },
  dusk: { rays: 0, finish: [[.82, .95, 1.24], [1.08, .97, .90], .38], el: 9, az: -103, sun: [1, .48, .34, .42], ground: [.040, .044, .065], fill: 1.4, haze: [1 / 12000, 1 / 800], lamps: 1.12, expo: 1.42, disc: [0, 0, 0], pit: .32, stars: .45, gain: 2.6,
    sky: { el: -3.6, k: 260, hi: .4, mie: 1, warm: .012, art: .92, by: C(.95, .36, .10), off: C(.115, .135, .25), mid: C(.080, .138, .275), top: C(.018, .033, .088), glow: C(.55, .16, .04) },
    air: [C(.42, .20, .12), C(.030, .030, .042), C(.055, .085, .19), C(.040, .058, .125), C(.50, .27, .20), C(.14, .18, .27), C(.010, .040, .090), C(.020, .070, .110), C(.85, .40, 1.6), C(.76, .90, 1.15), C(1, .36, .16, .5), C(.17, .095, .045), C(.90, .98, 1.12), C(1, .95, .95), C(1, 1, 1), C(.90, .42, .16)] },
  night: { rays: 0, finish: [[.78, .96, 1.24], [1.03, 1, .96], .36], el: 25, az: 8, sun: [.50, .69, 1, .44], ground: [.024, .026, .036], fill: 1.25, haze: [1 / 13000, 1 / 800], lamps: 1.3, expo: 1.5, disc: [.93, .97, 1], pit: .050, moon: true, stars: 1, gain: 9,
    sky: { el: 25, k: .20, hi: .30, mie: .9, warm: .010, art: .80, by: C(.024, .052, .125), off: C(.023, .042, .092), mid: C(.012, .029, .078), top: C(.0050, .0125, .045), glow: C(.05, .07, .10) },
    air: [C(.045, .058, .115), C(.018, .016, .018), C(.014, .027, .066), C(.024, .034, .076), C(.065, .075, .105), C(.045, .062, .100), C(.012, .050, .095), C(.030, .085, .110), C(.9, .36, .8), C(.80, .92, 1.12), C(.46, .66, 1, .75), C(.120, .066, .030), C(1, 1, 1), C(1, 1, 1), C(1, 1, 1), C(.50, .55, .60)] },
};
export const NAMES = Object.keys(TIMES), isTime = (t) => Object.hasOwn(TIMES, t);
const PAINT = /* glsl */`precision highp float; precision highp sampler3D; varying vec2 uv_; uniform sampler3D noise3; uniform vec3 s; uniform sampler2D pic; uniform float photo; uniform float az, k, hi, mie, warm, art; uniform vec3 by, off, mid, top, glow;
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
  vec3 c = sum * k; float y = d.y; if (photo > 0.) { c = (exp2(texture2D(pic, uv_).rgb * log2(241.)) - 1.) / 6.; c = max(mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, photo), 0.); }
  { float side = .5 + .5 * dot(normalize(d.xz + 1e-5), normalize(s.xz)); side = side * side * (3. - 2. * side); vec3 g_ = mix(mix(off, by, side), mix(mid, mix(mid, by, .30), side), 1. - exp(-y * 7.5)); g_ = mix(g_, top, 1. - exp(-y * y * 3.2)); g_ += glow * (.55 * pow(max(mu, 0.), 9.) * exp(-y * 3.) + 1.4 * pow(max(mu, 0.), 160.)); c = mix(c, g_, art); }
  if (hi > 0. && y > .012) { float R = RG + 8800., tt = far(o, d, R); vec3 p = o + d * tt; float a = cir(p.xz / 1000.) * smoothstep(.012, .10, y); vec3 S = lit(p); float ph = .055 + .16 * pow(max(mu, 0.), 7.) + .5 * pow(max(mu, 0.), 90.); vec3 od2 = vec3(tt * .22, tt * .035 / max(y * 4., .3), 0.); vec3 q = (S * ph * k * exp(-ext(od2) * .8)) + c * .55; c = mix(c, q, a * (.62 - .25 * y)); }
  c += warm * vec3(1., .66, .38) * exp(-y * 7.) + warm * vec3(.10, .15, .26); /* the city's own glow on the lowest air, and the faint light every night sky has */
  gl_FragColor = vec4(log2(1. + 6. * max(c, 0.)) / log2(241.), 1.); }`;
const V3 = new THREE.Vector3();
export class Day {
  // night: the lamps' strength, shared by the whole city
  constructor(r, W, night, pipe, pit) { Object.assign(this, { r, W, night, pipe, pit }); this.photo = U.sky.value; this.now = 'sunset'; this.rt = null; this.box = null; this.gen = new THREE.PMREMGenerator(r); }
  // rain fell before the sortie: the streets are wet, about one time in four. again: a sortie that goes on keeps what it had. Weather may call wet(k) at any time, 0 dry to 1
  rain(again) { let k = 0; try { k = again ? +localStorage.getItem('viper11.wet') || 0 : Math.random() < .28 ? 1 : 0; if (/[?&]test/.test(location.search)) k = /[?&]wet/.test(location.search) ? 1 : 0; else localStorage.setItem('viper11.wet', k); } catch { /* no storage: dry */ } this.wet(k); }
  wet(k) { U.wet.value = Math.min(1, Math.max(0, k)); }
  get dark() { return this.now === 'night' || this.now === 'dusk'; }
  paint(k) { const T = TIMES[k], q = T.sky; this.rt ||= new THREE.WebGLRenderTarget(2048, 573, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true });
    this.mat ||= new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: 'varying vec2 uv_; void main() { uv_ = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: PAINT, uniforms: { noise3: U.noise3, pic: { value: this.photo }, photo: { value: 0 }, s: { value: new THREE.Vector3() }, az: { value: 0 }, k: { value: 1 }, hi: { value: 0 }, mie: { value: 1 }, warm: { value: 0 }, art: { value: 0 }, by: { value: null }, off: { value: null }, mid: { value: null }, top: { value: null }, glow: { value: null } } });
    const u = this.mat.uniforms, e = q.el * Math.PI / 180, a = T.az * Math.PI / 180; u.s.value.set(Math.cos(e) * Math.sin(a), Math.sin(e), -Math.cos(e) * Math.cos(a)); u.az.value = Math.atan2(u.s.value.z, u.s.value.x); for (const n of ['k', 'hi', 'mie', 'warm', 'art', 'by', 'off', 'mid', 'top', 'glow']) u[n].value = q[n]; u.photo.value = q.photo || 0;
    if (!this.sc) { this.sc = new THREE.Scene(); const m = new THREE.Mesh(fullTri, this.mat); m.frustumCulled = false; this.sc.add(m); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); }
    const was = this.r.getRenderTarget(); this.r.setRenderTarget(this.rt); this.r.render(this.sc, this.cam); this.r.setRenderTarget(was); U.sky.value = this.rt.texture; }
  // another aircraft has another cockpit: it gets the light of this hour
  seat(p) { this.pit = p; const T = TIMES[this.now]; if (!this.env) return; p.sun.color.copy(U.sunCol.value); p.scene.environment = this.env.texture; p.light(T.pit, this.dark); }
  // everything follows from here. Nothing is made anew except the mirror picture of the sky, and the old one is thrown away
  set(k) {
    if (!isTime(k)) k = 'sunset'; if (k === this.now && this.env && this.map === this.W.map) return false; const T = TIMES[k], W = this.W, dry = W.map === 'desert'; this.now = k; this.map = W.map; aimSun(T.el, T.az); U.haze.value.set(T.haze[0], T.haze[1], 1, Math.atan2(SUN.z, SUN.x)); this.paint(k);
    U.sunCol.value.setRGB(T.sun[0], T.sun[1], T.sun[2]).multiplyScalar(T.sun[3]); T.air.forEach((c, i) => U.air.value[i].copy(c)); if (dry) { U.air.value[11].multiplyScalar(.12); U.haze.value.x *= 1.12; } if (['snow', 'jungle', 'farm', 'canyon'].includes(W.map)) U.air.value[11].multiplyScalar(.2); /* a small village glows little */ if (W.aurora) W.aurora.visible = k === 'night'; /* no city that glows, and dust in the air */ this.night.value = T.lamps; W.sky.look(T); W.sun.color.copy(U.sunCol.value); this.pit?.sun.color.copy(U.sunCol.value); W.sun.position.copy(SUN); W.sun.updateMatrixWorld();
    const old = this.env, env = this.env = W.sky.environment(this.r, this.gen, T.ground); W.scene.environment = env.texture; W.scene.environmentIntensity = T.fill * (k !== 'night' ? 1 : W.map === 'snow' ? 1.4 : W.map === 'jungle' || W.map === 'farm' ? 1.25 : W.map === 'canyon' ? 1.6 : 1); /* snow throws the light of the sky back, and so does the sea round the islands */ if (this.pit) this.pit.scene.environment = env.texture; old?.dispose(); this.pit?.light(T.pit, this.dark); W.aimShadow(); W.bakeShadow(); if (W.lights) W.lights.on(this.dark ? 1 : T.lamps > .5 ? .55 : 0);
    const L = this.pipe.look; L.expo.value = T.expo; this.pipe.shafts = T.rays; { const [a, b, d] = T.finish; L.gShade.value.set(...a); L.gLight.value.set(...b); L.gDeep.value = d; } L.nvGain.value = T.gain || 1; this.pipe.keep = 0; return true; }
}
