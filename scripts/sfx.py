# Makes public/sfx/*.mp3. Every part is a take that the earshot tool renders from its catalogue (sounds learned from
# public-domain recordings, free to use); here they are layered, shaped and levelled. Nothing is played aloud.
# python scripts/sfx.py [folder for the raw takes]    needs: earshot and ffmpeg on the path, numpy, scipy, soundfile
import os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
SR, HERE = 48000, os.path.dirname(os.path.abspath(__file__))
RAW, OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '.sfx-raw'), os.path.join(HERE, '..', 'public', 'sfx')
os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True); R = np.random.default_rng(16)

def take(name, i=1):
    """one take of a catalogue sound, mono, from its first real sample, peak 1"""
    stem = name.replace('/', '_'); f = os.path.join(RAW, f'{stem}_{i}.wav')
    if not os.path.exists(f):
        how = ['--recipe', name[4:]] if name.startswith('rec_') else [name, '--sound', name]
        subprocess.run(['earshot', 'make', *how, '--n', '2' if name.startswith('rec_') else '3', '-o', os.path.join(RAW, stem + '.wav')], check=True, capture_output=True)
    x, sr = sf.read(f); x = x.mean(1) if x.ndim > 1 else x
    if sr != SR: x = resample_poly(x, SR, sr)
    x = x / np.abs(x).max(); return x[max(0, int(np.argmax(np.abs(x) > .02)) - 24):]
def tape(x, st):   # up or down as on a tape: lower is also slower
    k = 2 ** (st / 12); n = int(len(x) / k); return np.interp(np.arange(n) * k, np.arange(len(x)), x)
def F(x, kind, f, o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x)
lp = lambda x, f, o=2: F(x, 'lowpass', f, o); hp = lambda x, f, o=2: F(x, 'highpass', f, o)
def bp(x, a, b): return hp(lp(x, b), a)
def cut(x, a=0, b=None): return x[int(a * SR):None if b is None else int(b * SR)].copy()
def edge(x, a=.0008, d=.05):
    x = x.copy(); n, m = max(1, int(a * SR)), min(len(x), int(d * SR)); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 2; return x
def fall(x, t, hold=0): s = np.arange(len(x)) / SR; return x * np.exp(-np.maximum(0, s - hold) / t)
def mix(dur, *layers):   # (sound, start in s, gain in dB)
    y = np.zeros(int(dur * SR))
    for x, at, g in layers:
        i = int(at * SR); n = min(len(x), len(y) - i)
        if n > 0: y[i:i + n] += x[:n] * 10 ** (g / 20)
    return y
def unit(x): return x / (np.abs(x).max() + 1e-9)
def loud(x, w=.05): n = int(w * SR); c = np.cumsum(np.r_[0, x * x]); return np.sqrt(((c[n:] - c[:-n]) / n).max())
def finish(x, rms=-10, peak=.94, d=.25, a=.0008):
    """dense like a recording made close by: driven into a soft ceiling until its loudest 50 ms reach the level asked"""
    x = unit(hp(x, 24)); g = 1.
    for _ in range(60):
        y = np.tanh(x * g) / np.tanh(g)
        if 20 * np.log10(loud(y) * peak) >= rms: break
        g *= 1.12
    return edge(unit(y) * peak, a, d)
def leave(x, f0, f1, t):
    """something burning that flies away: the top goes first, then the level (seven fixed filters, crossfaded)"""
    s = np.arange(len(x)) / SR; fs = np.geomspace(f0, f1, 7); pos = np.clip(s / t, 0, 1) * 6; y = np.zeros(len(x))
    for i, f in enumerate(fs): y += lp(x, f) * np.clip(1 - np.abs(pos - i), 0, 1)
    return y
def bright(x, f, g): return x + (10 ** (g / 20) - 1) * hp(x, f, 1)   # lifts everything above f
def smear(x, t, seed):   # many paths of slightly different length: a sharp crack turns into a roll
    r = np.random.default_rng(seed); n = int(t * 4 * SR); h = r.standard_normal(n) * np.exp(-np.arange(n) / SR / t); h *= np.minimum(1, np.arange(n) / (.012 * SR)); return unit(fftconvolve(x, h)[:len(x) + n])

S = {}
# --- explosions. near: crack, body, weight; the bigger, the longer and lower
for i in (1, 2, 3):
    crack = hp(cut(take('gunshot/rifle', i), 0, .5), 900); hit = take('explosion/near', i); low = lp(tape(take('explosion/big', i), -5), 170)
    S[f'small{i}'] = finish(mix(1.5, (take('explosion/small', i), 0, -2), (hit, 0, 0), (tape(hit, -7), .004, -5)), -10)
    S[f'mid{i}'] = finish(mix(2.9, (edge(cut(take('explosion/small', i), 0, .12)), 0, 0), (edge(cut(crack, 0, .2)), 0, -4), (hit, 0, 1), (take('explosion/huge', i), .004, 0), (low, .01, -3), (fall(lp(bright(take('fire/whoosh', i), 600, 6), 4200), .8, .3), .05, -5)), -9.5, d=.6)
    S[f'huge{i}'] = finish(mix(5., (edge(cut(take('explosion/small', 4 - i), 0, .12)), 0, 1), (edge(cut(crack, 0, .3)), 0, -2), (tape(take('explosion/huge', i), -3), 0, 0), (take('explosion/near', i % 3 + 1), .002, -2), (lp(tape(take('explosion/huge', i % 3 + 1), -10), 130), .012, 1), (fall(lp(cut(take('thunder/crack', i), .5, 5.2), 1500), 1.5, .5), .22, -7)), -8.5, d=1.6)
    # far away only the weight arrives, softened by the air and rolling off everything on the way
    b = tape(take('explosion/huge', i), -5); S[f'far{i}'] = finish(mix(5.6, (lp(b, 420), 0, 0), (lp(smear(cut(b, 0, 1.2), .30, i), 300), .03, -2), (fall(lp(cut(take('thunder/crack', i), .4, 6.2), 380), 1.7, .6), .35, -5)), -11, d=1.8, a=.012)
for i in (1, 2):   # pieces of metal coming down
    y = [(tape(take(n, 1 + int(R.integers(3))), R.uniform(-7, 3)), .02 + R.random() ** 1.4 * 1.5, R.uniform(-14, -3)) for n in ['metal/drop', 'can/drop', 'metal/drop', 'can/drop', 'step/metal', 'metal/drop', 'can/drop', 'step/metal']]; S[f'debris{i}'] = finish(fall(hp(mix(2.4, *y), 260), .9, .3), -14, d=.6)
# --- guns. The M61 fires about 100 rounds a second: single shots laid 10 ms apart run together into a tearing buzz
shots = [unit(mix(.12, (fall(cut(take('gunshot/rifle', i), 0, .12), .014), 0, 0), (fall(cut(take('shot/heavy', i), 0, .12), .020), 0, -3), (fall(cut(take('cap_gun/shot', i), 0, .12), .006), 0, -6))) for i in (1, 2, 3)]
def burst(n, gap, first=None):
    y = np.zeros(int((n * gap + .2) * SR)); t = 0.
    for k in range(n):
        x = tape(shots[int(R.integers(3))], R.uniform(-1.2, 1.2)) * 10 ** (R.uniform(-2.2, 0) / 20); i = int((t + R.uniform(-.0009, .0009) + .001) * SR); y[i:i + len(x)] += x[:len(y) - i]; t += gap if first is None or k >= len(first) else first[k]
    return y
N, G = 100, .01; loop = burst(N, G)[:int(N * G * SR) + int(.12 * SR)]; n = int(N * G * SR); loop[:len(loop) - n] += loop[n:]; loop = loop[:n]; body = loop + .5 * np.roll(lp(loop, 300), 300)
m = cut(take('drill/electric', 1), .8, 3.); k = int(.05 * SR); w = np.linspace(0, 1, k); motor = m[:n].copy(); motor[:k] = motor[:k] * w + m[n:n + k] * (1 - w); motor = unit(motor)   # the barrels turning, as a seamless second
start = burst(9, G, [.024, .019, .016, .013, .012, .011]); n0 = int(.125 * SR); body = unit(unit(body) + .16 * motor); head = unit(start[:n0]) * np.linspace(.75, 1, n0)
gun = np.r_[head, body, body[:int(.15 * SR)]]; gun = np.tanh(unit(hp(gun, 45)) * 2.6); S['gun'] = edge(unit(gun) * .9, .0008, .01)
S['gunend'] = finish(mix(1.5, (burst(3, .013), 0, 0), (fall(lp(cut(take('gunshot/rifle', 2), .02, 1.4), 1500), .28), .02, -5), (fall(lp(tape(take('drill/electric', 1)[SR:2 * SR], -6), 1800), .25), 0, -17)), -13, d=.5)
heavy = [unit(mix(.5, (fall(take('shot/heavy', i), .10), 0, 0), (fall(tape(cut(take('explosion/near', i), 0, .4), 2), .07), 0, -4))) for i in (1, 2, 3)]
for i in (1, 2): S[f'flak{i}'] = finish(mix(2.4, *[(tape(heavy[int(R.integers(3))], R.uniform(-.9, .9)), .1 * k + R.uniform(-.006, .006) + .007, R.uniform(-3, 0)) for k in range(12)], *[(fall(lp(cut(take('gunshot/rifle', 1 + k % 3), .0, 1.4), 1400), .4), .1 * k + .02, -9) for k in range(12)]), -14, d=.7)
for i in (1, 2): S[f'cannon{i}'] = finish(cut(take('rec_cannon', i), 0, 2.6), -11, d=1.)
# --- our own arms: the rail lets go, the motor cracks alight, tears past the canopy and leaves
def rail(i): return unit(mix(.4, (tape(take('car_door/slam', i), -3), 0, 0), (take('step/metal', i), .006, 0), (fall(tape(take('metal/drop', i), 2), .07), .012, -4), (take('gun/reload', i)[:int(.12 * SR)], .02, -8)))
def motor_(i, dur, lit, st, t, tear=-6):
    k = (dur + 1) * 2 ** (st / 12); a, b = (tape(cut(take('rocket/launch', j), .8, .8 + k), st) for j in (2, 1 if i == 2 else 3)); n = min(len(a), len(b))
    r = bright(hp(a[:n] / loud(a) + .5 * b[:n] / loud(b), 55), 700, 9); r = r / (loud(r) * 3.2); c = unit(tape(take('cloth/tear', i % 3 + 1), -4)); d = dur - lit
    roar = leave(np.tanh(mix(d, (r, 0, 0), (fall(np.r_[c, c[::-1]], .55), 0, tear)) * 1.6), 9000, 260, t); s = np.arange(len(roar)) / SR; roar *= np.minimum(1, s / .012) / (1 + (s / (t * .42)) ** 1.7)
    return mix(dur, (unit(roar), lit, 0), (edge(cut(take('explosion/small', i), 0, .25), d=.1), lit, -3), (lp(tape(take('explosion/near', i), -5), 240), lit, -5))
for i in (1, 2):
    S[f'msl{i}'] = finish(mix(3.2, (rail(i), 0, -5), (motor_(i, 3.2, .21, 3, 1.5), 0, 0)), -10.5, d=.9)
    S[f'agm{i}'] = finish(mix(4.2, (rail(i + 1), 0, -4), (motor_(i + 1, 4.2, .21, -2, 2.3, -9), 0, 0)), -10, d=1.2)
S['arm1'] = finish(mix(3.8, (rail(3), 0, -5), (motor_(3, 3.8, .30, 6, 1.7, -2), 0, 0)), -9.5, d=1.)
for i in (1, 2, 3): S[f'rkt{i}'] = finish(motor_(i, 1.5, .004, 5, .95, 1), -12, d=.5)
for i in (1, 2): S[f'swm{i}'] = finish(mix(1.2, (unit(cut(take('cap_gun/shot', i), 0, .2)), 0, -6), (motor_(i, 1.2, .10, 9, .6, -4), 0, 0)), -13, d=.4)
def whistle(dur, st):   # air over the fins of a falling bomb: a pipe swung through the air, lowered, sinking and gone
    x = np.concatenate([edge(tape(take('whoosh/pipe', j), st - q), .08, .2) for q, j in enumerate((1, 2, 3))]); y = mix(dur, (x, 0, 0)); return unit(hp(y, 250)) * (1 - np.arange(len(y)) / len(y)) ** 1.6
wh = lambda i: take('whoosh/heavy', i)
for i in (1, 2): S[f'drop{i}'] = finish(mix(1.7, (rail(i), 0, 0), (rail(i + 1), .035, -7), (lp(wh(i), 1500), .05, -13), (whistle(1.5, -4), .16, -14)), -14, d=.5)
S['gbu1'] = finish(mix(2.2, (tape(rail(1), -4), 0, 0), (rail(3), .09, -5), (lp(tape(take('hit/drop', 1), -6), 400), .01, -2), (wh(2), .08, -9), (whistle(1.8, -8), .22, -13)), -12, d=.7)
S['cbu1'] = finish(mix(1.8, (tape(rail(2), -2), 0, 0), *[(tape(take('gun/reload', 1 + k % 3)[:int(.1 * SR)], -2), .14 + k * .055, -9) for k in range(5)], (wh(3), .15, -8), (whistle(1.4, -3), .3, -15)), -13, d=.6)
# --- theirs, and what hits us
for i in (1, 2): S[f'sam{i}'] = finish(mix(4.6, (motor_(i, 4.6, .01, -4, 3.4, -12), 0, 0), (take('explosion/near', i), 0, -5), (fall(take('fire/whoosh', i), 1.2, .5), .02, -7)), -11, d=1.4)
for i in (1, 2): S[f'ping{i}'] = finish(mix(.8, (edge(cut(take('explosion/small', i), 0, .1), d=.05), 0, -4), (fall(tape(take('metal/drop', i), 4), .13), .003, -2), (fall(tape(take('can/drop', i), -3), .10), .06, -7)), -12, d=.2)
S['hit1'] = finish(mix(2.6, (take('explosion/near', 2), 0, 0), (take('explosion/huge', 2), 0, -1), (tape(take('car_door/slam', 2), -5), .01, -3), (tape(take('metal/drop', 2), -4), .04, -6), (hp(tape(take('can/drop', 3), -5), 300), .22, -11)), -8.5, d=.7)
for i in (1, 2): S[f'flare{i}'] = finish(mix(.8, (take('cap_gun/shot', i), 0, 0), (fall(tape(take('explosion/small', i), 3), .06), 0, -4), (fall(hp(take('fire/whoosh', i), 700), .22), .01, -6)), -15, d=.25)
S['open1'] = finish(mix(1.3, (take('explosion/small', 2), 0, 0), (fall(cut(take('gunshot/rifle', 1), 0, 1.), .2), 0, -3), (take('can/drop', 2), .03, -12)), -12, d=.4)

total = 0
for k, x in S.items():
    f = os.path.join(OUT, k + '.mp3'); w = os.path.join(RAW, '_' + k + '.wav'); sf.write(w, x, SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '64k' if k.startswith('far') else '96k', '-map_metadata', '-1', f], check=True)
    total += os.path.getsize(f); X = np.abs(np.fft.rfft(x * np.hanning(len(x)))) ** 2; fr = np.fft.rfftfreq(len(x), 1 / SR); band = [10 * np.log10(X[(fr >= a) & (fr < b)].sum() / X.sum() + 1e-9) for a, b in ((20, 120), (120, 500), (500, 2000), (2000, 8000), (8000, 20000))]
    e = np.sqrt(np.convolve(x * x, np.ones(240) / 240, 'same')); print(f'{k:8s} {len(x) / SR:4.1f} s  peak {np.abs(x).max():.2f}  50 ms {20 * np.log10(loud(x)):6.1f} dB  attack {np.argmax(e > e.max() * .7) / SR * 1000:5.0f} ms  bands ' + ' '.join(f'{b:5.0f}' for b in band))
print(len(S), 'files', round(total / 1e6, 2), 'MB')
