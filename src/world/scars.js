// The city remembers: burnt ground, craters that glow and cool down, and thin smoke where the biggest things blew up.
// Everything is one draw call with a fixed number of places, so a long fight costs no more than a short one. add(p, size, kind) is all there is to call.
import * as THREE from 'three'; import { U, lit } from '../gfx/common.js';
const MAX = 96, SMOKES = 6, UP = new THREE.Vector3(0, 1, 0), N = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), M = new THREE.Matrix4();
export class Scars {
  // floor(x, z): height of what lies below; fx: the smoke comes from there
  constructor(scene, fx) {
    this.fx = fx; this.list = []; this.next = 0; this.smokes = []; const g = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); this.A = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3); g.setAttribute('scar', this.A);
    const m = lit(new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, color: 0x0b0a09, roughness: 1 }), { key: 'scar', vpars: 'attribute vec3 scar; varying vec3 vs; varying vec2 vu;', vert: 'vu = position.xz; vs = scar;', pars: 'varying vec3 vs; varying vec2 vu;',
      // vs: when it burned, how much of a crater it is, a number of its own
      surf: `float sr = length(vu), sa = atan(vu.y, vu.x), sn = texture(noise3, wp / 14. + vs.z).r, sf = texture(noise3, wp / 2.6 + vs.z).r, ry = texture(noise3, vec3(cos(sa) * .55, sin(sa) * .55, vs.z)).r;
        float ash = smoothstep(1., .22, sr * (1.25 - ry * .8) + (sn - .5) * .75), rc = .23 + (ry - .5) * .22 + (sn - .5) * .10, bowl = smoothstep(rc, rc * .35, sr + (sf - .5) * .07) * vs.y, rim = smoothstep(.085, 0., abs(sr - rc - .02)) * smoothstep(.34, .60, sf) * vs.y;   // rc: the crater's edge, never a circle
       
        diffuseColor.a = max(ash * .86, max(bowl, rim * .7)) * smoothstep(1., .86, sr); diffuseColor.rgb = mix(diffuseColor.rgb * (.7 + sf * .9), vec3(.13, .115, .10) * (.5 + sf), rim); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.018, .015, .013), bowl * .8);
        if (vs.y > 0.) { vec2 so = vu / max(sr, .001) * (smoothstep(.02, rc * .8, sr) * smoothstep(rc, rc * .85, sr) * -1.1 + smoothstep(rc, rc + .05, sr) * smoothstep(rc + .2, rc + .06, sr) * .6) * vs.y; normal = normalize(normal + (viewMatrix * vec4(so.x + (sf - .5) * .5, 0., so.y + (sn - .5) * .4, 0.)).xyz); }
        float cold = max(0., time - vs.x); totalEmissiveRadiance += vec3(5., 1.25, .18) * smoothstep(.52, .74, sf) * smoothstep(.40, .05, sr) * exp(-cold * .11) * step(vs.x, time);` });
    this.mesh = new THREE.InstancedMesh(g, m, MAX); this.mesh.count = 0; this.mesh.frustumCulled = false; this.mesh.renderOrder = 8; scene.add(this.mesh);
    fx.scars = this; scene.remove(fx.scorchM); fx.scorchM = this.mesh; fx.scorch = (x, y, z, r) => this.add(P.set(x, y, z).clone(), r);   // every explosion near the ground leaves its mark by itself
  }
  // p: where. size: metres from the middle to the edge. kind: 'burn', or 'crater' for what digs into the ground
  add(p, size, kind = size > 9 ? 'crater' : 'burn') {
    const { fx } = this, f = fx.floor; if (fx.wet?.(p.x, p.z)) return; const y = f(p.x, p.z); if (y < .2) return;
    const old = this.list.find((s) => s && Math.sqrt((s.x - p.x) ** 2 + (s.z - p.z) ** 2) < s.r * .45 && s.r > size * .75); if (old) { this.A.setX(old.i, U.time.value); this.A.needsUpdate = true; return old; }   // the same spot again: it glows again
    let r = Math.min(size, 24), e = r * .7, a = f(p.x + e, p.z) - f(p.x - e, p.z), b = f(p.x, p.z + e) - f(p.x, p.z - e), edge = Math.max(Math.abs(f(p.x + e, p.z) - y), Math.abs(f(p.x - e, p.z) - y), Math.abs(f(p.x, p.z + e) - y), Math.abs(f(p.x, p.z - e) - y)); if (edge > e * .8) { a = b = 0; r = Math.min(r, 5); }   // at the foot of a wall or on a roof it stays flat and small
    for (let k = 0; k < 8; k++) { const c = Math.cos(k * .785), d = Math.sin(k * .785); while (r > 2 && fx.wet?.(p.x + c * r * .85, p.z + d * r * .85)) r *= .75; }   // and it never reaches out over the water
    const i = this.next++ % MAX, s = this.list[i] = { i, x: p.x, z: p.z, r }; N.set(-a, 2 * e, -b).normalize(); M.compose(P.set(p.x, y + .12, p.z), Q.setFromUnitVectors(UP, N).multiply(new THREE.Quaternion().setFromAxisAngle(UP, Math.random() * 6.28)), S.set(r, 1, r)); this.mesh.setMatrixAt(i, M); this.mesh.instanceMatrix.needsUpdate = true;
    this.A.setXYZ(i, U.time.value, kind === 'crater' && r > 5 ? 1 : 0, Math.random()); this.A.needsUpdate = true; this.mesh.count = Math.min(MAX, this.next); if (kind === 'crater' && r > 9) this.smoke(p.x, y, p.z, r); return s;
  }
  // thin smoke for two minutes. Never more than six; the oldest makes room
  smoke(x, y, z, r) { const { fx } = this; if (this.smokes.some((c) => fx.now < c.until && Math.sqrt((c.p.x - x) ** 2 + (c.p.z - z) ** 2) < 70)) return; this.smokes = this.smokes.filter((c) => fx.now < c.until); if (this.smokes.length >= SMOKES) this.smokes.shift().until = fx.now; this.smokes.push(fx.column(P.clone().set(x, y + .5, z), { n: 18, h: 58, s0: 1.6, s1: 10, life: 15, r: .085, g: .082, b: .080, a: .55, fire: 0, until: fx.now + 120 })); }
  clear() { this.next = 0; this.list = []; this.mesh.count = 0; for (const c of this.smokes) c.until = Math.min(c.until, this.fx.now); this.smokes = []; }
}
