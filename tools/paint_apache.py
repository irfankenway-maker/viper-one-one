# Paints the AH-64's skin from the baked positions: olive green that has seen sun, dust and soot, with made-up low-visibility markings. Needs nothing but Blender itself.
# blender -b --factory-startup -P tools/paint_apache.py -- bakedir outdir size apache
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from heli_paint import *; import heli_paint as hp
# ---- which piece of the body a texel belongs to
BOOM = (s > 7.2) & (ax < .75) & (z < 2.46); FIN = (s > 12.5) & (ax < .30) & (z > 2.36); TAILP = (s > 13.5) & (ax > .16) & (z < 2.1) & (z > 1.8); ENG = (ax > .62) & (z > 2.10) & (s > 4.4) & (s < 7.7); WING = (ax > .66) & (s > 4.4) & (s < 6.1) & (z < 1.95) & (z > 1.6) & ~((ax < 1.1) & (s < 4.46)); BAY = (ax > .42) & (s < 4.46) & (z < 1.76); SPINE = (ax < .66) & (z > 2.36) & (s > 4.0) & (s < 9) & ~ENG; HULL = ~(FIN | TAILP | ENG | WING | BAY | SPINE)
side = np.abs(nx_) > .55; top = nz_ > .55; low = nz_ < -.55; front = np.abs(ny_) > .7
OLIVE, SUN, DEEP, DUST, SOOT, INK, PALE = srgb(76, 76, 66), srgb(99, 97, 85), srgb(54, 55, 48), srgb(140, 126, 98), srgb(28, 27, 25), srgb(24, 25, 22), srgb(150, 148, 130); col[:] = OLIVE
lay(S(.1, .95, nz_) * (.42 + g1 * .8), SUN); lay(S(-.1, -.9, nz_) * .35, DEEP); lay(np.clip(g1 * 1.1, 0, .35), DEEP); lay(np.clip(-g1 * .9, 0, .3), SUN)
ar = np.where(top | low, x, z)
for q in (1.5, 2.25, 3.0, 3.75, 4.6, 5.5, 6.3, 7.1): seam(s - q, ar, HULL & ~front)
for q in np.arange(7.9, 13.9, .78): seam(s - q, ar, BOOM & (s > 7.4))
for zz, a, b in ((1.72, 4.3, 13.8), (2.12, 4.3, 9.5)): seam(z - zz, s, HULL & side & (s > a) & (s < b))
seam(ax - .24, s, HULL & (top | low) & (s > 1.2) & (s < 9)); 
for q in (4.75, 5.35, 6.1, 6.9): seam(s - q, ar, SPINE)
seam(z - 2.72, s, SPINE & side & (s < 6.6)); line(x, SPINE & top & (s < 8.6), k=.7)
for q in (4.82, 5.45, 6.35, 7.1): seam(s - q, np.where(np.abs(nz_) > .7, x, z), ENG)
seam(z - 2.56, s, ENG & side & (s < 7.4)); 
for q in (1.45, 2.25, 3.1, 3.72): seam(s - q, ar, BAY & ~front)
seam(z - 1.56, s, BAY & side); seam(ax - .74, s, BAY & (top | low))
for q in (1.02, 1.80, 2.42): seam(ax - q, s, WING)
hinge = 5.72 - (ax - .55) * .06; line(s - hinge, WING, .008); riv(s - 4.86, ax, WING); riv(s - 5.35, ax, WING)
for q in (.62, 1.15): riv(ax - q, s, TAILP)
line(s - 14.36, TAILP, .006); lead = 12.60 + np.where(z < 2.95, (z - 2.1) * .847, .72 + (z - 2.95) * .373)
for q in (2.62, 2.98, 3.45, 3.95, 4.4): seam(z - q, s, FIN & side)
line(s - (13.95 + (z - 2.1) * .37), FIN & side & (z > 2.5), .007); riv(s - lead - .16, z, FIN & side)
for (cu, cv, a, b, m) in ((2.62, 1.36, .28, .13, BAY & side), (1.85, 1.33, .30, .16, BAY & side), (3.42, 1.33, .22, .16, BAY & side), (1.85, 1.62, .22, .035, BAY & side), (5.9, 2.42, .32, .10, ENG & side), (5.9, 2.72, .32, .10, ENG & side), (6.75, 2.45, .2, .14, ENG & side), (5.12, 2.60, .1, .2, ENG & side), (4.95, 1.42, .22, .2, HULL & side), (5.85, 1.5, .24, .14, HULL & side), (6.7, 1.88, .3, .13, HULL & side), (6.75, 1.42, .2, .15, HULL & side), (8.35, 1.9, .24, .12, BOOM & side), (9.9, 1.95, .2, .09, BOOM & side & (x > 0)), (11.5, 1.98, .22, .08, BOOM & side), (12.95, 2.0, .16, .1, BOOM & side), (5.1, 2.9, .22, .1, SPINE & side), (5.75, 2.55, .25, .1, SPINE & side), (6.6, 2.45, .3, .06, SPINE & side), (13.65, 3.2, .22, .12, FIN & side), (13.75, 3.7, .18, .14, FIN & side), (13.5, 2.75, .3, .08, FIN & side)): rect(s, z, cu, cv, a, b, m)
for (cu, cv, a, b, m) in ((5.25, 1.4, .14, .18, WING), (5.25, 2.1, .14, .14, WING), (6.0, 1.05, .3, .18, ENG & top), (7.6, 0, .35, .16, HULL & low), (5.6, 0, .4, .18, HULL & low), (3.6, 0, .4, .2, HULL & low), (2.6, .70, .3, .2, BAY & (top | low)), (3.4, .70, .25, .2, BAY & (top | low))): rect(s, ax, cu, cv, a, b, m)
# ventilation grilles
for cu, cv, a, b, m in ((6.62, 2.72, .20, .08, ENG & side), (5.55, 2.85, .16, .10, SPINE & side), (7.45, 1.72, .22, .09, BOOM & side)):
    i = m & (np.abs(s - cu) < a) & (np.abs(z - cv) < b); lay(i * np.where((z / .032) % 1 < .5, .9, .1), srgb(14, 14, 13)); np.minimum(h, np.where(i, -((z / .032) % 1), 0), out=h); rect(s, z, cu, cv, a + .02, b + .02, m, .01)
walk = WING & top & (ax < 1.55) & (s > 4.62) & (s < 5.62); lay(walk * .75, srgb(38, 40, 35))
for sd in (1, -1):
    m = SD == sd; c = -sd
    put('VP', rd, z, c * 13.90, 4.10, .30, FIN & side & m); put('011', rd, z, c * 13.80, 3.70, .15, FIN & side & m); put('VIPER ONE-ONE', rd, z, c * 9.55, 1.93, .15, BOOM & side & m); put('RESCUE', rd, z, c * 2.35, 1.68, .035, BAY & side & m, PALE); put('NO STEP', rd, z, c * 3.42, 1.36, .035, BAY & side & m); put('11', rd, z, c * 1.28, 1.40, .20, BAY & side & m)
    put('DANGER', rd, z, c * 12.45, 2.06, .06, BOOM & side & m, srgb(120, 40, 28)); put('TAIL ROTOR', rd, z, c * 12.45, 1.97, .04, BOOM & side & m, srgb(120, 40, 28)); put('NO STEP', x * 1, -s, sd * 2.1, -5.95, .05, WING & top & m); put('HOT', rd, z, c * 7.2, 2.62, .05, ENG & side & m, srgb(120, 40, 28)); put('FUEL JP-8', rd, z, c * 6.7, 1.70, .035, HULL & side & m, PALE)
dash = side & (np.abs(z - 2.24) < .02) & BOOM & (s > 12.0) & (s < 12.9) & ((s / .12) % 1 < .6); lay(dash * .7, srgb(120, 40, 28))
# ---- wear: soot, oil, dust from the rotor wash, scuffs along the edges
flow = noise(x * 6, s * .7, z * 11, 41) * .6 + noise(x * 14, s * 1.2, z * 26, 42) * .4; sk = np.where(BOOM | FIN, S(7.4, 8.2, s) * S(12.5, 8.4, s) * S(1.60, 2.10, z) * np.clip(flow * 1.7 - .35, 0, 1), 0); lay(sk * .72, SOOT); lay(np.where(ENG, S(6.7, 7.5, s) * (.35 + g2), 0), SOOT)
drip = np.clip(noise(x * 9, s * 13, z * .9, 45) * 1.9 - 1.05, 0, 1) * np.where(side, 1, .3); lay(np.where(HULL | SPINE | ENG, drip * S(2.9, 1.3, z) * .42, 0), srgb(33, 32, 27)); lay(np.where(BAY, drip * .28, 0), srgb(36, 35, 29))
dst = np.clip(S(1.75, .95, z) * (.30 + g1 * .9 + g2 * .7), 0, .55) * np.where(FIN | TAILP | WING, 0, 1); lay(dst, DUST); lay(np.where(top, np.clip(.10 + g2 * .8, 0, .22), 0), DUST); nose = S(1.35, .8, s) * np.clip(.18 + g2 * 1.4, 0, .5); lay(nose, DUST)
lay(np.where(walk, np.clip(.25 + g2 * 1.8, 0, .6), 0), srgb(92, 88, 72)); foot = BAY & top; lay(np.where(foot, np.clip(.20 + g2 * 2.2, 0, .55), 0), srgb(104, 98, 78))
near = blur(ln, 1.5 * k0); chip = (noise(x * 62, s * 62, z * 62, 70) > .74) & (noise(x * 7, s * 7, z * 7, 71) > .54) & (near > .09); lay(chip * .5, srgb(128, 128, 116)); lay(np.where((WING & (s - (4.48 + (ax - .55) * .068) < .03 + g2 * .08)) | (FIN & (s - lead < .03 + g2 * .07)), .55, 0), srgb(120, 118, 104))
col *= 1 + (tone + g3 * .10 + g2 * .10)[..., None]; lay(near * .55, srgb(36, 36, 29)); col *= (1 - ln * .52)[..., None]; col *= (.62 + .38 * ao)[..., None] ** .6
rough = np.clip(.74 + g1 * .12 + g2 * .16 + dst * .25 - sk * .06 + walk * .16 - chip * .22 - drip * .16, .42, .95)
finish(rough)
