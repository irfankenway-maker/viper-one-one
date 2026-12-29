# Paints the F-14A's skin from the baked positions, as the fleet flew it in the early 1980s: glossy gull grey above, white below, black fins with a sunset. usage: paint_f14.py bakedir outdir size
# Two sheets come out: f14_c, the factory paint, and f14_g, one even grey with only the lines, dirt and small stencils, which the paint shop lays its schemes on.
# Noise, panel lines, lettering and scuffs are run from tools/paint_su37.py by their first words, so keep those.
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
src, out, N = sys.argv[1], sys.argv[2], int(sys.argv[3]); P = np.load(src + '/pos.npy', mmap_mode='r'); st = P.shape[0] // N; P = P[::st, ::st]; S0, ZO, H0 = 10.6, -.30, 1.255
ok = P[..., 3] > .5; x = P[..., 0].astype(np.float32); s = (S0 - P[..., 1]).astype(np.float32); z = (P[..., 2] - ZO - H0).astype(np.float32)      # same measures as in f14.py, heights as on the drawings
A = np.load(src + '/ao.npy').astype(np.float32); ao = np.clip(np.asarray(Image.fromarray(A[..., 0]).resize((N, N), Image.BICUBIC)), 0, 1)
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / N; vy = 1 - yy; rng = np.random.default_rng(14); k0 = N / 2048
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'paint_su37.py')).read()
def shared(a, b): i = SRC.index(a); exec(SRC[i:SRC.index(b, i)], globals())
# which piece of skin a texel belongs to: F fuselage, W wings (WT top, WB below), G gloves on top, GB their undersides, NC engine tunnels, V fins (VO outer face), SB tailplanes, FT_ feet of the fins, K lower fins, TK tanks, AB air brakes
F = vy > .6215; R1 = (vy > .4665) & ~F; R2 = (vy > .3125) & (vy <= .4665); WT = R1 & (xx < .6675); WB = R1 & ~WT | R2 & (xx < .335); W = WT | WB; G = R2 & (xx >= .335); RA = (vy > .1495) & (vy <= .3125); NC = RA & (xx < .447); V = RA & ~NC; VO = V & (xx < .7235); RC = vy <= .1495; SB = RC & (xx < .609); SU = SB & (xx < .305)
B_ = RC & ~SB; TK = B_ & (xx > .780) & (vy < .0770); AB = B_ & (xx > .780) & ~TK; GB = B_ & (xx <= .780) & (vy < .0755); FT_ = B_ & (xx <= .780) & (vy > .1175); K = B_ & (xx <= .780) & ~GB & ~FT_
a_ = -np.pi / 2 + 2 * np.pi * (vy - .004) / .070; s = np.where(TK, (xx - .785) / .0445 + 8.43, s).astype(np.float32); x = np.where(TK, np.cos(a_) * .33, x).astype(np.float32); z = np.where(TK, np.sin(a_) * .33 - 2.27, z).astype(np.float32); ax = np.abs(x)      # both tanks share one place: measured from the sheet itself
shared('def noise(', 'S = lambda'); S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); srgb = lambda *c: np.array(c, np.float32) / 255
GULL, WHITE, BLACK, STEEL, INK = srgb(138, 143, 145), srgb(224, 224, 219), srgb(27, 27, 30), srgb(98, 95, 92), srgb(38, 39, 42); GOLD, ORANGE, ROSE, PLUM = srgb(246, 184, 58), srgb(238, 112, 44), srgb(222, 58, 104), srgb(122, 40, 116); col = np.empty((N, N, 3), np.float32); col[:] = GULL; gry = np.full((N, N, 3), .5, np.float32)
shared('def lay(', '# splinters')
# ---- the big colours
lf = 10.83 + (ax - 3.34) * .318; hi = 12.80 + (ax - 4.2) * .134; spo = 12.33 + (ax - 4.2) * .138; lead = np.interp(ax, [2.33, 2.75, 3.34, 8.92, 9.25, 9.56], [10.6, 10.22, 10.40, 12.44, 12.65, 13.5]); trail = np.interp(ax, [2.33, 2.62, 3.34, 9, 9.56], [13.17, 13.46, 13.51, 13.90, 13.93])
FL = 14.90 + (z + .4) * 1.155; FT = 17.89 + (z + .58) * .336; FH = 17.02 + (z + .58) * .561; sl = 14.58 + (ax - 2.35) * 1.23; stt = np.interp(ax, [2.18, 2.39, 4.43, 4.99], [17.74, 18.22, 18.68, 18.06])
split = np.interp(s, [0, 1.5, 3, 6, 18], [-.99, -.99, -.985, -.96, -.96]); low = np.clip(.5 - (z - split) / .05, 0, 1); lay((F * (s < 16.35) | NC) * low, WHITE); lay(WB | GB | K | SB & ~SU | AB & (xx > .88) | TK, WHITE); lay(WT & (s > hi) & (ax > 4.2) & (ax < 8.85), WHITE); lay(SU & (s > sl + .24), WHITE); lay(WT & (s < lf) & (ax > 3.34) & (ax < 8.92) & (s < lead + .10), srgb(196, 198, 196))
lay(F & (s < 2.88) & (z > split), srgb(150, 152, 149)); lay(F & (s < .30), srgb(150, 148, 142))
# black in front of the windscreen and round the cockpit rim, coming to a point on the radome
glare = F & (z > -.33) & ((s > 1.1) & (s < 3.0) & (ax < .06 + (s - 1.1) * .165) | (s >= 3.0) & (s < 7.42) & (z > np.interp(s, [3.0, 3.5, 5, 7.0, 7.42], [-.16, -.10, -.04, .03, .10]))); lay(glare, BLACK)
SUN = lambda f: np.stack([np.interp(f, [0, .33, .66, 1], [c[i] for c in (GOLD, ORANGE, ROSE, PLUM)]) for i in range(3)], -1)              # 0 gold .. 1 plum
def glow(m, f): m = np.clip(m, 0, 1)[..., None].astype(np.float32); col[:] += (SUN(np.clip(f, 0, 1)) - col) * m
# the stripe: four bands from the nose along the line between grey and white, thin in front and as broad as a hand further back
wd = np.interp(s, [.7, 2.2, 7], [.0, .17, .25]); q = (z - split) / np.maximum(wd, 1e-3); glow((F & (s > .7) & (s < 9)) * np.where(np.abs(q * 4 - np.round(q * 4)) * wd / 4 < .0035, 0, 1) * (q > 0) * (q < 1), np.floor(np.clip(1 - q, 0, .999) * 4) / 3)
lay(V | FT_, BLACK); lay(K, BLACK); fx0 = V & (z > 1.62) & (z < 1.86); glow(fx0 & (np.abs(((z - 1.62) / .06) % 1 - .5) < .42), np.floor((1.86 - z) / .06) / 3); fk = K & (z < -2.12); glow(fk & (z > -2.24), np.floor((-2.12 - z) / .03) / 3)
ds, dz = s - 16.93, z - .30; r = np.hypot(ds, dz); cut = np.zeros_like(r, bool)
for i in range(5): cut |= np.abs(dz + .10 + i * .115) < .008 + i * .0075                                                             # the setting sun, sliced from below
glow(np.where(VO & ~cut, np.clip((.70 - r) / .006, 0, 1), 0), .5 - dz / 1.4)
steel = np.clip(NC * S(16.62, 16.66, s), 0, 1); lay(steel, STEEL); tb = TK & (s > 9.55) & (s < 9.79); glow(tb, np.floor((s - 9.55) / .06) / 3)
# ---- panel lines: h is the groove depth, ln the dark line
h = np.zeros((N, N), np.float32); ln = np.zeros((N, N), np.float32); PX = np.select([F, W, G, NC, V, SB, TK, GB], [1 / (.0557 * N), 1 / (.0435 * N), 1 / (.046 * N), 1 / (.0395 * N), 1 / (.045 * N), 1 / (.043 * N), 1 / (.038 * N), 1 / (.022 * N)], 1 / (.05 * N)).astype(np.float32)
shared('def line(', 'top = F &'); top = F & (z > -.52) & (s > 2.9); bot = F & (z < -1.30); side = F & ~top & ~bot
line(s - 2.88, F, .005, 1.1); line(s - .30, F, .004)
for q_ in (3.55, 4.3, 5.1, 5.95, 6.8, 7.55, 8.4): line(s - q_, F & ~(top & (ax < .44) & (s < 7.4))); riv(s - q_ - .022, x + z, F); riv(s - q_ + .022, x + z, F)
for q_ in (9.2, 10.1, 11.0, 11.9, 12.8, 13.7, 14.6, 15.5, 16.4): line(s - q_, F | G | GB); riv(s - q_ - .022, x + z, F | G); riv(s - q_ + .022, x + z, F | G)
for q_ in (7.1, 7.9, 8.7, 9.6, 10.5, 11.4, 12.3, 13.2, 14.1, 15.0, 15.9): line(s - q_, NC); riv(s - q_ - .025, x + z, NC); riv(s - q_ + .025, x + z, NC)
for zz, a, b in ((-.62, 2.88, 8.4), (-1.18, 2.88, 9.), (-.30, 3.3, 7.4)): line(z - zz, side & (s > a) & (s < b) | F & (zz > -.4) & (s > a) & (s < b)); riv(z - zz - .022, s, side & (s > a) & (s < b))
for zz in (-.92, -1.30, -1.62): line(z - zz, NC & (ax > 1.5) & (s < 16.6)); riv(z - zz - .025, s, NC & (ax > 1.5) & (s < 16.6))
for q_ in (.40, .82): line(ax - q_, top & (s > 8.4) & (s < 17)); riv(ax - q_ - .024, s, top & (s > 8.4) & (s < 17))
line(x, bot & (s > 2.9), k=.6); line(ax - .42, bot & (s > 3) & (s < 17), k=.8)
for q_ in (1.1, 1.62, 2.18, 2.72): line(ax - q_, G & (s > 7.2)); riv(ax - q_ - .024, s, G & (s > 7.2))
line(s - 8.05 - (ax - 2.3) * .4, G & (ax > 1.6), k=.8)
for a, b, c, d in ((3.9, -.45, .30, .11), (4.7, -.45, .32, .11), (5.5, -.45, .34, .11), (6.35, -.45, .34, .11), (3.2, -.80, .24, .12), (4.0, -.80, .3, .12), (5.55, -.80, .34, .12), (3.9, -1.08, .3, .07), (4.8, -1.08, .3, .07), (5.6, -1.08, .3, .07)): rect(s, z, a, b, c, d, F & (ax > .3))
for a, b, c, d in ((8.0, .24, .3, .12), (9.6, .62, .3, .14), (10.55, .62, .32, .14), (11.45, .62, .3, .14), (12.35, .62, .3, .14), (13.25, .62, .3, .14), (14.15, .62, .3, .14), (15.05, .62, .3, .14), (15.95, .62, .3, .14)): rect(s, ax, a, b, c, d, top, .04)
for a, b, c, d in ((9.6, 1.36, .30, .18), (10.6, 1.36, .30, .18), (11.5, 1.36, .30, .18), (9.65, 1.9, .3, .2), (10.55, 1.9, .3, .2), (8.75, 1.36, .26, .16), (9.7, 2.44, .28, .18)): rect(s, ax, a, b, c, d, G, .04)
for a, b, c, d in ((3.6, 0, .55, .20), (6.2, 0, .7, .22), (9.0, .21, .5, .12), (11.4, .21, .5, .12), (13.6, .21, .5, .12)): rect(s, ax if b else x, a, b, c, d, bot, .05, 1.)
for a in (8.3, 9.15, 10.05, 10.95, 11.85, 12.75, 13.65, 14.55, 15.45): rect(s, z, a, -1.11, .30, .11, NC & (ax > 1.5)); rect(s, z, a, -1.46, .30, .09, NC & (ax > 1.5))
for a in (12.2, 13.5, 14.8): rect(s, ax, a, 1.46, .5, .26, NC & (z < -1.7), .05, 1.)
lou = NC & (ax > 1.7) & (z > -1.22) & (z < -1.0) & (np.abs(s - 10.95) < .27); lay(lou * (np.abs(((s + z * .2) / .09) % 1 - .5) < .30), srgb(30, 30, 30), True)
gv = F & (x < -.2) & (z > -1.30) & (z < -1.02) & (s > 1.95) & (s < 4.3); rect(s, z, 3.1, -1.16, 1.12, .125, gv, .04, 1.)
# wings: spars along the span, ribs along the chord
bx = W & (ax > 3.36) & (ax < 8.9) & (s > lf + .02) & (s < np.where(ax < 4.2, trail - .02, np.where(WT, spo, hi) - .01)); line(s - lf, W & (ax > 3.34) & (ax < 8.92), .004, .9); line(s - hi, W & (ax > 4.2) & (ax < 8.85), .004, .9)
for q_ in (.22, .48, .74): d = s - (lf + (hi - lf) * q_); line(d, bx, k=.75); riv(d - .022, ax, bx); riv(d + .022, ax, bx)
rib = (3.9, 4.65, 5.4, 6.15, 6.9, 7.65, 8.4)
for q_ in rib: line(ax - q_, bx, k=.75); riv(ax - q_ - .022, s, bx); riv(ax - q_ + .022, s, bx, k=.12)
for q_ in (5.75, 7.3): line(ax - q_, W & ((s > hi) | (s < lf)), .004)
for a in (8.92, 4.2): line(ax - a, W & ((s > hi) | (s < lf) & (a > 5)), .004, 1.)
for a, d in ((3.62, .12), (4.35, .13), (5.05, .13), (5.8, .13), (6.5, .12), (7.25, .11), (8.0, .10)): rect(s - (lf + (hi - lf) * .36), ax, 0, a, .13, d, W, .05)
bi = np.searchsorted(np.array(rib), ax); sp = np.clip((s - lf) / np.maximum(hi - lf, .1) * 3, -1, 4).astype(int) + 1; tone += np.where(W, rng.normal(0, .014, (10, 7))[bi, sp], 0)
line(s - sl - .24, SB); riv(s - sl - .265, ax, SB); line(s - stt + .34, SB & (ax < 4.6), k=.8)
for q_ in (2.7, 3.25, 3.8, 4.35): line(ax - q_, SB, k=.75); riv(ax - q_ - .022, s, SB)
fx = V & (s < FH - .01) & (z > -.5) & (z < 1.63); line(s - FL - .20, V & (z > -.5)); riv(s - FL - .225, z, V & (z > -.5))
for q_ in (.36, .68): d = s - (FL + (FH - FL) * q_); line(d, fx, k=.75); riv(d - .022, z, fx)
for q_ in (-.15, .25, .65, 1.05, 1.40, 1.65): line(z - q_, V & (s > FL + .2) & (s < np.where((z > -.5) & (z < 1.64), FH, 99)), k=.85); riv(z - q_ - .022, s, fx & (s > FL + .2))
fr_ = np.array([0, .3, 2.88, 3.55, 4.3, 5.1, 5.95, 6.8, 7.55, 8.4, 9.2, 10.1, 11, 11.9, 12.8, 13.7, 14.6, 15.5, 16.4]); bay = np.searchsorted(fr_, s); tone += np.where(F | NC | G, rng.normal(0, .012, (len(fr_) + 1, 6))[bay, np.clip((z + 1.7) / .35, 0, 5).astype(int)], 0)
for q_ in (9.55, 10.45, 11.35, 12.1): line(s - q_, TK, .004); riv(s - q_ - .035, x + z, TK, .07, .006)
# ---- markings, all made up: jet VP 114 of nobody's navy, a ring with a diving bird, and a viper's head before the setting sun
FONT = '/usr/share/fonts/truetype/freefont/FreeSansBold.ttf'
shared('def text(', 'wearm ='); wearm = S(.22, .45, fbm(6, 6, 6, 3, 90)); shared('def ring(', 'RO, VI =')
RO, VI = ring(), viper(); RED, NAVY = srgb(182, 34, 34), srgb(28, 42, 84); NUM = text('114', 300, .80, 40); disc = Image.new('L', (600, 600)); ImageDraw.Draw(disc).ellipse((4, 4, 596, 596), fill=255); a0 = np.asarray(VI); fat = Image.fromarray(nd.maximum_filter(np.pad(a0, 26), footprint=(lambda q: q[0] ** 2 + q[1] ** 2 <= 20 ** 2)(np.mgrid[-20:21, -20:21])))
for sg in (1, -1):
    f = sg > 0; m = x * sg > 0; tl = m & VO                                                   # lettering on the left side reads towards the tail, on the right side towards the nose
    decal(NUM, s, z, 2.42, -.60, .60, F & m & (ax > .1), INK, .97, flip=f, both=False)
    decal(fat, s, z, 16.95, .23, 1.02 * 652 / 600, tl, BLACK, 1., flip=not f, both=False); decal(VI, s, z, 16.95, .23, 1.02, tl, GOLD, .98, flip=not f, both=False); decal(text('VP', 300, .95), s, z, 17.72, 1.32, .66, tl, WHITE, .97, flip=f, both=False)
    decal(text('RESCUE', 90), s, z, 4.75, -.215, .34, F & m, INK, .9, flip=f)
    decal(text('VIPER', 120), s, z, 4.05, -.225, .30, F & m, INK, .95, flip=f, both=False)
    for q_, zz, t in ((3.9, -.52, 'RADAR COOLING'), (4.7, -.52, 'AVIONICS'), (5.5, -.52, 'OXYGEN'), (6.35, -.52, 'HYD ACCESS'), (3.2, -.80, 'STATIC PORT'), (4.0, -1.08, 'GROUND POWER')): decal(text(t, 60), s, z, q_, zz, .20, F & m, RED, .8, flip=f)
    for q_ in (3.75, 7.7): decal(text('NO STEP', 60), x, -s, sg * q_, -(12.80 + (q_ - 4.2) * .134 + .22), .24, WT & m, RED, .85)
    decal(text('NO STEP', 60), x, -s, sg * 3.1, -17.6, .24, SU & m, RED, .8)
    if sg < 0: decal(disc, x, -s, -6.4, -12.15, 1.02, WT & m, WHITE, .97, both=False); decal(RO, x, -s, -6.4, -12.15, .96, WT & m, NAVY, .97, both=False); decal(text('VP 114', 200), x, -s, -7.75, -12.42, .74, WB & m, INK, .95, flip=True, both=False)
    else: decal(text('114', 300, .8), x, -s, 6.5, -12.15, .95, WT & m, INK, .95, both=False); decal(RO, -x, -s, -6.4, -12.15, .96, WB & m, NAVY, .97, both=False)
decal(disc, s, z, 9.6, -1.20, .60, NC & (ax > 1.5), WHITE, .97, both=False); decal(RO, s, z, 9.6, -1.20, .56, NC & (ax > 1.5), NAVY, .97, both=False)
lay(NC & (s > 6.4) & (np.abs(s - (8.62 - (z + 1.28) * 2.45)) < .035) & (z > -1.3) & (ax > 1.5), RED, True)                       # red line behind the lip of the intake
tri = Image.new('L', (200, 180)); d = ImageDraw.Draw(tri); d.polygon([(100, 8), (192, 172), (8, 172)], outline=255, width=16); d.line([(100, 60), (100, 150)], fill=255, width=14); [decal(tri, s, z, a, -.215, .12, F & (x * sg > 0), RED, .95) for sg in (1, -1) for a in (4.42, 6.1)]
for a, b, c, d in ((11.0, 1.36, 1.9, .30),): d_ = np.maximum(np.abs(s - a) - c, np.abs(ax - b) - d); lay(G & (np.abs(d_) < .012), INK * 1.2)                                                      # where the crew may walk
STR = srgb(172, 178, 138)
for m, u, v, a, b, c, d in ((F, s, z, 3.35, -.36, .24, .022), (V & VO, s - (z - 1.0) * .8, z, 16.95, 1.0, .03, .22)): lay((m & (np.abs(u - a) < c) & (np.abs(v - b) < d)) * .92, STR, True)
# ---- wear: a ship's jet, washed often and still streaked with oil
g1 = fbm(3, 3, 3, 4, 20) - .5; g2 = fbm(14, 14, 14, 3, 30) - .5; sk = fbm(9, .55, 9, 3, 40) - .5; FL_ = W | SB | G; skw = np.where(FL_, noise(ax * 26, s * .8, z * 0, 50), 0) - .5 * FL_; big = fbm(.8, .8, .8, 2, 25) - .5
shared('patch = np.zeros', 'fz = 1 +'); fz = 1 + tone + g1 * .09 + g2 * .04 + sk * .09 + skw * .06 + big * .09 + np.clip(patch, -.08, .08) * .7; wash(fz); wash(1 - np.clip(nd.gaussian_filter(ln, 3. * k0) * .45, 0, .10))
shared('def drag(', 'sm = drag'); sm = drag(ln, .45 * .045, 1); wash(1 - np.clip(sm * (.6 + sk * 1.4), 0, .20) * np.where(F & (z < -.9) | NC | WB, 1., .6))
gs = np.exp(-((z + 1.15) / .13) ** 2) * S(2.1, 2.3, s) * np.exp(-np.maximum(s - 2.4, 0) / 1.1) * (F & (x < -.2)); lay(np.clip(gs * (.45 + g1 * 1.3 + sk), 0, .7), srgb(42, 42, 42), True)                                                                     # gun smoke
heat = S(15.2, 17.2, s) * NC; lay(np.clip(heat * (.22 + sk * 1.6 + g1 * .8), 0, .6), srgb(64, 58, 54), True); lay(steel * np.clip(.12 + sk * 1.5, 0, .35), srgb(132, 118, 102), True); lay(steel * np.clip(g1 * 1.6, 0, .35), srgb(74, 80, 96), True); lay(np.where(NC & (s > 17.2), .7, 0), srgb(56, 53, 50), True)
oil = S(.52, .78, fbm(8, .35, 8, 3, 60)); lay(np.where(NC & (z < -1.35) | F & (z < -1.2) & (s > 6), oil * .38 * S(7, 11, s), 0), srgb(84, 66, 42), True)
# the moving wing rubs its root clean and dirty in turns where it slides under the glove: arcs round the bolt
rr = np.hypot(ax - 2.615, s - 10.86); arcs = W & (ax < 3.75) | WT & (rr < 2.6) & (s > 11.4); lay(np.where(arcs, np.clip(.10 + (noise(rr * 11, rr * 2, z * 0, 77) - .5) * .4 + sk * .3, 0, .28) * S(2.75, 1.2, rr), 0), srgb(92, 88, 82), True); lay(np.where(W & (np.abs(s - lf) < .03) & (ax > 3.34), .16 + sk * .8, 0), srgb(72, 70, 66), True)
rub = np.where((W & (s - lead < .035 + g2 * .05)) | (SB & (s - sl < .03 + g2 * .04)) | (V & (s - FL < .03 + g2 * .05)), 1., 0); lay(rub * np.clip(.40 + g2 * 2.5, 0, .7), srgb(168, 169, 166), True)
near = nd.gaussian_filter(ln, 1.4 * k0); chips = (noise(x * 75, s * 75, z * 75, 70) > .80) & (noise(x * 8, s * 8, z * 8, 71) > .62) & (near > .10) & (near < .5); lay(chips * .28, srgb(150, 151, 148), True); wash(1 - ln * np.where(ln > .6, .34, .32))
rough = .44 + g1 * .12 + g2 * .08 - sk * .10 - np.clip(patch, -.1, .1) * 1.2 + np.clip(gs, 0, 1) * .2 - rub * .08 - steel * (.04 + sk * .3) + glare * .30; rough = np.clip(rough + near * .18, .28, .88)
shared('hs = nd.gaussian', 'for n, a, q, q2')
for n, a, q in (('c', c8, 87), ('g', g8, 80), ('n', nrm, 88)): im = Image.fromarray(a); im.save(f'{out}/f14_{n}.webp', quality=q, method=6); im.resize((N // 2, N // 2), Image.LANCZOS).save(f'{out}/f14_{n}_s.webp', quality=q, method=6)      # _s: phones
hinge = W & ((np.abs(s - lf) < .07) & (ax > 3.2) | (np.abs(s - hi) < .08) & (ax > 4.1) | (np.abs(s - spo) < .05) & WT | (np.abs(ax - 8.92) < .06) | (np.abs(ax - 4.2) < .05) | (np.abs(ax - 3.34) < .05)) | V & ((np.abs(s - FH) < .07) | (np.abs(z + .52) < .05) | (np.abs(z - 1.65) < .05))      # the faces inside the hinge gaps are baked on to these lines and would leave dark beads
ao = np.where(ok, np.where(hinge, np.maximum(ao, .86), ao), 1); ao = np.where(W & (ax < 3.8), np.maximum(ao, .8), ao)              # nothing dark on the wing root: it comes out into the light
Image.fromarray((nd.gaussian_filter(ao, .8)[::2, ::2] * 255).clip(0, 255).astype(np.uint8)).save(f'{out}/f14_ao.webp', quality=85); print('painted', N, {k: os.path.getsize(f'{out}/f14_{k}.webp') // 1024 for k in ('c', 'g', 'n', 'ao', 'c_s', 'g_s', 'n_s')}, 'KB')
