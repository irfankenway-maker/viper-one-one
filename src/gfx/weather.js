// The weather of a sortie. It costs almost nothing: the grey deck, the storm and the wall of dust are painted once into the picture of the sky, fog and dust are a second low layer in the haze every
// surface works out anyway, and rain, flakes, dust and the drops on the cockpit glass are one draw call that the graphics chip works out by itself. Lightning only turns up values that exist.
import * as THREE from 'three'; import { U, SKY_GLSL } from './common.js';
const V = (r, g, b) => new THREE.Vector3(r, g, b), lum = (v) => v.x * .3 + v.y * .59 + v.z * .11, mix = (a, b, k) => a + (b - a) * k;
/* THE TABLE. word: for the briefing. sky: how much of the hour's light the sky keeps, tint: its colour, grey: how far the hour's own colours give way, deck: how rough the painted cloud is, wall: height of the dust wall in degrees
   sun: what is left of it, warm: its colour. haze: density at sea level against that of the hour. low: the second layer: density, 1 / scale height. lamps: at least so bright. wet: the streets. aim: how much worse the enemy aims
   fall: metres a second (sideways, down), n: how many, len: seconds of the way that one streak shows, wide: metres, a: how solid, top: nothing falls above */
export const WX = {
  clear: { word: 'Clear', aim: 0 },
  rain: { word: 'Rain', sky: .72, tint: V(.92, .99, 1.10), grey: .86, deck: .75, wall: 0, sun: .16, warm: .85, haze: 2.9, low: [0, .01], lamps: .55, wet: 1, aim: .16, fall: [5, 11], n: 1, len: .019, wide: .015, a: .62, top: 1500 },
  storm: { word: 'Thunder', sky: .36, tint: V(.86, .98, 1.12), grey: .92, deck: 1, wall: 0, sun: .08, warm: .85, haze: 3.0, low: [0, .01], lamps: .75, wet: 1, aim: .2, fall: [9, 12], n: 1, len: .021, wide: .016, a: .66, top: 1500 },
  sand: { word: 'Sandstorm', sky: .80, tint: V(1.30, .98, .64), grey: .80, deck: .25, wall: 7, sun: .55, warm: .3, haze: 1.2, low: [1 / 1500, 1 / 190], lamps: .3, wet: 0, aim: .2, fall: [26, 1], n: .6, len: .014, wide: .020, a: .34, top: 620 },
  snow: { word: 'Snowfall', sky: .80, tint: V(.97, 1, 1.06), grey: .82, deck: .4, wall: 0, sun: .22, warm: .8, haze: 2.2, low: [0, .01], lamps: .45, wet: 0, aim: .16, fall: [4, 1.6], n: 1, len: .0045, wide: .045, a: .95, top: 1700 },
  fog: { word: 'Fog', sky: 1, tint: V(1, 1, 1), grey: 0, deck: 0, wall: 0, sun: .85, warm: 0, haze: 1, low: [1 / 235, 1 / 48], lamps: .8, wet: 0, aim: .16 },
};
// which weather belongs to which map. A kind that stands twice comes twice as often
const OF = { city: ['rain', 'rain', 'storm'], farm: ['rain', 'storm', 'fog'], jungle: ['rain', 'storm', 'fog'], desert: ['sand'], canyon: ['sand', 'sand', 'storm'], snow: ['snow'] };
const BASE = { canyon: 225, desert: 0, farm: 0 };   // where the low layer begins to thin out: dust lies on the plain and fills the canyon
export const isWx = (k) => Object.hasOwn(WX, k);
// may this weather be flown on this map at this hour, with this setting? hour: undefined while it is still open. Fog is a thing of the morning
export const fits = (k, map, hour, want) => want === 'clear' ? k === 'clear' : k === 'clear' ? want !== 'bad' : !!OF[map]?.includes(k) && (k !== 'fog' || !hour || hour === 'dawn');
export function draw(map, hour, want) { if (want === 'clear' || want !== 'bad' && Math.random() < .5) return 'clear'; const L = (OF[map] || []).filter((k) => fits(k, map, hour, want)); return L.length ? L[Math.floor(Math.random() * L.length)] : 'clear'; }
// the values of the hour as this weather leaves them. The hour's own table is never touched
export function under(T, k, map) {
  const w = WX[k]; if (!w || k === 'clear') return T; const q = T.sky, L = (lum(q.by) + lum(q.off) * 2 + lum(q.mid)) / 4 * w.sky, g = w.grey, to = (v, m) => v.clone().lerp(w.tint.clone().multiplyScalar(L * m), g), A = T.air, a = A.map((v) => v.clone()), dim = mix(1, w.sky, .75);
  const gray = (v, m, s = g) => { const l = lum(v) * m; return v.clone().lerp(w.tint.clone().multiplyScalar(l), s).multiplyScalar(s === g ? 1 : 1); };
  if (g > 0) { a[0] = gray(A[0], 1); a[1] = gray(A[1], dim); a[2] = gray(A[2], dim * 1.15); a[3] = gray(A[3], w.sky * .62); a[4] = gray(A[4], dim); a[5].multiplyScalar(dim); a[6] = gray(A[6], dim * .75, .75).multiplyScalar(.7); a[7] = gray(A[7], dim * .62, .72).multiplyScalar(.6); a[8].set(A[8].x * (k === 'sand' ? .8 : .42), A[8].y * .4, A[8].z * .15); a[9].lerp(V(1, 1, 1), g); a[10].multiplyScalar(w.sun); a[12].lerp(V(1, 1, 1), g); a[13].lerp(V(1, 1, 1), g); a[14].lerp(V(1, 1, 1), g); a[15].multiplyScalar(k === 'sand' ? .5 : .1); }
  a[16] = V(w.low[0], w.low[1], BASE[map] || 0); const s = T.sun, sl = s[0] * .3 + s[1] * .59 + s[2] * .11, f = T.finish, flat = k === 'fog' ? .3 : .55, over = g > 0 && k !== 'sand';
  return { ...T, air: a, sun: [mix(s[0], sl, w.warm), mix(s[1], sl, w.warm), mix(s[2], sl, w.warm), s[3] * w.sun], disc: over ? [0, 0, 0] : T.disc.map((v) => v * (k === 'sand' ? .35 : 1)), moon: over ? false : T.moon, stars: over ? 0 : T.stars * (k === 'sand' ? .5 : 1), rays: over ? 0 : T.rays * (k === 'fog' ? 1 : .6),
    haze: [T.haze[0] * w.haze, T.haze[1]], lamps: Math.max(T.lamps, w.lamps), fill: T.fill * (over ? 1.15 : 1), expo: T.expo * (over ? 1.06 : 1), finish: [f[0].map((v) => mix(v, 1, flat * .6)), f[1].map((v) => mix(v, 1, flat)), f[2] * (1 - flat * .5)],
    sky: g > 0 ? { ...q, photo: 0, hi: 0, art: 1, warm: q.warm, by: to(q.by, k === 'sand' ? 1.25 : 1.12), off: to(q.off, 1), mid: k === 'sand' ? q.mid.clone().lerp(to(q.mid, 1), .5) : to(q.mid, .80), top: k === 'sand' ? q.top.clone().multiplyScalar(.95) : to(q.top, .62), glow: q.glow.clone().multiplyScalar(k === 'sand' ? .5 : .04), deck: w.deck, wall: w.wall * Math.PI / 180, dust: to(q.off, 1.0) } : q };
}
const N = 2000, DROPS = 110, BOX = 46;
export class Weather {
  constructor(scene, day, audio, map) {
    Object.assign(this, { day, audio, map, kind: 'clear', next: 9, bolt: 0, t: 0, near: 0 }); this.dir = V(0, 0, 1); this.off = V(0, 0, 0); this.rel = V(0, 0, 0); this.wind = V(0, 0, 0); this.right = V(1, 0, 0); const g = new THREE.InstancedBufferGeometry(), s = new Float32Array((N + DROPS) * 4);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]); for (let i = 0; i < N + DROPS; i++) { s[i * 4] = Math.random(); s[i * 4 + 1] = Math.random(); s[i * 4 + 2] = Math.random(); s[i * 4 + 3] = i < DROPS ? 1 : 0; } g.setAttribute('seed', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = 0;
    this.u = { off: { value: this.off }, rel: { value: this.rel }, look: { value: new THREE.Vector4() }, tint: { value: V(1, 1, 1) }, px: { value: .002 }, asp: { value: 1.6 }, cock: { value: 0 }, F: { value: V(0, 0, -1) }, R: { value: V(1, 0, 0) }, P: { value: V(0, 1, 0) }, dry: { value: 0 }, clock: { value: 0 } };
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...this.u, sky: U.sky, sunDir: U.sunDir, sunCol: U.sunCol, haze: U.haze, air: U.air }, vertexShader: SKY_GLSL + /* glsl */`
      attribute vec4 seed; uniform vec3 off, rel, tint, F, R, P; uniform vec4 look; uniform float px, asp, cock, dry, clock; varying vec2 q_; varying vec4 c_; varying float d_; varying vec3 lo_;
      void main() { gl_Position = vec4(2., 2., 2., 1.); q_ = vec2(position.x, position.y * 2. - 1.); d_ = 0.; c_ = vec4(0.); lo_ = vec3(0.);
        if (seed.w > .5) { if (cock < .5 || dry > .5) return; // drops on the glass: the air drives them up and back, in fits and starts
          float life = clock * (.16 + .34 * seed.z) + seed.x * 7., n = floor(life), t = life - n; vec2 h = fract(vec2(seed.x + n * .618, seed.y + n * .381)); float run = t * t * (.35 + .9 * h.y) + .03 * sin(t * 19. + seed.y * 40.) * t, el = mix(-.10, .62, h.y) + run, az = (h.x - .5) * (1.5 + 1.1 * el);
          vec3 d = normalize(F * (cos(az) * cos(el)) + R * (sin(az) * cos(el)) + P * sin(el)); vec4 a = projectionMatrix * vec4(mat3(viewMatrix) * d, 1.); if (a.w < .1) return; float v = t * (.7 + 1.8 * h.y), r = (.0050 + .0085 * seed.y * seed.y) * (1. - .45 * t); vec3 up = normalize(P - d * dot(P, d)); vec4 b = projectionMatrix * vec4(mat3(viewMatrix) * normalize(d + up * .02 + R * az * .012), 1.); vec2 dir = normalize((b.xy / b.w - a.xy / a.w) * vec2(asp, 1.) + 1e-5);
          vec2 o = (vec2(dir.y, -dir.x) * position.x + dir * (position.y * 2. - 1.) * (1. + 1.7 * v)) * r * projectionMatrix[1][1]; gl_Position = vec4(a.xy / a.w + o / vec2(asp, 1.), -.9604, 1.); // just behind the frame of the cockpit, in front of the world
          vec3 s = hazeCol(d); c_ = vec4(s * 1.7, smoothstep(0., .06, t) * smoothstep(1., .8, t) * .62); lo_ = s * .72; d_ = 1.; return; }
        vec3 p = mod(seed.xyz * ${BOX.toFixed(1)} + off, ${BOX.toFixed(1)}) - ${(BOX / 2).toFixed(1)}; float L = length(p); vec3 e = p - rel * look.x; vec4 a = projectionMatrix * vec4(mat3(viewMatrix) * p, 1.), b = projectionMatrix * vec4(mat3(viewMatrix) * e, 1.); if (a.w < .8 || b.w < .8) return;
        vec2 sa = a.xy / a.w, sb = b.xy / b.w, dir = (sb - sa) * vec2(asp, 1.); float len = length(dir); dir = len > 1e-5 ? dir / len : vec2(0., 1.); vec4 c = mix(a, b, position.y); float w = look.y * projectionMatrix[1][1] / c.w, thin = min(1., w / px); w = max(w, px); vec2 o = (vec2(dir.y, -dir.x) * position.x + dir * (position.y * 2. - 1.) * look.w) * w; gl_Position = vec4((c.xy / c.w + o / vec2(asp, 1.)) * c.w, c.z, c.w);
        c_ = vec4(hazeCol(normalize(p)) * tint, look.z * mix(.35, 1., thin) * smoothstep(${(BOX / 2).toFixed(1)}, ${(BOX * .3).toFixed(1)}, L) * smoothstep(1.5, 5., L)); }`,
    fragmentShader: /* glsl */`varying vec2 q_; varying vec4 c_; varying float d_; varying vec3 lo_; void main() { float r = d_ > .5 ? dot(q_, q_) : q_.x * q_.x; if (r > 1.) discard; if (d_ > .5) { float rim = smoothstep(.35, 1., r); gl_FragColor = vec4(mix(mix(c_.rgb, lo_, smoothstep(-.5, .8, q_.y)), lo_, rim * .6), c_.a * (1. - smoothstep(.75, 1., r))); } else gl_FragColor = vec4(c_.rgb, c_.a * (1. - r) * (1. - q_.y * q_.y * .7)); }` });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 60; this.mesh.name = 'rain'; this.mesh.userData.noShadow = true; this.mesh.matrixAutoUpdate = false; scene.add(this.mesh);
  }
  get w() { return WX[this.kind]; }
  // the sky, the light and the streets of it: main calls day.set afterwards. wet: may the streets be wet from an earlier rain when it is dry
  set(k) { this.kind = isWx(k) ? k : 'clear'; this.day.wx = this.kind; if (this.w.wet) this.day.wet(1); const w = this.w; this.bolt = 0; this.next = 7 + Math.random() * 6; this.mesh.geometry.instanceCount = w.fall ? DROPS + Math.round(N * w.n) : 0; if (w.fall) { const a = 2.2; this.wind.set(Math.cos(a) * w.fall[0], -w.fall[1], Math.sin(a) * w.fall[0]); this.u.look.value.set(w.len, w.wide, w.a, k === 'snow' ? 1 : 0); this.u.dry.value = w.wet ? 0 : 1; this.u.tint.value.copy(k === 'sand' ? V(1.10, .95, .8) : k === 'snow' ? V(1.7, 1.7, 1.7) : V(1.9, 1.95, 2.0)); } }
  // the light of the hour has been set: remember it, lightning comes on top
  rest() { const A = U.air.value; this.base = { a: [0, 3, 12, 13].map((i) => A[i].clone()), c: A[8].x, sun: U.sunCol.value.clone(), env: this.day.W.scene.environmentIntensity }; this.k = { night: 11, dusk: 5 }[this.day.now] || 1.5; this.flash(0); }
  flash(b) { const B = this.base; if (!B) return; const A = U.air.value, k = 1 + b * this.k; [0, 3, 12, 13].forEach((n, i) => A[n].copy(B.a[i]).multiplyScalar(i === 0 || i === 1 ? k : 1 + b * this.k * .55)); A[8].x = B.c * (1 + b * this.k * .6); this.day.W.scene.environmentIntensity = B.env * (1 + b * this.k * .8); const s = this.day.W.sky.bolt.value; s.set(this.dir.x, this.dir.y, this.dir.z, b); this.on = b > 0; }
  // dt: the time of the game, which stands still in a pause. tell(d): lightning struck, d metres away
  step(dt, ear, tell) { this.t += dt; if (this.kind !== 'storm' || dt <= 0) { if (this.on) this.flash(0); return; }
    if (this.bolt > 0) { this.bolt -= dt; const t = .62 - this.bolt; this.flash(this.bolt <= 0 ? 0 : (t < .07 ? t / .07 : Math.exp(-(t - .07) * 9)) * .8 + (t > .30 ? Math.exp(-(t - .30) * 11) * .55 : 0)); return; } /* two strokes, then dark: never a flicker */
    if ((this.next -= dt) > 0) return; this.next = 7 + Math.random() * 11; this.bolt = .62; const a = Math.random() * 6.283, d = 1500 + Math.random() ** 1.4 * 5000; this.dir.set(Math.cos(a), 0, Math.sin(a)); this.day.W.sky.boltAt.value.set(Math.random() * 90, d); this.audio.thunder?.(V(ear.x + this.dir.x * d, 700, ear.z + this.dir.z * d)); tell?.(d); }
  // once for each picture. vel: how the eye moves. cock: it sits in the cockpit; F, P: ahead and up of the jet
  draw(cam, vel, dt, cock, F, P, h) { const w = this.w; this.mesh.visible = !!w.fall; if (!w.fall) return; const u = this.u, m = (v) => ((v % BOX) + BOX) % BOX, W_ = this.wind; this.fx = m((this.fx || 0) + W_.x * dt); this.fy = m((this.fy || 0) + W_.y * dt); this.fz = m((this.fz || 0) + W_.z * dt); const c = cam.position; this.off.set(m(this.fx - c.x), m(this.fy - c.y), m(this.fz - c.z)); this.rel.copy(W_).sub(vel); u.clock.value = (u.clock.value + dt) % 4096;
    u.look.value.z = w.a * (1 - THREE.MathUtils.smoothstep(c.y, w.top * .6, w.top)); u.px.value = 1.3 / h; u.asp.value = cam.aspect; u.cock.value = cock ? 1 : 0; if (cock) { u.F.value.copy(F); u.P.value.copy(P); u.R.value.crossVectors(F, P).normalize(); } }
  // how loud it is where the pilot sits: 0 to 1, and what falls
  get noise() { const w = this.w; return !w.fall || this.kind === 'snow' ? 0 : Math.max(0, this.u.look.value.z / w.a); }
}
