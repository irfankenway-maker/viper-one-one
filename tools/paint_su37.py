# Paints the Su-37's skin from the baked positions: grey splinters above, yellow below and at the tips, pale nose, made-up markings. usage: paint_su37.py bakedir outdir size
# Two sheets come out: su37_c, the factory paint, and su37_g, one even grey with only the lines, dirt and small stencils, which the paint shop lays its schemes on.
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
from scipy.spatial import cKDTree
src, out, N = sys.argv[1], sys.argv[2], int(sys.argv[3]); P = np.load(src + '/pos.npy', mmap_mode='r'); st = P.shape[0] // N; P = P[::st, ::st]; S0, ZO = 12.2, -.30
ok = P[..., 3] > .5; x = P[..., 0].astype(np.float32); s = (S0 - P[..., 1]).astype(np.float32); z = (P[..., 2] - ZO).astype(np.float32)          # same measures as in su37.py
A = np.load(src + '/ao.npy').astype(np.float32); ao = np.clip(np.asarray(Image.fromarray(A[..., 0]).resize((N, N), Image.BICUBIC)), 0, 1)
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / N; vy = 1 - yy; rng = np.random.default_rng(37); k0 = N / 2048
# which piece of skin a texel belongs to: F fuselage, W wings, V fins, NC engine tunnels, SB tailplanes, CA canards, TK tanks, E tail boom, BM beams, PD pods, K lower fins, AB air brake; T: upper side
F = vy > .6225; W = (vy > .377) & ~F; WT = W & (xx < .503); WB = W & ~WT; RA = (vy > .2065) & (vy <= .3745); V = RA & (xx < .5665); VO = V & (xx < .284); NC = RA & ~V; RB = (vy > .0855) & (vy <= .2065); SB = RB & (xx < .6665); SU = SB & (xx < .334); CA = RB & ~SB; CU = CA & (xx < .834); RC = vy <= .0835; TK = RC & (xx < .2445); E = RC & (xx >= .2445) & (xx < .450); BM = RC & (xx >= .450) & (xx < .6935) & (vy < .046); PD = RC & (xx >= .450) & (xx < .6935) & ~BM; K = RC & (xx >= .6935) & (xx < .8685); AB = RC & (xx >= .8685)
a_ = -np.pi / 2 + 2 * np.pi * (vy - .004) / .077; s = np.where(TK, (xx - .004) / .039 + 9.95, s); x = np.where(TK, np.cos(a_) * .38, x); z = np.where(TK, np.sin(a_) * .38 - .36, z).astype(np.float32); ax = np.abs(x)      # both tanks share one place: measured from the sheet itself
def noise(a, b, c, seed):
    r = np.random.default_rng(seed); T = r.random((32, 32, 32), np.float32); ai, bi, ci = [np.floor(q).astype(np.int32) for q in (a, b, c)]; f = [q - i for q, i in ((a, ai), (b, bi), (c, ci))]; f = [t * t * (3 - 2 * t) for t in f]; o = 0
    for i in (0, 1):
        for j in (0, 1):
            for k in (0, 1): o = o + T[(ai + i) & 31, (bi + j) & 31, (ci + k) & 31] * (f[0] if i else 1 - f[0]) * (f[1] if j else 1 - f[1]) * (f[2] if k else 1 - f[2])
    return o
def fbm(kx, ks, kz, o, seed): return sum(noise(x * kx * 2 ** i + 7, s * ks * 2 ** i + 3, z * kz * 2 ** i + 5, seed + i) * .5 ** i for i in range(o)) / sum(.5 ** i for i in range(o))
S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); srgb = lambda *c: np.array(c, np.float32) / 255
DARK, MID, LIGHT, YEL, NOSE, INK, STEEL = srgb(86, 89, 91), srgb(128, 133, 134), srgb(160, 163, 161), srgb(216, 163, 24), srgb(176, 179, 179), srgb(48, 50, 52), srgb(92, 90, 88); n1 = fbm(.9, .7, .9, 3, 1) - .5; col = np.empty((N, N, 3), np.float32); col[:] = YEL; gry = np.full((N, N, 3), .5, np.float32)
def lay(m, c, both=False):                                         # both: on the plain grey sheet as well
    m = np.clip(m, 0, 1)[..., None].astype(np.float32)
    for q in (col, gry) if both else (col,): q += (np.asarray(c, np.float32) - q) * m
def wash(m): col[:] *= m[..., None]; gry[:] *= m[..., None]
# splinters: space is cut into small crooked cells with straight walls, and slow clouds decide the grey of each whole cell
g = .36; G = np.stack(np.meshgrid(np.arange(-7.9, 7.9, g), np.arange(2, 22, g), np.arange(-1, 4.6, g), indexing='ij'), -1).reshape(-1, 3); r_ = np.random.default_rng(5); C = G + r_.uniform(-.48, .48, G.shape) * g
def cloud(p, k, seed): return sum(noise(*(p * k * 2 ** i + 11).T, seed + i) * .5 ** i for i in range(2)) / 1.5
sc_ = np.array((1., .72, .85)); d0, l0 = cloud(C * sc_, .62, 300), cloud(C * sc_, .75, 320); tone_c = np.where(d0 > np.quantile(d0, .56), 0, np.where(l0 > np.quantile(l0, .70), 2, 1))
# nose section and fins: smaller clouds, their shares measured on the skin there, so that neither turns into one dark field
d1, l1 = cloud(C * sc_, 1.05, 300), cloud(C * sc_, 1.15, 320); a_x = np.abs(C[:, 0])
for m in ((C[:, 1] < 9.2) & (a_x < 1.5), (C[:, 1] > 14.4) & (C[:, 2] > .75) & (a_x > 1.3)):
    for sd in (-1, 1): j = m & (C[:, 0] * sd > 0) & (C[:, 2] < 3.6); tone_c[j] = np.where(d1[j] > np.quantile(d1[j], .63), 0, np.where(l1[j] > np.quantile(l1[j], .60), 2, 1))
j = (C[:, 1] < 4.7) & (a_x < 1.5); tone_c[j] = np.where(l1[j] > np.quantile(l1[j], .5), 2, 1)                 # round the number: no dark cells, as in the pictures
up = F & (z > np.interp(s, [2.8, 6, 12, 14, 15.6, 17, 19], [.43, .47, .50, .47, .38, .28, .16])) | WT | SU | CU | V | AB | E & (z > .08) & (s < 20.5) | BM & (z > .02) | NC & (z > np.interp(s, [8.6, 13, 15, 19], [.9, .5, .04, -.10]))
q = np.zeros((N, N), np.int8); m = up & ok; q[m] = tone_c[cKDTree(C).query(np.stack([x[m], s[m], z[m]], 1), workers=-1)[1]]; PAL = np.stack([DARK, MID, LIGHT]); col[up] = PAL[q[up]]; col = nd.gaussian_filter(col, (.45, .45, 0))
lay(W & (ax > 5.70), YEL); lay(V & (z > 3.42), YEL); lay(F & (s < 2.81), NOSE); lay(E & (s > 21.47), NOSE); lay(E & (s > 20.5) & (s < 21.47), YEL); lay(TK, srgb(150, 154, 156)); lay(TK & (np.abs(s - 10.95) < .10), YEL)
lay(V & (np.abs(s - (14.74 + (z - .84) * .79) - .10) < .30) & (z > 1.0) & (z < 1.95), srgb(186, 189, 188)); lay(F & (z > .5) & (np.abs(s - 13.0) < .30) & (ax < .24 - (s - 13) * .12), srgb(186, 189, 188))                          # pale covers of the aerials
steel = np.clip(NC * np.maximum(S(16.4, 17.3, s) * (z > np.interp(s, [15, 19], [.04, -.10])), S(18.15, 18.2, s)), 0, 1); lay(steel, STEEL)
# ---- panel lines: h is the groove depth, ln the dark line
h = np.zeros((N, N), np.float32); ln = np.zeros((N, N), np.float32); PX = np.select([F, W, V, NC, SB, CA, TK, E, BM, PD], [1 / (.0518 * N), 1 / (.0445 * N), 1 / (.040 * N), 1 / (.0408 * N), 1 / (.041 * N), 1 / (.045 * N), 1 / (.035 * N), 1 / (.033 * N), 1 / (.040 * N), 1 / (.05 * N)], 1 / (.036 * N)).astype(np.float32)
def line(d, mask, w=.0026, k=1.): g = np.where(mask, np.clip(1.15 - np.abs(d) / np.maximum(w, PX * .62), 0, 1), 0) * k; np.maximum(ln, g, out=ln); np.minimum(h, -g, out=h)
def riv(d, along, mask, gap=.06, r=.004, k=.18): q = np.hypot(d, (along / gap - np.round(along / gap)) * gap); g = np.where(mask, np.clip(1.25 - q / np.maximum(r, PX * .62), 0, 1), 0) * k; np.maximum(ln, g * .7, out=ln); np.minimum(h, -g * .7, out=h)
tone = np.zeros((N, N), np.float32)
def rect(u, v, cu, cv, a, b, mask, rad=.03, k=.5, rv=.022, t=.020):
    qx, qy = np.abs(u - cu) - a + rad, np.abs(v - cv) - b + rad; m = mask & (np.abs(u - cu) < a + .05) & (np.abs(v - cv) < b + .05); d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - rad; line(d, m, k=k)
    if rv: riv(d + rv, np.where(qx > qy, v, u), m)
    tone[m & (d < 0)] += rng.normal(0, t); return m & (d < 0)
top = F & (z > np.interp(s, [0, 4, 9, 13, 16, 19], [.45, .75, .62, .55, .38, .2])); bot = F & (z < np.interp(s, [0, 3.6, 12, 14, 17, 19], [.1, .20, .50, .47, .28, .16])); side = F & ~top & ~bot; line(s - 2.81, F, .005, 1.1)
for q_ in (3.6, 4.5, 5.45, 6.6, 7.4, 8.2, 9.1): line(s - q_, F & ~(top & (ax < .42) & (s < 6.4))); riv(s - q_ - .022, x + z, F); riv(s - q_ + .022, x + z, F)
for q_ in (10.0, 10.9, 11.8, 12.7, 13.6, 14.5, 15.4, 16.3, 17.2, 18.1): line(s - q_, F | BM | E); riv(s - q_ - .022, x + z, F | E); riv(s - q_ + .022, x + z, F)
for q_ in (10.4, 11.3, 12.4, 13.5, 14.4, 15.4, 16.4, 17.3, 18.2): line(s - q_, NC); riv(s - q_ - .025, x + z, NC); riv(s - q_ + .025, x + z, NC)
for zz, a, b in ((.43, 2.81, 6.5), (.86, 2.81, 7.2), (1.18, 6.6, 9.4), (.18, 3.6, 8.2)): line(z - zz, F & ~top & (s > a) & (s < b)); riv(z - zz - .022, s, F & ~top & (s > a) & (s < b))
for zz in (.22, -.32): line(z - zz, NC & (s > 10.4) & (s < 18.2)); riv(z - zz - .025, s, NC & (s > 10.4) & (s < 18.2))
for q_ in (.62, 1.22, 1.75): line(ax - q_, (top | bot) & (s > 8.4) & (s < 15.7)); riv(ax - q_ - .024, s, (top | bot) & (s > 8.4) & (s < 15.7))
line(x, bot & (s > 3), k=.6); line(ax - .32, F & (s > 7) & (s < 19) & top); line(ax - .30, bot & (s > 3) & (s < 9), k=.7)
for a, b, c, d in ((3.2, .64, .22, .12), (4.05, .64, .32, .13), (4.0, 1.05, .28, .10), (4.98, .64, .34, .14), (5.0, 1.08, .3, .11), (6.0, .64, .36, .13), (7.0, .72, .28, .12), (6.95, 1.05, .2, .09), (4.05, .24, .3, .08), (5.0, .26, .3, .08), (6.0, .28, .36, .08)): rect(s, z, a, b, c, d, F & ~top & ~bot | F & (s < 7) & (ax > .3) & (np.abs(z - b) < d + .05))
for a, b, c, d in ((8.65, .85, .3, .16), (9.55, .90, .3, .20), (9.55, 1.45, .3, .16), (10.45, .92, .3, .20), (11.35, .92, .32, .20), (11.35, 1.5, .3, .16), (12.25, .92, .3, .2), (12.25, 1.5, .3, .16), (13.15, .92, .3, .2), (13.15, 1.5, .3, .16), (14.05, 1.0, .3, .2), (14.95, .55, .3, .14)): rect(s, ax, a, b, c, d, top, .04)
for a, b, c, d in ((9.0, .32, .7, .22), (11.0, .34, .6, .2), (14.0, .36, .7, .2), (4.6, 0, .85, .22)): rect(s, ax if b else x, a, b, c, d, bot, .05, 1.)
for a, b in ((10.9, -.05), (11.9, -.08), (12.95, -.08), (13.95, -.08), (14.9, -.1), (15.9, -.1), (16.85, -.1)): rect(s, z, a, b, .30, .15, NC); rect(s, z, a, -.52, .30, .09, NC)
for a in (16.0, 16.9): [rect(s, ax, a, c, .11, .07, NC & (z > .3), .02, .9) for c in (1.05, 1.36)]
lou = NC & (z < .08) & (z > -.34) & (ax > 1.2) & (s > 9.55 - z) & (s < 10.35 - z * .6); lay(lou * (np.abs(((s + z * .2) / .10) % 1 - .5) < .30) * (np.abs(((z + .34) / .14) % 1 - .5) < .36), srgb(26, 26, 26), True)                # louvres on the outside of the intakes
lay(NC & (z < -.70) & (s > 10.6) & (s < 12.0) & (np.abs((s / .075) % 1 - .5) < .24), srgb(34, 34, 34), True)
# wings: spars along the span, ribs along the chord
hi = 14.39 + (ax - 2.18) * .430; lf = 11.34 + (ax - 2.) * .775; lead = 10.53 + (ax - 2.246) * .915; trail = 15.69 + (ax - 2.176) * .271; bx = W & (ax > 2.25) & (ax < 7.09) & (s > lf + .02) & (s < np.where(ax < 5.33, hi - .01, trail - .02))
for q_ in (.10, .28, .46, .64, .82): d = s - (lf + (hi - lf) * q_); line(d, bx, k=.75); riv(d - .022, ax, bx & (q_ > .2)); riv(d + .022, ax, bx & (q_ < .8))
rib = (2.8, 3.35, 3.9, 4.45, 5.0, 5.5, 6.0, 6.55)
for q_ in rib: line(ax - q_, bx, k=.75); riv(ax - q_ - .022, s, bx); riv(ax - q_ + .022, s, bx, k=.12)
line(ax - 5.325, W & (s > hi), .004, 1.); line(s - hi, W & (ax > 5.33) & (ax < 7.1)); line(ax - 3.8, W & (s > hi) & (ax < 5.3), k=.7); line(ax - 6.2, W & (s > hi), k=.7); line(s - hi + .12, W & (ax > 2.25) & (ax < 5.33), k=.8)
for a, b, c, d in ((12.6, 2.52, .24, .10), (13.6, 3.08, .24, .10), (13.7, 3.62, .2, .10), (14.4, 4.2, .2, .10), (14.9, 4.75, .16, .10)): rect(s, ax, a, b, c, d, WB, .05); rect(s, ax, a + .15, b, c, d, WT, .05)
bi = np.searchsorted(np.array(rib), ax); sp = np.clip((s - lf) / np.maximum(hi - lf, .1) * 3, -1, 4).astype(int) + 1; tone += np.where(W, rng.normal(0, .020, (10, 7))[bi, sp], 0)
sl = 16.34 + (ax - 2.19) * 1.022; stt = np.where(ax <= 4.28, 19.72 + (ax - 2.1) * .128, 20.0 - (ax - 4.28) * 1.45); line(s - sl - .20, SB); riv(s - sl - .225, ax, SB); line(s - stt + .30, SB & (ax < 4.4), k=.8)
for q_ in (2.6, 3.1, 3.6, 4.1): line(ax - q_, SB, k=.75); riv(ax - q_ - .022, s, SB)
cl = 8.10 + (ax - 1.80) * 1.126; line(s - cl - .14, CA); riv(s - cl - .165, ax, CA); [line(ax - q_, CA, k=.75) for q_ in (2.2, 2.7)]
FL = 14.74 + (z - .84) * .79; FT = 17.83 + (z - .6) * .09; FH = 17.06 + (z - .88) * .20; fx = V & (s < FH - .01) & (z > .8) & (z < 3.40); line(s - FL - .22, V & (z > .6)); riv(s - FL - .245, z, V & (z > .6))
for q_ in (.32, .58, .82): d = s - (FL + (FH - FL) * q_); line(d, fx, k=.75); riv(d - .022, z, fx)
for q_ in (.90, 1.35, 1.8, 2.25, 2.7, 3.1, 3.42, 3.52): line(z - q_, V & (s > FL + .2) & (s < np.where((z > .88) & (z < 3.41), FH, 99)), k=.85); riv(z - q_ - .022, s, fx & (s > FL + .2))
line(z - 2.15, V & (s > FH)); kf = np.clip((s - FL) / np.maximum(FH - FL, .1) * 3.4, 0, 4).astype(int); kz = np.clip((z - .5) / .5, 0, 6).astype(int); tone += np.where(V, rng.normal(0, .016, (7, 7))[kf, kz], 0)
fr_ = np.array([0, 2.81, 3.6, 4.5, 5.45, 6.6, 7.4, 8.2, 9.1, 10, 10.9, 11.8, 12.7, 13.6, 14.5, 15.4, 16.3, 17.2, 18.1]); bay = np.searchsorted(fr_, s); tone += np.where(F | NC | E | BM, rng.normal(0, .016, (len(fr_) + 1, 6))[bay, np.clip((z + .8) / .45, 0, 5).astype(int)], 0)
for q_ in (11.2, 12.4, 13.4, 14.6): line(s - q_, TK, .004); riv(s - q_ - .035, x + z, TK, .07, .006)
for q_ in (13.25, 13.95, 15.4, 16.55): line(s - q_, PD, .004)
line(s - 20.45, E); line(s - 21.46, E, .005); line(z - .21, E & (s > 18.3) & (s < 21.4), k=.8); line(s - .02 - 8.05, AB, .008); rect(s, ax, 9.1, .22, .9, .18, AB, .05)
# ---- markings, all made up: jet VP 371 of nobody's air force, a ring with a diving bird and a viper's head
FONT = '/usr/share/fonts/truetype/freefont/FreeSansBold.ttf'
def text(t, size=150, squeeze=.78, pad=16, hollow=0): ft = ImageFont.truetype(FONT, size); b = ft.getbbox(t); im = Image.new('L', (int(b[2] - b[0] + 2 * pad), int(b[3] - b[1] + 2 * pad))); d = ImageDraw.Draw(im); at = (pad - b[0], pad - b[1]); d.text(at, t, 255, ft, stroke_width=hollow, stroke_fill=255); hollow and d.text(at, t, 0, ft); return im.resize((int(im.width * squeeze), im.height), Image.LANCZOS)
def decal(im, u, v, cu, cv, wd, mask, c, k=.9, flip=False, both=True):
    a = np.asarray(im, np.float32) / 255; H = wd * a.shape[0] / a.shape[1]; p = (u - cu) / wd * (-1 if flip else 1) + .5; q = .5 - (v - cv) / H; m = mask & (p > 0) & (p < 1) & (q > 0) & (q < 1)
    if not m.any(): print('nothing under a marking at', cu, cv); return
    sc = max(1., a.shape[1] / (wd / float(np.median(PX[m])))); a = nd.gaussian_filter(a, sc * .38); g = nd.map_coordinates(a, [q[m] * (a.shape[0] - 1), p[m] * (a.shape[1] - 1)], order=1); t = np.zeros((N, N), np.float32); t[m] = g * k * (.86 + .28 * wearm[m]); lay(t, c, both)
wearm = S(.30, .55, fbm(6, 6, 6, 3, 90))
def ring(R=300): im = Image.new('L', (2 * R, 2 * R)); d = ImageDraw.Draw(im); d.ellipse((8, 8, 2 * R - 8, 2 * R - 8), fill=255); d.ellipse((46, 46, 2 * R - 46, 2 * R - 46), fill=0); d.rectangle((0, R - 14, 2 * R, R + 14), fill=0); d.polygon([(R, R + 175), (R - 190, R - 70), (R - 95, R - 60), (R, R + 60), (R + 95, R - 60), (R + 190, R - 70)], fill=255); d.polygon([(R, R + 15), (R - 60, R - 85), (R, R - 165), (R + 60, R - 85)], fill=255); return im
def viper(): im = Image.new('L', (600, 420)); d = ImageDraw.Draw(im); d.polygon([(20, 150), (110, 70), (250, 30), (390, 60), (470, 140), (520, 250), (590, 400), (430, 400), (400, 320), (330, 270), (230, 262), (150, 232), (250, 214), (120, 190), (48, 196)], fill=255); d.polygon([(130, 268), (230, 292), (320, 306), (372, 350), (392, 400), (300, 400), (240, 352), (150, 320)], fill=255); d.polygon([(70, 198), (92, 196), (86, 262)], fill=255); d.polygon([(122, 196), (142, 198), (134, 240)], fill=255); d.polygon([(236, 112), (330, 120), (290, 150)], fill=0); d.line([(400, 120), (452, 226), (520, 392)], fill=0, width=14); return im
def arrow(t): a = text(t, 80, 1, 22); w, h_ = a.size; im = Image.new('L', (w + 110, h_ + 60)); d = ImageDraw.Draw(im); d.line([(6, 30), (w, 30), (w, 6), (w + 100, h_ // 2 + 30), (w, h_ + 54), (w, h_ + 30), (6, h_ + 30), (6, 30)], fill=255, width=9, joint='curve'); im.paste(a, (4, 30)); return im
RO, VI = ring(), viper(); RED = srgb(196, 62, 34); RD = srgb(150, 48, 38); PALE = srgb(196, 200, 199); NUM = text('371', 300, .82, 40, 17); YL = srgb(222, 190, 74)
for sg in (1, -1):
    f = sg > 0; m = x * sg > 0; tl = m & VO                                                   # lettering on the left side reads towards the tail, on the right side towards the nose
    decal(NUM, s, z, 3.95, .80, .86, F & m & (ax > .2), YL, .95, flip=f, both=False); decal(RO, s, z, 16.75, 2.62, .74, tl, RED, .95, flip=f, both=False); decal(VI, s, z, 16.35, 1.62, .78, tl, PALE, .92, flip=f, both=False); decal(text('VP 371', 120), s, z, 17.45, 1.06, .36, tl, YL, .8, flip=f, both=False)
    decal(text('RESCUE', 90), s, z, 5.4, 1.12, .36, F & m, YL, .85, flip=f); decal(text('DANGER  JET INTAKE', 80), s, z, 7.9, .30, .52, F & m, RD, .9, flip=f)
    for q_, zz, t in ((3.2, .78, 'STATIC PORT'), (4.05, .50, 'RADAR COOLING'), (5.0, .50, 'AVIONICS'), (6.0, .50, 'OXYGEN'), (7.0, .86, 'HYD ACCESS'), (6.0, .80, 'LADDER')): decal(text(t, 60), s, z, q_, zz, .20, F & m, YL if zz > .5 else RD, .7, flip=f)
    for q_, t in ((10.9, 'ENGINE OIL'), (12.95, 'NO PUSH'), (14.9, 'FIRE ACCESS'), (16.85, 'APU')): decal(text(t, 60), s, z, q_, .07, .22, NC & (ax > 1.3), RD, .8, flip=f)
    for q_ in (2.9, 4.4): decal(text('NO STEP', 60), x, -s, sg * q_, -(14.39 + (q_ - 2.18) * .43 - .35), .24, WT & m, RD, .8)
    decal(RO, sg * x, -s, 5.42, -15.05, .92, WT & m, RED, .92, both=False); decal(RO, -sg * x, -s, -5.42, -15.05, .92, WB & m, RED, .92, both=False); decal(text('NO STEP', 60), x, -s, sg * 3.1, -18.6, .24, SU & m, RD, .7); decal(text('NO STEP', 60), x, -s, sg * 2.2, -9.2, .2, CU & m, RD, .7)
    for a, b, c, d in ((11.55, 1.32, .62, .38), (16.6, 0, 0, 0)):                                  # thin red frame round the walkway on each shoulder
        if c: d_ = np.maximum(np.abs(s - a - (ax - b) * .12) - c, np.abs(ax - b) - d); lay(top & m & (np.abs(d_) < .011), RED * .85)
    for a, b in ((10.6, 1.05), (13.4, .75), (14.7, 1.35), (6.9, .55)): lay(F & m & top & (np.abs(s - a) < .035) & (np.abs(ax - b) < .11), YL)
    for q_ in (12.4, 13.4): decal(text('2000 L', 110), s, z, q_, -.30, .36, TK & m, INK, .8, flip=f)
tri = Image.new('L', (200, 180)); d = ImageDraw.Draw(tri); d.polygon([(100, 8), (192, 172), (8, 172)], outline=255, width=16); d.line([(100, 60), (100, 150)], fill=255, width=14); [decal(tri, s, z, 4.95, 1.24, .13, F & (x * sg > 0), RED, .95) for sg in (1, -1)]
# soft strips that glow in formation; radar warning windows
STR = srgb(158, 163, 128)
for m, u, v, a, b, c, d in ((F, s, z, 3.2, .98, .24, .024), (V & VO, s - (z - 2.1) * .5, z, 15.95, 2.15, .03, .34), (NC & (ax > 1.4), s, z, 13.45, .08, .36, .03)): lay((m & (np.abs(u - a) < c) & (np.abs(v - b) < d)) * .92, STR, True); rect(u, v, a, b, c + .005, d + .005, m, .006, 1, 0, 0)
# ---- wear
g1 = fbm(3, 3, 3, 4, 20) - .5; g2 = fbm(14, 14, 14, 3, 30) - .5; sk = fbm(9, .55, 9, 3, 40) - .5; FL_ = W | SB | CA; skw = np.where(FL_, noise(ax * 26, s * .8, z * 0, 50), 0) - .5 * FL_; big = fbm(.8, .8, .8, 2, 25) - .5
patch = np.zeros((N, N), np.float32); yk, xk = np.nonzero(ok)
for i in range(150):
    j = rng.integers(len(yk)); a, b = yk[j], xk[j]; r1, r2 = rng.uniform(4, 20) * k0, rng.uniform(3, 11) * k0; y0, y1, x0_, x1_ = max(0, int(a - r1 * 1.6)), min(N, int(a + r1 * 1.6) + 1), max(0, int(b - r2 * 3)), min(N, int(b + r2 * 3) + 1); Y, X = np.mgrid[y0:y1, x0_:x1_]; q = np.maximum(np.abs(Y - a) / r1, np.abs(X - b) / (r2 * 2)); patch[y0:y1, x0_:x1_] += np.clip((1.05 - q - g2[y0:y1, x0_:x1_] * .6) * 5, 0, 1) * rng.choice((-1, 1)) * rng.uniform(.02, .06)
fz = 1 + tone + g1 * .12 + g2 * .06 + sk * .11 + skw * .07 + big * .12 + np.clip(patch, -.08, .08); wash(fz); wash(1 - np.clip(nd.gaussian_filter(ln, 3. * k0) * .45, 0, .10))
def drag(m, dist, axis): n = max(3, int(dist * N)); return nd.uniform_filter1d(m.astype(np.float32), n, axis=axis, origin=(-1 if axis == 1 else 1) * (n // 2 - 1))
sm = drag(ln, .45 * .045, 1); wash(1 - np.clip(sm * (.6 + sk * 1.4), 0, .22) * np.where(F & (z < .4) | NC, 1., .75))
gs = np.exp(-((z - .86) / .16) ** 2) * S(6.7, 6.95, s) * np.exp(-np.maximum(s - 7.0, 0) / .7) * (F & (x > .3)); lay(np.clip(gs * (.45 + g1 * 1.3 + sk), 0, .7), srgb(42, 42, 42), True)                                                                # gun smoke
heat = S(16.4, 19.0, s) * NC; lay(np.clip(heat * (.35 + sk * 1.8 + g1 * .8), 0, .7), srgb(58, 52, 48), True); lay(steel * np.clip(.12 + sk * 1.5, 0, .35), srgb(132, 118, 102), True); lay(steel * np.clip(g1 * 1.6, 0, .35), srgb(74, 80, 96), True); lay(np.where(NC & (s > 18.86), .7, 0), srgb(56, 53, 50), True); lay(np.clip(np.where((E | BM) & (s > 18), S(18, 20, s) * (.25 + sk * 1.2), 0), 0, .4), srgb(60, 57, 52), True)
oil = S(.50, .76, fbm(8, .35, 8, 3, 60)); lay(np.where(NC & (z < -.30) | F & (z < .15), oil * .35 * S(9, 12, s), 0), srgb(78, 58, 30), True); lay(np.where(W & (np.abs(s - hi) < .04) & (ax < 5.33), .22 + sk * .8, 0), srgb(62, 60, 56), True); lay(np.where(W & (np.abs(s - lf) < .03), .18 + sk * .8, 0), srgb(62, 60, 56), True)
rub = np.where((W & (s - lead < .035 + g2 * .05)) | (SB & (s - sl < .03 + g2 * .04)) | (CA & (s - cl < .03 + g2 * .04)) | (V & (s - FL < .03 + g2 * .05)) | (NC & (s < 8.68 + (.27 - z) * 1.40 + g2 * .04)), 1., 0); lay(rub * np.clip(.45 + g2 * 2.5, 0, .75), srgb(160, 161, 158), True)
near = nd.gaussian_filter(ln, 1.4 * k0); chips = (noise(x * 75, s * 75, z * 75, 70) > .80) & (noise(x * 8, s * 8, z * 8, 71) > .60) & (near > .10) & (near < .5); lay(chips * .35, srgb(170, 171, 168), True); lay(np.where(TK, np.clip(sk * 1.2, 0, .25), 0), srgb(88, 87, 84), True); wash(1 - ln * np.where(ln > .6, .30, .32))
rough = .60 + g1 * .14 + g2 * .09 - sk * .10 - np.clip(patch, -.1, .1) * 1.2 + np.clip(gs, 0, 1) * .15 - rub * .12 - steel * (.16 + sk * .3); rough = np.clip(rough + near * .18, .34, .88)
hs = nd.gaussian_filter(h, .5); dent = nd.gaussian_filter(noise(x * 3.2, s * 3.2, z * 3.2, 80) - .5, 3) * ok; H = hs * .20 + dent * 1.5 * k0 + nd.gaussian_filter(patch, .8) * .9; gx = np.zeros_like(H); gy = np.zeros_like(H); gx[:, 1:-1] = (H[:, 2:] - H[:, :-2]) * .5; gy[1:-1] = (H[2:] - H[:-2]) * .5
edgeok = nd.binary_erosion(ok, iterations=3); gx *= edgeok; gy *= edgeok; k = .95 * min(1, k0); nx, ny = -gx * k, gy * k; nl = np.sqrt(nx * nx + ny * ny + 1); nx /= nl; ny /= nl
sheet = lambda q: (lambda a: (a.__setitem__(~ok, a[ok].mean(0)), a)[1])((np.clip(q, 0, 1) * 255 + .5).astype(np.uint8)); c8 = sheet(col); g8 = sheet(gry); os.makedirs(out, exist_ok=True); nrm = np.stack([(nx * .5 + .5) * 255, (ny * .5 + .5) * 255, rough * 255], -1).clip(0, 255).astype(np.uint8)
for n, a, q, q2 in (('c', c8, 86, 86), ('g', g8, 80, 80), ('n', nrm, 88, 88)): im = Image.fromarray(a); im.save(f'{out}/su37_{n}.webp', quality=q, method=6); im.resize((N // 2, N // 2), Image.LANCZOS).save(f'{out}/su37_{n}_s.webp', quality=q2, method=6)      # _s: phones
hinge = (W & ((np.abs(s - lf) < .07) | (np.abs(s - hi) < .07) & (ax < 5.4) | (np.abs(ax - 5.325) < .05) & (s > hi - .1) | (np.abs(ax - 7.095) < .05) | (np.abs(ax - 2.245) < .05))) | (V & (np.abs(s - FH) < .07) & (z > .8) & (z < 3.5)) | (V & ((np.abs(z - .90) < .05) | (np.abs(z - 3.42) < .05)))      # the faces inside the hinge gaps are baked on to these lines and would leave dark beads
ao = np.where(ok, np.where(hinge, np.maximum(ao, .86), ao), 1); Image.fromarray((nd.gaussian_filter(ao, .8)[::2, ::2] * 255).clip(0, 255).astype(np.uint8)).save(f'{out}/su37_ao.webp', quality=85); print('painted', N, {k: os.path.getsize(f'{out}/su37_{k}.webp') // 1024 for k in ('c', 'g', 'n', 'ao', 'c_s', 'g_s', 'n_s')}, 'KB')
