// The two pictures that are laid over a finished one, never while flying: an old video tape (the replay of the best hit) and a still (the last frame of a win).
// The pipeline draws into target() instead of the screen, then mat brings it there. Nobody pays for them in the air.
import * as THREE from 'three';
export const VS = 'varying vec2 uv_; void main() { uv_ = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', H = 'float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }';
export class Over {
  constructor(fs, u) { this.u = Object.fromEntries(Object.entries({ map: null, t: 0, ...u }).map(([k, v]) => [k, { value: v }])); this.mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: this.u, depthTest: false, depthWrite: false }); }
  target(w, h) { if (!this.rt) this.rt = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }); else if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h); this.u.map.value = this.rt.texture; this.u.asp && (this.u.asp.value = w / h); return this.rt; }
  free() { this.rt?.dispose(); this.rt = null; }
}
export class Tape extends Over {
  constructor() {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 640; const osd = new THREE.CanvasTexture(cv); osd.colorSpace = THREE.NoColorSpace; osd.generateMipmaps = false; osd.minFilter = THREE.LinearFilter;
    super(`varying vec2 uv_; uniform sampler2D map, osd; uniform float t, kick; ${H}
    vec3 yiq(vec3 c) { return vec3(dot(c, vec3(.299, .587, .114)), dot(c, vec3(.596, -.274, -.322)), dot(c, vec3(.211, -.523, .312))); }
    vec3 pic(vec2 u) { u = vec2(clamp(u.x, 0., 1.), fract(u.y)); vec3 c = texture2D(map, u).rgb; vec4 o = texture2D(osd, u); return mix(c, vec3(1.), o.r) * (1. - o.g * .55) + o.b * vec3(.85, .02, .02); }
    void main() { vec2 u = uv_; float ft = floor(t * 30.), ln = floor(u.y * 240.), r = h(vec2(ln, mod(ft, 97.)));
      float band = fract(1.15 - t * .13), tr = smoothstep(.034, 0., abs(u.y - band)) * .7, hs = smoothstep(.034, .004, u.y); // a tracking fault wanders down the picture; the lowest lines are torn where the head changes
      float j = (r - .5) * .0016 + tr * ((r - .5) * .030 + .006) + hs * (.045 + .05 * r) + kick * (sin(u.y * 8. + t * 24.) * .035 + (r - .5) * .11); u.x += j; u.y += kick * kick * .42;
      float px = 1. / 420.; vec3 a = yiq(pic(u)), b = yiq(pic(u - vec2(px, 0.))), c = yiq(pic(u + vec2(px, 0.))); float y = a.x * .5 + (b.x + c.x) * .25; y += (a.x - (b.x + c.x) * .5) * .55; // soft, then sharpened too much, as the machine does
      vec2 q = vec2(0.); for (int i = 0; i < 6; i++) q += yiq(pic(u + vec2(.0052 - float(i) * .0030, .0015))).yz; q /= 6.; // the colour is much coarser than the light, and it arrives late
      float n = h(vec2(floor(uv_.x * 300.) + ft * 7., ln + ft * 3.)) - .5; y = y * .90 + .055 + n * (.055 + .55 * tr + .6 * hs + .5 * kick); q *= (1.22 - .8 * tr) * (1. - kick * .8); q += (h(vec2(floor(uv_.x * 60.) + ft, floor(ln / 3.))) - .5) * .035;
      float dr = h(vec2(ln * 1.7, ft * 1.3)), dx = h(vec2(ln, ft + 5.)); if (dr > .9965 - tr * .10) y += .7 * smoothstep(0., .01, uv_.x - dx) * smoothstep(.02 + .10 * r, 0., uv_.x - dx); // where the tape has lost its coat
      vec3 o = vec3(y + .956 * q.x + .621 * q.y, y - .272 * q.x - .647 * q.y, y - 1.106 * q.x + 1.703 * q.y); o *= .93 + .09 * sin(uv_.y * 240. * 6.28318); vec2 v = uv_ - .5; o *= 1. - dot(v, v) * .55; gl_FragColor = vec4(max(o, 0.), 1.); }`, { osd, kick: 1 });
    this.cv = cv; this.tex = osd; this.said = '';
  }
  // what the machine writes into the picture. asp: so that the letters keep their shape
  begin(asp) { this.asp = asp; this.age = 0; const d = new Date(), M = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']; this.day = `${M[d.getMonth()]}. ${String(d.getDate()).padStart(2, ' ')} 1986`; this.clock = `${d.getHours() < 12 ? 'AM' : 'PM'} ${String(d.getHours() % 12 || 12).padStart(2, ' ')}:${String(d.getMinutes()).padStart(2, '0')}`; this.said = ''; this.step(0); }
  step(dt, over = 0) { this.age += dt; this.u.t.value = this.age; this.u.kick.value = Math.max(Math.exp(-this.age * 5.5), over); const s = Math.floor(this.age), on = Math.floor(this.age * 1.6) % 2, k = `${s}${on}`; if (k === this.said) return; this.said = k;
    const c = this.cv, g = c.getContext('2d'), sq = c.width / c.height / this.asp; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter'; g.save(); g.scale(sq, 1); const W = c.width / sq, X = 46, big = W < 620 ? 40 : 54; g.font = `400 ${big}px VT323, monospace`; g.textBaseline = 'alphabetic';
    const put = (t, x, y, al = 'left') => { g.textAlign = al; g.fillStyle = '#0f0'; g.fillText(t, x + 3, y + 3); g.fillStyle = '#f00'; g.fillText(t, x, y); }; put('PLAY', X, 116); g.fillStyle = '#f00'; const px = X + g.measureText('PLAY ').width; g.beginPath(); g.moveTo(px, 86); g.lineTo(px + 26, 101); g.lineTo(px, 116); g.fill(); put('SP', X, 116 + big); put(`0:00:${String(s).padStart(2, '0')}`, W - X, 116, 'right');
    if (!on) { put('REC', W - X, 116 + big, 'right'); const rx = W - X - g.measureText('REC ').width - 6; g.fillStyle = '#00f'; g.beginPath(); g.arc(rx, 116 + big - 15, 12, 0, 7); g.fill(); } put(this.clock, X, 532 - big); put(this.day, X, 532); g.restore(); this.tex.needsUpdate = true; }
}
// The last frame of the film stands still, and its colours turn into those of a poster
export class Still extends Over {
  constructor() { super(`varying vec2 uv_; uniform sampler2D map; uniform float t, asp; ${H}
    vec3 ramp(float x) { vec3 a = vec3(.075, .020, .150), b = vec3(.50, .055, .30), c = vec3(.97, .30, .24), d = vec3(1., .70, .30), e = vec3(1., .96, .80); return x < .22 ? mix(a, b, x / .22) : x < .5 ? mix(b, c, (x - .22) / .28) : x < .78 ? mix(c, d, (x - .5) / .28) : mix(d, e, (x - .78) / .22); }
    void main() { float z = 1. - .035 * (1. - exp(-t * .5)), w = smoothstep(.0, .7, t); vec2 u = (uv_ - vec2(.5, .5)) * z + .5; vec3 c = texture2D(map, u).rgb; float y = dot(c, vec3(.30, .56, .14)); y = clamp((y - .04) * 1.12, 0., 1.); vec3 p = mix(ramp(y), c * vec3(1.12, .92, .92), .22);
      c = mix(c, p, w * .92); vec2 g = floor(uv_ * vec2(asp, 1.) * 620.); c += (h(g + floor(mod(t, 9.) * 12.) * 13.) - .5) * .075 * w; vec2 v = uv_ - .5; c *= 1. - dot(v, v) * .7 * w; c += exp(-t * 9.) * vec3(1., .93, .84); gl_FragColor = vec4(c, 1.); }`, { asp: 1.6 }); }
}
