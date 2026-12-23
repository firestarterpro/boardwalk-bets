import { PLAYABLE_HEROES } from '../world/heroes.js';
import { BONUS_EFFECTS, CABINET_RULES, CORE_CABINETS, EXPANSION_CABINETS, STORY } from './content.js';

export const SAVE_KEY = 'boardwalk-bets-save';
export const SAVE_VERSION = 2;
export const DEFAULT_PROGRESSIVES = Object.freeze({ minor: 500, major: 2500, grand: 10000 });
const CABINET_IDS = [...Object.keys(CORE_CABINETS), ...Object.keys(EXPANSION_CABINETS)];
const emptyBonus = () => ({ charge: 0, tier: 0, laps: 0, streak: 0, pendingPrize: null });
const snapshots = new WeakMap();
const legacyPrizes = [50, 100, 150, 250, 500];
const grids = Object.fromEntries(CABINET_RULES.grids.map(grid => [grid.id, grid]));
const VALID_MODIFIERS = ['wild', 'stretched_wild', 'section_wild', 'diagonal', 'zigzag', 'double'];

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const isCount = value => Number.isSafeInteger(value) && value >= 0;
const isLocation = value => isRecord(value) && Number.isFinite(value.x) && Number.isFinite(value.y)
  && ['boardwalk', 'casino', 'corridor', 'lounge', 'deck', 'vip', 'pier', 'shop', 'emporium', 'boutique'].includes(value.scene)
  && ['up', 'down', 'left', 'right'].includes(value.facing);

export function emptySave() {
  return {
    version: SAVE_VERSION,
    credits: 500,
    tickets: 0,
    storyPoints: 0,
    storyPath: [],
    storyContact: null,
    location: { scene: 'boardwalk', x: 9, y: 9, facing: 'up' },
    returnContext: null,
    discovered: [],
    favorites: [],
    cabinets: {},
    pendingRound: null,
    settledAwards: [],
    bonuses: Object.fromEntries(CABINET_IDS.map(id => [id, emptyBonus()])),
    activities: { wordGamesCompleted: [] },
    brawls: { wins: 0, fights: 0, defeated: [] },
    inventory: { owned: [] },
    vipUnlocked: false,
    hotHands: false,
    progressives: { ...DEFAULT_PROGRESSIVES },
    settings: {
      reducedMotion: false,
      sound: true,
      volume: 0.7,
      musicVibe: 'auto',
      matchProfile: 'easy',
      bonusIntensity: 'standard',
      creditRisk: 'free',
      portrait: false,
      avatarIndex: 0,
      skipCutscenesGlobal: false,
      skipCutscenesByMachine: {},
    },
  };
}

export function validateSave(candidate) {
  if (!isRecord(candidate) || ![1, SAVE_VERSION].includes(candidate.version)) {
    throw new Error(`Unsupported save version. Expected version 1 or ${SAVE_VERSION}.`);
  }
  if (!Number.isSafeInteger(candidate.credits) || candidate.credits < 0 || !Number.isSafeInteger(candidate.tickets) || candidate.tickets < 0) {
    throw new Error('Credits or tickets are invalid.');
  }
  if (!isLocation(candidate.location)) throw new Error('Saved location is invalid.');
  if (!Array.isArray(candidate.settledAwards) || !candidate.settledAwards.every(id => typeof id === 'string') || !isRecord(candidate.cabinets) || !isRecord(candidate.settings) || !isRecord(candidate.bonuses)) {
    throw new Error('Save structure is incomplete.');
  }
  if (!Number.isSafeInteger(candidate.storyPoints) || candidate.storyPoints < 0 || !Array.isArray(candidate.discovered)) {
    throw new Error('Story or discovery data is invalid.');
  }
  const migrated = structuredClone(candidate);
  migrated.version = SAVE_VERSION;
  migrated.storyPath ??= [];
  migrated.storyContact ??= null;
  if (!Array.isArray(migrated.storyPath) || migrated.storyPath.length > STORY.length || !migrated.storyPath.every(path => ['active', 'passive'].includes(path))) {
    throw new Error('Story choices are invalid.');
  }
  migrated.settings = { ...emptySave().settings, ...migrated.settings };
  if (!Number.isFinite(migrated.settings.volume) || migrated.settings.volume < 0 || migrated.settings.volume > 1) {
    migrated.settings.volume = 0.7;
  }
  if (!Number.isInteger(migrated.settings.avatarIndex) || migrated.settings.avatarIndex < 0 || migrated.settings.avatarIndex >= PLAYABLE_HEROES.length) {
    migrated.settings.avatarIndex = 0;
  }
  migrated.settings.skipCutscenesGlobal = Boolean(migrated.settings.skipCutscenesGlobal);
  if (!['auto', 'soul', 'jazz', 'blues', 'arcade', 'chill'].includes(migrated.settings.musicVibe)) {
    migrated.settings.musicVibe = 'auto';
  }
  if (!isRecord(migrated.settings.skipCutscenesByMachine)) {
    migrated.settings.skipCutscenesByMachine = {};
  } else {
    const cleanSkip = {};
    for (const [key, val] of Object.entries(migrated.settings.skipCutscenesByMachine)) {
      if (CABINET_IDS.includes(key) && Boolean(val)) cleanSkip[key] = true;
    }
    migrated.settings.skipCutscenesByMachine = cleanSkip;
  }
  migrated.inventory ??= { owned: [] };
  if (!isRecord(migrated.inventory) || !Array.isArray(migrated.inventory.owned) || !migrated.inventory.owned.every(id => typeof id === 'string')) {
    migrated.inventory = { owned: [] };
  }
  migrated.favorites ??= [];
  if (!Array.isArray(migrated.favorites) || !migrated.favorites.every(id => CABINET_IDS.includes(id))) {
    throw new Error('Saved favorites are invalid.');
  }
  migrated.activities ??= { wordGamesCompleted: [] };
  if (!Array.isArray(migrated.activities.wordGamesCompleted)) {
    throw new Error('Word activity progress is invalid.');
  }
  migrated.brawls ??= { wins: 0, fights: 0, defeated: [] };
  if (!isRecord(migrated.brawls) || !isCount(migrated.brawls.wins) || !isCount(migrated.brawls.fights) || !Array.isArray(migrated.brawls.defeated)) {
    migrated.brawls = { wins: 0, fights: 0, defeated: [] };
  }
  migrated.vipUnlocked = Boolean(migrated.vipUnlocked);
  migrated.hotHands = Boolean(migrated.hotHands);
  migrated.progressives = {
    minor: isCount(migrated.progressives?.minor) ? migrated.progressives.minor : DEFAULT_PROGRESSIVES.minor,
    major: isCount(migrated.progressives?.major) ? migrated.progressives.major : DEFAULT_PROGRESSIVES.major,
    grand: isCount(migrated.progressives?.grand) ? migrated.progressives.grand : DEFAULT_PROGRESSIVES.grand,
  };
  // A damaged or hand-edited file must not stop the game from opening
  for (const group of [migrated.bonuses, migrated.cabinets]) {
    for (const id of Object.keys(group)) if (!CABINET_IDS.includes(id)) delete group[id];
  }
  if (!['easy', 'super', 'real'].includes(migrated.settings.matchProfile)) migrated.settings.matchProfile = 'easy';
  if (!['standard', 'quick'].includes(migrated.settings.bonusIntensity)) migrated.settings.bonusIntensity = 'standard';
  if (!['free', 'virtual'].includes(migrated.settings.creditRisk)) migrated.settings.creditRisk = 'free';
  migrated.credits = Math.min(migrated.credits, 999_999_999);
  migrated.tickets = Math.min(migrated.tickets, 999_999_999);
  for (const id of CABINET_IDS) {
    migrated.bonuses[id] ??= emptyBonus();
    const bonus = migrated.bonuses[id];
    if (!isRecord(bonus) || !isCount(bonus.charge) || bonus.charge > 4 || !isCount(bonus.tier) || bonus.tier > 5 || !isCount(bonus.streak)) {
      throw new Error(`Bonus progress for ${id} is invalid.`);
    }
    // Bonuses finished after Tier 5. Older saves do not have it.
    if (!isCount(bonus.laps)) bonus.laps = 0;
    const prize = bonus.pendingPrize;
    if (prize != null) {
      // After Tier 5 the ladder starts again, so any tier can be waiting.
      const tierFits = bonus.tier === 5 ? isCount(prize.tier) && prize.tier >= 1 && prize.tier <= 5 : prize.tier === bonus.tier + 1;
      if (!isRecord(prize) || typeof prize.id !== 'string' || !prize.id.startsWith(`feature-round-${id}-`) || !tierFits || prize.phase !== 'committed') {
        throw new Error(`Pending bonus for ${id} is invalid.`);
      }
      prize.amount ??= legacyPrizes[prize.tier - 1];
      if (!isCount(prize.amount)) throw new Error(`Pending bonus award for ${id} is invalid.`);
      if (prize.options !== undefined && (!Array.isArray(prize.options) || prize.options.length < 1 || typeof prize.title !== 'string' || !prize.options.every(option => isRecord(option) && typeof option.label === 'string' && isCount(option.amount) && (option.effect === undefined || option.effect === null || Object.hasOwn(BONUS_EFFECTS, option.effect))))) {
        throw new Error(`Pending bonus choices for ${id} are invalid.`);
      }
    }
    const cabinet = migrated.cabinets[id];
    if (cabinet != null && (!isRecord(cabinet) || !isCount(cabinet.nextSequence) || cabinet.nextSequence < 1 || !isCount(cabinet.bet) || cabinet.bet < 1 || cabinet.bet > 50 || !Object.hasOwn(grids, cabinet.grid ?? 'classic'))) {
      throw new Error(`Cabinet progress for ${id} is invalid.`);
    }
    if (cabinet?.modifier !== undefined && cabinet.modifier !== null && !VALID_MODIFIERS.includes(cabinet.modifier)) {
      throw new Error(`Cabinet feature for ${id} is invalid.`);
    }
    if (cabinet?.placedWildCol !== undefined && cabinet.placedWildCol !== null && (!isCount(cabinet.placedWildCol) || cabinet.placedWildCol > 4)) {
      throw new Error(`Placed wild column for ${id} is invalid.`);
    }
    if (cabinet?.pendingEgg !== undefined && cabinet.pendingEgg !== null) {
      if (!isRecord(cabinet.pendingEgg) || typeof cabinet.pendingEgg.id !== 'string' || !isCount(cabinet.pendingEgg.amount)) {
        throw new Error(`Pending Golden Egg for ${id} is invalid.`);
      }
    }
  }
  const round = migrated.pendingRound;
  if (round != null) validateRound(round);
  if (candidate.returnContext != null && (!isLocation(candidate.returnContext) || !CABINET_IDS.includes(candidate.returnContext.cabinetId))) {
    throw new Error('Return context is invalid.');
  }
  return migrated;
}

function validateRound(round) {
  if (!isRecord(round) || !CABINET_IDS.includes(round.cabinetId) || !isCount(round.sequence) || round.sequence < 1 || round.id !== `round-${round.cabinetId}-${round.sequence}` || round.phase !== 'committed' || !isCount(round.bet) || round.bet > 50 || !isCount(round.baseAward)) {
    throw new Error('Pending round is invalid.');
  }
  if (round.grid === undefined && Array.isArray(round.winningRows) && round.winningRows.every(row => isCount(row) && row < 3)) {
    round.grid = 'classic';
    round.winningLines = round.winningRows.map(row => [[0, row], [1, row], [2, row]]);
  }
  if (!Object.hasOwn(grids, round.grid)) throw new Error('Pending round grid is invalid.');
  const { columns, rows } = grids[round.grid];
  const validCell = cell => Array.isArray(cell) && cell.length === 2 && isCount(cell[0]) && cell[0] < columns && isCount(cell[1]) && cell[1] < rows;
  function validateBoard(board) {
    if (!isRecord(board) || !Array.isArray(board.reels) || board.reels.length !== columns || !board.reels.every(column => Array.isArray(column) && column.length === rows && column.every(symbol => typeof symbol === 'string' && symbol.length <= 16))) {
      throw new Error('Pending reels are invalid.');
    }
    if (!Array.isArray(board.winningLines) || !board.winningLines.every(line => Array.isArray(line) && line.length === 3 && line.every(validCell))) {
      throw new Error('Pending winning lines are invalid.');
    }
  }
  validateBoard(round);
  if (round.cascade !== undefined && round.cascade !== null) {
    validateBoard(round.cascade);
    if (!isCount(round.cascade.amount)) throw new Error('Pending cascade award is invalid.');
  }
}

export function loadSaveWithStatus() {
  let serialized = null;
  try {
    serialized = localStorage.getItem(SAVE_KEY);
    if (serialized === null) {
      const save = emptySave();
      snapshots.set(save, null);
      return { save, corrupted: false, errorMessage: null, rawBackup: null };
    }
    const save = validateSave(JSON.parse(serialized));
    snapshots.set(save, serialized);
    return { save, corrupted: false, errorMessage: null, rawBackup: null };
  } catch (error) {
    const save = emptySave();
    snapshots.set(save, serialized);
    if (serialized !== null) {
      // Keep the unreadable save before anything can write over it.
      try {
        localStorage.setItem(`${SAVE_KEY}-corrupt-backup`, serialized);
      } catch {}
    }
    return {
      save,
      corrupted: serialized !== null,
      errorMessage: error?.message ?? 'Saved data could not be validated.',
      rawBackup: serialized,
    };
  }
}

export function loadSave() {
  return loadSaveWithStatus().save;
}

// True when another tab or the installed app has saved since this page last read or wrote this save.
export function isStale(save) {
  try {
    return snapshots.has(save) && snapshots.get(save) !== localStorage.getItem(SAVE_KEY);
  } catch {
    return false;
  }
}

export function persistSave(save, previous = save) {
  if (snapshots.has(previous) && snapshots.get(previous) !== localStorage.getItem(SAVE_KEY)) {
    throw new Error('The saved game changed or could not be read. Reload or import a save file.');
  }
  const serialized = JSON.stringify(validateSave(save));
  localStorage.setItem(SAVE_KEY, serialized);
  snapshots.set(previous, serialized);
  snapshots.set(save, serialized);
}

export function replaceSave(save) {
  const current = localStorage.getItem(SAVE_KEY);
  if (current !== null) localStorage.setItem(`${SAVE_KEY}-before-import`, current);
  persistSave(save);
}

export function exportSave(save) {
  return new Blob([JSON.stringify({ application: 'boardwalk-bets', ...validateSave(save) }, null, 2)], { type: 'application/json' });
}

export function importSave(text) {
  const data = JSON.parse(text);
  if (data?.application !== 'boardwalk-bets') throw new Error('This file is not a Boardwalk Dynamite save.');
  delete data.application;
  return validateSave(data);
}
