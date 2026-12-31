// Two players, before the flight. First the mission, on one page for both; then the aircraft: both stand in the hangar at the same time, each player's own on their half,
// in the paint it will wear, and each player goes round it with the right stick.
import { vibe } from './modern/vibe.js';
import * as THREE from 'three'; import { newEye } from './world/hangar.js'; import { PAINTS } from './models/paint.js'; import { craftOf } from './game/jets.js'; import { HELIS } from './data/helis.js'; import { poster } from './retro/poster.js';
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; }, BOX = new THREE.Box3(), BS = new THREE.Vector3(17, 17, 17), COLS = 5, PIC = import.meta.env.BASE_URL;
const MAIN = ['jet', 'coat', 'arms', 'pilot', 'more', 'ready'], MORE = ['fly', 'inv', 'gun', 'msl', 'diff', 'cam', 'side', 'hcol', 'names', 'rum', 'done'], BOTH = ['tod', 'split'];
const held = () => ({ up: true, down: true, left: true, right: true, ok: true, back: true, menu: true, prev: true, next: true });
export class Lobby {
  // D: the Duo. T: its tables (what can be chosen, colours, themes)
  constructor(D, T) { this.D = D; this.G = D.G; this.T = T; this.on = false; this.page = 'pick'; this.at = 0; this.opt = -1; }
  get all() { return this.D.P.every((k) => k.in.here); }
  // what is to be seen: as long as somebody is missing, the hangar with the empty place
  get view() { return this.all ? this.page : 'join'; }
  open(page = 'pick') {
    const { D, G } = this; if (!this.on) { this.on = true; D.make(); G.indoor(); const [A, B] = D.P; G.room.enter(null, G.day.now, A.cam, A.pipe); this.out_ = G.room.guest(B.cam, B.pipe); for (const k of D.P) { k.see = newEye(); k.see.to.yaw = k.i ? -.72 : .72; k.see.yaw = k.i ? -1.5 : 1.5; k.shown = null; k.wantT = 0; } G.fit(); }
    this.page = page; this.opt = -1; for (const k of D.P) { k.sub = ''; k.row = 0; } this.tab(D.kind); this.draw(); }
  // the hangar is left: for the flight or for the main menu
  close() { if (!this.on) return; this.on = false; this.out_(); const { D, G } = this; for (const k of D.P) if (k.shown) { G.scene.add(k.shown.root); k.shown.root.removeFromParent(); k.shown.show = false; k.shown = null; } G.room.stand(null); G.room.leave(null, G.scene, D.P[0].cam, D.P[0].pipe); D.box.className = ''; D.box.innerHTML = ''; }
  // ---- the missions, jets or helicopters
  tab(kind) { const D = this.D; D.kind = kind; this.L = D.missions().map((q) => vibe.modern && !q[3].boss ? [q[0], q[1].replace(/\b[A-Z]{2}[A-Z' ]*\b/, (t) => t[0] + t.slice(1).toLowerCase()), ...q.slice(2)] : q); const i = this.L.findIndex((q) => q[0] === D.set.id); this.at = Math.max(0, i); D.set.id = this.L[this.at][0]; for (const k of D.P) k.ready = false; }
  pick(i) { this.at = i; this.opt = -1; this.D.set.id = this.L[i][0]; this.G.keep(this.D.set); }
  menus(dt) {
    const { D, G } = this; D.keysJoin(); let sig = ''; for (const k of D.P) { const was = k.in.here; k.S = k.in.poll(dt); const m = k.in.menu || {}; sig += was ? 1 : 0; if (!was || D.busy) continue; const w = this.view; if (w === 'join') { if (m.back) { k.in.leave(); G.sound('back'); } } else if (w === 'pick') this.choose(m); else this.seat(k, m); if (D.gone || D.phase !== 'lobby') break; }
    if (sig !== this.sig) { this.sig = sig; this.draw(); } if (D.gone) { D.gone = false; if (!D.busy) D.close(); return; } this.stage(dt); }
  // the mission page: whoever moves, moves it for both
  choose(m) {
    const { D, G } = this, n = this.L.length; if (m.back) { D.gone = true; return; } if (m.prev || m.next) { this.tab(D.kind === 'heli' ? 'jet' : 'heli'); this.opt = -1; G.keep(D.set); G.sound('sel'); this.draw(); return; }
    if (m.ok || m.menu) { if (m.ok && this.opt >= 0) { D.turn(D.P[0], BOTH[this.opt], 1); this.mark(); return; } G.sound('ok'); this.page = 'bay'; for (const k of D.P) { k.sub = ''; k.row = 0; k.ready = false; k.in.nav = held(); } this.draw(); return; }
    if (this.opt >= 0) { if (m.up) { if (this.opt) this.opt--; else this.opt = -1; } else if (m.down) this.opt = Math.min(BOTH.length - 1, this.opt + 1); else if (m.left || m.right) { D.turn(D.P[0], BOTH[this.opt], m.right ? 1 : -1); this.mark(); return; } else return; G.sound('move'); this.mark(); return; }
    let i = this.at; if (m.left) i--; else if (m.right) i++; else if (m.up) i -= COLS; else if (m.down) { if (Math.floor(i / COLS) === Math.floor((n - 1) / COLS)) { this.opt = 0; G.sound('move'); this.mark(); return; } i = Math.min(n - 1, i + COLS); } else return; if (i < 0 || i >= n) return; this.pick(i); G.sound('move'); this.mark(); }
  // the half of one player in the hangar
  rows(k) { return k.sub ? MORE.filter((q) => this.D.fits(q)) : MAIN.filter((q) => this.D.fits(q)); }
  seat(k, m) {
    const { D, G } = this, R = this.rows(k), id = R[k.row]; if (k.ready) { if (m.ok || m.back) { k.ready = false; G.sound('back'); this.paint(k); } return; }
    if (m.up || m.down) { k.row = (k.row + (m.down ? 1 : -1) + R.length) % R.length; G.sound('move'); this.paint(k); }
    else if ((m.left || m.right) && this.T.CHOICE[id]) { D.turn(k, id, m.right ? 1 : -1); this.paint(k); }
    else if (m.back) { G.sound('back'); if (k.sub) { k.sub = ''; k.row = MAIN.filter((q) => D.fits(q)).indexOf('more'); this.paint(k); } else { this.page = 'pick'; for (const q of D.P) { q.ready = false; q.in.nav = held(); } this.draw(); } }
    else if (m.menu || m.ok && id === 'ready') { k.sub = ''; k.row = MAIN.filter((q) => D.fits(q)).length - 1; k.ready = true; G.sound('ok'); this.paint(k); if (D.P.every((q) => q.ready && q.in.here)) D.launch(); }
    else if (m.ok) { G.sound('ok'); if (id === 'more') { k.sub = 'more'; k.row = 0; } else if (id === 'done') { k.sub = ''; k.row = MAIN.filter((q) => D.fits(q)).indexOf('more'); } else D.turn(k, id, 1); this.paint(k); } }
  // ---- the page itself
  draw() {
    const { D, T } = this, B = D.box, w = this.view; B.hidden = false; B.className = 'lobby ' + w; B.innerHTML = ''; this.cards = null; D.cols = null; this.sig = D.P.map((k) => k.in.here ? 1 : 0).join('');
    if (w === 'pick') {
      const H = el('header', 'top', `<h2>Choose a mission</h2><nav><i>${this.btn('prev')}</i><b class="${D.kind === 'heli' ? '' : 'f'}">Jets</b><b class="${D.kind === 'heli' ? 'f' : ''}">Helicopters</b><i>${this.btn('next')}</i></nav>`); B.append(H);
      const M = el('div', 'mis'), g = this.grid = el('div', 'grid'); g.style.setProperty('--c', COLS); this.cards = this.L.map(([id, n, , q], i) => { const c = el('div', 'mc' + (id === 'go' ? ' go' : ''), `<i style="background-image:url(${PIC}${D.sheet()}/${D.pic(q)}.webp)"></i><b>${id === 'go' ? 'Go on' : n}</b>${id === 'go' ? `<small>${n.replace('Go on: ', '')}</small>` : ''}`); c.style.setProperty('--i', Math.min(i, 14)); c.onclick = () => { this.pick(i); this.mark(); }; g.append(c); return c; });
      const L = el('div', 'left'); L.append(g, this.both = el('div', 'both')); const S = el('div', 'side'); this.big = el('div', 'big'); this.info = el('div', 'info'); S.append(this.big, this.info); M.append(L, S); B.append(M, el('p', 'keys', `<span><i>${this.btn('ok')}</i> Choose the aircraft</span><span><i>${this.btn('back')}</i> Main menu</span><em>Either of you can choose</em>`)); this.shown = null; this.mark(); return; }
    if (w === 'bay') { const q = this.L[this.at]; B.append(el('div', 'mchip', `<i style="background-image:url(${PIC}${D.sheet()}/${D.pic(q[3])}.webp)"></i><div><small>${q[0] === 'go' ? 'Going on' : 'Mission'}</small><b>${q[0] === 'go' ? q[1].replace('Go on: ', '') : q[1]}</b></div>`)); }
    else B.append(el('p', 'tip', 'Connect both controllers first: Steam button, Settings, Bluetooth. Hold Share and the PS button on the controller until its light flashes.'));
    const C = el('div', 'cols'); this.seats = D.P.map((k) => { const c = el('section', 'half s' + k.i); c.style.setProperty('--me', T.COL[k.i]); C.append(c); return c; }); B.append(C); for (const k of D.P) this.paint(k); }
  btn(n) { const ps = this.D.P[0].set.names === 'ps' && !this.D.P[0].in.keys; return { ok: ps ? '<u class="x"></u>' : 'A', back: ps ? '<u class="o"></u>' : 'B', prev: ps ? 'L1' : 'LB', next: ps ? 'R1' : 'RB' }[n]; }
  mark() {
    if (!this.cards) return; const { D, T } = this, q = this.L[this.at], m = q[3]; this.cards.forEach((c, i) => c.classList.toggle('f', i === this.at)); this.grid.classList.toggle('idle', this.opt >= 0); const c = this.cards[this.at], g = this.grid, y = c.offsetTop - g.offsetTop; g.scrollTop = Math.max(0, y - (g.clientHeight - c.offsetHeight) / 2);
    this.both.innerHTML = BOTH.map((id, i) => { const L = T.CHOICE[id].o, o = L.find((x) => x[0] === D.set[id]) || L[0]; return `<div class="${this.opt === i ? 'f' : ''}"><span>${T.CHOICE[id].n}</span><em><u>&lsaquo;</u>${o[1]}<u>&rsaquo;</u></em></div>`; }).join('');
    if (this.shown !== q[0]) { const first = !this.shown; this.shown = q[0]; clearTimeout(this.t); this.t = setTimeout(() => { for (const o of this.big.children) { o.classList.add('off'); setTimeout(() => o.remove(), 260); } this.big.append(poster(m)); }, first ? 0 : 80); this.info.innerHTML = `<h3>${q[0] === 'go' ? q[1] : q[1]}</h3><small>${m.place || ''}</small><p>${q[2] || ''}</p>`; } }
  paint(k) {
    const c = this.seats?.[k.i]; if (!c || this.view === 'pick') return; const { D, T } = this, id = D.jetOf(k), J = craftOf(id), here = k.in.here, o = D.P[1 - k.i], coat = D.coats(k).find((q) => q.id === D.value(k, 'coat')) || D.coats(k)[0]; c.classList.toggle('ready', k.ready); c.classList.toggle('here', here);
    let h = `<header><b>Player ${k.i + 1}</b><h3>${J.n}</h3><p><i style="background:${coat.sw}"></i>${coat.n}</p></header>`;
    if (!here) h += `<div class="join"><i></i><p>Press any button on ${o.in.here ? 'the other' : k.i ? 'the second' : 'your'} controller</p>${o.in.keys ? '' : '<small>or Enter on a keyboard</small>'}</div>`;
    else if (this.view === 'join') h += '<div class="join in"><p>You are in</p></div>';
    else {
      const R = this.rows(k), cur = R[k.row]; h += '<div class="pan">'; for (const q of R) { const C = T.CHOICE[q], f = q === cur ? ' f' : ''; if (!C) { h += `<div class="r act ${q}${f}">${{ more: 'More settings<u>&rsaquo;</u>', done: 'Back to the aircraft', ready: k.ready ? 'Ready. Waiting for the other player' : 'Ready' }[q]}</div>`; continue; }
        const L = D.list(k, q), v = D.value(k, q), at = Math.max(0, L.findIndex((x) => x[0] === v)), x = L[at]; if (q === 'coat') { h += `<div class="r paints${f}"><span>${C.n}<small>${at + 1} of ${L.length}${((n) => n ? `, ${n} more to earn` : '')(this.G.coats(id, true).length - L.length)}</small></span><div class="strip" style="--at:${at}">${L.map((z, i) => `<i class="${i === at ? 'on' : ''}" style="${Math.abs(i - at) > 6 ? '' : D.shot(id, z[0])}"></i>`).join('')}</div></div>`; continue; }
        h += `<div class="r${f}"><span>${C.n}</span><em><u>&lsaquo;</u>${q === 'hcol' ? `<i style="background:rgb(${T.THEMES[v]?.pale})"></i>` : ''}${x[1]}<u>&rsaquo;</u></em></div>`; }
      const C = T.CHOICE[cur], v = C && D.value(k, cur), x = C && D.list(k, cur).find((z) => z[0] === v); let t = C ? x?.[2] || D.say(cur, v) : cur === 'ready' ? D.help(k) : cur === 'more' ? 'Handling, difficulty, camera, colours and the names of the buttons.' : '';
      if (cur === 'jet') t = `${J.one}. ${(J.plus || []).slice(0, 2).map((q) => `<b class="up">${q}</b>`).join('')}${(J.minus || []).slice(0, 1).map((q) => `<b class="ls">${q}</b>`).join('')}`; if (cur === 'coat') t = coat.t || t; h += `<p class="say">${t}</p></div>`; }
    const was = c.querySelector('.strip')?.style.getPropertyValue('--at'); c.innerHTML = h; const s = c.querySelector('.strip'); if (s && was && was !== s.style.getPropertyValue('--at')) { const to = s.style.getPropertyValue('--at'); s.style.setProperty('--at', was); void s.offsetWidth; s.style.setProperty('--at', to); } this.want(k); }
  // ---- the aircraft on their places. While somebody runs through the list, only what they stop at is rolled in
  want(k) { const id = this.D.jetOf(k), coat = this.D.value(k, 'coat'); if (k.shown && k.shown.id === id) { if (k.shownCoat !== coat) { k.shownCoat = coat; k.shown.paint(coat); } k.wantId = null; } else if (k.wantId !== id) { k.wantId = id; k.wantT = k.shown ? .16 : 0; } }
  roll(k) { const { D, G } = this, id = k.wantId; k.wantId = null; D.craft(k, id).then((j) => { if (!this.on || D.jetOf(k) !== id) return; if (k.shown) k.shown.root.removeFromParent(); k.shown = j; k.shownCoat = D.value(k, 'coat'); j.paint(k.shownCoat); G.lid(j); j.night(false); j.strip.visible = false; j.root.visible = true; G.room.put(j); k.see.who = j; k.new = 1; }).catch(() => { G.toast('This aircraft could not be loaded. Check the connection and try again'); }); }
  stage(dt) {
    const { D, G } = this, room = G.room; room.t += dt; D.P.forEach((k, i) => { if (k.wantId && (k.wantT -= dt) <= 0) this.roll(k); k.new = Math.max(0, (k.new || 0) - dt * 2.6); const j = k.shown, s = k.S, free = this.view !== 'pick' && k.in.here; if (j) { j.pose(dt, { slow: .3 }); j.glowU.value = 0; j.mist.set(0); j.lamps.mesh.visible = false; } const v = D.view[i]; room.step(dt, k.cam, free && s ? s : null, { w: v[2], h: v[3], lift: .42, fit: 1.62 }, k.see); k.pipe.look.dark.value = Math.max(G.fade() ** 2, k.new ** 2, j ? 0 : .35); }); }
  // the picture: the same room twice, each time with only that player's aircraft in it
  show(dt) {
    const { D, G } = this, { r, js, jscene, room } = G, [w, h] = D.full; try { D.P.forEach((k, i) => { const j = k.shown, { cam, pipe } = k; for (const q of D.P) if (q.shown) q.shown.root.visible = q === k; if (j) { BOX.setFromCenterAndSize(j.root.position, BS); j.flame.visible = j.mist.visible = j.glass.visible = false; j.root.updateMatrixWorld(true); js.aim(BOX); jscene.add(j.root); js.draw(r, jscene); room.scene.add(j.root); j.glass.visible = true; } room.stand(j); room.mirror(cam, pipe.w, pipe.h); r.setViewport(...D.view[i]); pipe.dt = dt; pipe.blur = 0; pipe.nv = 0; pipe.jetAt = null; pipe.render(room.scene, cam, null); }); } finally { r.setViewport(0, 0, w, h); for (const k of D.P) if (k.shown) k.shown.root.visible = true; } }
}
// where the small picture of a paint stands in the big one
export const shot = (jet, coat) => { const i = Math.max(0, PAINTS.findIndex((z) => z.id === coat)); return `background-image:url(${PIC}tex/coats_${jet}.webp),${PAINTS[i].sw};background-position:${i % 7 / 6 * 100}% ${Math.floor(i / 7) / 7 * 100}%,0 0`; };
export const isHeli = (id) => !!HELIS[id];
