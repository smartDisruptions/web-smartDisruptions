"""Give a character the body it never had under its clothes.
usage: blender -b --python torso.py -- in.glb out.json [shrink]

The shape tool only models what shows, so the skin stops where the shirt
starts. Standing still that's fine; bent over, the shirt slides and you look
straight into an empty shell. This measures the hollow from the spine outwards,
in the pose it was modelled in, and makes a smooth closed torso that just fits.
It moves the way the skin and cloth around it move, on average. Then it is
played through every move, and tucked in wherever it came through the clothes.
It is painted with a clean patch of the character's own skin, so a repaint (the
Blue Oni) recolours it too. dress.mjs adds it.
"""
import bpy, json, math, sys
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

argv = sys.argv[sys.argv.index('--') + 1:]
src, out = argv[:2]
SHRINK = float(argv[2]) if len(argv) > 2 else 0.95
ROWS, COLS = 26, 32

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
body = max((o for o in bpy.data.objects if o.type == 'MESH'),
           key=lambda o: len(o.data.polygons))
me = body.data
head = {b.name.split(':')[-1]: b.head_local.copy() for b in arm.data.bones}
CHAIN = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck']

# ── What surrounds the hollow: everything but the head and its hair ─────────
names = [g.name.split(':')[-1] for g in body.vertex_groups]
V = np.array([v.co[:] for v in me.vertices])
heady = np.array([sum(g.weight for g in v.groups if names[g.group] in ('Head', 'Neck'))
                  for v in me.vertices])
faces = [tuple(p.vertices) for p in me.polygons
         if max(heady[i] for i in p.vertices) < 0.35]
tree = BVHTree.FromPolygons([Vector(v) for v in V], faces)

# ── How far it is to the inside of the skin or cloth, all the way round ─────
low = head['Hips'].z - 0.35 * (head['Spine2'].z - head['Hips'].z)
high = head['Neck'].z
zs = np.linspace(low, high, ROWS)
ang = np.arange(COLS) * 2 * math.pi / COLS
def axis(z):
    pts = [head[c] for c in CHAIN]
    return np.array([np.interp(z, [p.z for p in pts], [p[k] for p in pts]) for k in (0, 1)])
R = np.full((ROWS, COLS), np.nan)
near = np.zeros((ROWS, COLS, len(names)))           # which bones move what it hit
full = np.zeros((len(V), len(names)))
for v in me.vertices:
    for g in v.groups: full[v.index, g.group] = g.weight
arm_y = abs(head['LeftArm'].y)
for i, z in enumerate(zs):
    c = axis(z)
    for j, a in enumerate(ang):
        d = Vector((math.cos(a), math.sin(a), 0))
        _, _, hit, far = tree.ray_cast(Vector((c[0], c[1], z)), d)
        if far is None or far < 0.02: continue
        lim = arm_y * 0.95 / max(abs(d.y), 1e-3)   # don't run off down an arm
        R[i, j] = min(far, lim)
        if far <= lim: near[i, j] = full[list(faces[hit])].mean(0)
print('MISSED', int(np.isnan(R).sum()), 'of', R.size)
for i in range(ROWS):                               # fill misses round the ring
    ok = ~np.isnan(R[i])
    if ok.any(): R[i] = np.interp(ang, ang[ok], R[i][ok], period=2 * math.pi)
for i in range(ROWS):
    if np.isnan(R[i]).any(): R[i] = R[min(range(ROWS), key=lambda k: (np.isnan(R[k]).any(), abs(k - i)))]
measured = R.copy()
for _ in range(3):                                  # smooth, but never outwards
    P = np.pad(R, ((1, 1), (0, 0)), 'edge')
    S = (P[:-2] + P[2:] + np.roll(R, 1, 1) + np.roll(R, -1, 1) + 2 * R) / 6
    R = np.minimum(S, measured)
R *= SHRINK
R[-1] *= 0.55; R[-2] *= 0.8; R[0] *= 0.6; R[1] *= 0.85   # round the ends off
print('RADII front/side/back')
for i in range(0, ROWS, 3):
    print('ROW', round(float(zs[i]), 3), [round(float(R[i, j]), 3) for j in range(0, COLS, 4)])

# ── A clean square of bare skin in the paint ────────────────────────────────
img = next(n.image for n in me.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE')
W, H = img.size
px = np.array(img.pixels[:], np.float32).reshape(H, W, -1)[:, :, :3]
uv = np.array([l.uv[:] for l in me.uv_layers.active.data])
mid = [p for p in me.polygons
       if low + .1 < p.center.z < high and heady[p.vertices[0]] < .35 and abs(p.center.y) < arm_y]
tint = lambda p: px[int(uv[p.loop_start][1] % 1 * (H - 1)), int(uv[p.loop_start][0] % 1 * (W - 1))]
red = [p for p in mid if tint(p)[0] > .35 and tint(p)[0] > 2.2 * max(tint(p)[1], tint(p)[2])]
goal = np.median([tint(p) for p in red], 0)
best = None
for half in (48, 40, 32, 24, 16, 10):
    for p in red:
        u, v = uv[list(p.loop_indices)].mean(0) % 1
        x, y = int(u * W), int(v * H)
        if x < half or y < half or x + half >= W or y + half >= H: continue
        q = px[y - half:y + half, x - half:x + half]
        score = q.std((0, 1)).max() + abs(q.mean((0, 1)) - goal).max()
        if best is None or score < best[0]: best = (score, x, y, half, q.mean((0, 1)))
    if best and best[0] < 0.06: break
_, cx, cy, half, mean = best
print('PATCH', cx, cy, 'half', half, 'score', round(float(best[0]), 3), 'colour', mean.round(2), 'goal', goal.round(2))

# ── Which bones move it ─────────────────────────────────────────────────────
LIMBS = ('ForeArm', 'Hand', 'Leg', 'Foot', 'Toe', 'Head')
for k, n in enumerate(names):                       # thighs yes, shins no
    if any(l in n for l in LIMBS) and 'UpLeg' not in n: near[:, :, k] = 0
for _ in range(14):                                 # spread it out until it is smooth
    Q = np.pad(near, ((1, 1), (0, 0), (0, 0)), 'edge')
    near = (Q[:-2] + Q[2:] + np.roll(near, 1, 1) + np.roll(near, -1, 1) + near) / 5
keep = np.argsort(-near, 2)[:, :, :4]
W4 = np.take_along_axis(near, keep, 2); W4 /= W4.sum(2, keepdims=True)

# ── Tuck it in wherever it comes through, in any move ───────────────────────
ring = np.stack([np.stack([np.cos(ang), np.sin(ang), 0 * ang], 1)] * ROWS)
mid3 = np.array([[*axis(z), z] for z in zs])[:, None, :]
rest = {b.name.split(':')[-1]: np.array(b.matrix_local.inverted()) for b in arm.data.bones}
ad = arm.animation_data
for tr in ad.nla_tracks: tr.mute = True
poses = []
for act in bpy.data.actions:
    ad.action = act
    if act.slots: ad.action_slot = act.slots[0]
    a, b = act.frame_range
    for f in np.linspace(a, b, 7):
        bpy.context.scene.frame_set(int(f))
        poses.append(np.array([np.array(arm.pose.bones[g.name].matrix) @ rest[n]
                               for g, n in zip(body.vertex_groups, names)]))
top = np.argsort(-full, 1)[:, :4]; tw = np.take_along_axis(full, top, 1); tw /= tw.sum(1, keepdims=True)
def pose(M, X, idx, w):
    X = np.c_[X, np.ones(len(X))]
    return np.einsum('ij,ijkl,il->ik', w, M[idx], X)[:, :3]
kk, ww = keep.reshape(-1, 4), W4.reshape(-1, 4)
least = measured * 0.62
trees = [BVHTree.FromPolygons([Vector(v) for v in pose(M, V, top, tw)], faces) for M in poses]
for turn_ in range(3):
    core = (mid3 + ring * R[:, :, None]).reshape(-1, 3)
    axis3 = np.broadcast_to(mid3, (ROWS, COLS, 3)).reshape(-1, 3)
    out_by = np.zeros((len(poses), ROWS * COLS))
    for n, M in enumerate(poses):
        A, C = pose(M, core, kk, ww), pose(M, axis3, kk, ww)
        for k in range(len(A)):
            d = Vector(C[k] - A[k]); d.normalize()
            _, nrm, _, far = trees[n].ray_cast(Vector(A[k]) - d * 1e-4, d, 0.05)
            if far is not None and nrm.dot(d) < 0: out_by[n, k] = far + .004
    print('POKES', turn_, 'share', round(float((out_by > 0).mean()), 4), 'deepest', round(float(out_by.max()), 3))
    cut = np.percentile(out_by, 93, axis=0).reshape(ROWS, COLS)
    R = np.maximum(R - cut, least)
    P_ = np.pad(R, ((1, 1), (0, 0)), 'edge')
    R = np.minimum((P_[:-2] + P_[2:] + np.roll(R, 1, 1) + np.roll(R, -1, 1) + 2 * R) / 6, R + .004)

# ── Points, faces and paint ─────────────────────────────────────────────────
wave = lambda t: abs((t * 2) % 2 - 1)               # there and back: no seam
P, UV, JT, WT, F = [], [], [], [], []
def put(x, y, z, u, v, i, j):
    P.append((x, y, z)); JT.append(keep[i, j].tolist()); WT.append(W4[i, j].tolist())
    UV.append(((cx + (u * 2 - 1) * half * .9) / W, 1 - (cy + (v * 2 - 1) * half * .9) / H))
    return len(P) - 1
for i, z in enumerate(zs):
    c = axis(z)
    for j, a in enumerate(ang):
        put(c[0] + R[i, j] * math.cos(a), c[1] + R[i, j] * math.sin(a), z,
            wave(j / COLS * 2), i / (ROWS - 1), i, j)
at = lambda i, j: i * COLS + j % COLS
for i in range(ROWS - 1):
    for j in range(COLS):
        F += [(at(i, j), at(i, j + 1), at(i + 1, j + 1)), (at(i, j), at(i + 1, j + 1), at(i + 1, j))]
lo = put(*axis(zs[0]), zs[0] - .012, .5, 0, 0, 0); hi = put(*axis(zs[-1]), zs[-1] + .008, .5, 1, -1, 0)
for j in range(COLS):
    F += [(lo, at(0, j + 1), at(0, j)), (hi, at(ROWS - 1, j), at(ROWS - 1, j + 1))]
P, F = np.array(P), np.array(F)
N = np.zeros_like(P); fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
for k in range(3): np.add.at(N, F[:, k], fn)
N /= np.linalg.norm(N, axis=1, keepdims=True)
turn = lambda A: np.stack([A[:, 0], A[:, 2], -A[:, 1]], 1).round(5).ravel().tolist()   # up is Y in the file
used = sorted({j for r in JT for j in r})
json.dump({'bones': [names[j] for j in used], 'j': [used.index(j) for r in JT for j in r], 'p': turn(P), 'n': turn(N), 'uv': np.array(UV).round(5).ravel().tolist(),
           'w': np.array(WT).round(4).ravel().tolist(), 'i': F.ravel().tolist()}, open(out, 'w'))
print('TORSO', len(P), 'points', len(F), 'triangles')
