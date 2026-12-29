# The retro tracks: 1980s synth rock made only with arithmetic. Same mixing desk as music.py, other players:
# FM electric piano and bells, analogue pads and brass, a sequenced bass, drums with a gated echo, singing twin guitars.
# usage: python tools/retro.py outdir [track ...]   then tools/retro.sh turns the files into MP3
import sys, json, numpy as np
import music as M
from music import SR, R, T, NZ, hz, midi, flt, peak, saw, adsr, pan, cached, pluck, amp, bassn, parse, Song, K, master, loud, lfilter
from retro_tracks import TRACKS
CH = dict(M.CH, **{'m7': (0, 3, 7, 10), '7': (0, 4, 7, 10), 'sus2': (0, 2, 7), 'm9': (0, 3, 7, 10, 14)})
def chord(c):  # 'A/D' is an A chord over a D in the bass
    c, _, b = c.partition('/'); r = c[:2] if c[1:2] in '#b' and c[1:2] else c[:1]; root = midi(r + '0') % 12; return root, [(root + i) % 12 for i in CH[c[len(r):]]], midi(b + '0') % 12 if b else root
def voice(pc, lo): return sorted({lo + (p - lo) % 12 for p in pc})
def chorus(y, depth=.0022, rate=.55, mix=.7):  # the shimmer of the time: two slowly wandering copies, left and right
    n = len(y); t = np.arange(n); s = y if y.ndim == 1 else y.mean(1); d = lambda ph: np.interp(t - SR * (.009 + depth * np.sin(2 * np.pi * rate * t / SR + ph)), t, s, left=0); w = np.stack([d(0), d(np.pi * .9)], 1); return (y if y.ndim == 2 else pan(y, 0)) * (1 - mix * .4) + w * mix
def echo(y, st, gains, both=True):  # left, right, left
    out = np.zeros_like(y); s = y.mean(1)
    for i, g in enumerate(gains): d = int((i + 1) * st * SR); out[d:, i % 2] += s[:-d] * g; out[d:, 1 - i % 2] += s[:-d] * g * .25
    return y + out
@cached
def epno(m, d, v):
    n = int((d + 1.1) * SR); t = np.arange(n) / SR; f = hz(m); body = np.sin(2 * np.pi * f * t + (1.1 * v + .25) * np.exp(-t * 2.6) * np.sin(2 * np.pi * f * 1.0008 * t)) * np.exp(-t * 1.5); tine = np.sin(2 * np.pi * f * t + .55 * v * np.exp(-t * 13) * np.sin(2 * np.pi * f * 14 * t)) * np.exp(-t * 2.4)
    return pan((body * .7 + tine * .55) * adsr(n, .002, .01, 1, .5), (m - 66) / 40) * v
@cached
def tube(m, d):  # a great bell
    n = int(5.5 * SR); t = np.arange(n) / SR; f = hz(m); y = sum(g * np.sin(2 * np.pi * f * r * t + i) * np.exp(-t * q) for i, (r, g, q) in enumerate(((.5, .35, .6), (1, .8, .7), (1.19, .35, 1.1), (1.5, .30, 1.3), (2, .55, 1.2), (2.66, .28, 2.2), (3.01, .22, 2.6), (4.17, .16, 4), (5.43, .10, 6), (8.2, .06, 14)))); return pan(y * np.clip(t / .002, 0, 1) * np.clip((n / SR - t) / .8, 0, 1), 0) * .5
@cached
def jpad(m, d, br):  # brightness opens and closes slowly
    n = int((d + .8) * SR); t = np.arange(n) / SR; y = sum(saw(hz(m) * 2 ** (c / 1200), n, R.random()) for c in (-6, 5)) + .6 * (saw(hz(m) / 2, n, .1) - saw(hz(m) / 2 * (1 + .0012 * np.sin(2 * np.pi * .4 * t)), n, .55)); q = np.sin(np.pi * np.clip(t / d, 0, 1)) * .6 + .4; y = flt(y, 130, 800) * (1 - q) + flt(y, 130, 1500 + 3000 * br) * q
    return chorus(y * adsr(n, .22, .5, .88, .75)) * .13
@cached
def sbrass(m, d, soft):  # polysynth brass: the filter snaps open
    n = int((d + .22) * SR); t = np.arange(n) / SR; f = hz(m) * (1 - .012 * np.exp(-t * 40)); y = sum(saw(f * 2 ** (c / 1200), n, R.random()) for c in (-9, -3, 4, 10)); e = np.clip(t / (.05 if soft else .012), 0, 1) * (.35 + .65 * np.exp(-t * (3 if soft else 5))); y = flt(y, 110, 750) * (1 - e) + flt(y, 110, 5600 if not soft else 3400) * e
    return chorus(y * adsr(n, .006, .3, .8, .18), mix=.5) * .16
@cached
def sbass(m, d, acc):  # sequenced: a square and a saw, short filter pluck
    n = int((d + .02) * SR); t = np.arange(n) / SR; f = hz(m); y = saw(f, n) * .7 + (saw(f * 1.003, n, .2) - saw(f * 1.003, n, .7)) * .5; e = np.exp(-t * (13 if acc else 20)); y = flt(y, None, 240, 2) * (1 - e) + flt(y, None, 2600 if acc else 1500) * e; return pan(np.tanh((y + .5 * np.sin(2 * np.pi * f * t)) * 1.5) * adsr(n, .002, .22, .7, .02), 0) * .6
@cached
def seqn(m, d, br):
    n = int((d + .06) * SR); t = np.arange(n) / SR; y = saw(hz(m), n) - saw(hz(m) * 1.002, n, .5) * .8; e = np.exp(-t * 22); return pan((flt(y, 200, 900) * (1 - e) + flt(y, 200, 1500 + 4500 * br) * e) * adsr(n, .002, .09, .25, .05), 0) * .35
def kit():
    t = T(.36); k = np.tanh((np.sin(2 * np.pi * (50 * t + 150 / 40 * (1 - np.exp(-t * 40)))) * np.exp(-t * 11) + flt(NZ(t), 2800, 9000) * np.exp(-t * 300) * .7) * 2.3) * .85
    gate = lambda t, len_: np.clip((len_ - t) / .02, 0, 1)  # the echo is cut off short, the sound of that decade
    t = T(.46); body = (np.sin(2 * np.pi * (182 * t + 2.2 * (1 - np.exp(-t * 55)))) + .5 * np.sin(2 * np.pi * 286 * t)) * np.exp(-t * 17); hit = flt(NZ(t), 1200, 11000) * np.exp(-t * 26); sn = np.tanh((body * .9 + hit * .75) * 2)
    w = lambda lo, hi, L, q: np.stack([flt(NZ(t), lo, hi), flt(NZ(t), lo, hi)], 1) * (np.clip(t / .008, 0, 1) * np.exp(-t * q) * gate(t, L))[:, None]
    s = pan(sn, 0) * .62 + w(350, 7500, .27, 1.6) * .34; soft = pan(sn, 0) * .4 + w(500, 6000, .10, 9) * .15
    t = T(.46); cl = sum(np.where(t >= q, np.exp(-(t - q) * z), 0) for q, z in ((0, 160), (.011, 160), (.022, 28))); clap = pan(flt(NZ(t), 900, 5200), .1) * cl[:, None] * .5 + w(700, 5000, .22, 3) * .14
    def tom(f, p):
        global_t = T(.62); t2 = global_t; y = np.sin(2 * np.pi * (f * t2 + f * .9 / 14 * (1 - np.exp(-t2 * 14)))) * np.exp(-t2 * 6.5) + flt(NZ(t2), 400, 5000) * np.exp(-t2 * 60) * .4; g = np.stack([flt(NZ(t2), 200, 3500), flt(NZ(t2), 200, 3500)], 1) * (np.exp(-t2 * 2) * gate(t2, .34))[:, None]; return pan(np.tanh(y * 1.8), p) * .7 + g * .17
    t = T(.12); sh = pan(flt(NZ(t), 5500, 13000) * np.sin(np.pi * t / .12) ** 2, -.4) * .5
    t = T(3.); f = 4.; q = 1 / (1 + ((t - 1.6) * f) ** 2)
    return dict(K, k=pan(k, 0), s=s, S=soft, p=clap, t=tom(190, -.45), u=tom(140, -.1), v=tom(102, .2), w=tom(74, .45), z=sh)
D = kit()
DR = {'stomp': dict(k='X..x....X.x.....', s='....X.......X...', p='....X.......X.x.', h='x...x...x...x...', z='..x...x...x...x.', w='..............x.'), 'pulse': dict(k='X.......x.......', h='x.x.x.x.x.x.x.x.'), 'ballad': dict(k='X.....x.x.......', s='....X.......X...', h='x.x.x.x.x.x.x.x.', z='..x...x...x...x.'), 'half': dict(k='X.........x.....', s='........X.......', h='x.x.x.x.x.x.x.x.'),
 'rock': dict(k='X.x.....X.x.....', s='....X.......X...', h='x.x.x.x.x.x.x.x.'), 'drive': dict(k='X...X...X...X...', s='....X.......X...', o='..x...x...x...x.', h='x.x.x.x.x.x.x.x.'), 'anthem': dict(k='X.....x.X.x.....', s='....X.......X...', r='x...x...x...x...', h='..x...x...x...x.', p='....X.......X...'),
 'big': dict(k='X...X...X...X.x.', s='....X.......X...', p='....X.......X...', r='x.x.x.x.x.x.x.x.'), 'toms': dict(k='X...X...X...X...', w='...x..x....x....', v='..........x...x.', h='x.x.x.x.x.x.x.x.'), 'strut': dict(k='X..x..x...x.....', s='....X.......X..S', h='x.x.x.x.x.x.x.x.', p='....X.......X...'), 'tick': dict(h='x...x...x...x...', z='..x...x...x...x.')}
BP = {'eight': 'x.x.x.x.x.x.x.x.', 'oct': 'x.o.x.o.x.o.x.o.', 'six': 'xxoxxxoxxxoxxxox', 'seq': 'x.xox.xox.xoxxox', 'long': 'x...............', 'synco': 'x..x..x.x..x..x.', 'pulse': 'x.x.x.x.x.x.x.x.'}
GP = {'eight': 'M.m.M.m.M.m.M.m.', 'hold': 'O...............', 'push': 'O.....O.........', 'stab': 'O..O..O.....m.m.', 'gallop': 'M.mmM.mmM.mmM.mm', 'accent': 'O.m.m.O.m.m.O.m.'}
def singer(S, notes, oct_, gain):  # one guitar, one string: slides, shakes, and starts to sing an octave up when it holds
    f = np.full(S.n, 220.); e = np.zeros(S.n); h = np.zeros(S.n); pf, pe = None, -9
    for t1, dd, m, g in notes:
        i = int(t1 * SR); n = min(int(dd * SR), S.n - i)
        if n <= 0: continue
        t = np.arange(n) / SR; tied = pf is not None and t1 - pe < .03; c = np.full(n, float(m)); c += (pf - m) * np.exp(-t * 60) if tied and abs(pf - m) < 5 else -(1.9 if dd > .8 else .7) * np.exp(-t * (20 if dd > .8 else 50)); c += .26 * np.sin(2 * np.pi * 5.3 * t) * np.clip((t - .30) * 2.2, 0, 1)
        f[i:i + n] = hz(c); ev = np.clip(t / .004, 0, 1) * (.8 + .5 * np.exp(-t * 20)) * np.exp(-t * .22); r = min(n, 1100); ev[-r:] *= np.linspace(1, .15, r); e[i:i + n] = ev * g; h[i:i + n] = np.clip((t - .5) * .8, 0, .55); pf, pe = m, t1 + dd
    y = (saw(f, S.n) * (1 - h * .4) + .45 * saw(f * 1.0022, S.n, .3) + h * saw(f * 2, S.n, .15)) * e; y = peak(flt(y, 120, 3400), 900, 4, .9); y = amp(y, gain, .86); return flt(y, 180, 5200)
def build(t):
    secs = t['secs']; bars = sum(len(t['ch'][s['p']]) for s in secs); extra = 3; S = Song(t['bpm'], 4, bars + extra); st = S.b / 4; plan = []; at = loopbar = 0
    for s in secs:
        if s.get('loop'): loopbar = at
        plan.append((at, s)); at += len(t['ch'][s['p']])
    plan.append((at, dict(next(s for s in secs if s.get('loop')), cut=extra))); di = {-1: np.zeros(S.n), 1: np.zeros(S.n)}; gt = {'lead': [], 'lead2': []}; sy = []
    for b0, s in plan:
        C = t['ch'][s['p']]; up = s.get('up', 0); n = min(len(C), s.get('cut', 99)); t0 = b0 * S.bar; lay = s['on'].split(); v0 = s.get('v', 1.)
        for i in range(n):
            root, pc, bs = chord(C[i]); pc = [(p + up) % 12 for p in pc]; low = 28 + (bs + up - 28) % 12; pr = 28 + (root + up - 28) % 12; tb = t0 + i * S.bar; last = i == len(C) - 1; hum = lambda a=.003: abs(R.normal(0, a))
            for L in lay:
                k, _, a = L.partition('=')
                if k == 'dr':
                    P = DR[a]; big = last and not s.get('nofill') and a not in ('tick', 'pulse')
                    small = i % 4 == 3 and not big and a not in ('tick', 'pulse')
                    for q, pt in P.items():
                        for j, c in enumerate(pt):
                            if c == '.' or (big and j >= 8 and q not in 'k'): continue
                            S.put('drum', tb + j * st + (hum() if q in 'hroz' else 0), D[q], (1. if c in 'X' else .62) * v0 * (.42 if q in 'hroz' else .55 if q == 'p' else 1) * R.uniform(.93, 1.03) * (1.25 if q in 'hr' and j % 4 == 0 else 1))
                    if big:
                        for j, q in zip((8, 9, 10, 11, 12, 13, 14, 15), 'stt uvvw'.replace(' ', 'u')): S.put('drum', tb + j * st, D[q], .72 + j * .02)
                    if small: S.put('drum', tb + 14 * st, D['v'], .6); S.put('drum', tb + 15 * st, D['w'], .7)
                    if i == 0 and a not in ('tick', 'pulse'): S.put('drum', tb, K['c'], .7); S.put('drum', tb, K['C'], .5)
                elif k == 'bass':
                    pt = BP[a]; js = [j for j in range(16) if pt[j] != '.']
                    for x, j in enumerate(js): d = ((js[x + 1] if x + 1 < len(js) else 16) - j) * st; S.put('bass', tb + j * st, bassn(low, round(d * .96, 4), 0) if a in ('long', 'eight') else sbass(low + (12 if pt[j] == 'o' else 0), round(d * .86, 4), j % 4 == 0), 1. if j % 4 == 0 else .82)
                elif k == 'pad': [S.put('pad', tb, jpad(m, round(S.bar, 4), float(a or .5))) for m in voice(pc, 55)]
                elif k == 'ep': vs = voice(pc, 57); [S.put('ep', tb + o * S.b + hum(.004), epno(m, round(l * S.b, 4), q), 1.) for o, l, q in ((0, 1.5, .85), (1.5, 1, .6), (2.5, 1.5, .7)) for m in vs]
                elif k == 'eparp': vs = voice(pc, 57); vs = [low + 24] + vs + [m + 12 for m in vs]; [S.put('ep', tb + j * st * 2 + hum(.004), epno(vs[q % len(vs)], round(S.b, 4), .8 if j % 4 == 0 else .55), 1.) for j, q in enumerate((0, 2, 3, 4, 5, 4, 3, 2))]
                elif k == 'seq': vs = voice(pc, 60); vs += [m + 12 for m in vs]; sh = t['seq']; [S.put('seq', tb + j * st, pan(seqn(vs[sh[j % len(sh)] % len(vs)] + (12 if a == 'hi' else 0), round(st * .8, 4), round(.25 + .5 * (i % 8) / 8, 2)).mean(1) * 1.4, .5 if j % 2 else -.5), 1. if j % 4 == 0 else .68) for j in range(16)]
                elif k == 'br': rh = t['stab'][int(a or 0) if a.isdigit() else 0][i % len(t['stab'][0])]; [S.put('sbr', tb + float(o) * S.b, sbrass(m, round(float(l) * S.b, 4), float(l) > 1.4), 1.) for o, l in (q.split('/') for q in rh.split()) for m in voice(pc, 57) + [voice(pc[:1], 57)[0] - 12]]
                elif k == 'clean': vs = voice(pc, 55); vs += [m + 12 for m in vs]; [S.put('clean', tb + j * st * 2, pan(pluck(vs[q % len(vs)], round(S.b * 1.6, 4), 0, 1), -.3 if j % 2 else .3), .9 if j % 4 == 0 else .7) for j, q in enumerate((0, 2, 4, 3, 5, 3, 4, 2))]
                elif k == 'gtr':
                    pt = GP[a]; js = [j for j in range(16) if pt[j] != '.']
                    for x, j in enumerate(js):
                        c = pt[j]; d = ((js[x + 1] if x + 1 < len(js) else 16) - j) * st; base = (low if c in 'Mm' else pr) + 12
                        for sd in (-1, 1):
                            for z, (iv, g) in enumerate(((0, 1), (7, .8), (12, .6)) if c == 'O' or root == bs else ((0, 1), (12, .6))): y = pluck(base + iv, round(d, 4), c in 'Mm', sd); i0 = int((tb + j * st + z * .003 + hum()) * SR); y = y[:S.n - i0]; di[sd][i0:i0 + len(y)] += y * g * (1 if c in 'MO' else .8)
                elif k == 'bell' and i % int(a or 4) == 0: S.put('bell', tb, tube(low + 24, 1), .9)
                elif k == 'boom' and i == 0: S.put('low', tb, K['B'], .9)
                elif k == 'rise' and last: q = T(S.bar); S.put('fx', tb, pan(flt(NZ(q), 700, 8000) * (q / q[-1]) ** 2.4, 0), .3)
                elif k == 'jet' and i == 0:  # one jet comes from the left, passes low, and is gone to the right
                    q = T(4 * S.bar); u = (q - q[-1] * .55) / 1.3; g = 1 / (1 + u * u); x = NZ(q); far = flt(x, 60, 420); near = flt(x, 150, 5200); w = 2 * np.pi * np.cumsum(1500 - 420 * np.tanh(u)) / SR; y = far * g ** .6 * 1.4 + near * g ** 1.5 * .55 + np.sin(w) * g ** 2 * .05; p = np.tanh(u) * .85; y *= np.clip(q / 1.5, 0, 1) * np.clip((q[-1] - q) / 1.5, 0, 1); S.put('fx', tb, np.stack([y * np.cos((p + 1) * np.pi / 4), y * np.sin((p + 1) * np.pi / 4)], 1), 1.)
        for L in lay:
            k, _, a = L.partition('=')
            if k not in ('lead', 'lead2', 'syn', 'horn', 'key'): continue
            nm, _, o = a.partition('@'); o = int(o or 0) + up; tm = 0
            for m, d in parse(t['mel'][nm]):
                if tm >= n * 4: break
                if m is not None:
                    t1, dd = t0 + tm * S.b, d * S.b
                    if k in gt: gt[k].append((t1, dd, m + o, v0))
                    elif k == 'syn': sy.append((t1, dd, m + o))
                    elif k == 'horn': [S.put('horn', t1, sbrass(m + o + q, round(dd * .95, 4), dd > .7), g) for q, g in ((0, 1), (-12, .7))]
                    elif k == 'key': S.put('key', t1, epno(m + o, round(dd * 1.1, 4), .95)); S.put('key', t1, M.bell(m + o + 12, round(dd, 4)), .16)
                tm += d
    if np.abs(di[1]).max() > 0: S.bus['gtr'] = np.stack([amp(di[-1], 9) + .15 * amp(di[1], 9), amp(di[1], 9) + .15 * amp(di[-1], 9)], 1)
    for k, nt in gt.items():
        if nt: S.bus[k] = echo(chorus(pan(singer(S, sorted(nt), 0, 6.5), .0 if k == 'lead' else .35), .0012, .8, .35), S.b * .75, (.30, .20, .11))
    if sy:
        f = np.full(S.n, 220.); e = np.zeros(S.n); pf = None
        for t1, dd, m in sorted(sy): i = int(t1 * SR); n = min(int(dd * .96 * SR), S.n - i); t_ = np.arange(n) / SR; c = np.full(n, float(m)) + ((pf - m) * np.exp(-t_ * 45) if pf is not None else 0) + .16 * np.sin(2 * np.pi * 5.8 * t_) * np.clip((t_ - .25) * 3, 0, 1); f[i:i + n] = hz(c); e[i:i + n] = adsr(n, .008, .3, .8, .04); pf = m
        y = (saw(f, S.n) - saw(f, S.n, .42) + .5 * saw(f * 1.006, S.n, .2)) * e; S.bus['syn'] = echo(chorus(peak(flt(y, 180, 4600), 1500, 3, 1), .002, .6, .6), S.b * .75, (.28, .18, .1))
    if 'clean' in S.bus: S.bus['clean'] = echo(chorus(S.bus['clean'], .003, .7, .9), S.b * .5, (.25, .15))
    lv = np.ones(S.n)
    for b0, s in plan: lv[int(b0 * S.bar * SR):] = s.get('lv', 1.)
    k = int(.12 * SR); lv = np.convolve(np.pad(lv, (k, k), 'edge'), np.ones(k) / k, 'same')[k:-k]; S.lv = lv[:S.n, None]; return S, loopbar * S.bar, at * S.bar
M.MIX.update(drum=-14, low=-22, bass=-19, gtr=-23, lead=-19.5, lead2=-23, syn=-19.5, sbr=-22.5, horn=-20, pad=-26, ep=-23.5, key=-20, seq=-28, clean=-25.5, bell=-24, fx=-31); M.WET.update(drum=.04, lead=.24, lead2=.24, syn=.2, sbr=.18, horn=.26, pad=.3, ep=.2, key=.28, seq=.18, clean=.25, bell=.5, fx=.3)
def join(x, a, b, n=1300):  # the last 30 ms before the loop's end melt into what comes before its start, so the join never clicks
    a, b = round(a * SR), round(b * SR); f = (.5 - .5 * np.cos(np.linspace(0, np.pi, n)))[:, None]; x[b - n:b] = x[b - n:b] * (1 - f) + x[a - n:a] * f; return x
def check(name, t):  # long notes that rub against their chord
    for nm, p in t['on'].items():
        for q in p:
            tm = 0; C = t['ch'][q]
            for m, d in parse(t['mel'][nm]):
                bar = int(tm // 4)
                if m is not None and d >= 1 and bar < len(C):
                    _, pc, bs = chord(C[bar])
                    if m % 12 not in pc and (d >= 1.5 or any((m - x) % 12 in (1, 11) for x in pc)): print('  rub', name, nm, 'bar', bar + 1, C[bar], m, d)
                if m is not None and tm % 4 + d > 4.001: print('  over the bar', name, nm, bar + 1)
                tm += d
            if abs(tm - 4 * len(C)) > .001: print('  length', name, nm, tm)
if __name__ == '__main__':
    import soundfile as sf
    for name in sys.argv[2:] or TRACKS:
        t = TRACKS[name]; check(name, t); S, a, b = build(t); x, rep = master(S, t); a += 1.5 * S.bar; b += 1.5 * S.bar; x = x[:int((b + 1.2) * SR)]; x[-2000:] *= np.linspace(1, 0, 2000)[:, None]; x = join(x, a, b); sf.write(f'{sys.argv[1]}/{name}.wav', x, SR, subtype='PCM_16'); json.dump({'title': t['title'], 'a': round(a, 4), 'b': round(b, 4)}, open(f'{sys.argv[1]}/{name}.json', 'w')); print(name, f'{b:.1f}s loop from {a:.1f}', f'{loud(x):.1f} LUFS peak {np.abs(x).max():.2f}', rep)
