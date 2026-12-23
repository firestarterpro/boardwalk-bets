// Keyboard control for whatever is on top: Tab and the arrows move the highlight and stay inside it,
// Enter or Space presses the highlighted button, and Enter with nothing highlighted presses the main one.
const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]';
const ARROW_KEYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

const focusables = root => [...root.querySelectorAll(FOCUSABLE)].filter(item => item.getClientRects().length);

function centre(item) {
  const box = item.getBoundingClientRect();
  return [box.left + box.width / 2, box.top + box.height / 2];
}

// The closest button that lies in the direction of the arrow
function inDirection(items, from, [dx, dy]) {
  const [fx, fy] = centre(from);
  let best = null;
  let bestScore = Infinity;
  for (const item of items) {
    if (item === from) continue;
    const [x, y] = centre(item);
    const along = (x - fx) * dx + (y - fy) * dy;
    const across = Math.abs((x - fx) * dy) + Math.abs((y - fy) * dx);
    if (along < 4) continue;
    const score = along + across * 2;
    if (score < bestScore) {
      best = item;
      bestScore = score;
    }
  }
  return best;
}

function nearestTo(items, [x, y]) {
  const far = item => Math.hypot(centre(item)[0] - x, centre(item)[1] - y);
  return items.reduce((best, item) => (!best || far(item) < far(best) ? item : best), null);
}

// getLayer returns { root, main, escape } for the top layer, or null to leave every key alone
export function installFocusNav(getLayer) {
  let last = null; // the button she was on, and where it was
  window.addEventListener('focusin', (event) => { last = { item: event.target, at: centre(event.target) }; }, true);
  window.addEventListener('pointerdown', () => document.body.classList.remove('kb-nav'), true);
  window.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const layer = getLayer();
    if (!layer?.root) return;
    const { key } = event;
    const claim = () => {
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    if (key === 'Escape' && layer.escape) {
      claim();
      if (!event.repeat) layer.escape();
      return;
    }
    const items = focusables(layer.root);
    let active = items.includes(document.activeElement) ? document.activeElement : null;
    // Puzzles redraw or switch off the button she just pressed. Carry on from that spot, not from the main button.
    if (!active && last && (!last.item.isConnected || (last.item.disabled && layer.root.contains(last.item)))) {
      active = nearestTo(items, last.at);
      active?.focus({ preventScroll: true });
      if (key === 'Enter' || key === ' ') {
        claim();
        return;
      }
    }
    if (key === 'Tab') {
      claim();
      document.body.classList.add('kb-nav');
      const step = event.shiftKey ? -1 : 1;
      const at = active ? items.indexOf(active) : (event.shiftKey ? 0 : -1);
      items[(at + step + items.length) % items.length]?.focus();
      return;
    }
    if (ARROW_KEYS[key]) {
      if (active?.matches('select, textarea, input:not([type="checkbox"]):not([type="file"])')) return; // it uses the arrows itself
      claim();
      document.body.classList.add('kb-nav');
      const next = active ? inDirection(items, active, ARROW_KEYS[key]) : layer.main ?? items[0];
      if (next) next.focus();
      else if (ARROW_KEYS[key][1]) (layer.root.querySelector('.modal-card') ?? layer.root).scrollBy({ top: ARROW_KEYS[key][1] * 80 });
      return;
    }
    if (key !== 'Enter' && key !== ' ') return;
    if (active) {
      // A held key must not press whatever the last press just opened
      if (event.repeat && active.matches('button, a')) claim();
      return;
    }
    claim();
    if (!event.repeat) layer.main?.click();
  }, true);
}
