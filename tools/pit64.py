# The pilot's seat of the AH-64: everything solid round it, with soft shadow baked in. blender -b --factory-startup -P tools/pit64.py -- out_dir   (then tools/export.py)
# x right, y up, z back, in metres from the pilot's eyes, as the game counts. The live screens and lamps are laid on in src/models/cockpit64.js.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mesh; from mesh import *
mesh.S0 = 0.; mesh.ZO = 0.
out = sys.argv[sys.argv.index('--') + 1]; os.makedirs(out, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True)
mats = {n: bpy.data.materials.new(n) for n in ('pit', 'glass')}
V3 = lambda *a: np.array(a, float)
class P3(Part):                                                       # points as x, y, z of the game; uv carries roughness and kind of surface (0 paint, .3 cloth, .6 leather, .9 metal)
    r, k = .7, 0.
    def add(s, V, F, UV=None, col=(1, 1, 1), mat=None): V = np.asarray(V, float).reshape(-1, 3); return Part.add(s, V[:, [0, 2, 1]], F, np.tile((s.r, s.k), (len(V), 1)), col, mat)
    def of(s, r, k=0.): s.r, s.k = r, k; return s
def poly(p, Q, n, t, col, bev=0.):                                    # a flat outline pulled out along n by t, its front edge cut
    Q = [V3(*q) for q in Q]; n = V3(*n); n /= np.linalg.norm(n); c = sum(Q) / len(Q); A = Q; B = [q + n * (t - bev) for q in Q]; C = [q + (c - q) / max(np.linalg.norm(c - q), 1e-6) * bev * 1.2 + n * t for q in Q]; m = len(Q)
    for X, Y in ((A, B), (B, C)) if bev else ((A, B),):
        for i in range(m): j = (i + 1) % m; p.add([X[i], X[j], Y[j], Y[i]], [(0, 1, 2, 3)], None, col)
    p.add(C if bev else B, [tuple(range(m))], None, col); return p
def pipe(p, path, r, col, seg=10, cap=True):                          # a bent bar
    path = [V3(*q) for q in path]; R = r if hasattr(r, '__len__') else [r] * len(path); u = None; G = []
    for i, q in enumerate(path):
        d = path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]; d /= np.linalg.norm(d); a = (V3(0, 1, 0) if abs(d[1]) < .9 else V3(1, 0, 0)) if u is None else u; u = a - d * (a @ d); u /= np.linalg.norm(u); w = np.cross(d, u); G.append([q + (u * cos(t) + w * sin(t)) * R[i] for t in np.linspace(0, 2 * pi, seg, endpoint=False)])
    m = seg
    for i in range(len(G) - 1): p.add(G[i] + G[i + 1], [(j, (j + 1) % m, m + (j + 1) % m, m + j) for j in range(m)], None, col)
    if cap: p.add(G[0], [tuple(range(m))], None, col); p.add(G[-1], [tuple(range(m))], None, col)
    return p
def bar(p, a, b, w, h, up, col, bev=.004):                            # a frame member: a bar with cut corners
    a, b, up = V3(*a), V3(*b), V3(*up); d = (b - a) / np.linalg.norm(b - a); r = np.cross(d, up); r /= np.linalg.norm(r); u = np.cross(r, d); w /= 2; h /= 2; E = [r * x + u * y for x, y in ((-w + bev, -h), (w - bev, -h), (w, -h + bev), (w, h - bev), (w - bev, h), (-w + bev, h), (-w, h - bev), (-w, -h + bev))]
    p.add([a + e for e in E] + [b + e for e in E], [(i, (i + 1) % 8, 8 + (i + 1) % 8, 8 + i) for i in range(8)] + [tuple(range(8)), tuple(range(8, 16))], None, col); return p
class Face:                                                           # a panel in space with its own u (right), v (up), n (toward the eye)
    def __init__(s, o, n, v): s.o = V3(*o); s.n = V3(*n) / np.linalg.norm(n); v = V3(*v); v = v - s.n * (v @ s.n); s.v = v / np.linalg.norm(v); s.u = np.cross(s.v, s.n)
    def at(s, u, v, d=0.): return s.o + s.u * u + s.v * v + s.n * d
    def box(s, p, u, v, w, h, d0, d1, col, bev=.0012, cut=0.):        # cut: corners taken off the outline
        a, b = w / 2, h / 2; Q = [(-a + cut, -b), (a - cut, -b), (a, -b + cut), (a, b - cut), (a - cut, b), (-a + cut, b), (-a, b - cut), (-a, -b + cut)] if cut else [(-a, -b), (a, -b), (a, b), (-a, b)]; return poly(p, [s.at(u + x, v + y, d0) for x, y in Q], s.n, d1 - d0, col, bev)
    def knob(s, p, u, v, r, h, col, seg=14, mark=True):
        T = np.linspace(0, 2 * pi, seg, endpoint=False); R = [(r * 1.15, 0), (r * 1.15, h * .2), (r, h * .25), (r * .92, h * .92), (r * .8, h)]; G = [[s.at(u + cos(t) * q * (1 + (.04 if i % 2 else 0)), v + sin(t) * q, d) for i, t in enumerate(T)] for q, d in R]
        for a, b in zip(G, G[1:]): p.add(a + b, [(j, (j + 1) % seg, seg + (j + 1) % seg, seg + j) for j in range(seg)], None, col)
        p.add(G[-1], [tuple(range(seg))], None, col)
        if mark: s.box(p, u, v + r * .4, r * .16, r * .75, h, h + .0006, (.55, .55, .52), 0)
    def screw(s, p, u, v, r=.0032): k = p.r, p.k; p.of(.42, .9); T = np.linspace(0, 2 * pi, 8, endpoint=False); p.add([s.at(u + cos(t) * r, v + sin(t) * r, .0009) for t in T], [tuple(range(8))], None, (.11, .11, .11)); s.box(p, u, v, r * 1.5, r * .3, .0009, .0011, (.01, .01, .01), 0); p.of(*k)
    def switch(s, p, u, v, up=1): s.knob(p, u, v, .0055, .004, (.09, .09, .09), 10, False); pipe(p, [s.at(u, v, .003), s.at(u, v + up * .006, .017)], [.0022, .0032], (.42, .42, .41), 8)
GREY, BLACK, DARK, FRAME, ARM, CLOTH, SEAT, OLIVE = (.085, .088, .089), (.017, .017, .018), (.040, .042, .043), (.050, .053, .051), (.110, .115, .102), (.020, .020, .021), (.050, .054, .040), (.072, .078, .052)
b = P3('body', 'pit')
# ---------- instrument panel: two big screens with their keys, a small one between them, a keypad below
L = radians(16); M = Face((0, -.300, -.700), (0, sin(L), cos(L)), (0, 1, 0)); b.of(.72)
poly(b, [M.at(u, v, -.03) for u, v in ((-.25, -.135), (.25, -.135), (.272, -.09), (.272, .085), (.25, .105), (-.25, .105), (-.272, .085), (-.272, -.09))], M.n, .03, GREY, .003)
SW = .1450
for c in (-.158, .158):
    b.of(.5); v0 = .010; W, H = SW + .046, SW + .046
    for (u, v, w, h) in ((c, v0 + SW / 2 + .0115, W, .023), (c, v0 - SW / 2 - .0115, W, .023), (c - SW / 2 - .0115, v0, .023, SW), (c + SW / 2 + .0115, v0, .023, SW)): M.box(b, u, v, w, h, 0, .0105, BLACK, .0025)
    b.of(.62)
    for i in range(6):
        q = (i - 2.5) * .0232
        for (u, v, w, h) in ((c + q, v0 + SW / 2 + .0118, .0135, .0095), (c + q, v0 - SW / 2 - .0118, .0135, .0095), (c - SW / 2 - .0118, v0 + q, .0095, .0135), (c + SW / 2 + .0118, v0 + q, .0095, .0135)): M.box(b, u, v, w, h, .0105, .0150, (.036, .037, .038), .0018)
    for sx in (-1, 1): M.knob(b, c + sx * (SW / 2 + .010), v0 - SW / 2 - .0118, .0062, .012, DARK, 12)
    for sx in (-1, 1):
        for sy in (-1, 1): M.screw(b, c + sx * .1005, v0 + sy * .098)
b.of(.55); M.box(b, 0, .047, .108, .092, 0, .008, BLACK, .002); b.of(.6)
for i in range(4):
    for j in range(3): M.box(b, (j - 1) * .0225, -.024 - i * .0165, .0165, .0115, 0, .0052, (.040, .041, .042), .0018)
for sx in (-1, 1): M.knob(b, sx * .041, -.034, .0075, .013, DARK); M.knob(b, sx * .041, -.066, .0055, .010, DARK); M.switch(b, sx * .247, -.108, 1); M.switch(b, sx * .215, -.108, -1); M.switch(b, sx * .183, -.108, 1)
b.of(.35, .9); M.knob(b, -.120, -.112, .008, .006, (.35, .20, .02), 14, False); M.knob(b, .120, -.112, .008, .006, (.30, .02, .015), 14, False)
# the glare shield: one soft hood, stitched along its lip, falling away to the front
b.of(.96, .3); HX = np.linspace(-1, 1, 27); hood = []
for z, y, w, dr in ((-.705, -.197, .292, .030), (-.692, -.188, .298, .034), (-.704, -.180, .300, .036), (-.75, -.176, .302, .038), (-.83, -.180, .296, .045), (-.93, -.198, .280, .055), (-.99, -.235, .262, .06), (-1.0, -.40, .25, .04)): hood.append([V3(x * w, y - dr * abs(x) ** 5 - .006 * x * x, z + .035 * abs(x) ** 6) for x in HX])
for a, c in zip(hood, hood[1:]): m = len(a); b.add(a + c, [(i, i + 1, m + i + 1, m + i) for i in range(m - 1)], None, CLOTH)
b.of(.8, .3); pipe(b, [V3(x * .2985, -.1880 - .034 * abs(x) ** 5 - .006 * x * x, -.6900 + .035 * abs(x) ** 6) for x in HX], .0040, (.020, .020, .021), 7)
# ---------- in front, lower: the gunner's helmet and head rest, the frame of the front canopy
b.of(.85, .6); H = V3(0, -.300, -1.42); T = np.linspace(0, 2 * pi, 18, endpoint=False); G = [[H + V3(cos(t) * r * .98, y, sin(t) * r * 1.12) for t in T] for y, r in ((-.10, .105), (-.05, .125), (0, .132), (.05, .121), (.085, .098), (.112, .060), (.122, .018))]
for a, c in zip(G, G[1:]): b.add(a + c, [(j, (j + 1) % 18, 18 + (j + 1) % 18, 18 + j) for j in range(18)], None, OLIVE)
b.add(G[-1], [tuple(range(18))], None, OLIVE); poly(b, [(-.14, -.60, -1.24), (.14, -.60, -1.24), (.13, -.36, -1.24), (.09, -.315, -1.24), (-.09, -.315, -1.24), (-.13, -.36, -1.24)], (0, 0, 1), .06, SEAT, .012)
b.of(.62)
for sd in (1, -1):
    f = lambda x, y, z: (sd * x, y, z)
    bar(b, f(.385, -.225, -.96), f(.340, -.262, -1.62), .040, .034, (0, 1, 0), FRAME); bar(b, f(.340, -.262, -1.62), f(.300, -.80, -2.35), .040, .034, (0, 1, .3), FRAME); bar(b, f(.385, -.225, -.96), f(.520, -.66, -1.02), .036, .030, (0, .3, 1), FRAME); bar(b, f(.520, -.66, -1.02), f(.44, -.78, -2.3), .05, .05, (0, 1, 0), ARM)
bar(b, (-.34, -.262, -1.62), (.34, -.262, -1.62), .040, .030, (0, 1, 0), FRAME)
# ---------- the pilot's own canopy: slim posts, a low sill, a roof one can look through
SILL, X0 = -.40, .50; f1, f2, f3 = (.425, -.205, -.90), (.375, .385, -.36), (.375, .425, .55)
for sd in (1, -1):
    m = lambda q: (sd * q[0], q[1], q[2]); b.of(.58); o = (sd, .3, 0)
    for p0, p1, w, h in ((f1, f2, .034, .028), (f2, f3, .036, .030), ((X0, SILL, -.86), (X0 + .01, SILL + .03, .75), .046, .036), (f1, (X0, SILL, -.86), .034, .028), (f3, (X0 + .01, SILL + .03, .62), .040, .032), (f2, (X0 + .005, SILL + .015, .10), .030, .024)): bar(b, m(p0), m(p1), w, h, o, FRAME)
    b.of(.9, .6)                                                      # rubber seals along the inside of the glass
    for p0, p1 in ((f1, f2), (f2, f3)): bar(b, V3(*m(p0)) + V3(-sd * .013, -.010, .010), V3(*m(p1)) + V3(-sd * .013, -.010, .010), .010, .008, o, (.012, .012, .012), .002)
    # a hand hold on the front post
    b.of(.5, .9); g = lambda t: V3(*m(f1)) * (1 - t) + V3(*m(f2)) * t; n = V3(-sd * .035, 0, .035); pipe(b, [g(.30), g(.32) + n, g(.52) + n, g(.54)], .0075, (.10, .10, .095), 8)
    # armoured side: a thick plate beside the pilot with bolts along it, the wall under the sill
    b.of(.74); W = Face((sd * .485, -.60, -.10), (-sd, .10, 0), (0, 1, 0)); W.box(b, 0, 0, 1.55, .40, -.03, 0, ARM, .004); W.box(b, 0, .055, .74, .235, 0, .024, (.125, .130, .115), .006, .035)
    for i in range(9):
        for e in (-.048, .158): W.screw(b, -.33 + i * .0825, e, .0052) if False else W.knob(b, -.335 + i * .0838, e, .0050, .0275, (.10, .10, .095), 6, False)
    # console: a sloping top with panels, knobs, switches
    C = Face((sd * .395, -.555, -.13), (0, 1, .10), (0, 0, -1)); b.of(.74); C.box(b, 0, 0, .150, .80, -.30, 0, GREY, .004); v = .33
    for k, h in enumerate((.095, .120, .085, .110, .130, .09)):
        b.of(.68); C.box(b, 0, v - h / 2, .134, h - .006, 0, .0045, DARK if k % 2 else (.052, .054, .055), .0015)
        for x in (-1, 1): C.screw(b, x * .061, v - .009); C.screw(b, x * .061, v - h + .009)
        b.of(.6)
        if k in (0, 3): [C.knob(b, x, v - h / 2, .0125, .017, BLACK) for x in (-.036, .0, .036)]
        elif k in (1, 4):
            for i in range(4): [C.box(b, (j - 1.5) * .025, v - .026 - i * .0215, .0185, .0145, .0045, .0095, (.040, .041, .042), .002) for j in range(4)]
        else: [C.switch(b, x, v - h * .5, 1 if (i + k) % 2 else -1) for i, x in enumerate((-.045, -.018, .010, .038))]
        v -= h
# floor, footwell, pedals, back wall
b.of(.8); b.add([(-.5, -.93, -1.3), (.5, -.93, -1.3), (.5, -.93, .8), (-.5, -.93, .8)], [(0, 1, 2, 3)], None, DARK); b.add([(-.5, -.95, -1.05), (.5, -.95, -1.05), (.5, -.40, -1.02), (-.5, -.40, -1.02)], [(0, 1, 2, 3)], None, BLACK); poly(b, [(-.5, -.95, .52), (.5, -.95, .52), (.5, -.37, .60), (-.5, -.37, .60)], (0, 0, -1), .03, ARM); poly(b, [(-.075, -.93, -.98), (.075, -.93, -.98), (.075, -.44, -.80), (-.075, -.44, -.80)], (0, .3, 1), .06, GREY, .006)
b.of(.45, .9)
for sd in (1, -1): poly(b, [(sd * .14 - .045, -.84, -.93), (sd * .14 + .045, -.84, -.93), (sd * .14 + .045, -.70, -.97), (sd * .14 - .045, -.70, -.97)], (0, .25, 1), .012, (.10, .10, .10), .003); pipe(b, [(sd * .14, -.78, -.95), (sd * .12, -.90, -1.02)], .012, (.12, .12, .12))
# seat: armoured bucket, cushions, belts; the pilot's own legs
b.of(.78); poly(b, [(-.27, -.80, .30), (.27, -.80, .30), (.27, .02, .44), (.20, .16, .455), (-.20, .16, .455), (-.27, .02, .44)], (0, 0, 1), .05, ARM, .01)
for sd in (1, -1): poly(b, [(sd * .265, -.80, -.12), (sd * .265, -.80, .32), (sd * .265, -.30, .38), (sd * .265, -.44, .02)], (sd, 0, 0), .022, ARM, .006)
b.of(.95, .3); poly(b, [(-.235, -.74, -.16), (.235, -.74, -.16), (.235, -.74, .30), (-.235, -.74, .30)], (0, 1, 0), .075, SEAT, .02); poly(b, [(-.225, -.66, .27), (.225, -.66, .27), (.20, .02, .405), (-.20, .02, .405)], (0, 0, -1), .06, SEAT, .02)
for sd in (1, -1):
    G = []
    for q, r in (((sd * .10, -.60, .16), .092), ((sd * .125, -.565, -.06), .088), ((sd * .150, -.545, -.24), .076), ((sd * .160, -.550, -.33), .070), ((sd * .160, -.600, -.385), .064), ((sd * .152, -.72, -.45), .058), ((sd * .143, -.84, -.56), .050)): G.append((q, r))
    pipe(b, [q for q, _ in G], [r for _, r in G], OLIVE, 16); b.of(.8, .6); pipe(b, [(sd * .142, -.80, -.52), (sd * .140, -.88, -.62), (sd * .140, -.885, -.80)], [.058, .056, .040], (.016, .015, .014), 14); b.of(.95, .3)
# ---------- stick and lever, each round its own foot
SK, CV = (0, -.700, -.300), (-.300, -.690, .100); st = P3('stick', 'pit', (SK[0], SK[2], SK[1])); st.of(.5, .9); pipe(st, [(0, -.90, -.36), (0, -.76, -.375), (0, -.60, -.352)], [.017, .016, .016], (.05, .05, .052), 14); st.of(.62); pipe(st, [(0, -.62, -.355), (0, -.585, -.350), (0, -.54, -.350), (0, -.50, -.357), (0, -.470, -.366), (0, -.452, -.370)], [.020, .024, .021, .0225, .027, .019], BLACK, 16); K = Face((0, -.462, -.348), (0, .75, .66), (0, .66, -.75)); K.knob(st, -.010, .004, .0062, .008, (.07, .07, .07), 10, False); K.knob(st, .011, .004, .0052, .006, (.30, .02, .015), 10, False); K.box(st, 0, -.012, .010, .008, 0, .005, (.35, .28, .04)); st.of(.9, .3); pipe(st, [(0, -.86, -.37), (0, -.80, -.372), (0, -.76, -.375)], [.060, .042, .020], CLOTH, 16)
cv = P3('lever', 'pit', (CV[0], CV[2], CV[1])); cv.of(.5, .9); pipe(cv, [CV, (-.300, -.640, -.06), (-.300, -.585, -.20)], [.017, .016, .016], (.05, .05, .052), 12); cv.of(.62); pipe(cv, [(-.300, -.600, -.165), (-.300, -.572, -.235), (-.300, -.552, -.290)], [.022, .025, .023], BLACK, 16); K = Face((-.300, -.545, -.300), (0, .80, .60), (0, .60, -.80)); K.box(cv, 0, 0, .062, .058, -.022, .008, BLACK, .006, .010); [K.knob(cv, x, y, .0055, .007, c, 10, False) for x, y, c in ((-.016, .012, (.08, .08, .08)), (.014, .014, (.08, .08, .08)), (-.014, -.013, (.30, .24, .03)), (.015, -.012, (.08, .08, .08)))]
# ---------- glass: flat panes between the posts
g = P3('glass', 'glass')
def pane(*Q): g.add([V3(*q) for q in Q], [tuple(range(len(Q)))])
r = lambda q, s=1: (s * q[0], q[1], q[2]); pane(r(f1, -1), r(f1), r(f2), r(f2, -1)); pane(r(f2, -1), r(f2), r(f3), r(f3, -1))
for sd in (1, -1): a, c, d = (X0, SILL, -.86), (X0 + .005, SILL + .015, .10), (X0 + .01, SILL + .03, .62); pane(r(f1, sd), r(a, sd), r(c, sd), r(f2, sd)); pane(r(f2, sd), r(c, sd), r(d, sd), r(f3, sd))
root = bpy.data.objects.new('pit64', None); bpy.context.scene.collection.objects.link(root); objs = [p.build(mats, parent=root, angle=38) for p in (b, st, cv, g)]
print('TRIS', [(o.name, sum(len(p.vertices) - 2 for p in o.data.polygons)) for o in objs]); bpy.ops.wm.save_as_mainfile(filepath=out + '/pit64.blend')
