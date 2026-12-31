"""Turns the raw pictures of scripts/recon.mjs into what a targeting pod shows: heat in grey. usage: python tools/recon.py RAWDIR [OUTDIR]"""
import sys, glob, os; import numpy as np; from PIL import Image, ImageFilter
raw, out = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'public/recon'; os.makedirs(out, exist_ok=True)
for f in sorted(glob.glob(raw + '/*.png')):
    im = Image.open(f).convert('RGB').resize((640, 640), Image.LANCZOS); a = np.asarray(im, np.float32) / 255; R, G, B = a[..., 0], a[..., 1], a[..., 2]
    # warm things shine, water, sky and leaves stay cold; edges keep their light
    y = .46 * R + .34 * G + .20 * B; warm = np.clip(R - B, -.5, .5); h = y + .34 * warm - .10 * np.clip(G - R, 0, 1)
    lo, hi = np.percentile(h, 1), np.percentile(h, 99.3); h = np.clip((h - lo) / max(hi - lo, .05), 0, 1); h = h ** (np.log(.40) / np.log(np.clip(h.mean(), .15, .75))); h = h * h * (3 - 2 * h) * .45 + h * .55
    p = Image.fromarray((h * 255).astype(np.uint8)); s = p.filter(ImageFilter.GaussianBlur(.8)); w = p.filter(ImageFilter.GaussianBlur(9)); h = np.asarray(s, np.float32) / 255; h = h + .30 * (h - np.asarray(w, np.float32) / 255)
    n = np.random.default_rng(len(f)); g = n.normal(0, 1, (640, 640)); g = g * .6 + np.repeat(np.repeat(n.normal(0, 1, (320, 320)), 2, 0), 2, 1) * .5; h = h + g * .016 + n.normal(0, .006, (640, 1))  # the grain of the sensor, and its lines
    Y, X = np.mgrid[-1:1:640j, -1:1:640j]; h = np.clip(h * (1 - .22 * (X * X + Y * Y) ** 1.3), 0, 1) * .90 + .045
    c = np.stack([h * .985, h * 1.0, h * .985], -1); Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).save(f'{out}/{os.path.basename(f)[:-4]}.webp', quality=74, method=6)
