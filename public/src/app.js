import { CABINETS, BOARDS, GRIDS, makeRound, commitRound, settleRound, revealBonus, settleBonusForReturn, nextStory, completeStory, simulate, hash32 } from './game.js';
import { BONUS_EFFECTS, CORE_FEATURES, THEMES, STORY, STORY_SCENES, VENUES } from './content.js';
import { loadSave, persistSave, exportSave, importSave, replaceSave } from './storage.js';

const $ = (id) => document.getElementById(id);
const canvas = $('world-canvas');
const context = canvas.getContext('2d');
let save = loadSave();
let activeCabinet = null;
let roundTimer;
let bet = 10;
let soundContext = null;
let moveCooldown = 0;
let previousFrame = 0;
let pendingClose = null;
let stepFrame = 0;
const tile = 64;
const world = safeWorldLocation(save.location);
const avatar = { ...world };
const keys = new Set();
const palette = { boardwalk: ['#18343b','#7c593e','#a07953','#d3b475'], casino: ['#251d27','#71393c','#a17b4d','#d0b071'], corridor:['#17292e','#365058','#476269','#3d555a'], lounge:['#162837','#24486e','#31587b','#26415d'], deck:['#153344','#375a60','#385c66','#396978'] };
const worldArt = {};
const cabinetSkins = Object.fromEntries(Object.keys(CABINETS).map((id,index) => {
  const hues = [33, 5, 220, 180, 210, 331, 303, 268, 98, 22];
  return [id, hues[index % hues.length]];
}));
const themeSlots = { harbor:'americana', mission:'space', signal:'technology', starboard:'sports', sunday:'cowboys', starlight:'country' };
function loadWorldArt(src) { const image = new Image(); image.src = src; return image; }
let artwork = {};
let walkingFrames;
let stagedWalking = false;
const assetSource = slot => artwork[slot]?.src?.startsWith('/assets/') ? artwork[slot].src : null;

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
      stagedWalking = artwork['character.walking-sheet'].status === 'production' || (sheet.naturalWidth === 512 && sheet.naturalHeight === 384);
      walkingFrames = sliceWalkingSheet(sheet, stagedWalking);
    }
    if (activeCabinet) applyCabinetArt(activeCabinet);
  } catch { /* Geometry and cabinet colors remain available with missing artwork. */ }
}

function sliceWalkingSheet(sheet, production) {
  const cellWidth = production ? 64 : 46;
  const cellHeight = production ? 96 : 79;
  const left = production ? 0 : 72;
  const top = production ? 0 : 16;
  const rowHeight = production ? 96 : 83;
  const frames = Array.from({length:4},()=>Array(production ? 8 : 10).fill(null));
  for (let row=0;row<4;row++) for (let sourceColumn=0;sourceColumn<frames[row].length;sourceColumn++) {
    const frame = document.createElement('canvas'); frame.width=cellWidth; frame.height=cellHeight;
    const frameContext=frame.getContext('2d',{willReadFrequently:true});
    frameContext.drawImage(sheet,left+sourceColumn*cellWidth,top+row*rowHeight,cellWidth,cellHeight,0,0,cellWidth,cellHeight);
    if (!production) {
      const pixels=frameContext.getImageData(0,0,cellWidth,cellHeight);
      for(let i=0;i<pixels.data.length;i+=4){const [r,g,b]=pixels.data.slice(i,i+3);if(r>205&&g>200&&b>185&&Math.max(r,g,b)-Math.min(r,g,b)<48)pixels.data[i+3]=0;}
      frameContext.putImageData(pixels,0,0);
    }
    frames[row][sourceColumn]=frame;
  }
  return frames;
}

function applyCabinetArt(id) {
  const theme = themeSlots[id] ?? CABINETS[id].theme ?? id;
  const hue = cabinetSkins[id];
  const backdrop = ['production','staged'].includes(artwork[`theme.${theme}.background`]?.status) ? assetSource(`theme.${theme}.background`) : null;
  const layers = [`radial-gradient(ellipse at 50% 22%, hsl(${hue} 48% 31%), transparent 62%)`, `linear-gradient(145deg, hsl(${hue} 29% 21%), #161923)`];
  if (backdrop) layers.unshift(`url(${JSON.stringify(backdrop)})`);
  const art = $('cabinet-art');
  art.style.backgroundImage = layers.join(', ');
  art.style.backgroundSize = backdrop ? 'auto 96%, cover, cover' : 'cover, cover';
  art.style.backgroundPosition = 'center';
  art.style.backgroundRepeat = 'no-repeat';
  art.style.setProperty('--machine-accent', `hsl(${hue} 55% 57%)`);
  const topper = $('cabinet-topper');
  const source = assetSource(`theme.${theme}.topper`);
  topper.classList.toggle('hidden', !source);
  if (source) topper.src = source;
}

function updateWallet() {
  $('credits').textContent = save.credits.toLocaleString();
  $('tickets').textContent = save.tickets.toLocaleString();
  $('cabinet-credits').textContent = save.credits.toLocaleString();
  $('save-status').textContent = navigator.onLine ? 'Your adventure is saved on this device' : 'Playing offline · progress saves on this device';
  document.body.classList.toggle('reduce-motion', Boolean(save.settings.reducedMotion));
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
  if (activeCabinet) return;
  const bounds = canvas.getBoundingClientRect();
  const width = bounds.width;
  const height = bounds.height;
  const board = BOARDS[world.scene];
  const base = palette[world.scene];
  if (avatar.scene !== world.scene || save.settings.reducedMotion || Math.hypot(avatar.x - world.x, avatar.y - world.y) > 1.5) Object.assign(avatar, world);
  else {
    avatar.x += (world.x - avatar.x) * .22;
    avatar.y += (world.y - avatar.y) * .22;
  }
  context.clearRect(0, 0, width, height);
  const sceneArt = worldArt[world.scene];
  if (sceneArt?.complete && sceneArt.naturalWidth) {
    context.drawImage(sceneArt, 0, 0, width, height);
    drawSceneHotspots(width, height, unitSize(width, height));
    drawPlayer(width, height, unitSize(width, height));
    const target = getInteractable();
    $('world-prompt').textContent = target ? `${target.prompt} · Press Enter or tap Interact` : sceneGuidance();
    $('world-prompt').classList.toggle('visible', Boolean(target));
    $('interact-button').disabled = !target;
    $('interact-button').classList.remove('hidden');
    $('interact-button').textContent = target ? target.kind === 'machine' ? `Play ${CABINETS[target.id].title} ↵` : `${target.prompt} ↵` : 'Move near something to interact';
    return;
  }
  context.fillStyle = world.scene === 'boardwalk' ? '#123e49' : '#201c25';
  context.fillRect(0, 0, width, height);
  const scale = Math.min(width / (18 * tile), height / (11 * tile));
  const unit = tile * scale;
  const cameraX = Math.max(0, Math.min(board.width * tile - width / scale, world.x * tile - width / scale / 2)) * scale;
  const cameraY = Math.max(0, Math.min(board.height * tile - height / scale, world.y * tile - height / scale / 2)) * scale;
  const offsetX = Math.max(0, (width - board.width * unit) / 2);
  const offsetY = Math.max(0, (height - board.height * unit) / 2);
  const left = Math.max(0, Math.floor(cameraX / unit));
  const right = Math.min(board.width, Math.ceil((cameraX + width) / unit));
  const top = Math.max(0, Math.floor(cameraY / unit));
  const bottom = Math.min(board.height, Math.ceil((cameraY + height) / unit));

  for (let row = top; row < bottom; row++) for (let column = left; column < right; column++) {
    const px = offsetX + column * unit - cameraX;
    const py = offsetY + row * unit - cameraY;
    const water = world.scene === 'boardwalk' && (row < 3 || (column < 2 && row < 7));
    const colorIndex = (hash32(`${world.scene}:${column}:${row}`) % 3) + 1;
    context.fillStyle = water ? '#174952' : world.scene === 'casino' && row < 2 ? base[0] : base[colorIndex];
    context.fillRect(px, py, unit + .5, unit + .5);
    context.strokeStyle = water ? 'rgba(204,231,222,.18)' : 'rgba(35,25,24,.25)';
    context.lineWidth = 1;
    context.strokeRect(px + unit * .04, py + unit * .04, unit * .92, unit * .92);
    if (water && (column * 17 + row * 13 + Math.floor(timestamp / 90)) % 8 < 2) {
      context.strokeStyle = 'rgba(213,232,217,.25)';
      context.beginPath(); context.moveTo(px + unit * .18, py + unit * .5); context.lineTo(px + unit * .65, py + unit * .5); context.stroke();
    }
  }

  if (world.scene === 'boardwalk') {
    const dockX = offsetX + 2 * unit - cameraX;
    const dockY = offsetY + 4 * unit - cameraY;
    context.fillStyle = '#815e41'; context.fillRect(dockX, dockY, unit * 12, unit * 3);
    context.fillStyle = '#b08b5b'; context.fillRect(dockX, dockY, unit * 12, unit * .12);
    for (let plank = 0; plank < 12; plank++) { context.strokeStyle = 'rgba(50,34,29,.4)'; context.beginPath(); context.moveTo(dockX + plank * unit, dockY); context.lineTo(dockX + plank * unit, dockY + unit * 3); context.stroke(); }
    context.fillStyle = '#d7bd85'; context.font = `${Math.round(unit * .26)}px system-ui`; context.fillText('SEAFARER CASINO  →', dockX + unit * 5.2, dockY + unit * .4);
    context.fillStyle = '#f3e8ce'; context.font = `${Math.round(unit * .22)}px system-ui`; context.fillText('ATLANTIC BOARDWALK', offsetX + unit * 2.2 - cameraX, offsetY + unit * 2.35 - cameraY);
  } else {
    for (const machine of board.machines) {
      const x = offsetX + machine.x * unit - cameraX;
      const y = offsetY + machine.y * unit - cameraY;
      const cabinet = CABINETS[machine.id];
      context.fillStyle = '#291d24'; context.fillRect(x + unit * .15, y + unit * .12, unit * .7, unit * .88);
      context.strokeStyle = '#d5b879'; context.lineWidth = Math.max(2, unit * .055); context.strokeRect(x + unit * .18, y + unit * .15, unit * .64, unit * .82);
      context.fillStyle = machine.id === 'harbor' ? '#b17856' : '#42677a'; context.fillRect(x + unit * .26, y + unit * .28, unit * .48, unit * .44);
      context.fillStyle = '#f5dfa8'; context.textAlign = 'center'; context.font = `${Math.round(unit * .32)}px system-ui`; context.fillText(cabinet.symbols[0], x + unit * .5, y + unit * .55);
      context.fillStyle = '#f5e8cf'; context.font = `600 ${Math.max(9, Math.round(unit * .15))}px system-ui`; context.fillText(cabinet.title, x + unit * .5, y + unit * 1.13);
    }
    context.textAlign = 'start';
  }

  const playerX = offsetX + world.x * unit + unit * .5 - cameraX;
  const playerY = offsetY + world.y * unit + unit * .55 - cameraY;
  context.fillStyle = 'rgba(15,18,21,.35)'; context.beginPath(); context.ellipse(playerX, playerY + unit * .28, unit * .24, unit * .11, 0, 0, Math.PI * 2); context.fill();
  context.fillStyle = '#eed0a6'; context.beginPath(); context.arc(playerX, playerY - unit * .12, unit * .18, 0, Math.PI * 2); context.fill();
  context.fillStyle = '#a95046'; context.beginPath(); context.roundRect(playerX - unit * .2, playerY + unit * .04, unit * .4, unit * .42, unit * .1); context.fill();
  context.fillStyle = '#633e3b'; context.fillRect(playerX - unit * .17, playerY + unit * .38, unit * .13, unit * .16); context.fillRect(playerX + unit * .04, playerY + unit * .38, unit * .13, unit * .16);
  context.fillStyle = '#f3dcaf'; context.beginPath(); context.arc(playerX + unit * .2, playerY + unit * .11, unit * .055, 0, Math.PI * 2); context.fill();
  context.textAlign = 'start';
  const target = getInteractable();
  $('world-prompt').textContent = target ? `${target.prompt} · Press Enter or tap Interact` : sceneGuidance();
  $('world-prompt').classList.toggle('visible', true);
  $('interact-button').disabled = !target;
  $('interact-button').classList.remove('hidden');
  $('interact-button').textContent = target ? target.kind === 'machine' ? `Play ${CABINETS[target.id].title} ↵` : `${target.prompt} ↵` : 'Move near something to interact';
}

function unitSize(width,height) { return Math.min(width / BOARDS[world.scene].width, height / BOARDS[world.scene].height); }
function sceneGuidance() {
  if (world.scene === 'boardwalk') return 'Walk north to the ship gangway to board.';
  if (world.scene === 'corridor') return world.y > 5 ? 'Walk north through the casino doors.' : 'Walk south to return to the gangway.';
  return 'Walk to either bank of slot machines and press Enter or tap Interact.';
}
function drawSceneHotspots(width,height,unit) {
  if (world.scene === 'boardwalk') {
    context.fillStyle = 'rgba(30,24,20,.8)'; context.font = `bold ${Math.max(12,unit*.28)}px system-ui`; context.textAlign = 'center';
    context.fillText('CASINO SHIP  ·  WALK TO THE GANGWAY', width*.52, height*.47);
    context.fillText('BOARDWALK WORDS', 5/18*width, 8/11*height);
  }
  if (world.scene === 'casino') {
    context.fillStyle = 'rgba(20,20,20,.78)'; context.font = `bold ${Math.max(9,unit*.15)}px system-ui`; context.textAlign = 'center';
    for (const machine of BOARDS.casino.machines) context.fillText(CABINETS[machine.id].title.toUpperCase(),machine.x/18*width,machine.y/11*height);
  }
  if (world.scene === 'corridor') {
    context.fillStyle = 'rgba(20,20,20,.82)'; context.font = `bold ${Math.max(10,unit*.19)}px system-ui`; context.textAlign = 'center';
    context.fillText('PROMENADE CASINO →', 14.7/18*width, 4.8/11*height);
  }
  context.textAlign = 'start';
}

function drawPlayer(width,height,unit) {
  const x = avatar.x / BOARDS[world.scene].width * width;
  const y = avatar.y / BOARDS[world.scene].height * height;
  context.fillStyle = 'rgba(0,0,0,.4)'; context.beginPath(); context.ellipse(x,y+unit*.14,unit*.18,unit*.08,0,0,Math.PI*2); context.fill();
  const direction = { down:0, up:1, left:2, right:3 }[world.facing] ?? 0;
  const frames = [[0,1,2],[3,4,5],[6,7],[8,9]][direction];
  const sprite = stagedWalking ? walkingFrames?.[[0,3,1,2][direction]][stepFrame % 8] : walkingFrames?.[0][frames[stepFrame % frames.length]];
  if (sprite) context.drawImage(sprite,x-unit*.31,y-unit*.83,unit*.62,unit*1.02);
  else { context.fillStyle = '#a84e46'; context.fillRect(x-unit*.1,y-unit*.18,unit*.2,unit*.35); }
}

function getInteractable() {
  const board = BOARDS[world.scene];
  const adjacent = (x,y) => Math.hypot(world.x - x, world.y - y) < 1.8;
  const exit = board.exits.find(item => (!item.finale || save.storyPath.length === STORY.length) && adjacent(item.x,item.y));
  if (exit) return { ...exit, kind: 'exit' };
  if (world.scene === 'boardwalk' && adjacent(5, 8)) return { kind:'words', prompt:'Visit the Boardwalk Words booth' };
  const machine = board.machines.filter(item => adjacent(item.x,item.y)).sort((a,b) => Math.hypot(world.x-a.x, world.y-a.y) - Math.hypot(world.x-b.x, world.y-b.y))[0];
  return machine ? { ...machine, kind: 'machine', prompt: `Play ${CABINETS[machine.id].title}` } : null;
}

function blocksMovement(board, x, y) {
  return board.machines.some(machine => Math.abs(machine.x - x) < .5 && Math.abs(machine.y - y) < .7);
}

function safeWorldLocation(location) {
  const { scene, x, y, facing } = location;
  const board = BOARDS[scene];
  const valid = (px, py) => px >= 1 && py >= 1 && px <= board.width - 2 && py <= board.height - 2 && !blocksMovement(board, px, py);
  if (valid(x, y)) return { scene, x, y, facing };
  let nearest;
  let distance = Infinity;
  for (let py = 1; py <= board.height - 2; py++) {
    for (let px = 1; px <= board.width - 2; px++) {
      if (!valid(px, py)) continue;
      const candidate = Math.hypot(Math.min(board.width, Math.max(0, x)) - px, Math.min(board.height, Math.max(0, y)) - py);
      if (candidate < distance) { nearest = { scene, x: px, y: py, facing }; distance = candidate; }
    }
  }
  return nearest ?? { scene: 'boardwalk', x: 9, y: 9, facing: 'up' };
}

function refreshWorldHeading() {
  $('scene-title').textContent = BOARDS[world.scene].title;
  $('venue-label').textContent = BOARDS[world.scene].label;
}

function move(dx, dy) {
  if (activeCabinet || !$('modal-layer').classList.contains('hidden') || document.activeElement?.tagName === 'INPUT') return;
  const direction = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down';
  world.facing = direction;
  stepFrame++;
  const nextX = Math.max(1, Math.min(BOARDS[world.scene].width - 2, world.x + dx * .6));
  const nextY = Math.max(1, Math.min(BOARDS[world.scene].height - 2, world.y + dy * .6));
  if (!blocksMovement(BOARDS[world.scene], nextX, nextY)) { world.x = nextX; world.y = nextY; }
  save.location = { scene: world.scene, x: world.x, y: world.y, facing: world.facing };
  writeSave(() => persistSave(save));
}

function interact() {
  if (activeCabinet || !$('modal-layer').classList.contains('hidden')) return;
  const target = getInteractable();
  if (!target) return;
  if (target.kind === 'machine') { openCabinet(target.id, target); return; }
  if (target.kind === 'words') { openWordActivity(); return; }
  travel({ scene:target.to, x:target.tx, y:target.ty, facing:'up' });
}

function travel(destination) {
  const location = safeWorldLocation(destination);
  const discovered = [...new Set([...save.discovered, location.scene === 'casino' ? 'seafarer-casino' : location.scene])];
  const next = { ...save, location, discovered };
  if (!writeSave(() => persistSave(next, save))) return;
  Object.assign(save, next); Object.assign(world, location); keys.clear(); refreshWorldHeading(); closeModal();
}

function showWorld() { $('cabinet-screen').classList.add('hidden'); $('world-screen').classList.remove('hidden'); activeCabinet = null; resizeCanvas(); }

function openCabinet(id, placement, recovering = false) {
  if (save.pendingRound && save.pendingRound.cabinetId !== id) {
    openModal('A saved spin is waiting', `Continue ${CABINETS[save.pendingRound.cabinetId].title} before opening another cabinet.`, [{label:'Continue saved spin',run:()=>{closeModal();resumeCabinet(save.pendingRound.cabinetId);}}], 'SAVED ROUND');
    return;
  }
  const next = structuredClone(save);
  if (!recovering) next.returnContext = { ...world, placementId: placement.placementId, cabinetId: id };
  next.cabinets[id] ??= { nextSequence: (save.pendingRound?.sequence ?? 0) + 1, bet: 10 };
  if (!writeSave(() => persistSave(next, save))) return;
  Object.assign(save, next);
  activeCabinet = id;
  refreshFavorite();
  keys.clear();
  $('spin').disabled = false;
  $('win-message').className = 'win-message';
  const definition = CABINETS[id];
  $('grid-select').value = save.cabinets[id].grid ?? 'classic';
  renderIdleReels();
  $('cabinet-title').textContent = definition.title; $('cabinet-kicker').textContent = definition.kicker; $('cabinet-subtitle').textContent = definition.subtitle;
  $('cabinet-art').classList.toggle('stadium-art', id === 'starboard'); $('cabinet-art').classList.toggle('harbor-art', id === 'harbor');
  applyCabinetArt(id);
  bet = save.cabinets[id].bet; syncBet();
  $('world-screen').classList.add('hidden'); $('cabinet-screen').classList.remove('hidden'); renderBonus();
  if (save.pendingRound?.cabinetId === id) animateRound(save.pendingRound, true);
  else if (save.bonuses[id].pendingPrize) showBonus();
  updateWallet();
}

function syncBet() { $('bet-value').textContent = bet; }

function renderIdleReels() {
  const grid = GRIDS[$('grid-select').value];
  const symbols = CABINETS[activeCabinet].symbols;
  renderReels(Array.from({ length: grid.columns }, (_, column) => Array.from({ length: grid.rows }, (_, row) => symbols[(column + row) % symbols.length])));
}

function renderReels(reels, winningLines = []) {
  const winners = new Set(winningLines.flat(1).map(cell => cell.join(':')));
  $('reel-window').style.setProperty('--columns', reels.length);
  $('reel-window').style.setProperty('--rows', reels[0].length);
  $('reel-window').replaceChildren(...reels.map((column, columnIndex) => {
    const reel = document.createElement('div');
    reel.className = 'reel-column';
    column.forEach((symbol, row) => {
      const cell = document.createElement('div');
      cell.className = winners.has(`${columnIndex}:${row}`) ? 'reel-cell winner' : 'reel-cell';
      cell.style.setProperty('--delay', `${columnIndex * 90}ms`);
      cell.textContent = symbol;
      reel.append(cell);
    });
    return reel;
  }));
}

function renderBonus() {
  if (!activeCabinet) return;
  const bonus = save.bonuses[activeCabinet];
  const tier = bonus.tier;
  const nextTier = CORE_FEATURES[activeCabinet]?.[tier];
  const modifier = save.cabinets[activeCabinet].modifier;
  $('bonus-pips').innerHTML = Array.from({ length: 5 }, (_, index) => `<i class="bonus-pip${index < tier ? ' earned' : ''}${index === tier && tier < 5 ? ' next' : ''}">${index < tier ? '✦' : ''}</i>`).join('');
  $('bonus-pips').classList.toggle('hidden', !CORE_FEATURES[activeCabinet]);
  $('bonus-caption').textContent = modifier ? BONUS_EFFECTS[modifier] : nextTier ? `${nextTier[0]} · ${bonus.charge}/4 charge` : CORE_FEATURES[activeCabinet] ? 'All five tiers revealed' : 'Free Play available';
  $('resolve-bonus').classList.toggle('hidden', Boolean(save.pendingRound) || !bonus.pendingPrize);
  $('grid-select').disabled = Boolean(save.pendingRound || bonus.pendingPrize);
  $('ticket-spin').disabled = !save.tickets || Boolean(save.pendingRound || bonus.pendingPrize);
}

function writeSave(action) {
  try { action(); return true; }
  catch (error) {
    $('save-status').textContent = error.message;
    if (activeCabinet) showWin(error.message, 'soft');
    return false;
  }
}

function showWin(text, kind = '') { const message = $('win-message'); message.textContent = text; message.className = `win-message visible ${kind}`; }

function playCue(frequency, duration = .12) {
  if (!save.settings.sound) return;
  soundContext ??= new AudioContext();
  const oscillator = soundContext.createOscillator(); const gain = soundContext.createGain();
  oscillator.type = 'sine'; oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(.035, soundContext.currentTime); gain.gain.exponentialRampToValueAtTime(.001, soundContext.currentTime + duration);
  oscillator.connect(gain); gain.connect(soundContext.destination); oscillator.start(); oscillator.stop(soundContext.currentTime + duration);
}

function animateRound(round, recovering = false) {
  clearTimeout(roundTimer);
  const presentedSave = save;
  $('spin').disabled = true;
  $('ticket-spin').disabled = true;
  $('grid-select').value = round.grid;
  $('grid-select').disabled = true;
  $('resolve-bonus').classList.add('hidden');
  renderReels(round.reels, []);
  showWin(recovering ? 'Welcome back. Your saved spin is ready.' : 'Good luck!');
  const duration = save.settings.reducedMotion ? 80 : 850;
  roundTimer = window.setTimeout(() => {
    if (save !== presentedSave || activeCabinet !== round.cabinetId || save.pendingRound?.id !== round.id) return;
    if (!writeSave(() => settleRound(save, round.id))) {
      $('spin').disabled = false;
      return;
    }
    const displayed = round.cascade ?? round;
    renderReels(displayed.reels, displayed.winningLines);
    const lines = round.winningLines.length + (round.cascade?.winningLines.length ?? 0);
    if (round.baseAward) playCue(620 + Math.min(lines, 5) * 110, .2);
    const reasons = [];
    if (lines) reasons.push(`${lines} matching triple${lines === 1 ? '' : 's'}`);
    if (round.cascade?.amount) reasons.push('cascade prize');
    if (round.scatterUnits) reasons.push('scatter prize');
    if (round.fullLineUnits) reasons.push('full-line prize');
    const message = round.baseAward ? `${round.baseAward.toLocaleString()} credits · ${reasons.join(' · ')}` : 'Story progress earned · try your luck again';
    showWin(message, round.baseAward ? 'positive' : 'soft');
    if (save.bonuses[round.cabinetId].pendingPrize) showBonus();
    renderBonus(); updateWallet(); $('spin').disabled = Boolean(save.bonuses[round.cabinetId].pendingPrize);
  }, duration);
}

function spin(useTicket = false) {
  if (!activeCabinet || $('spin').disabled) return;
  if (save.pendingRound) { animateRound(save.pendingRound, true); return; }
  if (save.bonuses[activeCabinet].pendingPrize) { showBonus(); return; }
  if (!useTicket && save.settings.creditRisk === 'virtual' && save.credits < bet) {
    openModal('Ready for another spin?', '<p class="modal-lede">Add 100 free virtual credits or switch to Free Play.</p>', [
      { label:'Add 100 free credits', run:() => continueWithoutStake({ ...save, credits:save.credits + 100 }) },
      { label:'Switch to Free Play', run:() => continueWithoutStake({ ...save, settings:{ ...save.settings, creditRisk:'free' } }) },
    ]);
    return;
  }
  const state = save.cabinets[activeCabinet];
  let round;
  if (!writeSave(() => {
    round = makeRound(save, activeCabinet, bet, state.nextSequence, useTicket);
    commitRound(save, round, bet);
  })) return;
  updateWallet();
  animateRound(round);
}

function continueWithoutStake(next) {
  if (!activeCabinet || save.pendingRound || !writeSave(() => persistSave(next, save))) return;
  Object.assign(save, next); closeModal(); updateWallet(); syncBet();
}

function showBonus() {
  const prize = activeCabinet && save.bonuses[activeCabinet].pendingPrize;
  if (!prize) return;
  $('spin').disabled = true;
  $('resolve-bonus').classList.remove('hidden');
  showWin(`${prize.title ?? 'Bonus'} · Tier ${prize.tier} unlocked!`, 'feature');
}

function openBonus() {
  if (!activeCabinet || save.pendingRound) return;
  const prize = save.bonuses[activeCabinet].pendingPrize;
  if (!prize) return;
  if (!prize.options) { revealPrize(); return; }
  openModal(prize.title, '<p class="modal-lede">Choose your reveal, or collect the guaranteed credits.</p>', [
    ...prize.options.map((option, index) => ({ label: option.label, run: () => revealPrize(index) })),
    { label: `Collect ${prize.amount} credits`, className: 'quiet-button', run: () => revealPrize() },
  ], `BONUS TIER ${prize.tier}`);
}

function revealPrize(choice = null) {
  if (!activeCabinet || save.pendingRound) return;
  let reward;
  if (!writeSave(() => { reward = revealBonus(save, activeCabinet, choice); })) return;
  if (!reward) return;
  closeModal();
  showWin(`Tier ${reward.tier} · ${reward.amount} credits${reward.effect ? ` + ${BONUS_EFFECTS[reward.effect]}` : ''}`, 'positive');
  $('spin').disabled = Boolean(save.bonuses[activeCabinet].pendingPrize); renderBonus(); updateWallet();
}

function returnToWorld() {
  if (!activeCabinet) return;
  if (!writeSave(() => {
    settleRound(save);
    settleBonusForReturn(save, activeCabinet);
    const next = { ...save, location: safeWorldLocation(save.returnContext ?? world), returnContext: null };
    persistSave(next, save);
    Object.assign(save, next);
  })) return;
  clearTimeout(roundTimer);
  Object.assign(world, save.location);
  refreshWorldHeading(); updateWallet(); showWorld();
}

function resumeCabinet(id) {
  const context = save.returnContext;
  if (context?.cabinetId === id) Object.assign(world, safeWorldLocation(context));
  openCabinet(id, null, true);
  return true;
}

function openModal(title, content, actions = [], kicker = 'BOARDWALK BETS') {
  keys.clear();
  $('modal-title').textContent = title; $('modal-kicker').textContent = kicker; $('modal-content').innerHTML = content;
  $('modal-actions').replaceChildren(...actions.map(action => { const button = document.createElement('button'); button.className = action.className ?? 'modal-button'; button.textContent = action.label; button.addEventListener('click', action.run); return button; }));
  $('modal-layer').classList.remove('hidden'); $('modal-close').focus();
}

function closeModal() { if (pendingClose) { pendingClose(); pendingClose = null; } $('modal-layer').classList.add('hidden'); }

function openJournal() {
  const discoveries = save.discovered.includes('seafarer-casino') ? `The Seafarer Casino is open. ${Object.keys(CABINETS).length} cabinets await.` : 'Walk north to the gangway, through the corridor, and into the casino.';
  const totalTiers = Object.keys(CORE_FEATURES).reduce((total, id) => total + save.bonuses[id].tier, 0);
  const chapter = nextStory(save);
  const objective = !chapter ? 'The ship is back on course. Every cabinet is still open.' : chapter.ready ? chapter.active : `Complete ${Math.max(1, (chapter.index + 1) * 5 - save.storyPoints)} more spins. Free Play and misses count.`;
  const actions = [{label:'Play Boardwalk Words',run:() => openWordActivity()}];
  if (!activeCabinet && !save.pendingRound) actions.push({label:'Destinations and favorites',run:openDestinations});
  if (chapter?.ready) actions.unshift({ label:'Continue story', run:() => openStory(chapter) });
  openModal('Your journal', `<p class="modal-lede">${discoveries}</p><div class="journal-entry"><span>✦</span><div><strong>${chapter?.title ?? 'The route is restored'}</strong><p>${objective}</p></div></div><div class="journal-stat"><span>Story chapters</span><strong>${save.storyPath.length} / ${STORY.length}</strong></div><div class="journal-stat"><span>Bonus tiers revealed</span><strong>${totalTiers} / 30</strong></div><div class="journal-stat"><span>Playable themes</span><strong>${THEMES.length}</strong></div>`, actions, 'JOURNAL & ACTIVITIES');
}

function openDestinations() {
  const destinations = Object.entries(VENUES).filter(([id]) => id === 'boardwalk' || save.discovered.includes(id === 'casino' ? 'seafarer-casino' : id));
  const actions = destinations.map(([scene, venue]) => ({ label:venue.name, run:() => travel({ scene, x:venue.x, y:venue.y, facing:'up' }) }));
  actions.push(...(save.favorites ?? []).map(id => ({ label:`★ ${CABINETS[id].title}`, run:() => {
    const placement = Object.values(BOARDS).flatMap(board => board.machines).find(item => item.id === id);
    if (placement) { closeModal(); openCabinet(id, placement); }
  }})));
  openModal('Destinations and favorites', '<p class="modal-lede">Travel to a place you have visited or play a favorite from here.</p>', actions);
}

function refreshFavorite() {
  const enabled = Boolean(save.favorites?.includes(activeCabinet));
  $('favorite-toggle').textContent = enabled ? '★' : '☆';
  $('favorite-toggle').setAttribute('aria-pressed', String(enabled));
}

function openStory(chapter) {
  function choose(path) {
    let completed = false;
    if (!writeSave(() => { completed = completeStory(save, chapter.id, path); }) || !completed) return;
    const scene = STORY_SCENES[chapter.index][path === 'active' ? 0 : 1];
    openModal(chapter.title, `<p class="modal-lede">${scene}</p>`, [{ label:'Back to journal', run:openJournal }], 'ROUTE JOURNAL');
  }
  openModal(chapter.title, '<p class="modal-lede">Choose how to follow the clue.</p>', [
    { label:chapter.active, run:() => choose('active') },
    { label:chapter.passive, run:() => choose('passive') },
  ], `CHAPTER ${chapter.index + 1}`);
}

const wordChallenges = [
  { id:'ship', letters:'S · H · I · P · S', hint:'A vessel that carries passengers.', answer:['SHIP','SHIPS','HIPS','HIS','SIP'] },
  { id:'tide', letters:'T · I · D · E', hint:'The sea rises and falls with it.', answer:['TIDE','TIE','DIE','DIET','EDIT','TIED'] },
  { id:'shore', letters:'S · H · O · R · E', hint:'The place where land meets water.', answer:['SHORE','HORSE','SHOE','ROSE','HERO','SORE','HOSE'] },
  { id:'anchor', letters:'A · N · C · H · O · R', hint:'It holds a boat in place.', answer:['ANCHOR','ROACH','CHAR','CORN','HORN','OAR','ARC'] },
];

function openWordActivity(index = 0) {
  const puzzle = wordChallenges[index];
  openModal('Boardwalk Words', `<p class="modal-lede">Make a word from ${puzzle.letters}. ${puzzle.hint} The first solve earns a Spin Ticket.</p><label class="word-entry">Your word <input id="word-answer" maxlength="6" autocomplete="off" autocapitalize="characters"></label><p id="word-feedback" aria-live="polite"></p>`,[
    {label:'Check word',run:() => checkWordAnswer(puzzle)},
    {label:'Next puzzle',className:'quiet-button',run:() => openWordActivity((index + 1) % wordChallenges.length)},
    {label:'Lucky Letter',className:'quiet-button',run:openLuckyLetter},
  ], 'OPTIONAL WORD GAME');
  $('word-answer').focus();
}

function checkWordAnswer(puzzle) {
  const answer = $('word-answer').value.trim().toUpperCase();
  if (!puzzle.answer.includes(answer)) { $('word-feedback').textContent='Try another word using those letters.'; return; }
  const legacy = puzzle.id === 'ship' && puzzle.answer.some(word => save.activities.wordGamesCompleted.includes(`boardwalk-words-${word}`));
  $('word-feedback').textContent = legacy ? 'Correct. You already earned this puzzle’s ticket.' : awardWordPuzzle(puzzle.id);
}

function awardWordPuzzle(id) {
  const completed = save.activities.wordGamesCompleted;
  if (completed.includes(id)) return 'Correct. You already earned this puzzle’s ticket.';
  const next = { ...save, tickets:save.tickets + 1, activities:{ ...save.activities, wordGamesCompleted:[...completed, id] } };
  if (!writeSave(() => persistSave(next, save))) return 'The ticket could not be saved. Try again.';
  Object.assign(save, next); updateWallet();
  if (activeCabinet) renderBonus();
  return 'Correct. You earned one Spin Ticket.';
}

function openLuckyLetter() {
  openModal('Lucky Letter', '<p class="modal-lede">A lighthouse sends one. Complete B _ A C O N.</p><p id="word-feedback" aria-live="polite"></p>', [
    ...['A','E','I','O'].map(letter => ({ label:letter, run:() => {
      $('word-feedback').textContent = letter === 'E' ? awardWordPuzzle('lucky-letter-beacon') : 'Try another letter.';
    } })),
    {label:'Boardwalk Words',className:'quiet-button',run:() => openWordActivity()},
  ], 'OPTIONAL WORD GAME');
}

function showPendingBonusRecovery() {
  const pendingCabinet = Object.entries(save.bonuses).find(([, bonus]) => bonus.pendingPrize)?.[0];
  if (!pendingCabinet) return false;
  openModal('A bonus is waiting', `<p class="modal-lede">${CABINETS[pendingCabinet].title} has an earned bonus ready to reveal.</p>`, [
    { label:'Return to the machine', run: () => { closeModal(); resumeCabinet(pendingCabinet); } },
    { label:'Later', className:'quiet-button', run: closeModal },
  ], 'SAVED GAME');
  return true;
}

function showPendingRoundRecovery() {
  const round = save.pendingRound;
  if (!round) return false;
  const cabinet = CABINETS[round.cabinetId];
  openModal('Your spin is ready', `<p class="modal-lede">${cabinet.title} saved your committed result and any earned rewards. Continue to settle it once.</p>`, [
    { label:'Continue saved spin', run: () => { closeModal(); resumeCabinet(round.cabinetId); } },
  ], 'SAVED GAME');
  return true;
}

function openSettings() {
  openModal('Your game', `<div class="settings-list">
    <label>Preset<select id="preset-select"><option value="">Custom settings</option><option value="easy">Easy Win</option><option value="super">Super Bonus</option><option value="real">Casino Real Feel</option><option value="free">Free Play</option></select></label>
    <label>Match profile<select id="profile-select"><option value="easy">Frequent matches</option><option value="super">Bonus profile</option><option value="real">Casino variation</option></select></label>
    <label>Bonus trail<select id="intensity-select"><option value="standard">Standard</option><option value="quick">Quick path</option></select></label>
    <label>Credit risk<select id="risk-select"><option value="free">Free Play</option><option value="virtual">Optional virtual bet</option></select></label>
    <label class="toggle-row">Reduce motion<input id="motion-toggle" type="checkbox"></label>
    <label class="toggle-row">Sound effects<input id="sound-pref" type="checkbox"></label>
    <label class="toggle-row">Portrait cabinet layout<input id="orientation-toggle" type="checkbox"></label>
    </div>`, [{ label:'Done', run: () => {
    const settings = {
      matchProfile:$('profile-select').value, bonusIntensity:$('intensity-select').value, creditRisk:$('risk-select').value,
      reducedMotion:$('motion-toggle').checked, sound:$('sound-pref').checked, portrait:$('orientation-toggle').checked,
    };
    const next = { ...save, settings };
    if (!writeSave(() => persistSave(next, save))) return;
    Object.assign(save, next); updateWallet(); syncBet();
    $('cabinet-art').classList.toggle('portrait-mode', settings.portrait);
    $('sound-toggle').classList.toggle('selected', settings.sound);
    closeModal();
  } }], 'ACCESSIBILITY & PLAY');
  $('profile-select').value = save.settings.matchProfile === 'free' ? 'easy' : save.settings.matchProfile;
  $('intensity-select').value = save.settings.bonusIntensity;
  $('risk-select').value = save.settings.creditRisk;
  $('motion-toggle').checked = save.settings.reducedMotion;
  $('sound-pref').checked = save.settings.sound;
  $('orientation-toggle').checked = save.settings.portrait;
  $('preset-select').addEventListener('change', event => {
    const preset = event.target.value;
    if (!preset) return;
    $('profile-select').value = preset === 'free' ? 'easy' : preset;
    $('intensity-select').value = preset === 'super' ? 'quick' : 'standard';
    $('risk-select').value = preset === 'free' ? 'free' : 'virtual';
  });
}

function exportCurrentSave() {
  const url = URL.createObjectURL(exportSave(save)); const link = document.createElement('a'); link.href = url; link.download = `boardwalk-bets-save-v${save.version}.json`; link.click(); URL.revokeObjectURL(url);
  $('save-status').textContent = 'Save file downloaded'; window.setTimeout(updateWallet, 2200);
}

$('save-export').addEventListener('click', exportCurrentSave);
$('save-import').addEventListener('change', async event => {
  const file = event.target.files[0]; if (!file) return;
  try {
    const replacement = importSave(await file.text());
    replaceSave(replacement);
    clearTimeout(roundTimer);
    save = replacement;
    Object.assign(world, safeWorldLocation(save.location));
    showWorld(); closeModal(); refreshWorldHeading(); updateWallet();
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
$('cabinet-info').addEventListener('click', () => {
  const cabinet = CABINETS[activeCabinet];
  const stats = simulate(activeCabinet, 100_000, 10, save.settings.matchProfile, save.settings.creditRisk, save.cabinets[activeCabinet].grid);
  openModal(cabinet.title, `<p class="modal-lede">${cabinet.subtitle}</p><div class="journal-stat"><span>Base hit rate</span><strong>${(stats.hitRate * 100).toFixed(1)}%</strong></div><div class="journal-stat"><span>Win rate above bet</span><strong>${(stats.netWinRate * 100).toFixed(1)}%</strong></div><div class="journal-stat"><span>Base return estimate</span><strong>${stats.returnRate === null ? 'Free Play' : (stats.returnRate * 100).toFixed(1) + '%' }</strong></div><div class="journal-stat"><span>Rules</span><strong>${cabinet.diagonals ? 'Horizontal and diagonal triples' : 'Horizontal triples'}</strong></div><p class="modal-lede">Estimated from ${stats.spins.toLocaleString()} simulated independent rounds on the selected grid. Each matching three-cell line scores once, including lines that share cells. Bonus prizes and story progress are outside this base return.</p>`, [], 'HOW THIS CABINET PLAYS');
});
$('modal-close').addEventListener('click', closeModal);
$('modal-layer').addEventListener('click', event => { if (event.target === $('modal-layer')) closeModal(); });
$('leave-cabinet').addEventListener('click', returnToWorld);
$('favorite-toggle').addEventListener('click', () => {
  if (!activeCabinet) return;
  const favorites = save.favorites ?? [];
  const next = { ...save, favorites: favorites.includes(activeCabinet) ? favorites.filter(id => id !== activeCabinet) : [...favorites, activeCabinet] };
  if (writeSave(() => persistSave(next, save))) { Object.assign(save, next); refreshFavorite(); }
});
$('spin').addEventListener('click', () => spin());
$('ticket-spin').addEventListener('click', () => spin(true));
$('grid-select').addEventListener('change', event => {
  if (!activeCabinet || save.pendingRound || save.bonuses[activeCabinet].pendingPrize) return;
  const state = save.cabinets[activeCabinet];
  const next = { ...save, cabinets: { ...save.cabinets, [activeCabinet]: { ...state, grid: event.target.value } } };
  if (writeSave(() => persistSave(next, save))) {
    Object.assign(save, next);
    renderIdleReels();
    $('win-message').className = 'win-message';
  } else event.target.value = state.grid ?? 'classic';
});
$('resolve-bonus').addEventListener('click', openBonus);
$('bet-down').addEventListener('click', () => { bet = Math.max(1, bet - 5); syncBet(); });
$('bet-up').addEventListener('click', () => { bet = Math.min(50, bet + 5); syncBet(); });
$('sound-toggle').addEventListener('click', () => { save.settings.sound = !save.settings.sound; persistSave(save); $('sound-toggle').classList.toggle('selected', save.settings.sound); });
window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !$('modal-layer').classList.contains('hidden')) { closeModal(); return; }
  if (!$('modal-layer').classList.contains('hidden') || event.target.closest?.('input, select, textarea')) return;
  if ((event.key === 'Enter' || event.key === ' ') && event.target.closest?.('button, a')) return;
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(event.key)) event.preventDefault();
  keys.add(event.key.toLowerCase());
  if (event.repeat) return;
  if ((event.key === 'Enter' || event.key === ' ') && activeCabinet) { if (save.bonuses[activeCabinet].pendingPrize && !save.pendingRound) openBonus(); else spin(); }
  if (event.key === 'Enter' && !activeCabinet) interact();
});
window.addEventListener('keyup', event => keys.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());
function tick(timestamp) {
  if (timestamp - previousFrame > 125) {
    const dx = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
    const dy = (keys.has('arrowdown') || keys.has('s') ? 1 : 0) - (keys.has('arrowup') || keys.has('w') ? 1 : 0);
    if (dx || dy) { const diagonal = dx && dy ? Math.SQRT1_2 : 1; move(dx * diagonal, dy * diagonal); previousFrame = timestamp; }
  }
  requestAnimationFrame(tick);
}
document.querySelectorAll('[data-move]').forEach(button => {
  const down = event => { event.preventDefault(); const direction = { up:[0,-1],down:[0,1],left:[-1,0],right:[1,0] }[button.dataset.move]; move(...direction); moveCooldown = window.setInterval(() => move(...direction), 200); };
  const up = () => { clearInterval(moveCooldown); moveCooldown = 0; };
  button.addEventListener('pointerdown', down); button.addEventListener('pointerup', up); button.addEventListener('pointerleave', up); button.addEventListener('pointercancel', up);
});
canvas.addEventListener('pointerdown', event => {
  const bounds = canvas.getBoundingClientRect(); const dx = event.clientX - (bounds.left + bounds.width / 2); const dy = event.clientY - (bounds.top + bounds.height / 2);
  if (Math.hypot(dx,dy) < 32) interact(); else move(Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 0, Math.abs(dy) >= Math.abs(dx) ? Math.sign(dy) : 0);
});
window.addEventListener('resize', resizeCanvas);
window.addEventListener('online', updateWallet); window.addEventListener('offline', updateWallet);
resizeCanvas(); updateWallet(); $('scene-title').textContent = BOARDS[world.scene].title; $('venue-label').textContent = BOARDS[world.scene].label;
requestAnimationFrame(resizeCanvas);
if (save.settings.portrait) $('cabinet-art').classList.add('portrait-mode');
renderWorld(); requestAnimationFrame(tick);
loadArtwork();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => { $('save-status').textContent = 'Offline caching will retry next time you connect'; });
if (save.pendingRound) showPendingRoundRecovery(); else showPendingBonusRecovery();
