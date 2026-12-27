# The two-tone paint of real F-16Cs on top of the sheet made by paint_f16.py: dark back, dark upper wings and tailplanes, pale sides, belly and fin, brown-grey radome,
# a coloured band on the fin tip, darker codes. Panel lines, dirt and lettering of the sheet stay. python3 tools/repaint.py in.webp out.webp quality
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
src, out, q = sys.argv[1], sys.argv[2], int(sys.argv[3]); im = Image.open(src).convert('RGB'); N = im.size[0]; a = np.asarray(im).astype(np.float32); K = N / 1200
def mask(draw, soft):                                        # places are given on a sheet of 1200 by 1200
    m = Image.new('L', (N, N), 0); draw(ImageDraw.Draw(m)); return np.asarray(m.filter(ImageFilter.GaussianBlur(soft * K))).astype(np.float32)[..., None] / 255
P = lambda pts: [(x * K, y * K) for x, y in pts]; box = lambda x0, y0, x1, y1: P([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])
base = np.asarray(im.filter(ImageFilter.GaussianBlur(14 * K))).astype(np.float32); lum = lambda v: v @ np.array([.3, .59, .11], np.float32)
DARK, WING, SIDE, LOW, FIN, RAD = [np.array(c, np.float32) for c in ((82, 83, 83), (102, 103, 101), (156, 158, 155), (168, 170, 166), (180, 181, 176), (133, 127, 116))]
tgt = np.zeros_like(a); tgt[:] = SIDE; w = np.zeros((N, N, 1), np.float32)
def put(c, m):
    global tgt, w; tgt = tgt + (c - tgt) * m; w = np.maximum(w, m)
F = mask(lambda d: d.rectangle([0, 0, N, 455 * K], fill=255), 0); put(SIDE, F); put(LOW, mask(lambda d: (d.rectangle([161 * K, 0, N, 74 * K], fill=255), d.rectangle([161 * K, 382 * K, N, 455 * K], fill=255)), 9) * F)
# the dark back: from a slanted edge behind the canopy, down over the shoulders to the wing roots, narrow again at the tail
top = [(392, 184), (424, 146), (470, 138), (520, 116), (640, 104), (860, 104), (985, 118), (1080, 140), (1163, 150)]; back = top + [(x, 457 - y) for x, y in reversed(top)]
sheet = lum(a)[..., None]; hole = mask(lambda d: d.rounded_rectangle([232 * K, 190 * K, 421 * K, 268 * K], 4 * K, fill=255), 0)
put(DARK, mask(lambda d: d.polygon(P(back), fill=255), 2.2) * F * (1 - hole)); put(RAD, mask(lambda d: d.rectangle([0, 0, 161 * K, 455 * K], fill=255), .6) * F)
put(WING, mask(lambda d: d.polygon(box(0, 462, 598, 757), fill=255), 0)); put(DARK, mask(lambda d: (d.rectangle([0, 466 * K, 26 * K, 775 * K], fill=255), d.rectangle([300 * K, 466 * K, 322 * K, 775 * K], fill=255)), 16) * mask(lambda d: d.polygon(box(0, 462, 598, 757), fill=255), 0)); put(LOW, mask(lambda d: d.polygon(box(600, 462, 1200, 775), fill=255), 0))
put(WING, mask(lambda d: d.polygon(box(0, 762, 285, 950), fill=255), 0)); put(LOW, mask(lambda d: d.polygon(box(290, 762, 570, 950), fill=255), 0)); put(FIN, mask(lambda d: d.polygon(box(592, 757, 1200, 957), fill=255), 0)); put(LOW, mask(lambda d: d.polygon(box(0, 960, 350, 1200), fill=255), 0)); put(LOW, mask(lambda d: d.polygon(box(606, 1112, 1200, 1200), fill=255), 0))
# keep the detail of the old sheet as a ratio to its own smooth tone; the smooth tone itself keeps a little of its stains
det = a / np.maximum(base, 1); det = 1 + (det - 1) * np.where(det < 1, 1.0, .75); old = lum(base)[..., None]; flat = np.where(np.abs(old - lum(a)[..., None]) < 40, 1, 1)
ref = np.where(tgt[..., :1] < 90, 86, np.where(tgt[..., :1] < 104, np.where(np.arange(N)[:, None, None] < 455 * K, 96, 132), np.where(np.arange(N)[:, None, None] < 455 * K, 140, 148))).astype(np.float32); stain = np.clip(old / ref, .62, 1.12) ** .55
# near old hard edges (radome, old back) the smooth tone mixes two paints: there the stain is left out
edge = mask(lambda d: (d.line(P([(161, 0), (161, 455)]), width=int(34 * K), fill=255), d.line(P(back + back[:1]), width=int(30 * K), fill=255), d.polygon(P([(415, 140), (1165, 140), (1165, 316), (415, 316)]), fill=255), d.polygon(P(back), fill=255)), 5) * F
ed = a / np.maximum(np.asarray(im.filter(ImageFilter.MedianFilter(int(9 * K) // 2 * 2 + 1))).astype(np.float32), 1); det = det * (1 - edge) + np.clip(ed, .4, 1.6) * edge; stain = stain * (1 - edge) + edge
rg = np.random.default_rng(7); cl = sum(np.asarray(Image.fromarray((rg.random((n, n)) * 255).astype(np.uint8)).resize((N, N), Image.BICUBIC)).astype(np.float32) / 255 * k for n, k in ((14, .4), (40, .35), (110, .25))); st = np.asarray(Image.fromarray((rg.random((90, 9)) * 255).astype(np.uint8)).resize((N, N), Image.BICUBIC)).astype(np.float32) / 255
wear = 1 + ((cl - .5) * .34 + (st - .5) * .10)[..., None] * np.where(tgt[..., :1] < 120, 1.0, .22)   # sun and rain bleach the dark paint in patches and streaks
new = tgt * det * stain * wear; res = a * (1 - w) + new * w; res = res * (1 - hole) + a * hole
# stains and codes keep their own colour where they are strong: red squares, yellow strips, red lettering
sat = (a.max(-1) - a.min(-1))[..., None]; keep = np.clip((sat - 24) / 18, 0, 1); res = res * (1 - keep) + a * keep
# the fin: a dark blue band under the tip cap with a pale line on each side, and black codes
fin = mask(lambda d: d.polygon(box(600, 757, 1200, 910), fill=255), 0); body = (np.abs(lum(a)[..., None] - 126) > 5.5) | (np.asarray(im.filter(ImageFilter.GaussianBlur(3 * K))).std(-1)[..., None] > 0); ink = fin * np.clip((108 - lum(a)[..., None]) / 34, 0, 1) * mask(lambda d: (d.rectangle([690 * K, 806 * K, 800 * K, 893 * K], fill=255), d.rectangle([990 * K, 806 * K, 1095 * K, 893 * K], fill=255)), 1); res = res * (1 - ink) + np.array([26, 28, 30], np.float32) * ink
for x0 in (677, 977):
    for y0, y1, c in ((779, 781.6, (214, 216, 212)), (781.6, 793, (32, 58, 104)), (793, 795.6, (214, 216, 212))):
        f = lambda y: (x0, x0 + 92 + (y - 760) * .62); m = mask(lambda d: d.polygon(P([(f(y0)[0], y0), (f(y0)[1] + 8, y0), (f(y1)[1] + 8, y1), (f(y1)[0], y1)]), fill=255), .35); res = res * (1 - m) + np.array(c, np.float32) * m
Image.fromarray(np.clip(res, 0, 255).astype(np.uint8)).save(out, quality=q, method=6)
