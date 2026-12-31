# The soundtrack, made only with arithmetic: an orchestra, a rock band and synthesisers built from waves and noise.
# usage: python tools/music.py outdir [track ...]   writes <track>.wav and <track>.json (loop points in seconds)
import sys, json, re, numpy as np
from scipy.signal import butter, sosfilt, lfilter, fftconvolve
SR = 44100; R = np.random.default_rng(11); NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(s): m = re.match(r'([A-G])([#b]*)(-?\d)', s); return NOTE[m[1]] + m[2].count('#') - m[2].count('b') + 12 * (int(m[3]) + 1)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def flt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo / (SR / 2), 'high', output='sos'), x, axis=0)
    if hi: x = sosfilt(butter(o, min(hi, SR * .48) / (SR / 2), 'low', output='sos'), x, axis=0)
    return x
def peak(x, f, db, q=1.0):
    A = 10 ** (db / 40); w = 2 * np.pi * f / SR; a = np.sin(w) / 2 / q; b0, b1, b2, a0, a1, a2 = 1 + a * A, -2 * np.cos(w), 1 - a * A, 1 + a / A, -2 * np.cos(w), 1 - a / A
    return lfilter([b0 / a0, b1 / a0, b2 / a0], [1, a1 / a0, a2 / a0], x, axis=0)
def saw(f, n, ph=0.):  # f: number or curve; edges rounded so nothing folds back
    dt = np.broadcast_to(np.asarray(f, float) / SR, (n,)); p = (ph + np.cumsum(dt)) % 1; y = 2 * p - 1
    a = p < dt; t = p[a] / dt[a]; y[a] -= t + t - t * t - 1; b = p > 1 - dt; t = (p[b] - 1) / dt[b]; y[b] -= t * t + t + t + 1; return y
def adsr(n, a, d, s, r):
    e = np.full(n, s, float); na, nd, nr = int(a * SR), int(d * SR), int(r * SR); na = min(na, n); e[:na] = np.linspace(0, 1, na) ** .8 if na else 1; k = min(nd, n - na); e[na:na + k] = s + (1 - s) * np.exp(-np.linspace(0, 5, k)); nr = min(nr, n); e[n - nr:] *= np.linspace(1, 0, nr) ** 1.5; return e
pan = lambda y, p: np.stack([y * np.cos((p + 1) * np.pi / 4), y * np.sin((p + 1) * np.pi / 4)], 1)
CA = {}
def cached(fn):
    def g(*a):
        k = (fn.__name__,) + a
        if k not in CA: CA[k] = fn(*a)
        return CA[k]
    return g
# ---- the players. each returns a stereo note
@cached
def brass(m, d, soft):
    n = int((d + .18) * SR); t = np.arange(n) / SR; f = hz(m) * (1 + .0035 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - .35) * 3, 0, 1)) * (1 - .018 * np.exp(-t * 32)); out = np.zeros((n, 2)); at = .09 if soft else .032
    for i, c in enumerate((-7, -2.5, 3, 8)):
        y = saw(f * 2 ** (c / 1200), n, R.random()); dark = flt(y, None, 620 + hz(m) * .9, 2); br = flt(y, None, 1500 + hz(m) * (1.8 if soft else 4.2), 2); e = np.clip(t / at, 0, 1) * (.45 + .55 * np.exp(-np.clip(t - at, 0, 9) * 2.2)); out += pan(dark * (1 - e) + br * e, (-.5, .2, -.15, .5)[i])
    out = peak(peak(out, 480, 3, 1.2), 1250, 3.5, 1.4); return out * adsr(n, at, .25, .82, .16)[:, None] * .25
@cached
def strings(m, d, short):
    n = int((d + (.12 if short else .45)) * SR); out = np.zeros((n, 2)); t = np.arange(n) / SR
    for i in range(6): c = (i - 2.5) * 4.6; y = saw(hz(m) * 2 ** (c / 1200) * (1 + .003 * np.sin(2 * np.pi * (4.7 + .3 * i) * t + i)), n, R.random()); out += pan(y, (i - 2.5) / 3)
    out = peak(flt(out, 140, 5200 if short else 3600), 2600, 2, 1); e = adsr(n, .008, .11, .22, .09) if short else adsr(n, .16, .4, .85, .42); return out * e[:, None] * .14
@cached
def choir(m, d):
    n = int((d + .5) * SR); t = np.arange(n) / SR; src = sum(saw(hz(m) * 2 ** (c / 1200) * (1 + .005 * np.sin(2 * np.pi * (5 + .4 * i) * t + i * 2)), n, R.random()) for i, c in enumerate((-11, -4, 5, 12))) + R.normal(0, .12, n); out = np.zeros((n, 2))
    for f, g, q, p in ((680, 1, 6, -.3), (1090, .7, 7, .3), (2650, .22, 9, 0), (3300, .12, 9, .2)): w = 2 * np.pi * f / SR; a = np.sin(w) / 2 / q; out += pan(lfilter([a, 0, -a], [1 + a, -2 * np.cos(w), 1 - a], src) * g, p)
    return out * adsr(n, .14, .4, .85, .45)[:, None] * .55
@cached
def pad(m, d):
    n = int((d + .9) * SR); out = np.zeros((n, 2))
    for i in range(5): out += pan(saw(hz(m) * 2 ** ((i - 2) * 7 / 1200), n, R.random()), (i - 2) / 2)
    return flt(out, 160, 1500) * adsr(n, .5, .6, .85, .9)[:, None] * .13
@cached
def arp(m, d, br):
    n = int((d + .12) * SR); t = np.arange(n) / SR; p = (hz(m) * t) % 1; y = saw(hz(m), n) - saw(hz(m), n, .32) + .5 * saw(hz(m) * 1.006, n, .4); lo, hi = flt(y, 120, 700), flt(y, 120, 1400 + 4200 * br); e = np.exp(-t * 16); return pan((lo * (1 - e) + hi * e) * adsr(n, .002, .16, .30, .09) * .28, 0)
@cached
def bell(m, d):
    n = int(max(1.6, d + 1.2) * SR); t = np.arange(n) / SR; f = hz(m); y = np.sin(2 * np.pi * f * t + 1.8 * np.exp(-t * 7) * np.sin(2 * np.pi * f * 2.001 * t)) * np.exp(-t * 2.3) + .35 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 6) + .10 * np.sin(2 * np.pi * f * 6.7 * t) * np.exp(-t * 22); return pan(y * np.clip(t / .002, 0, 1) * np.clip((n / SR - t) / .2, 0, 1), ((m * 7) % 9 - 4) / 9) * .5
@cached
def bassn(m, d, grit):
    n = int((d + .03) * SR); t = np.arange(n) / SR; y = saw(hz(m), n) * .7 + saw(hz(m) * 1.004, n, .3) * .5; e = np.exp(-t * 9); y = flt(y, None, 260) * (1 - e) + flt(y, None, 1500 if grit else 700) * e; y = np.tanh(y * (3.2 if grit else 1.6)) * .55 + np.sin(2 * np.pi * hz(m) * t) * .55; return pan(y * adsr(n, .003, .2, .75, .025), 0) * .6
# ---- strings of a guitar: a plucked delay line. the whole part is played clean, then goes through one amplifier
@cached
def pluck(m, d, mute, side):
    n = int(d * SR); f = hz(m) * 2 ** ((side * 3.2) / 1200); N = SR / f; k = int(N - .5); fr = N - .5 - k; ex = np.zeros(n); b = R.uniform(-1, 1, k); b = lfilter([.45], [1, -.55], b); ex[:min(k, n)] = b[:n]; g = .9925 if mute else .9988; s = .5 if mute else .62
    a = np.zeros(k + 3); a[0] = 1; a[k] = -g * s * (1 - fr); a[k + 1] = -g * (s * fr + (1 - s) * (1 - fr)); a[k + 2] = -g * (1 - s) * fr; y = lfilter([1], a, ex); t = np.arange(n) / SR
    if mute: y = flt(y, None, 2100) * np.exp(-t * 13)
    y[-min(n, 260):] *= np.linspace(1, 0, min(n, 260)); return y
def amp(x, gain, bright=1.):
    x = flt(x, 95); x = peak(x, 780, 5, .8); y = np.tanh(x * gain + .12) - np.tanh(.12); y = np.tanh(flt(y, 60, 6500) * 1.7); y = flt(flt(y, 85), None, 4700 * bright, 4); return peak(peak(y, 420, -4, 1.1), 2300, 4.5, 1.1)
# ---- drums
T = lambda d: np.arange(int(d * SR)) / SR; NZ = lambda t: R.normal(0, 1, len(t))
def kit():
    t = T(.42); kick = np.sin(2 * np.pi * (46 * t + 118 / 34 * (1 - np.exp(-t * 34)))) * np.exp(-t * 9.5) + flt(NZ(t), 2500, 9000) * np.exp(-t * 260) * .5; kick = np.tanh(kick * 2.2) * .8
    t = T(.55); sn = (np.sin(2 * np.pi * (188 * t + 1.6 * (1 - np.exp(-t * 60)))) * .8 + np.sin(2 * np.pi * 331 * t) * .4) * np.exp(-t * 21) + flt(NZ(t), 1300, 9500) * (np.exp(-t * 17) * .62 + np.exp(-t * 90) * .5); sn = np.tanh(sn * 1.8) * .75
    def met(d, dec, lo): t = T(d); return flt(sum(np.sign(np.sin(2 * np.pi * f * t + f)) for f in (3271, 4513, 5297, 6803, 7919, 9311)) * .10 + NZ(t) * .55, lo) * np.exp(-t * dec)
    t = T(2.6); cr = flt(NZ(t) * .8 + sum(np.sin(2 * np.pi * f * t + f) for f in (2917, 3733, 4651, 5839, 7411, 8887)) * .09, 2600, 14000) * (np.exp(-t * 1.9) * .6 + np.exp(-t * 12) * .5)
    def tom(f): t = T(.55); return np.tanh((np.sin(2 * np.pi * (f * t + f * .02 * (1 - np.exp(-t * 26)) * 1.4)) * np.exp(-t * 7.5) + flt(NZ(t), 300, 4000) * np.exp(-t * 55) * .35) * 1.7) * .7
    t = T(1.5); tk = np.tanh((np.sin(2 * np.pi * (58 * t + 1.3 * (1 - np.exp(-t * 22)))) * np.exp(-t * 4.2) + np.sin(2 * np.pi * 117 * t) * np.exp(-t * 9) * .4 + flt(NZ(t), 120, 1700) * np.exp(-t * 38) * .8) * 1.9) * .8
    t = T(3.2); boom = np.tanh(np.sin(2 * np.pi * (33 * t + 58 / 6 * (1 - np.exp(-t * 6)))) * np.exp(-t * 1.7) * 1.8) * .8
    return {'k': pan(kick, 0), 's': pan(sn, .05), 'h': pan(met(.09, 62, 6800), .35), 'o': pan(met(.38, 11, 6200), .35), 'r': pan(met(.5, 9, 5200) * .7, -.4), 'c': pan(cr, -.45), 'C': pan(cr[::1] * .9, .5), 't': pan(tom(142), -.3), 'u': pan(tom(108), .1), 'v': pan(tom(80), .45), 'T': pan(tk, 0), 'B': pan(boom, 0)}
K = kit()
def ir(d, br, pre=.012): n = int(d * SR); t = np.arange(n) / SR; x = flt(R.normal(0, 1, (n, 2)), 180, br) * np.exp(-t * 6.2 / d)[:, None]; p = int(pre * SR); x = np.vstack([np.zeros((p, 2)), x]); return x / np.sqrt((x ** 2).sum(0).mean())
HALL, ROOM = ir(2.6, 5200, .022), ir(.55, 7500, .004)
class Song:
    def __init__(s, bpm, beats, bars): s.b = 60 / bpm; s.beats = beats; s.bar = beats * s.b; s.n = int((bars * s.bar + 5) * SR); s.bus = {}
    def tr(s, k): return s.bus.setdefault(k, np.zeros((s.n, 2)))
    def put(s, k, t, y, g=1.): i = int(t * SR); i = max(0, i); y = y[:s.n - i]; s.tr(k)[i:i + len(y)] += y * g
def parse(s): return [(None if a == '-' else midi(a), float(d)) for a, d in (x.split(':') for x in s.replace('|', ' ').split())]
CH = {'': (0, 4, 7), 'm': (0, 3, 7), 's': (0, 5, 7), '5': (0, 7, 12), 'M7': (0, 4, 7, 11), 'm7': (0, 3, 7, 10), 'add9': (0, 4, 7, 14), 'd': (0, 3, 6)}
def chord(c): m = re.match(r'([A-G][#b]?)(.*)', c); return midi(m[1] + '0') % 12, CH[m[2]]
def voice(root, iv, lo): return sorted({lo + ((root + i - lo) % 12) for i in iv})
DR = {  # sixteenth steps; capital = hard
 'rock': dict(k='X...x.x.X..x..x.', s='....X.......X...', h='x.x.x.x.x.x.x.x.'), 'drive': dict(k='X..xx.x.X.xx..x.', s='....X..o....X..o', r='x.x.x.x.x.x.x.x.'), 'gallop': dict(k='X.xxX.xxX.xxX.xx', s='....X.......X...', h='X...x...X...x...'),
 'half': dict(k='X.....x...x.....', s='........X.......', h='x...x...x...x...', T='X...............'), 'four': dict(k='X...X...X...X...', s='....X.......X...', o='..x...x...x...x.', h='x.xxx.xxx.xxx.xx'), 'break': dict(k='X.....x...X.....', s='....X..o.o..X..o', h='x.x.x.x.x.x.x.x.', r='X...x...x...x...'),
 'war': dict(T='X..x..x.X..x..xx', v='....x.....x...xx'), 'march': dict(T='X.......x.......', s='o.ooo.ooo.oooooo'), 'tick': dict(h='x...x...x...x.x.'), 'blast': dict(k='X.x.X.x.X.x.X.x.', s='..X...X...X...X.', r='x...x...x...x...'),
 'seven': dict(k='X..x..x.X..x..', s='......X.....X.', r='x.x.x.x.x.x.x.'), 'sevenlow': dict(T='X.....x...x...'), }
GT = { 'gallop': 'M.mmM.mmM.mmM.mm', 'chug': 'M.m.m.M.m.m.M.m.', 'open': 'O...............', 'half': 'O.......O.......', 'push': 'O.....O.....O...', 'stab': 'O..O..O.m.m.O...', 'riff16': 'MmmmMmmmMmmmMmmm', 'seven': 'M.mmM.mmM.M.m.', 'sevenopen': 'O.....O...O...', 'eight': 'M.m.M.m.M.m.M.m.' }
def build(t):
    secs, bt, bpm = t['secs'], t.get('beats', 4), t['bpm']; bars = sum(len(t['ch'][s['p']]) for s in secs); extra = 3; S = Song(bpm, bt, bars + extra); st = S.b / 4; steps = int(bt * 4); at = 0; loopbar = 0; plan = []
    for s in secs:
        if s.get('loop'): loopbar = at
        plan.append((at, s)); at += len(t['ch'][s['p']])
    plan.append((at, dict(next(s for s in secs if s.get('loop')), cut=extra)))
    di = {-1: np.zeros(S.n), 1: np.zeros(S.n)}; ld = []
    for b0, s in plan:
        C = t['ch'][s['p']]; tp = s.get('up', 0); n = min(len(C), s.get('cut', 99)); t0 = b0 * S.bar; lay = s['on'].split(); vol = s.get('v', 1.)
        for i in range(n):
            r, iv = chord(C[i]); r = (r + tp) % 12; tb = t0 + i * S.bar; low = 28 + (r - 28 % 12) % 12; last = i == len(C) - 1; hum = lambda: R.normal(0, .0035)
            for L in lay:
                k, _, a = L.partition('=')
                if k == 'dr':
                    P = DR[a]; fill = (last or i % 8 == 7) and a not in ('tick', 'war', 'march', 'sevenlow')
                    for q, pt in P.items():
                        for j in range(steps):
                            c = pt[j % len(pt)]
                            if c == '.' or (fill and j >= steps - 6 and q in 'sk'): continue
                            S.put('drum' if q != 'T' else 'low', tb + j * st + (hum() if q in 'hro' else 0), K[q], (1. if c == 'X' else .30 if c == 'o' else .62) * vol * (.55 if q in 'hro' else 1) * R.uniform(.92, 1.04))
                    if fill:
                        for j, q in enumerate('stuuvv' if i % 16 == 7 else 'ststuv'): S.put('drum', tb + (steps - 6 + j) * st, K[q], .78 + j * .04)
                    if i == 0 and a not in ('tick', 'march'): S.put('drum', tb, K['c'], .75); S.put('drum', tb, K['C'], .55)
                elif k == 'boom' and i % int(a or 8) == 0: S.put('low', tb, K['B'], .9)
                elif k == 'rise' and last: q = T(S.bar); y = flt(NZ(q), 900, 9000) * (q / q[-1]) ** 2.6; S.put('fx', tb, pan(y, 0), .30)
                elif k == 'gtr':
                    pt = GT[a]; js = [j for j in range(steps) if pt[j % len(pt)] != '.'] ; rf = t.get('riff', {}).get(s['p']) or [0]
                    for x, j in enumerate(js):
                        c = pt[j % len(pt)]; d = ((js[x + 1] if x + 1 < len(js) else steps) - j) * st; off = rf[(i * len(js) + x) % len(rf)] if c != 'O' else 0; base = low + 12 + off
                        for sd in (-1, 1):
                            for z, (iv2, g) in enumerate(((0, 1), (7, .8), (12, .62))): y = pluck(base + iv2, d, c in 'Mm', sd); i0 = int((tb + j * st + z * .003 + max(0, hum())) * SR); di[sd][i0:i0 + len(y)] += y[:S.n - i0] * g * (1 if c in 'MO' else .8)
                elif k == 'bass':
                    pt = {'eight': 'x.x.x.x.x.x.x.x.', 'gallop': 'x.xxx.xxx.xxx.xx', 'long': 'x...............', 'six': 'xxxxxxxxxxxxxxxx', 'off': '..x...x...x...x.', 'seven': 'x..x..x.x..x..'}[a]; js = [j for j in range(steps) if pt[j % len(pt)] == 'x']
                    for x, j in enumerate(js): d = ((js[x + 1] if x + 1 < len(js) else steps) - j) * st; S.put('bass', tb + j * st, bassn(low + (12 if low < 33 and a == 'off' else 0), round(d * .92, 4), a != 'long'), .9)
                elif k == 'pad': [S.put('pad', tb, pad(m, round(S.bar, 4))) for m in voice(r, iv, 55)]
                elif k == 'str': [S.put('str', tb, strings(m, round(S.bar, 4), False)) for m in voice(r, iv, int(a or 62))]
                elif k == 'choir': [S.put('choir', tb, choir(m, round(S.bar, 4))) for m in voice(r, iv, int(a or 57))]
                elif k == 'ost':
                    sh = t.get('ost', [0, 2, 1, 2, 3, 2, 1, 2]); v = voice(r, iv, 60); v = v + [v[0] + 12] + [v[1] + 12]
                    for j in range(steps): acc = j % 4 == 0 if steps == 16 else j in (0, 6, 10); S.put('ost', tb + j * st + hum(), strings(v[sh[j % len(sh)] % len(v)] + (12 if a == 'hi' else 0), round(st * .9, 4), True), 1. if acc else .66)
                elif k == 'arp':
                    v = voice(r, iv, 57); v = v + [q + 12 for q in v]; sh = t.get('arp', [0, 2, 4, 1, 3, 5, 2, 4])
                    for j in range(steps): S.put('arp', tb + j * st, arp(v[sh[j % len(sh)] % len(v)] + (12 if a == 'hi' else 0), round(st * .8, 4), round(.35 + .6 * (i % 8) / 8, 2)), 1. if j % 4 == 0 else .7)
                elif k == 'bells': v = voice(r, iv, 72); [S.put('bell', tb + j * S.b * .5, bell(v[(j * 2 + i) % len(v)] + (12 if j % 3 == 2 else 0), .5), .75 if j % 2 == 0 else .45) for j in range(int(bt * 2))]
                elif k == 'piano': v = voice(r, iv, 57); [S.put('bell', tb + j * S.b * .5, bell(([low + 12] + v + [v[0] + 12, v[1] + 12])[[0, 2, 3, 4, 5, 4, 3, 2][j % 8]], .5), .8 if j == 0 else .42) for j in range(int(bt * 2))]
                elif k == 'hit' and i % int(a or 4) == 0: [S.put('brass', tb, brass(m, .28, False), .9) for m in voice(r, (0, 7), 45) + voice(r, iv, 57)]; S.put('low', tb, K['T'], .9)
        # the tune, by whichever players the section names
        for L in lay:
            k, _, a = L.partition('=')
            if k not in ('horn', 'lead', 'vln', 'voc', 'tri', 'key'): continue
            nm, _, o = a.partition('@'); mel = parse(t['mel'][nm]); tm = 0; o = int(o or 0) + tp; lim = n * bt
            for m, d in mel:
                if tm >= lim: break
                if m is not None:
                    t1, dd = t0 + tm * S.b, d * S.b
                    if k == 'horn': S.put('brass', t1, brass(m + o, round(dd * .95, 4), False)); S.put('brass', t1, brass(m + o - 12, round(dd * .95, 4), True), .75)
                    if k == 'tri': r3 = S.put('brass', t1, brass(m + o, round(dd * .9, 4), False), .8)
                    if k == 'vln': S.put('mel', t1, strings(m + o, round(dd, 4), False)); S.put('mel', t1, strings(m + o + 12, round(dd, 4), False), .7)
                    if k == 'voc': S.put('choir', t1, choir(m + o, round(dd, 4)), 1.3); S.put('choir', t1, choir(m + o - 12, round(dd, 4)), .8)
                    if k == 'key': S.put('bell', t1, bell(m + o, round(dd, 4)), 1.25)
                    if k == 'lead': ld.append((t1, dd, m + o))
                tm += d
    if np.abs(di[1]).max() > 0: S.bus['gtr'] = np.stack([amp(di[-1], 15) + .12 * amp(di[1], 15), amp(di[1], 15) + .12 * amp(di[-1], 15)], 1)
    if ld:  # one singing guitar: slides between notes that touch, shakes on long ones
        f = np.zeros(S.n); e = np.zeros(S.n); pf, pe = None, -9
        for t1, dd, m in ld:
            i, n = int(t1 * SR), int(dd * SR); t_ = np.arange(n) / SR; c = np.full(n, float(m)); c += (pf - m) * np.exp(-t_ * 55) if pf is not None and t1 - pe < .03 else -1.2 * np.exp(-t_ * 45); c += .22 * np.sin(2 * np.pi * 5.6 * t_) * np.clip((t_ - .22) * 4, 0, 1); f[i:i + n] = hz(c)[:S.n - i]; ev = np.exp(-t_ * .55) * np.clip(t_ / .004, 0, 1) * (.75 + .5 * np.exp(-t_ * 24)); ev[-min(n, 900):] *= np.linspace(1, .12, min(n, 900)); e[i:i + n] = ev[:S.n - i]; pf, pe = m, t1 + dd
        f[f == 0] = 220; y = (saw(f, S.n) * .7 + saw(f * 1.0035, S.n, .3) * .4) * e; y = amp(flt(y, None, 3200), 7, .92); d = int(S.b * .75 * SR); dl = np.zeros((S.n, 2)); dl[d:, 0] += y[:-d] * .30; dl[2 * d:, 1] += y[:-2 * d] * .20; S.bus['lead'] = pan(y, 0) + dl
    # quiet passages are really quiet, so the big ones feel big
    lv = np.ones(S.n); 
    for b0, s in plan: q = {'C': .52, 'R': .80}.get(s['p'], 1.) if 'lead' not in s['on'] and 'gtr=push' not in s['on'] else 1.; q = s.get('lv', q); lv[int(b0 * S.bar * SR):] = q
    k = int(.12 * SR); lv = np.convolve(np.pad(lv, (k, k), 'edge'), np.ones(k) / k, 'same')[k:-k]; S.lv = lv[:S.n, None]
    return S, loopbar * S.bar, at * S.bar
MIX = dict(drum=-15.5, low=-20, bass=-20, gtr=-20.5, lead=-19, brass=-18.5, str=-26, mel=-22.5, ost=-24, choir=-23, pad=-27, arp=-25, bell=-23, fx=-31); WET = dict(drum=.0, low=.10, bass=0, gtr=.03, lead=.16, brass=.30, str=.34, mel=.34, ost=.22, choir=.42, pad=.25, arp=.16, bell=.34, fx=.2)
GAIN = {}  # a player named here keeps one fixed level in every track (modern.py), so a soft part stays soft
def loud(x):  # loudness by the broadcast rule, so all tracks sit alike
    k = peak(x, 1800, 0); k = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0); k = lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], k, axis=0); h = int(.4 * SR); s = int(.1 * SR); c = np.cumsum(np.vstack([np.zeros((1, 2)), k ** 2]), 0); p = ((c[h::s] - c[:-h:s][:len(c[h::s])]) / h).sum(1); l = -.691 + 10 * np.log10(p + 1e-12); g = l > -70; r = -.691 + 10 * np.log10(p[g].mean()) - 10; return -.691 + 10 * np.log10(p[g & (l > r)].mean())
def master(S, t):
    out = np.zeros((S.n, 2)); wet = np.zeros((S.n, 2)); rep = {}
    kick = np.abs(S.bus['drum'][:, 0]) if 'drum' in S.bus else np.zeros(S.n)
    for k, x in S.bus.items():
        e = np.sqrt((x ** 2).mean(1)); f = lfilter([.0004], [1, -.9996], e); a = f > f.max() * .12; rms = np.sqrt((x[a] ** 2).mean()); g = 10 ** ((GAIN[k] + t.get('mix', {}).get(k, 0)) / 20) if k in GAIN else 10 ** ((MIX[k] + t.get('mix', {}).get(k, 0)) / 20) / rms; x = x * g; rep[k] = round(20 * np.log10(g), 1); out += x; wet += x * WET[k]
        if k == 'drum': out += fftconvolve(x, ROOM, axes=0)[:S.n] * .13
    w = fftconvolve(wet, HALL, axes=0)[:S.n]; out += flt(w, 170) * .75; out = flt(out, 32); out = peak(peak(peak(out, 260, -2, .8), 3400, 1.2, .8), 9500, 2, .7)
    def comp(x, th, ra, at, re): e = np.abs(x).max(1); m = len(e) // 64; e = e[:m * 64].reshape(m, 64).max(1); o = np.empty(m); v = 0.; ka, kr = np.exp(-64 / SR / at), np.exp(-64 / SR / re)
    # glue: level follows slowly, then a fast look-ahead limiter
    def level(x, th, ra, at_, re_, look=0):
        e = np.abs(x).max(1); m = len(e) // 64 + 1; e = np.pad(e, (0, m * 64 - len(e))).reshape(m, 64).max(1)
        if look: e = np.maximum.reduce([np.roll(e, -i) for i in range(look)])
        o = np.empty(m); v = 0.; ka, kr = np.exp(-64 / SR / at_) if at_ else 0, np.exp(-64 / SR / re_)
        for i, q in enumerate(e): v = q + (v - q) * (ka if q > v else kr); o[i] = v
        g = np.minimum(1, (np.maximum(o, 1e-9) / th) ** (1 / ra - 1)); return x * np.interp(np.arange(len(x)), np.arange(m) * 64, g)[:, None]
    out *= 10 ** ((-14 - loud(out)) / 20); out = level(out, .34, 1.7, .025, .25) * S.lv; out *= 10 ** ((-16 - loud(out)) / 20); out = level(out, .82, 60, 0, .09, 5); out *= 10 ** ((-16 - loud(out)) / 20); return np.clip(out, -.93, .93), rep
from music_tracks import TRACKS  # noqa: E402  the tunes themselves
if __name__ == '__main__':
    import soundfile as sf
    for name in sys.argv[2:] or TRACKS:
        t = TRACKS[name]; S, a, b = build(t); x, rep = master(S, t); a += 1.5 * S.bar; b += 1.5 * S.bar; x = x[:int((b + 1.2) * SR)]; x[-2000:] *= np.linspace(1, 0, 2000)[:, None]; sf.write(f'{sys.argv[1]}/{name}.wav', x, SR, subtype='PCM_16'); json.dump({'title': t['title'], 'a': round(a, 4), 'b': round(b, 4)}, open(f'{sys.argv[1]}/{name}.json', 'w')); print(name, f'{b:.1f}s loop from {a:.1f}', f'{loud(x):.1f} LUFS peak {np.abs(x).max():.2f}', rep)
