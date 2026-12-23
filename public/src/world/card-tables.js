// The blackjack and poker tables. Nothing is charged until a hand is over, and the result is saved
// before it is shown, so a reload in the middle of a hand costs nothing.
import { playSound } from '../audio/audio.js';
import {
  POKER_HANDS,
  SUITS,
  blackjackResult,
  cardName,
  drawCards,
  handTotal,
  houseHolds,
  isBlackjack,
  isRedSuit,
  playDealer,
  pokerResult,
  pokerScore,
  rankLabel,
  shuffledDeck,
} from './card-games.js';

const CHIPS = [0, 25, 50, 100];
const HOUSE_STAKE = 10; // what a free hand is worth: it wins Bread but never loses any

const face = card => `<span>${rankLabel(card.rank)}</span><span>${SUITS[card.suit]}&#xFE0E;</span>`;
const cardHtml = (card, hidden = false) => hidden
  ? '<div class="play-card back" role="img" aria-label="Face-down card"></div>'
  : `<div class="play-card ${isRedSuit(card.suit) ? 'red' : ''}" role="img" aria-label="${cardName(card)}">${face(card)}</div>`;

function createTable({ title, kicker, rules, getSave, commit, openModal, closeModal, onLeave, onUpdate }) {
  let chip = 0;
  openModal(title, `<div class="card-table"><div id="card-felt"></div><p class="card-rules">${rules}</p></div>`, [], kicker);
  const felt = document.getElementById('card-felt');

  const table = {
    sound: kind => playSound(kind, getSave().settings),
    chip: () => chip,
    canCover: amount => getSave().credits >= amount,
    chips() {
      if (chip > getSave().credits) chip = 0;
      return `<div class="card-chips" role="group" aria-label="Your bet">${CHIPS.map(amount => `<button type="button" class="chip-btn ${chip === amount ? 'selected' : ''}" data-chip="${amount}" aria-pressed="${chip === amount}" ${amount > getSave().credits ? 'disabled' : ''}>${amount || 'Free'}</button>`).join('')}</div>`;
    },
    // Settles a finished hand. Returns the Bread gained or lost, or null when it could not be saved.
    settle(stake, returns, ticket) {
      onLeave(null);
      const change = stake > 0 ? Math.round(stake * returns) - stake : Math.max(0, Math.round(HOUSE_STAKE * returns) - HOUSE_STAKE);
      const next = structuredClone(getSave());
      next.credits = Math.max(0, next.credits + change);
      next.tickets += ticket;
      if (!commit(next)) return null;
      onUpdate();
      return change;
    },
    duringHand: onLeave,
    paint(html, actions, focusSelector = '[data-main]') {
      if (!felt.isConnected) return;
      felt.innerHTML = `${html}<div class="card-actions">${actions.map((action, i) => `<button type="button" class="${action.main ? 'spin-button' : 'modal-button'}" data-act="${i}" ${action.main ? 'data-main' : ''} ${action.disabled ? 'disabled' : ''}>${action.label}</button>`).join('')}</div>`;
      felt.querySelectorAll('[data-act]').forEach(button => button.addEventListener('click', actions[button.dataset.act].run));
      felt.querySelectorAll('[data-chip]').forEach(button => button.addEventListener('click', () => {
        chip = Number(button.dataset.chip);
        table.sound('uiClick');
        felt.querySelectorAll('[data-chip]').forEach(other => {
          other.classList.toggle('selected', other === button);
          other.setAttribute('aria-pressed', String(other === button));
        });
      }));
      felt.querySelector(focusSelector)?.focus({ preventScroll: true });
    },
    leave: { label: 'Leave table', run: closeModal },
  };
  return table;
}

const changeText = change => change > 0 ? `+${change} Bread` : change < 0 ? `${change} Bread` : 'No Bread lost';
const resultLine = (headline, change, ticket) => `<p class="card-result" aria-live="polite"><strong>${headline}</strong> ${change === null ? 'That hand could not be saved, so it did not count.' : `${changeText(change)}${ticket ? ' and a Spin Ticket' : ''}`}</p>`;

export function openBlackjack(options) {
  const table = createTable({
    ...options,
    rules: 'Get closer to 21 than the dealer without going over. Aces count 1 or 11. The dealer stands on 17. Blackjack pays 3 to 2. A free hand never costs Bread.',
  });
  let deck = [];
  let mine = [];
  let house = [];
  let stake = 0;

  const board = hideHole => `
    <div class="card-row"><small>Dealer${hideHole ? '' : ` · ${handTotal(house).total}`}</small><div>${house.map((card, i) => cardHtml(card, hideHole && i === 1)).join('')}</div></div>
    <div class="card-row"><small>You · ${handTotal(mine).total}</small><div>${mine.map(card => cardHtml(card)).join('')}</div></div>`;

  const finish = () => {
    if (handTotal(mine).total <= 21 && !isBlackjack(mine)) playDealer(house, deck);
    const { outcome, returns } = blackjackResult(mine, house);
    const ticket = outcome === 'blackjack' ? 1 : 0;
    const change = table.settle(stake, returns, ticket);
    table.sound(returns > 1 ? 'winSmall' : 'reelStop');
    const headline = {
      blackjack: 'Blackjack!',
      win: handTotal(house).total > 21 ? 'Dealer busts. You win!' : 'You win!',
      push: 'It’s a tie.',
      lose: 'Dealer wins.',
      bust: 'Over 21.',
    }[outcome];
    table.paint(board(false) + resultLine(headline, change, ticket) + table.chips(), [{ label: 'Deal again', main: true, run: deal }, table.leave]);
  };

  const hit = () => {
    mine.push(deck.pop());
    table.sound('reelTick');
    if (handTotal(mine).total >= 21) finish();
    else play();
  };
  const double = () => {
    stake *= 2;
    mine.push(deck.pop());
    finish();
  };
  function play() {
    const canDouble = mine.length === 2 && stake > 0 && table.canCover(stake * 2);
    table.paint(`${board(true)}<p class="card-result">${stake ? `Bet: ${stake} Bread` : 'Free hand'}</p>`, [
      { label: 'Hit', main: true, run: hit },
      { label: 'Stand', run: finish },
      ...(canDouble ? [{ label: 'Double', run: double }] : []),
    ]);
  }
  function deal() {
    stake = table.canCover(table.chip()) ? table.chip() : 0;
    deck = shuffledDeck();
    mine = [deck.pop(), deck.pop()];
    house = [deck.pop(), deck.pop()];
    table.sound('uiClick');
    if (isBlackjack(mine) || isBlackjack(house)) {
      finish();
      return;
    }
    table.duringHand(finish); // walking away counts as Stand
    play();
  }
  table.paint(`<p class="card-result"><strong>Pick your bet, then deal.</strong></p>${table.chips()}`, [{ label: 'Deal', main: true, run: deal }, table.leave]);
}

export function openFiveCardDraw(options) {
  const table = createTable({
    ...options,
    rules: 'Tap the cards you want to keep, then draw. Best hand wins double. A straight pays 3×, a flush 4×, a full house 5×, four of a kind 10×, a straight flush 20×. A free hand never costs Bread.',
  });
  let deck = [];
  let mine = [];
  let house = [];
  let holds = [];
  let stake = 0;
  const handName = cards => POKER_HANDS[pokerScore(cards).level].name;

  const board = (houseShown) => `
    <div class="card-row"><small>House${houseShown ? ` · ${handName(house)}` : ''}</small><div>${house.map(card => cardHtml(card, !houseShown)).join('')}</div></div>
    <div class="card-row"><small>You · ${handName(mine)}</small><div>${houseShown
      ? mine.map(card => cardHtml(card)).join('')
      : mine.map((card, i) => `<button type="button" class="play-card ${isRedSuit(card.suit) ? 'red' : ''} ${holds[i] ? 'held' : ''}" data-hold="${i}" aria-pressed="${holds[i]}" aria-label="Keep the ${cardName(card)}">${face(card)}<em>${holds[i] ? 'KEEP' : ''}</em></button>`).join('')}</div></div>`;

  const finish = () => {
    house = drawCards(house, houseHolds(house), deck);
    const { outcome, returns, mine: score } = pokerResult(mine, house);
    const ticket = outcome === 'win' && score.level >= 5 ? 1 : 0;
    const change = table.settle(stake, returns, ticket);
    table.sound(outcome === 'win' ? 'winSmall' : 'reelStop');
    const headline = outcome === 'win' ? `${handName(mine)} wins!` : outcome === 'push' ? 'It’s a tie.' : `The house wins with ${handName(house).toLowerCase()}.`;
    table.paint(board(true) + resultLine(headline, change, ticket) + table.chips(), [{ label: 'Deal again', main: true, run: deal }, table.leave]);
  };
  const draw = () => {
    mine = drawCards(mine, holds, deck);
    finish();
  };
  function choose(focusSelector) {
    const drawing = holds.filter(hold => !hold).length;
    table.paint(`${board(false)}<p class="card-result">${stake ? `Bet: ${stake} Bread` : 'Free hand'} · Tap the cards to keep</p>`, [
      { label: drawing ? `Draw ${drawing} card${drawing === 1 ? '' : 's'}` : 'Keep all five', main: true, run: draw },
    ], focusSelector);
    document.querySelectorAll('#card-felt [data-hold]').forEach(button => button.addEventListener('click', () => {
      holds[button.dataset.hold] = !holds[button.dataset.hold];
      table.sound('uiClick');
      choose(`[data-hold="${button.dataset.hold}"]`);
    }));
  }
  function deal() {
    stake = table.canCover(table.chip()) ? table.chip() : 0;
    deck = shuffledDeck();
    mine = deck.splice(-5);
    house = deck.splice(-5);
    holds = pokerScore(mine).level > 0 ? houseHolds(mine) : mine.map(() => false); // her pairs start kept
    table.sound('uiClick');
    table.duringHand(finish); // walking away keeps all five
    choose();
  }
  table.paint(`<p class="card-result"><strong>Pick your bet, then deal.</strong></p>${table.chips()}`, [{ label: 'Deal', main: true, run: deal }, table.leave]);
}
