import { DEFAULT_PROGRESSIVES, persistSave } from './storage.js';
import { getHeroCabinetAffinity } from '../world/heroes.js';
import { PHYSICAL_BAYS, WORLD_COLS, WORLD_ROWS } from '../world/world-maps.js';
import {
  CABINET_RULES,
  CORE_BONUS_TIERS,
  CORE_CABINETS,
  CORE_FEATURES,
  EXPANSION_CABINETS,
  PAYOUT_SCALES,
  PRIZE_LADDER,
  STORY,
  getBonusTiers,
} from './content.js';
import {
  TENNESSEE_EGG_REWARDS,
  TENNESSEE_EGGS_NEEDED,
  TENNESSEE_SPECIAL_EXCLUDED,
  TENNESSEE_UPGRADE_MAP,
} from '../slots/tennessee.js';

export const CABINETS = {
  ...CORE_CABINETS,
  ...EXPANSION_CABINETS,
};

export const BOARDS = {
  boardwalk: {
    title: 'The Casino Ship Gangway',
    label: 'THE ATLANTIC BOARDWALK',
    width: WORLD_COLS,
    height: WORLD_ROWS,
    exits: [
      { x: 9, y: 3.5, to: 'corridor', tx: 9, ty: 9.7, prompt: 'Board the casino ship' },
      { x: 15.2, y: 7.1, to: 'emporium', tx: 9, ty: 9.1, prompt: 'Enter Pier Souvenir Emporium' },
      { x: 15.2, y: 9.7, to: 'boutique', tx: 9, ty: 9.1, prompt: 'Enter Boardwalk Boutique' },
    ],
    machines: [],
  },
  corridor: {
    title: 'Ship’s Corridors',
    label: 'CASINO SHIP · PROMENADE',
    width: WORLD_COLS,
    height: WORLD_ROWS,
    exits: [
      { x: 9, y: 3.5, to: 'casino', tx: 9, ty: 9.6, prompt: 'Enter Seafarer Casino' },
      { x: 9, y: 11.2, to: 'boardwalk', tx: 9, ty: 5.0, prompt: 'Return down the gangway' },
      { x: 16.5, y: 5.8, to: 'lounge', tx: 9, ty: 9.8, prompt: 'Enter Promenade Casino' },
      { x: 1.4, y: 5.8, to: 'vip', tx: 14.8, ty: 5.8, prompt: 'Enter The Velvet Vault (VIP)', vipGate: true },
    ],
    machines: [],
  },
  casino: {
    title: 'Seafarer Casino Floor',
    label: 'SEAFARER CASINO',
    width: WORLD_COLS,
    height: WORLD_ROWS,
    exits: [
      { x: 9, y: 11.0, to: 'corridor', tx: 9, ty: 5.0, prompt: 'Walk back to the ship corridor' },
      { x: 9, y: 3.0, to: 'deck', tx: 9, ty: 8.8, prompt: 'Visit the restored Observation Deck', finale: true },
    ],
    machines: PHYSICAL_BAYS.casino,
  },
  lounge: {
    title: 'Promenade Casino',
    label: 'CASINO SHIP · PROMENADE CASINO',
    width: WORLD_COLS,
    height: WORLD_ROWS,
    exits: [{ x: 9, y: 11.3, to: 'corridor', tx: 15.0, ty: 5.8, prompt: 'Return to the promenade' }],
    machines: PHYSICAL_BAYS.lounge,
  },
  deck: {
    title: 'Observation Deck',
    label: 'OBSERVATION DECK',
    width: WORLD_COLS,
    height: WORLD_ROWS,
    exits: [{ x: 9, y: 10.4, to: 'casino', tx: 9, ty: 4.4, prompt: 'Return to Seafarer Casino' }],
    machines: [],
  },
  vip: {
    title: 'The Velvet Vault',
    label: 'VIP SPEAKEASY · THE VELVET VAULT',
    width: WORLD_COLS,
    height: WORLD_ROWS,
    exits: [{ x: 16.5, y: 5.8, to: 'corridor', tx: 2.9, ty: 5.8, prompt: 'Return to Ship’s Corridors' }],
    machines: PHYSICAL_BAYS.vip,
  },
  emporium: {
    title: 'Pier Souvenir Emporium',
    label: 'BOARDWALK PIER · SOUVENIR EMPORIUM',
    width: WORLD_COLS,
    height: WORLD_ROWS,
    exits: [{ x: 9, y: 10.6, to: 'boardwalk', tx: 13.7, ty: 7.1, prompt: 'Return to the Atlantic Boardwalk' }],
    machines: [],
  },
  boutique: {
    title: 'Boardwalk Boutique',
    label: 'BOARDWALK PIER · BOUTIQUE',
    width: WORLD_COLS,
    height: WORLD_ROWS,
    exits: [{ x: 9, y: 10.6, to: 'boardwalk', tx: 13.7, ty: 9.7, prompt: 'Return to the Atlantic Boardwalk' }],
    machines: [],
  },
};

export const SYMBOLS = ['⚓', '🗼', '🐚', '⭐', '🚀', '🌙', '🛰️', '🪐', '🏈', '🏆', '🪖'];
export const GRIDS = Object.fromEntries(CABINET_RULES.grids.map(grid => [grid.id, grid]));
const gridOrder = Object.keys(GRIDS);

export function getModeLabel(settings) {
  if (!settings) return 'FREE PLAY';
  if (settings.creditRisk === 'free') {
    if (settings.matchProfile === 'super' || settings.bonusIntensity === 'quick') return 'FREE PLAY · SUPER BONUS';
    if (settings.matchProfile === 'real') return 'FREE PLAY · CASINO REAL FEEL';
    return 'FREE PLAY · EASY WIN';
  }
  if (settings.matchProfile === 'real') return 'CASINO REAL FEEL';
  if (settings.matchProfile === 'super' || settings.bonusIntensity === 'quick') return 'SUPER BONUS';
  return 'EASY WIN';
}

export function hash32(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index++) {
    hash = Math.imul(hash ^ text.charCodeAt(index), 16777619);
  }
  return hash >>> 0;
}

function spinReels(cabinet, grid, seed, profile, chosenSymbol = null) {
  let pool = profile === 'real' ? [...cabinet.symbols] : [...cabinet.symbols, cabinet.symbols[0]];
  if (chosenSymbol && cabinet.symbols.includes(chosenSymbol)) {
    pool = [...pool, chosenSymbol, chosenSymbol];
  }
  return Array.from({ length: grid.columns }, (_, column) =>
    Array.from({ length: grid.rows }, (_, row) => {
      const value = Math.sin(seed + (column * grid.rows + row + 1) * 127.1) * 43758.5453;
      return pool[Math.floor((value - Math.floor(value)) * pool.length)];
    })
  );
}

export function scoreLines(reels, diagonals = false, vertical = false, zigzag = false) {
  return scoreLinesDetailed(reels, diagonals, vertical, zigzag).map(item => item.cells);
}

export function isWildSymbol(symbol) {
  return symbol === '✦' || symbol === 'tt-wild';
}

export function scoreLinesDetailed(reels, diagonals = false, vertical = false, zigzag = false, excludedWildTargets = null) {
  const rows = reels[0].length;
  const details = [];

  const checkTriple = (cells, kind) => {
    const syms = cells.map(([x, y]) => reels[x][y]);
    const nonWild = syms.filter(s => !isWildSymbol(s));
    if (excludedWildTargets && syms.some(isWildSymbol) && nonWild.some(s => excludedWildTargets.has(s))) {
      return;
    }
    const unique = new Set(nonWild);
    if (unique.size <= 1) {
      details.push({
        cells,
        kind,
        symbol: nonWild[0] ?? syms[0],
        hasWild: syms.some(isWildSymbol),
      });
    }
  };

  for (let column = 0; column <= reels.length - 3; column++) {
    for (let row = 0; row < rows; row++) {
      for (const slope of diagonals ? [0, -1, 1] : [0]) {
        if (row + 2 * slope < 0 || row + 2 * slope >= rows) continue;
        const cells = [
          [column, row],
          [column + 1, row + slope],
          [column + 2, row + 2 * slope],
        ];
        checkTriple(cells, slope === 0 ? 'horizontal' : 'diagonal');
      }
      if (zigzag) {
        if (row + 1 < rows) {
          checkTriple([[column, row], [column + 1, row + 1], [column + 2, row]], 'zigzag');
        }
        if (row - 1 >= 0) {
          checkTriple([[column, row], [column + 1, row - 1], [column + 2, row]], 'zigzag');
        }
      }
    }
  }

  if (vertical) {
    for (let column = 0; column < reels.length; column++) {
      for (let row = 0; row <= rows - 3; row++) {
        checkTriple([[column, row], [column, row + 1], [column, row + 2]], 'vertical');
      }
    }
  }

  return details;
}

function lineAward(matches, unit, profile) {
  const multiplier = profile === 'real' ? 1.65 : profile === 'super' ? 1.1 : 1;
  const units = matches < 3 ? matches * 2 : 8 + (matches - 3) * 2;
  return Math.floor(units * unit * multiplier);
}

function scoreCabinet(reels, cabinet, diagonals, zigzag = false, litRow = null) {
  const excluded = cabinet.isTennesseeTheme ? TENNESSEE_SPECIAL_EXCLUDED : null;
  const lineDetailsRaw = scoreLinesDetailed(reels, diagonals, cabinet.vertical, zigzag, excluded);
  const winningLines = lineDetailsRaw.map(item => item.cells);

  const scatterCells = [];
  if (cabinet.scatter) {
    for (let c = 0; c < reels.length; c++) {
      for (let r = 0; r < reels[c].length; r++) {
        if (reels[c][r] === cabinet.scatter) scatterCells.push([c, r]);
      }
    }
  }
  const scatters = scatterCells.length;
  const scatterUnits = scatters >= 3 ? (cabinet.scatterUnit ?? 3) + scatters - 3 : 0;

  const full = line => line.length >= 3 && new Set(line.filter(symbol => !isWildSymbol(symbol))).size <= 1;
  const fullLineDetails = [];
  if (cabinet.fullLine) {
    for (let r = 0; r < reels[0].length; r++) {
      const rowSyms = reels.map(col => col[r]);
      if (full(rowSyms)) {
        fullLineDetails.push({
          kind: 'full-row',
          index: r,
          cells: reels.map((_, c) => [c, r]),
        });
      }
    }
    if (cabinet.vertical) {
      for (let c = 0; c < reels.length; c++) {
        if (full(reels[c])) {
          fullLineDetails.push({
            kind: 'full-col',
            index: c,
            cells: reels[c].map((_, r) => [c, r]),
          });
        }
      }
    }
  }
  const fullLineUnits = fullLineDetails.length * 2;

  const litRowHits = litRow !== null
    ? lineDetailsRaw.filter(d => d.kind === 'horizontal' && d.cells.every(([, r]) => r === litRow)).length
    : 0;

  return {
    winningLines,
    lineDetailsRaw,
    scatterCells,
    scatterUnits,
    fullLineDetails,
    fullLineUnits,
    litRowHits,
  };
}

function outcome(cabinet, grid, seed, unit, profile, modifier, useTicket, options = {}) {
  const superVariant = useTicket ? (options.superVariant ?? cabinet.superSpinMode ?? 'center-wild') : null;
  const chosenSymbol = superVariant === 'chosen-symbol' ? (options.chosenSymbol ?? cabinet.symbols[0]) : null;
  const reels = spinReels(cabinet, grid, seed, profile, chosenSymbol);
  const wildSym = cabinet.wildSymbol ?? '✦';
  const wildCells = [];
  const markWild = (c, r, type) => {
    if (c < 0 || c >= grid.columns || r < 0 || r >= grid.rows) return;
    reels[c][r] = wildSym;
    wildCells.push({ cell: [c, r], type });
  };

  // Cabinet inherent roaming wild
  if (cabinet.wild || cabinet.wildMode === 'roaming') {
    markWild(seed % grid.columns, Math.floor(seed / grid.columns) % grid.rows, 'roaming');
  }

  // Bonus modifier wilds
  const placedCol = Number.isInteger(options.placedWildCol)
    ? Math.min(grid.columns - 1, Math.max(0, options.placedWildCol))
    : Math.floor(grid.columns / 2);

  if (modifier === 'wild') {
    markWild(1, Math.floor(grid.rows / 2), 'placed');
  } else if (modifier === 'stretched_wild') {
    for (let r = 0; r < grid.rows; r++) markWild(placedCol, r, 'stretched');
  } else if (modifier === 'section_wild') {
    const midR = Math.floor(grid.rows / 2);
    markWild(placedCol, Math.max(0, midR - 1), 'section');
    markWild(placedCol, midR, 'section');
    if (midR + 1 < grid.rows) markWild(placedCol, midR + 1, 'section');
  }

  // Super Spin ticket effects
  if (useTicket) {
    if (superVariant === 'expanded-wild') {
      // Her bonus wild may already fill the middle reel; then the ticket fills the next one
      const taken = (modifier === 'stretched_wild' || modifier === 'section_wild') && placedCol === 1;
      const col = taken ? Math.min(grid.columns - 1, 2) : 1;
      for (let r = 0; r < grid.rows; r++) markWild(col, r, 'expanded');
    } else if (superVariant === 'preview-pattern') {
      markWild(1, Math.floor(grid.rows / 2), 'super');
    } else if (superVariant === 'chosen-symbol') {
      markWild(1, Math.floor(grid.rows / 2), 'super');
    } else {
      // center-wild default
      markWild(1, Math.floor(grid.rows / 2), 'super');
    }
    if (modifier === 'wild') {
      markWild(0, Math.floor(grid.rows / 2), 'placed');
    }
  }

  const diagonals = Boolean(cabinet.diagonals || modifier === 'diagonal' || superVariant === 'preview-pattern');
  const zigzag = Boolean(modifier === 'zigzag' || superVariant === 'preview-pattern');

  // Butterfly Transformation (committed before animation)
  let butterflyTransform = null;
  if (cabinet.butterflySymbol) {
    // An upgrade may add a win but never break one she has just seen land
    const keep = new Set(scoreLinesDetailed(reels, diagonals, cabinet.vertical, zigzag, TENNESSEE_SPECIAL_EXCLUDED)
      .flatMap(line => line.cells.map(([c, r]) => `${c}:${r}`)));
    const sourceCells = [];
    const eligible = [];
    for (let c = 0; c < grid.columns; c++) {
      for (let r = 0; r < grid.rows; r++) {
        const sym = reels[c][r];
        if (sym === cabinet.butterflySymbol) sourceCells.push([c, r]);
        else if (TENNESSEE_UPGRADE_MAP[sym] && !keep.has(`${c}:${r}`)) eligible.push({ cell: [c, r], from: sym, to: TENNESSEE_UPGRADE_MAP[sym] });
      }
    }
    if (sourceCells.length > 0 && eligible.length > 0) {
      const preReels = reels.map(col => [...col]);
      const count = Math.min(eligible.length, 1 + (seed % 3));
      const targets = [];
      for (let i = 0; i < count; i++) {
        const pick = eligible[(seed + i * 7) % eligible.length];
        if (!targets.some(t => t.cell[0] === pick.cell[0] && t.cell[1] === pick.cell[1])) {
          reels[pick.cell[0]][pick.cell[1]] = pick.to;
          targets.push(pick);
        }
      }
      butterflyTransform = { sourceCells, targets, preReels };
    }
  }

  // Golden Egg Mystery (committed before animation)
  let goldenEgg = null;
  if (cabinet.eggSymbol) {
    const eggCells = [];
    for (let c = 0; c < grid.columns; c++) {
      for (let r = 0; r < grid.rows; r++) {
        if (reels[c][r] === cabinet.eggSymbol) eggCells.push([c, r]);
      }
    }
    if (eggCells.length >= TENNESSEE_EGGS_NEEDED[grid.id]) {
      const reward = TENNESSEE_EGG_REWARDS[hash32(`egg:${seed}`) % TENNESSEE_EGG_REWARDS.length];
      goldenEgg = {
        cells: eggCells,
        rewardType: reward.type,
        amount: reward.amount,
        label: reward.label,
      };
    }
  }

  const litRow = (cabinet.litRow || (cabinet.subtype === 1 && grid.id === 'classic')) ? Math.floor(grid.rows / 2) : null;
  const score = scoreCabinet(reels, cabinet, diagonals, zigzag, litRow);

  const profileIndex = profile === 'real' ? 2 : profile === 'super' ? 1 : 0;
  const scale = PAYOUT_SCALES[cabinet.id][gridOrder.indexOf(grid.id)][profileIndex];
  const mult = (modifier === 'double' ? 2 : 1) * (cabinet.lineBonus ?? 1) * scale;

  const rawLineTotal = lineAward(score.winningLines.length, unit, profile);
  const litRowRawBonus = score.litRowHits > 0 ? Math.round(unit * score.litRowHits * 1.5) : 0;
  const rawScatter = unit * score.scatterUnits;
  const rawFullLine = unit * score.fullLineUnits;

  let cascade;
  let rawCascade = 0;
  if (cabinet.cascade && score.winningLines.length) {
    const clearedSet = new Set(score.winningLines.flat().map(([x, y]) => `${x}:${y}`));
    const clearedCells = [...clearedSet].map(key => key.split(':').map(Number));
    const incoming = spinReels(cabinet, grid, hash32(`${seed}:cascade`), profile, chosenSymbol);
    const cascadeReels = reels.map((column, x) => {
      const remaining = column.filter((_, y) => !clearedSet.has(`${x}:${y}`));
      return [...incoming[x].slice(0, grid.rows - remaining.length), ...remaining];
    });
    const cascadeScore = scoreCabinet(cascadeReels, cabinet, diagonals, zigzag, litRow);
    rawCascade = lineAward(cascadeScore.winningLines.length, unit, profile) * 2;
    const scaledCascadeAmount = rawCascade > 0 ? Math.max(1, Math.round(rawCascade * mult)) : 0;
    const cascadeLineDetails = distributeAwards(cascadeScore.lineDetailsRaw, scaledCascadeAmount, litRow);
    cascade = {
      clearedCells,
      reels: cascadeReels,
      winningLines: cascadeScore.winningLines,
      lineDetails: cascadeLineDetails,
      amount: scaledCascadeAmount,
      multiplier: 2,
    };
  }

  let baseAward = (rawLineTotal + litRowRawBonus + rawScatter + rawFullLine + rawCascade) * mult;
  if (baseAward > 0) baseAward = Math.max(1, Math.round(baseAward));

  // Compute readable per-component breakdown that sums cleanly to baseAward
  const scatterAward = rawScatter > 0 ? Math.max(1, Math.round(rawScatter * mult)) : 0;
  const fullLineAward = rawFullLine > 0 ? Math.max(1, Math.round(rawFullLine * mult)) : 0;
  const cascadeAward = cascade?.amount ?? 0;
  const linePool = Math.max(0, baseAward - scatterAward - fullLineAward - cascadeAward);
  const lineDetails = distributeAwards(score.lineDetailsRaw, linePool, litRow);

  return {
    reels,
    diagonals,
    zigzag,
    litRow,
    wildCells,
    superVariant,
    chosenSymbol,
    winningLines: score.winningLines,
    lineDetails,
    scatterCells: score.scatterCells,
    scatterUnits: score.scatterUnits,
    scatterAward,
    fullLineDetails: score.fullLineDetails,
    fullLineUnits: score.fullLineUnits,
    fullLineAward,
    baseAward,
    cascade,
    butterflyTransform,
    goldenEgg,
  };
}

// A bonus on the same spin would use up a 'double' or 'charge' egg, so that egg holds a Spin Ticket instead.
function eggForRound(egg, feature) {
  if (!egg || !feature || !['double', 'charge'].includes(egg.rewardType)) return egg;
  const reward = TENNESSEE_EGG_REWARDS.find(r => r.type === 'ticket');
  return { ...egg, rewardType: reward.type, amount: reward.amount, label: reward.label };
}

function distributeAwards(rawDetails, totalPool, litRow) {
  if (!rawDetails.length) return [];
  const weights = rawDetails.map(d => (litRow !== null && d.kind === 'horizontal' && d.cells.every(([, r]) => r === litRow) ? 1.5 : 1));
  const weightSum = weights.reduce((a, b) => a + b, 0);
  let assigned = 0;
  return rawDetails.map((d, idx) => {
    const isLast = idx === rawDetails.length - 1;
    const share = isLast ? Math.max(0, totalPool - assigned) : Math.max(1, Math.round((totalPool * weights[idx]) / weightSum));
    assigned += share;
    return {
      cells: d.cells,
      kind: d.kind,
      symbol: d.symbol,
      hasWild: d.hasWild,
      litRow: litRow !== null && d.kind === 'horizontal' && d.cells.every(([, r]) => r === litRow),
      award: share,
    };
  });
}

// How often each jackpot lands on a progressive cabinet, as one in this many spins.
const JACKPOTS = [
  { tier: 'grand', label: 'GRAND PROGRESSIVE', oneIn: 400 },
  { tier: 'major', label: 'MAJOR PROGRESSIVE', oneIn: 80 },
  { tier: 'minor', label: 'MINOR PROGRESSIVE', oneIn: 25 },
];
const WIN_RATE_SAMPLE = 1000;
const winRates = new Map();

// Share of spins with any win for this exact setup. Only winning spins can roll a jackpot, so the roll
// is scaled by this to keep the odds the same on every grid. Sampled once per setup, always the same result.
function winRate(cabinet, grid, profile, modifier, useTicket, options) {
  const key = [cabinet.id, grid.id, profile, modifier, useTicket, options.superVariant, options.chosenSymbol, options.placedWildCol].join('|');
  if (!winRates.has(key)) {
    let wins = 0;
    for (let spin = 0; spin < WIN_RATE_SAMPLE; spin++) {
      if (outcome(cabinet, grid, hash32(`${cabinet.id}:${spin}:odds`), 10, profile, modifier, useTicket, options).baseAward > 0) wins++;
    }
    winRates.set(key, Math.max(1, wins) / WIN_RATE_SAMPLE);
  }
  return winRates.get(key);
}

// What each spin adds to the jackpots. The spin that wins one is paid its own share too, as the meter shows.
const JACKPOT_STEP = { minor: 5, major: 15, grand: 40 };

function rollJackpot(pool, seed, rate) {
  const won = JACKPOTS.find(({ tier, oneIn }) => hash32(`${tier}:${seed}`) / 2 ** 32 < 1 / (oneIn * rate));
  return won ? { tier: won.tier, label: won.label, amount: pool[won.tier] + JACKPOT_STEP[won.tier] } : null;
}

// The tier the next bonus will be. Once all five are cleared, bonuses start again from Tier 1.
export function nextBonusTier(bonus) {
  return bonus.tier < 5 ? bonus.tier + 1 : ((bonus.laps ?? 0) % 5) + 1;
}

export function makeRound(save, cabinetId, bet, sequence, useTicket = false, superOptions = {}) {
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
  const grid = GRIDS[save.cabinets[cabinetId]?.grid ?? cabinet.defaultGrid ?? 'classic'];
  const modifier = save.cabinets[cabinetId]?.modifier;
  const placedWildCol = save.cabinets[cabinetId]?.placedWildCol;
  const options = { ...superOptions, placedWildCol };
  const result = outcome(cabinet, grid, seed, stake || grid.spinCost || 10, save.settings.matchProfile, modifier, useTicket, options);
  const heroAffinity = getHeroCabinetAffinity(save.settings?.avatarIndex ?? 0, cabinetId);
  const heroBonusAward = result.baseAward > 0 && heroAffinity.bonusPct > 0
    ? Math.max(1, Math.round(result.baseAward * (heroAffinity.mult - 1)))
    : 0;
  let progressiveHit = null;
  if (cabinet.subtype === 3 && result.baseAward > 0) {
    const rate = winRate(cabinet, grid, save.settings.matchProfile, modifier, useTicket, options);
    progressiveHit = rollJackpot(save.progressives ?? DEFAULT_PROGRESSIVES, seed, rate);
  }
  const tierStep = save.settings.bonusIntensity === 'quick' ? 2 : 1;
  const chargeGain = (bonus.streak > 0 ? 2 : 1) * tierStep;
  const chargeAfter = Math.min(4, bonus.charge + chargeGain);
  const bonusTiers = getBonusTiers(cabinetId);
  const feature = Boolean(bonusTiers && !bonus.pendingPrize && chargeAfter >= 4);
  return {
    id: `round-${cabinetId}-${sequence}`,
    cabinetId,
    sequence,
    grid: grid.id,
    bet: stake,
    useTicket,
    modifier,
    chargeBefore: bonus.charge,
    chargeAfter,
    streakBefore: bonus.streak,
    streakAfter: result.baseAward ? bonus.streak + 1 : 0,
    ...result,
    goldenEgg: eggForRound(result.goldenEgg, feature),
    baseAward: result.baseAward + heroBonusAward,
    heroAffinity,
    heroBonusAward,
    progressiveHit,
    feature,
    phase: 'committed',
  };
}

export function commitRound(save, round, selectedBet = save.cabinets[round.cabinetId]?.bet ?? 10) {
  if (
    save.pendingRound ||
    save.bonuses[round.cabinetId]?.pendingPrize ||
    save.settledAwards.includes(`award-${round.id}`) ||
    round.id !== `round-${round.cabinetId}-${round.sequence}`
  ) {
    throw new Error('Round state changed. Restore the saved game before spinning again.');
  }
  const next = structuredClone(save);
  if (round.useTicket && next.tickets < 1) throw new Error('That Spin Ticket is no longer available.');
  next.cabinets[round.cabinetId] = { ...next.cabinets[round.cabinetId], nextSequence: round.sequence + 1, bet: selectedBet };
  delete next.cabinets[round.cabinetId].modifier;
  delete next.cabinets[round.cabinetId].placedWildCol;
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
  save.progressives ??= { ...DEFAULT_PROGRESSIVES };
  if (CABINETS[round.cabinetId]?.subtype === 3) {
    save.progressives.minor += JACKPOT_STEP.minor;
    save.progressives.major += JACKPOT_STEP.major;
    save.progressives.grand += JACKPOT_STEP.grand;
  }
  const tierStep = save.settings.bonusIntensity === 'quick' ? 2 : 1;
  bonus.charge = Math.min(4, bonus.charge + (previousStreak ? 2 : 1) * tierStep);
  if (CABINETS[round.cabinetId]?.isTennesseeTheme) {
    const cab = save.cabinets[round.cabinetId] ?? {};
    const defaultFloor = CABINETS[round.cabinetId]?.encoreShowcase ? 2 : 0;
    save.cabinets[round.cabinetId] = {
      ...cab,
      storySpins: (cab.storySpins ?? 0) + 1,
      stageLevel: Math.max(defaultFloor, bonus.tier >= 4 ? 3 : bonus.tier >= 2 ? 2 : bonus.tier >= 1 ? 1 : (cab.stageLevel ?? 0)),
    };
    if (round.goldenEgg && !cab.pendingEgg) {
      save.cabinets[round.cabinetId].pendingEgg = {
        ...round.goldenEgg,
        id: `egg-${round.id}`,
        roundId: round.id,
        phase: 'committed',
      };
    }
  }
  if (round.feature) {
    const tierIndex = nextBonusTier(bonus) - 1;
    const tierDef = getBonusTiers(round.cabinetId)?.[tierIndex];
    const title = tierDef?.title ?? CORE_FEATURES[round.cabinetId][tierIndex][0];
    const first = tierDef?.first ?? CORE_FEATURES[round.cabinetId][tierIndex][1];
    const second = tierDef?.second ?? CORE_FEATURES[round.cabinetId][tierIndex][2];
    const effect = tierDef?.effect ?? CORE_FEATURES[round.cabinetId][tierIndex][3];
    const baseAmount = PRIZE_LADDER[tierIndex].prize;
    const streakBonus = Math.min(bonus.streak, 4) * 15;
    const amount = baseAmount + streakBonus;
    const options = buildBonusOptions(tierDef, first, second, effect, amount, tierIndex, round.id);
    bonus.pendingPrize = {
      id: `feature-${round.id}`,
      tier: tierIndex + 1,
      title,
      mechanic: tierDef?.mechanic ?? 'portholes',
      seed: hash32(`bonus:${round.id}`),
      amount,
      streakBonus,
      grid: round.grid,
      options,
      phase: 'committed',
    };
  }
  save.pendingRound = round;
}

function buildBonusOptions(tierDef, first, second, effect, amount, tierIndex, roundId) {
  if ((tierDef?.mechanic === 'wheel' || tierDef?.mechanic === 'grand_wheel') && Array.isArray(tierDef.wedges)) {
    return tierDef.wedges.map(w => ({ label: w.label, amount: w.amount, effect: w.effect ?? undefined }));
  }
  if (tierDef?.mechanic === 'pattern_select' && Array.isArray(tierDef.patterns)) {
    return tierDef.patterns.map(p => ({ label: p.label, amount: p.amount, effect: p.effect }));
  }
  if (tierDef?.mechanic === 'drop_side' && Array.isArray(tierDef.sides)) {
    return tierDef.sides.map(s => ({ label: s.label, amount: s.amount, effect: s.effect ?? undefined }));
  }
  if (tierDef?.mechanic === 'route_choice' && Array.isArray(tierDef.routes)) {
    return tierDef.routes.map(r => ({ label: r.label, amount: r.amount, effect: r.effect }));
  }
  if (tierDef?.mechanic === 'pattern_vs_wild' && Array.isArray(tierDef.cards)) {
    return tierDef.cards.map(c => ({ label: c.label, amount: c.amount, effect: c.effect }));
  }
  const options = [
    { label: first, amount: amount + 25 * (tierIndex + 1) },
    { label: second, amount, effect },
  ];
  if (hash32(roundId) % 2) options.reverse();
  return options;
}

export function settleRound(save, roundId = save.pendingRound?.id) {
  const round = save.pendingRound;
  if (!round || round.id !== roundId) return save;
  const next = structuredClone(save);
  const awardId = `award-${round.id}`;
  if (!next.settledAwards.includes(awardId)) {
    next.credits += round.baseAward;
    if (round.progressiveHit?.amount > 0) {
      next.credits += round.progressiveHit.amount;
      next.progressives ??= { ...DEFAULT_PROGRESSIVES };
      next.progressives[round.progressiveHit.tier] = DEFAULT_PROGRESSIVES[round.progressiveHit.tier];
    }
    next.settledAwards.push(awardId);
  }
  next.pendingRound = null;
  persistSave(next, save);
  return Object.assign(save, next);
}

// These bonuses print a fixed amount on each choice, so the streak boost is paid on top of it.
// Every other bonus already has the streak inside its amounts.
const FIXED_AMOUNT_MECHANICS = ['wheel', 'grand_wheel', 'pattern_select', 'drop_side', 'route_choice', 'pattern_vs_wild'];

export function getStreakOnTop(prize) {
  if (!FIXED_AMOUNT_MECHANICS.includes(prize.mechanic)) return 0;
  // Grand wheels saved by older versions hold two options that already include the streak.
  if (prize.mechanic === 'grand_wheel' && prize.options?.length === 2) return 0;
  return prize.streakBonus ?? 0;
}

export function revealBonus(save, cabinetId, choice = null, extra = {}) {
  if (save.pendingRound?.cabinetId === cabinetId) return null;
  const next = structuredClone(save);
  const bonus = next.bonuses[cabinetId];
  const prize = bonus?.pendingPrize;
  if (!prize) return null;
  const awardId = `award-${prize.id}`;
  if (choice !== null && (!Number.isInteger(choice) || !prize.options?.[choice])) return null;
  const selected = choice !== null ? prize.options?.[choice] : null;
  // Playing a bonus never pays less than the guaranteed base shown on its card.
  let amount = selected ? Math.max(prize.amount, selected.amount + getStreakOnTop(prize)) : prize.amount;
  let effect = selected?.effect ?? (extra.fallbackEffect ?? null);
  // Older saves stored a plain wild here, which ignores the reel the player tapped.
  if (effect === 'wild' && Number.isInteger(extra.placedWildCol)) effect = 'section_wild';
  if (Number.isSafeInteger(extra.bonusCredits) && extra.bonusCredits > 0) {
    amount += Math.min(extra.bonusCredits, 500);
  }
  if (!next.settledAwards.includes(awardId)) {
    next.credits += amount;
    if (effect === 'ticket') next.tickets++;
    else if (effect) {
      next.cabinets[cabinetId] ??= { nextSequence: 1, bet: 10 };
      next.cabinets[cabinetId].modifier = effect;
      if (Number.isInteger(extra.placedWildCol)) {
        next.cabinets[cabinetId].placedWildCol = extra.placedWildCol;
      }
    }
    next.settledAwards.push(awardId);
  }
  if (bonus.tier >= 5) bonus.laps = (bonus.laps ?? 0) + 1;
  else bonus.tier = Math.max(bonus.tier, prize.tier);
  if (bonus.tier >= 3) next.vipUnlocked = true;
  bonus.charge = 0;
  bonus.pendingPrize = null;
  if (CABINETS[cabinetId]?.isTennesseeTheme) {
    next.cabinets[cabinetId] ??= { nextSequence: 1, bet: 10 };
    const defaultFloor = CABINETS[cabinetId]?.encoreShowcase ? 2 : 0;
    next.cabinets[cabinetId].stageLevel = Math.max(defaultFloor, bonus.tier >= 4 ? 3 : bonus.tier >= 2 ? 2 : bonus.tier >= 1 ? 1 : 0);
  }
  next.discovered = [...new Set([...next.discovered, `tier-${prize.tier}`])];
  persistSave(next, save);
  Object.assign(save, next);
  return { tier: prize.tier, amount, cabinetId, effect, title: prize.title, streakBonus: prize.streakBonus ?? 0 };
}

export function revealGoldenEgg(save, cabinetId = 'tennessee') {
  if (save.pendingRound?.cabinetId === cabinetId) return null;
  const egg = save.cabinets[cabinetId]?.pendingEgg;
  if (!egg) return null;
  const next = structuredClone(save);
  const awardId = `award-${egg.id}`;
  if (!next.settledAwards.includes(awardId)) {
    next.credits += egg.amount ?? 0;
    if (egg.rewardType === 'ticket') next.tickets++;
    else if (egg.rewardType === 'double') {
      next.cabinets[cabinetId].modifier = 'double';
    } else if (egg.rewardType === 'charge') {
      next.bonuses[cabinetId].charge = Math.min(4, next.bonuses[cabinetId].charge + 1);
    }
    next.settledAwards.push(awardId);
  }
  delete next.cabinets[cabinetId].pendingEgg;
  persistSave(next, save);
  Object.assign(save, next);
  return egg;
}

export function completeTennesseeStory(save, path, choiceId = null, cabinetId = 'tennessee') {
  const cab = save.cabinets[cabinetId];
  if (!cab || (cab.storySpins ?? 0) < 5 || cab.storyComplete || !['active', 'passive'].includes(path)) return false;
  const next = structuredClone(save);
  next.cabinets[cabinetId].storyComplete = true;
  next.cabinets[cabinetId].storyPath = path;
  next.cabinets[cabinetId].storyChoice = choiceId;
  next.discovered = [...new Set([...next.discovered, 'tennessee-storybook-page'])];
  persistSave(next, save);
  Object.assign(save, next);
  return true;
}

export function nextStory(save) {
  const index = save.storyPath.length;
  if (index >= STORY.length) return null;
  return { ...STORY[index], index, ready: !save.pendingRound && save.storyPoints >= (index + 1) * 5 };
}

export function completeStory(save, chapterId, path, contactId = null) {
  const chapter = nextStory(save);
  if (!chapter?.ready || chapter.id !== chapterId || !['active', 'passive'].includes(path)) return false;
  const next = {
    ...save,
    storyPath: [...save.storyPath, path],
    storyContact: contactId ?? save.storyContact ?? null,
  };
  persistSave(next, save);
  Object.assign(save, next);
  return true;
}

// Preserved as an explicit helper for tests/legacy callers, NOT called on normal cabinet exit
// so players never lose an earned interactive bonus when stepping back to the floor.
export function settleBonusForReturn(save, cabinetId) {
  const reward = revealBonus(save, cabinetId);
  return reward && { tier: reward.tier, amount: reward.amount };
}

export function simulate(cabinetId, spins = 100_000, bet = 10, profile = 'easy', creditRisk = 'virtual', gridId = 'classic') {
  const cabinet = CABINETS[cabinetId];
  let hits = 0;
  let payout = 0;
  let wins = 0;
  let scatters = 0;
  let cascades = 0;
  for (let spin = 0; spin < spins; spin++) {
    const seed = hash32(`${cabinetId}:${spin}:simulation`);
    const res = outcome(cabinet, GRIDS[gridId], seed, creditRisk === 'free' ? 10 : bet, profile);
    if (res.baseAward) hits++;
    if (res.baseAward > (creditRisk === 'free' ? 0 : bet)) wins++;
    if (res.scatterAward > 0) scatters++;
    if (res.cascade?.amount > 0) cascades++;
    payout += res.baseAward;
  }
  const totalStake = spins * (creditRisk === 'free' ? 0 : bet);
  return {
    spins,
    hitRate: hits / spins,
    netWinRate: wins / spins,
    scatterRate: scatters / spins,
    cascadeRate: cascades / spins,
    returnRate: totalStake ? payout / totalStake : null,
    averagePayout: payout / spins,
    averageNet: payout / spins - (creditRisk === 'free' ? 0 : bet),
    profile,
    creditRisk,
  };
}
