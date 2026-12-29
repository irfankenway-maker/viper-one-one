// Inside the F-14A: grey walls, a flat windscreen between two posts, the attitude screen above the round-the-jet screen, a gauge that shows how far the wings are swept.
// Everything works as in Cockpit37 (cockpit37.js), which this one only fills with its own places, shapes and screens. Shapes come from tools/pit14.py, places from pit14_layout.js.
import * as THREE from 'three'; import { Cockpit37 } from './cockpit37.js'; import * as L from './pit14_layout.js'; import { Screens14 } from './pit14_screens.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export class Cockpit14 extends Cockpit37 {
  constructor(env, r, size = 1024) { super(env, r, size, { L, file: 'pit14', Screens: Screens14 }); this.swept = 0; }
  // the attitude screen: ground with lines that run towards you, sky with a few clouds, the horizon, the ladder and the mark of the target. Drawn on the chip, so it is as smooth as the picture outside
  screen(id) { if (id !== 'vdi') return null; const u = this.vu = { att: { value: new THREE.Vector4() }, tgt: { value: new THREE.Vector4() }, k: { value: 1.2 } };
    return this.vdi = new THREE.ShaderMaterial({ uniforms: u, toneMapped: false, vertexShader: 'varying vec2 q; void main() { q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: /* glsl */`varying vec2 q; uniform vec4 att, tgt; uniform float k; // att: pitch, roll, heading, way flown; tgt: sideways, up, seen, locked
      float ln(float d, float w) { float f = fwidth(d); return 1. - smoothstep(w, w + f * 1.2, abs(d)); }
      float bx(vec2 p, vec2 b) { vec2 d = abs(p) - b; return max(d.x, d.y); }
      void main() { float cr = cos(att.y), sr = sin(att.y); vec2 p = vec2(q.x * cr - q.y * sr, q.x * sr + q.y * cr); float y = p.y + att.x * 1.9; /* above the horizon: positive */
        vec3 c; if (y > 0.) { float cl = sin(p.x * 5. + att.z * 9.) * sin(p.x * 2.3 - att.z * 4. + 1.) - abs(y - .42) * 5. + .1; c = mix(vec3(.10, .30, .17), vec3(.16, .44, .26), smoothstep(-.1, .3, cl)); }
        else { float z = .35 / (-y + .03), g = fract(z + att.w), s = fract((p.x * z) * .9 + att.z * 3.); float far = smoothstep(9., 2.5, z); c = vec3(.012, .045, .024) + vec3(.05, .19, .10) * far * max(ln(g - .5, .035 * z * .6), ln(s - .5, .03)); }
        c += vec3(.45, 1., .62) * ln(y, .010); /* horizon */
        for (int i = -3; i <= 3; i++) if (i != 0) { float yy = y - float(i) * .17453 * 1.9 ; float w = i > 0 ? .20 : .26; float on = step(abs(p.x), w) * step(.08, abs(p.x)); if (i < 0) on *= step(.4, fract(p.x * 14.)); c += vec3(.30, .85, .50) * ln(yy, .005) * on; }
        vec2 a = vec2(abs(q.x), q.y); c += vec3(.75, 1., .85) * max(ln(a.y, .008) * step(.16, a.x) * step(a.x, .34), ln(a.y + (.16 - a.x) * .6, .009) * step(a.x, .16)); /* own jet */
        { float hx = q.x * .5 + att.z; float on = step(.86, q.y); c *= 1. - .75 * on; c += vec3(.5, 1., .7) * on * ln(fract(hx / .08727) - .5, .03) * step(q.y, .95); c += vec3(1.) * ln(q.x, .008) * step(.80, q.y) * step(q.y, .88); }
        if (tgt.z > .5) { vec2 d = q - tgt.xy; float m = abs(d.x) + abs(d.y); c += vec3(.8, 1., .85) * ln(m - .10, .008); if (tgt.w > .5) c += vec3(.8, 1., .85) * ln(bx(d, vec2(.13)), .006); }
        c *= .90 + .10 * sin(gl_FragCoord.y * 2.2); c *= 1. - .35 * dot(q, q) * .5; gl_FragColor = vec4(c * k, 1.); }` }); }
  light(k, dark) { super.light(k, dark); if (this.vu) this.vu.k.value = dark ? .45 : 1.35; }
  update(dt, S, cam) { const { fl, c } = S, v = this.v; const want = clamp((fl.v - 215) / 165, 0, 1); this.swept += clamp((want - this.swept) * (1 - Math.exp(-2.2 * dt)), -.42 * dt, .42 * dt); v.sweep = this.swept; v.aoa = clamp((this.aoa || 3) / 30, 0, 1);
    if (this.vu) { const p = Math.asin(clamp(fl.f.y, -1, 1)), hd = Math.atan2(fl.f.x, -fl.f.z); this.way = (this.way || 0) + dt * fl.v * .004; this.vu.att.value.set(p, fl.bank, hd, this.way % 1); const t = c.cur, g = this.vu.tgt.value; if (t && t.hp > 0) { V.subVectors(t.p, fl.p); const z = V.dot(fl.f), x = V.dot(fl.r), y = V.dot(fl.u); g.set(clamp(x / Math.max(80, Math.abs(z)) * 1.9, -.85, .85), clamp(y / Math.max(80, Math.abs(z)) * 1.9, -.85, .78), 1, c.seek(t) >= 1 ? 1 : 0); } else g.z = 0; }
    const e = this.screens.eng, m = clamp((fl.th - .1) / .6, 0, 1), hurt = 1 - c.hp / 100; [.68 + m * .24 + fl.ab * .03, .67 + m * .245 + fl.ab * .03 - hurt * .08, .45 + m * .25 + fl.ab * .14 + hurt * .1, .44 + m * .25 + fl.ab * .14 + hurt * .16, .16 + m * .34 + fl.ab * .44, .16 + m * .33 + fl.ab * .44].forEach((w, i) => { e[i] += (w - e[i]) * Math.min(1, dt * 2.4); }); super.update(dt, S, cam); }
  lights(fl, c, dt) { super.lights(fl, c, dt); if (this.boot < 1.2) return; const i = this.id('wing'); this.on[i] += ((this.swept > .9 ? 1 : 0) - this.on[i]) * Math.min(1, dt * 18); }
}
const V = new THREE.Vector3();
