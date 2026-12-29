// The live pictures of the F-14A: the round-the-jet screen, and in one small picture the weapons window and the strips of both engines. The big attitude screen is drawn by the graphics chip (cockpit14.js).
import { Screens37 } from './pit37_screens.js';
const q = (x, y, w, h) => [x / 512, 1 - (y + h) / 256, w / 512, h / 256];
export class Screens14 extends Screens37 {
  constructor() { super(); this.cells = { wpn: q(0, 0, 192, 224), tape: q(200, 0, 304, 178) }; this.eng = [.7, .7, .4, .4, .3, .3]; }
  // two strips each for turns, heat and fuel, as tall lit columns between their scales
  little(t, S) { const x = this.small.g; x.fillStyle = '#060707'; x.fillRect(200, 0, 304, 178); x.textBaseline = 'middle'; x.textAlign = 'center';
    [['RPM', 105], ['TIT', 12], ['FF', 12]].forEach(([n, top], i) => { const X = 200 + 52 + i * 100; x.fillStyle = '#dfe2d8'; x.font = '700 21px "Saira Condensed"'; x.fillText(n, X, 164); x.font = '600 14px "Saira Condensed"'; for (let k = 0; k <= 5; k++) { const y = 146 - k * 26; x.fillRect(X - 5, y - 1, 10, 2); if (k % 2 === 0) x.fillText(String(Math.round(top * k / 5)), X, y - 9); } for (const s of [0, 1]) { const v = Math.max(0, Math.min(1, this.eng[i * 2 + s])), px = X + (s ? 12 : -30); x.fillStyle = '#181a1a'; x.fillRect(px, 14, 18, 134); x.fillStyle = v > .93 ? '#ff6a48' : '#f0efe2'; x.fillRect(px, 148 - 134 * v, 18, 134 * v); } });
    super.little(t, S); }
}
