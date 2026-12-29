# Paints the AH-1Z's skin from the baked positions: three quiet greys that run into each other, darker on top, worn by salt, soot and hands, with made-up markings. Needs nothing but Blender itself.
# blender -b --factory-startup -P tools/paint_ah1z.py -- bakedir outdir size ah1z
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from heli_paint import *; import heli_paint as hp
side = np.abs(nx_) > .55; top = nz_ > .55; low = nz_ < -.55; front = np.abs(ny_) > .7
# ---- which piece of the body a texel belongs to
FIN = (s > 12.0) & (ax < .16) & (z > 2.47); KEEL = (s > 12.4) & (ax < .12) & (z < 2.02); PLATE = (ax > 1.17) & (s > 9.9) & (s < 11.0); STAB = (ax > .235) & (ax < 1.20) & (s > 9.9) & (s < 10.9) & (z > 1.98) & (z < 2.18); WING = (ax > .565) & (s > 4.15) & (s < 5.6) & (z > 1.62) & (z < 1.95)
ENG = (ax > .30) & (s > 4.55) & (s < 6.95) & (z > 2.04) & ~WING; PYL = (s > 3.78) & (s < 8.7) & (z > 2.33) & ~ENG; CHEEK = (ax > .515) & (s > 1.5) & (s < 4.0) & (z > .88) & (z < 1.58) & ~WING; BOOM = (s > 7.6) & ~(FIN | KEEL | PLATE | STAB | PYL); HULL = ~(FIN | KEEL | PLATE | STAB | WING | ENG | PYL | CHEEK | BOOM)
# ---- the greys: light below, middle on the flanks, dark on the back; the edges between them wander
LIGHT, MID, DARK = srgb(146, 151, 151), srgb(116, 122, 124), srgb(84, 91, 95); PALE_, DUST, SOOT, INK, RED_ = srgb(160, 164, 161), srgb(150, 146, 134), srgb(26, 26, 26), srgb(52, 57, 60), srgb(140, 40, 34)
wob = (noise(s * .9, x * .9, z * .9, 131) - .5) * .50 + (noise(s * 3.2, x * 3.2, z * 3.2, 132) - .5) * .12; col[:] = MID; line_ = np.where(s > 6.4, 1.30 + (s - 6.4) * .13, 1.22); lay(np.where(WING | STAB, S(-.1, -.4, nz_), np.where(FIN | PLATE | ENG | PYL, 0, S(.07, -.07, z - line_ - wob * .45))), LIGHT)
back = np.where(s > 7.6, 2.24 + (s - 7.6) * .012, np.where(s < 3.8, 1.50 + (s - .4) * .14, 2.48)); lay(np.where(WING | STAB, S(.1, .5, nz_), np.where(FIN, S(.06, -.06, s - 12.55 - (z - 2.4) * .92 - wob * .3), np.where(PLATE, 0, S(-.07, .07, z - back - wob * .40)))), DARK)
lay(S(.1, .95, nz_) * np.clip(.12 + g1 * .6, 0, .32), PALE_); lay(np.clip(g1 * .9, 0, .24), srgb(92, 98, 100)); lay(np.clip(-g1 * .8, 0, .22), PALE_)
patch = (noise(np.floor(s * 2.1) * 3.7, np.floor(z * 3.1) * 5.1, SD * 9.3, 139) - .5); lay(np.where((patch > .20) & (HULL | BOOM | ENG) & side, .26, 0), srgb(134, 140, 141)); lay(np.where((patch < -.24) & (HULL | BOOM | ENG) & side, .24, 0), srgb(98, 105, 108))       # panels painted over in the field
# ---- seams, rivets, hatches
ar = np.where(top | low, x, z)
for q in (.80, 1.06, 1.62, 2.45, 3.25, 3.98, 4.55, 5.70, 6.40, 7.05): seam(s - q, ar, HULL & ~front)
for q in np.arange(7.9, 13.0, .62): seam(s - q, ar, BOOM)
seam(z - 1.62, s, HULL & side & (s < 4.1)); seam(z - 2.02, s, HULL & side & (s > 4.0)); seam(z - 1.05, s, HULL & side & (s > .7)); seam(ax - .22, s, HULL & low & (s > 1.8)); seam(z - 2.24, s, BOOM & side & (s < 12.4)); line(x, (BOOM | HULL) & low, k=.6)
for q in (4.86, 5.30, 5.85, 6.36): seam(s - q, ar, ENG)
seam(z - 2.48, s, ENG & side); seam(ax - .56, s, ENG & (top | low))
for q in (4.10, 4.75, 5.45, 6.2, 7.0, 7.7): seam(s - q, ar, PYL)
seam(z - 2.72, s, PYL & side & (s < 6.8)); line(x, PYL & top, k=.8); seam(z - 1.24, s, CHEEK); seam(s - 2.55, z, CHEEK)
for q in (.92, 1.40, 1.96): seam(ax - q, s, WING)
line(s - 5.08, WING, .008); riv(s - 4.44, ax, WING); riv(s - 4.86, ax, WING); line(s - 10.50, STAB, .006)
for q in (.55, .9): riv(ax - q, s, STAB)
lead = 12.30 + (z - 2.75) * .872
for q in (2.78, 3.12, 3.46): seam(z - q, s, FIN & side)
line(s - lead - .80 + (z - 2.75) * .30, FIN & side & (z > 2.8), .006); riv(s - lead - .12, z, FIN & side); riv(s - 10.35, z, PLATE)
for (cu, cv, a, b, m_) in ((.72, 1.42, .10, .08, HULL & side), (1.32, 1.36, .14, .11, HULL & side), (4.24, 1.36, .16, .15, HULL & side), (5.0, 1.30, .28, .20, HULL & side), (5.75, 1.72, .18, .16, HULL & side), (6.05, 1.16, .20, .12, HULL & side), (6.85, 1.78, .20, .17, HULL & side), (6.82, 1.38, .13, .09, HULL & side), (8.2, 1.95, .16, .13, BOOM & side), (9.05, 2.05, .13, .10, BOOM & side), (11.2, 2.14, .15, .08, BOOM & side), (2.05, 1.40, .30, .10, CHEEK), (3.12, 1.40, .30, .10, CHEEK), (5.10, 2.64, .15, .08, ENG & side), (5.58, 2.30, .18, .09, ENG & side), (6.10, 2.62, .15, .09, ENG & side), (4.42, 2.62, .16, .16, PYL & side), (12.75, 2.92, .14, .09, FIN & side)): rect(s, z, cu, cv, a, b, m_)
for (cu, cv, a, b, m_) in ((3.0, 0, .40, .16, HULL & low), (5.2, 0, .50, .18, HULL & low), (4.76, 1.16, .12, .10, WING), (4.76, 1.72, .12, .09, WING), (5.0, 0, .24, .14, PYL & top), (.74, 0, .12, .14, HULL & top)): rect(s, ax, cu, cv, a, b, m_)
for cu, cv, a, b, m_ in ((5.75, 2.78, .20, .055, PYL & side), (7.35, 2.10, .20, .09, HULL & side), (6.55, 2.44, .09, .12, ENG & side)):   # grilles
    i = m_ & (np.abs(s - cu) < a) & (np.abs(z - cv) < b); lay(i * np.where((z / .030) % 1 < .5, .9, .1), srgb(18, 18, 18)); np.minimum(hp.h, np.where(i, -((z / .030) % 1), 0), out=hp.h); rect(s, z, cu, cv, a + .02, b + .02, m_, .01)
walk = WING & top & (ax < 1.05) | HULL & top & (s < 1.02); lay(walk * .6, srgb(58, 62, 64))
for sd in (1, -1):
    m_ = SD == sd; c = -sd
    put('VIPER ONE-ONE', rd, z, c * 9.05, 2.115, .15, BOOM & side & m_, INK, .9); put('01', rd, z, c * .98, 1.36, .20, HULL & side & m_, INK, .9); put('VP', rd, z, c * 12.86, 2.98, .30, FIN & side & m_, INK, .92); put('11', rd, z, c * 13.18, 3.52, .15, FIN & side & m_, INK, .9); put('RESCUE', rd, z, c * 1.86, 1.70, .040, HULL & side & m_, RED_); put('NO STEP', x * 1, -s, sd * 1.55, -5.26, .045, WING & top & m_, INK)
    b = BOOM & side & m_ & (np.abs(z - (2.27 + (s - 12) * .03)) < .055) & (s > 11.55) & (s < 12.45); put('DANGER', rd, z, c * 11.95, 2.26, .085, b, RED_, .95); put('>>>' if sd < 0 else '<<<', rd, z, c * 12.32, 2.27, .075, b, RED_, .95)
# ---- wear: soot behind the exhausts, oil under the engines, pale salt and dust, scuffs along the edges
flow = noise(x * 6, s * .7, z * 11, 41) * .6 + noise(x * 14, s * 1.2, z * 26, 42) * .4; up_ = np.where(HULL | ENG | BOOM | PYL, S(6.5, 7.0, s) * S(11.5, 7.6, s) * S(1.85, 2.2, z) * np.clip(flow * 1.7 - .35, 0, 1), 0); lay(up_ * .62, SOOT)
drip = np.clip(noise(x * 9, s * 13, z * .9, 45) * 1.9 - 1.05, 0, 1) * np.where(side, 1, .3); lay(np.where(HULL | ENG, drip * S(2.9, 1.2, z) * .40, 0), srgb(48, 49, 47)); lay(np.where(HULL & (s > 4.6) & (s < 7.2), np.clip(drip * 1.5, 0, 1) * S(1.4, .8, z) * .4, 0), srgb(38, 36, 32))
dst = np.clip(S(1.30, .75, z) * (.12 + g1 * .7 + g2 * .6), 0, .36) * np.where(FIN | STAB | WING | BOOM | PLATE, 0, 1); lay(dst, DUST); lay(np.where(walk, np.clip(.2 + g2 * 1.8, 0, .5), 0), srgb(120, 122, 118))
near = blur(ln, 1.5 * k0); chip = (noise(x * 62, s * 62, z * 62, 70) > .75) & (noise(x * 7, s * 7, z * 7, 71) > .55) & (near > .09); lay(chip * .5, srgb(176, 178, 174)); lay(np.where(FIN & (s - lead < .03 + g2 * .07), .4, 0), srgb(168, 170, 166))
col *= 1 + (tone + g3 * .08 + g2 * .09)[..., None]; lay(near * .5, srgb(56, 60, 62)); col *= (1 - ln * .5)[..., None]; col *= (.62 + .38 * ao)[..., None] ** .6
finish(np.clip(.70 + g1 * .12 + g2 * .16 + dst * .2 - up_ * .05 + walk * .18 - chip * .2 - drip * .16, .40, .95))
