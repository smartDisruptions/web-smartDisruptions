/**
 * The words and names the hand's page shares between its server page, its
 * controls and its 3D engine. Nothing here imports three.js, so the page can
 * read it without pulling the engine in.
 */

export type Digit = 'thumb' | 'index' | 'middle' | 'ring' | 'little';
export const DIGITS: Digit[] = ['thumb', 'index', 'middle', 'ring', 'little'];
export const DIGIT_NAMES: Record<Digit, string> = {
  thumb: 'Thumb',
  index: 'First finger',
  middle: 'Middle',
  ring: 'Ring',
  little: 'Little',
};

export type HandLook = 'game' | 'shape' | 'bones' | 'map';
export type HoldId = 'sword' | 'first' | 'bow' | 'draw' | 'ledge';

/** Measured from public/models/hunter-hand/hand.glb, not typed from memory. */
export const HAND = {
  file: '/models/hunter-hand/hand.glb',
  kb: 1007,
  triangles: 87224,
  rawTriangles: 28164,
  bones: 20,
};

export const SIGNS: { id: string; name: string; say: string }[] = [
  {
    id: 'relaxed',
    name: 'At rest',
    say: 'How the hand hangs when he is doing nothing.',
  },
  { id: 'open', name: 'Open hand', say: 'Flat, fingers spread.' },
  {
    id: 'halt',
    name: 'Halt',
    say: 'Palm out, fingers together. Stop where you are.',
  },
  { id: 'fist', name: 'Fist', say: 'Hold. Freeze.' },
  { id: 'point', name: 'Point', say: 'That way.' },
  { id: 'two', name: 'Two', say: 'Two of them. Or: I see you.' },
  { id: 'three', name: 'Three', say: 'Three of them.' },
  { id: 'four', name: 'Four', say: 'Four of them.' },
  { id: 'thumb', name: 'Thumb up', say: 'Good. Ready.' },
  { id: 'ok', name: 'All clear', say: 'Thumb and first finger meet.' },
  { id: 'horns', name: 'Horns', say: 'Oni. First and little fingers up.' },
  {
    id: 'seal',
    name: 'Sword seal',
    say: 'Two fingers raised together: the seal a hunter makes before he cuts.',
  },
  { id: 'claw', name: 'Claw', say: 'Fingers hooked, ready to grab.' },
  { id: 'beckon', name: 'Come here', say: 'Fingers curled back toward him.' },
  {
    id: 'grip',
    name: 'Sword grip',
    say: 'Closed round a hilt that is not there.',
  },
  { id: 'draw', name: 'Bowstring', say: 'Three fingers hooked on a string.' },
];

export const HOLDS: { id: HoldId; name: string; say: string }[] = [
  {
    id: 'sword',
    name: 'Sword',
    say: 'Every finger is closed until it touches the hilt. Pull one off and it goes back.',
  },
  {
    id: 'bow',
    name: 'Bow',
    say: 'His left hand, up the lean of the grip, thumb along the side.',
  },
  {
    id: 'draw',
    name: 'Full draw',
    say: 'Both hands. Three fingers on the string, the arrow between the first two.',
  },
  {
    id: 'ledge',
    name: 'Ledge',
    say: 'Palm on the wall, fingertips over the lip. This is how he climbs.',
  },
];
export const FIRST_TRY =
  'Seen from underneath. The first try was closed round a plain rod, and it leaves a gap beside the real hilt. Switch to “In the game” and watch the gap close.';

export const LOOKS: { id: HandLook; name: string; say: string }[] = [
  {
    id: 'game',
    name: 'In the game',
    say: 'The finished hand: skin, wrapped leather, lacquer plates and prayer beads.',
  },
  {
    id: 'shape',
    name: 'Shape',
    say: 'A hollow shell of 87,224 flat triangles. The fingers have the most, because a bend needs something to bend with.',
  },
  {
    id: 'bones',
    name: 'Bones',
    say: 'Twenty bones: three in each finger and the thumb, one for the hand, four down the forearm so a roll of the wrist twists the arm a little at a time.',
  },
  {
    id: 'map',
    name: 'Who moves what',
    say: 'Each colour follows its own finger’s bones and nobody else’s. Where two colours blend, the skin stretches between them.',
  },
];

/** What a "Show me" button asks the stage for (see ShowMe.tsx). */
export type Ask = {
  sign?: string;
  hold?: HoldId;
  look?: HandLook;
  wrist?: [number, number, number];
  curl?: number[];
  tour?: boolean;
  mirror?: boolean;
};
export const ASK_EVENT = 'hunter-hand:show';
