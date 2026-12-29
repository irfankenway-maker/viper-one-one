# The pilot's seat of the Mi-24: turquoise walls and panel, round dials, the gunsight on top, flat armoured glass ahead and a round bubble beside, stick, lever, the small fan.
# blender -b --factory-startup -P tools/pit24.py -- out_dir   (then tools/export.py). Where the dials are is written down in src/models/pit24.json, for this file and for cockpit24.js.
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from pit_kit import *
D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'models', 'pit24.json')))
TURQ, TURL, TURD, BLACK, DARK, FRAME, CLOTH, SEAT, SUIT, RED, YEL, STEEL, PALE = (.070, .232, .215), (.092, .285, .262), (.045, .150, .142), (.016, .016, .017), (.036, .038, .039), (.034, .046, .046), (.018, .018, .019), (.060, .047, .030), (.070, .078, .050), (.34, .022, .015), (.42, .27, .02), (.16, .16, .155), (.42, .42, .39)
b = P3('body', 'pit'); f = lambda sd: (lambda x, y, z: (sd * x, y, z))
# ---------- the panel
L = radians(D['tilt']); M = Face(D['at'], (0, sin(L), cos(L)), (0, 1, 0)); b.of(.70)
poly(b, [M.at(u, v, -.03) for u, v in ((-.262, -.165), (.262, -.165), (.290, -.12), (.290, .080), (.262, .112), (-.262, .112), (-.290, .080), (-.290, -.12))], M.n, .03, TURQ, .003)
for d in D['dials']:
    u, v, r = d['u'], d['v'], d['r']; b.of(.45); ring(b, M, u, v, r, .0045, 0, .0085, BLACK)
    for a in (45, 135, 225, 315): M.screw(b, u + cos(radians(a)) * (r + .0088), v + sin(radians(a)) * (r + .0088), .0026)
    b.of(.5); M.knob(b, u + (r + .001) * .72, v - (r + .001) * .72, .0042, .013, DARK, 8, False) if r > .03 else None
for d in D['live']:
    u, v, w, h = d['u'], d['v'], d['w'], d['h']; b.of(.45)
    if d.get('round'): M.box(b, u, v, w + .016, h + .016, 0, .003, BLACK, .001, .018); ring(b, M, u, v, w / 2, .0055, .003, .0105, BLACK, 32)
    else:
        for x, y, a, c in ((u, v + h / 2 + .005, w + .020, .010), (u, v - h / 2 - .005, w + .020, .010), (u - w / 2 - .005, v, .010, h), (u + w / 2 + .005, v, .010, h)): M.box(b, x, y, a, c, 0, .0085, BLACK, .002)
        for x in (-1, 1): [M.screw(b, u + x * (w / 2 + .014), v + y * (h / 2 - .006)) for y in (-1, 1)]
for i in range(4): M.knob(b, .162 + i * .029, .1005, .0045, .010, BLACK, 10, False)
b.of(.55)
for i in range(9): M.switch(b, -.250 + i * .030, -.139, 1 if i * 7 % 3 else -1)
for i, c in enumerate((RED, RED, YEL)): M.box(b, .030 + i * .024, -.140, .017, .024, 0, .011, c, .003)        # the guarded switches under their caps
# painted seams and rivets of the panel, small name plates over the dials
b.of(.8); M.box(b, -.133, -.012, .0016, .24, 0, .0008, TURD, 0); M.box(b, .1355, -.02, .0016, .25, 0, .0008, TURD, 0)
for u in np.linspace(-.25, .25, 11): M.screw(b, u, .1065, .0024) if not .15 < u < .26 else None
# the shield over the panel: black, thick, its lip rolled
b.of(.95, .3); HX = np.linspace(-1, 1, 29); hood = []
for z, y, w, dr in ((-.700, -.192, .306, .030), (-.686, -.182, .312, .034), (-.698, -.174, .314, .036), (-.75, -.171, .314, .038), (-.83, -.176, .306, .045), (-.93, -.196, .286, .055), (-.99, -.235, .262, .06), (-1.0, -.40, .25, .04)): hood.append([V3(x * w, y - dr * abs(x) ** 6 - .004 * x * x, z + .035 * abs(x) ** 6) for x in HX])
for a, c in zip(hood, hood[1:]): m = len(a); b.add(a + c, [(i, i + 1, m + i + 1, m + i) for i in range(m - 1)], None, CLOTH)
b.of(.8, .3); pipe(b, [V3(x * .3125, -.1825 - .034 * abs(x) ** 6 - .004 * x * x, -.684 + .035 * abs(x) ** 6) for x in HX], .0045, (.022, .022, .023), 7)
# ---------- the gunsight: a black box on a foot, its lens, two arms with the slanted glass between them
b.of(.5); poly(b, [(-.036, -.175, -.86), (.036, -.175, -.86), (.036, -.150, -.86), (.026, -.140, -.86), (-.026, -.140, -.86), (-.036, -.150, -.86)], (0, 0, 1), .125, DARK, .006); b.of(.55, .3); pipe(b, [(-.030, -.146, -.737), (0, -.139, -.734), (.030, -.146, -.737)], .0060, (.014, .014, .015), 8)
b.of(.3, .9); pipe(b, [(0, -.142, -.800), (0, -.1335, -.800)], [.022, .020], (.03, .03, .032), 20)
b.of(.5)
for sd in (1, -1): bar(b, (sd * .036, -.156, -.800), (sd * .038, -.098, -.820), .0028, .009, (sd, 0, 0), BLACK, .0008); T = Face((sd * .036, -.160, -.79), (sd, 0, 0), (0, 1, 0)); T.knob(b, 0, 0, .010, .012, BLACK, 12)
bar(b, (-.0385, -.098, -.820), (.0385, -.098, -.820), .0024, .0024, (0, 1, 0), BLACK, .0004)
# ---------- ahead and lower: the skin between the seats, the round glass of the front seat, the probe on the right
b.of(.7); GRN = (.075, .082, .040)
C = [[V3(x * w, y - .10 * x * x, z) for x in np.linspace(-1, 1, 13)] for z, y, w in ((-.90, -.235, .43), (-1.05, -.30, .45), (-1.18, -.38, .46))]
for a, c in zip(C, C[1:]): b.add(a + c, [(i, i + 1, 14 + i, 13 + i) for i in range(12)], None, GRN)
for z, y, w in ((-1.20, -.37, .44), (-1.62, -.43, .40)): b.of(.6); pipe(b, [V3(cos(t) * w, y - .42 + sin(t) * .42, z) for t in np.linspace(0, pi, 19)], .014, FRAME, 6)
b.of(.85, .6); H = V3(0, -.62, -1.40); T = np.linspace(0, 2 * pi, 16, endpoint=False); G = [[H + V3(cos(t) * r * .98, y, sin(t) * r * 1.12) for t in T] for y, r in ((-.10, .105), (0, .130), (.05, .119), (.09, .092), (.118, .030))]
for a, c in zip(G, G[1:]): b.add(a + c, [(j, (j + 1) % 16, 16 + (j + 1) % 16, 16 + j) for j in range(16)], None, PALE)
# ---------- the frames: flat glass ahead between two posts, the side one round bubble back to the arch behind the head
SILL, X0 = -.385, .475; f1, f2, f3 = (.330, -.215, -.90), (.285, .375, -.46), (.300, .420, .34); arc = lambda sd, x0, y0, x1, y1, z0, z1, n=9, e=.62: [V3(sd * (x1 + (x0 - x1) * cos(t) ** e), y0 + (y1 - y0) * sin(t) ** .85, z0 + (z1 - z0) * sin(t)) for t in np.linspace(0, pi / 2, n)]
for sd in (1, -1):
    m = lambda q: (sd * q[0], q[1], q[2]); o = (sd, .25, .25); b.of(.55)
    for p0, p1, w, h in ((f1, f2, .026, .030), ((X0, SILL, -.93), (X0 + .01, SILL + .02, .75), .050, .040), (f1, (X0, SILL, -.93), .030, .030), (f2, f3, .026, .024)): bar(b, m(p0), m(p1), w, h, o, FRAME)
    b.of(.9, .6); bar(b, V3(*m(f1)) + V3(-sd * .016, -.006, .010), V3(*m(f2)) + V3(-sd * .016, -.006, .010), .008, .010, o, (.010, .010, .010), .002)
    b.of(.5); pipe(b, arc(sd, X0 + .012, SILL + .02, .300, .420, .34, .34), .019, FRAME, 8)
    b.of(.5, .9)                                                      # bolts along the armoured glass
    for t in np.linspace(.06, .94, 10): q = V3(*m(f1)) * (1 - t) + V3(*m(f2)) * t + V3(-sd * .004, .004, .017); pipe(b, [q, q + V3(0, .001, .003)], .0032, STEEL, 6)
b.of(.55); bar(b, (-f2[0], f2[1], f2[2]), f2, .026, .024, (0, 1, .4), FRAME); bar(b, (-f3[0], f3[1], f3[2]), f3, .036, .026, (0, 1, 0), FRAME); bar(b, (-f1[0], f1[1] - .004, f1[2]), (f1[0], f1[1] - .004, f1[2]), .024, .020, (0, 1, 0), FRAME)
b.of(.8); poly(b, [(-.50, -.96, -.955), (.50, -.96, -.955), (.50, -.385, -.935), (.40, -.30, -.93), (-.40, -.30, -.93), (-.50, -.385, -.935)], (0, 0, 1), .02, TURD, .003)       # closes the front beside and under the panel
# the door on the right: its red handle; the hook of the left window
b.of(.5); pipe(b, [(.455, -.350, -.30), (.435, -.335, -.30), (.432, -.330, -.40), (.452, -.348, -.42)], .008, RED, 8); pipe(b, [(-.455, -.350, -.24), (-.436, -.336, -.24), (-.434, -.332, -.32), (-.452, -.348, -.33)], .007, BLACK, 8)
# ---------- walls: turquoise sheet with ribs and rows of rivets, boxes and cables on it
for sd in (1, -1):
    b.of(.72); W = Face((sd * .470, -.640, -.10), (-sd, .06, 0), (0, 1, 0)); W.box(b, 0, 0, 1.70, .52, -.03, 0, TURL, .003)
    for x in (-.66, -.40, -.14, .12, .38): W.box(b, x, .02, .022, .44, 0, .010, TURQ, .003)
    b.of(.5, .9)
    for x in np.arange(-.76, .5, .0445): W.box(b, x, .225, .005, .005, 0, .0025, STEEL, .001)
    b.of(.68); W.box(b, sd * .27, .125, .22, .135, 0, .045, TURD, .006); W.box(b, sd * .02, .130, .20, .120, 0, .035, DARK, .006); b.of(.6)
    for i in range(6): [W.switch(b, sd * .27 + (i - 2.5) * .031, .125 + y, 1) for y in ()]
    A = Face(W.at(sd * .27, .125, .045), W.n, W.v); B = Face(W.at(sd * .02, .130, .035), W.n, W.v)
    for i in range(6): [A.switch(b, (i - 2.5) * .031, y, 1 if (i + k) % 3 else -1) for k, y in enumerate((-.035, .005, .043))]
    for i in range(5): [B.box(b, (i - 2) * .034, y, .022, .026, 0, .008, c, .002) for y, c in ((.028, (.055, .058, .058)), (-.022, YEL if i == 1 else RED if i == 3 and sd > 0 else (.055, .058, .058)))]
    b.of(.7); pipe(b, [W.at(sd * -.62, -.02, .012), W.at(sd * -.30, .012, .014), W.at(sd * -.10, .035, .014), W.at(sd * .16, .030, .014), W.at(sd * .40, .05, .014)], .008, BLACK, 7); pipe(b, [W.at(sd * -.62, -.045, .010), W.at(sd * -.2, -.022, .010), W.at(sd * .40, .0, .010)], .005, STEEL, 6)
    # the shelf beside the pilot
    C = Face((sd * .390, -.600, -.12), (0, 1, .08), (0, 0, -1)); b.of(.72); C.box(b, 0, 0, .150, .80, -.30, 0, TURQ, .004); v = .37
    for k, h in enumerate((.100, .125, .095, .115, .130, .10)):
        b.of(.62); C.box(b, 0, v - h / 2, .134, h - .007, 0, .006, DARK if k % 3 else TURD, .0015)
        for x in (-1, 1): C.screw(b, x * .061, v - .009); C.screw(b, x * .061, v - h + .009)
        P = Face(C.at(0, v - h / 2, .006), C.n, C.v)
        if k in (0, 3): [P.knob(b, x, .004, .0140, .018, BLACK) for x in (-.038, .0, .038)]
        elif k in (1, 4): [P.switch(b, (j - 2) * .025, y, 1 if (i + j) % 2 else -1) for i, y in enumerate((-.032, .004, .040)) for j in range(5)]
        else: P.knob(b, -.03, 0, .021, .014, (.05, .05, .05), 18); [P.box(b, .018 + j * .024, y, .017, .020, 0, .007, c, .002) for j in range(2) for y, c in ((.018, PALE), (-.018, (.05, .05, .05)))]
        v -= h
# the two engine levers on the left, red and black heads
b.of(.5, .9)
for x, c in ((-.352, RED), (-.330, YEL)): pipe(b, [(x, -.600, -.42), (x, -.530, -.455)], .005, STEEL, 8); b.of(.5); pipe(b, [(x, -.536, -.452), (x, -.512, -.464)], [.0095, .0085], c, 10); b.of(.5, .9)
# floor, footwell, pedals, back wall
b.of(.8); b.add([(-.5, -.95, -1.3), (.5, -.95, -1.3), (.5, -.95, .8), (-.5, -.95, .8)], [(0, 1, 2, 3)], None, TURD); b.add([(-.5, -.96, -1.05), (.5, -.96, -1.05), (.5, -.40, -1.02), (-.5, -.40, -1.02)], [(0, 1, 2, 3)], None, BLACK); poly(b, [(-.5, -.95, .52), (.5, -.95, .52), (.5, -.37, .60), (-.5, -.37, .60)], (0, 0, -1), .03, TURQ); poly(b, [(-.085, -.95, -.96), (.085, -.95, -.96), (.085, -.47, -.76), (-.085, -.47, -.76)], (0, .35, 1), .05, TURQ, .006)
poly(b, [(-.47, -.37, .57), (.47, -.37, .57), (.40, .10, .50), (.28, .40, .36), (-.28, .40, .36), (-.40, .10, .50)], (0, 0, -1), .02, TURQ, .004); b.of(.45, .9)
for sd in (1, -1): poly(b, [(sd * .16 - .048, -.86, -.90), (sd * .16 + .048, -.86, -.90), (sd * .16 + .048, -.72, -.95), (sd * .16 - .048, -.72, -.95)], (0, .3, 1), .012, (.10, .10, .10), .003); pipe(b, [(sd * .16, -.80, -.93), (sd * .13, -.93, -1.0)], .012, STEEL)
# seat, brown leather and grey plate; the pilot's own legs
b.of(.7); poly(b, [(-.26, -.82, .30), (.26, -.82, .30), (.26, .02, .43), (.17, .17, .45), (-.17, .17, .45), (-.26, .02, .43)], (0, 0, 1), .05, DARK, .01); b.of(.75, .6); poly(b, [(-.235, -.76, -.18), (.235, -.76, -.18), (.235, -.76, .30), (-.235, -.76, .30)], (0, 1, 0), .085, SEAT, .02); poly(b, [(-.225, -.67, .27), (.225, -.67, .27), (.20, .02, .40), (-.20, .02, .40)], (0, 0, -1), .06, SEAT, .02)
b.of(.95, .3)
for sd in (1, -1):
    G = [((sd * .10, -.60, .16), .092), ((sd * .125, -.570, -.06), .088), ((sd * .152, -.552, -.24), .076), ((sd * .164, -.556, -.33), .070), ((sd * .166, -.606, -.385), .064), ((sd * .160, -.73, -.44), .058), ((sd * .158, -.85, -.54), .050)]; b.of(.95, .3); pipe(b, [q for q, _ in G], [r for _, r in G], SUIT, 16); b.of(.8, .6); pipe(b, [(sd * .158, -.81, -.50), (sd * .158, -.89, -.60), (sd * .160, -.895, -.78)], [.058, .056, .040], (.016, .015, .014), 14)
# ---------- stick, lever, fan: each turns round its own foot
SK, CV, FN = (0, -.720, -.300), (-.290, -.710, .100), (-.352, -.095, -.735); st = P3('stick', 'pit', (SK[0], SK[2], SK[1])); st.of(.5, .9); pipe(st, [(0, -.92, -.36), (0, -.78, -.375), (0, -.62, -.352)], [.018, .017, .016], (.05, .05, .052), 14)
st.of(.5); pipe(st, [(0, -.64, -.355), (0, -.600, -.350), (0, -.555, -.350), (0, -.515, -.357), (0, -.480, -.368), (0, -.462, -.374)], [.021, .025, .0215, .0235, .030, .022], BLACK, 16); K = Face((0, -.474, -.350), (0, .75, .66), (0, .66, -.75)); K.knob(st, -.012, .004, .0068, .008, RED, 10, False); K.knob(st, .012, .004, .0062, .007, PALE, 10, False); K.box(st, 0, -.014, .010, .008, 0, .005, YEL); pipe(st, [(0, -.520, -.378), (.002, -.500, -.402), (.002, -.478, -.404)], .005, RED, 8); pipe(st, [(-.028, -.60, -.352), (-.031, -.555, -.352), (-.027, -.52, -.36)], .004, STEEL, 7); st.of(.9, .3); pipe(st, [(0, -.88, -.37), (0, -.82, -.372), (0, -.78, -.375)], [.062, .044, .021], CLOTH, 16)
cv = P3('lever', 'pit', (CV[0], CV[2], CV[1])); cv.of(.5, .9); pipe(cv, [CV, (-.290, -.655, -.06), (-.290, -.600, -.20)], [.018, .017, .017], (.05, .05, .052), 12); cv.of(.55); pipe(cv, [(-.290, -.614, -.165), (-.290, -.586, -.235), (-.290, -.565, -.290)], [.022, .026, .024], BLACK, 16); K = Face((-.290, -.558, -.300), (0, .80, .60), (0, .60, -.80)); K.box(cv, 0, 0, .056, .052, -.022, .008, BLACK, .006, .010); [K.knob(cv, x, y, .0058, .007, c, 10, False) for x, y, c in ((-.014, .011, RED), (.014, .012, PALE), (0, -.013, YEL))]
fan = P3('fan', 'pit', (FN[0], FN[2], FN[1])); fan.of(.6)
for i in range(3):
    a = i * 2 * pi / 3; Q = [V3(*FN) + V3(cos(a + t) * r, sin(a + t) * r, z) for t, r, z in ((-.30, .010, .004), (-.52, .034, .009), (-.40, .052, .010), (0, .058, .004), (.38, .050, -.005), (.40, .030, -.006), (.30, .010, -.003))]; fan.add(Q, [tuple(range(7))], None, (.024, .024, .025))
pipe(fan, [V3(*FN) + V3(0, 0, -.006), V3(*FN) + V3(0, 0, .012), V3(*FN) + V3(0, 0, .018)], [.012, .011, .005], (.03, .03, .03), 12)
b.of(.5); pipe(b, [V3(*FN) + V3(0, 0, -.008), V3(*FN) + V3(0, 0, -.022), V3(*FN) + V3(0, 0, -.052), V3(*FN) + V3(0, 0, -.060)], [.016, .021, .021, .012], TURQ, 14); pipe(b, [V3(*FN) + V3(0, -.018, -.035), V3(*FN) + V3(-.004, -.07, -.04), V3(*FN) + V3(-.03, -.13, -.05)], .0055, BLACK, 7)
# ---------- glass
g = P3('glass', 'glass')
def pane(*Q): g.add([V3(*q) for q in Q], [tuple(range(len(Q)))])
r = lambda q, s=1: (s * q[0], q[1], q[2]); pane(r(f1, -1), r(f1), r(f2), r(f2, -1)); pane(r(f2, -1), r(f2), r(f3), r(f3, -1)); pane((-.037, -.140, -.803), (.037, -.140, -.803), (.038, -.098, -.820), (-.038, -.098, -.820))
for sd in (1, -1):                                                    # the bubble
    n = 9; A = [V3(sd * (f1[0] + (f2[0] - f1[0]) * t), f1[1] + (f2[1] - f1[1]) * t, f1[2] + (f2[2] - f1[2]) * t) for t in np.linspace(0, 1, n)]; Z = arc(sd, X0 + .012, SILL + .02, .300, .420, .34, .34, n); R = []
    for k, t in enumerate(np.linspace(0, 1, 7)): R.append([a * (1 - t) + z * t + V3(sd * .13 * sin(pi * t) ** .8 * sin(pi * (.12 + .80 * i / (n - 1))), .02 * sin(pi * t), 0) for i, (a, z) in enumerate(zip(A, Z))])
    for a, c in zip(R, R[1:]): g.add(a + c, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)])
    pane(r(f1, sd), (sd * X0, SILL, -.93), (sd * (X0 + .01), SILL + .02, .34))
finish('pit24', (b, st, cv, fan, g))
