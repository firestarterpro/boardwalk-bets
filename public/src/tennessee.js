// Dedicated data, dialogue, progression, and feature definitions for:
// Tennessee Talkin’: Cinderella • Mother Goose
// Kept separate from core engine logic so dialogue and balance can be tuned cleanly.

export const TENNESSEE_STANDARD_SYMBOLS = [
  'tt-guitar',
  'tt-mic',
  'tt-boot',
  'tt-hat',
  'tt-fiddle',
  'tt-horseshoe',
];

export const TENNESSEE_PREMIUM_SYMBOLS = [
  'tt-goose',
  'tt-butterfly',
  'tt-egg',
  'tt-storybook',
  'tt-wild',
];

export const TENNESSEE_REEL_SYMBOLS = [
  'tt-goose',
  'tt-guitar',
  'tt-mic',
  'tt-boot',
  'tt-hat',
  'tt-fiddle',
  'tt-horseshoe',
  'tt-butterfly',
  'tt-egg',
  'tt-storybook',
];

export const TENNESSEE_UPGRADE_MAP = {
  'tt-horseshoe': 'tt-hat',
  'tt-hat': 'tt-guitar',
  'tt-guitar': 'tt-fiddle',
  'tt-fiddle': 'tt-mic',
  'tt-mic': 'tt-boot',
  'tt-boot': 'tt-goose',
};

export const TENNESSEE_SPECIAL_EXCLUDED = new Set([
  'tt-storybook',
  'tt-egg',
  'tt-butterfly',
]);

export const TENNESSEE_STAGES = [
  {
    level: 0,
    id: 'backwoods',
    label: 'Backwoods',
    subtitle: 'Porch strings & homespun charm',
    characterSrc: '/assets/production/tennessee-character-backwoods.png',
    slotId: 'tennessee.character.backwoods',
  },
  {
    level: 1,
    id: 'honky-tonk',
    label: 'Honky-Tonk',
    subtitle: 'Neon lights & warm applause',
    characterSrc: '/assets/production/tennessee-character-master.png',
    slotId: 'tennessee.character.master',
  },
  {
    level: 2,
    id: 'rhinestone',
    label: 'Rhinestone',
    subtitle: 'Full sparkle & spotlight encore',
    characterSrc: '/assets/production/tennessee-character-master.png',
    slotId: 'tennessee.character.master',
  },
  {
    level: 3,
    id: 'cinderella',
    label: 'Cinderella',
    subtitle: 'Crystal stage & grand finale',
    characterSrc: '/assets/production/tennessee-character-cinderella.png',
    slotId: 'tennessee.character.cinderella',
  },
];

export function getTennesseeStage(tier = 0, forceFinale = false) {
  if (forceFinale || tier >= 4) return TENNESSEE_STAGES[3];
  if (tier >= 2) return TENNESSEE_STAGES[2];
  if (tier >= 1) return TENNESSEE_STAGES[1];
  return TENNESSEE_STAGES[0];
}

export const TENNESSEE_DIALOGUE = {
  entry: [
    'Well pull up a chair, sugar—let’s turn a little porch pickin’ into a crystal-stage show!',
    'Welcome to Tennessee Talkin’! Every spin’s a story, and we’re just gettin’ warmed up.',
  ],
  returnVisit: [
    'Back for another encore? The stage lights stayed warm just for you!',
    'Look who’s back! Let’s see what Mother Goose has tucked in the storybook tonight.',
  ],
  idle: [
    'Take your time—good stories and good spins never rush.',
    'From backwoods porch to crystal ballgown, every round moves us forward.',
  ],
  spinStart: [
    'Spin ’em bright! Let’s see what sparkles.',
    'Here we go—watch those rhinestones catch the light!',
  ],
  loss: [
    'No harm, no foul—even a quiet verse sets up the chorus!',
    'That one’s just Tunin’ the fiddle. Story’s still marchin’ right along!',
  ],
  smallWin: [
    'Ooh, a sweet little sparkle! That’ll keep the porch lantern lit.',
    'Nice catch! Little wins are how big legends start.',
  ],
  mediumWin: [
    'Now we’re cookin’ with rhinestone grease! Look at that line shine!',
    'Well butter my biscuit—that’s a proper honky-tonk chorus!',
  ],
  largeWin: [
    'Stop the press and tune the band—that’s pure Tennessee gold!',
    'Whew! You lit up the whole Promenade like Saturday night!',
  ],
  chargeUp: [
    'Feel that stage heat? Bonus meter’s climbin’!',
    'One step closer to the next chapter on the ladder!',
  ],
  nearFeature: [
    'Hold your hat—two matchin’ beauties already locked in!',
    'Ooh, I hear the fiddle warmin’ up for a big finish!',
  ],
  featureTrigger: [
    'Curtain’s up, darlin’! Time for your Tennessee Talkin’ feature!',
    'Step right into the spotlight—you earned this bonus!',
  ],
  transformation: [
    'Watch that butterfly work! Plain turns to fancy right before your eyes!',
    'A little flutter of magic—upgraded those symbols for ya!',
  ],
  majorCelebration: [
    'Cinderella herself couldn’t outshine that finale! Take a bow!',
    'Crystal slippers, golden eggs, and a standing ovation!',
  ],
};

export function pickTennesseeLine(trigger, seed = 0) {
  const list = TENNESSEE_DIALOGUE[trigger] ?? TENNESSEE_DIALOGUE.idle;
  return list[Math.abs(seed) % list.length];
}

export const TENNESSEE_TALES = [
  {
    id: 'golden-goose',
    title: 'The Golden Goose',
    implemented: true,
    status: 'playable',
    summary: 'Collect 5 gilded storybook keepsakes for a cascading prize.',
    pages: [
      { label: 'Porch Nest', amount: 45 },
      { label: 'Silver Feather', amount: 65 },
      { label: 'Gilded Ribbon', amount: 85 },
      { label: 'Crown Egg', amount: 110 },
      { label: 'Golden Goose Finale', amount: 150 },
    ],
  },
  {
    id: 'cinderella',
    title: 'Cinderella’s Crystal Stage',
    implemented: false,
    status: 'planned-slot',
    summary: 'Future expansion: giant 2×2 & 3×3 crystal symbol transformations.',
  },
  {
    id: 'after-the-rain',
    title: 'After the Rain',
    implemented: false,
    status: 'planned-slot',
    summary: 'Future expansion: escalating rainbow multipliers.',
  },
  {
    id: 'butterfly',
    title: 'Monarch’s Encore',
    implemented: false,
    status: 'planned-slot',
    summary: 'Future expansion: chained butterfly symbol upgrades.',
  },
  {
    id: 'patchwork',
    title: 'Patchwork Tale',
    implemented: false,
    status: 'planned-slot',
    summary: 'Future expansion: collect quilt squares to assemble a grand award.',
  },
];

export const TENNESSEE_BONUS_TIERS = [
  {
    title: 'Backwoods Beginnings',
    mechanic: 'portholes',
    prompt: 'Pick one of four porch keepsakes to reveal your Backwoods Beginnings prize.',
    objectTheme: 'tile',
    items: ['Porch Lantern', 'Patchwork Quilt', 'Cedar Banjo', 'Wildflower Jar'],
    defaultChoice: 0,
    first: 'Open the Porch Lantern',
    second: 'Open the Cedar Banjo',
    effect: 'ticket',
  },
  {
    title: 'Honky-Tonk Spark',
    mechanic: 'wheel',
    prompt: 'Spin the Honky-Tonk Spark Wheel for credits and a next-spin stage boost!',
    wedges: [
      { label: '+110 · Diag', amount: 110, effect: 'diagonal', color: '#6b314d' },
      { label: '+150 Credits', amount: 150, effect: null, color: '#8a5228' },
      { label: '+105 · Ticket', amount: 105, effect: 'ticket', color: '#3b4a78' },
      { label: '+165 Credits', amount: 165, effect: null, color: '#7a2f53' },
      { label: '+120 · Wild', amount: 120, effect: 'wild', color: '#2e5d56' },
      { label: '+130 · 2×', amount: 130, effect: 'double', color: '#82403c' },
    ],
    first: 'Spin the Honky-Tonk Wheel',
    second: 'Take the Encore Boost',
    effect: 'diagonal',
  },
  {
    title: 'Rhinestone Rush',
    mechanic: 'wild_place',
    prompt: 'Choose a reel column to lock a Stacked Rhinestone Wild for your next spin.',
    wildStyle: 'stretched',
    first: 'Lock center Rhinestone Wild',
    second: 'Lock edge Rhinestone Wild',
    effect: 'stretched_wild',
  },
  {
    title: 'Mother Goose Tales',
    mechanic: 'storybook_collector',
    prompt: 'Open the Mother Goose Storybook and collect all 5 Golden Goose keepsakes!',
    taleId: 'golden-goose',
    first: 'Play The Golden Goose',
    second: 'Quick Collect Storybook',
    effect: 'double',
  },
  {
    title: 'Cinderella Finale',
    mechanic: 'cinderella_finale',
    prompt: 'Step onto the Cinderella Crystal Stage for a 3-act grand finale celebration!',
    acts: ['Act I · Glass Slipper', 'Act II · Rhinestone Carriage', 'Act III · Crystal Spotlight'],
    first: 'Take the Crystal Spotlight',
    second: 'Collect Cinderella Finale',
    effect: 'ticket',
  },
];

// Golden Eggs that must show on the reels together to open the mystery, by grid.
export const TENNESSEE_EGGS_NEEDED = { classic: 2, tower: 3, 'grand-tower': 4 };

export const TENNESSEE_EGG_REWARDS = [
  { type: 'credits', amount: 75, label: '+75 Golden Egg Credits' },
  { type: 'double', amount: 40, label: '+40 Credits & 2× Next Spin' },
  { type: 'charge', amount: 35, label: '+35 Credits & +1 Bonus Charge' },
  { type: 'ticket', amount: 30, label: '+30 Credits & +1 Spin Ticket' },
  { type: 'major', amount: 150, label: 'Golden Goose Jackpot (+150 Credits!)' },
];

export const TENNESSEE_STORY_ROLE = {
  id: 'tennessee-storybook-page',
  title: 'The Backstage Storybook Page',
  objectiveSpins: 5,
  guaranteedItem: 'Backstage Storybook Page',
  opening: 'A gilded page from Mother Goose’s stage book fluttered onto the Promenade Casino floor. Complete 5 rounds on Tennessee Talkin’ (misses and Free Play count!) to recover it.',
  choices: [
    {
      id: 'spotlight',
      label: 'Tune the Promenade Spotlight',
      path: 'active',
      result: 'You aim the warm amber spotlight onto the Tennessee stage. The Promenade marquee flickers to life in golden rhinestone trim!',
    },
    {
      id: 'setlist',
      label: 'Archive the Rhinestone Setlist',
      path: 'active',
      result: 'You tuck the recovered page into the Promenade stage binder. Golden spotlights sweep across the floor in celebration!',
    },
  ],
  passive: {
    id: 'stage-manager',
    label: 'Leave the Page with the Stage Manager',
    path: 'passive',
    result: 'The Stage Manager places the recovered page on the lectern, and the Promenade stage lights glow warm gold.',
  },
  worldChange: 'Promenade Casino’s Tennessee Stage Marquee illuminates with permanent golden spotlights.',
};
