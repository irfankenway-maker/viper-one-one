# Paints the enemy's gunship: broken-up brown and dark green over a pale belly, a red band and the number 41. Our own markings, nobody's real ones.
# blender -b --factory-startup -P tools/paint_gunship.py -- bakedir outdir size gunship
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from heli_paint import *
WING = (ax > .93) & (s > 5.0) & (s < 7.0) & (z > 1.64) & (z < 2.32) & (ax < 3.04); PLATE = (ax >= 3.04) & (s < 8); TAILP = (s > 13.8) & (ax > .20) & (s < 15.3) & (z > 2.30) & (z < 2.56); FIN = (s > 13.6) & (z > 2.66) & (ax < .30) | (s > 15.6); ENG = (z > 2.74) & (s > 3.8) & (s < 9.9) & ~WING; GEAR = (ax > .70) & (z < 1.52) & (s > 6.1) & (s < 8.6); BOOM = (s > 9.3) & ~(TAILP | FIN | ENG); HULL = ~(WING | PLATE | TAILP | FIN | ENG | BOOM)
side = np.abs(nx_) > .55; top = nz_ > .55; low = nz_ < -.55; front = np.abs(ny_) > .7
GREEN, BROWN, BELLY, DUST, SOOT, RED = srgb(58, 66, 56), srgb(116, 104, 80), srgb(112, 124, 130), srgb(140, 126, 98), srgb(28, 27, 25), srgb(134, 34, 26); col[:] = BROWN
w = noise(x * .8 + 7, s * .55, z * .8, 11) * .75 + noise(x * 2.6, s * 1.9, z * 2.6, 12) * .25; lay(S(.485, .515, w), GREEN); lay(S(-.35, -.62, nz_ + (noise(x * 3, s * 1.4, z * 3, 13) - .5) * .3) * np.where(FIN | PLATE, 0, 1), BELLY)
lay(np.clip(-g1 * .9, 0, .25), srgb(150, 144, 120)); lay(np.clip(g1 * .9, 0, .3), srgb(44, 46, 40)); band = BOOM & (s > 12.55) & (s < 13.05); lay(band * .92, RED); lay((FIN & (z > 4.42) & (s < 15.98)) * .92, RED)
ar = np.where(top | low, x, z)
for q in (.62, 1.05, 1.55, 2.5, 3.0, 3.85, 4.4, 5.05, 6.0, 6.9, 7.7, 8.5): seam(s - q, ar, HULL & ~front)
for q in np.arange(9.4, 15.4, .74): seam(s - q, ar, BOOM)
for zz, a, b in ((1.24, 1.0, 9.0), (1.86, .8, 9.2), (2.32, 9.3, 13.6)): seam(z - zz, s, (HULL | BOOM) & side & (s > a) & (s < b))
seam(ax - .30, s, (HULL | BOOM) & (top | low) & (s > .8) & (s < 11))
for q in (4.55, 5.3, 6.1, 6.9, 7.8, 8.7): seam(s - q, ar, ENG)
seam(z - 3.04, s, ENG & side); line(x, ENG & top, k=.7)
for q in (1.30, 1.90, 2.50, 2.92): seam(ax - q, s, WING)
lead = 5.10 + (ax - .62) * .21; line(s - (lead + 1.32 - (ax - .62) * .19), WING, .008); riv(s - lead - .3, ax, WING); riv(s - lead - .75, ax, WING)
for q in (.7, 1.25): riv(ax - q, s, TAILP)
line(s - 14.75, TAILP, .006)
for q in (2.95, 3.35, 3.75, 4.15, 4.42): seam(z - q, s, FIN & side)
fl = np.where(z < 3.6, 13.70 + (z - 2.5) * 1.227, 15.05 + (z - 3.6) * .660); riv(s - fl - .18, z, FIN & side)
for cu, cv, a, b, m in ((.98, 1.52, .20, .13, HULL & side), (1.95, 1.52, .30, .20, HULL & side), (2.75, 1.02, .30, .11, HULL & side), (3.42, 1.55, .34, .22, HULL & side), (4.35, 1.52, .26, .18, HULL & side), (4.72, 2.12, .22, .14, HULL & side), (5.5, 1.38, .36, .28, HULL & side), (7.25, 2.12, .3, .16, HULL & side), (8.1, 1.95, .24, .16, HULL & side), (8.9, 2.05, .2, .14, HULL & side), (7.3, 1.26, .34, .10, GEAR & side), (10.2, 2.12, .2, .11, BOOM & side), (11.7, 2.30, .18, .08, BOOM & side), (4.95, 2.86, .24, .09, ENG & side), (5.7, 2.86, .28, .09, ENG & side), (5.7, 3.20, .28, .08, ENG & side), (6.5, 3.18, .24, .09, ENG & side), (8.2, 2.88, .2, .08, ENG & side)): rect(s, z, cu, cv, a, b, m)
for cu, cv, a, b, m in ((5.9, 1.6, .16, .2, WING), (6.05, 2.2, .14, .2, WING), (4.95, .28, .3, .16, ENG & top), (6.6, .26, .34, .14, ENG & top), (4.6, 0, .4, .2, HULL & low), (6.0, 0, .42, .2, HULL & low), (7.9, 0, .34, .18, HULL & low)): rect(s, ax, cu, cv, a, b, m)
for cu, cv, a, b, m in ((6.45, 2.90, .22, .06, ENG & side), (8.75, 2.88, .15, .05, ENG & side), (9.75, 2.36, .20, .08, BOOM & side)):
    i = m & (np.abs(s - cu) < a) & (np.abs(z - cv) < b); lay(i * np.where((z / .032) % 1 < .5, .9, .1), srgb(14, 14, 13)); np.minimum(h, np.where(i, -((z / .032) % 1), 0), out=h); rect(s, z, cu, cv, a + .02, b + .02, m, .01)
walk = WING & top & (ax < 1.7) & (s > lead + .3) & (s < lead + 1.25); lay(walk * .7, srgb(40, 42, 38))
for sd in (1, -1):
    m = SD == sd; c = -sd; put('41', rd, z, c * 3.02, 1.92, .46, HULL & side & m, RED); put('41', rd, z, c * 15.18, 3.12, .26, FIN & side & m, RED); put('DANGER', rd, z, c * 13.45, 2.36, .06, BOOM & side & m, RED); put('NO STEP', x * 1, -s, sd * 2.2, -6.5, .05, WING & top & m); put('HOT', rd, z, c * 6.9, 2.90, .05, ENG & side & m, RED)
# ---- wear: soot behind the outlets, oil, dust from the wash, chips along the edges
flow = noise(x * 6, s * .7, z * 11, 41) * .6 + noise(x * 14, s * 1.2, z * 26, 42) * .4; sk = np.where(ENG | BOOM | FIN, S(7.4, 8.0, s) * S(12.8, 8.6, s) * S(2.0, 2.7, z) * np.clip(flow * 1.7 - .3, 0, 1), 0); lay(sk * .75, SOOT); lay(np.where(ENG & side, S(1., .3, np.hypot(s - 7.55, (z - 3.05) * 1.6)) * (.3 + g2), 0), SOOT)
drip = np.clip(noise(x * 9, s * 13, z * .9, 45) * 1.9 - 1.05, 0, 1) * np.where(side, 1, .3); lay(np.where(HULL | ENG, drip * S(3.4, 1.3, z) * .42, 0), srgb(33, 32, 27)); dst = np.clip(S(1.75, .85, z) * (.28 + g1 * .9 + g2 * .7), 0, .5) * np.where(HULL | GEAR, 1, 0); lay(dst, DUST); lay(np.where(top, np.clip(.08 + g2 * .8, 0, .2), 0), DUST); lay(S(1.1, .3, s) * np.clip(.18 + g2 * 1.4, 0, .45), DUST); lay(np.where(walk, np.clip(.25 + g2 * 1.8, 0, .6), 0), srgb(98, 93, 76))
near = blur(ln, 1.5 * k0); chip = (noise(x * 62, s * 62, z * 62, 70) > .74) & (noise(x * 7, s * 7, z * 7, 71) > .54) & (near > .09); lay(chip * .5, srgb(134, 134, 124)); lay(np.where((WING & (s < lead + .03 + g2 * .08)) | (FIN & (s < fl + .03 + g2 * .07)), .5, 0), srgb(126, 124, 110))
col *= 1 + (tone + g3 * .10 + g2 * .10)[..., None]; lay(near * .5, srgb(36, 36, 30)); col *= (1 - ln * .52)[..., None]; col *= (.62 + .38 * ao)[..., None] ** .6
rough = np.clip(.76 + g1 * .12 + g2 * .16 + dst * .25 - sk * .06 + walk * .16 - chip * .22 - drip * .16, .42, .95)
finish(rough)
