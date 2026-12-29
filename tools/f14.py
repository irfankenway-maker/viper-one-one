# Builds the F-14A from stations measured on views and cross sections of the aircraft (19.1 m long, 19.6 m over the open wings). python3 tools/f14.py -- out_dir   (or blender -b --factory-startup -P tools/f14.py -- out_dir)
# s = metres back from the tip of the radome, x = metres to the right, z = metres above the engines' centre line. Heights are written from the drawings' own zero, H below which the engines lie: h(..) turns one into the other.
# Crew, nozzles, missiles and small helpers are run from tools/su37.py by their headings, so keep those headings.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mesh; from mesh import *
from functools import lru_cache
mesh.S0 = 10.6; mesh.ZO = -.30; H = 1.255; h = lambda z: z + H
out = sys.argv[sys.argv.index('--') + 1]; os.makedirs(out, exist_ok=True); CLEAN = os.environ.get('CLEAN')
bpy.ops.wm.read_factory_settings(use_empty=True)
mats = {n: bpy.data.materials.new(n) for n in ('skin', 'stores', 'glass', 'cockpit', 'hot', 'frame')}
for k, c in dict(skin=(.45, .47, .5), stores=(.8, .8, .8), glass=(.3, .33, .35), cockpit=(.1, .1, .11), hot=(.2, .18, .16), frame=(.2, .21, .23)).items(): mats[k].diffuse_color = (*c, 1)
V3 = lambda *a: np.array(a, float)
T = lambda *kv: spline([a for a, _ in kv], [b for _, b in kv])
Th = lambda *kv: T(*[(a, b + H) for a, b in kv])                                         # heights, as read from the drawings
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'su37.py')).read()
def shared(a, b=None): i = SRC.index(a); exec(SRC[i:SRC.index(b, i) if b else None], globals())
# ---------- atlas: every piece of skin has a flat place on one square texture; tools/paint_f14.py knows the same places ----------
def quad(sg, side): return (0 if side > 0 else 1) + (0 if sg > 0 else 2)
def uvF(s, k): return (.004 + s * .0557, .625 + .37 * k)                                  # fuselage; k: 0 belly seam .. 1 all the way round
def uvW(q, sg, side): i = quad(sg, side); x = abs(q[0]); return (.004 + (i % 3) * .3325 + (x - 2.3) * .0448, (.472 if i < 3 else .320) + (q[1] - 10 - (x - 2.3) * .21) * .0425)      # wings lie along the sheet: right top, left top, right below, left below
def uvG(q, sg, side): x = abs(q[0]); return (.3365 + (0 if side > 0 else .3325) + (q[1] - 5.9) * .0438, .320 + (x - .5) * .0500) if sg > 0 else (.612 + (q[1] - 5.9) * .022, .004 + (x - .5) * .022)      # wing gloves; both undersides share one place
def uvN(s, k): return (.004 + (s - 6.3) * .0395, .152 + .155 * k)                         # both engine tunnels share one place
def uvV(q, sg, side): z = q[2] - H; return (.452 + quad(sg, side) * .1365 + (q[1] - 14.6 - (z + .62) * .70) * .0385, .152 + (z + .62) * .058)      # fins; sg: outer or inner face
def uvS(q, sg, side): x = abs(q[0]); return (.004 + quad(sg, side) * .151 + (q[1] - 14.35 - (x - 2.1) * .75) * .040, .004 + (x - 2.05) * .0475)
def uvT(s, k): return (.785 + s * .0445, .004 + .070 * k)                                 # both tanks share one place; s from the tank's own nose
def uvK(q, sg=1, side=1): return (.612 + (q[1] - 13.3) * .050, .085 + (-1.9 - (q[2] - H)) * .05)      # fins under the tail, all four faces
def uvR(s, k): return (.612 + (s - 14.0) * .045, .120 + .024 * k)                         # the feet of the fins
def uvA(q, low=False): return ((.885 if low else .785) + (q[0] + .82) * .055, .080 + (q[1] - 16.35) * .05)      # air brakes
# ---------- fuselage: nose barrel, spine behind the canopy, and the flat deck between the engines ----------
zt = Th((0, -.95), (.05, -.90), (.2, -.82), (.5, -.68), (.9, -.52), (1.4, -.36), (1.9, -.23), (2.5, -.10), (2.9, -.03), (3.3, .05), (3.7, .08), (4.1, .11), (5, .19), (6, .27), (7, .26), (8, .16), (9, .04), (10, -.14), (11, -.34), (12, -.49), (13, -.62), (14, -.72), (16, -.92), (17.6, -1.06))
zb = Th((0, -.99), (.05, -1.04), (.2, -1.11), (.5, -1.20), (.9, -1.29), (1.4, -1.365), (1.9, -1.40), (2.5, -1.42), (2.9, -1.43), (12, -1.43), (14.3, -1.41), (15, -1.37), (15.6, -1.32), (16.2, -1.27), (16.8, -1.23), (17.6, -1.15))
hw = T((0, .015), (.05, .07), (.2, .15), (.5, .26), (.9, .37), (1.4, .48), (1.9, .56), (2.5, .625), (2.9, .66), (3.3, .685), (3.7, .715), (4.1, .73), (5, .765), (6, .78), (7, .78), (9, .76), (11, .74), (14, .70), (17.6, .5))
za = Th((0, -.97), (.9, -.91), (1.9, -.84), (3, -.79), (5, -.74), (8, -.76), (12, -.92), (17.6, -1.11))       # widest line of the barrel, and the point the sections are drawn from
ndn = T((0, 2), (1.9, 2.3), (3, 2.8), (5, 3.2), (17.6, 3.2))
C0, C1 = 3.30, 7.40                                                                      # the cockpit opening, for a crew of two
dt = Th((7.4, .435), (8, .32), (8.5, .22), (9, .12), (9.5, .01), (10, -.09), (10.5, -.18), (11, -.27), (12, -.42), (13, -.57), (14, -.69), (15, -.79), (17.6, -1.03)); dw = T((7.4, .45), (9, .42), (10, .40), (12, .5), (17.6, .5))      # spine
sw = T((7.9, .45), (8.6, .72), (9.4, .92), (10.5, 1.02), (12, 1.12), (16.4, 1.12), (17.0, .98), (17.6, .72)); st_ = Th((7.9, -.75), (9, -.60), (10.5, -.48), (12, -.47), (13, -.58), (14.3, -.72), (15, -.79), (16.2, -.90), (16.8, -.95), (17.6, -1.06))      # deck
def ell(x, z, a, b, n): q = ((np.abs(x) / a) ** n + (np.abs(z) / b) ** n) ** (1 / n) + 1e-9; return (q - 1) * np.hypot(x, z) / q
def smin(a, b, k): m = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - m * m * k * .25
def field(s, x, z):
    c = za(s); Z = z - c; d = ell(x, Z, hw(s), np.where(Z >= 0, zt(s) - c, c - zb(s)), np.where(Z >= 0, 2., ndn(s)))
    if s >= C1 - .01: d = smin(d, ell(x, z - h(-.2), dw(s), np.maximum(dt(s) - h(-.2), .02), 2.3) if s < 9.2 else ell(x, z - (dt(s) - .5), dw(s), .5, 2.2), float(np.interp(s, [7.4, 9, 11, 14], [.10, .22, .30, .25])))
    if s > 7.9: t, b = st_(s), zb(s) + .01; d = smin(d, ell(x, z - (t + b) / 2, sw(s), max(.03, (t - b) / 2), 7.), .12)
    return d
N1, N2, N3 = 22, 14, 6                                                                   # belly..widest line, widest line..cockpit rim, rim..spine
rimx = T((0, .01), (.9, .12), (2.6, .24), (2.95, .25), (3.2, .34), (3.6, .415), (4.0, .445), (5, .465), (6.2, .455), (7, .405), (7.4, .36), (9, .26), (17.6, .2))
def resample(P, n, bias=None):
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); u = np.linspace(0, 1, n + 1); u = u if bias is None else bias(u); return np.stack([np.interp(u * L[-1], L, P[:, i]) for i in (0, 1)], 1)
def radial(f, cx, cz, th, rmax=1.9, m=900):                                              # where rays from one point leave the shape
    r = np.linspace(0, rmax, m)[None]; F = f(cx + np.cos(th)[:, None] * r, cz + np.sin(th)[:, None] * r); k = np.minimum(((F < 0) * np.arange(m)).max(1), m - 2); i = np.arange(len(th)); a, b = F[i, k], F[i, k + 1]; R = (k + a / (a - b + 1e-12)) * (rmax / (m - 1)); return np.stack([cx + np.cos(th) * R, cz + np.sin(th) * R], 1)
@lru_cache(None)
def half(s): u = np.linspace(-1, 1, 801); return radial(lambda X, Z: field(s, X, Z), 0, float(za(s)), np.sign(u) * np.abs(u) ** 1.5 * pi / 2)
def section(s):
    Q = half(s).copy(); Q[0, 0] = Q[-1, 0] = 0; e = 400; up = Q[e:]; j = e + int(np.argmin(np.abs(up[:, 0] - min(float(rimx(s)), Q[e, 0] * .72)) + (up[:, 1] < za(s) + .02) * 9))
    A = resample(Q[:e + 1], N1); B = resample(Q[e:j + 1], N2); C = resample(Q[j:], N3); R = np.concatenate([A, B[1:], C[1:]]); L = (R * np.array((-1, 1)))[::-1]; P = np.concatenate([R, L[1:]])
    return np.stack([P[:, 0], np.full(len(P), s), P[:, 1]], 1)
M = 2 * (N1 + N2 + N3); JR = N1 + N2; JL = M - JR
ST = np.unique(np.round(np.concatenate([[.012, .04, .09, .16, .26, .40, .56, .75, .96], np.arange(1.18, 2.9, .21), [2.95, 3.12, C0], np.arange(3.46, 7.3, .17), [C1 - .02, C1], np.arange(7.55, 9.3, .14), np.arange(9.4, 17.0, .3), [17.0, 17.25, 17.45, 17.6]]), 4))
body = Part('body', 'skin'); P = np.array([section(float(s)) for s in ST])
def arcs(P): L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P[:, [0, 2]], axis=0), axis=1))]); return L / L[-1]
A0 = arcs(section(7.0)); UV = [[uvF(s, k) for k in .5 * arcs(p) + .5 * A0] for s, p in zip(ST, P)]
cock = [C0 - 1e-6 <= ST[i] and ST[i + 1] <= C1 + 1e-6 for i in range(len(ST) - 1)]; keep = [[not (cock[i] and JR <= j < JL) for j in range(M)] for i in range(len(ST) - 1)]
body.grid(P, UV, keep=keep); body.fan(P[0][:-1], True, uv=UV[0][:-1]); body.fan(P[-1][:-1], uv=UV[-1][:-1])
def onbody(s, x, lower=False): Q = half(round(float(s), 3)); U = Q[:400][::-1] if lower else Q[400:]; U = U[np.argsort(U[:, 0])]; return float(np.interp(abs(x), U[:, 0], U[:, 1]))
def side_x(s, z): Q = half(round(float(s), 3)); return float(Q[np.argmin(np.abs(Q[:, 1] - z)), 0])
def loft(o, rows, uv, seg=28, n=2., flip=False, cap=True):                                  # rows: (s, x, z, half width, half height[, exponent]); seam underneath
    a = np.linspace(-pi / 2, 3 * pi / 2, seg + 1); L = []
    for s, x, z, w, hh, *e in rows: m = e[0] if e else n; r = (np.abs(np.cos(a)) ** m + np.abs(np.sin(a)) ** m) ** (-1 / m); L.append([V3(x + c * w, s, z + d * hh) for c, d in zip(np.cos(a) * r, np.sin(a) * r)])
    U = [[uv(q[1], k) for k in np.linspace(0, 1, seg + 1)] for q in (r[0] for r in L)]; o.grid(L, U, flip=flip)
    if cap: o.fan(L[0][:-1], uv=U[0][:-1]); o.fan(L[-1][:-1], uv=U[-1][:-1])
# ---------- wing gloves: the fixed roots that reach forward over the intakes and hold the moving wings between their two skins ----------
ge = T((5.95, 1.64), (6.5, 1.78), (7, 1.92), (7.5, 2.12), (8, 2.34), (9, 2.76), (10, 3.19), (10.36, 3.335), (10.62, 3.34), (11.1, 3.2), (11.8, 2.86), (12.1, 2.66), (12.55, 2.36), (13.04, 1.70), (13.28, 1.15))      # outer edge
gc = Th((5.95, -.475), (6.5, -.365), (7, -.32), (8, -.27), (9, -.24), (10, -.215), (11, -.215), (11.6, -.29), (12, -.36), (13, -.545), (13.28, -.60)); gz = Th((5.95, -.50), (6.5, -.44), (7, -.43), (8, -.455), (9, -.48), (10, -.51), (11, -.53), (12, -.555), (13.28, -.64)); gt = T((5.95, .012), (6.5, .035), (7, .06), (8, .085), (10, .105), (11, .105), (12, .10), (12.6, .07), (13.28, .02))
def gtop(s, x): e, c, z, t = float(ge(s)), float(gc(s)), float(gz(s)), float(gt(s)); xc = min(1.7, e * .84); return c - .165 * (xc - x) if x < xc else c - max(0, c - z - t) * (min(1, (x - xc) / max(.02, e - t - xc))) ** 2.1
def glove(side):
    A, B = [], []
    for s in np.concatenate([[5.95, 6.05, 6.25], np.arange(6.5, 10.3, .25), [10.36, 10.5, 10.62, 10.8, 11.0, 11.25, 11.5, 11.8, 12.1, 12.35, 12.55, 12.8, 13.04, 13.18, 13.28]]):
        e, z, t = float(ge(s)), float(gz(s)), float(gt(s)); xs = np.concatenate([np.linspace(.5, e - t - .25, 11), e - t - np.array([.16, .08, 0])]); a = np.linspace(pi / 2, 0, 5)[1:]
        A.append([V3(side * x, s, gtop(s, x)) for x in xs] + [V3(side * (e - t + t * cos(q)), s, z + t * sin(q)) for q in a]); B.append([V3(side * x, s, z - t - .11 * min(1, max(0, (e - t - x) / .9)) * min(1, (s - 5.9) / 2)) for x in xs] + [V3(side * (e - t + t * cos(q)), s, z - t * sin(q)) for q in a])
    body.grid(A, [[uvG(q, 1, side) for q in r] for r in A], flip=side < 0); body.grid(B, [[uvG(q, -1, side) for q in r] for r in B], flip=side > 0)
    for i in (0, -1): R = A[i] + B[i][::-1]; body.fan(R, uv=[uvG(q, 1, side) for q in R])
    # two low fences on the back, over the place where the wing slides in
    for x0, x1, a_, b_, hh in ((2.18, 2.18, 10.35, 12.25, .05), (1.06, 1.18, 11.2, 13.2, .05)):
        L = [V3(side * (x0 + (x1 - x0) * f), a_ + (b_ - a_) * f, 0) for f in np.linspace(0, 1, 9)]; up = lambda q: gtop(q[1], abs(q[0])) if q[1] < 13.2 else h(-.60); loft(body, [(q[1], q[0], up(q), .022, .005 + hh * sin(pi * min(.97, f + .03)) ** .6) for q, f in zip(L, np.linspace(0, 1, 9))], lambda s, k, x=(x0 + x1) / 2: uvG((x + .01 * k, s, 0), 1, side), 8)
for sd in (1, -1): glove(sd)
# ---------- engine tunnels: raked, leaning intakes in front, a round pipe with a square shoulder at the back ----------
EX = 1.48; IN = 48
nx = T((8.4, 1.37), (10, 1.42), (11, 1.44), (12, 1.46), (16, 1.455), (17.36, 1.48)); na = T((8.4, .375), (9.2, .395), (10, .455), (11, .54), (12, .62), (13, .65), (15, .645), (16.5, .635), (17.36, .612)); nz_ = Th((8.4, -1.06), (9.2, -1.075), (10, -1.12), (11, -1.18), (12, -1.30), (13, -1.34), (15, -1.32), (16.5, -1.27), (17.36, -1.255)); nb = T((8.4, .55), (9.2, .60), (10, .67), (11, .72), (12, .69), (13, .67), (15, .655), (16.5, .64), (17.36, .612)); nn = T((8.4, 9), (9.2, 8), (10, 5), (11, 3), (12, 2.25), (13, 2), (17.36, 2)); nk_ = T((8.4, .19), (9.5, .18), (10.5, .13), (11.5, .05), (12.5, 0), (17.36, 0))
bo = T((10.5, 1.66), (11.5, 2.0), (12.3, 2.22), (13.2, 2.32), (16.1, 2.32), (16.8, 2.24), (17.1, 2.13), (17.36, 2.02)); bt = Th((10.5, -.62), (12, -.47), (13, -.56), (13.7, -.592), (15, -.585), (16, -.60), (17, -.66), (17.36, -.72))
def nfield(s, x, z):
    c = nz_(s); d = ell(x - nx(s) - nk_(s) * (c - z), z - c, na(s), nb(s), float(nn(s)))
    if s > 10.5: o, t, b = float(bo(s)), float(bt(s)), float(np.interp(s, [10.5, 13, 16.4, 17.36], [h(-1.0), h(-1.24), h(-1.24), h(-1.15)])); d = smin(d, ell(x - (o + 1.08) / 2, z - (t + b) / 2, (o - 1.08) / 2, (t - b) / 2, 5.), .09)
    return d
NSt = np.concatenate([np.arange(6.3, 8.4, .5), np.arange(8.4, 17.3, .15), [17.36]]); NT = np.array([resample(radial(lambda X, Z: nfield(s, X, Z), float(nx(s)), float(nz_(s)), np.linspace(-pi / 2, 3 * pi / 2, 721), 1.4, 500), IN) for s in NSt])
def nring(s, side, grow=0.):                                                             # s: one place for every point of the ring
    s = np.broadcast_to(np.asarray(s, float), (IN + 1,)); x, z = [np.array([np.interp(s[j], NSt, NT[:, j, i]) for j in range(IN + 1)]) for i in (0, 1)]; cx, cz = nx(s) + nk_(s) * (nz_(s) - z), nz_(s); f = 1 + grow / .45; return np.stack([side * (cx + (x - cx) * f), s, cz + (z - cz) * (1 + grow / .6)], 1)
lipz = lambda z: np.where(z < h(-1.28), 8.48, 8.48 - (z - h(-1.28)) * 2.45); lip = np.maximum(6.4, lipz(nring(8.4, 1)[:, 2])); duct = Part('duct', 'cockpit'); nk = np.linspace(0, 1, IN + 1); NU = lambda G: [[uvN(p[1], k) for p, k in zip(q, nk)] for q in G]
for side in (1, -1):
    L = [nring(lip + .10, side, -.035), nring(lip + .03, side, -.030), nring(lip + .004, side, -.018), nring(lip, side, -.008), nring(lip + .02, side)] + [nring(lip + .02 + (9.3 - lip - .02) * f, side) for f in (.12, .28, .46, .64, .82, 1)] + [nring(float(s), side) for s in np.concatenate([np.arange(9.6, 17.2, .3), [17.25, 17.36]])]; e = L[-1]; C_ = V3(side * EX, 0, 0)
    for k, s in ((.945, 17.36), (.93, 17.10)): q = C_ + (e - C_ - V3(0, 17.36, 0)) * k; q[:, 1] = s; L.append(q)
    body.grid(L, NU(L[:-2]) + [NU([e])[0]] * 2, flip=side < 0); Dk = [L[0]]; r0 = L[0]
    for s, f in ((9.2, 0.), (9.9, .25), (10.6, .55), (11.3, .85), (12.0, 1.)):            # the duct narrows and turns round on its way to the engine
        a = np.arctan2(r0[:, 2] - h(-1.07), side * r0[:, 0] - 1.38); c = np.stack([side * (1.47 + .41 * np.cos(a)), np.full(IN + 1, s), h(-1.24) + .41 * np.sin(a)], 1); q = r0 * (1 - f) + c * f; q[:, 1] = s; Dk.append(q)
    duct.grid(Dk, flip=True, col=np.repeat(np.array([.52, .40, .24, .11, .035, .012])[:, None, None], IN + 1, 1) * np.ones(3)); duct.fan(Dk[-1][:-1], col=(.004, .004, .004))
# ---------- what lies between the nozzles: the pointed end of the deck with the fuel vent, and the hook under it ----------
loft(body, [(17.35, 0, h(-1.09), .56, .055, 5), (17.7, 0, h(-1.09), .42, .05, 5), (17.95, 0, h(-1.09), .30, .045, 4), (18.05, 0, h(-1.09), .22, .03, 4)], lambda s, k: uvF(17.3 + (s - 17.35) * .4, .1 + .8 * k), 20)
# ---------- cockpit tub, and the crew of two ----------
I = [i for i in range(len(ST) - 1) if cock[i]]; tub = Part('tub', 'cockpit'); G = (.10, .105, .11); FLOOR = h(-.62)
for J, f in ((JR, 0), (JL, 1)): tub.grid([[p, p + V3(-np.sign(p[0]) * .02, 0, -.16), V3(np.sign(p[0]) * min(.40, abs(p[0]) * .9), p[1], FLOOR)] for p in (P[i][J] for i in range(I[0], I[-1] + 2))], flip=bool(f), col=G)
tub.box((-.45, C0 - .02, FLOOR - .08), (.45, C1 + .02, FLOOR), G)
for s_ in (C0, C1): R_ = P[I[0] if s_ == C0 else I[-1] + 1]; tub.grid([[R_[j], V3(R_[j][0], s_, FLOOR)] for j in range(JR, JL + 1)], col=G)
D = lambda a: (a[0], a[1] + DS, a[2] + DZ); E = lambda a: (a[0], a[1] + QS, a[2] + QZ)
def tbox(lo, hi, col, **k): tub.box(E(lo), E(hi), col, **k)
for DS, DZ in ((-.10, h(-.56)), (1.44, h(-.52))): QS, QZ = DS + .36, DZ + .045; shared('for sg in (1, -1): tbox((sg * .25 - .09', '# ---------- canopy')
tub.box((-.40, 5.28, FLOOR), (.40, 5.36, h(.14)), (.06, .062, .065)); tub.box((-.42, 6.85, h(-.3)), (.42, 7.36, h(.08)), (.07, .073, .075), taper=(.8, .9))
# ---------- canopy: windscreen of three panes, then one long bubble with a hoop between the two seats ----------
ct = Th((2.92, -.02), (3.0, .015), (3.2, .115), (3.4, .215), (3.6, .315), (3.8, .41), (4.06, .525), (4.5, .63), (4.86, .68), (5.41, .70), (5.9, .678), (6.55, .59), (7.04, .505), (7.40, .437))
cw = T((2.92, .03), (3.0, .17), (3.23, .335), (3.58, .415), (3.9, .44), (4.5, .463), (5.4, .468), (6.5, .432), (7.03, .39), (7.40, .355)); cs = Th((2.92, -.05), (3.23, -.09), (3.58, -.07), (3.9, .0), (4.2, .04), (5, .07), (6.5, .13), (7.40, .12)); cc = Th((2.92, -.04), (3.23, -.05), (3.6, .0), (3.9, .09), (4.2, .16), (5, .22), (6.5, .24), (7.40, .18)); CE = 7.395
def cpt(s, q, off=0.):                                                                   # q: 0 right edge .. 1 left edge
    z0 = min(float(cc(s)), float(ct(s)) - .004); b = float(ct(s)) - z0; w = float(cw(s)); a0 = -.02; a = a0 + (pi - 2 * a0) * q; c, d = cos(a), max(0, sin(a)); m = float(np.interp(s, [2.9, 3.2, 3.8, 4.2], [2., 2.5, 2.4, 2.])); r = (abs(c) ** m + abs(d) ** m) ** (-1 / m); return V3(c * r * (w + off), s, z0 + d * r * (b + off) if sin(a) > 0 else z0 + (float(cs(s)) - z0) * min(1, -sin(a) / .02))
bow = lambda q, at=3.80: at + .10 * sin(pi * q) ** .8; Q_ = np.linspace(0, 1, 29); gl = Part('canopy', 'glass'); Tt = np.concatenate([[0, .03, .08, .15], np.linspace(.25, 1, 8)])
gl.grid([[cpt(2.93 + (bow(q) - 2.93) * t, q) for q in Q_] for t in Tt]); gl.grid([[cpt(bow(q, 3.90) + (CE - bow(q, 3.90)) * t, q) for q in Q_] for t in np.linspace(0, 1, 24)])
fr = Part('frame', 'frame'); FC = (.20, .21, .22); RS = np.concatenate([[2.925, 2.95, 3.0, 3.08, 3.18], np.linspace(3.3, CE, 30)])
for hoop, b in ((((3.77, -.014), (3.77, .010), (3.79, .014), (3.90, .014), (3.915, .010), (3.915, -.014)), 1), (((5.50, -.012), (5.50, .007), (5.515, .010), (5.595, .010), (5.61, .007), (5.61, -.012)), 0), (((7.28, -.014), (7.28, .008), (7.30, .012), (7.39, .012), (7.415, -.004)), 0)): fr.grid([[cpt(min(bow(q, a) if b else a, 7.40), q, o) + V3(0, max(0, a - 7.40), 0) for q in Q_] for a, o in hoop], col=FC)
for sg in (1, -1):                                                                       # the two posts of the windscreen
    R = [cpt(s, .5 - sg * np.interp(s, [3.0, 3.86], [.235, .20]), .008) for s in np.linspace(3.0, 3.86, 12)]; fr.grid([[p + V3(-.020, 0, -.002), p + V3(0, 0, .006), p + V3(.020, 0, -.002)] for p in R], col=FC)
for sg in (0, 1):                                                                        # rail: from the glass down on to the skin
    L = []
    for s in RS:
        g = cpt(max(s, 2.93), 0, .004); w = np.interp(s, [2.9, 3.0, 3.3, 3.9, 7.4], [.01, .04, .055, .05, .05]); x = float(g[0]); x2 = x + w * .62; zs = onbody(min(s, C1 - .03), x2); L.append([p * V3(1 if sg == 0 else -1, 1, 1) for p in (V3(max(0, x - .012), s, g[2] + .016), V3(x + .006, s, g[2] + .006), V3((x + x2) / 2 + .010, s, (g[2] + zs) / 2 + .012), V3(x2, s, zs + .006), V3(x2 + .004, s, zs - .02))])
    fr.grid(L, flip=bool(sg), col=(.26, .275, .285))
# ---------- the moving wings: drawn wide open; each turns about one bolt, and carries its slat, flap and spoilers along ----------
PV = (2.615, 10.86, h(-.545)); ZW = lambda x: h(-.525) - (x - 3.34) * .0285; TIP = 9.56
le = lambda x: np.interp(x, [2.33, 2.75, 3.34, 8.92, 9.10, 9.25, 9.38, 9.48, 9.54, TIP], [10.60, 10.22, 10.40, 12.44, 12.53, 12.65, 12.81, 13.02, 13.24, 13.5]); te = lambda x: np.interp(x, [2.33, 2.62, 3.34, 9.0, TIP], [13.17, 13.46, 13.51, 13.90, 13.93]); chord = lambda x: te(x) - le(x)
lfS = lambda x: 10.83 + (x - 3.34) * .318; hiS = lambda x: 12.80 + (x - 4.2) * .134; spS = lambda x: 12.33 + (x - 4.2) * .138
def yt(c): return 5 * (.2969 * np.sqrt(c) - .126 * c - .3516 * c ** 2 + .2843 * c ** 3 - .1036 * c ** 4)
def wing(side, name):
    pv = (side * PV[0], PV[1], PV[2]); w = Part(name, 'skin', pv); lf = lambda x: (lfS(x) - le(x)) / chord(x); hin = lambda x: (hiS(x) - le(x)) / chord(x); spq = lambda x: (spS(x) - le(x)) / chord(x); g = lambda x: .006 / chord(x); one = lambda x: 1.; zero = lambda x: 0.
    thk = lambda x: chord(x) * np.interp(x, [2.33, 3.34, 9, 9.3, 9.5, TIP], [.070, .078, .072, .060, .036, .012])
    def piece(o, xs, lo, hi, n=16, up=True, dn=True, dz=0.):
        A = []; B = []
        for x in xs: u = lo(x) + (hi(x) - lo(x)) * (1 - np.cos(np.linspace(0, pi, n))) / 2; c = chord(x); th = thk(x); z = ZW(x); A.append([V3(side * x, le(x) + c * q, z + yt(q) * th * 1.08 + .003 + dz) for q in u]); B.append([V3(side * x, le(x) + c * q, z - yt(q) * th * .92 - .003) for q in u])
        W = lambda q, sg: uvW(q, sg, side)
        if up: o.grid(A, [[W(q, 1) for q in r] for r in A], flip=side < 0)
        if dn: o.grid(B, [[W(q, -1) for q in r] for r in B], flip=side > 0)
        if up and dn:
            for i in (0, -1): R = A[i] + B[i][::-1]; o.fan(R, uv=[W(q, 1) for q in R])
            for j in (0, -1): Z_ = [[a[j], b[j]] for a, b in zip(A, B)]; o.grid(Z_, [[W(q, 1) for q in r] for r in Z_])
        return A
    sp = np.linspace
    piece(w, [2.33, 2.5, 2.75, 3.0, 3.34], zero, one); piece(w, sp(3.34, 4.2, 4), lf, one); piece(w, sp(4.2, 8.85, 12), lf, lambda x: hin(x) - g(x)); piece(w, sp(8.85, 8.92, 2), lf, one); piece(w, [8.92, 9.0, 9.1, 9.2, 9.3, 9.4, 9.48, 9.53, TIP], zero, one)
    l = Part(name + '_lef', 'skin', (side * 3.35, lfS(3.35), ZW(3.35))); piece(l, sp(3.35, 8.91, 13), zero, lambda x: lf(x) - g(x), 14); l.end = (side * 8.91, lfS(8.91), ZW(8.91))
    f = Part(name + '_flap', 'skin', (side * 4.21, hiS(4.21), ZW(4.21))); piece(f, sp(4.21, 8.84, 12), lambda x: hin(x) + g(x), one, 12); f.end = (side * 8.84, hiS(8.84), ZW(8.84))
    # four spoilers in one row on top, hinged in front; the wing under them is dark while they stand up
    zt_ = lambda x: ZW(x) + yt(spq(x)) * thk(x) * 1.08; s = Part(name + '_spoil', 'skin', (side * 4.25, spS(4.25), zt_(4.25))); s.end = (side * 8.2, spS(8.2), zt_(8.2))
    for a, b in ((4.25, 5.14), (5.17, 6.03), (6.09, 7.13), (7.20, 8.23)):
        xs = sp(a, b, 4); A = piece(s, xs, spq, lambda x: hin(x) - .004, 7, dn=False, dz=.005); U = [[q - V3(0, 0, .012) for q in r] for r in A]; s.grid(U, col=(.40, .05, .04), mat='stores', flip=side > 0)
        for e0, e1 in ((A[0], U[0]), (A[-1], U[-1]), ([r[-1] for r in A], [r[-1] for r in U])): s.grid([e0, e1], col=(.25, .26, .26), mat='stores')
    return w, l, f, s
WR, WL = wing(1, 'wingR'), wing(-1, 'wingL')
# ---------- tailplanes, drooping a little ----------
def stab(side):
    piv = (side * 2.34, 15.77, h(-1.145)); p = Part('stabR' if side > 0 else 'stabL', 'skin', piv); LE = lambda x: 14.58 + (x - 2.35) * 1.23 if x > 2.34 else 14.60; TE = lambda x: float(np.interp(x, [2.18, 2.39, 4.43, 4.99], [17.74, 18.22, 18.68, 18.06])); n = 14; u = (1 - np.cos(np.linspace(0, pi, n))) / 2; A, B = [], []
    xs = (2.18, 2.30, 2.40, 2.8, 3.2, 3.6, 4.0, 4.43, 4.6, 4.75, 4.86, 4.95)
    for i, x in enumerate(xs): a = LE(x) + (max(0, x - 4.80) * 1.2); c = TE(x) - a; t = c * (.034 if x < 4.7 else .026 if i < len(xs) - 1 else .008); z = h(-1.145) - (x - 2.34) * .062; A.append([V3(side * x, a + c * q, z + t * y + .003) for q, y in zip(u, yt(u))]); B.append([V3(side * x, a + c * q, z - t * y - .003) for q, y in zip(u, yt(u))])
    f = lambda q, sg: uvS(q, sg, side); p.grid(A, [[f(q, 1) for q in r] for r in A], flip=side < 0); p.grid(B, [[f(q, -1) for q in r] for r in B], flip=side > 0)
    for i in (0, -1): R = A[i] + B[i][::-1]; p.fan(R, uv=[f(q, 1) for q in R])
    for j in (0, -1): Z_ = [[a[j], b[j]] for a, b in zip(A, B)]; p.grid(Z_, [[f(q, 1) for q in r] for r in Z_])
    return p
SB = [stab(sd) for sd in (1, -1)]
# ---------- fins leaning out by five degrees, each with its rudder, a bullet at the top and a long foot; one small fin under each engine ----------
FL = lambda z: 14.90 + (z + .4) * 1.155; FT = lambda z: 17.89 + (z + .58) * .336; FH = lambda z: 17.02 + (z + .58) * .561; FX = lambda z: 1.475 + (z + .58) * .098; RZ = (-.52, 1.65); FTOP = 1.985
def finpiece(o, side, zs, a_, b_, n=14, thin=lambda z: 1., X=FX, L0=FL, T0=FT, uv=uvV, tc=.040):      # z as on the drawings
    A = []; B = []; f = lambda q, sg: uv(q, sg, side); m = V3(side, 1, 1)
    for z in zs: a, b = L0(z), T0(z); c = b - a; u = ((a_(z) - a) + (b_(z) - a_(z)) * (1 - np.cos(np.linspace(0, pi, n))) / 2) / c; tk = tc * c * thin(z); A.append([V3(X(z) + (yt(q) * tk + .003), a + c * q, h(z)) * m for q in u]); B.append([V3(X(z) - (yt(q) * tk + .003), a + c * q, h(z)) * m for q in u])
    o.grid(A, [[f(q, 1) for q in r] for r in A], flip=side > 0); o.grid(B, [[f(q, -1) for q in r] for r in B], flip=side < 0)
    for i in (0, -1): R = A[i] + B[i][::-1]; o.fan(R, uv=[f(q, 1) for q in R])
    for j in (0, -1): Z_ = [[a[j], b[j]] for a, b in zip(A, B)]; o.grid(Z_, [[f(q, 1) for q in r] for r in Z_])
def fin(side, name):
    p = Part('fin', 'skin'); finpiece(p, side, np.linspace(RZ[0] - .10, RZ[0] - .004, 2), FL, FT); finpiece(p, side, np.linspace(RZ[0], RZ[1], 8), FL, lambda z: FH(z) - .006); tl = lambda z: FL(z) + max(0, z - 1.80) ** 2 * 6.; finpiece(p, side, [RZ[1] + .004, 1.75, 1.84, 1.90, 1.95, FTOP], tl, lambda z: FT(z) - max(0, z - 1.90) * .8, 18, lambda z: 1. if z < 1.88 else np.interp(z, [1.88, 1.95, FTOP], [1, .7, .2]), L0=tl, T0=lambda z: FT(z) - max(0, z - 1.90) * .8)
    r = Part(name, 'skin', (side * FX(RZ[0]), FH(RZ[0]), h(RZ[0]))); finpiece(r, side, np.linspace(RZ[0] + .004, RZ[1] - .004, 8), lambda z: FH(z) + .006, FT, 10); r.end = (side * FX(RZ[1]), FH(RZ[1]), h(RZ[1]))
    loft(p, [(s, side * x, h(z), w, hh, 2.) for s, x, z, w, hh in ((14.05, 1.49, -.62, .02, .015), (14.25, 1.49, -.60, .08, .08), (14.6, 1.49, -.58, .125, .15), (15.1, 1.49, -.57, .14, .19), (15.8, 1.48, -.58, .13, .18), (16.5, 1.47, -.60, .10, .15), (17.1, 1.47, -.62, .05, .08), (17.3, 1.47, -.63, .02, .03))], uvR, 20)
    p.tube([(side * FX(1.72), s, h(1.72)) for s in (18.30, 18.36, 18.44, 18.70, 18.78, 18.81)], [.012, .034, .042, .042, .03, .006], 12, (.10, .10, .10), mat='stores')
    vb = lambda s: -2.47 + (s - 13.8) * .165                                             # the lower fin: its bottom edge climbs towards the back
    A = [];
    for k in np.linspace(0, 1, 5):
        row = []
        for q in (1 - np.cos(np.linspace(0, pi, 12))) / 2: zt0 = -1.90; s0 = 13.35 + .40 * k; s = s0 + (16.30 - s0) * q; z = zt0 + (vb(max(13.8, s)) - zt0) * k; row.append((s, z, yt(q) * .11 * (1 - .75 * k)))
        A.append(row)
    for sg in (1, -1): G_ = [[V3(side * (1.44 + (-1.9 - z) * .06 + sg * (t + .002)), s, h(z)) for s, z, t in r_] for r_ in A]; p.grid(G_, [[uvK(q) for q in r_] for r_ in G_], flip=(sg * side) < 0); E_ = G_[-1]
    return p, r
FR, FLp = fin(1, 'rudderR'), fin(-1, 'rudderL')
# ---------- air brakes: a wide plate on top of the deck and one below, between the engines ----------
def brake(name, low):
    s0, s1 = (16.42, 17.15) if low else (16.42, 17.52); f = lambda s, x: onbody(s, x, low) + (-.012 if low else .012); p = Part(name, 'skin', (0, s0, f(s0, 0) + (.02 if low else -.02))); wd = lambda s: np.interp(s, [16.4, 17.0, 17.55], [.74, .72, .56]); R = [[V3(x * wd(s), s, f(s, x * wd(s))) for x in np.linspace(-1, 1, 11)] for s in np.linspace(s0, s1, 7)]; dz = V3(0, 0, .03 if low else -.03); U = [[q + dz for q in r] for r in R]
    p.grid(R, [[uvA(q, low) for q in r] for r in R], flip=low); p.grid(U, col=(.42, .05, .04), mat='stores', flip=not low)
    for a, b in ((R[0], U[0]), (R[-1], U[-1]), ([r[0] for r in R], [r[0] for r in U]), ([r[-1] for r in R], [r[-1] for r in U])): p.grid([a, b], col=(.25, .26, .26), mat='stores')
    return p
BK = [brake('brakeRT', False), brake('brakeRB', True)]
# ---------- nozzles, stores and small parts ----------
shared('# ---------- the two nozzles', '# ---------- stores'); LIP, NS, NP = 18.10, 1.09, 17.40
shared('# ---------- stores', '# 2000 litre tank')
GR = (.27, .28, .285)
TS = np.array((0, .006, .02, .05, .09, .14, .20, .28, .36, .45, .55, .64, .72, .80, .87, .93, .97, .992, 1.)); TW = np.sqrt(np.maximum(0, 1 - np.abs(np.where(TS < .34, (TS - .34) / .34, np.where(TS > .55, (TS - .55) / .45, 0))) ** 1.95)) ** 1.1; TW[0] = .02; TW[-1] = .03; TL, TRa = 4.46, .33
def tank(name, x, s, z):                                                                  # 267 gallon tank
    p = Part(name, 'skin', (x, s + TL / 2, z)); L = [[V3(x + cos(a) * TRa * w, s + TL * q, z + sin(a) * TRa * w) for a in np.linspace(-pi / 2, 3 * pi / 2, 29)] for q, w in zip(TS, TW)]; p.grid(L, [[uvT(TL * q, k) for k in np.linspace(0, 1, 29)] for q in TS])
    for i in range(3): t = pi / 2 + (i - 1) * 2.1 - pi; u = V3(cos(t), 0, sin(t)); n = V3(-sin(t), 0, cos(t)) * .006; c = V3(x, s, z); Q = [c + u * .17 + V3(0, 3.72, 0), c + u * .06 + V3(0, 4.38, 0), c + u * .30 + V3(0, 4.42, 0), c + u * .34 + V3(0, 4.14, 0)]; p.add([v + n for v in Q] + [v - n for v in Q], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (3, 2, 6, 7)], None, (.36, .37, .37), 'stores')
    return p
tips = []; XG = 3.28
PHX = ((.36, ((0, 0), (.62, .16), (1.25, .29), (1.50, .29), (1.50, 0)), .010), (.905, ((0, 0), (.20, .28), (.34, .28), (.34, 0)), .010))      # long missile: broad low wings, square tail fins
SW = ((.115, ((0, 0), (.15, .12), (.21, .20), (.25, .20), (.20, 0)), .006), (.86, ((0, 0), (.22, .19), (.44, .19), (.42, 0)), .006))
WH2, GB = (.52, .52, .51), (.44, .44, .42)
for sd in (1, -1):
    n = 0 if sd > 0 else 1; x = sd * 1.435; tips.append(tank('tankR' if sd > 0 else 'tankL', x, 8.43, h(-2.27))); pylon(x, ((h(-1.70), 9.7, 11.6), (h(-1.86), 9.75, 11.5), (h(-2.02), 9.8, 11.4)), .05)
    # glove pylon: it leaves the underside leaning outwards, holds the long missile below and the short one on its shoulder
    t = np.linspace(0, 1, 11); L = []
    for z, xx, a, b in ((-.60, 2.86, 9.35, 11.55), (-.80, 2.99, 9.15, 11.55), (-1.02, 3.16, 9.0, 11.5), (-1.22, XG, 9.0, 11.45), (-1.42, XG, 9.1, 11.35)): y = .07 * np.minimum(1, np.sin(t * pi) ** .55 * 1.02); L.append([(sd * xx + v, a + (b - a) * q, h(z)) for q, v in zip(t, y)] + [(sd * xx - v, a + (b - a) * q, h(z)) for q, v in list(zip(t, y))[::-1][1:-1]])
    st.grid(L, close=True, col=GR); st.fan(L[-1], col=GR); q = V3(sd * XG, 10.2, h(-1.02)); st.box((min(sd * 3.20, sd * 3.50), 9.75, h(-1.09)), (max(sd * 3.20, sd * 3.50), 11.0, h(-1.03)), GR); st.box((sd * 3.53 - .035, 9.35, h(-1.10)), (sd * 3.53 + .035, 11.35, h(-1.02)), GR, taper=(1, .97))
    tips.append(missile(f'agm{n}', 3.96, .19, WH2, GB, PHX, (sd * XG, 10.30, h(-1.63)), ((.235, .03, YB), (.345, .03, BB)), nl=.135, seg=20)); tips.append(missile(f'aam{n}', 2.90, .0635, WH, (.13, .13, .13), SW, (sd * 3.655, 10.15, h(-1.05)), ((.26, .03, YB), (.40, .03, BB)), nl=.045))
    x = sd * .52; st.box((x - .11, 11.55, h(-1.56)), (x + .11, 13.75, h(-1.38)), GR, taper=(1.25, 1.05)); c0 = V3(x, 12.7, h(-1.76)); b = Part(f'bomb{n}0', 'stores', tuple(c0)); B_ = 3.0; q = np.array((0, .012, .05, .12, .22, .34, .50, .64, .74, .80, .84, .985, 1.)); BO = (.115, .125, .075)      # one bomb on each rear rail of the tunnel
    b.tube([(x, c0[1] - B_ / 2 + k_ * B_, c0[2]) for k_ in q], [.02, .036, .08, .13, .163, .178, .178, .165, .14, .115, .105, .09, .06], 18, BO); b.tube([(x, c0[1] - B_ / 2 + k_ * B_, c0[2]) for k_ in (.13, .155)], [.141, .152], 18, YB, cap=False)
    for i in range(4): t_ = pi / 4 + i * pi / 2; u = V3(cos(t_), 0, sin(t_)); nn_ = V3(-sin(t_), 0, cos(t_)) * .005; Q = [c0 + u * .09 + V3(0, .92, 0), c0 + u * .08 + V3(0, 1.46, 0), c0 + u * .25 + V3(0, 1.46, 0), c0 + u * .25 + V3(0, 1.16, 0)]; b.add([v + nn_ for v in Q] + [v - nn_ for v in Q], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (3, 2, 6, 7)], None, BO)
    tips.append(b)
long_ = Part('aam2', 'stores', (0, 8.3, h(-1.78)))                                       # two more long missiles side by side under the nose of the tunnel
for sd in (1, -1): x = sd * .52; long_.merge(missile('m', 3.96, .19, WH2, GB, PHX, (x, 8.35, h(-1.79)), ((.235, .03, YB), (.345, .03, BB)), nl=.135, seg=18)); st.box((x - .11, 7.0, h(-1.60)), (x + .11, 10.0, h(-1.38)), GR, taper=(1.25, 1.04))
tips.append(long_)
shared('def patch(o', '# gun on the right'); shared('def trough(', 'trough(6.05'); shared('def ball(', 'ball(st')
def ltrough(*a): k = len(st.V); trough(*a); st.V[k] = st.V[k] * V3(-1, 1, 1); fs = st.V[k].shape[0]; st.F[-(8 * 4):] = [f[::-1] for f in st.F[-(8 * 4):]]      # the gun sits low on the left
ltrough(2.05, 3.30, h(-1.16), .085, (.10, .10, .10), .008); ltrough(2.16, 2.52, h(-1.155), .055, (.008, .008, .008), .014)
for i in range(4): ltrough(3.45 + i * .16, 3.55 + i * .16, h(-1.13), .05, (.02, .02, .02), .010)
# chin pod with its camera, probe on the radome, air data probes, aerials
zc_ = h(-1.62); st.tube([(0, s, zc_) for s in (1.64, 1.66, 1.72, 2.0, 2.35, 2.7, 3.0)], [.085, .105, .118, .122, .115, .085, .02], 18, (.40, .41, .41), sz=1.05); ball(st, (0, 1.665, zc_), .088, (.010, .012, .020)); st.box((-.035, 1.95, zc_ + .05), (.035, 2.85, h(-1.38)), (.40, .41, .41), taper=(1.5, 1.1)); st.tube([(0, s, h(-1.77)) for s in (2.02, 2.08, 2.2, 2.6, 2.9)], [.03, .06, .07, .06, .01], 12, (.40, .41, .41))
st.tube([(0, s, h(-.97)) for s in (.04, -.02, -.10, -.12, -.33, -.35)], [.034, .026, .020, .013, .010, .003], 10, (.42, .43, .43))
for sd in (1, -1):
    for s, z, c in ((3.25, -.66, .08), (4.55, -.62, .08), (5.35, -.55, .07)): x = side_x(s, h(z)); st.tube([(sd * (x - .02), s + .06, h(z)), (sd * (x + c), s, h(z) + .01), (sd * (x + c + .015), s - .05, h(z) + .012), (sd * (x + c + .015), s - .24, h(z) + .012)], [.022, .018, .013, .006], 8, (.30, .30, .30))
    st.box((sd * 1.93 - .05, 7.75, h(-.80)), (sd * 1.93 + .05, 8.5, h(-.62)), (.06, .06, .06), taper=(.8, .9))
def blade(s, z, hh, c, k=.55, x=0., col=GR):
    q = lambda d: [(x + d, s, z), (x + d, s + c, z), (x + d * .5, s + c + abs(hh) * .25, z + hh), (x + d * .5, s + c * (1 - k) + abs(hh) * .25, z + hh)]; st.fan(q(.008), col=col, flip=hh < 0); st.fan(q(-.008), col=col, flip=hh > 0); a, b = q(.008), q(-.008); st.grid([[a[0], a[3], a[2], a[1]], [b[0], b[3], b[2], b[1]]], col=col)
blade(7.98, onbody(8.0, 0) - .02, .30, .18); blade(10.6, onbody(10.6, 0) - .02, .13, .13); blade(4.7, onbody(4.7, 0, True) + .02, -.18, .22)
HK = [(0, 14.9, h(-1.40)), (0, 16.3, h(-1.47)), (0, 18.20, h(-1.30)), (0, 18.45, h(-1.28))]
for i in range(9): a = V3(*HK[1]) + (V3(*HK[2]) - V3(*HK[1])) * i / 9; b = V3(*HK[1]) + (V3(*HK[2]) - V3(*HK[1])) * (i + 1) / 9; st.tube([a, b], [.042, .042], 10, (.5, .5, .49) if i % 2 else (.03, .03, .03))
st.tube([HK[0], HK[1]], [.09, .05], 10, GR); st.box((-.07, 18.17, h(-1.36)), (.07, 18.48, h(-1.24)), (.12, .12, .12), taper=(.8, .8)); st.tube([(0, 18.0, h(-1.09)), (0, 18.45, h(-1.09)), (0, 18.48, h(-1.09))], [.05, .045, .03], 12, (.12, .12, .12))
# ---------- put it together ----------
root = bpy.data.objects.new('f14', None); bpy.context.scene.collection.objects.link(root)
for p in (FR[0], FLp[0]): body.merge(p)
objs = [p.build(mats, parent=root, angle=46 if p is body else 32, fix=p.name not in ()) for p in (body, tub, gl, fr, duct, *WR, *WL, *SB, FR[1], FLp[1], *BK, *(() if CLEAN else (st, *tips)))]
for sd in (1, -1):
    nz = nozzle(0, sd).build(mats, parent=root, fix=False); b = nozzle(1, sd).build(mats, parent=root, fix=False); nz.shape_key_add(name='shut'); k = nz.shape_key_add(name='open', from_mix=False); k.value = 0; assert len(b.data.vertices) == len(nz.data.vertices)
    for i, v in enumerate(b.data.vertices): k.data[i].co = v.co
    bpy.data.objects.remove(b); objs.append(nz)
print('TRIS', sum(len(p.vertices) - 2 for o in bpy.context.scene.objects if o.type == 'MESH' for p in o.data.polygons), [(o.name, sum(len(p.vertices) - 2 for p in o.data.polygons)) for o in objs])
print('PLACES', {k: [round(float(v), 2) for v in (q[0], q[2] + mesh.ZO, q[1] - mesh.S0)] for k, q in dict(jackNose=(0, 4.6, zb(4.6)), jackR=(1.45, 11.6, h(-1.96)), muzzle=(-side_x(2.2, h(-1.16)), 2.2, h(-1.16)), eye=(0, 4.63, h(-.56) + .955), lip=(EX, LIP, 0), bullet=(FX(1.72), 18.81, h(1.72)), tank=(1.435, 10.6, h(-2.27)), agm=(XG, 10.3, h(-1.63)), aam=(3.655, 10.15, h(-1.05)), bomb=(.52, 12.7, h(-1.76)), belly=(.52, 8.35, h(-1.79)), tip=(TIP, 13.6, ZW(TIP)), tipL=(9.3, 12.75, ZW(9.3)), pivot=PV, nozzle=(EX, NP, 0), hinge=(2.34, 15.77, h(-1.145))).items()}, 'x, up, back, as the game counts')
print('HINGES', {p.name: [round(float(v), 3) for v in (np.array(p.end) - np.array(p.pivot))] for p in (*WR[1:], *WL[1:], FR[1], FLp[1])}, '(x, back, up)')
bpy.ops.wm.save_as_mainfile(filepath=out + '/f14.blend')
