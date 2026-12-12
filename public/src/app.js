import {
  BOARDS,
  CABINETS,
  commitRound,
  hash32,
  makeRound,
  nextStory,
  revealBonus,
  settleRound,
} from './game.js';
import { CORE_FEATURES, STORY, THEMES, VENUES } from './content.js';
import { exportSave, importSave, loadSaveWithStatus, emptySave, persistSave, replaceSave, SAVE_KEY } from './storage.js';
import { playSound } from './audio.js';
import { createCabinetController } from './cabinet-ui.js';
import {
  canStandAt,
  drawCollisionDebug,
  fitWorldRect,
  getAmbientNpcPositions,
  hasLineOfAccess,
} from './world-maps.js';
import {
  drawWorldStoryLayer,
  getWorldStoryProps,
  openBoardwalkWords,
  openCargoShuffle,
  openLuckyLetterWheel,
  openStagedStoryScene,
} from './world-campaign.js';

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
};

const worldArt = {};
let artwork = {};
let walkingFrames;
let stagedWalking = false;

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
    const src = assetSource('character.walking-sheet');
    if (src) {
      const sheet = loadWorldArt(src);
      await sheet.decode();
      stagedWalking = artwork['character.walking-sheet'].status === 'production'
        || (sheet.naturalWidth === 512 && sheet.naturalHeight === 384);
      walkingFrames = sliceWalkingSheet(sheet, stagedWalking);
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
  $('sound-toggle').textContent = save.settings.sound ? '♪' : '🔇';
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

  const rect = fitWorldRect(width, height);
  const sceneArt = worldArt[world.scene];

  if (sceneArt?.complete && sceneArt.naturalWidth) {
    context.drawImage(sceneArt, rect.x, rect.y, rect.w, rect.h);
  } else {
    renderProceduralWorld(rect, board, base);
  }

  const target = getInteractable();
  drawBayHighlight(rect, target);
  drawWorldStoryLayer(context, world.scene, rect, save, timestamp);
  drawAmbientNpcs(rect, timestamp);
  drawPlayer(rect);
  if (showCollisionDebug) {
    drawCollisionDebug(context, rect, world.scene, world, target);
  }
  updateDevTelemetry(target);

  $('world-prompt').textContent = target ? `${target.prompt} · Press Enter or tap Interact` : sceneGuidance();
  $('world-prompt').classList.toggle('visible', true);
  $('interact-button').disabled = !target;
  $('interact-button').classList.remove('hidden');
  $('interact-button').textContent = target
    ? target.kind === 'machine'
      ? `Play ${CABINETS[target.id].title} ↵`
      : `${target.prompt} ↵`
    : 'Move near a machine, clue, or door';
}

function drawBayHighlight(rect, target) {
  if (!target || target.kind !== 'machine') return;
  const bx = rect.x + (target.x / 18) * rect.w;
  const by = rect.y + (target.y / 12) * rect.h;
  context.save();
  context.strokeStyle = '#ffe082';
  context.lineWidth = 3;
  context.shadowColor = '#ffe082';
  context.shadowBlur = 12;
  context.strokeRect(bx - rect.unit * 0.42, by - rect.unit * 0.45, rect.unit * 0.84, rect.unit * 0.9);
  context.restore();
}

function drawSpriteAt(rect, gx, gy, facing, avatarIdx) {
  const x = rect.x + (gx / 18) * rect.w;
  const y = rect.y + (gy / 12) * rect.h;
  const unit = rect.unit;
  context.fillStyle = 'rgba(0,0,0,.4)';
  context.beginPath();
  context.ellipse(x, y + unit * 0.14, unit * 0.2, unit * 0.09, 0, 0, Math.PI * 2);
  context.fill();
  const direction = { down: 0, up: 1, left: 2, right: 3 }[facing] ?? 0;
  const frames = [[0, 1, 2], [3, 4, 5], [6, 7], [8, 9]][direction];
  const row = Number.isInteger(avatarIdx) ? avatarIdx : 0;
  const sprite = stagedWalking
    ? walkingFrames?.[[0, 3, 1, 2][direction]][stepFrame % 8]
    : walkingFrames?.[row]?.[frames[stepFrame % frames.length]] ?? walkingFrames?.[0]?.[frames[stepFrame % frames.length]];
  if (sprite) {
    context.drawImage(sprite, x - unit * 0.34, y - unit * 0.88, unit * 0.68, unit * 1.08);
  } else {
    context.fillStyle = '#a84e46';
    context.fillRect(x - unit * 0.14, y - unit * 0.24, unit * 0.28, unit * 0.42);
  }
}

function drawAmbientNpcs(rect, timestamp) {
  const npcs = getAmbientNpcPositions(world.scene, timestamp);
  for (const npc of npcs) {
    drawSpriteAt(rect, npc.x, npc.y, npc.facing, npc.avatarIndex);
  }
}

function drawPlayer(rect) {
  drawSpriteAt(rect, avatar.x, avatar.y, world.facing, save.settings.avatarIndex ?? 0);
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

function unitSize(width, height) {
  return Math.min(width / BOARDS[world.scene].width, height / BOARDS[world.scene].height);
}

function sceneGuidance() {
  const chapter = nextStory(save);
  if (chapter?.ready && chapter.scene === world.scene) {
    return `Story Clue Ready! Approach "${chapter.propLabel}" and press Enter.`;
  }
  if (world.scene === 'boardwalk') return 'Walk north to the gangway, west to Boardwalk Words, or east to Host Clara.';
  if (world.scene === 'corridor') return 'North to Seafarer Casino · East to Promenade Casino · West to Capt. Hale.';
  if (world.scene === 'lounge') return 'Approach any Promenade cabinet, the Radio Console, or the Cargo Shuffle table.';
  if (world.scene === 'deck') return 'Welcome to the Observation Deck! Approach Chief Navigator Elena.';
  return 'Walk to any slot machine or the Harbor Beacon and press Enter or tap Interact.';
}

function drawSceneHotspots(width, height, unit) {
  context.save();
  context.textAlign = 'center';
  if (world.scene === 'boardwalk') {
    context.fillStyle = 'rgba(18,22,26,.82)';
    context.font = `bold ${Math.max(11, unit * 0.24)}px system-ui`;
    context.fillText('CASINO SHIP GANGWAY ↑', width * 0.5, height * 0.28);
    context.fillText('BOARDWALK WORDS BOOTH', (5 / 18) * width, (8 / 11) * height);
  }
  if (world.scene === 'casino') {
    context.font = `bold ${Math.max(9, unit * 0.15)}px system-ui`;
    for (const machine of BOARDS.casino.machines) {
      const mx = (machine.x / 18) * width;
      const my = (machine.y / 11) * height;
      const hasBonus = Boolean(save.bonuses[machine.id]?.pendingPrize);
      context.fillStyle = hasBonus ? 'rgba(130, 82, 24, 0.92)' : 'rgba(16, 20, 24, 0.82)';
      const text = `${hasBonus ? '✦ ' : ''}${CABINETS[machine.id].title.toUpperCase()}`;
      const tw = context.measureText(text).width + 10;
      context.beginPath();
      context.roundRect(mx - tw / 2, my - 11, tw, 18, 5);
      context.fill();
      context.fillStyle = hasBonus ? '#ffe8a3' : '#f2e8d4';
      context.fillText(text, mx, my + 2);
    }
    if (save.storyPath.length >= 5) {
      context.fillStyle = '#ffe8a3';
      context.font = `bold ${Math.max(10, unit * 0.19)}px system-ui`;
      context.fillText('★ OBSERVATION DECK UNSEALED ↑', width * 0.5, height * 0.11);
    }
  }
  if (world.scene === 'corridor') {
    context.fillStyle = 'rgba(16,20,24,.84)';
    context.font = `bold ${Math.max(10, unit * 0.19)}px system-ui`;
    context.fillText('SEAFARER CASINO ↑', width * 0.5, height * 0.14);
    context.fillText('PROMENADE CASINO →', (14.7 / 18) * width, (4.8 / 11) * height);
  }
  context.restore();
}



function getInteractable() {
  const board = BOARDS[world.scene];
  const nearAndClear = (x, y, dist = 1.65) =>
    Math.hypot(world.x - x, world.y - y) < dist && hasLineOfAccess(world.scene, world.x, world.y, x, y);

  // Story props and activities in current scene
  const storyProps = getWorldStoryProps(world.scene, save);
  const prop = storyProps.find(p => nearAndClear(p.x, p.y, 1.8));
  if (prop) return prop;

  // Exits (Observation Deck opens after Chapter 5)
  const exit = board.exits.find(item => (!item.finale || save.storyPath.length >= 5) && nearAndClear(item.x, item.y, 1.7));
  if (exit) return { ...exit, kind: 'exit' };

  if (world.scene === 'boardwalk' && nearAndClear(4.2, 7.1, 1.8)) {
    return { kind: 'words', prompt: 'Visit the Boardwalk Words booth' };
  }

  const machine = board.machines
    .filter(item => nearAndClear(item.approachX ?? item.x, item.approachY ?? item.y, 1.25))
    .sort((a, b) => Math.hypot(world.x - (a.approachX ?? a.x), world.y - (a.approachY ?? a.y)) - Math.hypot(world.x - (b.approachX ?? b.x), world.y - (b.approachY ?? b.y)))[0];
  if (machine) return { ...machine, kind: 'machine', prompt: `Play ${CABINETS[machine.id].title}` };

  // Ambient NPC friendly greeting
  const npc = getAmbientNpcPositions(world.scene, performance.now()).find(n => nearAndClear(n.x, n.y, 1.4));
  if (npc) return { kind: 'npc', ...npc, prompt: `Talk to ${npc.name}` };

  return null;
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

function refreshWorldHeading() {
  $('scene-title').textContent = BOARDS[world.scene].title;
  $('venue-label').textContent = BOARDS[world.scene].label;
}

function move(dx, dy) {
  if (cabinetUI.getActiveId() || !$('modal-layer').classList.contains('hidden') || !$('main-menu').classList.contains('hidden') || document.activeElement?.tagName === 'INPUT') return;
  const direction = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down';
  world.facing = direction;
  stepFrame++;
  const nextX = world.x + dx * 0.48;
  const nextY = world.y + dy * 0.48;
  if (canStandAt(world.scene, nextX, nextY)) {
    world.x = nextX;
    world.y = nextY;
  } else if (canStandAt(world.scene, nextX, world.y)) {
    world.x = nextX;
  } else if (canStandAt(world.scene, world.x, nextY)) {
    world.y = nextY;
  }
  save.location = { scene: world.scene, x: world.x, y: world.y, facing: world.facing };
  writeSave(() => persistSave(save));
}

function interact() {
  if (cabinetUI.getActiveId() || !$('modal-layer').classList.contains('hidden') || !$('main-menu').classList.contains('hidden')) return;
  const target = getInteractable();
  if (!target) return;
  playSound('uiClick', save.settings);
  if (target.kind === 'machine') {
    openCabinet(target.id, target);
    return;
  }
  if (target.kind === 'npc') {
    openModal(target.name, `<p class="modal-lede">“${target.line}”</p>`, [{ label: 'See you around!', run: closeModal }], 'PASSENGER & CREW');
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
  travel({ scene: target.to, x: target.tx, y: target.ty, facing: 'up' });
}

function travel(destination) {
  const location = safeWorldLocation(destination);
  const discovered = [...new Set([...save.discovered, location.scene === 'casino' ? 'seafarer-casino' : location.scene])];
  const next = { ...save, location, discovered };
  if (!writeSave(() => persistSave(next, save))) return;
  Object.assign(save, next);
  Object.assign(world, location);
  keys.clear();
  refreshWorldHeading();
  closeModal();
}

function showWorld() {
  $('cabinet-screen').classList.add('hidden');
  $('world-screen').classList.remove('hidden');
  cabinetUI.close();
  resizeCanvas();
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
  const next = structuredClone(save);
  if (!recovering && placement) {
    next.returnContext = { ...world, placementId: placement.placementId, cabinetId: id };
  }
  next.cabinets[id] ??= { nextSequence: (save.pendingRound?.sequence ?? 0) + 1, bet: 10 };
  if (!writeSave(() => persistSave(next, save))) return;
  Object.assign(save, next);
  keys.clear();
  bet = save.cabinets[id].bet ?? 10;
  $('world-screen').classList.add('hidden');
  $('cabinet-screen').classList.remove('hidden');
  cabinetUI.open(id, save, bet, artwork);
  refreshFavorite();
  updateWallet();
}

function writeSave(action) {
  try {
    action();
    return true;
  } catch (error) {
    $('save-status').textContent = error.message;
    if (cabinetUI.getActiveId()) cabinetUI.showWinMessage(error.message, 'soft');
    return false;
  }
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
  if (save.bonuses[id]?.pendingPrize) {
    cabinetUI.openBonusFeature();
    return;
  }
  if (!useTicket && save.settings.creditRisk === 'virtual' && save.credits < bet) {
    openModal(
      'Ready for another spin?',
      '<p class="modal-lede">Add 100 free virtual credits or switch to Free Play.</p>',
      [
        { label: 'Add 100 free credits', run: () => continueWithoutStake({ ...save, credits: save.credits + 100 }) },
        { label: 'Switch to Free Play', run: () => continueWithoutStake({ ...save, settings: { ...save.settings, creditRisk: 'free' } }) },
      ]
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
    const next = { ...save, location: safeWorldLocation(save.returnContext ?? world), returnContext: null };
    persistSave(next, save);
    Object.assign(save, next);
  })) return;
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

function openModal(title, content, actions = [], kicker = 'BOARDWALK BETS') {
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
    ? `Seafarer & Promenade Casinos host ${Object.keys(CABINETS).length} distinct cabinets across ${THEMES.length} themes.`
    : 'Walk north along the gangway, through the corridor, and into Seafarer Casino.';
  const totalTiers = Object.keys(CORE_FEATURES).reduce((total, id) => total + save.bonuses[id].tier, 0);
  const chapter = nextStory(save);
  const objective = !chapter
    ? 'The ship is back on course! Every cabinet remains replayable.'
    : chapter.ready
      ? `Scene ready in ${VENUES[chapter.scene]?.name ?? chapter.scene}: ${chapter.active}`
      : `Complete ${Math.max(1, (chapter.index + 1) * 5 - save.storyPoints)} more spin(s) to unlock "${chapter.title}". Free Play and misses count.`;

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
    <div class="journal-entry"><span>✦</span><div><strong>${chapter ? `Chapter ${chapter.chapter}: ${chapter.title}` : 'The Route is Restored'}</strong><p>${objective}</p></div></div>
    <div class="journal-stat"><span>Story chapters</span><strong>${save.storyPath.length} / ${STORY.length}</strong></div>
    <div class="journal-stat"><span>Story points</span><strong>${save.storyPoints}</strong></div>
    <div class="journal-stat"><span>Core bonus tiers cleared</span><strong>${totalTiers} / 30</strong></div>
    <div class="journal-stat"><span>Distinct cabinets</span><strong>${Object.keys(CABINETS).length} (${THEMES.length} themes)</strong></div>`,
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
      <label class="toggle-row">Sound effects<input id="sound-pref" type="checkbox"></label>
      <label class="volume-row">Volume (<span id="vol-readout">${volPct}%</span>)
        <input id="volume-slider" type="range" min="0" max="100" step="5" value="${volPct}">
      </label>
      <label class="toggle-row">Portrait cabinet layout<input id="orientation-toggle" type="checkbox"></label>
    </div>`,
    [
      {
        label: 'Save Settings',
        run: () => {
          const settings = {
            matchProfile: $('profile-select').value,
            bonusIntensity: $('intensity-select').value,
            creditRisk: $('risk-select').value,
            reducedMotion: $('motion-toggle').checked,
            sound: $('sound-pref').checked,
            volume: Number($('volume-slider').value) / 100,
            portrait: $('orientation-toggle').checked,
          };
          const next = { ...save, settings };
          if (!writeSave(() => persistSave(next, save))) return;
          Object.assign(save, next);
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
  const next = { ...save, cabinets: { ...save.cabinets, [id]: { ...state, grid: gridId } } };
  if (writeSave(() => persistSave(next, save))) {
    Object.assign(save, next);
    playSound('uiClick', save.settings);
    cabinetUI.renderIdleReels(save);
    cabinetUI.renderBonusTrack(save);
    cabinetUI.showWinMessage(`Switched to ${gridId === 'classic' ? '3×3 Classic' : gridId === 'tower' ? '3×5 Tower' : '5×5 Grand Tower'}.`, 'soft');
  }
}

function exportCurrentSave() {
  const url = URL.createObjectURL(exportSave(save));
  const link = document.createElement('a');
  link.href = url;
  link.download = `boardwalk-bets-save-v${save.version}.json`;
  link.click();
  URL.revokeObjectURL(url);
  $('save-status').textContent = 'Save file downloaded';
  window.setTimeout(updateWallet, 2200);
}

// Event wiring
$('save-export').addEventListener('click', exportCurrentSave);
$('save-import').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const replacement = importSave(await file.text());
    replaceSave(replacement);
    save = replacement;
    Object.assign(world, safeWorldLocation(save.location));
    showWorld();
    closeModal();
    refreshWorldHeading();
    updateWallet();
    $('cabinet-art').classList.toggle('portrait-mode', save.settings.portrait);
    if (!showPendingRoundRecovery()) showPendingBonusRecovery();
  } catch (error) {
    openModal('Could not load that save', '<p class="modal-lede"></p>');
    $('modal-content').firstElementChild.textContent = error.message;
  }
  event.target.value = '';
});

$('journal-open').addEventListener('click', openJournal);
$('interact-button').addEventListener('click', interact);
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
    updateWallet();
    if (save.settings.sound) playSound('uiClick', save.settings);
  }
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !$('modal-layer').classList.contains('hidden')) {
    closeModal();
    return;
  }
  if (!$('modal-layer').classList.contains('hidden') || event.target.closest?.('input, select, textarea')) return;
  if ((event.key === 'Enter' || event.key === ' ') && event.target.closest?.('button, a')) return;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
  keys.add(event.key.toLowerCase());
  if (event.repeat) return;
  const id = cabinetUI.getActiveId();
  if ((event.key === 'Enter' || event.key === ' ') && id) {
    if (save.bonuses[id]?.pendingPrize && !save.pendingRound) cabinetUI.openBonusFeature();
    else spin(false);
  }
  if (event.key === 'Enter' && !id) interact();
});
window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());

function tick(timestamp) {
  if (timestamp - previousFrame > 125) {
    const dx = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
    const dy = (keys.has('arrowdown') || keys.has('s') ? 1 : 0) - (keys.has('arrowup') || keys.has('w') ? 1 : 0);
    if (dx || dy) {
      const diagonal = dx && dy ? Math.SQRT1_2 : 1;
      move(dx * diagonal, dy * diagonal);
      previousFrame = timestamp;
    }
  }
  requestAnimationFrame(tick);
}

document.querySelectorAll('[data-move]').forEach((button) => {
  const down = (event) => {
    event.preventDefault();
    const direction = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[button.dataset.move];
    move(...direction);
    moveCooldown = window.setInterval(() => move(...direction), 200);
  };
  const up = () => {
    clearInterval(moveCooldown);
    moveCooldown = 0;
  };
  button.addEventListener('pointerdown', down);
  button.addEventListener('pointerup', up);
  button.addEventListener('pointerleave', up);
  button.addEventListener('pointercancel', up);
});

canvas.addEventListener('pointerdown', (event) => {
  const bounds = canvas.getBoundingClientRect();
  const dx = event.clientX - (bounds.left + bounds.width / 2);
  const dy = event.clientY - (bounds.top + bounds.height / 2);
  if (Math.hypot(dx, dy) < 32) interact();
  else move(Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 0, Math.abs(dy) >= Math.abs(dx) ? Math.sign(dy) : 0);
});

window.addEventListener('resize', resizeCanvas);
window.addEventListener('online', updateWallet);
window.addEventListener('offline', updateWallet);

// Expose a clean read-only debug hook for local verification scripts (never mutates rules)
window.__BOARDWALK_STATE__ = () => ({
  scene: world.scene,
  activeCabinet: cabinetUI.getActiveId(),
  phase: cabinetUI.getPhase(),
  save,
});

// Main Menu, Character Selection, Corrupt-Save Recovery, & Developer Testing Harness
function openMainMenu() {
  $('main-menu').classList.remove('hidden');
}

function closeMainMenu() {
  $('main-menu').classList.add('hidden');
}

function openCharacterSelect() {
  const roles = [
    { name: 'Tourist', slot: 'portrait.tourist' },
    { name: 'Businessperson', slot: 'portrait.businessperson' },
    { name: 'Soccer Parent', slot: 'portrait.soccer_parent' },
    { name: 'Nurse', slot: 'portrait.nurse' },
  ];
  const current = save.settings.avatarIndex ?? 0;
  openModal(
    'Choose Your Character',
    `<p class="modal-lede">Visual personalization only — your stats, odds, and story remain identical.</p>
     <div class="char-select-grid">
       ${roles.map((r, i) => {
         const src = assetSource(r.slot);
         const imgHtml = src ? `<img class="char-select-portrait" src="${src}" alt="${r.name}">` : '';
         return `
         <button type="button" class="char-select-card${i === current ? ' active' : ''}" data-avatar="${i}">
           ${imgHtml}
           <strong>${r.name}</strong>
           <small>Cast #${i + 1}</small>
         </button>
       `;
       }).join('')}
     </div>`,
    [{ label: 'Done', run: closeModal }],
    'CHARACTER SELECTION'
  );
  document.querySelectorAll('.char-select-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.avatar);
      const next = { ...save, settings: { ...save.settings, avatarIndex: idx } };
      if (writeSave(() => persistSave(next, save))) {
        Object.assign(save, next);
        document.querySelectorAll('.char-select-card').forEach(b => b.classList.toggle('active', Number(b.dataset.avatar) === idx));
      }
    });
  });
}

function showCorruptSaveRecovery() {
  openModal(
    'Your saved game could not be read',
    `<p class="modal-lede">The saved data in this browser failed validation (${loadResult.errorMessage}). Your original data has not been overwritten yet.</p>
     <p class="modal-lede">You can <strong>Import a Save File</strong> or <strong>Start Fresh</strong> (which keeps a backup of the unreadable save).</p>`,
    [
      { label: 'Import Save File', run: () => $('save-import').click() },
      {
        label: 'Start Fresh (Keep Backup)',
        className: 'quiet-button',
        run: () => {
          if (loadResult.rawBackup !== null) localStorage.setItem(`${SAVE_KEY}-corrupt-backup`, loadResult.rawBackup);
          const fresh = emptySave();
          replaceSave(fresh);
          save = fresh;
          Object.assign(world, safeWorldLocation(save.location));
          updateWallet();
          refreshWorldHeading();
          closeModal();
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
    if (!id || !CORE_FEATURES[id]) return;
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
    save = restored;
    Object.assign(world, safeWorldLocation(save.location));
    updateWallet();
    refreshWorldHeading();
  });
}

$('menu-open')?.addEventListener('click', openMainMenu);
$('mm-continue')?.addEventListener('click', closeMainMenu);
$('mm-new')?.addEventListener('click', () => {
  openModal(
    'Start a New Adventure?',
    '<p class="modal-lede">Your current progress will be backed up in browser storage before starting fresh.</p>',
    [
      {
        label: 'Start New Adventure',
        run: () => {
          const cur = localStorage.getItem(SAVE_KEY);
          if (cur) localStorage.setItem(`${SAVE_KEY}-before-new`, cur);
          const fresh = emptySave();
          replaceSave(fresh);
          save = fresh;
          Object.assign(world, safeWorldLocation(save.location));
          updateWallet();
          refreshWorldHeading();
          closeModal();
          closeMainMenu();
          openCharacterSelect();
        },
      },
      { label: 'Cancel', className: 'quiet-button', run: closeModal },
    ],
    'NEW ADVENTURE'
  );
});
$('mm-character')?.addEventListener('click', () => { closeMainMenu(); openCharacterSelect(); });
$('mm-settings')?.addEventListener('click', openSettings);
$('mm-import')?.addEventListener('change', (e) => {
  $('save-import').files = e.target.files;
  $('save-import').dispatchEvent(new Event('change'));
  closeMainMenu();
});
$('mm-about')?.addEventListener('click', () => {
  openModal('About Boardwalk Bets', '<p class="modal-lede">A private, noncommercial boardwalk &amp; cruise-ship slot adventure made for Mom. Zero real money, zero ads, cached offline play, and portable saves.</p>', [], 'ABOUT');
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'F9') { e.preventDefault(); showCollisionDebug = !showCollisionDebug; }
  if (e.shiftKey && (e.key === 'D' || e.key === 'd') && !e.target.closest?.('input, select, textarea')) {
    $('dev-harness').classList.toggle('hidden');
  }
});

initDevHarness();
resizeCanvas();
updateWallet();
refreshWorldHeading();
requestAnimationFrame(resizeCanvas);
if (save.settings.portrait) $('cabinet-art').classList.add('portrait-mode');
renderWorld();
requestAnimationFrame(tick);
loadArtwork();
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => {
    $('save-status').textContent = 'Offline caching will retry next time you connect';
  });
}
if (loadResult.corrupted) {
  showCorruptSaveRecovery();
} else if (save.pendingRound) {
  showPendingRoundRecovery();
} else if (!showPendingBonusRecovery()) {
  openMainMenu();
}
