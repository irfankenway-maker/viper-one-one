# Builds the AH-64D from stations measured on a public-domain three-view of the real aircraft. blender -b --factory-startup -P tools/apache.py -- out_dir
# s = metres back from the tip of the nose sensors, z = metres above the ground it stands on, x = metres to the right.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mesh; from mesh import *
mesh.S0 = 4.90; mesh.ZO = -2.05                      # the origin: under the mast, at the height of the shoulders
out = sys.argv[sys.argv.index('--') + 1]; os.makedirs(out, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
mats = {n: bpy.data.materials.new(n) for n in ('skin', 'kit', 'glass')}
for k, c in dict(skin=(.09, .10, .07), kit=(.09, .10, .07), glass=(.2, .25, .27)).items(): mats[k].diffuse_color = (*c, 1)
V3 = lambda *a: np.array(a, float); T = lambda *kv: spline([a for a, _ in kv], [b for _, b in kv])
OD, DK, BK, MT, RB = (.070, .070, .054), (.030, .032, .028), (.010, .010, .011), (.16, .16, .155), (.016, .016, .017)      # olive paint, dark olive, black, bare metal, tyre
LENS, AMB, RED, WH = (.012, .020, .032), (.20, .075, .02), (.30, .02, .015), (.42, .42, .40)

# ---------- rounded sections: a half polygon from the belly to the spine, every corner cut round ----------
def rounded(Q, R, k=5):
    Q = [V3(*q) for q in Q]; L = [Q[0]]
    for i in range(1, len(Q) - 1):
        a, b, c = Q[i - 1], Q[i], Q[i + 1]; da, dc = np.linalg.norm(a - b), np.linalg.norm(c - b); r = min(R[i - 1], da * .49, dc * .49); p, q = b + (a - b) * r / max(da, 1e-6), b + (c - b) * r / max(dc, 1e-6)
        for t in np.linspace(0, 1, k): L.append((1 - t) ** 2 * p + 2 * t * (1 - t) * b + t * t * q)
    return L + [Q[-1]]
def ring(Q, R, s, k=5, cx=0.):                                                              # the whole closed ring at station s
    H = rounded(Q, R, k); return [V3(cx + p[0], s, p[1]) for p in H] + [V3(cx - p[0], s, p[1]) for p in H[-2:0:-1]]
def loft(p, rows, n, k=5, R=None, cx=0., capa=True, capb=True):                             # rows: s, zb, zt, wb, wm, wt, z1, z2
    A = np.array(rows, float); f = [spline(A[:, 0], A[:, i]) for i in range(1, 8)]; G = []; R = R or (.12, .22, .22, .16)
    for s in np.unique(np.concatenate([np.linspace(A[0, 0], A[-1, 0], n), A[:, 0]])):
        zb, zt, wb, wm, wt, z1, z2 = [float(g(s)) for g in f]; G.append(ring([(0, zb), (wb, zb), (wm, z1), (wm, z2), (wt, zt), (0, zt)], R, s, k, cx))
    p.grid(G, close=True); 
    if capa: p.fan(G[0], True)
    if capb: p.fan(G[-1])
    return p
def beam(p, a, b, w, h, up=(0, 0, 1), col=OD, mat=None):                                    # a bar with a rectangular section from a to b
    a, b, up = V3(*a), V3(*b), V3(*up); d = (b - a) / np.linalg.norm(b - a); r = np.cross(d, up); r /= np.linalg.norm(r); u = np.cross(r, d); E = [r * x * w / 2 + u * y * h / 2 for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; Q = []; F = []
    for i in range(4): e, g = E[i], E[(i + 1) % 4]; F.append(tuple(range(len(Q), len(Q) + 4))); Q += [a + e, a + g, b + g, b + e]
    for c, o in ((a, 1), (b, -1)): F.append(tuple(range(len(Q), len(Q) + 4))[::o]); Q += [c + e for e in E]
    return p.add(Q, F, None, col, mat)
def rod(p, a, b, r, r2=None, seg=10, col=OD, cap=True):                                     # a round bar in any direction
    a, b = V3(*a), V3(*b); d = (b - a) / np.linalg.norm(b - a); u = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0)); u /= np.linalg.norm(u); w = np.cross(d, u); t = np.linspace(0, 2 * pi, seg, endpoint=False); C = [u * cos(q) + w * sin(q) for q in t]; r2 = r if r2 is None else r2
    p.grid([[a + c * r for c in C], [b + c * r2 for c in C]], close=True, col=col)
    if cap: p.fan([a + c * r for c in C], True, col); p.fan([b + c * r2 for c in C], False, col)
    return p
def turn(p, c, axis, prof, seg=20, col=OD, cap=True, e=(1, 1)):                             # a lathed body; prof: (along the axis, radius[, colour])
    c, d = V3(*c), V3(*axis); d /= np.linalg.norm(d); u = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0)); u /= np.linalg.norm(u); w = np.cross(d, u); t = np.linspace(0, 2 * pi, seg, endpoint=False)
    G = [[c + d * q[0] + (u * cos(a) * e[0] + w * sin(a) * e[1]) * q[1] for a in t] for q in prof]
    for i in range(len(G) - 1): p.grid([G[i], G[i + 1]], close=True, col=prof[i + 1][2] if len(prof[i + 1]) > 2 else col)
    if cap: p.fan(G[0], True, prof[0][2] if len(prof[0]) > 2 else col); p.fan(G[-1], False, prof[-1][2] if len(prof[-1]) > 2 else col)
    return p
def plate(p, Q, t=.02, col=OD):                                                             # a flat outline with some thickness along its own normal
    Q = [V3(*q) for q in Q]; n = np.cross(Q[1] - Q[0], Q[2] - Q[0]); n /= np.linalg.norm(n); A, B = [q + n * t / 2 for q in Q], [q - n * t / 2 for q in Q]; p.fan(A, col=col); p.fan(B, True, col)
    for i in range(len(Q)): j = (i + 1) % len(Q); p.fan([A[i], B[i], B[j], A[j]], col=col)
    return p

# ---------- the painted body ----------
body = Part('body', 'skin')
loft(body, [(.74, 1.10, 1.80, .24, .38, .22, 1.26, 1.62), (1.0, 1.00, 1.92, .33, .46, .30, 1.2, 1.72), (1.5, .95, 2.00, .40, .50, .40, 1.2, 1.84), (2.5, .93, 2.09, .44, .53, .46, 1.2, 1.94), (4.2, .93, 2.24, .48, .60, .50, 1.25, 2.05), (5.5, .95, 2.34, .50, .72, .50, 1.3, 2.10), (7.0, .98, 2.40, .46, .70, .42, 1.36, 2.12), (8.8, 1.12, 2.41, .34, .55, .26, 1.46, 2.12), (11, 1.32, 2.375, .22, .38, .17, 1.62, 2.10), (13, 1.50, 2.33, .14, .24, .10, 1.74, 2.10), (13.95, 1.60, 2.26, .10, .18, .08, 1.78, 2.08)], 74, 6)
loft(body, [(4.08, 1.95, 3.04, .40, .50, .30, 2.2, 2.82), (4.4, 1.95, 3.12, .44, .56, .34, 2.2, 2.84), (5.5, 1.95, 3.11, .46, .62, .34, 2.2, 2.80), (6.2, 1.95, 3.00, .46, .60, .30, 2.2, 2.72), (7.5, 1.95, 2.69, .40, .48, .20, 2.2, 2.48), (8.9, 1.95, 2.40, .24, .28, .12, 2.1, 2.28)], 34, 5, (.1, .1, .2, .16))
for sd in (1, -1):                                                                          # the avionics bays along the crew, wide and blunt in front
    loft(body, [(.98, 1.14, 1.62, .10, .17, .10, 1.22, 1.52), (1.12, 1.06, 1.70, .20, .30, .20, 1.16, 1.60), (1.5, 1.01, 1.735, .27, .37, .28, 1.13, 1.64), (2.4, 1.00, 1.74, .29, .39, .30, 1.13, 1.65), (3.7, 1.01, 1.72, .29, .38, .30, 1.14, 1.63), (4.15, 1.08, 1.64, .22, .30, .22, 1.18, 1.56), (4.45, 1.18, 1.52, .12, .18, .12, 1.24, 1.46)], 24, 4, (.07, .07, .07, .07), cx=sd * .70)
    # engine housing: a rounded box with a round mouth in front, narrower and lower to the back
    E_ = [(4.52, 2.31, 2.83, .10, .235, .10, 2.44, 2.70), (4.75, 2.24, 2.90, .18, .32, .18, 2.40, 2.75), (5.2, 2.16, 2.96, .26, .39, .27, 2.34, 2.80), (6.2, 2.13, 2.96, .29, .41, .29, 2.32, 2.79), (7.1, 2.16, 2.88, .27, .38, .27, 2.32, 2.73), (7.55, 2.20, 2.82, .24, .34, .24, 2.34, 2.68)]
    loft(body, E_, 26, 5, (.2, .2, .2, .2), cx=sd * 1.05, capa=False, capb=False)
    # stub wing with a drooping flap line, square tip
    body.fin(((sd * .55, 4.48, 1.80), 1.52, .115), ((sd * 2.60, 4.62, 1.80), 1.06, .085), (0, 0, 1), n=18, k=8, blunt=.012)
    # tailplane
    body.fin(((sd * .10, 13.62, 1.93), 1.10, .075), ((sd * 1.72, 13.80, 1.93), .80, .05), (0, 0, 1), n=14, k=7, blunt=.008)
# the fin: swept up from the boom, square on top
for a, b, c, d in ((((0, 12.60, 2.10), 2.05, .14), ((0, 13.32, 2.95), 1.42, .125), 0, 0), (((0, 13.32, 2.95), 1.42, .125), ((0, 13.98, 4.72), .98, .10), 0, 0)): body.fin(a, b, (1, 0, 0), n=16, k=8, blunt=.012, capt=True)
turn(body, (-.02, 14.02, 4.12), (-1, 0, 0), [(0, .24), (.16, .22), (.30, .15), (.36, .10)], 18)                # gearbox of the tail rotor
loft(body, [(4.40, 2.95, 3.16, .16, .22, .14, 3.0, 3.1), (4.75, 2.95, 3.34, .20, .27, .18, 3.05, 3.24), (5.1, 2.95, 3.34, .20, .27, .18, 3.05, 3.24), (5.65, 2.95, 3.14, .15, .2, .12, 3.0, 3.08)], 12, 4, (.06, .06, .1, .1))        # collar around the mast

# ---------- everything small that never moves ----------
kit = Part('kit', 'kit')
for sd in (1, -1):
    ex, ez = sd * 1.05, 2.57
    turn(kit, (ex, 4.60, ez), (0, 1, 0), [(-.10, .225, OD), (-.13, .245, OD), (-.10, .262, OD), (0, .27, OD)], 26, cap=False); turn(kit, (ex, 4.50, ez), (0, 1, 0), [(0, .225, BK), (.35, .20, BK)], 26, cap=False); kit.fan([(ex + cos(a) * .20, 4.84, ez + sin(a) * .20) for a in np.linspace(0, 2 * pi, 20, endpoint=False)], col=BK)
    turn(kit, (ex, 4.30, ez), (0, 1, 0), [(0, .012), (.05, .07), (.14, .115), (.26, .135), (.55, .135)], 18, OD)                                       # the bullet in the mouth
    for a in (.6, 2.2, 3.8, 5.4): rod(kit, (ex + cos(a) * .11, 4.60, ez + sin(a) * .11), (ex + cos(a) * .24, 4.62, ez + sin(a) * .24), .018, seg=6)
    # the cooled exhaust: three upright slots that look out and back
    kit.box((ex - .30, 7.50, 2.22), (ex + .30, 7.60, 2.80), DK)
    for i in range(3):
        c = ex + (i - 1) * .19; kit.box((c - .085, 7.56, 2.27), (c + .085, 8.02 - .05 * i * 0, 2.77), OD, taper=(.86, .97)); kit.box((c - .058, 7.95, 2.32), (c + .058, 8.035, 2.71), BK)
    # pylons, launchers, rocket pods
    for x, k in ((1.42, 0), (2.18, 1)):
        x *= sd; kit.box((x - .055, 4.75, 1.38), (x + .055, 5.75, 1.80), OD, taper=(1.35, 1.12)); kit.box((x - .075, 4.68, 1.33), (x + .075, 5.70, 1.42), DK, taper=(.8, .96))
        if k == 0:                                                                          # a rail for four missiles
            kit.box((x - .05, 4.62, 1.02), (x + .05, 5.72, 1.36), DK)
            for ox in (-.20, .20):
                for z in (1.235, .895): kit.box((x + ox - .03, 4.56, z - .02), (x + ox + .03, 5.80, z + .035), DK); kit.box((min(x, x + ox), 4.95, z), (max(x, x + ox), 5.10, z + .04), DK); kit.box((min(x, x + ox), 5.40, z), (max(x, x + ox), 5.52, z + .04), DK)
            kit.box((x - .045, 4.9, .88), (x + .045, 5.6, 1.05), DK)
        else:
            turn(kit, (x, 4.45, 1.10), (0, 1, 0), [(0, .205, OD), (.02, .213, OD), (1.35, .213, OD), (1.62, .150, DK), (1.62, .11, BK)], 28, OD)
            for q in (.32, .95): turn(kit, (x, 4.45 + q, 1.10), (0, 1, 0), [(0, .2165, DK), (.03, .2165, DK)], 28, DK, cap=False)
            P_ = [(0, 0)] + [(.085 * cos(a), .085 * sin(a)) for a in np.linspace(0, 2 * pi, 6, endpoint=False)] + [(.158 * cos(a), .158 * sin(a)) for a in np.linspace(0, 2 * pi, 12, endpoint=False)]
            for a, b in P_: kit.fan([(x + a + .031 * cos(t), 4.444, 1.10 + b + .031 * sin(t)) for t in np.linspace(0, 2 * pi, 10, endpoint=False)], True, BK)
            kit.box((x - .05, 4.9, 1.28), (x + .05, 5.6, 1.36), DK)
    kit.box((sd * 2.60 - .035, 4.55, 1.74), (sd * 2.60 + .035, 5.75, 1.86), DK)                # tip rail
    for z in (1.93, 1.67): kit.box((sd * 2.68 - .03, 4.62, z - .05), (sd * 2.68 + .03, 5.70, z + .05), DK)
    # main legs: trailing arm, shock strut, wheel
    w = V3(sd * 1.00, 4.10, .335); rod(kit, (sd * .42, 3.42, 1.02), w + V3(-sd * .17, 0, .02), .062, .055, 12, OD); rod(kit, (sd * .66, 4.02, 1.12), w + V3(-sd * .16, -.04, .05), .055, .055, 12, OD); rod(kit, (sd * .72, 3.98, .82), w + V3(-sd * .16, -.03, .06), .036, .036, 10, MT)
    beam(kit, (sd * .40, 3.42, 1.0), (sd * .62, 3.50, .84), .10, .10); turn(kit, w - V3(sd * .19, 0, 0), (sd, 0, 0), [(0, .05, DK), (.09, .05, DK)], 12)
    turn(kit, w - V3(sd * .11, 0, 0), (sd, 0, 0), [(0, .19, DK), (.005, .27, RB), (.035, .322, RB), (.08, .335, RB), (.14, .335, RB), (.185, .322, RB), (.215, .27, RB), (.215, .19, DK), (.17, .17, MT), (.17, .05, DK)], 28, RB)
    beam(kit, (sd * .62, 3.88, 1.02), (sd * .80, 4.02, .92), .34, .03, (0, 0, 1), OD)
    # step, grab rails and wire cutters
    rod(kit, (sd * .56, 2.95, 2.02), (sd * .63, 2.95, 2.02), .012, seg=6); rod(kit, (sd * .63, 2.95, 2.02), (sd * .63, 3.2, 2.05), .012, seg=6); rod(kit, (sd * .63, 3.2, 2.05), (sd * .56, 3.2, 2.05), .012, seg=6)
    beam(kit, (sd * .30, 9.2, 2.44), (sd * .27, 11.8, 2.40), .05, .05, col=DK) if sd > 0 else None        # the cover of the tail shaft lies on top
    kit.box((sd * .60 - .07, 10.7, 1.80), (sd * .60 + .07, 11.25, 2.05), DK) if sd < 0 else None
    # chaff box, warning sensors, lamps' housings, air data masts on the housings
    turn(kit, (sd * .47, 1.16, 1.82), (sd, -.6, .2), [(0, .055, OD), (.05, .055, OD), (.062, .04, LENS)], 12)
    rod(kit, (sd * 1.1, 5.2, 2.92), (sd * 1.1, 5.2, 3.18), .02, seg=8); rod(kit, (sd * 1.1, 5.2, 3.18), (sd * 1.36, 5.02, 3.22), .017, seg=8); turn(kit, (sd * 1.36, 5.02, 3.22), (0, -1, 0), [(-.05, .03), (.03, .035), (.09, .02)], 10)
    turn(kit, (sd * 2.66, 5.05, 1.89), (sd, 0, 0), [(0, .035), (.05, .025)], 8, RED if sd < 0 else (.02, .22, .06))
beam(kit, (0, 9.0, 2.44), (0, 12.9, 2.38), .16, .09, col=OD)
for s in np.arange(9.4, 12.9, .62): kit.box((-.092, s, 2.36), (.092, s + .03, 2.492), DK)
# tail wheel on its fork
rod(kit, (0, 13.75, 1.72), (0, 14.42, 1.28), .055, .045, 12); rod(kit, (0, 13.95, 1.98), (0, 14.38, 1.36), .035, seg=10, col=MT); beam(kit, (0, 14.36, 1.30), (0, 14.62, 1.14), .20, .04); turn(kit, (-.055, 14.62, 1.12), (1, 0, 0), [(0, .09, DK), (.004, .17, RB), (.025, .20, RB), (.085, .20, RB), (.106, .17, RB), (.11, .09, DK)], 22, RB)
# mast, mast radar with its thin seam, aerials, belly
turn(kit, (0, 4.90, 3.25), (0, 0, 1), [(0, .17), (.30, .135), (.32, .11, DK), (.86, .10, DK)], 18)
turn(kit, (0, 4.90, 4.12), (0, 0, 1), [(0, .10, DK), (.10, .11, DK), (.13, .33), (.17, .50), (.24, .60), (.33, .635), (.36, .628, DK), (.375, .637), (.44, .60), (.52, .48), (.57, .30), (.59, .10), (.592, .01)], 40)
def blade(p, x, s, z, h, c, t=.012, col=OD): plate(p, [(x, s, z), (x, s + c, z), (x, s + c * 1.05 + abs(h) * .25, z + h), (x, s + c * .45 + abs(h) * .25, z + h)], t, col)
blade(kit, 0, 6.9, 2.80, .30, .26); blade(kit, 0, 8.2, 1.06, -.26, .24); blade(kit, 0, 9.7, 1.20, -.20, .20); rod(kit, (0, 14.55, 4.70), (.0, 14.85, 5.75), .008, .003, 6, BK); kit.box((-.22, 6.6, .86), (.22, 7.7, 1.02), OD, taper=(1.15, 1.08)); rod(kit, (0, 7.75, .9), (0, 8.2, .86), .01, seg=6, col=BK)
beam(kit, (.02, 14.20, 4.74), (.02, 14.75, 4.74), .05, .05, col=DK); turn(kit, (.02, 14.86, 4.62), (0, 1, 0), [(0, .035), (.06, .028, WH)], 10)
# wire cutter above the windscreen, and the wiper
plate(kit, [(0, 2.42, 2.72), (0, 2.70, 2.76), (0, 2.62, 2.98), (0, 2.52, 2.98)], .02, DK)

# ---------- cockpit: flat windows in a frame, two seats behind each other ----------
SILL = T((1.40, 1.965), (2.2, 2.03), (3.0, 2.10), (4.12, 2.21)); SX = T((1.40, .37), (2.2, .485), (3.0, .53), (4.12, .565))
PF = dict(a=(.29, 1.40, 1.99), b=(.31, 2.34, 2.70), c=(.32, 2.98, 2.755), d=(.33, 3.32, 3.02), e=(.335, 4.10, 3.075))            # the shoulder line: foot of the windscreen, its top, the step, the rear windscreen, the end of the roof
side = lambda s: (float(SX(s)), s, float(SILL(s)))
gl = Part('glass', 'glass'); tub = kit
def pane(Q, n=4):                                                                           # four corners, slightly bulged so that it does not look like a mirror
    a, b, c, d = [V3(*q) for q in Q]; nn = np.cross(b - a, d - a); nn /= np.linalg.norm(nn); G = [[(a * (1 - u) + b * u) * (1 - w) + (d * (1 - u) + c * u) * w + nn * .012 * 16 * u * (1 - u) * w * (1 - w) for u in np.linspace(0, 1, n)] for w in np.linspace(0, 1, n)]; gl.grid(G)
W2, L3 = .050, .035
for sd in (1, -1):
    f = lambda q: (q[0] * sd, q[1], q[2]); A, B, C, D, E = [f(PF[k]) for k in 'abcde']; S = lambda s: f(side(s))
    if sd > 0: pane([(-A[0], A[1], A[2]), A, B, (-B[0], B[1], B[2])], 6); pane([(-C[0], C[1], C[2]), C, D, (-D[0], D[1], D[2])]); pane([(-B[0], B[1], B[2]), B, C, (-C[0], C[1], C[2])]); pane([(-D[0], D[1], D[2]), D, E, (-E[0], E[1], E[2])])
    for Q in ([S(1.40), S(2.72), C, B], [S(2.72), S(3.98), E, D]): pane(Q if sd > 0 else [Q[1], Q[0], Q[3], Q[2]])
    pane([S(1.40), B, A] + [A]) if sd > 0 else pane([S(1.40), A, A, B])
    pane([S(2.72), D, C, C]) if sd > 0 else pane([S(2.72), C, C, D])
    out_ = (sd, 0, .35)
    for a, b in ((A, B), (B, C), (C, D), (D, E), (S(1.40), S(2.2)), (S(2.2), S(3.0)), (S(3.0), S(4.10)), (S(1.40), A), (S(1.40), B), (S(2.72), C), (S(2.72), D), (S(3.98), E)): beam(kit, a, b, W2 if a is not S(1.40) else W2, L3, out_)
for k in 'abcde': x, s, z = PF[k]; beam(kit, (-x, s, z), (x, s, z), .055, .035, (0, .3, 1))
beam(kit, (0, 2.34, 2.715), (0, 2.98, 2.77), .05, .03); beam(kit, (0, 3.32, 3.035), (0, 4.1, 3.09), .05, .03)
rod(kit, (.05, 1.50, 2.06), (-.12, 2.05, 2.49), .009, seg=6, col=BK)
# inside: floor, walls, coamings, seats, two crew with helmets
IN, SEAT, SUIT, HELM = (.022, .023, .022), (.030, .034, .026), (.060, .066, .042), (.048, .050, .036)
for s0, s1, zf in ((1.55, 2.66, 1.62), (2.80, 4.06, 1.86)):
    kit.box((-.42, s0, zf), (.42, s1, zf + .04), IN); kit.box((-.34, s0 + .05, zf + .1), (.34, s0 + .32, zf + .52), BK, taper=(.8, .7))
    for x in (-.40, .34): kit.box((x, s0, zf), (x + .06, s1, zf + .44), IN)
    y = s1 - .30; kit.box((-.24, y - .34, zf + .12), (.24, y + .10, zf + .28), SEAT); kit.box((-.24, y + .02, zf + .2), (.24, y + .16, zf + .92), SEAT, taper=(.8, 1)); kit.box((-.13, y - .02, zf + .86), (.13, y + .12, zf + 1.06), SEAT)
    kit.box((-.19, y - .20, zf + .26), (.19, y + .02, zf + .72), SUIT, taper=(.92, .8)); turn(kit, (0, y - .10, zf + .70), (0, 0, 1), [(0, .07), (.08, .065)], 10, SUIT)
    turn(kit, (0, y - .11, zf + .76), (0, 0, 1), [(0, .085), (.04, .115), (.10, .132), (.16, .128), (.21, .095), (.235, .04), (.238, .005)], 16, HELM, e=(1, 1.12)); kit.box((-.085, y - .265, zf + .82), (.085, y - .20, zf + .92), BK, taper=(.8, .8))
    for x in (-1, 1): rod(kit, (x * .21, y - .10, zf + .62), (x * .26, y - .32, zf + .40), .052, .042, 8, SUIT); rod(kit, (x * .26, y - .32, zf + .40), (x * .13, y - .52, zf + .40), .042, .035, 8, SUIT); rod(kit, (x * .10, y - .16, zf + .30), (x * .15, y - .62, zf + .33), .075, .058, 8, SUIT)
kit.box((-.40, 2.70, 1.7), (.40, 2.76, 2.44), IN, taper=(.8, 1)); kit.box((-.42, 4.04, 1.9), (.42, 4.09, 3.0), IN, taper=(.72, 1))

# ---------- what turns: nose sensors, gun, both rotors ----------
kit.box((-.13, .55, 1.12), (.13, .86, 1.72), DK, taper=(.9, 1)); turn(kit, (0, .62, 1.78), (0, 0, 1), [(0, .19), (.10, .19)], 20, DK)
tads = Part('tads', 'kit', (0, .40, 1.40))
for sd, L in ((1, .36), (-1, .36)):                                                        # two drums on one axle: day camera with its laser on one side, night sensor on the other
    turn(tads, (sd * .05, .40, 1.40), (sd, 0, 0), [(0, .24, DK), (.02, .305), (.05, .318), (L - .05, .318), (L - .01, .295), (L, .24), (L + .012, .10, DK)], 30)
turn(tads, (0, .40, 1.40), (1, 0, 0), [(-.06, .275, DK), (.06, .275, DK)], 26, DK, cap=False)
def window(x, z, w, h, col, y=.075): tads.box((x - w - .018, y + .012, z - h - .018), (x + w + .018, y + .06, z + h + .018), DK); tads.box((x - w, y, z - h), (x + w, y + .03, z + h), col)
window(-.215, 1.40, .115, .145, AMB, .078); window(.215, 1.47, .085, .075, (.050, .022, .070), .085); window(.215, 1.315, .07, .055, (.012, .06, .045), .092)
turn(kit, (.02, .40, 1.86), (1, 0, 0), [(-.20, .07, DK), (-.19, .125), (-.15, .145), (.15, .145), (.19, .125), (.20, .07, DK)], 22); kit.box((-.10, .20, 1.79), (.10, .30, 1.93), DK); kit.box((-.075, .188, 1.81), (.075, .21, 1.91), LENS); kit.box((-.16, .34, 1.68), (.16, .54, 1.80), DK)
GZ = .60; mount = Part('mount', 'kit', (0, 2.72, GZ)); gun = Part('gun', 'kit', (0, 2.72, GZ))
turn(mount, (0, 2.72, .95), (0, 0, -1), [(0, .20, DK), (.07, .20, DK), (.10, .14, DK)], 20, DK)
for sd in (1, -1): beam(mount, (sd * .13, 2.72, .90), (sd * .13, 2.68, GZ - .06), .035, .16, (0, 1, 0), OD); beam(gun, (sd * .13, 2.70, GZ + .16), (sd * .07, 2.20, GZ + .03), .025, .05, (0, 0, 1), OD)
gun.box((-.095, 2.32, GZ - .10), (.095, 3.02, GZ + .11), DK, taper=(.8, .96)); gun.box((.09, 2.55, GZ - .06), (.17, 2.86, GZ + .07), DK); gun.box((-.075, 3.0, GZ - .07), (.075, 3.16, GZ + .07), BK)
turn(gun, (0, 2.34, GZ), (0, -1, 0), [(0, .055, DK), (.16, .052, DK), (.18, .032, DK), (.92, .026, DK), (.93, .042, DK), (1.06, .042, DK), (1.065, .020, BK), (1.0, .018, BK)], 14, DK)
for sd in (1, -1): rod(gun, (sd * .05, 2.36, GZ + .07), (sd * .03, 1.72, GZ + .04), .012, seg=6, col=DK)
beam(gun, (0, 1.76, GZ + .045), (0, 1.70, GZ - .045), .09, .03, (0, 1, 0), DK); 
for i in range(9): a = i / 8 * 1.5; q = V3(-.14 - .10 * sin(a * 2), 2.80 + .06 * a, GZ + .02 + .21 * a); gun.box(q - .034, q + .034, (.055, .05, .035))   # the chute of the rounds
HZ = 3.90
rot = Part('rotor', 'kit', (0, 4.90, HZ)); bl = Part('blades', 'kit', (0, 4.90, HZ))
turn(rot, (0, 4.90, HZ), (0, 0, 1), [(-.17, .12, DK), (-.16, .20, DK), (-.10, .24, DK), (.02, .26, DK), (.10, .24, DK), (.15, .16, DK), (.24, .15, DK)], 20, DK); turn(rot, (0, 4.90, HZ - .42), (0, 0, 1), [(0, .16, MT), (.03, .27, MT), (.08, .27, DK), (.11, .15, MT)], 20, MT)
CH, R0, R1 = .533, 1.15, 7.315; AF = np.array([0, .012, .05, .13, .28, .5, .75, 1.]); yf = 5 * .095 * (.2969 * np.sqrt(AF) - .126 * AF - .3516 * AF ** 2 + .2843 * AF ** 3 - .1036 * AF ** 4)
def wing(p, c, e, f, u, rows, col, tipc=None):                                              # a blade along e, its leading edge toward f. rows: radius, back of the leading edge, chord, thickness factor, twist
    for up in (1, -1): p.grid([[V3(*c) + e * r + f * (.25 * ch - lb - a * ch) * cos(tw) + u * ((.25 * ch - lb - a * ch) * sin(tw) + up * (q * ch * th + .0016)) for a, q in zip(AF, yf)] for r, lb, ch, th, tw in rows], flip=up < 0, col=np.array([[(tipc if tipc is not None and r > rows[-1][0] - .22 else (.05, .05, .048) if a < .06 else col) for a in AF] for r, *_ in rows]))
    r, lb, ch, th, tw = rows[-1]; Q = [V3(*c) + e * r + f * (.25 * ch - lb - a * ch) + u * (q * ch * th + .0016) for a, q in zip(AF, yf)]; Z_ = [V3(*c) + e * r + f * (.25 * ch - lb - a * ch) - u * (q * ch * th + .0016) for a, q in zip(AF, yf)]; p.fan(Q + Z_[::-1], col=tipc or col)
for i in range(4):
    a = radians(45 + 90 * i); e, f, u = V3(cos(a), sin(a), 0), V3(sin(a), -cos(a), 0), V3(0, 0, 1); c = V3(0, 4.90, HZ)                                   # seen from above it turns anticlockwise
    beam(rot, c + e * .18, c + e * .62, .16, .045, col=MT); beam(rot, c + e * .30, c + e * 1.02, .19, .13, col=DK); beam(rot, c + e * .95, c + e * 1.28, .15, .075, col=DK)
    for g in (1, -1): rod(rot, c + e * .66 + f * g * .13, c + e * 1.12 + f * g * .11, .035, seg=8, col=MT); turn(rot, c + e * .62 + f * g * .13, e, [(0, .05, DK), (.10, .05, DK)], 10)
    rod(rot, c + e * .46 + f * .16 - u * .02, c + e * .25 + f * .10 - u * .36, .018, seg=8, col=MT); turn(rot, c + e * .46 + f * .16 - u * .06, u, [(0, .035, DK), (.08, .035, DK)], 8)
    wing(bl, c, e, f, u, [(1.18, .10, .20, 1.9, .06), (1.5, .02, .40, 1.25, .075), (1.85, 0, CH, 1, .07), (3.2, 0, CH, 1, .045), (5, 0, CH, 1, .015), (6.72, 0, CH, 1, -.01), (6.98, .035, CH - .02, .9, -.012), (7.315, .17, CH - .13, .75, -.012)], (.026, .027, .025), (.30, .22, .03))
tail = Part('tail', 'kit', (-.48, 14.02, 4.12)); tc = V3(-.48, 14.02, 4.12); turn(tail, tc, (-1, 0, 0), [(-.10, .07, MT), (.02, .10, DK), (.16, .10, DK), (.19, .05, DK)], 14, DK)
for i, a in enumerate((0, 55, 180, 235)):                                                   # two pairs crossed like scissors, one a hand's breadth behind the other
    a = radians(a + 20); e, f, u = V3(0, cos(a), sin(a)), V3(0, -sin(a), cos(a)), V3(-1, 0, 0); c = tc + u * (.02 if i % 2 else .13); beam(tail, c + e * .05, c + e * .30, .07, .05, u, MT); wing(tail, c, e, f, u, [(.22, .03, .15, 1.5, .10), (.42, 0, .25, 1.1, .12), (1.0, 0, .25, 1, .08), (1.395, 0, .25, .85, .05)], (.026, .027, .025), (.30, .22, .03))

# ---------- missiles, each on its own ----------
stores = []
def missile(name, c, L, r, fins, col, nose, bands=(), nl=.12, seg=14):
    p = Part(name, 'kit', c); x, s, z = c; s0 = s - L / 2; turn(p, (x, s0, z), (0, 1, 0), [(0, r * .15, nose), (nl * .25, r * .62, nose), (nl * .6, r * .92, nose), (nl, r, nose), (nl + .002, r, col), (L, r, col), (L, r * .6, BK)], seg)
    for a, w, q in bands: turn(p, (x, s0 + a, z), (0, 1, 0), [(0, r * 1.012, q), (w, r * 1.012, q)], seg, q, cap=False)
    for at, ch, sp, sw in fins:
        for i in range(4): a = radians(45 + 90 * i); e = V3(cos(a), 0, sin(a)); o = V3(x, s0 + at, z); plate(p, [o + e * r * .9, o + V3(0, ch, 0) + e * r * .9, o + V3(0, ch, 0) + e * (r + sp), o + V3(0, sw, 0) + e * (r + sp)], .008, col)
    stores.append(p); return p
n = 0
for sd in (-1, 1):
    for z in (.80, 1.14):
        for ox in (-.20, .20): missile(f'agm{n}', (sd * 1.42 + ox, 5.12, z), 1.63, .089, ((.42, .16, .055, .07), (1.28, .30, .07, .12)), (.085, .088, .070), (.022, .026, .030), ((.30, .03, (.30, .22, .03)), (1.0, .03, (.12, .06, .03)))); n += 1
n = 0
for sd in (-1, 1):
    for z in (1.93, 1.67): missile(f'aam{n}', (sd * 2.775, 5.08, z), 1.52, .035, ((.16, .05, .045, .02), (1.36, .09, .06, .04)), (.30, .31, .29), (.03, .035, .04), ((.24, .03, (.30, .22, .03)),), .07, 10); n += 1
for sd in (-1, 1):                                                                          # the noses of the rockets, one mesh per pod
    p = Part(f'rkt{0 if sd < 0 else 1}', 'kit', (sd * 2.18, 4.45, 1.10))
    for a, b in P_: turn(p, (sd * 2.18 + a, 4.34, 1.10 + b), (0, 1, 0), [(0, .005), (.04, .015), (.11, .026), (.20, .026)], 7, (.10, .105, .08), cap=False)
    stores.append(p)

# ---------- put it together ----------
root = bpy.data.objects.new('apache', None); bpy.context.scene.collection.objects.link(root)
objs = [p.build(mats, parent=root, angle=40) for p in (body, kit, gl, tads, mount, gun, rot, bl, tail, *stores)]
o = objs[0]; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=radians(62), island_margin=.003, area_weight=.3, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
print('TRIS', sum(len(p.vertices) - 2 for q in objs for p in q.data.polygons), [(q.name, sum(len(p.vertices) - 2 for p in q.data.polygons)) for q in objs[:9]])
bpy.ops.wm.save_as_mainfile(filepath=out + '/apache.blend')
