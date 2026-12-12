import { persistSave } from './storage.js';
import { PRIZE_LADDER } from './content.js';

export const CABINETS = {
  harbor: { id: 'harbor', title: 'Harbor Lights', kicker: 'BOARDWALK CLASSIC', subtitle: 'The lights of home shine brightest.', symbols: ['⚓','🗼','🐚','⭐'], background: 'harbor-art', base: 1.45 },
  starboard: { id: 'starboard', title: 'Starboard Showdown', kicker: 'CHAMPIONS CLUB', subtitle: 'Every drive brings a new surprise.', symbols: ['🏈','🏆','🪖','⭐'], background: 'stadium-art', base: 1.75 },
  mission: { id:'mission', title:'Mission Control', kicker:'NASA · SPACE', subtitle:'Every signal has a story.', symbols:['🚀','🌙','🛰️','⭐'], background:'space-art' },
  signal: { id:'signal', title:'Signal & Spark', kicker:'AI · TECHNOLOGY', subtitle:'Find the pattern in the noise.', symbols:['✨','💡','📡','⭐'], background:'tech-art' },
  sunday: { id:'sunday', title:'Sunday at Sea', kicker:'DALLAS COWBOYS', subtitle:'The whole deck is rooting for you.', symbols:['🏈','⭐','🏟️','🏆'], background:'cowboys-art' },
  starlight: { id:'starlight', title:'Starlight & Song', kicker:'COUNTRY · MUSIC', subtitle:'A familiar tune leads the way.', symbols:['🎸','🎤','🌟','🎵'], background:'country-art' },
};
export const BOARDS = {
  boardwalk: { title: 'The Casino Ship Gangway', label: 'THE ATLANTIC BOARDWALK', width: 18, height: 11, exits: [{ x: 9, y: 3, to: 'corridor', tx: 9, ty: 9, prompt: 'Board the casino ship' }], machines: [] },
  corridor: { title: 'Ship’s Corridors', label: 'CASINO SHIP · PROMENADE', width: 18, height: 11, exits: [{ x: 9, y: 1, to: 'casino', tx: 9, ty: 9, prompt: 'Enter the casino floor' }, { x: 9, y: 10, to: 'boardwalk', tx: 9, ty: 4, prompt: 'Return down the gangway' }], machines: [] },
  casino: { title: 'Casino Floor', label: 'SEAFARER CASINO', width: 18, height: 11, exits: [{ x: 9, y: 10, to: 'corridor', tx: 9, ty: 2, prompt: 'Walk back to the ship corridor' }], machines: [{ id: 'harbor', x: 2, y: 5 }, { id: 'mission', x: 4, y: 5 }, { id: 'signal', x: 6, y: 5 }, { id: 'sunday', x: 12, y: 5 }, { id: 'starlight', x: 14, y: 5 }, { id: 'starboard', x: 16, y: 5 }] },
};
export const SYMBOLS = ['⚓','🗼','🐚','⭐','🏈','🏆','🪖'];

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
  const multiplier = save.settings.matchProfile === 'easy' ? 1.15 : save.settings.matchProfile === 'super' ? 1.5 : 1;
  if (!Number.isInteger(bet) || bet < 1 || bet > 50) throw new Error('Choose a bet between 1 and 50 credits.');
  const stake = save.settings.creditRisk === 'virtual' ? bet : 0;
  if (save.credits < stake) throw new Error('You need a few more credits. Switch to Free Play to keep going.');
  const seed = hash32(`${cabinetId}:${sequence}:${save.storyPoints}:${save.credits}:${bonus.charge}`);
  const random = (offset) => { const value = Math.sin(seed + offset * 127.1) * 43758.5453; return value - Math.floor(value); };
  const pool = cabinet.symbols;
  const reels = Array.from({ length: 3 }, (_, column) => Array.from({ length: 3 }, (_, row) => pool[Math.floor(random(column * 3 + row + 1) * pool.length)]));
  const horizontal = Array.from({ length: 3 }, (_, row) => row).filter(row => reels[0][row] === reels[1][row] && reels[1][row] === reels[2][row]);
  const matchCount = horizontal.length;
  const payoutUnit = save.settings.creditRisk === 'virtual' ? bet : 10;
  const baseAward = matchCount ? payoutUnit * (matchCount === 3 ? 8 : matchCount === 2 ? 4 : 2) : 0;
  const tierStep = save.settings.bonusIntensity === 'quick' ? 2 : 1;
  const chargeGain = bonus.charge + (bonus.streak > 0 ? 2 : 1) * tierStep;
  const feature = !bonus.pendingPrize && bonus.tier < 5 && bonus.charge < 4 && bonus.charge + chargeGain >= 4;
  return { id: `round-${cabinetId}-${sequence}`, cabinetId, sequence, bet: stake, reels, winningRows: horizontal, baseAward: Math.floor(baseAward * multiplier), feature, phase: 'committed' };
}

export function commitRound(save, round) {
  if (save.pendingRound || round.id !== `round-${round.cabinetId}-${round.sequence}`) throw new Error('Round state changed. Restore the saved game before spinning again.');
  save.credits -= round.bet;
  save.storyPoints += 1;
  const bonus = save.bonuses[round.cabinetId];
  const previousStreak = bonus.streak;
  bonus.streak = round.baseAward ? previousStreak + 1 : 0;
  const tierStep = save.settings.bonusIntensity === 'quick' ? 2 : 1;
  bonus.charge = Math.min(4, bonus.charge + (previousStreak ? 2 : 1) * tierStep);
  if (round.feature && bonus.tier < 5) bonus.pendingPrize = { id: `feature-${round.id}`, tier: bonus.tier + 1, phase: 'committed' };
  save.pendingRound = round;
  persistSave(save);
  return save;
}

export function settleRound(save) {
  const round = save.pendingRound;
  if (!round) return save;
  const awardId = `award-${round.id}`;
  if (!save.settledAwards.includes(awardId)) {
    save.credits += round.baseAward;
    save.settledAwards.push(awardId);
  }
  round.phase = 'settled';
  save.pendingRound = null;
  persistSave(save);
  return save;
}

export function revealBonus(save, cabinetId) {
  const bonus = save.bonuses[cabinetId];
  const prize = bonus?.pendingPrize;
  if (!prize) return null;
  const awardId = `award-${prize.id}`;
  const amount = PRIZE_LADDER[prize.tier - 1].prize;
  if (!save.settledAwards.includes(awardId)) {
    save.credits += amount;
    prize.phase = 'revealed';
    prize.amount = amount;
    save.settledAwards.push(awardId);
  }
  bonus.tier = Math.max(bonus.tier, prize.tier);
  bonus.charge = 0;
  bonus.pendingPrize = null;
  save.discovered = [...new Set([...save.discovered, `tier-${prize.tier}`])];
  persistSave(save);
  return { tier: prize.tier, amount, cabinetId };
}

export function settleBonusForReturn(save, cabinetId) {
  const bonus = save.bonuses[cabinetId];
  if (!bonus?.pendingPrize) return null;
  const prize = bonus.pendingPrize;
  const awardId = `award-${prize.id}`;
  const amount = PRIZE_LADDER[prize.tier - 1].prize;
  if (!save.settledAwards.includes(awardId)) {
    save.credits += amount;
    save.settledAwards.push(awardId);
  }
  bonus.tier = Math.max(bonus.tier, prize.tier);
  bonus.charge = 0;
  bonus.pendingPrize = null;
  save.discovered = [...new Set([...save.discovered, `tier-${prize.tier}`])];
  persistSave(save);
  return { tier: prize.tier, amount };
}

export function simulate(cabinetId, spins = 100_000, bet = 10, profile = 'easy', creditRisk = 'virtual') {
  const cabinet = CABINETS[cabinetId];
  let hits = 0;
  let payout = 0;
  let wins = 0;
  for (let spin = 0; spin < spins; spin++) {
    const seed = hash32(`${cabinetId}:${spin}:simulation`);
    const reels = Array.from({ length: 3 }, (_, column) => Array.from({ length: 3 }, (_, row) => {
      const value = Math.sin(seed + (column * 3 + row + 1) * 127.1) * 43758.5453;
      return cabinet.symbols[Math.floor((value - Math.floor(value)) * cabinet.symbols.length)];
    }));
    const matches = [0,1,2].filter(row => reels[0][row] === reels[1][row] && reels[1][row] === reels[2][row]).length;
    if (matches) hits++;
    const multiplier = profile === 'easy' ? 1.15 : profile === 'super' ? 1.5 : 1;
    const award = matches ? Math.floor((creditRisk === 'free' ? 10 : bet) * (matches === 3 ? 8 : matches === 2 ? 4 : 2) * multiplier) : 0;
    if (award > (creditRisk === 'free' ? 0 : bet)) wins++;
    payout += award;
  }
  const totalStake = spins * (creditRisk === 'free' ? 0 : bet);
  return { spins, hitRate: hits / spins, netWinRate: wins / spins, returnRate: totalStake ? payout / totalStake : null, averagePayout: payout / spins, averageNet: payout / spins - (creditRisk === 'free' ? 0 : bet), profile, creditRisk };
}
