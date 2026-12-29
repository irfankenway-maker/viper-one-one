# What both helicopters' paint has in common: the baked places, noise, seams and rivets, lettering, saving. Used by paint_apache.py and paint_gunship.py.
import bpy, sys, os, numpy as np
src, out, N, NAME = sys.argv[sys.argv.index('--') + 1:][:4]; N = int(N); P = np.load(src + '/pos.npy', mmap_mode='r'); st = P.shape[0] // N; P = np.asarray(P[::st, ::st]); S0, ZO = dict(apache=(4.90, -2.05), gunship=(5.90, -2.30), mi24=(5.70, -2.10), ah1z=(4.60, -1.95))[NAME]; F4 = np.float32
x, s, z = P[..., 0].astype(F4), (S0 - P[..., 1]).astype(F4), (P[..., 2] - ZO).astype(F4); ok = P[..., 0] > -24.5; ax = np.abs(x); k0 = N / 2048
def up(a): k = N // a.shape[0]; return np.repeat(np.repeat(a, k, 0), k, 1).astype(F4) if k > 1 else a[::a.shape[0] // N, ::a.shape[0] // N].astype(F4)
def blur(a, r):                                                                             # soft in both directions, without any other library
    n = int(r * 3 + 1); k = np.exp(-np.arange(-n, n + 1) ** 2 / (2 * r * r)); k = (k / k.sum()).astype(F4); o = a.astype(F4)
    for ax_ in (0, 1): p = np.pad(o, [(n, n) if i == ax_ else (0, 0) for i in (0, 1)], 'edge'); o = sum(k[i] * (p[i:i + N] if ax_ == 0 else p[:, i:i + N]) for i in range(2 * n + 1))
    return o
ao = np.clip(blur(up(np.load(src + '/ao.npy')[..., 0]), 1.2), 0, 1); Q = np.load(src + '/nrm.npy'); nx_, ny_, nz_ = [up(Q[..., i]) for i in range(3)]       # nx to the right, ny forward, nz up
def noise(a, b, c, seed):
    T = np.random.default_rng(seed).random((32, 32, 32), F4); I = [np.floor(q).astype(np.int32) for q in (a, b, c)]; f = [q - i for q, i in zip((a, b, c), I)]; f = [t * t * (3 - 2 * t) for t in f]; o = 0
    for i in (0, 1):
        for j in (0, 1):
            for k in (0, 1): o = o + T[(I[0] + i) & 31, (I[1] + j) & 31, (I[2] + k) & 31] * (f[0] if i else 1 - f[0]) * (f[1] if j else 1 - f[1]) * (f[2] if k else 1 - f[2])
    return o.astype(F4)
def fbm(kx, ks, kz, o, seed): return sum(noise(x * kx * 2 ** i + 7, s * ks * 2 ** i + 3, z * kz * 2 ** i + 5, seed + i) * .5 ** i for i in range(o)) / sum(.5 ** i for i in range(o))
S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); srgb = lambda *c: np.array(c, F4) / 255
g1, g2, g3 = fbm(.8, .6, .8, 4, 1) - .5, fbm(5, 4, 5, 4, 11) - .5, fbm(28, 24, 28, 2, 21) - .5
col = np.empty((N, N, 3), F4); col[:] = 0
INK = srgb(24, 25, 22)
def lay(m, c): global col; col += (np.asarray(c, F4) - col) * np.clip(m, 0, 1)[..., None].astype(F4)
# ---- seams, rivets, hatches: h is the groove, ln the dark line
h = np.zeros((N, N), F4); ln = np.zeros((N, N), F4); tone = np.zeros((N, N), F4); rng = np.random.default_rng(64)
gx = np.abs(np.diff(s, axis=1, append=s[:, -1:])) + np.abs(np.diff(z, axis=1, append=z[:, -1:])) + np.abs(np.diff(x, axis=1, append=x[:, -1:])); gy = np.abs(np.diff(s, axis=0, append=s[-1:])) + np.abs(np.diff(z, axis=0, append=z[-1:])) + np.abs(np.diff(x, axis=0, append=x[-1:])); PX = float(np.median(np.maximum(gx, gy)[ok])); print('one texel is', round(PX * 1000, 1), 'mm')
def line(d, m, w=.004, k=1.): g = np.where(m, np.clip(1.2 - np.abs(d) / max(w, PX * .75), 0, 1), 0) * k; np.maximum(ln, g, out=ln); np.minimum(h, -g, out=h)
def riv(d, along, m, gap=.055, r=.0055, k=.34): q = np.hypot(d, (along / gap - np.round(along / gap)) * gap); g = np.where(m, np.clip(1.3 - q / max(r, PX * .8), 0, 1), 0) * k; np.maximum(ln, g * .7, out=ln); np.minimum(h, -g * .7, out=h)
def seam(d, along, m, w=.004): line(d, m, w); riv(d - .028, along, m); riv(d + .028, along, m)
def rect(u, v, cu, cv, a, b, m, rad=.03, t=.022, k=.9, scr=True):
    n = m & (np.abs(u - cu) < a + .05) & (np.abs(v - cv) < b + .05); qx, qy = np.abs(u - cu) - a + rad, np.abs(v - cv) - b + rad; d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - rad; line(d, n, k=k); i = n & (d < 0); tone[i] += rng.normal(0, t)
    if scr: riv(d + .022, np.where(qx > qy, v, u), n, .07, .006, .45)
    return i
SD = np.where(x > 0, 1, -1)
# ---- lettering, drawn by Blender itself
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'BLENDER_WORKBENCH'; sc.display.shading.light = 'FLAT'; sc.display.shading.color_type = 'SINGLE'; sc.display.shading.single_color = (1, 1, 1); sc.display.shading.background_type = 'WORLD'; sc.world = bpy.data.worlds.new('w'); sc.world.color = (0, 0, 0); sc.view_settings.view_transform = 'Raw'; sc.display.render_aa = '16'
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'
def word(t, bold=.012, wide=1.):
    c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.offset = bold; c.space_character = 1.08; o = bpy.data.objects.new('t', c); o.scale = (wide, 1, 1); sc.collection.objects.link(o); bpy.context.view_layer.update(); w, hh = o.dimensions[0] * 1.06, .95
    cam.location = (0, 0, 5); cam.data.ortho_scale = max(w, hh); sc.render.resolution_y = 128; sc.render.resolution_x = int(128 * w / hh); sc.render.filepath = src + '/word.png'; bpy.ops.render.render(write_still=True); im = bpy.data.images.load(src + '/word.png', check_existing=False); im.colorspace_settings.name = 'Non-Color'; W, H = im.size; a = np.empty(W * H * 4, F4); im.pixels.foreach_get(a); bpy.data.images.remove(im); bpy.data.objects.remove(o); return a.reshape(H, W, 4)[..., 0], W / H
def put(t, u, v, cu, cv, height, m, c=INK, k=.92, bold=.012, wide=1.):                      # u to the right and v up, as the reader sees them; the cell is .95 of the letter size
    T, asp = word(t, bold, wide); H, W = T.shape; hh = height / .72 * .95; ww = hh * asp; a, b = ((u - cu) / ww + .5) * W - .5, ((v - cv) / hh + .5) * H - .5; i = m & (a > 0) & (b > 0) & (a < W - 2) & (b < H - 2); ai, bi = np.clip(a, 0, W - 2).astype(int), np.clip(b, 0, H - 2).astype(int); fa, fb = np.clip(a - ai, 0, 1), np.clip(b - bi, 0, 1)
    q = (T[bi, ai] * (1 - fa) + T[bi, ai + 1] * fa) * (1 - fb) + (T[bi + 1, ai] * (1 - fa) + T[bi + 1, ai + 1] * fa) * fb; lay(np.where(i, q, 0) * k * (.86 + g2 * .5), c)
rd = -SD * s                                                                                # reads from left to right on either side: the nose is to the left on the left side, to the right on the right one
def save(name, a, q):
    n = a.shape[0]; im = bpy.data.images.new(name, n, n, alpha=False); im.colorspace_settings.name = 'Non-Color'; b = np.ones((n, n, 4), F4); b[..., :3] = a[::-1] if a.ndim == 3 else a[::-1][..., None]; im.pixels.foreach_set(b.ravel()); s_ = sc.render.image_settings; s_.file_format = 'WEBP'; s_.quality = q; s_.color_mode = 'RGB'; im.file_format = 'WEBP'; p = f'{out}/{name}.webp'; im.save(filepath=p, quality=q); return os.path.getsize(p) // 1024
def finish(rough):                                                                           # the bumps out of the seams, then all the pictures
    dent = blur(noise(x * 3.4, s * 3.4, z * 3.4, 80) - .5, 3 * k0); H = blur(h, .55) * .30 + dent * 1.1 * k0 + blur(tone, .8) * .8; gx = np.zeros_like(H); gy = np.zeros_like(H); gx[:, 1:-1] = (H[:, 2:] - H[:, :-2]) * .5; gy[1:-1] = (H[2:] - H[:-2]) * .5
    jump = np.maximum(gx * 0 + np.maximum(np.abs(np.diff(s, axis=1, append=s[:, -1:])), np.abs(np.diff(s, axis=0, append=s[-1:]))), np.maximum(np.abs(np.diff(z, axis=1, append=z[:, -1:])), np.abs(np.diff(z, axis=0, append=z[-1:])))) > .08; edge = (blur((~ok | jump).astype(F4), 1.5) < .02); gx *= edge; gy *= edge; nx, ny = -gx * .95, gy * .95; l = np.sqrt(nx * nx + ny * ny + 1); nx, ny = nx / l, ny / l; col[~ok] = col[ok].mean(0)
    half = lambda a: (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4; c_ = np.clip(col, 0, 1); nr = np.clip(np.stack([nx * .5 + .5, ny * .5 + .5, rough], -1), 0, 1)
    print('painted', {k: save(NAME + '_' + k, a, q) for k, a, q in (('c', c_, 86), ('c_s', half(c_), 86), ('n', nr, 88), ('n_s', half(nr), 88), ('ao', half(np.where(ok, ao, 1)), 85))}, 'KB')
