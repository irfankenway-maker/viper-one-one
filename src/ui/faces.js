// The faces beside the radio text. Each is made once and used again, so that a line costs no new picture.
import './story.css';
const FILE = Object.fromEntries([...'VSHNMJKTWRLGUEQ'].map((w) => [w, w.toLowerCase()])), made = {};
export const face = (w) => { const k = FILE[w]; if (!k) return null; if (!made[k]) { const f = document.createElement('span'), u = new Image(); f.className = 'face'; f.setAttribute('aria-hidden', 'true'); u.src = `story/face-${k}.png`; u.alt = ''; u.decoding = 'async'; f.append(u); made[k] = f; } return made[k]; };
export const preload = () => { for (const w in FILE) face(w); };
