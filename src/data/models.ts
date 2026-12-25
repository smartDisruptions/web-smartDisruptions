/**
 * The 3D models on /models. One entry per model; the page, the shelf and the
 * viewer all read this list.
 *
 * The files live in public/models/<set>/: <slug>.glb (the model, meshopt
 * compressed, WebP paint), thumb/<slug>.webp (the shelf picture),
 * drawing/<slug>.webp (the picture the model was made from) and
 * skin/<name>.webp (a second paint for the same shape).
 *
 * The numbers (triangles, bones, paint size, file size) are measured from
 * the shipped .glb, not typed from memory. Every model here faces +X in its
 * file, the way Tripo makes them; the viewer turns them to face the camera.
 *
 * Adding a model: put the four files in place and add one entry. Adding a
 * second game: add a set below and give its models that set's id.
 */

export type ModelKind = 'character' | 'weapon' | 'prop';

/** Where a move came from: Tripo's stock set, or Mixamo's acted library. */
export type ClipSource = 'tripo' | 'mixamo';

export type Clip = {
  /** The animation's name inside the .glb. */
  id: string;
  label: string;
  from: ClipSource;
};

export type Skin = {
  /** File name in skin/, without the extension. Omitted for the paint the
      model ships with. */
  file?: string;
  label: string;
};

export type Model3D = {
  slug: string;
  set: string;
  kind: ModelKind;
  name: string;
  /** One line under the name on the shelf. */
  role: string;
  /** What it does in the game, two or three plain sentences. */
  about: string;
  triangles: number;
  bones: number;
  /** The paint's width in pixels (it is square). */
  paint: number;
  kb: number;
  /** What it cost to make, in words. */
  cost: string;
  /** How this one was made: short facts, in order. */
  made: string[];
  /** What the drawing shows, for its caption and alt text. */
  drawing: string;
  clips?: Clip[];
  skins?: Skin[];
  /** A second file, pre-cut into pieces, for the break-apart step. */
  shards?: { file: string; pieces: number; inner: string };
  /** Hangs in the air instead of standing on the floor. */
  float?: boolean;
  /** It has bump and shine pictures as well as its paint, as in the game. */
  surface?: boolean;
  /** How bright a room its polished metal reflects (the stage's is 0.45). */
  gleam?: number;
  /** A bow's string, drawn in light: its two ends, in the model's units. */
  string?: {
    top: readonly [number, number, number];
    bottom: readonly [number, number, number];
  };
  /** A later version of this one, with a page of its own. */
  next?: { href: string; line: string; go: string };
};

export type ModelSet = {
  id: string;
  name: string;
  line: string;
};

export const sets: ModelSet[] = [
  {
    id: 'lantern',
    name: 'Lantern District',
    line: 'A first-person game I am building: one hunter, a temple, and the spirits of Japanese folklore (yokai) that have taken it over.',
  },
];

export const kindNames: Record<ModelKind, { one: string; many: string }> = {
  character: { one: 'Character', many: 'Characters' },
  weapon: { one: 'Weapon', many: 'Weapons' },
  prop: { one: 'Prop', many: 'Props' },
};

const T = (id: string, label: string): Clip => ({ id, label, from: 'tripo' });
const M = (id: string, label: string): Clip => ({ id, label, from: 'mixamo' });

const PROP_COST =
  'About 33 cents: 3 for the drawing, 30 to turn it into a shape.';

export const models: Model3D[] = [
  // ── Characters ──────────────────────────────────────────────────────────
  {
    slug: 'oni',
    set: 'lantern',
    surface: true,
    kind: 'character',
    name: 'Red Oni',
    role: 'The first boss',
    about:
      'An oni is a horned ogre from Japanese folklore. This one waits in a den inside the mountain, with a spiked club. The same shape with blue paint is the next boss.',
    triangles: 25663,
    bones: 65,
    paint: 2048,
    kb: 2340,
    cost: '$2.25: $1.20 for the shape, 25 cents for the skeleton, 80 cents for eight stock moves. The acted moves were free.',
    made: [
      'He was the first model I made this way, as a test of the whole chain: drawing, shape, skeleton, moves, game.',
      'One sheet showing him from four sides is no use to the 3D tool, because he stands a little differently in each view. Two separate pictures, front and back, in the same stiff pose, worked.',
      'The only stock attack is a plain sword swing, so his real attacks come from a free library of acted moves.',
      'The Blue Oni is not a second model. A short script recoloured the paint.',
      'His skin came later. Two more pictures, made by script for nothing, add the creases, the pores and the shine. The iron shackles on his wrists are built in code and hung from his forearm bones.',
      'The shape tool only modelled what shows, so he had no back under the tiger skin, and you could see right through him when he bent over. A script now measures the space inside his clothes and fills it with a torso.',
    ],
    drawing:
      'The Red Oni drawn from the front, arms held out from his sides, on a plain grey background.',
    clips: [
      T('idle', 'Stand'),
      T('walk', 'Walk'),
      T('run', 'Run'),
      T('jump', 'Jump'),
      M('roar', 'Roar'),
      M('flex', 'Flex'),
      M('smash', 'Club smash'),
      M('combo', 'Three-hit combo'),
      M('spin', 'Spin attack'),
      M('leap', 'Leap and slam'),
      M('kick', 'Kick'),
      M('swipe', 'Swipe'),
      M('punch', 'Punch'),
      M('backhand', 'Backhand'),
      M('throw', 'Throw'),
      M('dodge', 'Sidestep'),
      M('power_up', 'Power up'),
      M('injured_walk', 'Limp'),
      T('slash', 'Stock swing'),
    ],
    skins: [{ label: 'Red Oni' }, { file: 'oni_blue', label: 'Blue Oni' }],
  },
  {
    slug: 'ko_oni',
    set: 'lantern',
    surface: true,
    kind: 'character',
    name: 'Ko-oni',
    role: 'The small one that runs at you',
    about:
      'A little oni, and the one you meet most. Some charge with a club. Others hang back and throw fire.',
    triangles: 15575,
    bones: 65,
    paint: 2048,
    kb: 1593,
    cost: '$1.85 for the shape, the skeleton and the stock moves.',
    made: [
      'After playing an early build I asked for more two-legged yokai, and three were made the same day: this one, the kappa and the tengu.',
      'Two legs is the practical choice as well. The 3D tool gives a two-legged character a full set of stock moves, and a four-legged one only a walk.',
      'The hunched scurry is on purpose. It is a different recording from the upright run, and it reads as a small thing in a hurry.',
      'The red one is the tougher version: the same shape, bigger, with twice the health.',
      'Its jab, kick, backhand, claw rake and pounce are the Red Oni’s own recordings. I asked for more attacks, and the two share a skeleton, so the little one could borrow them.',
    ],
    drawing:
      'The small blue oni drawn from the front, arms out, on a plain grey background.',
    clips: [
      T('idle', 'Stand'),
      T('walk', 'Walk'),
      T('run', 'Run'),
      M('scurry', 'Scurry'),
      M('attack', 'Club attack'),
      M('smash', 'Overhead smash'),
      M('jab', 'Jab'),
      M('kick', 'Kick'),
      M('backhand', 'Backhand'),
      M('rake', 'Claw rake'),
      M('pounce', 'Pounce'),
      M('cast', 'Throw fire'),
      M('hit', 'Take a hit'),
      M('blown_back', 'Blown back'),
      T('fall', 'Fall'),
    ],
    skins: [{ label: 'Blue' }, { file: 'ko_oni_red', label: 'Red (tougher)' }],
  },
  {
    slug: 'kappa',
    set: 'lantern',
    surface: true,
    kind: 'character',
    name: 'Kappa',
    role: 'Fast, and it jumps',
    about:
      'A kappa is a river spirit with a turtle shell and a dish of water on its head. In the game it is the quick one: it leaps at you from across the room.',
    triangles: 12378,
    bones: 65,
    paint: 2048,
    kb: 1368,
    cost: '$1.85 for the shape, the skeleton and the stock moves.',
    made: [
      'Made in the same batch as the ko-oni and the tengu, from a front and a back picture.',
      'Its leap had a bug that was in the game, not the model. It jumped on the spot, because a line of code further down cancelled its speed every frame.',
      'The violet one is the tougher version, recoloured by script.',
      'It looks wet because it has a clear coat over the paint, like varnish. It lives in water, so it should shine.',
      'It borrows moves too: the jab, kick, spin and backhand are the Red Oni’s, and the throw is the ko-oni’s. The kappa throws a ball of pond water.',
    ],
    drawing:
      'The kappa drawn from the front, arms out, on a plain grey background.',
    clips: [
      T('idle', 'Stand'),
      T('walk', 'Walk'),
      T('run', 'Run'),
      M('scurry', 'Scurry'),
      M('leap', 'Leap'),
      M('swipe', 'Claw swipe'),
      M('jab', 'Jab'),
      M('kick', 'Kick'),
      M('spin', 'Spin'),
      M('backhand', 'Backhand'),
      M('cast', 'Throw water'),
      M('hit', 'Take a hit'),
      M('blown_back', 'Blown back'),
      T('fall', 'Fall'),
    ],
    skins: [
      { label: 'Green' },
      { file: 'kappa_violet', label: 'Violet (tougher)' },
    ],
  },
  {
    slug: 'tengu',
    set: 'lantern',
    surface: true,
    kind: 'character',
    name: 'Crow Tengu',
    role: 'Keeps its distance and throws spears',
    about:
      'A tengu is a mountain spirit, here the crow-headed kind. It stays back, throws spears, and springs away when you get close.',
    triangles: 11947,
    bones: 65,
    paint: 2048,
    kb: 2123,
    cost: '$1.85 for the shape, the skeleton and the stock moves. Repainting it cost nothing.',
    made: [
      'It came back from the 3D tool with no colour: the paint was a flat grey square. My note after playing was that it looked like an unfinished model.',
      'Instead of paying to make it again, a script projected the two drawings onto the shape, front and back, and filled in the parts neither drawing could see.',
      'Enemies used to stand like statues until you walked in. So this one got sixteen acted moves for the time before a fight: yawning, talking, warming its hands, sleeping.',
      'Those moves were recorded once, on the tengu. The ko-oni and the kappa play the same recordings, because all three have the same skeleton.',
    ],
    drawing:
      'The crow tengu drawn from the front, arms out, on a plain grey background.',
    clips: [
      T('idle', 'Stand'),
      T('walk', 'Walk'),
      T('run', 'Run'),
      M('look_around', 'Look around'),
      M('yawn', 'Yawn'),
      M('talk', 'Talk'),
      M('laugh', 'Laugh'),
      M('nod', 'Nod'),
      M('warm', 'Warm hands'),
      M('sit', 'Sit'),
      M('sleep', 'Sleep'),
      M('get_up', 'Wake up'),
      M('react', 'Startle'),
      M('battlecry', 'Battle cry'),
      M('throw', 'Throw spear'),
      M('sword', 'Slash'),
      M('dodge', 'Spring back'),
      T('fall', 'Fall'),
    ],
    skins: [
      { label: 'Black' },
      { file: 'tengu_white', label: 'White (tougher)' },
    ],
  },
  {
    slug: 'keeper',
    set: 'lantern',
    kind: 'character',
    name: 'Lantern Keeper',
    role: 'The one who knocks on your door',
    about:
      'A temple guard, and the only friendly face here. He knocks on the hunter’s door to say the village is under attack and people need help.',
    triangles: 20639,
    bones: 65,
    paint: 2048,
    kb: 1420,
    cost: '$1.95 for the shape, the skeleton and five stock moves.',
    made: [
      'I asked for six guard designs and picked this one, B. Everything he wears is ivory and gold with an open face, so he never reads as a yokai.',
      'His staff, lantern and sword were left out of the drawing on purpose. Anything held in a hand is its own model, added later.',
      'One fix: 94 points on the brim of his hat were attached to his shoulders instead of his head. A script moved them over.',
    ],
    drawing:
      'The Lantern Keeper drawn from the front in a straw hat and a gold coat, arms out, hands empty.',
    clips: [
      T('idle', 'Stand'),
      T('walk', 'Walk'),
      T('run', 'Run'),
      M('worried', 'Worried'),
      M('plead', 'Plead'),
      M('tell', 'Tell the news'),
      M('relief', 'Relief'),
      M('bow', 'Bow'),
      T('fall', 'Fall'),
    ],
  },

  // ── Weapons, and the arm that holds them ────────────────────────────────
  {
    slug: 'bow',
    set: 'lantern',
    surface: true,
    string: { top: [0, 0.683, 0.24], bottom: [0, -0.559, 0.24] },
    kind: 'weapon',
    name: 'Lantern Bow',
    role: 'Hold to draw, let go to loose',
    about:
      'One of the two weapons the hunter carries. The small lanterns under the grip glow brighter as you draw.',
    triangles: 13790,
    bones: 0,
    paint: 2048,
    kb: 548,
    cost: 'About 23 cents for six designs to pick from, then the shape.',
    made: [
      'I picked this from six designs, and asked for one change: move the lantern below the grip.',
      'It has no skeleton and no string. The game draws the string as a thread of light and bends the two limbs in code, so the model is one stiff piece. This page draws the string the same way.',
      'My first note was about how it sat on screen, not the model: the bow was angled off to the side. The hold was redone after looking at how other first-person games frame a drawn bow.',
    ],
    drawing:
      'The Lantern Bow drawn side-on: red and black limbs, gold trim, a small lantern hanging under the grip.',
    float: true,
  },
  {
    slug: 'shotgun',
    set: 'lantern',
    kind: 'weapon',
    name: 'Shotgun',
    role: 'Retired from the game',
    about:
      'This was the main weapon until I took it out. The hunter carries only the bow and the sword now. It was strong up close and weak far away, and it fired twelve pellets in the same pattern every time.',
    triangles: 14053,
    bones: 0,
    paint: 2048,
    kb: 222,
    cost: PROP_COST,
    made: [
      'One drawing, one shape. The model is the easy part of a gun.',
      'Everything that made it feel strong was outside the model: the kick, the pump, the sound, and how fast the damage fell off with distance.',
    ],
    drawing:
      'The shotgun drawn side-on: a wooden stock and a red and black body.',
    float: true,
  },
  {
    slug: 'katana',
    set: 'lantern',
    surface: true,
    kind: 'weapon',
    name: 'Katana',
    role: 'Right click',
    about: 'The hunter’s sword. One cut bursts a door.',
    gleam: 1.5,
    triangles: 8602,
    bones: 0,
    paint: 2048,
    kb: 371,
    cost: PROP_COST,
    made: [
      'The model is a blade and a hilt. The swing is not an animation file: the game moves the sword and his arm with code.',
      'That swing took a few rounds. One of my notes was that the wrists bent weirdly.',
      'Polished steel has almost no colour of its own. What you see on the blade is the room around it, so turn it and watch the light run along the edge.',
    ],
    drawing:
      'The katana drawn side-on: a red-wrapped hilt and a plain steel blade.',
    float: true,
  },
  {
    slug: 'rifle',
    set: 'lantern',
    kind: 'weapon',
    name: 'Rifle',
    role: 'Cut from the game',
    about:
      'The first gun the hunter had. After about a week of playing I asked for it to be removed. The shotgun followed it five days later, and that left the bow and the sword.',
    triangles: 13956,
    bones: 0,
    paint: 2048,
    kb: 245,
    cost: PROP_COST,
    made: [
      'The model is finished, so it is still here to look at.',
      'At 33 cents, cutting a model costs almost nothing.',
    ],
    drawing: 'The rifle drawn side-on in red, black and gold.',
    float: true,
  },
  {
    slug: 'kanabo',
    set: 'lantern',
    kind: 'weapon',
    name: 'Kanabo',
    role: 'The oni’s club',
    about:
      'A kanabo is a studded war club. Both big oni carry this one, and the little oni carry a smaller copy.',
    triangles: 2984,
    bones: 0,
    paint: 1024,
    kb: 107,
    cost: PROP_COST,
    made: [
      'Before this model, the clubs were built from plain shapes in code.',
      'It is the same file at every size. The game scales it up for a boss and down for a ko-oni.',
      'It has the fewest triangles here, under 3,000. A club is a simple shape and never fills the screen.',
    ],
    drawing:
      'The kanabo drawn side-on: a red-wrapped grip and an iron-studded head.',
    float: true,
  },
  {
    slug: 'hunter_arm',
    set: 'lantern',
    kind: 'weapon',
    name: 'Hunter’s arms',
    role: 'The first hands, now retired',
    about:
      'These were the hunter’s first hands: two gloved fists and two forearms, and nothing else was built. A new hand with working fingers has replaced them, and he has legs and boots now too.',
    triangles: 17254,
    bones: 0,
    paint: 2048,
    kb: 241,
    cost: PROP_COST,
    made: [
      'One arm was drawn and modelled, the left. A script cut it into a fist and a forearm, then mirrored both to make the right. The game put the four pieces where the weapon needed them; here they are laid out as two arms.',
      'The green bar in the drawing is a stand-in for whatever the hand will hold. The script deletes it, which leaves the fist hollow, so a sword hilt or a bow can run through it.',
      'The hand and the forearm are separate pieces so the game could bend the wrist. There are no finger bones: the fist never opens.',
    ],
    drawing:
      'A gloved left arm in red and gold armour, its fist closed around a plain green bar.',
    float: true,
    next: {
      href: '/models/hunter-hand',
      line: 'This fist never opens. The hand that came after it does.',
      go: 'Bend its fingers',
    },
  },

  // ── Props ───────────────────────────────────────────────────────────────
  {
    slug: 'keg',
    set: 'lantern',
    kind: 'prop',
    name: 'Powder keg',
    role: 'Shoot it',
    about:
      'It explodes when shot, hurts everything near it, you included, and sets off any keg next to it.',
    triangles: 5508,
    bones: 0,
    paint: 1024,
    kb: 104,
    cost: PROP_COST,
    made: [
      'It replaced a rolling bomb. My note after playing: I don’t like the rolling bombs, maybe a barrel that can blow up.',
      'The whole keg cannot break. So there is a second model, cut ahead of time into 23 pieces the way a barrel is built: staves, a lid, a base and lengths of rope.',
      'When it blows, the game hides the whole keg, puts the pieces in its place and throws them outward.',
    ],
    drawing:
      'A wooden barrel bound with rope, a red fire warning pasted on its side.',
    shards: { file: 'keg_shards', pieces: 23, inner: '#b8895a' },
  },
  {
    slug: 'jar',
    set: 'lantern',
    kind: 'prop',
    name: 'Offering jar',
    role: 'Break it for health',
    about: 'Smash one and it spills glowing embers that heal you.',
    triangles: 4728,
    bones: 0,
    paint: 1024,
    kb: 84,
    cost: PROP_COST,
    made: [
      'The 3D tool makes solid lumps: its jar is a jar-shaped rock. Broken pottery is a thin shell.',
      'So the script that cuts it into 15 shards also gives each shard a thickness and an inside face.',
    ],
    drawing: 'A pale blue glazed jar with a lid, tied with rope at the neck.',
    shards: { file: 'jar_shards', pieces: 15, inner: '#c9b9a2' },
  },
  {
    slug: 'bell',
    set: 'lantern',
    kind: 'prop',
    name: 'Temple bell',
    role: 'Shoot it to stun the room',
    about:
      'Shoot the bell and every yokai within about twenty metres is dazed for a moment.',
    triangles: 6937,
    bones: 0,
    paint: 1024,
    kb: 118,
    cost: PROP_COST,
    made: [
      'Made like every prop here: one drawing in, one shape out, then a script sets its size and stands it on the floor.',
    ],
    drawing: 'A green bronze bell hanging in a square wooden frame.',
  },
  {
    slug: 'brazier',
    set: 'lantern',
    kind: 'prop',
    name: 'Brazier',
    role: 'Tells you who holds the room',
    about:
      'While yokai hold a room its braziers burn with cold blue fire. Clear the room and they go out, and the warm lanterns come back on.',
    triangles: 5747,
    bones: 0,
    paint: 1024,
    kb: 106,
    cost: PROP_COST,
    made: [
      'The fire is not part of the model. The game adds it, so it can change colour and go out.',
    ],
    drawing:
      'A black iron bowl of coals on three clawed legs, with a gold rim.',
  },
  {
    slug: 'guardian',
    set: 'lantern',
    kind: 'prop',
    name: 'Guardian lion-dog',
    role: 'Scenery',
    about:
      'A komainu, the stone lion-dog that sits at a shrine’s gate. It does nothing in the game but make the place look like a temple.',
    triangles: 7288,
    bones: 0,
    paint: 1024,
    kb: 101,
    cost: PROP_COST,
    made: [
      'One of a dozen models made in a single batch to dress the level, which until then was built from plain boxes.',
    ],
    drawing: 'A grey stone lion-dog sitting on a square plinth.',
  },
  {
    slug: 'buddha',
    set: 'lantern',
    kind: 'prop',
    name: 'Gold Buddha',
    role: 'Scenery',
    about: 'A seated statue for the prayer hall.',
    triangles: 7292,
    bones: 0,
    paint: 1024,
    kb: 143,
    cost: PROP_COST,
    made: [
      'Turn on Shape and look at the halo behind the head: fine detail like that is where the triangles go.',
    ],
    drawing: 'A gold seated Buddha with a round halo, on a lotus base.',
  },
  {
    slug: 'drum',
    set: 'lantern',
    kind: 'prop',
    name: 'Taiko drum',
    role: 'Scenery',
    about: 'A big festival drum on a wooden stand.',
    triangles: 6508,
    bones: 0,
    paint: 1024,
    kb: 117,
    cost: PROP_COST,
    made: ['Turn on Paint and find the three-comma mark on the flat picture.'],
    drawing:
      'A red drum on a wooden stand, a black three-comma mark on its skin.',
  },
  {
    slug: 'stone_lantern',
    set: 'lantern',
    kind: 'prop',
    name: 'Stone lantern',
    role: 'Scenery',
    about: 'A mossy garden lantern, for the paths between halls.',
    triangles: 7064,
    bones: 0,
    paint: 1024,
    kb: 100,
    cost: PROP_COST,
    made: [
      'Turn on Shape, then Paint, to see how much of the weathering is paint.',
    ],
    drawing: 'A grey stone lantern with a curved roof and moss on its ledges.',
  },
  {
    slug: 'weapon_rack',
    set: 'lantern',
    kind: 'prop',
    name: 'Weapon rack',
    role: 'Scenery',
    about: 'A rack of spears for the armory.',
    triangles: 6868,
    bones: 0,
    paint: 1024,
    kb: 135,
    cost: PROP_COST,
    made: [
      'Thin parts like these spear shafts are the hardest thing to get from one picture. Zoom in and judge for yourself.',
    ],
    drawing:
      'A wooden rack holding four spears upright and two swords across it.',
  },
];

export const modelBySlug = (slug: string | null | undefined) =>
  models.find((m) => m.slug === slug);

export const modelFile = (m: Model3D, file: string) =>
  `/models/${m.set}/${file}`;

/** Totals for the page header and its description. */
export const totals = {
  models: models.length,
  characters: models.filter((m) => m.kind === 'character').length,
  moves: models.reduce((n, m) => n + (m.clips?.length ?? 0), 0),
};
