// The desktop and Steam Deck window. It serves the built game from its own address, so saves and offline files work as on the web.
const { app, BrowserWindow, protocol, net, session, ipcMain, powerMonitor } = require('electron'); const { spawn } = require('node:child_process'), fs = require('node:fs');
const { check, drop } = require('./update.cjs'), { dress } = require('./art.cjs'), { watch } = require('./screen.cjs'), path = require('node:path'), { pathToFileURL } = require('node:url'), root = path.join(__dirname, 'dist');
app.setName('Viper One-One'); app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required'); app.commandLine.appendSwitch('ignore-gpu-blocklist');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
const windowed = process.argv.includes('--windowed') || process.env.VIPER_WINDOWED;
if (!app.requestSingleInstanceLock()) app.quit();
else app.whenReady().then(() => {
  protocol.handle('app', (req) => { const p = path.normalize(path.join(root, decodeURIComponent(new URL(req.url).pathname))); if (p !== root && !p.startsWith(root + path.sep)) return new Response('', { status: 403 }); return net.fetch(pathToFileURL(p === root || p === root + path.sep ? path.join(root, 'index.html') : p).toString()); });
  const w = new BrowserWindow({ width: 1280, height: 800, fullscreen: !windowed, useContentSize: true, backgroundColor: '#0b1116', autoHideMenuBar: true, icon: path.join(root, 'icon-512.png'), title: 'Viper One-One', webPreferences: { backgroundThrottling: false, contextIsolation: true, sandbox: true, nodeIntegration: false, preload: path.join(__dirname, 'preload.cjs') } });
  w.removeMenu();
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); w.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) e.preventDefault(); });
  w.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && k.key === 'F11') w.setFullScreen(!w.isFullScreen()); });
  w.loadURL('app://viperoneone/' + (process.env.VIPER_QUERY || ''));
  dress({ pictures: path.join(__dirname, 'art'), word: 'viperoneone', data: app.getPath('userData') });   // its own pictures in the Steam library
  const keep = () => session.defaultSession.flushStorageData(); setInterval(keep, 4000); w.on('close', keep);   // so closing from Steam never loses a save
  // Look for a new version soon after the start, then every twenty minutes of play.
  const tell = (what, v) => { if (!w.isDestroyed()) w.webContents.executeJavaScript(`window.dispatchEvent(new CustomEvent('${what}', { detail: ${JSON.stringify(v)} }))`).catch(() => {}); };
  // How fast the Deck's screen runs right now. Its own frame limit changes that, and the browser does not notice.
  let screen = null; watch((v) => { screen = v; tell('deck-screen', v); }); w.webContents.on('did-finish-load', () => screen && tell('deck-screen', screen));
  // With "Update by itself" off in the game's settings it only looks, and downloads when the player asks for it. The choice is kept in a file, so it holds from the first second.
  const pref = path.join(app.getPath('userData'), 'updates.json'); let auto = true, last = null; const say = (what, v) => { last = [what, v]; tell(what, v); }; try { auto = JSON.parse(fs.readFileSync(pref, 'utf8')).auto !== false; } catch {}
  const look = async (take = auto) => { let seen; const v = await check((n) => { seen = n; say(take ? 'deck-found' : 'deck-held', n); }, take); if (v) say('deck-update', v); else if (take && seen) say('deck-found', ''); };
  setTimeout(() => look(), 4000); setInterval(() => look(), 12e5);
  // The page says this once when it is ready. A slow start can come after the news, so it hears the news again.
  ipcMain.on('auto', (_, on) => { if (last) tell(...last); if (on === auto) return; auto = on; try { fs.writeFileSync(pref, JSON.stringify({ auto })); } catch {} if (!on) drop(); setTimeout(() => look(), 1500); });
  ipcMain.on('get', () => look(true));
  // Start again as the new version: a small helper waits until this one has closed, so the two never share a save.
  ipcMain.on('restart', () => { const file = process.env.APPIMAGE; keep(); if (file) { const env = { ...process.env }; for (const k of ['APPIMAGE', 'APPDIR', 'ARGV0', 'OWD']) delete env[k]; spawn('/bin/sh', ['-c', 'n=0; while kill -0 "$1" 2>/dev/null && [ $n -lt 100 ]; do sleep .1; n=$((n+1)); done; f="$2"; shift 2; exec "$f" "$@"', 'viperoneone', String(process.pid), file, ...process.argv.slice(1)], { detached: true, stdio: 'ignore', env }).unref(); } setTimeout(() => app.quit(), 150); });
  // For the speed test only: the moments at which pictures really were on the screen, as the browser hears them from the display. One tiny note for each picture. 'on' starts, 'off' gives the gaps in ms, 'end' lets go.
  { const d = w.webContents.debugger; let ev = [], done = null, on = false; d.on('message', (_, m, p) => { if (m === 'Tracing.dataCollected') { for (const e of p.value) if (e.name === 'Display::FrameDisplayed') ev.push(e.ts); } else if (m === 'Tracing.tracingComplete') done?.(); });
    const end = async () => { if (!on) return; on = false; const over = new Promise((ok) => { done = ok; setTimeout(ok, 2500); }); await d.sendCommand('Tracing.end'); await over; done = null; };
    ipcMain.handle('shown', async (_, what) => { try { if (what === 'on') { if (!d.isAttached()) d.attach('1.3'); await end(); ev = []; await d.sendCommand('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['disabled-by-default-display.framedisplayed'], excludedCategories: ['*'] } }); on = true; return []; } await end(); if (what === 'end') { if (d.isAttached()) d.detach(); return []; } ev.sort((a, b) => a - b); return ev.slice(1).map((t, i) => (t - ev[i]) / 1000).slice(0, 4000); } catch { on = false; return []; } }); }
  ipcMain.on('quit', () => { keep(); app.quit(); });
  powerMonitor.on('resume', () => tell('deck-awake', 1));   // the Deck slept: the game opens its sound again
  app.on('second-instance', () => w.focus());
});
// Steam must not wait for a page or a graphics helper in the middle of a long picture. The save is on disk by then, and the helper holds nothing that is worth keeping.
const still = () => { for (const m of app.getAppMetrics()) if (m.type === 'GPU') try { process.kill(m.pid, 'SIGKILL'); } catch {} }; let ends = false;
app.on('before-quit', () => { if (ends) return; ends = true; session.defaultSession.flushStorageData(); /* and if this program itself is stuck behind a busy machine, a small helper ends it */ try { spawn('/bin/sh', ['-c', 'n=0; while [ $n -lt 30 ]; do sleep .1; kill -0 "$1" 2>/dev/null || exit; n=$((n+1)); done; kill -9 "$1"', 'viperoneone', String(process.pid)], { detached: true, stdio: 'ignore' }).unref(); } catch {} setTimeout(() => { still(); app.exit(0); }, 1500); }); app.on('will-quit', still);
app.on('window-all-closed', () => app.quit());
