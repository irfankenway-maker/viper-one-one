import { vibe, wide } from '../modern/vibe.js';
// The words for several kills in one go, painted once each and then only laid over the picture.
const L = [[2, 'Radical', 'DOUBLE'], [3, 'Tubular', 'TRIPLE'], [4, 'Bodacious', 'FOUR UP'], [5, 'Gnarly', 'FIVE ALIVE'], [6, 'Most excellent', 'SIX PACK'], [7, 'Totally', 'AWESOME'], [9, 'Righteous', 'RAMPAGE'], [11, 'To the max', 'UNREAL'], [14, 'Somebody stop', 'THIS GUY']];
const row = (n) => { let i = 0; while (i + 1 < L.length && L[i + 1][0] <= n) i++; return i; }, made = new Map();
export const WORDS = (n) => L[row(n)];
const PLAIN = ['', '', 'Double kill', 'Triple kill'];
function plainArt(n, k) { const key = `m${n}|${k.toFixed(2)}`; if (made.has(key)) return made.get(key); if (made.size > 12) made.delete(made.keys().next().value); const t = PLAIN[n] || `${n} kills`, c = document.createElement('canvas'), g = c.getContext('2d'), S = 27 * k; g.font = wide(700, S); c.width = Math.ceil(g.measureText(t).width + S); c.height = Math.ceil(S * 1.9); g.font = wide(700, S); g.shadowColor = 'rgba(8,10,11,.9)'; g.shadowBlur = S * .3; g.fillStyle = '#f4f3ec'; g.fillText(t, S * .5, S * 1.3); g.fillText(t, S * .5, S * 1.3); made.set(key, c); return c; }
export function streakArt(n, k) {
  if (vibe.modern) return plainArt(n, k);
  const i = row(n), key = `${i}|${n}|${k.toFixed(2)}`; if (made.has(key)) return made.get(key); if (made.size > 12) made.delete(made.keys().next().value);
  const [, a, b] = L[i], c = document.createElement('canvas'), g = c.getContext('2d'), S = 40 * k, B = `400 ${S}px "Saira Stencil One", sans-serif`, Y = `400 ${S * .74}px Yellowtail, cursive`; g.font = B; const w = g.measureText(b).width, wx = g.measureText('x' + n).width * .8; c.width = Math.ceil(w + wx + S * 1.6); c.height = Math.ceil(S * 2.5);
  const x = S * .4, y = S * 1.92, f = g.createLinearGradient(0, y - S * .74, 0, y); for (const [p, q] of [[0, '#fff'], [.22, '#d9f1ff'], [.46, '#5aa8ee'], [.52, '#2b0f45'], [.56, '#c6316f'], [.8, '#ff9a56'], [1, '#ffe9b8']]) f.addColorStop(p, q);
  g.lineJoin = 'round'; g.font = B; g.strokeStyle = '#14041f'; g.lineWidth = S * .20; g.strokeText(b, x, y); g.fillStyle = f; g.fillText(b, x, y); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(1, S * .022); g.strokeText(b, x, y);
  g.font = `400 ${S * .8}px "Saira Stencil One", sans-serif`; g.strokeStyle = '#14041f'; g.lineWidth = S * .18; g.strokeText('x' + n, x + w + S * .28, y); g.fillStyle = '#ffe14d'; g.fillText('x' + n, x + w + S * .28, y);
  g.font = Y; g.strokeStyle = '#2a0420'; g.lineWidth = S * .15; g.strokeText(a, x + S * .3, y - S * .78); g.shadowColor = '#ff3fa4'; g.shadowBlur = S * .35; g.fillStyle = '#ff8fce'; g.fillText(a, x + S * .3, y - S * .78); g.fillText(a, x + S * .3, y - S * .78); g.shadowBlur = 0; g.fillStyle = '#fff'; g.globalAlpha = .55; g.fillText(a, x + S * .3, y - S * .78);
  made.set(key, c); return c; }
