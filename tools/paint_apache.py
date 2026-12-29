# Paints the AH-64's skin from the baked positions: olive green that has seen sun, dust and soot, with made-up low-visibility markings. Needs nothing but Blender itself.
# blender -b --factory-startup -P tools/paint_apache.py -- bakedir outdir size
import bpy, sys, os, numpy as np
src, out, N = sys.argv[sys.argv.index('--') + 1:][:3]; N = int(N); P = np.load(src + '/pos.npy', mmap_mode='r'); st = P.shape[0] // N; P = np.asarray(P[::st, ::st]); S0, ZO = 4.90, -2.05; F4 = np.float32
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
# ---- which piece of the body a texel belongs to
BOOM = (s > 7.2) & (ax < .75) & (z < 2.46); FIN = (s > 12.5) & (ax < .30) & (z > 2.36); TAILP = (s > 13.5) & (ax > .16) & (z < 2.1) & (z > 1.8); ENG = (ax > .62) & (z > 2.10) & (s > 4.4) & (s < 7.7); WING = (ax > .66) & (s > 4.4) & (s < 6.1) & (z < 1.95) & (z > 1.6) & ~((ax < 1.1) & (s < 4.46)); BAY = (ax > .42) & (s < 4.46) & (z < 1.76); SPINE = (ax < .66) & (z > 2.36) & (s > 4.0) & (s < 9) & ~ENG; HULL = ~(FIN | TAILP | ENG | WING | BAY | SPINE)
side = np.abs(nx_) > .55; top = nz_ > .55; low = nz_ < -.55; front = np.abs(ny_) > .7
OLIVE, SUN, DEEP, DUST, SOOT, INK, PALE = srgb(76, 76, 66), srgb(99, 97, 85), srgb(54, 55, 48), srgb(140, 126, 98), srgb(28, 27, 25), srgb(24, 25, 22), srgb(150, 148, 130)
col = np.empty((N, N, 3), F4); col[:] = OLIVE
def lay(m, c): global col; col += (np.asarray(c, F4) - col) * np.clip(m, 0, 1)[..., None].astype(F4)
lay(S(.1, .95, nz_) * (.42 + g1 * .8), SUN); lay(S(-.1, -.9, nz_) * .35, DEEP); lay(np.clip(g1 * 1.1, 0, .35), DEEP); lay(np.clip(-g1 * .9, 0, .3), SUN)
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
ar = np.where(top | low, x, z)
for q in (1.5, 2.25, 3.0, 3.75, 4.6, 5.5, 6.3, 7.1): seam(s - q, ar, HULL & ~front)
for q in np.arange(7.9, 13.9, .78): seam(s - q, ar, BOOM & (s > 7.4))
for zz, a, b in ((1.72, 4.3, 13.8), (2.12, 4.3, 9.5)): seam(z - zz, s, HULL & side & (s > a) & (s < b))
seam(ax - .24, s, HULL & (top | low) & (s > 1.2) & (s < 9)); 
for q in (4.75, 5.35, 6.1, 6.9): seam(s - q, ar, SPINE)
seam(z - 2.72, s, SPINE & side & (s < 6.6)); line(x, SPINE & top & (s < 8.6), k=.7)
for q in (4.82, 5.45, 6.35, 7.1): seam(s - q, np.where(np.abs(nz_) > .7, x, z), ENG)
seam(z - 2.56, s, ENG & side & (s < 7.4)); 
for q in (1.45, 2.25, 3.1, 3.72): seam(s - q, ar, BAY & ~front)
seam(z - 1.56, s, BAY & side); seam(ax - .74, s, BAY & (top | low))
for q in (1.02, 1.80, 2.42): seam(ax - q, s, WING)
hinge = 5.72 - (ax - .55) * .06; line(s - hinge, WING, .008); riv(s - 4.86, ax, WING); riv(s - 5.35, ax, WING)
for q in (.62, 1.15): riv(ax - q, s, TAILP)
line(s - 14.36, TAILP, .006); lead = 12.60 + np.where(z < 2.95, (z - 2.1) * .847, .72 + (z - 2.95) * .373)
for q in (2.62, 2.98, 3.45, 3.95, 4.4): seam(z - q, s, FIN & side)
line(s - (13.95 + (z - 2.1) * .37), FIN & side & (z > 2.5), .007); riv(s - lead - .16, z, FIN & side)
SD = np.where(x > 0, 1, -1)
for (cu, cv, a, b, m) in ((2.62, 1.36, .28, .13, BAY & side), (1.85, 1.33, .30, .16, BAY & side), (3.42, 1.33, .22, .16, BAY & side), (1.85, 1.62, .22, .035, BAY & side), (5.9, 2.42, .32, .10, ENG & side), (5.9, 2.72, .32, .10, ENG & side), (6.75, 2.45, .2, .14, ENG & side), (5.12, 2.60, .1, .2, ENG & side), (4.95, 1.42, .22, .2, HULL & side), (5.85, 1.5, .24, .14, HULL & side), (6.7, 1.88, .3, .13, HULL & side), (6.75, 1.42, .2, .15, HULL & side), (8.35, 1.9, .24, .12, BOOM & side), (9.9, 1.95, .2, .09, BOOM & side & (x > 0)), (11.5, 1.98, .22, .08, BOOM & side), (12.95, 2.0, .16, .1, BOOM & side), (5.1, 2.9, .22, .1, SPINE & side), (5.75, 2.55, .25, .1, SPINE & side), (6.6, 2.45, .3, .06, SPINE & side), (13.65, 3.2, .22, .12, FIN & side), (13.75, 3.7, .18, .14, FIN & side), (13.5, 2.75, .3, .08, FIN & side)): rect(s, z, cu, cv, a, b, m)
for (cu, cv, a, b, m) in ((5.25, 1.4, .14, .18, WING), (5.25, 2.1, .14, .14, WING), (6.0, 1.05, .3, .18, ENG & top), (7.6, 0, .35, .16, HULL & low), (5.6, 0, .4, .18, HULL & low), (3.6, 0, .4, .2, HULL & low), (2.6, .70, .3, .2, BAY & (top | low)), (3.4, .70, .25, .2, BAY & (top | low))): rect(s, ax, cu, cv, a, b, m)
# ventilation grilles
for cu, cv, a, b, m in ((6.62, 2.72, .20, .08, ENG & side), (5.55, 2.85, .16, .10, SPINE & side), (7.45, 1.72, .22, .09, BOOM & side)):
    i = m & (np.abs(s - cu) < a) & (np.abs(z - cv) < b); lay(i * np.where((z / .032) % 1 < .5, .9, .1), srgb(14, 14, 13)); np.minimum(h, np.where(i, -((z / .032) % 1), 0), out=h); rect(s, z, cu, cv, a + .02, b + .02, m, .01)
walk = WING & top & (ax < 1.55) & (s > 4.62) & (s < 5.62); lay(walk * .75, srgb(38, 40, 35))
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
for sd in (1, -1):
    m = SD == sd; c = -sd
    put('VP', rd, z, c * 13.90, 4.10, .30, FIN & side & m); put('011', rd, z, c * 13.80, 3.70, .15, FIN & side & m); put('VIPER ONE-ONE', rd, z, c * 9.55, 1.93, .15, BOOM & side & m); put('RESCUE', rd, z, c * 2.35, 1.68, .035, BAY & side & m, PALE); put('NO STEP', rd, z, c * 3.42, 1.36, .035, BAY & side & m); put('11', rd, z, c * 1.28, 1.40, .20, BAY & side & m)
    put('DANGER', rd, z, c * 12.45, 2.06, .06, BOOM & side & m, srgb(120, 40, 28)); put('TAIL ROTOR', rd, z, c * 12.45, 1.97, .04, BOOM & side & m, srgb(120, 40, 28)); put('NO STEP', x * 1, -s, sd * 2.1, -5.95, .05, WING & top & m); put('HOT', rd, z, c * 7.2, 2.62, .05, ENG & side & m, srgb(120, 40, 28)); put('FUEL JP-8', rd, z, c * 6.7, 1.70, .035, HULL & side & m, PALE)
dash = side & (np.abs(z - 2.24) < .02) & BOOM & (s > 12.0) & (s < 12.9) & ((s / .12) % 1 < .6); lay(dash * .7, srgb(120, 40, 28))
# ---- wear: soot, oil, dust from the rotor wash, scuffs along the edges
flow = noise(x * 6, s * .7, z * 11, 41) * .6 + noise(x * 14, s * 1.2, z * 26, 42) * .4; sk = np.where(BOOM | FIN, S(7.4, 8.2, s) * S(12.5, 8.4, s) * S(1.60, 2.10, z) * np.clip(flow * 1.7 - .35, 0, 1), 0); lay(sk * .72, SOOT); lay(np.where(ENG, S(6.7, 7.5, s) * (.35 + g2), 0), SOOT)
drip = np.clip(noise(x * 9, s * 13, z * .9, 45) * 1.9 - 1.05, 0, 1) * np.where(side, 1, .3); lay(np.where(HULL | SPINE | ENG, drip * S(2.9, 1.3, z) * .42, 0), srgb(33, 32, 27)); lay(np.where(BAY, drip * .28, 0), srgb(36, 35, 29))
dst = np.clip(S(1.75, .95, z) * (.30 + g1 * .9 + g2 * .7), 0, .55) * np.where(FIN | TAILP | WING, 0, 1); lay(dst, DUST); lay(np.where(top, np.clip(.10 + g2 * .8, 0, .22), 0), DUST); nose = S(1.35, .8, s) * np.clip(.18 + g2 * 1.4, 0, .5); lay(nose, DUST)
lay(np.where(walk, np.clip(.25 + g2 * 1.8, 0, .6), 0), srgb(92, 88, 72)); foot = BAY & top; lay(np.where(foot, np.clip(.20 + g2 * 2.2, 0, .55), 0), srgb(104, 98, 78))
near = blur(ln, 1.5 * k0); chip = (noise(x * 62, s * 62, z * 62, 70) > .74) & (noise(x * 7, s * 7, z * 7, 71) > .54) & (near > .09); lay(chip * .5, srgb(128, 128, 116)); lay(np.where((WING & (s - (4.48 + (ax - .55) * .068) < .03 + g2 * .08)) | (FIN & (s - lead < .03 + g2 * .07)), .55, 0), srgb(120, 118, 104))
col *= 1 + (tone + g3 * .10 + g2 * .10)[..., None]; lay(near * .55, srgb(36, 36, 29)); col *= (1 - ln * .52)[..., None]; col *= (.62 + .38 * ao)[..., None] ** .6
rough = np.clip(.74 + g1 * .12 + g2 * .16 + dst * .25 - sk * .06 + walk * .16 - chip * .22 - drip * .16, .42, .95)
dent = blur(noise(x * 3.4, s * 3.4, z * 3.4, 80) - .5, 3 * k0); H = blur(h, .55) * .30 + dent * 1.1 * k0 + blur(tone, .8) * .8; gx = np.zeros_like(H); gy = np.zeros_like(H); gx[:, 1:-1] = (H[:, 2:] - H[:, :-2]) * .5; gy[1:-1] = (H[2:] - H[:-2]) * .5
jump = np.maximum(gx * 0 + np.maximum(np.abs(np.diff(s, axis=1, append=s[:, -1:])), np.abs(np.diff(s, axis=0, append=s[-1:]))), np.maximum(np.abs(np.diff(z, axis=1, append=z[:, -1:])), np.abs(np.diff(z, axis=0, append=z[-1:])))) > .08; edge = (blur((~ok | jump).astype(F4), 1.5) < .02); gx *= edge; gy *= edge; nx, ny = -gx * .95, gy * .95; l = np.sqrt(nx * nx + ny * ny + 1); nx, ny = nx / l, ny / l; col[~ok] = col[ok].mean(0)
def save(name, a, q):
    n = a.shape[0]; im = bpy.data.images.new(name, n, n, alpha=False); im.colorspace_settings.name = 'Non-Color'; b = np.ones((n, n, 4), F4); b[..., :3] = a[::-1] if a.ndim == 3 else a[::-1][..., None]; im.pixels.foreach_set(b.ravel()); s_ = sc.render.image_settings; s_.file_format = 'WEBP'; s_.quality = q; s_.color_mode = 'RGB'; im.file_format = 'WEBP'; p = f'{out}/{name}.webp'; im.save(filepath=p, quality=q); return os.path.getsize(p) // 1024
half = lambda a: (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4; col = np.clip(col, 0, 1); nr = np.clip(np.stack([nx * .5 + .5, ny * .5 + .5, rough], -1), 0, 1)
print('painted', {k: save('apache_' + k, a, q) for k, a, q in (('c', col, 86), ('c_s', half(col), 86), ('n', nr, 88), ('n_s', half(nr), 88), ('ao', half(np.where(ok, ao, 1)), 85))}, 'KB')
