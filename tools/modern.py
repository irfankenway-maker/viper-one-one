# The modern tracks: the score of a serious military film, made only with arithmetic. Same mixing desk as music.py, other players:
# low strings that pulse, a wall of war drums, horns, a great low brass blast, a clock, a felt piano, slow glass-thin strings.
# usage: python tools/modern.py outdir [track ...]   then tools/modern.sh turns the files into MP3
import sys, json, numpy as np
import music as M
from scipy.ndimage import uniform_filter1d
from music import SR, T, NZ, hz, flt, peak, saw, adsr, pan, pluck, amp, parse, Song, master, loud, lfilter
from retro import chord, voice, chorus, join
from modern_tracks import TRACKS
M.HALL = M.ir(3.6, 4600, .028); R = M.R; CA = {}
def takes(k):  # every note exists in k slightly different recordings, played in turn, so fast repeats never sound like a machine
    def deco(fn):
        turn = {}
        def g(*a):
            i = turn[a] = (turn.get(a, -1) + 1) % k; q = (fn.__name__, i) + a
            if q not in CA: CA[q] = fn(*a)
            return CA[q]
        return g
    return deco
q4 = lambda v: round(min(1., max(.25, v)) * 4) / 4  # four strengths: harder is also brighter
def section(m, n, k, cents, vib=.0025, wide=1.):  # k players who never quite agree
    t = np.arange(n) / SR; out = np.zeros((n, 2))
    for i in range(k): c = R.normal(0, cents); f = hz(m) * 2 ** (c / 1200) * (1 + vib * np.clip(t * 2.5 - .3, 0, 1) * np.sin(2 * np.pi * R.uniform(4.6, 5.8) * t + R.uniform(0, 6))); out += pan(saw(f, n, R.random()), wide * (2 * i / max(1, k - 1) - 1) * .8)
    return out / np.sqrt(k)
@takes(3)
def spic(m, d, v):  # short bows, close to the string
    n = int((min(d, .22) + .16) * SR); t = np.arange(n) / SR; y = section(m, n, 6, 5, 0); y += pan(flt(NZ(t), 900, 5000) * np.exp(-t * 70), 0) * .55 * v; hi = 900 + hz(m) * 2.5 + 3600 * v ** 1.5; e = np.exp(-t * 15)[:, None]
    y = flt(y, 60, 480 + hz(m)) * (1 - e) + flt(y, 60, hi) * e; y = peak(peak(y, 330, 3, 1.1), 2400, 3.5 * v, 1); return y * (np.clip(t / .006, 0, 1) * (np.exp(-t * 11) * .85 + .15) * np.clip((n / SR - t) / .1, 0, 1))[:, None] * .4
@takes(2)
def sus(m, d, v, swell):  # long bows; swell: they lean into the note
    n = int((d + .8) * SR); t = np.arange(n) / SR; y = section(m, n, 7, 6, .0032); x = np.clip(t / d, 0, 1); q = (.3 + .7 * x ** 1.6 if swell else np.full(n, .75) + .25 * np.sin(np.pi * x)) * v; q = q[:, None]
    y = flt(y, 110, 900) * (1 - q) + flt(y, 110, 1500 + 3600 * v) * q; return peak(y, 2700, 2, 1) * (adsr(n, .28, .4, .92, .75))[:, None] * (.45 + .55 * q) * .3
@takes(2)
def glass(m, d):  # harmonics high up, trembling
    n = int((d + 1.2) * SR); t = np.arange(n) / SR; y = sum(pan(np.sin(2 * np.pi * hz(m) * 2 ** (R.normal(0, 4) / 1200) * t + R.uniform(0, 6)) * (1 + .5 * np.sin(2 * np.pi * R.uniform(6, 9) * t + i)) + .3 * np.sin(4 * np.pi * hz(m) * t + i), (i - 2) / 2) for i in range(5)); air = flt(R.normal(0, 1, (n, 2)), hz(m) * .92, hz(m) * 1.08) * 1.6
    return (y + air) * adsr(n, min(1.2, d * .4), .5, .9, 1.1)[:, None] * .1
@takes(2)
def horns(m, d, v):  # six horns: dark when soft, brass when hard
    n = int((d + .28) * SR); t = np.arange(n) / SR; at = .11 - .06 * v; out = np.zeros((n, 2)); e = np.clip(t / at, 0, 1) * (.55 + .25 * np.exp(-np.clip(t - at, 0, 99) * 3) + .2 * np.clip(t / max(d, .1), 0, 1))
    for i in range(6): f = hz(m) * 2 ** (R.normal(0, 5) / 1200) * (1 - .015 * np.exp(-t * 28)) * (1 + .003 * np.sin(2 * np.pi * R.uniform(4.6, 5.4) * t + i) * np.clip(t * 2 - .6, 0, 1)); y = saw(f, n, R.random()); out += pan(flt(y, 70, 420 + hz(m)) * (1 - e * v) + flt(y, 70, 700 + hz(m) * (1.6 + 3.4 * v)) * e * v, (i - 2.5) / 4)
    out = peak(peak(out, 430, 3.5, 1.1), 1150, 2 + 2 * v, 1.3); return out * (adsr(n, at, .3, .88, .24) * (.35 + .65 * v))[:, None] * .2
@takes(2)
def braam(m, d):  # everybody low at once, torn open and closing again
    n = int((d + .9) * SR); t = np.arange(n) / SR; y = sum(section(m + o, n, 5, 9, .001) * g for o, g in ((0, 1), (12, .8), (19, .45), (24, .4))); e = (np.clip(t / .05, 0, 1) * np.exp(-t * 1.5))[:, None]; y = flt(y, 30, 260) * (1 - e) + flt(y, 30, 3200) * e; y = np.tanh(y * 1.5); y = peak(y, 620, 4, 1); return (y * adsr(n, .02, .5, .85, .8)[:, None] * np.exp(-t * .55)[:, None] + pan(np.sin(2 * np.pi * hz(m) * t) * np.exp(-t * 1.1), 0) * .8) * .45
@takes(2)
def puls(m, d, br):  # the machine under it: a dark synthesiser, one short step
    n = int((d + .03) * SR); t = np.arange(n) / SR; y = saw(hz(m), n, .1) + saw(hz(m) * 1.005, n, .6) * .8 + .6 * np.sin(np.pi * hz(m) * t * 2); e = np.exp(-t * 17); y = flt(y, 40, 190 + 260 * br, 2) * (1 - e) + flt(y, 40, 420 + 2100 * br, 2) * e; return pan(np.tanh(y * 1.5) * adsr(n, .003, .12, .55, .03), 0) * .5
@takes(2)
def drone(m, d):  # the ground it all stands on
    n = int((d + 1.4) * SR); t = np.arange(n) / SR; y = section(m, n, 5, 7, 0) + section(m + 12, n, 4, 6, .001) * .5; lfo = (.5 + .5 * np.sin(2 * np.pi * .11 * t + R.uniform(0, 6)))[:, None]; y = flt(y, 30, 210) * (1 - lfo) + flt(y, 30, 620) * lfo; return (y + pan(np.sin(2 * np.pi * hz(m) * t), 0) * .9) * adsr(n, .9, .5, .95, 1.3)[:, None] * .3
@takes(2)
def felt(m, d, v):  # a piano with the soft pedal down
    n = int(min(6, d + 2.2) * SR); t = np.arange(n) / SR; f = hz(m); y = np.zeros(n); B = 3e-4
    for h in range(1, 12): fh = f * h * np.sqrt(1 + B * h * h); y += (0 if fh > 9000 else 1) * np.sin(2 * np.pi * fh * t + R.uniform(0, 6)) * h ** (-1.9 + .7 * v) * (np.exp(-t * (.55 + .33 * h) * (f / 220) ** .4) * .8 + .2 * np.exp(-t * .5 * h ** .5)) * (1 + .2 * np.sin(2 * np.pi * .7 * t + h))
    knock = flt(NZ(t), 150, 900) * np.exp(-t * 55) * .22; return pan((y + knock) * np.clip(t / .004, 0, 1) * np.clip((n / SR - t) / .5, 0, 1), np.clip((m - 60) / 34, -.6, .6)) * (.35 + .65 * v) * .5
@takes(2)
def cello(m, d, v):  # a few cellos alone with the tune
    n = int((d + .5) * SR); t = np.arange(n) / SR; y = section(m, n, 4, 4, .0055, .5) + pan(flt(NZ(t), 1500, 5000), 0) * .03; y = peak(peak(peak(flt(y, 90, 1500 + 2400 * v), 240, 3, 1.2), 520, 3, 1.4), 1400, 2.5, 1.3); x = np.clip(t / d, 0, 1); return y * (adsr(n, .13, .3, .9, .45) * (.6 + .4 * np.sin(np.pi * x ** .8)))[:, None] * .4
# ---- the war drums. each a few takes, each struck by several men
def hit(f0, drop, dec, d, skin, men):
    t = T(d); out = np.zeros((len(t), 2))
    for i in range(men): o = int(abs(R.normal(0, .006)) * SR) * (i > 0); f = f0 * R.uniform(.96, 1.04); y = np.sin(2 * np.pi * (f * t + drop / 24 * (1 - np.exp(-t * 24)))) * np.exp(-t * dec) + .45 * np.sin(2 * np.pi * f * 1.59 * t) * np.exp(-t * dec * 1.9) + .22 * np.sin(2 * np.pi * f * 2.3 * t) * np.exp(-t * dec * 3) + flt(NZ(t), 180, skin) * np.exp(-t * 42) * .75 + flt(NZ(t), 2200, 8000) * np.exp(-t * 220) * .4; out[o:] += pan(y, (i - (men - 1) / 2) / men)[:len(t) - o]
    return np.tanh(out / np.sqrt(men) * 1.9) * .75
def kit():
    t = T(.34); sn = lambda: pan(np.tanh(((np.sin(2 * np.pi * 205 * t) + .5 * np.sin(2 * np.pi * 342 * t)) * np.exp(-t * 26) * .7 + flt(NZ(t), 1500, 9500) * (np.exp(-t * 20) * .7 + np.exp(-t * 100) * .5)) * 1.6), R.uniform(-.3, .3)) * .6
    def big(): u = T(1.3); a = np.stack([flt(NZ(u), 260, 6500), flt(NZ(u), 260, 6500)], 1) * (np.exp(-u * 5) * np.clip(u / .003, 0, 1))[:, None]; b = pan((np.sin(2 * np.pi * (150 * u + 3 * (1 - np.exp(-u * 40)))) + .5 * np.sin(2 * np.pi * 236 * u)) * np.exp(-u * 13), 0); return np.tanh((b + a * .75) * 1.7) * .7
    def met(d, dec, lo, g): u = T(d); return flt(sum(np.sin(2 * np.pi * f * u + R.uniform(0, 6)) for f in (3271, 4513, 5297, 6803, 7919, 9311)) * .12 + NZ(u) * .6, lo, 13000) * np.exp(-u * dec) * g
    def anvil(): u = T(1.6); return pan(sum(np.sin(2 * np.pi * f * R.uniform(.998, 1.002) * u) * np.exp(-u * z) * g for f, z, g in ((412, 5, .5), (1130, 6, .8), (1764, 8, .6), (2917, 9, .5), (4310, 14, .4), (6120, 20, .3))) + flt(NZ(u), 1500, 9000) * np.exp(-u * 120), -.35) * .3
    def clock(f): u = T(.09); return pan((np.sin(2 * np.pi * f * u) * np.exp(-u * 95) + .5 * np.sin(2 * np.pi * f * 2.76 * u) * np.exp(-u * 150) + flt(NZ(u), 3000, 9000) * np.exp(-u * 500) * .8), .25) * .5
    def cym(): u = T(3.4); return np.stack([flt(NZ(u) * .8, 2400, 13000), flt(NZ(u) * .8, 2400, 13000)], 1) * (np.exp(-u * 1.6) * .55 + np.exp(-u * 11) * .45)[:, None] * np.clip(u / .003, 0, 1)[:, None] * .6
    u = T(4); sub = pan(np.tanh(np.sin(2 * np.pi * (31 * u + 70 / 4.5 * (1 - np.exp(-u * 4.5)))) * np.exp(-u * 1.25) * 2) + flt(NZ(u), 40, 900) * np.exp(-u * 9) * .5, 0) * .8
    k = T(.4); kick = pan(np.tanh((np.sin(2 * np.pi * (47 * k + 130 / 38 * (1 - np.exp(-k * 38)))) * np.exp(-k * 10) + flt(NZ(k), 2500, 8000) * np.exp(-k * 280) * .5) * 2.2) * .8, 0)
    return dict(D=[hit(56, 46, 3.6, 1.7, 1500, 4) for _ in range(3)], M=[hit(88, 52, 5.5, 1.1, 2400, 3) for _ in range(3)], H=[hit(148, 60, 9, .7, 4200, 2) for _ in range(4)], s=[sn() for _ in range(5)], S=[big() for _ in range(2)], k=[kick], h=[pan(met(.07, 75, 7000, .5), .4) for _ in range(4)], o=[pan(met(.3, 14, 6500, .4), -.4) for _ in range(2)], A=[anvil() for _ in range(2)], c=[clock(2350)], d=[clock(1780)], C=[cym() for _ in range(2)], B=[sub])
K = kit(); LVL = dict(D=1, M=.8, H=.55, s=.42, S=.95, k=.9, h=.3, o=.32, A=.35, c=.4, d=.36)
# sixteenth steps; capital = hard, small = medium, a comma = barely
DR = {'pulse': dict(D='X.......x.......'), 'heart': dict(D='X..x............'), 'clock': dict(c='X...x...x...x...', d='..,...,...,...,.'), 'clock16': dict(c='X.,.x.,.x.,.x.,.', d='.,.,.,.,.,.,.,.,', h='x...x...x...x...'),
 'far': dict(D='X.....x.....x...', M='..........,...,,'), 'march': dict(D='X.......X.....x.', s='x.,,x.,,x.,,x,,,', M='....x.......x...'), 'war': dict(D='X..X..X...X.X...', M='..x..x..xx.x..xx', H='x.,,x.,,x.,,x.,,'), 'war2': dict(D='X.....X.X.....X.', M='...x.x....xx.x..', H='x,,x,,x,x,,x,,x,', A='....x.......x...'),
 'drive': dict(k='X...x.X.X..x..x.', S='....X.......X...', H=',.x.,.x.,.x.,.xx', h='x.x.x.x.x.x.x.x.', D='X.......X.......'), 'full': dict(k='X..xX.x.X..xX.x.', S='....X.......X...', D='X..X..X.X..X..X.', M='..x..x.x..x..xxx', h='x.x.x.x.x.x.x.x.', o='..x...x...x...x.'), 'half': dict(k='X.....x...x.....', S='........X.......', D='X.........x.....', H='x.,,x.,,x.,,x.xx', h='x...x...x...x...'),
 'run': dict(k='X.x.X.x.X.x.X.x.', S='....X.......X..x', H='x,x,x,x,x,x,x,x,', h='x.x.x.x.x.x.x.x.', M='...x..x....x..x.'), 'hits': dict(D='X..X..X.........', S='X..X..X.........'), 'snare': dict(s='x,,,x,,,x,,,x,x,'), 'slow': dict(D='X...............', M='............x.x.'),
 'odd': dict(D='X.....X...X...', M='..x.x...x...xx', H='x,,x,,x,,,x,,,'), 'oddfull': dict(k='X..x..X.x.X.x.', S='......X.......', D='X.....X...X...', M='...xx...x.x.xx', H='x,x,x,x,x,x,x,', h='x.x.x.x.x.x.x.'), 'oddclock': dict(c='X.....x...x...', d='..,.,...,...,.')}
# low strings. r root, f fifth, o octave, t third, n a half step above the root (danger), b the fifth below; capital = accent
OS = {'drive': 'RrrRrrRrRrrRrrRr', 'gallop': 'R.rrR.rrR.rrR.rr', 'climb': 'RrfrOrfrRrfrOrtr', 'stab': 'R..R..R.....R.R.', 'eight': 'R.r.f.r.R.r.t.r.', 'danger': 'RrrRrrNrRrrRrrTr', 'sneak': 'R.......r...r...', 'tide': 'R..r..f...o...f.', 'saw': 'RrRrOrRrRrRrTrNr', 'soft': 'R.r.r.r.R.r.r.r.', 'odd': 'RrrRrrOrrrTrrr', 'oddn': 'RrrRrrNrrrRrTr', 'odds': 'R..R..R...R...'}
# violins above them: numbers are chord notes counted from below
VS = {'arc': (0, 1, 2, 3, 4, 3, 2, 1), 'turn': (0, 2, 1, 2, 3, 2, 1, 2), 'push': (3, 0, 0, 3, 0, 0, 3, 0), 'high': (3, 2, 3, 4, 3, 2, 3, 5), 'odd': (0, 2, 3, 0, 2, 3, 4)}
GP = {'chug': 'M.mmM.mmM.mmM.m.', 'hold': 'O...............', 'push': 'O.....O...O.....', 'stab': 'O..O..O.....O.O.', 'drive': 'MmmMmmMmMmmMmmMm', 'odd': 'M.mM.mM.mmM.m.'}
def build(t):
    secs, bt = t['secs'], t.get('beats', 4); bars = sum(len(t['ch'][s['p']]) for s in secs); extra = 3; S = Song(t['bpm'], bt, bars + extra); st = S.b / 4; N = int(bt * 4); plan = []; at = loopbar = 0
    for s in secs:
        if s.get('loop'): loopbar = at
        plan.append((at, s)); at += len(t['ch'][s['p']])
    plan.append((at, dict(next(s for s in secs if s.get('loop')), cut=extra))); di = {-1: np.zeros(S.n), 1: np.zeros(S.n)}
    late = lambda a=.004: abs(R.normal(0, a)); drum = lambda q, tm, g: S.put('low' if q in 'DB' else 'met' if q in 'hocdA' else 'drum', tm, K[q][R.integers(len(K[q]))], g)
    for b0, s in plan:
        C = t['ch'][s['p']]; up = s.get('up', 0); n = min(len(C), s.get('cut', 99)); t0 = b0 * S.bar; lay = s['on'].split(); va, vb = s['v'] if isinstance(s.get('v'), tuple) else (s.get('v', .8),) * 2; V = lambda x: va + (vb - va) * min(1, x / len(C))
        runs = []  # chords that stay the same are held, not struck again
        for i in range(n):
            if runs and C[runs[-1][0]] == C[i] and runs[-1][1] < 4: runs[-1][1] += 1
            else: runs.append([i, 1])
        for i, ln in runs:
            root, pc, bs = chord(C[i]); pc = [(p + up) % 12 for p in pc]; low = 28 + (bs + up - 28) % 12; tb = t0 + i * S.bar; d = round(ln * S.bar, 4); v = V(i)
            for L in lay:
                k, _, a = L.partition('=')
                if k == 'sus': [S.put('sus', tb, sus(m, d, q4(v), a == 'up')) for m in voice(pc, 55)]; S.put('sus', tb, sus(low + 12, d, q4(v), False), .8)
                elif k == 'high': [S.put('sus', tb, sus(m, d, q4(v), a == 'up'), .55) for m in voice(pc, 71)[:2]]
                elif k == 'glass': S.put('glass', tb, glass(voice(pc[-1:] if a == 'top' else pc[:1], 84)[0], d))
                elif k == 'drone': S.put('drone', tb, drone(low if low > 30 else low + 12, d))
                elif k == 'choral': [S.put('horn', tb, horns(m, d * .97, q4(v * .8)), .6) for m in voice(pc, 50)]
        for i in range(n):
            root, pc, bs = chord(C[i]); pc = [(p + up) % 12 for p in pc]; low = 28 + (bs + up - 28) % 12; pr = 28 + (root + up - 28) % 12; tb = t0 + i * S.bar; last = i == len(C) - 1; third = next(((p - (bs + up)) % 12 for p in pc if (p - (bs + up)) % 12 in (3, 4)), 7); W = lambda j: V(i + j / N)
            for L in lay:
                k, _, a = L.partition('=')
                if k == 'dr':
                    fill = last and a not in ('pulse', 'heart', 'clock', 'clock16', 'far', 'snare', 'slow', 'oddclock')
                    for q, pt in DR[a].items():
                        for j in range(N):
                            c = pt[j % len(pt)]
                            if c == '.' or fill and j >= N // 2 and q in 'SMHs': continue
                            drum(q, tb + j * st + late(.003), LVL[q] * W(j) ** 1.2 * (1. if c.isupper() else .62 if c == 'x' else .26) * R.uniform(.9, 1.06))
                    if fill:
                        for j in range(N // 2, N): z = (j - N // 2) / (N // 2); drum('H' if j % 4 in (1, 3) else 'M', tb + j * st + late(.003), (.35 + .55 * z) * W(j)); drum('s', tb + j * st, (.12 + .3 * z) * W(j))
                    if i == 0 and a in ('war', 'war2', 'drive', 'full', 'run', 'half', 'oddfull', 'hits'): S.put('drum', tb, K['C'][0], .55 * W(0)); S.put('drum', tb, K['C'][1][:, ::-1], .4 * W(0))
                elif k in ('cel', 'pul'):
                    pt = OS[a]; base = low + (12 if low < 34 else 0)
                    for j in range(N):
                        c = pt[j % len(pt)]
                        if c == '.': continue
                        iv = dict(r=0, f=7, o=12, t=third, n=1, b=-5)[c.lower()]; hard = c.isupper(); w = W(j) * (1. if hard else .62)
                        if k == 'pul': S.put('pul', tb + j * st, puls(base - (12 if base > 36 else 0) + iv, round(st * .92, 4), q4(W(j))), 1. if hard else .7)
                        else: S.put('cel', tb + j * st + late(), spic(base + iv, round(st, 4), q4(w)), .4 + .6 * w); S.put('cel', tb + j * st + late(), spic(base + 12 + iv, round(st, 4), q4(w)), (.4 + .6 * w) * .7)
                elif k == 'vln':
                    nm, _, o = a.partition('@'); vs = voice(pc, 62); vs += [m + 12 for m in vs]; sh = VS[nm]
                    for j in range(N): w = W(j) * (1. if j % 4 == 0 or nm == 'push' and sh[j % 8] == 3 else .6); S.put('vln', tb + j * st + late(), spic(vs[sh[j % len(sh)] % len(vs)] + int(o or 0), round(st, 4), q4(w)), .4 + .6 * w)
                elif k == 'braam' and i % int(a or 4) == 0: S.put('braam', tb, braam(low if low > 30 else low + 12, round(min(S.bar * 1.5, 3.2), 3)), W(0)); drum('B', tb, .7 * W(0))
                elif k == 'boom' and i % int(a or 8) == 0: drum('B', tb, .9 * W(0))
                elif k == 'brs':  # short blows of the whole brass
                    for j, c in enumerate(OS[a][:N]):
                        if c != '.': [S.put('brs', tb + j * st + late(.005), horns(m, round(st * 1.5, 4), q4(W(j))), 1.) for m in (low + 12, low + 24) + tuple(voice(pc, 55))]
                elif k == 'keys':  # soft broken chords on the piano
                    vs = [low + 12, low + 24] + voice(pc, 60); [S.put('felt', tb + j * S.b * .5 + late(.008), felt(vs[q % len(vs)], round(S.b, 3), q4(W(0) * (.8 if j == 0 else .5))), .8) for j, q in enumerate((0, 2, 3, 4, 1, 3, 4, 2)[:int(bt * 2)]) if a != 'thin' or j in (0, 3, 6)]
                elif k == 'toll' and i % int(a or 2) == 0: S.put('felt', tb, felt(low + 12, 4., q4(W(0))), 1.1); S.put('felt', tb, felt(low, 4., q4(W(0))), .9)
                elif k == 'rise' and last: q = T(S.bar); z = q / q[-1]; w_ = 2 * np.pi * np.cumsum(180 * 2 ** (z * 2.2)) / SR; S.put('fx', tb, pan(flt(NZ(q), 500, 9000) * z ** 2.6 + np.sin(w_ + 2 * np.sin(w_ * .5)) * z ** 3 * .25, 0) * np.clip((1 - z) * 40, 0, 1)[:, None], .4)
                elif k == 'gtr':
                    pt = GP[a]; js = [j for j in range(N) if pt[j % len(pt)] != '.']
                    for x, j in enumerate(js):
                        c = pt[j % len(pt)]; d = ((js[x + 1] if x + 1 < len(js) else N) - j) * st; base = (pr if c == 'O' else low) + (12 if (pr if c == 'O' else low) < 35 else 0)
                        for sd in (-1, 1):
                            for z, (iv, g) in enumerate(((0, 1), (7, .8), (12, .6)) if c == 'O' else ((0, 1), (12, .5))): y = pluck(base + iv, round(d, 4), c != 'O', sd); i0 = int((tb + j * st + z * .003 + late(.003)) * SR); y = y[:S.n - i0]; di[sd][i0:i0 + len(y)] += y * g * (1 if c.isupper() else .75) * W(j)
        for L in lay:
            k, _, a = L.partition('=')
            if k not in ('horn', 'cello', 'piano', 'line'): continue
            nm, _, o = a.partition('@'); o = int(o or 0) + up; tm = 0
            for m, d in parse(t['mel'][nm]):
                if tm >= n * bt: break
                if m is not None:
                    t1, dd = t0 + tm * S.b + late(.006), round(d * S.b, 4); v = V(tm / bt)
                    if k == 'horn': S.put('horn', t1, horns(m + o, round(dd * .97, 4), q4(v))); S.put('horn', t1, horns(m + o - 12, round(dd * .97, 4), q4(v)), .7)
                    elif k == 'cello': S.put('cello', t1, cello(m + o, dd, q4(v))); S.put('cello', t1, cello(m + o - 12, dd, q4(v)), .6)
                    elif k == 'piano': S.put('felt', t1, felt(m + o, dd, q4(v * .9)), 1.2)
                    elif k == 'line': S.put('line', t1, sus(m + o, dd, q4(v), False)); S.put('line', t1, sus(m + o + 12, dd, q4(v), False), .65)
                tm += d
    if np.abs(di[1]).max() > 0: S.bus['gtr'] = np.stack([amp(di[-1], 12, .8) + .12 * amp(di[1], 12, .8), amp(di[1], 12, .8) + .12 * amp(di[-1], 12, .8)], 1)
    for k in ('cel', 'vln', 'sus', 'line', 'horn', 'brs', 'cello', 'felt', 'braam'):
        if k in S.bus: S.bus[k] = peak(S.bus[k], 4600, 4.5, .55)  # rosin and breath: without it all is soft and far away
    lv = np.ones(S.n)
    for b0, s in plan: lv[int(b0 * S.bar * SR):] = s.get('lv', 1.)
    lv = uniform_filter1d(lv, int(.25 * SR), mode='nearest'); S.lv = lv[:S.n, None]; return S, loopbar * S.bar, at * S.bar
M.GAIN = dict(drum=-5.2, low=-11, met=16, cel=.3, vln=-3.3, sus=-8.3, line=-.8, horn=-6, brs=-11.5, braam=-1.5, pul=-3.5, drone=-10, glass=-15, felt=-2.5, cello=-5.5, gtr=-22.5, fx=-4)
M.WET = dict(drum=.22, low=.16, met=.2, cel=.2, vln=.28, sus=.36, line=.36, horn=.38, brs=.34, braam=.3, pul=.04, drone=.15, glass=.6, felt=.42, cello=.36, gtr=.05, fx=.3)
def check(name, t):  # the length of every tune, notes over the bar line, long notes that rub against their chord
    bt = t.get('beats', 4)
    for nm, p in t['on'].items():
        for q in p:
            tm = 0; C = t['ch'][q]
            for m, d in parse(t['mel'][nm]):
                bar = int(tm // bt)
                if m is not None and d >= 1 and bar < len(C):
                    _, pc, bs = chord(C[bar])
                    if m % 12 not in pc and (d >= 1.5 or any((m - x) % 12 in (1, 11) for x in pc)): print('  rub', name, nm, 'bar', bar + 1, C[bar], m, d)
                if m is not None and tm % bt + d > bt + .001: print('  over the bar', name, nm, bar + 1)
                tm += d
            if abs(tm - bt * len(C)) > .001: print('  length', name, nm, tm, 'not', bt * len(C))
if __name__ == '__main__':
    import soundfile as sf
    for name in sys.argv[2:] or TRACKS:
        t = TRACKS[name]; check(name, t); S, a, b = build(t); x, rep = master(S, t); a += 1.5 * S.bar; b += 1.5 * S.bar; x = x[:int((b + 1.2) * SR)]; x[-2000:] *= np.linspace(1, 0, 2000)[:, None]; x = join(x, a, b); sf.write(f'{sys.argv[1]}/{name}.wav', x, SR, subtype='PCM_16'); json.dump({'title': t['title'], 'a': round(a, 4), 'b': round(b, 4)}, open(f'{sys.argv[1]}/{name}.json', 'w')); print(name, f'{b:.1f}s loop from {a:.1f}', f'{loud(x):.1f} LUFS peak {np.abs(x).max():.2f}', rep, flush=True)
