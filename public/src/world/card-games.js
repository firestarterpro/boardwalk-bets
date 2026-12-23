// Card rules only: no screen, no save. Blackjack and five-card draw both deal from one honest 52-card
// deck, and the cards decide the result, never the other way around.

export const SUITS = ['♠', '♥', '♦', '♣'];
export const isRedSuit = suit => suit === 1 || suit === 2;
export const rankLabel = rank => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[rank] ?? String(rank));
const RANK_NAMES = { 11: 'Jack', 12: 'Queen', 13: 'King', 14: 'Ace' };
export const cardName = ({ rank, suit }) => `${RANK_NAMES[rank] ?? rank} of ${['Spades', 'Hearts', 'Diamonds', 'Clubs'][suit]}`;

export function shuffledDeck(random = Math.random) {
  const deck = Array.from({ length: 52 }, (_, i) => ({ rank: 2 + (i % 13), suit: Math.floor(i / 13) }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// ── Blackjack ────────────────────────────────────────────────────────────────
export function handTotal(cards) {
  let total = 0;
  let aces = 0;
  for (const { rank } of cards) {
    total += rank === 14 ? 11 : Math.min(10, rank);
    if (rank === 14) aces++;
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }
  return { total, soft: aces > 0 };
}

export const isBlackjack = cards => cards.length === 2 && handTotal(cards).total === 21;

// The dealer stands on every 17
export function playDealer(cards, deck) {
  while (handTotal(cards).total < 17) cards.push(deck.pop());
  return cards;
}

// Bread handed back for a stake, stake included: 0 loses it, 1 returns it, 2 pays even money, 2.5 pays 3 to 2
export function blackjackResult(player, dealer) {
  const mine = handTotal(player).total;
  const house = handTotal(dealer).total;
  if (mine > 21) return { outcome: 'bust', returns: 0 };
  if (isBlackjack(player)) return isBlackjack(dealer) ? { outcome: 'push', returns: 1 } : { outcome: 'blackjack', returns: 2.5 };
  if (isBlackjack(dealer)) return { outcome: 'lose', returns: 0 };
  if (house > 21 || mine > house) return { outcome: 'win', returns: 2 };
  return mine === house ? { outcome: 'push', returns: 1 } : { outcome: 'lose', returns: 0 };
}

// ── Five-card draw ───────────────────────────────────────────────────────────
export const POKER_HANDS = [
  { name: 'High card', returns: 2 },
  { name: 'A pair', returns: 2 },
  { name: 'Two pair', returns: 2 },
  { name: 'Three of a kind', returns: 2 },
  { name: 'A straight', returns: 3 },
  { name: 'A flush', returns: 4 },
  { name: 'A full house', returns: 5 },
  { name: 'Four of a kind', returns: 10 },
  { name: 'A straight flush', returns: 20 },
];

function rankGroups(cards) {
  const counts = new Map();
  for (const { rank } of cards) counts.set(rank, (counts.get(rank) ?? 0) + 1);
  return [...counts].map(([rank, count]) => ({ rank, count })).sort((a, b) => b.count - a.count || b.rank - a.rank);
}

export function pokerScore(cards) {
  const groups = rankGroups(cards);
  const ranks = groups.map(group => group.rank);
  const flush = cards.every(card => card.suit === cards[0].suit);
  let straightHigh = 0;
  if (groups.length === 5) {
    if (ranks[0] - ranks[4] === 4) straightHigh = ranks[0];
    else if (ranks[0] === 14 && ranks[1] === 5) straightHigh = 5; // A-2-3-4-5
  }
  const [first, second] = groups;
  let level = 0;
  if (straightHigh && flush) level = 8;
  else if (first.count === 4) level = 7;
  else if (first.count === 3 && second.count === 2) level = 6;
  else if (flush) level = 5;
  else if (straightHigh) level = 4;
  else if (first.count === 3) level = 3;
  else if (first.count === 2 && second.count === 2) level = 2;
  else if (first.count === 2) level = 1;
  return { level, tiebreak: straightHigh ? [straightHigh] : ranks };
}

export function comparePoker(a, b) {
  if (a.level !== b.level) return a.level - b.level;
  for (let i = 0; i < a.tiebreak.length; i++) {
    if (a.tiebreak[i] !== b.tiebreak[i]) return a.tiebreak[i] - b.tiebreak[i];
  }
  return 0;
}

// Which cards the house keeps: anything paired or made, four to a flush, or its two highest
export function houseHolds(cards) {
  const { level } = pokerScore(cards);
  if (level >= 4 && level !== 7) return cards.map(() => true);
  if (level > 0) {
    const paired = new Set(rankGroups(cards).filter(group => group.count > 1).map(group => group.rank));
    return cards.map(card => paired.has(card.rank));
  }
  for (let suit = 0; suit < 4; suit++) {
    if (cards.filter(card => card.suit === suit).length === 4) return cards.map(card => card.suit === suit);
  }
  const top = cards.map(card => card.rank).sort((a, b) => b - a).slice(0, 2);
  return cards.map(card => top.includes(card.rank));
}

export const drawCards = (cards, holds, deck) => cards.map((card, i) => (holds[i] ? card : deck.pop()));

export function pokerResult(player, house) {
  const mine = pokerScore(player);
  const theirs = pokerScore(house);
  const diff = comparePoker(mine, theirs);
  const outcome = diff > 0 ? 'win' : diff < 0 ? 'lose' : 'push';
  return { outcome, returns: diff > 0 ? POKER_HANDS[mine.level].returns : diff < 0 ? 0 : 1, mine, theirs };
}
