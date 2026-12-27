// Tells the player that a newer version is out. On the web that is a look at version.json; on the Steam Deck the window downloads it and says when it is ready.
export const HERE = __VERSION__, DECK = !!window.deck; export const news = { v: '', ready: false, held: false };
const newer = (a, b) => { const x = String(a).split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
export function watchUpdates(tell, auto) {
  const heard = (v, ready, held) => { if (news.v === v && news.ready === ready && news.held === held) return; Object.assign(news, { v, ready, held }); tell(); };
  if (DECK) { addEventListener('deck-found', (e) => heard(e.detail, false, false)); addEventListener('deck-update', (e) => heard(e.detail, true, false)); addEventListener('deck-held', (e) => heard(e.detail, false, true)); window.deck.auto(auto); return; }
  if (!import.meta.env.PROD) return; let last = 0; const look = async () => { if (document.hidden || Date.now() - last < 6e4) return; last = Date.now(); try { const r = await fetch('version.json', { cache: 'no-store' }), v = r.ok && (await r.json()).version; if (v && newer(v, HERE)) heard(v, true, false); } catch { /* offline: ask again later */ } };
  setTimeout(look, 3000); setInterval(look, 6e5); document.addEventListener('visibilitychange', look); addEventListener('online', look);
}
// The row on the main menu: its words, a smaller line beside them, and what a press does.
export function updateRow(save) {
  if (!news.v) return null; if (DECK && news.held) return ['Download the update', `Version ${news.v}`, () => { news.held = false; window.deck.get(); }]; if (DECK && !news.ready) return ['Downloading the update', `Version ${news.v}, keep playing`, () => {}];
  return ['Restart and update', `Version ${news.v} is ready`, () => { save(); if (DECK) window.deck.restart(); else location.reload(); }];
}
