# Building helpers shared by the helicopters (apache.py, gunship.py). x to the right, s metres back, z up, as in mesh.py.
from mesh import *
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
AF = np.array([0, .012, .05, .13, .28, .5, .75, 1.]); yf = 5 * .095 * (.2969 * np.sqrt(AF) - .126 * AF - .3516 * AF ** 2 + .2843 * AF ** 3 - .1036 * AF ** 4)
def blade(p, x, s, z, h, c, t=.012, col=OD): plate(p, [(x, s, z), (x, s + c, z), (x, s + c * 1.05 + abs(h) * .25, z + h), (x, s + c * .45 + abs(h) * .25, z + h)], t, col)
def wing(p, c, e, f, u, rows, col, tipc=None):                                              # a blade along e, its leading edge toward f. rows: radius, back of the leading edge, chord, thickness factor, twist
    for up in (1, -1): p.grid([[V3(*c) + e * r + f * (.25 * ch - lb - a * ch) * cos(tw) + u * ((.25 * ch - lb - a * ch) * sin(tw) + up * (q * ch * th + .0016)) for a, q in zip(AF, yf)] for r, lb, ch, th, tw in rows], flip=up < 0, col=np.array([[(tipc if tipc is not None and r > rows[-1][0] - .22 else (.05, .05, .048) if a < .06 else col) for a in AF] for r, *_ in rows]))
    r, lb, ch, th, tw = rows[-1]; Q = [V3(*c) + e * r + f * (.25 * ch - lb - a * ch) + u * (q * ch * th + .0016) for a, q in zip(AF, yf)]; Z_ = [V3(*c) + e * r + f * (.25 * ch - lb - a * ch) - u * (q * ch * th + .0016) for a, q in zip(AF, yf)]; p.fan(Q + Z_[::-1], col=tipc or col)
stores = []
def missile(name, c, L, r, fins, col, nose, bands=(), nl=.12, seg=14):
    p = Part(name, 'kit', c); x, s, z = c; s0 = s - L / 2; turn(p, (x, s0, z), (0, 1, 0), [(0, r * .15, nose), (nl * .25, r * .62, nose), (nl * .6, r * .92, nose), (nl, r, nose), (nl + .002, r, col), (L, r, col), (L, r * .6, BK)], seg)
    for a, w, q in bands: turn(p, (x, s0 + a, z), (0, 1, 0), [(0, r * 1.012, q), (w, r * 1.012, q)], seg, q, cap=False)
    for at, ch, sp, sw in fins:
        for i in range(4): a = radians(45 + 90 * i); e = V3(cos(a), 0, sin(a)); o = V3(x, s0 + at, z); plate(p, [o + e * r * .9, o + V3(0, ch, 0) + e * r * .9, o + V3(0, ch, 0) + e * (r + sp), o + V3(0, sw, 0) + e * (r + sp)], .008, col)
    stores.append(p); return p
