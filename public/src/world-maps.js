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
      { x1: 1.2, y1: 4.9, x2: 3.1, y2: 5.5 },   // Left-top alcove front
      { x1: 1.2, y1: 7.0, x2: 3.1, y2: 7.6 },   // Left-mid alcove front
      { x1: 1.2, y1: 9.1, x2: 3.1, y2: 9.7 },   // Left-bot alcove front
      { x1: 14.9, y1: 4.9, x2: 16.8, y2: 5.5 }, // Right-top alcove front
      { x1: 14.9, y1: 7.0, x2: 16.8, y2: 7.6 }, // Right-mid alcove front
      { x1: 14.9, y1: 9.1, x2: 16.8, y2: 9.7 }, // Right-bot alcove front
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

// 20 Physical Cabinet Bays:
// 12 in Seafarer Casino (6 left wall bays + 6 right wall bays matching world-casino.png)
// 8 in Promenade Casino (matching the painted slot banks in world-lounge.png)
export const PHYSICAL_BAYS = {
  casino: [
    // Left wall 2-wide alcove pairs (approach from front, facing up)
    { id: 'harbor', placementId: 'seafarer-harbor', x: 1.55, y: 4.45, approachX: 1.55, approachY: 5.15, requiredFacing: 'up' },
    { id: 'mission', placementId: 'seafarer-mission', x: 2.48, y: 4.45, approachX: 2.48, approachY: 5.15, requiredFacing: 'up' },
    { id: 'signal', placementId: 'seafarer-signal', x: 1.55, y: 6.55, approachX: 1.55, approachY: 7.25, requiredFacing: 'up' },
    { id: 'starboard', placementId: 'seafarer-starboard', x: 2.48, y: 6.55, approachX: 2.48, approachY: 7.25, requiredFacing: 'up' },
    { id: 'internet', placementId: 'seafarer-internet', x: 1.55, y: 8.65, approachX: 1.55, approachY: 9.35, requiredFacing: 'up' },
    { id: 'entertainment', placementId: 'seafarer-entertainment', x: 2.48, y: 8.65, approachX: 2.48, approachY: 9.35, requiredFacing: 'up' },

    // Right wall 2-wide alcove pairs (approach from front, facing up)
    { id: 'sunday', placementId: 'seafarer-sunday', x: 15.52, y: 4.45, approachX: 15.52, approachY: 5.15, requiredFacing: 'up' },
    { id: 'starlight', placementId: 'seafarer-starlight', x: 16.45, y: 4.45, approachX: 16.45, approachY: 5.15, requiredFacing: 'up' },
    { id: 'tallships', placementId: 'seafarer-tallships', x: 15.52, y: 6.55, approachX: 15.52, approachY: 7.25, requiredFacing: 'up' },
    { id: 'moon', placementId: 'seafarer-moon', x: 16.45, y: 6.55, approachX: 16.45, approachY: 7.25, requiredFacing: 'up' },
    { id: 'synth', placementId: 'seafarer-synth', x: 15.52, y: 8.65, approachX: 15.52, approachY: 9.35, requiredFacing: 'up' },
    { id: 'track', placementId: 'seafarer-track', x: 16.45, y: 8.65, approachX: 16.45, approachY: 9.35, requiredFacing: 'up' },
    // Centerpiece showcase
    { id: 'tennessee', placementId: 'seafarer-tennessee', x: 9.0, y: 5.85, approachX: 9.0, approachY: 6.75, requiredFacing: 'up', featured: true },
  ],
  lounge: [
    // Left-upper bank (4 spacious bays)
    { id: 'rivalry', placementId: 'promenade-rivalry', x: 0.85, y: 5.75, approachX: 0.85, approachY: 7.25, requiredFacing: 'up' },
    { id: 'radio', placementId: 'promenade-radio', x: 1.75, y: 5.75, approachX: 1.75, approachY: 7.25, requiredFacing: 'up' },
    { id: 'keepsakes', placementId: 'promenade-keepsakes', x: 2.65, y: 5.75, approachX: 2.65, approachY: 7.25, requiredFacing: 'up' },
    { id: 'arcade', placementId: 'promenade-arcade', x: 3.55, y: 5.75, approachX: 3.55, approachY: 7.25, requiredFacing: 'up' },
    // Left-lower bank (2 spacious bays)
    { id: 'garden', placementId: 'promenade-garden', x: 1.25, y: 8.95, approachX: 1.25, approachY: 10.15, requiredFacing: 'up' },
    { id: 'butterfly', placementId: 'promenade-butterfly', x: 2.85, y: 8.95, approachX: 2.85, approachY: 10.15, requiredFacing: 'up' },
    // Right-lower bank (2 spacious bays)
    { id: 'roadtrip', placementId: 'promenade-roadtrip', x: 15.15, y: 8.95, approachX: 15.15, approachY: 10.15, requiredFacing: 'up' },
    { id: 'motel', placementId: 'promenade-motel', x: 16.75, y: 8.95, approachX: 16.75, approachY: 10.15, requiredFacing: 'up' },
    // Stage-front Grand Encore showcase
    { id: 'tennessee-encore', placementId: 'promenade-tennessee-encore', x: 9.0, y: 2.75, approachX: 9.0, approachY: 3.95, requiredFacing: 'up', featured: true },
  ],
};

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
};

// Lightweight deterministic ambient NPCs per venue
export const AMBIENT_NPCS = {
  boardwalk: [
    { id: 'amb-bw-1', name: 'Boardwalk Stroller', avatarIndex: 2, x1: 7.0, y1: 7.1, x2: 11.0, y2: 7.1, speed: 0.9, line: 'The ship looks lovely tonight! Have you tried Harbor Lights inside?' },
    { id: 'amb-bw-2', name: 'Pier Guest', avatarIndex: 1, x1: 7.2, y1: 9.7, x2: 10.6, y2: 9.7, speed: 0.7, line: 'I heard the Promenade Casino has a great country stage.' },
  ],
  corridor: [
    { id: 'amb-co-1', name: 'Ship Steward', avatarIndex: 1, x1: 11.5, y1: 5.8, x2: 15.2, y2: 5.8, speed: 0.85, line: 'Seafarer Casino is straight ahead; Promenade Casino is to the east.' },
  ],
  casino: [
    { id: 'amb-ca-1', name: 'Seafarer Guest', avatarIndex: 0, x1: 3.8, y1: 3.6, x2: 6.4, y2: 3.6, speed: 0.8, line: 'All 12 machines along the left and right walls are open to play!' },
    { id: 'amb-ca-2', name: 'Floor Attendant', avatarIndex: 3, x1: 13.8, y1: 3.9, x2: 13.8, y2: 8.8, speed: 0.75, line: 'Free Play never risks your credits, and every spin advances your story.' },
  ],
  lounge: [
    { id: 'amb-lo-1', name: 'Promenade Guest', avatarIndex: 2, x1: 4.5, y1: 9.2, x2: 8.8, y2: 9.2, speed: 0.8, line: 'Check out the Radio Studio up north or the Cargo Shuffle table!' },
  ],
  deck: [
    { id: 'amb-de-1', name: 'Deck Lookout', avatarIndex: 1, x1: 3.2, y1: 6.5, x2: 6.5, y2: 6.5, speed: 0.7, line: 'What a view of the Atlantic from the Observation Deck!' },
  ],
};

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
