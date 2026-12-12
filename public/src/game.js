import { persistSave } from './storage.js';
import { CABINET_RULES, CORE_FEATURES, EXPANSION_CABINETS, PAYOUT_SCALES, PRIZE_LADDER, STORY } from './content.js';

export const CABINETS = {
  harbor: { id: 'harbor', title: 'Harbor Lights', kicker: 'BOARDWALK CLASSIC', subtitle: 'The lights of home shine brightest.', symbols: ['⚓','🗼','🐚','⭐'], background: 'harbor-art', base: 1.45 },
  starboard: { id: 'starboard', title: 'Starboard Showdown', kicker: 'CHAMPIONS CLUB', subtitle: 'Every drive brings a new surprise.', symbols: ['🏈','🏆','🪖','⭐'], background: 'stadium-art', diagonals: true },
  mission: { id:'mission', title:'Mission Control', kicker:'NASA · SPACE', subtitle:'Every signal has a story.', symbols:['🚀','🌙','🛰️','⭐'], background:'space-art' },
  signal: { id:'signal', title:'Signal & Spark', kicker:'AI · TECHNOLOGY', subtitle:'Find the pattern in the noise.', symbols:['✨','💡','📡','⭐'], background:'tech-art' },
  sunday: { id:'sunday', title:'Sunday at Sea', kicker:'DALLAS COWBOYS', subtitle:'The whole deck is rooting for you.', symbols:['🏈','⭐','🏟️','🏆'], background:'cowboys-art' },
  starlight: { id:'starlight', title:'Starlight & Song', kicker:'COUNTRY · MUSIC', subtitle:'A familiar tune leads the way.', symbols:['🎸','🎤','🌟','🎵'], background:'country-art' },
  ...EXPANSION_CABINETS,
};
export const BOARDS = {
  boardwalk: { title: 'The Casino Ship Gangway', label: 'THE ATLANTIC BOARDWALK', width: 18, height: 11, exits: [{ x: 9, y: 3, to: 'corridor', tx: 9, ty: 9, prompt: 'Board the casino ship' }], machines: [] },
  corridor: { title: 'Ship’s Corridors', label: 'CASINO SHIP · PROMENADE', width: 18, height: 11, exits: [{ x: 9, y: 1, to: 'casino', tx: 9, ty: 9, prompt: 'Enter the casino floor' }, { x: 9, y: 10, to: 'boardwalk', tx: 9, ty: 4, prompt: 'Return down the gangway' }], machines: [] },
  casino: { title: 'Casino Floor', label: 'SEAFARER CASINO', width: 18, height: 11, exits: [{ x: 9, y: 10, to: 'corridor', tx: 9, ty: 2, prompt: 'Walk back to the ship corridor' }], machines: [{ id: 'harbor', placementId: 'seafarer-harbor', x: 2, y: 5 }, { id: 'mission', placementId: 'seafarer-mission', x: 4, y: 5 }, { id: 'signal', placementId: 'seafarer-signal', x: 6, y: 5 }, { id: 'sunday', placementId: 'seafarer-sunday', x: 12, y: 5 }, { id: 'starlight', placementId: 'seafarer-starlight', x: 14, y: 5 }, { id: 'starboard', placementId: 'seafarer-starboard', x: 16, y: 5 }] },
};
BOARDS.corridor.exits.push({ x:15, y:5, to:'lounge', tx:9, ty:9, prompt:'Enter Promenade Casino' });
BOARDS.casino.exits.push({ x:9, y:1, to:'deck', tx:9, ty:9, prompt:'Visit the restored observation deck', finale:true });
const expansionIds = Object.keys(EXPANSION_CABINETS);
BOARDS.casino.machines.push(...expansionIds.slice(10).map((id, index) => ({ id, placementId: `seafarer-${id}`, x: 3 + 4 * index, y: 2 })));
BOARDS.lounge = { title:'Promenade Casino', label:'CASINO SHIP · PROMENADE CASINO', width:18, height:11,
  exits:[{ x:9, y:10, to:'corridor', tx:14, ty:5, prompt:'Return to the promenade' }],
  machines:expansionIds.slice(0,10).map((id, index) => ({ id, placementId: `promenade-${id}`, x: 2 + 3.5 * (index % 5), y: index < 5 ? 5 : 2 })),
};
BOARDS.deck = { title:'Observation Deck', label:'ROUTE RESTORED · OBSERVATION DECK', width:18, height:11,
  exits:[{ x:9, y:10, to:'casino', tx:9, ty:2, prompt:'Return to Seafarer Casino' }], machines:[],
};
export const SYMBOLS = ['⚓','🗼','🐚','⭐','🏈','🏆','🪖'];
export const GRIDS = Object.fromEntries(CABINET_RULES.grids.map(grid => [grid.id, grid]));
const gridOrder = Object.keys(GRIDS);

function spinReels(cabinet, grid, seed, profile) {
  const pool = profile === 'real' ? cabinet.symbols : [...cabinet.symbols, cabinet.symbols[0]];
  return Array.from({ length: grid.columns }, (_, column) => Array.from({ length: grid.rows }, (_, row) => {
    const value = Math.sin(seed + (column * grid.rows + row + 1) * 127.1) * 43758.5453;
    return pool[Math.floor((value - Math.floor(value)) * pool.length)];
  }));
}

export function scoreLines(reels, diagonals = false, vertical = false) {
  const rows = reels[0].length;
  const winningLines = [];
  for (let column = 0; column <= reels.length - 3; column++) {
    for (let row = 0; row < rows; row++) {
      for (const slope of diagonals ? [0, -1, 1] : [0]) {
        if (row + 2 * slope < 0 || row + 2 * slope >= rows) continue;
        const line = [[column, row], [column + 1, row + slope], [column + 2, row + 2 * slope]];
        const symbols = new Set(line.map(([x,y]) => reels[x][y]));
        symbols.delete('✦');
        if (symbols.size <= 1) winningLines.push(line);
      }
    }
  }
  if (vertical) {
    const transposed = Array.from({ length: rows }, (_, y) => reels.map(column => column[y]));
    winningLines.push(...scoreLines(transposed).map(line => line.map(([row, column]) => [column, row])));
  }
  return winningLines;
}

function lineAward(matches, unit, profile) {
  const multiplier = profile === 'real' ? 1.65 : profile === 'super' ? 1.1 : 1;
  const units = matches < 3 ? matches * 2 : 8 + (matches - 3) * 2;
  return Math.floor(units * unit * multiplier);
}

function scoreCabinet(reels, cabinet, diagonals) {
  const winningLines = scoreLines(reels, diagonals, cabinet.vertical);
  const scatters = cabinet.scatter ? reels.flat().filter(symbol => symbol === cabinet.scatter).length : 0;
  const scatterUnits = scatters >= 3 ? (cabinet.scatterUnit ?? 3) + scatters - 3 : 0;
  const full = line => line.length >= 3 && new Set(line.filter(symbol => symbol !== '✦')).size <= 1;
  const fullLineUnits = cabinet.fullLine ? 2 * (
    reels[0].filter((_, row) => full(reels.map(column => column[row]))).length
    + (cabinet.vertical ? reels.filter(full).length : 0)
  ) : 0;
  return { winningLines, scatterUnits, fullLineUnits };
}

function outcome(cabinet, grid, seed, unit, profile, modifier, useTicket) {
  const reels = spinReels(cabinet, grid, seed, profile);
  if (cabinet.wild) reels[seed % grid.columns][Math.floor(seed / grid.columns) % grid.rows] = '✦';
  if (modifier === 'wild' || useTicket) reels[1][Math.floor(grid.rows / 2)] = '✦';
  if (modifier === 'wild' && useTicket) reels[0][Math.floor(grid.rows / 2)] = '✦';
  const diagonals = Boolean(cabinet.diagonals || modifier === 'diagonal');
  const score = scoreCabinet(reels, cabinet, diagonals);
  let baseAward = lineAward(score.winningLines.length, unit, profile) + unit * (score.scatterUnits + score.fullLineUnits);
  let cascade;
  if (cabinet.cascade && score.winningLines.length) {
    const cleared = new Set(score.winningLines.flat().map(([x,y]) => `${x}:${y}`));
    const incoming = spinReels(cabinet, grid, hash32(`${seed}:cascade`), profile);
    const cascadeReels = reels.map((column,x) => {
      const remaining = column.filter((_,y) => !cleared.has(`${x}:${y}`));
      return [...incoming[x].slice(0, grid.rows - remaining.length), ...remaining];
    });
    const cascadeScore = scoreCabinet(cascadeReels, cabinet, diagonals);
    const amount = lineAward(cascadeScore.winningLines.length, unit, profile);
    baseAward += amount;
    cascade = { reels:cascadeReels, winningLines:cascadeScore.winningLines, amount };
  }
  const profileIndex = profile === 'real' ? 2 : profile === 'super' ? 1 : 0;
  const scale = PAYOUT_SCALES[cabinet.id][gridOrder.indexOf(grid.id)][profileIndex];
  baseAward *= (modifier === 'double' ? 2 : 1) * (cabinet.lineBonus ?? 1) * scale;
  if (baseAward > 0) baseAward = Math.max(1, Math.round(baseAward));
  return { reels, diagonals, ...score, baseAward, cascade };
}

export function hash32(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index++) hash = Math.imul(hash ^ text.charCodeAt(index), 16777619);
  return hash >>> 0;
}

export function makeRound(save, cabinetId, bet, sequence, useTicket = false) {
  const cabinet = CABINETS[cabinetId];
  if (!cabinet) throw new Error('Unknown cabinet.');
  if (save.pendingRound) return save.pendingRound;
  const bonus = save.bonuses[cabinetId];
  if (!bonus) throw new Error('Cabinet save data is missing.');
  if (!Number.isInteger(bet) || bet < 1 || bet > 50) throw new Error('Choose a bet between 1 and 50 credits.');
  if (useTicket && save.tickets < 1) throw new Error('A Super Spin costs one Spin Ticket.');
  const stake = save.settings.creditRisk === 'virtual' && !useTicket ? bet : 0;
  if (save.credits < stake) throw new Error('You need a few more credits. Switch to Free Play to keep going.');
  const seed = hash32(`${cabinetId}:${sequence}:${save.storyPoints}:${save.credits}:${bonus.charge}`);
  const grid = GRIDS[save.cabinets[cabinetId]?.grid ?? 'classic'];
  const modifier = save.cabinets[cabinetId]?.modifier;
  const result = outcome(cabinet, grid, seed, stake || 10, save.settings.matchProfile, modifier, useTicket);
  const tierStep = save.settings.bonusIntensity === 'quick' ? 2 : 1;
  const chargeGain = (bonus.streak > 0 ? 2 : 1) * tierStep;
  const feature = Boolean(CORE_FEATURES[cabinetId] && !bonus.pendingPrize && bonus.tier < 5 && bonus.charge + chargeGain >= 4);
  return { id: `round-${cabinetId}-${sequence}`, cabinetId, sequence, grid: grid.id, bet: stake, useTicket, modifier, ...result, feature, phase: 'committed' };
}

export function commitRound(save, round, selectedBet = save.cabinets[round.cabinetId]?.bet ?? 10) {
  if (save.pendingRound || save.bonuses[round.cabinetId]?.pendingPrize || save.settledAwards.includes(`award-${round.id}`) || round.id !== `round-${round.cabinetId}-${round.sequence}`) throw new Error('Round state changed. Restore the saved game before spinning again.');
  const next = structuredClone(save);
  if (round.useTicket && next.tickets < 1) throw new Error('That Spin Ticket is no longer available.');
  next.cabinets[round.cabinetId] = { ...next.cabinets[round.cabinetId], nextSequence: round.sequence + 1, bet: selectedBet };
  delete next.cabinets[round.cabinetId].modifier;
  if (round.useTicket) next.tickets--;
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
  if (round.feature && bonus.tier < 5) {
    const [title, first, second, effect] = CORE_FEATURES[round.cabinetId][bonus.tier];
    const amount = PRIZE_LADDER[bonus.tier].prize;
    const options = [
      { label: first, amount: amount + 25 * (bonus.tier + 1) },
      { label: second, amount, effect },
    ];
    if (hash32(round.id) % 2) options.reverse();
    bonus.pendingPrize = { id: `feature-${round.id}`, tier: bonus.tier + 1, title, amount, options, phase: 'committed' };
  }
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

export function revealBonus(save, cabinetId, choice = null) {
  if (save.pendingRound?.cabinetId === cabinetId) return null;
  const next = structuredClone(save);
  const bonus = next.bonuses[cabinetId];
  const prize = bonus?.pendingPrize;
  if (!prize) return null;
  const awardId = `award-${prize.id}`;
  if (choice !== null && (!Number.isInteger(choice) || !prize.options?.[choice])) return null;
  const selected = prize.options?.[choice];
  const amount = selected?.amount ?? prize.amount;
  const effect = selected?.effect;
  if (!next.settledAwards.includes(awardId)) {
    next.credits += amount;
    if (effect === 'ticket') next.tickets++;
    else if (effect) next.cabinets[cabinetId].modifier = effect;
    next.settledAwards.push(awardId);
  }
  bonus.tier = Math.max(bonus.tier, prize.tier);
  bonus.charge = 0;
  bonus.pendingPrize = null;
  next.discovered = [...new Set([...next.discovered, `tier-${prize.tier}`])];
  persistSave(next, save);
  Object.assign(save, next);
  return { tier: prize.tier, amount, cabinetId, effect };
}

export function nextStory(save) {
  const index = save.storyPath.length;
  if (index >= STORY.length) return null;
  return { ...STORY[index], index, ready: !save.pendingRound && save.storyPoints >= (index + 1) * 5 };
}

export function completeStory(save, chapterId, path) {
  const chapter = nextStory(save);
  if (!chapter?.ready || chapter.id !== chapterId || !['active', 'passive'].includes(path)) return false;
  const next = { ...save, storyPath: [...save.storyPath, path] };
  persistSave(next, save);
  Object.assign(save, next);
  return true;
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
    const award = outcome(cabinet, GRIDS[gridId], seed, creditRisk === 'free' ? 10 : bet, profile).baseAward;
    if (award) hits++;
    if (award > (creditRisk === 'free' ? 0 : bet)) wins++;
    payout += award;
  }
  const totalStake = spins * (creditRisk === 'free' ? 0 : bet);
  return { spins, hitRate: hits / spins, netWinRate: wins / spins, returnRate: totalStake ? payout / totalStake : null, averagePayout: payout / spins, averageNet: payout / spins - (creditRisk === 'free' ? 0 : bet), profile, creditRisk };
}
