"""Bake a Tripo character + extra clips into one GLB.
usage: blender -b --python bake_char.py -- src.glb out.glb [glb:extra.glb ...] [name=clip.fbx ...]
"""
import bpy, sys, math
from mathutils import Vector
from bpy_extras import anim_utils

argv = sys.argv[sys.argv.index('--') + 1:]
src, out, extras = argv[0], argv[1], argv[2:]

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30
bpy.ops.import_scene.gltf(filepath=src)
for o in list(bpy.data.objects):
    if o.type == 'MESH' and o.name.startswith('Icosphere'):
        bpy.data.objects.remove(o)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
keep = set(bpy.data.objects)
ad = arm.animation_data or arm.animation_data_create()
have = {t.name for t in ad.nla_tracks}
if ad.action and ad.action.name not in have:
    a = ad.action
    t = ad.nla_tracks.new(); t.name = a.name
    t.strips.new(a.name, int(a.frame_range[0]), a)
    have.add(a.name)
ad.action = None
print('STOCK', sorted(have))

def stash(action, name):
    action.name = name
    t = ad.nla_tracks.new(); t.name = name
    s = t.strips.new(name, int(action.frame_range[0]), action)
    s.name = name
    for tr in ad.nla_tracks: tr.mute = True
    ad.action = None

def drop_new():
    for o in list(bpy.data.objects):
        if o not in keep:
            bpy.data.objects.remove(o)

HIPS = 'mixamorig:Hips'
for e in extras:
    if e.startswith('glb:'):
        before = set(bpy.data.actions)
        bpy.ops.import_scene.gltf(filepath=e[4:])
        for a in bpy.data.actions:
            if a in before: continue
            name = a.name.split('.')[0]
            if name in have: continue
            a.use_fake_user = True
            stash(a, name); have.add(name)
            print('EXTRA', name)
        drop_new()
        continue
    name, path = e.split('=', 1)
    bpy.ops.import_scene.fbx(filepath=path)
    F = next(o for o in bpy.data.objects if o.type == 'ARMATURE' and o not in keep)
    act = F.animation_data.action
    f0, f1 = int(act.frame_range[0]), int(round(act.frame_range[1]))
    piv = bpy.data.objects.new('piv', None); scene.collection.objects.link(piv)
    piv.rotation_euler.z = math.pi / 2         # Mixamo faces -Y, Tripo faces +X
    F.parent = piv
    bpy.context.view_layer.update()
    ratio = arm.data.bones[HIPS].head_local.z / max(F.data.bones[HIPS].head_local.z, 1e-6)
    for tr in ad.nla_tracks: tr.mute = True
    ad.action = None
    made = []
    for pb in arm.pose.bones:
        if pb.name not in F.pose.bones: continue
        c = pb.constraints.new('COPY_ROTATION'); c.target = F; c.subtarget = pb.name
        c.target_space = 'WORLD'; c.owner_space = 'WORLD'; made.append((pb, c))
    bpy.context.view_layer.objects.active = arm
    frames = range(f0, f1 + 1)
    # hips location: sample the source's world path ourselves, scaled to this body
    path_w = []
    scene.frame_set(f0)
    rest_f = F.matrix_world @ F.data.bones[HIPS].head_local
    for f in frames:
        scene.frame_set(f)
        w = F.matrix_world @ F.pose.bones[HIPS].head
        path_w.append((w - rest_f) * ratio)
    opts = anim_utils.BakeOptions(only_selected=False, do_pose=True, do_object=False,
        do_visual_keying=True, do_constraint_clear=False, do_parents_clear=False, do_clean=False,
        do_location=False, do_rotation=True, do_scale=False, do_bbone=False, do_custom_props=False)
    new = anim_utils.bake_action(arm, action=None, frames=frames, bake_options=opts)
    for pb, c in made: pb.constraints.remove(c)
    # write hips location keys (bone-local: rest matrix maps local -> armature space)
    hb = arm.data.bones[HIPS]
    inv = hb.matrix_local.to_3x3().inverted()
    ad.action = new
    pbh = arm.pose.bones[HIPS]
    for f, d in zip(frames, path_w):
        pbh.location = inv @ d
        pbh.keyframe_insert('location', frame=f)
    pbh.location = (0, 0, 0)
    stash(new, name); have.add(name)
    print('BAKED', name, f0, f1, 'ratio', round(ratio, 3))
    drop_new()
    for a in list(bpy.data.actions):
        if a.users == 0 and not a.use_fake_user: bpy.data.actions.remove(a)

for tr in ad.nla_tracks: tr.mute = False
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animations=True,
    export_animation_mode='NLA_TRACKS', export_force_sampling=True,
    export_optimize_animation_size=True, export_skins=True, export_yup=True,
    export_image_format='AUTO', export_apply=False)
print('WROTE', out, sorted(have))
