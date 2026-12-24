import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Two things both 3D stages need to run well on any device.
 */

/** What to give up, in order, when a device can't keep up. */
const LEVELS = [
  { scale: 1, shadows: true },
  { scale: 0.7, shadows: true },
  { scale: 0.5, shadows: false },
  { scale: 0.33, shadows: false },
] as const;

const FRAMES = 9;
/** Below about 25 frames a second. (A phone saving its battery holds 30.) */
const SLOW_MS = 40;

/** The longer look: this many milliseconds of drawing at a time. */
const SPELL_MS = 1500;

/**
 * Watches how long frames take and steps the quality down when they are slow.
 * It goes by the middle frame of nine, so one hitch changes nothing. Some slow
 * machines draw in bursts, quick frames and then a freeze, which the middle
 * frame misses, so two slow spells in a row count as well. It never steps back
 * up, so the picture can't flicker between two sizes.
 */
export class Pace {
  private times: number[] = [];
  private at = 0;
  private frames = 0;
  private spent = 0;
  private slowSpells = 0;

  /** With no graphics chip the page would freeze while we found out, so a
      browser that says it is drawing in software starts on the light setting. */
  constructor(renderer: THREE.WebGLRenderer) {
    const gl = renderer.getContext();
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = info
      ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
      : '';
    if (/swiftshader|llvmpipe|softpipe|basic render|software/i.test(name))
      this.at = LEVELS.length - 1;
  }

  get level() {
    return LEVELS[this.at];
  }

  /** One frame took this long. True when the quality has just changed. */
  tick(ms: number): boolean {
    if (this.at === LEVELS.length - 1) return false;
    if (!this.slowMiddle(ms) && !this.slowSpell(ms)) return false;
    this.at++;
    this.rest();
    return true;
  }

  /** Forget the frames so far: a model just loaded, and those were slow. */
  rest() {
    this.times = [];
    this.frames = this.spent = this.slowSpells = 0;
  }

  private slowMiddle(ms: number) {
    this.times.push(ms);
    if (this.times.length < FRAMES) return false;
    const middle = this.times.sort((a, b) => a - b)[FRAMES >> 1];
    this.times = [];
    return middle >= SLOW_MS;
  }

  private slowSpell(ms: number) {
    this.frames++;
    this.spent += ms;
    if (this.spent < SPELL_MS) return false;
    const slow = this.spent / this.frames >= SLOW_MS;
    this.frames = this.spent = 0;
    this.slowSpells = slow ? this.slowSpells + 1 : 0;
    return this.slowSpells >= 2;
  }
}

/** A soft room for things to reflect, made in code: nothing to download. */
export function softRoom(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  return room;
}

/** Let polished metal reflect a brighter room than the rest of the stage. */
export function gleam(
  mat: THREE.MeshStandardMaterial,
  room: THREE.Texture | null,
  strength: number
) {
  mat.envMap = room;
  mat.envMapIntensity = strength;
}
