// The ship's bars: order a drink with Bread, hear a toast and get one useful tip.
import { playSound } from '../audio/audio.js';
import { playVoice } from '../audio/voice.js';
import { CABINETS, nextStory } from '../core/game.js';
import { VENUES } from '../core/content.js';

export const BARS = {
  seafarer: {
    bartenderId: 'bongo-benny',
    greeting: 'Pull up a stool, baby! What are we pouring?',
    drinks: [
      { name: 'Lighthouse Fizz', icon: '🍋', price: 8, toast: 'Bright as the beacon. Cheers!' },
      { name: 'Coconut Commodore', icon: '🥥', price: 12, toast: 'Smooth sailing in a glass!' },
      { name: 'Double Espresso Chop', icon: '☕', price: 10, toast: 'That one will keep the reels awake!' },
    ],
  },
  vault: {
    bartenderId: 'top-shelf-teddy',
    greeting: 'Evening. The good glasses are out tonight.',
    drinks: [
      { name: 'Velvet Cherry Sour', icon: '🍒', price: 15, toast: 'Smooth as the curtains. Cheers!' },
      { name: 'Midnight Ginger', icon: '🌙', price: 12, toast: 'A little spark for the late show!' },
      { name: 'Golden Slipper', icon: '🍍', price: 18, toast: 'Only the regulars know that one!' },
    ],
  },
};

const HOUSE_TIPS = [
  'Every machine and table can be played free. You never have to spend your Bread.',
  'At blackjack, the dealer has to stop at 17. If you have 17 or more, standing is usually the smart play.',
  'At the poker table, a flush or better also earns you a Spin Ticket.',
  'Win a Funk Brawl and your next bonus starts halfway charged.',
  'At poker, keep a pair and draw three. It beats chasing a miracle.',
];

// What is most useful to hear right now: a waiting bonus, then the story, then house wisdom
export function bartenderTip(save, turn = 0) {
  const tips = [];
  const waiting = Object.keys(CABINETS).find(id => save.bonuses?.[id]?.pendingPrize);
  if (waiting) tips.push(`You left a bonus waiting on ${CABINETS[waiting].title}. Go claim it!`);
  const chapter = nextStory(save);
  if (chapter) {
    const place = chapter.scene === 'corridor' ? 'in the ship’s corridors' : `at the ${VENUES[chapter.scene].name}`;
    const title = chapter.title.split(' · ').pop();
    tips.push(chapter.ready
      ? `Word is the next clue, “${title}”, is ${place}.`
      : `Play a few more spins and the next clue, “${title}”, will turn up ${place}.`);
  }
  if (!save.vipUnlocked) tips.push('Kung-Fu Carl guards the Velvet Vault. Beat him, or play a Tier 3 bonus, and the door opens.');
  tips.push(HOUSE_TIPS[turn % HOUSE_TIPS.length]);
  return tips[turn % tips.length];
}

export function openBar({ bar, title, bartender, getSave, commit, openModal, closeModal, onUpdate, onProfile }) {
  let turn = 0;
  const { drinks, greeting } = BARS[bar];
  openModal(title, `
    <div class="bar-host"><img src="${bartender.portraitSrc}" alt=""><div><strong>${bartender.name}</strong><p id="bar-line" class="modal-lede" aria-live="polite">“${greeting}”</p></div></div>
    <div id="bar-menu" class="bar-menu"></div>`, [
    { label: 'Leave the bar', className: 'quiet-button', run: closeModal },
    { label: `About ${bartender.name}`, className: 'quiet-button', run: onProfile },
  ], 'THE BAR IS OPEN');
  const menu = document.getElementById('bar-menu');
  const line = document.getElementById('bar-line');
  const say = text => { line.textContent = `“${text}”`; };
  const paint = (focusIndex = 0) => {
    const { credits } = getSave();
    menu.innerHTML = drinks.map((drink, i) => `<button type="button" class="modal-button" data-drink="${i}" ${credits < drink.price ? 'disabled' : ''}><span aria-hidden="true">${drink.icon}</span> ${drink.name} <small>${drink.price} Bread</small></button>`).join('')
      + '<button type="button" class="modal-button" data-chat><span aria-hidden="true">💬</span> Water and a chat <small>Free</small></button>';
    menu.querySelectorAll('[data-drink]').forEach(button => button.addEventListener('click', () => {
      const drink = drinks[button.dataset.drink];
      const next = structuredClone(getSave());
      if (next.credits < drink.price) return;
      next.credits -= drink.price;
      if (!commit(next)) return;
      onUpdate();
      playSound('objectReveal', next.settings);
      say(`${drink.toast} ${bartenderTip(next, turn++)}`);
      paint(Number(button.dataset.drink));
    }));
    menu.querySelector('[data-chat]').addEventListener('click', () => {
      playSound('uiClick', getSave().settings);
      say(HOUSE_TIPS[turn++ % HOUSE_TIPS.length]);
    });
    const target = [...menu.children].find((button, i) => i === focusIndex && !button.disabled) ?? menu.lastElementChild;
    target.focus({ preventScroll: true });
  };
  playVoice('hello', getSave().settings, { character: bartender.id });
  paint();
}
