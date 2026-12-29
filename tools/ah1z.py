# Builds the AH-1Z Viper from stations: 13.9 m of slim body, four blades of 7.32 m, 17.7 m with the rotors turning. blender -b --factory-startup -P tools/ah1z.py -- out_dir
# s = metres back from the tip of the nose, z = metres above the ground it stands on, x = metres to the right.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mesh; from mesh import *; from heli_kit import *; import heli_kit
mesh.S0 = 4.60; mesh.ZO = -1.95                      # the origin: under the mast, at the height of the shoulders
out = sys.argv[sys.argv.index('--') + 1]; os.makedirs(out, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True)
mats = {n: bpy.data.materials.new(n) for n in ('skin', 'kit', 'glass')}
GR, LG, IN, OL, HF_ = (.112, .122, .123), (.235, .245, .245), (.022, .023, .023), (.085, .088, .070), (.060, .066, .068)       # the greys of the body, dark inside, the missiles' olive, dark grey
# ---------- the hull: hardly wider than the shoulders of the crew, open under the canopy
HULL = [(.40, 1.24, 1.60, .10, .20, .12, 1.32, 1.52), (.55, 1.10, 1.665, .18, .31, .20, 1.24, 1.55), (.80, .98, 1.70, .25, .40, .27, 1.16, 1.58), (1.10, .88, 1.73, .30, .46, .37, 1.10, 1.60), (1.6, .82, 1.78, .33, .49, .43, 1.06, 1.62), (2.4, .78, 1.90, .34, .52, .47, 1.04, 1.70), (3.2, .76, 2.04, .34, .54, .49, 1.04, 1.80), (3.95, .76, 2.20, .35, .55, .49, 1.05, 1.92), (5.0, .76, 2.34, .36, .56, .46, 1.06, 2.02), (6.0, .82, 2.36, .35, .55, .42, 1.12, 2.02), (6.8, .97, 2.35, .29, .47, .35, 1.26, 2.02), (7.6, 1.19, 2.35, .21, .36, .26, 1.45, 2.06), (8.6, 1.42, 2.37, .16, .29, .19, 1.64, 2.13), (10, 1.64, 2.39, .13, .245, .15, 1.79, 2.21), (12, 1.89, 2.43, .09, .185, .10, 1.99, 2.30), (13.2, 2.05, 2.47, .04, .10, .05, 2.13, 2.38)]
A_ = np.array(HULL); HF = [spline(A_[:, 0], A_[:, i]) for i in range(1, 8)]; body = Part('body', 'skin'); G = []
ST = np.unique(np.round(np.concatenate([np.linspace(.40, 1.06, 9), np.linspace(1.06, 3.92, 17), np.linspace(3.92, 8, 18), np.linspace(8, 13.2, 12)]), 4))
for s in ST: zb, zt, wb, wm, wt, z1, z2 = [float(f(s)) for f in HF]; G.append(ring([(0, zb), (wb, zb), (wm, z1), (wm - .01, z2), (wt, zt), (0, zt)], (.16, .26, .30, .05), s, 7))
m = len(G[0]); h = m // 2; body.grid(G, close=True, keep=[[not (1.05 < (ST[i] + ST[i + 1]) / 2 < 3.92 and j in (h - 1, h)) for j in range(m)] for i in range(len(ST) - 1)]); body.fan(G[0], True); body.fan(G[-1])
# the deck in front of the canopy closes the nose; the pylon under the mast, falling away between the engines to the tail
loft(body, [(3.80, 2.10, 2.78, .40, .45, .30, 2.20, 2.56), (4.0, 2.10, 2.96, .42, .48, .31, 2.22, 2.66), (4.35, 2.10, 3.17, .42, .50, .30, 2.24, 2.78), (4.8, 2.10, 3.24, .42, .50, .28, 2.26, 2.82), (5.4, 2.10, 3.18, .40, .46, .25, 2.26, 2.80), (6.2, 2.10, 3.00, .34, .38, .21, 2.24, 2.70), (7.0, 2.12, 2.78, .27, .31, .17, 2.24, 2.56), (7.8, 2.16, 2.56, .20, .23, .12, 2.24, 2.44), (8.6, 2.22, 2.42, .12, .14, .07, 2.27, 2.36)], 30, 6, (.10, .16, .22, .18))
for sd in (1, -1):                                   # the engines, each in its own long cowling against the pylon
    loft(body, [(4.62, 2.18, 2.78, .15, .24, .16, 2.30, 2.64), (4.80, 2.10, 2.86, .20, .30, .20, 2.26, 2.70), (5.2, 2.06, 2.90, .22, .33, .22, 2.24, 2.73), (5.9, 2.06, 2.90, .22, .33, .22, 2.24, 2.73), (6.5, 2.10, 2.86, .20, .30, .20, 2.26, 2.70), (6.86, 2.18, 2.78, .16, .25, .16, 2.32, 2.64)], 16, 6, (.16, .2, .2, .16), cx=sd * .56)
    loft(body, [(1.55, .98, 1.52, .04, .07, .04, 1.08, 1.42), (1.8, .92, 1.56, .07, .12, .07, 1.04, 1.44), (3.0, .90, 1.56, .08, .14, .08, 1.04, 1.44), (3.7, .94, 1.52, .06, .11, .06, 1.06, 1.42), (3.95, 1.0, 1.46, .02, .04, .02, 1.10, 1.38)], 10, 4, (.05, .06, .06, .05), cx=sd * .49)       # the cheeks over the ammunition
    # wings: short, thick, level, a rail at each tip
    body.fin(((sd * .40, 4.22, 1.80), 1.26, .20), ((sd * 2.20, 4.40, 1.80), .98, .13), (0, 0, 1), n=16, k=7, blunt=.010)
    # tailplane with its two end plates
    body.fin(((sd * .10, 10.02, 2.08), .74, .085), ((sd * 1.22, 10.10, 2.08), .62, .06), (0, 0, 1), n=12, k=5, blunt=.008); body.fin(((sd * 1.225, 10.14, 1.78), .52, .04), ((sd * 1.225, 10.02, 2.12), .74, .045), (1, 0, 0), n=10, k=3, blunt=.008); body.fin(((sd * 1.225, 10.02, 2.12), .74, .045), ((sd * 1.225, 10.30, 2.56), .46, .035), (1, 0, 0), n=10, k=3, blunt=.008)
# the fin, swept hard, and the small one under the tail
for a, b in ((((0, 11.80, 2.28), 1.42, .15), ((0, 12.30, 2.75), 1.16, .14)), (((0, 12.30, 2.75), 1.16, .14), ((0, 13.32, 3.92), .72, .11)), (((0, 12.48, 2.12), .74, .07), ((0, 12.86, 1.66), .40, .045))): body.fin(a, b, (1, 0, 0), n=16, k=7, blunt=.012)

# ---------- everything small that never moves
kit = Part('kit', 'kit'); PX, HX = 1.12, 1.74; PZ, MZ = 1.23, 1.18
P_ = [(0, 0)] + [(.062 * cos(a), .062 * sin(a)) for a in np.linspace(0, 2 * pi, 6, endpoint=False)] + [(.128 * cos(a), .128 * sin(a)) for a in np.linspace(0, 2 * pi, 12, endpoint=False)]
for sd in (1, -1):
    X = lambda a, b: (min(sd * a, sd * b), max(sd * a, sd * b))
    # air intake with its screen, the exhaust turned out and up, its hot inside
    turn(kit, (sd * .56, 4.64, 2.47), (0, -1, 0), [(-.05, .27, GR), (.05, .262, GR), (.07, .235, GR), (.06, .20, BK), (-.02, .19, BK)], 26, GR, e=(.92, 1.1)); turn(kit, (sd * .56, 4.68, 2.47), (0, -1, 0), [(0, .11, DK), (.06, .10, DK), (.11, .05, DK), (.12, .01, DK)], 14, DK)
    ax = V3(sd * .62, .72, .22); turn(kit, (sd * .60, 6.72, 2.48), ax, [(0, .24, GR), (.18, .235, GR), (.36, .225, HF_), (.56, .235, HF_), (.58, .22, MT), (.56, .20, BK), (.34, .17, BK)], 26, GR, e=(1, 1.18))
    for i in range(3): turn(kit, V3(sd * .60, 6.72, 2.48) + ax / np.linalg.norm(ax) * (.24 + i * .10), ax, [(0, .238, DK), (.02, .238, DK)], 26, DK, cap=False, e=(1, 1.18))
    # pylons: rockets inside, tank killers outside, two missiles at each tip, one over and one under the rail
    x0, x1 = X(PX - .05, PX + .05); kit.box((x0, 4.55, 1.50), (x1, 5.28, 1.76), GR, taper=(1.3, 1.12)); turn(kit, (sd * PX, 4.18, PZ), (0, 1, 0), [(0, .175, LG), (.015, .200, LG), (1.40, .200, LG), (1.56, .18, LG), (1.56, .15, DK), (1.5, .14, BK)], 28, LG)
    for q in (.36, .92): turn(kit, (sd * PX, 4.18 + q, PZ), (0, 1, 0), [(0, .204, MT), (.03, .204, MT)], 28, MT, cap=False)
    for a, b in P_: kit.fan([(sd * PX + a + .0325 * cos(t), 4.174, PZ + b + .0325 * sin(t)) for t in np.linspace(0, 2 * pi, 10, endpoint=False)], True, BK)
    x0, x1 = X(HX - .05, HX + .05); kit.box((x0, 4.60, 1.46), (x1, 5.22, 1.76), GR, taper=(1.3, 1.1)); kit.box((sd * HX - .11, 4.42, 1.36), (sd * HX + .11, 5.46, 1.47), HF_, taper=(.7, .96)); kit.box((sd * HX - .035, 4.46, .92), (sd * HX + .035, 5.40, 1.37), HF_)
    for z in (1.31, 1.00):
        for ox in (-.17, .17): kit.box((sd * HX + min(0, ox), 4.70, z + .06), (sd * HX + max(0, ox), 4.78, z + .10), HF_); kit.box((sd * HX + ox - .03, 4.42, z + .085), (sd * HX + ox + .03, 5.52, z + .125), HF_)
    kit.box((sd * 2.24 - .045, 4.18, 1.745), (sd * 2.24 + .045, 5.62, 1.855), HF_); 
    for q in (.005, -.055): beam(kit, (sd * 2.24, 4.40, 1.80 + (1 if q > 0 else -1) * .068), (sd * 2.24, 5.50, 1.80 + (1 if q > 0 else -1) * .068), .05, .03, (0, 0, 1), DK)
    turn(kit, (sd * 2.20, 4.42, 1.80), (sd * .5, -1, 0), [(0, .04, GR), (.05, .036, GR), (.09, .015, RED if sd < 0 else (.02, .22, .06))], 10)
    # skids: tubes with turned-up toes, two arched legs in fairings, a step
    SK = [(sd * 1.10, 1.62, .40), (sd * 1.10, 1.76, .22), (sd * 1.10, 2.0, .09), (sd * 1.10, 2.35, .05), (sd * 1.10, 5.30, .05), (sd * 1.10, 5.42, .07)]
    for a, b in zip(SK, SK[1:]): rod(kit, a, b, .048, seg=10, col=HF_)
    kit.box((sd * 1.10 - .03, 2.6, .0), (sd * 1.10 + .03, 5.0, .03), DK)
    for s in (2.62, 4.72):
        L = [(sd * .20, s, .80), (sd * .55, s, .74), (sd * .86, s, .56), (sd * 1.04, s, .30), (sd * 1.10, s, .06)]
        for a, b in zip(L, L[1:]): d = V3(*b) - V3(*a); beam(kit, a, V3(*b) + d * .04, .16, .055, V3(-d[2], 0, d[0]) * sd, GR)
        turn(kit, (sd * 1.10, s - .10, .05), (0, 1, 0), [(0, .058, DK), (.20, .058, DK)], 10, DK)
    rod(kit, (sd * .52, 3.05, 1.20), (sd * .66, 3.05, 1.17), .014, seg=6, col=DK); rod(kit, (sd * .66, 3.05, 1.17), (sd * .66, 3.30, 1.17), .014, seg=6, col=DK); rod(kit, (sd * .66, 3.30, 1.17), (sd * .52, 3.30, 1.20), .014, seg=6, col=DK)
    # warning sensors on the nose and tail, flare boxes on the flank, hand holds
    turn(kit, (sd * .34, .66, 1.52), (sd, -.75, .1), [(0, .05, GR), (.05, .05, GR), (.065, .036, LENS)], 12); x0, x1 = X(.40, .565); kit.box((x0, 6.05, 1.42), (x1, 6.62, 1.74), HF_, taper=(.9, .95))
    for i in range(5):
        for j in range(2): x0, x1 = X(.52, .575); kit.box((x0, 6.09 + i * .102, 1.46 + j * .13), (x1, 6.165 + i * .102, 1.56 + j * .13), (.09, .088, .07))
    turn(kit, (sd * .20, 11.95, 2.30), (sd, .8, 0), [(0, .045, GR), (.05, .045, GR), (.06, .03, LENS)], 10); rod(kit, (sd * .30, 9.6, 2.36), (sd * .22, 11.9, 2.42), .004, .004, 4, BK, cap=False)
# the cover of the tail shaft, aerials, lamps, the wire cutters over the roof and under the chin
beam(kit, (0, 8.3, 2.42), (0, 12.1, 2.46), .13, .07, col=GR)
for s in np.arange(8.6, 12.0, .56): kit.box((-.074, s, 2.40), (.074, s + .028, 2.50), HF_)
turn(kit, (0, 4.60, 3.18), (0, 0, 1), [(0, .20, GR), (.10, .15, GR), (.12, .11, DK), (.50, .10, DK)], 20, GR); blade(kit, 0, 6.0, 3.02, .20, .22, col=GR); blade(kit, 0, 7.3, 1.12, -.22, .24, col=GR); blade(kit, 0, 9.1, 1.52, -.16, .20, col=GR); turn(kit, (0, 9.2, 2.45), (0, 0, 1), [(0, .06, GR), (.05, .055, GR), (.07, .02, RED)], 12, GR); turn(kit, (0, 3.4, .77), (0, 0, -1), [(0, .06, GR), (.04, .055, GR), (.07, .02, RED)], 12, GR)
plate(kit, [(0, 3.45, 2.80), (0, 3.80, 2.80), (0, 3.68, 3.06), (0, 3.55, 3.08)], .02, DK); plate(kit, [(0, .98, .92), (0, 1.12, .90), (0, .96, .66), (0, .88, .66)], .02, DK)
rod(kit, (0, 13.93, 3.90), (0, 14.02, 3.90), .03, .02, 8, WH); kit.box((-.06, 13.35, 3.90), (.06, 13.98, 3.955), GR, taper=(.5, .9)); rod(kit, (.02, 13.3, 3.93), (.02, 13.55, 4.32), .006, .003, 6, BK)
turn(kit, (0, 7.05, 2.74), (0, 0, 1), [(0, .11, GR), (.09, .11, GR), (.11, .13, DK), (.24, .13, (.10, .02, .018)), (.30, .10, DK), (.33, .02, DK)], 18, DK)                                    # the infra-red jammer
for s, z in ((1.02, 1.725),): rod(kit, (.10, s, z), (-.10, s + .42, z + .34), .008, seg=6, col=BK)
rod(kit, (.30, 1.0, 1.66), (.34, .62, 1.80), .012, .008, 6, DK); rod(kit, (.34, .62, 1.80), (.34, .42, 1.80), .012, .006, 6, MT)

# ---------- the canopy: flat plates in slim frames, one long line from the nose to the pylon
SILL = lambda s: float(HF[1](s)) - .012; SX = lambda s: float(HF[4](s)) - .012; side = lambda s: (SX(s), s, SILL(s))
PF = dict(a=(.27, 1.06, 1.725), b=(.275, 1.74, 2.27), c=(.300, 2.44, 2.53), d=(.315, 2.92, 2.72), e=(.315, 3.86, 2.79)); gl = Part('glass', 'glass'); FRM = (.070, .076, .078)
def pane(Q, n=5, puff=.018):
    a, b, c, d = [V3(*q) for q in Q]; nn = np.cross(b - a, d - a); nn /= np.linalg.norm(nn); gl.grid([[(a * (1 - u) + b * u) * (1 - w) + (d * (1 - u) + c * u) * w + nn * puff * 16 * u * (1 - u) * w * (1 - w) for u in np.linspace(0, 1, n)] for w in np.linspace(0, 1, n)])
for sd in (1, -1):
    f = lambda q: (q[0] * sd, q[1], q[2]); A, B, C, D, E = [f(PF[k]) for k in 'abcde']; S = lambda s: f(side(s))
    if sd > 0:
        for P, Q in ((A, B), (B, C), (C, D), (D, E)): pane([(-P[0], *P[1:]), P, Q, (-Q[0], *Q[1:])], puff=.010)
    for Q in ([S(1.08), S(2.52), C, B], [S(2.52), S(3.90), E, D]): pane(Q if sd > 0 else [Q[1], Q[0], Q[3], Q[2]], 6, .045)
    for Q in ([S(1.08), B, A], [S(2.52), D, C]): gl.fan([V3(*q) for q in Q], sd < 0)
    for a, b in ((A, B), (B, C), (C, D), (D, E), (S(1.08), S(1.8)), (S(1.8), S(2.6)), (S(2.6), S(3.3)), (S(3.3), S(3.92)), (S(1.08), A), (S(1.08), B), (S(2.52), C), (S(2.52), D), (S(3.90), E)): beam(kit, a, b, .046, .034, (sd, 0, .35), FRM)
for k in 'abcde': x, s, z = PF[k]; beam(kit, (-x, s, z), (x, s, z), .05, .034, (0, .3, 1), FRM)
SEAT, SUIT, HELM = (.032, .034, .030), (.072, .078, .058), (.055, .060, .060)
kit.box((-.44, 1.06, 1.20), (.44, 3.90, 1.24), IN)
for sd in (1, -1):
    for a, b in zip(np.linspace(1.09, 3.90, 7), np.linspace(1.09, 3.90, 7)[1:]): W = [V3(sd * (SX(q) - .035), q, z) for q, z in ((a, 1.22), (b, 1.22), (b, SILL(b) - .01), (a, SILL(a) - .01))]; plate(kit, W, .012, IN)
for s0, s1, zf in ((1.22, 2.36, 1.22), (2.60, 3.78, 1.60)):
    kit.box((-.38, s0, zf - .06), (.38, s1, zf), IN); kit.box((-.31, s0 + .06, zf + .1), (.31, s0 + .32, zf + (.40 if s0 < 2 else .56)), BK, taper=(.85, .6)); y = s1 - .30; kit.box((-.24, y - .34, zf + .10), (.24, y + .10, zf + .26), SEAT); kit.box((-.24, y + .02, zf + .2), (.24, y + .15, zf + .88), SEAT, taper=(.8, 1)); kit.box((-.13, y - .02, zf + .82), (.13, y + .12, zf + 1.00), SEAT)
    for x in (-.13, .13): kit.box((x - .10, s0 + .325, zf + .20), (x + .10, s0 + .335, zf + .36), (.012, .05, .045))
    kit.box((-.19, y - .20, zf + .24), (.19, y + .02, zf + .68), SUIT, taper=(.92, .8)); turn(kit, (0, y - .10, zf + .66), (0, 0, 1), [(0, .07), (.08, .065)], 10, SUIT); turn(kit, (0, y - .11, zf + .70), (0, 0, 1), [(0, .085), (.04, .118), (.10, .136), (.16, .130), (.21, .096), (.235, .04), (.238, .005)], 16, HELM, e=(1, 1.12)); kit.box((-.09, y - .275, zf + .77), (.09, y - .20, zf + .87), BK, taper=(.8, .8))
    for x in (-1, 1): rod(kit, (x * .21, y - .10, zf + .58), (x * .26, y - .32, zf + .38), .052, .042, 8, SUIT); rod(kit, (x * .26, y - .32, zf + .38), (x * .27, y - .54, zf + .36), .042, .035, 8, SUIT); rod(kit, (x * .10, y - .16, zf + .28), (x * .15, y - .62, zf + .30), .075, .058, 8, SUIT)
kit.box((-.42, 2.44, 1.24), (.42, 2.50, 2.02), IN, taper=(.86, 1)); kit.box((-.44, 3.84, 1.6), (.44, 3.89, 2.72), IN, taper=(.68, 1))

# ---------- what turns: the big ball of the target sight, the three-barrelled gun, both rotors
turn(kit, (0, .36, 1.60), (0, 0, -1), [(-.03, .17, GR), (.0, .20, GR), (.06, .205, HF_), (.09, .19, DK)], 26, GR); TZ = 1.28
tads = Part('tads', 'kit', (0, .32, TZ)); turn(tads, (0, .32, 1.54), (0, 0, -1), [(0, .19, HF_), (.05, .215, GR), (.10, .215, GR)], 28, GR)
turn(tads, (0, .32, TZ), (1, 0, 0), [(-.262, .12, HF_), (-.258, .20, GR), (-.235, .245, GR), (-.18, .262, GR), (.18, .262, GR), (.235, .245, GR), (.258, .20, GR), (.262, .12, HF_)], 32, GR); tads.box((-.175, .045, TZ - .14), (.175, .30, TZ + .15), HF_, taper=(.96, 1))
def window(x, z, w, h, col): tads.box((x - w - .012, .036, z - h - .012), (x + w + .012, .06, z + h + .012), DK); tads.box((x - w, .030, z - h), (x + w, .05, z + h), col)
window(-.045, TZ + .012, .095, .105, (.09, .040, .016)); window(.115, TZ + .065, .035, .045, (.050, .022, .070)); window(.115, TZ - .055, .035, .045, (.012, .045, .040))
GZ, GS = .70, 1.42; mount = Part('mount', 'kit', (0, GS, GZ)); gun = Part('gun', 'kit', (0, GS, GZ)); turn(kit, (0, GS, .93), (0, 0, -1), [(0, .30, GR), (.08, .30, GR)], 26, GR); turn(mount, (0, GS, .85), (0, 0, -1), [(0, .285, DK), (.02, .29, GR), (.10, .28, GR), (.13, .20, HF_)], 26, GR)
for sd in (1, -1): beam(mount, (sd * .15, GS, .76), (sd * .15, GS - .02, GZ - .10), .04, .20, (0, 1, 0), GR)
gun.box((-.115, GS - .24, GZ - .11), (.115, GS + .36, GZ + .10), HF_, taper=(.85, .96)); turn(gun, (0, GS - .22, GZ), (0, -1, 0), [(0, .095, DK), (.10, .085, DK), (.12, .065, DK), (.20, .062, DK)], 18, DK)
for i in range(3): a = pi / 2 + i * 2 * pi / 3; rod(gun, (cos(a) * .040, GS - .38, GZ + sin(a) * .040), (cos(a) * .040, GS - 1.46, GZ + sin(a) * .040), .0165, .0145, 9, BK)
for s, r in ((-.72, .066), (-1.08, .063), (-1.40, .064)): turn(gun, (0, GS + s, GZ), (0, -1, 0), [(0, .03, DK), (.004, r, DK), (.034, r, DK), (.04, .03, DK)], 16, DK)
for i in range(8): a = i / 7; gun.box(V3(.13 + .08 * sin(a * pi), GS + .10 + .02 * a, GZ - .04 + .20 * a) - .034, V3(.13 + .08 * sin(a * pi), GS + .10 + .02 * a, GZ - .04 + .20 * a) + .034, (.055, .05, .035))
HZ, up = 3.86, V3(0, 0, 1); c = V3(0, 4.60, HZ); rot = Part('rotor', 'kit', tuple(c)); bl = Part('blades', 'kit', tuple(c)); TIP = (.30, .22, .03)
turn(rot, c, up, [(-.20, .12, DK), (-.18, .17, DK), (.10, .17, DK), (.13, .20, MT), (.18, .20, MT), (.20, .12, DK), (.27, .10, DK), (.29, .02, DK)], 20, DK); turn(rot, c - up * .42, up, [(0, .15, MT), (.03, .26, MT), (.08, .26, DK), (.11, .14, MT)], 20, MT)
for i in range(4):                                                                          # two pairs of blades on two crossed yokes, one a little over the other; from above it turns anticlockwise
    a = radians(45 + 90 * i); e, f = V3(cos(a), sin(a), 0), V3(sin(a), -cos(a), 0); q = c + up * (.055 if i % 2 else -.055)
    beam(rot, q + e * .10, q + e * .74, .30, .055, col=HF_); beam(rot, q + e * .70, q + e * 1.42, .19, .05, col=HF_); turn(rot, q + e * .60, e, [(0, .085, DK), (.05, .13, DK), (.20, .135, GR), (.62, .115, GR), (.86, .085, GR), (.90, .06, DK)], 16, GR, e=(1.35, .8))
    rod(rot, q + e * .62 + f * .20, c + e * .22 + f * .16 - up * .38, .018, seg=8, col=MT); beam(rot, q + e * .70 + f * .06, q + e * .62 + f * .22, .07, .045, col=DK)
    for g in (1, -1): rod(rot, q + e * .30 + f * g * .12, q + e * .68 + f * g * .10 , .030, seg=8, col=MT)
    wing(bl, c + up * (.035 if i % 2 else -.035), e, f, up, [(1.36, .10, .24, 1.7, .07), (1.75, .02, .50, 1.2, .08), (2.2, 0, .62, 1, .075), (4, 0, .62, 1, .035), (6.0, 0, .60, 1, .005), (6.75, .0, .56, 1, -.01), (7.10, .10, .42, .9, -.012), (7.315, .25, .24, .8, -.012)], (.050, .054, .055), TIP)
tc = V3(.34, 13.55, 3.55); turn(kit, (.02, 13.55, 3.55), (1, 0, 0), [(0, .15, GR), (.10, .14, GR), (.18, .09, GR), (.22, .055, DK), (.30, .05, DK)], 18, GR); tail = Part('tail', 'kit', tuple(tc)); turn(tail, tc, (1, 0, 0), [(-.08, .07, MT), (.0, .11, DK), (.14, .11, DK), (.18, .05, DK)], 14, DK)
for i in range(4): a = radians(90 * i + 25); e, f, u = V3(0, cos(a), sin(a)), V3(0, sin(a), -cos(a)), V3(1, 0, 0); q = tc + u * (.03 if i % 2 else .10); beam(tail, q + e * .05, q + e * .34, .10, .05, u, MT); wing(tail, q, e, f, u, [(.24, .03, .17, 1.5, .10), (.46, 0, .28, 1.1, .12), (1.1, 0, .28, 1, .08), (1.475, 0, .28, .85, .05)], (.050, .054, .055), TIP)

# ---------- what is fired
n = 0
for sd in (-1, 1):
    for z in (1.00, 1.31):
        for ox in (-.17, .17): missile(f'agm{n}', (sd * HX + ox, 4.94, z), 1.63, .089, ((.42, .16, .05, .07), (1.28, .30, .06, .12)), OL, (.022, .026, .030), ((.30, .03, (.30, .22, .03)), (1.0, .03, (.12, .06, .03)))); n += 1
n = 0
for sd in (-1, 1):
    for z in (1.955, 1.645): missile(f'aam{n}', (sd * 2.24, 4.86, z), 2.90, .0635, ((.34, .22, .15, .20), (2.38, .50, .19, .22)), (.40, .41, .405), (.035, .038, .045), ((.62, .04, (.30, .22, .03)), (1.5, .03, (.12, .06, .03))), .16, 12); n += 1
for sd in (-1, 1):
    p = Part(f'rkt{0 if sd < 0 else 1}', 'kit', (sd * PX, 4.18, PZ))
    for a, b in P_: turn(p, (sd * PX + a, 4.07, PZ + b), (0, 1, 0), [(0, .005), (.04, .015), (.11, .028), (.20, .028)], 7, (.13, .13, .10), cap=False)
    heli_kit.stores.append(p)
# ---------- put it together
root = bpy.data.objects.new('ah1z', None); bpy.context.scene.collection.objects.link(root); objs = [p.build(mats, parent=root, angle=40) for p in (body, kit, gl, tads, mount, gun, rot, bl, tail, *heli_kit.stores)]
o = objs[0]; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=radians(62), island_margin=.003, area_weight=.3, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
print('TRIS', sum(len(p.vertices) - 2 for q in objs for p in q.data.polygons), [(q.name, sum(len(p.vertices) - 2 for p in q.data.polygons)) for q in objs[:9]])
g3 = lambda x, s, z: tuple(round(float(v), 3) for v in (x, z + mesh.ZO, s - mesh.S0)); print('GAME', dict(main=g3(*c), tail=g3(*tc), gun=g3(0, GS, GZ), pod=g3(PX, 4.12, PZ), aam=g3(2.24, 3.4, 1.8), agm=g3(HX, 4.1, 1.155), exhaust=g3(.98, 7.15, 2.62), light=g3(2.27, 4.33, 1.8), pilot=g3(0, 3.25, 2.42), gunner=g3(0, 1.83, 2.04), ground=mesh.ZO))
bpy.ops.wm.save_as_mainfile(filepath=out + '/ah1z.blend')
