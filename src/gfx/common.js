// What every material shares: one sun, one sky, one haze, one big shadow map. lit() teaches a three.js material about them.
import * as THREE from 'three';
export const SUN = new THREE.Vector3(), aimSun = (el, az) => { el *= Math.PI / 180; az *= Math.PI / 180; return SUN.set(Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)); }; aimSun(9.98, -103);   // sun or moon; day.js moves it
// air: sixteen colours that change with the time of day. Every value lives in the table of day.js, sunset too
export const U = {
  sky: { value: null }, noise3: { value: null }, sunDir: { value: SUN }, sunCol: { value: new THREE.Color(1, .60, .30).multiplyScalar(7.2) },
  sunMap: { value: null }, sunMat: { value: new THREE.Matrix4() }, sunTexel: { value: 1 }, time: { value: 0 }, haze: { value: new THREE.Vector4(1 / 11500, 1 / 850, 1, Math.atan2(SUN.z, SUN.x)) }, air: { value: Array.from({ length: 17 }, (_, i) => i > 15 ? new THREE.Vector3(0, .01, 0) : new THREE.Vector3(.4, .4, .4)) },   // haze: density at sea level, 1 / scale height, strength, where the middle of the sky picture lies
  jetMap: { value: null }, jetMat: { value: new THREE.Matrix4() }, flash: { value: new THREE.Vector4(0, 0, 0, 0) }, flashCol: { value: new THREE.Color(0, 0, 0) },
  pad: { value: new THREE.Vector4(0, 0, -1, -1) },   // the levelled field of an enemy base: middle, half sizes. No trees there
  reach: { value: new THREE.Vector2(3300, 3100) },   // how far from the middle the streets light up their houses at night
  wet: { value: 0 },   // how wet the streets are after rain, 0 to 1
  motor: { value: [new THREE.Vector4(), new THREE.Vector4()] },   // the two missile motors that light our jet most: where, how strong
};
export const SKY_GLSL = /* glsl */`
uniform sampler2D sky; uniform vec3 sunDir; uniform vec3 sunCol; uniform vec4 haze; uniform vec3 air[17];
vec3 skyDecode(vec3 v) { return (exp2(v * ${Math.log2(1 + 6 * 40).toFixed(6)}) - 1.) / 6.; }
vec2 skyUv(vec3 d) { return vec2(fract(.5 + (atan(d.z, d.x) - haze.w) * .15915494), (.5 - asin(clamp(d.y, -1., 1.)) * .31830989) / .56); }
vec3 skyAt(vec3 d, float lod) { return skyDecode(textureLod(sky, skyUv(d), lod).rgb); }
vec3 hazeCol(vec3 d) { vec3 q = normalize(vec3(d.x, max(d.y, 0.) * .5 + .035, d.z)); float s = max(dot(normalize(d.xz + 1e-5), normalize(sunDir.xz + 1e-5)), 0.); return min(skyAt(q, 5.5) * .78, air[0]) * mix(air[12], air[13], s * s) * (1. + air[15] * pow(max(dot(d, sunDir), 0.), 6.)); }   // air glows toward the sun
// how much of the light is lost on the way, for air that thins out with height
float hazeAmt(vec3 a, vec3 b) { float L = distance(a, b), k = haze.y, dy = (b.y - a.y) * k, e = exp(-max(a.y, 0.) * k); float m = abs(dy) < 1e-3 ? e : e * (1. - exp(-clamp(dy, -12., 12.))) / dy; float o = L * haze.x * m * haze.z; if (air[16].x > 0.) { float g = air[16].y, A = a.y - air[16].z, B = b.y - air[16].z, hi = max(A, B), lo = min(A, B), q = max(hi - lo, .5), up = max(hi, 0.), dn = max(lo, 0.); o += L * air[16].x * ((exp(-dn * g) - exp(-up * g)) / g + max(min(hi, 0.) - lo, 0.) + (hi - lo < .5 ? .5 * exp(-dn * g) : 0.)) / q; } return 1. - exp(-o); }   // air[16]: fog or dust that lies low: density, 1 / scale height, the height it fills up to before it thins out
vec3 applyHaze(vec3 c, vec3 cam, vec3 p) { float h_ = hazeAmt(cam, p); return mix(c, hazeCol(normalize(p - cam)) * mix(air[9], vec3(1.), h_ * h_), h_); }   // thin haze is blue, thick haze takes the colour of the horizon
`;
const SHADOW = /* glsl */`
uniform highp sampler2DShadow sunMap; uniform mat4 sunMat; uniform float sunTexel;
float sunShadow(vec3 p, vec3 n) {
  vec4 q = sunMat * vec4(p + n * sunTexel * 1.6, 1.); vec3 s = q.xyz * .5 + .5; vec2 e = min(s.xy, 1. - s.xy); if (min(e.x, e.y) < .002 || s.z > 1.) return 1.; s.z -= .0009;
  float t = 1. / float(textureSize(sunMap, 0).x), v = 0.;
  #ifdef SOFT
  v = texture(sunMap, s + vec3(-.7, -.3, 0.) * t) + texture(sunMap, s + vec3(.3, -.7, 0.) * t) + texture(sunMap, s + vec3(.7, .3, 0.) * t) + texture(sunMap, s + vec3(-.3, .7, 0.) * t); v *= .25;
  #else
  v = texture(sunMap, s);
  #endif
  return v;
}
`;
const JETSH = /* glsl */`
uniform highp sampler2DShadow jetMap; uniform mat4 jetMat;
float jetShadow(vec3 p, vec3 n) { vec4 q = jetMat * vec4(p + n * .035, 1.); vec3 s = q.xyz * .5 + .5; if (s.x < .01 || s.y < .01 || s.x > .99 || s.y > .99) return 1.; s.z -= .0012; float t = 1. / float(textureSize(jetMap, 0).x);
  return (texture(jetMap, s + vec3(-.7, -.3, 0.) * t) + texture(jetMap, s + vec3(.3, -.7, 0.) * t) + texture(jetMap, s + vec3(.7, .3, 0.) * t) + texture(jetMap, s + vec3(-.3, .7, 0.) * t)) * .25; }
`;
// a missile motor burning beside the jet: warm light on the panels that face it, and its image sliding along the paint
const MOTOR = `\n for (int i = 0; i < 2; i++) if (motor[i].w > 0.) { vec3 ml = motor[i].xyz - wp; float md = dot(ml, ml); ml *= inversesqrt(md + 1e-4); vec3 mn = normalize((vec4(normal, 0.) * viewMatrix).xyz); float ma = motor[i].w / (1. + md / 13.), mr = max(dot(reflect(wv, mn), ml), 0.), mf = .35 + .65 * pow(1. - max(dot(-wv, mn), 0.), 3.);
  reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1., .50, .20) * ma * (.05 + .95 * max(dot(mn, ml), 0.)); reflectedLight.directSpecular += vec3(1., .62, .30) * ma * mf * (pow(mr, 9.) * .16 + pow(mr, 60.) * 1.3); }`;
const C = THREE.ShaderChunk;
C.lights_fragment_begin = C.lights_fragment_begin.replace(/getDirectionalLightInfo\( directionalLight, directLight \);/, '$&\n#ifdef USE_LIT\ndirectLight.color *= sunVis;\n#endif');
// streets after rain: dark and glossy, with puddles that mirror the sky and hold the light of the lamps. q: place, hard: how much of it is stone and not grass, flat_: the plain normal. Dry streets skip it
export const WET_GLSL = /* glsl */`uniform float wet;
void rain_(vec2 q, float hard, vec3 flat_, inout vec3 c, inout float ro, inout vec3 n, inout vec3 em) { float k = wet * hard, a = texture(noise3, vec3(q / 47., .15)).r * .52 + texture(noise3, vec3(q / 11.3, .55)).r * .33 + texture(noise3, vec3(q / 2.9, .8)).r * .15, pud = smoothstep(.49, .61, a) * k; c *= 1. - .48 * k - .12 * pud; ro = mix(ro, mix(.36, .05, pud), k); n = normalize(mix(n, flat_, max(pud * .97, k * .4))); em *= 1. + 1.1 * k * (.45 + pud); }
`;
export const quality = { soft: true };
// A mirror must not show what is below its surface. Its camera's near plane is laid onto the surface, so the graphics chip cuts it off by itself. (This used to be a discard in every material, which kept the chip from skipping hidden points early in every picture.)
export function cutBelow(cam, y) {   // cam: the mirrored camera, below y, matrices set. Only the depth row of the projection changes
  const M = cam.matrixWorld.elements, P = cam.projectionMatrix.elements, a = M[1], b = M[5], c = M[9], d = M[13] - y; if (d > -.01) return;
  const k = 2 / (a * (Math.sign(a) + P[8]) / P[0] + b * (Math.sign(b) + P[9]) / P[5] - c + d * (1 + P[10]) / P[14]); P[2] = a * k; P[6] = b * k; P[10] = c * k + 1; P[14] = d * k;
}
/* o.vpars, o.vert (after begin_vertex: change `transformed`), o.wvert (after project_vertex), o.pars, o.surf (after the normal map: diffuseColor, roughnessFactor, metalnessFactor, normal, totalEmissiveRadiance, occ), o.uniforms, o.jet, o.noshadow, o.unlit */
export function lit(mat, o = {}) {
  mat.fog = false; mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { sky: U.sky, sunDir: U.sunDir, sunCol: U.sunCol, sunMap: U.sunMap, sunMat: U.sunMat, sunTexel: U.sunTexel, time: U.time, haze: U.haze, air: U.air, jetMap: U.jetMap, jetMat: U.jetMat, flash: U.flash, flashCol: U.flashCol, noise3: U.noise3, reach: U.reach, ...(o.jet ? { motor: U.motor } : {}) }, o.uniforms || {});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float time;\n' + (o.vpars || ''));
    if (o.nvert) sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + o.nvert);
    if (o.vert) sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + o.vert);
    if (o.wvert) sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n' + o.wvert);
    let f = sh.fragmentShader;
    f = f.replace('#include <common>', `#include <common>\n#define USE_LIT\n${quality.soft ? '#define SOFT' : ''}\nuniform float time; uniform vec2 reach; uniform vec4 flash; uniform vec3 flashCol; uniform highp sampler3D noise3;\n${SKY_GLSL}${SHADOW}${o.jet ? JETSH + 'uniform vec4 motor[2];' : ''}\n${o.pars || ''}`);
    f = f.replace('#include <map_fragment>', `vec3 wp = cameraPosition - (vec4(vViewPosition, 0.) * viewMatrix).xyz; vec3 wv = normalize(wp - cameraPosition); float occ = 1., occS = 1., sunVis = 1.;\n${o.pre || ''}\n#include <map_fragment>`);
    f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n vec3 wn = normalize((vec4(nonPerturbedNormal, 0.) * viewMatrix).xyz);\n${o.surf || ''}\n${o.noshadow ? '' : 'sunVis *= sunShadow(wp, wn);'}\n${o.jet ? 'sunVis *= jetShadow(wp, wn);' : ''}`);
    // an explosion lights up what is around it
    f = f.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n if (flash.w > 0.) { vec3 fl = flash.xyz - wp; float fd = dot(fl, fl); vec3 fn = normalize((vec4(normal, 0.) * viewMatrix).xyz); reflectedLight.directDiffuse += diffuseColor.rgb * flashCol * (.25 + .75 * max(dot(fn, normalize(fl)), 0.)) * flash.w / (1. + fd / 900.); }${o.jet ? MOTOR : ''}\n vec3 rn = normalize((vec4(normal, 0.) * viewMatrix).xyz);${o.jet ? '' : ' reflectedLight.indirectDiffuse += diffuseColor.rgb * air[11] * exp(-max(wp.y - 6., 0.) * .045) * (1. - .8 * abs(rn.y)) * step(abs(wp.x), reach.x) * step(abs(wp.z), reach.y);'}\n reflectedLight.indirectDiffuse *= occ; reflectedLight.indirectSpecular *= occS * occ;`);
    f = f.replace('#include <opaque_fragment>', `${o.end || ''}\n { float rm = 1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.); rm *= rm; outgoingLight += air[10] * rm * rm * (.25 + .75 * sunVis) * (.12 + diffuseColor.rgb) * (.3 + .7 * max(dot(wv, sunDir), 0.))${o.jet ? '' : ' * (1. - .95 * abs(rn.y))'}; }\n outgoingLight = applyHaze(outgoingLight, cameraPosition, wp);\n#include <opaque_fragment>`);
    sh.fragmentShader = f; mat.userData.sh = sh;
  };
  mat.customProgramCacheKey = () => (o.key || o.surf || '') + (o.vert || '') + (o.wvert || '') + (o.pars || '') + (o.jet ? 'j' : '') + (o.noshadow ? 'n' : '') + quality.soft;
  return mat;
}
