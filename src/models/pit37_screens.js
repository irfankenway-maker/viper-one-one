// The live screens of the Su-37: the green radar, and in one small picture the window with weapons, flares and target.
// The radar's drawing is the F/A-18E's: the same green lines, the same marks.
import { metres } from '../ui/metres.js'; import { Screens } from './pit_screens.js'; import { Screens18 } from './pit18_screens.js';
const text = (x, s, X, Y, k = 20, al = 'center', w = 600) => { x.font = `${w} ${k}px "Saira Condensed"`; x.textAlign = al; x.textBaseline = 'middle'; x.fillText(s, X, Y); };
const G = '#6dffa0', DG = 'rgba(109,255,160,.42)', q = (x, y, w, h) => [x / 512, 1 - (y + h) / 256, w / 512, h / 256];
export class Screens37 extends Screens {
  constructor() { super(); this.mfd.length = 1; this.cells = { wpn: q(0, 0, 192, 224) }; }
  little(t, { fl, c }) { const x = this.small.g, sp = c.arms[c.sp], cur = c.cur, rows = [['MSL', c.ammo.msl], [(sp?.short || '').slice(0, 6), c.ammo[sp?.id] ?? 0], ['FLARE', c.flareN]]; x.fillStyle = '#020a06'; x.fillRect(0, 0, 192, 224); x.strokeStyle = DG; x.lineWidth = 2; x.beginPath(); for (const y of [44, 88, 132]) { x.moveTo(8, y); x.lineTo(184, y); } x.stroke(); rows.forEach(([a, b], i) => { x.fillStyle = G; text(x, a, 12, 24 + i * 44, 27, 'left'); x.fillStyle = '#eaffef'; text(x, String(b), 180, 24 + i * 44, 34, 'right', 700); });
    x.fillStyle = cur ? '#eaffef' : G; text(x, cur ? metres(cur.p.distanceTo(fl.p)) : 'NO TGT', 96, 158, 32, 'center', 700); x.fillStyle = x.strokeStyle = G; const k = cur ? Math.min(1, c.seek(cur)) : 0; x.strokeRect(12, 188, 168, 18); x.fillRect(15, 191, 162 * k, 12); this.small.t.needsUpdate = true; }
  draw(n, t, S, aoa, hd) { const k = n % 8; if (k === 0) { this.radar(this.mfd[0].g, t, S, hd); this.mfd[0].t.needsUpdate = true; } else if (k === 4) this.little(t, S); }
}
for (const k of ['radar', 'keys', 'ink']) Screens37.prototype[k] = Screens18.prototype[k];
