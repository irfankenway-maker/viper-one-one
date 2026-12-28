# Builds the F/A-18E from stations measured on a three-view of the real aircraft. python3 tools/f18.py -- out_dir   (or blender -b --factory-startup -P tools/f18.py -- out_dir)
# s = metres back from the tip of the nose, z = metres above the engines' centre line, x = metres to the right. The cockpit, nozzle and store helpers follow tools/f16.py.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mesh; from mesh import *
from functools import lru_cache
mesh.S0 = 10.4; mesh.ZO = .05
out = sys.argv[sys.argv.index('--') + 1]; os.makedirs(out, exist_ok=True); CLEAN = os.environ.get('CLEAN')      # CLEAN=1: no stores, for comparing outlines with drawings
bpy.ops.wm.read_factory_settings(use_empty=True)
mats = {n: bpy.data.materials.new(n) for n in ('skin', 'stores', 'glass', 'cockpit', 'hot', 'frame', 'rubber')}
for k, c in dict(skin=(.45, .47, .5), stores=(.8, .8, .8), glass=(.3, .33, .35), cockpit=(.1, .1, .11), hot=(.2, .18, .16), frame=(.2, .21, .23), rubber=(.02, .02, .02)).items(): mats[k].diffuse_color = (*c, 1)
V3 = lambda *a: np.array(a, float)
T = lambda *kv: spline([a for a, _ in kv], [b for _, b in kv])
# ---------- atlas: every piece of skin has a flat, measured place on one square texture ----------
SC = .0456
def uvF(s, k): return (.004 + s / 17.6, .625 + .37 * k)                                  # fuselage; k: 0 belly seam .. 1 all the way round
def quad(q, sg, side): return (0 if side > 0 else 1) + (0 if sg > 0 else 2)
def uvW(q, sg, side): return (.008 + quad(q, sg, side) * .248 + (abs(q[0]) - 1.28) * SC, .372 + (q[1] - 8.95) * SC)
def uvS(q, sg, side): return (.006 + quad(q, sg, side) * .1235 + (abs(q[0]) - .92) * .0445, .212 + (q[1] - 14.15) * .0355)
def uvV(q, sg, side): return (.506 + quad(q, sg, side) * .1235 + (q[1] - 12.55 - .953 * (q[2] - .15) * .97) * .0385, .212 + (q[2] - .12) * .0555)      # the fins lie sheared on the sheet; sg: outer or inner face
def uvI(s, k): return (.008 + (s - 8.3) * .125, .008 + .185 * k)                          # both intakes share one place
def uvT(s, k): return (.31 + s * .0335, .012 + .18 * k)                                   # all three tanks share one place; s from the tank's own nose
def uvB(q, sg, side): return (.52 + quad(q, sg, side) * .055 + (abs(q[0]) - .7) * .06, .015 + (q[1] - 8.6) * .04)
# ---------- fuselage: nose barrel with spine, leading edge extensions, two engine tunnels ----------
zt = T((0, -.33), (.05, -.27), (.2, -.19), (.45, -.09), (.8, .02), (1.3, .17), (1.81, .32), (2.5, .50), (3.32, .67), (3.6, .72), (4.5, .80), (5.6, .90), (6.2, .97), (6.9, 1.02), (8.5, 1.03), (9.85, 1.01), (11.3, .90), (12.76, .75), (14.67, .565), (15.7, .52), (16.80, .36))
zb = T((0, -.37), (.05, -.42), (.2, -.485), (.45, -.54), (.9, -.59), (2, -.605), (8.7, -.575), (9.6, -.62), (10.6, -.78), (13, -.80), (15, -.68), (16.8, -.25))
hw = T((0, .02), (.05, .075), (.2, .165), (.45, .27), (.8, .38), (1.3, .465), (1.83, .51), (2.5, .54), (3.3, .565), (4.3, .59), (5.5, .615), (7, .625), (8.5, .60), (10, .55), (11, .46), (13, .30), (14.7, .19), (16, .12), (16.8, .07))
za = T((0, -.35), (.8, -.27), (1.8, -.14), (3, -.04), (4.3, .02), (8, .04), (12, .05), (16.8, 0))         # widest line of the barrel
nup = T((0, 2), (2.4, 2.0), (3.4, 2.12), (5, 2.2), (7, 2.05), (10, 2), (16.8, 2)); ndn = T((0, 2), (2, 2.1), (3.5, 2.4), (8, 2.6), (12, 2.4), (16.8, 2))
zc = T((0, -.35), (.5, -.29), (1.8, -.12), (3, .06), (4.2, .27), (5.5, .29), (6.7, .25), (8, .17), (9.1, .10), (12, .06), (14, .02), (16.8, 0))    # height of the thin edge, and the point the sections are drawn from
ws = T((4.05, .50), (4.24, .575), (4.6, .74), (5.0, .92), (5.45, 1.10), (5.95, 1.30), (6.45, 1.465), (6.95, 1.60), (7.46, 1.715), (8.26, 1.86), (9.07, 1.935), (9.86, 1.935), (10.15, 1.84), (10.5, 1.60), (12, 1.45), (13.4, 1.36), (14.2, 1.22), (15, 1.10), (15.9, 1.02), (16.4, .93))
ts = T((4.05, .004), (5, .008), (7, .013), (9, .020), (9.9, .030), (10.4, .05), (13, .06), (15, .07), (16.4, .05))
slu = T((4.05, .12), (5, .16), (6.5, .20), (8.5, .24), (10, .26), (13, .24), (16.4, .15)); sld = T((4.05, .05), (6, .08), (9, .10), (13, .15), (16.4, .15))
# engine tunnels: a rounded box that leans in at the foot in front and becomes a round pipe at the back
No = T((9, 1.31), (10, 1.36), (11.5, 1.34), (12.8, 1.24), (14, 1.10), (15.2, 1.02), (16.2, .985), (16.8, .965)); Ni = T((9, .62), (9.6, .56), (10.4, .22), (12, .12), (16.2, .045), (16.8, .035))
Nt = T((9, -.08), (9.7, .02), (10.4, .36), (12, .46), (14, .485), (16, .475), (16.8, .465)); Nb = T((9, -1.09), (10.2, -1.12), (11.5, -1.075), (13.3, -.92), (14.6, -.81), (15.7, -.70), (16.3, -.575), (16.8, -.465))
Nn = T((9, 6), (10.5, 4.6), (12, 3.3), (13.5, 2.6), (15, 2.2), (16.8, 2)); Nk = T((9, .29), (11, .27), (12.5, .20), (14, .10), (15.2, .02), (16.8, 0))
def ell(x, z, a, b, n): q = ((np.abs(x) / a) ** n + (np.abs(z) / b) ** n) ** (1 / n) + 1e-9; return (q - 1) * np.hypot(x, z) / q
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def field(s, x, z, shelf=True):
    c = za(s); Z = z - c; X = np.abs(x); d = ell(x, Z, hw(s), np.where(Z >= 0, zt(s) - c, c - zb(s)), np.where(Z >= 0, nup(s), ndn(s)))
    if s > 9.0:
        g = float(np.interp(s, [9.0, 9.75, 10.0, 16.8], [-.16, -.012, .004, .004])); o, i, t, b = float(No(s)), float(Ni(s)), float(Nt(s)), float(Nb(s)); cz = (t + b) / 2; cx = (o + i) / 2
        n = ell(X - cx - Nk(s) * (z - cz), z - cz, max(.05, (o - i) / 2 + g), max(.05, (t - b) / 2 + g), float(Nn(s))); d = smin(d, n, float(np.interp(s, [9, 10, 11.5, 15, 16.8], [.02, .08, .22, .14, .04])))
        if s > 9.9: w = float(np.interp(s, [9.9, 10.6, 16.2, 16.8], [.1, .55, .5, .16])); f = ell(x, z - (t + zb(s)) / 2, w, max(.05, (t - zb(s)) / 2 - .05), 4.); d = smin(d, f, float(np.interp(s, [9.9, 11, 16, 16.8], [.05, .2, .15, .03])))
    if shelf and s > 4.05:
        Z = z - zc(s); w = ws(s); e = np.maximum(np.abs(Z) - ts(s) - np.maximum(w - X, 0) * np.where(Z >= 0, slu(s), sld(s)), X - w); d = smin(d, e, float(np.interp(s, [4.05, 5, 7, 9, 12, 15, 16.4], [.02, .12, .26, .30, .26, .14, .05])))
    return d
N1, N2, N3 = 30, 18, 7                                                                   # belly..edge, edge..cockpit rim, rim..spine
rimx = T((0, .01), (.8, .13), (2.6, .28), (3.4, .235), (3.6, .32), (3.8, .375), (4.1, .42), (4.5, .455), (5.4, .46), (5.9, .41), (6.8, .33), (8, .28), (12, .20), (16.8, .1))
def resample(P, n, bias=None):
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); u = np.linspace(0, 1, n + 1); u = u if bias is None else bias(u); return np.stack([np.interp(u * L[-1], L, P[:, i]) for i in (0, 1)], 1)
@lru_cache(None)
def half(s, shelf=True):
    m = 881; u = np.linspace(-1, 1, 801); th = np.sign(u) * np.abs(u) ** 2.1 * pi / 2; c = float(zc(s)); r = np.linspace(0, 2.2, m)[None]; X = np.cos(th)[:, None] * r; Zz = c + np.sin(th)[:, None] * r; f = field(s, X, Zz, shelf)
    k = np.minimum(((f < 0) * np.arange(m)).max(1), m - 2); a = f[np.arange(801), k]; b = f[np.arange(801), k + 1]; R = (k + a / (a - b + 1e-12)) * (2.2 / (m - 1)); return np.stack([np.cos(th) * R, c + np.sin(th) * R], 1)
def section(s, shelf=True):
    H = half(s, shelf).copy(); H[0, 0] = H[-1, 0] = 0; e = 400; up = H[e:]; j = e + int(np.argmin(np.abs(up[:, 0] - min(float(rimx(s)), H[e, 0] * .72)) + (up[:, 1] < zc(s) + .02) * 9))
    A = resample(H[:e + 1], N1); B = resample(H[e:j + 1], N2, lambda u: u ** 1.3); C = resample(H[j:], N3); R = np.concatenate([A, B[1:], C[1:]]); L = (R * np.array((-1, 1)))[::-1]; P = np.concatenate([R, L[1:]])
    return np.stack([P[:, 0], np.full(len(P), s), P[:, 1]], 1)
M = 2 * (N1 + N2 + N3); JR = N1 + N2; JL = M - JR
C0, C1 = 3.48, 5.62                                                                      # the cockpit opening
ST = np.unique(np.round(np.concatenate([[.012, .04, .09, .16, .26, .38, .52, .68, .86], np.arange(1.05, 3.4, .16), [C0], np.arange(3.62, 5.6, .14), [C1], np.arange(5.76, 9.0, .17), np.arange(9.0, 10.7, .12), np.arange(10.8, 13.9, .22), np.arange(13.95, 16.3, .17), [16.4]]), 4))
body = Part('body', 'skin'); P = np.array([section(float(s)) for s in ST])
def arcs(P): L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P[:, [0, 2]], axis=0), axis=1))]); return L / L[-1]
A0 = arcs(section(9.)); UV = [[uvF(s, k) for k in .5 * arcs(p) + .5 * A0] for s, p in zip(ST, P)]
cock = [C0 - 1e-6 <= ST[i] and ST[i + 1] <= C1 + 1e-6 for i in range(len(ST) - 1)]; keep = [[not (cock[i] and JR <= j < JL) for j in range(M)] for i in range(len(ST) - 1)]
body.grid(P, UV, keep=keep); body.fan(P[0][:-1], True, uv=UV[0][:-1])
AS = [16.4, 16.5, 16.62, 16.74, 16.80]; A = [section(s, False) for s in AS]; AU = [[uvF(s, k) for k in arcs(p)] for s, p in zip(AS, A)]
body.grid([P[-1], A[0]], [UV[-1], AU[0]]); body.grid(A, AU); EX = .50
def inward(p, k, s): c = V3(np.sign(p[0]) * EX if abs(p[0]) > .02 else 0, s, 0); q = c + (p - c) * k; q[1] = s; return q
body.grid([A[-1], [inward(p, .955, 16.80) for p in A[-1]], [inward(p, .94, 16.60) for p in A[-1]]], [AU[-1]] * 3)
def onbody(s, x, lower=False):                                                           # height of the skin at a place
    H = half(round(float(s), 3)); U = H[:400][::-1] if lower else H[400:]; U = U[np.argsort(U[:, 0])]; return float(np.interp(abs(x), U[:, 0], U[:, 1]))
def side_x(s, z): H = half(round(float(s), 3)); return float(H[np.argmin(np.abs(H[:, 1] - z)), 0])
# keel between the two nozzles
kl = Part('k', 'stores'); kl.tube([(0, 16.3, -.02), (0, 16.7, -.02), (0, 16.95, -.02), (0, 17.2, -.02), (0, 17.36, -.02)], [.17, .165, .12, .06, .015], 12, (.10, .10, .10), sz=1.9, sx=.62)
# ---------- cockpit tub, seat, pilot, panel ----------
I = [i for i in range(len(ST) - 1) if cock[i]]; s0, s1 = C0, C1; QS, QZ = .50, .145; DS, DZ = QS - .33, QZ - .045
tub = Part('tub', 'cockpit'); G = (.10, .105, .11); D = lambda a: (a[0], a[1] + DS, a[2] + DZ); E = lambda a: (a[0], a[1] + QS, a[2] + QZ)
def tbox(lo, hi, col, **k): tub.box(E(lo), E(hi), col, **k)
for J, f in ((JR, 0), (JL, 1)): tub.grid([[p, p + V3(-np.sign(p[0]) * .02, 0, -.16), V3(np.sign(p[0]) * min(.36, abs(p[0]) * .86), p[1], .22)] for p in (P[i][J] for i in range(I[0], I[-1] + 2))], flip=bool(f), col=G)
tub.box((-.42, s0 - .02, .14), (.42, s1 + .02, .22), G)
for s_ in (s0, s1): R_ = P[I[0] if s_ == s0 else I[-1] + 1]; tub.grid([[R_[j], V3(R_[j][0], s_, .2)] for j in range(JR, JL + 1)], col=G)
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
# ---------- canopy: windscreen in front of a thick bow, one bubble behind it ----------
ct = T((3.24, .665), (3.32, .705), (3.6, .865), (4.0, 1.07), (4.5, 1.265), (4.8, 1.31), (5.2, 1.325), (5.6, 1.295), (6.03, 1.225), (6.5, 1.115), (6.9, 1.03), (7.0, 1.015))
cw = T((3.24, .02), (3.30, .15), (3.45, .27), (3.7, .37), (4.0, .43), (4.5, .475), (5.0, .49), (5.5, .475), (6.0, .42), (6.5, .30), (6.85, .15), (7.0, .03))
cs = T((3.24, .655), (3.6, .665), (4.5, .68), (5.0, .70), (5.6, .765), (6.1, .85), (6.6, .945), (7.0, 1.005)); cc = T((3.24, .66), (3.8, .72), (4.5, .82), (5.2, .85), (5.8, .89), (6.4, .955), (7.0, 1.01))
def cpt(s, q, off=0.):                                                                   # q: 0 right edge .. 1 left edge
    z0 = min(float(cc(s)), float(ct(s)) - .004); b = float(ct(s)) - z0; w = float(cw(s)); a0 = -math.asin(min(.9, max(0, (z0 - float(cs(s))) / max(b, .02)) * .62)) if z0 > cs(s) else 0.; a = a0 + (pi - 2 * a0) * q; x = cos(a) * (w + off); z = z0 + sin(a) * (b + off)
    if sin(a) < 0: k = (z0 - float(cs(s))) / max(1e-3, -sin(a0) * (b + off)); z = z0 + sin(a) * (b + off) * max(1, k)
    return V3(x, s, z)
bow = lambda q, at=4.40: at + .10 * sin(pi * q) ** .8; Q_ = np.linspace(0, 1, 27); gl = Part('canopy', 'glass'); Tt = np.concatenate([[0, .02, .05, .10, .16], np.linspace(.25, 1, 9)])
gl.grid([[cpt(3.245 + (bow(q) - 3.245) * t, q) for q in Q_] for t in Tt]); gl.grid([[cpt(bow(q, 4.52) + (6.97 - bow(q, 4.52)) * t, q) for q in Q_] for t in np.linspace(0, 1, 20)])
fr = Part('frame', 'frame'); FC = (.20, .21, .22); RS = np.concatenate([[3.235, 3.26, 3.30, 3.36, 3.44, 3.54], np.linspace(3.66, 6.98, 34)])
fr.grid([[cpt(bow(q, a), q, o) for q in Q_] for a, o in ((4.385, -.014), (4.385, .010), (4.41, .015), (4.51, .015), (4.535, .010), (4.535, -.014))], col=FC)
for sg in (0, 1):                                                                        # rail: from the glass down on to the skin
    L = []
    for s in RS:
        g = cpt(max(s, 3.245), 0, .004); w = np.interp(s, [3.23, 3.30, 3.5, 4.0, 5.6, 6.3, 6.98], [.01, .035, .05, .055, .055, .05, .03]); x = float(g[0]); x2 = x + w * .62; zs = onbody(s, x2); L.append([p * V3(1 if sg == 0 else -1, 1, 1) for p in (V3(max(0, x - .012), s, g[2] + .016), V3(x + .006, s, g[2] + .006), V3((x + x2) / 2 + .012, s, (g[2] + zs) / 2 + .012), V3(x2, s, zs + .006), V3(x2 + .004, s, zs - .02))])
    fr.grid(L, flip=bool(sg), col=(.24, .255, .265))
fr.fan([cpt(6.97, q, .002) for q in Q_], col=FC)
# ---------- intakes: raked boxes that lean in at the foot, standing clear of the body ----------
IN = 48
def box_ring(o, i, t, b, k, n, grow=0.):                                                # rounded box, from the inner foot round
    a = np.linspace(0, 2 * pi, IN, endpoint=False); cx, cz = (o + i) / 2, (t + b) / 2; A_, B_ = (o - i) / 2 + grow, (t - b) / 2 + grow; c, s_ = np.cos(a), np.sin(a); r = (np.abs(c) ** n + np.abs(s_) ** n) ** (-1 / n)
    u, v = c * r, s_ * r; z = cz + v * B_; x = cx + u * A_ + k * (z - cz); return np.stack([x, z], 1)
rake = lambda x, z: 8.44 + np.clip(-.06 - z, 0, 2) * 1.36 + np.clip(x - .62, 0, 1) * .20
def ring(R, off, side): s = rake(R[:, 0], R[:, 1]) + off; q = np.stack([R[:, 0] * side, s, R[:, 1]], 1); return np.vstack([q, q[:1]])
ik = Part('intake', 'skin'); duct = Part('duct', 'cockpit')
for side in (1, -1):
    X_ = (1.295, .625, -.085, -1.085, .29); ro = box_ring(*X_, 6); ri = box_ring(*X_, 6, -.045); L = [ring(ri, .10, side), ring(ri, .03, side), ring(ro * .35 + ri * .65, .006, side), ring(ro * .7 + ri * .3, 0, side), ring(ro, .02, side)]
    for f in (.15, .32, .52, .75, 1.):
        s = rake(ro[:, 0], ro[:, 1]) + .02; s = s + (10.45 - s) * f; o, i, t, b, k, n = [np.array([float(F(max(v, 9.0))) for v in s]) for F in (No, Ni, Nt, Nb, Nk, Nn)]; h = np.clip((s - 9.0) / 1.0, 0, 1)
        o = 1.295 + (o - 1.295) * h; i = .625 + (np.maximum(i, .45) - .625) * h; t = -.085 + (np.minimum(t, .05) + .085) * h; b = -1.085 + (b + 1.085) * h; k = .29 + (k - .29) * h; g = -.035 * max(0, f - .75) * 4
        a = np.linspace(0, 2 * pi, IN, endpoint=False); c_, s_ = np.cos(a), np.sin(a); r = (np.abs(c_) ** 6 + np.abs(s_) ** 6) ** (-1 / 6); z = (t + b) / 2 + s_ * r * ((t - b) / 2 + g); x = (o + i) / 2 + c_ * r * ((o - i) / 2 + g) + k * (z - (t + b) / 2); q = np.stack([x * side, s, z], 1); L.append(np.vstack([q, q[:1]]))
    k_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.vstack([ro, ro[:1]]), axis=0), axis=1))]); k_ /= k_[-1]; ik.grid(L, [[uvI(p[1], k) for p, k in zip(q, k_)] for q in L])
    Dk = [L[0]]; c0 = V3((ri[:, 0].mean()) * side, 0, ri[:, 1].mean())
    for s, f, dx, dz in ((10.0, .97, 0, .02), (10.5, .92, -.05, .06), (11.2, .86, -.14, .18), (12.0, .80, -.25, .33), (12.8, .78, -.38, .48)): q = c0 + (np.stack([ri[:, 0] * side, np.zeros(IN), ri[:, 1]], 1) - c0) * f; q[:, 0] += dx * side; q[:, 2] += dz; q[:, 1] = s; Dk.append(np.vstack([q, q[:1]]))
    duct.grid(Dk, flip=True, col=np.repeat(np.array([.52, .42, .24, .11, .04, .012])[:, None, None], IN + 1, 1) * np.ones(3)); duct.fan(Dk[-1][:-1], col=(.004, .004, .004))
    # the plate that keeps the slow air of the body out of the intake
    zz = np.linspace(.02, -.98, 7); ik.grid([[V3(side * (x + .27 * (z + .5) * w), (float(rake(.62, z)) + d) if d < .5 else 10.1, z) for z in zz] for x, d, w in ((.565, -.34, .5), (.60, -.26, .8), (.605, 0, 1), (.60, .3, 1), (.60, .9, 1))], [[uvI(s, .5 + j * .02) for j in range(7)] for s in (8.7, 8.8, 9.1, 9.5, 10.0)])
body.merge(ik)
# ---------- wings ----------
ZW = lambda x: .095 - (x - 1.3) * .072; TIP = 6.20; CUT = 4.50
def le(x): return 9.07 + (x - 1.95) * .572 - (.0 if x <= CUT else .135)
te = lambda x: 13.645 - (x - 1.43) * .055; chord = lambda x: te(x) - le(x); lfS = lambda x: 9.93 + (x - 1.93) * .412; hiS = lambda x: 12.33 + (x - 1.3) * .112
def yt(c): return 5 * (.2969 * np.sqrt(c) - .126 * c - .3516 * c ** 2 + .2843 * c ** 3 - .1036 * c ** 4)
def wing(side, name):
    w = Part(name, 'skin'); W = lambda q, sg: uvW(q, sg, side); lf = lambda x: (lfS(x) - le(x)) / chord(x); hin = lambda x: (hiS(x) - le(x)) / chord(x); g = lambda x: .005 / chord(x); one = lambda x: 1.; zero = lambda x: 0.
    def piece(o, xs, lo, hi, n=16):
        A = []; B = []
        for x in xs: u = lo(x) + (hi(x) - lo(x)) * (1 - np.cos(np.linspace(0, pi, n))) / 2; c = chord(x); th = c * (.046 - .0012 * (x - 1.3)); z = ZW(x); A.append([(side * x, le(x) + c * q, z + yt(q) * th * 1.05 + .003) for q in u]); B.append([(side * x, le(x) + c * q, z - yt(q) * th * .95 - .003) for q in u])
        o.grid(A, [[W(q, 1) for q in r] for r in A], flip=side < 0); o.grid(B, [[W(q, -1) for q in r] for r in B], flip=side > 0)
        for i in (0, -1): R = A[i] + B[i][::-1]; o.fan(R, uv=[W(q, 1) for q in R])
        for j in (0, -1): Z_ = [[a[j], b[j]] for a, b in zip(A, B)]; o.grid(Z_, [[W(q, 1) for q in r] for r in Z_])
    sp = lambda a, b, k: np.linspace(a, b, k)
    piece(w, sp(1.29, 1.33, 2), lf, one); piece(w, sp(1.33, 1.94, 3), lf, lambda x: hin(x) - g(x)); piece(w, sp(1.94, 4.12, 6), lf, lambda x: hin(x) - g(x)); piece(w, sp(4.12, CUT, 2), lf, lambda x: hin(x) - g(x)); piece(w, sp(CUT + .001, 6.09, 5), lf, lambda x: hin(x) - g(x)); piece(w, sp(6.09, TIP, 2), zero, one)
    l = Part(name + '_lef', 'skin', (side * 1.95, lfS(1.95), ZW(1.95))); piece(l, sp(1.95, CUT, 7), zero, lambda x: lf(x) - g(x), 14); piece(l, sp(CUT + .004, 6.08, 5), zero, lambda x: lf(x) - g(x), 14); l.end = (side * 6.08, lfS(6.08), ZW(6.08))
    f = Part(name + '_flap', 'skin', (side * 1.34, hiS(1.34), ZW(1.34))); piece(f, sp(1.34, 4.115, 6), lambda x: hin(x) + g(x), one, 12); f.end = (side * 4.115, hiS(4.115), ZW(4.115))
    a = Part(name + '_ail', 'skin', (side * 4.13, hiS(4.13), ZW(4.13))); piece(a, sp(4.13, 6.08, 5), lambda x: hin(x) + g(x), one, 12); a.end = (side * 6.08, hiS(6.08), ZW(6.08))
    # fairings of the flap hinges under the wing
    for x, L_, r in ((2.55, .95, .06), (3.75, .85, .055), (4.95, .6, .045)): s = hiS(x) - .55 * L_; w.merge(tubeskin([(side * x, s + L_ * q, ZW(x) - np.interp(q, [0, .5, 1], [.085, .075, .030])) for q in (0, .15, .4, .7, .92, 1)], [r * k for k in (.1, .7, 1, .85, .35, .05)], 8, lambda q: W(q, -1)))
    return w, l, f, a
def tubeskin(path, radii, seg, uv): t = np.linspace(0, 2 * pi, seg, endpoint=False); R = [[V3(p[0] + cos(a) * r * .7, p[1], p[2] + sin(a) * r) for a in t] for p, r in zip(path, radii)]; o = Part('t', 'skin'); o.grid(R, [[uv(q) for q in r] for r in R], close=True); return o
WR, WL = wing(1, 'wingR'), wing(-1, 'wingL')
# ---------- tailplanes ----------
def stab(side, name):
    p = Part(name, 'skin', (side * 1.0, 16.30, -.03)); LE = lambda x: 17.0 - (3.54 - x) * 1.054 if x <= 3.54 else 17.; TE = lambda x: 17.12 + (x - .98) * .613 if x <= 3.05 else 18.39 - (x - 3.05) * .67; n = 14; u = (1 - np.cos(np.linspace(0, pi, n))) / 2; Y = yt(u); A = []; B = []
    for x in (.96, 1.3, 1.7, 2.1, 2.5, 2.85, 3.05, 3.25, 3.46, 3.54):
        a, c = LE(x), TE(x) - LE(x); t = c * (.034 - .004 * (x - 1)) * (1 if x < 3.5 else .3); z = -.03 - (x - 1) * .045; A.append([(side * x, a + c * q, z + t * y + .003) for q, y in zip(u, Y)]); B.append([(side * x, a + c * q, z - t * y - .003) for q, y in zip(u, Y)])
    f = lambda q, sg: uvS(q, sg, side); p.grid(A, [[f(q, 1) for q in r] for r in A]); p.grid(B, [[f(q, -1) for q in r] for r in B])
    for i in (0, -1): R = A[i] + B[i][::-1]; p.fan(R, uv=[f(q, 1) for q in R])
    Z_ = [[a[-1], b[-1]] for a, b in zip(A, B)]; p.grid(Z_, [[f(q, 1) for q in r] for r in Z_]); return p
SR, SL = stab(1, 'stabR'), stab(-1, 'stabL')
# ---------- fins, leaning out by 20 degrees, each with its rudder ----------
FL = lambda z: 12.83 + (z - .66) * .953; FT = lambda z: 15.66 + (z - .54) * .185; FH = lambda z: 15.03 + (z - .54) * .36; CANT = tan(radians(20)); FX = lambda z: 1.0 + (z - .5) * CANT; NV = V3(cos(radians(20)), 0, -sin(radians(20))); RZ = (.62, 2.18); FTOP = 2.82
def finpiece(o, side, zs, a_, b_, n=14, thin=lambda z: 1.):
    A = []; B = []; f = lambda q, sg: uvV(q, sg, side); m = V3(side, 1, 1)
    for z in zs: a, b = FL(z), FT(z); c = b - a; u = ((a_(z) - a) + (b_(z) - a_(z)) * (1 - np.cos(np.linspace(0, pi, n))) / 2) / c; tk = (.043 - .010 * (z - .5) / 2.3) * c * thin(z); C = V3(FX(z), 0, z); A.append([(C + V3(0, a + c * q, 0) + NV * (yt(q) * tk + .003)) * m for q in u]); B.append([(C + V3(0, a + c * q, 0) - NV * (yt(q) * tk + .003)) * m for q in u])
    o.grid(A, [[f(q, 1) for q in r] for r in A]); o.grid(B, [[f(q, -1) for q in r] for r in B])
    for i in (0, -1): R = A[i] + B[i][::-1]; o.fan(R, uv=[f(q, 1) for q in R])
    for j in (0, -1): Z_ = [[a[j], b[j]] for a, b in zip(A, B)]; o.grid(Z_, [[f(q, 1) for q in r] for r in Z_])
def fin(side, name):
    p = Part('fin', 'skin'); finpiece(p, side, np.linspace(.15, RZ[0] - .004, 4), FL, FT); finpiece(p, side, np.linspace(RZ[0], RZ[1], 8), FL, lambda z: FH(z) - .006); finpiece(p, side, [RZ[1] + .004, 2.4, 2.6, 2.74, 2.795, FTOP], FL, FT, 18, lambda z: 1. if z < 2.75 else np.interp(z, [2.75, 2.795, FTOP], [1, .7, .15]))
    r = Part(name, 'skin', (side * FX(RZ[0]), FH(RZ[0]), RZ[0])); finpiece(r, side, np.linspace(RZ[0] + .004, RZ[1] - .004, 7), lambda z: FH(z) + .006, FT, 10); r.end = (side * FX(RZ[1]), FH(RZ[1]), RZ[1])
    # warning and jamming pods at the top, the tail light between them
    for z, s, L_, r_ in ((2.60, 15.05, 1.22, .062), (2.40, 14.95, 1.05, .052)): p.merge(tubeskin([(side * FX(z), s + L_ * q, z) for q in (0, .06, .2, .7, .93, 1)], [r_ * k for k in (.1, .6, 1, 1, .8, .3)], 10, lambda q: uvV(V3(0, 15.0, 2.70), 1, side)))   # (plain dark paint)
    p.tube([(side * FX(2.5), FT(2.5) - .02, 2.5), (side * FX(2.5), FT(2.5) + .06, 2.5), (side * FX(2.5), FT(2.5) + .10, 2.5)], [.03, .028, .010], 8, (.75, .72, .66), mat='stores'); return p, r
FR, FLp = fin(1, 'rudderR'), fin(-1, 'rudderL')
# ---------- air brakes: the spoilers on the leading edge extensions, hinged in front ----------
def brake(side, name):
    c = [(.80, 8.72), (1.44, 8.52), (1.44, 9.12), (.80, 9.52)]; p = Part(name, 'skin', (side * 1.12, 8.62, onbody(8.62, 1.12))); R = []; f = lambda q: uvB(q, 1, side)
    for v in np.linspace(0, 1, 6): R.append([V3(side * x, s, onbody(s, x) + .012) for x, s in (((1 - u) * (c[0][0] + (c[3][0] - c[0][0]) * v) + u * (c[1][0] + (c[2][0] - c[1][0]) * v), (1 - u) * (c[0][1] + (c[3][1] - c[0][1]) * v) + u * (c[1][1] + (c[2][1] - c[1][1]) * v)) for u in np.linspace(0, 1, 5))])
    U = [[q - V3(0, 0, .020) for q in r] for r in R]; p.grid(R, [[f(q) for q in r] for r in R]); p.grid(U, col=(.46, .47, .45), mat='stores')
    for a, b in ((R[0], U[0]), (R[-1], U[-1]), ([r[0] for r in R], [r[0] for r in U]), ([r[-1] for r in R], [r[-1] for r in U])): p.grid([a, b], col=(.30, .31, .31), mat='stores')
    return p
BR = [brake(1, 'brakeRT'), brake(-1, 'brakeLT')]
# ---------- the two F414 nozzles: 12 outer flaps over 12 seals, 24 inner leaves, throat, liner, flame holder. uv.x = 1 marks the inside ----------
LIP, NS, NP = 17.46, .82, 16.66
def nozzle(o, side):
    N = Part('nozzleR' if side > 0 else 'nozzleL', 'hot', (side * EX, NP, 0)); re = .368 + .152 * o; rt = .300 + .135 * o; pt = lambda a, r, s: V3(side * EX + cos(a) * r * NS, LIP - (14.60 - s) * NS, sin(a) * r * NS); INs = lambda G: [[(1., j / max(1, len(r) - 1)) for j in range(len(r))] for r in G]; AX = V3(side * EX, 0, 0)
    ring = lambda r, s, m=36: [pt(a, r, s) for a in np.linspace(0, 2 * pi, m, endpoint=False)]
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
    L = [ring(.50 + (.007 if k % 2 else -.004), s, 36) for k, s in enumerate(np.linspace(13.76, 12.75, 11))]; N.grid(L, [[(1., .5)] * 36] * 11, close=True, col=np.repeat(np.linspace(.09, .045, 11)[:, None, None], 36, 1) * V3(1.05, .95, .85)); N.fan(ring(.505, 12.72, 36), col=(.02, .018, .016), uv=[(1., .5)] * 36)
    for r in (.17, .32, .44): g = [ring(r - .020, 12.84, 24), ring(r, 12.78, 24), ring(r + .020, 12.84, 24), ring(r, 12.815, 24), ring(r - .020, 12.84, 24)]; N.grid(g, [[(1., .5)] * 24] * 5, close=True, col=(.16, .12, .09))
    for i in range(16): a = 2 * pi * i / 16; t = V3(-sin(a), 0, cos(a)) * .006; N.add([pt(a, .13, 12.80) - t, pt(a, .13, 12.80) + t, pt(a, .47, 12.80) + t, pt(a, .47, 12.80) - t], [(0, 1, 2, 3)], [(1., .5)] * 4, (.13, .10, .08))
    g = [ring(r, s, 20) for r, s in ((.17, 12.72), (.15, 12.80), (.09, 12.92), (.03, 12.99))]; N.grid(g, [[(1., .5)] * 20] * 4, close=True, flip=True, col=(.09, .075, .06)); N.fan(g[-1], col=(.09, .075, .06), uv=[(1., .5)] * 20); return N
# ---------- stores and small parts (vertex colours) ----------
WH, GR, OD, DK, LG = (.30, .31, .31), (.26, .27, .275), (.095, .102, .062), (.035, .035, .038), (.28, .29, .295); YB, BB = (.48, .36, .05), (.30, .16, .06)
st = Part('stores', 'stores'); st.merge(kl)
class Toe:                                                                               # things under a wing stand with their noses 4 degrees outwards, as on the real aircraft
    def __init__(s, x, s0): s.x, s.s0, s.t = x, s0, tan(radians(4)) * np.sign(x)
    def __call__(s, p, k=0):
        for i in range(k, len(p.V)): p.V[i] = p.V[i] + (s.s0 - p.V[i][:, 1:2]) * np.array([[s.t, 0, 0]])
        return p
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
# 480 gallon tank: 5.55 m long, 0.77 m thick, a round body with fine ends and no fins
TS = np.array((0, .006, .02, .05, .09, .14, .20, .28, .36, .45, .55, .64, .72, .80, .87, .93, .97, .992, 1.)); TW = np.sqrt(np.maximum(0, 1 - np.abs(np.where(TS < .40, (TS - .40) / .40, np.where(TS > .55, (TS - .55) / .45, 0))) ** np.where(TS < .4, 2.0, 1.75))); TW = np.where(TS < .4, TW ** 1.15, TW ** 1.25); TW[0] = .02; TW[-1] = .03
TL, TRa = 5.55, .385
def tank(name, x, s, z):
    p = Part(name, 'skin', (x, s + TL / 2, z)); L = [[V3(x + cos(a) * TRa * w, s + TL * q, z + sin(a) * TRa * w) for a in np.linspace(-pi / 2, 3 * pi / 2, 29)] for q, w in zip(TS, TW)]; p.grid(L, [[uvT(TL * q, k) for k in np.linspace(0, 1, 29)] for q in TS]); return p
XT, ZT, ST_, XM, XO = 2.26, -.80, 7.75, 3.45, 4.47; tips = []; XR = 6.60
tips += [tank('tankC', 0, 7.65, -1.33)]; pylon(0, ((-.70, 9.0, 11.9), (-.85, 8.85, 11.8), (-1.0, 8.8, 11.75)), .06)
for sd in (1, -1):
    zr = ZW(TIP) - .0; xm = sd * 6.30                                                    # tip launcher, and the missile on its outer side
    st.grid([[(xm + dx * k, s, zr + dz * k2) for dx, dz in ((-.09, -.045), (-.09, .045), (-.035, .075), (.035, .075), (.09, .045), (.09, -.045), (.035, -.075), (-.035, -.075))] for s, k, k2 in ((10.62, .12, .15), (10.74, .45, .6), (10.98, .85, 1), (11.3, 1, 1), (13.35, 1, 1), (13.46, .8, .8))], close=True, col=GR); st.fan([(xm + dx * .8, 13.46, zr + dz * .8) for dx, dz in ((-.09, -.045), (-.09, .045), (-.035, .075), (.035, .075), (.09, .045), (.09, -.045), (.035, -.075), (-.035, -.075))], col=GR)
    for s in (11.3, 12.4): st.box((min(xm + sd * .08, xm + sd * .24), s, zr - .02), (max(xm + sd * .08, xm + sd * .24), s + .26, zr + .02), DK)
    k = len(st.V); x = sd * XT; toe = Toe(x, 10.6); zw = ZW(XT)                          # inner pylon and tank
    pylon(x, ((zw + .02, 9.65, 12.65), (zw - .16, 9.35, 12.55), (zw - .36, 9.10, 12.35), (zw - .50, 9.10, 12.2)), .065); toe(st, k); t = toe(tank('tankR' if sd > 0 else 'tankL', x, ST_, ZT)); tips.append(t)
    k = len(st.V); x = sd * XM; toe = Toe(x, 11.2); zw = ZW(XM)                          # middle pylon: twin rack with two bombs side by side
    pylon(x, ((zw + .02, 10.3, 12.75), (zw - .16, 10.05, 12.7), (zw - .34, 9.9, 12.5)), .058); st.tube([(x, s, zw - .39) for s in (9.92, 10.1, 12.2, 12.4)], [.02, .07, .07, .03], 10, GR); [st.box((x - .20, s, zw - .44), (x + .20, s + .12, zw - .34), DK, taper=(.6, 1)) for s in (10.55, 11.0, 11.5)]; toe(st, k)
    for j, dx in enumerate((-.205, .205)):
        dz = zw - .56; c0 = V3(x + dx, 11.15, dz); b = Part(f'bomb{0 if sd > 0 else 1}{j}', 'stores', tuple(c0)); B_ = 2.22; q = np.array((0, .012, .05, .12, .22, .34, .50, .64, .74, .80, .84, .985, 1.)); b.tube([(c0[0], c0[1] - B_ / 2 + k_ * B_, dz) for k_ in q], [.018, .030, .066, .103, .129, .1365, .1365, .122, .096, .082, .080, .062, .045], 16, OD); b.tube([(c0[0], c0[1] - B_ / 2 + k_ * B_, dz) for k_ in (.13, .155)], [.110, .119], 16, YB, cap=False); b.tube([(c0[0], c0[1] - B_ / 2 + k_ * B_, dz) for k_ in (-.012, .012)], [.022, .031], 10, LG)
        for i in range(4): t = pi / 4 + i * pi / 2; u = V3(cos(t), 0, sin(t)); n = V3(-sin(t), 0, cos(t)) * .004; Q = [c0 + u * .07 + V3(0, .76, 0), c0 + u * .06 + V3(0, 1.08, 0), c0 + u * .19 + V3(0, 1.08, 0), c0 + u * .19 + V3(0, .90, 0)]; b.add([v + n for v in Q] + [v - n for v in Q], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (3, 2, 6, 7)], None, OD)
        tips.append(toe(b))
    k = len(st.V); x = sd * XO; toe = Toe(x, 11.6); zw = ZW(XO)                          # outer pylon: guided missile
    pylon(x, ((zw + .02, 11.0, 12.85), (zw - .14, 10.75, 12.8), (zw - .30, 10.6, 12.6)), .052); st.box((x - .05, 10.4, zw - .36), (x + .05, 12.3, zw - .29), GR, taper=(.9, .98)); toe(st, k)
    tips.append(toe(missile(f'agm{0 if sd > 0 else 1}', 2.49, .152, (.20, .208, .185), (.03, .034, .04), ((.42, ((0, 0), (.95, .21), (1.18, .21), (1.18, 0)), .008), (.90, ((0, 0), (.05, .20), (.17, .20), (.17, 0)), .008)), (x, 11.45, zw - .52), ((.16, .03, YB), (.55, .03, BB)), nl=.085, seg=18)))
    tips.append(missile(f'aam{0 if sd > 0 else 1}', 3.02, .0635, WH, (.20, .20, .19), ((.13, ((0, 0), (.12, .10), (.17, .16), (.235, .16), (.20, 0)), .006), (.86, ((0, 0), (.20, .16), (.42, .16), (.40, 0)), .006)), (sd * XR, 12.0, ZW(TIP)), ((.10, .05, GR), (.30, .03, YB), (.36, .03, BB)), nl=.045))
# targeting pod low on the left engine tunnel, long missile on the right one
def pod(x, z, s, L, r):
    q = np.array((0, .012, .05, .10, .16, .9, .96, 1)); st.tube([(x, s + L * a, z) for a in q], r * np.array((.35, .62, .86, .97, 1, 1, .8, .5)), 16, LG); st.box((x - .06, s + .02, z - .09), (x + .06, s + .16, z + .03), (.02, .03, .05), taper=(.8, 1))
    for a in (.17, .30, .62, .88): st.tube([(x, s + L * a, z), (x, s + L * a + .012, z)], [r * 1.008] * 2, 16, DK, cap=False)
    st.box((x - .05, s + L * .25, z + r * .7), (x + .05, s + L * .75, z + r + .16), GR)
pod(-1.17, -1.24, 9.95, 1.85, .165); tips.append(missile('aam2', 3.66, .089, WH, (.34, .34, .33), ((.44, ((0, 0), (.30, .165), (.36, .165), (.36, 0)), .006), (.885, ((0, 0), (.15, .20), (.30, .20), (.27, 0)), .006)), (1.17, 11.9, -1.21), ((.20, .03, YB), (.42, .03, BB)))); st.box((1.12, 11.0, -1.14), (1.22, 12.8, -1.0), GR)
# gun port and its trough on top of the nose
def patch(o, s_a, s_b, w, col, lift, n=8, x0=0.):
    G_ = []
    for s in np.linspace(s_a, s_b, n): f = (s - s_a) / (s_b - s_a); h = w * max(.05, sin(pi * min(max(f, .02), .98)) ** .5); G_.append([V3(x0 + x, s, onbody(s, x0 + x) + lift) for x in np.linspace(-h, h, 7)])
    o.grid(G_, col=col)
patch(st, 1.78, 2.20, .115, (.13, .135, .135), .005); patch(st, 1.86, 2.10, .055, (.008, .008, .008), .010)
# probes, incidence vanes, blade aerials in front of the windscreen, other aerials
for sd in (1, -1):
    z = -.30; x = side_x(2.35, z); st.tube([(sd * (x - .02), 2.45, z), (sd * (x + .10), 2.40, z - .05), (sd * (x + .115), 2.33, z - .055), (sd * (x + .115), 2.10, z - .055)], [.022, .018, .014, .007], 8, (.30, .30, .30)); x = side_x(2.75, -.02); st.tube([(sd * (x - .02), 2.78, -.02), (sd * (x + .06), 2.75, -.02), (sd * (x + .10), 2.66, -.02)], [.028, .018, .005], 8, (.20, .20, .20))
def blade(s, z, h, c, k=.55, x=0., col=GR):
    o = [(x + d, s, z) for d in (.008, -.008)]; q = lambda e, d: [(x + d, s, z), (x + d, s + c, z), (x + d * .5, s + c + abs(h) * .25, z + h), (x + d * .5, s + c * (1 - k) + abs(h) * .25, z + h)]; st.fan(q(0, .008), col=col, flip=h < 0); st.fan(q(0, -.008), col=col, flip=h > 0); a, b = q(0, .008), q(0, -.008); st.grid([[a[0], a[3], a[2], a[1]], [b[0], b[3], b[2], b[1]]], col=col)
for i in range(5): x = (i - 2) * .062; blade(2.98 + abs(i - 2) * .02, onbody(3.0, x) - .015, .11, .085, .4, x)
blade(9.55, onbody(9.6, 0) - .02, .27, .24); blade(8.7, onbody(8.7, 0) - .02, .08, .16); blade(5.6, onbody(5.6, 0, True) + .02, -.20, .24); blade(4.3, onbody(4.3, 0, True) + .02, -.13, .16); blade(7.0, onbody(7.0, 0, True) + .02, -.10, .30)
# arrestor hook under the tail: striped bar and shoe
HK = [(0, 14.0, onbody(14.0, 0, True) - .05), (0, 15.6, -.80), (0, 17.05, -.60), (0, 17.28, -.58)]
for i in range(8): a = V3(*HK[1]) + (V3(*HK[2]) - V3(*HK[1])) * i / 8; b = V3(*HK[1]) + (V3(*HK[2]) - V3(*HK[1])) * (i + 1) / 8; st.tube([a, b], [.042, .042], 10, (.5, .5, .49) if i % 2 else (.03, .03, .03))
st.tube([HK[0], HK[1]], [.05, .045], 10, GR); st.box((-.07, 17.03, -.66), (.07, 17.30, -.56), (.12, .12, .12), taper=(.8, .8))
# ---------- put it together ----------
root = bpy.data.objects.new('f18', None); bpy.context.scene.collection.objects.link(root)
for p in (WR[0], WL[0], FR[0], FLp[0]): body.merge(p)
objs = [p.build(mats, parent=root, angle=46 if p is body else 32) for p in (body, tub, gl, fr, duct, *WR[1:], *WL[1:], SR, SL, FR[1], FLp[1], *BR, *(() if CLEAN else (st, *tips)))]
for sd in (1, -1):
    nz = nozzle(0, sd).build(mats, parent=root, fix=False); b = nozzle(1, sd).build(mats, parent=root, fix=False); nz.shape_key_add(name='shut'); k = nz.shape_key_add(name='open', from_mix=False); k.value = 0; assert len(b.data.vertices) == len(nz.data.vertices)
    for i, v in enumerate(b.data.vertices): k.data[i].co = v.co
    bpy.data.objects.remove(b); objs.append(nz)
print('TRIS', sum(len(p.vertices) - 2 for o in bpy.context.scene.objects if o.type == 'MESH' for p in o.data.polygons), [(o.name, sum(len(p.vertices) - 2 for p in o.data.polygons)) for o in objs])
print('PLACES', {k: [round(float(v), 2) for v in (q[0], q[2] + mesh.ZO, q[1] - mesh.S0)] for k, q in dict(jackNose=(0, 3.1, onbody(3.1, 0, True)), jackR=(1.6, 11.2, ZW(1.6) - .10), muzzle=(0, 1.82, onbody(1.9, 0)), eye=D((0, 4.735, .955)), lip=(EX, LIP, 0), finlight=(FX(2.5), FT(2.5) + .10, 2.5)).items()}, 'x, up, back, as the game counts')
print('HINGES', {p.name: [round(float(v), 3) for v in (np.array(p.end) - np.array(p.pivot))] for p in (*WR[1:], *WL[1:], FR[1], FLp[1])})
bpy.ops.wm.save_as_mainfile(filepath=out + '/f18.blend')
