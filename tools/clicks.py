# How much a track ticks: sudden bursts above 3 kHz that stand far out of what sounds around them. usage: python tools/clicks.py file ...   prints per track: clicks per second, and in the worst 8 seconds
import sys, subprocess, numpy as np
from scipy.signal import butter, sosfilt
from scipy.ndimage import median_filter
def clicks(f):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '32000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32); y = sosfilt(butter(4, 3000 / 16000, 'high', output='sos'), x); h = 96; n = len(y) // h; e = 10 * np.log10((y[:n * h].reshape(n, h) ** 2).mean(1) + 1e-9); all_ = 10 * np.log10((x[:n * h].reshape(n, h) ** 2).mean() + 1e-9)
    bed = median_filter(e, 61); up = e - np.maximum.reduce([np.roll(e, k) for k in (3, 4, 5)]); hit = (e - bed > 9) & (up > 6) & (e > all_ - 38); t = np.flatnonzero(hit & ~np.roll(hit, 1)); t = t[np.insert(np.diff(t) > 15, 0, True)] * h / 32000 if len(t) else t; dur = n * h / 32000
    clicks.at = t
    return len(t) / dur, max((((t >= s) & (t < s + 8)).sum() / 8 for s in np.arange(0, dur - 8, 2)), default=0)
if __name__ == '__main__':
    for f in sys.argv[1:]: a, b = clicks(f); print(f"{f.split('/')[-1]:22} {a:5.2f} a second, worst 8 s {b:5.2f}")
