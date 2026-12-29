# Builds the Mi-24V from stations: 17.5 m long, five blades of 8.65 m, tail rotor on the left. blender -b --factory-startup -P tools/mi24.py -- out_dir
# s = metres back from the nose glass, z = metres above the ground it stands on, x = metres to the right.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mesh; from mesh import *; from heli_kit import *; import heli_kit
mesh.S0 = 5.70; mesh.ZO = -2.10                      # the origin: under the mast, at the height of the shoulders
out = sys.argv[sys.argv.index('--') + 1]; os.makedirs(out, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True)
mats = {n: bpy.data.materials.new(n) for n in ('skin', 'kit', 'glass')}
GN, SKY, TQ, SV, CB = (.070, .071, .048), (.20, .23, .25), (.080, .185, .180), (.21, .215, .21), (.115, .135, .120)        # green paint, blue belly, the cockpit's turquoise, silver pods, the cabin's lining
# ---------- the hull, with a real opening on each side for the cabin doors
HULL = [(.0, .92, 1.06, .06, .16, .08, .95, 1.03), (.04, .85, 1.11, .14, .27, .16, .91, 1.06), (.14, .80, 1.17, .24, .38, .27, .89, 1.10), (.4, .73, 1.27, .34, .51, .40, .87, 1.17), (.8, .66, 1.40, .42, .62, .48, .86, 1.26), (1.2, .62, 1.54, .48, .70, .52, .86, 1.37), (1.6, .60, 1.70, .50, .76, .54, .86, 1.50), (2.0, .60, 1.86, .52, .81, .56, .86, 1.62), (2.6, .60, 2.08, .54, .87, .58, .88, 1.78), (3.2, .60, 2.36, .56, .90, .58, .88, 1.95),
    (3.91, .57, 2.66, .60, .93, .60, .90, 2.10), (4.5, .55, 2.86, .61, .94, .62, .92, 2.18), (5.16, .53, 2.92, .62, .94, .62, .92, 2.22), (7.0, .49, 2.94, .60, .94, .62, .92, 2.24), (7.6, .52, 2.94, .52, .94, .60, .95, 2.26), (8.2, .66, 2.94, .44, .90, .56, 1.05, 2.30), (8.8, .84, 2.93, .38, .83, .50, 1.20, 2.35), (9.5, 1.12, 2.92, .28, .71, .42, 1.50, 2.42), (10.2, 1.42, 2.92, .22, .57, .33, 1.74, 2.46), (11, 1.60, 2.92, .20, .50, .29, 1.90, 2.50), (12.5, 1.88, 2.94, .13, .39, .21, 2.10, 2.56), (14, 2.16, 2.96, .08, .28, .13, 2.32, 2.66), (15.2, 2.39, 2.95, .05, .17, .08, 2.50, 2.76), (16.0, 2.53, 2.86, .02, .06, .03, 2.60, 2.78)]
A_ = np.array(HULL); HF = [spline(A_[:, 0], A_[:, i]) for i in range(1, 8)]; DA, DB = 3.91, 5.16; DZ = (.98, 1.50, 2.18)
fr = lambda i: spline([0, 1.5, 3.2, 3.91, 5.16, 7.6, 10.2, 16.0], [f * .0 + v for f, v in zip(range(8), LV[i])])
def lev(s0, k): return (DZ[k] - float(HF[0](s0))) / (float(HF[1](s0)) - float(HF[0](s0)))
LV = [[.42, .42, lev(3.2, k) if 0 else [.30, .52, .84][k] * .9 + .02, lev(3.91, k), lev(5.16, k), [.22, .42, .70][k], [.30, .50, .74][k], [.34, .52, .72][k]] for k in range(3)]; LV[0][:2] = [.26, .24]; LV[1][:2] = [.50, .48]; LV[2][:2] = [.74, .78]
FR = [fr(i) for i in range(3)]
def half(s):                                                                                 # from the belly to the spine, always the same number of points, three of them on the lines of the doors
    zb, zt, wb, wm, wt, z1, z2 = [float(g(s)) for g in HF]; H = np.array(rounded([(0, zb), (wb, zb), (wm, z1), (wm + .0, (z1 + z2) / 2), (wm - .02, z2), (wt, zt), (0, zt)], (.18, .34, .6, .42, .26), 9)); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(H, axis=0), axis=1))]); zz = np.maximum.accumulate(H[:, 1] + np.arange(len(H)) * 1e-7)
    L = [(DZ[k] if DA - 1e-6 <= s <= DB + 1e-6 else zb + (zt - zb) * float(FR[k](s))) for k in range(3)]; a = [float(np.interp(l, zz, d)) for l in L]; K = [0, *a, d[-1]]; t = np.concatenate([np.linspace(K[i], K[i + 1], n, endpoint=False) for i, n in enumerate((8, 4, 5, 9))] + [[d[-1]]]); return np.stack([np.interp(t, d, H[:, 0]), np.interp(t, d, H[:, 1])], 1)
ST = np.unique(np.round(np.concatenate([np.linspace(0, .3, 5), np.linspace(.3, DA, 17), np.linspace(DA, DB, 7), np.linspace(DB, 10.2, 22), np.linspace(10.2, 16.0, 16)]), 5)); body = Part('body', 'skin')
i0, i1 = int(np.argmin(abs(ST - DA))), int(np.argmin(abs(ST - DB))); J0, J1, J2 = 8, 12, 17; HH = [half(s) for s in ST]
for sd in (1, -1):
    G = [[V3(sd * p[0], s, p[1]) for p in H] for s, H in zip(ST, HH)]; body.grid(G, flip=sd < 0, keep=[[not (i0 <= i < i1 and J0 <= j < J2) for j in range(len(G[0]) - 1)] for i in range(len(G) - 1)])
body.fan([V3(p[0], 0, p[1]) for p in HH[0]] + [V3(-p[0], 0, p[1]) for p in HH[0][-2:0:-1]], True)
# the doors: upper half swings up, lower half swings down and becomes the step
doors = []
for sd in (1, -1):
    for nm, a, b, zh in (('U', J1, J2, DZ[2]), ('D', J0, J1, DZ[0])):
        hx = np.interp(zh, HH[i0 + 3][:, 1][J0:J2 + 1], HH[i0 + 3][:, 0][J0:J2 + 1]); p = Part(f'door{nm}{"R" if sd > 0 else "L"}', 'skin', (sd * float(hx), (DA + DB) / 2, zh)); g = .006
        O = [[V3(sd * (HH[i][j][0] + .003), np.clip(ST[i], DA + g, DB - g), np.clip(HH[i][j][1], DZ[0 if nm == 'D' else 1] + g, DZ[1 if nm == 'D' else 2] - g)) for j in range(a, b + 1)] for i in range(i0, i1 + 1)]; I = [[q - V3(sd * .045, 0, 0) for q in r] for r in O]
        p.grid(O, flip=sd < 0); p.grid(I, flip=sd > 0); E = lambda X: X[0] + [r[-1] for r in X[1:]] + X[-1][-2::-1] + [r[0] for r in X[-2:0:-1]]; p.grid([E(O), E(I)], close=True, flip=sd > 0)
        if nm == 'D':                                                                       # two steps on its inside
            for z in (1.14, 1.34): p.box((min(sd * .82, sd * .88), DA + .18, z - .012), (max(sd * .82, sd * .88), DB - .18, z + .012))
        doors.append(p)
# engines side by side in front of the gearbox, all under one roof
for sd in (1, -1): loft(body, [(2.84, 2.50, 3.05, .13, .285, .13, 2.66, 2.90), (3.0, 2.44, 3.11, .16, .335, .16, 2.62, 2.94), (3.3, 2.42, 3.145, .17, .35, .17, 2.62, 2.96), (4.4, 2.40, 3.17, .18, .36, .18, 2.60, 2.98), (6.6, 2.40, 3.12, .22, .40, .18, 2.60, 2.94), (7.9, 2.50, 3.00, .18, .30, .12, 2.62, 2.84)], 22, 6, (.3, .3, .3, .3), cx=sd * .335, capb=False)
loft(body, [(4.22, 3.06, 3.56, .10, .21, .10, 3.20, 3.44), (4.36, 3.0, 3.60, .16, .26, .15, 3.16, 3.46), (5.0, 2.9, 3.62, .34, .44, .26, 3.08, 3.44), (5.7, 2.85, 3.62, .46, .54, .30, 3.02, 3.42), (6.8, 2.8, 3.61, .50, .60, .32, 3.0, 3.40), (7.5, 2.8, 3.56, .46, .58, .28, 2.96, 3.34), (8.1, 2.75, 3.40, .38, .48, .20, 2.92, 3.20), (8.7, 2.7, 3.12, .28, .34, .13, 2.84, 3.0), (9.3, 2.65, 2.93, .16, .2, .08, 2.76, 2.86)], 34, 6, (.2, .24, .26, .22))
# back of the pilot's canopy: metal, running into the engines
loft(body, [(2.84, 1.98, 2.52, .52, .55, .26, 2.02, 2.36), (3.05, 1.98, 2.50, .54, .57, .28, 2.04, 2.36), (3.4, 2.05, 2.46, .55, .58, .30, 2.10, 2.36), (3.75, 2.1, 2.42, .50, .54, .28, 2.14, 2.34)], 8, 5, (.05, .08, .2, .2))
loft(body, [(4.98, 3.5, 3.70, .22, .30, .22, 3.54, 3.62), (5.35, 3.5, 3.80, .26, .34, .24, 3.56, 3.70), (6.05, 3.5, 3.80, .26, .34, .24, 3.56, 3.70), (6.45, 3.5, 3.68, .2, .28, .18, 3.54, 3.62)], 9, 4, (.06, .06, .1, .1))
# chin under the front seat; housings of the main wheels
loft(body, [(.52, .56, .84, .16, .26, .16, .64, .78), (.72, .50, .86, .26, .38, .26, .60, .80), (1.2, .48, .86, .30, .43, .30, .58, .80), (1.7, .50, .84, .26, .38, .26, .58, .78), (2.12, .60, .80, .12, .2, .12, .65, .76)], 14, 4, (.09, .09, .09, .09))
# wings: twelve degrees down, nineteen degrees nose up; an end plate that carries the tank killers
AN, TW = radians(12), radians(17)
for sd in (1, -1):
    e, u = V3(sd * cos(AN), 0, -sin(AN)), V3(sd * sin(AN), 0, cos(AN)); wing(body, V3(sd * .60, 6.72, 2.30), e, V3(0, -1, 0), u, [(0, .10, 1.72, 1.28, TW), (.28, .10, 1.72, 1.28, TW), (.62, .02, 1.34, 1.32, TW), (.9, 0, 1.24, 1.30, TW), (1.7, 0, 1.09, 1.28, TW), (2.62, 0, .92, 1.25, TW)], (1, 1, 1), (1, 1, 1))
    body.fin(((sd * 3.17, 6.62, 1.10), .74, .06), ((sd * 3.17, 6.52, 1.80), .86, .06), (1, 0, 0), n=12, k=3, blunt=.012)
    body.fin(((sd * .10, 14.18, 2.66), .92, .09), ((sd * 1.64, 14.42, 2.66), .62, .06), (0, 0, 1), n=14, k=6, blunt=.008)
# the fin, swept, with the gearbox of the tail rotor in its tip
for a, b in ((((0, 14.15, 2.72), 2.10, .16), ((0, 14.72, 3.15), 1.62, .15)), (((0, 14.72, 3.15), 1.62, .15), ((0, 16.50, 4.66), .86, .12))): body.fin(a, b, (1, 0, 0), n=16, k=7, blunt=.012)
turn(body, (-.03, 16.44, 4.28), (-1, 0, 0), [(0, .23), (.18, .21), (.36, .15), (.46, .10)], 18, e=(1, 1.5))

# ---------- everything small that never moves
kit = Part('kit', 'kit'); wz = lambda x: 2.30 - (abs(x) - .60) * tan(AN)
for sd in (1, -1):
    ex, ez = sd * .335, 2.785                                                                 # the round dust filters
    turn(kit, (ex, 2.86, ez), (0, -1, 0), [(-.05, .30, GN), (.06, .285, GN), (.07, .24, BK), (.0, .22, BK)], 26, GN, cap=False); turn(kit, (ex, 2.74, ez), (0, -1, 0), [(-.10, .20, DK), (0, .245, GN), (.05, .258, GN), (.12, .255, GN), (.20, .22, GN), (.26, .15, GN), (.29, .05, GN)], 26, GN)
    for a in range(4): t = a * pi / 2 + .6; rod(kit, (ex + cos(t) * .22, 2.72, ez + sin(t) * .22), (ex + cos(t) * .28, 2.88, ez + sin(t) * .28), .014, seg=6, col=DK)
    turn(kit, (sd * .55, 6.10, 3.00), (sd, .10, .03), [(-.1, .29, GN), (.28, .30, GN), (.33, .325, GN), (.36, .325, MT), (.36, .285, BK), (.12, .26, BK)], 28, GN)
    # pylons: rocket pod inside, a pair of missiles against aircraft outside
    x = sd * 1.66; z = wz(x); kit.box((x - .055, 6.25, z - .47), (x + .055, 7.30, z - .02), GN, taper=(1.35, 1.12)); zp = z - .66
    turn(kit, (x, 5.86, zp), (0, 1, 0), [(0, .245, SV), (.02, .262, SV), (1.50, .262, SV), (1.72, .235, SV), (1.72, .19, DK), (1.66, .17, BK)], 30, SV)
    for q in (.40, 1.02): turn(kit, (x, 5.86 + q, zp), (0, 1, 0), [(0, .267, MT), (.035, .267, MT)], 30, MT, cap=False)
    P_ = [(.055 * sx, 0) for sx in (-1, 1)] + [(.128 * cos(a), .128 * sin(a)) for a in np.linspace(0, 2 * pi, 7, endpoint=False)] + [(.208 * cos(a), .208 * sin(a)) for a in np.linspace(0, 2 * pi, 11, endpoint=False)]
    for a, b in P_: kit.fan([(x + a + .042 * cos(t), 5.854, zp + b + .042 * sin(t)) for t in np.linspace(0, 2 * pi, 10, endpoint=False)], True, BK)
    x = sd * 2.44; z = wz(x); kit.box((x - .05, 6.32, z - .40), (x + .05, 7.18, z - .02), GN, taper=(1.35, 1.12)); kit.box((x - .15, 6.42, z - .46), (x + .15, 7.10, z - .39), DK, taper=(.7, .96))
    for ox in (-.15, .15): kit.box((x + ox - .03, 6.30, z - .53), (x + ox + .03, 7.24, z - .45), DK)
    # rails under the end plate, two tubes above two
    for q in (1.46, 1.13): beam(kit, (sd * 2.93, 6.72, q), (sd * 3.41, 6.72, q), .07, .045, (0, 0, 1), DK); beam(kit, (sd * 2.93, 7.16, q), (sd * 3.41, 7.16, q), .07, .045, (0, 0, 1), DK)
    turn(kit, (sd * 3.20, 6.50, 1.80), (sd * .3, -1, 0), [(0, .05, GN), (.10, .045, GN), (.15, .02, RED if sd < 0 else (.02, .22, .06))], 10)
    # flare boxes, warning sensors, steps, the long housing on the flank behind the door
    kit.box((min(sd * .80, sd * .95), 8.42, 1.98), (max(sd * .80, sd * .95), 9.35, 2.30), DK, taper=(.8, .94))
    for i in range(6): kit.box((min(sd * .82, sd * .968), 8.50 + i * .135, 2.03), (max(sd * .82, sd * .968), 8.60 + i * .135, 2.24), (.10, .095, .06))
    turn(kit, (sd * .56, .42, 1.18), (sd, -.7, .1), [(0, .05, GN), (.06, .05, GN), (.075, .035, LENS)], 12); rod(kit, (sd * .30, 14.72, 2.44), (0, 15.72, 1.62), .03, seg=8, col=GN)
    rod(kit, (sd * .84, 9.05, 2.76), (sd * 1.60, 14.45, 2.72), .004, .004, 4, BK, cap=False)
    kit.box((sd * .62 - .05, 2.05, 1.74), (sd * .62 + .05, 2.22, 1.78), DK) if sd > 0 else None
    for s in (1.05, 2.55): rod(kit, (sd * (float(HF[3](s)) - .02), s, 1.20), (sd * (float(HF[3](s)) + .05), s, 1.18), .012, seg=6, col=DK); rod(kit, (sd * (float(HF[3](s)) + .05), s, 1.18), (sd * (float(HF[3](s + .2)) + .05), s + .2, 1.18), .012, seg=6, col=DK); rod(kit, (sd * (float(HF[3](s + .2)) + .05), s + .2, 1.18), (sd * (float(HF[3](s + .2)) - .02), s + .2, 1.20), .012, seg=6, col=DK)
rod(kit, (0, 15.25, 2.42), (0, 15.72, 1.62), .035, seg=8, col=GN); turn(kit, (0, 15.72, 1.60), (0, 0, -1), [(0, .09, DK), (.03, .11, DK), (.05, .06, DK)], 12, DK)
turn(kit, (0, 4.25, 3.315), (0, -1, 0), [(-.02, .20, GN), (.05, .185, GN), (.06, .16, BK), (.0, .15, BK)], 24, GN, cap=False); turn(kit, (0, 4.24, 3.315), (0, -1, 0), [(0, .07, DK), (.07, .06, DK), (.11, .02, DK)], 14, DK)
kit.fan([(cos(a) * .165, 4.215, 3.315 + sin(a) * .165) for a in np.linspace(0, 2 * pi, 22, endpoint=False)], True, BK)
for i in range(14): a = 2 * pi * i / 14; plate(kit, [(cos(a) * .06, 4.20, 3.315 + sin(a) * .06), (cos(a) * .165, 4.20, 3.315 + sin(a) * .165), (cos(a + .18) * .165, 4.18, 3.315 + sin(a + .18) * .165), (cos(a + .18) * .06, 4.18, 3.315 + sin(a + .18) * .06)], .004, DK)
turn(kit, (0, 5.70, 3.70), (0, 0, 1), [(0, .22), (.10, .17), (.12, .14, DK), (.34, .13, DK)], 18, GN); turn(kit, (0, 8.62, 3.02), (0, 0, 1), [(0, .13, GN), (.16, .13, GN), (.18, .165, DK), (.34, .165, (.10, .02, .018)), (.40, .15, DK), (.50, .11, DK), (.52, .02, DK)], 20, DK)       # the infra-red jammer
plate(kit, [(0, 10.30, 2.90), (0, 10.52, 2.90), (0, 10.74, 3.30), (0, 10.58, 3.30)], .02, GN); beam(kit, (0, 10.50, 3.31), (0, 10.90, 3.31), .05, .025, col=DK); rod(kit, (.02, 11.55, 2.90), (.10, 11.92, 3.48), .035, .02, 8, GN); blade(kit, 0, 12.6, 2.92, .22, .22, col=GN); turn(kit, (0, 12.2, 2.93), (0, 0, 1), [(0, .04), (.07, .035), (.09, .01)], 8, RED)
blade(kit, 0, 4.7, .56, -.20, .22, col=SKY); turn(kit, (0, 4.45, .55), (0, 0, -1), [(0, .04, DK), (.07, .035, DK), (.09, .01, DK)], 8, WH); rod(kit, (.12, 11.4, 1.72), (.12, 11.9, 1.68), .02, seg=8, col=DK)
kit.box((-.10, 9.2, 2.90), (.10, 14.2, 2.985), GN, taper=(.7, 1))                              # cover of the tail shaft
for s in np.arange(9.7, 14.1, .72): kit.box((-.108, s, 2.90), (.108, s + .03, 2.998), DK)
rod(kit, (0, 17.22, 4.62), (0, 17.36, 4.62), .03, .02, 8, WH)
# the long probe with its two vanes, the sight of the front seat on the right, the aerial of the missiles on the left
rod(kit, (.20, .30, 1.64), (.20, -1.05, 1.67), .026, .020, 10, GN); rod(kit, (.20, -1.05, 1.67), (.20, -1.32, 1.675), .012, .006, 8, MT); plate(kit, [(.20, -.78, 1.685), (.20, -.64, 1.685), (.20, -.62, 1.80), (.20, -.72, 1.80)], .006, DK); plate(kit, [(.22, -.62, 1.66), (.22, -.48, 1.66), (.34, -.46, 1.66), (.34, -.56, 1.66)], .006, DK); rod(kit, (.20, .22, 1.64), (.20, .42, 1.50), .02, seg=8, col=GN)
kit.box((.24, .62, .22), (.60, 1.68, .62), GN, taper=(1.05, 1.04)); kit.box((.27, .585, .26), (.57, .63, .56), DK); kit.box((.30, .57, .30), (.54, .60, .52), LENS); kit.box((.235, .56, .56), (.605, .72, .60), DK)
turn(kit, (-.38, .66, .33), (0, 1, 0), [(-.06, .05, GN), (-.03, .12, GN), (.04, .165, GN), (.2, .18, GN), (.7, .165, GN), (1.0, .08, GN), (1.02, .02, GN)], 18, GN); kit.box((-.42, .80, .42), (-.34, 1.35, .62), GN)
kit.box((-.09, 3.05, .55), (.09, 3.55, .62), SKY); turn(kit, (.42, 2.15, .60), (0, -.45, -1), [(0, .09, DK), (.05, .09, DK), (.06, .075, (.42, .42, .40))], 14, DK)

# ---------- two rounded canopies in steps; flat armoured glass in front of each
SILL = lambda s: float(HF[1](s)) - .03; gl = Part('glass', 'glass'); FRM = (.062, .064, .042); TH = np.linspace(0, pi, 21)
def arch(sb, st, w, wt, zt, z0=None, n=TH):                                                  # one leaning arch: foot at station sb, crown at st
    z0 = SILL(sb) if z0 is None else z0; h = zt - z0; Q = []
    for t in n: c, q = cos(t), sin(t) ** .72; Q.append(V3(np.sign(c) * abs(c) ** .62 * (w + (wt - w) * q ** 2), sb + (st - sb) * q, z0 + h * q))
    return Q
def mid(A, B, t, puff=0.): return [a * (1 - t) + b * t + V3(np.sign(a[0]) * puff * abs(a[0]), 0, puff * .5) for a, b in zip(A, B)]
F = [arch(.10, .34, .37, .34, 1.70, 1.07), arch(.46, .56, .55, .42, 1.785), arch(.86, .90, .615, .47, 1.88), arch(1.30, 1.30, .645, .48, 1.945), arch(1.66, 1.52, .62, .46, 1.95)]
R = [arch(1.46, 1.90, .43, .40, 2.475, 1.70), arch(1.80, 2.02, .555, .46, 2.535), arch(2.30, 2.36, .60, .46, 2.55), arch(2.84, 2.84, .575, .44, 2.53)]
def bubble(L, arches):
    G = []
    for i in range(len(L) - 1): G += [mid(L[i], L[i + 1], t, .05 * t * (1 - t) if i else 0) for t in (0, .5)]
    gl.grid(G + [L[-1]]); gl.fan(L[0][::-1])
    for i, A in enumerate(L):
        if i not in arches: continue
        c = sum(A) / len(A); w = .062 if i in (0, len(L) - 1) else .042
        for p, q in zip(A, A[1:]): beam(kit, p, q, w, .030, (p + q) / 2 - V3(0, 0, 0) - V3(0, c[1], c[2] - .2), FRM)
    beam(kit, L[0][0], L[0][-1], .05, .05, (0, -1, .4), FRM)
    for k in (0, -1):
        for A, B in zip(L, L[1:]): beam(kit, A[k], B[k], .05, .045, (0, 0, 1), FRM)
bubble(F, (0, 1, 4)); bubble(R, (0, 1, 3))
rod(kit, (.02, .20, 1.36), (-.16, .33, 1.64), .010, seg=6, col=BK); rod(kit, (.04, 1.66, 2.06), (-.14, 1.86, 2.40), .010, seg=6, col=BK)
# inside: turquoise walls, seats, two crew
SEAT, SUIT, HELM = (.030, .033, .030), (.075, .085, .062), (.30, .30, .28)
for y, zf, sb, wd, s0 in ((1.16, .98, 1.40, .44, .66), (2.52, 1.60, 1.82, .48, 1.96)):
    tub = [V3(x * wd, s, z) for s, z in ((s0, zf), (y + .28, zf)) for x in (-1, 1)]; kit.box((-wd, s0, zf - .03), (wd, y + .30, zf), DK)
    for x in (-1, 1): kit.box((min(x * wd, x * (wd + .04)), s0, zf), (max(x * wd, x * (wd + .04)), y + .30, zf + .40), TQ)
    kit.box((-.38, s0 + .02, zf + .05), (.38, s0 + .22, zf + .48), TQ, taper=(.9, .6)); kit.box((-.34, s0 + .06, zf + .30), (.34, s0 + .10, zf + .46), BK); kit.box((-.24, y - .34, zf + .06), (.24, y + .08, zf + .22), SEAT); kit.box((-.23, y + .02, zf + .12), (.23, y + .15, zf + .74), SEAT, taper=(.85, 1)); kit.box((-.12, y - .01, zf + .70), (.12, y + .12, zf + .90), SEAT)
    kit.box((-.19, y - .20, zf + .20), (.19, y + .02, zf + .60), SUIT, taper=(.92, .8)); turn(kit, (0, y - .10, zf + .58), (0, 0, 1), [(0, .07), (.07, .062)], 10, SUIT); turn(kit, (0, y - .11, zf + .63), (0, 0, 1), [(0, .08), (.04, .112), (.10, .128), (.16, .124), (.21, .092), (.235, .04), (.238, .005)], 16, HELM, e=(1, 1.12)); kit.box((-.085, y - .258, zf + .69), (.085, y - .19, zf + .79), BK, taper=(.8, .8))
    for x in (-1, 1): rod(kit, (x * .21, y - .10, zf + .52), (x * .26, y - .32, zf + .32), .052, .042, 8, SUIT); rod(kit, (x * .26, y - .32, zf + .32), (x * .10, y - .50, zf + .33), .042, .035, 8, SUIT); rod(kit, (x * .10, y - .16, zf + .24), (x * .15, y - .60, zf + .26), .075, .058, 8, SUIT)
kit.box((-.46, 1.70, 1.62), (.46, 1.74, 1.92), TQ); kit.box((-.50, 2.82, 1.62), (.50, 2.86, 2.44), TQ, taper=(.72, 1)); kit.box((-.17, 1.93, 2.22), (.17, 2.06, 2.31), DK); kit.box((-.05, 1.96, 2.30), (.05, 2.04, 2.36), LENS)

# ---------- the cabin, seen when its doors are open: a bench down the middle, straps, a lamp
cab = Part('cabin', 'kit', (0, 5, 1)); c0, c1, FL = 3.86, 6.7, (.060, .062, .058)
cab.box((-.86, c0, .93), (.86, c1, .955), FL); cab.box((-.72, c0, 2.22), (.72, c1, 2.25), CB)
for s in (c0 - .03, c1): cab.box((-.84, s, .94), (.84, s + .03, 2.24), CB, taper=(.84, 1))
for sd in (1, -1):
    X = lambda a, b: (min(sd * a, sd * b), max(sd * a, sd * b)); x0, x1 = X(.86, .885); cab.box((x0, DB, .94), (x1, c1, 1.86), CB); x0, x1 = X(.74, .885)
    for s in (DA - .03, DB): cab.box((x0, s, 1.02), (x1, s + .03, 2.06), FL)
    x0, x1 = X(.70, .85); cab.box((x0, DA, 2.18), (x1, c1, 2.24), FL); x0, x1 = X(.82, .885); cab.box((x0, DA, .94), (x1, DB, .985), MT)
    x0, x1 = X(0, .32); cab.box((x0, 3.95, 1.36), (x1, 6.4, 1.42), (.10, .055, .025)); x0, x1 = X(0, .05); cab.box((x0, 3.92, 1.42), (x1, 6.45, 2.02), CB)
    for i in range(4): s = 4.02 + i * .6; x0, x1 = X(.05, .10); cab.box((x0, s, 1.44), (x1, s + .48, 1.94), (.10, .055, .025), taper=(1, .94)); rod(cab, (sd * .28, s + .02, .95), (sd * .28, s + .02, 1.36), .015, seg=6, col=MT); beam(cab, (sd * .105, s + .12, 1.92), (sd * .13, s + .14, 1.43), .035, .008, (sd, 0, 0), (.16, .15, .10)); beam(cab, (sd * .105, s + .36, 1.92), (sd * .13, s + .34, 1.43), .035, .008, (sd, 0, 0), (.16, .15, .10))
    rod(cab, (sd * .46, c0, 2.14), (sd * .46, c1, 2.14), .018, seg=6, col=MT)
cab.box((-.10, 4.5, 2.18), (.10, 4.7, 2.22), (.42, .40, .32)); cab.box((-.05, 3.92, .95), (.05, 6.45, 1.36), CB)

# ---------- wheels, three legs that fold away
gears = []
g = Part('gearN', 'kit', (0, 2.36, .74)); rod(g, (0, 2.36, .78), (0, 2.40, .28), .060, .048, 12, SKY); rod(g, (-.17, 2.40, .24), (.17, 2.40, .24), .032, seg=8, col=MT); rod(g, (0, 2.80, .72), (0, 2.42, .40), .028, seg=8, col=MT)
for sd in (1, -1): turn(g, (sd * .075, 2.40, .24), (sd, 0, 0), [(0, .12, DK), (.008, .20, RB), (.04, .238, RB), (.09, .238, RB), (.125, .20, RB), (.125, .12, DK), (.10, .10, (.05, .10, .05))], 22, RB)
gears.append(g)
for sd in (1, -1):
    g = Part('gear' + ('R' if sd > 0 else 'L'), 'kit', (sd * .72, 7.15, .95)); w = V3(sd * 1.36, 7.42, .36); rod(g, (sd * .62, 7.05, .98), w - V3(sd * .10, 0, 0), .070, .058, 12, SKY); rod(g, (sd * .66, 7.70, .90), w - V3(sd * .14, .02, -.02), .045, .045, 10, SKY); rod(g, (sd * .78, 7.32, 1.30), w - V3(sd * .13, 0, -.04), .050, .036, 10, MT)
    turn(g, w - V3(sd * .10, 0, 0), (sd, 0, 0), [(0, .18, DK), (.006, .29, RB), (.04, .345, RB), (.09, .36, RB), (.15, .36, RB), (.20, .345, RB), (.234, .29, RB), (.234, .18, DK), (.19, .16, (.05, .10, .05)), (.19, .05, DK)], 26, RB); gears.append(g)

# ---------- what turns: gun turret, both rotors
GZ, GS = .62, .40; mount = Part('mount', 'kit', (0, GS, GZ)); gun = Part('gun', 'kit', (0, GS, GZ))
turn(kit, (0, GS, .90), (0, 0, -1), [(0, .30, GN), (.10, .315, GN)], 26, GN); turn(mount, (0, GS, .80), (0, 0, -1), [(0, .305, DK), (.02, .31, GN), (.13, .30, GN), (.22, .25, GN), (.29, .17, GN), (.33, .06, GN)], 26, GN)
turn(gun, (-.10, GS, GZ), (1, 0, 0), [(0, .13, DK), (.02, .15, DK), (.18, .15, DK), (.20, .13, DK)], 16, DK); gun.box((-.075, .02, GZ - .07), (.075, .34, GZ + .07), DK, taper=(.9, .9))
for i in range(4): a = pi / 4 + i * pi / 2; rod(gun, (cos(a) * .030, .06, GZ + sin(a) * .030), (cos(a) * .030, -.86, GZ + sin(a) * .030), .0145, seg=8, col=BK)
for s, r in ((-.10, .060), (-.48, .056), (-.84, .058)): turn(gun, (0, s, GZ), (0, -1, 0), [(0, .045, DK), (.004, r, DK), (.036, r, DK), (.04, .045, DK)], 14, DK)
HZ, up = 4.06, V3(0, 0, 1); c = V3(0, 5.70, HZ); rot = Part('rotor', 'kit', tuple(c)); bl = Part('blades', 'kit', tuple(c))
turn(rot, c, up, [(-.16, .14, DK), (-.14, .27, DK), (-.07, .33, DK), (.07, .33, DK), (.12, .25, MT), (.20, .14, DK), (.24, .16, DK), (.36, .16, DK), (.41, .10, DK), (.42, .01, DK)], 22, DK); turn(rot, c - up * .33, up, [(0, .17, MT), (.03, .33, MT), (.08, .33, DK), (.11, .17, MT)], 20, MT)
TIP = (.36, .26, .03)
for i in range(5):                                                                          # seen from above it turns clockwise
    a = 2 * pi * i / 5 + .3; e, f = V3(cos(a), sin(a), 0), V3(-sin(a), cos(a), 0); beam(rot, c + e * .24, c + e * .62, .20, .13, col=DK); turn(rot, c + e * .46 - up * .11, up, [(0, .085, MT), (.22, .085, MT)], 12, MT); turn(rot, c + e * .58, e, [(0, .10, DK), (.06, .115, DK), (.42, .105, DK), (.50, .085, MT), (.62, .085, MT)], 14, DK); beam(rot, c + e * 1.15, c + e * 1.52, .17, .075, col=DK)
    rod(rot, c + e * .72 + f * .20 - up * .02, c + e * .34 + f * .14 - up * .28, .020, seg=8, col=MT); beam(rot, c + e * .76 + f * .05, c + e * .72 + f * .22, .06, .04, col=DK); rod(rot, c + e * .30 - f * .16 + up * .06, c + e * .88 - f * .13 + up * .06, .042, .036, 10, DK)
    wing(bl, c, e, f, up, [(1.40, .10, .22, 1.9, .06), (1.75, .02, .44, 1.25, .08), (2.15, 0, .58, 1, .075), (4, 0, .58, 1, .04), (6.2, 0, .58, 1, .01), (8.35, 0, .58, 1, -.01), (8.65, .05, .48, .85, -.012)], (.030, .032, .030), TIP)
tc = V3(-.56, 16.44, 4.28); tail = Part('tail', 'kit', tuple(tc)); turn(tail, tc, (-1, 0, 0), [(-.10, .08, MT), (0, .13, DK), (.14, .13, DK), (.18, .06, DK)], 14, DK)
for i in range(3): a = 2 * pi * i / 3 + .4; e, f, u = V3(0, cos(a), sin(a)), V3(0, -sin(a), cos(a)), V3(-1, 0, 0); q = tc + u * .07; beam(tail, q + e * .06, q + e * .40, .09, .06, u, MT); wing(tail, q, e, f, u, [(.30, .03, .18, 1.5, .10), (.55, 0, .27, 1.1, .12), (1.2, 0, .27, 1, .08), (1.955, 0, .27, .85, .05)], (.030, .032, .030), TIP)

# ---------- what is fired: tank killers in their tubes, missiles against aircraft, noses of the rockets
n = 0
for sd in (-1, 1):
    for z in (1.00, 1.33):
        for ox in (-.14, .14): missile(f'agm{n}', (sd * 3.17 + ox, 6.88, z), 1.83, .083, (), (.098, .096, .058), (.13, .12, .075), ((.06, .05, DK), (.60, .04, DK), (1.30, .04, DK), (1.72, .05, DK)), .03); n += 1
n = 0
for sd in (-1, 1):
    for ox in (.15, -.15): x = sd * 2.44; missile(f'aam{n}', (x + sd * ox, 6.72, wz(x) - .60), 2.09, .060, ((.20, .06, .035, .03), (.46, .20, .115, .15), (1.62, .40, .135, .24)), (.40, .41, .39), (.035, .04, .05), ((.52 + .2, .03, (.30, .05, .03)), (1.2, .03, (.30, .22, .03))), .12, 12); n += 1
x_ = 1.66; zr = wz(x_) - .66
for sd in (-1, 1):
    p = Part(f'rkt{0 if sd < 0 else 1}', 'kit', (sd * x_, 5.86, zr))
    for a, b in P_: turn(p, (sd * x_ + a, 5.74, zr + b), (0, 1, 0), [(0, .005), (.05, .020), (.13, .036), (.22, .036)], 7, (.13, .13, .10), cap=False)
    heli_kit.stores.append(p)
# ---------- put it together
root = bpy.data.objects.new('mi24', None); bpy.context.scene.collection.objects.link(root); objs = [p.build(mats, parent=root, angle=40) for p in (body, kit, gl, mount, gun, rot, bl, tail, cab, *gears, *doors, *heli_kit.stores)]
sk = [o for o in objs if o.data.materials[0].name == 'skin']; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in sk]; bpy.context.view_layer.objects.active = sk[0]; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=radians(62), island_margin=.003, area_weight=.3, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
print('TRIS', sum(len(p.vertices) - 2 for q in objs for p in q.data.polygons), [(q.name, sum(len(p.vertices) - 2 for p in q.data.polygons)) for q in objs[:14]])
g3 = lambda x, s, z: tuple(round(float(v), 3) for v in (x, z + mesh.ZO, s - mesh.S0)); print('GAME', dict(main=g3(0, 5.70, HZ), tail=g3(*tc), gun=g3(0, GS, GZ), pod=g3(x_, 5.86, zr), aam=g3(2.44, 5.68, wz(2.44) - .60), agm=g3(3.17, 5.96, 1.0), exhaust=g3(.93, 6.14, 3.01), light=g3(3.22, 6.35, 1.8), pilot=g3(0, 2.38, 2.33), gunner=g3(0, 1.02, 1.72), uv=[round(max(abs(d.uv[0]) for o in sk for d in o.data.uv_layers[0].data), 3)]))
bpy.ops.wm.save_as_mainfile(filepath=out + '/mi24.blend')
