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
import { exportSave, importSave, loadSave, persistSave, replaceSave } from './storage.js';
import { playSound } from './audio.js';
import { createCabinetController } from './cabinet-ui.js';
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

let save = loadSave();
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
  const sceneArt = worldArt[world.scene];
  const unit = unitSize(width, height);

  if (sceneArt?.complete && sceneArt.naturalWidth) {
    context.drawImage(sceneArt, 0, 0, width, height);
    drawSceneHotspots(width, height, unit);
    drawWorldStoryLayer(context, world.scene, width, height, unit, save, timestamp);
    drawPlayer(width, height, unit);
  } else {
    renderProceduralWorld(width, height, board, base, timestamp);
    drawWorldStoryLayer(context, world.scene, width, height, unit, save, timestamp);
  }

  const target = getInteractable();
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

function renderProceduralWorld(width, height, board, base, timestamp) {
  context.fillStyle = world.scene === 'boardwalk' ? '#123e49' : '#201c25';
  context.fillRect(0, 0, width, height);
  const scale = Math.min(width / (18 * tile), height / (11 * tile));
  const unit = tile * scale;
  const offsetX = Math.max(0, (width - board.width * unit) / 2);
  const offsetY = Math.max(0, (height - board.height * unit) / 2);

  for (let row = 0; row < board.height; row++) {
    for (let column = 0; column < board.width; column++) {
      const px = offsetX + column * unit;
      const py = offsetY + row * unit;
      const water = world.scene === 'boardwalk' && (row < 3 || (column < 2 && row < 7));
      const colorIndex = (hash32(`${world.scene}:${column}:${row}`) % 3) + 1;
      context.fillStyle = water ? '#174952' : world.scene === 'casino' && row < 2 ? base[0] : base[colorIndex];
      context.fillRect(px, py, unit + 0.5, unit + 0.5);
      context.strokeStyle = water ? 'rgba(204,231,222,.18)' : 'rgba(35,25,24,.25)';
      context.lineWidth = 1;
      context.strokeRect(px + unit * 0.04, py + unit * 0.04, unit * 0.92, unit * 0.92);
    }
  }

  for (const machine of board.machines) {
    const x = offsetX + machine.x * unit;
    const y = offsetY + machine.y * unit;
    const cabinet = CABINETS[machine.id];
    const hasBonus = Boolean(save.bonuses[machine.id]?.pendingPrize);
    context.fillStyle = cabinet.palette?.bg1 ?? '#291d24';
    context.fillRect(x + unit * 0.12, y + unit * 0.1, unit * 0.76, unit * 0.88);
    context.strokeStyle = hasBonus ? '#ffe082' : (cabinet.palette?.frame ?? '#d5b879');
    context.lineWidth = hasBonus ? 3 : 2;
    context.strokeRect(x + unit * 0.14, y + unit * 0.12, unit * 0.72, unit * 0.84);
    context.fillStyle = '#f5dfa8';
    context.textAlign = 'center';
    context.font = `${Math.round(unit * 0.32)}px system-ui`;
    context.fillText(cabinet.symbols[0], x + unit * 0.5, y + unit * 0.56);
    context.fillStyle = '#f5e8cf';
    context.font = `600 ${Math.max(9, Math.round(unit * 0.14))}px system-ui`;
    context.fillText(cabinet.title, x + unit * 0.5, y + unit * 1.12);
  }

  const playerX = offsetX + avatar.x * unit + unit * 0.5;
  const playerY = offsetY + avatar.y * unit + unit * 0.55;
  context.fillStyle = 'rgba(15,18,21,.35)';
  context.beginPath();
  context.ellipse(playerX, playerY + unit * 0.28, unit * 0.24, unit * 0.11, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#eed0a6';
  context.beginPath();
  context.arc(playerX, playerY - unit * 0.12, unit * 0.18, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#a95046';
  context.beginPath();
  context.roundRect(playerX - unit * 0.2, playerY + unit * 0.04, unit * 0.4, unit * 0.42, unit * 0.1);
  context.fill();
  context.textAlign = 'start';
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

function drawPlayer(width, height, unit) {
  const x = (avatar.x / BOARDS[world.scene].width) * width;
  const y = (avatar.y / BOARDS[world.scene].height) * height;
  context.fillStyle = 'rgba(0,0,0,.4)';
  context.beginPath();
  context.ellipse(x, y + unit * 0.14, unit * 0.18, unit * 0.08, 0, 0, Math.PI * 2);
  context.fill();
  const direction = { down: 0, up: 1, left: 2, right: 3 }[world.facing] ?? 0;
  const frames = [[0, 1, 2], [3, 4, 5], [6, 7], [8, 9]][direction];
  const sprite = stagedWalking
    ? walkingFrames?.[[0, 3, 1, 2][direction]][stepFrame % 8]
    : walkingFrames?.[0][frames[stepFrame % frames.length]];
  if (sprite) context.drawImage(sprite, x - unit * 0.31, y - unit * 0.83, unit * 0.62, unit * 1.02);
  else {
    context.fillStyle = '#a84e46';
    context.fillRect(x - unit * 0.1, y - unit * 0.18, unit * 0.2, unit * 0.35);
  }
}

function getInteractable() {
  const board = BOARDS[world.scene];
  const adjacent = (x, y, dist = 1.9) => Math.hypot(world.x - x, world.y - y) < dist;

  // Story props and activities in current scene
  const storyProps = getWorldStoryProps(world.scene, save);
  const prop = storyProps.find(p => adjacent(p.x, p.y, 1.9));
  if (prop) return prop;

  // Exits (Observation Deck opens after Chapter 5 so player can meet Elena in Chapter 6!)
  const exit = board.exits.find(item => (!item.finale || save.storyPath.length >= 5) && adjacent(item.x, item.y));
  if (exit) return { ...exit, kind: 'exit' };

  if (world.scene === 'boardwalk' && adjacent(5, 8)) {
    return { kind: 'words', prompt: 'Visit the Boardwalk Words booth' };
  }

  const machine = board.machines
    .filter(item => adjacent(item.x, item.y))
    .sort((a, b) => Math.hypot(world.x - a.x, world.y - a.y) - Math.hypot(world.x - b.x, world.y - b.y))[0];
  return machine ? { ...machine, kind: 'machine', prompt: `Play ${CABINETS[machine.id].title}` } : null;
}

function blocksMovement(board, x, y) {
  return board.machines.some(machine => Math.abs(machine.x - x) < 0.5 && Math.abs(machine.y - y) < 0.7);
}

function safeWorldLocation(location) {
  const { scene, x, y, facing } = location;
  const board = BOARDS[scene] ?? BOARDS.boardwalk;
  const valid = (px, py) => px >= 1 && py >= 1 && px <= board.width - 2 && py <= board.height - 2 && !blocksMovement(board, px, py);
  if (valid(x, y)) return { scene: BOARDS[scene] ? scene : 'boardwalk', x, y, facing };
  let nearest;
  let distance = Infinity;
  for (let py = 1; py <= board.height - 2; py++) {
    for (let px = 1; px <= board.width - 2; px++) {
      if (!valid(px, py)) continue;
      const candidate = Math.hypot(Math.min(board.width, Math.max(0, x)) - px, Math.min(board.height, Math.max(0, y)) - py);
      if (candidate < distance) {
        nearest = { scene: BOARDS[scene] ? scene : 'boardwalk', x: px, y: py, facing };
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
  if (cabinetUI.getActiveId() || !$('modal-layer').classList.contains('hidden') || document.activeElement?.tagName === 'INPUT') return;
  const direction = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down';
  world.facing = direction;
  stepFrame++;
  const nextX = Math.max(1, Math.min(BOARDS[world.scene].width - 2, world.x + dx * 0.6));
  const nextY = Math.max(1, Math.min(BOARDS[world.scene].height - 2, world.y + dy * 0.6));
  if (!blocksMovement(BOARDS[world.scene], nextX, nextY)) {
    world.x = nextX;
    world.y = nextY;
  }
  save.location = { scene: world.scene, x: world.x, y: world.y, facing: world.facing };
  writeSave(() => persistSave(save));
}

function interact() {
  if (cabinetUI.getActiveId() || !$('modal-layer').classList.contains('hidden')) return;
  const target = getInteractable();
  if (!target) return;
  playSound('uiClick', save.settings);
  if (target.kind === 'machine') {
    openCabinet(target.id, target);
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
if (save.pendingRound) showPendingRoundRecovery();
else showPendingBonusRecovery();
