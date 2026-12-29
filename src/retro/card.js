// The title of the film as you arrive over the target: big chrome letters and the place in pink neon, while the jet already flies. Nothing waits for it.
import { lettering } from './poster.js'; import { title } from './sounds.js';
const CITY = { city: 'Port Meridian', desert: 'Hadar Basin', snow: 'The far north', jungle: 'The islands', canyon: 'The canyon', farm: 'The farmland', singapore: 'Singapore' };
export class Card {
  constructor(box) { this.box = box; }
  show(m, audio) { this.hide(); if (!m) return; const b = this.box, h = new Date().getHours(); b.innerHTML = `<i></i>${lettering(m)}<p></p><small></small>`; b.querySelector('p').textContent = m.free ? 'Free flight' : m.place || CITY[m.map || 'city'] || ''; b.querySelector('small').textContent = `${CITY[m.map || 'city'] || ''}  1986  ${String(h).padStart(2, '0')}00 hours`; b.hidden = false; this.t = [setTimeout(() => title(audio), 350), setTimeout(() => this.hide(), 4200)]; }
  hide() { for (const t of this.t || []) clearTimeout(t); this.t = null; this.box.hidden = true; this.box.textContent = ''; }
}
