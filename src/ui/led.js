// Numbers and bars as on the dashboards of 1986: seven bars to a digit, with the dark ones still faintly there, and rows of small lamps.
import '../retro/led.css';
const FACE = '"DSEG7", "Saira Condensed", monospace'; let ready = false; document.fonts?.load(`700 20px ${FACE}`, '8').then((l) => { ready = l.length > 0; }, () => {});
export const lit = () => ready;
// the right end is at x. n: how many places the display has
export function led(hud, t, x, y, s, col, n = 4) {
  const g = hud.g, ls = g.letterSpacing; t = String(t); g.letterSpacing = '0px'; g.font = `700 ${s}px ${FACE}`; g.textAlign = 'right'; const all = t.includes(':') ? t.replace(/\d/g, '8').padStart(n, '8') : '8'.repeat(Math.max(n, t.length)), w = g.measureText(all).width;
  g.fillStyle = 'rgba(6,5,12,.62)'; g.fillRect(x - w - s * .28, y - s * 1.22, w + s * .52, s * 1.44); g.fillStyle = col + '.11)'; g.fillText(all, x, y); g.strokeStyle = col + '.20)'; g.lineWidth = s * .22; g.strokeText(t, x, y); g.fillStyle = col + '1)'; g.fillText(t, x, y); g.letterSpacing = ls; return w; }
// a row of n lamps. col: one colour, or a function of the place 0..1
export function lamps(g, x, y, w, h, k, n, col, off) {
  const e = w / n, gap = Math.min(e * .3, 2.2), m = Math.round(Math.min(1, Math.max(0, k)) * n), one = typeof col !== 'function'; g.fillStyle = 'rgba(6,5,12,.6)'; g.fillRect(x - 1, y - 1, w + 2, h + 2);
  if (one) { g.fillStyle = off; g.beginPath(); for (let i = m; i < n; i++) g.rect(x + i * e + gap / 2, y, e - gap, h); g.fill(); g.fillStyle = col; g.beginPath(); for (let i = 0; i < m; i++) g.rect(x + i * e + gap / 2, y, e - gap, h); g.fill(); }
  else for (let i = 0; i < n; i++) { g.fillStyle = col((i + .5) / n) + (i < m ? '1)' : '.16)'); g.fillRect(x + i * e + gap / 2, y, e - gap, h); } }
