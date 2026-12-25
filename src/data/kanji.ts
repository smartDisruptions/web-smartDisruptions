/**
 * Every Japanese character the site draws, what it means and where it is
 * (Josh, 2026-12-03: "a list of every character on the site, what it means,
 * and where it's found"). Shown on /kanji.
 *
 * Gathered by scanning src/ for every <Kanji>, <Seal>, glyph and kanji
 * field that renders, comments left out. The brush set itself lives in
 * scripts/build-glyphs.mjs; 鶴 and 桜 are baked there but drawn nowhere, so
 * they are not listed. When a page gains or loses a character, change it
 * here too.
 *
 * Readings are the common ones (kun / on), in romaji. Meanings are the sense
 * the site uses the character for.
 */

export type KanjiPlace = { label: string; href: string };
export type KanjiEntry = {
  char: string;
  reading: string;
  meaning: string;
  note?: string;
  places: KanjiPlace[];
};

const GUIDE = '/guides/claude-code-subscription-vs-api';
const ARKG = '/market-storm/arkg-ai-takeoff';
const EARTHS = '/market-storm/rare-earths-ai';

const p = (label: string, href: string): KanjiPlace => ({ label, href });

export const KANJI: KanjiEntry[] = [
  {
    char: '遊',
    reading: 'asobu · yū',
    meaning: 'play',
    places: [
      p('The Arcade, behind the title', '/games'),
      p('The Arcade archive', '/games/archive'),
      p('Home: the Arcade room', '/'),
      p('About: Games', '/about'),
      p('Videos: the Game trailers stamp', '/videos'),
      p('Broom & Blade', '/built/broom-blade'),
      p('The Claude Code guide: stop 6 and a seal', GUIDE),
    ],
  },
  {
    char: '学',
    reading: 'manabu · gaku',
    meaning: 'learn, study',
    note: 'As in 大学, daigaku, a university.',
    places: [
      p('Learn, behind the title', '/learn'),
      p('Home: the Learn room', '/'),
      p('Writing: the Learn card', '/content'),
      p('Net Price Calculator', '/built/net-price-calculator'),
      p('Market Storm reports: a seal', ARKG),
      p('The Claude Code guide: stop 4', GUIDE),
    ],
  },
  {
    char: '書',
    reading: 'kaku · sho',
    meaning: 'write, writing',
    places: [
      p('Writing, behind the title', '/content'),
      p('Every article, behind its title', '/content'),
      p('The About switch: The writing', '/about'),
      p('About: Write it down', '/about'),
      p('Home: the Writing room', '/'),
      p('The Claude Code guide', GUIDE),
    ],
  },
  {
    char: '探',
    reading: 'sagasu · tan',
    meaning: 'search, explore',
    places: [
      p('About: Research', '/about'),
      p('The Arcade: the escape rooms seal', '/games'),
      p('Earth–Mars Transfer Simulation', '/built/spacex-mars'),
      p('Market Storm reports', ARKG),
      p('Rare earths: chapter 11', EARTHS),
      p('The Claude Code guide: stop 1', GUIDE),
    ],
  },
  {
    char: '道',
    reading: 'michi · dō',
    meaning: 'road, way',
    note: 'As in 東海道, the Tōkaidō road.',
    places: [
      p('Build websites: the sample site seal', '/build-websites'),
      p('Build apps: the stamp', '/build-apps'),
      p('Kiru’s Tōkaidō Run', '/built/tokaido-run'),
      p('Market Storm: the ARKG report', ARKG),
      p('Rare earths: chapter 12', EARTHS),
      p('The Claude Code guide: stop 2', GUIDE),
    ],
  },
  {
    char: '作',
    reading: 'tsukuru · saku',
    meaning: 'make, a work',
    places: [
      p('Apps: the wall’s seal and the receipt', '/apps'),
      p('Apps: the card at the foot', '/apps'),
      p('The Moon Pearl', '/built/the-moon-pearl'),
      p('The Claude Code guide: stop 3 and the ticket', GUIDE),
    ],
  },
  {
    char: '器',
    reading: 'utsuwa · ki',
    meaning: 'vessel, instrument',
    places: [
      p('Home: the Apps room', '/'),
      p('About: Apps', '/about'),
      p('Build apps, behind the title', '/build-apps'),
      p('Rare earths: chapter 3', EARTHS),
    ],
  },
  {
    char: '忍',
    reading: 'shinobu · nin',
    meaning: 'stealth, endure',
    note: 'The first half of 忍者, ninja.',
    places: [
      p('The footer seal, on every page', '/'),
      p('Home: Kiru’s lantern and the About card', '/'),
      p('Meet Kiru, behind the title', '/kiru'),
      p('The picture shared with every link', '/'),
    ],
  },
  {
    char: '影',
    reading: 'kage · ei',
    meaning: 'shadow',
    note: 'As in 撮影, satsuei, filming.',
    places: [
      p('Videos: the All filter', '/videos'),
      p('The Play tab: the Videos room', '/videos'),
      p('About: Multi-agent orchestration', '/about'),
      p('About: The agents’ job', '/about'),
      p('Rare earths: chapter 9', EARTHS),
    ],
  },
  {
    char: '技',
    reading: 'waza · gi',
    meaning: 'technique, skill',
    places: [
      p('Résumé, behind the title', '/resume'),
      p('About: Skills and Make skills', '/about'),
      p('Patch’s Pomodoro', '/built/pomodoro-timer'),
      p('Market Storm: the ARKG report', ARKG),
      p('Rare earths: chapter 6', EARTHS),
    ],
  },
  {
    char: '嵐',
    reading: 'arashi',
    meaning: 'storm',
    places: [
      p('Market Storm, behind the title', '/market-storm'),
      p('Every Market Storm report', ARKG),
      p('Writing: the Market Storm section', '/content'),
      p('Rare earths: the closing seal', EARTHS),
    ],
  },
  {
    char: '場',
    reading: 'ba · jō',
    meaning: 'place',
    places: [
      p('About: Websites', '/about'),
      p('Apps: the noren over the door', '/apps'),
      p('Rare earths: chapter 5', EARTHS),
    ],
  },
  {
    char: '岐',
    reading: 'ki',
    meaning: 'a fork in the road',
    note: 'As in 分岐, bunki, a branch point.',
    places: [
      p('The Claude Code guide, behind the title and stop 5', GUIDE),
      p('Rare earths: the twist', EARTHS),
    ],
  },
  {
    char: '手',
    reading: 'te · shu',
    meaning: 'hand',
    places: [p('The Hunter’s Hand, behind the title', '/models/hunter-hand')],
  },
  {
    char: '形',
    reading: 'katachi · kei',
    meaning: 'shape, form',
    places: [
      p('Models, behind the title', '/models'),
      p('The Play tab: the Models room', '/models'),
      p('About: Design', '/about'),
    ],
  },
  {
    char: '光',
    reading: 'hikari · kō',
    meaning: 'light',
    places: [
      p('About: The bigger vision', '/about'),
      p('Videos: the Code films stamp', '/videos'),
      p('Kiru’s Lantern Night', '/built/lantern-night'),
    ],
  },
  {
    char: '創',
    reading: 'tsukuru · sō',
    meaning: 'create, invent',
    places: [
      p('About: Experiments', '/about'),
      p('Apps: the wall’s lantern', '/apps'),
      p('Market Storm: the ARKG report', ARKG),
    ],
  },
  {
    char: '守',
    reading: 'mamoru · shu',
    meaning: 'defend, protect',
    places: [
      p('About: Maintain', '/about'),
      p('Neo Dojo Survivors', '/built/neo-dojo-survivors'),
      p('Perimeter', '/built/perimeter'),
      p('Market Storm: the ARKG report', ARKG),
    ],
  },
  {
    char: '輪',
    reading: 'wa · rin',
    meaning: 'ring, wheel',
    places: [
      p('About: Automations', '/about'),
      p('Ring Toss', '/built/ring-toss'),
      p('Market Storm: the ARKG report', ARKG),
    ],
  },
  {
    char: '夢',
    reading: 'yume · mu',
    meaning: 'dream',
    places: [
      p('About, behind the title', '/about'),
      p('The About switch: The site', '/about'),
      p('Market Storm: the ARKG report', ARKG),
    ],
  },
  {
    char: '斬',
    reading: 'kiru · zan',
    meaning: 'to cut down, slash',
    places: [
      p('Meet Kiru: beside his name', '/kiru'),
      p('Home: the hero', '/'),
      p('Kiru’s Night Parade', '/built/night-parade'),
    ],
  },
  {
    char: '速',
    reading: 'hayai · soku',
    meaning: 'fast',
    places: [
      p('Kiru’s Rooftop Run: the cabinet seal', '/games/rooftop-run'),
      p('Kiru’s Rooftop Run', '/built/rooftop-run'),
      p('Rare earths: chapter 2', EARTHS),
    ],
  },
  {
    char: '雷',
    reading: 'kaminari · rai',
    meaning: 'thunder',
    places: [
      p('VOLTIC', '/built/voltic'),
      p('Writing: the Market Storm seal', '/content'),
      p('Market Storm: the ARKG report', ARKG),
    ],
  },
  {
    char: '新',
    reading: 'atarashii · shin',
    meaning: 'new',
    places: [
      p('Writing: the seal on the newest article', '/content'),
      p('Every article: the email sign-up', '/content'),
    ],
  },
  {
    char: '切',
    reading: 'kiru · setsu',
    meaning: 'to cut',
    note: 'With る it spells 切る, kiru: Kiru’s name.',
    places: [p('Meet Kiru: his name', '/kiru'), p('Apps: Kiru’s plaque', '/apps')],
  },
  {
    char: '倒',
    reading: 'taosu · tō',
    meaning: 'to knock down',
    places: [
      p('Milk Bottle Knockdown', '/built/milk-bottle-knockdown'),
      p('Rare earths: chapter 7', EARTHS),
    ],
  },
  {
    char: '網',
    reading: 'ami · mō',
    meaning: 'net, web',
    places: [
      p('Build websites', '/build-websites'),
      p('Rare earths: chapter 8', EARTHS),
    ],
  },
  {
    char: '月',
    reading: 'tsuki · getsu',
    meaning: 'moon, month',
    places: [
      p('Moonbowl Ramen', '/built/moonbowl'),
      p('Moonbowl Insights', '/built/moonbowl-insights'),
      p('The Claude Code guide: stop 7', GUIDE),
    ],
  },
  {
    char: '戯',
    reading: 'tawamureru · gi',
    meaning: 'play, frolic',
    note: 'As in 遊戯, yūgi, games.',
    places: [p('Build games', '/build-games'), p('Apps: the Arcade’s plaque', '/apps')],
  },
  {
    char: '王',
    reading: 'ō',
    meaning: 'king',
    places: [p('King of the Pole', '/built/king-of-the-pole')],
  },
  {
    char: '力',
    reading: 'chikara · ryoku',
    meaning: 'power, strength',
    places: [
      p('Market Storm: the ARKG report', ARKG),
      p('Rare earths: chapter 10', EARTHS),
    ],
  },
  {
    char: '風',
    reading: 'kaze · fū',
    meaning: 'wind',
    places: [
      p('Cloth Simulator', '/built/cloth-simulator'),
      p('Market Storm: the ARKG report', ARKG),
    ],
  },
  {
    char: '侍',
    reading: 'samurai · ji',
    meaning: 'samurai',
    places: [
      p('Samurai Kitchen', '/built/samurai-kitchen'),
      p('Market Storm: the ARKG report', ARKG),
    ],
  },
  {
    char: '心',
    reading: 'kokoro · shin',
    meaning: 'heart, mind',
    places: [
      p('AI Diary', '/built/ai-diary'),
      p('Market Storm reports: the takeaways seal', ARKG),
    ],
  },
  {
    char: '拍',
    reading: 'haku',
    meaning: 'a beat',
    note: 'As in 心拍, shinpaku, a heartbeat.',
    places: [
      p('Inside the Heart', '/built/inside-the-heart'),
      p('Videos: the Music videos stamp', '/videos'),
    ],
  },
  {
    char: '帳',
    reading: 'chō',
    meaning: 'notebook, ledger',
    places: [
      p('About: Remember', '/about'),
      p('Portfolio Ledger', '/built/portfolio-ledger'),
    ],
  },
  {
    char: '流',
    reading: 'nagareru · ryū',
    meaning: 'to flow',
    places: [
      p('About: Simulations', '/about'),
      p('Siphon & Seal', '/built/siphon-and-seal'),
    ],
  },
  {
    char: '私',
    reading: 'watashi · shi',
    meaning: 'I, me',
    places: [
      p('About: My job', '/about'),
      p('Apps: the card at the foot', '/apps'),
    ],
  },
  {
    char: '検',
    reading: 'ken',
    meaning: 'check, inspect',
    places: [p('About: Review rounds, its seal, and Test', '/about')],
  },
  {
    char: '繋',
    reading: 'tsunagu · kei',
    meaning: 'connect, tie together',
    places: [p('About: MCP and Connect', '/about')],
  },
  {
    char: '築',
    reading: 'kizuku · chiku',
    meaning: 'build',
    places: [p('About: Build', '/about')],
  },
  {
    char: '秘',
    reading: 'hi',
    meaning: 'secret, private',
    places: [p('Privacy, behind the title', '/privacy')],
  },
  {
    char: '消',
    reading: 'kesu · shō',
    meaning: 'vanish, erase',
    places: [p('The page-not-found page', '/this-page-is-gone')],
  },
  {
    char: '弁',
    reading: 'ben',
    meaning: 'valve',
    places: [p('Rare earths: chapter 4', EARTHS)],
  },
  {
    char: '磁',
    reading: 'ji',
    meaning: 'magnet',
    places: [p('Rare earths, behind the title', EARTHS)],
  },
  {
    char: '土',
    reading: 'tsuchi · do',
    meaning: 'earth, soil',
    note: 'As in 希土類, kidorui, rare earths.',
    places: [p('Rare earths: chapter 1', EARTHS)],
  },
  {
    char: '剃',
    reading: 'soru · tei',
    meaning: 'to shave',
    places: [p('Gilt & Lather Barber Co.', '/built/gilt-and-lather')],
  },
  {
    char: '解',
    reading: 'toku · kai',
    meaning: 'to solve',
    places: [p('Variable Speed', '/built/variable-speed')],
  },
  {
    char: '地',
    reading: 'chi · ji',
    meaning: 'earth, land',
    note: 'As in 地図, chizu, a map.',
    places: [p('Atlas Blitz', '/built/atlas-blitz')],
  },
  {
    char: '鼓',
    reading: 'tsuzumi · ko',
    meaning: 'a drum',
    note: 'As in 太鼓, taiko, a drum.',
    places: [p('Patch’s Beats', '/built/patchs-beats')],
  },
  {
    char: '鍛',
    reading: 'kitaeru · tan',
    meaning: 'to forge, to train',
    places: [p('Ironwheel', '/built/ironwheel')],
  },
  {
    char: '刃',
    reading: 'ha · jin',
    meaning: 'blade',
    places: [p('Rhythm and Blade', '/built/rhythm-and-blade')],
  },
  {
    char: '漂',
    reading: 'tadayou · hyō',
    meaning: 'to drift',
    places: [p('Cosmo’s Moondrift', '/built/moondrift')],
  },
  {
    char: '航',
    reading: 'kō',
    meaning: 'to voyage',
    places: [p('Cosmo Outbound', '/built/cosmo-outbound')],
  },
  {
    char: '崩',
    reading: 'kuzureru · hō',
    meaning: 'to crumble',
    places: [p('Rubble Rouser', '/built/rubble-rouser')],
  },
  {
    char: '錠',
    reading: 'jō',
    meaning: 'a lock',
    places: [p('Tumbler', '/built/tumbler')],
  },
  {
    char: '打',
    reading: 'utsu · da',
    meaning: 'to hit',
    places: [
      p('The Arcade: the featured cabinet', '/games'),
      p('Seal Smack', '/built/seal-smack'),
    ],
  },
  {
    char: '籠',
    reading: 'kago · rō',
    meaning: 'a basket',
    places: [p('Hoop Quest', '/built/hoop-quest')],
  },
  {
    char: '拳',
    reading: 'kobushi · ken',
    meaning: 'a fist',
    places: [p('Kid Volt Knockout', '/built/kid-volt-knockout')],
  },
  {
    char: '兎',
    reading: 'usagi · to',
    meaning: 'a rabbit',
    places: [p('Whack-a-Dust-Bunny', '/built/whack-a-dust-bunny')],
  },
];

/** The kana the site draws: Kiru's name ending, and the site's name. */
export const KANA = {
  ru: {
    char: 'る',
    reading: 'ru',
    meaning: 'Hiragana. The ending of 切る, kiru, “to cut”: Kiru’s name.',
    places: [p('Meet Kiru: his name', '/kiru')],
  },
  name: {
    text: 'スマート・ディスラプションズ',
    reading: 'sumāto disuraputionzu',
    meaning: 'Katakana. “Smart Disruptions”, spelled out the way Japanese writes a foreign name.',
    places: [
      p('The footer, on every page', '/'),
      p('Meet Kiru: the vertical tag', '/kiru'),
      p('The picture shared with every link', '/'),
    ],
  },
};
