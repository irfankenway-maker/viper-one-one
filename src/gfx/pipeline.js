// The order of drawing: sun shadows, scene in high range with 4x edge smoothing, clouds at low size, glow, film look.
import * as THREE from 'three'; import { U, SUN, SKY_GLSL } from './common.js'; import { fullTri } from './sky.js'; import { FXU } from '../fx/fx.js';
const VS = 'varying vec2 uv_; void main() { uv_ = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
const pass = (fs, uniforms, defines = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, defines, depthTest: false, depthWrite: false, toneMapped: false });
const KEEP = .92;   // how much of the last cloud picture stays
export const CLOUD = { lo: 1150, hi: 2050, min: .635, max: .86 };   // height in metres | how much of the sky they take: a higher min leaves more blue
const CLOUD_FS = SKY_GLSL + /* glsl */`
varying vec2 uv_; uniform sampler2D depth, hist; uniform highp sampler3D noise3; uniform mat4 inv, prev; uniform vec3 cam; uniform vec2 nf; uniform float time, frame, keep; uniform vec4 flash; uniform vec3 flashCol;
const float LO = ${CLOUD.lo.toFixed(1)}, HI = ${CLOUD.hi.toFixed(1)};
// few clouds and big ones: the wide pattern decides where one may stand, and most of the sky stays blue
float cover(vec2 q) { float a = textureLod(noise3, vec3(q.x / 21000., .31, q.y / 21000.), 0.).r, b = textureLod(noise3, vec3(q.x / 7300., .77, q.y / 7300.), 0.).r; return smoothstep(${CLOUD.min.toFixed(3)}, ${CLOUD.max.toFixed(3)}, a * .62 + b * .50); }
float soft = 0., foot = 20.;   // far clouds get softer edges than a small picture can hold | the width in metres that one sample stands for: finer grain than that is left out, or it boils from frame to frame
float grain_(vec3 q, float w) { return textureLod(noise3, q / w, log2(max(1., foot * 96. / w))).r; }
float dens(vec3 p, bool fine) {
  float h = (p.y - LO) / (HI - LO); if (h < 0. || h > 1.) return 0.; vec3 q = p + vec3(time * 6., 0., time * 2.5); float c = cover(q.xz); if (c < .02) return 0.;
  float top = .18 + .82 * c, prof = smoothstep(0., .10, h) * (1. - smoothstep(top * .45, top, h)); if (prof <= 0.) return 0.; float b = textureLod(noise3, q / vec3(2900., 2300., 2900.), 0.).r; float d = c * prof * 1.25 - (1. - b) * .95; if (d <= 0.) return 0.;
  if (fine) { float e = grain_(q + vec3(0., -time * 2.6, 0.), 640.) * .65 + grain_(q, 210.) * .35, cut = .34; if (soft < .3) { float k = 1. - soft / .3; float w = smoothstep(.28, .72, grain_(q + vec3(time * 2., 0., e * 165.), 330.)); e = mix(e, e * .35 + w * .65, k); cut = mix(.34, .62, k); } d -= (1. - e) * cut * (1. - d * .7); } return clamp(d * mix(2.6, 1.7, soft), 0., 1.);
}
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float hg(float c, float g) { float k = 1. + g * g - 2. * g * c; return (1. - g * g) / (k * sqrt(k)) * .0796; }
void main() {
  vec2 jit = (fract(vec2(.7548777, .5698403) * (frame + 1.)) - .5) / vec2(textureSize(hist, 0)); vec4 a = inv * vec4((uv_ + jit) * 2. - 1., 1., 1.); vec3 rd = normalize(a.xyz); float z = texture2D(depth, uv_).r; vec4 v = inv * vec4(uv_ * 2. - 1., z * 2. - 1., 1.); float far = z >= 1. ? 30000. : length(v.xyz / v.w); if (far < 60. || cam.y < LO - 40.) far = 30000.; /* from below the clouds everything solid is in front of them: no holes behind thin masts */ /* behind the jet the clouds go on: no pale rim around it */
  float t0 = 0., t1 = min(far, 30000.); 
  if (abs(rd.y) > 1e-5) { float p = (LO - cam.y) / rd.y, q = (HI - cam.y) / rd.y; t0 = max(0., min(p, q)); t1 = min(t1, max(p, q)); } else if (cam.y < LO || cam.y > HI) t1 = -1.;
  vec3 col = vec3(0.); float T = 1., tw = 0., ws = 0.;
  if (t1 > t0 && t0 < 26000.) {
    float cs = dot(rd, sunDir), ph = mix(hg(cs, .72) * 1.1, hg(cs, -.15), .55) + .035; vec3 up = skyAt(vec3(0., 1., 0.), 5.) * 1.05, dn = air[3]; vec3 sc = sunCol * vec3(1.05, .95, .9);
    float t = t0, j = fract(ign(gl_FragCoord.xy) + frame * .61803); t += j * max(55., t0 * .018); float miss = 0.;
    for (int i = 0; i < STEPS; i++) {
      if (t > t1 || T < .02) break; vec3 p = cam + rd * t; soft = smoothstep(2500., 13000., t); float dt = max(55., t * .018) * (miss > 3. ? 2. : 1.); foot = max(20., t * .009); float d = dens(p, t < 9500.);
      if (d > .003) { if (miss > 3.) { t -= dt * .5; miss = 0.; continue; } miss = 0.; float od = 0.; od += dens(p + sunDir * 70., false) * 90.; od += dens(p + sunDir * 210., false) * 190.; od += dens(p + sunDir * 520., false) * 420.;
        float s = d * .021, sh = exp(-od * .0100) * .85 + exp(-od * .0018) * air[8].y; float pw = 1. - exp(-d * 9.); float h = (p.y - LO) / (HI - LO); vec3 amb = mix(dn, up, .25 + .75 * h) * (.55 + .45 * h);
        vec3 L = sc * sh * ph * (.35 + .65 * pw) * 6.6 + amb * air[8].x + sc * exp(-od * .016) * (1. - d * .6) * pow(max(cs, 0.), 5.) * air[8].z; /* a bright rim where the sun stands behind the cloud */ if (flash.w > 0.) { vec3 q = flash.xyz - p; L += flashCol * flash.w * .12 / (1. + dot(q, q) / 90000.); } float e = exp(-s * dt); vec3 S = L * (1. - e); col += T * S; tw += t * T * (1. - e); ws += T * (1. - e); T *= e; }
      else miss += 1.; t += dt;
    }
    if (ws > 0.) { float ta = tw / ws; vec3 p = cam + rd * ta; float hz = hazeAmt(cam, p); hz = mix(hz, 1., smoothstep(12000., 26000., ta)); col = mix(col, hazeCol(rd) * (1. - T), hz); T = mix(T, 1., smoothstep(17000., 27000., ta)); col *= 1. - smoothstep(17000., 27000., ta); }
  }
  { float m = max(col.r, max(col.g, col.b)); col *= 3.6 * (1. - exp(-m / 3.6)) / max(m, 1e-4); m = max(col.r, max(col.g, col.b)); col /= 1. + m * .35; } /* no cloud is brighter than the small picture can hold, or its edge turns into blocks */ vec4 o = vec4(col, T); float ta = ws > 0. ? tw / ws : 6000.; vec4 mid_ = inv * vec4(uv_ * 2. - 1., 1., 1.); vec4 q = prev * vec4(cam + normalize(mid_.xyz) * ta, 1.); vec2 pu = q.xy / q.w * .5 + .5; /* the past is read through the middle of the pixel. Read along this frame's shifted ray, the whole sky hops with every shift */
  if (keep > 0. && q.w > 0. && pu.x > 0. && pu.y > 0. && pu.x < 1. && pu.y < 1.) { vec2 mo = (pu - uv_) * vec2(textureSize(hist, 0)); float kp = keep * mix(1., .93, smoothstep(.5, 3., length(mo))); /* in a fast turn a little less of the past, so that clouds stay crisp */ vec4 h = texture2D(hist, pu); float df = abs(h.a - T); /* only behind something solid a sudden change is real. In the open sky it is noise, and to believe it makes the edges boil */ o = mix(o, h, kp * (far < 30000. ? 1. - smoothstep(.55, .95, df) : 1.)); }
  gl_FragColor = o;
}`;
const DOWN = /* glsl */`varying vec2 uv_; uniform sampler2D map, fxT; uniform vec2 px; uniform float cut, fxk;
void main() { vec3 c = texture2D(map, uv_).rgb * 4.; c += texture2D(map, uv_ + px * vec2(1., 1.)).rgb + texture2D(map, uv_ + px * vec2(-1., 1.)).rgb + texture2D(map, uv_ + px * vec2(1., -1.)).rgb + texture2D(map, uv_ - px).rgb; c /= 8.; if (fxk > 0.) { vec4 e = texture2D(fxT, uv_); c = c * (1. - min(e.a, 1.)) + e.rgb; }   // fire glows too
  if (cut > 0.) { c = min(c, vec3(40.)); float l = max(c.r, max(c.g, c.b)); c *= smoothstep(cut * .6, cut * 2.2, l); } gl_FragColor = vec4(c, 1.); }`;
const UP = /* glsl */`varying vec2 uv_; uniform sampler2D map, add; uniform vec2 px; uniform float mixv;
void main() { vec3 c = texture2D(map, uv_ + px * vec2(-2., 0.)).rgb + texture2D(map, uv_ + px * vec2(2., 0.)).rgb + texture2D(map, uv_ + px * vec2(0., 2.)).rgb + texture2D(map, uv_ + px * vec2(0., -2.)).rgb; c += 2. * (texture2D(map, uv_ + px * vec2(-1., 1.)).rgb + texture2D(map, uv_ + px).rgb + texture2D(map, uv_ + px * vec2(1., -1.)).rgb + texture2D(map, uv_ - px).rgb); gl_FragColor = vec4(c / 12. * mixv + texture2D(add, uv_).rgb, 1.); }`;
const FINAL = /* glsl */`
varying vec2 uv_; uniform sampler2D scene, cloud, bloom, depth, fxT; uniform vec2 fpx; uniform float fxOn; uniform vec2 cpx, spx; uniform vec2 nf; uniform mat4 mbM; uniform vec3 mbJ; uniform vec3 rays; uniform vec2 mbT; uniform float mb, mbL; uniform float expo, dark, tunnel, red, grain, aspect, sharpen, rush, cloudOn; uniform vec4 shock[3]; uniform vec3 gShade, gLight; uniform float gDeep;
#ifdef NVG
uniform sampler2D nvA, nvH; uniform vec3 nvP, nvC; uniform float nvGain, nvW;   // how the eye behind the tube has settled | bright spots | where the circle is, its radius | phosphor | gain | tube warming up
float nh(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
#endif
float lin(float z) { return nf.x * nf.y / (nf.y - z * (nf.y - nf.x)); }
vec3 aces(vec3 v) { v = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777) * v; vec3 a = v * (v + .0245786) - .000090537, b = v * (.983729 * v + .4329510) + .238081; return clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * (a / b), 0., 1.); }
vec3 at(vec2 u) { return texture2D(scene, u).rgb; }
// 1 where the picture may smear: not on our own jet, and not on the cockpit
float free_(vec2 u, float d) { if (d < .0215) return 0.; float z = lin(d); return step(10.5, distance(vec3((u * 2. - 1.) * mbT, -1.) * z, mbJ)); }
// the cloud in front of something at distance z: nine small pixels under a smooth hill of weights, those at the same distance count most
vec4 cloudAt(vec2 u, float z) { vec2 g = u / cpx, b = floor(g), f = g - b - .5; vec4 s = vec4(0.); float w = 0.; for (int i = 0; i < 9; i++) { vec2 o = vec2(float(i % 3 - 1), float(i / 3 - 1)), q = (b + o + .5) * cpx, m = abs(f - o); m = mix(.75 - m * m, .5 * (1.5 - m) * (1.5 - m), step(.5, m)); float k = m.x * m.y; if (cloudOn < 1.5) { float dd = texture2D(depth, q).r, zz = lin(dd); if (zz < 60. || dd >= 1.) zz = 1e5; k = (k + .0005) / (.02 + min(1., abs(zz - z) / (z * .35 + 1.))); } s += texture2D(cloud, q) * k; w += k; } s /= w; s.rgb /= max(1. - max(s.r, max(s.g, s.b)) * .35, .08); return s; }
void main() {
  vec2 u = uv_; 
  for (int i = 0; i < 3; i++) { vec4 s = shock[i]; if (s.w > 0.) { vec2 d = (uv_ - s.xy) * vec2(aspect, 1.); float r = length(d), k = (r - s.z) / .007; u -= normalize(d + 1e-5) * exp(-k * k) * s.w * vec2(1. / aspect, 1.); } }
  vec3 c = at(u); float still = 1.;
  if (mb > 0.) { float d0 = texture2D(depth, uv_).r; if (free_(uv_, d0) > 0.) { vec4 q = mbM * vec4(uv_ * 2. - 1., d0 * 2. - 1., 1.); vec2 ve = (uv_ - (q.xy / q.w * .5 + .5)) * mb; float L = length(ve * vec2(aspect, 1.)); ve *= min(1., mbL / max(L, 1e-5)); still = 1. - smoothstep(.001, .004, L);
    if (L > .0008) { float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5, w = 1.; vec3 q3 = c; for (int i = 0; i < MB_N; i++) { vec2 p = clamp(u + ve * ((float(i) + .5 + j) / float(MB_N) - .5), .001, .999); float k = free_(p, texture2D(depth, p).r); q3 += min(at(p), vec3(24.)) * k; w += k; } c = q3 / w; } } }
  if (rush > 0. && mb <= 0.) { vec2 d = (u - .5) * rush * dot(u - .5, u - .5); vec3 q = c; for (int i = 1; i < 5; i++) q += at(u - d * float(i)); c = mix(c, q / 5., .85); }
  if (sharpen * still > .01) { vec3 n = at(u + vec2(0., spx.y)), s = at(u - vec2(0., spx.y)), e = at(u + vec2(spx.x, 0.)), w = at(u - vec2(spx.x, 0.)); vec3 lo = min(c, min(min(n, s), min(e, w))), hi = max(c, max(max(n, s), max(e, w))); c = clamp(c + (c * 4. - n - s - e - w) * sharpen * still * .25, lo, hi); }
  if (cloudOn > 0.) { // clouds are drawn small. Where land meets sky one pixel holds both: each part gets its own cloud, or a pale line stays
    float d0 = texture2D(depth, u).r, dn = texture2D(depth, u + vec2(0., spx.y)).r, ds = texture2D(depth, u - vec2(0., spx.y)).r, de = texture2D(depth, u + vec2(spx.x, 0.)).r, dw = texture2D(depth, u - vec2(spx.x, 0.)).r; float hi = max(d0, max(max(dn, ds), max(de, dw))), lo = min(d0, min(min(dn, ds), min(de, dw)));
    if (hi < 1. || lo >= 1. || lin(lo) < 60.) { if (d0 >= 1. || cloudOn < 1.5 && lin(d0) > 60.) { vec4 s = cloudAt(u, d0 >= 1. ? 1e5 : lin(d0)); float K = min(texture2D(scene, u).a, 1.); /* less than 1 behind the canopy glass, which lies in front of the clouds */ c = c * mix(1., s.a, K) + s.rgb * K; } }
    else { vec2 g = vec2(step(1., de) - step(1., dw), step(1., dn) - step(1., ds)); g = dot(g, g) > 0. ? normalize(g) * spx * 2. : vec2(0., spx.y * 2.); vec3 S = at(u + g), L = at(u - g), q = L - S; float k = clamp(dot(c - S, q) / max(dot(q, q), 1e-6), 0., 1.); if (dot(q, q) < 1e-5) k = step(d0, .999999); vec4 s = cloudAt(u + g, 1e5); c += (1. - k) * (S * (s.a - 1.) + s.rgb); if (cloudOn < 1.5) { s = cloudAt(u - g, lin(lo)); c += k * (L * (s.a - 1.) + s.rgb); } c = max(c, 0.); } }
  if (fxOn > 0. && texture2D(depth, u).r > .021) { float z = lin(texture2D(depth, u).r); vec2 g = u / fpx, b = floor(g), f = g - b - .5; vec4 s = vec4(0.); float w = 0.;
    // four soft reads hold all nine small pixels under the hill of weights. Nothing in them: nothing to do. All at one distance: they are the answer
    vec2 w0 = .5 * (.5 - f) * (.5 - f), w2 = .5 * (.5 + f) * (.5 + f), w1 = 1. - w0 - w2, h0 = w0 + w1 * .5, h1 = w2 + w1 * .5, p0 = (b - .5 + w1 * .5 / h0) * fpx, p1 = (b + .5 + w2 / h1) * fpx; vec4 e0 = texture2D(fxT, p0), e1 = texture2D(fxT, vec2(p1.x, p0.y)), e2 = texture2D(fxT, vec2(p0.x, p1.y)), e3 = texture2D(fxT, p1);
    if (e0.a + e1.a + e2.a + e3.a > 0.) { vec4 zc = vec4(texture2D(depth, (b - .5) * fpx).r, texture2D(depth, (b + vec2(1.5, -.5)) * fpx).r, texture2D(depth, (b + vec2(-.5, 1.5)) * fpx).r, texture2D(depth, (b + 1.5) * fpx).r); zc = abs(nf.x * nf.y / (nf.y - zc * (nf.y - nf.x)) - z) / (z * .25 + 1.); float zm = abs(lin(texture2D(depth, (b + .5) * fpx).r) - z) / (z * .25 + 1.);
      if (max(zm, max(max(zc.x, zc.y), max(zc.z, zc.w))) < .02) { e0.rgb /= 1. + max(e0.r, max(e0.g, e0.b)) * .5; e1.rgb /= 1. + max(e1.r, max(e1.g, e1.b)) * .5; e2.rgb /= 1. + max(e2.r, max(e2.g, e2.b)) * .5; e3.rgb /= 1. + max(e3.r, max(e3.g, e3.b)) * .5; s = (e0 * h0.x + e1 * h1.x) * h0.y + (e2 * h0.x + e3 * h1.x) * h1.y; w = 1.; }
      else for (int i = 0; i < 9; i++) { vec2 o = vec2(float(i % 3 - 1), float(i / 3 - 1)), q = (b + o + .5) * fpx; float zz = lin(texture2D(depth, q).r); vec2 m = abs(f - o); m = mix(.75 - m * m, .5 * (1.5 - m) * (1.5 - m), step(.5, m)); float k = (m.x * m.y + .0005) / (.03 + min(1., abs(zz - z) / (z * .25 + 1.))); vec4 e = texture2D(fxT, q); e.rgb /= 1. + max(e.r, max(e.g, e.b)) * .5; s += e * k; w += k; } /* very bright points are tamed first, so they stay round */ s /= w; s.rgb /= max(1. - max(s.r, max(s.g, s.b)) * .5, .03); c = c * (1. - s.a) + s.rgb; } }
  vec3 veil = texture2D(bloom, u).rgb;
  #ifdef NVG
  // what a pilot sees through image intensifiers: a 40 degree circle, one colour, fine sparkle, round halos. Round it and under it the eye sees past the tubes
  vec3 nvc = vec3(0.); vec2 nq = (uv_ - .5 - nvP.xy) * vec2(aspect, 1.) / nvP.z; float nr = length(nq), nvm = 1. - smoothstep(.945, 1., nr), nvd = mix(.10, 1., smoothstep(1., 1.17, nr));
  if (nr < 1.) { const vec3 SE = vec3(.95, .42, .07); /* red and near infrared count most, blue-green hardly */ vec3 q = c; float dz = texture2D(depth, u).r, near_ = dz < .0205 ? 1. : 0.; if (dz > .99999) q *= .62; /* the sky is not to outshine the ground */
    if (near_ < .5) q = q * .4 + (at(u + spx * vec2(1.2, .5)) + at(u + spx * vec2(-1.2, -.5))) * .3; /* the cockpit stays sharp, to be read */ /* the tubes are less sharp than the eye */ float x = dot(max(q, 0.), SE), h = 0., hot = smoothstep(.5, .95, (q.r - q.b) / (q.r + .02)) * smoothstep(.25, 1.6, q.r); x *= 1. + 1.8 * hot; /* flames and hot metal shine in the near infrared */ for (int i = 0; i < 4; i++) { float a = float(i) * 2.39996 , r = sqrt((float(i) + .5) / 4.) * min(nvP.z, .42) * .026; h += min(dot(texture2D(nvH, u + vec2(cos(a) / aspect, sin(a)) * r).rgb, SE), 2.5); }
    float eye = texture2D(nvA, vec2(.5)).r, G = nvGain / (1. + eye * 1.1 + eye * eye * 2.6); /* a blast closes the tube: first all white, then the fireball stands out of the lit ground */ x = x * G + h / 4. * G * .055 + dot(veil, SE) * G * .030; 
    vec2 np = floor(gl_FragCoord.xy / max(1., min(nvP.z, .42) / spx.y / 230.)); float n1 = nh(np + grain * 17.13), n2 = nh(np * 1.37 + 91. + grain * 5.7), y = .78 * (1. - exp(-x * 1.15)) + .22 * min(log(1. + x) / 3.6, 1.); /* a long shoulder, so a flame is still brighter than a lamp */ y = .012 + .988 * y; float few = 1. / sqrt(1. + x * 9.); /* few photons: the picture boils */
    y += (n1 + n2 - 1.) * (.045 + .17 * few) * sqrt(y + .015) + step(.9988 - .0016 * few, n1) * (.10 + .30 * n2) * few; y = clamp(y, 0., 1.) * nvW * (1. - .22 * nr * nr); y = pow(y, 1.45); nvc = nvC * mix(nvC.r > .6 ? vec3(.84, .94, 1.) : vec3(.55, 1., .62), vec3(1.), smoothstep(0., .5, y)) * y + (vec3(1.) - nvC) * pow(y, 4.) * .62; }
  #endif
  c += veil * .10;
  if (rays.z > 0.) { // light shafts: what glows around the sun is smeared away from it, so towers, clouds and our own jet cut dark lanes into the glow
    vec2 st = (rays.xy - uv_) / 11., p = uv_ + st * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); vec3 r = vec3(0.); float k = 1.; for (int i = 0; i < 10; i++) { r += min(texture2D(bloom, clamp(p, 0., 1.)).rgb, vec3(2.4)) * k; k *= .88; p += st; } c += r * rays.z * .021 * vec3(1., .74, .44); }
  c *= expo * (1. - .36 * rays.z);   // the eye closes a little when it looks into the sun 
  float vg = dot(uv_ - .5, uv_ - .5); c *= 1. - vg * .42;
  c = aces(c * 1.24); 
  // the colour finish: deeper contrast, pale colours lifted more than strong ones, blue shade and golden light
  c = mix(c, c * c * (3. - 2. * c), gDeep); float l = dot(c, vec3(.2126, .7152, .0722)), sat = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b)); c = max(mix(vec3(l), c, 1.10 + .45 * (1. - sat)), 0.); { float y = clamp((min(c.r, c.g) - c.b) / max(c.r, 1e-3), 0., 1.) * smoothstep(-.02, .05, c.r - c.g); c.g *= 1. - .15 * y; } /* dark yellow looks like mustard: it leans to orange */ c *= mix(vec3(1.), gShade, (1. - smoothstep(0., .45, l)) * .6); c *= mix(vec3(1.), gLight, smoothstep(.45, .95, l) * .7); /* each time of day has its own */
  #ifdef NVG
  c = mix(c * nvd, nvc, nvm);
  #endif
  float r = length((uv_ - .5) * vec2(1., .82)); c = mix(vec3(dot(c, vec3(.33))), c, 1. - tunnel * .7); c *= 1. - tunnel * smoothstep(.72 - tunnel * .62, .86 - tunnel * .30, r * 1.35); c = mix(c, vec3(.55, .02, .01) * l * 2., red * smoothstep(.2, .75, r)); c *= 1. - dark;
  c = pow(c, vec3(1. / 2.2)); float n = fract(sin(dot(gl_FragCoord.xy + grain, vec2(12.9898, 78.233))) * 43758.5453) - .5; c += n * (.018 + .006); gl_FragColor = vec4(c, 1.);
}`;
const RV = new THREE.Vector3();
// The goggles' automatic gain: one pixel that follows how much bright light falls in, quick to close and slow to open
const ADAPT = 'varying vec2 uv_; uniform sampler2D map, was; uniform float dt; uniform vec2 rad; void main() { float s = 0.; for (int i = 0; i < 24; i++) { float a = float(i) * 2.39996; s += min(dot(texture2D(map, .5 + vec2(cos(a), sin(a)) * rad * sqrt((float(i) + .5) / 24.)).rgb, vec3(.95, .42, .07)), 8.); } s /= 24.; float p = texture2D(was, vec2(.5)).r; if (!(p >= 0.)) p = s; gl_FragColor = vec4(mix(p, s, 1. - exp(-dt * (s > p ? 16. : 2.6)))); }';
export class Pipeline {
  constructor(renderer) {
    this.r = renderer; this.cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new THREE.Scene(); this.quad = new THREE.Mesh(fullTri); this.quad.frustumCulled = false; this.sc.add(this.quad); this.frame = 0; this.w = this.h = 0; this.cloudDiv = 4; this.samples = 4; this.levels = 5; this.clouds = true; this.shock = [0, 1, 2].map(() => new THREE.Vector4()); this.prevM = new THREE.Matrix4(); this.keep = 0; this.tmp = new THREE.Matrix4(); this.steps = 44; this.fxDiv = 2; this.fx = null;
    const u = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
    this.mCloud = pass(CLOUD_FS, { ...u({ depth: null, hist: null, inv: new THREE.Matrix4(), prev: new THREE.Matrix4(), cam: new THREE.Vector3(), nf: new THREE.Vector2(), frame: 0, keep: 0 }), sky: U.sky, sunDir: U.sunDir, sunCol: U.sunCol, haze: U.haze, air: U.air, noise3: U.noise3, time: U.time, flash: U.flash, flashCol: U.flashCol }, { STEPS: this.steps });
    this.mCopy = pass('varying vec2 uv_; uniform sampler2D map; void main() { gl_FragColor = texture2D(map, uv_); }', u({ map: null })); this.mDown = pass(DOWN, u({ map: null, px: new THREE.Vector2(), cut: 0, fxT: null, fxk: 0 })); this.mUp = pass(UP, u({ map: null, add: null, px: new THREE.Vector2(), mixv: 1 }));
    this.mFinal = pass(FINAL, u({ scene: null, cloud: null, bloom: null, depth: null, cpx: new THREE.Vector2(), spx: new THREE.Vector2(), nf: new THREE.Vector2(), expo: .62, dark: 0, tunnel: 0, red: 0, grain: 0, aspect: 1, sharpen: .35, rush: 0, cloudOn: 1, shock: this.shock, gShade: new THREE.Vector3(.86, .98, 1.17), gLight: new THREE.Vector3(1.05, 1, .93), gDeep: .34, fxT: null, fpx: new THREE.Vector2(), fxOn: 0, rays: new THREE.Vector3(), nvA: null, nvH: null, nvP: new THREE.Vector3(0, 0, .3), nvC: new THREE.Vector3(.22, 1, .30), nvGain: 1, nvW: 1, mb: 0, mbL: .04, mbM: new THREE.Matrix4(), mbJ: new THREE.Vector3(), mbT: new THREE.Vector2() }), { MB_N: 10 }); this.blur = 0; this.jetAt = null; this.dt = 1 / 60; this.mbP = new THREE.Matrix4(); this.mbC = new THREE.Vector3(1e9, 0, 0); this.mbF = new THREE.Vector3(); this.mbV = new THREE.Vector3();
    this.look = this.mFinal.uniforms; this.mGog = pass(FINAL, this.look, { MB_N: 6, NVG: 1 }); this.mAd = pass(ADAPT, u({ map: null, was: null, dt: 1 / 60, rad: new THREE.Vector2() })); this.shafts = 1; this.nv = 0; this.nvDt = 1 / 60;   // nv: 0 no goggles .. 1 in front of the eyes; the plain picture keeps its own shader and pays nothing
  }
  rt(w, h, o = {}) { return new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o }); }
  size(w, h) {
    w |= 0; h |= 0; const key = [w, h, this.cloudDiv, this.samples, this.steps, this.fxDiv].join(); if (key === this.key) return; this.key = key; this.w = w; this.h = h; const was = this.keep > 0 && this.cl ? this.cl[this.frame & 1] : null; if (was) this.cl[this.frame & 1] = null; /* the clouds of the last frame, taken over below */ this.drop();
    this.main = this.rt(w, h, { depthBuffer: true, samples: this.samples }); this.main.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); this.main.depthTexture.minFilter = this.main.depthTexture.magFilter = THREE.NearestFilter;
    const c = this.cloudDiv; this.cw = Math.ceil(w / c); this.ch = Math.ceil(h / c); this.cl = [this.rt(this.cw, this.ch), this.rt(this.cw, this.ch)]; if (was) { this.mCopy.uniforms.map.value = was.texture; const o = this.r.getRenderTarget(); this.full(this.mCopy, this.cl[this.frame & 1]); this.r.setRenderTarget(o); was.dispose(); } else this.keep = 0; this.mCloud.defines.STEPS = this.steps; this.mCloud.needsUpdate = true;
    this.ft = this.rt(Math.ceil(w / this.fxDiv), Math.ceil(h / this.fxDiv)); this.bl = []; this.bu = []; let bw = w >> 1, bh = h >> 1; for (let i = 0; i < this.levels; i++) { this.bl.push(this.rt(bw, bh)); this.bu.push(this.rt(bw, bh)); bw >>= 1; bh >>= 1; }
  }
  drop() { for (const t of [this.main, this.ft, ...(this.cl || []), ...(this.bl || []), ...(this.bu || [])]) t?.dispose(); this.main?.depthTexture?.dispose(); }
  full(mat, target) { this.quad.material = mat; this.r.setRenderTarget(target); this.r.render(this.sc, this.cam2); }
  // where every point of the picture was one frame ago. A camera that jumped has no past
  smear(cam) {
    const f = this.look, V = cam.matrixWorldInverse, P = this.tmp.multiplyMatrices(cam.projectionMatrix, V), d = cam.position.distanceTo(this.mbC), F = this.mbV.set(0, 0, -1).applyQuaternion(cam.quaternion), cut = d > 45 || F.dot(this.mbF) < .93; f.mb.value = this.blur > 0 && !cut ? this.blur * Math.min(2, Math.max(.2, 1 / 60 / Math.max(this.dt, 1e-3))) : 0;
    f.mbL.value = .018 + .0035 * this.blur; f.mbM.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse).premultiply(this.mbP); this.mbP.copy(P); this.mbC.copy(cam.position); this.mbF.copy(F); const t = Math.tan(cam.fov * Math.PI / 360); f.mbT.value.set(t * cam.aspect, t); if (this.jetAt) f.mbJ.value.copy(this.jetAt).applyMatrix4(V); else f.mbJ.value.set(0, 0, 1e6); }
  render(scene, cam, over) {
    const r = this.r, m = this.main; this.frame++; r.setRenderTarget(m); r.clear(true, true, false); r.render(scene, cam);
    const f = this.look; f.cloudOn.value = this.clouds ? (cam.position.y < CLOUD.lo - 40 ? 2 : 1) : 0;
    if (this.clouds) {
      const u = this.mCloud.uniforms, a = this.cl[this.frame & 1], b = this.cl[1 - (this.frame & 1)]; u.depth.value = m.depthTexture; u.hist.value = b.texture; u.cam.value.copy(cam.position); u.nf.value.set(cam.near, cam.far); u.frame.value = this.frame % 64; u.keep.value = this.keep; this.keep = KEEP;
      u.inv.value.copy(cam.matrixWorld).setPosition(0, 0, 0).multiply(cam.projectionMatrixInverse); u.prev.value.copy(this.prevM); this.prevM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this.full(this.mCloud, a); f.cloud.value = a.texture;
    }
    f.fxOn.value = 0; if (this.fx?.busy) { FXU.depthT.value = m.depthTexture; FXU.nfz.value.set(cam.near, cam.far); FXU.fpx.value.set(1 / this.ft.width, 1 / this.ft.height); r.setRenderTarget(this.ft); r.setClearColor(0, 0); r.clear(true, false, false); r.render(this.fx.scene, cam); f.fxT.value = this.ft.texture; f.fpx.value.copy(FXU.fpx.value); f.fxOn.value = 1; this.fx.shocks(cam, this.shock); } else for (const s of this.shock) s.w = 0;
    if (over) { r.setRenderTarget(m); const ac = r.autoClear, gl = r.getContext(); r.autoClear = false; gl.depthRange(0, .02); r.render(over.scene, over.cam); gl.depthRange(0, 1); r.autoClear = ac; }   // the cockpit, drawn on top with its own near distance
    let src = m; for (let i = 0; i < this.levels; i++) { const d = this.mDown.uniforms; d.map.value = src.texture; d.px.value.set(1 / src.width, 1 / src.height); d.cut.value = i ? 0 : 1.5; d.fxk.value = i ? 0 : f.fxOn.value; d.fxT.value = this.ft.texture; this.full(this.mDown, this.bl[i]); src = this.bl[i]; }
    for (let i = this.levels - 2; i >= 0; i--) { const d = this.mUp.uniforms; d.map.value = src.texture; d.add.value = this.bl[i].texture; d.px.value.set(1 / src.width, 1 / src.height); d.mixv.value = .82; this.full(this.mUp, this.bu[i]); src = this.bu[i]; }
    this.smear(cam); f.scene.value = m.texture; f.bloom.value = src.texture; f.depth.value = m.depthTexture; f.cpx.value.set(1 / (this.cw || 1), 1 / (this.ch || 1)); f.spx.value.set(1 / this.w, 1 / this.h); f.nf.value.set(cam.near, cam.far); f.grain.value = this.frame % 97; f.aspect.value = this.w / this.h; { const q = RV.copy(U.sunDir.value).transformDirection(cam.matrixWorldInverse), z = -q.z; if (z > .15) { RV.applyMatrix4(cam.projectionMatrix); const x = RV.x * .5 + .5, y = RV.y * .5 + .5, off = Math.hypot(Math.max(0, Math.abs(x - .5) - .5), Math.max(0, Math.abs(y - .5) - .5)); f.rays.value.set(x, y, Math.max(0, 1 - off / .5) * Math.min(1, (z - .15) * 4) * this.shafts); } else f.rays.value.z = 0; } const gog = this.nv > .001; if (gog) this.goggles(cam, f); this.full(gog ? this.mGog : this.mFinal, null);
  }
  // nv runs from 0 to 1 in half a second: the tubes swing down from the helmet, then light up
  goggles(cam, f) {
    this.ad ||= [0, 1].map(() => { const t = this.rt(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.r.setRenderTarget(t); this.r.setClearColor(0, 1); this.r.clear(); return t; }); const R = .56 * Math.hypot(this.w / this.h, 1) /* the tubes fill the whole screen, corners too */, k = this.nv, down = 1 - Math.pow(1 - Math.min(1, k / .62), 3), q = this.mAd.uniforms, a = this.ad[this.frame & 1], b = this.ad[1 - (this.frame & 1)];
    q.map.value = this.bl[this.levels - 2].texture; q.was.value = b.texture; q.dt.value = this.nvDt; q.rad.value.set(R / (this.w / this.h), R); this.full(this.mAd, a); f.nvA.value = a.texture; f.nvH.value = this.bl[1].texture; f.nvP.value.set(0, (1 - down) * (.5 + R * 1.3), R); f.nvW.value = Math.min(1, Math.max(0, (k - .55) / .45)) ** 1.6; }
}
// One big shadow picture of the whole city, drawn once, plus a small sharp one that follows the jet.
const DEPTH = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
export class SunShadow {
  constructor(size, map, mat) { this.rt = new THREE.WebGLRenderTarget(size, size, { depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); const d = this.rt.depthTexture = new THREE.DepthTexture(size, size, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; map.value = d; this.mat = mat; this.size = size; this.cam = new THREE.OrthographicCamera(); this.cam.up.set(0, 1, 0); }
  // fits the picture to a box of the world as the sun sees it
  aim(box, back = 9000) { const c = this.cam, m = new THREE.Matrix4().lookAt(SUN, new THREE.Vector3(), c.up), im = m.clone().invert(), v = new THREE.Vector3(), b = new THREE.Box3(); for (let i = 0; i < 8; i++) b.expandByPoint(v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(im)); c.quaternion.setFromRotationMatrix(m); c.position.set((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, b.max.z + 10).applyMatrix4(m); const w = (b.max.x - b.min.x) / 2, h = (b.max.y - b.min.y) / 2; c.left = -w; c.right = w; c.top = h; c.bottom = -h; c.near = 0; c.far = b.max.z - b.min.z + 20; c.updateProjectionMatrix(); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert(); this.mat.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); return Math.max(w, h) * 2 / this.size; }
  draw(r, scene, override = DEPTH) { const o = scene.overrideMaterial; scene.overrideMaterial = override; r.setRenderTarget(this.rt); r.clear(true, true, false); r.render(scene, this.cam); scene.overrideMaterial = o; r.setRenderTarget(null); }
}
