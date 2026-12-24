"""The Lantern Bow's lanterns, as a glow map: python3 bow_glow.py bow.glb paint.jpg out.png

In the game a shader lights the warm panes of the two lanterns under the grip
(player/bow.gdshader). A .glb can't carry that shader, so this draws the same
sum into a picture with the model's own layout: which texels belong to the
lanterns (by where they are on the model) times how warm their paint is.
"""
import json, struct, sys
import numpy as np
from PIL import Image

SIZE = 1024
GLOW = 0.3  # how lit they are at rest: 0 as painted, 1 at full draw
TINT = np.array([1.0, 0.47, 0.10])  # (1, .72, .35) in linear light

raw = open(sys.argv[1], 'rb').read()
n = struct.unpack('<I', raw[12:16])[0]
doc = json.loads(raw[20:20 + n])
blob = raw[28 + n:]


def read(i):
    a = doc['accessors'][i]
    v = doc['bufferViews'][a['bufferView']]
    kind = {5126: '<f4', 5125: '<u4', 5123: '<u2'}[a['componentType']]
    wide = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    at = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    step = v.get('byteStride')
    size = np.dtype(kind).itemsize * wide
    if step and step != size:
        rows = [np.frombuffer(blob, kind, wide, at + k * step) for k in range(a['count'])]
        return np.array(rows)
    return np.frombuffer(blob, kind, a['count'] * wide, at).reshape(-1, wide)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


prim = doc['meshes'][0]['primitives'][0]
pos, uv = read(prim['attributes']['POSITION']), read(prim['attributes']['TEXCOORD_0'])
tri = read(prim['indices']).reshape(-1, 3)
paint = np.asarray(Image.open(sys.argv[2]).convert('RGB').resize((SIZE, SIZE), Image.LANCZOS)) / 255.0
paint = np.where(paint <= 0.04045, paint / 12.92, ((paint + 0.055) / 1.055) ** 2.4)
lamp = np.zeros((SIZE, SIZE))
near = (pos[:, 1] > -0.215) & (pos[:, 1] < -0.075)
for t in tri[near[tri].any(axis=1)]:
    p = uv[t] * SIZE - 0.5
    lo = np.floor(p.min(axis=0) - 1).astype(int).clip(0, SIZE - 1)
    hi = np.ceil(p.max(axis=0) + 1).astype(int).clip(0, SIZE - 1)
    x, y = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1))
    (ax, ay), (bx, by), (cx, cy) = p
    d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
    if abs(d) < 1e-9:
        continue
    u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / d
    v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / d
    w = 1 - u - v
    inside = (u > -0.15) & (v > -0.15) & (w > -0.15)
    at = u[..., None] * pos[t[0]] + v[..., None] * pos[t[1]] + w[..., None] * pos[t[2]]
    k = smooth(0.026, 0.04, np.abs(at[..., 0])) * (at[..., 1] > -0.215) * (at[..., 1] < -0.075)
    lamp[y[inside], x[inside]] = np.maximum(lamp[y[inside], x[inside]], k[inside])
warm = np.clip(paint[..., 0] + paint[..., 1] * 0.6 - paint[..., 2] * 1.3, 0, 1)
out = TINT * paint * (warm * lamp * (0.5 + 1.6 * GLOW))[..., None]
out = np.clip(out, 0, 1)
out = np.where(out <= 0.0031308, out * 12.92, 1.055 * out ** (1 / 2.4) - 0.055)
Image.fromarray((out * 255).round().astype('uint8')).save(sys.argv[3])
print('glow map: %.1f%% of the picture is lit' % (100 * (out.max(axis=2) > 0.05).mean()))
