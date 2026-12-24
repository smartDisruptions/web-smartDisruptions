/**
 * The 3D stage behind /models/hunter-hand: the hunter's hand, its twenty
 * bones, and the things it holds. HandLab.tsx loads this file on demand (it
 * brings three.js with it) and drives it through the methods below. Nothing
 * here knows about React.
 *
 * Same rules as the Models stage (../stage.ts): it starts after first paint,
 * caps its resolution, draws only when something has changed, and stops while
 * it is off screen or the tab is hidden.
 *
 * The hand's own space: metres, the wrist at the origin, fingers up +Y, the
 * back of the hand toward +X, the thumb toward +Z. In every finger bone a
 * turn about -X curls it. hand-data.json holds the game's own numbers: each
 * sign as a turn per bone, and each hold as those turns plus a frame, which
 * says where the thing held sits in the hand (it runs along the frame's Y,
 * the wrist is toward its Z, the back of the hand toward its X).
 *
 * In a hold it is the HAND that stays put and the forearm that moves, as in
 * the game: bend the wrist and the grip never leaves the hilt.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { clone as cloneRig } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { gleam, Pace, softRoom } from '../pace';
import raw from './hand-data.json';
import { DIGITS, type Digit, type HandLook, type HoldId } from './hand-words';

type Turns = Record<string, number[]>;
type Hold = {
  turn: Turns;
  o: number[];
  x: number[];
  y: number[];
  z: number[];
  place?: { origin: number[]; y: number[]; z: number[] };
};
type Sign = { turn: Turns; curl: number[]; wrist: number[]; over: boolean };
const DATA = raw as unknown as {
  size: number;
  elbow: number[];
  side: number;
  restFlex: Record<Digit, number[]>;
  signs: Record<string, Sign>;
  thumbs: Record<'out' | 'wide', Turns>;
  closed: { grid: number[]; turns: number[][][] };
  holds: Record<'sword' | 'first' | 'bow' | 'draw' | 'ledge', Hold>;
};

export type HandHooks = {
  /** A finger was bent on the model itself. Curls run 0 (open) to 1. */
  onCurl?: (curl: number[]) => void;
  /** The reader took hold of a finger, or of the view. */
  onTouch?: (what: Digit | 'view') => void;
};

const FOV = 28;
const FORE_LONGER = 1.2; // the game draws the forearm this much longer
const BEND = THREE.MathUtils.degToRad(38);
const FINGERS = ['index', 'middle', 'ring', 'little'] as const;
const THUMB = ['thumb_1', 'thumb_2', 'thumb_3'];
const SPREAD: Record<string, number> = {
  index: 1,
  middle: 0,
  ring: -1,
  little: -1.6,
};
/** The fingers don't arrive together: the first finger leads. */
const SPEED: Record<string, number> = {
  thumb: 9,
  index: 11,
  middle: 10,
  ring: 9,
  little: 8.2,
  hand: 7,
  twist: 7,
};
/** How thick each finger is, for picking it with a pointer (metres). */
const THICK: Record<Digit, number> = {
  thumb: 0.0165,
  index: 0.0135,
  middle: 0.0135,
  ring: 0.013,
  little: 0.012,
};
/** One colour a digit, for "Who moves what". Objects, like the clay: the
    same in both themes. Hand and forearm are the two neutrals. */
const MAP: Record<string, number> = {
  thumb: 0xe2412a,
  index: 0xe0a132,
  middle: 0x3f9c5f,
  ring: 0x3f6fd8,
  little: 0x9a56c4,
  hand: 0xcfc6b6,
  forearm: 0x8b8578,
};

const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);
const rad = THREE.MathUtils.degToRad;
const turn = (axis: THREE.Vector3, deg: number) =>
  new THREE.Quaternion().setFromAxisAngle(axis, rad(deg));
const quat = (a: number[]) => new THREE.Quaternion().fromArray(a);
const vec = (a: number[]) => new THREE.Vector3().fromArray(a);
const ease = (a: number, b: number, x: number) => {
  const u = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
};
const partOf = (bone: string) => bone.split('_')[0];

/** Where the camera stands: degrees round the hand (90 is its back, -90 its
    palm, 0 the thumb's side), degrees up, metres off, and what it looks at. */
type Shot = { round: number; up: number; far: number; at: number[] };
const HAND_AT = [0, -0.035, 0];
const SHOTS = {
  back: { round: 48, up: 9, far: 1.22, at: HAND_AT },
  palm: { round: -66, up: 6, far: 1.22, at: HAND_AT },
  side: { round: -22, up: 8, far: 1.22, at: HAND_AT },
  sword: { round: -112, up: 9, far: 1.3, at: [0, 0.06, 0.08] },
  // From underneath, where the gap in the first try shows.
  first: { round: 0, up: -76, far: 0.56, at: [0, -0.01, 0] },
  bow: { round: -138, up: 5, far: 1.5, at: [0, 0, 0.1] },
  draw: { round: 66, up: 8, far: 2.6, at: [0, 0.05, 0.36] },
  ledge: { round: 48, up: 24, far: 1.3, at: [-0.02, -0.07, 0] },
} satisfies Record<string, Shot>;
type ShotName = keyof typeof SHOTS;
/** Each sign from the side it is meant to be read from. */
const SIGN_SHOT: Record<string, ShotName> = {
  relaxed: 'back',
  open: 'back',
  claw: 'side',
  beckon: 'side',
  draw: 'side',
};

/** One hand: the model, its bones, and where it stands. */
class Rig {
  root = new THREE.Group();
  bones: Record<string, THREE.Bone> = {};
  rest: Record<string, THREE.Quaternion> = {};
  cur: Record<string, THREE.Quaternion> = {};
  mesh!: THREE.SkinnedMesh;
  over!: THREE.SkinnedMesh;
  /** The base placement: where the hand is when its wrist is straight. */
  base = new THREE.Matrix4();
  mirror = new THREE.Matrix4();
  handRest = new THREE.Matrix4();
  /** The turn the wrist takes to send the forearm to its elbow. */
  toElbow = new THREE.Quaternion();
  lying = false;

  constructor(
    readonly scene: THREE.Object3D,
    readonly left: boolean
  ) {
    if (left) this.mirror.makeScale(1, 1, -1);
    this.root.matrixAutoUpdate = false;
    this.root.add(scene);
    scene.traverse((o) => {
      if ((o as THREE.Bone).isBone) {
        this.bones[o.name] = o as THREE.Bone;
        this.rest[o.name] = o.quaternion.clone();
        this.cur[o.name] = new THREE.Quaternion();
      }
      if ((o as THREE.SkinnedMesh).isSkinnedMesh)
        this.mesh = o as THREE.SkinnedMesh;
    });
    // The longer forearm: its bones spaced out from the wrist, its elbow end
    // moved back to match, so the hand stays exactly where it was.
    const fore = this.bones.forearm;
    fore.position.addScaledVector(vec(DATA.elbow), FORE_LONGER - 1);
    for (const n of ['twist_1', 'twist_2', 'twist_3', 'hand'])
      this.bones[n].position.multiplyScalar(FORE_LONGER);
    this.handRest.copy(this.handNow());
  }

  /** The hand bone in the model's own space, from the bones as they are. */
  handNow() {
    const m = new THREE.Matrix4();
    let o: THREE.Object3D | null = this.bones.hand;
    while (o && o !== this.root) {
      o.updateMatrix();
      m.premultiply(o.matrix);
      o = o.parent;
    }
    return m;
  }

  /** Put the thing-held frame of `h` onto a frame in the world. */
  put(h: Hold, world: THREE.Matrix4) {
    const f = new THREE.Matrix4()
      .makeBasis(vec(h.x), vec(h.y), vec(h.z))
      .setPosition(vec(h.o));
    const side = new THREE.Matrix4();
    if (this.left) side.makeScale(-1, 1, 1);
    this.base
      .copy(world)
      .multiply(side)
      .multiply(f.invert())
      .multiply(this.mirror);
    this.toElbow.identity();
  }

  /** Bend the wrist so the forearm runs toward an elbow in the world. */
  aim(elbow: THREE.Vector3) {
    const pm = this.base.clone().multiply(this.mirror);
    const w = new THREE.Vector3().applyMatrix4(pm);
    const f = vec(DATA.elbow).applyMatrix4(pm).sub(w).normalize();
    const d = elbow.clone().sub(w).normalize();
    const a = Math.min(f.angleTo(d), BEND);
    const axis = f.cross(d);
    if (axis.lengthSq() < 1e-9) return;
    const rw = new THREE.Matrix4().makeRotationAxis(axis.normalize(), -a);
    const rot = new THREE.Matrix4().extractRotation(this.base);
    rot.multiply(this.mirror);
    const inHand = rot.clone().invert().multiply(rw).multiply(rot);
    const h = new THREE.Matrix4().extractRotation(this.handRest);
    this.toElbow.setFromRotationMatrix(
      h.clone().invert().multiply(inHand).multiply(h)
    );
  }

  /** Bones first, then the placement. `keep` holds the hand itself still
      (a grip) and lets the forearm move; otherwise the forearm stands still. */
  settle(keep: boolean) {
    for (const n in this.bones)
      this.bones[n].quaternion.copy(this.rest[n]).multiply(this.cur[n]);
    const m = this.root.matrix.copy(this.base).multiply(this.mirror);
    if (keep) m.multiply(this.handRest).multiply(this.handNow().invert());
    this.root.matrixWorldNeedsUpdate = true;
  }
}

export class HandStage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private world = new THREE.Group();
  private lights = new THREE.Group();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.02, 20);
  private controls: OrbitControls;
  private loader = new GLTFLoader();
  private key!: THREE.DirectionalLight;

  private right: Rig | null = null;
  private other: Rig | null = null;
  private paint!: THREE.MeshStandardMaterial;
  private clay = new THREE.MeshStandardMaterial({
    color: 0xcfc6b6,
    roughness: 0.92,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  private wire = new THREE.MeshBasicMaterial({
    color: 0x15172b,
    wireframe: true,
    transparent: true,
    opacity: 0.32,
  });
  private depth = new THREE.MeshBasicMaterial({ colorWrite: false });
  private map = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.75,
  });
  private ghost!: THREE.MeshStandardMaterial;
  private tips = {} as Record<Digit, number>;

  /** What it holds. Everything here is in the thing's own space. */
  private things = new Map<string, Promise<THREE.Object3D>>();
  private prop = new THREE.Group();
  private stringTop: THREE.Mesh | null = null;
  private stringLow: THREE.Mesh | null = null;
  private arrow: THREE.Group | null = null;
  private pull = 0;

  // What it should be doing.
  private signId = 'relaxed';
  private free = false;
  private curl = [0.15, 0.2, 0.25, 0.3, 0.3];
  private spread = 0;
  private wrist = [0, 0, 0];
  private holdId: HoldId | null = null;
  private holdAsk = 0;
  /** Seconds since the thing arrived: the fingers wait a beat, then close. */
  private since = 9;
  /** How far each digit has been peeled off what it holds (0 to 1). */
  private peel = [0, 0, 0, 0, 0];
  private ripple = -1;
  private look: HandLook = 'game';

  // The pointer.
  private grab: {
    id: number;
    digit: Digit;
    rig: Rig;
    x: number;
    y: number;
    from: number;
    moved: number;
    at: number;
    way: THREE.Vector2;
  } | null = null;
  private hover: { digit: Digit; rig: Rig } | null = null;

  private boneMesh: THREE.InstancedMesh;
  private jointMesh: THREE.InstancedMesh;

  private raf = 0;
  private clock = 0;
  private shown = true;
  private visible = true;
  private disposed = false;
  private glide: { to: THREE.Spherical; at: THREE.Vector3 } | null = null;
  /** The reader has turned the view: leave it where they put it. */
  private turned = false;
  private reduced: boolean;
  private theme: MutationObserver;
  private resize: ResizeObserver;
  private watch: IntersectionObserver;
  private pace: Pace;

  constructor(
    private canvas: HTMLCanvasElement,
    private hooks: HandHooks = {}
  ) {
    this.reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const r = (this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    }));
    r.setClearColor(0x000000, 0);
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.pace = new Pace(r);
    this.scene.environment = softRoom(r);
    canvas.addEventListener('webglcontextrestored', this.relight);
    this.scene.environmentIntensity = 0.5;

    // The lights walk round with the camera, so whichever side of the hand is
    // turned to the reader is the lit one.
    this.lights.add(new THREE.HemisphereLight(0xffffff, 0x8d8676, 0.9));
    const key = (this.key = new THREE.DirectionalLight(0xfff1dc, 2.7));
    key.position.set(-1.1, 1.7, 1.5);
    key.castShadow = this.pace.level.shadows;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 5;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.004;
    key.shadow.radius = 4;
    const rim = new THREE.DirectionalLight(0xff8a4a, 1.5); // a lantern behind him
    rim.position.set(1.4, 0.7, -1.4);
    const cool = new THREE.DirectionalLight(0xbfd0ff, 0.9);
    cool.position.set(-1.5, 0.2, -1);
    this.lights.add(key, key.target, rim, cool);
    this.scene.add(this.lights, this.world);
    this.world.add(this.prop);

    // Bones: a taper from joint to joint, and a bead at each joint.
    const pen = new THREE.MeshBasicMaterial({
      depthTest: false,
      transparent: true,
    });
    const taper = new THREE.CylinderGeometry(0.28, 1, 1, 6);
    taper.translate(0, 0.5, 0);
    this.boneMesh = new THREE.InstancedMesh(taper, pen, 48);
    this.jointMesh = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 12, 8),
      pen,
      48
    );
    for (const m of [this.boneMesh, this.jointMesh]) {
      m.frustumCulled = false;
      m.renderOrder = 6;
      m.visible = false;
      this.scene.add(m);
    }

    const c = (this.controls = new OrbitControls(this.camera, canvas));
    c.enableDamping = true;
    c.dampingFactor = 0.09;
    c.rotateSpeed = 0.9;
    c.enablePan = false;
    c.minDistance = 0.32;
    c.maxDistance = 3.6;
    c.autoRotateSpeed = -1.6;
    c.addEventListener('change', this.invalidate);
    c.addEventListener('start', this.took);

    // Ahead of OrbitControls (capture), so a finger can be taken hold of
    // before the view is.
    canvas.addEventListener('pointerdown', this.down, true);
    canvas.addEventListener('pointermove', this.move, true);
    canvas.addEventListener('pointerup', this.up, true);
    canvas.addEventListener('pointercancel', this.up, true);
    canvas.addEventListener('pointerleave', this.leave);

    this.loader.setMeshoptDecoder(MeshoptDecoder);
    this.theme = new MutationObserver(() => this.paintTheme());
    this.theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    this.paintTheme();
    this.resize = new ResizeObserver(() => this.measure());
    this.resize.observe(canvas);
    this.measure();
    this.watch = new IntersectionObserver(([e]) => {
      this.shown = e.isIntersecting;
      this.wake();
    });
    this.watch.observe(canvas);
    document.addEventListener('visibilitychange', this.wake);
    this.shoot('back', true);
  }

  // ── Loading ─────────────────────────────────────────────────────────────

  async load(url: string, bytes: number, onProgress?: (f: number) => void) {
    const gltf = await this.loader.loadAsync(url, (e) => {
      const total = e.lengthComputable && e.total ? e.total : bytes;
      onProgress?.(Math.min(1, e.loaded / Math.max(1, total)));
    });
    if (this.disposed) return;
    const twin = cloneRig(gltf.scene);
    this.right = new Rig(gltf.scene, false);
    this.other = new Rig(twin, true);
    this.paint = this.right.mesh.material as THREE.MeshStandardMaterial;
    if (this.paint.map)
      this.paint.map.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.ghost = this.paint.clone();
    Object.assign(this.ghost, {
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      depthFunc: THREE.LessEqualDepth,
    });
    this.readSkin(this.right.mesh);
    for (const rig of [this.right, this.other]) {
      const m = rig.mesh;
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
      const over = new THREE.SkinnedMesh(m.geometry, this.wire);
      over.bind(m.skeleton, m.bindMatrix);
      over.position.copy(m.position);
      over.quaternion.copy(m.quaternion);
      over.scale.copy(m.scale);
      over.frustumCulled = false;
      over.renderOrder = 2;
      m.parent?.add(over);
      rig.over = over;
      this.world.add(rig.root);
    }
    this.other.root.visible = false;
    this.snap();
    this.applyLook();
  }

  /** One pass over the skin: a colour for every vertex by the bones it
      follows, and how far each fingertip is past its last joint. */
  private readSkin(m: THREE.SkinnedMesh) {
    const pos = m.geometry.attributes.position;
    const idx = m.geometry.attributes.skinIndex;
    const wgt = m.geometry.attributes.skinWeight;
    const names = m.skeleton.bones.map((b) => b.name);
    const tone = names.map((n) => {
      const p = partOf(n);
      return new THREE.Color(MAP[p] ?? MAP.forearm);
    });
    const colour = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    const v = new THREE.Vector3();
    for (const d of DIGITS) this.tips[d] = 0;
    for (let i = 0; i < pos.count; i++) {
      c.setRGB(0, 0, 0);
      let best = 0;
      let bone = 0;
      for (let k = 0; k < 4; k++) {
        const w = wgt.getComponent(i, k);
        if (!w) continue;
        const b = idx.getComponent(i, k);
        const t = tone[b];
        c.r += t.r * w;
        c.g += t.g * w;
        c.b += t.b * w;
        if (w > best) {
          best = w;
          bone = b;
        }
      }
      colour.set([c.r, c.g, c.b], i * 3);
      const n = names[bone];
      if (best > 0.9 && n.endsWith('_3') && !n.startsWith('twist')) {
        v.fromBufferAttribute(pos, i)
          .applyMatrix4(m.bindMatrix)
          .applyMatrix4(m.skeleton.boneInverses[bone]);
        const d = partOf(n) as Digit;
        this.tips[d] = Math.max(this.tips[d], v.y);
      }
    }
    m.geometry.setAttribute('color', new THREE.BufferAttribute(colour, 3));
  }

  /** A thing to hold, fetched the first time it is asked for. */
  private thing(name: 'katana' | 'bow'): Promise<THREE.Object3D> {
    let p = this.things.get(name);
    if (!p) {
      p = this.loader
        .loadAsync(`/models/lantern/${name}.glb`)
        .then(({ scene }) => {
          scene.traverse((o) => {
            const m = o as THREE.Mesh;
            if (!m.isMesh) return;
            m.castShadow = m.receiveShadow = true;
            // Steel shows only what it reflects: a brighter room for the blade.
            if (name === 'katana')
              gleam(
                m.material as THREE.MeshStandardMaterial,
                this.scene.environment,
                1.7
              );
          });
          return scene;
        });
      p.catch(() => this.things.delete(name));
      this.things.set(name, p);
    }
    return p;
  }

  // ── What it does ────────────────────────────────────────────────────────

  sign(id: string) {
    const s = DATA.signs[id];
    if (!s) return;
    this.signId = id;
    this.free = false;
    this.curl = s.curl.slice();
    this.wrist = s.wrist.slice();
    this.spread = ['open', 'two', 'three', 'four'].includes(id) ? 10 : 0;
    this.ripple = -1;
    if (this.holdId) this.letGo();
    else if (!this.turned) this.shoot(this.view(), false);
    this.invalidate();
    return {
      curl: this.curl.slice(),
      wrist: this.wrist.slice(),
      spread: this.spread,
    };
  }

  setCurl(curl: number[]) {
    this.free = true;
    this.curl = curl.slice();
    this.ripple = -1;
    this.letGo();
    this.invalidate();
  }

  setSpread(deg: number) {
    this.free = true;
    this.spread = deg;
    this.letGo();
    this.invalidate();
  }

  /** Bend, tilt and roll, in degrees. Works with a sign or with a hold. */
  setWrist(w: number[]) {
    this.wrist = w.slice();
    this.invalidate();
  }

  /** The fingers roll, little finger first. */
  playRipple() {
    if (this.reduced || this.holdId) return;
    this.ripple = 0;
    this.invalidate();
  }

  private letGo() {
    if (this.holdId) void this.hold(null);
  }

  /** Give it something to hold, or take it away (null). */
  async hold(id: HoldId | null): Promise<void> {
    const ask = ++this.holdAsk;
    const same =
      (id === 'sword' && this.holdId === 'first') ||
      (id === 'first' && this.holdId === 'sword');
    if (id === this.holdId) return;
    if (same) {
      this.holdId = id;
      this.wrist = [0, 0, 0];
      this.stand();
      // Both fits from the same place, so all that changes is the hand.
      this.turned = false;
      this.shoot('first', false);
      return;
    }
    const need =
      id === 'sword' || id === 'first'
        ? this.thing('katana')
        : id === 'bow' || id === 'draw'
          ? this.thing('bow')
          : null;
    // Out, change everything, and back in: the hand may be the other one.
    this.canvas.style.opacity = '0';
    const [thing] = await Promise.all([
      need,
      new Promise((ok) => setTimeout(ok, this.reduced ? 0 : 150)),
    ]).catch((e) => {
      if (ask === this.holdAsk) this.canvas.style.opacity = '';
      throw e;
    });
    if (ask !== this.holdAsk || this.disposed) return;
    this.holdId = id;
    if (id) this.wrist = [0, 0, 0];
    this.peel = [0, 0, 0, 0, 0];
    this.ripple = -1;
    this.dress(thing ?? null);
    this.stand();
    this.turned = false;
    this.shoot(this.view(), true);
    this.since = this.reduced ? 9 : 0;
    this.pull = this.reduced ? 1 : 0;
    this.snap();
    this.applyLook();
    this.canvas.style.opacity = '';
  }

  /** Put the thing held on the stage. */
  private dress(thing: THREE.Object3D | null) {
    const id = this.holdId;
    this.prop.clear();
    this.stringTop = this.stringLow = null;
    this.arrow = null;
    this.prop.position.set(0, 0, 0);
    this.prop.quaternion.identity();
    this.prop.scale.setScalar(1 / DATA.size);
    if (id === 'sword' || id === 'first') {
      thing!.position.set(-0.004, 0, -0.375);
      this.prop.add(thing!);
      this.prop.quaternion.copy(SWORD_UP);
    } else if (id === 'bow' || id === 'draw') {
      thing!.position.set(0, 0, 0);
      this.prop.add(thing!);
      this.addString(id === 'draw');
    } else if (id === 'ledge') {
      this.prop.add(ledge());
      this.prop.quaternion.copy(LEDGE_UP);
      this.prop.scale.setScalar(1);
    }
  }

  private addString(withArrow: boolean) {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xf3d9a0,
      emissive: 0xffa742,
      emissiveIntensity: 0.55,
      roughness: 0.6,
    });
    const geo = new THREE.CylinderGeometry(0.0022, 0.0022, 1, 6);
    geo.translate(0, 0.5, 0);
    this.stringTop = new THREE.Mesh(geo, mat);
    this.stringLow = new THREE.Mesh(geo, mat);
    this.prop.add(this.stringTop, this.stringLow);
    if (withArrow) this.prop.add((this.arrow = arrow()));
    this.layString();
  }

  private nock = new THREE.Vector3();
  private layString() {
    if (!this.stringTop || !this.stringLow) return;
    const back = this.holdId === 'draw' ? DRAW * ease(0, 1, this.pull) : 0;
    this.nock.set(0, NOCK_Y, TIP_TOP.z + back);
    for (const [m, tip] of [
      [this.stringTop, TIP_TOP],
      [this.stringLow, TIP_LOW],
    ] as const) {
      const d = tip.clone().sub(this.nock);
      m.position.copy(this.nock);
      m.scale.set(1, d.length(), 1);
      m.quaternion.setFromUnitVectors(Y, d.normalize());
    }
    if (this.arrow) {
      this.arrow.position.copy(this.nock);
      this.arrow.quaternion.setFromUnitVectors(
        Z.clone().negate(),
        REST.clone().sub(this.nock).normalize()
      );
    }
  }

  /** Stand each hand where the hold was fitted. */
  private stand() {
    const { right, other, holdId: id } = this;
    if (!right || !other) return;
    right.root.visible = id !== 'bow';
    other.root.visible = id === 'bow' || id === 'draw';
    right.base.identity();
    right.toElbow.identity();
    this.prop.updateMatrix();
    const at = this.prop.matrix;
    const frame = (o: THREE.Vector3, y: THREE.Vector3, z: THREE.Vector3) => {
      const m = new THREE.Matrix4()
        .makeBasis(y.clone().cross(z), y, z)
        .setPosition(o);
      // The thing's space is drawn smaller than the world's; a hand is not.
      const w = at.clone().multiply(m);
      const p = new THREE.Vector3();
      const q = new THREE.Quaternion();
      w.decompose(p, q, new THREE.Vector3());
      return new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1));
    };
    if (id === 'sword' || id === 'first')
      right.put(
        DATA.holds[id],
        frame(new THREE.Vector3(0, 0, 0.002), Z.clone().negate(), X)
      );
    if (id === 'ledge')
      right.put(DATA.holds.ledge, frame(new THREE.Vector3(), Y, Z));
    if (id === 'bow' || id === 'draw') {
      const p = DATA.holds.bow.place!;
      other.put(DATA.holds.bow, frame(vec(p.origin), vec(p.y), vec(p.z)));
      other.aim(new THREE.Vector3(-0.3, -0.42, 0.62).applyMatrix4(at));
    }
    if (id === 'draw') {
      this.layString();
      right.put(DATA.holds.draw, frame(this.nock, Y, Z));
      right.aim(
        new THREE.Vector3(0.22, -0.32, 0.5).add(this.nock).applyMatrix4(at)
      );
    }
  }

  /** The other hand: the whole stage in a mirror. */
  setMirror(on: boolean) {
    if (on === this.world.scale.z < 0) return;
    this.world.scale.z = on ? -1 : 1;
    // The camera steps across with it, so the same side stays in view.
    this.glide = null;
    this.camera.position.z *= -1;
    this.controls.target.z *= -1;
    this.hover = null;
    this.invalidate();
  }

  setSpin(on: boolean) {
    this.controls.autoRotate = on;
    this.invalidate();
  }

  // ── The bones ───────────────────────────────────────────────────────────

  /** What every bone should be doing now, as a turn from how it was made. */
  private target(rig: Rig): Record<string, THREE.Quaternion> {
    const t: Record<string, THREE.Quaternion> = {};
    const id = this.holdId;
    if (id) {
      const h =
        DATA.holds[id === 'draw' ? (rig.left ? 'bow' : 'draw') : id].turn;
      const rest = DATA.signs.relaxed.turn;
      const open = DATA.signs.open.turn;
      const arrived = this.since > 0.28;
      for (const b in h) {
        const i = DIGITS.indexOf(partOf(b) as Digit);
        t[b] = quat(arrived ? h[b] : rest[b]);
        if (!arrived) t[b].slerp(quat(open[b]), 0.55);
        if (this.peel[i]) t[b].slerp(quat(open[b]), this.peel[i]);
      }
    } else if (!this.free) {
      const s = DATA.signs[this.signId].turn;
      for (const b in s) t[b] = quat(s[b]);
    } else {
      FINGERS.forEach((k, i) => {
        const c = this.curl[i + 1];
        const r = DATA.restFlex[k];
        const sp = this.spread * SPREAD[k] * (1 - c);
        t[`${k}_1`] = turn(Z, sp).multiply(turn(X, r[0] - 86 * c));
        t[`${k}_2`] = turn(X, r[1] - 100 * c);
        t[`${k}_3`] = turn(X, r[2] - 58 * c);
      });
      const open = this.spread > 6 ? DATA.thumbs.wide : DATA.thumbs.out;
      const shut = closedThumb(this.curl.slice(1));
      THUMB.forEach((b, i) => {
        t[b] = quat(open[b]).slerp(shut[i], this.curl[0]);
      });
    }
    if (this.ripple >= 0)
      FINGERS.forEach((k, i) => {
        const u = (this.ripple - (3 - i) * 0.11) / 0.62;
        if (u <= 0 || u >= 1) return;
        const a = Math.sin(u * Math.PI) ** 2;
        t[`${k}_1`]?.multiply(turn(X, -46 * a));
        t[`${k}_2`]?.multiply(turn(X, -38 * a));
        t[`${k}_3`]?.multiply(turn(X, -22 * a));
      });
    // The wrist. A roll is shared out down the forearm's three twist bones.
    const [bend, tilt, roll] = this.wrist;
    for (const b of ['twist_1', 'twist_2', 'twist_3']) t[b] = turn(Y, roll / 4);
    t.hand = turn(Z, -DATA.side * tilt)
      .multiply(turn(X, -bend))
      .multiply(turn(Y, roll / 4));
    if (id) t.hand.premultiply(rig.toElbow);
    return t;
  }

  /** Straight there, no easing. */
  private snap() {
    for (const rig of [this.right, this.other]) {
      if (!rig) continue;
      const t = this.target(rig);
      for (const b in rig.cur) if (t[b]) rig.cur[b].copy(t[b]);
      rig.settle(!!this.holdId);
    }
    this.invalidate();
  }

  /** One step toward the target. True while anything is still moving. */
  private step(rig: Rig, dt: number): boolean {
    const t = this.target(rig);
    // A thumb that is to lie over the fingers lets them close first, lifted
    // clear of them; one that has been lying on them gets off before they
    // open. So it never passes through.
    let wait = 1;
    if (!this.reduced && !this.free && !this.holdId) {
      const lies = DATA.signs[this.signId].over;
      let fErr = 0;
      let tErr = 0;
      for (const b in t) {
        const p = partOf(b);
        const e = rig.cur[b].angleTo(t[b]);
        if (p === 'thumb') tErr = Math.max(tErr, e);
        else if (p in SPREAD) fErr = Math.max(fErr, e);
      }
      if (lies && fErr < 0.3 && tErr < 0.25) rig.lying = true;
      if (!lies && tErr < 0.45) rig.lying = false;
      if (lies) {
        const lift = 0.75 * ease(0.3, 1, fErr);
        if (lift > 0)
          for (const b of THUMB) t[b].slerp(quat(DATA.thumbs.out[b]), lift);
      } else if (rig.lying) wait = 0.12 + 0.88 * ease(1.1, 0.45, tErr);
    }
    let gap = 0;
    for (const b in t) {
      const p = partOf(b);
      const k = this.reduced
        ? 1
        : 1 - Math.exp(-dt * (SPEED[p] ?? 8) * (p in SPREAD ? wait : 1));
      rig.cur[b].slerp(t[b], k);
      gap = Math.max(gap, rig.cur[b].angleTo(t[b]));
    }
    rig.settle(!!this.holdId);
    return gap > 0.0015;
  }

  // ── A finger under the pointer ──────────────────────────────────────────

  private ray = new THREE.Raycaster();
  private ndc = new THREE.Vector2();

  /** The joints of a digit in the world, knuckle to tip. */
  private joints(rig: Rig, d: Digit): THREE.Vector3[] {
    const out = [1, 2, 3].map((i) =>
      new THREE.Vector3().setFromMatrixPosition(
        rig.bones[`${d}_${i}`].matrixWorld
      )
    );
    out.push(
      new THREE.Vector3(0, this.tips[d], 0).applyMatrix4(
        rig.bones[`${d}_3`].matrixWorld
      )
    );
    return out;
  }

  /** Which digit is under the pointer. The hand is stood in for by a few
      capsules: far cheaper than 87,000 triangles, and as good for a finger. */
  private pick(e: PointerEvent): { digit: Digit; rig: Rig } | null {
    const box = this.canvas.getBoundingClientRect();
    this.ndc.set(
      ((e.clientX - box.left) / box.width) * 2 - 1,
      1 - ((e.clientY - box.top) / box.height) * 2
    );
    this.ray.setFromCamera(this.ndc, this.camera);
    const fat = e.pointerType === 'touch' ? 1.45 : 1.12;
    let near = Infinity;
    let hit: { digit: Digit; rig: Rig } | null = null;
    const on = new THREE.Vector3();
    const seg = new THREE.Vector3();
    const test = (a: THREE.Vector3, b: THREE.Vector3, r: number) => {
      const d2 = this.ray.ray.distanceSqToSegment(a, b, on, seg);
      if (d2 > r * r) return false;
      const t = on.distanceTo(this.ray.ray.origin) - Math.sqrt(r * r - d2);
      if (t >= near) return false;
      near = t;
      return true;
    };
    for (const rig of [this.right, this.other]) {
      if (!rig?.root.visible) continue;
      const wrist = new THREE.Vector3().setFromMatrixPosition(
        rig.bones.hand.matrixWorld
      );
      const elbow = new THREE.Vector3().setFromMatrixPosition(
        rig.bones.forearm.matrixWorld
      );
      if (test(wrist, elbow, 0.04)) hit = null;
      for (const digit of DIGITS) {
        const j = this.joints(rig, digit);
        if (digit !== 'thumb' && test(wrist, j[0], 0.019)) hit = null;
        for (let i = 0; i < 3; i++)
          if (test(j[i], j[i + 1], THICK[digit] * fat)) hit = { digit, rig };
      }
    }
    return hit;
  }

  /** Which way the fingertip travels on the screen as it closes, in pixels
      for a full curl: a drag is measured along it, so the finger follows. */
  private travel(rig: Rig, digit: Digit): THREE.Vector2 {
    const names = [1, 2, 3].map((i) => `${digit}_${i}`);
    const keep = names.map((n) => rig.bones[n].quaternion.clone());
    const at = (c: number) => {
      const shut = digit === 'thumb' ? closedThumb(this.curl.slice(1)) : null;
      names.forEach((n, i) => {
        const q = shut
          ? quat(DATA.thumbs.out[n]).slerp(shut[i], c)
          : turn(X, -[86, 100, 58][i] * c + DATA.restFlex[digit][i]);
        rig.bones[n].quaternion.copy(rig.rest[n]).multiply(q);
      });
      rig.bones[names[0]].updateWorldMatrix(false, true);
      const p = this.joints(rig, digit)[3].project(this.camera);
      const w = this.canvas.clientWidth / 2;
      return new THREE.Vector2(p.x * w, (-p.y * this.canvas.clientHeight) / 2);
    };
    const way = at(0.75).sub(at(0.05)).divideScalar(0.7);
    names.forEach((n, i) => rig.bones[n].quaternion.copy(keep[i]));
    rig.bones[names[0]].updateWorldMatrix(false, true);
    // Closing straight at the reader barely moves on the screen: then a drag
    // down the screen closes it.
    if (way.length() < 60) way.set(0, 140);
    return way;
  }

  private down = (e: PointerEvent) => {
    if (this.grab || e.button > 0 || !e.isPrimary) return;
    const hit = this.pick(e);
    if (!hit) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    this.canvas.setPointerCapture(e.pointerId);
    this.glide = null;
    const i = DIGITS.indexOf(hit.digit);
    this.grab = {
      ...hit,
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      from: this.holdId ? this.peel[i] : this.curl[i],
      moved: 0,
      at: performance.now(),
      way: this.travel(hit.rig, hit.digit),
    };
    this.hover = hit;
    this.ripple = -1;
    this.canvas.style.cursor = 'grabbing';
    this.hooks.onTouch?.(hit.digit);
    this.invalidate();
  };

  private move = (e: PointerEvent) => {
    const g = this.grab;
    if (!g) {
      if (e.pointerType === 'touch' || e.buttons) return;
      const hit = this.pick(e);
      if (hit?.digit !== this.hover?.digit || hit?.rig !== this.hover?.rig) {
        this.hover = hit;
        this.canvas.style.cursor = hit ? 'pointer' : '';
        this.invalidate();
      }
      return;
    }
    if (e.pointerId !== g.id) return;
    e.stopImmediatePropagation();
    const d = new THREE.Vector2(e.clientX - g.x, e.clientY - g.y);
    g.moved = Math.max(g.moved, d.length());
    if (g.moved < 5) return;
    this.bend(g.digit, g.from, d.dot(g.way) / g.way.lengthSq());
  };

  private bend(digit: Digit, from: number, by: number) {
    const i = DIGITS.indexOf(digit);
    if (this.holdId) {
      this.peel[i] = THREE.MathUtils.clamp(from - by, 0, 1);
    } else {
      this.free = true;
      this.curl[i] = THREE.MathUtils.clamp(from + by, 0, 1);
      this.hooks.onCurl?.(this.curl.slice());
    }
    this.invalidate();
  }

  private up = (e: PointerEvent) => {
    const g = this.grab;
    if (!g || e.pointerId !== g.id) return;
    e.stopImmediatePropagation();
    this.grab = null;
    const i = DIGITS.indexOf(g.digit);
    if (this.holdId) {
      // Let go of a finger that is holding something and it goes back.
      this.peel[i] = 0;
    } else if (g.moved < 5 && performance.now() - g.at < 400)
      this.bend(g.digit, this.curl[i] > 0.5 ? 0 : 1, 0);
    this.canvas.style.cursor = '';
    if (e.pointerType === 'touch') this.hover = null;
    this.invalidate();
  };

  private leave = () => {
    if (this.grab || !this.hover) return;
    this.hover = null;
    this.invalidate();
  };

  // ── How it is drawn ─────────────────────────────────────────────────────

  setLook(look: HandLook) {
    this.look = look;
    this.applyLook();
  }

  private applyLook() {
    for (const rig of [this.right, this.other]) {
      if (!rig) continue;
      const { mesh, over } = rig;
      mesh.material =
        this.look === 'shape'
          ? this.clay
          : this.look === 'bones'
            ? this.depth
            : this.look === 'map'
              ? this.map
              : this.paint;
      over.material = this.look === 'bones' ? this.ghost : this.wire;
      over.visible = this.look === 'shape' || this.look === 'bones';
    }
    this.invalidate();
  }

  private drawBones() {
    const all = this.look === 'bones';
    const one = this.hover;
    const show = all || !!one;
    this.boneMesh.visible = this.jointMesh.visible = show;
    if (!show) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    let nb = 0;
    let nj = 0;
    const link = (a: THREE.Vector3, b: THREE.Vector3, r: number) => {
      const d = b.clone().sub(a);
      const l = d.length();
      q.setFromUnitVectors(Y, d.divideScalar(l || 1));
      this.boneMesh.setMatrixAt(
        nb++,
        m.compose(a, q, new THREE.Vector3(r, l, r))
      );
    };
    const bead = (a: THREE.Vector3, r: number) =>
      this.jointMesh.setMatrixAt(
        nj++,
        m.compose(a, q.identity(), new THREE.Vector3(r, r, r))
      );
    for (const rig of [this.right, this.other]) {
      if (!rig?.root.visible) continue;
      const p = (n: string) =>
        new THREE.Vector3().setFromMatrixPosition(rig.bones[n].matrixWorld);
      for (const d of DIGITS) {
        if (!all && (one?.digit !== d || one.rig !== rig)) continue;
        const j = this.joints(rig, d);
        if (all) link(p('hand'), j[0], 0.0035);
        for (let i = 0; i < 3; i++) {
          link(j[i], j[i + 1], 0.0034);
          bead(j[i], 0.0046);
        }
      }
      if (!all) continue;
      const arm = ['forearm', 'twist_1', 'twist_2', 'twist_3', 'hand'].map(p);
      arm.forEach((a, i) => {
        bead(a, 0.0062);
        if (i) link(arm[i - 1], a, 0.006);
      });
    }
    this.boneMesh.count = nb;
    this.jointMesh.count = nj;
    this.boneMesh.instanceMatrix.needsUpdate = true;
    this.jointMesh.instanceMatrix.needsUpdate = true;
  }

  // ── Camera ──────────────────────────────────────────────────────────────

  private view(): ShotName {
    return (
      this.holdId ?? (this.free ? 'back' : SIGN_SHOT[this.signId]) ?? 'palm'
    );
  }

  /** Walk the camera round to a shot, or put it there. */
  private shoot(name: ShotName, now: boolean) {
    const s = SHOTS[name];
    const at = vec(s.at);
    // A stage narrower than it is tall: step back until the width fits.
    let far = s.far / Math.min(1, this.camera.aspect || 1);
    // On a phone's small stage the buttons take a bigger share of the top.
    if (s.at === HAND_AT && this.canvas.clientHeight < 460) {
      far *= 1.12;
      at.y += 0.022;
    }
    let round = rad(s.round);
    if (this.world.scale.z < 0) {
      at.z *= -1;
      round = Math.PI - round;
    }
    const to = new THREE.Spherical(far, Math.PI / 2 - rad(s.up), round);
    if (now || this.reduced) {
      this.glide = null;
      this.camera.position.setFromSpherical(to).add(at);
      this.controls.target.copy(at);
      this.controls.update();
    } else this.glide = { to, at };
    const half = name === 'draw' || name === 'bow' ? 0.85 : 0.5;
    const cam = this.key.shadow.camera;
    Object.assign(cam, { left: -half, right: half, top: half, bottom: -half });
    cam.updateProjectionMatrix();
    this.invalidate();
  }

  /** One step of the walk, round the hand and never through it. */
  private walk(dt: number): boolean {
    if (!this.glide) return false;
    const { to, at } = this.glide;
    const k = 1 - Math.exp(-dt * 5);
    const now = new THREE.Spherical().setFromVector3(
      this.camera.position.clone().sub(this.controls.target)
    );
    let turnBy = (to.theta - now.theta) % (Math.PI * 2);
    if (turnBy > Math.PI) turnBy -= Math.PI * 2;
    if (turnBy < -Math.PI) turnBy += Math.PI * 2;
    const gap =
      Math.abs(turnBy) +
      Math.abs(to.phi - now.phi) +
      Math.abs(to.radius - now.radius) +
      at.distanceTo(this.controls.target);
    now.theta += turnBy * k;
    now.phi += (to.phi - now.phi) * k;
    now.radius += (to.radius - now.radius) * k;
    this.controls.target.lerp(at, k);
    this.camera.position.setFromSpherical(now).add(this.controls.target);
    if (gap < 0.004) this.glide = null;
    return true;
  }

  reset() {
    this.turned = false;
    this.shoot(this.view(), false);
  }

  private took = () => {
    this.glide = null;
    this.turned = true;
    this.hooks.onTouch?.('view');
  };

  // ── The frame ───────────────────────────────────────────────────────────

  private invalidate = () => {
    if (this.raf || !this.visible || this.disposed) return;
    this.raf = requestAnimationFrame(this.frame);
  };

  private wake = () => {
    this.visible = this.shown && document.visibilityState === 'visible';
    this.clock = 0;
    if (this.visible) this.invalidate();
  };

  private frame = (now: number) => {
    this.raf = 0;
    const dt = this.clock ? Math.min((now - this.clock) / 1000, 0.05) : 1 / 60;
    if (this.clock && this.pace.tick(now - this.clock)) {
      this.key.castShadow = this.pace.level.shadows;
      this.measure();
    }
    this.clock = now;
    let busy = this.controls.autoRotate;
    if (this.right && this.other) {
      if (this.holdId && this.since < 1.2) {
        this.since += dt;
        busy = true;
      }
      // At full draw the hands take hold first, then the string comes back.
      if (this.holdId === 'draw' && this.pull < 1 && this.since > 0.75) {
        this.pull = Math.min(1, this.pull + dt / 0.9);
        busy = true;
      }
      if (this.holdId === 'draw' && busy) this.stand();
      if (this.ripple >= 0) {
        this.ripple += dt;
        if (this.ripple > 1.1) this.ripple = -1;
        busy = true;
      }
      for (const rig of [this.right, this.other])
        if (rig.root.visible && this.step(rig, dt)) busy = true;
    }
    if (this.walk(dt)) busy = true;
    this.controls.update(dt);
    this.lights.position.copy(this.controls.target);
    this.lights.rotation.set(
      Math.max(0, this.controls.getPolarAngle() - Math.PI / 2) * 0.8,
      this.controls.getAzimuthalAngle(),
      0,
      'YXZ'
    );
    this.scene.updateMatrixWorld();
    this.drawBones();
    this.renderer.render(this.scene, this.camera);
    if (busy) this.invalidate();
    else this.clock = 0;
  };

  /** The graphics were taken back and returned: rebuild the room's light. */
  private relight = () => {
    this.scene.environment?.dispose();
    const room = (this.scene.environment = softRoom(this.renderer));
    this.scene.traverse((o) => {
      const mat = (o as THREE.Mesh).material as THREE.MeshStandardMaterial;
      if (mat?.envMap) mat.envMap = room;
    });
    this.invalidate();
  };

  private measure() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(
      window.devicePixelRatio || 1,
      2,
      Math.sqrt(2.4e6 / (w * h))
    );
    this.renderer.setPixelRatio(dpr * this.pace.level.scale);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.invalidate();
  }

  private paintTheme() {
    const raw = getComputedStyle(document.documentElement)
      .getPropertyValue('--sd-pen')
      .trim();
    (this.boneMesh.material as THREE.MeshBasicMaterial).color.set(
      raw || '#e2412a'
    );
    this.invalidate();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.theme.disconnect();
    this.resize.disconnect();
    this.watch.disconnect();
    document.removeEventListener('visibilitychange', this.wake);
    const c = this.canvas;
    c.removeEventListener('pointerdown', this.down, true);
    c.removeEventListener('pointermove', this.move, true);
    c.removeEventListener('pointerup', this.up, true);
    c.removeEventListener('pointercancel', this.up, true);
    c.removeEventListener('pointerleave', this.leave);
    c.removeEventListener('webglcontextrestored', this.relight);
    this.controls.dispose();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.geometry.dispose();
      for (const x of Array.isArray(m.material) ? m.material : [m.material]) {
        (x as THREE.MeshStandardMaterial).map?.dispose();
        x.dispose();
      }
    });
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }
}

// ── The things it holds ─────────────────────────────────────────────────────

// The bow's own numbers, from the game (player/bow.gd).
const TIP_TOP = new THREE.Vector3(0, 0.683, 0.24);
const TIP_LOW = new THREE.Vector3(0, -0.559, 0.24);
const NOCK_Y = 0.052;
const DRAW = 0.5;
/** Where the arrow rests against the bow. */
const REST = new THREE.Vector3(-0.043, 0.052, 0);

/** The sword lies along -Z in its file. Stood up: blade high and leaning a
    little away, the wrist's side toward the reader. */
const SWORD_UP = (() => {
  const z = new THREE.Vector3(-0.1, -0.95, 0.22).normalize();
  const x = new THREE.Vector3(0, -0.2, 1);
  x.addScaledVector(z, -x.dot(z)).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(
    new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z)
  );
})();
/** The ledge hold's frame has its Z down the wall. */
const LEDGE_UP = new THREE.Quaternion().setFromRotationMatrix(
  new THREE.Matrix4().makeBasis(X, Z, Y.clone().negate())
);

function arrow() {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0036, 0.0036, 0.82, 8),
    new THREE.MeshStandardMaterial({ color: 0x2a1c14, roughness: 0.7 })
  );
  shaft.rotation.x = -Math.PI / 2;
  shaft.position.z = -0.41;
  const head = new THREE.Mesh(
    new THREE.ConeGeometry(0.0095, 0.05, 4),
    new THREE.MeshStandardMaterial({
      color: 0xd9dde2,
      metalness: 0.9,
      roughness: 0.3,
    })
  );
  head.rotation.x = -Math.PI / 2;
  head.position.z = -0.845;
  g.add(shaft, head);
  const vane = new THREE.PlaneGeometry(0.02, 0.09);
  vane.translate(0.012, 0, 0);
  vane.rotateX(-Math.PI / 2);
  const red = new THREE.MeshStandardMaterial({
    color: 0xb3261a,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 3; i++) {
    const v = new THREE.Mesh(vane, red);
    v.position.z = -0.1;
    v.rotation.z = Math.PI / 2 + (i * Math.PI * 2) / 3;
    g.add(v);
  }
  for (const m of g.children) m.castShadow = true;
  return g;
}

/** The lip of a stone ledge, in the ledge hold's frame: the lip runs along Y
    through the origin, the wall faces +X and the top faces -Z. */
function ledge() {
  const w = 0.42;
  const deep = 0.2;
  const tall = 0.3;
  // Slate: thin beds of slightly different greys, speckled.
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  let s = 11;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#5d5c60';
  g.fillRect(0, 0, size, size);
  for (let y = 0; y < size; ) {
    const h = 3 + rnd() * 26;
    g.fillStyle = `rgba(${rnd() > 0.5 ? '190,186,178' : '24,24,32'},${0.03 + 0.08 * rnd()})`;
    g.beginPath();
    g.moveTo(0, y);
    for (let x = 0; x <= size; x += 32) g.lineTo(x, y + rnd() * 5);
    g.lineTo(size, y + h);
    g.lineTo(0, y + h);
    g.fill();
    y += h;
  }
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(${rnd() > 0.5 ? '235,230,218' : '12,12,18'},${0.05 + 0.14 * rnd()})`;
    g.fillRect(rnd() * size, rnd() * size, 1 + rnd() * 3, 1 + rnd() * 1.5);
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  // The beds lie level: the wall's face has its texture on its side.
  const level = map.clone();
  level.rotation = Math.PI / 2;
  const rock = (t: THREE.Texture) =>
    new THREE.MeshStandardMaterial({
      map: t,
      bumpMap: t,
      bumpScale: 1.2,
      roughness: 0.96,
    });
  const wall = rock(level);
  const rest = rock(map);
  const stone = new THREE.Mesh(
    new RoundedBoxGeometry(deep, w, tall, 3, 0.004),
    [wall, wall, rest, rest, rest, rest]
  );
  stone.position.set(-deep / 2, 0, tall / 2);
  stone.castShadow = stone.receiveShadow = true;
  const box = new THREE.Group();
  box.add(stone);
  return box;
}

/**
 * Where a closed thumb belongs depends on which fingers are curled: it lies
 * over the outside of them, never through them. That was worked out ahead of
 * time for every mix of fingers open, half and closed (81 answers); here the
 * nearest answers are blended for wherever the fingers are now.
 */
function closedThumb(curls: number[]): THREE.Quaternion[] {
  const { grid, turns } = DATA.closed;
  const n = grid.length;
  const at = curls.map((v) => {
    let i = 0;
    while (i < n - 2 && v > grid[i + 1]) i++;
    const f = (v - grid[i]) / (grid[i + 1] - grid[i]);
    return [i, THREE.MathUtils.clamp(f, 0, 1)];
  });
  const sum = THUMB.map(() => [0, 0, 0, 0]);
  for (let m = 0; m < 16; m++) {
    let w = 1;
    let idx = 0;
    for (let a = 0; a < 4; a++) {
      const hi = (m >> a) & 1;
      w *= hi ? at[a][1] : 1 - at[a][1];
      idx = idx * n + at[a][0] + hi;
    }
    if (w <= 0) continue;
    sum.forEach((s, b) => {
      const e = turns[idx][b];
      const dot = s[0] * e[0] + s[1] * e[1] + s[2] * e[2] + s[3] * e[3];
      for (let i = 0; i < 4; i++) s[i] += (dot < 0 ? -w : w) * e[i];
    });
  }
  return sum.map((s) => new THREE.Quaternion().fromArray(s).normalize());
}
