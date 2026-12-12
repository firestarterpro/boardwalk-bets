export const SAVE_KEY = 'boardwalk-bets-save';
export const SAVE_VERSION = 1;
const CABINET_IDS = ['harbor','starboard','mission','signal','sunday','starlight'];
const emptyBonus = () => ({ charge:0, tier:0, streak:0, pendingPrize:null });

export function emptySave() {
  return { version: SAVE_VERSION, credits: 500, tickets: 0, storyPoints: 0, location: { scene: 'boardwalk', x: 9, y: 9, facing: 'up' }, returnContext: null, discovered: [], cabinets: {}, pendingRound: null, settledAwards: [], bonuses: Object.fromEntries(CABINET_IDS.map(id=>[id,emptyBonus()])), activities:{wordGamesCompleted:[]}, settings: { reducedMotion: false, sound: false, matchProfile: 'easy', bonusIntensity: 'standard', creditRisk: 'free', portrait: false } };
}

export function validateSave(candidate) {
  if (!candidate || typeof candidate !== 'object' || candidate.version !== SAVE_VERSION) throw new Error(`Unsupported save version. Expected version ${SAVE_VERSION}.`);
  if (!Number.isSafeInteger(candidate.credits) || candidate.credits < 0 || !Number.isSafeInteger(candidate.tickets) || candidate.tickets < 0) throw new Error('Credits or tickets are invalid.');
  if (!candidate.location || !Number.isFinite(candidate.location.x) || !Number.isFinite(candidate.location.y) || !['boardwalk', 'casino','corridor'].includes(candidate.location.scene)) throw new Error('Saved location is invalid.');
  if (!Array.isArray(candidate.settledAwards) || !candidate.cabinets || typeof candidate.cabinets !== 'object' || !candidate.settings || !candidate.bonuses) throw new Error('Save structure is incomplete.');
  if (!Number.isSafeInteger(candidate.storyPoints) || candidate.storyPoints < 0 || !Array.isArray(candidate.discovered)) throw new Error('Story or discovery data is invalid.');
  const migrated = structuredClone(candidate);
  migrated.activities ??= {wordGamesCompleted:[]};
  if (!Array.isArray(migrated.activities.wordGamesCompleted)) throw new Error('Word activity progress is invalid.');
  for (const id of CABINET_IDS) {
    migrated.bonuses[id] ??= emptyBonus();
    const bonus = migrated.bonuses[id];
    if (!bonus || !Number.isSafeInteger(bonus.charge) || bonus.charge < 0 || bonus.charge > 4 || !Number.isSafeInteger(bonus.tier) || bonus.tier < 0 || bonus.tier > 5 || !Number.isSafeInteger(bonus.streak) || bonus.streak < 0) throw new Error(`Bonus progress for ${id} is invalid.`);
  }
  if (candidate.pendingRound && (!CABINET_IDS.includes(candidate.pendingRound.cabinetId) || !Array.isArray(candidate.pendingRound.reels) || !Array.isArray(candidate.pendingRound.winningRows) || !Number.isSafeInteger(candidate.pendingRound.baseAward) || candidate.pendingRound.baseAward < 0)) throw new Error('Pending round is invalid.');
  if (candidate.returnContext && (!CABINET_IDS.includes(candidate.returnContext.cabinetId) || !['boardwalk', 'casino','corridor'].includes(candidate.returnContext.scene))) throw new Error('Return context is invalid.');
  return migrated;
}

export function loadSave() {
  try {
    const serialized = localStorage.getItem(SAVE_KEY);
    return serialized ? validateSave(JSON.parse(serialized)) : emptySave();
  } catch {
    return emptySave();
  }
}

export function persistSave(save) {
  validateSave(save);
  localStorage.setItem(SAVE_KEY, JSON.stringify(save));
}

export function exportSave(save) {
  validateSave(save);
  return new Blob([JSON.stringify({ application: 'boardwalk-bets', ...save }, null, 2)], { type: 'application/json' });
}

export function importSave(text) {
  const data = JSON.parse(text);
  if (data.application !== 'boardwalk-bets') throw new Error('This file is not a Boardwalk Bets save.');
  delete data.application;
  return validateSave(data);
}
