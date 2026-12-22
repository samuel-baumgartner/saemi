"""Builds and renders the homepage robot from the CAD export (headless Blender 4.5).

  blender -b --factory-startup -P scene.py -- --glb all_bodies.glb --out DIR \
      --shot build|wave|turn --res 1200 --samples 48 [--frames 0,40,80]

The source is a GLB of the CAD bodies (one node per body, CAD names) from ball-v7. CAD axes: X = axle, -Y = front, Z = up, in mm.
"""
import argparse, json, math, os, re, sys
import bpy
import numpy as np
from mathutils import Matrix, Vector
from bpy_extras.object_utils import world_to_camera_view

a = argparse.ArgumentParser()
a.add_argument('--glb', required=True); a.add_argument('--out', required=True)
a.add_argument('--shot', default='build'); a.add_argument('--res', type=int, default=1200)
a.add_argument('--samples', type=int, default=48); a.add_argument('--frames', default='')
a.add_argument('--part', default='0/1'); a.add_argument('--threads', type=int, default=0)
a.add_argument('--noise', type=float, default=.02)
a.add_argument('--anchors-only', action='store_true')
a.add_argument('--export-glb', default='')
args = a.parse_args(sys.argv[sys.argv.index('--') + 1:])
os.makedirs(args.out, exist_ok=True)

N = {'build': 264, 'wave': 72, 'turn': 48}[args.shot]
MM = 0.01

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=args.glb)

# ---------------------------------------------------------------- materials
def mat(name, color, rough=.5, metal=0., coat=0., **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = .15
    for k, v in kw.items(): b.inputs[k].default_value = v
    return m

WHITE = mat('Arm white', (.66, .66, .645), .34, coat=.25)
BLACK = mat('Black PETG', (.012, .013, .015), .38, coat=.12)
GEAR = mat('Gear PETG', (.02, .021, .024), .33, coat=.15)
RUBBER = mat('Rubber', (.012, .012, .013), .7)
STEEL = mat('Steel', (.62, .63, .65), .24, 1.)
DARKSTEEL = mat('Dark steel', (.20, .205, .215), .32, 1.)
BRASS = mat('Brass', (.78, .53, .22), .28, 1.)
COIN = mat('Coin', (.72, .66, .55), .3, 1.)
PCB = mat('PCB red', (.62, .035, .018), .38, coat=.4)
PCBK = mat('PCB black', (.015, .018, .022), .35, coat=.4)
CHIP = mat('Chip', (.02, .02, .022), .45)
ALU = mat('Alu', (.74, .75, .77), .33, 1.)
XT = mat('XT60', (.95, .52, .02), .42)
WRAP = mat('Battery wrap', (.03, .10, .30), .3, coat=.5)
RIBBON = mat('Ribbon', (.72, .72, .70), .55)

def motor_mat(axis):
    m = mat('Motor' + axis, (.02, .02, .022), .4)
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    ramp = nt.nodes.new('ShaderNodeValToRGB'); cr = ramp.color_ramp; cr.interpolation = 'CONSTANT'
    cr.elements[0].color = (1, 1, 1, 1); cr.elements[1].position = .24; cr.elements[1].color = (0, 0, 0, 1)
    e = cr.elements.new(.76); e.color = (1, 1, 1, 1)
    nt.links.new(sep.outputs[axis], ramp.inputs[0])
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    mix.inputs[6].default_value = (.022, .023, .026, 1); mix.inputs[7].default_value = (.66, .67, .69, 1)
    nt.links.new(ramp.outputs[0], mix.inputs[0]); nt.links.new(mix.outputs[2], b.inputs['Base Color'])
    nt.links.new(ramp.outputs[0], b.inputs['Metallic'])
    return m
MOTORX, MOTORY = motor_mat('X'), motor_mat('Y')

def shell_mat():
    # Thin clear PETG: mostly see-through, reflective at grazing angles. A plain
    # transparent mix keeps the film alpha correct for compositing on the page.
    m = bpy.data.materials.new('Clear PETG'); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    tr = nt.nodes.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (.965, .975, .98, 1)
    gl = nt.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .07
    df = nt.nodes.new('ShaderNodeBsdfDiffuse'); df.inputs[0].default_value = (.82, .86, .88, 1)
    lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .22
    s1 = nt.nodes.new('ShaderNodeMixShader'); s2 = nt.nodes.new('ShaderNodeMixShader')
    mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = .26
    L(lw.outputs['Facing'], mul.inputs[0]); L(mul.outputs[0], s1.inputs[0]); L(tr.outputs[0], s1.inputs[1]); L(df.outputs[0], s1.inputs[2])
    mul2 = nt.nodes.new('ShaderNodeMath'); mul2.operation = 'MULTIPLY'; mul2.inputs[1].default_value = .75
    L(lw.outputs['Fresnel'], mul2.inputs[0]); L(mul2.outputs[0], s2.inputs[0]); L(s1.outputs[0], s2.inputs[1]); L(gl.outputs[0], s2.inputs[2])
    L(s2.outputs[0], out.inputs[0])
    return m
SHELL = shell_mat()

def pick(n):
    if n.startswith('Shell_'): return SHELL
    if re.match(r'AG_(Shoulder_link|Shoulder_lid|Upper_arm|Forearm)', n): return WHITE
    if n.startswith('AG_Cap_'): return BLACK
    if n.startswith('AG_SGear'): return DARKSTEEL
    if re.match(r'AG_(Pin_|Axle|Shaft|UA_shaft)', n): return STEEL
    if re.match(r'AG_(Tube|Stub)', n): return ALU
    if n.startswith('AG_Bush'): return BRASS
    if n.startswith('AG_'): return GEAR
    if n.startswith('WS_motor_34') : return MOTORY
    if re.search(r'motor_(34|39)mm$', n): return MOTORX
    if 'insert' in n: return BRASS
    if n.startswith('Coins'): return COIN
    if 'coupler' in n: return ALU
    if re.match(r'(M3x|M2x|Bearing|Roller|InstalledPiece)', n) or 'shaft' in n or 'rod' in n: return STEEL
    if 'belt_GT2' in n: return RUBBER
    if 'Cable_ribbon' in n: return RIBBON
    if 'switch' in n: return CHIP
    if re.search(r'(gear|pulley|pinion)', n, re.I): return GEAR
    return BLACK

parts = {}
for o in list(scene.objects):
    if o.type != 'MESH':
        continue
    n = re.sub(r'\.\d{3}$', '', o.name)
    mw = o.matrix_world.copy(); o.parent = None; o.data.transform(mw); o.matrix_world = Matrix()
    if n == 'Cable_ribbon_swept_volume':
        bpy.data.objects.remove(o); continue
    parts[n] = o
for o in list(scene.objects):
    if o.type != 'MESH': bpy.data.objects.remove(o)

# Undo the importer's Y-up conversion if it was applied, then scale mm -> scene units.
def bounds(o):
    # Object.bound_box is stale until the depsgraph updates, so read the vertices.
    c = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', c); c = c.reshape(-1, 3)
    return Vector(c.min(0).tolist()), Vector(c.max(0).tolist())
lo, hi = bounds(parts['Steck_controller'])
size = hi - lo
fix = Matrix.Rotation(math.radians(-90), 4, 'X') if abs(size.y) > abs(size.z) else Matrix()
unit = 14.6 / size.x
fix = Matrix.Scale(unit * MM, 4) @ fix
for n, o in parts.items():
    o.data.transform(fix); o.data.update()
    o.data.materials.clear(); o.data.materials.append(pick(n))
lo, hi = bounds(parts['Steck_controller'])
print('CHECK controller bounds (expect z .20...83):', lo[:], hi[:])

for n, o in parts.items():
    if not n.startswith(('Shell_',)) and len(o.data.polygons) > 12:
        o.data.shade_auto_smooth(angle=math.radians(32)) if hasattr(o.data, 'shade_auto_smooth') else None
bpy.ops.object.select_all(action='SELECT')
bpy.context.view_layer.objects.active = next(iter(parts.values()))
bpy.ops.object.shade_smooth_by_angle(angle=math.radians(32))
bpy.ops.object.select_all(action='DESELECT')

# ------------------------------------------------- dress the envelope boxes
# The CAD carries plain boxes where bought electronics go. Fill the same
# envelopes with recognisable boards, cells and connectors.
def box(name, lo, hi, m, bevel=.4):
    lo, hi = Vector(lo) * MM, Vector(hi) * MM
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    o = bpy.context.active_object; o.name = name
    o.data.transform(Matrix.Translation((lo + hi) / 2) @ Matrix.Diagonal((*(hi - lo), 1)))
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel * MM; b.segments = 3
    o.data.materials.append(m); parts[name] = o; return o
def cyl(name, c, r, h, m, axis='Y'):
    bpy.ops.mesh.primitive_cylinder_add(radius=r * MM, depth=h * MM, vertices=40)
    o = bpy.context.active_object; o.name = name
    rot = {'Z': Matrix(), 'Y': Matrix.Rotation(math.pi / 2, 4, 'X'), 'X': Matrix.Rotation(math.pi / 2, 4, 'Y')}[axis]
    o.data.transform(Matrix.Translation(Vector(c) * MM) @ rot); b = o.modifiers.new('b', 'BEVEL'); b.width = .3 * MM; b.segments = 2; b.limit_method = 'ANGLE'
    o.data.materials.append(m); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40)); parts[name] = o; return o
for n in ('Driver_boards_2_front_low_below_main', 'Battery_front_low', 'XT60_pair', 'Step_down', 'Steck_controller'):
    bpy.data.objects.remove(parts.pop(n))
for r, z in enumerate((-84.5, -57.5)):
    box(f'EL_drv_pcb{r}', (-34, 27, z), (34, 28.8, z + 25), PCB)
    for i in range(2):
        x = -25 + i * 28
        box(f'EL_drv_step{r}{i}', (x, 28.8, z + 3), (x + 15, 33, z + 22), PCBK)
        for f in range(5):
            box(f'EL_drv_fin{r}{i}{f}', (x + 2.6 + f * 2.2, 33, z + 7), (x + 3.7 + f * 2.2, 40, z + 17), ALU, .15)
    cyl(f'EL_cap{r}a', (-8.2, 34, z + 7), 3.1, 10, CHIP); cyl(f'EL_cap{r}b', (-8.2, 34, z + 17), 3.1, 10, CHIP)
    box(f'EL_term{r}', (26, 28.8, z + 3), (33, 37, z + 21), mat(f'term{r}', (.03, .12, .32), .45))
for i in range(3):
    cyl(f'EL_cell{i}', (0, 55.2, -64.5 + i * 9.6), 4.7, 72, WRAP, 'X')
box('EL_xt_a', (-20, 66, -56), (-3, 82, -48), XT, .8); box('EL_xt_b', (3, 66, -56), (20, 82, -48), XT, .8)
box('EL_sd_pcb', (-16, 70, -41.5), (16, 71.4, -24.5), PCB); box('EL_sd_coil', (-9, 71.4, -38), (2, 77.4, -27), CHIP, .8); cyl('EL_sd_cap', (9, 74.4, -33), 3.6, 6, ALU)
box('EL_esp_pcb', (-1, 26.2, 20.4), (.7, 51.2, 83), PCBK); box('EL_esp_can', (.7, 30, 62), (3.9, 47.5, 80), ALU, .5)
box('EL_esp_chip', (.7, 35, 44), (2, 42, 51), CHIP, .2); box('EL_esp_usb1', (.7, 29, 19.5), (4, 37.5, 26.5), STEEL, .8); box('EL_esp_usb2', (.7, 40.5, 19.5), (4, 49, 26.5), STEEL, .8)
for i in range(22):
    for y in (27.4, 50): cyl(f'EL_esp_pin{i}{int(y)}', (-3.4, y, 24 + i * 2.54), .4, 6, BRASS, 'X')

# ---------------------------------------------------------------- groups
S = lambda n: 1 if re.search(r'_R\d*$|_R_|_R$|R\d$', n) else -1 if re.search(r'_L\d*$|_L_|_L$|L\d$', n) else 0
def group(n, o):
    lo, hi = bounds(o); cx = (lo.x + hi.x) / 2 / MM; s = 1 if cx > 0 else -1
    if n.startswith('Shell_'): return 'shell', (1 if '_R_' in n else -1)
    if n.startswith('AG_'):
        if re.match(r'AG_(Shaft_pitch|Pin_pitch103|Tube_hand|Pin_hand_|Bush_tube|Stub_shoulder|Bush_stub|Pin_stub)', n): return 'shafts', s
        return 'arm', s
    if n.startswith('InstalledPiece') or re.match(r'M3\w*_shell_\d', n): return 'shell', s
    if '_switch_' in n: return 'frame', 0
    if re.match(r'M3_insert_(bridge|front_tab|pillar)', n): return 'bulk', s
    if n.startswith('EL_'): return 'elec', 0
    if re.match(r'(WS_|Carriage|Coin|Top_strap|End_stop_actuator|Cable_clip|M3x8_strap|M3_insert_(strap|roller)|M3x10_set|Roller|M2)', n): return 'carriage', 0
    if n.startswith(('Main_', 'M3x6_bh_main', 'Bearing_MR105', 'M3x10_bh_bracket')): return 'main', 1
    if re.match(r'(Shoulder|Hand|Pitch)_[RL]_(motor|shaft)', n): return 'motors', s
    if re.match(r'(Shoulder_[RL]_pinion|Shoulder_gear)', n): return 'gearC', s
    if re.match(r'(Hand_[RL]_pulley|Hand_belt|Hand_pulley)', n): return 'gearB', s
    if re.match(r'(Pitch_[RL]_pinion|Pitch_gear)', n): return 'gearA', s
    if n.startswith(('Side_bearing', 'Bearing_6802', 'M3x10_sh_pillar')): return 'side', s
    if n.startswith('Drive_bulkhead') or re.match(r'M3x(6|8)_(bh|csk)_(shoulder|hand|pitch|rail)', n): return 'bulk', s
    return 'frame', 0
info = {n: group(n, o) for n, o in parts.items()}
UPPER = re.compile(r'AG_(Upper_arm|Forearm|UA_shaft|SGear_ua|Pin_ua|SGear_elbow|Axle_elbow|Pin_el|Cap_elbow|Gear_pitch)')
FORE = re.compile(r'AG_(Forearm|SGear_elbow|Pin_el)')

# ---------------------------------------------------------------- timeline
def ss(x): x = max(0, min(1, x)); return x * x * x * (x * (6 * x - 15) + 10)
def key(p, *ks):
    if p <= ks[0][0]: return ks[0][1]
    for (p0, v0), (p1, v1) in zip(ks, ks[1:]):
        if p <= p1:
            t = ss((p - p0) / (p1 - p0))
            return tuple(a0 + (b0 - a0) * t for a0, b0 in zip(v0, v1)) if isinstance(v0, tuple) else v0 + (v1 - v0) * t
    return ks[-1][1]

FAR = {'motors': 62, 'main': 62, 'bulk': 112, 'gearA': 140, 'gearB': 166, 'gearC': 192, 'side': 222, 'shafts': 256, 'shell': 286, 'arm': 372}
# p at which each group starts and finishes sliding home (stages: .2 open, .4 steering, .6 drive, .8 shell, 1 arms)
HOME = {'motors': (.42, .53), 'main': (.42, .53), 'bulk': (.45, .56), 'gearA': (.48, .58), 'gearB': (.50, .60), 'gearC': (.52, .62), 'side': (.54, .64), 'shafts': (.57, .67), 'shell': (.66, .79), 'arm': (.80, .92)}
OPEN = {g: (.015 + .05 * (1 - d / 400), .115 + .06 * (1 - d / 400) + .02) for g, d in FAR.items()}
# While the inside is being built the outer groups wait further out, beyond the frame.
WAIT = {'motors': 200, 'main': 200, 'bulk': 300, 'gearA': 360, 'gearB': 400, 'gearC': 440, 'side': 480, 'shafts': 540, 'shell': 560, 'arm': 820}

DROP = 24.5  # shoulder angle at which the hands rest on the ground
def state(p):
    st = {}
    if args.shot == 'build':
        for g, d in FAR.items():
            o0, o1 = OPEN[g]; h0, h1 = HOME[g]
            st[g] = key(p, (o0, 0.), (o1, float(d)), (.235, float(d)), (.36, float(WAIT[g])), (h0, float(WAIT[g])), (h1, 0.))
        st['elec'] = key(p, (.03, 0.), (.14, 78.), (.50, 78.), (.59, 0.))
        st['carriage'] = key(p, (.03, 0.), (.14, 62.), (.24, 62.), (.33, 0.))
        st['slide'] = key(p, (.325, 0.), (.365, 70.), (.415, -70.), (.455, 0.))
        st['cover'] = key(p, (.03, (0., 0.)), (.14, (0., 55.)), (.24, (0., 55.)), (.315, (118., 45.)), (.45, (118., 45.)), (.505, (0., 0.)))
        st['sh'] = (key(p, (.0, DROP), (.10, 0.), (.90, 0.), (1., DROP)),) * 2
        st['pi'] = (key(p, (.90, 0.), (.95, 24.), (1., 0.)),) * 2
        st['el'] = (0., 0.)
        # One slow full turn: open from the front, electronics from behind, close from the side.
        st['az'] = key(p, (0, 27.), (.17, 40.), (.24, 44.), (.33, 16.), (.44, 16.), (.60, 160.), (.68, 212.), (.80, 296.), (1, 334.))
        st['elv'] = key(p, (0, 13.), (.17, 24.), (.24, 24.), (.38, 15.), (.80, 15.), (1, 11.))
        st['w'] = key(p, (0, 4.7), (.02, 4.7), (.16, 10.6), (.24, 10.6), (.33, 3.2), (.45, 3.2), (.58, 3.0), (.68, 3.05), (.79, 3.2), (.92, 4.9), (1, 4.7))
        st['look'] = key(p, (0, (0, -.62, -.28)), (.16, (0, -.35, 0)), (.24, (0, -.35, 0)), (.33, (-.42, .1, -.08)), (.45, (-.42, .1, -.08)), (.55, (0, .15, -.05)), (.79, (0, 0, 0)), (1, (0, -.62, -.28)))
        st['spin'] = 0
    else:
        for g in FAR: st[g] = 0.
        st['elec'] = st['carriage'] = st['slide'] = st['spin'] = 0.; st['cover'] = (0., 0.)
        st['el'] = (0., 0.)
        if args.shot == 'wave':
            t = p * 2 * math.pi
            st['sh'] = (-62 + 0 * math.sin(t), DROP); st['pi'] = (30 + 17 * math.sin(t), 0.); st['el'] = (14 * math.sin(t - .7), 0.)
            st['az'], st['elv'], st['w'], st['look'] = -20., 9., 5.3, (.1, -.5, .28)
        else:
            st['sh'] = (DROP, DROP); st['pi'] = (0., 0.)
            st['az'], st['elv'], st['w'], st['look'] = 27 - 45 + 90 * p, 13., 4.7, (0, -.62, -.28)
    return st

def u_track(s):
    # Weight-shift path from the CAD motion check: pure translation, rho 23.5, |s| <= 74.4.
    rho, a, sg = 23.5, abs(s), 1 if s >= 0 else -1
    arc = math.pi / 2 * rho
    if a <= arc: return sg * rho * math.sin(a / rho), rho * (1 - math.cos(a / rho))
    return sg * rho, rho + a - arc

def rot_about(pt, axis, deg):
    pt = Vector(pt) * MM
    return Matrix.Translation(pt) @ Matrix.Rotation(math.radians(deg), 4, Vector(axis).normalized()) @ Matrix.Translation(-pt)

def apply(st):
    for n, o in parts.items():
        g, s = info[n]; M = Matrix()
        if g == 'arm':
            i = 0 if s > 0 else 1
            M = Matrix.Rotation(math.radians(st['sh'][i]), 4, 'X')
            if UPPER.match(n): M = M @ rot_about((108 * s, -108, 0), (0, 0, 1), st['pi'][i] * s)
            if FORE.match(n): M = M @ rot_about((87.5 * s, -170.4, 0), (40.3 * s, -17.5, 0), st['el'][i])
        if g in FAR: M = Matrix.Translation((st[g] * s * MM, 0, 0)) @ M
        elif g == 'elec': M = Matrix.Translation((0, st['elec'] * MM, 0))
        elif g == 'carriage': 
            ux, uz = u_track(st['slide'])
            M = Matrix.Translation((ux * MM, 0, (uz - st['carriage']) * MM))
            if n in ('WS_pinion_30T_m1', 'WS_motor_shaft_cut_to_22_0'):
                M = M @ rot_about((0, 0, -52), (0, 1, 0), math.degrees(st['slide'] / 15))
        elif n == 'Rail_plate_rear_rack' or 'bh_rack_' in n or 'insert_rack_' in n:
            M = Matrix.Translation((-st['cover'][0] * MM, -st['cover'][1] * MM, 0))
        elif n == 'Cable_ribbon_rest':  # stays clipped at the bridge, its lower end follows the carriage
            ux, uz = u_track(st['slide']); dz = uz - st['carriage']; top, L = 61 * MM, 87
            M = Matrix(((1, 0, -ux / L, ux / L * top), (0, 1, 0, 0), (0, 0, 1 - dz / L, dz / L * top), (0, 0, 0, 1)))
        o.matrix_world = M
    az, el = math.radians(st['az']), math.radians(st['elv'])
    d = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
    look = Vector(st['look']); fov = cam.data.angle
    dist = st['w'] / 2 / math.tan(fov / 2)
    cam.location = look + d * dist
    cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    rig.rotation_euler = (0, 0, az)  # the light rig turns with the camera, like a turntable

# ---------------------------------------------------------------- stage
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); scene.collection.objects.link(cam); scene.camera = cam
cam.data.lens = 85; cam.data.clip_end = 500
bpy.ops.mesh.primitive_plane_add(size=120, location=(0, 0, -1.102)); floor = bpy.context.active_object
floor.is_shadow_catcher = True
floor.data.materials.append(mat('floor', (.8, .8, .8), .9))
rig = bpy.data.objects.new('rig', None); scene.collection.objects.link(rig)
def area(loc, size, power, color=(1, 1, 1), size_y=None, target=(0, -.3, 0)):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = power; l.color = color; l.size = size
    if size_y: l.shape = 'RECTANGLE'; l.size_y = size_y
    o = bpy.data.objects.new('a', l); scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.parent = rig; return o
area((-5, -5.5, 8), 5, 900, (1, .975, .95))
area((7.5, -3.5, 4.5), 1.6, 380, (.93, .97, 1), 7)
area((0, 7, 6), 7, 520, (.95, .98, 1), 2)
area((0, -9, 1.2), 5, 150)
w = bpy.data.worlds.new('w'); scene.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (.80, .83, .86, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .34

r = scene.render; r.engine = 'CYCLES'; r.resolution_x = r.resolution_y = args.res; r.film_transparent = True
if args.threads: r.threads_mode = 'FIXED'; r.threads = args.threads
r.use_persistent_data = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.image_settings.compression = 30
c = scene.cycles; c.device = 'CPU'; c.samples = args.samples; c.use_adaptive_sampling = True; c.adaptive_threshold = args.noise
c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 8; c.transparent_max_bounces = 24; c.caustics_reflective = c.caustics_refractive = False
c.sample_clamp_indirect = 4
scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - High Contrast'; scene.view_settings.exposure = .38

# ---------------------------------------------------------------- label anchors
ANCHOR = {'shell': 'Shell_R_R110', 'arm': 'AG_Shoulder_lid_R', 'armL': 'AG_Forearm_L', 'controller': 'EL_esp_can', 'drivers': 'EL_drv_pcb0',
          'battery': 'EL_cell1', 'coins': 'Coins_R', 'carriage': 'Carriage_frame', 'rack': 'Rail_plate_rear_rack', 'main': 'Main_motor_39mm',
          'motors': 'Shoulder_R_motor_34mm', 'pinion': 'Main_pinion_13T_m2', 'gear': 'Shoulder_gear_109T_R', 'gearL': 'Shoulder_gear_109T_L', 'axle': 'AG_Stub_shoulder_L', 'elbow': 'AG_SGear_elbow_L',
          'ws': 'WS_motor_34mm'}
mid = {k: sum(bounds(parts[n]), Vector()) / 2 for k, n in ANCHOR.items()}
# The battery hides the middle of the driver boards, so point at the corner that shows.
lo, hi = bounds(parts['EL_drv_pcb0']); mid['drivers'] = Vector((lo.x + .04, lo.y, lo.z + .04))
mid['shell'] = Vector((.5, -.35, .91)); mid['arm'] = Vector((1.5, -.45, .28))

if args.export_glb:
    # Light version for the interactive viewer: decimated, with plain glTF materials.
    import bmesh
    args.shot = 'turn'; apply(state(.5))
    clear = mat('Clear shell', (.80, .85, .88), .12); clear.surface_render_method = 'BLENDED'
    clear.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = .16
    dark = mat('Motor body', (.022, .023, .026), .4)
    for n, o in list(parts.items()):
        if re.match(r'AG_(Pin|Bush)|M3_insert|M2|EL_esp_pin', n): bpy.data.objects.remove(o); continue
        if n.startswith('Shell_'): o.data.materials[0] = clear
        if o.data.materials[0] in (MOTORX, MOTORY):
            ax = 0 if o.data.materials[0] is MOTORX else 1
            lo, hi = bounds(o); bm = bmesh.new(); bm.from_mesh(o.data); no = Vector([i == ax for i in range(3)])
            cuts = [lo[ax] + (hi[ax] - lo[ax]) * f for f in (.24, .76)]
            for c0 in cuts:
                co = Vector((0, 0, 0)); co[ax] = c0
                bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no)
            for f in bm.faces: f.material_index = int(cuts[0] < f.calc_center_median()[ax] < cuts[1])
            bm.to_mesh(o.data); bm.free(); o.data.materials.clear(); o.data.materials.append(ALU); o.data.materials.append(dark)
        elif len(o.data.polygons) > 400:
            d = o.modifiers.new('d', 'DECIMATE'); d.ratio = max(.06, min(1, 400 / len(o.data.polygons) + .10))
    for o in list(scene.objects):
        if o.type != 'MESH' or o is floor: bpy.data.objects.remove(o)
    # Clearcoat doubles the shading cost in the browser and barely shows there.
    for m in bpy.data.materials:
        for node in (m.node_tree.nodes if m.use_nodes else ()):
            if node.type == 'BSDF_PRINCIPLED': node.inputs['Coat Weight'].default_value = 0
    bpy.ops.export_scene.gltf(filepath=args.export_glb, export_format='GLB', export_apply=True, export_texcoords=False, export_animations=False)
    sys.exit()

which, of = map(int, args.part.split('/'))
frames = [int(f) for f in args.frames.split(',')] if args.frames else [f for f in range(N) if f % of == which]
table = {k: [] for k in ANCHOR}
if args.anchors_only:
    placed = []; total = sum(g != 'elec' for g, _ in info.values()) + 5
    for f in range(N):
        apply(state(f / (N - 1) if args.shot == 'build' else f / N)); bpy.context.view_layer.update()
        # CAD parts already in their final place (the five electronics boxes count as one part each).
        placed.append(sum(o.matrix_world.translation.length < 1e-3 or g == 'arm' and abs(state(f / (N - 1))['arm']) < 1e-3
                          for n, o in parts.items() for g in [info[n][0]] if g != 'elec') + 5 * (state(f / (N - 1))['elec'] < .1))
        for k, n in ANCHOR.items():
            v = world_to_camera_view(scene, cam, parts[n].matrix_world @ mid[k])
            table[k].append([round(v.x, 4), round(1 - v.y, 4)])
    json.dump({'total': total, 'placed': placed, 'anchors': table}, open(os.path.join(args.out, 'anchors.json'), 'w'), separators=(',', ':')); sys.exit()
for f in frames:
    path = os.path.join(args.out, f'{f:04d}.png')
    if os.path.exists(path) and not args.frames: continue
    apply(state(f / (N - 1) if args.shot == 'build' else f / N))
    r.filepath = path; bpy.ops.render.render(write_still=True)
