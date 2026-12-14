// Strictly non-NPC playable hero roster for Boardwalk Dynamite.
// Kept separate from SHIP_NPCS and STORY_LEAD_PROFILES so playable heroes never overlap with NPCs.

export const PLAYABLE_HEROES = [
  {
    id: 'contender',
    name: 'Boardwalk Contender',
    sub: '1970s Soul-Funk Lead',
    specialty: 'Balanced all-rounder; shines on Tennessee Talkin’ & showcase cabinets.',
    walkSheet: 'player-contender',
    portrait: '/assets/production/portrait-player-contender.png',
    brawlCutout: '/assets/production/brawl-player-contender.png',
    legacyRow: null,
    stats: { luck: 4, strategy: 4, perception: 4, patience: 4 },
    luckyCabinets: ['tennessee', 'tennessee-encore'],
    advantageCabinets: ['harbor', 'entertainment', 'starlight', 'arcade', 'motel'],
  },
  {
    id: 'tourist',
    name: 'Tourist',
    sub: 'High-Luck Explorer',
    specialty: 'High luck & stamina; excels on jackpot and adventure themes.',
    walkSheet: 'hero-tourist',
    portrait: '/assets/production/portrait-tourist.png',
    brawlCutout: '/assets/production/brawl-hero-tourist.png',
    legacyRow: 0,
    stats: { luck: 5, strategy: 2, perception: 3, patience: 4 },
    luckyCabinets: ['roadtrip', 'tallships'],
    advantageCabinets: ['harbor', 'starboard', 'garden', 'butterfly', 'tennessee', 'sunday'],
  },
  {
    id: 'businessman',
    name: 'Businessman',
    sub: 'High-Roller Strategist',
    specialty: 'Analytical & high-stakes; thrives on VIP & complex video slots.',
    walkSheet: 'hero-businessman',
    portrait: '/assets/production/portrait-businessperson.png',
    brawlCutout: '/assets/production/brawl-hero-businessman.png',
    legacyRow: 1,
    stats: { luck: 2, strategy: 5, perception: 4, patience: 3 },
    luckyCabinets: ['mission', 'signal'],
    advantageCabinets: ['entertainment', 'moon', 'synth', 'rivalry', 'tennessee-encore', 'motel'],
  },
  {
    id: 'soccer-mom',
    name: 'Soccer Mom',
    sub: 'Endurance Champion',
    specialty: 'Patient multi-tasker; excels on classic reels & endurance machines.',
    walkSheet: 'hero-soccer-mom',
    portrait: '/assets/production/portrait-soccer-parent.png',
    brawlCutout: '/assets/production/brawl-hero-soccer-mom.png',
    legacyRow: 2,
    stats: { luck: 3, strategy: 4, perception: 2, patience: 5 },
    luckyCabinets: ['harbor', 'internet'],
    advantageCabinets: ['sunday', 'starboard', 'track', 'keepsakes', 'garden', 'roadtrip'],
  },
  {
    id: 'nurse',
    name: 'Nurse',
    sub: 'Sharp-Eyed Spotter',
    specialty: 'Observant & methodical; thrives on visual bonus & pattern slots.',
    walkSheet: 'hero-nurse',
    portrait: '/assets/production/portrait-nurse.png',
    brawlCutout: '/assets/production/brawl-hero-nurse.png',
    legacyRow: 3,
    stats: { luck: 4, strategy: 3, perception: 5, patience: 2 },
    luckyCabinets: ['starlight', 'butterfly'],
    advantageCabinets: ['mission', 'signal', 'radio', 'arcade', 'keepsakes', 'tennessee'],
  },
];

export function getPlayableHero(avatarIndex = 0) {
  return PLAYABLE_HEROES[avatarIndex] ?? PLAYABLE_HEROES[0];
}

export function getHeroCabinetAffinity(avatarIndex = 0, cabinetId = '') {
  const hero = getPlayableHero(avatarIndex);
  if (hero.luckyCabinets?.includes(cabinetId)) {
    return {
      tier: 'lucky',
      label: `★ ${hero.name} Lucky +25%`,
      bonusPct: 25,
      mult: 1.25,
      heroName: hero.name,
    };
  }
  if (hero.advantageCabinets?.includes(cabinetId)) {
    return {
      tier: 'advantage',
      label: `✓ ${hero.name} Advantage +10%`,
      bonusPct: 10,
      mult: 1.1,
      heroName: hero.name,
    };
  }
  return {
    tier: 'standard',
    label: `${hero.name} · Standard`,
    bonusPct: 0,
    mult: 1,
    heroName: hero.name,
  };
}
