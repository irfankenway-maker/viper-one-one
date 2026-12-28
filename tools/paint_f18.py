# Paints the F/A-18E's skin from the baked positions: two Navy greys, dark fin tops, made-up markings. usage: paint_f18.py bakedir outdir size
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
src, out, N = sys.argv[1], sys.argv[2], int(sys.argv[3]); P = np.load(src + '/pos.npy', mmap_mode='r'); st = P.shape[0] // N; P = P[::st, ::st]; S0, ZO = 10.4, .05
ok = P[..., 3] > .5; x = P[..., 0].astype(np.float32); s = (S0 - P[..., 1]).astype(np.float32); z = (P[..., 2] - ZO).astype(np.float32)          # same measures as in f18.py
A = np.load(src + '/ao.npy').astype(np.float32); ao = np.clip(np.asarray(Image.fromarray(A[..., 0]).resize((N, N), Image.BICUBIC)), 0, 1)
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / N; vy = 1 - yy; rng = np.random.default_rng(18); k0 = N / 2048
# which piece of skin a texel belongs to
F = vy > .620; W = (vy > .369) & (vy <= .612); WT = W & (xx < .502); WB = W & ~WT; LW = (vy > .206) & (vy <= .369); SB = LW & (xx < .502); SU = SB & (xx < .252); V = LW & ~SB; VO = V & (xx < .7525); LO = vy <= .206; IK = LO & (xx < .30); TK = LO & (xx > .302) & (xx < .505); OT = LO & (xx >= .505); FI = F | IK
a_ = -np.pi / 2 + 2 * np.pi * (vy - .012) / .18; s = np.where(TK, (xx - .31) / .0335 + 7.75, s); x = np.where(TK, np.cos(a_) * .385, x); z = np.where(TK, np.sin(a_) * .385 - .80, z).astype(np.float32); ax = np.abs(x)      # the three tanks share one place: measured from the sheet itself
fz = lambda s0, c, q: s0 + (q - c)
def noise(a, b, c, seed):
    r = np.random.default_rng(seed); T = r.random((32, 32, 32), np.float32); ai, bi, ci = [np.floor(q).astype(np.int32) for q in (a, b, c)]; f = [q - i for q, i in ((a, ai), (b, bi), (c, ci))]; f = [t * t * (3 - 2 * t) for t in f]; o = 0
    for i in (0, 1):
        for j in (0, 1):
            for k in (0, 1): o = o + T[(ai + i) & 31, (bi + j) & 31, (ci + k) & 31] * (f[0] if i else 1 - f[0]) * (f[1] if j else 1 - f[1]) * (f[2] if k else 1 - f[2])
    return o
def fbm(kx, ks, kz, o, seed): return sum(noise(x * kx * 2 ** i + 7, s * ks * 2 ** i + 3, z * kz * 2 ** i + 5, seed + i) * .5 ** i for i in range(o)) / sum(.5 ** i for i in range(o))
S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); srgb = lambda *c: np.array(c, np.float32) / 255
UP, LOW, TOP, INK, PALE = srgb(122, 130, 136), srgb(163, 169, 172), srgb(38, 41, 45), srgb(62, 67, 71), srgb(188, 193, 194); n1 = fbm(.9, .7, .9, 3, 1) - .5; col = np.empty((N, N, 3), np.float32); col[:] = LOW
def lay(m, c):
    global col; col += (np.asarray(c, np.float32) - col) * np.clip(m, 0, 1)[..., None].astype(np.float32)
# darker grey on everything that looks up, paler on sides, belly and fins; the border runs along the shoulder of the nose and the edge of the extensions, a little soft
edge = np.interp(s, [0, 1.8, 3.3, 4.3, 5, 8, 9, 13, 16.8], [-.10, .12, .34, .36, .30, .20, .12, .16, .18]); lay(np.where(F, S(-.035, .035, z - edge - n1 * .05), 0), UP); lay(WT | SU | (OT & (yy > .8)), UP); lay(np.where(TK, S(-.10, .10, z + .62), 0) * .35, UP)
lay(np.where(F & (s < 1.81), .55, 0), srgb(146, 151, 152)); lay(np.where(F & (s < .10), 1., 0), srgb(150, 146, 134))              # radome a shade off, pale tip
# ---- panel lines: h is the groove depth, ln the dark line
h = np.zeros((N, N), np.float32); ln = np.zeros((N, N), np.float32); PX = np.where(F, 17.6 / N, np.where(IK, 1 / (.125 * N), np.where(TK, 1 / (.0335 * N), np.where(W, 1 / (.0456 * N), 1 / (.040 * N))))).astype(np.float32)
def line(d, mask, w=.0026, k=1.): g = np.where(mask, np.clip(1.15 - np.abs(d) / np.maximum(w, PX * .62), 0, 1), 0) * k; np.maximum(ln, g, out=ln); np.minimum(h, -g, out=h)
def riv(d, along, mask, gap=.06, r=.004, k=.18): q = np.hypot(d, (along / gap - np.round(along / gap)) * gap); g = np.where(mask, np.clip(1.25 - q / np.maximum(r, PX * .62), 0, 1), 0) * k; np.maximum(ln, g * .7, out=ln); np.minimum(h, -g * .7, out=h)
tone = np.zeros((N, N), np.float32)
def rect(u, v, cu, cv, a, b, mask, rad=.03, k=.5, rv=.022, t=.020):
    qx, qy = np.abs(u - cu) - a + rad, np.abs(v - cv) - b + rad; m = mask & (np.abs(u - cu) < a + .05) & (np.abs(v - cv) < b + .05); d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - rad; line(d, m, k=k)
    if rv: riv(d + rv, np.where(qx > qy, v, u), m)
    tone[m & (d < 0)] += rng.normal(0, t); return m & (d < 0)
top = F & (z > np.interp(s, [0, 4, 9, 16], [.0, .2, .1, .1])); side = F & ~top; line(s - 1.81, F, .0045)
for q in (2.5, 3.28, 4.4, 5.3, 6.1, 7.0, 7.9): line(s - q, F & ~(top & (ax < .45) & (s < 6.9))); riv(s - q - .022, x + z, F); riv(s - q + .022, x + z, F)
for q in (8.7, 9.6, 10.5, 11.4, 12.3, 13.2, 14.0, 14.8, 15.5, 16.2): line(s - q, F); riv(s - q - .022, x + z, F); riv(s - q + .022, x + z, F)
for q in (9.35, 9.9): line(s - q, IK); riv(s - q - .022, z, IK)
for zz, a, b in ((-.20, 1.81, 8.4), (.12, 1.81, 4.2), (-.42, 3.2, 8.6), (-.30, 10.4, 16.2), (.05, 13.8, 16.2)): line(z - zz, side & (s > a) & (s < b)); riv(z - zz - .022, s, side & (s > a) & (s < b))
line(ax - .62, top & (s > 7) & (s < 16.3)); riv(ax - .645, s, top & (s > 7) & (s < 16.3)); line(ax - np.interp(s, [7, 9.9, 13, 16], [.52, .50, .25, .08]), top & (s > 7) & (s < 16)); line(ax - 1.22, top & (s > 9.9) & (s < 13.4), k=.7); line(ax - .30, F & (z < -.45) & (s > 2) & (s < 8.8), k=.7); line(ax - .55, F & (z < -.5) & (s > 10) & (s < 16)); line(x, F & (z < -.45) & (s > 5) & (s < 16.5), k=.6)
for c in (7.5, 8.15, 11.0, 11.85, 12.75): rect(s, x, c, 0, .22, .16, top & (ax < .3), .04)
for a, b, c, d in ((2.2, .0, .22, .10), (2.9, -.05, .28, .12), (3.0, -.36, .20, .09), (3.85, .0, .34, .13), (3.85, -.32, .25, .07), (4.85, -.02, .3, .13), (5.7, -.05, .28, .13), (6.55, -.05, .3, .13), (7.45, -.10, .3, .10), (11.0, -.62, .28, .13), (11.9, -.60, .3, .12), (12.75, -.55, .28, .10), (13.6, -.12, .25, .10), (14.4, -.14, .25, .10), (15.15, -.12, .22, .10), (13.6, -.52, .25, .10), (14.4, -.48, .25, .09)): rect(s, z, a, b, c, d, side & (ax > .3))
for a, b, c, d in ((11.0, .92, .25, .16), (11.9, .92, .28, .16), (12.75, .88, .26, .14), (13.6, .72, .22, .10), (14.4, .55, .24, .16), (15.15, .5, .22, .16), (15.85, .5, .2, .16), (7.45, 1.05, .25, .14), (6.55, .90, .22, .10)): rect(s, ax, a, b, c, d, top, .04)
# undercarriage doors: heavier outline
rect(s, x, 5.0, 0, .95, .20, F & (z < -.45), .05, 1.1); rect(s, ax, 12.2, .78, .85, .24, F & (z < -.55), .06, 1.1); rect(s, ax, 14.6, .42, .5, .14, F & (z < -.4), .05)
# wings: spars along the span, ribs along the chord, the fold
hi = 12.33 + (ax - 1.3) * .112; lf = 9.93 + (ax - 1.93) * .412; lead = 9.07 + (ax - 1.95) * .572 - np.where(ax > 4.5, .135, 0); trail = 13.645 - (ax - 1.43) * .055; bx = W & (ax > 1.95) & (ax < 6.08) & (s > lf + .02) & (s < hi - .01)
for q in (.10, .28, .46, .64, .82): d = s - (lf + (hi - lf) * q); line(d, bx, k=.75); riv(d - .02, ax, bx & (q > .2)); riv(d + .02, ax, bx & (q < .8))
for q in (1.98, 2.45, 2.95, 3.5, 4.1, 5.05, 5.6): line(ax - q, bx, k=.75); riv(ax - q - .02, s, bx); riv(ax - q + .02, s, bx, k=.12)
line(ax - 4.53, W, .006, 1.1); line(ax - 4.60, bx, k=.8); riv(ax - 4.565, s, bx, .05); line(s - hi + .10, W & (ax > 1.35) & (ax < 6.08), k=.8); line(ax - 2.7, W & (s > hi)); line(ax - 5.1, W & (s > hi), k=.7)
for a, b, c, d in ((10.9, 2.7, .14, .10), (11.4, 3.25, .14, .10), (11.6, 3.8, .12, .09), (11.9, 5.3, .10, .09), (11.2, 2.2, .16, .09)): rect(s, ax, a, b, c, d, WB, .05); rect(s, ax, a + .2, b, c * .8, d * .8, WT, .05)
rib = np.array([1.95, 2.45, 2.95, 3.5, 4.1, 4.53, 5.05, 5.6, 7]); bi = np.searchsorted(rib, ax); sp = np.clip((s - lf) / np.maximum(hi - lf, .1) * 3, -1, 3).astype(int) + 1; tone += np.where(W, rng.normal(0, .020, (12, 6))[bi, sp], 0)
sl = 17. - (3.54 - ax) * 1.054; stt = np.where(ax < 3.05, 17.12 + (ax - .98) * .613, 18.39 - (ax - 3.05) * .67); line(s - sl - .16, SB); riv(s - sl - .185, ax, SB); line(s - stt + .22, SB, k=.8)
for q in (1.5, 2.1, 2.7, 3.2): line(ax - q, SB, k=.75); riv(ax - q - .02, s, SB)
FL = 12.83 + (z - .66) * .953; FT = 15.66 + (z - .54) * .185; FH = 15.03 + (z - .54) * .36; fx = V & (s < FH - .01) & (z > .55) & (z < 2.18); line(s - FL - .20, V & (z > .5)); riv(s - FL - .225, z, V & (z > .5))
for q in (.32, .58, .82): d = s - (FL + (FH - FL) * q); line(d, fx, k=.75); riv(d - .02, z, fx)
for q in (.62, 1.0, 1.4, 1.8, 2.18, 2.52): line(z - q, V & (s > FL + .2) & (s < np.where((z > .6) & (z < 2.19), FH, 99)), k=.85); riv(z - q - .02, s, fx & (s > FL + .2))
kf = np.clip((s - FL) / np.maximum(FH - FL, .1) * 3.4, 0, 4).astype(int); kz = np.clip((z - .5) / .42, 0, 5).astype(int); tone += np.where(V, rng.normal(0, .016, (6, 6))[kf, kz], 0)
fr_ = np.array([0, 1.81, 2.5, 3.28, 4.4, 5.3, 6.1, 7.0, 7.9, 8.7, 9.6, 10.5, 11.4, 12.3, 13.2, 14, 14.8, 15.5, 16.2, 17]); bay = np.searchsorted(fr_, s); tone += np.where(FI, rng.normal(0, .016, (len(fr_) + 1, 4))[bay, np.clip((z + .6) / .4, 0, 3).astype(int)], 0)
for q in (8.95, 10.1, 11.0, 12.1): line(s - q, TK, .004); riv(s - q - .035, x + z, TK, .07, .006)
line(z + .80, TK, k=.5)
# ---- markings, all made up: jet VP 118 of nobody's navy, a ring with a diving bird and a viper's head
FONT = '/usr/share/fonts/truetype/freefont/FreeSansBold.ttf'
def text(t, size=150, squeeze=.78, pad=16): ft = ImageFont.truetype(FONT, size); b = ft.getbbox(t); im = Image.new('L', (int(b[2] - b[0] + 2 * pad), int(b[3] - b[1] + 2 * pad))); ImageDraw.Draw(im).text((pad - b[0], pad - b[1]), t, 255, ft); return im.resize((int(im.width * squeeze), im.height), Image.LANCZOS)
BLOCK = {'1': [[(28, 40), (50, 10), (50, 190)]], '8': [[(35, 95), (15, 75), (15, 30), (35, 10), (65, 10), (85, 30), (85, 75), (65, 95), (35, 95), (15, 115), (15, 170), (35, 190), (65, 190), (85, 170), (85, 115), (65, 95)]], 'V': [[(12, 8), (50, 188), (88, 8)]], 'P': [[(18, 192), (18, 12), (65, 12), (85, 32), (85, 85), (65, 105), (18, 105)]]}
def block(t, w=20):                                                                      # square ship's lettering with cut corners
    im = Image.new('L', (120 * len(t) + 20, 210)); d = ImageDraw.Draw(im)
    for i, c in enumerate(t):
        for L in BLOCK[c]:
            q = [(a + 20 + i * 120, b + 5) for a, b in L]; d.line(q, fill=255, width=w, joint='curve')
    return im
def decal(im, u, v, cu, cv, wd, mask, c, k=.9, flip=False):
    a = np.asarray(im, np.float32) / 255; H = wd * a.shape[0] / a.shape[1]; p = (u - cu) / wd * (-1 if flip else 1) + .5; q = .5 - (v - cv) / H; m = mask & (p > 0) & (p < 1) & (q > 0) & (q < 1)
    if not m.any(): print('nothing under a marking at', cu, cv); return
    sc = max(1., a.shape[1] / (wd / float(np.median(PX[m])))); a = nd.gaussian_filter(a, sc * .38); g = nd.map_coordinates(a, [q[m] * (a.shape[0] - 1), p[m] * (a.shape[1] - 1)], order=1); t = np.zeros((N, N), np.float32); t[m] = g * k * (.86 + .28 * wearm[m]); lay(t, c)
wearm = S(.30, .55, fbm(6, 6, 6, 3, 90))
def ring(R=300): im = Image.new('L', (2 * R, 2 * R)); d = ImageDraw.Draw(im); d.ellipse((8, 8, 2 * R - 8, 2 * R - 8), fill=255); d.ellipse((46, 46, 2 * R - 46, 2 * R - 46), fill=0); d.rectangle((0, R - 14, 2 * R, R + 14), fill=0); d.polygon([(R, R + 175), (R - 190, R - 70), (R - 95, R - 60), (R, R + 60), (R + 95, R - 60), (R + 190, R - 70)], fill=255); d.polygon([(R, R + 15), (R - 60, R - 85), (R, R - 165), (R + 60, R - 85)], fill=255); return im
def viper(): im = Image.new('L', (600, 420)); d = ImageDraw.Draw(im); d.polygon([(20, 150), (110, 70), (250, 30), (390, 60), (470, 140), (520, 250), (590, 400), (430, 400), (400, 320), (330, 270), (230, 262), (150, 232), (250, 214), (120, 190), (48, 196)], fill=255); d.polygon([(130, 268), (230, 292), (320, 306), (372, 350), (392, 400), (300, 400), (240, 352), (150, 320)], fill=255); d.polygon([(70, 198), (92, 196), (86, 262)], fill=255); d.polygon([(122, 196), (142, 198), (134, 240)], fill=255); d.polygon([(236, 112), (330, 120), (290, 150)], fill=0); d.line([(400, 120), (452, 226), (520, 392)], fill=0, width=14); return im
def arrow(t): a = text(t, 80, 1, 22); w, h_ = a.size; im = Image.new('L', (w + 110, h_ + 60)); d = ImageDraw.Draw(im); d.line([(6, 30), (w, 30), (w, 6), (w + 100, h_ // 2 + 30), (w, h_ + 54), (w, h_ + 30), (6, h_ + 30), (6, 30)], fill=255, width=9, joint='curve'); im.paste(a, (4, 30)); return im
RO, VI = ring(), viper(); RED = srgb(140, 58, 48); lay(np.where(V, S(2.325, 2.335, z), 0), TOP); lay(np.where(V & (z > 2.275) & (z < 2.322), .9, 0), srgb(44, 72, 116)); STR = srgb(158, 163, 128)
for sg in (1, -1):
    f = sg > 0; m = x * sg > 0; tl = m & VO; tx = lambda q: q                             # lettering on the left side reads towards the tail, on the right side towards the nose
    decal(block('118', 22), s, z, 2.62, -.02, .62, F & m & (ax > .3), INK, .95, flip=f); decal(block('VP', 24), s, z, 14.72, 1.72, .62, tl, INK, .95, flip=f); decal(VI, s, z, 14.55, 1.18, .62, tl, INK, .9, flip=f); decal(block('118', 22), s, z, 15.36, 2.735, .27, tl, PALE, .95, flip=f); decal(text('VP 118', 120), s, z, 15.4, .86, .30, tl, INK, .8, flip=f)
    decal(text('VIPER', 150, 1.1), s, z, 14.55, -.33, 1.05, F & m & (ax > .7), INK, .85, flip=f); decal(RO, s, z, 5.75, -.20, .46, F & m & (z < .2), INK, .85, flip=f)
    decal(arrow('RESCUE'), s, z, 4.25, .20, .50, F & m, INK, .85, flip=f); decal(text('DANGER  JET INTAKE', 80), s, z, 7.75, -.14, .46, F & m & (z < .1), RED, .85, flip=f); decal(text('BEWARE OF BLAST', 80), s, z, 15.95, .0, .34, F & m & (ax > .7), RED, .8, flip=f)
    for q, zz, t in ((2.2, .125, 'STATIC PORT'), (2.9, .10, 'RADAR COOLING'), (3.0, -.25, 'OXYGEN'), (3.85, -.23, 'LADDER'), (4.85, .13, 'AVIONICS'), (6.55, .10, 'HYD ACCESS'), (7.45, .02, 'FUEL VENT'), (11.0, -.46, 'ENGINE OIL'), (11.9, -.45, 'NO PUSH'), (13.6, .0, 'FIRE ACCESS'), (14.4, -.02, 'APU')): decal(text(t, 60), s, z, q, zz, .18, F & m, INK, .6, flip=f)
    for q in (2.2, 3.2, 5.0): decal(text('NO STEP', 60), x, -s, sg * q, -12.95, .20, WT & m, INK, .6)
    decal(text('NO STEP', 60), x, -s, sg * 2.2, -17.2, .2, SU & m, INK, .55); decal(text('WING FOLD', 60), x, -s, sg * 4.36, -11.6, .2, WT & m, RED, .55)
decal(text('480 GAL', 110), s, z, 9.6, -.70, .36, TK & (x > 0), INK, .8, flip=True); decal(text('480 GAL', 110), s, z, 9.6, -.70, .36, TK & (x < 0), INK, .8)
decal(text('NO STEP', 60), s, z, 11.5, -.66, .22, TK & (x > 0), INK, .6, flip=True); decal(text('NO STEP', 60), s, z, 11.5, -.66, .22, TK & (x < 0), INK, .6)
tri = Image.new('L', (200, 180)); d = ImageDraw.Draw(tri); d.polygon([(100, 8), (192, 172), (8, 172)], outline=255, width=16); d.line([(100, 60), (100, 150)], fill=255, width=14); [decal(tri, s, z, 4.75, .22, .11, F & (x * sg > 0), RED, .9) for sg in (1, -1)]
decal(RO, x, -s, -3.35, -11.4, .95, WT, INK, .42); decal(RO, -x, -s, -3.35, -11.4, .95, WB, INK, .5); decal(block('118', 22), x, -s, 3.3, -11.5, .95, WT, INK, .42); decal(block('VP', 22), -x, -s, 3.3, -11.5, .85, WB, INK, .5)
# soft strips that glow in formation, white well and red rim under the spoilers, louvres of the bleed air on the extensions, gun gas vents
for m, u, v, a, b, c, d in ((F, s, z, 3.55, -.09, .30, .026), (F & (ax > .5), s, z, 13.0, .20, .40, .03), (V & VO, s - (z - 1.6) * .6, z, 14.15, 1.72, .028, .32)): q = m & (np.abs(u - a) < c) & (np.abs(v - b) < d); lay(q * .92, STR); rect(u, v, a, b, c + .005, d + .005, m, .006, 1, 0, 0)
fro, rea = 8.72 - (ax - .8) * .3125, 9.52 - (ax - .8) * .625; B = F & (z > .1) & (ax > .82) & (ax < 1.42) & (s > fro + .02) & (s < rea - .02); lay(B * .95, RED); lay(B & (ax > .85) & (ax < 1.39) & (s > fro + .05) & (s < rea - .05), srgb(180, 182, 178)); lay(B & (np.abs(((ax - .82) / .15) % 1 - .5) < .10), srgb(96, 98, 98))
lou = top & (s > 9.98) & (s < 10.42) & (ax > .74) & (ax < 1.18); lay(lou * .55, srgb(70, 73, 75)); lay(lou & (np.abs(((s - 9.98) / .055) % 1 - .5) < .22), srgb(18, 19, 20)); rect(s, ax, 10.2, .96, .24, .24, top, .02, 1)
for c in (2.42, 2.52, 2.62): lay(top & (np.abs(s - c) < .018) & (np.abs(ax - .16) < .055), srgb(22, 23, 24))
grit = (top | (OT & (yy > .8))) & (ax > .66) & (s > 5.6) & (s < 9.95) & (ax < np.interp(s, [5, 5.95, 6.95, 8.26, 9.07], [.92, 1.30, 1.60, 1.86, 1.93]) - .16); lay(grit * .30 * ~B, srgb(82, 87, 90))                                                              # the walkway
# ---- wear
g1 = fbm(3, 3, 3, 4, 20) - .5; g2 = fbm(14, 14, 14, 3, 30) - .5; sk = fbm(9, .55, 9, 3, 40) - .5; skw = np.where(W | SB, noise(ax * 26, s * .8, z * 0, 50), 0) - .5 * (W | SB); big = fbm(.8, .8, .8, 2, 25) - .5
patch = np.zeros((N, N), np.float32); yk, xk = np.nonzero(ok)                            # touched-up paint: carriers' jets are full of it
for i in range(260):
    j = rng.integers(len(yk)); a, b = yk[j], xk[j]; r1, r2 = rng.uniform(4, 24) * k0, rng.uniform(3, 13) * k0; y0, y1, x0_, x1_ = max(0, int(a - r1 * 1.6)), min(N, int(a + r1 * 1.6) + 1), max(0, int(b - r2 * 3)), min(N, int(b + r2 * 3) + 1); Y, X = np.mgrid[y0:y1, x0_:x1_]; q = np.maximum(np.abs(Y - a) / r1, np.abs(X - b) / (r2 * 2)); patch[y0:y1, x0_:x1_] += np.clip((1.05 - q - g2[y0:y1, x0_:x1_] * .6) * 5, 0, 1) * rng.choice((-1, 1)) * rng.uniform(.03, .09)
f = 1 + tone + g1 * .13 + g2 * .06 + sk * .13 + skw * .07 + big * .14 + np.clip(patch, -.11, .11); col *= f[..., None]; col *= (1 - np.clip(nd.gaussian_filter(ln, 3. * k0) * .45, 0, .10))[..., None]
def drag(m, dist, axis): n = max(3, int(dist * N)); return nd.uniform_filter1d(m.astype(np.float32), n, axis=axis, origin=(-1 if axis == 1 else 1) * (n // 2 - 1))
sm = drag(ln * FI, .45 / 17.6, 1); col *= (1 - np.clip(sm * (.6 + sk * 1.4), 0, .22) * np.where(z < -.1, 1., .7))[..., None]; sm = drag(ln * (W | SB), .32 * .0456, 0); col *= (1 - np.clip(sm * .7 * (.6 + skw), 0, .24))[..., None]
g = np.exp(-(x / .16) ** 2) * S(1.85, 2.0, s) * np.exp(-np.maximum(s - 2.1, 0) / .5) * (top & (s < 3.3)); lay(np.clip(g * (.40 + g1 * 1.3 + sk), 0, .7), srgb(42, 42, 42))                                                                                     # gun smoke
heat = S(15.6, 16.8, s) * F; lay(np.clip(heat * (.45 + sk * 1.6 + g1 * .5), 0, .72), srgb(66, 64, 61)); lay(np.where(F & (s > 16.55), .6 + sk, 0), srgb(78, 75, 71)); lay(np.clip(np.where(SU & (ax < 1.6), S(15.6, 17.2, s) * S(1.6, 1., ax) * (.5 + skw), 0), 0, .45), srgb(62, 61, 58))
oil = S(.50, .76, fbm(8, .35, 8, 3, 60)); lay(np.where(FI & (z < -.40) & (s > 9.6), oil * .40 * S(9.6, 12, s), 0), srgb(66, 60, 52)); lay(np.where(W & (s > hi - .03) & (s < hi + .06), .22 + sk * .8, 0), srgb(66, 65, 63)); lay(np.where(W & (np.abs(s - lf) < .03), .18 + sk * .8, 0), srgb(68, 67, 64))
rub = np.where((W & (s - lead < .035 + g2 * .05)) | (SB & (s - sl < .03 + g2 * .04)) | (V & (s - FL < .03 + g2 * .05)) | (IK & (s < 8.44 + np.clip(-.06 - z, 0, 2) * 1.36 + np.clip(ax - .62, 0, 1) * .2 + .02 + g2 * .03)), 1., 0); lay(rub * np.clip(.5 + g2 * 2.5, 0, .8), srgb(172, 174, 172))
near = nd.gaussian_filter(ln, 1.4 * k0); chips = (noise(x * 75, s * 75, z * 75, 70) > .80) & (noise(x * 8, s * 8, z * 8, 71) > .58) & (near > .10) & (near < .5); lay(chips * .40, srgb(180, 181, 178)); lay(np.where(grit, np.clip(.12 + g1 * .5, 0, .3), 0), srgb(64, 66, 67)); lay(np.where(TK, np.clip(sk * 1.2, 0, .25), 0), srgb(88, 87, 84)); col *= (1 - ln * np.where(ln > .6, .24, .30))[..., None]
rough = .60 + g1 * .14 + g2 * .09 - sk * .10 - np.clip(patch, -.1, .1) * 1.2 + np.clip(g, 0, 1) * .15 + grit * .16 - rub * .12 - np.clip(oil * (z < -.4) * FI, 0, 1) * .14; rough = np.clip(rough + near * .18, .38, .88)
hs = nd.gaussian_filter(h, .5); dent = nd.gaussian_filter(noise(x * 3.2, s * 3.2, z * 3.2, 80) - .5, 3) * ok; H = hs * .20 + dent * 1.5 * k0 + nd.gaussian_filter(patch, .8) * .9; gx = np.zeros_like(H); gy = np.zeros_like(H); gx[:, 1:-1] = (H[:, 2:] - H[:, :-2]) * .5; gy[1:-1] = (H[2:] - H[:-2]) * .5
edgeok = nd.binary_erosion(ok, iterations=3); gx *= edgeok; gy *= edgeok; k = .95 * min(1, k0); nx, ny = -gx * k, gy * k; nl = np.sqrt(nx * nx + ny * ny + 1); nx /= nl; ny /= nl
c8 = (np.clip(col, 0, 1) * 255 + .5).astype(np.uint8); c8[~ok] = c8[ok].mean(0); os.makedirs(out, exist_ok=True); nrm = np.stack([(nx * .5 + .5) * 255, (ny * .5 + .5) * 255, rough * 255], -1).clip(0, 255).astype(np.uint8)
for n, a, q, q2 in (('c', c8, 86, 86), ('n', nrm, 88, 88)): im = Image.fromarray(a); im.save(f'{out}/f18_{n}.webp', quality=q, method=6); im.resize((N // 2, N // 2), Image.LANCZOS).save(f'{out}/f18_{n}_s.webp', quality=q2, method=6)      # _s: phones
hinge = (W & ((np.abs(s - lf) < .07) | (np.abs(s - hi) < .07) | (np.abs(ax - 4.12) < .05) | (np.abs(ax - 6.085) < .05))) | (V & (np.abs(s - FH) < .07) & (z > .5) & (z < 2.3)) | (V & ((np.abs(z - .62) < .05) | (np.abs(z - 2.18) < .05)))      # the faces inside the hinge gaps are baked on to these lines and would leave dark beads
ao = np.where(ok, np.where(hinge, np.maximum(ao, .86), ao), 1); Image.fromarray((nd.gaussian_filter(ao, .8)[::2, ::2] * 255).clip(0, 255).astype(np.uint8)).save(f'{out}/f18_ao.webp', quality=85); print('painted', N, {k: os.path.getsize(f'{out}/f18_{k}.webp') // 1024 for k in ('c', 'n', 'ao', 'c_s', 'n_s')}, 'KB')
