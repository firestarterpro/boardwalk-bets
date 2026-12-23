import { playVoice, stopVoice } from '../audio/voice.js';
import { setMusic, MUSIC_VIBES } from '../audio/music.js';
import {
  BOARDS,
  CABINETS,
  commitRound,
  hash32,
  makeRound,
  nextStory,
  revealBonus,
  revealGoldenEgg,
  settleRound,
} from './game.js';
import { STORY, THEMES, VENUES, getBonusTiers, gridSpinCost } from './content.js';
import { exportSave, importSave, isStale, loadSaveWithStatus, emptySave, persistSave, replaceSave, validateSave, SAVE_KEY } from './storage.js';
import { playSound } from '../audio/audio.js';
import { createCabinetController } from '../slots/cabinet-ui.js';
import {
  WORLD_FOOTPATHS,
  cabinetBox,
  canStandAt,
  cleanBackdrop,
  drawCollisionDebug,
  exitFacing,
  fitWorldRect,
  hasLineOfAccess,
  pickTapTarget,
} from '../world/world-maps.js';
import { getActiveSceneNpcs, stepSceneNpcs } from '../world/npcs.js';
import { openLiveBrawl } from '../brawl/brawl.js';
import { SHOP_CATEGORIES, SHOP_ITEMS, purchaseShopItem } from '../world/pier-shop.js';
import { HERO_ORDER, PLAYABLE_HEROES, getHeroCabinetAffinity, getPlayableHero } from '../world/heroes.js';
import {
  drawWorldStoryLayer,
  getWorldStoryProps,
  openBoardwalkWords,
  openCargoShuffle,
  openLuckyLetterWheel,
  openStagedStoryScene,
  openTennesseeStoryScene,
} from '../world/world-campaign.js';

const $ = (id) => document.getElementById(id);
const canvas = $('world-canvas');
const context = canvas.getContext('2d');

const loadResult = loadSaveWithStatus();
let save = loadResult.save;
let showCollisionDebug = false;
let bet = 10;
let moveCooldown = 0;
let previousFrame = 0;
let pendingClose = null;
let stepFrame = 0;
const tile = 64;
const world = safeWorldLocation(save.location);
const avatar = { ...world };
const keys = new Set();

const palette = {
  boardwalk: ['#18343b', '#7c593e', '#a07953', '#d3b475'],
  casino: ['#251d27', '#71393c', '#a17b4d', '#d0b071'],
  corridor: ['#17292e', '#365058', '#476269', '#3d555a'],
  lounge: ['#162837', '#24486e', '#31587b', '#26415d'],
  deck: ['#153344', '#375a60', '#385c66', '#396978'],
  vip: ['#28102b', '#521b42', '#702854', '#d4a94f'],
  emporium: ['#3a2617', '#6c492a', '#9c6c3f', '#e0be78'],
  boutique: ['#2d1b26', '#613448', '#8d4c63', '#e5c17d'],
};

const PIT_TABLES = {
  casino: [
    { id: 'seafarer-21', kind: 'pit-table', game: 'blackjack', x: 6.4, y: 5.5, prompt: 'Play Lucky Deal', title: 'Seafarer Lucky Deal' },
    { id: 'seafarer-roulette', kind: 'pit-table', game: 'roulette', x: 11.6, y: 6.4, prompt: 'Play Seafarer Roulette', title: 'Seafarer Roulette' },
  ],
  lounge: [
    { id: 'promenade-roulette', kind: 'pit-table', game: 'roulette', x: 11.4, y: 6.3, prompt: 'Play Promenade Roulette', title: 'Promenade Roulette' },
  ],
  vip: [
    { id: 'velvet-vault-wheel', kind: 'pit-table', game: 'vip', x: 9.0, y: 5.9, prompt: 'Play Velvet Vault Roulette', title: 'Velvet Vault Speakeasy Roulette' },
  ],
  emporium: [
    { id: 'emporium-counter', kind: 'pit-table', game: 'shop-emporium', x: 9.0, y: 4.9, prompt: 'Browse Souvenir Emporium', title: 'Pier Souvenir Emporium' },
  ],
  boutique: [
    { id: 'boutique-counter', kind: 'pit-table', game: 'shop-boutique', x: 9.0, y: 4.9, prompt: 'Browse Boardwalk Boutique', title: 'Boardwalk Boutique' },
  ],
};

const WORDS_BOOTH = { kind: 'words', x: 4.2, y: 7.1, prompt: 'Visit the Boardwalk Words booth' };

// Door and booth signs by room, keyed by where the door leads
const WORLD_SIGNS = {
  boardwalk: [
    { to: 'corridor', x: 9, y: 2.75, text: 'CASINO SHIP' },
    { words: true, x: 4.2, y: 5.1, text: 'BOARDWALK WORDS' },
    { to: 'emporium', x: 15.2, y: 5.9, text: 'SOUVENIR EMPORIUM' },
    { to: 'boutique', x: 15.2, y: 8.6, text: 'BOARDWALK BOUTIQUE' },
  ],
  corridor: [
    { to: 'casino', x: 9, y: 2.35, text: `SEAFARER CASINO · ${BOARDS.casino.machines.length} SLOTS` },
    { to: 'lounge', x: 14.3, y: 4.15, text: `PROMENADE CASINO · ${BOARDS.lounge.machines.length} SLOTS` },
    { to: 'boardwalk', x: 9, y: 10.65, text: 'ATLANTIC BOARDWALK' },
    { to: 'vip', x: 2, y: 4.15, text: `VELVET VAULT · ${BOARDS.vip.machines.length} SLOTS` },
  ],
  casino: [
    { to: 'corridor', x: 9, y: 10.35, text: 'SHIP CORRIDOR' },
    { to: 'deck', x: 9, y: 2.3, text: 'OBSERVATION DECK' },
  ],
  lounge: [{ to: 'corridor', x: 9, y: 10.6, text: 'SHIP CORRIDOR' }],
  deck: [{ to: 'casino', x: 9, y: 11, text: 'SEAFARER CASINO' }],
  vip: [{ to: 'corridor', x: 15.6, y: 4.3, text: 'SHIP CORRIDOR' }],
  emporium: [{ to: 'boardwalk', x: 9, y: 11.0, text: 'ATLANTIC BOARDWALK' }],
  boutique: [{ to: 'boardwalk', x: 9, y: 11.0, text: 'ATLANTIC BOARDWALK' }],
};
const ARROWS = { up: '↑', down: '↓', left: '←', right: '→' };
const touchScreen = window.matchMedia('(pointer: coarse)');
let labelHits = []; // where the signs and name plates were last drawn, so a tap on one counts

let playerWalkClock = 0;
let playerIsMoving = false;
const stickVec = { x: 0, y: 0, active: false, pointerId: null };
let tapWalkTarget = null;
let deferredInstallPrompt = null;
// The testing panel and its hotkeys only exist when the address has ?dev=1
const DEV = new URLSearchParams(window.location.search).get('dev') === '1';
let saveTrouble = false;
let toastTimer = 0;
let offlineTimer = 0;
let welcomeCard = null; // the christmas.js module while its card is on screen
let menuIsHome = true; // false when the menu was opened on top of a game in progress

function getWorldViewRect(width, height) {
  if (height > width) {
    const h = height;
    const w = h * (18 / 12);
    const desiredX = width / 2 - (avatar.x / 18) * w;
    const x = Math.min(0, Math.max(width - w, desiredX));
    return { x, y: 0, w, h, unit: w / 18 };
  }
  return fitWorldRect(width, height);
}

const worldArt = {};
const cabinetSprites = {};
const npcWalkSheets = {};
const dizzyNpcs = new Map();

// Live Velvet Vault Roulette state initialized before renderWorld() runs.
const vaultFeltImg = new Image();
vaultFeltImg.src = '/assets/world/roulette-felt-speakeasy.jpg';
const vaultWheelImg = new Image();
vaultWheelImg.src = '/assets/world/roulette-wheel-pro.png';
const VAULT_DEALER_LINES = ['Place your bets!', 'Step right up, darling!', 'Free House Chips welcome!'];
const VAULT_PATRON_LINES = [
  ['Black feels hot!', 'Come on 17!', 'High roller mood!'],
  ['Red all the way!', 'Lucky spin, baby!', 'Oh, I like this table!'],
  ['1st 12, let’s roll!', 'Don’t blink now!', 'Speakeasy magic!'],
];
const PATRON_CHIP_COLORS = ['#e74c3c', '#3498db', '#f1c40f', '#2ecc71', '#9b59b6'];
const vaultRoulette = {
  open: false,
  spinning: false,
  spinStart: 0,
  spinDuration: 2200,
  wheelAngle: 0,
  startAngle: 0,
  targetAngle: 0,
  ballAngle: 0,
  lastResult: null,
  lastWinnerLine: 'Place your bets!',
  betType: 'red',
  straightNum: 7,
  chipAmount: 0,
  patronBets: [
    { spotX: 0.42, spotY: 0.34, color: '#e74c3c', quote: 'Black feels hot!', until: 0 },
    { spotX: 0.62, spotY: 0.62, color: '#f1c40f', quote: 'Red all the way!', until: 0 },
    { spotX: 0.78, spotY: 0.44, color: '#2ecc71', quote: '1st 12, let’s roll!', until: 0 },
  ],
  pendingFinish: null,
};
let artwork = {};
let walkingFrames;
let legacyNpcFrames;
let stagedWalking = false;
let lastDoorTransitionAt = 0;
let lastCabinetExitAt = 0;
let lastRenderTs = 0;
let activeSceneNpcs = [];

const assetSource = (slot) => (artwork[slot]?.src?.startsWith('/assets/') ? artwork[slot].src : null);
function loadWorldArt(src) {
  const image = new Image();
  image.src = src;
  return image;
}

const cabinetUI = createCabinetController({
  getSave: () => save,
  writeSave,
  onSettleRound: (roundId) => writeSave(() => settleRound(save, roundId)),
  onRevealBonus: (cabinetId, choiceIndex, extra) => {
    let reward = null;
    if (!writeSave(() => { reward = revealBonus(save, cabinetId, choiceIndex, extra); })) return null;
    return reward;
  },
  onRevealEgg: (cabinetId) => {
    let egg = null;
    if (!writeSave(() => { egg = revealGoldenEgg(save, cabinetId); })) return null;
    return egg;
  },
  onOpenTennesseeStory: (cabinetId = cabinetUI.getActiveId() ?? 'tennessee') => {
    openTennesseeStoryScene({
      cabinetId,
      save,
      writeSave,
      openModal,
      closeModal,
      onComplete: () => {
        updateWallet();
        if (cabinetUI.getActiveId()) cabinetUI.renderStoryPanel(save);
      },
    });
  },
  onOpenStory: (chapter) => {
    openStagedStoryScene({
      chapter,
      save,
      writeSave,
      openModal,
      closeModal,
      artwork,
      onComplete: () => {
        updateWallet();
        if (cabinetUI.getActiveId()) cabinetUI.renderStoryPanel(save);
      },
    });
  },
  onOpenModal: openModal,
  onUpdateWallet: updateWallet,
});

async function loadArtwork() {
  try {
    const response = await fetch('/assets/slots.json');
    if (!response.ok) return;
    artwork = (await response.json()).slots;
    for (const scene of Object.keys(BOARDS)) {
      const src = assetSource(`world.${scene}`);
      if (src) worldArt[scene] = loadWorldArt(src);
    }
    for (const [slotId, slot] of Object.entries(artwork)) {
      if (slotId.startsWith('cabinet.') && slot?.src?.startsWith('/assets/')) {
        const cabId = slotId.slice('cabinet.'.length);
        cabinetSprites[cabId] = loadWorldArt(slot.src);
      }
    }
    const src = assetSource('character.walking-sheet');
    if (src) {
      const sheet = loadWorldArt(src);
      await sheet.decode().catch(() => {});
      if (sheet.naturalWidth) {
        stagedWalking = artwork['character.walking-sheet'].status === 'production'
          || (sheet.naturalWidth === 512 && sheet.naturalHeight === 384);
        walkingFrames = sliceWalkingSheet(sheet, stagedWalking);
      }
    }
    await Promise.allSettled(
      Object.entries(artwork)
        .filter(([slotId, slot]) => slotId.startsWith('walk.') && slot?.src?.startsWith('/assets/'))
        .map(async ([slotId, slot]) => {
          const key = slotId.slice('walk.'.length);
          const sImg = loadWorldArt(slot.src);
          await sImg.decode();
          if (sImg.naturalWidth) npcWalkSheets[key] = sliceWalkingSheet(sImg, true);
        })
    );
    const legacyImg = loadWorldArt('/assets/reference/eb0a74d1-a18a-45a6-a1a4-849278e7ceda.jpg');
    await legacyImg.decode().catch(() => {});
    if (legacyImg.naturalWidth) {
      legacyNpcFrames = sliceWalkingSheet(legacyImg, false);
    }
    if (cabinetUI.getActiveId()) {
      cabinetUI.applyCabinetTheme(CABINETS[cabinetUI.getActiveId()], artwork);
    }
  } catch {
    // Geometry and themed placeholders remain available if optional image art is missing.
  }
}

function sliceWalkingSheet(sheet, production) {
  const cellWidth = production ? 64 : 46;
  const cellHeight = production ? 96 : 79;
  const left = production ? 0 : 72;
  const top = production ? 0 : 16;
  const rowHeight = production ? 96 : 83;
  const frames = Array.from({ length: 4 }, () => Array(production ? 8 : 10).fill(null));
  for (let row = 0; row < 4; row++) {
    for (let sourceColumn = 0; sourceColumn < frames[row].length; sourceColumn++) {
      const frame = document.createElement('canvas');
      frame.width = cellWidth;
      frame.height = cellHeight;
      const frameContext = frame.getContext('2d', { willReadFrequently: true });
      frameContext.drawImage(sheet, left + sourceColumn * cellWidth, top + row * rowHeight, cellWidth, cellHeight, 0, 0, cellWidth, cellHeight);
      if (!production) {
        const pixels = frameContext.getImageData(0, 0, cellWidth, cellHeight);
        for (let i = 0; i < pixels.data.length; i += 4) {
          const [r, g, b] = pixels.data.slice(i, i + 3);
          if (r > 205 && g > 200 && b > 185 && Math.max(r, g, b) - Math.min(r, g, b) < 48) {
            pixels.data[i + 3] = 0;
          }
        }
        frameContext.putImageData(pixels, 0, 0);
      }
      frames[row][sourceColumn] = frame;
    }
  }
  return frames;
}

function updateWallet() {
  $('credits').textContent = save.credits.toLocaleString();
  $('tickets').textContent = save.tickets.toLocaleString();
  if ($('story-pts')) $('story-pts').textContent = save.storyPoints.toLocaleString();
  $('cabinet-credits').textContent = save.credits.toLocaleString();
  $('save-status').textContent = navigator.onLine
    ? 'Your adventure is saved on this device'
    : 'Playing offline · progress saves on this device';
  document.body.classList.toggle('reduce-motion', Boolean(save.settings.reducedMotion));
  $('sound-toggle').classList.toggle('selected', Boolean(save.settings.sound));
  $('sound-toggle').innerHTML = save.settings.sound ? '♪ <span>Music</span>' : '🔇 <span>Muted</span>';
}

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  const bounds = canvas.getBoundingClientRect();
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function renderWorld(timestamp = 0) {
  requestAnimationFrame(renderWorld);
  if (cabinetUI.getActiveId()) return;
  const bounds = canvas.getBoundingClientRect();
  const width = bounds.width;
  const height = bounds.height;
  if (!width || !height) return;

  const board = BOARDS[world.scene];
  const base = palette[world.scene];

  if (avatar.scene !== world.scene || save.settings.reducedMotion || Math.hypot(avatar.x - world.x, avatar.y - world.y) > 1.5) {
    Object.assign(avatar, world);
  } else {
    avatar.x += (world.x - avatar.x) * 0.22;
    avatar.y += (world.y - avatar.y) * 0.22;
  }

  context.clearRect(0, 0, width, height);
  context.fillStyle = '#0e171d';
  context.fillRect(0, 0, width, height);

  const rect = getWorldViewRect(width, height);
  const sceneArt = worldArt[world.scene];

  if (sceneArt?.complete && sceneArt.naturalWidth) {
    context.drawImage(cleanBackdrop(world.scene, sceneArt), rect.x, rect.y, rect.w, rect.h);
  } else {
    renderProceduralWorld(rect, board, base);
  }

  const dtMs = lastRenderTs ? Math.min(80, Math.max(0, timestamp - lastRenderTs)) : 16;
  lastRenderTs = timestamp;
  activeSceneNpcs = stepSceneNpcs(world.scene, dtMs, world);

  const target = getInteractable();
  drawFootpaths(rect);
  drawDoorIndicators(rect);
  drawCabinetMats(rect, target, timestamp);
  drawWorldStoryLayer(context, world.scene, rect, save, timestamp);
  drawVelvetVaultRoulette(rect, timestamp, target);
  drawStandingThings(rect, target);
  drawWorldSigns(rect);
  drawCabinetPlates(rect, target);
  drawNpcTags(rect, timestamp);
  if (showCollisionDebug) {
    drawCollisionDebug(context, rect, world.scene, world, target);
  }
  updateDevTelemetry(target);

  // Until she has boarded once, the way to the ship matters more than a chat
  const touch = touchScreen.matches;
  const showTarget = target && (target.kind !== 'npc' || save.discovered.includes('corridor'));
  $('world-prompt').textContent = showTarget
    ? `${target.prompt} · ${touch ? 'Tap the button below' : 'Press Enter'}`
    : sceneGuidance();
  $('world-prompt').classList.toggle('visible', true);
  $('interact-button').disabled = !target;
  $('interact-button').classList.remove('hidden');
  $('interact-button').textContent = target
    ? target.kind === 'machine'
      ? `Play ${CABINETS[target.id].title}${touch ? '' : ' ↵'}`
      : `${target.prompt}${touch ? '' : ' ↵'}`
    : 'Move near a machine, clue, or door';
  const mobBtn = $('mobile-interact-btn');
  if (mobBtn) {
    mobBtn.disabled = !target;
    mobBtn.textContent = target
      ? target.kind === 'machine'
        ? `Play ${CABINETS[target.id].title}`
        : target.prompt
      : 'Tap the floor to walk';
  }
}

function drawFootpaths(rect) {
  const paths = WORLD_FOOTPATHS[world.scene];
  if (!paths?.length) return;
  context.save();
  context.lineCap = 'round';
  context.lineJoin = 'round';
  for (const pts of paths) {
    if (pts.length < 2) continue;
    context.beginPath();
    pts.forEach(([gx, gy], idx) => {
      const px = rect.x + (gx / 18) * rect.w;
      const py = rect.y + (gy / 12) * rect.h;
      if (idx === 0) context.moveTo(px, py);
      else context.lineTo(px, py);
    });
    context.strokeStyle = 'rgba(255, 224, 130, 0.16)';
    context.lineWidth = Math.max(8, rect.unit * 0.24);
    context.stroke();
    context.setLineDash([rect.unit * 0.18, rect.unit * 0.18]);
    context.strokeStyle = 'rgba(255, 232, 163, 0.45)';
    context.lineWidth = 2;
    context.stroke();
    context.setLineDash([]);
  }
  context.restore();
}

// The Observation Deck opens after Chapter 5; the Velvet Vault after Kung-Fu Carl or a Tier 3 bonus
function isExitOpen(exit) {
  return (!exit.finale || save.storyPath.length >= 5) && (!exit.vipGate || save.vipUnlocked);
}

function drawDoorIndicators(rect) {
  const board = BOARDS[world.scene];
  if (!board?.exits?.length) return;
  context.save();
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  for (const exit of board.exits) {
    if (!isExitOpen(exit)) continue;
    const ex = rect.x + (exit.x / 18) * rect.w;
    const ey = rect.y + (exit.y / 12) * rect.h;
    context.fillStyle = 'rgba(255, 224, 130, 0.22)';
    context.strokeStyle = 'rgba(255, 224, 130, 0.75)';
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(ex, ey, rect.unit * 0.28, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.fillStyle = '#fff1c2';
    context.font = `bold ${Math.max(11, Math.round(rect.unit * 0.24))}px system-ui`;
    context.fillText(ARROWS[exitFacing(exit)], ex, ey + 1);
  }
  context.restore();
}

// Where a rounded label centred on (cx, cy) goes, kept between two edges
function labelBox(text, cx, cy, size, left, right) {
  context.font = `bold ${size}px system-ui`;
  const w = context.measureText(text).width + 12;
  const h = size + 8;
  const x = Math.max(left + 3, Math.min(cx - w / 2, right - w - 3));
  return { text, size, x1: x, y1: cy - h / 2, x2: x + w, y2: cy + h / 2 };
}

// The map can be wider than the screen. Keep the label of anything in view inside the part that shows.
function labelEdges(rect, cx, slack = 0) {
  const right = Math.min(rect.x + rect.w, canvas.clientWidth);
  const left = Math.max(rect.x, 0);
  return cx >= left - slack && cx <= right + slack ? [left, right] : [rect.x, rect.x + rect.w];
}

function drawLabel(box, fill, color, stroke = null) {
  context.save();
  context.font = `bold ${box.size}px system-ui`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = fill;
  context.beginPath();
  context.roundRect(box.x1, box.y1, box.x2 - box.x1, box.y2 - box.y1, 6);
  context.fill();
  if (stroke) {
    context.strokeStyle = stroke;
    context.lineWidth = 1.5;
    context.stroke();
  }
  context.fillStyle = color;
  context.fillText(box.text, (box.x1 + box.x2) / 2, (box.y1 + box.y2) / 2 + 0.5);
  context.restore();
}

function labelSize(rect) {
  return Math.max(12, Math.min(15, Math.round(rect.unit * 0.2)));
}

function drawWorldSigns(rect) {
  labelHits = [];
  const exits = BOARDS[world.scene]?.exits ?? [];
  for (const sign of WORLD_SIGNS[world.scene] ?? []) {
    const exit = exits.find(item => item.to === sign.to);
    const open = sign.words || isExitOpen(exit);
    const text = sign.words ? sign.text : open ? `${ARROWS[exitFacing(exit)]} ${sign.text}` : `🔒 ${sign.text}`;
    const box = labelBox(text, rect.x + sign.x * rect.unit, rect.y + sign.y * rect.unit, labelSize(rect), ...labelEdges(rect, rect.x + sign.x * rect.unit, 60));
    drawLabel(box, 'rgba(24, 16, 12, 0.9)', open ? '#ffe8a3' : '#d9cdb6', open ? '#e6c278' : '#8d7a5a');
    if (open) labelHits.push({ ...box, target: sign.words ? WORDS_BOOTH : { ...exit, kind: 'exit' } });
  }
}

function drawCabinetMats(rect, target, timestamp) {
  const machines = BOARDS[world.scene]?.machines;
  if (!machines?.length) return;
  context.save();
  for (const m of machines) {
    const ax = rect.x + m.approachX * rect.unit;
    const ay = rect.y + m.approachY * rect.unit;
    const isTarget = target?.kind === 'machine' && target.id === m.id;
    context.fillStyle = isTarget ? 'rgba(255, 224, 130, 0.34)' : 'rgba(255, 224, 130, 0.14)';
    context.strokeStyle = isTarget ? '#ffe082' : 'rgba(255, 224, 130, 0.35)';
    context.lineWidth = 1.2;
    context.beginPath();
    context.roundRect(ax - rect.unit * 0.29, ay - rect.unit * 0.17, rect.unit * 0.58, rect.unit * 0.34, 4);
    context.fill();
    context.stroke();

    // Featured centerpiece spotlight aura
    if (m.featured) {
      const bx = rect.x + m.x * rect.unit;
      const by = rect.y + m.y * rect.unit;
      const pulse = save.settings.reducedMotion ? 0.32 : 0.24 + 0.12 * Math.sin(timestamp / 360);
      const grad = context.createRadialGradient(bx, by, 4, bx, by, rect.unit * 1.2);
      grad.addColorStop(0, `rgba(255, 224, 130, ${pulse.toFixed(2)})`);
      grad.addColorStop(1, 'rgba(255, 224, 130, 0)');
      context.fillStyle = grad;
      context.beginPath();
      context.arc(bx, by, rect.unit * 1.2, 0, Math.PI * 2);
      context.fill();
    }
  }
  context.restore();
}

// The part of a sprite that is not see-through, measured once so every machine stands the same height
const spriteBounds = new WeakMap();
function opaqueBounds(sprite) {
  if (!spriteBounds.has(sprite)) {
    const w = sprite.naturalWidth;
    const h = sprite.naturalHeight;
    const copy = document.createElement('canvas');
    copy.width = w;
    copy.height = h;
    const ctx = copy.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(sprite, 0, 0);
    const { data } = ctx.getImageData(0, 0, w, h);
    let top = h;
    let bottom = 0;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 40) continue;
      const row = Math.floor(i / 4 / w);
      if (row < top) top = row;
      if (row > bottom) bottom = row;
    }
    spriteBounds.set(sprite, bottom > top ? { top, bottom: bottom + 1 } : { top: 0, bottom: h });
  }
  return spriteBounds.get(sprite);
}

function drawCabinet(rect, m, isTarget) {
  const box = cabinetBox(m);
  const x = rect.x + box.x1 * rect.unit;
  const y = rect.y + box.y1 * rect.unit;
  const w = box.w * rect.unit;
  const h = box.h * rect.unit;
  context.save();
  if (isTarget) {
    context.strokeStyle = '#ffe082';
    context.lineWidth = 3;
    context.shadowColor = '#ffe082';
    context.shadowBlur = 12;
    context.strokeRect(x, y, w, h);
    context.shadowBlur = 0;
  }
  const sprite = cabinetSprites[m.id];
  if (sprite?.complete && sprite.naturalWidth) {
    const { top, bottom } = opaqueBounds(sprite);
    const scale = h / (bottom - top);
    const sw = sprite.naturalWidth * scale;
    context.drawImage(sprite, x + w / 2 - sw / 2, y - top * scale, sw, sprite.naturalHeight * scale);
  } else {
    context.fillStyle = '#4a2430';
    context.strokeStyle = '#e6c278';
    context.lineWidth = 2;
    context.fillRect(x + w * 0.08, y, w * 0.84, h);
    context.strokeRect(x + w * 0.08, y, w * 0.84, h);
  }
  context.restore();
}

// Machines, guests and the hero, back to front, so whoever is nearer the bottom is in front
function drawStandingThings(rect, target) {
  const things = (BOARDS[world.scene]?.machines ?? []).map(m => ({
    y: cabinetBox(m).y2 - 0.3,
    draw: () => drawCabinet(rect, m, target?.kind === 'machine' && target.id === m.id),
  }));
  for (const npc of sceneNpcs()) {
    const step = npc.isMoving ? (npc.walkStep ?? 0) : 0;
    things.push({ y: npc.y, draw: () => drawSpriteAt(rect, npc.x, npc.y, npc.facing, npc.avatarIndex, npc.walkSheet ?? null, false, step) });
  }
  if (world.scene === 'vip') {
    for (const actor of getVaultRouletteActors()) {
      things.push({
        y: actor.y,
        draw: () => {
          drawSpriteAt(rect, actor.x, actor.y, actor.facing, actor.avatarIndex, actor.walkSheet, false, 0);
          drawVaultActorBubble(rect, actor);
        },
      });
    }
  }
  things.push({ y: avatar.y + 0.01, draw: () => drawPlayer(rect) });
  things.sort((a, b) => a.y - b.y);
  for (const thing of things) thing.draw();
}

const PLATE_NAMES = {
  tennessee: 'TENNESSEE TALKIN’',
  'tennessee-encore': 'CINDERELLA ENCORE',
  harbor: 'HARBOR',
  mission: 'MISSION',
  signal: 'SIGNAL',
  starboard: 'STARBOARD',
  internet: 'GOOD NEWS',
  entertainment: 'MARQUEE',
  sunday: 'SUNDAY',
  starlight: 'STARLIGHT',
  tallships: 'TALL SHIPS',
  moon: 'MOON',
  synth: 'PORTRAIT',
  track: 'FINISH LINE',
  rivalry: 'RIVALRY',
  radio: 'RADIO',
  keepsakes: 'KEEPSAKES',
  arcade: 'ARCADE',
  garden: 'GARDEN',
  butterfly: 'BUTTERFLY',
  roadtrip: 'ROADTRIP',
  motel: 'NEON INN',
};

// Name plates big enough to read: the machine in front of her, any with a bonus waiting,
// the showpieces, and the closest few that fit without covering each other or the hero
function drawCabinetPlates(rect, target) {
  const overlaps = (a, b) => a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
  const hx = rect.x + avatar.x * rect.unit;
  const hy = rect.y + avatar.y * rect.unit;
  const taken = [{ x1: hx - rect.unit * 0.4, y1: hy - rect.unit * 1.1, x2: hx + rect.unit * 0.4, y2: hy + rect.unit * 0.2 }];
  for (const prop of getWorldStoryProps(world.scene, save)) {
    const cx = rect.x + prop.x * rect.unit;
    const cy = rect.y + prop.y * rect.unit;
    taken.push({ x1: cx - rect.unit * 1.7, y1: cy, x2: cx + rect.unit * 1.7, y2: cy + Math.max(16, rect.unit * 0.34) + 20 });
  }
  const plates = (BOARDS[world.scene]?.machines ?? []).map((m) => {
    const isTarget = target?.kind === 'machine' && target.id === m.id;
    const hasBonus = Boolean(save.bonuses[m.id]?.pendingPrize);
    const far = Math.hypot(world.x - m.approachX, world.y - m.approachY);
    return { m, isTarget, hasBonus, far, rank: isTarget ? 0 : hasBonus ? 1 : m.featured ? 2 : 3 };
  }).sort((a, b) => a.rank - b.rank || a.far - b.far);
  let extras = 0;
  for (const { m, isTarget, hasBonus, far, rank } of plates) {
    if (rank === 3 && (far > 4.5 || extras >= 4)) continue;
    const tier = getHeroCabinetAffinity(save.settings.avatarIndex, m.id).tier;
    const affinity = tier === 'lucky' ? '★ ' : tier === 'advantage' ? '✓ ' : '';
    const text = `${hasBonus ? '✦ ' : ''}${affinity}${PLATE_NAMES[m.id] ?? CABINETS[m.id].title.toUpperCase()}`;
    const cy = rect.y + (cabinetBox(m).y1 - 0.1) * rect.unit;
    const box = labelBox(text, rect.x + m.x * rect.unit, cy, Math.min(13, labelSize(rect)), ...labelEdges(rect, rect.x + m.x * rect.unit));
    if (!isTarget && taken.some(other => overlaps(box, other))) continue;
    taken.push(box);
    if (rank === 3) extras++;
    labelHits.push({ ...box, target: { ...m, kind: 'machine' } });
    drawLabel(
      box,
      hasBonus ? 'rgba(130, 74, 22, 0.94)' : m.featured ? 'rgba(54, 22, 48, 0.92)' : 'rgba(14, 18, 24, 0.88)',
      isTarget || hasBonus || m.featured ? '#ffe8a3' : '#ece4d4',
      isTarget ? '#ffe082' : null
    );
  }
}

function drawSpriteAt(rect, gx, gy, facing, avatarIdx, customSheetKey = null, isPlayer = false, frameStep = 0) {
  const x = rect.x + (gx / 18) * rect.w;
  const y = rect.y + (gy / 12) * rect.h;
  const unit = rect.unit;
  context.fillStyle = 'rgba(0,0,0,.4)';
  context.beginPath();
  context.ellipse(x, y + unit * 0.16, unit * 0.27, unit * 0.12, 0, 0, Math.PI * 2);
  context.fill();
  const direction = { down: 0, up: 1, left: 2, right: 3 }[facing] ?? 0;
  const prodRow = [0, 3, 1, 2][direction];
  const frames = [[0, 1, 2], [3, 4, 5], [6, 7], [8, 9]][direction];
  const row = Number.isInteger(avatarIdx) ? avatarIdx : 0;

  let sprite = null;
  if (customSheetKey && npcWalkSheets[customSheetKey]) {
    sprite = npcWalkSheets[customSheetKey][prodRow]?.[frameStep % 8];
  } else if (isPlayer) {
    sprite = stagedWalking
      ? walkingFrames?.[prodRow]?.[frameStep % 8]
      : walkingFrames?.[row]?.[frames[frameStep % frames.length]] ?? walkingFrames?.[0]?.[frames[frameStep % frames.length]];
  } else if (legacyNpcFrames) {
    sprite = legacyNpcFrames[row]?.[frames[frameStep % frames.length]] ?? legacyNpcFrames[0]?.[frames[frameStep % frames.length]];
  } else {
    sprite = stagedWalking
      ? walkingFrames?.[prodRow]?.[frameStep % 8]
      : walkingFrames?.[row]?.[frames[frameStep % frames.length]];
  }
  if (sprite) {
    context.drawImage(sprite, x - unit * 0.46, y - unit * 1.18, unit * 0.92, unit * 1.44);
  } else {
    context.fillStyle = '#a84e46';
    context.fillRect(x - unit * 0.18, y - unit * 0.32, unit * 0.36, unit * 0.54);
  }
}

// Whoever she is playing as is not also standing around the ship.
function sceneNpcs() {
  const star = getPlayableHero(save.settings.avatarIndex ?? 0).id;
  return (activeSceneNpcs.length ? activeSceneNpcs : getActiveSceneNpcs(world.scene, performance.now(), world)).filter(npc => npc.id !== star);
}

function drawNpcTags(rect, timestamp) {
  const defeated = save.brawls?.defeated ?? [];
  const screenWidth = canvas.getBoundingClientRect().width;
  for (const npc of sceneNpcs()) {
    const px = rect.x + (npc.x / 18) * rect.w;
    const py = rect.y + (npc.y / 12) * rect.h;
    if (timestamp < (dizzyNpcs.get(npc.id) ?? 0)) {
      context.save();
      context.textAlign = 'center';
      context.font = `${Math.max(12, Math.round(rect.unit * 0.24))}px system-ui`;
      context.fillText('💫⭐', px, py - rect.unit * 1.38);
      context.restore();
    }
    if (npc.nearPlayer) {
      const isKOd = defeated.includes(npc.id);
      const tag = isKOd ? `${npc.name} · 🥊 KO'D (Rematch!)` : `${npc.name} · ${npc.task}`;
      const box = labelBox(tag, px, py - rect.unit * 1.42, Math.min(13, labelSize(rect)), 0, screenWidth);
      drawLabel(box, isKOd ? 'rgba(64, 24, 34, 0.92)' : 'rgba(20, 12, 24, 0.88)', '#ffe8a3');
    }
  }
}

function drawPlayer(rect) {
  const hero = getPlayableHero(save.settings.avatarIndex ?? 0);
  const pFrame = playerIsMoving ? Math.floor(playerWalkClock / 110) : 0;
  if (hero.walkSheet === 'player-contender') {
    drawSpriteAt(rect, avatar.x, avatar.y, world.facing, 0, null, true, pFrame);
  } else if (npcWalkSheets[hero.walkSheet]) {
    drawSpriteAt(rect, avatar.x, avatar.y, world.facing, 0, hero.walkSheet, true, pFrame);
  } else {
    drawSpriteAt(rect, avatar.x, avatar.y, world.facing, hero.legacyRow ?? 0, null, false, pFrame);
  }
}

function renderProceduralWorld(rect, board, base) {
  context.fillStyle = world.scene === 'boardwalk' ? '#123e49' : '#201c25';
  context.fillRect(rect.x, rect.y, rect.w, rect.h);
  const unit = rect.unit;
  for (let row = 0; row < board.height; row++) {
    for (let column = 0; column < board.width; column++) {
      const px = rect.x + column * unit;
      const py = rect.y + row * unit;
      const colorIndex = (hash32(`${world.scene}:${column}:${row}`) % 3) + 1;
      context.fillStyle = base[colorIndex];
      context.fillRect(px, py, unit + 0.5, unit + 0.5);
    }
  }
}

function sceneGuidance() {
  const touch = touchScreen.matches;
  const chapter = nextStory(save);
  if (chapter?.ready) {
    if (chapter.scene === world.scene) {
      const label = getWorldStoryProps(world.scene, save).find(p => p.chapterIndex === chapter.index)?.label ?? chapter.propLabel;
      return `Story clue ready! ${touch ? 'Tap' : 'Walk up to'} “${label}”.`;
    }
    const place = chapter.scene === 'corridor' ? 'in the ship’s corridors' : `at the ${VENUES[chapter.scene].name}`;
    return `Story waiting: “${chapter.title.split(' · ').pop()}”, ${place}.`;
  }
  if (world.scene === 'boardwalk') {
    if (!touch) return 'Walk north onto the gangway to board, west to Boardwalk Words, or east to Slick Velvet.';
    return save.discovered.includes('corridor')
      ? 'Tap the ship to climb aboard, or walk left to the Boardwalk Words booth.'
      : 'Tap where you want to walk. Tap the ship to climb aboard.';
  }
  if (world.scene === 'corridor') {
    if (touch) {
      return save.vipUnlocked
        ? 'Tap a door to go in. The Velvet Vault is open for you!'
        : 'Tap a door to go in. Beat Kung-Fu Carl to open the Velvet Vault.';
    }
    return save.vipUnlocked
      ? 'Walk north to Seafarer, east to Promenade, or west into The Velvet Vault!'
      : 'Walk north to Seafarer, east to Promenade, or beat Kung-Fu Carl to unlock the West VIP Vault.';
  }
  if (world.scene === 'vip') {
    return touch
      ? 'Welcome to The Velvet Vault! Tap the big table to play.'
      : 'Welcome to The Velvet Vault! Spin the High-Roller Table or return east.';
  }
  if (world.scene === 'deck') return `Welcome to the Observation Deck! ${touch ? 'Tap' : 'Approach'} Lady Starlight.`;
  if (touch) return 'Tap where you want to walk. Tap a machine to play.';
  if (world.scene === 'lounge') return 'Walk into or click any Promenade cabinet, Cinderella Encore, the Lucky Wheel, or Cargo Shuffle.';
  return 'Walk into or click any slot machine, card table, or character!';
}

function getInteractable() {
  const board = BOARDS[world.scene];
  const nearAndClear = (x, y, dist = 1.65) =>
    Math.hypot(world.x - x, world.y - y) < dist && hasLineOfAccess(world.scene, world.x, world.y, x, y);

  // Story props and activities in current scene
  const storyProps = getWorldStoryProps(world.scene, save);
  const prop = storyProps.find(p => nearAndClear(p.x, p.y, 1.9));
  if (prop) return prop;

  // Doors, tables and machines come before people, so a passer-by never takes over the button.
  // The door range stops short of where each door drops her off, so she isn't offered the way back.
  const exit = board.exits.find(item => isExitOpen(item) && nearAndClear(item.x, item.y, 1.35));
  if (exit) return { ...exit, kind: 'exit' };

  const pit = (PIT_TABLES[world.scene] ?? []).find(t => Math.hypot(world.x - t.x, world.y - t.y) < 1.95);
  if (pit) return pit;

  if (world.scene === 'boardwalk' && nearAndClear(WORDS_BOOTH.x, WORDS_BOOTH.y, 1.8)) return WORDS_BOOTH;

  const machine = nearestMachine(item => nearAndClear(item.approachX, item.approachY, 1.25));
  if (machine) return { ...machine, kind: 'machine', prompt: `Play ${CABINETS[machine.id].title}` };

  // Living ship NPCs (single source of truth from activeSceneNpcs, no line-of-access block)
  const npc = sceneNpcs()
    .filter(n => Math.hypot(world.x - n.x, world.y - n.y) < 1.95)
    .sort((a, b) => Math.hypot(world.x - a.x, world.y - a.y) - Math.hypot(world.x - b.x, world.y - b.y))[0];
  if (npc) return { kind: 'npc', ...npc, prompt: `Talk to ${npc.name}` };

  return null;
}

// The machine whose front mat is closest to the hero, out of those that pass the test
function nearestMachine(test) {
  const reach = m => Math.hypot(world.x - m.approachX, world.y - m.approachY);
  return BOARDS[world.scene].machines.filter(test).sort((a, b) => reach(a) - reach(b))[0] ?? null;
}

function safeWorldLocation(location) {
  const { scene, x, y, facing } = location;
  const targetScene = BOARDS[scene] ? scene : 'boardwalk';
  if (canStandAt(targetScene, x, y)) return { scene: targetScene, x, y, facing };
  let nearest;
  let distance = Infinity;
  for (let py = 1; py <= 11; py += 0.5) {
    for (let px = 1; px <= 17; px += 0.5) {
      if (!canStandAt(targetScene, px, py)) continue;
      const candidate = Math.hypot(x - px, y - py);
      if (candidate < distance) {
        nearest = { scene: targetScene, x: px, y: py, facing };
        distance = candidate;
      }
    }
  }
  return nearest ?? { scene: 'boardwalk', x: 9, y: 9, facing: 'up' };
}

function syncMusic() {
  if (!$('brawl-overlay').classList.contains('hidden')) return;
  if (!$('main-menu').classList.contains('hidden')) return setMusic('menu', '', 0, save.settings);
  const id = cabinetUI.getActiveId();
  if (id && !$('cabinet-screen').classList.contains('hidden')) {
    const bonus = save.bonuses[id];
    return setMusic('cabinet', id, bonus?.pendingPrize?.tier ?? bonus?.tier ?? 0, save.settings);
  }
  setMusic('room', world.scene, 0, save.settings);
}

function refreshWorldHeading() {
  syncMusic();
  const hero = getPlayableHero(save.settings.avatarIndex ?? 0);
  const board = BOARDS[world.scene];
  if ($('scene-title')) $('scene-title').textContent = board.title;
  if ($('venue-label')) $('venue-label').textContent = `${board.label} · ${hero.name.toUpperCase()}`;
  const mmStatus = $('mm-status');
  if (mmStatus) {
    const chip = (icon, label, amount) => `<span class="mm-chip"><img src="/assets/story/ui-${icon}.png" alt=""><b>${amount.toLocaleString()}</b> ${label}</span>`;
    mmStatus.innerHTML = chip('bread-coin', 'Bread', save.credits) + chip('ticket', 'Tickets', save.tickets) + chip('story-star', 'Story', save.storyPoints);
    $('mm-star-img').src = hero.brawlCutout;
    $('mm-star-name').textContent = hero.name;
    $('mm-place').textContent = board.title;
  }
}

function move(dx, dy, speedMult = 1) {
  if (cabinetUI.getActiveId() || !$('modal-layer').classList.contains('hidden') || !$('main-menu').classList.contains('hidden') || document.activeElement?.tagName === 'INPUT') return;
  if (document.activeElement?.tagName === 'BUTTON') document.activeElement.blur();
  const direction = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
  world.facing = direction;
  stepFrame++;
  const stepSize = 0.48 * speedMult;
  const nextX = world.x + dx * stepSize;
  const nextY = world.y + dy * stepSize;
  if (canStandAt(world.scene, nextX, nextY)) {
    world.x = nextX;
    world.y = nextY;
  } else if (canStandAt(world.scene, nextX, world.y)) {
    world.x = nextX;
  } else if (canStandAt(world.scene, world.x, nextY)) {
    world.y = nextY;
  }
  save.location = { scene: world.scene, x: world.x, y: world.y, facing: world.facing };
  writeSave(() => persistSave(save), true);

  // Fluid walk-through doors (no Enter needed)
  const now = performance.now();
  if (now - lastDoorTransitionAt > 450) {
    const exit = BOARDS[world.scene]?.exits?.find(
      item => isExitOpen(item) && Math.hypot(world.x - item.x, world.y - item.y) < 1.05
    );
    if (exit) {
      lastDoorTransitionAt = now;
      playSound('uiClick', save.settings);
      travel({ scene: exit.to, x: exit.tx, y: exit.ty, facing: world.facing });
      return;
    }
  }

  // Bump-to-enter slot cabinet when walking onto its front mat while facing it. Not while walking
  // to a tapped spot: she tapped the floor beyond it, not the machine.
  if (!tapWalkTarget && now - lastCabinetExitAt > 700) {
    const bay = nearestMachine(
      m => Math.hypot(world.x - m.approachX, world.y - m.approachY) < 0.72 && world.facing === m.requiredFacing
    );
    if (bay) {
      playSound('uiClick', save.settings);
      openCabinet(bay.id, bay);
    }
  }
}

function interact() {
  if (cabinetUI.getActiveId() || !$('modal-layer').classList.contains('hidden') || !$('main-menu').classList.contains('hidden')) return;
  const target = getInteractable();
  if (target) activateTarget(target);
}

// Opens or enters whatever was tapped or walked up to
function activateTarget(target) {
  tapWalkTarget = null;
  playSound('uiClick', save.settings);
  if (target.kind === 'machine') {
    openCabinet(target.id, target);
    return;
  }
  if (target.kind === 'npc') {
    openNpcProfileModal(target);
    return;
  }
  if (target.kind === 'pit-table') {
    openPitTableModal(target);
    return;
  }
  if (target.kind === 'words') {
    openBoardwalkWords({ save, writeSave, openModal, onUpdate: updateWallet });
    return;
  }
  if (target.kind === 'activity-cargo') {
    openCargoShuffle({ save, writeSave, openModal, onUpdate: updateWallet });
    return;
  }
  if (target.kind === 'story-prop') {
    const ch = STORY[target.chapterIndex];
    const current = nextStory(save);
    const chapterObj = current && current.index === target.chapterIndex
      ? current
      : { ...ch, index: target.chapterIndex, ready: false };
    openStagedStoryScene({
      chapter: chapterObj,
      save,
      writeSave,
      openModal,
      closeModal,
      artwork,
      onComplete: () => updateWallet(),
    });
    return;
  }
  lastDoorTransitionAt = performance.now();
  travel({ scene: target.to, x: target.tx, y: target.ty, facing: exitFacing(target) });
}

function travel(destination) {
  const location = safeWorldLocation(destination);
  const discovered = [...new Set([...save.discovered, location.scene === 'casino' ? 'seafarer-casino' : location.scene])];
  const next = { ...save, location, discovered };
  if (!writeSave(() => persistSave(next, save))) return;
  Object.assign(save, next);
  Object.assign(world, location);
  keys.clear();
  tapWalkTarget = null;
  refreshWorldHeading();
  closeModal();
}

function showWorld() {
  $('cabinet-screen').classList.add('hidden');
  $('world-screen').classList.remove('hidden');
  cabinetUI.close();
  syncMusic();
  resizeCanvas();
}

function shouldSkipCutscene(id) {
  return Boolean(save.settings?.reducedMotion || save.settings?.skipCutscenesGlobal || save.settings?.skipCutscenesByMachine?.[id]);
}

function playCabinetEntryCutscene(id, onReady) {
  if (shouldSkipCutscene(id)) {
    onReady();
    return;
  }
  const existing = document.getElementById('cabinet-cutscene-overlay');
  existing?.remove();
  const title = CABINETS[id]?.title ?? id;
  const overlay = document.createElement('div');
  overlay.id = 'cabinet-cutscene-overlay';
  overlay.className = 'cabinet-cutscene-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', `Entering ${title}`);
  overlay.innerHTML = `
    <div class="cabinet-cutscene-card">
      <div class="cabinet-power-beam" aria-hidden="true"></div>
      <p class="eyebrow">APPROACHING CABINET</p>
      <h2>${title}</h2>
      <p class="cabinet-cutscene-hint">Powering up… Tap, click, or press any key to skip</p>
    </div>
  `;
  document.body.append(overlay);
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    overlay.removeEventListener('pointerdown', finish);
    window.removeEventListener('keydown', finish, true);
    overlay.remove();
    onReady();
  };
  const timer = window.setTimeout(finish, 1200);
  overlay.addEventListener('pointerdown', finish);
  window.addEventListener('keydown', finish, true);
}

function openCabinet(id, placement, recovering = false) {
  if (save.pendingRound && save.pendingRound.cabinetId !== id) {
    openModal(
      'A saved spin is waiting',
      `<p class="modal-lede">Continue ${CABINETS[save.pendingRound.cabinetId].title} before opening another cabinet.</p>`,
      [{ label: 'Continue saved spin', run: () => { closeModal(); resumeCabinet(save.pendingRound.cabinetId); } }],
      'SAVED ROUND'
    );
    return;
  }
  const launch = () => {
    const next = structuredClone(save);
    if (!recovering && placement) {
      next.returnContext = { ...world, placementId: placement.placementId, cabinetId: id };
    }
    next.cabinets[id] ??= { nextSequence: (save.pendingRound?.sequence ?? 0) + 1, bet: 10 };
    let hotHandsApplied = false;
    if (next.hotHands && getBonusTiers(id) && next.bonuses?.[id] && !next.bonuses[id].pendingPrize && next.bonuses[id].charge < 2) {
      next.bonuses[id].charge = 2;
      next.hotHands = false;
      hotHandsApplied = true;
    }
    if (CABINETS[id]?.isTennesseeTheme && !recovering) {
      next.cabinets[id].visits = (next.cabinets[id].visits ?? 0) + 1;
    }
    const activeGrid = next.cabinets[id].grid ?? CABINETS[id]?.defaultGrid ?? 'classic';
    bet = gridSpinCost(activeGrid);
    next.cabinets[id].bet = bet;
    if (!writeSave(() => persistSave(next, save))) return;
    Object.assign(save, next);
    keys.clear();
    $('world-screen').classList.add('hidden');
    $('cabinet-screen').classList.remove('hidden');
    $('cabinet-screen').classList.toggle('speakeasy-mode', Boolean(placement?.speakeasy || world.scene === 'vip'));
    cabinetUI.open(id, save, bet, artwork);
    syncMusic();
    if (hotHandsApplied) {
      cabinetUI.showWinMessage('🔥 HOT HANDS from your Brawl KO! Bonus started at 2/4 charge!', 'positive');
    }
    refreshFavorite();
    refreshRewardInbox();
    updateWallet();
  };
  if (recovering) launch();
  else playCabinetEntryCutscene(id, launch);
}

function writeSave(action, quiet = false) {
  try {
    action();
    saveTrouble = false;
    return true;
  } catch (error) {
    reportSaveTrouble(error, quiet);
    return false;
  }
}

function reportSaveTrouble(error, quiet = false) {
  const message = error instanceof DOMException
    ? 'This device could not save your game just now. It may be out of room.'
    : error.message;
  $('save-status').textContent = message;
  if (savedElsewhere()) {
    openModal(
      'Your game moved on without this screen',
      '<p class="modal-lede">Another open copy of Boardwalk Dynamite saved newer progress on this device. Tap below to pick up right where it left off.</p>',
      [{ label: 'Load My Latest Game', run: closeModal }],
      'NEWER SAVE FOUND'
    );
    pendingClose = reloadGame; // every way out of this message loads the newer save
    return;
  }
  if (cabinetUI.getActiveId()) {
    cabinetUI.showWinMessage(message, 'soft');
    return;
  }
  if (quiet && saveTrouble) return; // walking saves on every step, so say it once until a save works again
  saveTrouble = true;
  openModal(
    'Your game is not saving',
    `<p class="modal-lede"></p>
     <p class="modal-lede">Download a save file to keep your progress safe, then load the game again.</p>`,
    [
      { label: 'Download My Save File', run: exportCurrentSave },
      { label: 'Load the Game Again', className: 'quiet-button', run: reloadGame },
    ],
    'SAVE TROUBLE'
  );
  $('modal-content').firstElementChild.textContent = message;
}

function savedElsewhere() {
  try {
    return isStale(save);
  } catch {
    return false;
  }
}

function reloadGame() {
  backReady = false;
  window.location.reload();
}

// A second copy of the game (browser tab or installed app) may have saved while this one was in the background.
function reloadIfSavedElsewhere() {
  if (document.visibilityState !== 'hidden' && savedElsewhere()) reloadGame();
}

function spin(useTicket = false) {
  const id = cabinetUI.getActiveId();
  if (!id) return;
  const phase = cabinetUI.getPhase();
  if (phase === 'spinning' || phase === 'stopping' || phase === 'evaluating' || phase === 'cascading' || phase === 'feature-playing') {
    return;
  }
  if (save.pendingRound) {
    cabinetUI.animateRound(save.pendingRound, true);
    return;
  }
  if (save.cabinets[id]?.pendingEgg) {
    cabinetUI.openGoldenEggOverlay(save.cabinets[id].pendingEgg);
    return;
  }
  if (save.bonuses[id]?.pendingPrize) {
    cabinetUI.openBonusFeature();
    return;
  }
  if (!useTicket && save.settings.creditRisk === 'virtual' && save.credits < bet) {
    openModal(
      `Need ${bet} Credits to Spin`,
      `<p class="modal-lede">This layout costs <strong>${bet} Credits</strong> per spin and you currently have <strong>${save.credits} Bread (Credits)</strong>. Add 100 free virtual credits or switch to Free Play—your story and progress stay intact.</p>`,
      [
        { label: 'Add 100 free credits', className: 'bonus-button', run: () => continueWithoutStake({ ...save, credits: save.credits + 100 }) },
        { label: 'Switch to Free Play', className: 'spin-button', run: () => continueWithoutStake({ ...save, settings: { ...save.settings, creditRisk: 'free', matchProfile: 'easy', bonusIntensity: 'standard' } }) },
      ],
      'LOW VIRTUAL CREDITS'
    );
    return;
  }
  const state = save.cabinets[id];
  const superOptions = useTicket ? cabinetUI.getSuperOptions() : {};
  let round;
  if (!writeSave(() => {
    round = makeRound(save, id, bet, state.nextSequence, useTicket, superOptions);
    commitRound(save, round, bet);
  })) return;
  updateWallet();
  cabinetUI.animateRound(round, false);
}

function continueWithoutStake(next) {
  const id = cabinetUI.getActiveId();
  if (!id || save.pendingRound || !writeSave(() => persistSave(next, save))) return;
  Object.assign(save, next);
  closeModal();
  updateWallet();
  cabinetUI.renderModeAndStake(save, bet);
}

// Leaving a cabinet settles any mid-animation committed spin, but PRESERVES any earned pending bonus
// so the player can return later and play it!
function returnToWorld() {
  const id = cabinetUI.getActiveId();
  if (!id) return;
  if (!writeSave(() => {
    settleRound(save);
    const backLoc = safeWorldLocation(save.returnContext ?? world);
    const bay = BOARDS[backLoc.scene]?.machines?.find(m => m.id === id);
    if (bay) {
      const nudge = { up: [0, 0.45], down: [0, -0.45], left: [0.45, 0], right: [-0.45, 0] }[bay.requiredFacing] ?? [0, 0];
      const nx = backLoc.x + nudge[0];
      const ny = backLoc.y + nudge[1];
      if (canStandAt(backLoc.scene, nx, ny)) {
        backLoc.x = nx;
        backLoc.y = ny;
      }
    }
    const next = { ...save, location: backLoc, returnContext: null };
    persistSave(next, save);
    Object.assign(save, next);
  })) return;
  lastCabinetExitAt = performance.now();
  Object.assign(world, save.location);
  refreshWorldHeading();
  updateWallet();
  showWorld();
}

function resumeCabinet(id) {
  const context = save.returnContext;
  if (context?.cabinetId === id) Object.assign(world, safeWorldLocation(context));
  openCabinet(id, null, true);
  return true;
}

function openModal(title, content, actions = [], kicker = 'BOARDWALK DYNAMITE') {
  keys.clear();
  $('modal-title').textContent = title;
  $('modal-kicker').textContent = kicker;
  $('modal-content').innerHTML = content;
  $('modal-actions').replaceChildren(
    ...actions.map((action) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = action.className ?? 'modal-button';
      button.textContent = action.label;
      button.addEventListener('click', action.run);
      return button;
    })
  );
  $('modal-layer').classList.remove('hidden');
  $('modal-close').focus();
}

function closeModal() {
  if (pendingClose) {
    pendingClose();
    pendingClose = null;
  }
  $('modal-layer').classList.add('hidden');
}

function openJournal() {
  const discoveries = save.discovered.includes('seafarer-casino')
    ? `There are ${Object.keys(CABINETS).length} slot machines to play in the Seafarer and Promenade Casinos.`
    : 'Walk north along the gangway, through the corridor, and into Seafarer Casino.';
  const bonusMachines = Object.keys(CABINETS).filter(id => getBonusTiers(id));
  const totalTiers = bonusMachines.reduce((total, id) => total + (save.bonuses[id]?.tier ?? 0), 0);
  const chapter = nextStory(save);
  const left = chapter ? Math.max(1, (chapter.index + 1) * 5 - save.storyPoints) : 0;
  const objective = !chapter
    ? 'The groove is back and the ship is on course! Play any machine as long as you like.'
    : chapter.ready
      ? `Scene ready at ${chapter.place ?? VENUES[chapter.scene]?.name}. ${chapter.active}`
      : `${left} more spin${left === 1 ? '' : 's'} on any machine to open "${chapter.title}". Free Play and misses count.`;

  const actions = [
    { label: 'Boardwalk Words', className: 'quiet-button', run: () => openBoardwalkWords({ save, writeSave, openModal, onUpdate: updateWallet }) },
    { label: 'Lucky Letter Wheel', className: 'quiet-button', run: () => openLuckyLetterWheel({ save, writeSave, openModal, onUpdate: updateWallet }) },
    { label: 'Cargo Shuffle', className: 'quiet-button', run: () => openCargoShuffle({ save, writeSave, openModal, onUpdate: updateWallet }) },
  ];
  if (!cabinetUI.getActiveId() && !save.pendingRound) {
    actions.unshift({ label: 'Fast Travel & Favorites', run: openDestinations });
  }
  if (chapter?.ready) {
    actions.unshift({
      label: `Play Chapter ${chapter.chapter}: ${chapter.title}`,
      run: () => openStagedStoryScene({
        chapter,
        save,
        writeSave,
        openModal,
        closeModal,
        artwork,
        onComplete: () => updateWallet(),
      }),
    });
  }

  openModal(
    'Your Adventure Journal',
    `<p class="modal-lede">${discoveries}</p>
    <div class="journal-entry"><span>✦</span><div><strong>${chapter ? `Chapter ${chapter.chapter}: ${chapter.title}` : 'Case closed!'}</strong><p>${objective}</p></div></div>
    <div class="journal-stat"><span>Story chapters</span><strong>${save.storyPath.length} / ${STORY.length}</strong></div>
    <div class="journal-stat"><span>Story points</span><strong>${save.storyPoints}</strong></div>
    <div class="journal-stat"><span>Bonus tiers cleared</span><strong>${totalTiers} / ${bonusMachines.length * 5}</strong></div>
    <div class="journal-stat"><span>Slot machines</span><strong>${Object.keys(CABINETS).length}</strong></div>
    <div class="journal-stat"><span>Funk Brawls</span><strong>${save.brawls?.wins ?? 0} wins / ${save.brawls?.fights ?? 0} fights</strong></div>`,
    actions,
    'JOURNAL & ACTIVITIES'
  );
}

function openDestinations() {
  const destinations = Object.entries(VENUES).filter(
    ([id]) =>
      id === 'boardwalk'
      || (id === 'deck' && save.storyPath.length >= 5)
      || save.discovered.includes(id === 'casino' ? 'seafarer-casino' : id)
  );
  const actions = destinations.map(([scene, venue]) => ({
    label: `Go to ${venue.name}`,
    run: () => travel({ scene, x: venue.x, y: venue.y, facing: 'up' }),
  }));
  actions.push(
    ...(save.favorites ?? []).map((id) => ({
      label: `★ ${CABINETS[id].title}`,
      className: 'quiet-button',
      run: () => {
        const placement = Object.values(BOARDS).flatMap(board => board.machines).find(item => item.id === id);
        if (placement) {
          closeModal();
          openCabinet(id, placement);
        }
      },
    }))
  );
  openModal('Fast Travel & Favorites', '<p class="modal-lede">Travel to a discovered venue or jump straight to a favorite cabinet.</p>', actions, 'DESTINATIONS');
}

function refreshFavorite() {
  const id = cabinetUI.getActiveId();
  const enabled = Boolean(id && save.favorites?.includes(id));
  $('favorite-toggle').textContent = enabled ? '★' : '☆';
  $('favorite-toggle').setAttribute('aria-pressed', String(enabled));
}

function showPendingBonusRecovery() {
  const pendingCabinet = Object.entries(save.bonuses).find(([, bonus]) => bonus.pendingPrize)?.[0];
  if (!pendingCabinet) return false;
  const prize = save.bonuses[pendingCabinet].pendingPrize;
  openModal(
    'A bonus is waiting for you',
    `<p class="modal-lede"><strong>${CABINETS[pendingCabinet].title}</strong> saved your Tier ${prize.tier} bonus (<em>${prize.title}</em>). Return to play it whenever you like!</p>`,
    [
      { label: 'Play Bonus Now', run: () => { closeModal(); resumeCabinet(pendingCabinet); } },
      { label: 'Later', className: 'quiet-button', run: closeModal },
    ],
    'SAVED BONUS'
  );
  return true;
}

function showPendingRoundRecovery() {
  const round = save.pendingRound;
  if (!round) return false;
  const cabinet = CABINETS[round.cabinetId];
  openModal(
    'Your spin is ready',
    `<p class="modal-lede">${cabinet.title} saved your committed result and any earned rewards. Continue to finish and settle it once.</p>`,
    [{ label: 'Continue saved spin', run: () => { closeModal(); resumeCabinet(round.cabinetId); } }],
    'SAVED ROUND'
  );
  return true;
}

function openSettings() {
  const volPct = Math.round((save.settings.volume ?? 0.7) * 100);
  openModal(
    'Settings & Play Mode',
    `<div class="settings-list">
      <label>Preset
        <select id="preset-select">
          <option value="">Custom settings</option>
          <option value="easy">Easy Win</option>
          <option value="super">Super Bonus</option>
          <option value="real">Casino Real Feel</option>
          <option value="free">Free Play</option>
        </select>
      </label>
      <label>Match profile
        <select id="profile-select">
          <option value="easy">Easy Win (frequent matches)</option>
          <option value="super">Super Bonus profile</option>
          <option value="real">Casino Real Feel (wider swings)</option>
        </select>
      </label>
      <label>Bonus trail
        <select id="intensity-select">
          <option value="standard">Standard</option>
          <option value="quick">Quick path (Super Bonus)</option>
        </select>
      </label>
      <label>Credit risk
        <select id="risk-select">
          <option value="free">Free Play (no credits at risk)</option>
          <option value="virtual">Optional virtual bet</option>
        </select>
      </label>
      <label class="toggle-row">Reduce motion<input id="motion-toggle" type="checkbox"></label>
      <label class="toggle-row">Skip all cabinet entry cutscenes<input id="skip-cutscenes-toggle" type="checkbox" ${save.settings.skipCutscenesGlobal ? 'checked' : ''}></label>
      <label class="toggle-row">Sound effects<input id="sound-pref" type="checkbox"></label>
      <label class="toggle-row">Music<input id="music-pref" type="checkbox"></label>
      <label>Music Vibe
        <select id="music-vibe-select">
          ${MUSIC_VIBES.map(v => `<option value="${v.id}" ${(save.settings.musicVibe ?? 'auto') === v.id ? 'selected' : ''}>${v.label}</option>`).join('')}
        </select>
      </label>
      <label class="toggle-row">Character voices<input id="voice-pref" type="checkbox"></label>
      <label class="volume-row"><span>Volume (<span id="vol-readout">${volPct}%</span>)</span>
        <input id="volume-slider" type="range" min="0" max="100" step="5" value="${volPct}">
      </label>
      <label class="toggle-row">Portrait cabinet layout<input id="orientation-toggle" type="checkbox"></label>
    </div>`,
    [
      {
        label: 'Save Settings',
        run: () => {
          const settings = {
            ...save.settings,
            matchProfile: $('profile-select').value,
            bonusIntensity: $('intensity-select').value,
            creditRisk: $('risk-select').value,
            reducedMotion: $('motion-toggle').checked,
            skipCutscenesGlobal: Boolean($('skip-cutscenes-toggle')?.checked),
            sound: $('sound-pref').checked,
            music: $('music-pref').checked,
            musicVibe: $('music-vibe-select')?.value ?? 'auto',
            voice: $('voice-pref').checked,
            volume: Number($('volume-slider').value) / 100,
            portrait: $('orientation-toggle').checked,
          };
          const next = { ...save, settings };
          if (!writeSave(() => persistSave(next, save))) return;
          Object.assign(save, next);
          if (!settings.voice || !settings.sound) stopVoice();
          syncMusic();
          updateWallet();
          $('cabinet-art').classList.toggle('portrait-mode', settings.portrait);
          if (cabinetUI.getActiveId()) cabinetUI.renderModeAndStake(save, bet);
          closeModal();
        },
      },
    ],
    'ACCESSIBILITY & PLAY'
  );

  $('profile-select').value = save.settings.matchProfile === 'free' ? 'easy' : save.settings.matchProfile;
  $('intensity-select').value = save.settings.bonusIntensity;
  $('risk-select').value = save.settings.creditRisk;
  $('motion-toggle').checked = save.settings.reducedMotion;
  $('sound-pref').checked = save.settings.sound;
  $('music-pref').checked = save.settings.music !== false;
  $('voice-pref').checked = save.settings.voice !== false;
  $('orientation-toggle').checked = save.settings.portrait;
  $('volume-slider').addEventListener('input', (e) => {
    $('vol-readout').textContent = `${e.target.value}%`;
  });
  $('preset-select').addEventListener('change', (event) => {
    const preset = event.target.value;
    if (!preset) return;
    $('profile-select').value = preset === 'free' ? 'easy' : preset;
    $('intensity-select').value = preset === 'super' ? 'quick' : 'standard';
    $('risk-select').value = preset === 'free' ? 'free' : 'virtual';
  });
}

function selectGrid(gridId) {
  const id = cabinetUI.getActiveId();
  if (!id || save.pendingRound || save.bonuses[id]?.pendingPrize) return;
  const phase = cabinetUI.getPhase();
  if (phase === 'spinning' || phase === 'stopping' || phase === 'cascading') return;
  const state = save.cabinets[id];
  const gridCost = gridSpinCost(gridId);
  const next = { ...save, cabinets: { ...save.cabinets, [id]: { ...state, grid: gridId, bet: gridCost } } };
  if (writeSave(() => persistSave(next, save))) {
    Object.assign(save, next);
    bet = gridCost;
    playSound('uiClick', save.settings);
    cabinetUI.renderIdleReels(save);
    cabinetUI.renderBonusTrack(save);
    cabinetUI.renderModeAndStake(save, bet);
    const label = gridId === 'classic' ? '3×3 Classic (9 Credits)' : gridId === 'tower' ? '3×5 Tower (15 Credits)' : '5×5 Grand Tower (25 Credits)';
    cabinetUI.showWinMessage(`Switched to ${label}.`, 'soft');
  }
}

function exportCurrentSave() {
  downloadFile(exportSave(save), `boardwalk-dynamite-save-v${save.version}.json`);
  $('save-status').textContent = 'Save file downloaded';
  showToast('Save file downloaded. Look in your Downloads.');
  window.setTimeout(updateWallet, 2200);
}

function downloadFile(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function showToast(text) {
  let toast = $('app-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'app-toast';
    toast.setAttribute('role', 'status');
    toast.style.cssText = 'position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom, 0px));transform:translateX(-50%);z-index:70;width:max-content;max-width:86vw;padding:12px 18px;border:1px solid #d4a94f;border-radius:12px;background:#12232a;color:#ffe8a3;font:600 16px/1.4 system-ui,sans-serif;text-align:center;pointer-events:none;';
    document.body.append(toast);
  }
  toast.textContent = text;
  toast.classList.remove('hidden');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.add('hidden'), 3600);
}

// Make a whole different save the current game. Throws if this device cannot store it.
function adoptSave(next) {
  replaceSave(next);
  save = next;
  Object.assign(world, safeWorldLocation(save.location));
  tapWalkTarget = null;
  showWorld();
  closeModal();
  refreshWorldHeading();
  updateWallet();
  $('cabinet-art').classList.toggle('portrait-mode', save.settings.portrait);
}

// Event wiring
$('save-export').addEventListener('click', exportCurrentSave);
$('save-import').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    adoptSave(importSave(await file.text()));
    if (!showPendingRoundRecovery()) showPendingBonusRecovery();
  } catch (error) {
    const stillUnreadable = loadResult.corrupted && localStorage.getItem(SAVE_KEY) === loadResult.rawBackup;
    openModal(
      'Could not load that save',
      '<p class="modal-lede"></p>',
      stillUnreadable ? [{ label: 'Go Back', run: showCorruptSaveRecovery }] : []
    );
    $('modal-content').firstElementChild.textContent = error instanceof SyntaxError
      ? 'That file is not a Boardwalk Dynamite save. Look for one that ends in .json.'
      : error.message;
  }
  event.target.value = '';
});

$('journal-open').addEventListener('click', openJournal);
$('interact-button').addEventListener('click', () => {
  interact();
  $('interact-button').blur();
});
$('settings').addEventListener('click', openSettings);
$('cabinet-info').addEventListener('click', () => cabinetUI.openPaytableModal());
$('modal-close').addEventListener('click', closeModal);
$('modal-layer').addEventListener('click', (event) => {
  if (event.target === $('modal-layer')) closeModal();
});
$('leave-cabinet').addEventListener('click', returnToWorld);
$('favorite-toggle').addEventListener('click', () => {
  const id = cabinetUI.getActiveId();
  if (!id) return;
  const favorites = save.favorites ?? [];
  const next = { ...save, favorites: favorites.includes(id) ? favorites.filter(x => x !== id) : [...favorites, id] };
  if (writeSave(() => persistSave(next, save))) {
    Object.assign(save, next);
    refreshFavorite();
  }
});
$('spin').addEventListener('click', () => spin(false));
$('ticket-spin').addEventListener('click', () => spin(true));
$('resolve-bonus').addEventListener('click', () => cabinetUI.openBonusFeature());

$('grid-pills').querySelectorAll('button[data-grid]').forEach((btn) => {
  btn.addEventListener('click', () => selectGrid(btn.dataset.grid));
});
$('grid-select').addEventListener('change', (event) => selectGrid(event.target.value));

$('bet-down').addEventListener('click', () => {
  bet = Math.max(1, bet - 5);
  cabinetUI.renderModeAndStake(save, bet);
});
$('bet-up').addEventListener('click', () => {
  bet = Math.min(50, bet + 5);
  cabinetUI.renderModeAndStake(save, bet);
});
$('sound-toggle').addEventListener('click', () => {
  const next = { ...save, settings: { ...save.settings, sound: !save.settings.sound } };
  if (writeSave(() => persistSave(next, save))) {
    Object.assign(save, next);
    if (!save.settings.sound) stopVoice();
    syncMusic();
    updateWallet();
    if (save.settings.sound) playSound('uiClick', save.settings);
  }
});

window.addEventListener('keydown', (event) => {
  if (welcomeCard || !$('brawl-overlay')?.classList.contains('hidden')) return;
  if (event.key === 'Escape') {
    if (!$('modal-layer').classList.contains('hidden')) {
      event.preventDefault();
      closeModal();
      return;
    }
    const activeId = cabinetUI.getActiveId();
    if (activeId) {
      event.preventDefault();
      if (isShown('main-menu')) {
        if (!menuIsHome) closeMainMenu();
        return;
      }
      if (cabinetUI.closeBonusOverlay?.()) return;
      returnToWorld();
      return;
    }
  }
  if (!$('modal-layer').classList.contains('hidden') || event.target.closest?.('input, select, textarea')) return;
  // The main menu keeps its own keys, so Enter presses the button that has focus.
  if (!$('main-menu').classList.contains('hidden')) return;
  const id = cabinetUI.getActiveId();
  if ((event.key === 'Enter' || event.key === ' ') && event.target.closest?.('button, a')) return;
  if (!id && (event.key === 'Enter' || event.key === ' ' || event.key.toLowerCase() === 'e')) {
    if (!event.repeat) {
      event.preventDefault();
      document.activeElement?.blur?.();
      interact();
    }
    return;
  }
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
  keys.add(event.key.toLowerCase());
  if (event.repeat) return;
  if ((event.key === 'Enter' || event.key === ' ') && id) {
    if (cabinetUI.getPhase() === 'feature-playing') return;
    if (save.bonuses[id]?.pendingPrize && !save.pendingRound) cabinetUI.openBonusFeature();
    else spin(false);
  }
});
window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => { keys.clear(); playerIsMoving = false; });

let lastTickTs = 0;
function tick(timestamp) {
  const dt = lastTickTs ? Math.min(50, Math.max(0, timestamp - lastTickTs)) : 16;
  lastTickTs = timestamp;
  let dx = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
  let dy = (keys.has('arrowdown') || keys.has('s') ? 1 : 0) - (keys.has('arrowup') || keys.has('w') ? 1 : 0);
  if (dx || dy || stickVec.active) {
    tapWalkTarget = null;
  }
  if (!dx && !dy && stickVec.active && Math.hypot(stickVec.x, stickVec.y) > 0.14) {
    dx = stickVec.x;
    dy = stickVec.y;
  } else if (!dx && !dy && tapWalkTarget) {
    const tdx = tapWalkTarget.x - world.x;
    const tdy = tapWalkTarget.y - world.y;
    const dist = Math.hypot(tdx, tdy);
    if (dist < 0.25) {
      tapWalkTarget = null;
    } else {
      dx = tdx / dist;
      dy = tdy / dist;
    }
  }
  const canMove = !welcomeCard && !cabinetUI.getActiveId() && $('brawl-overlay').classList.contains('hidden') && $('modal-layer').classList.contains('hidden') && $('main-menu').classList.contains('hidden');
  if (canMove && (dx || dy)) {
    const mag = Math.hypot(dx, dy);
    const nx = mag > 1 ? dx / mag : dx;
    const ny = mag > 1 ? dy / mag : dy;
    const prevX = world.x;
    const prevY = world.y;
    playerIsMoving = true;
    playerWalkClock += dt;
    move(nx, ny, (dt / 1000) * 9.5);
    if (tapWalkTarget && Math.hypot(world.x - prevX, world.y - prevY) < 0.005) {
      tapWalkTarget = null;
    }
  } else {
    playerIsMoving = false;
  }
  requestAnimationFrame(tick);
}

const stickEl = $('virtual-stick');
const stickKnob = $('virtual-stick-knob');
if (stickEl && stickKnob) {
  const maxR = 30;
  const updateStick = (clientX, clientY) => {
    const r = stickEl.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    let vx = clientX - cx;
    let vy = clientY - cy;
    const d = Math.hypot(vx, vy);
    if (d > maxR) {
      vx = (vx / d) * maxR;
      vy = (vy / d) * maxR;
    }
    stickVec.x = vx / maxR;
    stickVec.y = vy / maxR;
    stickKnob.style.transform = `translate(${vx.toFixed(1)}px, ${vy.toFixed(1)}px)`;
  };
  const resetStick = () => {
    stickVec.active = false;
    stickVec.pointerId = null;
    stickVec.x = 0;
    stickVec.y = 0;
    stickKnob.style.transform = 'translate(0px, 0px)';
  };
  stickEl.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    stickVec.active = true;
    stickVec.pointerId = e.pointerId;
    stickEl.setPointerCapture?.(e.pointerId);
    updateStick(e.clientX, e.clientY);
  });
  stickEl.addEventListener('pointermove', (e) => {
    if (!stickVec.active || e.pointerId !== stickVec.pointerId) return;
    e.preventDefault();
    updateStick(e.clientX, e.clientY);
  });
  stickEl.addEventListener('pointerup', resetStick);
  stickEl.addEventListener('pointercancel', resetStick);
  stickEl.addEventListener('lostpointercapture', resetStick);
  stickEl.addEventListener('contextmenu', (e) => e.preventDefault());
}
$('mobile-interact-btn')?.addEventListener('click', () => { interact(); $('mobile-interact-btn').blur(); });
$('mobile-journal-btn')?.addEventListener('click', openJournal);
$('mobile-control-deck')?.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// 'click', not 'pointerdown': on a touch screen the rest of the tap would press whatever just opened.
canvas.addEventListener('click', (event) => {
  const bounds = canvas.getBoundingClientRect();
  const rect = getWorldViewRect(bounds.width, bounds.height);
  const px = event.clientX - bounds.left;
  const py = event.clientY - bounds.top;
  const gx = ((px - rect.x) / rect.w) * 18;
  const gy = ((py - rect.y) / rect.h) * 12;

  const board = BOARDS[world.scene];
  const label = labelHits.find(s => px >= s.x1 && px <= s.x2 && py >= s.y1 && py <= s.y2);
  const target = label?.target ?? pickTapTarget(world.scene, gx, gy, {
    props: getWorldStoryProps(world.scene, save),
    tables: PIT_TABLES[world.scene],
    words: world.scene === 'boardwalk' ? WORDS_BOOTH : null,
    machines: board.machines.map(m => ({ ...m, kind: 'machine' })),
    exits: board.exits.filter(isExitOpen).map(exit => ({ ...exit, kind: 'exit' })),
    npcs: sceneNpcs().map(npc => ({ kind: 'npc', ...npc })),
  });
  if (target) {
    if (target.kind === 'machine') {
      world.x = target.approachX;
      world.y = target.approachY;
      world.facing = target.requiredFacing;
    }
    activateTarget(target);
  } else if (Math.hypot(gx - world.x, gy - (world.y - 0.5)) < 0.6 && getInteractable()) {
    interact(); // a tap on the hero uses whatever is in front of him
  } else if (gx >= 0.5 && gx <= 17.5 && gy >= 0.5 && gy <= 11.5) {
    tapWalkTarget = { x: gx, y: gy };
  }
});

window.addEventListener('resize', resizeCanvas);
window.addEventListener('online', updateWallet);
window.addEventListener('offline', updateWallet);
window.addEventListener('focus', reloadIfSavedElsewhere);
window.addEventListener('pageshow', reloadIfSavedElsewhere);
document.addEventListener('visibilitychange', reloadIfSavedElsewhere);

// Expose a clean read-only debug hook for local verification scripts (never mutates rules)
window.__BOARDWALK_STATE__ = () => ({
  scene: world.scene,
  activeCabinet: cabinetUI.getActiveId(),
  phase: cabinetUI.getPhase(),
  save,
});

// Main Menu, Character Selection, Corrupt-Save Recovery, & Developer Testing Harness
function openMainMenu(asHome = true) {
  menuIsHome = asHome;
  refreshWorldHeading();
  $('mm-restore')?.classList.toggle('hidden', !adventuresSetAside().length);
  askOfflineStatus();
  $('main-menu').classList.remove('hidden');
  syncMusic();
}

function closeMainMenu() {
  $('main-menu').classList.add('hidden');
  syncMusic();
}

// Android Back. Each open layer owns one browser history entry, so Back closes the top layer and only
// leaves the game from the main menu. The entries are added right after the tap that opened the layer,
// because Chrome skips entries a page adds by itself, and removed again when a layer closes another way.
let backReady = false;
let backTarget = null; // depth we asked the browser to go back to, until it gets there
let backWatcher = null; // closes the very first card or message when Back is pressed before any tap

const isShown = (id) => !$(id).classList.contains('hidden');
const historyDepth = () => window.history.state?.boardwalkLayer ?? 0;

function layerDepth() {
  if (welcomeCard) return 1;
  let depth = Number(isShown('modal-layer')) + Number(isShown('brawl-overlay'));
  if (isShown('main-menu')) {
    if (menuIsHome) return depth;
    depth++;
  }
  depth++;
  if (cabinetUI.getActiveId()) depth += 1 + Number(isShown('bonus-overlay'));
  return depth;
}

function closeTopLayer() {
  if (welcomeCard) {
    if (welcomeCard.closeWelcome) welcomeCard.closeWelcome();
    else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  } else if (isShown('brawl-overlay')) {
    $('brawl-retreat')?.click(); // does nothing once the last punch has landed
  } else if (isShown('modal-layer')) {
    closeModal();
  } else if (isShown('main-menu')) {
    if (!menuIsHome) closeMainMenu();
  } else if (cabinetUI.getActiveId()) {
    if (!cabinetUI.closeBonusOverlay?.()) returnToWorld();
  } else {
    openMainMenu();
  }
}

function syncBackEntries() {
  if (!backReady || backTarget !== null) return;
  const want = layerDepth();
  const at = historyDepth();
  const untouched = navigator.userActivation?.hasBeenActive === false;
  if (want <= at || !untouched) {
    backWatcher?.destroy();
    backWatcher = null;
  }
  if (want < at) {
    backTarget = want;
    window.history.go(want - at);
    window.setTimeout(() => {
      if (backTarget !== want) return;
      backTarget = null; // the browser had nothing to go back to
      window.history.replaceState({ boardwalkLayer: layerDepth() }, '');
    }, 1500);
  } else if (want > at && untouched) {
    if (!backWatcher && 'CloseWatcher' in window) {
      backWatcher = new window.CloseWatcher();
      backWatcher.onclose = () => {
        backWatcher = null;
        closeTopLayer();
        syncBackEntries();
      };
    }
  } else {
    for (let depth = at + 1; depth <= want; depth++) window.history.pushState({ boardwalkLayer: depth }, '');
  }
}

window.history.scrollRestoration = 'manual';
window.addEventListener('popstate', () => {
  const asked = backTarget;
  backTarget = null;
  if (!backReady) return;
  if ((asked === null || historyDepth() < asked) && historyDepth() < layerDepth()) closeTopLayer();
  syncBackEntries();
});
const layerObserver = new MutationObserver(syncBackEntries);
for (const id of ['main-menu', 'modal-layer', 'brawl-overlay', 'bonus-overlay', 'cabinet-screen']) {
  layerObserver.observe($(id), { attributes: true, attributeFilter: ['class'] });
}
for (const type of ['pointerup', 'click', 'keyup']) window.addEventListener(type, syncBackEntries);
// The title link only points at #world, which would add a history entry that closes nothing.
document.querySelector('.brand')?.addEventListener('click', (event) => event.preventDefault());

// Adventures set aside by New Movie. The newest is first, the second slot keeps the longest older one.
const SET_ASIDE_KEYS = [`${SAVE_KEY}-before-new`, `${SAVE_KEY}-before-new-2`];

function readStoredSave(key) {
  try {
    return validateSave(JSON.parse(localStorage.getItem(key)));
  } catch {
    return null;
  }
}

function hasProgress(candidate) {
  return Boolean(candidate) && (
    candidate.storyPoints > 0
    || candidate.tickets > 0
    || candidate.credits !== emptySave().credits
    || candidate.brawls.fights > 0
    || candidate.activities.wordGamesCompleted.length > 0
  );
}

function adventuresSetAside() {
  return SET_ASIDE_KEYS.map(key => ({ key, adventure: readStoredSave(key) })).filter(item => hasProgress(item.adventure));
}

function setAdventureAside() {
  if (!hasProgress(readStoredSave(SAVE_KEY))) return; // never trade a real backup for an empty game
  const current = localStorage.getItem(SAVE_KEY);
  const [newestKey, olderKey] = SET_ASIDE_KEYS;
  const newest = readStoredSave(newestKey);
  const older = readStoredSave(olderKey);
  if (hasProgress(newest) && localStorage.getItem(newestKey) !== current && (!hasProgress(older) || newest.storyPoints >= older.storyPoints)) {
    localStorage.setItem(olderKey, localStorage.getItem(newestKey));
  }
  localStorage.setItem(newestKey, current);
}

function startNewAdventure() {
  return writeSave(() => {
    setAdventureAside();
    const fresh = emptySave();
    fresh.settings.avatarIndex = save.settings?.avatarIndex ?? 0;
    adoptSave(fresh);
  });
}

function bringBackAdventure(key) {
  const adventure = readStoredSave(key);
  if (!adventure) {
    openModal('Could not bring that one back', '<p class="modal-lede">That adventure could not be read. The game you have now is still safe.</p>');
    return;
  }
  const replaced = localStorage.getItem(SAVE_KEY);
  const keepReplaced = hasProgress(readStoredSave(SAVE_KEY));
  if (!writeSave(() => adoptSave(adventure))) return;
  try {
    if (keepReplaced) localStorage.setItem(key, replaced);
    else localStorage.removeItem(key);
  } catch {
    // The adventure is back either way. The old copy simply stays where it was.
  }
  closeMainMenu();
  if (!showPendingRoundRecovery() && !showPendingBonusRecovery()) showToast('Welcome back! Your adventure is right where you left it.');
}

// Small cards first. A tap opens one star's details, with a single button to play as them.
function openCharacterSelect() {
  const current = save.settings.avatarIndex ?? 0;
  openModal(
    'Pick Your Star',
    `<div class="star-grid">
       ${HERO_ORDER.map((id) => {
         const index = PLAYABLE_HEROES.findIndex(hero => hero.id === id);
         const hero = PLAYABLE_HEROES[index];
         return `<button type="button" class="star-card${index === current ? ' active' : ''}" data-avatar="${index}"${index === current ? ' aria-current="true"' : ''}>
           <img src="${hero.portrait}" alt=""><strong>${hero.name.replace('Businessman', 'Business&shy;man')}</strong>
         </button>`;
       }).join('')}
     </div>
     <div id="star-detail" class="star-detail hidden"></div>`,
    [],
    'TAP A FACE TO MEET THEM'
  );
  document.querySelectorAll('.star-card').forEach((card) => {
    card.addEventListener('click', () => showStarDetail(Number(card.dataset.avatar), card));
  });
}

function showStarDetail(index, card) {
  const hero = PLAYABLE_HEROES[index];
  const playing = index === (save.settings.avatarIndex ?? 0);
  const machines = hero.luckyCabinets.map(id => CABINETS[id].title).join(' and ');
  const detail = $('star-detail');
  detail.innerHTML = `
    <div class="star-detail-art"><img src="${hero.brawlCutout}" alt=""></div>
    <div class="star-detail-text">
      <p class="eyebrow">${hero.sub}</p>
      <h3>${hero.name}</h3>
      <p>${hero.specialty}</p>
      <p><strong>Lucky machines:</strong> ${machines} pay 25% more.</p>
      <p><strong>${hero.brawlPerk.name}:</strong> ${hero.brawlPerk.desc}.</p>
      <div class="star-detail-actions">
        <button type="button" id="star-play" class="spin-button">${playing ? 'Keep Playing as' : 'Play as'} ${hero.name}</button>
        <button type="button" id="star-back" class="quiet-button">See Everyone</button>
      </div>
    </div>`;
  const grid = document.querySelector('.star-grid');
  grid.classList.add('hidden');
  detail.classList.remove('hidden');
  $('star-back').addEventListener('click', () => {
    detail.classList.add('hidden');
    grid.classList.remove('hidden');
    card.focus();
  });
  $('star-play').addEventListener('click', () => {
    const next = { ...save, settings: { ...save.settings, avatarIndex: index } };
    if (!writeSave(() => persistSave(next, save))) return;
    Object.assign(save, next);
    refreshWorldHeading();
    updateWallet();
    closeModal();
    if (!playing) showToast(`You are playing as ${hero.name}!`);
  });
  $('star-play').focus();
}

function showCorruptSaveRecovery() {
  const backupKey = `${SAVE_KEY}-corrupt-backup`;
  const keepCopy = () => {
    if (localStorage.getItem(backupKey) !== loadResult.rawBackup) localStorage.setItem(backupKey, loadResult.rawBackup);
  };
  let copyKept = true;
  try {
    keepCopy();
  } catch {
    copyKept = false;
  }
  openModal(
    'Your saved game could not be read',
    `<p class="modal-lede">The game saved on this device got scrambled and will not open. ${copyKept ? 'A copy of it is tucked away safely, so nothing has been thrown out.' : '<strong>Please tap Download the Old Save before you go on.</strong>'}</p>
     <p class="modal-lede">If you have a save file, tap <strong>Import Save File</strong>. Or tap <strong>Start Fresh</strong> for a brand new game.</p>`,
    [
      { label: 'Import Save File', run: () => $('save-import').click() },
      {
        label: 'Start Fresh',
        className: 'quiet-button',
        run: () => writeSave(() => {
          keepCopy();
          adoptSave(emptySave());
        }),
      },
      {
        label: 'Download the Old Save',
        className: 'quiet-button',
        run: () => {
          downloadFile(new Blob([loadResult.rawBackup], { type: 'text/plain' }), 'boardwalk-dynamite-unreadable-save.txt');
          showToast('Old save downloaded. Look in your Downloads.');
        },
      },
    ],
    'SAVE RECOVERY'
  );
}

function updateDevTelemetry(target) {
  const el = $('dev-telemetry');
  if (!el || $('dev-harness').classList.contains('hidden')) return;
  el.textContent = `scene=${world.scene} pos=(${world.x.toFixed(2)}, ${world.y.toFixed(2)}) facing=${world.facing} target=${target ? target.prompt : 'none'}`;
}

function initDevHarness() {
  const sel = $('dev-cabinet');
  if (sel) {
    sel.innerHTML = Object.values(CABINETS).map(c => `<option value="${c.id}">${c.title} (${c.id})</option>`).join('');
  }
  $('dev-toggle')?.addEventListener('click', () => $('dev-harness').classList.toggle('hidden'));
  $('dev-close')?.addEventListener('click', () => $('dev-harness').classList.add('hidden'));
  $('dev-jump-venue')?.addEventListener('click', () => {
    const scene = $('dev-venue').value;
    const v = VENUES[scene] ?? { x: 9, y: 6 };
    closeMainMenu();
    if (cabinetUI.getActiveId()) returnToWorld();
    travel({ scene, x: v.x, y: v.y, facing: 'up' });
  });
  $('dev-launch-cabinet')?.addEventListener('click', () => {
    const id = $('dev-cabinet').value;
    const placement = Object.values(BOARDS).flatMap(b => b.machines).find(m => m.id === id) ?? { id, placementId: `dev-${id}` };
    closeMainMenu();
    openCabinet(id, placement);
  });
  $('dev-add-credits')?.addEventListener('click', () => {
    const next = { ...save, credits: save.credits + 500 };
    if (writeSave(() => persistSave(next, save))) { Object.assign(save, next); updateWallet(); }
  });
  $('dev-add-tickets')?.addEventListener('click', () => {
    const next = { ...save, tickets: save.tickets + 5 };
    if (writeSave(() => persistSave(next, save))) { Object.assign(save, next); updateWallet(); if (cabinetUI.getActiveId()) cabinetUI.renderBonusTrack(save); }
  });
  $('dev-max-charge')?.addEventListener('click', () => {
    const id = cabinetUI.getActiveId() ?? 'harbor';
    const next = structuredClone(save);
    next.bonuses[id].charge = 3;
    if (writeSave(() => persistSave(next, save))) { Object.assign(save, next); if (cabinetUI.getActiveId()) cabinetUI.renderBonusTrack(save); }
  });
  $('dev-trigger-t5')?.addEventListener('click', () => {
    const id = cabinetUI.getActiveId();
    if (!id || !getBonusTiers(id)) return;
    const next = structuredClone(save);
    next.bonuses[id].tier = 4;
    next.bonuses[id].charge = 3;
    if (writeSave(() => persistSave(next, save))) { Object.assign(save, next); cabinetUI.renderBonusTrack(save); }
  });
  $('dev-story-ready')?.addEventListener('click', () => {
    const next = { ...save, storyPoints: Math.max(save.storyPoints, (save.storyPath.length + 1) * 5) };
    if (writeSave(() => persistSave(next, save))) { Object.assign(save, next); updateWallet(); if (cabinetUI.getActiveId()) cabinetUI.renderStoryPanel(save); }
  });
  $('dev-collision-toggle')?.addEventListener('click', () => { showCollisionDebug = !showCollisionDebug; });
  $('dev-test-save')?.addEventListener('click', () => {
    const cur = localStorage.getItem(SAVE_KEY);
    if (cur && !localStorage.getItem(`${SAVE_KEY}-real-backup`)) localStorage.setItem(`${SAVE_KEY}-real-backup`, cur);
    const testSave = emptySave();
    testSave.credits = 2500;
    testSave.tickets = 10;
    replaceSave(testSave);
    save = testSave;
    Object.assign(world, safeWorldLocation(save.location));
    updateWallet();
    refreshWorldHeading();
  });
  $('dev-restore-save')?.addEventListener('click', () => {
    const backup = localStorage.getItem(`${SAVE_KEY}-real-backup`);
    if (!backup) return;
    const restored = importSave(JSON.stringify({ application: 'boardwalk-bets', ...JSON.parse(backup) }));
    replaceSave(restored);
    localStorage.removeItem(`${SAVE_KEY}-real-backup`);
    save = restored;
    Object.assign(world, safeWorldLocation(save.location));
    updateWallet();
    refreshWorldHeading();
  });
}

$('menu-open')?.addEventListener('click', () => openMainMenu(false));
$('mm-continue')?.addEventListener('click', closeMainMenu);
$('mm-new')?.addEventListener('click', () => {
  openModal(
    'Start a New Adventure?',
    hasProgress(save)
      ? '<p class="modal-lede">The game you have now gets set aside first. To get it back, open the Main Menu and tap <strong>Bring Back My Last Adventure</strong>.</p>'
      : '<p class="modal-lede">You will start fresh on the Boardwalk with 500 Bread.</p>',
    [
      {
        label: 'Start New Adventure',
        run: () => {
          if (!startNewAdventure()) return;
          closeMainMenu();
          openCharacterSelect();
        },
      },
      { label: 'Cancel', className: 'quiet-button', run: closeModal },
    ],
    'NEW ADVENTURE'
  );
});
$('mm-restore')?.addEventListener('click', () => {
  openModal(
    'Bring Back Your Last Adventure?',
    '<p class="modal-lede">Pick up right where you left off. The game you have now gets set aside, so you can switch back later.</p>',
    [
      ...adventuresSetAside().map(({ key, adventure }) => ({
        label: `Bring Back ${adventure.credits.toLocaleString()} Bread, ${adventure.storyPoints.toLocaleString()} Story`,
        run: () => bringBackAdventure(key),
      })),
      { label: 'Not Now', className: 'quiet-button', run: closeModal },
    ],
    'LAST ADVENTURE'
  );
});
$('mm-character')?.addEventListener('click', openCharacterSelect);
$('mm-settings')?.addEventListener('click', openSettings);
$('mm-export')?.addEventListener('click', () => $('save-export')?.click());
function offerInstall(prompt) {
  deferredInstallPrompt = prompt;
  $('mm-install')?.classList.remove('hidden');
}
if (window.__installPrompt) offerInstall(window.__installPrompt);
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  offerInstall(e);
});
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  $('mm-install')?.classList.add('hidden');
});
$('mm-install')?.addEventListener('click', async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice.catch(() => {});
  deferredInstallPrompt = null;
  $('mm-install')?.classList.add('hidden');
});
$('mm-import')?.addEventListener('change', (e) => {
  $('save-import').files = e.target.files;
  $('save-import').dispatchEvent(new Event('change'));
  closeMainMenu();
});
$('mm-about')?.addEventListener('click', () => {
  openModal('About Boardwalk Dynamite', '<p class="modal-lede">A private boardwalk &amp; cruise ship slot adventure, made for Mom. No real money, no ads, and it plays just fine without the internet.</p>', [], 'ABOUT');
});

if (DEV) window.addEventListener('keydown', (e) => {
  if (e.key === 'F9') { e.preventDefault(); showCollisionDebug = !showCollisionDebug; }
  if (e.shiftKey && (e.key === 'D' || e.key === 'd') && !e.target.closest?.('input, select, textarea')) {
    $('dev-harness').classList.toggle('hidden');
  }
});

$('dev-toggle')?.classList.toggle('hidden', !DEV);
if (DEV) initDevHarness();
resizeCanvas();
updateWallet();
refreshWorldHeading();
requestAnimationFrame(resizeCanvas);
if (save.settings.portrait) $('cabinet-art').classList.add('portrait-mode');
renderWorld();
requestAnimationFrame(tick);
loadArtwork();
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('message', showOfflineStatus);
  navigator.serviceWorker.addEventListener('controllerchange', askOfflineStatus);
  navigator.serviceWorker.startMessages();
  window.addEventListener('online', askOfflineStatus);
  window.addEventListener('online', checkUpdatePass);
  checkUpdatePass();
  askOfflineStatus();
}
startGame();

async function startGame() {
  await showWelcomeCard();
  if (loadResult.corrupted) {
    showCorruptSaveRecovery();
  } else if (save.pendingRound) {
    showPendingRoundRecovery();
  } else if (!showPendingBonusRecovery()) {
    openMainMenu();
  }
  backReady = true;
  syncBackEntries();
}

// The Christmas card is a bonus. If it is missing, slow or broken, the game carries on without it.
async function showWelcomeCard() {
  try {
    const card = await Promise.race([
      import('../world/christmas.js'),
      new Promise((resolve) => { window.setTimeout(resolve, 8000); }),
    ]);
    if (!card) return;
    const closed = card.maybeShowWelcome();
    welcomeCard = card;
    backReady = true;
    syncBackEntries();
    await closed;
  } catch {
    // carry on to the main menu
  } finally {
    welcomeCard = null;
  }
}

// An installed game keeps playing without the password, but it needs the current one to fetch updates.
async function checkUpdatePass() {
  try {
    const response = await fetch('/sw.js', { method: 'HEAD', cache: 'no-store' });
    $('mm-password').classList.toggle('hidden', response.status !== 401);
  } catch { /* offline */ }
}

function askOfflineStatus() {
  if (!('serviceWorker' in navigator)) return;
  window.clearTimeout(offlineTimer);
  navigator.serviceWorker.ready.then((registration) => registration.active?.postMessage('offline-status')).catch(() => {});
}

function showOfflineStatus(event) {
  const line = $('mm-offline');
  if (event.data?.type !== 'offline-status' || !line || !(event.data.total > 0)) return;
  const { missing } = event.data;
  line.textContent = missing > 0
    ? `Saving for offline play, ${missing} picture${missing === 1 ? '' : 's'} left`
    : 'Ready to play offline';
  window.clearTimeout(offlineTimer);
  if (missing > 0 && navigator.onLine) offlineTimer = window.setTimeout(askOfflineStatus, 4000);
}

function openNpcProfileModal(npc) {
  playVoice('hello', save.settings, { character: npc.id });
  const imgHtml = npc.portraitSrc
    ? `<img class="char-portrait-img" src="${npc.portraitSrc}" alt="${npc.name}" style="width:64px;height:64px;border-radius:10px;object-fit:cover;border:2px solid #ffd36b;">`
    : '';
  const defeated = (save.brawls?.defeated ?? []).includes(npc.id);
  const line = defeated
    ? 'Whoa, watch those hands, champ! Ready for a rematch whenever you are!'
    : npc.line;
  const startFight = () => {
    window.removeEventListener('keydown', onModalFightKey);
    closeModal();
    openLiveBrawl({
      opponent: npc,
      save,
      writeSave,
      artwork,
      onUpdateWallet: updateWallet,
      onComplete: ({ won, opponentId }) => {
        syncMusic();
        if (won && opponentId) dizzyNpcs.set(opponentId, performance.now() + 6000);
        updateWallet();
        refreshWorldHeading();
      },
    });
  };
  const onModalFightKey = (e) => {
    if ($('modal-layer').classList.contains('hidden') || !fightBtn?.isConnected) {
      window.removeEventListener('keydown', onModalFightKey);
      return;
    }
    if (e.key.toLowerCase() === 'f') {
      e.preventDefault();
      startFight();
    }
  };
  openModal(
    npc.name,
    `<div style="display:flex;align-items:center;gap:12px;margin-bottom:8px;">
       ${imgHtml}
       <div><strong>${npc.role}</strong><br><em>${npc.task ?? 'On duty'}</em></div>
     </div>
     <p class="modal-lede">“${line}”</p>
     <p class="modal-note">${npc.bio ?? ''} Style: <strong>${npc.style ?? 'Street Brawl'}</strong> (${npc.hp ?? 38} HP · KO: +${npc.reward ?? 50} Bread + 1 🎟 + 🔥 Hot Hands)</p>`,
    [
      { label: 'Stay Groovy, Cat', className: 'quiet-button', run: () => { window.removeEventListener('keydown', onModalFightKey); closeModal(); } },
      {
        label: `${defeated ? '🥊 Rematch!' : '🥊 Throw Hands!'}${window.matchMedia('(pointer: coarse)').matches ? '' : ' [F / Enter]'}`,
        className: 'bonus-button',
        run: startFight,
      },
    ],
    'SHIP CREW & GUESTS'
  );
  window.addEventListener('keydown', onModalFightKey);
  const fightBtn = $('modal-actions')?.querySelector('.bonus-button');
  fightBtn?.focus?.();
}

const PIT_CHIP = 'display:inline-grid;place-items:center;align-content:center;gap:4px;width:62px;border-radius:9px;background:#fffaf0;font:700 26px/1 Georgia,serif;box-shadow:0 2px 6px rgba(0,0,0,.4);';

function pitResultHtml(chips, headline, detail) {
  return `<div style="display:flex;gap:12px;flex:none;text-align:center;">${chips}</div><div style="align-self:center;"><strong style="font-size:17px;">${headline}</strong><p style="font-size:15px;">${detail}</p></div>`;
}

const pitPayText = (bread, ticket) => `+${bread} Bread${ticket ? ' and a Spin Ticket 🎟' : ''}`;

// Two cards from one deck. The cards decide the result, never the other way around.
function drawLuckyDeal() {
  const first = Math.floor(Math.random() * 52);
  let second = Math.floor(Math.random() * 51);
  if (second >= first) second++;
  const [mine, house] = [first, second].map((index) => ({ rank: 2 + (index % 13), suit: Math.floor(index / 13) }));
  const won = mine.rank >= house.rank;
  const ticket = won && mine.rank >= 11 ? 1 : 0;
  const bread = won ? 40 + mine.rank * 3 : 15;
  const card = ({ rank, suit }, owner) => `<div><div style="${PIT_CHIP}height:84px;color:${suit === 1 || suit === 2 ? '#b3202c' : '#1c1c22'};"><span>${{ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[rank] ?? rank}</span><span>${'♠♥♦♣'[suit]}&#xFE0E;</span></div><small style="display:block;margin-top:4px;font-size:13px;">${owner}</small></div>`;
  const headline = !won ? 'The House takes this one' : mine.rank === house.rank ? 'A tie goes to you!' : 'Your card wins!';
  return { bread, ticket, html: pitResultHtml(card(mine, 'You') + card(house, 'House'), headline, won ? pitPayText(bread, ticket) : `Here is ${bread} Bread on the House.`) };
}

// One number from 1 to 36. The number decides the result.
function spinLuckyWheel(winFrom, ticketFrom, isVip) {
  const number = 1 + Math.floor(Math.random() * 36);
  const won = number >= winFrom;
  const ticket = number >= ticketFrom ? 1 : 0;
  const bread = won ? (isVip ? 120 + number * 2 : 45 + number) : 15;
  const chip = `<div style="${PIT_CHIP}height:62px;border-radius:50%;color:#1c1c22;">${number}</div>`;
  return { bread, ticket, html: pitResultHtml(chip, won ? `${number} is a winner!` : `Landed on ${number}`, won ? pitPayText(bread, ticket) : `You need ${winFrom} or higher. Here is ${bread} Bread on the House.`) };
}

function openPitTableModal(table) {
  if (table.game === 'shop-emporium') {
    openPrizeShop('emporium');
    return;
  }
  if (table.game === 'shop-boutique') {
    openPrizeShop('boutique');
    return;
  }
  if (table.game === 'vip') {
    openVaultRouletteHud();
    return;
  }
  if (table.game === 'roulette') {
    openProRouletteModal(table);
    return;
  }
  const artHtml = `<div style="border-radius:12px;overflow:hidden;border:1px solid rgba(255,224,130,.35);margin-bottom:10px;"><img src="/assets/world/pit-blackjack-felt.jpg" alt="" style="width:100%;max-height:140px;object-fit:cover;display:block;"></div>`;
  const isDeal = table.game === 'blackjack';
  const isVip = table.game === 'vip';
  const winFrom = isVip ? 8 : 13;
  const ticketFrom = isVip ? 28 : 30;
  const rules = 'You get a card and the House gets a card. High card wins, Aces are high, and a tie goes to you. Win with a Jack or better and you get a Spin Ticket too.';
  let turned = 0;
  let spinning = false;
  const playPit = () => {
    if (spinning) return;
    const draw = isDeal ? drawLuckyDeal() : spinLuckyWheel(winFrom, ticketFrom, isVip);
    const next = structuredClone(save);
    next.credits += draw.bread;
    next.tickets = (next.tickets ?? 0) + draw.ticket;
    const resultEl = $('pit-result');
    if (!writeSave(() => persistSave(next, save))) {
      if (resultEl) resultEl.innerHTML = '<p>That round could not be saved, so it did not count.</p>';
      return;
    }
    Object.assign(save, next);
    const showResult = () => {
      spinning = false;
      updateWallet();
      if (resultEl) resultEl.innerHTML = draw.html;
    };
    const wheel = $('pit-wheel-img');
    if (!wheel || save.settings.reducedMotion) {
      showResult();
      return;
    }
    spinning = true;
    turned += 360 + Math.floor(Math.random() * 360);
    wheel.style.transform = `rotate(${turned}deg)`;
    if (resultEl) resultEl.innerHTML = '<p>Round and round she goes...</p>';
    window.setTimeout(showResult, 650);
  };
  openModal(
    table.title,
    `${artHtml}<p class="modal-lede">${rules} It is always free to play.</p>
     <div id="pit-result" class="journal-entry" aria-live="polite"><span>🎲</span><div><strong>Ready when you are!</strong><p>Tap ${isDeal ? 'Deal the Cards' : 'Spin the Wheel'} to play.</p></div></div>`,
    [
      { label: isDeal ? '🃏 Deal the Cards' : '🎡 Spin the Wheel', className: 'bonus-button', run: playPit },
      { label: 'Back to Floor', className: 'quiet-button', run: closeModal },
    ],
    table.game === 'vip' ? 'THE VELVET VAULT' : 'CASINO PIT TABLE'
  );
  $('modal-actions')?.querySelector('.bonus-button')?.focus?.();
}

// ── Nonblocking Reward Inbox (Phase 1B) ───────────────────────────────────────
function getPendingRewards() {
  const list = [];
  for (const [cabinetId, bonus] of Object.entries(save.bonuses ?? {})) {
    const prize = bonus?.pendingPrize;
    if (prize && !save.settledAwards?.includes(prize.id)) {
      list.push({ cabinetId, title: CABINETS[cabinetId]?.title ?? cabinetId, prize });
    }
  }
  return list;
}

function claimRewardFromInbox(cabinetId, prizeId) {
  const bonus = save.bonuses?.[cabinetId];
  const prize = bonus?.pendingPrize;
  if (!prize || prize.id !== prizeId || save.settledAwards?.includes(prize.id)) {
    refreshRewardInbox();
    return;
  }
  const next = structuredClone(save);
  const amount = prize.amount ?? 0;
  next.credits = (next.credits ?? 0) + amount;
  next.settledAwards ??= [];
  next.settledAwards.push(prize.id);
  next.bonuses[cabinetId].pendingPrize = null;
  if (prize.tier > (next.bonuses[cabinetId].tier ?? 0)) {
    next.bonuses[cabinetId].tier = Math.min(5, prize.tier);
  }
  if (!writeSave(() => persistSave(next, save))) return;
  Object.assign(save, next);
  updateWallet();
  refreshRewardInbox();
}

function openRewardInboxTray() {
  const pending = getPendingRewards();
  const body = pending.length
    ? `<div class="reward-inbox-list">${pending.map(({ cabinetId, title, prize }) => `
        <div class="reward-inbox-item">
          <div>
            <strong>${title} — Tier ${prize.tier}</strong>
            <p>${prize.title ?? 'Earned bonus reward'} · +${prize.amount ?? 0} Bread</p>
          </div>
          <button type="button" class="bonus-button" data-claim-cab="${cabinetId}" data-claim-id="${prize.id}">Claim</button>
        </div>`).join('')}</div>`
    : '<p class="modal-lede">No unclaimed rewards right now. Earned bonus tiers appear here automatically.</p>';
  openModal('Reward Inbox', body, [{ label: 'Close', className: 'quiet-button', run: closeModal }], 'PENDING REWARDS');
  $('modal-content')?.querySelectorAll('[data-claim-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      claimRewardFromInbox(btn.dataset.claimCab, btn.dataset.claimId);
      openRewardInboxTray();
    });
  });
}

function refreshRewardInbox() {
  let badge = document.getElementById('reward-inbox-badge');
  if (!badge) {
    badge = document.createElement('button');
    badge.id = 'reward-inbox-badge';
    badge.type = 'button';
    badge.className = 'reward-inbox-badge hidden';
    badge.addEventListener('click', openRewardInboxTray);
    document.body.append(badge);
  }
  const count = getPendingRewards().length;
  badge.textContent = `🎁 ${count}`;
  badge.setAttribute('aria-label', `Reward inbox: ${count} pending rewards`);
  badge.classList.toggle('hidden', count === 0);
}

// ── Per-machine cutscene skip preference (Phase 1A) ───────────────────────────
export function setMachineCutsceneSkip(cabinetId, skip) {
  const next = structuredClone(save);
  next.settings.skipCutscenesByMachine ??= {};
  if (skip) next.settings.skipCutscenesByMachine[cabinetId] = true;
  else delete next.settings.skipCutscenesByMachine[cabinetId];
  if (!writeSave(() => persistSave(next, save))) return false;
  Object.assign(save, next);
  return true;
}

// ── Kung Fu Carl priority helper (Phase 1C) ───────────────────────────────────
export function getEffectiveNpcRadius(npc) {
  return npc?.id === 'kung-fu-carl' ? 2.4 : 1.35;
}

// ── Professional Casino Roulette UI (Emerald & Velvet Speakeasy) ─────────────
const ROULETTE_RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const rouletteHistory = [];

function openProRouletteModal(table) {
  const isVip = table.game === 'vip';
  const feltSrc = isVip ? '/assets/world/roulette-felt-speakeasy.jpg' : '/assets/world/roulette-felt-emerald.jpg';
  const wheelSrc = '/assets/world/roulette-wheel-pro.png';
  let betType = 'red';
  let straightNum = 7;
  let chipAmount = 0; // 0 = Free House Chip (always playable at 0 credits)
  let wheelAngle = 0;
  let spinning = false;

  const evalBet = (n) => {
    const isRed = ROULETTE_RED.has(n);
    const isBlack = n > 0 && !isRed;
    if (betType === 'red') return { hit: isRed, mult: 2 };
    if (betType === 'black') return { hit: isBlack, mult: 2 };
    if (betType === 'even') return { hit: n > 0 && n % 2 === 0, mult: 2 };
    if (betType === 'odd') return { hit: n > 0 && n % 2 === 1, mult: 2 };
    if (betType === 'low') return { hit: n >= 1 && n <= 18, mult: 2 };
    if (betType === 'high') return { hit: n >= 19 && n <= 36, mult: 2 };
    if (betType === 'd1') return { hit: n >= 1 && n <= 12, mult: 3 };
    if (betType === 'd2') return { hit: n >= 13 && n <= 24, mult: 3 };
    if (betType === 'd3') return { hit: n >= 25 && n <= 36, mult: 3 };
    if (betType === 'straight') return { hit: n === straightNum, mult: 12 };
    return { hit: false, mult: 0 };
  };

  const renderHistory = () => rouletteHistory.slice(0, 8).map(n => {
    const cls = n === 0 ? 'green' : ROULETTE_RED.has(n) ? 'red' : 'black';
    return `<span class="roulette-pill ${cls}">${n}</span>`;
  }).join('') || '<span class="roulette-pill muted">No spins yet</span>';

  const body = `
    <div class="roulette-pro-table ${isVip ? 'speakeasy' : 'emerald'}" style="background-image:url('${feltSrc}')">
      <div class="roulette-pro-top">
        <div class="roulette-wheel-stage">
          <img id="pro-roulette-wheel" src="${wheelSrc}" alt="Casino Roulette Wheel">
          <div class="roulette-pointer" aria-hidden="true">▼</div>
        </div>
        <div class="roulette-info-col">
          <div class="roulette-marquee" id="pro-roulette-history">${renderHistory()}</div>
          <div class="roulette-readout" id="pro-roulette-readout" aria-live="polite">
            <strong>${isVip ? 'Velvet Vault High-Roller Table' : 'Boardwalk Casino Roulette'}</strong>
            <p>Choose your bet &amp; chip (Free House Chip always available), then spin!</p>
          </div>
          <div class="roulette-chips" role="group" aria-label="Chip wager">
            <button type="button" class="chip-btn selected" data-chip="0">Free Chip</button>
            <button type="button" class="chip-btn" data-chip="25">25 Bread</button>
            <button type="button" class="chip-btn" data-chip="50">50 Bread</button>
            <button type="button" class="chip-btn" data-chip="100">100 Bread</button>
          </div>
        </div>
      </div>

      <div class="roulette-felt-grid" role="group" aria-label="Roulette bets">
        <button type="button" class="felt-btn red selected" data-bet="red">RED (2×)</button>
        <button type="button" class="felt-btn black" data-bet="black">BLACK (2×)</button>
        <button type="button" class="felt-btn" data-bet="even">EVEN (2×)</button>
        <button type="button" class="felt-btn" data-bet="odd">ODD (2×)</button>
        <button type="button" class="felt-btn" data-bet="low">1–18 (2×)</button>
        <button type="button" class="felt-btn" data-bet="high">19–36 (2×)</button>
        <button type="button" class="felt-btn" data-bet="d1">1st 12 (3×)</button>
        <button type="button" class="felt-btn" data-bet="d2">2nd 12 (3×)</button>
        <button type="button" class="felt-btn" data-bet="d3">3rd 12 (3×)</button>
        <label class="felt-straight">
          <input type="radio" name="r-straight" id="pro-straight-radio">
          <span>Straight # (12×):</span>
          <input type="number" id="pro-straight-num" min="0" max="36" value="${straightNum}">
        </label>
      </div>
    </div>
  `;

  const spinPro = () => {
    if (spinning) return;
    const wager = chipAmount > 0 && (save.credits ?? 0) >= chipAmount ? chipAmount : 0;
    const landed = Math.floor(Math.random() * 37);
    const { hit, mult } = evalBet(landed);
    const baseHouseWin = isVip ? 95 : 45;
    const payout = hit ? (wager > 0 ? wager * mult : baseHouseWin) : (wager === 0 ? 15 : 0);
    const ticket = hit && (isVip || landed >= 28 || betType === 'straight') ? 1 : 0;
    const next = structuredClone(save);
    next.credits = Math.max(0, (next.credits ?? 0) - wager + payout);
    next.tickets = (next.tickets ?? 0) + ticket;
    if (!writeSave(() => persistSave(next, save))) return;
    Object.assign(save, next);

    const finish = () => {
      spinning = false;
      rouletteHistory.unshift(landed);
      const colorName = landed === 0 ? 'GREEN 0' : ROULETTE_RED.has(landed) ? `RED ${landed}` : `BLACK ${landed}`;
      const readout = $('pro-roulette-readout');
      const hist = $('pro-roulette-history');
      if (hist) hist.innerHTML = renderHistory();
      if (readout) {
        readout.innerHTML = hit
          ? `<strong>🎉 ${colorName} — WINNER!</strong><p>+${payout} Bread${ticket ? ' &amp; +1 🎟' : ''}${wager ? ` (wagered ${wager})` : ' (House Chip)'}</p>`
          : `<strong>${colorName}</strong><p>${wager ? `Wager ${wager} Bread — try another spin!` : `+${payout} Bread on the House!`}</p>`;
      }
      updateWallet();
    };

    const wheel = $('pro-roulette-wheel');
    if (!wheel || save.settings.reducedMotion) {
      finish();
      return;
    }
    spinning = true;
    wheelAngle += 720 + Math.floor(Math.random() * 360);
    wheel.style.transform = `rotate(${wheelAngle}deg)`;
    const readout = $('pro-roulette-readout');
    if (readout) readout.innerHTML = '<strong>Spinning the wheel…</strong><p>No more bets!</p>';
    window.setTimeout(finish, 950);
  };

  openModal(
    table.title,
    body,
    [
      { label: '🎡 SPIN ROULETTE', className: 'spin-button', run: spinPro },
      { label: 'Leave Table', className: 'quiet-button', run: closeModal },
    ],
    isVip ? 'THE VELVET VAULT · SPEAKEASY' : 'CASINO ROULETTE'
  );

  const root = $('modal-content');
  root?.querySelectorAll('[data-bet]').forEach(btn => {
    btn.addEventListener('click', () => {
      betType = btn.dataset.bet;
      root.querySelectorAll('[data-bet]').forEach(b => b.classList.toggle('selected', b === btn));
      const r = $('pro-straight-radio');
      if (r) r.checked = false;
    });
  });
  $('pro-straight-num')?.addEventListener('input', e => {
    straightNum = Math.max(0, Math.min(36, Number(e.target.value) || 0));
    betType = 'straight';
    root?.querySelectorAll('[data-bet]').forEach(b => b.classList.remove('selected'));
    const r = $('pro-straight-radio');
    if (r) r.checked = true;
  });
  $('pro-straight-radio')?.addEventListener('change', () => {
    betType = 'straight';
    root?.querySelectorAll('[data-bet]').forEach(b => b.classList.remove('selected'));
  });
  root?.querySelectorAll('[data-chip]').forEach(btn => {
    btn.addEventListener('click', () => {
      chipAmount = Number(btn.dataset.chip) || 0;
      root.querySelectorAll('[data-chip]').forEach(b => b.classList.toggle('selected', b === btn));
    });
  });
}

// ── Pier Prize Shop Modal (Phase 2 — 16 Items across Boutique & Emporium) ────
export function openPrizeShop(storeFilter = null) {
  const owned = new Set(save.inventory?.owned ?? []);
  const cats = storeFilter
    ? SHOP_CATEGORIES.filter(c => c.store === storeFilter)
    : SHOP_CATEGORIES;
  const bg = storeFilter === 'boutique'
    ? '/assets/shop-menus/shop-menu-boutique-bg.jpg'
    : '/assets/shop-menus/shop-menu-emporium-bg.jpg';
  const title = storeFilter === 'boutique'
    ? 'Boardwalk Boutique'
    : storeFilter === 'emporium'
    ? 'Pier Souvenir Emporium'
    : 'Boardwalk Pier Prize Shops';
  const sections = cats.map(cat => {
    const items = SHOP_ITEMS.filter(item => item.category === cat.id);
    return `<section class="shop-section">
      <h3>${cat.label}</h3>
      <div class="shop-grid">${items.map(item => {
        const isOwned = owned.has(item.id);
        const canAfford = (save.credits ?? 0) >= item.price;
        return `<div class="shop-card ${isOwned ? 'owned' : ''}">
          <img class="shop-item-icon" src="${item.icon}" alt="${item.name}">
          <strong>${item.name}</strong>
          <p>${item.desc}</p>
          <div class="shop-card-foot">
            <span>${item.price} Bread</span>
            <button type="button" class="${isOwned ? 'quiet-button' : 'bonus-button'}" data-buy-id="${item.id}" ${isOwned || !canAfford ? 'disabled' : ''}>${isOwned ? 'Owned' : canAfford ? 'Buy' : 'Need Bread'}</button>
          </div>
        </div>`;
      }).join('')}</div>
    </section>`;
  }).join('');
  openModal(
    title,
    `<div class="shop-modal-wrap" style="background-image:linear-gradient(rgba(14,18,26,.84),rgba(14,18,26,.92)),url('${bg}')">
      <p class="modal-lede">Optional keepsakes using your existing virtual Bread (<strong>${save.credits ?? 0}</strong>). Nothing here is required for slots or story.</p>
      ${sections}
    </div>`,
    [
      ...(storeFilter ? [{ label: 'Browse All 16 Pier Items', className: 'quiet-button', run: () => openPrizeShop(null) }] : []),
      { label: 'Back to Pier', className: 'quiet-button', run: closeModal },
    ],
    'PIER PRIZE SHOP'
  );
  $('modal-content')?.querySelectorAll('[data-buy-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const res = purchaseShopItem(save, btn.dataset.buyId);
      if (!res.ok) return;
      if (!writeSave(() => persistSave(res.nextSave, save))) return;
      Object.assign(save, res.nextSave);
      updateWallet();
      openPrizeShop(storeFilter);
    });
  });
}

// ── Game Mode Selector & Quick Mode Switching (FREE PLAY / BONUS / CASINO) ───
const GAME_MODES = Object.freeze({
  free: {
    id: 'free',
    title: 'FREE PLAY',
    short: 'No credits at risk',
    detail: 'Spins cost 0 Credits while still awarding Bread, Bonus charge, and Story progress. Uses the Easy Win match profile for frequent, relaxing matches.',
    patch: { creditRisk: 'free', matchProfile: 'easy', bonusIntensity: 'standard' },
  },
  bonus: {
    id: 'bonus',
    title: 'BONUS',
    short: 'Faster bonus trails (9 / 15 / 25 Credits)',
    detail: 'Uses virtual Bread (9 Credits on 3×3, 15 on 3×5, 25 on 5×5) with the Super Bonus profile and Quick bonus trail so you reach bonus rounds faster.',
    patch: { creditRisk: 'virtual', matchProfile: 'super', bonusIntensity: 'quick' },
  },
  casino: {
    id: 'casino',
    title: 'CASINO',
    short: 'Classic swings (9 / 15 / 25 Credits)',
    detail: 'Uses virtual Bread (9 Credits on 3×3, 15 on 3×5, 25 on 5×5) with Casino Real Feel odds for wider payout swings. Free virtual credits are always available if you run low.',
    patch: { creditRisk: 'virtual', matchProfile: 'real', bonusIntensity: 'standard' },
  },
});

function getActiveGameModeId() {
  if (save.settings?.creditRisk === 'free') return 'free';
  if (save.settings?.bonusIntensity === 'quick' || save.settings?.matchProfile === 'super') return 'bonus';
  return 'casino';
}

function syncMainMenuMode() {
  const activeId = getActiveGameModeId();
  const label = $('mm-mode-active');
  if (label) label.textContent = `Active: ${GAME_MODES[activeId].title}`;
  document.querySelectorAll('.mm-mode-btn').forEach(btn => {
    const isAct = btn.dataset.mode === activeId;
    btn.classList.toggle('active', isAct);
    btn.setAttribute('aria-pressed', String(isAct));
  });
}

function openModeSelectorModal(preselect = null) {
  const currentId = getActiveGameModeId();
  let chosenId = GAME_MODES[preselect] ? preselect : currentId;

  const renderModeModal = () => {
    const chosen = GAME_MODES[chosenId];
    const isSame = chosenId === currentId;
    const body = `
      <div class="mm-mode-pills" role="radiogroup" aria-label="Choose game mode">
        ${Object.values(GAME_MODES).map(m => `
          <button type="button" class="quiet-button mm-mode-btn ${m.id === chosenId ? 'active' : ''}" data-pick-mode="${m.id}">
            ${m.title}${m.id === currentId ? ' ★' : ''}
            <small>${m.short}</small>
          </button>`).join('')}
      </div>
      <div class="journal-entry" style="margin-top:.75rem">
        <span>🎰</span>
        <div>
          <strong>${chosen.title} Mode${isSame ? ' (Currently Active)' : ''}</strong>
          <p>${chosen.detail}</p>
          <p style="margin-top:.35rem;opacity:.85">Switching modes applies to future spins and keeps all your Bread, Tickets, Story progress, and saves intact.</p>
        </div>
      </div>
    `;
    openModal(
      'Choose Game Mode',
      body,
      [
        ...(isSame ? [] : [{
          label: `Confirm Switch to ${chosen.title}`,
          className: 'spin-button',
          run: () => {
            const next = { ...save, settings: { ...save.settings, ...chosen.patch } };
            if (!writeSave(() => persistSave(next, save))) return;
            Object.assign(save, next);
            closeModal();
            syncMainMenuMode();
            cabinetUI.renderModeAndStake(save, bet);
            updateWallet();
          },
        }]),
        { label: isSame ? 'Keep Current Mode' : 'Cancel', className: 'quiet-button', run: closeModal },
      ],
      'GAME MODE'
    );
    $('modal-content')?.querySelectorAll('[data-pick-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        chosenId = btn.dataset.pickMode;
        renderModeModal();
      });
    });
  };
  renderModeModal();
}

function openCurrencyHudInfo() {
  openModal(
    'Your Balances & Progress',
    `<div class="journal-entry"><span>🪙</span><div><strong>Bread (Credits): ${save.credits ?? 0}</strong><p>Bread and Credits are the same single virtual balance. Use them for slot spins (9 on 3×3, 15 on 3×5, 25 on 5×5), Roulette, and optional Pier Shop keepsakes. Zero real money—never purchasable.</p></div></div>
     <div class="journal-entry"><span>🎟</span><div><strong>Spin Tickets: ${save.tickets ?? 0}</strong><p>Earned from word puzzles, Funk Brawls, and bonus rounds. Spend 1 Ticket for a boosted Super Spin.</p></div></div>
     <div class="journal-entry"><span>⭐</span><div><strong>Story Progress: ${save.storyPoints ?? 0}</strong><p>Ordinary slot spins (including misses) advance your 6-chapter mystery automatically—no lucky wins or credits required.</p></div></div>`,
    [{ label: 'Got It', className: 'spin-button', run: closeModal }],
    'CURRENCY & PROGRESS'
  );
}

$('round-label')?.addEventListener('click', () => openModeSelectorModal());
$('wallet-hud')?.addEventListener('click', openCurrencyHudInfo);
document.querySelectorAll('.mm-mode-btn').forEach(btn => {
  btn.addEventListener('click', () => openModeSelectorModal(btn.dataset.mode));
});
syncMainMenuMode();

// ── Live In-World Velvet Vault Roulette Table, Dealer & Patrons ──────────────
function getVaultRouletteActors() {
  return [
    { id: 'dealer-rita', name: 'Roulette Rita', role: 'Croupier', x: 9.0, y: 4.55, facing: 'down', avatarIndex: 0, walkSheet: 'roulette-rita', isDealer: true },
    { id: 'patron-duke', name: 'Dice Duke', x: 6.72, y: 5.75, facing: 'right', avatarIndex: 1, walkSheet: 'dice-duke', idx: 0 },
    { id: 'patron-vanessa', name: 'Velvet Vanessa', x: 11.28, y: 5.75, facing: 'left', avatarIndex: 2, walkSheet: 'velvet-vanessa', idx: 1 },
    { id: 'patron-larry', name: 'Lucky Larry', x: 8.25, y: 7.55, facing: 'up', avatarIndex: 3, walkSheet: 'lucky-larry', idx: 2 },
  ];
}

function drawVaultActorBubble(rect, actor) {
  const now = performance.now();
  let text = '';
  if (actor.isDealer) {
    text = vaultRoulette.spinning ? 'No more bets!' : vaultRoulette.lastWinnerLine;
  } else {
    const p = vaultRoulette.patronBets[actor.idx];
    if (p && now < p.until) text = p.quote;
  }
  if (!text) return;
  const px = rect.x + actor.x * rect.unit;
  const py = rect.y + (actor.y - 1.25) * rect.unit;
  context.save();
  context.font = `700 ${Math.max(10, Math.min(12, Math.round(rect.unit * 0.16)))}px "DM Sans", sans-serif`;
  const w = context.measureText(text).width + 14;
  const h = 20;
  context.fillStyle = actor.isDealer ? 'rgba(38, 14, 24, 0.92)' : 'rgba(18, 22, 30, 0.88)';
  context.strokeStyle = actor.isDealer ? '#f7dc6f' : 'rgba(212, 169, 79, 0.55)';
  context.lineWidth = 1.25;
  context.beginPath();
  context.roundRect(px - w / 2, py - h / 2, w, h, 8);
  context.fill();
  context.stroke();
  context.fillStyle = actor.isDealer ? '#ffe8a3' : '#f4eee2';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, px, py + 0.5);
  context.restore();
}

function randomizePatronBets(isWin = null) {
  const now = performance.now();
  vaultRoulette.patronBets.forEach((p, idx) => {
    p.spotX = 0.42 + Math.random() * 0.45;
    p.spotY = 0.25 + Math.random() * 0.52;
    p.color = PATRON_CHIP_COLORS[Math.floor(Math.random() * PATRON_CHIP_COLORS.length)];
    if (isWin === true) {
      p.quote = ['Nice hit!', 'Boom! Drinks on you!', 'What a spin!'][idx % 3];
    } else if (isWin === false) {
      p.quote = ['Close one!', 'Next spin is ours!', 'Ooh, tough bounce!'][idx % 3];
    } else {
      const pool = VAULT_PATRON_LINES[idx];
      p.quote = pool[Math.floor(Math.random() * pool.length)];
    }
    p.until = now + (isWin === null ? 2400 : 2800);
  });
}

function drawVelvetVaultRoulette(rect, timestamp, target) {
  if (world.scene !== 'vip') {
    if (vaultRoulette.open) closeVaultRouletteHud();
    return;
  }

  // Advance live spin physics right in the world loop
  if (vaultRoulette.spinning) {
    const duration = save.settings.reducedMotion ? 120 : vaultRoulette.spinDuration;
    const t = Math.min(1, (timestamp - vaultRoulette.spinStart) / duration);
    const ease = 1 - Math.pow(1 - t, 3);
    vaultRoulette.wheelAngle = vaultRoulette.startAngle + (vaultRoulette.targetAngle - vaultRoulette.startAngle) * ease;
    vaultRoulette.ballAngle = -ease * Math.PI * 10;
    if (t >= 1) {
      vaultRoulette.spinning = false;
      const done = vaultRoulette.pendingFinish;
      vaultRoulette.pendingFinish = null;
      done?.();
    }
  }

  const tx = rect.x + 7.25 * rect.unit;
  const ty = rect.y + 4.7 * rect.unit;
  const tw = 3.5 * rect.unit;
  const th = 2.35 * rect.unit;
  const isTarget = target?.kind === 'pit-table' && target.game === 'vip';

  context.save();
  // Ground shadow under the speakeasy table
  context.fillStyle = 'rgba(0, 0, 0, 0.45)';
  context.beginPath();
  context.roundRect(tx - 6, ty + 6, tw + 12, th + 10, 18);
  context.fill();

  // Table felt surface (uses Gemini production speakeasy felt!)
  context.save();
  context.beginPath();
  context.roundRect(tx, ty, tw, th, 14);
  context.clip();
  if (vaultFeltImg.complete && vaultFeltImg.naturalWidth) {
    context.drawImage(vaultFeltImg, tx, ty, tw, th);
  } else {
    context.fillStyle = '#5a162b';
    context.fillRect(tx, ty, tw, th);
  }
  context.restore();

  // Brushed brass double rim + interact highlight
  context.strokeStyle = isTarget || vaultRoulette.open ? '#ffe082' : '#d4a94f';
  context.lineWidth = isTarget || vaultRoulette.open ? 3.5 : 2.5;
  context.shadowColor = isTarget || vaultRoulette.open ? '#ffe082' : 'transparent';
  context.shadowBlur = isTarget || vaultRoulette.open ? 14 : 0;
  context.beginPath();
  context.roundRect(tx, ty, tw, th, 14);
  context.stroke();
  context.shadowBlur = 0;

  // Mini felt betting grid painted on the right half of the live table
  const gx = tx + tw * 0.41;
  const gy = ty + th * 0.22;
  const gw = tw * 0.52;
  const gh = th * 0.56;
  const gridCols = 4;
  const gridRows = 3;
  const cw = gw / gridCols;
  const ch = gh / gridRows;
  for (let r = 0; r < gridRows; r++) {
    for (let c = 0; c < gridCols; c++) {
      context.fillStyle = (r + c) % 2 === 0 ? 'rgba(155, 28, 28, 0.72)' : 'rgba(18, 20, 26, 0.72)';
      context.fillRect(gx + c * cw, gy + r * ch, cw - 1, ch - 1);
      context.strokeStyle = 'rgba(247, 220, 111, 0.45)';
      context.lineWidth = 0.8;
      context.strokeRect(gx + c * cw, gy + r * ch, cw - 1, ch - 1);
    }
  }

  // Ambient patron chips sitting on the live felt
  for (const p of vaultRoulette.patronBets) {
    const cx = tx + tw * p.spotX;
    const cy = ty + th * p.spotY;
    context.fillStyle = p.color;
    context.beginPath();
    context.arc(cx, cy, Math.max(4, rect.unit * 0.085), 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#fff6dc';
    context.lineWidth = 1.2;
    context.stroke();
  }

  // Spinning top-down Roulette Wheel (Gemini production asset!)
  const wx = tx + tw * 0.22;
  const wy = ty + th * 0.5;
  const wr = Math.min(tw * 0.19, th * 0.42);
  context.save();
  context.translate(wx, wy);
  context.rotate(vaultRoulette.wheelAngle);
  if (vaultWheelImg.complete && vaultWheelImg.naturalWidth) {
    context.drawImage(vaultWheelImg, -wr, -wr, wr * 2, wr * 2);
  } else {
    context.fillStyle = '#3a1a12';
    context.beginPath();
    context.arc(0, 0, wr, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();

  // Animated ivory ball orbiting counter-clockwise inside the rim
  const ballR = wr * (vaultRoulette.spinning ? 0.78 : 0.62);
  const bx = wx + Math.cos(vaultRoulette.ballAngle) * ballR;
  const by = wy + Math.sin(vaultRoulette.ballAngle) * ballR;
  context.fillStyle = '#fffef2';
  context.beginPath();
  context.arc(bx, by, Math.max(2.6, rect.unit * 0.055), 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = '#241a08';
  context.lineWidth = 0.8;
  context.stroke();

  // Gold pointer triangle at top of wheel
  context.fillStyle = '#f7dc6f';
  context.beginPath();
  context.moveTo(wx, wy - wr + 3);
  context.lineTo(wx - 4, wy - wr - 5);
  context.lineTo(wx + 4, wy - wr - 5);
  context.closePath();
  context.fill();

  context.restore();
}

function evalVaultBet(n, betType, straightNum) {
  const isRed = ROULETTE_RED.has(n);
  const isBlack = n > 0 && !isRed;
  if (betType === 'red') return { hit: isRed, mult: 2 };
  if (betType === 'black') return { hit: isBlack, mult: 2 };
  if (betType === 'even') return { hit: n > 0 && n % 2 === 0, mult: 2 };
  if (betType === 'odd') return { hit: n > 0 && n % 2 === 1, mult: 2 };
  if (betType === 'low') return { hit: n >= 1 && n <= 18, mult: 2 };
  if (betType === 'high') return { hit: n >= 19 && n <= 36, mult: 2 };
  if (betType === 'd1') return { hit: n >= 1 && n <= 12, mult: 3 };
  if (betType === 'd2') return { hit: n >= 13 && n <= 24, mult: 3 };
  if (betType === 'd3') return { hit: n >= 25 && n <= 36, mult: 3 };
  if (betType === 'straight') return { hit: n === straightNum, mult: 12 };
  return { hit: false, mult: 0 };
}

function closeVaultRouletteHud() {
  vaultRoulette.open = false;
  document.getElementById('vault-roulette-hud')?.classList.add('hidden');
}

function openVaultRouletteHud() {
  vaultRoulette.open = true;
  let hud = document.getElementById('vault-roulette-hud');
  if (!hud) {
    hud = document.createElement('div');
    hud.id = 'vault-roulette-hud';
    hud.className = 'vault-roulette-hud';
    hud.setAttribute('role', 'region');
    hud.setAttribute('aria-label', 'Velvet Vault Live Roulette Controls');
    document.getElementById('world-screen')?.append(hud);
  }

  const renderHist = () => rouletteHistory.slice(0, 8).map(n => {
    const cls = n === 0 ? 'green' : ROULETTE_RED.has(n) ? 'red' : 'black';
    return `<span class="roulette-pill ${cls}">${n}</span>`;
  }).join('') || '<span class="roulette-pill muted">First spin!</span>';

  const renderHud = () => {
    hud.innerHTML = `
      <div class="vr-top">
        <div class="vr-dealer"><strong>🎰 Velvet Vault Roulette</strong> <span id="vr-status">${vaultRoulette.lastWinnerLine}</span></div>
        <div class="roulette-marquee">${renderHist()}</div>
        <button type="button" class="quiet-button" id="vr-close">Done (Esc)</button>
      </div>
      <div class="vr-row">
        <div class="vr-bets">
          ${[['red','RED 2×'],['black','BLACK 2×'],['even','EVEN 2×'],['odd','ODD 2×'],['low','1–18 2×'],['high','19–36 2×'],['d1','1st 12 3×'],['d2','2nd 12 3×'],['d3','3rd 12 3×']].map(([id,lbl]) =>
            `<button type="button" class="felt-btn ${id==='red'||id==='black'?id:''} ${vaultRoulette.betType===id?'selected':''}" data-vbet="${id}">${lbl}</button>`
          ).join('')}
          <label class="vr-straight"><span>#</span><input type="number" id="vr-num" min="0" max="36" value="${vaultRoulette.straightNum}"></label>
        </div>
        <div class="vr-actions">
          <div class="vr-chips">
            ${[[0,'Free'],[25,'25'],[50,'50'],[100,'100']].map(([amt,lbl]) =>
              `<button type="button" class="chip-btn ${vaultRoulette.chipAmount===amt?'selected':''}" data-vchip="${amt}">${lbl}</button>`
            ).join('')}
          </div>
          <button type="button" class="spin-button vr-spin" id="vr-spin" ${vaultRoulette.spinning ? 'disabled' : ''}>${vaultRoulette.spinning ? 'SPINNING…' : '🎡 SPIN TABLE'}</button>
        </div>
      </div>
    `;
    hud.querySelector('#vr-close')?.addEventListener('click', closeVaultRouletteHud);
    hud.querySelectorAll('[data-vbet]').forEach(btn => btn.addEventListener('click', () => {
      vaultRoulette.betType = btn.dataset.vbet;
      renderHud();
    }));
    hud.querySelector('#vr-num')?.addEventListener('input', e => {
      vaultRoulette.straightNum = Math.max(0, Math.min(36, Number(e.target.value) || 0));
      vaultRoulette.betType = 'straight';
    });
    hud.querySelectorAll('[data-vchip]').forEach(btn => btn.addEventListener('click', () => {
      vaultRoulette.chipAmount = Number(btn.dataset.vchip) || 0;
      renderHud();
    }));
    hud.querySelector('#vr-spin')?.addEventListener('click', () => {
      if (vaultRoulette.spinning) return;
      const wager = vaultRoulette.chipAmount > 0 && (save.credits ?? 0) >= vaultRoulette.chipAmount ? vaultRoulette.chipAmount : 0;
      const landed = Math.floor(Math.random() * 37);
      const { hit, mult } = evalVaultBet(landed, vaultRoulette.betType, vaultRoulette.straightNum);
      const payout = hit ? (wager > 0 ? wager * mult : 95) : (wager === 0 ? 15 : 0);
      const ticket = hit && (landed >= 28 || vaultRoulette.betType === 'straight') ? 1 : 0;

      const next = structuredClone(save);
      next.credits = Math.max(0, (next.credits ?? 0) - wager + payout);
      next.tickets = (next.tickets ?? 0) + ticket;
      if (!writeSave(() => persistSave(next, save))) return;
      Object.assign(save, next);

      vaultRoulette.spinning = true;
      vaultRoulette.spinStart = performance.now();
      vaultRoulette.startAngle = vaultRoulette.wheelAngle;
      vaultRoulette.targetAngle = vaultRoulette.wheelAngle + Math.PI * 8 + (landed / 37) * Math.PI * 2;
      randomizePatronBets(null);
      playSound('uiClick', save.settings);
      renderHud();

      vaultRoulette.pendingFinish = () => {
        rouletteHistory.unshift(landed);
        const colorName = landed === 0 ? 'GREEN 0' : ROULETTE_RED.has(landed) ? `RED ${landed}` : `BLACK ${landed}`;
        vaultRoulette.lastResult = landed;
        vaultRoulette.lastWinnerLine = hit
          ? `${colorName} — WIN +${payout} Bread${ticket ? ' & +1 🎟' : ''}!`
          : `${colorName}${payout ? ` (+${payout} House Bread)` : ' — Try again!'}`;
        randomizePatronBets(hit);
        playSound(hit ? 'brawlKo' : 'uiClick', save.settings);
        updateWallet();
        renderHud();
      };
    });
  };
  hud.classList.remove('hidden');
  renderHud();
}
