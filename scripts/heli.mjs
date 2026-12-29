// Pictures of a helicopter on its bench: PORT=… ID=apache TOD=noon node scripts/heli.mjs out.png '{json}' [out2.png '{json}' …]
import { launch } from './shoot.mjs';
const b = await launch(), c = await b.newContext({ viewport: { width: 1280, height: 800 } }), p = await c.newPage(); p.on('pageerror', (e) => console.log('ERROR', e.message)); p.on('console', (m) => { if (m.type() === 'error' || /THREE|WebGL/.test(m.text())) console.log(m.text().slice(0, 700)); });
await p.goto(`http://localhost:${process.env.PORT || 5311}/heli.html?id=${process.env.ID || 'apache'}&tod=${process.env.TOD || 'noon'}${process.env.HALF ? '&half' : ''}`); await p.waitForFunction('window.ready', null, { timeout: 60000 });
const a = process.argv.slice(2); for (let i = 0; i < a.length; i += 2) { console.log(a[i].split('/').pop(), JSON.stringify(await p.evaluate((o) => o.who ? lab.pit(o) : lab.shot(o), JSON.parse(a[i + 1])))); await p.screenshot({ path: a[i] }); } await b.close();
