/**
 * The 3D stage behind /models: one WebGL canvas that shows one model at a
 * time. Viewer.tsx loads this file on demand (it brings three.js with it,
 * so none of that is in the page's first download) and drives it through
 * the methods below. Nothing here knows about React.
 *
 * It follows the site's rules for a canvas island (DESIGN.md): it starts
 * after first paint, caps its resolution, draws only when something has
 * changed, and stops altogether while it is off screen or the tab is hidden.
 *
 * Every model is fitted into the same space when it loads: turned to face
 * the camera, scaled so its longest side is two units, and stood on the
 * floor at the origin. The camera numbers below are in that space, so one
 * set of limits works for a three-metre bell and a hand-sized club.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { gleam, Pace, softRoom } from './pace';

/** How the model is drawn. */
export type Look =
  /** As it is in the game. */
  | 'paint'
  /** Bare clay with every triangle's edges inked on it. (The clay is an
      object, like Kiru: the same in both themes, so the ink is too.) */
  | 'shape'
  /** See-through, so the skeleton inside can be seen. */
  | 'ghost';

export type FocusName = 'whole' | 'top' | 'middle' | 'bottom' | 'hands';

export type StageInfo = {
  /** Seconds each animation runs, by name. */
  clips: Record<string, number>;
  /** The model's height in stage units (its longest side is 2). */
  height: number;
  hasBones: boolean;
};

export type StageView = {
  /** The camera's height above the floor. */
  height: number;
  /** The height of the point it looks at. */
  focusY: number;
  /** How far the camera is from that point. */
  distance: number;
  /** How far round the model it has walked, in degrees (0 is the front). */
  turn: number;
};

export type StageHooks = {
  /** Called whenever the camera has moved. */
  onView?: (view: StageView) => void;
  /** Called every frame an animation advances. */
  onTime?: (seconds: number, duration: number) => void;
  /** The reader took hold of the model (so the turntable should stop). */
  onGrab?: () => void;
  /** The reader pointed at a spot (double click or double tap). */
  onPick?: () => void;
};

export type LoadOptions = {
  url: string;
  /** The file's size, for the progress bar when the server sends no length. */
  bytes: number;
  float?: boolean;
  /** How bright a room its polished metal reflects; 0.45 is the stage's. */
  gleam?: number;
  /** A bow's string of light: its two ends, in the model's own units. */
  string?: { top: Triple; bottom: Triple };
  onProgress?: (fraction: number) => void;
};

type Triple = readonly [number, number, number];

export type ShardOptions = { url: string; inner: string };

export const LIMITS = {
  height: [0.04, 4.6],
  distance: [0.55, 11],
} as const;

const FRONT = -Math.PI / 2; // the files face +X; the camera sits on +Z
const SIZE = 2;
const FOV = 30;
const HIPS = /Hips\.position$/;

type Piece = {
  node: THREE.Object3D;
  home: THREE.Vector3;
  turn: THREE.Quaternion;
  dir: THREE.Vector3;
  axis: THREE.Vector3;
  spin: number;
};

export class Stage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 60);
  private controls: OrbitControls;
  private loader = new GLTFLoader();
  private clock = 0;
  private raf = 0;
  private visible = true;
  private shown = true;
  private disposed = false;
  private ticket = 0;

  /** Everything that belongs to the model on the stage. */
  private holder = new THREE.Group();
  private root: THREE.Object3D | null = null;
  private meshes: THREE.Mesh[] = [];
  private overlays: THREE.Mesh[] = [];
  private paints = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  private firstMap: THREE.Texture | null = null;
  private skinMap: THREE.Texture | null = null;
  /** The body's own materials as they load, for turning the surface off. */
  private surfaces = new Map<THREE.MeshPhysicalMaterial, Surface>();
  private string: THREE.Mesh | null = null;

  private key: THREE.DirectionalLight;
  private pace: Pace;
  /** The hips and how high they stand, to notice a jump. */
  private hips: { bone: THREE.Object3D; y: number } | null = null;
  private box = new THREE.Box3();
  private points: Partial<Record<FocusName, THREE.Vector3>> = {};
  private handBone: THREE.Object3D | null = null;
  private headBone: THREE.Object3D | null = null;

  /** Shared stand-in materials. */
  private clay = new THREE.MeshStandardMaterial({
    color: 0xcfc6b6,
    roughness: 0.92,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  private wire = new THREE.MeshBasicMaterial({
    color: 0x15172b,
    wireframe: true,
    transparent: true,
    opacity: 0.5,
  });
  private depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false });
  private ghosts: THREE.Material[] = [];

  /** The skeleton, drawn over the model. */
  private bones: THREE.Bone[] = [];
  private boneLines: THREE.LineSegments | null = null;
  private boneDots: THREE.Points | null = null;
  private bonesOn = false;

  /** Animation. */
  private mixer: THREE.AnimationMixer | null = null;
  private actions = new Map<string, THREE.AnimationAction>();
  private action: THREE.AnimationAction | null = null;
  private playing = false;

  /** The camera's target: a fixed point, or a bone it follows. */
  private follow: THREE.Object3D | null = null;
  private aim = new THREE.Vector3(0, 1, 0);
  private aimDistance: number | null = null;
  private settling = false;
  private fit = 6;

  /** Break-apart pieces. */
  private pieces: Piece[] = [];
  private shardRoot: THREE.Object3D | null = null;
  private shardWork: Promise<void> | null = null;
  private broken = 0;

  private look: Look = 'paint';
  private ring: THREE.Mesh;
  private pad: THREE.Mesh;
  private theme: MutationObserver;
  private resize: ResizeObserver;
  private watch: IntersectionObserver;
  private reduced: boolean;
  private v1 = new THREE.Vector3();
  private v2 = new THREE.Vector3();

  constructor(
    private canvas: HTMLCanvasElement,
    private hooks: StageHooks = {}
  ) {
    this.reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.pace = new Pace(this.renderer);
    this.scene.environment = softRoom(this.renderer);
    this.scene.environmentIntensity = 0.45;
    // A phone can take the graphics back while the page is in the background.
    // three.js puts the models back by itself, but not the room they reflect.
    canvas.addEventListener('webglcontextrestored', this.relight);

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8d8676, 1.15));
    const key = (this.key = new THREE.DirectionalLight(0xfff1dc, 2.6));
    key.position.set(2.6, 5.2, 3.6);
    key.castShadow = this.pace.level.shadows;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 14;
    const s = 2.6;
    Object.assign(key.shadow.camera, {
      left: -s,
      right: s,
      top: s,
      bottom: -s,
    });
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
    key.shadow.radius = 5;
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0xbfd0ff, 1.5);
    rim.position.set(-3.4, 3, -3.6);
    this.scene.add(rim);

    // The floor: a shadow catcher, a faint pad and the turntable's edge.
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(4.5, 48),
      new THREE.ShadowMaterial({ opacity: 0.24 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
    this.pad = new THREE.Mesh(
      new THREE.CircleGeometry(1.5, 72),
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.05,
        depthWrite: false,
      })
    );
    this.pad.rotation.x = -Math.PI / 2;
    this.pad.position.y = 0.001;
    this.scene.add(this.pad);
    this.ring = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 1.515, 96),
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.y = 0.002;
    this.scene.add(this.ring);

    this.scene.add(this.holder);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.09;
    this.controls.rotateSpeed = 0.85;
    this.controls.zoomSpeed = 0.9;
    this.controls.minDistance = LIMITS.distance[0];
    this.controls.maxDistance = LIMITS.distance[1];
    this.controls.minPolarAngle = 0.08;
    this.controls.maxPolarAngle = Math.PI * 0.515;
    this.controls.autoRotateSpeed = -1.4;
    this.controls.addEventListener('change', this.invalidate);
    this.controls.addEventListener('start', this.grab);
    canvas.addEventListener('dblclick', this.pick);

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

    this.camera.position.set(1.6, 1.5, 6);
    this.controls.target.copy(this.aim);
  }

  // ── Loading ─────────────────────────────────────────────────────────────

  async load(opts: LoadOptions): Promise<StageInfo> {
    const ticket = ++this.ticket;
    const gltf = await this.loader.loadAsync(opts.url, (e) => {
      const total = e.lengthComputable && e.total ? e.total : opts.bytes;
      opts.onProgress?.(Math.min(1, e.loaded / Math.max(1, total)));
    });
    if (ticket !== this.ticket || this.disposed) {
      disposeTree(gltf.scene);
      throw new Stale();
    }
    this.clear();

    const root = gltf.scene;
    this.root = root;
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      m.frustumCulled = false; // a skinned mesh moves outside its first box
      this.meshes.push(m);
      this.paints.set(m, m.material);
      for (const mat of asList(m.material)) {
        const std = mat as THREE.MeshStandardMaterial;
        const sharp = this.renderer.capabilities.getMaxAnisotropy();
        for (const map of texturesOf(std)) map.anisotropy = sharp;
        if (std.map && !isWorn(std)) this.firstMap ??= std.map;
        // Polished metal has no colour of its own, only what it reflects, and
        // the room is kept dim. Give it a brighter one, as the game does.
        if (opts.gleam && std.metalnessMap)
          gleam(std, this.scene.environment, opts.gleam);
      }
    });

    // Fit it: face the camera, longest side two units, standing at the origin.
    const turn = new THREE.Group();
    turn.rotation.y = FRONT;
    turn.add(root);
    this.holder.add(turn);
    this.holder.scale.setScalar(1);
    this.holder.position.set(0, 0, 0);
    this.holder.updateMatrixWorld(true);
    const raw = new THREE.Box3().setFromObject(turn, true);
    const size = raw.getSize(this.v1);
    const k = SIZE / Math.max(size.x, size.y, size.z, 1e-6);
    const mid = raw.getCenter(this.v2);
    const tall = size.y * k;
    const lift = opts.float ? Math.max(0.16, 1.05 - tall / 2) : 0;
    this.holder.scale.setScalar(k);
    this.holder.position.set(-mid.x * k, -raw.min.y * k + lift, -mid.z * k);
    this.holder.updateMatrixWorld(true);
    this.box.setFromObject(turn, true);

    // Bones, and the places a reader can ask to look at.
    const skinned = this.meshes.find(
      (m) => (m as THREE.SkinnedMesh).isSkinnedMesh
    ) as THREE.SkinnedMesh | undefined;
    this.bones = skinned ? skinned.skeleton.bones : [];
    const bone = (name: string) =>
      this.bones.find((b) => b.name.endsWith(name)) ?? null;
    this.headBone = bone('Head');
    this.handBone = bone('RightHand');
    const hips = bone('Hips');
    this.hips = hips && {
      bone: hips,
      y: hips.getWorldPosition(new THREE.Vector3()).y,
    };
    const c = this.box.getCenter(new THREE.Vector3());
    const h = this.box.max.y - this.box.min.y;
    this.points = {
      whole: c.clone(),
      top: new THREE.Vector3(c.x, this.box.max.y - h * 0.12, c.z),
      middle: c.clone(),
      bottom: new THREE.Vector3(c.x, this.box.min.y + h * 0.1, c.z),
    };

    // Animations. A move that travels is held in place: on a turntable a walk
    // should stay on the turntable.
    const clips: Record<string, number> = {};
    if (gltf.animations.length) {
      this.mixer = new THREE.AnimationMixer(root);
      for (const clip of gltf.animations) {
        holdInPlace(clip);
        clips[clip.name] = clip.duration;
        this.actions.set(clip.name, this.mixer.clipAction(clip));
      }
    }

    this.buildOverlays();
    this.buildBones();
    if (opts.string) {
      this.string = lightString(opts.string.top, opts.string.bottom);
      root.add(this.string);
    }
    this.applyLook();

    // Frame it.
    const sphere = this.box.getBoundingSphere(new THREE.Sphere());
    const half = THREE.MathUtils.degToRad(FOV / 2);
    const aspect = this.camera.aspect || 1;
    const narrow = Math.min(half, Math.atan(Math.tan(half) * aspect));
    this.fit = THREE.MathUtils.clamp(
      (sphere.radius / Math.sin(narrow)) * 1.0,
      LIMITS.distance[0] * 2,
      LIMITS.distance[1]
    );
    this.follow = null;
    this.aim.copy(c);
    this.aimDistance = null;
    this.controls.target.copy(c);
    const yaw = 0.42;
    const pitch = 0.16;
    this.camera.position.set(
      c.x + Math.sin(yaw) * Math.cos(pitch) * this.fit,
      c.y + Math.sin(pitch) * this.fit,
      c.z + Math.cos(yaw) * Math.cos(pitch) * this.fit
    );
    this.controls.update();
    this.invalidate();

    return { clips, height: tall, hasBones: this.bones.length > 0 };
  }

  private clear() {
    this.mixer?.stopAllAction();
    this.mixer = null;
    this.actions.clear();
    this.action = null;
    this.playing = false;
    for (const o of this.overlays) o.removeFromParent();
    this.overlays = [];
    for (const g of this.ghosts) g.dispose();
    this.ghosts = [];
    if (this.boneLines) {
      this.scene.remove(this.boneLines);
      this.boneLines.geometry.dispose();
      (this.boneLines.material as THREE.Material).dispose();
      this.boneLines = null;
    }
    if (this.boneDots) {
      this.scene.remove(this.boneDots);
      this.boneDots.geometry.dispose();
      const m = this.boneDots.material as THREE.PointsMaterial;
      m.map?.dispose();
      m.dispose();
      this.boneDots = null;
    }
    // Put each mesh's own paint back before disposing, so it is the paint
    // that is freed and the shared clay and wire are left alone.
    for (const [m, mat] of this.paints) m.material = mat;
    if (this.firstMap && this.skinMap) {
      for (const mat of this.paintMaterials()) mat.map = this.firstMap;
    }
    this.skinMap?.dispose();
    this.skinMap = null;
    this.firstMap = null;
    for (const [mat, s] of this.surfaces) Object.assign(mat, s);
    this.surfaces.clear();
    this.string = null;
    if (this.shardRoot) disposeTree(this.shardRoot);
    this.shardRoot = null;
    this.shardWork = null;
    this.pieces = [];
    this.broken = 0;
    if (this.root) disposeTree(this.root);
    this.root = null;
    this.holder.clear();
    this.meshes = [];
    this.paints.clear();
    this.bones = [];
    this.points = {};
    this.headBone = this.handBone = null;
    this.hips = null;
    this.pace.rest();
  }

  // ── How it is drawn ─────────────────────────────────────────────────────

  /** A second copy of each mesh, for anything drawn over the first. */
  private buildOverlays() {
    for (const m of this.meshes) {
      const sk = m as THREE.SkinnedMesh;
      let o: THREE.Mesh;
      if (sk.isSkinnedMesh) {
        const copy = new THREE.SkinnedMesh(m.geometry, this.wire);
        copy.bind(sk.skeleton, sk.bindMatrix);
        o = copy;
      } else {
        o = new THREE.Mesh(m.geometry, this.wire);
      }
      o.position.copy(m.position);
      o.quaternion.copy(m.quaternion);
      o.scale.copy(m.scale);
      o.frustumCulled = false;
      o.visible = false;
      o.renderOrder = 2;
      m.parent?.add(o);
      this.overlays.push(o);
      // The see-through paint: only the nearest surface shows, because the
      // first copy has already written the depth.
      const first = asList(
        this.paints.get(m)!
      )[0] as THREE.MeshStandardMaterial;
      const ghost = first.clone();
      ghost.transparent = true;
      ghost.opacity = 0.5;
      ghost.depthWrite = false;
      ghost.depthFunc = THREE.LessEqualDepth;
      this.ghosts.push(ghost);
    }
  }

  private buildBones() {
    if (!this.bones.length) return;
    const pen = cssColor('--sd-pen', '#e2412a');
    const links = this.bones.filter((b) => (b.parent as THREE.Bone)?.isBone);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(links.length * 6), 3)
    );
    this.boneLines = new THREE.LineSegments(
      lineGeo,
      new THREE.LineBasicMaterial({
        color: pen,
        depthTest: false,
        transparent: true,
      })
    );
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(this.bones.length * 3), 3)
    );
    this.boneDots = new THREE.Points(
      dotGeo,
      new THREE.PointsMaterial({
        color: pen,
        size: 7 * this.renderer.getPixelRatio(),
        sizeAttenuation: false,
        depthTest: false,
        transparent: true,
        map: dotTexture(),
        alphaTest: 0.3,
      })
    );
    for (const o of [this.boneLines, this.boneDots]) {
      o.frustumCulled = false;
      o.renderOrder = 5;
      o.visible = false;
      this.scene.add(o);
    }
  }

  private drawBones() {
    if (!this.boneLines || !this.boneDots) return;
    const line = this.boneLines.geometry.attributes
      .position as THREE.BufferAttribute;
    const dots = this.boneDots.geometry.attributes
      .position as THREE.BufferAttribute;
    let i = 0;
    this.bones.forEach((b, n) => {
      const e = b.matrixWorld.elements;
      dots.setXYZ(n, e[12], e[13], e[14]);
      const p = b.parent as THREE.Bone;
      if (p?.isBone) {
        const pe = p.matrixWorld.elements;
        line.setXYZ(i++, pe[12], pe[13], pe[14]);
        line.setXYZ(i++, e[12], e[13], e[14]);
      }
    });
    line.needsUpdate = true;
    dots.needsUpdate = true;
  }

  private paintMaterials(): THREE.MeshStandardMaterial[] {
    const out: THREE.MeshStandardMaterial[] = [];
    for (const mat of this.paints.values())
      for (const one of asList(mat))
        if (!isWorn(one)) out.push(one as THREE.MeshStandardMaterial);
    return out;
  }

  private applyLook() {
    const whole = this.broken === 0;
    this.meshes.forEach((m, i) => {
      const o = this.overlays[i];
      m.visible = whole;
      if (this.look === 'shape') {
        m.material = this.clay;
        o.material = this.wire;
      } else if (this.look === 'ghost') {
        m.material = this.depthOnly;
        o.material = this.ghosts[i];
      } else {
        m.material = this.paints.get(m)!;
      }
      o.visible = whole && this.look !== 'paint';
    });
    if (this.string) this.string.visible = this.look === 'paint';
    const bones = this.bonesOn && whole;
    if (this.boneLines) this.boneLines.visible = bones;
    if (this.boneDots) this.boneDots.visible = bones;
    this.invalidate();
  }

  setLook(look: Look, bones = false) {
    this.look = look;
    this.bonesOn = bones;
    this.applyLook();
  }

  /** Swap the paint for another picture of the same layout, or put the
      first one back (null). */
  async setSkin(url: string | null) {
    const ticket = this.ticket;
    let map = this.firstMap;
    if (url) {
      map = await new THREE.TextureLoader().loadAsync(url);
      if (ticket !== this.ticket) return map.dispose();
      map.flipY = false;
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    }
    const old = this.skinMap;
    this.skinMap = url ? map : null;
    const ghosts = this.ghosts.filter((g) => !isWorn(g));
    for (const mat of [...this.paintMaterials(), ...ghosts]) {
      (mat as THREE.MeshStandardMaterial).map = map;
      mat.needsUpdate = true;
    }
    old?.dispose();
    this.invalidate();
  }

  /** With its bumps and shine, or with the colour alone, the way it came
      from the 3D tool. */
  setSurface(on: boolean) {
    for (const one of this.paintMaterials()) {
      const mat = one as THREE.MeshPhysicalMaterial;
      if (!this.surfaces.has(mat)) {
        if (on) continue;
        this.surfaces.set(mat, {
          normalMap: mat.normalMap,
          roughnessMap: mat.roughnessMap,
          metalnessMap: mat.metalnessMap,
          aoMap: mat.aoMap,
          emissiveMap: mat.emissiveMap,
          emissiveIntensity: mat.emissiveIntensity,
          roughness: mat.roughness,
          metalness: mat.metalness,
          ...(mat.isMeshPhysicalMaterial ? { clearcoat: mat.clearcoat } : {}),
        });
      }
      const own = this.surfaces.get(mat)!;
      Object.assign(mat, on ? own : { ...own, ...COLOUR_ONLY });
      if (!on && mat.isMeshPhysicalMaterial) mat.clearcoat = 0;
      mat.needsUpdate = true;
    }
    this.invalidate();
  }

  /** The flat picture the model is painted with, to show beside it. */
  paintImage(): CanvasImageSource | null {
    const map = this.skinMap ?? this.firstMap;
    return (map?.image as CanvasImageSource) ?? null;
  }

  // ── Break apart ─────────────────────────────────────────────────────────

  /** 0 is whole; anything above shows the pre-cut pieces, pushed that far
      apart. The pieces are fetched the first time they are asked for. */
  async setBreak(amount: number, opts: ShardOptions) {
    // Step back as it comes apart, so the pieces stay in the frame.
    if (amount > 0 !== this.broken > 0) {
      this.follow = null;
      this.aim.copy(this.points.whole ?? this.aim);
      this.aimDistance =
        amount > 0 ? Math.min(this.fit * 1.5, LIMITS.distance[1]) : this.fit;
      this.settle();
    }
    this.broken = amount;
    if (!this.shardRoot && amount > 0) {
      this.shardWork ??= this.loadShards(opts);
      await this.shardWork;
    }
    if (!this.shardRoot) return;
    this.shardRoot.visible = this.broken > 0;
    const a = this.broken;
    for (const p of this.pieces) {
      p.node.position.copy(p.home).addScaledVector(p.dir, a);
      p.node.quaternion.setFromAxisAngle(p.axis, p.spin * a).multiply(p.turn);
    }
    this.applyLook();
  }

  private async loadShards(opts: ShardOptions) {
    const ticket = this.ticket;
    const gltf = await this.loader.loadAsync(opts.url);
    if (ticket !== this.ticket || !this.root) return disposeTree(gltf.scene);
    const outer = this.paintMaterials()[0];
    const inner = new THREE.MeshStandardMaterial({
      color: opts.inner,
      roughness: 0.9,
      side: THREE.DoubleSide,
    });
    const shell = outer.clone();
    shell.side = THREE.DoubleSide;
    const local = new THREE.Box3().setFromObject(gltf.scene);
    const mid = local.getCenter(new THREE.Vector3());
    const reach = local.getSize(new THREE.Vector3()).length() * 0.5;
    let seed = 7;
    const rnd = () =>
      ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
    gltf.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      m.material = asList(m.material).map((mat) =>
        mat.name === 'inner' ? inner : shell
      );
      if ((m.material as THREE.Material[]).length === 1)
        m.material = (m.material as THREE.Material[])[0];
    });
    for (const node of gltf.scene.children) {
      const dir = node.position.clone().sub(mid);
      dir.y += 0.12 * reach;
      dir.normalize().multiplyScalar(reach * (0.75 + 0.25 * Math.abs(rnd())));
      this.pieces.push({
        node,
        home: node.position.clone(),
        turn: node.quaternion.clone(),
        dir,
        axis: new THREE.Vector3(rnd(), rnd(), rnd()).normalize(),
        spin: rnd() * 1.1,
      });
    }
    this.shardRoot = gltf.scene;
    this.root.parent?.add(gltf.scene);
  }

  // ── Animation ───────────────────────────────────────────────────────────

  setClip(name: string, play: boolean) {
    if (!this.mixer) return;
    const next = this.actions.get(name);
    if (!next) return;
    if (next !== this.action) {
      next.reset().setLoop(THREE.LoopRepeat, Infinity).play();
      if (this.action && play && !this.reduced)
        this.action.crossFadeTo(next, 0.25, false);
      else this.action?.stop();
      this.action = next;
    }
    this.playing = play;
    this.mixer.update(0);
    this.report();
    this.invalidate();
  }

  setPlaying(on: boolean) {
    this.playing = on && !!this.action;
    this.invalidate();
  }

  setSpeed(rate: number) {
    if (this.mixer) this.mixer.timeScale = rate;
  }

  seek(seconds: number) {
    if (!this.mixer || !this.action) return;
    this.action.time = seconds;
    this.mixer.update(0);
    this.report();
    this.invalidate();
  }

  private report() {
    if (this.action)
      this.hooks.onTime?.(this.action.time, this.action.getClip().duration);
  }

  // ── Camera ──────────────────────────────────────────────────────────────

  /** Look at a named part. A character's head and hands are followed as
      they move; everything else is a fixed point. */
  focus(name: FocusName) {
    const closeUp = name !== 'whole';
    if (name === 'top' && this.headBone) this.follow = this.headBone;
    else if (name === 'hands' && this.handBone) this.follow = this.handBone;
    else {
      this.follow = null;
      this.aim.copy(this.points[name] ?? this.points.whole ?? this.aim);
    }
    this.aimDistance = closeUp ? Math.max(this.fit * 0.5, 1.6) : this.fit;
    this.settle();
  }

  /** Slide the point it looks at up or down the model. */
  setFocusY(y: number) {
    this.follow = null;
    const c = this.points.whole;
    this.aim.set(c?.x ?? 0, y, c?.z ?? 0);
    this.aimDistance = null;
    this.settle();
  }

  /** Raise or lower the camera where it stands. */
  setHeight(y: number) {
    this.camera.position.y = y;
    this.controls.update();
    this.invalidate();
  }

  setDistance(d: number) {
    this.aimDistance = null;
    const off = this.v1.copy(this.camera.position).sub(this.controls.target);
    off.setLength(d);
    this.camera.position.copy(this.controls.target).add(off);
    this.controls.update();
    this.invalidate();
  }

  /** Walk the camera round the model to an angle, in degrees. */
  setTurn(degrees: number) {
    const t = this.controls.target;
    const off = this.v1.copy(this.camera.position).sub(t);
    const flat = Math.hypot(off.x, off.z);
    const a = THREE.MathUtils.degToRad(degrees);
    this.camera.position.set(
      t.x + Math.sin(a) * flat,
      this.camera.position.y,
      t.z + Math.cos(a) * flat
    );
    this.controls.update();
    this.invalidate();
  }

  setSpin(on: boolean) {
    this.controls.autoRotate = on;
    this.invalidate();
  }

  reset() {
    this.follow = null;
    this.aim.copy(this.points.whole ?? this.aim);
    this.aimDistance = this.fit;
    this.settle();
  }

  /** The highest point a reader can look at, for the slider's range. */
  get top() {
    return Math.max(0.5, this.box.max.y);
  }

  private settle() {
    this.settling = true;
    this.invalidate();
  }

  private grab = () => {
    // Taking hold of the model ends any glide the stage was making.
    this.aimDistance = null;
    this.hooks.onGrab?.();
  };

  private pick = (e: MouseEvent) => {
    if (!this.meshes.length) return;
    const r = this.canvas.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera(
      new THREE.Vector2(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -((e.clientY - r.top) / r.height) * 2 + 1
      ),
      this.camera
    );
    for (const m of this.meshes) {
      const sk = m as THREE.SkinnedMesh;
      if (sk.isSkinnedMesh) {
        sk.computeBoundingBox();
        sk.computeBoundingSphere();
      }
    }
    const targets =
      this.broken > 0 && this.shardRoot ? [this.shardRoot] : this.meshes;
    const hit = ray.intersectObjects(targets, true)[0];
    if (!hit) return;
    this.follow = null;
    this.aim.copy(hit.point);
    this.aimDistance = Math.min(
      this.camera.position.distanceTo(this.controls.target),
      Math.max(this.fit * 0.5, 1.6)
    );
    this.hooks.onPick?.();
    this.settle();
  };

  // ── The frame ───────────────────────────────────────────────────────────

  private invalidate = () => {
    if (this.raf || !this.visible || this.disposed) return;
    this.raf = requestAnimationFrame(this.frame);
  };

  private wake = () => {
    this.visible = this.shown && document.visibilityState === 'visible';
    if (this.visible) {
      this.clock = 0;
      this.invalidate();
    }
  };

  private frame = (now: number) => {
    this.raf = 0;
    const dt = this.clock ? Math.min((now - this.clock) / 1000, 0.1) : 0;
    if (this.clock && this.pace.tick(now - this.clock)) this.ease();
    this.clock = now;
    let busy = false;

    if (this.mixer && this.playing) {
      this.mixer.update(dt);
      this.report();
      busy = true;
    }

    // Glide the target (and, if asked, the distance) to where it should be.
    if (this.follow) {
      this.follow.getWorldPosition(this.aim);
      if (this.playing) busy = true;
    }
    if (this.settling || this.follow) {
      const ease = this.reduced ? 1 : 1 - Math.exp(-dt * 7);
      const t = this.controls.target;
      const gap = t.distanceTo(this.aim);
      t.lerp(this.aim, dt ? ease : 0);
      let far = 0;
      if (this.aimDistance !== null) {
        const off = this.v1.copy(this.camera.position).sub(t);
        const len = off.length();
        far = Math.abs(len - this.aimDistance);
        off.setLength(len + (this.aimDistance - len) * (dt ? ease : 0));
        this.camera.position.copy(t).add(off);
      }
      if (gap < 0.002 && far < 0.004) {
        this.settling = false;
        this.aimDistance = null;
      } else busy = true;
    }

    if (this.controls.autoRotate) busy = true;
    this.controls.update(dt || 1 / 60);
    if (this.camera.position.y < LIMITS.height[0])
      this.camera.position.y = LIMITS.height[0];
    if (this.bonesOn) {
      this.scene.updateMatrixWorld();
      this.drawBones();
    }
    // Rise with a jump, so it doesn't leave the top of the picture. Only for
    // the drawing: where the reader put the camera is left alone.
    const rise = this.rise();
    this.camera.position.y += rise;
    this.renderer.render(this.scene, this.camera);
    this.camera.position.y -= rise;
    this.hooks.onView?.({
      height: this.camera.position.y,
      focusY: this.controls.target.y,
      distance: this.camera.position.distanceTo(this.controls.target),
      turn: THREE.MathUtils.radToDeg(this.controls.getAzimuthalAngle()),
    });
    if (busy) this.invalidate();
    else this.clock = 0;
  };

  private rise() {
    if (!this.hips || !this.action) return 0;
    const y = this.hips.bone.getWorldPosition(this.v1).y;
    return Math.max(0, y - this.hips.y - 0.3);
  }

  /** This device is struggling: draw fewer pixels, then drop the shadows. */
  private ease() {
    this.key.castShadow = this.pace.level.shadows;
    this.measure();
  }

  private relight = () => {
    this.scene.environment?.dispose();
    const room = (this.scene.environment = softRoom(this.renderer));
    for (const mat of [...this.paintMaterials(), ...this.ghosts]) {
      const std = mat as THREE.MeshStandardMaterial;
      if (std.envMap) std.envMap = room;
    }
    this.invalidate();
  };

  private measure() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    // Sharp, but never more than about 2.4 million pixels a frame.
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
    const accent = cssColor('--sd-accent', '#2b3a96');
    (this.ring.material as THREE.MeshBasicMaterial).color.copy(accent);
    (this.pad.material as THREE.MeshBasicMaterial).color.copy(accent);
    const pen = cssColor('--sd-pen', '#e2412a');
    (
      this.boneLines?.material as THREE.LineBasicMaterial | undefined
    )?.color.copy(pen);
    (this.boneDots?.material as THREE.PointsMaterial | undefined)?.color.copy(
      pen
    );
    this.invalidate();
  }

  dispose() {
    this.disposed = true;
    this.ticket++;
    cancelAnimationFrame(this.raf);
    this.theme.disconnect();
    this.resize.disconnect();
    this.watch.disconnect();
    document.removeEventListener('visibilitychange', this.wake);
    this.canvas.removeEventListener('dblclick', this.pick);
    this.canvas.removeEventListener('webglcontextrestored', this.relight);
    this.controls.dispose();
    this.clear();
    this.clay.dispose();
    this.wire.dispose();
    this.depthOnly.dispose();
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }
}

/** A load that was overtaken by a newer one. Not an error worth showing. */
export class Stale extends Error {
  stale = true;
}

const asList = <T>(x: T | T[]): T[] => (Array.isArray(x) ? x : [x]);

/** Something the model wears (shackles, rope): not part of its paint. */
const isWorn = (mat: THREE.Material) => mat.name.startsWith('wear');

type Surface = Pick<
  THREE.MeshStandardMaterial,
  | 'normalMap'
  | 'roughnessMap'
  | 'metalnessMap'
  | 'aoMap'
  | 'emissiveMap'
  | 'emissiveIntensity'
  | 'roughness'
  | 'metalness'
> & { clearcoat?: number };

const COLOUR_ONLY: Surface = {
  normalMap: null,
  roughnessMap: null,
  metalnessMap: null,
  aoMap: null,
  emissiveMap: null,
  emissiveIntensity: 0,
  roughness: 0.8,
  metalness: 0,
};

const texturesOf = (mat: THREE.MeshStandardMaterial) =>
  [
    mat.map,
    mat.normalMap,
    mat.roughnessMap,
    mat.metalnessMap,
    mat.aoMap,
    mat.emissiveMap,
  ].filter((t) => t !== null);

/**
 * The bow's string. In the game it is light and not a rod: a strip that
 * turns its face to the eye, with a hot thread in a soft glow. (Blended
 * plainly here, not added on, so it shows on the light theme's paper too.)
 */
function lightString(top: Triple, bottom: Triple) {
  const half = 0.014;
  const geo = new THREE.PlaneGeometry(half * 2, 1, 1, 12);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      a: { value: new THREE.Vector3(...bottom) },
      b: { value: new THREE.Vector3(...top) },
    },
    vertexShader: /* glsl */ `
      uniform vec3 a;
      uniform vec3 b;
      varying float across;
      varying float along;
      void main() {
        along = position.y + 0.5;
        across = position.x;
        vec3 p = mix(a, b, along);
        vec3 eye = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
        vec3 side = normalize(cross(b - a, eye - p));
        gl_Position = projectionMatrix * modelViewMatrix
          * vec4(p + side * across, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying float across;
      varying float along;
      void main() {
        float y = abs(across);
        float core = exp(-pow(y / 0.0017, 2.0));
        float glow = exp(-y / 0.0036) * (1.0 - smoothstep(0.009, 0.014, y));
        float ends = smoothstep(0.0, 0.03, along) * smoothstep(1.0, 0.97, along);
        vec3 c = mix(vec3(1.0, 0.62, 0.16), vec3(1.0, 0.95, 0.8), core);
        gl_FragColor = vec4(c, max(core, glow * 0.7) * ends);
      }`,
  });
  const strip = new THREE.Mesh(geo, mat);
  strip.frustumCulled = false;
  strip.renderOrder = 3;
  return strip;
}

function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.geometry.dispose();
    for (const mat of asList(m.material)) {
      for (const map of texturesOf(mat as THREE.MeshStandardMaterial))
        map?.dispose();
      mat.dispose();
    }
  });
  root.removeFromParent();
}

/**
 * If a move carries the hips away from where it began (a walk, a leap),
 * pin them over the starting spot. Height is kept, so a jump still jumps.
 */
function holdInPlace(clip: THREE.AnimationClip) {
  const track = clip.tracks.find((t) => HIPS.test(t.name));
  if (!track) return;
  const v = track.values;
  const n = v.length / 3;
  if (n < 2) return;
  const dx = v[(n - 1) * 3] - v[0];
  const dz = v[(n - 1) * 3 + 2] - v[2];
  let reach = 0;
  for (let i = 0; i < n; i++)
    reach = Math.max(reach, Math.hypot(v[i * 3] - v[0], v[i * 3 + 2] - v[2]));
  if (Math.hypot(dx, dz) < 0.12 && reach < 0.45) return;
  for (let i = 0; i < n; i++) {
    v[i * 3] = v[0];
    v[i * 3 + 2] = v[2];
  }
}

function cssColor(name: string, fallback: string) {
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  try {
    return new THREE.Color(raw || fallback);
  } catch {
    return new THREE.Color(fallback);
  }
}

function dotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(16, 16, 13, 0, Math.PI * 2);
  g.fill();
  return new THREE.CanvasTexture(c);
}
