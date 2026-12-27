// What every material shares: one sun, one sky, one haze, one big shadow map. lit() teaches a three.js material about them.
import * as THREE from 'three';
const el = 9.98 * Math.PI / 180, az = -103 * Math.PI / 180;
export const SUN = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az));
export const U = {
  sky: { value: null }, noise3: { value: null }, sunDir: { value: SUN }, sunCol: { value: new THREE.Color(1, .60, .30).multiplyScalar(7.2) },
  sunMap: { value: null }, sunMat: { value: new THREE.Matrix4() }, sunTexel: { value: 1 }, time: { value: 0 }, haze: { value: new THREE.Vector4(1 / 11500, 1 / 850, 1, 0) },   // density at sea level, 1 / scale height, strength, spare
  jetMap: { value: null }, jetMat: { value: new THREE.Matrix4() }, flash: { value: new THREE.Vector4(0, 0, 0, 0) }, flashCol: { value: new THREE.Color(0, 0, 0) }, clip: { value: -1e4 },
};
export const SKY_GLSL = /* glsl */`
uniform sampler2D sky; uniform vec3 sunDir; uniform vec3 sunCol; uniform vec4 haze;
const float SKY_AZ = ${Math.atan2(SUN.z, SUN.x).toFixed(6)};
vec3 skyDecode(vec3 v) { return (exp2(v * ${Math.log2(1 + 6 * 40).toFixed(6)}) - 1.) / 6.; }
vec2 skyUv(vec3 d) { return vec2(fract(.5 + (atan(d.z, d.x) - SKY_AZ) * .15915494), (.5 - asin(clamp(d.y, -1., 1.)) * .31830989) / .56); }
vec3 skyAt(vec3 d, float lod) { return skyDecode(textureLod(sky, skyUv(d), lod).rgb); }
vec3 hazeCol(vec3 d) { vec3 q = normalize(vec3(d.x, max(d.y, 0.) * .5 + .035, d.z)); return min(skyAt(q, 5.5) * .78, vec3(1.15, .88, .60)); }
// how much of the light is lost on the way, for air that thins out with height
float hazeAmt(vec3 a, vec3 b) { float L = distance(a, b), k = haze.y, dy = (b.y - a.y) * k, e = exp(-max(a.y, 0.) * k); float m = abs(dy) < 1e-3 ? e : e * (1. - exp(-clamp(dy, -12., 12.))) / dy; return 1. - exp(-L * haze.x * m * haze.z); }
vec3 applyHaze(vec3 c, vec3 cam, vec3 p) { return mix(c, hazeCol(normalize(p - cam)), hazeAmt(cam, p)); }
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
const C = THREE.ShaderChunk;
C.lights_fragment_begin = C.lights_fragment_begin.replace(/getDirectionalLightInfo\( directionalLight, directLight \);/, '$&\n#ifdef USE_LIT\ndirectLight.color *= sunVis;\n#endif');
export const quality = { soft: true };
/* o.vpars, o.vert (after begin_vertex: change `transformed`), o.wvert (after project_vertex), o.pars, o.surf (after the normal map: diffuseColor, roughnessFactor, metalnessFactor, normal, totalEmissiveRadiance, occ), o.uniforms, o.jet, o.noshadow, o.unlit */
export function lit(mat, o = {}) {
  mat.fog = false; mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { sky: U.sky, sunDir: U.sunDir, sunCol: U.sunCol, sunMap: U.sunMap, sunMat: U.sunMat, sunTexel: U.sunTexel, time: U.time, haze: U.haze, jetMap: U.jetMap, jetMat: U.jetMat, flash: U.flash, flashCol: U.flashCol, noise3: U.noise3, clipY: U.clip }, o.uniforms || {});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float time;\n' + (o.vpars || ''));
    if (o.nvert) sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + o.nvert);
    if (o.vert) sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + o.vert);
    if (o.wvert) sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n' + o.wvert);
    let f = sh.fragmentShader;
    f = f.replace('#include <common>', `#include <common>\n#define USE_LIT\n${quality.soft ? '#define SOFT' : ''}\nuniform float time, clipY; uniform vec4 flash; uniform vec3 flashCol; uniform highp sampler3D noise3;\n${SKY_GLSL}${SHADOW}${o.jet ? JETSH : ''}\n${o.pars || ''}`);
    f = f.replace('#include <map_fragment>', `vec3 wp = cameraPosition - (vec4(vViewPosition, 0.) * viewMatrix).xyz; if (wp.y < clipY) discard; vec3 wv = normalize(wp - cameraPosition); float occ = 1., occS = 1., sunVis = 1.;\n${o.pre || ''}\n#include <map_fragment>`);
    f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n vec3 wn = normalize((vec4(nonPerturbedNormal, 0.) * viewMatrix).xyz);\n${o.surf || ''}\n${o.noshadow ? '' : 'sunVis *= sunShadow(wp, wn);'}\n${o.jet ? 'sunVis *= jetShadow(wp, wn);' : ''}`);
    // an explosion lights up what is around it
    f = f.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n if (flash.w > 0.) { vec3 fl = flash.xyz - wp; float fd = dot(fl, fl); vec3 fn = normalize((vec4(normal, 0.) * viewMatrix).xyz); reflectedLight.directDiffuse += diffuseColor.rgb * flashCol * (.25 + .75 * max(dot(fn, normalize(fl)), 0.)) * flash.w / (1. + fd / 900.); }\n reflectedLight.indirectDiffuse *= occ; reflectedLight.indirectSpecular *= occS * occ;`);
    f = f.replace('#include <opaque_fragment>', `${o.end || ''}\n outgoingLight = applyHaze(outgoingLight, cameraPosition, wp);\n#include <opaque_fragment>`);
    sh.fragmentShader = f; mat.userData.sh = sh;
  };
  mat.customProgramCacheKey = () => (o.key || o.surf || '') + (o.vert || '') + (o.wvert || '') + (o.pars || '') + (o.jet ? 'j' : '') + (o.noshadow ? 'n' : '') + quality.soft;
  return mat;
}
