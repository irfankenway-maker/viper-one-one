import './retro.css'; import './neon.css'; import { vibe } from '../modern/vibe.js'; import { recon, where, plainName } from '../modern/recon.js';
// Every sortie is a film. poster(mission) gives back an element: a picture taken in the game (scripts/posters.mjs, tools/posters.py), and the
// lettering a film from 1986 would have had. It only needs { id, name, place, map }, so any page can hang one up.
// Two sorties are about people being brought to safety: those keep a straight face.
const T = {
  bridge: ['One bridge. One pilot. No brakes.', 'The toll was never this high'], port: ['The tide is out. So is his patience.', 'Bring a towel'], power: ['He came to turn the lights out.', 'Electricity bill not included'],
  stadium: ['Everyone goes home.', '', 1], rail: ['The 5:15 has been cancelled.', 'Permanently'], airport: ['Final boarding call.', 'Please keep your seat belts fastened'],
  refinery: ['No smoking. Too late.', 'Filmed at a safe distance. Mostly'], highway: ['Speed limit: Mach 1.', 'He did not signal'], airstrip: ['Sand gets everywhere. So does he.', 'No camels were bothered'],
  coldvault: ['Revenge is served at minus thirty.', 'Wear a scarf'], whiteroad: ['Bring them through the snow.', '', 1], thinair: ['They never saw him coming. He made sure of it.', 'Radar love not guaranteed'],
  lowtide: ['Paradise has a problem.', 'It has a callsign too'], redearth: ['Welcome to the jungle strip.', 'Mosquitoes played themselves'], cloudline: ['Every cloud has a Viper lining.', 'Umbrella sold separately'],
  floodgate: ['Hold the dam. Hold your breath.', 'Mind the spillway'], copperking: ['Dig deep. Fly lower.', 'Hard hats recommended'], redwall: ['He took the scenic route.', 'Wingspan: ten metres. Canyon: eleven'],
  furrow: ['You reap what he sows.', 'The scarecrow did his own stunts'], ninemile: ['Nine miles. Nine lives. One left.', 'Fuel stop not included'], groundmist: ['Something is out there. It is him.', 'Best seen at breakfast'],
  colossus: ['Six engines. One big mistake.', 'The bigger they are'], leviathan: ['The sea has teeth.', 'Not suitable for swimmers'], broodwing: ['Mother is home.', 'And she brought the children'], goliath: ['He forgot his sling. He brought missiles.', 'Based on an old story'],
  skybreaker: ['It shoots at the moon. He is in the way.', 'Ear protection advised'], sovereign: ['The navy got lost. Upwards.', 'No anchors were dropped on extras'], moonliner: ['Last dance above the city.', 'No smoking on set'], cinder: ['The best of them against the best of us.', 'No rematch'], raid: ['Knock, knock.', 'A different ending every time'], nightraid: ['The night has a new owner.', 'In glorious green and black'],
  apache: ['Hold on. He is on his way.', 'And he is bringing the loud one'], hammer: ['Low, loud, and right on time.', 'The loud one is back'],
  h_sabil: ['Nobody walks home from here.', '', 1], h_city: ['Low rent. Low flying.', 'Mind the chimneys'], h_velm: ['Nobody is left behind.', '', 1], h_quay: ['He came for the beach.', 'Towels not returned'], h_hesk: ['The tomatoes must live.', 'Most of them did'],
  free_city: ['No orders. No clock. No parking.', 'Roof seats available'], free_desert: ['A thousand miles of nobody to complain.', 'Sunscreen by Skywatch'], free_snow: ['Fresh powder.', 'Skis not required'], free_jungle: ['Island hopping, the loud way.', 'Coconuts at own risk'], free_canyon: ['Because it is there. And it is narrow.', 'Do not try this at work'], lioncity: ['The lion has claws.', 'Now with infinity pool'], redisland: ['One island. One pilot. All afternoon.', 'Bring lunch'], fourbases: ['They took his parking space.', 'All four of them'], blackout: ['Somebody turned off the lights. He turned on the burner.', 'Best seen after dark'], eastgate: ['Now boarding.', 'All flights on time'], nightshift: ['He works nights.', 'Overtime not paid'],
  free_singapore: ['One island. Every street.', 'No chewing gum'], free_farm: ['Fields of glory. Mind the cows.', 'The cows were fine'] };
const MAPS = { city: ['He owns the sky over Port Meridian.', 'Now showing'], desert: ['Hotter than July.', 'Drink water'], snow: ['Cold front. Hot engine.', 'Wear a scarf'], jungle: ['Trouble in paradise.', 'Bring a towel'], canyon: ['Low is a way of life.', 'Mind the walls'], farm: ['The harvest is loud this year.', 'The cows were fine'], singapore: ['The lion has claws.', 'Extra chilli'] };
const has = new Set(Object.keys(T)), PIC = import.meta.env.BASE_URL + 'posters/';
export const sheet = () => vibe.modern ? 'recon' : 'posters';   // the folder of the pictures
export const pic = (m) => vibe.modern && !m.patrol ? m.id : has.has(m.id) ? m.id : 'free_' + (m.map || 'city');
export const tagline = (m) => T[m.id] || MAPS[m.map || 'city'] || MAPS.city;
const title = (m) => (m.free ? m.place : m.name).toUpperCase();
// one word in one line, more words in two lines of about the same length; the size follows the longest
const lines = (t) => { const w = t.split(' '); if (w.length < 2) return [t]; let best = null; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), n = Math.max(a.length, b.length); if (!best || n < best[0]) best = [n, a, b]; } return best.slice(1); };
export const lettering = (m) => { const L = lines(title(m)), n = Math.max(...L.map((l) => l.length)); return `<h3 class="chrome" style="--n:${n}">${L.map((l) => `<span>${l}</span>`).join('')}</h3>`; };
export const billing = (m) => { const [, joke, calm] = tagline(m), heli = m.heli || m.id === 'apache'; return `<small>${calm ? `<b>Viper One-One</b> and <b>Skywatch</b> in <b>${m.name}</b><br>For everyone on that road` : `<b>Viper One-One</b> in <b>${title(m)}</b> with the voice of <b>Skywatch</b><br>Filmed on location: ${m.place}. ${heli ? 'Rotors by the ground crew' : 'Hair by helmet'}. ${joke}`}</small>`; };
export function poster(m) {
  if (vibe.modern) return recon(m, pic(m));
  const e = document.createElement('figure'), id = pic(m); e.className = 'poster'; e.dataset.id = m.id; e.setAttribute('aria-hidden', 'true');
  e.innerHTML = `<i class="sunset"></i><img alt="" decoding="async" src="${PIC}${id}.webp"><p>${tagline(m)[0]}</p>${lettering(m)}${billing(m)}<i class="shine"></i>`;
  const g = e.querySelector('img'); g.onerror = () => g.remove(); return e;
}
// a frame on a page that changes its poster with the choice under the finger
export function wall(page) { const w = document.createElement('div'); w.className = 'wall'; page.append(w); page.classList.add('cinema'); let id = null, t = 0;
  return (m) => { if (!m || m.id === id) return; const first = id === null; id = m.id; clearTimeout(t); t = setTimeout(() => { for (const o of w.children) { o.classList.add('off'); setTimeout(() => o.remove(), 260); } w.append(poster(m)); }, first ? 0 : 70); }; }
// the last page before take-off is a poster too, with the real jet in it
export function live(page, m) { const d = document.createElement('div'); d.className = 'liveposter'; d.setAttribute('aria-hidden', 'true'); if (vibe.modern) { d.innerHTML = '<h3></h3><p></p>'; d.children[0].textContent = plainName(m); d.children[1].textContent = where(m); } else d.innerHTML = `<p>${tagline(m)[0]}</p>${lettering(m)}${billing(m)}`; page.append(d); page.classList.add('livepg'); }
