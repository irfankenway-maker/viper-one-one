// Plays the menus with a controller, the way a thumb does: PORT=5311 node scripts/pad.mjs [menu|fly]; without a word it does both
import { launch, open } from './shoot.mjs'; const part = process.argv[2]; let bad = 0; const ok = (n, v, x = '') => { console.log(v ? 'ok  ' : 'FAIL', n, x); if (!v) bad++; }, b = await launch();
try { const [p, e] = await open(b, `http://localhost:${process.env.PORT || 5311}/?test&mute&nowarm`, 320, 200);
  await p.addInitScript(() => { window.pd = { axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), connected: true, id: 'test', mapping: 'standard', index: 0 }; navigator.getGamepads = () => [window.pd]; });
  await p.reload(); await p.waitForFunction('window.ready', null, { timeout: 80000 });
  const now = () => p.evaluate(() => ({ page: v.ui.page, i: v.ui.i, n: v.ui.items.length, state: v.state, text: v.ui.items[v.ui.i]?.textContent || '' }));
  const tap = async (i) => { await p.evaluate(async (i) => { const fr = async (n) => { while (n--) await new Promise(requestAnimationFrame); }; pd.buttons[i] = { pressed: true, value: 1 }; await fr(5); pd.buttons[i] = { pressed: false, value: 0 }; await fr(4); }, i); return now(); };
  const to = async (word) => { let s = await now(); for (let k = 0; k < s.n + 1 && !s.text.startsWith(word); k++) s = await tap(13); return s; };
  let s = await now(); if (part !== 'fly') { const seen = []; for (let k = 0; k < s.n; k++) { seen.push(s.i); s = await tap(13); } ok('down reaches every row of the menu, one at a time', new Set(seen).size === seen.length && s.i === seen[0], seen.join());
  await to('Settings'); s = await tap(0); ok('A opens the settings', s.page === 'settings', s.page); const rows = []; for (let k = 0; k < s.n; k++) { rows.push(s.i); s = await tap(13); } ok('down reaches every setting', new Set(rows).size === rows.length, rows.join()); s = await tap(1); ok('B goes back', s.page === 'title', s.page); }
  if (part !== 'menu') {
  await to('Single sortie'); s = await tap(0); ok('A opens the sorties', s.page === 'sorties', s.page); s = await tap(0); ok('A opens the weapons', s.page === 'arms', s.page); s = await to('Take off'); s = await tap(0); await p.waitForTimeout(1500); s = await now(); ok('A takes off', s.state === 'fly', s.text + ' ' + s.state);
  s = await tap(9); ok('Start pauses', s.state === 'pause', s.state); s = await tap(0); ok('A flies on', s.state === 'fly', s.state); }
  const bad_ = e.filter((x) => !/KHR_par/.test(x)); ok('no errors', !bad_.length, bad_.slice(0, 3).join(' | '));
} finally { await b.close(); } process.exitCode = bad ? 1 : 0;
