// People with joints, for the scenes between the fights: the deck crew in their coloured shirts, and Viper himself. They stand on y = 0 and look along +z.
import * as THREE from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const V = THREE.Vector3, one = new V(1, 1, 1), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export class Bag {
  constructor() { this.L = []; }
  add(g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(new THREE.Matrix4().compose(new V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), one)); const n = g.attributes.position.count, c = new THREE.Color(col), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); this.L.push(g); return this; }
  box(col, x0, y0, z0, x1, y1, z1) { return this.add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), col, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); }
  pipe(col, a, b, r, r1 = r, n = 10) { const A = new V(...a), B = new V(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r1, r, d.length(), n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), d.normalize())); return this.add(g, col, ...A.add(B).multiplyScalar(.5).toArray()); }
  ball(col, r, x, y, z, sx = 1, sy = 1, sz = 1, n = 16) { return this.add(new THREE.SphereGeometry(r, n, Math.round(n * .7)).scale(sx, sy, sz), col, x, y, z); }
  limb(col, r0, r1, h, x = 0, z = 0, sz = 1) { return this.add(new THREE.CylinderGeometry(r0, r1, h, 12, 1).scale(1, 1, sz), col, x, -h / 2, z).ball(col, r0, x, 0, z, 1, 1, sz, 12).ball(col, r1, x, -h, z, 1, 1, sz, 12); }
  mesh(m) { const q = new THREE.Mesh(mergeGeometries(this.L), m); this.L = []; return q; }
}
const SKIN = '#a8714e', BOOT = '#15110e', HAIR = '#1b120c';
export class Person {
  // shirt: the colour of the job on deck. hero: Viper, with his shades, no helmet on
  constructor(mat, { shirt = '#d9a514', vest = shirt, legs = '#232a3a', helmet = shirt, hero = false } = {}) {
    const J = this.J = {}, G = this.g = new THREE.Group(), part = (name, up, x, y, z, f) => { const o = J[name] = new THREE.Group(); o.position.set(x, y, z); up.add(o); const b = new Bag(); f(b); if (b.L.length) o.add(b.mesh(mat)); return o; }, suit = hero ? '#3c4427' : legs, arm = hero ? '#3c4427' : shirt;
    const hip = part('hip', G, 0, .95, 0, (b) => { b.ball(suit, .165, 0, -.01, 0, 1.02, .78, .78); if (hero) b.pipe('#20251a', [0, .04, 0], [0, .10, 0], .166, .162, 14); });
    const sp = part('spine', hip, 0, .08, 0, (b) => { b.add(new THREE.CylinderGeometry(.205, .155, .42, 16).scale(1, 1, .68), arm, 0, .21, 0).ball(arm, .205, 0, .42, 0, 1, .42, .68);
      if (hero) { for (const s of [-1, 1]) { b.pipe('#1b1f15', [s * .10, .02, .115], [s * .12, .46, .085], .022).pipe('#1b1f15', [s * .12, .46, .085], [s * .10, .30, -.14], .022).ball('#c9ccd0', .018, s * .105, .30, .145); } b.box('#1b1f15', -.13, .27, .12, .13, .30, .15).box('#cf3f7c', -.165, .335, .10, -.075, .375, .148); b.ball('#2b3020', .11, 0, .47, -.01, 1.1, .45, .9); }
      else { b.add(new THREE.CylinderGeometry(.215, .19, .30, 16).scale(1.04, 1, .82), vest, 0, .24, 0).ball(vest, .10, 0, .42, .02, 1.5, .6, 1).box('#12161c', -.19, .08, -.175, .19, .12, .175).box('#c7ccd0', -.09, .17, .165, .09, .185, .182).box('#c7ccd0', -.12, .20, -.18, .12, .22, -.165); } });
    part('head', sp, 0, .475, .01, (b) => { b.pipe(SKIN, [0, -.02, 0], [0, .09, .008], .056, .05).ball(SKIN, .100, 0, .185, .015, .84, 1.12, .96, 20).ball(SKIN, .045, 0, .115, .062, 1.1, .7, .9).ball(SKIN, .018, 0, .175, .112, .8, 1.4, 1).ball(SKIN, .022, .084, .175, .01, .5, 1.3, .9).ball(SKIN, .022, -.084, .175, .01, .5, 1.3, .9);
      if (hero) { b.ball(HAIR, .104, 0, .222, -.012, .92, .92, 1.02, 18).ball(HAIR, .05, .035, .290, .060, 1.4, .72, .8).ball(HAIR, .045, -.03, .292, .052, 1.4, .72, .8).ball(HAIR, .03, 0, .13, -.08, 1.8, 1.4, .6); for (const s of [-1, 1]) b.ball('#060608', .033, s * .036, .192, .092, 1.05, .82, .45).pipe('#c8a040', [s * .068, .203, .088], [s * .086, .197, .005], .0045, .0045, 5); b.pipe('#c8a040', [-.012, .204, .108], [.012, .204, .108], .004, .004, 5).pipe('#7b3f30', [-.024, .122, .100], [.026, .127, .100], .0055, .0055, 5); }
      else { b.ball(helmet, .122, 0, .225, -.008, .92, .92, 1.04, 18); for (const s of [-1, 1]) b.pipe('#1a1c1e', [s * .078, .175, 0], [s * .118, .175, 0], .045, .040, 12); b.box('#0a0b0d', -.075, .172, .075, .075, .222, .122).pipe('#1a1c1e', [.10, .15, .03], [.03, .105, .105], .006, .006, 5); } });
    for (const s of [-1, 1]) { const k = s > 0 ? 'l' : 'r', u = part(k + 'a', sp, s * .225, .395, 0, (b) => { b.limb(arm, .062, .048, .28); if (hero && s > 0) b.box('#d7d2c4', .048, -.16, -.03, .060, -.09, .03); });
      part(k + 'f', u, 0, -.28, 0, (b) => b.limb(arm, .048, .036, .22).ball(hero ? SKIN : '#2a2a28', .042, 0, -.27, .008, .8, 1.25, .62, 12).pipe(hero ? SKIN : '#2a2a28', [s * -.02, -.25, .025], [s * -.03, -.30, .045], .013, .011, 6));
      const t = part(k + 't', hip, s * .092, -.03, 0, (b) => { b.limb(suit, .092, .066, .42); if (hero) b.box('#2a301d', s > 0 ? .055 : -.098, -.30, -.055, s > 0 ? .098 : -.055, -.12, .055); });
      part(k + 's', t, 0, -.42, 0, (b) => b.limb(suit, .067, .046, .36).pipe(BOOT, [0, -.24, 0], [0, -.42, 0], .056, .052, 12).ball(BOOT, .062, 0, -.455, .055, .82, .62, 1.9, 12).box(BOOT, -.045, -.50, -.05, .045, -.47, .155)); }
    this.bend = 0;
  }
  at(x, z, turn) { this.g.position.set(x, 0, z); this.g.rotation.y = turn; return this; }
  // all joints at rest, then what a pose asks for. Arms and legs hang along -y: x swings them (less than 0 is forward), z lifts them to the side
  pose(P) { const J = this.J; for (const k in J) { const r = P[k]; J[k].rotation.set(r ? r[0] : 0, r?.[1] || 0, r?.[2] || 0); } J.hip.position.y = .95 + (P.y || 0); return this; }
  walk(t, k = 1, o = {}) { const w = t * 6.1, a = Math.sin(w), b = Math.cos(w); return this.pose({ y: -.022 + .022 * Math.cos(w * 2) * k, hip: [.03, .07 * a * k, .03 * b * k], spine: [.02, -.13 * a * k, -.03 * b * k], head: [-.02, .05 * a * k, 0], lt: [-.48 * a * k - .05, 0, 0], rt: [.48 * a * k - .05, 0, 0], ls: [Math.max(0, .75 * b) * k + .08, 0, 0], rs: [Math.max(0, -.75 * b) * k + .08, 0, 0], la: [.42 * a * k, 0, .09], ra: [-.42 * a * k, 0, -.09], lf: [-.28 - .18 * k, 0, 0], rf: [-.28 - .18 * k, 0, 0], ...o }); }
  // the director: both arms out, the forearms wave the jet on
  wave(t) { const a = .5 + .5 * Math.sin(t * 5.2); return this.pose({ hip: [0, .06 * Math.sin(t * 1.3), 0], spine: [.05, 0, .02 * Math.sin(t * 2.6)], lt: [-.05, 0, .16], rt: [-.05, 0, -.16], la: [-.35, 0, 1.45], ra: [-.35, 0, -1.45], lf: [-.35 - 1.25 * a, 0, 1.15], rf: [-.35 - 1.25 * a, 0, -1.15] }); }
  // the shooter: down on one knee, touches the deck, then the arm shoots out towards the bow. g: 0 .. 1 how far into it
  shoot(g) { const d = sm(0, .35, g), h = sm(.30, .5, g), p = sm(.62, .74, g); return this.pose({ y: -.47 * d, spine: [.18 + .55 * h - .52 * p, -.35 * p, 0], head: [-.12 * d, 0, 0], lt: [-1.52 * d, 0, .06], ls: [1.50 * d, 0, 0], rt: [.02 + .10 * d, 0, -.05], rs: [1.52 * d, 0, 0], la: [-.35 - .15 * d, 0, .25], lf: [-.7, 0, 0], ra: [-.5 * h - 1.18 * p, 0, -.12], rf: [-.35 * (1 - p), 0, 0] }); }
  idle(t, o = {}) { const a = Math.sin(t * 1.1); return this.pose({ spine: [.02 + .012 * a, .06 * Math.sin(t * .4), 0], head: [0, .25 * Math.sin(t * .37), 0], lt: [0, 0, .10], rt: [0, 0, -.10], la: [.05, 0, .12], ra: [.05, 0, -.12], lf: [-.25, 0, 0], rf: [-.25, 0, 0], ...o }); }
}
