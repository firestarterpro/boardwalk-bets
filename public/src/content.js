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

export const CABINET_RULES = {
  grids:[{id:'classic',columns:3,rows:3},{id:'tower',columns:3,rows:5},{id:'grand-tower',columns:5,rows:5}],
  orientations:['landscape','portrait'],
  baseMatch:'three identical symbols on an eligible straight line',
  awardOrder:['scatter feature','wild substituted line','ordinary line'],
  overlap:'Each winning line pays once. A cell may contribute to multiple distinct lines.',
  recovery:'Commit the outcome and feature before presentation. Settle each stable award ID once.',
};
