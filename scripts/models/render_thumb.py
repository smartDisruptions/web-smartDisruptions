"""render_thumb.py -- in.glb outprefix size yawdeg [anim:frame ...]   (yaw: direction the camera sits, degrees about up, 0 = +X side in Blender)"""
import bpy, sys, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]
src, outp, size, yaw = a[0], a[1], int(a[2]), float(a[3])
jobs = a[4:] or ['-:1']
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = 30
bpy.ops.import_scene.gltf(filepath=src)
for o in list(bpy.data.objects):
    if o.type == 'MESH' and o.name.startswith('Icosphere'): bpy.data.objects.remove(o)
arm = next((o for o in bpy.data.objects if o.type == 'ARMATURE'), None)
meshes = [o for o in bpy.data.objects if o.type == 'MESH']
sc.render.engine = 'BLENDER_EEVEE'
sc.render.film_transparent = True
sc.render.resolution_x = size; sc.render.resolution_y = int(size * 1.25)
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1)
w.node_tree.nodes['Background'].inputs[1].default_value = 0.55
def light(name, loc, energy, color=(1,1,1)):
    d = bpy.data.lights.new(name, 'SUN'); d.energy = energy; d.color = color
    o = bpy.data.objects.new(name, d); sc.collection.objects.link(o)
    o.rotation_euler = (Vector(loc)).to_track_quat('Z', 'Y').to_euler()
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = 70
def bounds():
    dg = bpy.context.evaluated_depsgraph_get()
    lo = Vector((1e9,)*3); hi = Vector((-1e9,)*3)
    for m in meshes:
        e = m.evaluated_get(dg); me = e.to_mesh()
        for v in list(me.vertices)[::7]:
            p = e.matrix_world @ v.co
            for i in range(3): lo[i] = min(lo[i], p[i]); hi[i] = max(hi[i], p[i])
        e.to_mesh_clear()
    return lo, hi
for j in jobs:
    name, fr = j.split(':'); fr = int(fr)
    if arm and arm.animation_data:
        ad = arm.animation_data
        for t in ad.nla_tracks:
            t.mute = (t.name != name)
        ad.action = None
    sc.frame_set(fr)
    lo, hi = bounds(); c = (lo + hi) / 2; r = (hi - lo).length / 2
    y = math.radians(yaw)
    d = Vector((math.cos(y), math.sin(y), 0.28)).normalized()
    dist = r / math.tan(cam.data.angle_y / 2 if sc.render.resolution_y < sc.render.resolution_x else cam.data.angle_x / 2) * 1.02
    cam.location = c + d * dist
    cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    for o in [o for o in bpy.data.objects if o.type == 'LIGHT']: bpy.data.objects.remove(o)
    key = (d + Vector((-d.y, d.x, 0)) * 0.8 + Vector((0, 0, 0.9)))
    light('key', key, 3.2, (1.0, 0.96, 0.9)); light('rim', -d + Vector((0, 0, 0.6)), 2.0, (0.75, 0.82, 1.0))
    sc.render.filepath = f"{outp}{'' if name == '-' else '_' + name + '_' + str(fr)}.png"
    bpy.ops.render.render(write_still=True)
    print('RENDERED', sc.render.filepath, 'bounds', [round(x, 2) for x in lo], [round(x, 2) for x in hi])
