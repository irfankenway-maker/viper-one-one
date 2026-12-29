# Paints the Mi-24's skin from the baked positions: two greens in broad patches over a pale blue belly, worn by sun, dust and soot, with made-up markings. Needs nothing but Blender itself.
# blender -b --factory-startup -P tools/paint_mi24.py -- bakedir outdir size mi24
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from heli_paint import *; import heli_paint as hp
side = np.abs(nx_) > .55; top = nz_ > .55; low = nz_ < -.55; front = np.abs(ny_) > .7
# ---- which piece of the body a texel belongs to
FIN = (s > 14.1) & (ax < .24) & (z > 2.99); GBX = (s > 16.0) & (x < -.10) & (z > 3.9); STAB = (s > 14.1) & (s < 15.2) & (ax > .20) & (z > 2.5) & (z < 2.8); wzz = 2.30 - (ax - .60) * .2126; WING = (ax > .96) & (s > 5.9) & (s < 8.0) & (np.abs(z - wzz) < .42) & ~((ax > 3.10)); PLATE = (ax > 3.08) & (s > 6.3) & (s < 7.7); BOOM = (s > 9.4) & ~(FIN | GBX | STAB); ROOF = (z > 2.95) & (s < 9.4) | ((z > 2.55) & (ax < .72) & (s > 2.8) & (s < 4.6)); CHIN = (z < .88) & (s < 2.15) & (ax < .46); HULL = ~(FIN | GBX | STAB | WING | PLATE | BOOM | ROOF | CHIN)
inside = (nx_ * SD < -.35) & (ax > .70) & (ax < .96) & (s > 3.9) & (s < 5.18) & (z > .96) & (z < 2.2)
# ---- the camouflage: broad soft-edged patches that wrap round the body
LIGHT, DARK, BELLY = srgb(124, 121, 88), srgb(55, 63, 46), srgb(128, 139, 145); SUN, DUST, SOOT, INK, RED_, LINING = srgb(142, 136, 106), srgb(140, 126, 98), srgb(26, 25, 23), srgb(24, 25, 22), srgb(142, 34, 28), srgb(92, 106, 96)
q = fbm(.86, .98, .92, 2, 133); pat = q + (noise(x * 2.2, s * 2.2, z * 2.2, 135) - .5) * .16 + (noise(x * 7, s * 7, z * 7, 136) - .5) * .035; mid_ = float(np.median(pat[ok])); D_ = S(-.008, .008, pat - mid_ + .012); col[:] = LIGHT; lay(D_, DARK)
line_ = 1.02 + np.where(s > 7.2, np.clip((s - 7.2) * .215, 0, 1.75), 0); blue = np.where(FIN | GBX | PLATE, 0, np.where(WING | STAB, S(-.1, -.3, nz_), S(.03, -.03, z - line_ + (noise(s * 1.7, s * .3, x * 0, 137) - .5) * .22))); lay(blue * ~inside, BELLY)
lay(S(.1, .95, nz_) * np.clip(.24 + g1 * .8, 0, .5), SUN); lay(np.clip(g1 * 1.0, 0, .28) * (1 - blue), srgb(50, 53, 40)); lay(np.clip(-g1 * .8, 0, .22) * (1 - blue), SUN); lay(blue * np.clip(g1 * 1.2 + .06, 0, .3), srgb(104, 114, 120))
lay(inside, LINING)
# ---- seams, rivets, hatches
ar = np.where(top | low, x, z); out = ~inside; DOOR = (s > 3.91) & (s < 5.16) & (z > .98) & (z < 2.18) & side & (ax > .7)
for q in (.62, 1.36, 2.02, 2.72, 3.42, 5.72, 6.3, 6.9, 7.55, 8.2, 8.8): seam(s - q, ar, HULL & ~front & out)
for q in np.arange(9.5, 15.8, .74): seam(s - q, ar, BOOM & out)
seam(z - 2.42, s, HULL & side & (s > 3.4)); seam(z - 1.22, s, HULL & side & out & ~DOOR & (s > .5) & (s < 8.6)); seam(z - .80, s, HULL & (s > 2.1) & (s < 7.9)); seam(ax - .34, s, HULL & low & (s > 2.2) & (s < 8.8)); seam(z - 2.62, s, BOOM & side & (s < 14.6)); line(x, BOOM & low, k=.6)
line(np.minimum(np.abs(s - 3.91), np.abs(s - 5.16)), HULL & side & out & (z > .98) & (z < 2.18), .009); line(np.minimum(np.minimum(np.abs(z - .98), np.abs(z - 2.18)), np.abs(z - 1.50)), HULL & side & out & (s > 3.91) & (s < 5.16), .009)
for q in (3.985, 5.085): riv(s - q, z, DOOR & out)
for q in (1.06, 1.42, 1.56, 2.10): riv(z - q, s, DOOR & out)
for q in (4.50, 5.02, 5.70, 6.38, 7.02, 7.62): seam(s - q, ar, ROOF)
for q in (3.32, 3.86): seam(s - q, ar, ROOF & (z < 3.2))
seam(z - 3.14, s, ROOF & side & (s > 4.3) & (s < 8.4)); line(x, ROOF & top & (s > 4.3), k=.8); seam(z - 2.80, s, ROOF & side & (s > 3.0) & (s < 4.3))
for q in (1.26, 1.66, 2.06, 2.44, 2.80): seam(ax - q, s, WING)
hinge = 7.22 + (ax - .6) * -.03; line(s - hinge, WING, .008); riv(s - 6.62, ax, WING); riv(s - 6.95, ax, WING)
for q in (.55, .95, 1.36): riv(ax - q, s, STAB)
line(s - 14.86, STAB, .006); lead = 14.72 + (z - 3.15) * 1.179
for q in (3.12, 3.5, 3.9, 4.3): seam(z - q, s, FIN & side)
line(s - lead - .98 + (z - 3.15) * .30, FIN & side & (z > 3.1), .007); riv(s - lead - .14, z, FIN & side); riv(s - 7.0, z, PLATE); riv(s - 6.7, z, PLATE)
for (cu, cv, a, b, m) in ((1.0, 1.0, .16, .10, HULL & side), (1.62, 1.02, .16, .09, HULL & side), (2.4, 1.42, .20, .16, HULL & side), (3.05, 1.5, .18, .34, HULL & side), (3.05, .98, .22, .11, HULL & side), (3.62, 1.02, .13, .12, HULL & side), (6.05, 1.02, .22, .12, HULL & side), (6.6, 1.30, .18, .12, HULL & side), (7.25, 1.42, .2, .15, HULL & side), (7.42, .90, .52, .16, HULL & side), (8.2, 1.58, .24, .16, HULL & side), (7.9, 2.2, .22, .14, HULL & side), (8.5, 2.62, .2, .1, HULL & side), (9.95, 1.95, .18, .14, BOOM & side), (10.7, 2.30, .16, .12, BOOM & side), (12.2, 2.40, .16, .1, BOOM & side), (13.6, 2.46, .14, .09, BOOM & side), (15.55, 3.32, .22, .10, FIN & side), (15.9, 3.72, .20, .12, FIN & side),
    (3.55, 2.80, .20, .10, ROOF & side), (4.75, 2.95, .20, .12, ROOF & side), (5.35, 3.30, .22, .10, ROOF & side), (6.60, 3.30, .26, .11, ROOF & side), (7.30, 3.30, .2, .1, ROOF & side), (6.70, 2.90, .22, .14, ROOF & side)): rect(s, z, cu, cv, a, b, m & out)
for (cu, cv, a, b, m) in ((2.36, 0, .52, .20, HULL & low), (4.6, .0, .4, .2, HULL & low), (6.0, 0, .35, .18, HULL & low), (7.35, .50, .62, .22, HULL & low), (6.72, 1.46, .14, .13, WING), (6.72, 2.25, .14, .12, WING), (5.2, .0, .26, .16, ROOF & top), (6.9, 0, .30, .16, ROOF & top)): rect(s, ax, cu, cv, a, b, m)
for cu, cv, a, b, m in ((7.75, 3.12, .24, .10, ROOF & side), (8.95, 1.62, .24, .11, HULL & side)):   # grilles
    i = m & (np.abs(s - cu) < a) & (np.abs(z - cv) < b); lay(i * np.where((z / .032) % 1 < .5, .9, .1), srgb(14, 14, 13)); np.minimum(hp.h, np.where(i, -((z / .032) % 1), 0), out=hp.h); rect(s, z, cu, cv, a + .02, b + .02, m, .01)
# ---- the cabin's windows: black glass in a rubber frame
win = np.zeros_like(s); 
for cu in (4.24, 4.84, 5.46, 5.96):
    qx, qy = np.abs(s - cu) - .17 + .06, np.abs(z - 1.80) - .15 + .06; d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - .06; m = HULL & side; lay(np.where(m, S(.030, .022, d), 0), srgb(22, 22, 21)); g = np.where(m, S(.004, -.004, d), 0); win = np.maximum(win, g); lay(g, np.where(inside[..., None], srgb(96, 116, 120), srgb(15, 21, 25))); line(d - .028, m, .005); riv(d - .05, np.where(qx > qy, z, s), m & out, .06, .006, .4)
walk = WING & top & (ax < 1.5) & (s > 6.35) & (s < 7.15); lay(walk * .7, srgb(40, 42, 36))
for sd in (1, -1):
    m = (SD == sd) & out; c = -sd
    put('24', rd, z, c * 9.95, 2.22, .42, HULL & side & m | BOOM & side & m, srgb(196, 190, 168), .95, .045); put('24', rd, z, c * 9.95, 2.22, .42, HULL & side & m | BOOM & side & m, RED_, .95, .004)
    put('VIPER ONE-ONE', rd, z, c * 11.45, 2.54, .14, BOOM & side & m); put('VP', rd, z, c * 15.72, 3.60, .26, FIN & side & m); put('RESCUE', rd, z, c * 2.35, 1.08, .045, HULL & side & m, srgb(168, 40, 30)); put('PUSH', rd, z, c * 4.54, 1.58, .035, HULL & side & m, srgb(190, 186, 160)); put('NO STEP', x * 1, -s, sd * 2.1, -7.30, .05, WING & top & m)
    b = BOOM & side & m & (np.abs(z - (2.52 + (s - 14) * .05)) < .085) & (s > 12.85) & (s < 14.05); lay(b * .92, srgb(188, 150, 36)); put('DANGER', rd, z, c * 13.30, 2.49, .10, b, INK); put('>>>' if sd < 0 else '<<<', rd, z, c * 13.82, 2.50, .10, b, INK)
# ---- wear: soot behind the exhausts, oil, dust thrown up by the rotor, scuffs along the edges
flow = noise(x * 6, s * .7, z * 11, 41) * .6 + noise(x * 14, s * 1.2, z * 26, 42) * .4; up_ = np.where(HULL | ROOF | BOOM, S(6.0, 6.5, s) * S(12.5, 7.6, s) * S(2.05, 2.55, z) * S(3.62, 3.15, z) * np.clip(flow * 1.8 - .35, 0, 1), 0) * out; lay(up_ * .74, SOOT)
drip = np.clip(noise(x * 9, s * 13, z * .9, 45) * 1.9 - 1.05, 0, 1) * np.where(side, 1, .3); lay(np.where(HULL | ROOF, drip * S(3.3, 1.3, z) * .38, 0) * out, srgb(36, 35, 28)); lay(np.where(HULL & (s > 6.0) & (s < 8.4), np.clip(drip * 1.5, 0, 1) * S(1.5, .8, z) * .4, 0), srgb(30, 27, 22))
dst = np.clip(S(1.60, .75, z) * (.18 + g1 * .8 + g2 * .7), 0, .45) * np.where(FIN | STAB | WING | BOOM, 0, 1) * out; lay(dst, DUST); lay(np.where(top, np.clip(.08 + g2 * .8, 0, .2), 0), DUST); nose = S(1.1, .1, s) * np.clip(.14 + g2 * 1.3, 0, .42); lay(nose, DUST)
lay(np.where(walk, np.clip(.25 + g2 * 1.8, 0, .6), 0), srgb(100, 96, 76)); foot = HULL & (s > 3.6) & (s < 5.4) & (z < 1.05) & (z > .7); lay(np.where(foot | inside, np.clip(.08 + g2 * 1.8, 0, .45), 0), srgb(84, 78, 62))
near = blur(ln, 1.5 * k0); chip = (noise(x * 62, s * 62, z * 62, 70) > .74) & (noise(x * 7, s * 7, z * 7, 71) > .54) & (near > .09) & (win < .5); lay(chip * .5, srgb(150, 150, 138)); lay(np.where(FIN & (s - lead < .03 + g2 * .07), .5, 0), srgb(134, 132, 112))
k_ = 1 - win; col *= 1 + ((tone + g3 * .10 + g2 * .10) * k_)[..., None]; lay(near * .5 * k_, srgb(34, 35, 26)); col *= (1 - ln * .5)[..., None]; col *= (.62 + .38 * ao)[..., None] ** .6
rough = np.clip(.74 + g1 * .12 + g2 * .16 + dst * .25 - up_ * .06 + walk * .16 - chip * .22 - drip * .16, .42, .95); rough = np.where(win > .5, .10, rough)
finish(rough)
