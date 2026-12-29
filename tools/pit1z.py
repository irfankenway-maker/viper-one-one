# The rear seat of the AH-1Z: two wide screens side by side with a small one below, a stick on the right shelf and a lever on the left one, slim flat canopy, the gunner's helmet ahead.
# blender -b --factory-startup -P tools/pit1z.py -- out_dir   (then tools/export.py). x right, y up, z back, in metres from the pilot's eyes. The live screens are laid on in src/models/cockpit1z.js.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from pit_kit import *
GREY, BLACK, DARK, KEY, FRAME, WALL, CLOTH, SEAT, SUIT, RED, YEL, STEEL = (.072, .076, .080), (.014, .014, .015), (.030, .032, .034), (.050, .052, .054), (.036, .039, .041), (.100, .106, .110), (.017, .017, .018), (.040, .044, .040), (.072, .078, .058), (.32, .022, .015), (.38, .25, .02), (.16, .16, .155)
b = P3('body', 'pit')
# ---------- the panel
L = radians(16); M = Face((0, -.300, -.700), (0, sin(L), cos(L)), (0, 1, 0)); SW, SH, SU, SV = .2032, .1524, .1240, .018; MW, MV = .100, -.133; b.of(.70)
poly(b, [M.at(u, v, -.03) for u, v in ((-.215, -.195), (.215, -.195), (.250, -.15), (.262, -.08), (.262, .090), (.240, .112), (-.240, .112), (-.262, .090), (-.262, -.08), (-.250, -.15))], M.n, .03, GREY, .003)
for c in (-SU, SU):
    b.of(.46)
    for (u, v, w, h) in ((c, SV + SH / 2 + .0085, SW + .034, .017), (c, SV - SH / 2 - .0085, SW + .034, .017), (c - SW / 2 - .0085, SV, .017, SH), (c + SW / 2 + .0085, SV, .017, SH)): M.box(b, u, v, w, h, 0, .0110, BLACK, .0025)
    b.of(.6)
    for i in range(7): [M.box(b, c + (i - 3) * .0270, SV + g * (SH / 2 + .0088), .0165, .0085, .0110, .0150, KEY, .0016) for g in (-1, 1)]
    for i in range(5): [M.box(b, c + g * (SW / 2 + .0088), SV + (i - 2) * .0270, .0085, .0165, .0110, .0150, KEY, .0016) for g in (-1, 1)]
    for g in (-1, 1): M.knob(b, c + g * (SW / 2 + .0075), SV - SH / 2 - .0085, .0056, .011, DARK, 12)
b.of(.46)
for (u, v, w, h) in ((0, MV + MW / 2 + .007, MW + .028, .014), (0, MV - MW / 2 - .005, MW + .028, .010), (-MW / 2 - .007, MV, .014, MW), (MW / 2 + .007, MV, .014, MW)): M.box(b, u, v, w, h, 0, .0100, BLACK, .002)
b.of(.6); [M.box(b, (i - 2) * .021, MV + MW / 2 + .0072, .013, .0075, .0100, .0135, KEY, .0014) for i in range(5)]
for sd in (-1, 1):                                                    # the two keypads beside the small screen
    b.of(.55); M.box(b, sd * .128, -.128, .100, .088, 0, .007, BLACK, .002, .006); b.of(.6)
    for i in range(4): [M.box(b, sd * .128 + (j - 2) * .0180, -.099 - i * .0180, .0135, .0125, .007, .0115, KEY if (i, j) != (0, 4) else (YEL if sd < 0 else RED), .0018) for j in range(5)]
    M.knob(b, sd * .200, -.105, .0095, .014, DARK, 14); M.knob(b, sd * .200, -.140, .0075, .012, DARK, 14); [M.screw(b, sd * .128 + x * .046, -.128 + y * .040, .0026) for x in (-1, 1) for y in (-1, 1)]; M.switch(b, sd * .222, -.105); M.switch(b, sd * .222, -.140, -1); [M.screw(b, sd * .255, y, .003) for y in (.075, 0, -.07)]
b.of(.4, .9); M.box(b, 0, SV + .092, .044, .010, 0, .008, (.30, .02, .014), .002)
# the soft shield over it
b.of(.96, .3); HX = np.linspace(-1, 1, 29); hood = []
for z, y, w, dr in ((-.702, -.194, .280, .024), (-.688, -.184, .286, .028), (-.700, -.177, .288, .030), (-.75, -.174, .290, .032), (-.83, -.180, .284, .040), (-.93, -.200, .270, .052), (-.99, -.240, .255, .06), (-1.0, -.42, .25, .04)): hood.append([V3(x * w, y - dr * abs(x) ** 6 - .004 * x * x, z + .030 * abs(x) ** 6) for x in HX])
for a, c in zip(hood, hood[1:]): m = len(a); b.add(a + c, [(i, i + 1, m + i + 1, m + i) for i in range(m - 1)], None, CLOTH)
b.of(.8, .3); pipe(b, [V3(x * .2865, -.1845 - .028 * abs(x) ** 6 - .004 * x * x, -.6865 + .030 * abs(x) ** 6) for x in HX], .0040, (.020, .020, .021), 7)
# ---------- ahead: the gunner's helmet, seat and shelf
b.of(.7, .6); H = V3(0, -.375, -1.42); T = np.linspace(0, 2 * pi, 20, endpoint=False); G = [[H + V3(cos(t) * r * .98, y, sin(t) * r * 1.14) for t in T] for y, r in ((-.10, .108), (-.05, .130), (0, .138), (.05, .128), (.085, .106), (.112, .066), (.124, .020))]
for a, c in zip(G, G[1:]): b.add(a + c, [(j, (j + 1) % 20, 20 + (j + 1) % 20, 20 + j) for j in range(20)], None, FRAME)
b.add(G[-1], [tuple(range(20))], None, FRAME); b.of(.8, .6); poly(b, [(-.15, -.72, -1.22), (.15, -.72, -1.22), (.14, -.46, -1.22), (.09, -.41, -1.22), (-.09, -.41, -1.22), (-.14, -.46, -1.22)], (0, 0, 1), .06, SEAT, .012); b.of(.75); poly(b, [(-.46, -1.0, -1.03), (.46, -1.0, -1.03), (.46, -.46, -1.0), (.30, -.36, -.99), (-.30, -.36, -.99), (-.46, -.46, -1.0)], (0, 0, 1), .025, DARK, .003)
# ---------- the canopy: flat plates in slim frames, running down ahead to the nose
SL, SR = (.462, -.430, -.98), (.480, -.330, .75); fb, fc, fd, fe = (.410, -.315, -1.58), (.335, .335, -.66), (.338, .385, -.25), (.335, .400, .62)
for sd in (1, -1):
    m = lambda q: (sd * q[0], q[1], q[2]); o = (sd, .35, .1); b.of(.55)
    for p0, p1, w, h in ((fb, fc, .024, .026), (fc, fd, .026, .024), (fd, fe, .028, .024), (SL, SR, .044, .036), ((.40, -.52, -2.2), SL, .040, .034), (fb, (.33, -.62, -2.2), .024, .026), (fc, SL, .026, .024), (fd, (.470, -.400, -.50), .024, .022), (fe, (.480, -.335, .66), .036, .030), (fb, (.445, -.462, -1.36), .022, .022)): bar(b, m(p0), m(p1), w, h, o, FRAME)
    b.of(.9, .6)
    for p0, p1 in ((fb, fc), (fc, fd), (fd, fe)): bar(b, V3(*m(p0)) + V3(-sd * .012, -.010, .006), V3(*m(p1)) + V3(-sd * .012, -.010, .006), .008, .008, o, (.010, .010, .010), .002)
    b.of(.5, .9); g = lambda t: V3(*m(fd)) * (1 - t) + V3(*m(fe)) * t; n_ = V3(-sd * .030, -.030, 0); pipe(b, [g(.20), g(.22) + n_, g(.42) + n_, g(.44)], .0075, (.10, .10, .095), 8)       # hand hold
    b.of(.5); pipe(b, [(sd * .445, -.372, -.22), (sd * .425, -.350, -.22), (sd * .424, -.346, -.36), (sd * .444, -.366, -.38)], .0075, YEL if sd > 0 else BLACK, 8)                          # the door's handle
b.of(.55)
for q, w in ((fb, .022), (fc, .026), (fd, .024), (fe, .036)): bar(b, (-q[0], q[1], q[2]), q, w, .022, (0, 1, .3), FRAME)
# ---------- walls and shelves
for sd in (1, -1):
    b.of(.74); W = Face((sd * .465, -.660, -.12), (-sd, .08, 0), (0, 1, 0)); W.box(b, 0, 0, 1.76, .54, -.03, 0, WALL, .004); W.box(b, -sd * .02, .115, .80, .175, 0, .026, (.115, .121, .125), .006, .030)
    for i in range(10):
        for e in (.040, .190): W.knob(b, -sd * .02 - .36 + i * .080, e, .0048, .029, STEEL, 6, False)
    for x in (-.62, .52): W.box(b, x, .0, .020, .46, 0, .012, GREY, .003)
    b.of(.7); pipe(b, [W.at(-.8, -.02, .012), W.at(-.3, .005, .014), W.at(.3, .0, .014), W.at(.8, .03, .014)], .008, BLACK, 7)
    C = Face((sd * .375, -.585, -.13), (0, 1, .06), (0, 0, -1)); b.of(.72); C.box(b, 0, 0, .165, .84, -.32, 0, GREY, .004); v = .40
    for k, h in enumerate((.120, .100, .240, .130, .110, .10)):
        if k == 2: v -= h; continue                                   # here stands the stick, or the lever
        b.of(.62); C.box(b, 0, v - h / 2, .148, h - .006, 0, .005, DARK, .0015); P = Face(C.at(0, v - h / 2, .005), C.n, C.v)
        for x in (-1, 1): P.screw(b, x * .068, h / 2 - .010); P.screw(b, x * .068, -h / 2 + .010)
        b.of(.6)
        if k in (0, 3): [P.box(b, (j - 2) * .026, (i - 1.5) * .022, .019, .015, 0, .005, KEY, .0018) for i in range(4) for j in range(5)]
        elif k == 1: [P.knob(b, x, 0, .0130, .016, BLACK) for x in (-.042, .0, .042)]
        else: [P.switch(b, (j - 2) * .027, y, 1 if (j + i) % 2 else -1) for i, y in enumerate((-.018, .018)) for j in range(5)]
        v -= h
    b.of(.9, .6); R_ = Face((sd * .375, -.545, .06), (0, 1, 0), (0, 0, -1)); R_.box(b, 0, 0, .085, .24, -.03, 0, BLACK, .012, .015)        # the arm rests here
b.of(.8); b.add([(-.5, -.97, -1.3), (.5, -.97, -1.3), (.5, -.97, .8), (-.5, -.97, .8)], [(0, 1, 2, 3)], None, DARK); poly(b, [(-.5, -.97, .52), (.5, -.97, .52), (.5, -.33, .60), (-.5, -.33, .60)], (0, 0, -1), .03, WALL); poly(b, [(-.48, -.33, .60), (.48, -.33, .60), (.42, .10, .60), (.33, .38, .60), (-.33, .38, .60), (-.42, .10, .60)], (0, 0, -1), .02, DARK, .004); poly(b, [(-.08, -.97, -.96), (.08, -.97, -.96), (.08, -.50, -.76), (-.08, -.50, -.76)], (0, .35, 1), .05, GREY, .006); b.of(.45, .9)
for sd in (1, -1): poly(b, [(sd * .16 - .046, -.88, -.90), (sd * .16 + .046, -.88, -.90), (sd * .16 + .046, -.74, -.95), (sd * .16 - .046, -.74, -.95)], (0, .3, 1), .012, (.10, .10, .10), .003); pipe(b, [(sd * .16, -.82, -.93), (sd * .13, -.95, -1.0)], .012, STEEL)
# seat and the pilot's own legs
b.of(.75); poly(b, [(-.25, -.83, .30), (.25, -.83, .30), (.25, .02, .43), (.18, .16, .45), (-.18, .16, .45), (-.25, .02, .43)], (0, 0, 1), .05, DARK, .01); b.of(.95, .3); poly(b, [(-.23, -.77, -.17), (.23, -.77, -.17), (.23, -.77, .30), (-.23, -.77, .30)], (0, 1, 0), .085, SEAT, .02); poly(b, [(-.22, -.68, .27), (.22, -.68, .27), (.20, .02, .40), (-.20, .02, .40)], (0, 0, -1), .06, SEAT, .02)
for sd in (1, -1):
    G = [((sd * .10, -.61, .16), .092), ((sd * .125, -.580, -.06), .088), ((sd * .150, -.560, -.24), .076), ((sd * .160, -.565, -.33), .070), ((sd * .162, -.615, -.385), .064), ((sd * .158, -.74, -.44), .058), ((sd * .158, -.86, -.54), .050)]; b.of(.95, .3); pipe(b, [q for q, _ in G], [r for _, r in G], SUIT, 16); b.of(.8, .6); pipe(b, [(sd * .158, -.83, -.50), (sd * .158, -.91, -.60), (sd * .160, -.915, -.78)], [.058, .056, .040], (.022, .018, .013), 14)
    b.of(.7, .6); pipe(b, [(sd * .146, -.493, -.20), (sd * .150, -.488, -.27)], [.030, .028], (.02, .022, .02), 4) if sd > 0 else None
# ---------- stick on the right shelf, lever on the left one: each turns round its own foot
SK, CV = (.372, -.575, -.230), (-.372, -.600, -.080); st = P3('stick', 'pit', (SK[0], SK[2], SK[1])); st.of(.85, .3); pipe(st, [SK, V3(*SK) + V3(0, .025, 0), V3(*SK) + V3(0, .045, -.002)], [.040, .030, .018], CLOTH, 16); st.of(.55); pipe(st, [V3(*SK) + V3(*q) for q in ((0, .035, -.002), (0, .065, -.004), (0, .100, -.010), (0, .130, -.018), (0, .152, -.026), (0, .166, -.031))], [.019, .023, .021, .0235, .028, .019], BLACK, 16)
K = Face(V3(*SK) + V3(0, .164, -.012), (0, .75, .66), (0, .66, -.75)); K.knob(st, -.011, .004, .0062, .007, STEEL, 10, False); K.knob(st, .011, .005, .0052, .006, RED, 10, False); K.box(st, 0, -.012, .010, .008, 0, .005, YEL)
cv = P3('lever', 'pit', (CV[0], CV[2], CV[1])); cv.of(.5, .9); pipe(cv, [CV, V3(*CV) + V3(0, .035, -.06), V3(*CV) + V3(0, .062, -.13)], [.017, .015, .015], (.05, .05, .052), 12); cv.of(.55); pipe(cv, [V3(*CV) + V3(*q) for q in ((0, .052, -.10), (0, .078, -.165), (0, .094, -.215))], [.021, .025, .023], BLACK, 16); K = Face(V3(*CV) + V3(0, .100, -.225), (0, .80, .60), (0, .60, -.80)); K.box(cv, 0, 0, .058, .054, -.022, .008, BLACK, .006, .010); [K.knob(cv, x, y, .0055, .007, c, 10, False) for x, y, c in ((-.015, .012, STEEL), (.014, .013, STEEL), (-.013, -.013, YEL), (.014, -.012, RED))]
# ---------- glass
g = P3('glass', 'glass'); pane = lambda *Q: g.add([V3(*q) for q in Q], [tuple(range(len(Q)))]); r = lambda q, s=1: (s * q[0], q[1], q[2])
for p0, p1 in ((fb, fc), (fc, fd), (fd, fe)): pane(r(p0, -1), r(p0), r(p1), r(p1, -1))
for sd in (1, -1): pane(r(fb, sd), r((.445, -.462, -1.36), sd), r(SL, sd), r(fc, sd)); pane(r(fc, sd), r(SL, sd), r((.470, -.400, -.50), sd), r(fd, sd)); pane(r(fd, sd), r((.470, -.400, -.50), sd), r(SR, sd), r(fe, sd))
finish('pit1z', (b, st, cv, g))
