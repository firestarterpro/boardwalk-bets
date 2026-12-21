// The Christmas card, shown once per device before the main menu.
// EDIT THE WORDS HERE. Each line in `lines` is one paragraph.
const CARD = {
  top: 'MERRY CHRISTMAS',
  title: 'Mom, this one’s for you',
  lines: [
    'I got you a whole casino ship. The S.S. Golden Groove is tied up at the boardwalk, and all 22 slot machines are waiting for you.',
    'Nothing in here costs a penny. Walk around, play whatever looks fun, and find out who stole the groove.',
    'Your game saves by itself, so stop whenever you like. It will be right where you left it.',
  ],
  sign: 'With all my love',
  button: 'Come aboard',
};

// Kept apart from the game save, so importing or restarting a game never touches it.
const SEEN_KEY = 'boardwalk-dynamite-welcome-seen';

const remember = {
  seen() { try { return localStorage.getItem(SEEN_KEY) === '1'; } catch { return false; } },
  set(value) { try { value ? localStorage.setItem(SEEN_KEY, '1') : localStorage.removeItem(SEEN_KEY); } catch { /* the card simply shows again next time */ } },
};

// Opening the site once with ?card=1 previews the card and leaves it waiting for the next normal launch.
export function maybeShowWelcome() {
  const preview = new URLSearchParams(location.search).has('card');
  const card = document.getElementById('welcome-card');
  if (!card || (!preview && remember.seen())) return Promise.resolve();

  const paragraph = text => Object.assign(document.createElement('p'), { textContent: text });
  card.querySelector('.eyebrow').textContent = CARD.top;
  card.querySelector('#welcome-title').textContent = CARD.title;
  card.querySelector('.welcome-text').replaceChildren(...CARD.lines.map(paragraph));
  card.querySelector('.welcome-sign').textContent = CARD.sign;
  const button = card.querySelector('#welcome-go');
  button.textContent = CARD.button;
  card.classList.remove('hidden');
  button.focus({ preventScroll: true });

  return new Promise(resolve => {
    const onKey = event => {
      // Nothing behind the card may react to keys while it is open.
      event.stopImmediatePropagation();
      if (event.key === 'Tab') event.preventDefault();
      if (event.key === 'Escape') close();
    };
    const close = () => {
      window.removeEventListener('keydown', onKey, true);
      button.removeEventListener('click', close);
      card.classList.add('hidden');
      remember.set(!preview);
      resolve();
    };
    window.addEventListener('keydown', onKey, true);
    button.addEventListener('click', close);
  });
}
