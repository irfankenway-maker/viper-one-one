// The sea: small waves from two moving normal fields, the sky mirrored in them, the low sun as a glitter path, the city as a soft reflection.
import * as THREE from 'three'; import { U, SKY_GLSL, cutBelow } from './common.js';
export function makeWaterNormals(n = 256) {   // tiling ripples from many sine waves, made once
  const h = new Float32Array(n * n), W = []; let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 46; i++) { const k = 2 + Math.floor(r() * 5 + (i / 46) * 22), a = (r() - .5) * 2.6 + .4; const fx = Math.round(Math.cos(a) * k), fy = Math.round(Math.sin(a) * k); if (fx || fy) W.push([fx, fy, r() * 6.283, 1 / Math.pow(Math.hypot(fx, fy), 1.05)]); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let v = 0; for (const [a, b, p, w] of W) { const q = Math.sin(((a * x + b * y) / n) * 6.28318 + p); v += (1 - Math.abs(q)) * w; } h[y * n + x] = v; }
  const d = new Uint8Array(n * n * 4), k = 2.1; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = (h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n]) * k, b = (h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]) * k, i = (y * n + x) * 4; d[i] = 127.5 - a * 127; d[i + 1] = 127.5 - b * 127; d[i + 2] = Math.min(255, h[y * n + x] * 26); d[i + 3] = 255; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
export class Water {
  constructor(scene, coast) {
    const geo = new THREE.CircleGeometry(42000, 72); geo.rotateX(-Math.PI / 2); this.mirror = { value: null }; this.mirM = { value: new THREE.Matrix4() }; this.mirOn = { value: 0 };
    this.mat = new THREE.ShaderMaterial({ uniforms: { sky: U.sky, sunDir: U.sunDir, sunCol: U.sunCol, haze: U.haze, air: U.air, time: U.time, wn: { value: makeWaterNormals() }, mirror: this.mirror, mirM: this.mirM, mirOn: this.mirOn, sunMap: U.sunMap, sunMat: U.sunMat, flash: U.flash, flashCol: U.flashCol, coast: { value: coast || null }, coastM: { value: new THREE.Vector4(1 / 8192, 1 / 8192, .5, .5) }, dyeS: { value: new THREE.Vector3(1, 1, 1) }, dyeD: { value: new THREE.Vector3(1, 1, 1) }, wake: { value: new THREE.Vector4(0, 0, 0, 0) }, wakeD: { value: new THREE.Vector2() } },
      vertexShader: 'varying vec3 wp; void main() { vec4 p = modelMatrix * vec4(position, 1.); wp = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
      fragmentShader: SKY_GLSL + /* glsl */`varying vec3 wp; uniform float time, mirOn; uniform sampler2D wn, mirror; uniform mat4 mirM, sunMat; uniform highp sampler2DShadow sunMap; uniform vec4 flash, wake; uniform vec3 flashCol; uniform vec2 wakeD; ${coast ? 'uniform sampler2D coast; uniform vec4 coastM; uniform vec3 dyeS, dyeD;' : ''}
      vec3 nm(vec2 u) { return texture2D(wn, u).xyz * 2. - 1.; }
      void main() { vec2 p = wp.xz; vec3 V = cameraPosition - wp; float D = length(V); V /= D; float t = time;
        const mat2 R1 = mat2(.81, .59, -.59, .81), R2 = mat2(.36, -.93, .93, .36), R3 = mat2(-.74, .67, -.67, -.74);
        vec3 big = nm(R2 * p / 3100.); p += 22. * big.xy; vec3 a = nm(R1 * p / 21. + t * vec2(.020, .012)), b = nm(R2 * p / 47. - t * vec2(.012, .009)), c = nm(R3 * p / 163. + t * vec2(.006, -.004)), e = nm(p / 6.3 + t * vec2(-.05, .04)), c2 = nm(R1 * p / 611. + t * vec2(.002, .001)); float near = exp(-D / 420.), mid = exp(-D / 2600.);
        p = wp.xz; // calm and windy patches, much larger than the waves; waves smaller than a pixel turn into roughness
        float wind = .55 + .75 * smoothstep(-.5, .5, big.z * .6 + c2.z * .4); float fp = D * .0011 / sqrt(max(V.y, .03)); vec4 kk = 1. / (1. + pow(vec4(fp) / vec4(.9, 2.6, 5.5, 18.), vec4(2.))); float lost = 1. - dot(kk, vec4(.2, .3, .3, .2));
        vec2 s = (a.xy * .62 * kk.y + b.xy * .62 * kk.z + c.xy * .40 * kk.w + e.xy * .45 * kk.x * near + c2.xy * .22) * wind; float str = .20; 
        // the jet's own wash when it skims the water
        float foam = 0.; if (wake.w > 0.) { vec2 q = p - wake.xy; float al = dot(q, wakeD), ac = abs(dot(q, vec2(-wakeD.y, wakeD.x))); float w = 5. + max(-al, 0.) * .11; if (al < 8. && al > -260.) { float m = exp(-pow(ac / w, 2.) * 2.) * smoothstep(8., -10., al) * exp(al / 120.) * wake.w; s += a.yx * m * 3.; foam += m * smoothstep(.35, .75, e.z * .5 + b.z * .6) * .8; } }
        vec3 n = normalize(vec3(s.x * str, 1., s.y * str)); float c0 = max(dot(n, V), .02); float F = .02 + .98 * pow(1. - c0, 5.); float rough = clamp(max(1. - mid, lost), 0., 1.); F = mix(F, F * .62, rough * .55);
        vec3 r = reflect(-V, n); r.y = abs(r.y) + .02 * rough; r = normalize(r); vec3 sk = skyAt(normalize(vec3(r.x, r.y + .015, r.z)), 2.5 + 2. * rough); sk = min(sk, air[4] * (.95 + 2.3 * exp(-9. * acos(clamp(dot(r, sunDir), -1., 1.)))));
        if (mirOn > 0.) { vec4 q = mirM * vec4(wp, 1.); vec2 u = q.xy / q.w * .5 + .5; u += n.xz * vec2(.22, .5) * (.25 + .75 * near); vec4 m;
          if (air[5].g < .3) { // after dark every lamp draws a long broken line towards the eye: the mirror is read several times down the slope of the waves
            m = vec4(0.); float w = 0., ln = mix(.055, .20, near) * (.6 + .8 * wind), jt = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); for (int i = 0; i < 5; i++) { float k = (float(i) + jt) / 5.; float g = exp(-k * 2.2); m += texture2D(mirror, clamp(u + vec2(n.x * .10 * k, k * ln * (.7 + 6. * abs(n.z))), .002, .998)) * g; w += g; } m /= w; m.rgb *= 1.9; }
          else m = texture2D(mirror, clamp(u, .002, .998)); vec2 o_ = max(abs(u - .5) - .5, 0.); /* past the edge of the mirror there is nothing to see: right after a cut to another camera it is still the old picture */ sk = mix(sk, m.rgb, q.w > 0. ? m.a * mirOn * (1. - smoothstep(.02, .10, max(o_.x, o_.y))) : 0.); }
        float sh = 1.; vec4 q = sunMat * vec4(wp + vec3(0., 5., 0.), 1.); /* the shadow picture holds a flat plate at quay height here */ vec3 z = q.xyz * .5 + .5; if (z.x > .002 && z.y > .002 && z.x < .998 && z.y < .998 && z.z < 1.) sh = texture(sunMap, z - vec3(0., 0., .001));
        vec3 deep = air[6]${coast ? ' * dyeD' : ''}, shal = air[7]${coast ? ' * dyeS' : ''}; float sd = 200.; ${coast ? 'vec4 ct = texture2D(coast, clamp(p * coastM.xy + coastM.zw, .0005, .9995)); sd = -(ct.r - .5) * 512.;' : ''}
        vec3 body = mix(shal, deep, smoothstep(0., 90., sd)) * (.55 + 1.1 * sh * clamp(sunDir.y * 3., 0., 1.2)) * air[5]; 
        // clear water over sand and coral, only where the map tells how deep it is (g, metres; b where the reef breaks the swell; a the brown of a river). The city's picture has r alone
        ${coast ? `if (ct.g > 0.) { float r1 = nm(p / 233.).z, r2 = nm(R2 * p / 71.).z, r3 = nm(R1 * p / 19.).z, z_ = ct.g * (.85 + .5 * r1) + .25 * n.x; float reef = smoothstep(.86, .60, r1 * .45 + r2 * .40 + r3 * .22) * smoothstep(1.2, 2.6, ct.g) * (1. - ct.a);
          vec3 bed = mix(vec3(.62, .60, .52) * (1. - .7 * ct.a), mix(vec3(.10, .115, .055), vec3(.21, .17, .10), r3), reef); vec3 tr = exp(-max(z_, 0.) * (vec3(.44, .085, .042) + ct.a * vec3(.30, .42, .85))), vol = mix(shal * vec3(.36, .84, 1.14), vec3(.030, .040, .022), ct.a); vol = mix(vol, deep, smoothstep(9., 34., ct.g)); body = (bed * tr + vol * (1. - tr)) * (.55 + 1.1 * sh * clamp(sunDir.y * 3., 0., 1.2)) * air[5]; if (ct.b > 0.) foam += ct.b * smoothstep(.18, .75, a.z * .5 + b.z * .45 + .30 * sin(t * .55 + r1 * 9.)); }` : ''}
        ${coast ? 'float edge = smoothstep(14., 0., sd + sin(t * .7 + p.x * .03) * 2.5) * smoothstep(.25, .8, a.z + b.z * .5); foam += edge * .55;' : ''}
        vec3 h = normalize(sunDir + V); float nh = max(dot(n, h), 0.); float pw = mix(260., 48., rough); float g = pow(nh, pw) * pw * .07; float gl = g * (.02 + .98 * pow(1. - max(dot(h, V), 0.), 5.)) * mix(6., 1.25, rough); float br = smoothstep(-.30, .42, b.x * .8 + c.y * 1.1 + a.x * .5 * kk.y); gl = 1.62 * (1. - exp(-gl / 1.62)) * (.55 + .45 * wind) * (.18 + 1.25 * br); /* the path of the sun breaks up into waves */ 
        vec3 col = mix(body, sk, F) + sunCol * gl * sh * .55; col = mix(col, (vec3(.55, .57, .6) * air[5] + sunCol * .12 * sh), clamp(foam, 0., .85));
        if (flash.w > 0.) { vec3 f = flash.xyz - wp; float fd = dot(f, f); vec3 h2 = normalize(normalize(f) + V); col += flashCol * flash.w * (pow(max(dot(n, h2), 0.), 60.) * 1.5 + .02) / (1. + fd / 4000.); }
        gl_FragColor = vec4(applyHaze(col, cameraPosition, wp), 1.); }` });
    this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 10; scene.add(this.mesh); this.rt = null; this.mc = new THREE.PerspectiveCamera(); this.on = true; this.tick = 0;
  }
  // another map: its picture of the coast, or none where there is no sea
  over(coast, M, dye) { /* dye: the water of this map, shallow and deep, against the city's */ this.mat.uniforms.dyeS.value.set(...(dye?.[0] || [1, 1, 1])); this.mat.uniforms.dyeD.value.set(...(dye?.[1] || [1, 1, 1])); this.mat.uniforms.coastM.value.set(...(M || [1 / 8192, 1 / 8192, .5, .5])); this.off = !coast; this.mesh.visible = !!coast; if (coast) this.mat.uniforms.coast.value = coast; this.fresh = true; this.half = false; this.beat = 99; }
  // The city mirrored: drawn small, from under the water, with only the far-off shapes. `prep` hides what is not wanted.
  // It takes two pictures to draw, half of the things in each, so no single one has to carry it all; the old one stays up until the new one is whole. `every`: pictures from one start to the next.
  // `sea`: how much sea the eye sees, 0 to 1. None: nothing is drawn.
  reflect(r, scene, cam, size, prep, every = 2, sea = 1) {
    if (this.off) { this.mirOn.value = 0; return; }
    // a cut to another place: the old reflection does not belong there, so this one is drawn whole at once
    const e = cam.matrixWorld.elements, L = this.last; if (L && ((e[12] - L[0]) ** 2 + (e[13] - L[1]) ** 2 + (e[14] - L[2]) ** 2 > 3600 || e[8] * L[3] + e[9] * L[4] + e[10] * L[5] < .82)) { this.fresh = true; this.half = false; this.beat = 99; } this.last = [e[12], e[13], e[14], e[8], e[9], e[10]];
    this.beat = (this.beat ?? 99) + 1; if (this.half) { this.second(r, scene); return; } if (this.rt && this.mirOn.value > 0 && cam.position.y <= 900 && this.beat < every) return; this.beat = 0;
    if (!this.on || cam.position.y > 900) { this.mirOn.value = 0; return; } if (this.rt && sea <= 0) return; const w = Math.max(64, size[0]), h = Math.max(64, size[1]); if (!this.rt || this.rt.width !== w || this.rt.height !== h) { this.rt?.dispose(); this.back?.dispose(); [this.rt, this.back] = [0, 1].map(() => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: true })); this.mirror.value = this.rt.texture; this.fresh = true; }
    this.mirOn.value = 1 - THREE.MathUtils.smoothstep(cam.position.y, 500, 900); const m = this.mc; m.projectionMatrix.copy(cam.projectionMatrix); m.projectionMatrixInverse.copy(cam.projectionMatrixInverse); m.near = cam.near; m.far = cam.far;
    const M = m.matrixWorld.copy(cam.matrixWorld), S = REF; M.premultiply(S); M.multiply(FLIPX); m.matrixAutoUpdate = false; m.matrix.copy(M); M.decompose(m.position, m.quaternion, m.scale); m.matrixWorldInverse.copy(M).invert(); cutBelow(m, .2);
    // the picture comes out swapped left to right, which is fine: it is looked up with the same matrices
    this.prep = prep; this.draw(r, scene, 0); this.half = true; if (this.fresh) { this.fresh = false; this.second(r, scene); }
  }
  second(r, scene) { this.half = false; this.draw(r, scene, 1); [this.rt, this.back] = [this.back, this.rt]; this.mirror.value = this.rt.texture; this.mirM.value.multiplyMatrices(this.mc.projectionMatrix, this.mc.matrixWorldInverse); }
  draw(r, scene, part) {
    const m = this.mc, undo = this.prep(part); this.mesh.visible = false; const col = r.getClearColor(new THREE.Color()).clone(), al = r.getClearAlpha(); r.setClearColor(0, 0); r.setRenderTarget(this.back); const ac = r.autoClear; r.autoClear = false; if (!part) r.clear(); m.matrixWorldAutoUpdate = false; r.render(scene, m); r.autoClear = ac; r.setClearColor(col, al); this.mesh.visible = true; undo();
  }
}
const REF = new THREE.Matrix4().makeScale(1, -1, 1), FLIPX = new THREE.Matrix4().makeScale(-1, 1, 1);
