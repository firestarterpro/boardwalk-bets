export const CAMPAIGN = [
  { id:'americana', name:'Harbor Lights', theme:'Americana and tall ships', symbol:'⚓', story:'A failed departure signal brings the host’s invitation. Recover the missing route marker and help the harbor crew find the ship’s true course.', tiers:['Light the pier','Choose a route marker','Restore the signal lamp','Open the captain’s chart','Send the harbor message'] },
  { id:'space', name:'Mission Control', theme:'NASA and space', symbol:'🚀', story:'A beacon interrupts a routine watch. Crew checklists and mission notes reveal a signal that should not be there.', tiers:['Power the console','Choose a telemetry band','Align the antenna','Decode the return signal','Send the mission reply'] },
  { id:'technology', name:'Signal & Spark', theme:'AI and technology', symbol:'✨', story:'A helpful station has saved fragments of the ship’s log. Sort the useful records from noise to trace the diverted route.', tiers:['Wake the archive','Select a clear prompt','Restore the index','Rebuild the signal path','Reveal the transmitter'] },
  { id:'sports', name:'Starboard Showdown', theme:'General sports', symbol:'🏆', story:'A photo finish hides a clue in its timing strip. Follow the replay frames to find who changed the course display.', tiers:['Open the replay booth','Pick the finish frame','Restore the scoreboard','Trace the timing wire','Reveal the edited marker'] },
  { id:'cowboys', name:'Sunday at Sea', theme:'Dallas Cowboys', symbol:'⭐', story:'A game day radio log contains a coded message. The contact who recorded it knows why the closed deck was sealed.', tiers:['Tune the radio','Choose a play call','Restore the broadcast','Follow the signal route','Find the caller'] },
  { id:'country', name:'Starlight & Song', theme:'Dolly Parton, country and older stars', symbol:'🎸', story:'A familiar melody carries the missing crew member’s answer. Reassemble the songbook pages to reach the last passage.', tiers:['Find the songbook','Choose a chorus','Restore the stage lights','Follow the melody','Open the finale passage'] },
];

export const THEMES = [
  ...CAMPAIGN.map(({id,name,theme})=>({id,name,theme,core:true})),
  {id:'internet',name:'Good News Travels',theme:'Internet and social trends',core:false},
  {id:'entertainment',name:'Marquee Memories',theme:'Movies, music, television and games',core:false},
  {id:'garden',name:'Seaside Garden',theme:'Recipient-appropriate original theme',core:false},
  {id:'roadtrip',name:'Great American Road Trip',theme:'Recipient-appropriate original theme',core:false},
];

export const STORY = [
  {id:'invitation',title:'The Invitation',active:'Ask the host to inspect the failed departure display.',passive:'Read the host’s saved note beside the display.',unlock:'Restore the first passage and meet the route keeper.'},
  {id:'marker',title:'The Missing Marker',active:'Compare recovered markers with the ship chart.',passive:'Use the route keeper’s default chart notes.',unlock:'Find evidence contradicting the displayed route.'},
  {id:'false-route',title:'The False Route',active:'Relight the beacon and compare its bearing.',passive:'Follow the recorded bearing in the journal.',unlock:'Discover the deliberate diversion.'},
  {id:'transmitter',title:'The Transmitter',active:'Trace the recovery signal through the sealed deck.',passive:'Read the technician’s recovered service note.',unlock:'Locate the message-sending device.'},
  {id:'reply',title:'The Reply',active:'Choose a contact to decode the distress call.',passive:'Use the host’s default contact and decode.',unlock:'Identify the closed section and crew member.'},
  {id:'finale',title:'The Missing Crew Member',active:'Follow the clues and hear the crew member’s account.',passive:'Review the complete clue log and recorded account.',unlock:'Restore the route and keep every cabinet replayable.'},
];

export const PRIZE_LADDER = [
  {id:'first-light',title:'First Light',prize:50,active:'Choose a lit porthole.',passive:'Reveal the center porthole.'},
  {id:'signal-pattern',title:'Signal Pattern',prize:100,active:'Select one of three scoring patterns.',passive:'Use the three-row line.'},
  {id:'supply-crate',title:'Supply Crate',prize:150,active:'Choose a supply crate.',passive:'Open the marked crate.'},
  {id:'wild-beacon',title:'Wild Beacon',prize:250,active:'Place a wild beacon on one reel.',passive:'Place it on the center reel.'},
  {id:'grand-voyage',title:'Grand Voyage',prize:500,active:'Choose the final route and reveal the vault.',passive:'Take the safe route and reveal the vault.'},
];

export const CORE_FEATURES = {
  harbor: [
    ['Light the Pier', 'Choose a porthole', 'Open the harbor office', 'ticket'],
    ['Route Markers', 'Follow the red marker', 'Follow the white marker', 'diagonal'],
    ['Signal Lamp', 'Relight the tower', 'Light the lower deck', 'wild'],
    ['Captain’s Chart', 'Trace the coastal route', 'Trace the open-water route', 'double'],
    ['Harbor Vault', 'Send the harbor message', 'Signal the pilot boat', 'ticket'],
  ],
  starboard: [
    ['Replay Booth', 'Pick the sideline replay', 'Pick the overhead replay', 'double'],
    ['Photo Finish', 'Review the finish frame', 'Review the timing strip', 'ticket'],
    ['Scoreboard Surge', 'Light the home board', 'Light the visitor board', 'wild'],
    ['Timing Wire', 'Trace the north cable', 'Trace the south cable', 'double'],
    ['Overtime Trophy', 'Open the trophy case', 'Open the team locker', 'ticket'],
  ],
  mission: [
    ['Power the Console', 'Use solar power', 'Use backup power', 'ticket'],
    ['Telemetry Band', 'Tune the relay', 'Tune the antenna', 'diagonal'],
    ['Antenna Alignment', 'Point to the moon', 'Point toward the relay', 'wild'],
    ['Return Signal', 'Decode the short pulse', 'Decode the long pulse', 'double'],
    ['Mission Reply', 'Transmit from the console', 'Transmit from the dish', 'ticket'],
  ],
  signal: [
    ['Wake the Archive', 'Open the portrait archive', 'Open the audio archive', 'ticket'],
    ['Select a Prompt', 'Sort by topic', 'Sort by date', 'wild'],
    ['Restore the Index', 'Follow the directory', 'Follow the checksum', 'diagonal'],
    ['Signal Path', 'Restore the primary node', 'Restore the spare node', 'double'],
    ['Transmitter Vault', 'Open the service vault', 'Open the relay cabinet', 'wild'],
  ],
  sunday: [
    ['Tune the Radio', 'Listen to the booth', 'Listen to the sideline', 'ticket'],
    ['Call the Play', 'Call a crossing route', 'Call a deep route', 'diagonal'],
    ['Restore the Broadcast', 'Patch in the announcer', 'Patch in the field mic', 'wild'],
    ['Follow the Signal', 'Check the locker room', 'Check the press box', 'double'],
    ['Find the Caller', 'Review the postgame tape', 'Review the pregame tape', 'ticket'],
  ],
  starlight: [
    ['Open the Songbook', 'Start with an old ballad', 'Start with an upbeat tune', 'ticket'],
    ['Choose the Chorus', 'Sing the chorus', 'Play the instrumental', 'double'],
    ['Stage Lights', 'Raise the spotlights', 'Raise the footlights', 'wild'],
    ['Follow the Melody', 'Trace the harmony', 'Trace the fiddle part', 'diagonal'],
    ['Finale Encore', 'Encore on the main stage', 'Encore on the upper deck', 'ticket'],
  ],
};

export const BONUS_EFFECTS = Object.freeze({
  ticket: '1 Spin Ticket', wild: 'a wild on your next spin',
  diagonal: 'diagonal scoring on your next spin', double: 'double line prizes on your next spin',
});

export const EXPANSION_CABINETS = {
  internet: { id:'internet', title:'Good News Travels', kicker:'INTERNET & SOCIAL', subtitle:'Match an uplifting signal.', symbols:['💌','📣','📷','🌈','💬'], diagonals:true, vertical:true },
  entertainment: { id:'entertainment', title:'Marquee Memories', kicker:'MOVIES · MUSIC · TV · GAMES', subtitle:'Give the classics another round.', symbols:['🎬','🎙️','📺','🎮','🎟️'], diagonals:true },
  garden: { id:'garden', title:'Seaside Garden', kicker:'FLOWERS & WILDLIFE', subtitle:'Grow a match along a row or down a column.', symbols:['🌻','🦋','🌷','🐝','🌿'], vertical:true },
  roadtrip: { id:'roadtrip', title:'Great American Road Trip', kicker:'ROADSIDE CLASSICS', subtitle:'Take the scenic route to a match.', symbols:['🚙','🗺️','⛽','🏞️','📍','🌵'], vertical:true, diagonals:true, lineBonus:2 },
  tallships: { id:'tallships', theme:'americana', title:'Tall Ship Signal', kicker:'AMERICANA · MARITIME', subtitle:'Three flags anywhere earn a signal prize.', symbols:['🚩','⚓','⛵','🧭','🌊','🪢'], scatter:'🚩' },
  moon: { id:'moon', theme:'space', title:'Moon Relay', kicker:'SPACE · LUNAR RELAY', subtitle:'A relay wild lands in a different cell on each spin.', symbols:['🌙','🔭','🪐','🚀','🛰️','🌌'], wild:true, vertical:true },
  synth: { id:'synth', theme:'technology', title:'Portrait Lab', kicker:'AI · CREATIVE STUDIO', subtitle:'Match in any direction. A full row or column pays extra.', symbols:['🖼️','🖌️','🤖','🎛️','📷','🖥️'], diagonals:true, vertical:true, fullLine:true },
  track: { id:'track', theme:'sports', title:'Finish Line', kicker:'SPORTS · TRACK', subtitle:'Horizontal matches clear once and make room for a second result.', symbols:['🏁','👟','🏅','⏱️','🎽','🎉'], cascade:true },
  rivalry: { id:'rivalry', theme:'cowboys', title:'Sunday Rivalry', kicker:'DALLAS · SUNDAY FOOTBALL', subtitle:'Find diagonal lines and collect helmets anywhere.', symbols:['🏈','⭐','🏟️','🏆','⛑️','🎙️'], diagonals:true, scatter:'⛑️' },
  radio: { id:'radio', theme:'country', title:'Country Radio', kicker:'COUNTRY · RADIO YEARS', subtitle:'Match down the columns. A monochrome column wins an encore prize.', symbols:['📻','🎸','🎵','🎙️','💿','🎚️'], vertical:true, fullLine:true },
  keepsakes: { id:'keepsakes', theme:'internet', title:'Keepsake Feed', kicker:'INTERNET · NOSTALGIA', subtitle:'Find three keepsakes anywhere or match them across a row.', symbols:['💾','📼','📱','📚','💌','📸'], scatter:'💾', scatterUnit:5 },
  arcade: { id:'arcade', theme:'entertainment', title:'High Score Arcade', kicker:'ENTERTAINMENT · CLASSIC GAMES', subtitle:'Matched lines clear once, and new symbols drop into place.', symbols:['🕹️','👾','🧩','🎮','💎','🚀'], vertical:true, cascade:true },
  butterfly: { id:'butterfly', theme:'garden', title:'Butterfly Conservatory', kicker:'GARDEN · POLLINATORS', subtitle:'A roaming wild helps on diagonals, and three butterflies award a prize.', symbols:['🦋','🌼','🍃','🐝','🌻','🌺'], wild:true, diagonals:true, scatter:'🦋' },
  motel: { id:'motel', theme:'roadtrip', title:'Neon Motor Inn', kicker:'ROAD TRIP · ROADSIDE MOTELS', subtitle:'Full lines win a neon bonus, and a roaming wild helps complete one.', symbols:['🏨','🛎️','🚘','🗝️','🌙','⛽'], wild:true, fullLine:true },
};

export const VENUES = {
  boardwalk: { name:'Atlantic Boardwalk', x:9, y:9 },
  casino: { name:'Seafarer Casino', x:9, y:9 },
  lounge: { name:'Promenade Casino', x:9, y:9 },
  deck: { name:'Observation Deck', x:9, y:9 },
};

export const STORY_SCENES = [
  ['The host points to a departure display frozen on the same signal. The emergency switch relights it, and the route keeper opens the passage.', 'The host’s note marks the emergency switch. You relight the display and the route keeper opens the passage.'],
  ['The route keeper lays out both markers. The recovered marker leads east, while the display insists the ship is headed west.', 'The keeper’s annotated chart records both bearings. The recovered marker contradicts the departure display.'],
  ['The beacon comes back on and illuminates a second set of bearings. Someone had deliberately entered a false route.', 'The journal’s recorded bearing matches the relit beacon. The second bearing shows the diversion was deliberate.'],
  ['Your investigation earns a recovery feature. Follow the pulse to a locked cabinet and open it to recover the transmitter.', 'Your investigation earns a recovery feature. The technician’s service note gives the cabinet location and key. Inside is the transmitter.'],
  ['The contact listens to the recording, decodes the distress call, and points you toward the sealed observation deck.', 'The host’s radio contact decodes the recorded call and identifies the sealed observation deck.'],
  ['You find the missing crew member on the observation deck. She diverted the ship away from a damaged marker and sealed the deck when the backup transmitter failed. You repair the route together.', 'The crew member’s recorded account describes the damaged marker and failed transmitter. You find her on the observation deck and restore the route together.'],
];

export const CABINET_RULES = {
  grids:[{id:'classic',columns:3,rows:3},{id:'tower',columns:3,rows:5},{id:'grand-tower',columns:5,rows:5}],
  orientations:['landscape','portrait'],
  baseMatch:'three identical symbols on an eligible straight line',
  awardOrder:['ordinary line'],
  overlap:'Each winning line pays once. A cell may contribute to multiple distinct lines.',
  recovery:'Commit the outcome and feature before presentation. Settle each stable award ID once.',
};

// Rows follow Classic, Tower, Grand Tower. Columns follow Easy Win, Super Bonus, Casino Real Feel.
export const PAYOUT_SCALES = {
  harbor: [[1.765,1.709,1.344],[1.030,.997,.801],[.303,.294,.250]],
  starboard: [[.989,.958,.795],[.445,.431,.354],[.137,.133,.106]],
  mission: [[1.758,1.702,1.339],[1.022,.990,.804],[.307,.298,.251]],
  signal: [[1.759,1.703,1.309],[1.022,.990,.807],[.304,.294,.246]],
  sunday: [[1.718,1.664,1.330],[1.002,.970,.792],[.304,.295,.242]],
  starlight: [[1.769,1.713,1.295],[1.038,1.005,.808],[.308,.299,.246]],
  internet: [[1.003,.971,.773],[.378,.366,.302],[.149,.144,.114]],
  entertainment: [[1.603,1.552,1.279],[.730,.707,.543],[.221,.214,.170]],
  garden: [[1.354,1.311,1.069],[.557,.539,.434],[.243,.235,.189]],
  roadtrip: [[.764,.740,.580],[.281,.272,.217],[.111,.108,.084]],
  tallships: [[.443,.467,.956],[.207,.218,.375],[.110,.116,.158]],
  moon: [[.865,.838,.555],[.454,.440,.305],[.247,.239,.170]],
  synth: [[.859,.866,.761],[.465,.458,.371],[.219,.213,.165]],
  track: [[3.948,3.824,2.908],[2.315,2.242,1.745],[.658,.637,.511]],
  rivalry: [[1.145,1.162,.769],[.427,.437,.298],[.156,.159,.117]],
  radio: [[1.030,1.045,.928],[.629,.624,.524],[.367,.356,.282]],
  keepsakes: [[.306,.324,.680],[.150,.159,.264],[.089,.094,.121]],
  arcade: [[1.857,1.798,1.332],[.737,.714,.541],[.298,.289,.226]],
  butterfly: [[.389,.400,.496],[.177,.183,.230],[.083,.085,.091]],
  motel: [[.895,.908,.704],[.685,.695,.574],[.503,.488,.354]],
};
