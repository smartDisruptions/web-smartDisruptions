/**
 * Give a model the surface it has in the game, and what it wears.
 *
 *   MODULES=/scratch/node_modules node dress.mjs in.glb out.glb '{"normal":…}'
 *
 * The options, all of them optional:
 *   paint, normal, orm, glow   picture files (orm: red shade, green roughness,
 *                              blue metal); `size` is the widest the last
 *                              three may be, `paintSize` the paint
 *   bump     how strong the bumps are       metal    0 ignores the orm's blue
 *   wet      a clear coat, 0 to 1           wear     a file from wear_export.gd
 *   torso    a file from torso.py: the body under the clothes
 *
 * What it wears goes on as extra meshes hung from the bones, named `wear-…`,
 * so the viewer can leave them alone when it swaps the model's paint.
 */
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const need = createRequire(`${process.env.MODULES}/`);
const get = (name) => import(pathToFileURL(need.resolve(name)).href);
const core = await get('@gltf-transform/core');
const ext = await get('@gltf-transform/extensions');
const fns = await get('@gltf-transform/functions');
const { NodeIO } = core.default ?? core;
const { ALL_EXTENSIONS, KHRMaterialsClearcoat } = ext.default ?? ext;
const { weld } = fns.default ?? fns;
const sharp = need('sharp');

const [, , from, to, json] = process.argv;
const o = {
  size: 1024,
  paintSize: 2048,
  bump: 1,
  metal: 1,
  ...JSON.parse(json),
};
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(from);
const root = doc.getRoot();
const buffer = root.listBuffers()[0];
const [skin] = root.listMaterials();

const picture = async (name, file, size) =>
  doc
    .createTexture(name)
    .setMimeType('image/png')
    .setImage(
      await sharp(await readFile(file))
        .resize(size, size, { withoutEnlargement: true, kernel: 'lanczos3' })
        .removeAlpha()
        .png()
        .toBuffer()
    );

if (o.paint)
  skin.setBaseColorTexture(await picture('paint', o.paint, o.paintSize));
if (o.normal)
  skin
    .setNormalTexture(await picture('normal', o.normal, o.size))
    .setNormalScale(o.bump);
if (o.orm) {
  const orm = await picture('orm', o.orm, o.size);
  skin
    .setMetallicRoughnessTexture(orm)
    .setOcclusionTexture(orm)
    .setRoughnessFactor(1)
    .setMetallicFactor(o.metal);
}
if (o.glow)
  skin
    .setEmissiveTexture(await picture('glow', o.glow, o.size))
    .setEmissiveFactor([1, 1, 1]);
if (o.wet) {
  const coat = doc.createExtension(KHRMaterialsClearcoat).createClearcoat();
  coat.setClearcoatFactor(o.wet).setClearcoatRoughnessFactor(0.12);
  skin.setExtension('KHR_materials_clearcoat', coat);
}

if (o.torso) {
  const t = JSON.parse(await readFile(o.torso, 'utf8'));
  const dressed = root.listNodes().find((n) => n.getSkin() && n.getMesh());
  const joints = dressed.getSkin().listJoints();
  const at = t.bones.map((b) =>
    joints.findIndex((j) => j.getName().split(':').pop() === b)
  );
  if (at.includes(-1)) throw new Error(`no bone for ${t.bones}`);
  const array = (type, data) =>
    doc.createAccessor().setType(type).setArray(data).setBuffer(buffer);
  const which = new Uint8Array(t.j.map((j) => at[j]));
  const prim = doc
    .createPrimitive()
    .setMaterial(skin)
    .setIndices(array('SCALAR', new Uint16Array(t.i)))
    .setAttribute('POSITION', array('VEC3', new Float32Array(t.p)))
    .setAttribute('NORMAL', array('VEC3', new Float32Array(t.n)))
    .setAttribute('TEXCOORD_0', array('VEC2', new Float32Array(t.uv)))
    .setAttribute('JOINTS_0', array('VEC4', which))
    .setAttribute('WEIGHTS_0', array('VEC4', new Float32Array(t.w)));
  const node = doc
    .createNode('torso')
    .setMesh(doc.createMesh('torso').addPrimitive(prim))
    .setSkin(dressed.getSkin());
  const parent = dressed.getParentNode();
  if (parent) parent.addChild(node);
  else root.listScenes()[0].addChild(node);
}

if (o.wear) {
  const { pieces } = JSON.parse(await readFile(o.wear, 'utf8'));
  const bones = root.listSkins()[0];
  const joints = bones.listJoints();
  const inverse = bones.getInverseBindMatrices();
  // the game's rope shader, as a small picture that repeats along the rope:
  // sin(u * 90 + v * 3 turns), so one repeat is 2π / 90 metres
  const turn = (2 * Math.PI) / 90;
  const N = 48;
  const strands = Buffer.alloc(N * N * 3);
  const rope = pieces[0].c.slice(0, 3);
  const srgb = (x) =>
    x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const s = Math.sin(((x + 0.5) / N + (3 * (y + 0.5)) / N) * 2 * Math.PI);
      const t = Math.min(1, Math.max(0, (s + 0.6) / 1.5));
      const k = 0.62 + 0.38 * t * t * (3 - 2 * t);
      rope.forEach((c, i) => {
        strands[(y * N + x) * 3 + i] = Math.round(srgb(c * k) * 255);
      });
    }
  const iron = pieces[0].c[3];
  const mat = doc
    .createMaterial(iron ? 'wear-iron' : 'wear-rope')
    .setDoubleSided(true)
    .setMetallicFactor(iron)
    .setRoughnessFactor(iron ? 0.85 + (0.42 - 0.85) * iron : 0.92);
  if (iron) mat.setBaseColorFactor([...rope, 1]);
  else
    mat.setBaseColorTexture(
      doc
        .createTexture('rope')
        .setMimeType('image/png')
        .setImage(
          await sharp(strands, { raw: { width: N, height: N, channels: 3 } })
            .png()
            .toBuffer()
        )
    );
  for (const piece of pieces) {
    const want = piece.bone.replace(/[:_]/g, '');
    const at = joints.findIndex(
      (j) => j.getName().replace(/[:_]/g, '') === want
    );
    if (at < 0) throw new Error(`no bone ${piece.bone}`);
    const m = inverse.getElement(at, []);
    const n = piece.p.length / 3;
    const pos = new Float32Array(n * 3);
    const nor = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const [x, y, z] = piece.p.slice(i * 3, i * 3 + 3);
      const [a, b, c] = piece.n.slice(i * 3, i * 3 + 3);
      const d = [0, 1, 2].map((r) => m[r] * a + m[4 + r] * b + m[8 + r] * c);
      const l = Math.hypot(...d) || 1;
      for (let r = 0; r < 3; r++) {
        pos[i * 3 + r] = m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r];
        nor[i * 3 + r] = d[r] / l;
      }
    }
    const array = (type, data) =>
      doc.createAccessor().setType(type).setArray(data).setBuffer(buffer);
    const prim = doc
      .createPrimitive()
      .setMaterial(mat)
      .setAttribute('POSITION', array('VEC3', pos))
      .setAttribute('NORMAL', array('VEC3', nor));
    if (!iron)
      prim.setAttribute(
        'TEXCOORD_0',
        array(
          'VEC2',
          new Float32Array(piece.uv.map((v, i) => (i % 2 ? v : v / turn)))
        )
      );
    const name = `wear-${joints[at].getName()}`;
    joints[at].addChild(
      doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim))
    );
  }
  await doc.transform(weld());
}
await io.write(to, doc);
