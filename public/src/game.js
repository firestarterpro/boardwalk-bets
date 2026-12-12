import { persistSave } from './storage.js';
import { CABINET_RULES, PRIZE_LADDER } from './content.js';

export const CABINETS = {
  harbor: { id: 'harbor', title: 'Harbor Lights', kicker: 'BOARDWALK CLASSIC', subtitle: 'The lights of home shine brightest.', symbols: ['⚓','🗼','🐚','⭐'], background: 'harbor-art', base: 1.45 },
  starboard: { id: 'starboard', title: 'Starboard Showdown', kicker: 'CHAMPIONS CLUB', subtitle: 'Every drive brings a new surprise.', symbols: ['🏈','🏆','🪖','⭐'], background: 'stadium-art', diagonals: true },
  mission: { id:'mission', title:'Mission Control', kicker:'NASA · SPACE', subtitle:'Every signal has a story.', symbols:['🚀','🌙','🛰️','⭐'], background:'space-art' },
  signal: { id:'signal', title:'Signal & Spark', kicker:'AI · TECHNOLOGY', subtitle:'Find the pattern in the noise.', symbols:['✨','💡','📡','⭐'], background:'tech-art' },
  sunday: { id:'sunday', title:'Sunday at Sea', kicker:'DALLAS COWBOYS', subtitle:'The whole deck is rooting for you.', symbols:['🏈','⭐','🏟️','🏆'], background:'cowboys-art' },
  starlight: { id:'starlight', title:'Starlight & Song', kicker:'COUNTRY · MUSIC', subtitle:'A familiar tune leads the way.', symbols:['🎸','🎤','🌟','🎵'], background:'country-art' },
};
export const BOARDS = {
  boardwalk: { title: 'The Casino Ship Gangway', label: 'THE ATLANTIC BOARDWALK', width: 18, height: 11, exits: [{ x: 9, y: 3, to: 'corridor', tx: 9, ty: 9, prompt: 'Board the casino ship' }], machines: [] },
  corridor: { title: 'Ship’s Corridors', label: 'CASINO SHIP · PROMENADE', width: 18, height: 11, exits: [{ x: 9, y: 1, to: 'casino', tx: 9, ty: 9, prompt: 'Enter the casino floor' }, { x: 9, y: 10, to: 'boardwalk', tx: 9, ty: 4, prompt: 'Return down the gangway' }], machines: [] },
  casino: { title: 'Casino Floor', label: 'SEAFARER CASINO', width: 18, height: 11, exits: [{ x: 9, y: 10, to: 'corridor', tx: 9, ty: 2, prompt: 'Walk back to the ship corridor' }], machines: [{ id: 'harbor', placementId: 'seafarer-harbor', x: 2, y: 5 }, { id: 'mission', placementId: 'seafarer-mission', x: 4, y: 5 }, { id: 'signal', placementId: 'seafarer-signal', x: 6, y: 5 }, { id: 'sunday', placementId: 'seafarer-sunday', x: 12, y: 5 }, { id: 'starlight', placementId: 'seafarer-starlight', x: 14, y: 5 }, { id: 'starboard', placementId: 'seafarer-starboard', x: 16, y: 5 }] },
};
export const SYMBOLS = ['⚓','🗼','🐚','⭐','🏈','🏆','🪖'];
export const GRIDS = Object.fromEntries(CABINET_RULES.grids.map(grid => [grid.id, grid]));

function spinReels(cabinet, grid, seed) {
  return Array.from({ length: grid.columns }, (_, column) => Array.from({ length: grid.rows }, (_, row) => {
    const value = Math.sin(seed + (column * grid.rows + row + 1) * 127.1) * 43758.5453;
    return cabinet.symbols[Math.floor((value - Math.floor(value)) * cabinet.symbols.length)];
  }));
}

export function scoreLines(reels, diagonals = false) {
  const rows = reels[0].length;
  const winningLines = [];
  for (let column = 0; column <= reels.length - 3; column++) {
    for (let row = 0; row < rows; row++) {
      for (const slope of diagonals ? [0, -1, 1] : [0]) {
        if (row + 2 * slope < 0 || row + 2 * slope >= rows) continue;
        const symbol = reels[column][row];
        if (symbol === reels[column + 1][row + slope] && symbol === reels[column + 2][row + 2 * slope]) {
          winningLines.push([[column, row], [column + 1, row + slope], [column + 2, row + 2 * slope]]);
        }
      }
    }
  }
  return winningLines;
}

function lineAward(matches, unit, profile) {
  const multiplier = profile === 'easy' ? 1.15 : profile === 'super' ? 1.5 : 1;
  const units = matches < 3 ? matches * 2 : 8 + (matches - 3) * 2;
  return Math.floor(units * unit * multiplier);
}

export function hash32(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index++) hash = Math.imul(hash ^ text.charCodeAt(index), 16777619);
  return hash >>> 0;
}

export function makeRound(save, cabinetId, bet, sequence) {
  const cabinet = CABINETS[cabinetId];
  if (!cabinet) throw new Error('Unknown cabinet.');
  if (save.pendingRound) return save.pendingRound;
  const bonus = save.bonuses[cabinetId];
  if (!bonus) throw new Error('Cabinet save data is missing.');
  if (!Number.isInteger(bet) || bet < 1 || bet > 50) throw new Error('Choose a bet between 1 and 50 credits.');
  const stake = save.settings.creditRisk === 'virtual' ? bet : 0;
  if (save.credits < stake) throw new Error('You need a few more credits. Switch to Free Play to keep going.');
  const seed = hash32(`${cabinetId}:${sequence}:${save.storyPoints}:${save.credits}:${bonus.charge}`);
  const grid = GRIDS[save.cabinets[cabinetId]?.grid ?? 'classic'];
  const reels = spinReels(cabinet, grid, seed);
  const winningLines = scoreLines(reels, cabinet.diagonals);
  const payoutUnit = save.settings.creditRisk === 'virtual' ? bet : 10;
  const baseAward = lineAward(winningLines.length, payoutUnit, save.settings.matchProfile);
  const tierStep = save.settings.bonusIntensity === 'quick' ? 2 : 1;
  const chargeGain = (bonus.streak > 0 ? 2 : 1) * tierStep;
  const feature = !bonus.pendingPrize && bonus.tier < 5 && bonus.charge < 4 && bonus.charge + chargeGain >= 4;
  return { id: `round-${cabinetId}-${sequence}`, cabinetId, sequence, grid: grid.id, bet: stake, reels, winningLines, baseAward, feature, phase: 'committed' };
}

export function commitRound(save, round, selectedBet = save.cabinets[round.cabinetId]?.bet ?? 10) {
  if (save.pendingRound || save.bonuses[round.cabinetId]?.pendingPrize || save.settledAwards.includes(`award-${round.id}`) || round.id !== `round-${round.cabinetId}-${round.sequence}`) throw new Error('Round state changed. Restore the saved game before spinning again.');
  const next = structuredClone(save);
  next.cabinets[round.cabinetId] = { ...next.cabinets[round.cabinetId], nextSequence: round.sequence + 1, bet: selectedBet };
  applyRound(next, round);
  persistSave(next, save);
  return Object.assign(save, next);
}

function applyRound(save, round) {
  save.credits -= round.bet;
  save.storyPoints += 1;
  const bonus = save.bonuses[round.cabinetId];
  const previousStreak = bonus.streak;
  bonus.streak = round.baseAward ? previousStreak + 1 : 0;
  const tierStep = save.settings.bonusIntensity === 'quick' ? 2 : 1;
  bonus.charge = Math.min(4, bonus.charge + (previousStreak ? 2 : 1) * tierStep);
  if (round.feature && bonus.tier < 5) bonus.pendingPrize = { id: `feature-${round.id}`, tier: bonus.tier + 1, amount: PRIZE_LADDER[bonus.tier].prize, phase: 'committed' };
  save.pendingRound = round;
}

export function settleRound(save, roundId = save.pendingRound?.id) {
  const round = save.pendingRound;
  if (!round || round.id !== roundId) return save;
  const next = structuredClone(save);
  const awardId = `award-${round.id}`;
  if (!next.settledAwards.includes(awardId)) {
    next.credits += round.baseAward;
    next.settledAwards.push(awardId);
  }
  next.pendingRound = null;
  persistSave(next, save);
  return Object.assign(save, next);
}

export function revealBonus(save, cabinetId) {
  if (save.pendingRound?.cabinetId === cabinetId) return null;
  const next = structuredClone(save);
  const bonus = next.bonuses[cabinetId];
  const prize = bonus?.pendingPrize;
  if (!prize) return null;
  const awardId = `award-${prize.id}`;
  const amount = prize.amount;
  if (!next.settledAwards.includes(awardId)) {
    next.credits += amount;
    next.settledAwards.push(awardId);
  }
  bonus.tier = Math.max(bonus.tier, prize.tier);
  bonus.charge = 0;
  bonus.pendingPrize = null;
  next.discovered = [...new Set([...next.discovered, `tier-${prize.tier}`])];
  persistSave(next, save);
  Object.assign(save, next);
  return { tier: prize.tier, amount, cabinetId };
}

export function settleBonusForReturn(save, cabinetId) {
  const reward = revealBonus(save, cabinetId);
  return reward && { tier: reward.tier, amount: reward.amount };
}

export function simulate(cabinetId, spins = 100_000, bet = 10, profile = 'easy', creditRisk = 'virtual', gridId = 'classic') {
  const cabinet = CABINETS[cabinetId];
  let hits = 0;
  let payout = 0;
  let wins = 0;
  for (let spin = 0; spin < spins; spin++) {
    const seed = hash32(`${cabinetId}:${spin}:simulation`);
    const reels = spinReels(cabinet, GRIDS[gridId], seed);
    const matches = scoreLines(reels, cabinet.diagonals).length;
    if (matches) hits++;
    const award = lineAward(matches, creditRisk === 'free' ? 10 : bet, profile);
    if (award > (creditRisk === 'free' ? 0 : bet)) wins++;
    payout += award;
  }
  const totalStake = spins * (creditRisk === 'free' ? 0 : bet);
  return { spins, hitRate: hits / spins, netWinRate: wins / spins, returnRate: totalStake ? payout / totalStake : null, averagePayout: payout / spins, averageNet: payout / spins - (creditRisk === 'free' ? 0 : bet), profile, creditRisk };
}
