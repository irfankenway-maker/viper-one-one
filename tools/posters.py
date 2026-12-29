"""Prints the posters: raw pictures (scripts/posters.mjs) to public/posters/<id>.webp in the colours of an old film poster.
   python3 tools/posters.py RAWDIR"""
import sys, glob, os
import numpy as np
from PIL import Image, ImageFilter
# shadow, middle and light ink; each poster takes its own set
INKS = [((26, 8, 52), (236, 62, 128), (255, 226, 160)), ((8, 18, 58), (240, 104, 70), (255, 236, 176)), ((20, 6, 40), (170, 62, 190), (255, 206, 150)),
        ((4, 34, 58), (232, 88, 110), (255, 240, 190)), ((40, 8, 34), (246, 120, 40), (255, 240, 170)), ((10, 14, 60), (60, 170, 200), (255, 226, 206))]
OWN = {'coldvault': 5, 'whiteroad': 5, 'thinair': 5, 'nightraid': 2, 'leviathan': 5, 'free_snow': 5, 'bridge': 0, 'port': 3, 'power': 2, 'cinder': 4, 'goliath': 4}
os.makedirs('public/posters', exist_ok=True); total = 0
for n, f in enumerate(sorted(glob.glob(sys.argv[1] + '/*.png'))):
    k = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGB').resize((480, 640), Image.LANCZOS)
    a = np.asarray(im, np.float32) / 255; g = a @ np.array([.3, .56, .14], np.float32)
    lo, hi = np.percentile(g, 1), np.percentile(g, 99.4); s = np.clip((g - lo) / (hi - lo), 0, 1); s = s * s * (3 - 2 * s) * .55 + s * .45
    A, B, C = [np.array(c, np.float32) / 255 for c in INKS[OWN.get(k, n % 5)]]; t = s[..., None]
    ink = np.where(t < .52, A + (B - A) * (t / .52), B + (C - B) * ((t - .52) / .48))
    out = ink * .66 + np.clip((a - lo) / (hi - lo), 0, 1) * .34
    # printed paper: soft light, a little dust
    glow = np.asarray(Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9)), np.float32) / 255
    out = 1 - (1 - out) * (1 - glow * .16); out += np.random.default_rng(n).normal(0, .016, out.shape[:2])[..., None]
    p = f'public/posters/{k}.webp'; Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(p, quality=80, method=6); total += os.path.getsize(p)
print(n + 1, 'posters,', total // 1024, 'KB')
