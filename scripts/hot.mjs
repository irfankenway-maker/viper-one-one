// A made-up Steam Deck in a hot moment: how long until pictures come on time again, and what gave way. node scripts/hot.mjs
// other: ms of the chip that nobody tells the game about: the display on top, the browser, the Deck itself.
import { Sharp } from '../src/pace.js'; import { Ease } from '../src/gfx/lod.js';
const run = (name, { chip, cpu, tell = true, cap = 0, other = 0, bound = 0 }) => {
  const s = new Sharp(), e = new Ease(); let px = 800, t = 0, gaps = [], span = 0, L = [], n = 0, frame = 0, late = 0, low = 800, lowE = 1, end = 0, tail = 0, frames = 0, told = false; const T = 1 / 60;
  while (t < 90) {
    const hot = t > 10 && t < 70, d = e.want < 1 ? .93 + .07 * (e.want - .5) * 2 : 1, wob = .94 + .12 * ((frame * 7919) % 13) / 13, c = (hot ? chip : chip * .6) * (.35 + .65 * (px / 800) ** 2) * d * wob, w = (hot ? cpu : cpu * .6) * (.8 + .2 * e.want), need = Math.max(c + other, w, hot ? bound : 0), v = Math.max(cap ? 1 / cap : T, Math.ceil(need / 1000 / T - .02) * T); frame++; t += v;
    if (tell && frame % 7 === 0) { L.push(c); if (L.length > 9) L.shift(); if (L.length > 3) told = true; } const ms = tell && L.length >= 4 ? L.slice().sort((a, b) => a - b)[Math.floor(L.length * .8)] : 0;
    if (hot) { if (v > T * 1.5) { late++; end = t; } if (t > 20) { frames++; if (v > T * 1.5) tail++; } low = Math.min(low, px); lowE = Math.min(lowE, e.want); }
    const full = cap ? 1 / cap : T; e.step(v, v, { full, chip: ms, work: w, on: true }); if (told && !ms) { gaps = []; span = 0; continue; } gaps.push(v); span += v;
    if (span >= (ms ? .4 : .8)) { if (gaps.length >= 8) { const q = s.look({ gaps, chip: ms, work: w, want: full, px, min: 440, top: 800, now: t * 1000 }); if (q !== px) { px = q; L = []; n++; } } gaps = []; span = 0; }
  }
  const share = tail / Math.max(1, frames) * 100; console.log(`${name.padEnd(38)} on time after ${end ? (end - 10).toFixed(1) : 0} s, late ${late} (${share.toFixed(1)} % later on), lines down to ${low}, detail ${lowE.toFixed(2)}, changes ${n}, at the end ${px} lines, detail ${e.want.toFixed(2)}`); return { end: end - 10, low, lowE, px, late, share, n }; };
const bad = [], need = (ok, why) => { if (!ok) bad.push(why); };
const a = run('chip too slow by a fifth', { chip: 20, cpu: 8 }), b = run('chip too slow by a half', { chip: 25, cpu: 8 }), c = run('processor too slow', { chip: 11, cpu: 18 }), d = run('fast enough', { chip: 13, cpu: 8 }), f = run('limited to 30 from outside', { chip: 10, cpu: 6, cap: 30 }),
  g = run('chip fits, but not with the rest', { chip: 14, cpu: 8, other: 4 }), h = run('the same, heavier', { chip: 18, cpu: 9, other: 4 }), i = run('something unknown is slow', { chip: 11, cpu: 8, bound: 19 }), j = run('the chip says nothing', { chip: 20, cpu: 8, tell: false }), k = run('says nothing, with the rest', { chip: 16, cpu: 8, other: 4, tell: false });
need(a.end < 2.5 && b.end < 4, 'too slow to react'); need(c.low === 800, 'lines lowered for the processor'); need(d.low === 800 && d.lowE === 1, 'changed without need'); need(f.low === 800 && f.lowE === 1, 'changed by a limiter');
need(g.share < 1 && h.share < 1, 'stays late because of what the chip does besides'); need(i.px === 800 && i.n < 14, 'lines lost for nothing'); need(j.share < 5 && k.share < 5, 'stays late without the clock of the chip');
console.log(bad.length ? 'FAILED ' + bad.join(', ') : 'ok'); process.exit(bad.length ? 1 : 0);
