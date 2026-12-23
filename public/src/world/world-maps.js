// Map-aware 3:2 (18x12) world geometry, deliberate collision, 20 physical cabinet bays,
// aligned story landmarks, and lightweight deterministic ambient NPCs.

export const WORLD_COLS = 18;
export const WORLD_ROWS = 12;

export function fitWorldRect(width, height) {
  const targetRatio = WORLD_COLS / WORLD_ROWS; // 3:2
  let w = width;
  let h = width / targetRatio;
  if (h > height) {
    h = height;
    w = height * targetRatio;
  }
  const x = (width - w) / 2;
  const y = (height - h) / 2;
  return { x, y, w, h, unit: w / WORLD_COLS };
}

// Per-scene walkable rectangles (union of rects) and solid obstacle rectangles.
// Coordinates are in 18x12 tile space matching the 600x400 (3:2) v2 world art.
export const WORLD_ZONES = {
  boardwalk: {
    walkable: [
      { x1: 6.2, y1: 4.8, x2: 11.8, y2: 11.6 }, // Central pier & lower dock
      { x1: 8.1, y1: 3.3, x2: 9.9, y2: 4.9 },  // Ship gangway
      { x1: 0.6, y1: 6.7, x2: 17.4, y2: 7.5 },  // Upper boardwalk promenade
      { x1: 0.6, y1: 9.3, x2: 17.4, y2: 10.2 }, // Lower boardwalk promenade
    ],
    obstacles: [],
  },
  corridor: {
    walkable: [
      { x1: 1.0, y1: 4.8, x2: 17.0, y2: 6.9 },  // Main horizontal red-carpet corridor
      { x1: 8.0, y1: 3.3, x2: 10.0, y2: 4.9 },  // North Seafarer Casino doorway
      { x1: 8.0, y1: 6.9, x2: 10.0, y2: 11.4 }, // South gangway stairs
    ],
    obstacles: [
      { x1: 7.1, y1: 4.0, x2: 7.9, y2: 5.1 },   // Left velvet stanchion
      { x1: 10.1, y1: 4.0, x2: 10.9, y2: 5.1 }, // Right velvet stanchion
    ],
  },
  casino: {
    walkable: [
      { x1: 2.9, y1: 2.9, x2: 15.1, y2: 9.9 },  // Main Seafarer Casino floor
      { x1: 8.1, y1: 9.8, x2: 9.9, y2: 11.2 },  // South corridor doorway
      { x1: 0.6, y1: 5.4, x2: 3.1, y2: 6.0 },   // Left-top alcove front
      { x1: 0.6, y1: 7.3, x2: 3.1, y2: 7.9 },   // Left-mid alcove front
      { x1: 0.6, y1: 9.3, x2: 3.1, y2: 9.95 },  // Left-bot alcove front
      { x1: 14.9, y1: 5.4, x2: 17.4, y2: 6.0 }, // Right-top alcove front
      { x1: 14.9, y1: 7.3, x2: 17.4, y2: 7.9 }, // Right-mid alcove front
      { x1: 14.9, y1: 9.3, x2: 17.4, y2: 9.95 }, // Right-bot alcove front
    ],
    obstacles: [
      { x1: 4.9, y1: 4.2, x2: 7.9, y2: 8.7 },    // Left blackjack tables + brass railing
      { x1: 10.1, y1: 4.2, x2: 13.1, y2: 8.7 },  // Right roulette table + brass railing
      { x1: 8.55, y1: 5.55, x2: 9.45, y2: 6.20 }, // Tennessee Talkin' centerpiece pedestal
      { x1: 7.1, y1: 2.6, x2: 8.1, y2: 3.3 },    // Harbor Beacon pedestal
      { x1: 12.2, y1: 2.6, x2: 15.1, y2: 3.4 },  // Bar counter & stools
    ],
  },
  lounge: {
    walkable: [
      { x1: 0.6, y1: 3.4, x2: 17.4, y2: 10.6 }, // Promenade Casino main floor
      { x1: 8.0, y1: 10.5, x2: 10.0, y2: 11.5 }, // South entrance
    ],
    obstacles: [
      { x1: 5.7, y1: 4.9, x2: 8.1, y2: 8.5 },   // Center-left 6-machine island
      { x1: 10.0, y1: 5.2, x2: 12.9, y2: 7.4 },  // Center-right table 1
      { x1: 13.8, y1: 5.2, x2: 16.9, y2: 7.4 },  // Center-right table 2
      { x1: 0.6, y1: 5.0, x2: 3.9, y2: 6.4 },   // Left-upper slot bank body
      { x1: 0.6, y1: 8.2, x2: 3.5, y2: 9.5 },   // Left-lower slot bank body
      { x1: 14.5, y1: 8.2, x2: 17.4, y2: 9.5 }, // Right-lower slot bank body
      { x1: 7.5, y1: 2.2, x2: 10.5, y2: 3.3 },  // Upper-center stage platform
    ],
  },
  deck: {
    walkable: [
      { x1: 1.4, y1: 2.2, x2: 16.6, y2: 10.6 }, // Observation Deck
    ],
    obstacles: [
      { x1: 8.2, y1: 3.6, x2: 9.8, y2: 4.6 },   // Observation Helm
    ],
  },
  vip: {
    walkable: [
      { x1: 2.2, y1: 3.0, x2: 15.8, y2: 9.8 },  // Velvet Vault speakeasy floor
      { x1: 15.6, y1: 4.8, x2: 17.2, y2: 6.8 }, // East corridor doorway
    ],
    obstacles: [
      { x1: 7.0, y1: 6.1, x2: 11.0, y2: 8.0 },   // The big roulette wheel, as three slabs of a circle
      { x1: 7.6, y1: 5.45, x2: 10.4, y2: 8.65 },
      { x1: 8.2, y1: 5.1, x2: 9.8, y2: 9.0 },
      { x1: 12.75, y1: 7.5, x2: 15.25, y2: 8.8 }, // Blackjack table
      { x1: 6.5, y1: 2.6, x2: 11.3, y2: 3.2 },   // Bar stools
    ],
  },
  emporium: {
    walkable: [
      { x1: 3.4, y1: 4.4, x2: 14.6, y2: 10.2 }, // Pier Souvenir Emporium floor
      { x1: 8.0, y1: 9.8, x2: 10.0, y2: 11.4 }, // South boardwalk exit
    ],
    obstacles: [],
  },
  boutique: {
    walkable: [
      { x1: 3.4, y1: 4.4, x2: 14.6, y2: 10.2 }, // Pier Boutique floor
      { x1: 8.0, y1: 9.8, x2: 10.0, y2: 11.4 }, // South boardwalk exit
    ],
    obstacles: [],
  },
};

const FOOT_HW = 0.26;
const FOOT_HH = 0.18;

function rectContainsPoint(r, px, py) {
  return px >= r.x1 && px <= r.x2 && py >= r.y1 && py <= r.y2;
}

function rectsOverlap(ax1, ay1, ax2, ay2, r) {
  return ax1 < r.x2 && ax2 > r.x1 && ay1 < r.y2 && ay2 > r.y1;
}

export function canStandAt(scene, x, y) {
  const zone = WORLD_ZONES[scene];
  if (!zone) return true;
  if (x < 0.5 || x > WORLD_COLS - 0.5 || y < 0.5 || y > WORLD_ROWS - 0.5) return false;
  const insideWalkable = zone.walkable.some(r => rectContainsPoint(r, x, y));
  if (!insideWalkable) return false;
  const blocked = zone.obstacles.some(r => rectsOverlap(x - FOOT_HW, y - FOOT_HH, x + FOOT_HW, y + FOOT_HH, r));
  return !blocked;
}

export function hasLineOfAccess(scene, x1, y1, x2, y2) {
  const zone = WORLD_ZONES[scene];
  if (!zone) return true;
  const steps = 6;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    if (zone.obstacles.some(r => rectContainsPoint(r, px, py))) return false;
  }
  return true;
}

// 22 Physical Cabinet Bays: 12 wall bays plus the Tennessee showcase in Seafarer Casino,
// 8 wall bays plus the Encore showcase in Promenade Casino. x/y is the middle of the machine
// as drawn (see cabinetBox); the approach point is the mat in front of it.
export const PHYSICAL_BAYS = {
  casino: [
    // Left wall 2-wide alcove pairs (approach from front, facing up)
    { id: 'harbor', placementId: 'seafarer-harbor', x: 0.93, y: 4.81, approachX: 0.93, approachY: 5.74, requiredFacing: 'up' },
    { id: 'mission', placementId: 'seafarer-mission', x: 1.92, y: 4.81, approachX: 1.92, approachY: 5.74, requiredFacing: 'up' },
    { id: 'signal', placementId: 'seafarer-signal', x: 0.93, y: 6.69, approachX: 0.93, approachY: 7.62, requiredFacing: 'up' },
    { id: 'starboard', placementId: 'seafarer-starboard', x: 1.92, y: 6.69, approachX: 1.92, approachY: 7.62, requiredFacing: 'up' },
    { id: 'internet', placementId: 'seafarer-internet', x: 0.93, y: 8.72, approachX: 0.93, approachY: 9.74, requiredFacing: 'up' },
    { id: 'entertainment', placementId: 'seafarer-entertainment', x: 1.92, y: 8.72, approachX: 1.92, approachY: 9.74, requiredFacing: 'up' },

    // Right wall 2-wide alcove pairs (approach from front, facing up)
    { id: 'sunday', placementId: 'seafarer-sunday', x: 16.07, y: 4.81, approachX: 16.07, approachY: 5.74, requiredFacing: 'up' },
    { id: 'starlight', placementId: 'seafarer-starlight', x: 17.06, y: 4.81, approachX: 17.06, approachY: 5.74, requiredFacing: 'up' },
    { id: 'tallships', placementId: 'seafarer-tallships', x: 16.07, y: 6.69, approachX: 16.07, approachY: 7.62, requiredFacing: 'up' },
    { id: 'moon', placementId: 'seafarer-moon', x: 17.06, y: 6.69, approachX: 17.06, approachY: 7.62, requiredFacing: 'up' },
    { id: 'synth', placementId: 'seafarer-synth', x: 16.07, y: 8.72, approachX: 16.07, approachY: 9.74, requiredFacing: 'up' },
    { id: 'track', placementId: 'seafarer-track', x: 17.06, y: 8.72, approachX: 17.06, approachY: 9.74, requiredFacing: 'up' },
    // Centerpiece showcase
    { id: 'tennessee', placementId: 'seafarer-tennessee', x: 9.0, y: 5.43, approachX: 9.0, approachY: 6.75, requiredFacing: 'up', featured: true },
  ],
  lounge: [
    // Left-upper bank (2 spacious bays — rivalry & radio moved to Velvet Vault speakeasy)
    { id: 'keepsakes', placementId: 'promenade-keepsakes', x: 2.68, y: 5.8, approachX: 2.68, approachY: 7.25, requiredFacing: 'up' },
    { id: 'arcade', placementId: 'promenade-arcade', x: 3.54, y: 5.8, approachX: 3.54, approachY: 7.25, requiredFacing: 'up' },
    // Left-lower bank (2 spacious bays)
    { id: 'garden', placementId: 'promenade-garden', x: 1.25, y: 8.75, approachX: 1.25, approachY: 10.15, requiredFacing: 'up' },
    { id: 'butterfly', placementId: 'promenade-butterfly', x: 2.75, y: 8.75, approachX: 2.75, approachY: 10.15, requiredFacing: 'up' },
    // Stage-front Grand Encore showcase
    { id: 'tennessee-encore', placementId: 'promenade-tennessee-encore', x: 9.0, y: 2.33, approachX: 9.0, approachY: 3.95, requiredFacing: 'up', featured: true },
  ],
  vip: [
    // 4 Regal Speakeasy Cabinets behind the Velvet Vault secret door
    { id: 'rivalry', placementId: 'vault-rivalry', x: 4.6, y: 3.4, approachX: 4.6, approachY: 4.5, requiredFacing: 'up', speakeasy: true },
    { id: 'radio', placementId: 'vault-radio', x: 6.2, y: 3.4, approachX: 6.2, approachY: 4.5, requiredFacing: 'up', speakeasy: true },
    { id: 'roadtrip', placementId: 'vault-roadtrip', x: 11.8, y: 3.4, approachX: 11.8, approachY: 4.5, requiredFacing: 'up', speakeasy: true },
    { id: 'motel', placementId: 'vault-motel', x: 13.4, y: 3.4, approachX: 13.4, approachY: 4.5, requiredFacing: 'up', speakeasy: true },
  ],
};

// Drawn size of a machine in tiles, feet to topper. Used for drawing and for taps.
export function cabinetBox(bay) {
  const h = bay.featured ? 1.8 : 1.66;
  const w = bay.featured ? 1.2 : 0.8;
  return { x1: bay.x - w / 2, y1: bay.y - h / 2, x2: bay.x + w / 2, y2: bay.y + h / 2, w, h };
}

// The two casino paintings have slot machines of their own where ours stand. These copy clean
// wall and carpet from the same painting over them, so only the playable machines are left.
// [from x, y, w, h, to x, y, w, h] in pixels of the 960x640 painting.
const CARPET_TOP = 222;
const CARPET_REPEAT = 39;
function carpetRows(srcX, dstX, w, y1, y2, phase) {
  const rows = [];
  for (let y = phase; y < y2; y += CARPET_REPEAT) {
    const from = Math.max(y, y1);
    const to = Math.min(y + CARPET_REPEAT, y2);
    if (to > from) rows.push([srcX, CARPET_TOP + (from - y), w, to - from, dstX, from, w, to - from]);
  }
  return rows;
}
const BACKDROP_PATCHES = {
  casino: [
    [76, 208, 1, 293, 28, 208, 97, 293],
    [889, 208, 1, 293, 840, 208, 98, 293],
    [70, 501, 8, 8, 78, 501, 8, 8],
    [882, 501, 8, 8, 873, 501, 9, 8],
  ],
  lounge: [
    ...carpetRows(33, 33, 163, 262, 367, 261),
    ...carpetRows(33, 33, 36, 419, 423, 392),
    ...carpetRows(33, 33, 163, 423, 527, 392),
    ...carpetRows(98, 772, 105, 425, 527, 392),
    ...carpetRows(81, 877, 50, 425, 527, 392),
  ],
};

const cleanedBackdrops = new WeakMap();
export function cleanBackdrop(scene, image) {
  const patches = BACKDROP_PATCHES[scene];
  if (!patches) return image;
  if (!cleanedBackdrops.has(image)) {
    const copy = document.createElement('canvas');
    copy.width = image.naturalWidth;
    copy.height = image.naturalHeight;
    const ctx = copy.getContext('2d');
    ctx.drawImage(image, 0, 0);
    const scale = image.naturalWidth / 960;
    for (const patch of patches) ctx.drawImage(image, ...patch.map(n => n * scale));
    cleanedBackdrops.set(image, copy);
  }
  return cleanedBackdrops.get(image);
}

// Which way an exit leads on screen, from where it sits in the room
export function exitFacing(exit) {
  if (exit.x < 3) return 'left';
  if (exit.x > 15) return 'right';
  return exit.y > 6 ? 'down' : 'up';
}

// Painted things people will tap that sit away from the spot the hero stands on
const PAINTED_TARGETS = {
  'prop-route-chart': { x1: 3.7, y1: 2.4, x2: 5.3, y2: 3.5 },
  'prop-harbor-beacon': { x1: 6.65, y1: 0.5, x2: 8.1, y2: 3.3 },
  'prop-starlight-helm': { x1: 8.3, y1: 3.5, x2: 9.7, y2: 4.8 },
  words: { x1: 3.4, y1: 5.2, x2: 4.95, y2: 7.0 },
  'boardwalk>corridor': { x1: 3.2, y1: 0.8, x2: 14.8, y2: 4.7 },
  'corridor>casino': { x1: 8.0, y1: 1.1, x2: 10.0, y2: 3.6 },
};

function inRect(r, x, y) {
  return Boolean(r) && x >= r.x1 && x <= r.x2 && y >= r.y1 && y <= r.y2;
}

// What a tap at tile (gx, gy) is meant for. Props, tables and machines come first and the best
// fit wins, then open doors, then people, so nobody strolling past can steal a tap.
// Returns one of the given objects, or null for a tap on plain floor.
export function pickTapTarget(scene, gx, gy, { props = [], tables = [], words = null, machines = [], exits = [], npcs = [] }) {
  let best = null;
  let bestScore = 1;
  const offer = (target, score) => {
    if (score < bestScore) {
      best = target;
      bestScore = score;
    }
  };
  for (const prop of props) {
    offer(prop, Math.hypot(gx - prop.x, gy - prop.y) / 0.8);
    if (inRect(PAINTED_TARGETS[prop.id], gx, gy)) offer(prop, 0.9);
    if (Math.abs(gx - prop.x) < 1.2 && gy > prop.y + 0.3 && gy < prop.y + 0.75) offer(prop, 0.95); // its name tag
  }
  for (const table of tables) {
    offer(table, Math.hypot(gx - table.x, gy - table.y) / (table.tapRadius ?? 1.35));
    if (!table.tapRadius && inRect(table.box, gx, gy)) offer(table, 0.95);
  }
  if (words) {
    offer(words, Math.hypot(gx - words.x, gy - words.y) / 0.8);
    if (inRect(PAINTED_TARGETS.words, gx, gy)) offer(words, 0.9);
  }
  for (const bay of machines) {
    const box = cabinetBox(bay);
    offer(bay, Math.max(Math.abs(gx - bay.x) / (box.w / 2 + 0.1), Math.abs(gy - bay.y) / (box.h / 2)));
  }
  if (best) return best;
  for (const bay of machines) offer(bay, Math.hypot((gx - bay.approachX) / 0.5, (gy - bay.approachY) / 0.35));
  if (best) return best;

  const nearest = (list, reach, distance) => list
    .map(item => ({ item, d: distance(item) }))
    .filter(entry => entry.d < reach)
    .sort((a, b) => a.d - b.d)[0]?.item ?? null;
  const door = nearest(exits, 1.2, exit => (
    inRect(PAINTED_TARGETS[`${scene}>${exit.to}`], gx, gy) ? 0 : Math.hypot(gx - exit.x, gy - exit.y)
  ));
  if (door) return door;
  return nearest(npcs, 0.6, npc => Math.hypot(gx - npc.x, gy - (npc.y - 0.55)));
}

// Warm carpet/brass footpaths guiding players between doors, slot banks, and story landmarks
export const WORLD_FOOTPATHS = {
  boardwalk: [
    [[9, 11.2], [9, 3.6]],
    [[4.2, 7.1], [11.3, 7.1]],
  ],
  corridor: [
    [[9, 11.2], [9, 3.6]],
    [[1.4, 5.8], [16.4, 5.8]],
  ],
  casino: [
    [[9, 11.0], [9, 6.75]],
    [[9, 5.2], [9, 3.1]],
    [[3.35, 3.8], [14.65, 3.8]],
    [[3.35, 9.4], [14.65, 9.4]],
    [[3.35, 3.8], [3.35, 9.4]],
    [[14.65, 3.8], [14.65, 9.4]],
  ],
  lounge: [
    [[9, 11.2], [9, 4.1], [4.5, 4.1], [4.5, 10.15], [1.25, 10.15]],
    [[4.5, 7.25], [0.85, 7.25]],
    [[9, 4.1], [13.4, 4.1], [13.4, 10.15], [16.75, 10.15]],
  ],
  deck: [
    [[9, 10.4], [9, 4.7]],
  ],
  vip: [
    [[16.5, 5.8], [11.9, 5.8]],
  ],
};

// Lightweight deterministic ambient NPCs per venue (managed by npcs.js SHIP_NPCS)
export const AMBIENT_NPCS = {};

export function getAmbientNpcPositions(scene, timestamp) {
  const list = AMBIENT_NPCS[scene] ?? [];
  return list.map((npc, idx) => {
    const cycle = 7000 + idx * 1700;
    const t = (timestamp % cycle) / cycle;
    const pingPong = t < 0.5 ? t * 2 : (1 - t) * 2;
    const x = npc.x1 + (npc.x2 - npc.x1) * pingPong;
    const y = npc.y1 + (npc.y2 - npc.y1) * pingPong;
    const dx = npc.x2 - npc.x1;
    const dy = npc.y2 - npc.y1;
    const forward = t < 0.5;
    const facing = Math.abs(dx) >= Math.abs(dy)
      ? (forward ? (dx >= 0 ? 'right' : 'left') : (dx >= 0 ? 'left' : 'right'))
      : (forward ? (dy >= 0 ? 'down' : 'up') : (dy >= 0 ? 'up' : 'down'));
    return { ...npc, x, y, facing };
  });
}

export function drawCollisionDebug(ctx, rect, scene, player, interactTarget) {
  const zone = WORLD_ZONES[scene];
  if (!zone) return;
  const toPx = (gx, gy) => [rect.x + gx * rect.unit, rect.y + gy * rect.unit];

  ctx.save();
  // Walkable zones (green)
  ctx.fillStyle = 'rgba(80, 220, 120, 0.14)';
  ctx.strokeStyle = 'rgba(80, 220, 120, 0.55)';
  ctx.lineWidth = 1.5;
  for (const r of zone.walkable) {
    const [x1, y1] = toPx(r.x1, r.y1);
    const [x2, y2] = toPx(r.x2, r.y2);
    ctx.fillRect(x1, y1, x2 - x1, y2 - y1);
    ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
  }

  // Obstacles (red)
  ctx.fillStyle = 'rgba(240, 80, 80, 0.28)';
  ctx.strokeStyle = 'rgba(255, 110, 110, 0.85)';
  for (const r of zone.obstacles) {
    const [x1, y1] = toPx(r.x1, r.y1);
    const [x2, y2] = toPx(r.x2, r.y2);
    ctx.fillRect(x1, y1, x2 - x1, y2 - y1);
    ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
  }

  // Physical Cabinet Bays (gold)
  for (const bay of PHYSICAL_BAYS[scene] ?? []) {
    const [bx, by] = toPx(bay.x, bay.y);
    const [ax, ay] = toPx(bay.approachX, bay.approachY);
    ctx.fillStyle = 'rgba(255, 214, 102, 0.75)';
    ctx.beginPath();
    ctx.arc(bx, by, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 214, 102, 0.6)';
    ctx.beginPath();
    ctx.arc(ax, ay, rect.unit * 0.3, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Player foot footprint (cyan)
  const [px, py] = toPx(player.x, player.y);
  ctx.fillStyle = 'rgba(90, 220, 255, 0.45)';
  ctx.strokeStyle = '#5adcff';
  ctx.fillRect(px - FOOT_HW * rect.unit, py - FOOT_HH * rect.unit, FOOT_HW * 2 * rect.unit, FOOT_HH * 2 * rect.unit);
  ctx.strokeRect(px - FOOT_HW * rect.unit, py - FOOT_HH * rect.unit, FOOT_HW * 2 * rect.unit, FOOT_HH * 2 * rect.unit);

  if (interactTarget) {
    ctx.fillStyle = 'rgba(10, 14, 20, 0.85)';
    ctx.fillRect(rect.x + 8, rect.y + rect.h - 26, 360, 20);
    ctx.fillStyle = '#9be8ff';
    ctx.font = '11px monospace';
    ctx.fillText(`DEBUG (${player.x.toFixed(2)}, ${player.y.toFixed(2)}) ${player.facing} -> ${interactTarget.prompt}`, rect.x + 14, rect.y + rect.h - 12);
  }
  ctx.restore();
}
