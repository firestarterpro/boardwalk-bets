// Living ship crew & guest simulation for Boardwalk Dynamite: The Case of the Stolen Groove.
// 5 Story Leads + 10 Roaming/Tending Ship NPCs, all walk-through, talkable, and optionally fightable.

export const STORY_LEAD_PROFILES = {
  host: {
    id: 'slick-velvet',
    name: 'Slick Velvet',
    role: 'Boardwalk MC & Host',
    npcRole: 'host',
    avatarIndex: 0,
    portraitSrc: '/assets/characters/portraits/portrait-slick-velvet.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-slick-velvet.png',
    hp: 36,
    style: 'Velvet Footwork',
    signatureMove: 'Gold-Cape Feint',
    reward: 50,
    bio: 'Runs the Atlantic pier with custom shades and a voice smoother than buttered vinyl.',
    line: 'Keep your eyes peeled, cool cat—some jive turkey scrambled our marquee!',
  },
  harbor: {
    id: 'captain-thunder',
    name: 'Captain Thunder',
    role: 'Ship’s Commodore',
    npcRole: 'harbor',
    avatarIndex: 1,
    portraitSrc: '/assets/characters/portraits/portrait-captain-thunder.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-captain-thunder.png',
    hp: 44,
    style: 'Anchor Hook',
    signatureMove: 'Brass Compass Uppercut',
    reward: 65,
    bio: 'Commands the S.S. Golden Groove with a booming laugh and iron-clad bearings.',
    line: 'Somebody’s messin’ with my charts, Jack—and I don’t take kindly to crooked courses!',
  },
  tech: {
    id: 'foxy-circuit',
    name: 'Foxy Circuit',
    role: 'Tape-Reel Tech Genius',
    npcRole: 'tech',
    avatarIndex: 3,
    portraitSrc: '/assets/characters/portraits/portrait-foxy-circuit.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-foxy-circuit.png',
    hp: 38,
    style: 'Disco Chop',
    signatureMove: 'Tape-Spin Flurry',
    reward: 60,
    bio: 'Keeps every reel, beacon, and transmitter humming at 24-karat fidelity.',
    line: 'These frequency bands are all jived up, baby—let’s tune ’em back to solid gold!',
  },
  cowboys: {
    id: 'dj-smooth-t',
    name: 'DJ Smooth T',
    role: 'Promenade Radio King',
    npcRole: 'cowboys',
    avatarIndex: 2,
    portraitSrc: '/assets/characters/portraits/portrait-dj-smooth-t.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-dj-smooth-t.png',
    hp: 40,
    style: 'Turntable Spin-Slap',
    signatureMove: 'Vinyl Scratch Haymaker',
    reward: 70,
    bio: 'Spins classic soul and country-funk across the Promenade Lounge airwaves.',
    line: 'Can ya dig it? Give me a beat on the console and we’ll track that distress call!',
  },
  crew: {
    id: 'lady-starlight',
    name: 'Lady Starlight',
    role: 'Chief Navigator & Kung-Fu Master',
    npcRole: 'crew',
    avatarIndex: 3,
    portraitSrc: '/assets/characters/portraits/portrait-lady-starlight.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-lady-starlight.png',
    hp: 48,
    style: 'Starlight Karate',
    signatureMove: 'Midnight Groove Kick',
    reward: 90,
    bio: 'Master navigator of the S.S. Golden Groove—and undefeated in deck-top sparring.',
    line: 'You made it, superstar! Now let’s shut down the Square Syndicate’s jive for good!',
  },
};

export function getStoryLeadProfile(npcRole = 'host') {
  return STORY_LEAD_PROFILES[npcRole] ?? STORY_LEAD_PROFILES.host;
}

export const SHIP_NPCS = [
  {
    id: 'sister-sparkle',
    name: 'Sister Sparkle',
    role: 'Seafarer Slot Tech',
    npcRole: 'country',
    avatarIndex: 3,
    walkSheet: 'foxy-circuit',
    portraitSrc: '/assets/characters/portraits/portrait-foxy-circuit.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-foxy-circuit.png',
    hp: 36,
    style: 'Rhinestone Snap',
    signatureMove: 'Polishing-Cloth Whip',
    reward: 45,
    bio: 'Keeps every Seafarer cabinet gleaming and tunes the Tennessee Talkin’ centerpiece.',
    line: 'Solid! I just buffed the glass on Tennessee Talkin’—step right up and spin, sugar!',
    route: [
      { scene: 'casino', x: 8.1, y: 7.6, pauseMs: 28000, task: 'Polishing Tennessee Talkin’' },
      { scene: 'casino', x: 3.35, y: 5.15, pauseMs: 22000, task: 'Checking Harbor Lights' },
      { scene: 'casino', x: 3.35, y: 9.35, pauseMs: 22000, task: 'Tuning Marquee Memories' },
      { scene: 'casino', x: 14.65, y: 5.15, pauseMs: 22000, task: 'Checking Starlight & Song' },
      { scene: 'casino', x: 14.65, y: 9.35, pauseMs: 22000, task: 'Checking Finish Line' },
    ],
  },
  {
    id: 'big-al',
    name: 'Big Al “Goldtooth”',
    role: 'Casino Pit Boss',
    npcRole: 'sports',
    avatarIndex: 1,
    walkSheet: 'captain-thunder',
    portraitSrc: '/assets/characters/portraits/portrait-captain-thunder.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-captain-thunder.png',
    hp: 46,
    style: 'Heavyweight Shuffle',
    signatureMove: 'Pit-Boss Haymaker',
    reward: 65,
    bio: 'Watches the Blackjack and Roulette tables with a 24-karat grin.',
    line: 'No jive at my tables, Jack! Everything’s square, fair, and outta sight.',
    route: [
      { scene: 'casino', x: 4.1, y: 3.8, pauseMs: 26000, task: 'Watching Blackjack Pit' },
      { scene: 'casino', x: 4.1, y: 9.2, pauseMs: 26000, task: 'Checking South Rail' },
      { scene: 'casino', x: 13.9, y: 9.2, pauseMs: 26000, task: 'Watching Roulette Pit' },
      { scene: 'casino', x: 13.9, y: 3.8, pauseMs: 26000, task: 'Checking Bar Floor' },
    ],
  },
  {
    id: 'bongo-benny',
    name: 'Bongo Benny',
    role: 'Bar Steward',
    npcRole: 'harbor',
    avatarIndex: 2,
    walkSheet: 'slick-velvet',
    portraitSrc: '/assets/characters/portraits/portrait-slick-velvet.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-slick-velvet.png',
    hp: 34,
    style: 'Tray-Spin Jab',
    signatureMove: 'Double-Espresso Chop',
    reward: 40,
    bio: 'Serves sparkling mocktails from the Seafarer Bar to players across the floor.',
    line: 'Keep on truckin’, baby! Free Play never costs a dime of your bread.',
    route: [
      { scene: 'casino', x: 14.5, y: 2.45, pauseMs: 60000, task: 'Tending Seafarer Bar' },
    ],
    counterY: 2.1, // he stands behind the painted bar
  },
  {
    id: 'top-shelf-teddy',
    name: 'Top-Shelf Teddy',
    role: 'Velvet Vault Bartender',
    npcRole: 'host',
    avatarIndex: 1,
    walkSheet: 'hero-businessman',
    portraitSrc: '/assets/characters/portraits/portrait-businessperson.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-hero-businessman.png',
    hp: 36,
    style: 'Shaker Shuffle',
    signatureMove: 'Last-Call Lariat',
    reward: 45,
    bio: 'Pours the good stuff behind the Velvet Vault bar and hears every rumor on the ship.',
    line: 'What happens in the Vault stays in the Vault, friend. What can I pour you?',
    route: [
      { scene: 'vip', x: 8.93, y: 2.45, pauseMs: 60000, task: 'Tending the Vault Bar' },
    ],
    counterY: 2.08,
  },
  {
    id: 'disco-darlene',
    name: 'Disco Darlene',
    role: 'Promenade Lounge Singer',
    npcRole: 'country',
    avatarIndex: 0,
    walkSheet: 'lady-starlight',
    portraitSrc: '/assets/characters/portraits/portrait-lady-starlight.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-lady-starlight.png',
    hp: 38,
    style: 'High-Note Kick',
    signatureMove: 'Microphone-Stand Spin',
    reward: 55,
    bio: 'Headlines the Promenade Music Stage and warms up beside Cinderella Encore.',
    line: 'Dyn-o-mite! That Cinderella Encore machine’s got a 5×5 groove you can’t beat!',
    route: [
      { scene: 'lounge', x: 7.5, y: 4.4, pauseMs: 35000, task: 'Singing at Promenade Stage' },
      { scene: 'lounge', x: 4.5, y: 4.8, pauseMs: 24000, task: 'Visiting Radio Studio' },
      { scene: 'lounge', x: 4.5, y: 9.5, pauseMs: 24000, task: 'Greeting Lounge Guests' },
      { scene: 'lounge', x: 13.4, y: 8.2, pauseMs: 24000, task: 'Checking Roadtrip Island' },
    ],
  },
  {
    id: 'professor-groove',
    name: 'Professor Groove',
    role: 'Arcade & Shuffle Champ',
    npcRole: 'tech',
    avatarIndex: 1,
    walkSheet: 'dj-smooth-t',
    portraitSrc: '/assets/characters/portraits/portrait-dj-smooth-t.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-dj-smooth-t.png',
    hp: 36,
    style: 'Puzzle-Tile Parry',
    signatureMove: 'Crate-Stack Slam',
    reward: 45,
    bio: 'Calculates slot odds in his head and dominates the Cargo Shuffle table.',
    line: 'Can ya dig it? Cargo Shuffle pays out free Spin Tickets for Super Spins!',
    route: [
      { scene: 'lounge', x: 13.4, y: 8.8, pauseMs: 32000, task: 'Playing Cargo Shuffle' },
      { scene: 'lounge', x: 11.4, y: 4.1, pauseMs: 24000, task: 'Checking Arcade Hall' },
      { scene: 'lounge', x: 4.5, y: 7.2, pauseMs: 24000, task: 'Inspecting Left Bank' },
    ],
  },
  {
    id: 'jive-jimmy',
    name: 'Jive-Time Jimmy',
    role: 'High-Roller Hustler',
    npcRole: 'cowboys',
    avatarIndex: 2,
    walkSheet: 'dj-smooth-t',
    portraitSrc: '/assets/characters/portraits/portrait-dj-smooth-t.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-dj-smooth-t.png',
    hp: 42,
    style: 'alley-cat Hustle',
    signatureMove: 'Platform-Shoe Stomp',
    reward: 60,
    bio: 'Talks a big game from the Boardwalk to Promenade Casino—always ready to throw hands.',
    line: 'Don’t jive me, slick! I’m huntin’ that 5-tier Cinderella Finale!',
    route: [
      { scene: 'boardwalk', x: 7.4, y: 7.1, pauseMs: 35000, task: 'Checking Boardwalk' },
      { scene: 'boardwalk', x: 7.8, y: 5.2, pauseMs: 5000, task: 'Heading to Gangway' },
      { scene: 'corridor', x: 7.8, y: 8.8, pauseMs: 4000, task: 'Entering Ship Corridor' },
      { scene: 'corridor', x: 9.0, y: 5.8, pauseMs: 30000, task: 'Reading Corridor Signs' },
      { scene: 'corridor', x: 9.0, y: 4.9, pauseMs: 5000, task: 'Checking Seafarer Door' },
      { scene: 'casino', x: 9.0, y: 8.9, pauseMs: 4000, task: 'Entering Seafarer Casino' },
      { scene: 'casino', x: 9.9, y: 7.6, pauseMs: 45000, task: 'Admiring Tennessee Talkin’' },
      { scene: 'casino', x: 9.0, y: 9.2, pauseMs: 5000, task: 'Heading to Corridor' },
      { scene: 'corridor', x: 14.5, y: 5.8, pauseMs: 5000, task: 'Heading to Promenade' },
      { scene: 'lounge', x: 9.0, y: 9.2, pauseMs: 4000, task: 'Entering Promenade' },
      { scene: 'lounge', x: 10.4, y: 4.4, pauseMs: 40000, task: 'Touring Promenade' },
      { scene: 'lounge', x: 9.0, y: 9.2, pauseMs: 5000, task: 'Heading Back to Pier' },
    ],
  },
  {
    id: 'kung-fu-carl',
    name: 'Kung-Fu Carl',
    role: 'Velvet Vault Bouncer',
    npcRole: 'sports',
    avatarIndex: 1,
    walkSheet: 'captain-thunder',
    portraitSrc: '/assets/characters/portraits/portrait-captain-thunder.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-captain-thunder.png',
    hp: 46,
    style: '70s Dojo Karate',
    signatureMove: 'Flying Tiger Chop',
    reward: 70,
    bio: 'Guards the Velvet Vault VIP door in the West Corridor—beat him, or win a Tier 3 bonus on any machine, to get inside!',
    line: 'Hold it, cat! Beat me in a friendly spar or win a Tier 3 bonus on any machine to enter The Velvet Vault!',
    route: [
      { scene: 'corridor', x: 2.35, y: 5.8, pauseMs: 60000, task: 'Guarding Velvet Vault Door' },
    ],
  },
  {
    id: 'sassy-mae',
    name: 'Sassy Mae',
    role: 'Boardwalk Words Champ',
    npcRole: 'host',
    avatarIndex: 0,
    walkSheet: 'foxy-circuit',
    portraitSrc: '/assets/characters/portraits/portrait-foxy-circuit.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-foxy-circuit.png',
    hp: 35,
    style: 'Quick-Wit Slap',
    signatureMove: 'Crossword Counter',
    reward: 45,
    bio: 'Holds the all-time Boardwalk Words streak and loves a good espresso at the Bar.',
    line: 'Spell it out, honey—Boardwalk Words’ll hook you up with free Spin Tickets!',
    route: [
      { scene: 'boardwalk', x: 5.2, y: 7.1, pauseMs: 28000, task: 'Playing Boardwalk Words' },
      { scene: 'boardwalk', x: 7.4, y: 5.4, pauseMs: 4500, task: 'Heading to Gangway' },
      { scene: 'corridor', x: 9.0, y: 6.2, pauseMs: 25000, task: 'Walking Corridor' },
      { scene: 'corridor', x: 9.0, y: 4.9, pauseMs: 4500, task: 'Checking Seafarer Door' },
      { scene: 'casino', x: 12.8, y: 3.7, pauseMs: 32000, task: 'Visiting Seafarer Bar' },
      { scene: 'casino', x: 7.6, y: 9.2, pauseMs: 4500, task: 'Heading Down to Pier' },
    ],
  },
  {
    id: 'misty-shades',
    name: 'Misty Shades',
    role: 'VIP Cruiser',
    npcRole: 'crew',
    avatarIndex: 3,
    walkSheet: 'velvet-vanessa',
    portraitSrc: '/assets/characters/portraits/portrait-velvet-vanessa.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-velvet-vanessa.png',
    hp: 40,
    style: 'Cool-Cat Dodge',
    signatureMove: 'Sunburst Backhand',
    reward: 55,
    bio: 'Tours every single deck on the S.S. Golden Groove, never taking off her amber shades.',
    line: 'Outta sight! This floating casino’s got more groove than a Saturday night soul train.',
    route: [
      { scene: 'boardwalk', x: 13.0, y: 9.8, pauseMs: 45000, task: 'Enjoying Sea Breeze' },
      { scene: 'boardwalk', x: 7.6, y: 5.2, pauseMs: 5000, task: 'Heading to Gangway' },
      { scene: 'corridor', x: 11.5, y: 5.8, pauseMs: 35000, task: 'Browsing Corridor' },
      { scene: 'corridor', x: 14.5, y: 5.8, pauseMs: 5000, task: 'Heading to Promenade' },
      { scene: 'lounge', x: 5.0, y: 9.4, pauseMs: 65000, task: 'Listening to Stage' },
      { scene: 'lounge', x: 9.0, y: 9.2, pauseMs: 5000, task: 'Heading to Seafarer' },
      { scene: 'casino', x: 4.0, y: 6.5, pauseMs: 75000, task: 'Checking Seafarer Slots' },
      { scene: 'casino', x: 9.0, y: 4.2, pauseMs: 5000, task: 'Heading to Observation Deck' },
      { scene: 'deck', x: 5.0, y: 6.5, pauseMs: 75000, task: 'Stargazing on Deck' },
      { scene: 'deck', x: 9.0, y: 9.0, pauseMs: 5000, task: 'Heading Downstairs' },
    ],
  },
  {
    id: 'slick-rickshaw',
    name: 'Slick Rickshaw',
    role: 'Deck Lookout',
    npcRole: 'harbor',
    avatarIndex: 2,
    walkSheet: 'sailor-sam',
    portraitSrc: '/assets/characters/portraits/portrait-sailor-sam.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-sailor-sam.png',
    hp: 42,
    style: 'Sea-Leg Sway',
    signatureMove: 'Lookout Lunge',
    reward: 60,
    bio: 'Keeps watch on the Observation Deck and sneaks downstairs for a quick spin.',
    line: 'All clear on the Atlantic, boss—except for those shady Square Syndicate cats!',
    route: [
      { scene: 'deck', x: 12.5, y: 6.5, pauseMs: 45000, task: 'Scanning Horizon' },
      { scene: 'deck', x: 4.5, y: 6.5, pauseMs: 25000, task: 'Checking Port Rail' },
      { scene: 'deck', x: 9.0, y: 8.8, pauseMs: 5000, task: 'Heading Downstairs' },
      { scene: 'casino', x: 9.0, y: 4.2, pauseMs: 45000, task: 'Checking Beacon' },
      { scene: 'casino', x: 7.8, y: 9.2, pauseMs: 5000, task: 'Heading to Corridor' },
      { scene: 'corridor', x: 7.0, y: 5.8, pauseMs: 35000, task: 'Walking Corridor' },
    ],
  },
  {
    id: 'lucky-larry',
    name: 'Lucky Larry',
    role: 'Nervous Dice Roller',
    npcRole: 'host',
    avatarIndex: 0,
    walkSheet: 'lucky-larry',
    portraitSrc: '/assets/characters/portraits/portrait-lucky-larry.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-lucky-larry.png',
    hp: 32,
    style: 'Rabbit-Foot Flurry',
    signatureMove: 'Four-Leaf Haymaker',
    reward: 45,
    bio: 'Always sweating over the next roll, clutching his lucky clover.',
    line: 'Whoa, easy there, Jack! My clover’s workin’ overtime tonight!',
    route: [
      { scene: 'casino', x: 4.1, y: 5.5, pauseMs: 30000, task: 'Sweating the Dice Table' },
      { scene: 'casino', x: 6.5, y: 3.6, pauseMs: 25000, task: 'Checking North Pit' },
    ],
  },
  {
    id: 'roulette-rita',
    name: 'Roulette Rita',
    role: 'High-Stakes Dealer',
    npcRole: 'crew',
    avatarIndex: 3,
    walkSheet: 'roulette-rita',
    portraitSrc: '/assets/characters/portraits/portrait-roulette-rita.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-roulette-rita.png',
    hp: 40,
    style: 'Wheel-Spin Snap',
    signatureMove: 'Ivory-Ball Flick',
    reward: 60,
    bio: 'Spins the high-stakes roulette wheel with effortless precision.',
    line: 'Place your bets, sugar—no jive at the red-and-black wheel!',
    route: [
      { scene: 'casino', x: 13.8, y: 6.2, pauseMs: 32000, task: 'Dealing High-Stakes Wheel' },
      { scene: 'casino', x: 13.8, y: 4.4, pauseMs: 24000, task: 'Checking Bar Orders' },
    ],
  },
  {
    id: 'dice-duke',
    name: 'Dice-Rolling Duke',
    role: 'Craps Pit Boss',
    npcRole: 'harbor',
    avatarIndex: 1,
    walkSheet: 'dice-duke',
    portraitSrc: '/assets/characters/portraits/portrait-dice-duke.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-dice-duke.png',
    hp: 44,
    style: 'Cane-Tap Counter',
    signatureMove: 'Boxcar Uppercut',
    reward: 65,
    bio: 'Dapper pit boss keeping the craps pit sharp and square.',
    line: 'Keep it classy, cat. Seven-eleven, we’re all winners tonight!',
    route: [
      { scene: 'casino', x: 11.4, y: 3.6, pauseMs: 32000, task: 'Working the Craps Pit' },
      { scene: 'casino', x: 6.4, y: 3.6, pauseMs: 26000, task: 'Checking Table Odds' },
    ],
  },
  {
    id: 'velvet-vanessa',
    name: 'Velvet Vanessa',
    role: 'VIP Concierge',
    npcRole: 'country',
    avatarIndex: 3,
    walkSheet: 'velvet-vanessa',
    portraitSrc: '/assets/characters/portraits/portrait-velvet-vanessa.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-velvet-vanessa.png',
    hp: 38,
    style: 'Clipboard-Fu',
    signatureMove: 'VIP-List Slap',
    reward: 55,
    bio: 'Welcomes high-rollers in the Grand Corridor with a feathered headband.',
    line: 'Welcome aboard the S.S. Golden Groove, darling—your name’s at the top!',
    route: [
      { scene: 'corridor', x: 6.0, y: 5.8, pauseMs: 30000, task: 'Welcoming VIP Rollers' },
      { scene: 'corridor', x: 12.5, y: 5.8, pauseMs: 30000, task: 'Checking East Wing' },
    ],
  },
  {
    id: 'coin-charlie',
    name: 'Coin-Cup Charlie',
    role: 'Veteran Slot Regular',
    npcRole: 'harbor',
    avatarIndex: 2,
    walkSheet: 'coin-charlie',
    portraitSrc: '/assets/characters/portraits/portrait-coin-charlie.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-coin-charlie.png',
    hp: 34,
    style: 'Bucket-Swing',
    signatureMove: 'Token-Cup Bash',
    reward: 45,
    bio: 'Never leaves the Promenade slot banks without his trusty bucket of tokens.',
    line: 'Been spinnin’ these reels since ’72, kid—stick with Free Play and have a ball!',
    route: [
      { scene: 'lounge', x: 4.5, y: 7.2, pauseMs: 32000, task: 'Hoarding Slot Tokens' },
      { scene: 'lounge', x: 4.5, y: 10.1, pauseMs: 28000, task: 'Checking Lower Bank' },
    ],
  },
  {
    id: 'sailor-sam',
    name: 'Sailor Sam',
    role: 'Pier & Deck Storyteller',
    npcRole: 'harbor',
    avatarIndex: 1,
    walkSheet: 'sailor-sam',
    portraitSrc: '/assets/characters/portraits/portrait-sailor-sam.png',
    brawlCutoutSrc: '/assets/characters/brawl/brawl-sailor-sam.png',
    hp: 42,
    style: 'Sea-Dog Hook',
    signatureMove: 'Pipe-Smoke Jab',
    reward: 55,
    bio: 'Shares tall tales of the Atlantic from the Boardwalk pier to the Observation Deck.',
    line: 'Ahoy, cool cat! Keep your eyes on the horizon and your hands ready!',
    route: [
      // Kept well away from (9, 9), where a new player starts
      { scene: 'boardwalk', x: 5.0, y: 9.6, pauseMs: 35000, task: 'Sharing Seafarer Tales' },
      { scene: 'boardwalk', x: 7.0, y: 6.0, pauseMs: 25000, task: 'Watching the Gangway' },
    ],
  },
];

const WALK_SPEED = 0.95; // tiles per second
const npcClocks = SHIP_NPCS.map((_, idx) => idx * 14500);
const npcWalkClocks = SHIP_NPCS.map(() => 0);

function evalNpcAt(npc, idx, clockMs, scene, playerPos) {
  const stops = npc.route;
  if (!stops?.length) return null;

  const segments = [];
  let totalMs = 0;
  for (let i = 0; i < stops.length; i++) {
    const cur = stops[i];
    const next = stops[(i + 1) % stops.length];
    const pauseMs = cur.pauseMs ?? 20000;
    const dist = cur.scene === next.scene ? Math.hypot(next.x - cur.x, next.y - cur.y) : 0;
    const walkMs = dist > 0.05 ? Math.round((dist / WALK_SPEED) * 1000) : 400;
    segments.push({ cur, next, pauseMs, walkMs, startMs: totalMs });
    totalMs += pauseMs + walkMs;
  }

  const t = ((clockMs % totalMs) + totalMs) % totalMs;
  const seg = segments.find(s => t >= s.startMs && t < s.startMs + s.pauseMs + s.walkMs) ?? segments[0];
  const localT = t - seg.startMs;

  let x = seg.cur.x;
  let y = seg.cur.y;
  let curScene = seg.cur.scene;
  let facing = 'down';
  let task = seg.cur.task;
  let isMoving = false;

  if (localT > seg.pauseMs) {
    if (seg.cur.scene === seg.next.scene) {
      const p = Math.min(1, (localT - seg.pauseMs) / seg.walkMs);
      x = seg.cur.x + (seg.next.x - seg.cur.x) * p;
      y = seg.cur.y + (seg.next.y - seg.cur.y) * p;
      const dx = seg.next.x - seg.cur.x;
      const dy = seg.next.y - seg.cur.y;
      if (Math.hypot(dx, dy) > 0.05) facing = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'right' : 'left') : (dy >= 0 ? 'down' : 'up');
      isMoving = p < 1 && Math.hypot(dx, dy) > 0.05; // someone with one stop just stands there
    } else {
      curScene = seg.next.scene;
      x = seg.next.x;
      y = seg.next.y;
      task = seg.next.task;
    }
  }

  if (curScene !== scene) return null;

  let nearPlayer = false;
  if (playerPos) {
    const pdx = playerPos.x - x;
    const pdy = playerPos.y - y;
    if (Math.hypot(pdx, pdy) < 2.0) {
      nearPlayer = true;
      isMoving = false;
      facing = Math.abs(pdx) >= Math.abs(pdy) ? (pdx >= 0 ? 'right' : 'left') : (pdy >= 0 ? 'down' : 'up');
    }
  }

  return { ...npc, x, y, facing, task, nearPlayer, isMoving, walkStep: Math.floor(npcWalkClocks[idx] / 140) };
}

export function stepSceneNpcs(scene, dtMs, playerPos = null) {
  const candidates = [];
  for (let idx = 0; idx < SHIP_NPCS.length; idx++) {
    const res = evalNpcAt(SHIP_NPCS[idx], idx, npcClocks[idx], scene, null);
    if (res) candidates.push({ idx, res });
  }

  let closestIdx = -1;
  let closestDist = 1.65;
  if (playerPos) {
    for (const { idx, res } of candidates) {
      const d = Math.hypot(playerPos.x - res.x, playerPos.y - res.y);
      if (d < closestDist) {
        closestDist = d;
        closestIdx = idx;
      }
    }
  }

  const active = [];
  for (let idx = 0; idx < SHIP_NPCS.length; idx++) {
    const npc = SHIP_NPCS[idx];
    if (idx !== closestIdx) {
      npcClocks[idx] += Math.max(0, dtMs);
    }
    const updated = evalNpcAt(npc, idx, npcClocks[idx], scene, null);
    if (!updated) continue;
    if (idx === closestIdx && playerPos) {
      const pdx = playerPos.x - updated.x;
      const pdy = playerPos.y - updated.y;
      updated.nearPlayer = true;
      updated.isMoving = false;
      updated.facing = Math.abs(pdx) >= Math.abs(pdy) ? (pdx >= 0 ? 'right' : 'left') : (pdy >= 0 ? 'down' : 'up');
    } else if (updated.isMoving) {
      npcWalkClocks[idx] += Math.max(0, dtMs);
      updated.walkStep = Math.floor(npcWalkClocks[idx] / 140);
    }
    active.push(updated);
  }
  return active;
}

export function getActiveSceneNpcs(scene, timestamp, playerPos = null) {
  const active = [];
  for (let idx = 0; idx < SHIP_NPCS.length; idx++) {
    const res = evalNpcAt(SHIP_NPCS[idx], idx, timestamp + idx * 14500, scene, playerPos);
    if (res) active.push(res);
  }
  return active;
}
