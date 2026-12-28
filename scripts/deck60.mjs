// Irfan's Steam Deck as its speed test showed it (0.11.0, 2026-12-28): the screen at 60, the browser counting 90, and its beats starting anew at every real refresh it hears of.
// With the timing of 0.12.0 this gives the numbers of the real one: 59.4 to 60 pictures a second, 17 to 22% of them late, the slowest hundredth at 36. None of the models before had this in them.
// kind: 'free' beats never move; 'shown': timebase = moment of the last picture shown; 'swap': timebase = last real refresh at the moment the browser hands a picture over (GLX/EGL sync control)
export function anchored(Pace, { kind = 'swap', hz = 60, tick = 90, limit = 60, told = 60, lim = 90, pend = 2, cpu = 6, chip = 8, wob = 1.2, comp = 1.5, T = 30, from = 8, off = 0, hl = .5, jit = .3, hitch = 0, seed = 1, thr = .25, dbl = .5, always = false, every = 1 } = {}) {
  const P = new Pace(); if (told) P.told(told, lim); const D = 1000 / hz, G = 1000 / tick; let r = 12345 * seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, nz = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
  let tb = 0, lastTick = -99, t = 0, gpuFree = 0, lastV = -1, mainFree = 0; const phi = 3.1 + off, last_v = (x) => Math.floor((x - phi) / D + 1e-9) * D + phi;
  let anch = []; const shown = [], gaps = [], steps = []; let last = 0, own = cpu; 
  const target = (now) => { let n = tb + Math.ceil((now - tb) / G - 1e-9) * G; if (n <= now + 1e-6) n += G; if (n - lastTick <= G * dbl) n += G; return n; };
  let next = target(0), nextHitch = 6e3, wokeN = 0; const waits = [];
  while (t < T * 1000) {
    anch.sort((a, b) => a.at - b.at);
    while (anch.length && anch[0].at <= next) { const a = anch.shift(); if (a.tb <= tb) continue; tb = a.tb; const n = target(Math.max(a.at, t)); if (Math.abs(n - next) > G * thr) next = n; }
    const date = next; lastTick = date; let now = Math.max(date, t); if (mainFree > now) now = mainFree;
    const wait = shown.slice(-9).filter((s) => s.v + hl > now).map((s) => s.v + hl); if (wait.length >= pend) now = wait[wait.length - pend] + .1;
    let dt = date; if (now > date + G) { while (anch.length && anch[0].at <= now) { const a = anch.shift(); if (a.tb > tb) tb = a.tb; } dt = Math.max(date, tb + Math.floor((now - tb) / G + 1e-9) * G); lastTick = dt; }
    now += rnd() * jit; t = now; wokeN++;
    if (P.wants(dt, limit, { busy: Math.max(chip, cpu), sure: true, late: Math.max(0, now - dt), work: own })) {
      let w = Math.max(1, cpu + nz() * wob), c = Math.max(1, chip + nz() * wob); if (hitch && now > nextHitch) { nextHitch += 4000; w += hitch; } own = w; const at = P.at ?? dt, real = last ? (at - last) / 1000 : 1 / 60; if (last) gaps.push([at, real * 1000]); last = at; steps.push([now, P.even(real), real]);
      mainFree = now + w; const sw = mainFree + comp, st = Math.max(sw, gpuFree); gpuFree = st + c; const v = Math.max(last_v(gpuFree) + D, lastV + D); lastV = v; shown.push({ d: now, v });
      if (kind === 'swap') anch.push({ at: sw, tb: last_v(sw) }); if (kind === 'shown') anch.push({ at: v + hl, tb: v });
    }
    next = target(Math.max(t, lastTick));
  }
  const S = shown.filter((s) => s.v > from * 1000), H = S.slice(1).map((s, i) => Math.round((s.v - S[i].v) / D)), L = gaps.filter((g) => g[0] > from * 1000).map((g) => g[1]), M = steps.filter((s) => s[0] > from * 1000).map((s) => s[1] * 1000), secs = (S.at(-1).v - S[0].v) / 1000, sg = L.slice().sort((a, b) => a - b), m1 = Math.max(1, Math.round(L.length * .01)); const mm = M.reduce((a, b) => a + b, 0) / M.length; const lag = S.map((s) => s.v - s.d).sort((a, b) => a - b);
  const hist = {}; for (const x of L) { const k = (Math.round(x / G * 4) / 4 * G).toFixed(1); hist[k] = (hist[k] || 0) + 1; }
  return { fps: 1000 * L.length / L.reduce((a, b) => a + b, 0), late: L.filter((x) => x > 1000 / 60 * 1.4).length / L.length * 100, low: 1000 / (sg.slice(-m1).reduce((a, b) => a + b, 0) / m1), worst: sg.at(-1), twice: H.filter((h) => h > Math.max(1, Math.round(hz / limit))).length / secs, lag: lag[lag.length >> 1], lag9: lag[Math.floor(lag.length * .95)], jerk: Math.sqrt(M.reduce((a, x) => a + (x - mm) ** 2, 0) / M.length) / mm * 100, tick: P.tick, hist: Object.entries(hist).sort((a, b) => a[0] - b[0]).map(([k, n]) => `${k}:${Math.round(n / L.length * 100)}`).join(' '), speed: steps.filter((s) => s[0] > from * 1000).reduce((a, s) => a + s[1], 0) / steps.filter((s) => s[0] > from * 1000).reduce((a, s) => a + s[2], 0) };
}
