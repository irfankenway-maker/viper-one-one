// The sunset sky (a real photograph, CC0), the sun, and the light it throws on everything.
import * as THREE from 'three'; import { U, SUN, SKY_GLSL } from './common.js';
const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
export const fullTri = tri;
const VS = /* glsl */`varying vec3 vd; uniform mat4 inv; void main() { gl_Position = vec4(position.xy, 1., 1.); vec4 p = inv * vec4(position.xy, 1., 1.); vd = p.xyz; }`;
export class Sky {
  constructor(scene) {
    this.inv = { value: new THREE.Matrix4() }; this.sunOn = { value: 1 };
    this.mat = new THREE.ShaderMaterial({ depthWrite: false, depthTest: true, uniforms: { sky: U.sky, sunDir: U.sunDir, sunCol: U.sunCol, haze: U.haze, inv: this.inv, sunOn: this.sunOn }, vertexShader: VS, fragmentShader: SKY_GLSL + /* glsl */`
      varying vec3 vd; uniform float sunOn;
      void main() { vec3 d = normalize(vd); vec3 c = d.y > -.02 ? skyAt(d, 0.) : vec3(0.); vec3 h = hazeCol(d); { float w = max(dot(normalize(d.xz + 1e-5), normalize(sunDir.xz + 1e-5)), 0.); c *= mix(vec3(1.), vec3(1.10, .84, .80), w * w * smoothstep(.30, .02, d.y)); } /* the low sky under the sun is orange, not yellow */ c = mix(c, h, smoothstep(.055, -.012, d.y)); 
        float a = acos(clamp(dot(d, sunDir), -1., 1.)); c += sunOn * vec3(1., .66, .34) * (smoothstep(.0105, .0082, a) * 60. + .9 * exp(-a * 22.) + .25 * exp(-a * 6.)); gl_FragColor = vec4(c, 1.); }` });
    this.mesh = new THREE.Mesh(tri, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 50; scene?.add(this.mesh);
    this.mesh.onBeforeRender = (r, s, cam) => { const m = this.inv.value.copy(cam.matrixWorld); m.setPosition(0, 0, 0); m.multiply(cam.projectionMatrixInverse); this.mat.uniformsNeedUpdate = true; };
  }
  // light from the whole sky, for reflections and shade
  environment(renderer) {
    const s = new THREE.Scene(), m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { sky: U.sky, sunDir: U.sunDir, sunCol: U.sunCol, haze: U.haze }, vertexShader: 'varying vec3 vd; void main() { vd = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: SKY_GLSL + 'varying vec3 vd; void main() { vec3 d = normalize(vd); vec3 c = skyAt(vec3(d.x, max(d.y, .004), d.z), 1.); c = min(c, vec3(9.)); vec3 g = vec3(.20, .165, .145) * (1. + .8 * max(0., dot(normalize(vec3(d.x, 0., d.z) + 1e-4), -normalize(vec3(sunDir.x, 0., sunDir.z))))); c = mix(g, c, smoothstep(-.05, .02, d.y)); gl_FragColor = vec4(c, 1.); }' });
    s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), m)); const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, 0, .1, 100, { size: 256 }); g.dispose(); return t.texture;
  }
}
export async function loadSky(url, renderer) {
  const t = await new THREE.TextureLoader().loadAsync(url); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; U.sky.value = t; return t;
}
export async function loadNoise(url) {
  const b = new Uint8Array(await (await fetch(url)).arrayBuffer()), t = new THREE.Data3DTexture(b, 96, 96, 96); t.format = THREE.RedFormat; t.type = THREE.UnsignedByteType; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.generateMipmaps = true; t.needsUpdate = true; U.noise3.value = t;
}
