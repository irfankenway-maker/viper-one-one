// Raises the buildings of the plan: walls, set-backs, roofs with plant on them, all in a few big meshes. The windows and the rooms behind them are worked out in the shader.
import * as THREE from 'three'; import { lit, U, SKY_GLSL } from '../gfx/common.js'; import { BUILD, QUAY, rand } from './layout.js'; import { Kit } from './kit.js'; import { makeHouses } from './houses.js'; import { WAR } from './war.js';
// Parts that are much thinner than a point on the screen are left out: a piece of the city far away is drawn from the front of its list of triangles, which is sorted by how thin the parts are (metres).
const THIN = [0, .2, .35, .5, .7, 1, 1.4, 2, 2.8, 4], FINE = .5, at_ = new THREE.Vector3();
function thinOut(m, lod) {
  const g = m.geometry; m.userData.lod = lod;
  m.onBeforeRender = (r, s, cam) => { let k = 0; if (cam.isPerspectiveCamera) { const d = g.boundingBox.distanceToPoint(at_.setFromMatrixPosition(cam.matrixWorld)), h = r.getRenderTarget()?.height || 800, w = d * 2 / (cam.projectionMatrix.elements[5] * h) * (r.getRenderTarget()?.samples ? FINE / 2 : FINE); while (k < THIN.length - 1 && THIN[k + 1] <= w) k++; } g.drawRange.count = lod[k]; };
}
export class Bag {                                                                                          // grows typed arrays, becomes one mesh
  constructor(n = 4096) { this.n = 0; this.k = 0; this.cap = n; this.p = new Float32Array(n * 3); this.u = new Float32Array(n * 2); this.m = new Int8Array(n * 4); this.b = new Uint8Array(n * 4); this.c = new Uint8Array(n * 4); this.i = []; this.z = []; this.part = 0; }
  grow() { const n = this.cap * 2, g = (a, s) => { const b = new a.constructor(n * s); b.set(a); return b; }; this.p = g(this.p, 3); this.u = g(this.u, 2); this.m = g(this.m, 4); this.b = g(this.b, 4); this.c = g(this.c, 4); this.cap = n; }
  v(x, y, z, u, v, nx, ny, nz, b, c, kind) { if (this.n >= this.cap) this.grow(); const n = this.n++, i = n * 3, j = n * 2, k = n * 4; this.p[i] = x; this.p[i + 1] = y; this.p[i + 2] = z; this.u[j] = u; this.u[j + 1] = v; this.m[k] = nx * 127; this.m[k + 1] = ny * 127; this.m[k + 2] = nz * 127; for (let q = 0; q < 4; q++) this.b[k + q] = b[q]; this.c[k] = c[0]; this.c[k + 1] = c[1]; this.c[k + 2] = c[2]; this.c[k + 3] = kind; return n; }
  // four corners, counter-clockwise from outside
  q(a, b, c, d, n, ua, ub, uc, ud, s, col, kind) { const V = (p, t) => this.v(p[0], p[1], p[2], t[0], t[1], n[0], n[1], n[2], s, col, kind), i = V(a, ua), j = V(b, ub), k = V(c, uc), l = V(d, ud); this.i.push(i, j, k, i, k, l); const L = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), w = this.part || Math.min(Math.max(L(a, b), L(d, c)), Math.max(L(a, d), L(b, c))); this.z.push(w, w); }
  box(x0, y0, z0, x1, y1, z1, s, col, kind = 2, bottom = false) {
    const w = x1 - x0, h = y1 - y0, d = z1 - z0; this.q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], [0, 0], [w, 0], [w, h], [0, h], s, col, kind); this.q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], [0, 0], [w, 0], [w, h], [0, h], s, col, kind);
    this.q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], [0, 0], [d, 0], [d, h], [0, h], s, col, kind); this.q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], [0, 0], [d, 0], [d, h], [0, h], s, col, kind);
    this.q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], [x0, z1], [x1, z1], [x1, z0], [x0, z0], s, col, kind === 0 ? 1 : kind); if (bottom) this.q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], [0, 0], [w, 0], [w, d], [0, d], s, col, kind === 0 ? 1 : kind);
  }
  mesh(mat, thin = false) { if (!this.n) return null; const lod = thin && this.z.length * 3 === this.i.length ? this.sort() : null, g = new THREE.BufferGeometry(), n = this.n; g.setAttribute('position', new THREE.BufferAttribute(this.p.slice(0, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.m.slice(0, n * 4), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(this.u.slice(0, n * 2), 2)); g.setAttribute('aB', new THREE.BufferAttribute(this.b.slice(0, n * 4), 4, true)); g.setAttribute('aC', new THREE.BufferAttribute(this.c.slice(0, n * 4), 4, true)); g.setIndex(n > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); const m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; if (lod) thinOut(m, lod); return m; }
  // the triangles of the biggest parts first. Gives how many there are from each of THIN upwards
  sort() { const n = this.z.length, B = THIN.map(() => []), I = []; for (let t = 0; t < n; t++) { let k = 0; while (k < THIN.length - 1 && this.z[t] >= THIN[k + 1]) k++; B[k].push(t); } const lod = []; for (let k = THIN.length; k--;) { for (const t of B[k]) I.push(this.i[t * 3], this.i[t * 3 + 1], this.i[t * 3 + 2]); lod[k] = I.length; } this.i = I; return lod; }
}
//             bay, floor, half window w, h (share)       recess, mirror, lit rooms, wall texture
export const STYLES = [[1.6, 3.9, .47, .40, .05, .34, .30, 1], [1.5, 3.8, .46, .44, .04, .42, .22, 1], [3.2, 3.6, .5, .29, .22, .16, .34, 2], [3.4, 3.1, .27, .30, .24, .10, .30, 3], [5.2, 3.0, .43, .40, 1.15, .10, .36, 3], [3.0, 3.3, .26, .31, .20, .10, .30, 4], [2.4, 3.8, .33, .47, .42, .28, .26, 2], [6.0, 5.0, .0, .0, .0, .05, .0, 1],
  [2.6, 3.0, .20, .29, .18, .08, .34, 3], [2.9, 3.2, .20, .35, .24, .10, .34, 3], [1.8, 3.9, .34, .46, .40, .36, .24, 2], [4.2, 3.7, .40, .36, .50, .26, .30, 1]];   // old houses, apartment rows, fins, deep grid
const f3 = (v) => v.toFixed(3);
export const FACADE = {
  key: 'facade', vpars: 'attribute vec4 aB, aC; varying vec4 vB, vC; varying vec2 vU; varying vec3 vN;', vert: 'vB = aB; vC = aC; vU = uv; vN = normal;',
  pars: /* glsl */`${WAR.pars} varying vec4 vB, vC; varying vec2 vU; varying vec3 vN; uniform sampler2DArray tilesC, tilesN; uniform float night;
const vec4 SA[${STYLES.length}] = vec4[${STYLES.length}](${STYLES.map((s) => `vec4(${s.slice(0, 4).map(f3).join()})`).join()}); const vec4 SB[${STYLES.length}] = vec4[${STYLES.length}](${STYLES.map((s) => `vec4(${s.slice(4).map(f3).join()})`).join()});
float h1(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); } float h2(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
vec3 roomCol(vec2 cell, float sd, out float on, float lp) { float a = h2(vec3(cell, sd * 91.)), b = h2(vec3(cell.yx, sd * 37. + 4.)); on = step(a, lp); return mix(vec3(1.0, .62, .30), vec3(.86, .92, 1.0), step(.62, b)) * (.5 + b); }`,
  surf: /* glsl */`
  float kind = floor(vC.a * 255. + .5); int st = int(vB.x * 255. + .5); float seed = vB.y; vec3 tint = vC.rgb * vC.rgb; vec2 dU = dFdx(vU), dV = dFdy(vU), fw = abs(dU) + abs(dV); float dist = length(vViewPosition); float up = wp.y - ${QUAY.toFixed(1)}; float glassy = 0.;
  if (kind < .5) {
    vec4 A = SA[st], B = SB[st]; vec2 q = vU / A.xy, cell = floor(q), f = fract(q) - .5; vec2 aa = fw / A.xy; float blur = max(aa.x, aa.y), det = 1. - smoothstep(.40, 1., blur); vec2 det2 = 1. - smoothstep(vec2(.6), vec2(1.5), aa); bool ground = vU.y < A.y * 1.15 && vB.z > .5, far = blur >= 1.;
    vec2 hw = A.zw; if (ground) { hw = vec2(.44, .40); } 
    vec3 T = normalize(cross(vec3(0., 1., 0.), vN)); vec3 rd = vec3(dot(wv, T), wv.y, max(-dot(wv, vN), .06)); vec2 sl = rd.xy / rd.z; 
    vec2 e = abs(f) - hw; vec2 cov = 1. - smoothstep(-aa * .5, aa * .5 + 1e-4, e); cov = mix(min(vec2(1.), 2. * hw), cov, det2); float win = cov.x * cov.y; /* rows of floors stay when the single windows are gone */
    vec4 tw = texture(tilesC, vec3(vU / 4.2, B.w)); vec3 wall = tint * (.55 + .9 * dot(tw.rgb, vec3(.4)));
    // rain and soot run down from every sill, more at the bottom
    float st1 = texture(tilesC, vec3(vU.x / 7.3, vU.y / 61., 2.)).r; wall *= .80 + .34 * st1; 
    if (far) { // every window is smaller than a point: the same sums, without what is too small to be seen (frames, rooms, crooked panes, relief)
      float glass = win, sd2 = B.x > .1 ? .55 : 1.; diffuseColor.rgb = wall; roughnessFactor = .62 + .3 * textureLod(tilesN, vec3(vU / 4.2, B.w), 9.).b; metalnessFactor = 0.;
      if (st < 2) { diffuseColor.rgb = tint * .5; glass *= 1. - .62 * mix(.22, smoothstep(.36 - aa.y * .5, .42 + aa.y * .5, abs(f.y)), det2.y); }
      float ff = step(1.5, cell.y), ph = (cell.y + f.y + .5) / 13. + seed * 7., pa = aa.y / 13., plant = (1. - smoothstep(.055 - pa, .055 + pa + .004, abs(fract(ph) - .5))) * (1. - smoothstep(.15, .5, pa)), bx = (cell.x + f.x + .5) / 5., ba = aa.x / 5., pier = (1. - smoothstep(.06 - ba * .5, .06 + ba * .5 + .004, abs(fract(bx) - .5))) * (1. - smoothstep(.2, .7, ba)); glass *= 1. - ff * max(plant * .7, pier * .5); diffuseColor.rgb *= 1. - ff * plant * .35;
      if (glass > .01) {
        vec3 room; if (night > .95) { // after dark single windows must still glitter from miles away: they join into groups, each lit or not
          vec2 gs = exp2(max(floor(log2(max(aa * 1.7, 1e-3))) + 1., 0.)), g0 = floor(q / gs), g1 = floor(q / gs / 2.); float mx_ = fract(max(log2(max(aa.x, aa.y) * 1.7), 0.)), lp_ = B.z * 1.15 * (.45 + 1.1 * h1(vec2(seed * 77., floor(q.y / 9.)))); float o0, o1; vec3 k0 = roomCol(g0, seed, o0, lp_), k1 = roomCol(g1, seed, o1, lp_); room = mix(k0 * o0, k1 * o1, mx_) * .80 + .02 * air[5]; }
        else room = vec3(.9, .66, .42) * B.z * night * .5;
        room *= ground ? 1.785 : 1.05; vec3 gt = st == 1 ? vec3(1.0, .80, .58) : st == 0 ? vec3(.80, .93, 1.0) : vec3(.9, .96, 1.), r = reflect(wv, vN); float c0 = max(-dot(wv, vN), 0.), F = B.y + (1. - B.y) * pow(1. - c0, 5.); r.y += .004;
        float sk = .06 + .10 * (1. - smoothstep(60., 260., up)), cityR = 1. - smoothstep(sk - .012, sk + .172, r.y); vec3 hz = hazeCol(r), rs = mix(r.y > 0. ? skyAt(r, 4.5) : hz * .5, hz * vec3(.34, .33, .36) + night * vec3(.04, .028, .016), cityR * .92);
        float sg = pow(max(dot(r, sunDir), 0.), 2400.) * 420. * sd2 * (1. - cityR); totalEmissiveRadiance += (room * (1. - F) * mix(vec3(1.), gt, .6) + rs * F * gt) * glass; glassy = sg * glass * F * 6.; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012), glass); roughnessFactor = mix(roughnessFactor, .5, glass); occS *= 1. - glass; }
      if (B.x > .1) sunVis *= mix(1., .55, win);
    } else {
    vec4 tn = textureGrad(tilesN, vec3(vU / 4.2, B.w), dU / 4.2, dV / 4.2);
    float rec = B.x; vec2 p2 = f * A.xy + sl * rec; vec2 lim = hw * A.xy; vec2 o = abs(p2) - lim; float inside = det * step(max(o.x, o.y), 0.); float glass = win * mix(1., inside, step(.02, rec) * det); float reveal = win - glass; 
    float sd2 = 1.; if (rec > .1) { vec3 sL = vec3(dot(sunDir, T), sunDir.y, dot(sunDir, vN)); if (sL.z > .02) { vec2 s2 = p2 + sL.xy / sL.z * rec; vec2 os = abs(s2) - lim; sd2 = 1. - step(0., max(os.x, os.y)); } else sd2 = 0.; sd2 = mix(.55, sd2, det); }
    diffuseColor.rgb = mix(wall, wall * .62, reveal); roughnessFactor = mix(.62 + .3 * tn.b, .5, reveal); occ *= 1. - .35 * reveal; metalnessFactor = 0.;
    // close by: window frames with a cross bar, a stone sill, the joints of the wall panels, lintels
    if (rec > .1 && st != 4 && !ground && dist < 700.) { vec2 m = abs(f * A.xy), ew = m - lim, px = fw * .6 + .004; float nd = det * (1. - smoothstep(350., 700., dist)); float inn_ = win;
      float fr = max(smoothstep(-.085 - px.x, -.085 + px.x, ew.x), smoothstep(-.085 - px.y, -.085 + px.y, ew.y)); fr = max(fr, 1. - smoothstep(.032, .032 + px.x * 2., m.x)); fr = max(fr, 1. - smoothstep(.026, .026 + px.y * 2., abs(f.y * A.y - lim.y * .42))); fr *= inn_ * nd; vec3 fc = mix(vec3(.62, .60, .56), vec3(.10, .11, .12), step(.5, fract(seed * 13.7)));
      float yb = -f.y * A.y - lim.y, inx = 1. - smoothstep(lim.x + .14, lim.x + .14 + px.x * 2., m.x); float sill = smoothstep(-px.y, px.y, yb) * (1. - smoothstep(.13 - px.y, .13 + px.y, yb)) * inx, shd = smoothstep(.13, .15, yb) * (1. - smoothstep(.15, .62, yb)) * inx; float yt = f.y * A.y - lim.y, lin_ = smoothstep(-px.y, px.y, yt) * (1. - smoothstep(.24 - px.y, .24 + px.y, yt)) * inx;
      vec2 jd = (.5 - abs(f)) * A.xy; float jt = max(1. - smoothstep(.012, .012 + px.x * 2., jd.x), 1. - smoothstep(.018, .018 + px.y * 2., jd.y)) * (1. - win); float ph = h1(cell + seed * 5.);
      diffuseColor.rgb *= mix(1., (.88 + .24 * ph) * (1. - .55 * jt) * (1. - .42 * shd) * (1. + .30 * sill) * (1. - .16 * lin_), nd); diffuseColor.rgb = mix(diffuseColor.rgb, fc, fr); glass *= 1. - fr; }
    // joints between the panels of glass, floor edges between the storeys
    if (st < 2) { float sp = smoothstep(.33, .36, abs(f.y)) * det + .30 * (1. - det); diffuseColor.rgb = tint * .5; glass = mix(win, glass, det); float fl_ = mix(.22, smoothstep(.36 - aa.y * .5, .42 + aa.y * .5, abs(f.y)), det2.y); glass *= 1. - .62 * fl_ * smoothstep(.12, .5, blur); }
    // what the eye reads from far away: plant floors, and piers that gather the windows into bays
    { float ff = smoothstep(.12, .6, blur) * step(1.5, cell.y); float ph = (cell.y + f.y + .5) / 13. + seed * 7., pa = aa.y / 13.; float plant = (1. - smoothstep(.055 - pa, .055 + pa + .004, abs(fract(ph) - .5))) * (1. - smoothstep(.15, .5, pa)); float bx = (cell.x + f.x + .5) / 5., ba = aa.x / 5.; float pier = (1. - smoothstep(.06 - ba * .5, .06 + ba * .5 + .004, abs(fract(bx) - .5))) * (1. - smoothstep(.2, .7, ba)); glass *= 1. - ff * max(plant * .7, pier * .5); diffuseColor.rgb *= 1. - ff * plant * .35; }
    // the glass and the room behind it
    vec2 rc = st == 4 || st < 2 ? floor(vec2(cell.x / (st < 2 ? 3. : 1.), cell.y)) : cell; float on; vec3 lamp = roomCol(rc, seed, on, ground ? .85 : B.z * min(night, 1.3) * (.55 + .9 * h1(vec2(seed * 77., floor(cell.y / 4.))))); vec3 room = vec3(0.);
    if (glass > .01) {
      if (det > .02 && dist < 950.) { float W = A.x * (st < 2 ? 3. : 1.), H = A.y, Dp = 5.5; vec3 ro = vec3(st < 2 ? (fract(vU.x / W) - .5) * W + sl.x * rec : p2.x, p2.y, 0.), id = 1. / (abs(rd) + 1e-4); vec3 tm = vec3((W * .5 - ro.x * sign(rd.x)) * id.x, (H * .5 - ro.y * sign(rd.y)) * id.y, Dp * id.z); float t = min(tm.x, min(tm.y, tm.z)); vec3 h = ro + rd * t; float dl = length(h - vec3(0., H * .42, Dp * .45));
        vec3 wc = mix(vec3(.62, .58, .52), vec3(.42, .46, .52), h1(rc + seed)); if (t == tm.y) wc = rd.y > 0. ? vec3(.75) : vec3(.25, .18, .13); else if (t == tm.z) { vec2 g = floor(vec2(h.x * 1.4, h.y * 1.1)); wc *= mix(.55 + .7 * h1(g + rc * 7.), .9, smoothstep(.02, .10, blur)); } else wc *= .8; float furn = smoothstep(-H * .22, -H * .24, h.y) * step(t, tm.z + .1); wc *= 1. - .5 * furn;
        room = wc * (on * lamp * 2.6 / (1. + dl * dl * .12) + .035 * air[5]); if (t == tm.y && rd.y > 0. && on > .5) room += lamp * 3.2 * smoothstep(.30, .22, abs(fract(h.x / 2.4) - .5)) * smoothstep(.34, .28, abs(fract(h.z / 2.7) - .5));
        float bl = h1(rc * 3.1 + seed * 9.); if (bl > .52 && !ground) { float y = f.y / hw.y * .5 + .5; float c = smoothstep(0., .02, y - (1. - (bl - .52) * 1.9)); room = mix(room, vec3(.50, .46, .40) * (.10 * air[5].g + on * lamp * .55), c); } }
      vec3 far_ = lamp * on * .62 + .02 * air[5];
      if (night > .95) { // after dark single windows must still glitter from miles away: windows smaller than a pixel join into groups, each lit or not
        vec2 gs = exp2(max(floor(log2(max(aa * 1.7, 1e-3))) + 1., 0.)), g0 = floor(q / gs), g1 = floor(q / gs / 2.); float mx_ = fract(max(log2(max(max(aa.x, aa.y) * 1.7, 1.)), 0.)), lp_ = B.z * 1.15 * (.45 + 1.1 * h1(vec2(seed * 77., floor(q.y / 9.)))); float o0, o1; vec3 k0 = roomCol(g0, seed, o0, lp_), k1 = roomCol(g1, seed, o1, lp_); far_ = mix(far_, mix(k0 * o0, k1 * o1, mx_) * .80 + .02 * air[5], smoothstep(.45, 1., blur)); }
      else far_ = mix(far_, vec3(.9, .66, .42) * B.z * night * .5, smoothstep(.45, 1., blur)); room = mix(far_, room, dist < 950. ? det * (1. - smoothstep(620., 950., dist)) : 0.); room *= 1.05;
      if (ground) room *= 1.7; float mir = B.y; vec3 gt = st == 1 ? vec3(1.0, .80, .58) : st == 0 ? vec3(.80, .93, 1.0) : vec3(.9, .96, 1.); 
      // every pane hangs a little crooked, so the mirrored sky breaks up from pane to pane
      vec2 pj = (vec2(h1(cell + seed * 17.), h1(cell.yx + seed * 51.)) - .5) * (st < 2 ? .030 : .05) * det; vec3 gn = normalize(vN + T * pj.x + vec3(0., pj.y, 0.)); vec3 r = reflect(wv, gn); float c0 = max(-dot(wv, gn), 0.); float F = mir + (1. - mir) * pow(1. - c0, 5.); r.y += .004; 
      float az = atan(r.z, r.x) * 9.; float sk = .06 + .20 * mix(.5, h1(vec2(floor(az), seed * 40.)), det) * (1. - smoothstep(60., 260., up)); vec3 rs = r.y > 0. ? skyAt(r, 1.5 + 3. * (1. - det)) : hazeCol(r) * .5; float cityR = 1. - smoothstep(sk - .012, sk + .012 + (1. - det) * .16, r.y); rs = mix(rs, hazeCol(r) * vec3(.34, .33, .36) + night * vec3(.10, .07, .04) * mix(.4, step(.6, h1(floor(vec2(az * 14., r.y * 160.)))), det), cityR * .92);
      float sg = pow(max(dot(r, sunDir), 0.), 2400.) * 420. * sd2 * (1. - cityR); vec3 gl = room * (1. - F) * mix(vec3(1.), gt, .6) + rs * F * gt; totalEmissiveRadiance += gl * glass; glassy = sg * glass * F * 6.; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012), glass); roughnessFactor = mix(roughnessFactor, .5, glass); occS *= 1. - glass; }
    if (rec > .1) sunVis *= mix(1., sd2, win);
    if (st == 4) { float rail = win * step(f.y * A.y, -A.y * .5 + 1.05 + .3) * det; vec2 fr = abs(fract(vU * vec2(8., 1.)) - .5); float bars = smoothstep(.30, .34, fr.x); diffuseColor.rgb = mix(diffuseColor.rgb, tint * .75, rail * .35 * bars); totalEmissiveRadiance *= 1. - rail * .35 * bars; float slab = smoothstep(.41, .44, abs(f.y)) * det; diffuseColor.rgb = mix(diffuseColor.rgb, wall * 1.12, slab); }
    // relief of the wall itself, near by only
    vec3 bn = tn.xyz * 2. - 1.; vec3 nn = normalize(vN + (T * bn.x + vec3(0., 1., 0.) * bn.y) * .55 * (1. - glass) * det); normal = normalize((viewMatrix * vec4(nn, 0.)).xyz); }
  } else if (kind < 1.5) { vec4 a = texture(tilesC, vec3(wp.xz / 7., 5.)), b = texture(tilesC, vec3(wp.zx / 41., 2.)); diffuseColor.rgb = tint * (.4 + a.rgb) * (.55 + .7 * b.r); roughnessFactor = .9; vec3 bn = texture(tilesN, vec3(wp.xz / 7., 5.)).xyz * 2. - 1.; normal = normalize((viewMatrix * vec4(normalize(vec3(bn.x * .5, 1., bn.y * .5)), 0.)).xyz); }
  else if (kind < 2.5) { vec4 a = texture(tilesC, vec3(vU / 3.1 + seed, 6.)); diffuseColor.rgb = tint * (.62 + .9 * a.r); roughnessFactor = .55; if (seed > .5) { float sl = smoothstep(.25, .35, abs(fract(vU.y * 3.) - .5)); diffuseColor.rgb *= mix(1., mix(.45, 1., sl), 1. - smoothstep(.2, .5, fw.y * 3.)); } }
  else if (kind < 3.5) { diffuseColor.rgb = vec3(.02); totalEmissiveRadiance += tint * 6.; }
  else if (kind < 4.5) { // tiles in courses up the slope
    vec2 q = vU / vec2(.30, .42); q.x += .5 * mod(floor(q.y), 2.); float nd = 1. - smoothstep(.15, .6, max(fw.x / .30, fw.y / .42)); vec2 f = fract(q); float n = texture(tilesC, vec3(vU / 9., 2.)).r, o = h1(floor(q)); diffuseColor.rgb = tint * (.62 + .75 * n) * mix(1., (.78 + .44 * o) * (1. - .5 * smoothstep(.82, 1., f.y)), nd); roughnessFactor = .85; vec3 T = normalize(cross(vec3(0., 1., 0.), vN)); vec3 nn = normalize(vN + T * (f.x - .5) * .7 * nd - vec3(0., 1., 0.) * (.3 - f.y) * .25 * nd); normal = normalize((viewMatrix * vec4(nn, 0.)).xyz); }
  else if (kind < 5.5 || (kind > 6.5 && kind < 7.5) || (kind > 8.5 && kind < 9.5)) { // glass, pools, solar panels: a mirror of the sky over a colour
    bool pool = kind > 6.5 && kind < 7.5, sol = kind > 8.5; vec3 gn = vN; if (pool) gn = normalize(vN + .03 * vec3(sin(wp.x * 2.1 + time * 1.7 + 2. * sin(wp.z)), 0., sin(wp.z * 1.9 + time * 1.3))); vec3 r = reflect(wv, gn); float c0 = max(-dot(wv, gn), 0.), F = (pool ? .03 : .10) + .9 * pow(1. - c0, 5.); vec3 rs = r.y > 0. ? skyAt(r, 1.5) : hazeCol(r) * .35; vec2 cz = sol ? vec2(1.0, 1.6) : vec2(2.4, 3.); vec2 g = abs(fract(vU / cz) - .5) * cz, aa = fw + .01; float m = pool ? 0. : max(smoothstep(cz.x * .5 - .06 - aa.x, cz.x * .5 - .04, g.x), smoothstep(cz.y * .5 - .06 - aa.y, cz.y * .5 - .04, g.y)) * (1. - smoothstep(.3, 1.2, max(fw.x, fw.y))); diffuseColor.rgb = mix(tint * (pool ? .9 : .30), vec3(.30), m * .7); roughnessFactor = .5; totalEmissiveRadiance += rs * F * (1. - m); glassy = pow(max(dot(r, sunDir), 0.), 2400.) * 420. * F * 3.; }
  else if (kind < 6.5) { // plain stone or render, a little streaked by rain
    vec4 a = texture(tilesC, vec3(vU / 4.4, 3.)); float s1 = texture(tilesC, vec3(vU.x / 7.3, vU.y / 41., 2.)).r; diffuseColor.rgb = tint * (.55 + .5 * a.r) * (.72 + .42 * s1); roughnessFactor = .85; }
  else if (kind < 8.5) { vec3 a = texture(tilesC, vec3(wp.xz / 7., 8.)).rgb; float n = texture(noise3, vec3(wp.xz / 23., .3)).r; diffuseColor.rgb = tint * (.35 + 1.5 * a.g) * (.7 + .6 * n); roughnessFactor = .95; }
  else if (kind < 10.5) { // rows of seats, stairs between the blocks
    float nr = 1. - smoothstep(.2, .9, fw.y / .8), row = fract(vU.y / .8), a = fract(vU.x / 14.); diffuseColor.rgb = tint * mix(.8, mix(.35, 1.1, smoothstep(.25, .4, row)), nr); float st2 = 1. - smoothstep(.04, .04 + fw.x / 14. + .001, abs(a - .5)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.34, .33, .31), st2 * .85); diffuseColor.rgb *= .85 + .3 * h1(floor(vU / vec2(.55, .8))) * nr; roughnessFactor = .7; }
  else { vec3 a = texture(tilesC, vec3(wp.xz / 5.1, 0.)).rgb; float x = abs(vU.x), dash = step(abs(fract(vU.y / 9.) - .5), .3), aa = fw.x * .5 + .01; float l = max(1. - smoothstep(.09, .09 + aa, abs(x - .22)), max((1. - smoothstep(.08, .08 + aa, abs(x - 4.9))) * dash, 1. - smoothstep(.08, .08 + aa, abs(x - 9.8)))); diffuseColor.rgb = mix(a * .7, vec3(.6), l * .8); roughnessFactor = .8; }
${WAR.surf}
  occ *= mix(.42, 1., smoothstep(0., 55., up)); occS *= mix(.5, 1., smoothstep(0., 40., up));
  if (kind < .5) occ *= .72 + .28 * smoothstep(0., 9., up);`,
  end: 'outgoingLight += sunCol * glassy * sunVis;',
};
export const facade = (uniforms) => lit(new THREE.MeshStandardMaterial({ roughness: .8 }), { ...FACADE, uniforms: { ...uniforms, ...WAR.uniforms } });
export function buildCity(scene, mat) {
  const S = 512, tiles = new Map(), clut = new Map(), get = (m, x, z) => { const k = Math.floor(x / S) * 1000 + Math.floor(z / S); let b = m.get(k); if (!b) m.set(k, b = new Kit(new Bag())); return b; }, beacons = [], H = makeHouses(rand(4242), STYLES, beacons);
  for (const b of BUILD) { const x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2; (H[b.kind] || H.lot)(b, get(tiles, x, z), get(clut, x, z)); }
  const G = new THREE.Group(), near = new THREE.Group(), all = (m, to) => { for (const k of m.values()) { const o = k.g.mesh(mat, true); if (o) to.add(o); } }; all(tiles, G); all(clut, near); G.name = 'city'; near.name = 'clutter'; scene.add(G, near);
  return { walls: G, clutter: near, mat, beacons };
}
// The surface textures of the city in two stacks, so that one material can use them all.
export async function loadTiles(names, size, r) {
  const n = names.length, img = await Promise.all(names.flatMap((k) => [`tex/${k}.webp`, `tex/${k}_n.webp`]).map(async (u) => createImageBitmap(await (await fetch(u)).blob(), { resizeWidth: size, resizeHeight: size, resizeQuality: 'high', colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))), cv = new OffscreenCanvas(size, size), cx = cv.getContext('2d', { willReadFrequently: true }), mk = (o, srgb) => { const d = new Uint8Array(size * size * 4 * n); for (let i = 0; i < n; i++) { cx.drawImage(img[i * 2 + o], 0, 0); d.set(cx.getImageData(0, 0, size, size).data, i * size * size * 4); } const t = new THREE.DataArrayTexture(d, size, size, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  return { tilesC: { value: mk(0, true) }, tilesN: { value: mk(1, false) } };
}
