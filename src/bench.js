// The speed test: five short flights along the same path every time, then one still picture with parts of the world left out in turn, to see what each of them costs.
// Nothing of the player's own is touched: main.js puts everything away before and brings it back after (hold, release), and writes nothing down in between.
import * as THREE from 'three'; import { FIELDS, land } from './game/places.js'; import { floorAt } from './game/flight.js';
const V = THREE.Vector3, SHORT = /[?&]short/.test(globalThis.location?.search || ''), WARM = SHORT ? .3 : 4, TIME = SHORT ? 1 : 11;
export const SCENES = [
  { n: 'Low over the city', id: 'stadium', day: 'noon' },
  { n: 'Big fight at the bridge', id: 'bridge', day: 'sunset', at: 'bridge', r: 750, y: 330, shoot: 1.6 },
  { n: 'Explosions close by', id: 'bridge', day: 'noon', at: 'bridge', r: 430, y: 215, boom: .8 },
  { n: 'In the cockpit', id: 'port', day: 'sunset', cock: true },
  { n: 'Night at the airfield', id: 'airport', day: 'night', at: 'airport', r: 750, y: 330, shoot: 1.6 },
];
const sorted = (L) => L.slice().sort((a, b) => a - b), at = (L, k) => (L.length ? L[Math.min(L.length - 1, Math.floor(L.length * k))] : 0), mean = (L) => (L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0);
const middle = (L) => { const q = sorted(L), n = Math.floor(q.length / 4); return mean(q.slice(n, q.length - n)); };
// what the pictures of one flight say. gaps in seconds, want: how long one may take
// How the times between two pictures are spread, in ms: at 60 nearly all belong into the third part. 11 and 22 by turns, or 11, 11, 28, mean that the browser's beat is not the screen's.
const BEATS = [8, 14, 19.5, 25, 1e9], spread = (L) => BEATS.map((b, i) => L.filter((x) => x >= (BEATS[i - 1] || 0) && x < b).length / Math.max(1, L.length) * 100), spreadOf = (A, k = 'beat') => A[0]?.[k] ? BEATS.map((_, i) => Math.round(mean(A.map((s) => s[k]?.[i] || 0)))).join(' ') : '';
// The Deck's window can also tell when each picture really was on the screen (deck/main.cjs, 'shown'): seen. That is what an eye gets; the gaps above are only when the game was called.
const told = (what) => Promise.race([window.deck?.shown ? window.deck.shown(what) : [], new Promise((ok) => setTimeout(ok, 4000, []))]).then((L) => (Array.isArray(L) ? L : []), () => []), seenOf = (L, want) => (L.length > 60 ? { seen: spread(L), miss: L.filter((x) => x > want * 1400).length / L.length * 100 } : {});
export function judge({ gaps, own, chip, lines, want }) {
  const g = sorted(gaps), n = Math.max(1, Math.round(g.length * .01)), sum = gaps.reduce((a, b) => a + b, 0);
  return { fps: g.length / (sum || 1), low: 1 / (mean(g.slice(-n)) || 1), worst: at(g, 1) * 1000, late: gaps.filter((x) => x > want * 1.4).length / Math.max(1, gaps.length) * 100, chip: at(sorted(chip), .5), chip9: at(sorted(chip), .9), own: at(sorted(own), .5), own9: at(sorted(own), .9), lines: mean(lines), least: Math.min(...lines), beat: spread(gaps.map((x) => x * 1000)) };
}
const n1 = (x) => (Math.round(x * 10) / 10).toFixed(1), n0 = (x) => String(Math.round(x));
// the pictures on the screen itself, all flights together, the late ones of each flight, the cockpit once more with calls left out (the way of 0.16.1), and how the timing went about it at the start and the end of each flight
const seenLine = (R) => (R.D ? [`CALLS ${R.D.join(' ')}`] : []).concat(R.A[0]?.seen ? [`SEEN ${spreadOf(R.A, 'seen')} MISS ${R.A.map((s) => n1(s.miss || 0)).join(' ')}`] : [], R.C ? [`KEEP ${n1(R.C.fps)} ${spreadOf([R.C])}${R.C.seen ? ' SEEN ' + spreadOf([R.C], 'seen') + ' MISS ' + n1(R.C.miss) : ''}`] : [], R.W ? [`WAY ${R.W.join(' ')} NOW ${Math.round(performance.now() / 1000)} TOLD ${(R.news || []).map((q) => q.join('.')).join(' ')}`] : []);
// the same as one line of text, for the square code and the clipboard
export const words = (R) => [`VIPER ${R.v}`, R.dev, R.gpu, `${R.size} screen ${R.hz} limiter ${R.lim || '-'} limit ${R.limit}`, `quality ${R.q}`, `jet ${R.jet} blur ${R.blur}`, `battle ${R.war}`, ...R.A.map((s, i) => `${i + 1}: ${n1(s.fps)}fps low ${n1(s.low)} worst ${n0(s.worst)} late ${n1(s.late)}% gpu ${n1(s.chip)}/${n1(s.chip9)} cpu ${n1(s.own)}/${n1(s.own9)} lines ${n0(s.lines)}/${n0(s.least)} ${s.q} ${s.d.toFixed(2)}`), `gaps ${spreadOf(R.A)}`, ...seenLine(R), ...(R.B ? [`still ${n1(R.B.all)} gpu, ${n1(R.B.own)} cpu, ${R.B.calls} calls, ${R.B.ktris}k tris, drift ${n1(R.B.drift)}`, R.B.items.map(([k, , ms]) => `${k} ${ms === null ? '?' : n1(ms)}`).join(', ')] : [R.slow ? 'gpu clock too slow' : 'no gpu clock'])].join('\n');
// and once more, as short as it goes and only in letters a square code packs tightly, so that it stays coarse enough for any phone. The order: words() above, parts as in the list in main.js
export const code = (R) => [`VIPER ${R.v}`, `${R.dev} ${R.size} HZ${R.hz} LIM${R.lim || 0} CAP${R.limit} ${R.q} WAR${R.war} ${R.jet} BLUR${R.blur}`, ...R.A.map((s) => [n1(s.fps), n1(s.low), n0(s.worst), n1(s.late), n1(s.chip), n1(s.chip9), n1(s.own), n1(s.own9), n0(s.lines), n0(s.least), s.q, s.d.toFixed(2)].join(' ')), `GAPS ${spreadOf(R.A)}`, ...seenLine(R), ...(R.B ? [`STILL ${n1(R.B.all)} ${n1(R.B.own)} ${R.B.calls} ${R.B.ktris} ${n1(R.B.drift)}`, R.B.items.map((q) => q[2] === null ? '-' : n1(q[2])).join(' ')] : [R.slow ? 'TIMEOUT' : 'NOCHIP'])].join(' / ').toUpperCase().replace(/[^0-9A-Z $%*+\-./:]/g, '.');
export class Bench {
  constructor(h) { this.h = h; this.on = false; this.mode = ''; this.wake = null; this.last = h.read(); this.none = {}; }
  // the world stands still until the next picture
  next() { return new Promise((ok) => { this.wake = ok; }); }
  // called by the game instead of its own step whenever the test is not flying. Draws only when the still picture is being measured
  turn() { if (this.mode === 'still') this.h.times(this.reps); this.ring(); }
  ring() { const w = this.wake; this.wake = null; w?.(); }
  // the player's hands are off: only a missile now and then, and any way out ends the test
  hands(s, menu) { if (s.pause || menu?.back || menu?.menu) this.quit = true; const o = this.none; for (const k in s) o[k] = typeof s[k] === 'number' ? 0 : typeof s[k] === 'boolean' ? false : s[k]; if (this.fire) { this.fire = false; o.msl = true; } return o; }
  tap = () => { this.quit = true; };
  // before every step: the jet goes where the path says
  before(dt) {
    const { fl, c } = this.h, q = this.q; this.t += dt; c.safe = 9; c.hp = 100; const p = fl.p, d = this.d ||= new V(), t = this.t;
    if (q.at) { const a = .4 + t * .09, k = this.centre; p.set(k[0] + Math.sin(a) * q.r, Math.max(q.y, floorAt(k[0] + Math.sin(a) * q.r, k[1] + Math.cos(a) * q.r, 40) + 45), k[1] + Math.cos(a) * q.r); d.set(k[0] - p.x, -(p.y - 25) * .62, k[1] - p.z).normalize(); fl.v = 140; }
    else { const R = 950, w = .2, a = 2.2 + t * w, X = (b) => -250 + Math.sin(b) * R, Z = (b) => -250 + Math.cos(b) * R, H = (b) => { let m = 0; for (let i = 0; i < 5; i++) m = Math.max(m, floorAt(X(b + i * .05), Z(b + i * .05), 50)); return Math.max(215, m + 55); }; let y = 0; for (let i = -4; i < 5; i++) y += H(a + i * .05) / 9; p.set(X(a), y, Z(a)); const b = a + .55; d.set(X(b) - p.x, -70, Z(b) - p.z).normalize(); fl.v = R * w; }
    fl.q.setFromRotationMatrix((this.m ||= new THREE.Matrix4()).lookAt(O, d, UP)); fl.vel.copy(d).multiplyScalar(fl.v); fl.w.set(0, 0, 0); fl.axes(); fl.crash = null;
    if (q.shoot && (this.gun = (this.gun || 0) - dt) < 0) { this.gun = q.shoot; this.fire = true; }
    if (q.boom && (this.gun = (this.gun || 0) - dt) < 0) { this.gun = q.boom; const s = this.k = ((this.k || 0) + 1) % 5, x = this.centre[0] + [0, 60, -50, 30, -80][s], z = this.centre[1] + [0, -40, 60, 90, -70][s]; this.h.boom(new V(x, Math.max(0, floorAt(x, z)) + 1, z), [2.3, 1.7, 2.8, 1.7, 2.3][s]); }
  }
  // after every picture that was flown
  tick(real, own) { if (this.G) { const s = this.h.state(); this.G.gaps.push(real); this.G.own.push(own); this.G.lines.push(s.lines); this.G.q0 ||= s.q; this.G.q = s.q; this.G.d = Math.min(this.G.d, s.detail); } this.ring(); }
  // the first calls of the cockpit flight as the browser made them: ms since the date before, how old the date was, and whether a picture was drawn (Y or N). Only this shows how the beats of a device really run
  call(t, old, draw) { const C = this.calls; if (!C) return; if (this.was) C.push(`${Math.round((t - this.was) * 2) / 2}${draw ? 'Y' : 'N'}${Math.round(old)}`); this.was = t; if (C.length > 39) this.calls = null, this.raw = C; }
  heard(ms) { if (this.G) this.G.chip.push(ms); else this.S?.push(ms); }
  say(a, b = '') { let e = this.box; if (!e) { e = this.box = document.createElement('div'); e.id = 'bench'; document.body.append(e); } e.innerHTML = `<b>${a}</b><span>${b}</span>`; }
  // to the start of a flight, in fast motion and unseen, until the enemy is there. Always the same steps and the same luck, so the still picture is the same on every device
  async ready(q) { this.q = q; this.mode = 'wait'; this.G = this.S = null; this.t = this.gun = this.k = 0; document.body.classList.add('dim'); await this.next(); this.h.start(q); const f = FIELDS[q.at || 'avenue']; this.centre = land(f, 0, f.front * .5); let n = 0;
    while (n < 2400 && !this.quit) { for (let i = 0; i < 60; i++, n++) { this.before(1 / 60); this.t = 0; this.h.step(1 / 60); } if (n > 600 && this.h.c.targets.some((t) => t.type === 'ground' && t.hp > 0)) break; await this.next(); }
    document.body.classList.remove('dim'); }
  async run() {
    if (this.on) return; const h = this.h; this.on = true; this.quit = false; this.mode = 'wait'; const R = h.hold(), A = R.A = []; if (h.touch()) setTimeout(() => this.on && addEventListener('pointerdown', this.tap), 600); const luck = Math.random; let seed = 7; const lucky = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    try {
      for (const [i, q] of SCENES.entries()) { seed = 7 + i; Math.random = lucky; this.say(`Speed test, ${i + 1} of ${SCENES.length + 1}`, `${q.n}. Hands off, please. ${h.out()} stops it`); await this.ready(q); if (this.quit) return; this.mode = 'run'; h.go();
        const wait = async (s) => { const e = this.t + s; let c = performance.now(); while (this.t < e && !this.quit) { await this.next(); if (performance.now() - c > s * 4000) break; } }; await wait(WARM); if (this.quit) return; const G = this.G = { gaps: [], own: [], chip: [], lines: [], q0: '', q: '', d: 1 }; await told('on'); G.gaps.length = 0; const w0 = h.state().way; if (q.cock) { this.was = 0; this.calls = []; } await wait(TIME); this.G = null; const S = await told('off'); (R.W ||= []).push(w0 + (h.state().way === w0 ? '' : '-' + h.state().way)); if (this.quit) return; A.push({ ...judge({ ...G, want: h.want() }), ...seenOf(S, h.want()), q: G.q0 === G.q ? G.q : G.q0 + '-' + G.q, d: G.d });
        if (q.cock && window.deck?.shown) { h.every(true); await wait(2); const E = this.G = { gaps: [], own: [], chip: [], lines: [], q0: '', q: '', d: 1 }; await told('on'); E.gaps.length = 0; await wait(6); this.G = null; const S2 = await told('off'); h.every(false); if (this.quit) return; const J = judge({ ...E, want: h.want() }); R.C = { fps: J.fps, beat: J.beat, ...seenOf(S2, h.want()) }; } }
      if (this.raw) R.D = this.raw; this.raw = this.calls = null; R.hz = h.state().hz; R.news = h.state().news.slice(-8); R.lim = h.state().lim; if (h.clock()) { R.B = await this.parts(); R.slow = !R.B; } if (this.quit) return; h.write(R); this.last = R;
    } finally { h.every(false); told('end'); removeEventListener('pointerdown', this.tap); Math.random = luck; this.mode = ''; this.G = this.S = null; this.on = false; this.box?.remove(); this.box = null; document.body.classList.remove('dim'); h.release(!this.quit); }
  }
  // one still picture, medium quality at full sharpness, drawn three times or more for every one that is shown, so that the chip runs at full speed and can be compared
  async parts() {
    const h = this.h; let seed = 11; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; this.say(`Speed test, ${SCENES.length + 1} of ${SCENES.length + 1}`, `What costs how much. The picture stands still here. ${h.out()} stops it`); await this.ready(SCENES[1]); if (this.quit) return null; const full = h.medium(); for (let i = 0; i < 420; i++) { this.before(1 / 60); h.step(1 / 60); } this.mode = 'still'; this.reps = 3;
    const look = async (skip = 4, n = 8) => { if (SHORT) { skip = 0; n = 1; } this.S = []; const t = performance.now(); while (this.S && this.S.length < skip + n && !this.quit && performance.now() - t < (SHORT ? 60000 : 4000)) { if (h.pressed()) this.quit = true; await this.next(); } const L = this.S.slice(skip); return L.length > (SHORT ? 0 : 3) ? middle(L) : 0; };
    const first = await look(10, 6); if (!first || this.quit) return null; this.reps = SHORT ? 1 : Math.max(3, Math.min(9, Math.ceil(2 * full / first))); await look();
    // each part against the whole picture just before and just after it, once down the list and once up again, so that a chip that slowly gets warm does not blame one of them
    const B = [], tell = h.told(), P = h.list().map(([k, n, off]) => ({ k, n, off, L: [] })), turn = async (Q) => { let was = await look(); B.push(was); for (let i = 0; i < Q.length; i += 2) { const two = Q.slice(i, i + 2), got = []; for (const q of two) { const back = q.off(); got.push(await look()); back(); if (this.quit) return; } const now = await look(); B.push(now); two.forEach((q, j) => { if (got[j] && was && now) q.L.push((was + now) / 2 - got[j]); }); was = now; } }; await turn(P); if (!SHORT && !this.quit) await turn(P.slice().reverse()); if (this.quit) return null;
    const G = B.filter(Boolean), D = P.filter((q) => q.L.length > 1).map((q) => Math.abs(q.L[0] - q.L[1]) / 2); return { all: mean(G), own: tell.own, calls: tell.calls, ktris: tell.ktris, drift: D.length ? mean(D) : 0, items: P.map((q) => [q.k, q.n, q.L.length ? mean(q.L) : null]) };
  }
  // the page with the numbers
  page({ p, menu, row, head, el, back }) {
    head('Speed test'); const R = this.last, put = (e) => p.insertBefore(e, menu); if (!R) put(el('p', 'sub', 'Flies five short fights by itself, then checks what costs how much. It takes about two and a half minutes. ' + this.h.out() + ' stops it at any time. Your sortie, your war and your funds stay as they are.'));
    else { const late = mean(R.A.map((s) => s.late)), box = put(el('div', 'bn')), L = box.appendChild(el('div')); L.append(el('p', 'sum', `<b>${n1(100 - late)}%</b> of the pictures came on time${R.A[0]?.seen ? `, <b>${n1(100 - mean(R.A.map((s) => s.miss || 0)))}%</b> seen on time on the screen` : ''} <small>${R.v}, ${R.name}, ${R.dev}, ${R.size}, screen ${R.hz || '?'}${R.lim ? ', limiter ' + R.lim : ''}, limit ${R.limit}, ${R.q}</small>`), el('table', '', `<tr><th></th><th>FPS</th><th>Slowest 1%</th><th>Late</th><th>Graphics ms</th><th>Processor ms</th><th>Fewest lines</th></tr>` + R.A.map((s, i) => `<tr class="${s.late > 3 ? 'bad' : s.late > .7 ? 'so' : ''}"><td>${SCENES[i].n}</td><td>${n1(s.fps)}</td><td>${n0(s.low)}</td><td>${n1(s.late)}%</td><td>${s.chip ? n1(s.chip) + ' <i>/ ' + n1(s.chip9) + '</i>' : '?'}</td><td>${n1(s.own)} <i>/ ${n1(s.own9)}</i></td><td>${n0(s.least)}</td></tr>`).join('')));
      if (R.B) { const M = Math.max(...R.B.items.map((q) => q[2] || 0), .1); L.append(el('p', 'sum two', `One picture takes the graphics chip <b>${n1(R.B.all)} ms</b>. Time saved without: <small>give or take ${n1(R.B.drift)} ms</small>`), el('div', 'parts', R.B.items.map(([, n, ms]) => `<span style="--k:${Math.max(0, ms || 0) / M}">${n}<b>${ms === null ? '?' : n1(Math.max(0, ms))}</b></span>`).join(''))); }
      const Q = box.appendChild(el('div', 'qr')); if (R.slow) L.append(el('p', 'sum two', 'The graphics chip gave no times for the second part.')); import('qrcode-generator').then(({ default: make }) => { const q = make(0, 'M'); q.addData(code(R), 'Alphanumeric'); q.make(); Q.innerHTML = q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }) + '<p>Take a photo of this page and send it, or scan the square and send the text. Two times in one column: usual, and in heavy moments.</p>'; }).catch(() => {}); }
    row(R ? 'Test again' : 'Start', () => this.begin(), 'main'); if (R && navigator.clipboard && !window.deck) { const b = row('Copy the numbers', () => navigator.clipboard.writeText(words(R)).then(() => { b.textContent = 'Copied'; }, () => {})); } row('Back', back); }
}
const O = new V(), UP = new V(0, 1, 0);
