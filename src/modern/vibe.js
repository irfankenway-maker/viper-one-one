// The style of the whole game. 'modern': a serious war film of today (the rule). 'retro': the summer of 1986, as it was before.
// Everything that looks or sounds different asks here. The class on <html> does the same for the style sheets; index.html sets it before the first picture.
import './fonts.css'; import './modern.css';
export const vibe = { modern: true };
// what each style changes in the settings of the display. The player may change them within a style, and each style remembers its own
export const KIT = { modern: { neo: 'off', hcol: 'steel', hsty: 'plain', era: false }, retro: { neo: 'sign', hcol: 'green', hsty: 'led', era: true } };
const kit = (s) => Object.fromEntries(Object.keys(KIT.modern).map((k) => [k, s[k]]));
// saved settings from before there was a choice: they were made for the eighties, and are kept for them
export function readVibe(set, raw) { if (!KIT[raw.vibe]) { set.kits = { retro: { ...KIT.retro, ...kit({ ...KIT.retro, ...raw }) } }; set.vibe = 'modern'; Object.assign(set, KIT.modern); } set.kits = set.kits && typeof set.kits === 'object' ? set.kits : {}; dress(set.vibe); }
export function change(set, was) { set.kits[was] = kit(set); Object.assign(set, KIT[set.vibe], set.kits[set.vibe]); dress(set.vibe); }
export function dress(v) { vibe.modern = v !== 'retro'; const e = document.documentElement.classList; e.toggle('modern', vibe.modern); e.toggle('retro', !vibe.modern); }
// letters for everything that is drawn: narrow ones for signs and numbers, wide ones for titles
export const face = () => vibe.modern ? '"IBM Plex Sans Condensed", "Saira Condensed", system-ui, sans-serif' : '"Saira Condensed", system-ui, sans-serif';
export const wide = (w, s) => `${w} ${s}px "Archivo Wide", "Saira Condensed", sans-serif`;
export const fonts = () => Promise.all(['500 20px "IBM Plex Sans Condensed"', '600 20px "IBM Plex Sans Condensed"', '700 20px "IBM Plex Sans Condensed"', '700 20px "Archivo Wide"'].map((f) => document.fonts.load(f))).catch(() => {});
