// The sky (at sunset a real photograph, CC0; otherwise painted by day.js), the sun, moon and stars, and the light it throws on everything.
import * as THREE from 'three'; import { U, SUN, SKY_GLSL } from './common.js';
const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
export const fullTri = tri;
const VS = /* glsl */`varying vec3 vd; uniform mat4 inv; void main() { gl_Position = vec4(position.xy, 1., 1.); vec4 p = inv * vec4(position.xy, 1., 1.); vd = p.xyz; }`;
export class Sky {
  constructor(scene) {
    this.inv = { value: new THREE.Matrix4() }; this.sunOn = { value: 1 }; this.disc = { value: new THREE.Vector3(1, .66, .34) }; this.big = { value: 1 }; this.stars = { value: 0 }; this.moon = { value: 0 }; this.px = { value: .001 }; this.bolt = { value: new THREE.Vector4(0, 0, 1, 0) }; this.boltAt = { value: new THREE.Vector2() };
    this.mat = new THREE.ShaderMaterial({ depthWrite: false, depthTest: true, uniforms: { sky: U.sky, sunDir: U.sunDir, sunCol: U.sunCol, haze: U.haze, air: U.air, inv: this.inv, sunOn: this.sunOn, disc: this.disc, big: this.big, stars: this.stars, moon: this.moon, px: this.px, noise3: U.noise3, bolt: this.bolt, boltAt: this.boltAt }, vertexShader: VS, fragmentShader: SKY_GLSL + /* glsl */`
      varying vec3 vd; uniform float sunOn, stars, moon, px, big; uniform vec3 disc; uniform highp sampler3D noise3; uniform vec4 bolt; uniform vec2 boltAt;
      vec4 h4(vec3 p) { vec4 q = fract(vec4(p.xyzx) * vec4(.1031, .1030, .0973, .1099)); q += dot(q, q.wzxy + 33.33); return fract((q.xxyz + q.yzzw) * q.zywx); }
      // one star in each square of a cube round the eye: few bright ones, very many faint ones the naked eye loses and the goggles find
      vec3 field(vec3 d, float n, float amp, float pw) { vec3 a = abs(d); vec2 u; float f; if (a.x > a.y && a.x > a.z) { u = d.yz / a.x; f = d.x > 0. ? 1. : 2.; } else if (a.y > a.z) { u = d.xz / a.y; f = 3.; } else { u = d.xy / a.z; f = d.z > 0. ? 4. : 5.; } vec2 g = u * n, i = floor(g); vec4 h = h4(vec3(i + 300., f + n)); float r = length(g - i - .2 - .6 * h.xy) / n / max(px * .85, .0005); float m = pow(h.z, pw) * amp; return mix(vec3(1., .80, .58), vec3(.72, .84, 1.), smoothstep(.1, .7, h.w)) * m * exp(-r * r); }
      void main() { vec3 d = normalize(vd); vec3 c = d.y > -.02 ? skyAt(d, 0.) : vec3(0.); vec3 h = hazeCol(d); { float w = max(dot(normalize(d.xz + 1e-5), normalize(sunDir.xz + 1e-5)), 0.); c *= mix(vec3(1.), air[14], w * w * smoothstep(.30, .02, d.y)); } /* the low sky under the sun */ c = mix(c, h, smoothstep(.055, -.012, d.y)); 
        float a = acos(clamp(dot(d, sunDir), -1., 1.)); if (big > 1.5) { // a low sun through a long lens: huge, pale gold on top and deep orange below, where the air is thickest, and thin bands of haze lie across it
          float R = .0098 * big, dy = (d.y - sunDir.y) / R, k = smoothstep(R + max(px * 1.4, .0004), R - max(px * 1.4, .0004), a) * sunOn, hb = texture(noise3, vec3(atan(d.x, d.z) * 1.4, d.y * 30., .37)).r, b = smoothstep(.50, .62, hb) * smoothstep(.75, -.7, dy) * .55; vec3 body = mix(vec3(7.5, 1.05, .16), vec3(15., 8.4, 2.6), smoothstep(-1., .7, dy)); c = mix(c, body, k * (1. - b)); c += sunOn * disc * (.42 * exp(-max(a - R * .9, 0.) * 15.) * (1. - k) + .16 * exp(-a * 4.)); }
        else c += sunOn * disc * (smoothstep(.0105, .0082, a) * 60. + .9 * exp(-a * 22.) + .25 * exp(-a * 6.));
        if (stars > 0. && d.y > 0.) { float see = smoothstep(.0, .30, d.y) * stars; float b = dot(d, vec3(.42, .55, -.722)), w = exp(-b * b * 22.); float mw = w * (.35 + .65 * smoothstep(.35, .7, texture(noise3, d * 1.7).r)) * (1. - .75 * smoothstep(.45, .62, texture(noise3, d * 3.1 + .3).r) * exp(-b * b * 160.));
          c += see * (field(d, 14., 3.0, 6.) + field(d, 40., .7, 11.) + field(d, 120., .10 + .10 * w, 3.) + vec3(.62, .72, 1.) * mw * .010); }
        if (moon > 0.) { vec3 mx = normalize(cross(vec3(0., 1., 0.), sunDir)), my = cross(sunDir, mx); vec2 m = vec2(dot(d, mx), dot(d, my)) / .0105; float r = length(m), k = dot(d, sunDir) > 0. ? 1. - smoothstep(1. - px * 90., 1. + px * 90., r) : 0.; float ma = texture(noise3, vec3(m * .17 + 3.1, .35)).r * .7 + texture(noise3, vec3(m * .55 + 1.3, .62)).r * .3; float face = mix(1., .42, smoothstep(.44, .60, ma)) * (.80 + .2 * sqrt(max(0., 1. - r * r))) * smoothstep(-.30, .32, m.x * .62 - m.y * .30 + sqrt(max(0., 1. - r * r)) * .75);
          c = mix(c, disc * 3.4 * face, k); c += disc * (.060 * exp(-a * 34.) + .016 * exp(-a * 7.)) * (1. - k); }
        // lightning: the cloud around it lights up from within, and one crooked line comes down
        if (bolt.w > 0.) { vec3 b = normalize(vec3(bolt.x, 0., bolt.z)); float f = dot(d, b), x = dot(d, vec3(-b.z, 0., b.x)) / max(f, .05), y = d.y / max(f, .05), top = 1100. / boltAt.y; if (f > .05) { float n = texture(noise3, vec3(d.xz * .9, d.y * 1.7 + boltAt.x)).r * .6 + texture(noise3, vec3(d.xz * 3.1, d.y * 4. + boltAt.x)).r * .4; c += vec3(.62, .72, 1.) * bolt.w * (.08 + .85 * smoothstep(.36, .66, n)) * exp(-(x * x + (y - top) * (y - top) * .7) * 3.2) * .9;
          if (y < top && y > 0.) { float w = (texture(noise3, vec3(y / top * .11, boltAt.x * .13, .3)).r - .5) * .62 + (texture(noise3, vec3(y / top * .52, boltAt.x * .31, .7)).r - .5) * .16; float e = abs(x - w * top), l = max(px * 1.1, .00045); c += vec3(.80, .86, 1.) * bolt.w * (14. * exp(-e * e / (l * l)) + .8 * exp(-e / (l * 14.))) * smoothstep(top, top * .8, y); } } }
        gl_FragColor = vec4(c, 1.); }` });
    this.mesh = new THREE.Mesh(tri, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 50; scene?.add(this.mesh);
    this.mesh.onBeforeRender = (r, s, cam) => { const m = this.inv.value.copy(cam.matrixWorld); m.setPosition(0, 0, 0); m.multiply(cam.projectionMatrixInverse); this.px.value = 2 * Math.tan(cam.fov * Math.PI / 360) / (r.getRenderTarget()?.height || 720); this.mat.uniformsNeedUpdate = true; };
  }
  look(T) { this.big.value = T.big || 1; this.sunOn.value = T.moon || !T.disc[0] ? 0 : 1; this.disc.value.set(...T.disc); this.stars.value = T.stars; this.moon.value = T.moon ? 1 : 0; }
  // light from the whole sky, for reflections and shade
  environment(renderer, gen, ground = [.20, .165, .145]) {
    if (this.es) { this.eg.value.set(...ground); return gen.fromScene(this.es, 0, .1, 100, { size: 256 }); }
    this.eg = { value: new THREE.Vector3(...ground) }; const s = this.es = new THREE.Scene(), m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { grd: this.eg, sky: U.sky, sunDir: U.sunDir, sunCol: U.sunCol, haze: U.haze, air: U.air }, vertexShader: 'varying vec3 vd; void main() { vd = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: SKY_GLSL + 'varying vec3 vd; uniform vec3 grd; void main() { vec3 d = normalize(vd); vec3 c = skyAt(vec3(d.x, max(d.y, .004), d.z), 1.); c = min(c, vec3(9.)); vec3 g = grd * (1. + .8 * max(0., dot(normalize(vec3(d.x, 0., d.z) + 1e-4), -normalize(vec3(sunDir.x, 0., sunDir.z))))); c = mix(g, c, smoothstep(-.05, .02, d.y)); gl_FragColor = vec4(c, 1.); }' });
    s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), m)); return gen.fromScene(s, 0, .1, 100, { size: 256 });
  }
}
export async function loadSky(url, renderer) {
  const t = await new THREE.TextureLoader().loadAsync(url); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; U.sky.value = t; return t;
}
export async function loadNoise(url) {
  const b = new Uint8Array(await (await fetch(url)).arrayBuffer()), t = new THREE.Data3DTexture(b, 96, 96, 96); t.format = THREE.RedFormat; t.type = THREE.UnsignedByteType; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.generateMipmaps = true; t.needsUpdate = true; U.noise3.value = t;
}
