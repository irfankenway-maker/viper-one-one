# What the cockpits of the Mi-24 and the AH-1Z are built with: points as x right, y up, z back, in metres from the pilot's eyes, as the game counts. The same pieces as in pit64.py.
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
    def switch(s, p, u, v, up=1):                                       # few pieces: there are a hundred of them
        T = np.linspace(0, 2 * pi, 6, endpoint=False); G = [[s.at(u + cos(t) * .0055, v + sin(t) * .0055, d) for t in T] for d in (0, .0035)]; p.add(G[0] + G[1], [(j, (j + 1) % 6, 6 + (j + 1) % 6, 6 + j) for j in range(6)], None, (.09, .09, .09)); p.add(G[1], [tuple(range(6))], None, (.09, .09, .09)); pipe(p, [s.at(u, v, .003), s.at(u, v + up * .006, .017)], [.0022, .0034], (.42, .42, .41), 5)
def ring(p, F, u, v, r, w, d0, d1, col, seg=26):                      # a round frame on a panel: outside, top edge, inner slope
    T = np.linspace(0, 2 * pi, seg, endpoint=False); G = [[F.at(u + cos(t) * q, v + sin(t) * q, d) for t in T] for q, d in ((r + w, d0), (r + w, d1 - .0015), (r + w - .0015, d1), (r + .0012, d1), (r, d0 + .001))]
    for a, b in zip(G, G[1:]): p.add(a + b, [(j, (j + 1) % seg, seg + (j + 1) % seg, seg + j) for j in range(seg)], None, col)
def finish(name, parts):
    root = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(root); objs = [p.build(mats, parent=root, angle=38) for p in parts]
    print('TRIS', [(o.name, sum(len(p.vertices) - 2 for p in o.data.polygons)) for o in objs]); bpy.ops.wm.save_as_mainfile(filepath=f'{out}/{name}.blend')
