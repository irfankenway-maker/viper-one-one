# Builds the Su-37 from stations measured on a three-view (22 m long, 14.9 m over the wingtip pods). python3 tools/su37.py -- out_dir   (or blender -b --factory-startup -P tools/su37.py -- out_dir)
# s = metres back from the tip of the nose, z = metres above the engines' centre line, x = metres to the right. Cockpit, nozzle and store helpers follow tools/f18.py.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mesh; from mesh import *
from functools import lru_cache
mesh.S0 = 12.2; mesh.ZO = -.30
out = sys.argv[sys.argv.index('--') + 1]; os.makedirs(out, exist_ok=True); CLEAN = os.environ.get('CLEAN')      # CLEAN=1: no stores, for comparing outlines with drawings
bpy.ops.wm.read_factory_settings(use_empty=True)
mats = {n: bpy.data.materials.new(n) for n in ('skin', 'stores', 'glass', 'cockpit', 'hot', 'frame')}
for k, c in dict(skin=(.45, .47, .5), stores=(.8, .8, .8), glass=(.3, .33, .35), cockpit=(.1, .1, .11), hot=(.2, .18, .16), frame=(.2, .21, .23)).items(): mats[k].diffuse_color = (*c, 1)
V3 = lambda *a: np.array(a, float)
T = lambda *kv: spline([a for a, _ in kv], [b for _, b in kv])
# ---------- atlas: every piece of skin has a flat place on one square texture; tools/paint_su37.py knows the same places ----------
def quad(sg, side): return (0 if side > 0 else 1) + (0 if sg > 0 else 2)
def uvF(s, k): return (.004 + s * .0518, .625 + .37 * k)                                  # fuselage; k: 0 belly seam .. 1 all the way round
def uvW(q, sg, side): return (.006 + quad(sg, side) * .2485 + (q[1] - (abs(q[0]) - 2) * .27 - 10.2) * .0435, .378 + (abs(q[0]) - 1.98) * .0456)      # wings lie sheared on the sheet
def uvV(q, sg, side): return (.004 + quad(sg, side) * .140 + (q[1] - (q[2] - .3) * .33 - 14.2) * .0372, .208 + (q[2] - .28) * .0435)          # fins too; sg: outer or inner face
def uvN(s, k): return (.568 + (s - 8.55) * .0408, .208 + .161 * k)                        # both engine tunnels share one place
def uvS(q, sg, side): return (.004 + quad(sg, side) * .165 + (q[1] - 16.2) * .0418, .087 + (abs(q[0]) - 2.05) * .0405)
def uvC(q, sg, side): return (.668 + quad(sg, side) * .083 + (q[1] - 8.0) * .038, .087 + (abs(q[0]) - 1.7) * .060)
def uvT(s, k): return (.004 + s * .039, .004 + .077 * k)                                   # both tanks share one place; s from the tank's own nose
def uvE(s, k): return (.246 + (s - 15.9) * .033, .004 + .077 * k)                         # tail boom
def uvB(s, k): return (.452 + (s - 14.3) * .043, .004 + .040 * k)                         # the two beams that carry fins and tailplanes
def uvP(s, k): return (.452 + (s - 12.85) * .056, .048 + .033 * k)                        # wingtip pods
def uvK(q, sg, side): i = quad(sg, side); return (.695 + (i % 2) * .085 + (q[1] - 15.6) * .040, .004 + (i // 2) * .041 + (.02 - q[2]) * .0335)      # fins under the tail
def uvA(q): return (.870 + (q[1] - 7.95) * .050, .040 + q[0] * .05)                       # air brake
# ---------- fuselage: nose barrel, the hump behind the cockpit, and the wide flat body that the engines hang under ----------
zt = T((0, .175), (.05, .235), (.2, .33), (.42, .43), (.77, .62), (1.12, .77), (1.47, .88), (1.83, .96), (2.18, 1.035), (2.81, 1.125), (3.23, 1.19), (3.58, 1.27), (3.80, 1.34), (4.2, 1.42), (4.6, 1.45), (5.5, 1.47), (6.6, 1.48), (7.5, 1.38), (9, 1.18), (11, .95), (13, .76), (15, .55), (19.2, .40))
zb = T((0, .145), (.05, .10), (.2, .06), (.42, .01), (.77, -.045), (1.12, -.075), (1.47, -.10), (2.0, -.112), (2.81, -.108), (3.58, -.07), (4.28, -.018), (5.33, .035), (6.39, .088), (7.44, .12), (8.5, .13), (10, .10), (13, .0), (16, -.07), (19.2, -.06))
hw = T((0, .015), (.05, .065), (.2, .15), (.42, .235), (.77, .345), (1.12, .43), (1.47, .495), (1.83, .54), (2.3, .585), (2.81, .61), (3.5, .625), (5, .655), (7, .68), (9, .69), (11, .70), (14, .66), (19.2, .55))
za = T((0, .16), (.8, .29), (1.8, .41), (2.8, .47), (6, .52), (9, .55), (12, .45), (19.2, .2))                                      # widest line of the barrel
nup = T((0, 2), (2.8, 2.05), (3.6, 2.5), (4.4, 3.0), (6.5, 3.0), (8, 2.4), (19.2, 2)); ndn = T((0, 2), (2.8, 2.0), (5, 2.2), (8, 2.8), (12, 4), (19.2, 4))
dt = T((6.45, 1.80), (6.74, 1.745), (7.09, 1.655), (7.45, 1.59), (8.14, 1.575), (8.85, 1.54), (9.55, 1.474), (10.6, 1.316), (11.65, 1.12), (12.7, .95), (13.76, .735), (14.8, .62), (16, .60), (19.2, .52)); dw = T((6.45, .425), (7.4, .40), (9, .42), (11, .46), (13, .44), (15, .40), (19.2, .42))      # the hump
ws = T((3.6, .45), (4.1, .64), (4.9, .81), (5.6, .905), (6.3, 1.02), (6.8, 1.12), (7.2, 1.23), (7.5, 1.355), (7.72, 1.48), (7.92, 1.63), (8.1, 1.75), (8.3, 1.815), (8.6, 1.83), (9.8, 1.83), (10.0, 1.875), (10.2, 1.97), (10.4, 2.08), (10.7, 2.16), (15.7, 2.16), (16.4, 2.06), (17.4, 1.92), (19.2, 1.72))
zc = T((3.6, .46), (6, .50), (9, .52), (12, .54), (14, .50), (15.6, .42), (17, .32), (19.2, .20)); zc0 = zc; zc = lambda s: np.where(np.asarray(s) < 3.6, za(s) + (zc0(3.6) - za(3.6)) * np.clip(np.asarray(s) / 3.6, 0, 1), zc0(s))      # height of the thin edge, and the point the sections are drawn from
ts = T((3.6, .004), (6, .010), (8, .018), (9.8, .035), (10.6, .07), (13, .10), (15, .08), (16.5, .05), (19.2, .04))
slu = T((3.6, .10), (6, .16), (8, .17), (11, .15), (14, .11), (16, .05), (19.2, .04)); sld = T((3.6, .05), (8, .08), (12, .05), (19.2, .06))
def ell(x, z, a, b, n): q = ((np.abs(x) / a) ** n + (np.abs(z) / b) ** n) ** (1 / n) + 1e-9; return (q - 1) * np.hypot(x, z) / q
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def field(s, x, z):
    c = za(s); Z = z - c; X = np.abs(x); d = ell(x, Z, hw(s), np.where(Z >= 0, zt(s) - c, c - zb(s)), np.where(Z >= 0, nup(s), ndn(s)))
    if s >= 6.45: d = smin(d, ell(x, z - .95, dw(s), np.maximum(dt(s) - .95, .02), 2.3) if s < 9 else ell(x, z - (dt(s) - .5), dw(s), .5, 2.2), float(np.interp(s, [6.45, 7.4, 9, 14], [.12, .25, .35, .30])))
    if s > 3.6:
        Z = z - zc(s); w = ws(s); e = np.maximum(np.abs(Z) - ts(s) - np.maximum(w - X, 0) * np.where(Z >= 0, slu(s), sld(s)), X - w); d = smin(d, e, float(np.interp(s, [3.6, 5, 7, 9, 12, 15, 19.2], [.02, .14, .32, .42, .40, .25, .12])))
    return d
N1, N2, N3 = 22, 16, 6                                                                   # belly..edge, edge..cockpit rim, rim..spine
rimx = T((0, .01), (.8, .12), (2.8, .24), (3.75, .20), (3.9, .27), (4.2, .355), (4.6, .41), (5.2, .435), (6.46, .425), (8, .30), (12, .22), (19.2, .15))
def resample(P, n, bias=None):
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); u = np.linspace(0, 1, n + 1); u = u if bias is None else bias(u); return np.stack([np.interp(u * L[-1], L, P[:, i]) for i in (0, 1)], 1)
@lru_cache(None)
def half(s):
    m = 881; u = np.linspace(-1, 1, 801); th = np.sign(u) * np.abs(u) ** 2.1 * pi / 2; c = float(zc(s)); r = np.linspace(0, 2.4, m)[None]; X = np.cos(th)[:, None] * r; Zz = c + np.sin(th)[:, None] * r; f = field(s, X, Zz)
    k = np.minimum(((f < 0) * np.arange(m)).max(1), m - 2); a = f[np.arange(801), k]; b = f[np.arange(801), k + 1]; R = (k + a / (a - b + 1e-12)) * (2.4 / (m - 1)); return np.stack([np.cos(th) * R, c + np.sin(th) * R], 1)
def section(s):
    H = half(s).copy(); H[0, 0] = H[-1, 0] = 0; e = 400; up = H[e:]; j = e + int(np.argmin(np.abs(up[:, 0] - min(float(rimx(s)), H[e, 0] * .72)) + (up[:, 1] < zc(s) + .02) * 9))
    A = resample(H[:e + 1], N1); B = resample(H[e:j + 1], N2, lambda u: u ** 1.3); C = resample(H[j:], N3); R = np.concatenate([A, B[1:], C[1:]]); L = (R * np.array((-1, 1)))[::-1]; P = np.concatenate([R, L[1:]])
    return np.stack([P[:, 0], np.full(len(P), s), P[:, 1]], 1)
M = 2 * (N1 + N2 + N3); JR = N1 + N2; JL = M - JR
C0, C1 = 3.96, 6.46                                                                      # the cockpit opening
ST = np.unique(np.round(np.concatenate([[.012, .04, .09, .16, .26, .40, .56, .75, .96], np.arange(1.18, 3.5, .21), [3.6, 3.78, C0], np.arange(4.12, 6.4, .16), [6.44, C1], np.arange(6.62, 7.2, .17), np.arange(7.2, 8.6, .10), np.arange(8.75, 9.8, .21), np.arange(9.85, 10.8, .10), np.arange(11.05, 19.1, .33), [19.0]]), 4))
body = Part('body', 'skin'); P = np.array([section(float(s)) for s in ST])
def arcs(P): L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P[:, [0, 2]], axis=0), axis=1))]); return L / L[-1]
A0 = arcs(section(9.)); UV = [[uvF(s, k) for k in .5 * arcs(p) + .5 * A0] for s, p in zip(ST, P)]
cock = [C0 - 1e-6 <= ST[i] and ST[i + 1] <= C1 + 1e-6 for i in range(len(ST) - 1)]; keep = [[not (cock[i] and JR <= j < JL) for j in range(M)] for i in range(len(ST) - 1)]
body.grid(P, UV, keep=keep); body.fan(P[0][:-1], True, uv=UV[0][:-1]); body.fan(P[-1][:-1], uv=UV[-1][:-1])
def onbody(s, x, lower=False):                                                           # height of the skin at a place
    H = half(round(float(s), 3)); U = H[:400][::-1] if lower else H[400:]; U = U[np.argsort(U[:, 0])]; return float(np.interp(abs(x), U[:, 0], U[:, 1]))
def side_x(s, z): H = half(round(float(s), 3)); return float(H[np.argmin(np.abs(H[:, 1] - z)), 0])
def loft(o, rows, uv, seg=28, n=2., flip=False, cap=True):                                  # rows: (s, x, z, half width, half height[, exponent]); seam underneath
    a = np.linspace(-pi / 2, 3 * pi / 2, seg + 1); L = []
    for s, x, z, w, h, *e in rows: m = e[0] if e else n; r = (np.abs(np.cos(a)) ** m + np.abs(np.sin(a)) ** m) ** (-1 / m); L.append([V3(x + c * w, s, z + d * h) for c, d in zip(np.cos(a) * r, np.sin(a) * r)])
    U = [[uv(q[1], k) for k in np.linspace(0, 1, seg + 1)] for q in (r[0] for r in L)]; o.grid(L, U, flip=flip)
    if cap: o.fan(L[0][:-1], uv=U[0][:-1]); o.fan(L[-1][:-1], uv=U[-1][:-1])
# tail boom between the engines, with the house of the brake parachute at its end
loft(body, [(s, 0, z, w, h, n) for s, z, w, h, n in ((15.95, .22, .30, .20, 2.4), (17, .20, .42, .28, 2.6), (18, .20, .48, .30, 2.8), (19, .20, .48, .30, 2.8), (19.8, .205, .47, .30, 2.7), (20.5, .21, .465, .295, 2.7), (21.1, .21, .46, .29, 2.6), (21.40, .21, .44, .28, 2.5), (21.46, .21, .40, .26, 2.3), (21.49, .21, .21, .20, 2), (21.75, .21, .125, .12, 2), (21.9, .21, .04, .04, 2))], uvE, 28)
# beams beside the engines: fins stand on them, tailplanes turn in them
for sd in (1, -1): loft(body, [(s, sd * x, z, w, h, n) for s, x, z, w, h, n in ((14.35, 1.98, .50, .10, .06, 2.5), (14.8, 1.98, .46, .17, .15, 3), (15.4, 1.98, .36, .20, .25, 3.6), (16.4, 1.985, .27, .205, .30, 4), (17.6, 1.985, .20, .20, .28, 4), (18.6, 1.985, .13, .19, .22, 3.6), (19.3, 1.98, .08, .17, .14, 3), (19.72, 1.96, .06, .11, .06, 2.4))], uvB if sd > 0 else (lambda s, k: uvB(s, 1 - k)), 20)
# ---------- cockpit tub, seat, pilot, panel ----------
I = [i for i in range(len(ST) - 1) if cock[i]]; s0, s1 = C0, C1; QS, QZ = .845, .690; DS, DZ = QS - .33, QZ - .045
tub = Part('tub', 'cockpit'); G = (.10, .105, .11); D = lambda a: (a[0], a[1] + DS, a[2] + DZ); E = lambda a: (a[0], a[1] + QS, a[2] + QZ)
def tbox(lo, hi, col, **k): tub.box(E(lo), E(hi), col, **k)
for J, f in ((JR, 0), (JL, 1)): tub.grid([[p, p + V3(-np.sign(p[0]) * .02, 0, -.16), V3(np.sign(p[0]) * min(.36, abs(p[0]) * .86), p[1], .785)] for p in (P[i][J] for i in range(I[0], I[-1] + 2))], flip=bool(f), col=G)
tub.box((-.42, s0 - .02, .70), (.42, s1 + .02, .785), G)
for s_ in (s0, s1): R_ = P[I[0] if s_ == s0 else I[-1] + 1]; tub.grid([[R_[j], V3(R_[j][0], s_, .765)] for j in range(JR, JL + 1)], col=G)
for sg in (1, -1): tbox((sg * .25 - .09, 3.43, .06), (sg * .25 + .09, 5.02, .37), (.09, .095, .10)); [tbox((sg * .25 - .06, 3.58 + i * .17, .37), (sg * .25 + .06, 3.70 + i * .17, .382), (.02, .02, .022)) for i in range(7)]
tbox((-.30, 3.12, .08), (.30, 3.46, .50), (.03, .032, .035), taper=(.86, .7))
tub.grid([[E((x, 3.02 + abs(x) * .30, .47 + .07 * (1 - (x / .4) ** 2))), E((x, 3.52 - abs(x) * .35, .52 + .10 * (1 - (x / .4) ** 2) ** .8))] for x in np.linspace(-.31, .31, 11)], col=(.018, .018, .02))
tbox((-.085, 3.20, .58), (.085, 3.49, .67), (.02, .02, .022), taper=(.8, .7))
for sg in (1, -1): tbox((sg * .085 - .006, 3.30, .64), (sg * .085 + .006, 3.45, .80), (.03, .03, .03), taper=(1, .55))
tub.grid([[E((x, 3.42 + q * .08, .66 + q * .14)) for x in (-.08, .08)] for q in (0, 1)], col=(.05, .07, .06))
def blob(c, r, col, n=14, m=10): c = D(c); tub.grid([[(c[0] + r[0] * sin(a) * cos(b), c[1] + r[1] * sin(a) * sin(b), c[2] + r[2] * cos(a)) for b in np.linspace(0, 2 * pi, n, endpoint=False)] for a in np.linspace(.001, pi - .001, m)], close=True, col=col)
def dbox(lo, hi, col, **k): tub.box(D(lo), D(hi), col, **k)
# ejection seat: bucket, back, head box, yellow and black handle
dbox((-.24, 4.62, .12), (.24, 5.05, .42), (.05, .055, .05)); dbox((-.23, 4.98, .35), (.23, 5.22, 1.02), (.055, .058, .06), taper=(.9, .75)); dbox((-.19, 5.02, 1.0), (.19, 5.20, 1.17), (.035, .036, .038), taper=(.8, .8)); dbox((-.19, 4.93, .44), (.19, 4.99, .90), (.075, .082, .06), taper=(.9, .9))
for sg in (1, -1): dbox((sg * .225 - .022, 5.02, .35), (sg * .225 + .022, 5.24, 1.10), (.12, .125, .12), taper=(1, .8)); dbox((sg * .09 - .016, 4.955, .42), (sg * .09 + .016, 4.985, .93), (.16, .155, .11))
dbox((-.05, 4.58, .40), (.05, 4.62, .50), (.60, .45, .04))
OL = (.13, .145, .10); blob((0, 4.88, .58), (.215, .15, .25), OL); blob((0, 4.80, .60), (.165, .12, .165), (.07, .08, .06))
for sg in (1, -1): blob((sg * .225, 4.80, .60), (.072, .10, .165), OL); blob((sg * .25, 4.60, .47), (.055, .20, .055), OL); blob((sg * .24, 4.40, .45), (.045, .06, .045), (.05, .05, .045)); blob((sg * .13, 4.55, .34), (.09, .28, .09), OL); tub.tube([D((sg * .07, 4.77, .78)), D((sg * .09, 4.70, .62)), D((sg * .08, 4.72, .48))], [.018, .02, .018], 6, (.20, .21, .15), sx=1.5)
blob((0, 4.815, .945), (.128, .158, .142), (.42, .43, .43), 20, 14); blob((0, 4.795, 1.03), (.055, .13, .075), (.24, .25, .255), 12, 8); blob((0, 4.735, .955), (.122, .125, .082), (.010, .010, .013), 20, 12); blob((0, 4.655, .875), (.055, .070, .058), (.045, .05, .045), 12, 10)
tub.tube([D((0, 4.61, .835)), D((-.03, 4.59, .73)), D((-.10, 4.68, .60)), D((-.16, 4.78, .5))], [.022] * 4, 8, (.035, .035, .035))
# ---------- canopy: windscreen in front of a thick bow, one bubble behind it that ends at the hump ----------
ct = T((3.78, 1.345), (3.86, 1.40), (4.1, 1.56), (4.53, 1.80), (4.81, 1.895), (5.1, 1.945), (5.35, 1.955), (5.69, 1.925), (6.04, 1.875), (6.46, 1.803))
cw = T((3.78, .02), (3.84, .13), (3.95, .22), (4.15, .315), (4.53, .40), (5.0, .435), (5.6, .44), (6.46, .427))
cs = T((3.78, 1.335), (4.1, 1.36), (4.6, 1.375), (5.5, 1.39), (6.46, 1.40)); cc = T((3.78, 1.34), (4.2, 1.38), (4.6, 1.40), (5.5, 1.42), (6.46, 1.42)); CE = 6.455
def cpt(s, q, off=0.):                                                                   # q: 0 right edge .. 1 left edge
    z0 = min(float(cc(s)), float(ct(s)) - .004); b = float(ct(s)) - z0; w = float(cw(s)); a0 = -.02; a = a0 + (pi - 2 * a0) * q; return V3(cos(a) * (w + off), s, z0 + sin(a) * (b + off) if sin(a) > 0 else z0 + (float(cs(s)) - z0) * min(1, -sin(a) / .02))
bow = lambda q, at=4.40: at + .13 * sin(pi * q) ** .8; Q_ = np.linspace(0, 1, 27); gl = Part('canopy', 'glass'); Tt = np.concatenate([[0, .02, .05, .10, .16], np.linspace(.25, 1, 9)])
gl.grid([[cpt(3.785 + (bow(q) - 3.785) * t, q) for q in Q_] for t in Tt]); gl.grid([[cpt(bow(q, 4.52) + (CE - bow(q, 4.52)) * t, q) for q in Q_] for t in np.linspace(0, 1, 16)])
fr = Part('frame', 'frame'); FC = (.20, .21, .22); RS = np.concatenate([[3.775, 3.80, 3.84, 3.90, 3.98, 4.08], np.linspace(4.2, CE, 24)])
for h in (((4.385, -.014), (4.385, .010), (4.41, .015), (4.51, .015), (4.535, .010), (4.535, -.014)), ((6.36, -.014), (6.36, .008), (6.375, .012), (6.455, .012), (6.47, -.004))): fr.grid([[cpt(min(bow(q, a) if a < 6 else a, 6.46), q, o) + V3(0, max(0, a - 6.46), 0) for q in Q_] for a, o in h], col=FC)
for sg in (0, 1):                                                                        # rail: from the glass down on to the skin
    L = []
    for s in RS:
        g = cpt(max(s, 3.785), 0, .004); w = np.interp(s, [3.77, 3.84, 4.04, 4.6, 6.46], [.01, .035, .05, .06, .06]); x = float(g[0]); x2 = x + w * .62; zs = onbody(min(s, 6.44), x2); L.append([p * V3(1 if sg == 0 else -1, 1, 1) for p in (V3(max(0, x - .012), s, g[2] + .016), V3(x + .006, s, g[2] + .006), V3((x + x2) / 2 + .012, s, (g[2] + zs) / 2 + .012), V3(x2, s, zs + .006), V3(x2 + .004, s, zs - .02))])
    fr.grid(L, flip=bool(sg), col=(.24, .255, .265))
# ---------- engine tunnels: raked intakes that hang clear below the body, square in front, round at the back ----------
IN = 36; EX = 1.205
No = T((8.6, 1.44), (10, 1.46), (11, 1.54), (12, 1.68), (13, 1.78), (15, 1.825), (17, 1.82), (18.5, 1.79), (19, 1.768)); Ni = T((8.6, .60), (12, .60), (16, .60), (19, .642)); Nt = T((8.6, .27), (9.6, .30), (10.6, .40), (12, .46), (14, .52), (15, .585), (16, .60), (18, .592), (19, .563)); Nb = T((8.6, -.755), (11, -.765), (13, -.75), (14.4, -.72), (16, -.665), (17.6, -.625), (19, -.563)); Nn = T((8.6, 8), (10.5, 7), (12, 4.2), (14, 2.9), (16, 2.25), (18, 2), (19, 2))
rake = lambda z: 8.65 + (.27 - z) * 1.40; ang = np.linspace(-pi / 2, 3 * pi / 2, IN + 1); CA, SA = np.cos(ang), np.sin(ang)
def nring(s, side, grow=0.):                                                             # s: one place for every point of the ring
    o, i, t, b, n = [F(s) for F in (No, Ni, Nt, Nb, Nn)]; r = (np.abs(CA) ** n + np.abs(SA) ** n) ** (-1 / n); return np.stack([side * ((o + i) / 2 + CA * r * ((o - i) / 2 + grow)), s, (t + b) / 2 + SA * r * ((t - b) / 2 + grow)], 1)
z8 = nring(np.full(IN + 1, 8.6), 1)[:, 2]; lip = rake(z8); duct = Part('duct', 'cockpit'); nk = np.linspace(0, 1, IN + 1); NU = lambda G: [[uvN(p[1], k) for p, k in zip(q, nk)] for q in G]
for side in (1, -1):
    L = [nring(lip + .10, side, -.045), nring(lip + .03, side, -.04), nring(lip + .004, side, -.024), nring(lip, side, -.010), nring(lip + .02, side)] + [nring(lip + .02 + (11.3 - lip - .02) * f, side) for f in (.12, .28, .46, .64, .82, 1)] + [nring(np.full(IN + 1, float(s)), side) for s in np.concatenate([np.arange(11.7, 18.9, .4), [18.85, 19.0]])]; e = L[-1]; C_ = V3(side * EX, 0, 0)
    for k, s in ((.945, 19.0), (.93, 18.70)): q = C_ + (e - C_ - V3(0, 19, 0)) * k; q[:, 1] = s; L.append(q)
    body.grid(L, NU(L[:-2]) + [NU([e])[0]] * 2, flip=side < 0); Dk = [L[0]]; c0 = V3(side * 1.02, 0, -.24)
    for s, f, dz in ((10.35, .97, .02), (10.8, .93, .06), (11.5, .88, .14), (12.3, .82, .20), (13.1, .78, .24)): q = c0 + (L[0] * V3(1, 0, 1) - c0) * f; q[:, 0] += side * (s - 10.35) * .065; q[:, 2] += dz; q[:, 1] = s; Dk.append(q)
    duct.grid(Dk, flip=True, col=np.repeat(np.array([.50, .34, .20, .10, .035, .012])[:, None, None], IN + 1, 1) * np.ones(3)); duct.fan(Dk[-1][:-1], col=(.004, .004, .004))
# ---------- wings ----------
ZW = lambda x: .56 - (x - 2) * .012; TIP = 7.23
le = lambda x: 10.53 + (x - 2.246) * .915; te = lambda x: 15.69 + (x - 2.176) * .271; chord = lambda x: te(x) - le(x); lfS = lambda x: 11.34 + (x - 2.0) * .775; hiS = lambda x: 14.39 + (x - 2.18) * .430
def yt(c): return 5 * (.2969 * np.sqrt(c) - .126 * c - .3516 * c ** 2 + .2843 * c ** 3 - .1036 * c ** 4)
def wing(side, name):
    w = Part(name, 'skin'); W = lambda q, sg: uvW(q, sg, side); lf = lambda x: (lfS(x) - le(x)) / chord(x); hin = lambda x: (hiS(x) - le(x)) / chord(x); g = lambda x: .006 / chord(x); one = lambda x: 1.; zero = lambda x: 0.
    def piece(o, xs, lo, hi, n=16):
        A = []; B = []
        for x in xs: u = lo(x) + (hi(x) - lo(x)) * (1 - np.cos(np.linspace(0, pi, n))) / 2; c = chord(x); th = c * (.046 - .0012 * (x - 2)); z = ZW(x); A.append([(side * x, le(x) + c * q, z + yt(q) * th * 1.05 + .003) for q in u]); B.append([(side * x, le(x) + c * q, z - yt(q) * th * .95 - .003) for q in u])
        o.grid(A, [[W(q, 1) for q in r] for r in A], flip=side < 0); o.grid(B, [[W(q, -1) for q in r] for r in B], flip=side > 0)
        for i in (0, -1): R = A[i] + B[i][::-1]; o.fan(R, uv=[W(q, 1) for q in R])
        for j in (0, -1): Z_ = [[a[j], b[j]] for a, b in zip(A, B)]; o.grid(Z_, [[W(q, 1) for q in r] for r in Z_])
    sp = lambda a, b, k: np.linspace(a, b, k)
    piece(w, sp(1.98, 2.24, 2), zero, one); piece(w, sp(2.24, 5.33, 7), lf, lambda x: hin(x) - g(x)); piece(w, sp(5.33, 7.10, 5), lf, one); piece(w, sp(7.10, TIP, 2), zero, one)
    l = Part(name + '_lef', 'skin', (side * 2.25, lfS(2.25), ZW(2.25))); piece(l, sp(2.25, 7.09, 10), zero, lambda x: lf(x) - g(x), 14); l.end = (side * 7.09, lfS(7.09), ZW(7.09))
    f = Part(name + '_flap', 'skin', (side * 2.25, hiS(2.25), ZW(2.25))); piece(f, sp(2.25, 5.32, 7), lambda x: hin(x) + g(x), one, 12); f.end = (side * 5.32, hiS(5.32), ZW(5.32))
    loft(w, [(s, side * 7.40, ZW(TIP), r, r) for s, r in ((12.90, .012), (12.94, .05), (13.02, .09), (13.18, .125), (13.45, .142), (16.5, .142), (16.75, .125), (16.92, .085), (17.0, .03))], uvP, 16); w.box((side * 7.27 - .10, 15.1, ZW(TIP) - .03), (side * 7.27 + .10, 16.95, ZW(TIP) + .03), (.60, .345, .014), mat='stores')
    return w, l, f
WR, WL = wing(1, 'wingR'), wing(-1, 'wingL')
# ---------- flat control surfaces: tailplanes and canards ----------
def slab(name, side, xs, LE, TE, z, thick, piv, uv):
    p = Part(name, 'skin', (side * piv[0], piv[1], z)); n = 14; u = (1 - np.cos(np.linspace(0, pi, n))) / 2; Y = yt(u); A = []; B = []
    for i, x in enumerate(xs): a, c = LE(x), TE(x) - LE(x); t = c * thick * (.35 if i == len(xs) - 1 else 1); A.append([(side * x, a + c * q, z + t * y + .003) for q, y in zip(u, Y)]); B.append([(side * x, a + c * q, z - t * y - .003) for q, y in zip(u, Y)])
    f = lambda q, sg: uv(q, sg, side); p.grid(A, [[f(q, 1) for q in r] for r in A]); p.grid(B, [[f(q, -1) for q in r] for r in B])
    for i in (0, -1): R = A[i] + B[i][::-1]; p.fan(R, uv=[f(q, 1) for q in R])
    Z_ = [[a[-1], b[-1]] for a, b in zip(A, B)]; p.grid(Z_, [[f(q, 1) for q in r] for r in Z_]); return p
SB = [slab('stabR' if sd > 0 else 'stabL', sd, (2.19, 2.6, 3.0, 3.4, 3.8, 4.1, 4.28, 4.48, 4.68, 4.84), lambda x: 16.34 + (x - 2.19) * 1.022, lambda x: 19.72 + (x - 2.1) * .128 if x <= 4.28 else 20.0 - (x - 4.28) * 1.45, .03, .036, (2.19, 18.35), uvS) for sd in (1, -1)]
CN = [slab('canardR' if sd > 0 else 'canardL', sd, (1.80, 2.0, 2.3, 2.6, 2.9, 3.12, 3.177), lambda x: 8.10 + (x - 1.80) * 1.126, lambda x: 9.50 + (x - 1.80) * .392, .52, .036, (1.80, 8.95), uvC) for sd in (1, -1)]
# ---------- fins, upright on the beams, each with its rudder; small fixed fins underneath ----------
FL = lambda z: 14.74 + (z - .84) * .79; FT = lambda z: 17.83 + (z - .6) * .09; FH = lambda z: 17.06 + (z - .88) * .20; FXX = 2.0; RZ = (.90, 3.42); FTOP = 3.95
def finpiece(o, side, zs, a_, b_, n=14, thin=lambda z: 1., X=FXX, L0=None, T0=None, uv=uvV, tc=.044):
    L0 = L0 or FL; T0 = T0 or FT; A = []; B = []; f = lambda q, sg: uv(q, sg, side); m = V3(side, 1, 1)
    for z in zs: a, b = L0(z), T0(z); c = b - a; u = ((a_(z) - a) + (b_(z) - a_(z)) * (1 - np.cos(np.linspace(0, pi, n))) / 2) / c; tk = tc * c * thin(z); A.append([V3(X + (yt(q) * tk + .003), a + c * q, z) * m for q in u]); B.append([V3(X - (yt(q) * tk + .003), a + c * q, z) * m for q in u])
    o.grid(A, [[f(q, 1) for q in r] for r in A]); o.grid(B, [[f(q, -1) for q in r] for r in B])
    for i in (0, -1): R = A[i] + B[i][::-1]; o.fan(R, uv=[f(q, 1) for q in R])
    for j in (0, -1): Z_ = [[a[j], b[j]] for a, b in zip(A, B)]; o.grid(Z_, [[f(q, 1) for q in r] for r in Z_])
def fin(side, name):
    p = Part('fin', 'skin'); finpiece(p, side, np.linspace(.34, RZ[0] - .004, 3), FL, FT); finpiece(p, side, np.linspace(RZ[0], RZ[1], 8), FL, lambda z: FH(z) - .006); finpiece(p, side, [RZ[1] + .004, 3.6, 3.78, 3.88, 3.93, FTOP], FL, FT, 18, lambda z: 1. if z < 3.87 else np.interp(z, [3.87, 3.93, FTOP], [1, .7, .2]))
    r = Part(name, 'skin', (side * FXX, FH(RZ[0]), RZ[0])); finpiece(r, side, np.linspace(RZ[0] + .004, RZ[1] - .004, 8), lambda z: FH(z) + .006, FT, 10); r.end = (side * FXX, FH(RZ[1]), RZ[1])
    # the fin's foot runs forward as an air scoop; aerials and the tail light at the back edge
    loft(p, [(s, side * FXX, z, w, h) for s, z, w, h in ((14.42, .68, .05, .06), (14.46, .69, .075, .085), (14.9, .70, .085, .09), (15.4, .68, .05, .05))], lambda s, k: uvV(V3(0, 15.6 + (s - 14.4) * .3, .95 + .1 * abs(k - .5)), 1, side), 12); p.tube([(side * FXX, s, z) for s, z in ((14.415, .68), (14.425, .68))], [.045, .045], 10, (.01, .01, .01), mat='stores')
    for z, c in ((3.24, (.70, .68, .62)), (3.02, (.06, .06, .06))): p.tube([(side * FXX, FT(z) - .03, z), (side * FXX, FT(z) + .10, z), (side * FXX, FT(z) + .15, z)], [.032, .028, .010], 8, c, mat='stores')
    finpiece(p, side, [.02, -.3, -.6, -.9, -1.04, -1.085], lambda z: 15.72 + (-.21 - z) * .80 if z < -.21 else 15.72, lambda z: 17.6, 12, lambda z: 1 if z > -1.06 else .3, 2.06, lambda z: 15.72 + (-.21 - z) * .80 if z < -.21 else 15.72, lambda z: 17.6, uvK, .03)
    for V_ in p.V[-1:-9:-1]:
        lo = V_[:, 2] < .1; V_[lo, 2] -= (V_[lo, 1] - 16.4) * .19 * np.minimum(0, V_[lo, 2]) / 1.085 * (V_[lo, 1] > 16.4) 
    return p, r
FR, FLp = fin(1, 'rudderR'), fin(-1, 'rudderL')
# ---------- air brake: one large plate on the back, hinged in front ----------
BK = Part('brakeRT', 'skin', (0, 8.02, onbody(8.02, 0) - .03)); R = [[V3(x * w, s, onbody(s, x * w) + .012) for x in np.linspace(-1, 1, 11)] for s, w in zip(np.linspace(8.02, 10.15, 9), (.40, .44, .46, .47, .47, .46, .45, .42, .36))]; U = [[q - V3(0, 0, .035) for q in r] for r in R]; BK.grid(R, [[uvA(q) for q in r] for r in R]); BK.grid(U, col=(.46, .47, .45), mat='stores')
for a, b in ((R[0], U[0]), (R[-1], U[-1]), ([r[0] for r in R], [r[0] for r in U]), ([r[-1] for r in R], [r[-1] for r in U])): BK.grid([a, b], col=(.25, .26, .26), mat='stores')
# ---------- the two nozzles, which swing up and down round a ball joint: 12 outer flaps over 12 seals, 24 inner leaves, throat, liner, flame holder. uv.x = 1 marks the inside ----------
LIP, NS, NP = 19.98, .98, 19.02
def nozzle(o, side):
    ball = [(NP + .54 * sin(a), .54 * cos(a)) for a in np.linspace(-.55, .16, 7)]
    N = Part('nozzleR' if side > 0 else 'nozzleL', 'hot', (side * EX, NP, 0)); re = .368 + .152 * o; rt = .300 + .135 * o; pt = lambda a, r, s: V3(side * EX + cos(a) * r * NS, LIP - (14.60 - s) * NS, sin(a) * r * NS); INs = lambda G: [[(1., j / max(1, len(r) - 1)) for j in range(len(r))] for r in G]; AX = V3(side * EX, 0, 0)
    ring = lambda r, s, m=36: [pt(a, r, s) for a in np.linspace(0, 2 * pi, m, endpoint=False)]
    N.grid([[V3(side * EX + cos(a) * r, s, sin(a) * r) for a in np.linspace(0, 2 * pi, 36, endpoint=False)] for s, r in ball], close=True, flip=True, col=(.13, .12, .11))
    R = [ring(.535, 13.60), ring(.556, 13.70), ring(.560, 13.72), ring(.556, 13.75), ring(.552, 13.752), ring(.552, 13.85), ring(.545, 13.853), ring(.52, 13.87)]; N.grid(R, close=True, flip=True, col=np.repeat(np.array([.10, .20, .24, .22, .10, .13, .10, .04])[:, None, None], 36, 1) * np.ones(3))
    prof = lambda s: float(np.interp(s, [13.85, 13.95, 14.08, 14.22, 14.36, 14.48, 14.60], [.546, .549, .540 + .004 * o, .518 + .014 * o, .482 + .044 * o, .436 + .092 * o, re + .016]))
    for i in range(12):
        a0 = 2 * pi * (i + .5) / 12; tone = .86 + .28 * ((i * 5) % 7) / 6; Sx = [13.852, 13.95, 14.08, 14.20, 14.23, 14.38, 14.50, 14.60]; Wd = [.236, .240, .240, .238, .212, .205, .196, .188]; Hc = [.15, .17, .18, .17, .16, .135, .11, .08]; G = []; Cc = []
        for s, wd, c in zip(Sx, Wd, Hc): t = np.linspace(-1, 1, 6); r = prof(s); G.append([pt(a0 + wd * q, r * (1 + .012 * (1 - q * q)), s) for q in t]); Cc.append([[c * tone * (1 - .25 * abs(q) ** 3) * k for k in (1., .97, .93)] for q in t])
        N.grid(G, flip=True, col=np.array(Cc)); edge = [[p - (p - AX - V3(0, p[1], 0)) * .030 for p in (r[0], r[-1])] for r in G]
        N.grid([[r[0], e[0]] for r, e in zip(G, edge)], col=(.03, .028, .026)); N.grid([[r[-1], e[1]] for r, e in zip(G, edge)], flip=True, col=(.03, .028, .026)); N.grid([G[-1], [pt(a0 + .188 * q, re - .004, 14.60) for q in np.linspace(-1, 1, 6)]], flip=True, col=(.06, .055, .05))
        b0 = 2 * pi * i / 12; G = [[pt(b0 + .085 * q, prof(s) - .014 - (.012 if abs(q) > .9 else 0), s) for q in (-1, -.4, .4, 1)] for s in (13.86, 14.05, 14.25, 14.42, 14.555)]; N.grid(G, flip=True, col=np.repeat(np.array([.05, .075, .085, .08, .06])[:, None, None], 4, 1) * np.ones(3))
    for i in range(24):
        fl = i % 2 == 1; a0 = 2 * pi * i / 24; wd = .150 if fl else .122; d = 0 if fl else -.010; e = 14.60 if fl else 14.557; G = []; Cc = []
        for s, r, c in ((e, re - .004, .40), (14.45, re - .030 - .012 * o, .46), (14.25, rt + .062 - .02 * o, .38), (14.10, rt + .012, .26), (14.03, rt, .16), (13.96, rt + .014, .10), (13.74, .495, .055)): t = np.linspace(-1, 1, 5); G.append([pt(a0 + wd * q, r + d - (.004 if fl and abs(q) < .3 else 0), s) for q in t]); Cc.append([[c * (1. if fl else .55) * (1 - .30 * abs(q)) * k for k in (1., .96, .88)] for q in t])
        N.grid(G, INs(G), col=np.array(Cc))
    L = [ring((.50 if k < 3 else .50 - .013 * (k - 2)) + (.007 if k % 2 else -.004), s, 36) for k, s in enumerate(np.linspace(13.76, 13.10, 11))]; N.grid(L, [[(1., .5)] * 36] * 11, close=True, col=np.repeat(np.linspace(.09, .045, 11)[:, None, None], 36, 1) * V3(1.05, .95, .85)); N.fan(ring(.42, 13.07, 36), col=(.02, .018, .016), uv=[(1., .5)] * 36)
    for r in (.15, .26, .36): g = [ring(r - .020, 13.19, 24), ring(r, 13.13, 24), ring(r + .020, 13.19, 24), ring(r, 13.165, 24), ring(r - .020, 13.19, 24)]; N.grid(g, [[(1., .5)] * 24] * 5, close=True, col=(.16, .12, .09))
    for i in range(16): a = 2 * pi * i / 16; t = V3(-sin(a), 0, cos(a)) * .006; N.add([pt(a, .13, 13.15) - t, pt(a, .13, 13.15) + t, pt(a, .39, 13.15) + t, pt(a, .39, 13.15) - t], [(0, 1, 2, 3)], [(1., .5)] * 4, (.13, .10, .08))
    g = [ring(r, s, 20) for r, s in ((.17, 13.07), (.15, 13.15), (.09, 13.27), (.03, 13.34))]; N.grid(g, [[(1., .5)] * 20] * 4, close=True, flip=True, col=(.09, .075, .06)); N.fan(g[-1], col=(.09, .075, .06), uv=[(1., .5)] * 20); return N
# ---------- stores and small parts (vertex colours) ----------
WH, GR, OD, DK, LG = (.30, .31, .31), (.26, .27, .275), (.16, .175, .17), (.035, .035, .038), (.28, .29, .295); YB, BB, YE = (.48, .36, .05), (.30, .16, .06), (.60, .345, .014)
st = Part('stores', 'stores')
def missile(name, L, r, col, nose, fins, piv, bands=(), nl=.12, seg=16):
    p = Part(name, 'stores', piv); x, s, z = piv; f = s - L / 2; q = np.array((0, .04, .14, .32, .55, .8, 1.)); rr = r * np.sin(q * pi / 2) ** .62; rr[0] = .004; k = [f + nl * L * a for a in q]; p.tube([(x, a, z) for a in k], rr, seg, nose, cap=True); p.tube([(x, a, z) for a in (k[-1], f + .965 * L, f + L)], [r * 1.004, r * 1.004, r * .86], seg, col); p.tube([(x, f + L - .03, z), (x, f + L + .004, z)], [r * .6, r * .6], 10, (.02, .02, .02))
    for a, w, c in bands: p.tube([(x, f + a * L, z), (x, f + a * L + w, z)], [r * 1.012] * 2, seg, c, cap=False)
    for a, pts, th in fins:
        for i in range(4): t = pi / 4 + i * pi / 2; u = V3(cos(t), 0, sin(t)); n = V3(-sin(t), 0, cos(t)) * th; b = V3(x, f + a * L, z) + u * r * .9; Q = [b + V3(0, c, 0) + u * h for c, h in pts]; m = len(Q); mid = sum(Q) / m; p.add([v + n * .35 for v in Q] + [v - n * .35 for v in Q] + [mid + n, mid - n], [(j, (j + 1) % m, 2 * m) for j in range(m)] + [((j + 1) % m + m, j + m, 2 * m + 1) for j in range(m)] + [(j + m, (j + 1) % m + m, (j + 1) % m, j) for j in range(m)], None, tuple(np.array(col) * .92))
    return p
def pylon(x, rows, w, col=GR, o=None):                                                  # rows: (z, leading edge, trailing edge)
    t = np.linspace(0, 1, 11); L = []; o = o or st
    for z, a, b in rows: y = w * np.minimum(1, np.sin(t * pi) ** .55 * 1.02); L.append([(x + v, a + (b - a) * q, z) for q, v in zip(t, y)] + [(x - v, a + (b - a) * q, z) for q, v in list(zip(t, y))[::-1][1:-1]])
    o.grid(L, close=True, col=col); o.fan(L[-1], col=col)
# 2000 litre tank: 6 m long, 0.76 m thick, fine ends, no fins
TS = np.array((0, .006, .02, .05, .09, .14, .20, .28, .36, .45, .58, .66, .74, .81, .87, .93, .97, .992, 1.)); TW = np.sqrt(np.maximum(0, 1 - np.abs(np.where(TS < .36, (TS - .36) / .36, np.where(TS > .58, (TS - .58) / .42, 0))) ** 1.9)) ** 1.15; TW[0] = .02; TW[-1] = .03; TL, TRa = 6.0, .38
def tank(name, x, s, z):
    p = Part(name, 'skin', (x, s + TL / 2, z)); L = [[V3(x + cos(a) * TRa * w, s + TL * q, z + sin(a) * TRa * w) for a in np.linspace(-pi / 2, 3 * pi / 2, 29)] for q, w in zip(TS, TW)]; p.grid(L, [[uvT(TL * q, k) for k in np.linspace(0, 1, 29)] for q in TS]); return p
XT, XM, XO = 3.26, 4.62, 6.10; ZT = -.36; tips = []
R73 = ((.045, ((0, 0), (.10, .12), (.15, .12), (.14, 0)), .006), (.13, ((0, 0), (.16, .17), (.22, .17), (.20, 0)), .006), (.855, ((0, 0), (.20, .19), (.40, .19), (.40, 0)), .007))
for sd in (1, -1):
    n = 0 if sd > 0 else 1; x = sd * XT; zw = ZW(XT)                                     # inner pylon and tank
    pylon(x, ((zw - .02, 11.95, 15.2), (zw - .22, 11.65, 15.1), (zw - .44, 11.45, 14.9), (zw - .60, 11.45, 14.7)), .07, YE); tips.append(tank('tankR' if sd > 0 else 'tankL', x, 9.95, ZT))
    x = sd * XM; zw = ZW(XM); pylon(x, ((zw - .02, 13.2, 15.5), (zw - .18, 12.95, 15.45), (zw - .40, 12.8, 15.2)), .06, YE); st.box((x - .055, 12.7, zw - .47), (x + .055, 15.0, zw - .39), GR, taper=(.9, .98))      # middle pylon: a large guided missile
    tips.append(missile(f'agm{n}', 3.88, .19, WH, (.42, .43, .42), ((.12, ((0, 0), (.16, .16), (.24, .16), (.24, 0)), .010), (.58, ((0, 0), (.80, .36), (1.20, .36), (1.20, 0)), .012)), (x, 13.75, zw - .67), ((.27, .04, YB), (.50, .04, BB)), nl=.11, seg=18))
    x = sd * XO; zw = ZW(XO); pylon(x, ((zw - .01, 14.45, 16.2), (zw - .12, 14.25, 16.15), (zw - .24, 14.15, 16.0)), .045, YE); st.box((x - .05, 13.7, zw - .31), (x + .05, 16.2, zw - .23), GR, taper=(.8, .97))      # outer pylon: short missile
    tips.append(missile(f'aam{n}', 2.9, .085, WH, (.10, .10, .10), R73, (x, 14.75, zw - .42), ((.30, .03, YB), (.42, .03, BB)), nl=.075))
    x = sd * 1.10; st.box((x - .06, 11.6, -.90), (x + .06, 13.8, -.70), YE, taper=(1.2, 1.05)); c0 = V3(x, 12.75, -1.06); b = Part(f'bomb{n}0', 'stores', tuple(c0)); B_ = 2.75; q = np.array((0, .012, .05, .12, .22, .34, .50, .64, .74, .80, .84, .985, 1.))      # one bomb under each engine
    b.tube([(x, c0[1] - B_ / 2 + k_ * B_, c0[2]) for k_ in q], np.array([.02, .036, .08, .13, .163, .175, .175, .165, .14, .115, .105, .09, .06]) * 1., 18, OD); b.tube([(x, c0[1] - B_ / 2 + k_ * B_, c0[2]) for k_ in (.13, .155)], [.139, .150], 18, YB, cap=False)
    for i in range(4): t = pi / 4 + i * pi / 2; u = V3(cos(t), 0, sin(t)); nn = V3(-sin(t), 0, cos(t)) * .005; Q = [c0 + u * .09 + V3(0, .80, 0), c0 + u * .08 + V3(0, 1.34, 0), c0 + u * .26 + V3(0, 1.34, 0), c0 + u * .26 + V3(0, 1.05, 0)]; b.add([v + nn for v in Q] + [v - nn for v in Q], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (3, 2, 6, 7)], None, OD)
    tips.append(b)
long_ = Part('aam2', 'stores', (0, 13.4, -.26))                                          # two long missiles, one behind the other, between the engines
for s in (11.55, 15.45): long_.merge(missile('m', 3.6, .10, WH, (.42, .43, .42), ((.40, ((0, 0), (.25, .13), (.75, .13), (.75, 0)), .007), (.90, ((0, 0), (.02, .24), (.20, .24), (.20, 0)), .006)), (0, s, -.26), ((.22, .03, YB), (.45, .03, BB)))); st.box((-.05, s - .8, -.20), (.05, s + .8, .10), YE)
tips.append(long_)
def patch(o, s_a, s_b, w, col, lift, n=8, x0=0.):
    G_ = []
    for s in np.linspace(s_a, s_b, n): f = (s - s_a) / (s_b - s_a); h = w * max(.05, sin(pi * min(max(f, .02), .98)) ** .5); G_.append([V3(x0 + x, s, onbody(s, x0 + x) + lift) for x in np.linspace(-h, h, 7)])
    o.grid(G_, col=col)
# gun on the right shoulder: port and its burnt trough; infrared ball ahead of the glass, right of the middle
def trough(s_a, s_b, z, w, col, lift):
    G_ = []
    for s in np.linspace(s_a, s_b, 9): f = (s - s_a) / (s_b - s_a); h = w * max(.05, sin(pi * min(max(f, .02), .98)) ** .5); G_.append([V3(side_x(s, z + q) + lift, s, z + q) for q in np.linspace(-h, h, 5)])
    st.grid(G_, col=col)
trough(6.05, 7.05, .86, .085, (.10, .10, .10), .010); trough(6.80, 7.0, .86, .05, (.008, .008, .008), .016)
BX, BS = .20, 3.42; bz = onbody(BS, BX); st.tube([(BX, BS + .34, bz + .02), (BX, BS + .18, bz + .055), (BX, BS + .02, bz + .065), (BX, BS - .02, bz + .065)], [.03, .10, .115, .112], 16, GR, sz=.95)
def ball(o, c, r, col, n=18, m=12): o.grid([[(c[0] + r * sin(a) * cos(b), c[1] + r * sin(a) * sin(b), c[2] + r * cos(a)) for b in np.linspace(0, 2 * pi, n, endpoint=False)] for a in np.linspace(.001, pi - .001, m)], close=True, col=col)
ball(st, (BX, BS - .02, bz + .085), .098, (.012, .014, .022)); st.tube([(BX, BS - .121, bz + .10), (BX, BS - .113, bz + .10)], [.028, .036], 12, (.05, .10, .14))
# air data boom on the nose, probes, aerials
st.tube([(0, s, .16) for s in (.03, -.03, -.30, -.32, -.72, -.78)], [.036, .030, .022, .015, .010, .003], 10, (.42, .43, .43))
for sd in (1, -1):
    z = .95; x = side_x(3.30, z); st.tube([(sd * (x - .02), 3.40, z), (sd * (x + .10), 3.36, z + .06), (sd * (x + .13), 3.28, z + .075), (sd * (x + .13), 2.98, z + .075)], [.024, .018, .013, .006], 8, (.30, .30, .30)); x = side_x(3.05, .30); st.tube([(sd * (x - .02), 3.08, .30), (sd * (x + .08), 3.04, .30), (sd * (x + .12), 2.94, .30)], [.026, .018, .005], 8, (.20, .20, .20))
def blade(s, z, h, c, k=.55, x=0., col=GR):
    o = [(x + d, s, z) for d in (.008, -.008)]; q = lambda e, d: [(x + d, s, z), (x + d, s + c, z), (x + d * .5, s + c + abs(h) * .25, z + h), (x + d * .5, s + c * (1 - k) + abs(h) * .25, z + h)]; st.fan(q(0, .008), col=col, flip=h < 0); st.fan(q(0, -.008), col=col, flip=h > 0); a, b = q(0, .008), q(0, -.008); st.grid([[a[0], a[3], a[2], a[1]], [b[0], b[3], b[2], b[1]]], col=col)
blade(8.0 + 2.35, onbody(10.35, 0) - .02, .36, .20); blade(5.0, onbody(5.0, 0, True) + .02, -.16, .20, col=YE); blade(7.4, onbody(7.4, 0, True) + .02, -.12, .26, col=YE)
# ---------- put it together ----------
root = bpy.data.objects.new('su37', None); bpy.context.scene.collection.objects.link(root)
for p in (WR[0], WL[0], FR[0], FLp[0]): body.merge(p)
objs = [p.build(mats, parent=root, angle=46 if p is body else 32) for p in (body, tub, gl, fr, duct, *WR[1:], *WL[1:], *SB, *CN, FR[1], FLp[1], BK, *(() if CLEAN else (st, *tips)))]
for sd in (1, -1):
    nz = nozzle(0, sd).build(mats, parent=root, fix=False); b = nozzle(1, sd).build(mats, parent=root, fix=False); nz.shape_key_add(name='shut'); k = nz.shape_key_add(name='open', from_mix=False); k.value = 0; assert len(b.data.vertices) == len(nz.data.vertices)
    for i, v in enumerate(b.data.vertices): k.data[i].co = v.co
    bpy.data.objects.remove(b); objs.append(nz)
print('TRIS', sum(len(p.vertices) - 2 for o in bpy.context.scene.objects if o.type == 'MESH' for p in o.data.polygons), [(o.name, sum(len(p.vertices) - 2 for p in o.data.polygons)) for o in objs])
print('PLACES', {k: [round(float(v), 2) for v in (q[0], q[2] + mesh.ZO, q[1] - mesh.S0)] for k, q in dict(jackNose=(0, 3.3, onbody(3.3, 0, True)), jackR=(2.6, 13.2, ZW(2.6) - .12), muzzle=(side_x(6.8, .86), 6.8, .86), eye=D((0, 4.735, .955)), lip=(EX, LIP, 0), finlight=(FXX, FT(3.24) + .15, 3.24), ball=(BX, BS, bz + .085), tank=(XT, 12.95, ZT), agm=(XM, 13.75, ZW(XM) - .67), aam=(XO, 14.75, ZW(XO) - .42), bomb=(1.1, 12.75, -1.06), tip=(7.6, 16, ZW(TIP)), pivot=(EX, NP, 0)).items()}, 'x, up, back, as the game counts')
print('HINGES', {p.name: [round(float(v), 3) for v in (np.array(p.end) - np.array(p.pivot))] for p in (*WR[1:], *WL[1:], FR[1], FLp[1])})
bpy.ops.wm.save_as_mainfile(filepath=out + '/su37.blend')
