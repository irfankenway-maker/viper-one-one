# The players of the Spanish guitar score: real recorded instruments (the free MuseScore_General sound bank, through fluidsynth), an amplifier for the electric guitar, two synths, a hall, and the mix.
# Needs: apt-get install fluidsynth musescore-general-soundfont-lossless; pip install mido numpy scipy. The tunes are in duel_tracks.py. All chords and tunes are written in A minor, where a Spanish guitar has its open strings; a song sets its own key with tr.
import subprocess, os, tempfile, itertools, re, zlib, numpy as np, mido
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
SF = '/usr/share/sounds/sf2/MuseScore_General_Full.sf2'; SR = 44100
# name: bank, program, loudness in the mix (dB), place left to right, share of the hall, low cut, high cut
INST = {'gtr': (0, 24, 5, -.12, .16, 80, 12000), 'strumL': (0, 24, -3, -.6, .12, 110, 10000), 'strumR': (0, 24, -3, .6, .12, 110, 10000),
    'rhyL': (0, 27, -1, -.85, .05, 90, 5200), 'rhyR': (0, 27, -1, .85, .05, 90, 5200), 'lead': (0, 27, 1, .1, .22, 180, 5600), 'bassg': (0, 34, 0, 0, .02, 35, 3500),
    'vn1': (20, 49, -1, -.45, .34, 190, 12000), 'vn2': (25, 49, -3, -.2, .34, 190, 11000), 'vn1f': (20, 48, 2, -.45, .26, 190, 11000), 'vn2f': (25, 48, 2, -.25, .26, 190, 10000), 'vaf': (30, 48, 2, .2, .26, 120, 9000), 'vcf': (40, 48, 2, .4, .22, 60, 8000),
    'vn1m': (20, 48, -2, -.4, .32, 190, 11000), 'vn2m': (25, 48, -4, -.2, .32, 190, 11000),
    'va': (30, 49, -4, .2, .34, 120, 9000), 'vc': (40, 49, -2, .4, .32, 60, 8000), 'cb': (50, 49, -2, .55, .25, 32, 5000), 'trem': (20, 44, -1, -.3, .36, 190, 9500), 'solovn': (0, 40, -1, -.15, .34, 190, 10000), 'solovc': (0, 42, -1, .2, .32, 60, 8000),
    'horn': (0, 60, -2, -.3, .4, 90, 7000), 'tpt': (0, 56, -3, .25, .36, 160, 8500), 'tbn': (0, 57, -4, .4, .34, 60, 6500), 'tuba': (0, 58, -6, .3, .3, 35, 4000), 'choir': (0, 52, -6, 0, .5, 110, 7500), 'men': (0, 52, -6, .1, .45, 70, 4500), 'voice': (0, 53, 0, 0, .55, 200, 7000), 'voice2': (0, 85, -13, 0, .5, 220, 6000),
    'choirS': (0, 52, -3, 0, .42, 120, 9000), 'menS': (0, 52, -1, .1, .4, 70, 6000), 'tptS': (0, 56, -2, .25, .3, 160, 9000), 'hornS': (0, 60, -1, -.3, .32, 90, 8000), 'tbnS': (0, 57, -2, .4, .28, 60, 7500), 'runv': (20, 48, 3, -.35, .28, 190, 12000),
    'whistle': (0, 78, 1, 0, .45, 300, 9000), 'oboe': (0, 68, -1, .2, .4, 200, 8000), 'harp': (0, 46, -5, -.5, .4, 60, 9000), 'piano': (8, 0, 0, -.1, .25, 50, 8000), 'bell': (0, 14, -8, .3, .6, 100, 5000), 'timp': (0, 47, -3, .1, .32, 35, 5000)}
KITS = {'kick': (16, 3, 0, .03, 32, 5000), 'snare': (48, -2, -.05, .3, 130, 5200), 'rock': (16, 1, 0, .16, 120, 7000), 'tom': (16, -1, 0, .2, 50, 4500), 'gran': (48, -1, 0, .35, 28, 2500), 'crash': (48, -3, 0, .35, 250, 10000)}
BITE = {'vn1f': 1300, 'vn2f': 1300, 'vaf': 1300, 'vcf': 1300, 'vn1m': 900, 'vn2m': 900, 'choirS': 3000, 'menS': 3000, 'runv': 2200}
CH = {'Am': (9, 0, 4), 'G': (7, 11, 2), 'F': (5, 9, 0), 'E': (4, 8, 11), 'Dm': (2, 5, 9), 'C': (0, 4, 7), 'Bb': (10, 2, 5), 'E7': (4, 8, 11, 2), 'Fx': (5, 9, 0), 'A': (9, 1, 4), 'Gm': (7, 10, 2), 'Em': (4, 7, 11), 'Bo': (11, 2, 5), 'Eb': (4, 8, 11)}
OPEN = {'Am': (45, 52, 57, 60, 64), 'G': (43, 47, 50, 55, 62, 64), 'F': (41, 48, 53, 57, 60, 64), 'Fx': (41, 48, 53, 57, 59, 64), 'E': (40, 47, 52, 56, 59, 64), 'E7': (40, 47, 50, 56, 59, 64), 'Dm': (50, 57, 62, 65), 'C': (48, 52, 55, 60, 64), 'Bb': (46, 53, 58, 62, 64), 'A': (45, 52, 57, 61, 64), 'Gm': (43, 50, 55, 58, 62), 'Em': (40, 47, 52, 55, 59, 64), 'Bo': (47, 53, 57, 62), 'Eb': (40, 47, 52, 56, 59, 65)}
N = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def pit(s): m = re.match(r'([A-G])([#b]?)(\d)', s); return N[m[1]] + {'#': 1, 'b': -1, '': 0}[m[2]] + 12 * int(m[3]) + 12
def tune(s):  # "E5 2, F5 .5, - 1" to (beat, pitch, beats)
    o, t = [], 0
    for x in s.replace('|', ',').split(','):
        x = x.split()
        if not x: continue
        d = float(x[1])
        if x[0] != '-': o.append((t, pit(x[0]), d))
        t += d
    return o
def sos(x, f, kind, n=2): return sosfilt(butter(n, f, kind, fs=SR, output='sos'), x, axis=-1)
class Song:
    def __init__(s, name, bpm, tr=0, seed=None, swing=False): s.name, s.bpm, s.tr, s.b, s.swing = name, bpm, tr, 0., swing; s.n, s.cc, s.syn, s.tempo = {}, {}, [], []; s.r = np.random.default_rng(seed or zlib.crc32(name.encode())); s.last = {}; s.marks = []; s.vol = {}; s.glue = .42
    def sec(s, chords, label=''): s.marks.append((s.b, label)); s.c = chords.split(); s.t0 = s.b; s.b += 4 * len(s.c); return s
    def sw(s, t): f = t % 1; return t - f + (2 / 3 if abs(f - .5) < .01 else 5 / 6 if abs(f - .75) < .01 else 1 / 3 if abs(f - .25) < .01 else f) if s.swing else t
    def note(s, i, t, d, p, v, loose=.006, abs_=False): s.n.setdefault(i, []).append((max(0., s.t0 + s.sw(t) + s.r.normal(0, loose) * s.bpm / 60), d, int(p) + (0 if abs_ else s.tr), int(np.clip(v + s.r.normal(0, 4), 8, 126))))
    def swell(s, i, t, a, b, d, k=11): s.cc.setdefault(i, []).append((s.t0 + t, d, k, a, b))
    def bars(s, every=1, of=0):
        for k, c in enumerate(s.c):
            if k % every == of: yield k * 4, c, k
    # Spanish guitar. a strum runs over the strings; 'D' down, 'U' up, 'R' rasgueado, '.' nothing; eight or sixteen places in a bar
    def strum(s, L, pat='D..DU.DU', both=True, alt=None):
        for w in ('strumL', 'strumR') if both else ('strumL',):
            for t, c, k in s.bars():
                P = alt if alt and k % 4 == 3 else pat; st = 4 / len(P)
                for j, x in enumerate(P):
                    if x == '.': continue
                    f = OPEN[c]; v = L * (1.12 if x in 'DR' and j % (len(P) // 2) == 0 else .86); 
                    nx = next((q for q in range(j + 1, len(P)) if P[q] != '.'), len(P)) - j
                    hits = [(0, 1, .82), (st / 4, 0, .8), (st / 2, 1, .9), (3 * st / 4, 1, 1.08)] if x == 'R' else [(0, x != 'U', 1)]
                    for dt, down, m in hits:
                        g = f if down else f[::-1][:4]
                        for q, p in enumerate(g): s.note(w, t + j * st + dt + q * .011 * s.bpm / 60, min(nx * st * .95, 2) if x != 'R' else st * .8, p, v * m * (1 - .04 * q), .004)
    def arp(s, L, pat='0213', step=.5, i='gtr', oct=0):  # the thumb takes the bass, the fingers the upper strings
        for t, c, k in s.bars():
            f = OPEN[c]; up = f[-4:] if len(f) > 4 else f; s.note(i, t, 3.8, f[0] + oct, L * 1.05)
            for j in range(int(4 / step)):
                if j % int(2 / step) == 0 and j: s.note(i, t + j * step, 1.9, f[1] + oct, L * .9)
                elif j: s.note(i, t + j * step, 1.6, up[int(pat[j % len(pat)]) % len(up)] + oct, L * (.72 + .1 * (j % 2)))
    def picado(s, mel, L, oct=0, orn=True):  # a fast single line: long notes get a turn, and a run leads into the next strong note
        S = [0, 2, 3, 5, 7, 8, 11]; M = tune(mel) if isinstance(mel, str) else mel
        for t, p, d in M:
            p += oct
            if orn and d >= 1.5:
                up = next(x for x in range(p + 1, p + 4) if (x - 9) % 12 in (0, 2, 3, 5, 7, 8, 10, 11)); q = .125
                for j, x in enumerate((p, up, p)): s.note('gtr', t + j * q, q if j < 2 else d - .25, x, L * (1 if j != 1 else .85))
            else: s.note('gtr', t, d * 1.02, p, L * (1.05 if t % 1 == 0 else .9))
    def trem_g(s, mel, L, oct=0):  # tremolo: three quick fingers on one string
        for t, p, d in tune(mel):
            for j in range(int(d * 6)): s.note('gtr', t + j / 6, .2, p + oct, L * (.72 + .18 * (j % 3 == 0)) * (.9 + .15 * min(1, j / 6)))
    def run(s, t, a, b, n, L, i='gtr'):  # n sixteenths ending just before beat t, from a towards b in the Spanish scale
        S = [x for x in range(30, 96) if (x - 4) % 12 in (0, 1, 4, 5, 7, 8, 10)]; A, B = (min(range(len(S)), key=lambda k: abs(S[k] - x)) for x in (a, b))
        for j in range(n): s.note(i, t - (n - j) * .25, .26, S[round(A + (B - A) * j / max(1, n - 1))], L * (.8 + .25 * j / n), .003)
    # a tune on any instrument, with breath: it swells in long notes, and the vibrato grows
    def mel(s, i, mel, L, oct=0, tr=0, end=None):
        for t, p, d in (tune(mel) if isinstance(mel, str) else mel):
            lag = {'vn1': .12, 'vn2': .12, 'vc': .08, 'solovc': .05, 'solovn': .05}.get(i, 0) * s.bpm / 60; s.note(i, t - lag, d * 1.04 + lag * .5, p + oct + tr, L, .008)  # bows start early, to arrive on the beat
            if i in ('vn1', 'vn2') and s.bpm > 100:  # quick music: the same players again with a firmer bow
                s.note(i + 'm', t - .02 * s.bpm / 60, d, p + oct + tr, L, .006); s.swell(i + 'm', t, .85, 1, d * .5)
            if d >= 1: s.swell(i, t, .78, 1, d * .55); s.swell(i, t + d * .55, 1, .84, d * .45); s.swell(i, t, .05, .05, .1, 1); s.swell(i, t + min(.5, d * .3), .05, .55, d * .5, 1)
            else: s.swell(i, t, .86, .92, d)
    # held chords; each voice moves as little as it can
    def pad(s, i, L, lo, hi, voices=3, rise=None, every=1):
        n = len(s.c)
        for t, c, k in s.bars():
            if k % every: continue
            pcs = CH[c][:3]; pool = [p for p in range(lo, hi + 1) if p % 12 in pcs]; old = s.last.get(i); best = None
            for V in itertools.combinations(pool, voices):
                if len({x % 12 for x in V}) < min(3, voices): continue
                if min(np.diff(V), default=9) < 3 or max(np.diff(V), default=0) > 12: continue
                cost = sum(abs(a - b) for a, b in zip(V, old)) if old and len(old) == voices else abs(np.mean(V) - (lo + hi) / 2) * voices
                if best is None or cost < best[0]: best = (cost, V)
            V = best[1]; s.last[i] = V
            for p in V: s.note(i, t, 4 * every * 1.02, p, L, .012)
            g = (1, 1) if not rise else (rise[0] + (rise[1] - rise[0]) * k / n, rise[0] + (rise[1] - rise[0]) * (k + every) / n); s.swell(i, t, g[0] * .94, g[1] * 1, 4 * every)
    def ost(s, i, L, lo, pat='0212', step=.25, acc=4, dur=.9):  # quick repeated figures of the strings; numbers climb through the chord from lo
        for t, c, k in s.bars():
            pool = [p for p in range(lo, lo + 30) if p % 12 in CH[c][:3]]; m = round(4 / step)
            for j in range(m):
                x = pat[j % len(pat)]
                if x != '.': s.note(i, t + j * step, step * dur, pool[int(x)], L * (1.12 if j % acc == 0 else .84), .004)
    def hits(s, i, L, where, lo, dur=.45, n=3, bars=None):  # short chords of the brass
        for t, c, k in s.bars():
            if bars is not None and k not in bars: continue
            pool = [p for p in range(lo, lo + 24) if p % 12 in CH[c][:3]][:n]
            for w in where:
                for p in pool: s.note(i, t + w, dur, p, L * (1.08 if w == 0 else .95), .006)
                s.swell(i, t + w, 1, 1, .1)
    def bass(s, i, L, where, lo=28, dur=.48, fifth=()):
        for t, c, k in s.bars():
            p = lo + (CH[c][0] - lo) % 12
            for w in where: s.note(i, t + w, dur, p + (7 if w in fifth and p + 7 < lo + 19 else 0), L * (1.08 if w % 2 == 0 else .9), .004)
            if i in ('cb', 'tuba', 'vc'): s.swell(i, t, 1, 1, .1)
    def chug(s, L, pat='x.xxx.xxx.xxx.xx', open_=()):  # two electric guitars, palm muted; an X lets the chord ring
        for w in ('rhyL', 'rhyR'):
            for t, c, k in s.bars():
                p = 40 + (CH[c][0] - 4) % 12
                for j, x in enumerate(pat):
                    st = 4 / len(pat)
                    if x == '.': continue
                    ring = x == 'X'; nx = next((q for q in range(j + 1, len(pat)) if pat[q] != '.'), len(pat)) - j
                    for q in (0, 7, 12) if ring else (0, 7): s.note(w, t + j * st, nx * st * .96 if ring else st * .55, p + q, L * (1.1 if ring else .8), .005)
    def drum(s, kit, L, pat, key, every=1, of=0, bars=None):  # one character per step; 1 to 9 is how hard
        for t, c, k in s.bars():
            if (bars is not None and k not in bars) or k % every != of: continue
            for j, x in enumerate(pat):
                if x.isdigit(): s.note(kit, t + j * 4 / len(pat), .4, key[j % len(key)] if isinstance(key, (list, tuple)) else key, L * int(x) / 8, .004, True)
    def roll(s, kit, key, t, d, a, b, step=.125, i=None):  # a roll that grows
        for j in range(round(d / step)): (s.note)(kit, t + j * step, .3, key, a + (b - a) * (j * step / d) ** 1.5, .004, kit in KITS)
    def boom(s, t=0, L=100): s.note('gran', t, 2, 36, L, .003, True); s.note('crash', t, 4, 49, L * .8, .003, True)
    def timp(s, L, where, bars=None):
        for t, c, k in s.bars():
            if bars is not None and k not in bars: continue
            for w in where: s.note('timp', t + w, 1, 40 + (CH[c][0] - 4) % 12, L * (1 if w == 0 else .85), .005)
    def synth(s, kind, L, a=1, b=1): s.syn.append((kind, s.t0, list(s.c), L, a, b))
    def riser(s, t, d, L=-15): s.syn.append(('riser', s.t0 + t, d, L, 1, 1))
    def impact(s, t=0, L=-6): s.syn.append(('impact', s.t0 + t, 4, L, 1, 1)); s.note('crash', t, 4, 49, 112, .002, True); s.note('crash', t, 4, 57, 100, .002, True); s.note('gran', t, 2, 36, 116, .002, True)
    def fill(s, bar, L=108):  # down the toms, into the next part
        for j, k in enumerate((50, 50, 48, 48, 47, 45, 43, 41)): s.note('tom', bar * 4 + 2 + j * .25, .3, k, L * (.8 + .03 * j), .003, True)
        for j in (0, 1, 2, 3): s.note('rock', bar * 4 + 3 + j * .25, .2, 38, L * (.7 + .1 * j), .003, True)
    # ---- sound
    def midi(s, i, notes, ccs, bank, prog, drum, bite=0):
        m = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); m.tracks.append(tr); ch = 9 if drum else 0; ev = [(0, 0, mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(s.bpm)))]
        if not drum: ev.append((0, 1, mido.Message('control_change', channel=ch, control=0, value=bank)))
        ev += [(0, 2, mido.Message('program_change', channel=ch, program=prog)), (0, 2, mido.Message('control_change', channel=ch, control=11, value=112))]
        if bite:  # the bow bites at once: the bank's own slow fade-in of its string sections is taken out (sound bank generator 34)
            v = 8192 - bite; ev += [(0, 2, mido.Message('control_change', channel=ch, control=k, value=x)) for k, x in ((99, 120), (98, 34), (38, v & 127), (6, v >> 7))]
        for t, d, k, a, b in ccs:
            n = max(1, int(d * 8))
            for q in range(n + 1): ev.append((int((t + d * q / n) * 960), 3, mido.Message('control_change', channel=ch, control=k, value=int(np.clip((a + (b - a) * q / n) * 118, 0, 127)))))
        nxt, fixed = {}, []
        for t, d, p, v in sorted(notes, reverse=True):  # a string or a voice cannot sound the same note twice at once: the first one ends just before the second begins
            fixed.append((t, min(d, max(.03, nxt.get(p, 1e9) - t - .03)), p, v)); nxt[p] = t
        for t, d, p, v in fixed:
            a = int(t * 960); ev += [(a, 5, mido.Message('note_on', channel=ch, note=p, velocity=v)), (max(a + 30, int((t + d) * 960)), 4, mido.Message('note_off', channel=ch, note=p))]
        ev.sort(key=lambda e: e[:2]); now = 0
        for t, _, e in ev: e.time = t - now; now = t; tr.append(e)
        tr.append(mido.MetaMessage('end_of_track', time=960 * 2)); return m
    def stem(s, i, secs):
        K = i in KITS; b, p = (128, KITS[i][0]) if K else INST[i][:2]
        with tempfile.TemporaryDirectory() as d:
            s.midi(i, s.n[i], s.cc.get(i, []), b, p, K, BITE.get(i, 0)).save(d + '/a.mid')
            subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.5', '-R', '0', '-C', '0', '-r', str(SR), '-o', 'synth.dynamic-sample-loading=1', '-o', 'synth.polyphony=512', '-T', 'raw', '-O', 'float', '-F', d + '/a.raw', SF, d + '/a.mid'], check=True, capture_output=True)
            x = np.fromfile(d + '/a.raw', np.float32).reshape(-1, 2).T
        n = int(secs * SR); y = np.zeros((2, n), np.float32); y[:, :min(n, x.shape[1])] = x[:, :n]; return y
def level(x): e = np.sqrt((x ** 2).mean(0)); h = 2205; r = np.sqrt(np.add.reduceat(e ** 2, np.arange(0, len(e), h)) / h); r = r[r > r.max() * .06]; return np.sqrt((r ** 2).mean())
GAIN = {}
def calibrate():  # every instrument plays the same short phrase once, so the numbers in the table above mean the same loudness for all
    def one(i):
        q = Song('cal', 120, seed=1); q.t0 = 0; K = i in KITS; lo = 60 if i[:2] in ('vn', 'so', 'tr', 'vo', 'wh', 'ob', 'ch', 'tp') else 45
        if i == 'solovc': lo = 48
        for t in range(0, 8, 2): q.note(i, t, 1.9, {'kick': 36, 'snare': 38, 'rock': 38, 'tom': 45, 'gran': 36, 'crash': 49}[i] if K else lo + (0, 4, 7, 5)[t // 2], 90, 0, True)
        x = q.stem(i, 5); return i, 10 ** (-24 / 20) / level(amp(i, x) if i in ('rhyL', 'rhyR', 'lead') else x)
    with ThreadPoolExecutor(4) as ex: GAIN.update(ex.map(one, list(INST) + list(KITS)))
def amp(i, x):  # an electric guitar: a steady level into a hot valve stage, then the loudspeaker
    x = sos(x.mean(0), 110, 'high'); h = 441; e = np.sqrt(np.convolve(x ** 2, np.ones(h * 4) / (h * 4), 'same')[::h] + 1e-9); pk = e.max() or 1; lead = i == 'lead'
    g = np.interp(np.arange(len(x)), np.arange(len(e)) * h, np.clip((.2 if lead else .25) / np.maximum(e / pk, .02 if lead else .12), 0, 9 if lead else 2)); gate = np.interp(np.arange(len(x)), np.arange(len(e)) * h, np.clip((e / pk - .008) / .03, 0, 1)); x = x / pk * g * gate
    u = resample_poly(x, 4, 1); u = np.tanh(u * (5 if lead else 7) + .15) - np.tanh(.15); u = np.tanh(u * 1.4); y = resample_poly(u, 1, 4)[:len(x)]
    y = sos(sos(y, 95, 'high'), 4300 if lead else 3900, 'low', 4); y = y + .5 * sos(y, [1800, 3200], 'band', 1) - .35 * sos(y, [350, 600], 'band', 1); return np.vstack([y, y]).astype(np.float32) * .3
def hall(rt=2.6, seed=5):
    r = np.random.default_rng(seed); n = int(rt * 1.25 * SR); t = np.arange(n) / SR; ir = np.zeros((2, n))
    for lo, hi, k in ((60, 400, 1.1), (400, 2000, 1.), (2000, 5000, .68), (5000, 9000, .4)): ir += sos(r.normal(0, 1, (2, n)), [lo, hi], 'band') * np.exp(-6.9 * t / (rt * k))
    ir *= np.clip(t / .045, 0, 1); ir = np.pad(ir, ((0, 0), (int(.022 * SR), 0)))
    for d, g in ((.013, 9), (.019, 7), (.027, 6), (.036, 5), (.047, 4)):
        for c in (0, 1): ir[c, int((d + c * .0035) * SR)] += g
    return (ir / np.sqrt((ir ** 2).sum(1, keepdims=True))).astype(np.float32)
def synths(s, n):
    out = np.zeros((2, n), np.float32); spb = 60 / s.bpm
    for kind, t0, chords, L, a, b in s.syn:
        if kind in ('riser', 'impact'):
            m = int(chords * spb * SR); q = np.arange(m) / SR; i0 = int(t0 * spb * SR); r = np.random.default_rng(3)
            if kind == 'riser': y = np.vstack([sum(sos(r.normal(0, 1, m), [lo, lo * 2], 'band') * np.clip((q / q[-1] - c), 0, 1) ** 2 for lo, c in ((500, 0), (1000, .2), (2000, .4), (4000, .6))) for _ in (0, 1)])
            else: f = 38 + 50 * np.exp(-q * 7); y = np.vstack([np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-q * 2.6)] * 2)
            y = y / np.abs(y).max() * 10 ** ((L - 8) / 20); k = min(m, n - i0); out[:, i0:i0 + k] += y[:, :k]; continue
        N_ = int(len(chords) * 4 * spb * SR); t = np.arange(N_) / SR; y = np.zeros((2, N_)); i0 = int(t0 * spb * SR)
        for k, c in enumerate(chords):
            A, B = int(k * 4 * spb * SR), int((k + 1) * 4 * spb * SR); m = B - A; q = np.arange(m) / SR; root = CH[c][0] + s.tr
            if kind == 'drone':
                for p, g in ((24 + root % 12, .8), (36 + root % 12, .6), (43 + root % 12, .25)):
                    f = 440 * 2 ** ((p - 69) / 12)
                    for c2, det in ((0, .997), (1, 1.003)): y[c2, A:B] += g * sum(np.sin(2 * np.pi * f * det * h * q + h) / h ** 1.6 for h in range(1, 7)) * np.minimum(1, np.minimum(q / .5, (m / SR - q) / .5))
            elif kind == 'pad':
                for p in [48 + (x + s.tr) % 12 for x in CH[c][:3]] + [60 + (CH[c][2] + s.tr) % 12]:
                    f = 440 * 2 ** ((p - 69) / 12)
                    for c2, det in ((0, .996), (1, 1.004)): y[c2, A:B] += .3 * sum(np.sin(2 * np.pi * f * (det + .0004 * h) * h * q + 2 * h) / h ** 1.3 for h in range(1, 10)) * np.minimum(1, np.minimum(q / .9, (m / SR - q) / .6))
            elif kind == 'pulse':  # a soft machine: round eighth and sixteenth notes, no edge to them
                seq = [0, 0, 12, 0, 7, 0, 12, 10 if c in ('Am', 'Dm') else 7]; st = spb / 4; e = int(st * SR)
                for j in range(16):
                    p = 36 + root % 12 + seq[j % 8]; f = 440 * 2 ** ((p - 69) / 12); z = np.arange(min(e, m - j * e)) / SR
                    if len(z) < 9: continue
                    w = sum(np.sin(2 * np.pi * f * h * z) / h * np.exp(-z * 3 * h) for h in range(1, 8)) * np.minimum(1, z / .012) * np.clip((len(z) / SR - z) / .02, 0, 1) * (1 if j % 4 == 0 else .7); pan = .5 + .3 * np.sin(j * 1.9)
                    y[0, A + j * e:A + j * e + len(z)] += w * (1 - pan); y[1, A + j * e:A + j * e + len(z)] += w * pan
        y *= np.linspace(a, b, N_); y = sos(y, 1500 if kind != 'pulse' else 2400, 'low'); y *= 10 ** ((L - 24) / 20) / max(level(y.astype(np.float32)), 1e-6); out[:, i0:i0 + N_] += y[:, :max(0, n - i0)]
    return out
IR = {}
def mix(s, path):
    if not GAIN: calibrate()
    secs = s.b * 60 / s.bpm + 5; n = int(secs * SR); ks = list(s.n); dry = np.zeros((2, n), np.float32); wet = np.zeros((2, n), np.float32); rep = {}
    def one(i):
        x = s.stem(i, secs); x = amp(i, x) if i in ('rhyL', 'rhyR', 'lead') else x; q = KITS[i][1:] if i in KITS else INST[i][2:]; db, pan, send, lo, hi = q
        x = sos(sos(x, lo, 'high'), hi, 'low') * GAIN[i] * 10 ** ((db + s.vol.get(i, 0)) / 20); w = .55; mid = x.mean(0); side = (x[0] - x[1]) / 2 * w; th = (pan + 1) * np.pi / 4; y = np.vstack([mid * np.cos(th) + side, mid * np.sin(th) - side]) * 1.1; return i, y.astype(np.float32), send
    with ThreadPoolExecutor(4) as ex:
        for i, y, send in ex.map(one, ks): dry += y * (1 - send * .5); wet += y * send; rep[i] = 20 * np.log10(level(y) + 1e-9)
    if s.syn: z = synths(s, n); dry += z * .9; wet += z * .25
    if 'h' not in IR: IR['h'] = hall()
    R = np.vstack([fftconvolve(wet[c], IR['h'][c])[:n] for c in (0, 1)]); x = sos(dry + R * 1.15, 28, 'high')
    h = 1024; e = np.sqrt(np.add.reduceat((x ** 2).mean(0), np.arange(0, n, h)) / h); g = []; env = 0; ref = np.percentile(e, 80)  # light glue: loud passages are held back a little, quiet ones stay quiet
    for v in e: env += (v - env) * (.5 if v > env else .06); g.append(min(1, (ref / max(env, 1e-6)) ** s.glue))
    x = x * np.interp(np.arange(n), np.arange(len(g)) * h, g); last = np.flatnonzero(np.abs(x).max(0) > np.abs(x).max() * .005)[-1]; x = x[:, :min(n, last + 2000)]; f = min(x.shape[1], int(1.2 * SR)); x[:, -f:] *= np.linspace(1, 0, f) ** 1.5
    x = x / np.percentile(np.abs(x), 99.9); x = np.tanh(x * .55) / np.tanh(1.1) * .9; x /= max(1, np.abs(x).max()); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', path], input=x.T.astype(np.float32).tobytes(), check=True); return rep
