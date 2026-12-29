# Builds the enemy's heavy attack helicopter: our own design in the class of the big Eastern gunships. Two bubble canopies in steps, drooping wings with end plates, five blades.
# blender -b --factory-startup -P tools/gunship.py -- out_dir      s = metres back from the nose, z = metres above the ground, x = metres to the right
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mesh; from mesh import *; from heli_kit import *; import heli_kit
mesh.S0 = 5.90; mesh.ZO = -2.30
out = sys.argv[sys.argv.index('--') + 1]; os.makedirs(out, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); mats = {n: bpy.data.materials.new(n) for n in ('skin', 'kit', 'glass')}
SL, GR, RD = (.075, .080, .082), (.10, .105, .105), (.22, .018, .012)
# ---------- the painted body
body = Part('body', 'skin')
loft(body, [(.015, 1.44, 1.58, .03, .06, .03, 1.48, 1.55), (.045, 1.39, 1.63, .07, .12, .06, 1.46, 1.58), (.105, 1.345, 1.675, .11, .185, .09, 1.44, 1.60), (.20, 1.30, 1.72, .14, .24, .12, 1.42, 1.62), (.55, 1.06, 1.94, .26, .42, .26, 1.28, 1.78), (1.2, .92, 2.06, .38, .56, .38, 1.24, 1.88), (2.5, .84, 2.20, .48, .72, .48, 1.24, 2.00), (3.6, .80, 2.50, .56, .84, .54, 1.24, 2.22), (4.6, .80, 2.76, .60, .90, .58, 1.26, 2.38), (6.8, .80, 2.84, .60, .90, .56, 1.30, 2.44), (8.3, .92, 2.84, .52, .80, .46, 1.46, 2.46), (10, 1.38, 2.80, .32, .54, .30, 1.80, 2.48), (12.5, 1.84, 2.74, .18, .34, .17, 2.08, 2.52), (15.6, 2.16, 2.66, .09, .18, .08, 2.30, 2.52)], 76, 6, (.14, .26, .26, .18))
loft(body, [(3.95, 2.50, 3.36, .40, .52, .30, 2.7, 3.10), (4.4, 2.50, 3.50, .54, .74, .44, 2.7, 3.24), (5.9, 2.50, 3.62, .60, .80, .48, 2.7, 3.32), (7.4, 2.50, 3.48, .56, .74, .40, 2.7, 3.18), (8.8, 2.50, 3.10, .40, .52, .24, 2.7, 2.94), (9.8, 2.50, 2.82, .24, .30, .12, 2.6, 2.74)], 36, 5, (.1, .16, .24, .2))        # engines and gearbox in one hump
for sd in (1, -1):
    body.fin(((sd * .62, 5.10, 2.22), 1.85, .15), ((sd * 3.10, 5.62, 1.74), 1.20, .10), (0, 0, 1), n=18, k=8, blunt=.012); body.fin(((sd * .10, 13.9, 2.44), 1.15, .08), ((sd * 1.85, 14.30, 2.44), .80, .05), (0, 0, 1), n=14, k=6, blunt=.008)
    body.fin(((sd * 3.10, 5.55, 1.20), 1.05, .05), ((sd * 3.10, 5.95, 2.16), .82, .045), (1, 0, 0), n=12, k=5, blunt=.010)                             # end plates
    loft(body, [(6.2, .90, 1.44, .10, .16, .10, 1.02, 1.34), (6.7, .80, 1.52, .20, .30, .20, .98, 1.40), (7.6, .82, 1.50, .20, .30, .20, 1.0, 1.38), (8.5, 1.02, 1.42, .08, .14, .08, 1.12, 1.34)], 14, 4, (.08, .08, .08, .08), cx=sd * .86)              # housings of the wheels
for a, b in ((((0, 13.70, 2.50), 2.40, .20), ((0, 15.05, 3.60), 1.45, .16)), (((0, 15.05, 3.60), 1.45, .16), ((0, 15.75, 4.66), 1.02, .12))): body.fin(a, b, (1, 0, 0), n=16, k=8, blunt=.012)
turn(body, (-.02, 16.10, 4.18), (-1, 0, 0), [(0, .27), (.18, .25), (.34, .17), (.42, .11)], 18)
loft(body, [(5.3, 3.4, 3.70, .20, .28, .18, 3.5, 3.6), (5.9, 3.4, 3.86, .24, .32, .20, 3.5, 3.72), (6.7, 3.4, 3.66, .18, .24, .14, 3.48, 3.58)], 10, 4, (.06, .06, .1, .1))
# ---------- fixed small things
kit = Part('kit', 'kit')
for sd in (1, -1):
    ex, ez = sd * .40, 3.06                                                                 # intakes with their round dust filters
    turn(kit, (ex, 4.02, ez), (0, -1, 0), [(-.20, .30, SL), (0, .30, SL), (.05, .285, DK), (.06, .235, BK), (.02, .22, BK)], 24, cap=False); turn(kit, (ex, 3.98, ez), (0, -1, 0), [(0, .235, DK), (.10, .245, GR), (.22, .215, GR), (.32, .13, GR), (.36, .02, DK)], 22, GR)
    o = V3(sd * .66, 7.25, 3.02); d = V3(sd * .86, .48, .16); turn(kit, o, d, [(-.1, .25, SL), (.20, .25, SL), (.34, .245, MT), (.35, .215, BK), (.05, .20, BK)], 22, SL, e=(1.25, .85)); 
    # weapons under the wing: a big rocket pod outside, a gun pod or tank inside; tubes for four missiles on the end plate
    wz = lambda x: 2.22 - (abs(x) - .62) * .194
    x = sd * 2.30; kit.box((x - .06, 5.65, wz(x) - .42), (x + .06, 6.75, wz(x) - .02), SL, taper=(1.3, 1.1)); z = wz(x) - .62
    turn(kit, (x, 5.15, z), (0, 1, 0), [(0, .225, GR), (.03, .235, GR), (1.55, .235, GR), (1.95, .12, DK), (1.95, .08, BK)], 26, GR); PP = [(.085 * cos(a), .085 * sin(a)) for a in np.linspace(0, 2 * pi, 6, endpoint=False)] + [(.170 * cos(a), .170 * sin(a)) for a in np.linspace(0, 2 * pi, 12, endpoint=False)] + [(0, 0)]
    for a, b in PP: kit.fan([(x + a + .034 * cos(t), 5.144, z + b + .034 * sin(t)) for t in np.linspace(0, 2 * pi, 10, endpoint=False)], True, BK)
    x = sd * 1.50; kit.box((x - .06, 5.55, wz(x) - .36), (x + .06, 6.55, wz(x) - .02), SL, taper=(1.3, 1.1)); z = wz(x) - .58; turn(kit, (x, 4.75, z), (0, 1, 0), [(0, .05, DK), (.05, .13), (.22, .22), (.5, .255), (1.7, .255), (2.2, .16), (2.5, .04)], 22, SL)
    for a in (.62, 1.5): turn(kit, (x, 4.75 + a, z), (0, 1, 0), [(0, .259, DK), (.03, .259, DK)], 22, DK, cap=False)
    for q in (1.45, 1.80): kit.box((sd * 3.12 if sd > 0 else -3.30, 5.75, q - .04), (sd * 3.30 if sd > 0 else -3.12, 6.45, q + .04), DK)
    # wheels
    w = V3(sd * 1.22, 7.25, .42); rod(kit, (sd * .92, 7.15, 1.02), w - V3(sd * .15, 0, 0), .075, .065, 12, SL); rod(kit, (sd * .90, 6.6, 1.0), w - V3(sd * .15, .05, -.05), .04, seg=8, col=MT); turn(kit, w - V3(sd * .12, 0, 0), (sd, 0, 0), [(0, .20, DK), (.005, .34, RB), (.04, .405, RB), (.09, .42, RB), (.16, .42, RB), (.21, .405, RB), (.245, .34, RB), (.245, .20, DK), (.19, .18, MT), (.19, .05, DK)], 26, RB)
    w = V3(sd * .13, 2.75, .26); turn(kit, w - V3(sd * .02, 0, 0), (sd, 0, 0), [(0, .13, DK), (.01, .22, RB), (.05, .255, RB), (.11, .255, RB), (.15, .22, RB), (.15, .13, DK), (.12, .11, MT)], 20, RB)
    turn(kit, (sd * .50, 1.0, 1.92), (sd, -.7, .1), [(0, .06, SL), (.07, .06, SL), (.085, .045, LENS)], 12); turn(kit, (sd * 3.10, 5.9, 2.24), (0, 0, 1), [(0, .04), (.05, .03)], 8, RED if sd < 0 else (.02, .22, .06))
    kit.box((sd * .74 - .10, 9.05, 2.52), (sd * .74 + .10, 9.75, 2.86), DK, taper=(.8, .9)) if sd > 0 else None; plate(kit, [(sd * .32, 11.4, 2.16), (sd * .32, 11.8, 2.16), (sd * .62, 11.95, 2.02), (sd * .62, 11.7, 2.02)], .02, SL)
rod(kit, (0, 2.70, 1.0), (0, 2.75, .28), .065, .055, 12, SL); rod(kit, (-.14, 2.75, .26), (.14, 2.75, .26), .035, seg=8, col=MT); rod(kit, (0, 3.35, .98), (0, 2.80, .42), .035, seg=8, col=MT); rod(kit, (0, 15.1, 2.16), (0, 15.75, 1.72), .035, seg=8, col=SL); rod(kit, (0, 15.75, 1.72), (0, 16.2, 1.74), .045, seg=8, col=DK)
turn(kit, (0, 5.90, 3.80), (0, 0, 1), [(0, .20), (.24, .16), (.26, .13, DK), (.62, .13, DK)], 18); beam(kit, (0, 9.7, 2.83), (0, 13.8, 2.76), .20, .10, col=SL)
for s in np.arange(10.1, 13.8, .72): kit.box((-.11, s, 2.72), (.11, s + .03, 2.90), DK)
rod(kit, (.42, 1.15, 1.98), (.62, -.55, 2.02), .022, .012, 8, GR); plate(kit, [(.60, -.30, 1.92), (.60, -.15, 1.92), (.60, -.15, 2.12), (.60, -.30, 2.12)], .008, GR); blade(kit, 0, 9.0, 3.02, .34, .30, col=SL); blade(kit, 0, 6.0, .82, -.24, .26, col=SL); blade(kit, 0, 10.6, 1.52, -.24, .24, col=SL); turn(kit, (0, 8.0, 3.30), (0, 0, 1), [(0, .16), (.10, .15), (.17, .10), (.19, .02)], 16, GR); turn(kit, (0, 16.0, 4.72), (0, 1, 0), [(0, .035), (.06, .03, WH)], 10)
# ---------- two bubbles, each over its own seat, with thick arches
gl = Part('glass', 'glass'); HM, SU, IN, SE = (.05, .05, .048), (.075, .070, .055), (.020, .021, .021), (.028, .028, .030)
for c, zb, a, b, h, tl in ((1.95, 2.00, .43, .92, .66, .03), (3.42, 2.34, .47, .92, .74, .05)):
    P = lambda th, ph: (a * cos(th) * cos(ph) ** .8, c + b * sin(ph), zb + tl * sin(ph) + h * max(sin(th), 0) * cos(ph) ** .62); PH = np.linspace(-1.36, 1.36, 17); TH = np.linspace(0, pi, 19); gl.grid([[P(t, p) for t in TH] for p in PH])
    for ph, w in ((-1.30, .05), (-.42, .055), (.62, .06), (1.30, .06)): L_ = [V3(*P(t, ph)) for t in np.linspace(0, pi, 15)]; [beam(kit, p, q, w, .035, (p + q) / 2 - V3(0, (p + q)[1] / 2, zb), SL) for p, q in zip(L_, L_[1:])]
    for sd in (0, pi): L_ = [V3(*P(sd, p)) for p in PH]; [beam(kit, p, q, .06, .05, (0, 0, 1), SL) for p, q in zip(L_, L_[1:])]
    kit.grid([[V3(x * a * cos(p) ** .8 * .97, c + b * sin(p), zb + tl * sin(p) + .012) for x in (-1, 1)] for p in PH], col=IN); y = c + .28; kit.box((-.22, y, zb), (.22, y + .16, zb + .42), SE, taper=(.8, 1)); kit.box((-.12, y, zb + .36), (.12, y + .12, zb + .54), SE); kit.box((-.20, y - .24, zb), (.20, y, zb + .20), SU, taper=(.9, .7)); kit.box((-.26, c - .62, zb), (.26, c - .34, zb + .17), BK, taper=(.7, .6))
    turn(kit, (0, y - .12, zb + .18), (0, 0, 1), [(0, .06, SU), (.04, .10), (.10, .130), (.16, .127), (.215, .092), (.24, .03)], 16, HM, e=(1, 1.1)); kit.box((-.085, y - .275, zb + .25), (.085, y - .20, zb + .345), BK, taper=(.8, .8))
# ---------- what turns
kit.box((-.10, .52, .98), (.10, .82, 1.20), DK); tads = Part('tads', 'kit', (0, .66, .92)); turn(tads, (-.23, .66, .92), (1, 0, 0), [(0, .13, DK), (.03, .20), (.10, .245), (.23, .26), (.36, .245), (.43, .20), (.46, .13, DK)], 24, SL); tads.box((-.13, .385, .84), (.01, .47, 1.0), LENS); tads.box((.04, .39, .87), (.13, .47, .97), AMB)
GZ = .60; mount = Part('mount', 'kit', (0, 1.75, GZ)); gun = Part('gun', 'kit', (0, 1.75, GZ)); turn(mount, (0, 1.75, .98), (0, 0, -1), [(0, .27, DK), (.10, .27, DK), (.16, .20, SL)], 22, DK)
for sd in (1, -1): beam(mount, (sd * .17, 1.75, .86), (sd * .17, 1.72, GZ - .08), .04, .22, (0, 1, 0), SL)
turn(gun, (-.14, 1.75, GZ), (1, 0, 0), [(0, .12, DK), (.02, .17, SL), (.26, .17, SL), (.28, .12, DK)], 18, SL); gun.box((-.10, 1.72, GZ - .10), (.10, 2.20, GZ + .10), DK, taper=(.8, .9))
for q in (-.052, .052): turn(gun, (q, 1.68, GZ), (0, -1, 0), [(0, .042, DK), (.30, .040, DK), (.32, .027, DK), (1.25, .024, DK), (1.26, .042, DK), (1.42, .042, DK), (1.425, .02, BK), (1.36, .018, BK)], 12, DK)
gun.box((-.085, .98, GZ - .018), (.085, 1.02, GZ + .018), DK); HZ, up = 4.42, V3(0, 0, 1); c = V3(0, 5.90, HZ); rot = Part('rotor', 'kit', tuple(c)); bl = Part('blades', 'kit', tuple(c)); turn(rot, c, up, [(-.20, .15, DK), (-.18, .26, DK), (-.10, .31, DK), (.08, .31, DK), (.14, .24, DK), (.20, .12, MT), (.27, .10, MT)], 22, DK); turn(rot, c - up * .46, up, [(0, .19, MT), (.03, .33, MT), (.09, .33, DK), (.12, .18, MT)], 20, MT)
TIP = (.24, .03, .02)
for i in range(5):
    a = 2 * pi * i / 5 + .3; e, f = V3(cos(a), sin(a), 0), V3(sin(a), -cos(a), 0); beam(rot, c + e * .22, c + e * 1.05, .22, .16, col=DK); beam(rot, c + e * .98, c + e * 1.42, .16, .09, col=MT); rod(rot, c + e * .55 + f * .19 - up * .02, c + e * .30 + f * .12 - up * .40, .022, seg=8, col=MT); rod(rot, c + e * .80 - f * .13, c + e * 1.20 - f * .12, .04, seg=8, col=DK)
    wing(bl, c, e, f, up, [(1.30, .10, .22, 1.9, .06), (1.65, .02, .44, 1.25, .08), (2.05, 0, .58, 1, .075), (4, 0, .58, 1, .04), (6.2, 0, .58, 1, .01), (8.2, 0, .58, 1, -.01), (8.6, .06, .46, .85, -.012)], (.028, .029, .030), TIP)
tc = V3(-.62, 16.10, 4.18); tail = Part('tail', 'kit', tuple(tc)); turn(tail, tc, (-1, 0, 0), [(-.18, .08, MT), (0, .13, DK), (.14, .13, DK), (.18, .06, DK)], 14, DK)
for i in range(3): a = 2 * pi * i / 3 + .4; e, f, u = V3(0, cos(a), sin(a)), V3(0, -sin(a), cos(a)), V3(-1, 0, 0); q = tc + u * .07; beam(tail, q + e * .06, q + e * .40, .09, .06, u, MT); wing(tail, q, e, f, u, [(.30, .03, .18, 1.5, .10), (.55, 0, .30, 1.1, .12), (1.2, 0, .30, 1, .08), (1.75, 0, .30, .85, .05)], (.028, .029, .030), TIP)
# ---------- missiles in their tubes, two by two on each end plate; rocket noses
n = 0
for sd in (-1, 1):
    for z in (1.45, 1.80):
        for ox in (-.09, .09): missile(f'agm{n}', (sd * 3.33 + ox, 6.05, z), 1.85, .078, (), (.085, .095, .088), (.12, .12, .11), ((.12, .04, (.24, .03, .02)), (1.60, .04, DK)), .05); n += 1
for sd in (-1, 1):
    p = Part(f'rkt{0 if sd < 0 else 1}', 'kit', (sd * 2.30, 5.15, wz(2.30) - .62))
    for a, b in PP: turn(p, (sd * 2.30 + a, 5.02, wz(2.30) - .62 + b), (0, 1, 0), [(0, .005), (.05, .018), (.13, .029), (.24, .029)], 7, (.13, .11, .07), cap=False)
    heli_kit.stores.append(p)
root = bpy.data.objects.new('gunship', None); bpy.context.scene.collection.objects.link(root); objs = [p.build(mats, parent=root, angle=40) for p in (body, kit, gl, tads, mount, gun, rot, bl, tail, *heli_kit.stores)]
o = objs[0]; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=radians(62), island_margin=.003, area_weight=.3, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
print('TRIS', sum(len(p.vertices) - 2 for q in objs for p in q.data.polygons), [(q.name, sum(len(p.vertices) - 2 for p in q.data.polygons)) for q in objs[:9]], 'rocket pods at height', round(wz(2.30) - .62 + mesh.ZO, 3)); bpy.ops.wm.save_as_mainfile(filepath=out + '/gunship.blend')
