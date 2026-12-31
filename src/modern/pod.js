// What is laid over a finished picture in the modern style, never while flying: the pod's own recording of the best hit, and the last picture of a won mission, held and drained.
import * as THREE from 'three'; import { Over, H } from '../retro/tape.js'; import { face } from './vibe.js';
export class Pod extends Over {
  constructor() {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 640; const osd = new THREE.CanvasTexture(cv); osd.colorSpace = THREE.NoColorSpace; osd.generateMipmaps = false; osd.minFilter = THREE.LinearFilter;
    super(`varying vec2 uv_; uniform sampler2D map, osd; uniform float t, kick; ${H}
    float heat(vec2 u) { vec3 c = texture2D(map, clamp(u, 0., 1.)).rgb; return dot(c, vec3(.44, .34, .22)) + .42 * max(c.r - c.b, 0.); }
    void main() { vec2 u = uv_, e = vec2(.0011, .0017); float ft = floor(t * 30.); u.x += kick * (h(vec2(floor(u.y * 90.), ft)) - .5) * .05; // the picture settles when the recording begins
      float a = heat(u), b = (heat(u + vec2(e.x, 0.)) + heat(u - vec2(e.x, 0.)) + heat(u + vec2(0., e.y)) + heat(u - vec2(0., e.y))) * .25; float y = a + (a - b) * .7; y = smoothstep(.02, .94, y); y = y * .86 + .07;
      y += (h(floor(uv_ * vec2(640., 400.)) + ft * 7.) - .5) * .055 + (h(vec2(floor(uv_.y * 400.), 3.)) - .5) * .012; vec2 v = uv_ - .5; y *= 1. - dot(v, v) * .5; vec4 o = texture2D(osd, uv_); y = mix(y * (1. - o.g * .6), .97, o.r); gl_FragColor = vec4(vec3(.985, 1., .985) * max(y, 0.), 1.); }`, { osd, kick: 1 });
    this.cv = cv; this.tex = osd; this.said = ''; }
  begin(asp) { this.asp = asp; this.age = 0; const d = new Date(); this.at = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds(); this.said = ''; this.step(0); }
  step(dt, over = 0) { this.age += dt; this.u.t.value = this.age; this.u.kick.value = Math.max(Math.exp(-this.age * 7), over); const s = Math.floor(this.age), k = `${s}`; if (k === this.said) return; this.said = k;
    const c = this.cv, g = c.getContext('2d'), sq = c.width / c.height / this.asp, two = (n) => String(Math.floor(n) % 60).padStart(2, '0'); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter'; g.save(); g.scale(sq, 1); const W = c.width / sq, x = W / 2, y = 320, now = this.at + s; g.font = `600 25px ${face()}`; g.textBaseline = 'alphabetic';
    const put = (t, X, Y, al = 'left') => { g.textAlign = al; g.fillStyle = '#0f0'; g.fillText(t, X + 1.5, Y + 1.5); g.fillStyle = '#f00'; g.fillText(t, X, Y); }, L = (P) => { for (const [w, col] of [[4.5, '#0f0'], [2, '#f00']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); for (const [a, b, q, d] of P) { g.moveTo(x + a, y + b); g.lineTo(x + q, y + d); } g.stroke(); } };
    L([[-150, 0, -34, 0], [34, 0, 150, 0], [0, -110, 0, -30], [0, 30, 0, 110], [-34, -20, -34, -34], [-34, -34, -20, -34], [34, -20, 34, -34], [34, -34, 20, -34], [-34, 20, -34, 34], [-34, 34, -20, 34], [34, 20, 34, 34], [34, 34, 20, 34]]); put('White hot', 44, 92); put(`${String(Math.floor(now / 3600) % 24).padStart(2, '0')}:${two(now / 60)}:${two(now)}`, W - 44, 92, 'right'); g.restore(); this.tex.needsUpdate = true; }
}
// the last picture stays while the colour runs out of it and the light goes down
export class Hold extends Over {
  constructor() { super(`varying vec2 uv_; uniform sampler2D map; uniform float t, asp; ${H}
    void main() { float z = 1. - .03 * (1. - exp(-t * .4)), w = smoothstep(0., 1.6, t); vec3 c = texture2D(map, (uv_ - .5) * z + .5).rgb; float y = dot(c, vec3(.30, .56, .14)); c = mix(c, vec3(y) * vec3(.94, 1., 1.03), .72 * w); c = mix(c, c * c * (3. - 2. * c), .5 * w) * (1. - .30 * w); vec2 g = floor(uv_ * vec2(asp, 1.) * 620.); c += (h(g + floor(mod(t, 9.) * 12.) * 13.) - .5) * .045 * w; vec2 v = uv_ - .5; c *= 1. - dot(v, v) * .8 * w; gl_FragColor = vec4(max(c, 0.), 1.); }`, { asp: 1.6 }); }
}
