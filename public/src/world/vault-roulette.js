// The Velvet Vault's roulette: one big wheel standing in the room itself, with a slim bet bar under the
// picture. The winning number is drawn first and saved, then the ball is steered into its pocket.
import { playSound } from '../audio/audio.js';

export const ROULETTE_RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export const rouletteHistory = []; // newest first, shared by every roulette table on the ship
const WHEEL_ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
export const VAULT_WHEEL = { x: 9, y: 7.05, r: 2.05 }; // in room tiles

const TAU = Math.PI * 2;
const POCKET = TAU / 37;
const pocketAngle = number => WHEEL_ORDER.indexOf(number) * POCKET - Math.PI / 2;
const colorOf = number => number === 0 ? 'green' : ROULETTE_RED.has(number) ? 'red' : 'black';
const FILL = { green: '#137a3c', red: '#b01e28', black: '#17171c' };
const SPIN_MS = 3600;

const MAIN_BETS = [['red', 'Red'], ['black', 'Black'], ['odd', 'Odd'], ['even', 'Even']];
const MORE_BETS = [['low', '1–18'], ['high', '19–36'], ['d1', '1st 12'], ['d2', '2nd 12'], ['d3', '3rd 12']];
const CHIPS = [0, 25, 50, 100];

const PATRON_LINES = [
  ['Black feels hot!', 'Come on 17!', 'High roller mood!'],
  ['Red all the way!', 'Lucky spin, baby!', 'Oh, I like this wheel!'],
  ['1st 12, let’s roll!', 'Don’t blink now!', 'Speakeasy magic!'],
];
// Each guest's words open away from the wheel, and all of them stand well below the machines
const ACTORS = [
  { id: 'roulette-rita', walkSheet: 'roulette-rita', avatarIndex: 0, x: 9, y: 4.98, facing: 'down', side: 'above' },
  { id: 'dice-duke', walkSheet: 'dice-duke', avatarIndex: 1, x: 6.35, y: 7.3, facing: 'right', side: 'left' },
  { id: 'velvet-vanessa', walkSheet: 'velvet-vanessa', avatarIndex: 2, x: 11.65, y: 7.3, facing: 'left', side: 'right' },
  { id: 'lucky-larry', walkSheet: 'lucky-larry', avatarIndex: 3, x: 7.1, y: 9.45, facing: 'up', side: 'below' },
];

export function evalVaultBet(n, betType, straightNum) {
  if (betType === 'red') return { hit: ROULETTE_RED.has(n), mult: 2 };
  if (betType === 'black') return { hit: n > 0 && !ROULETTE_RED.has(n), mult: 2 };
  if (betType === 'even') return { hit: n > 0 && n % 2 === 0, mult: 2 };
  if (betType === 'odd') return { hit: n % 2 === 1, mult: 2 };
  if (betType === 'low') return { hit: n >= 1 && n <= 18, mult: 2 };
  if (betType === 'high') return { hit: n >= 19, mult: 2 };
  if (betType === 'd1') return { hit: n >= 1 && n <= 12, mult: 3 };
  if (betType === 'd2') return { hit: n >= 13 && n <= 24, mult: 3 };
  if (betType === 'd3') return { hit: n >= 25, mult: 3 };
  return { hit: n === straightNum, mult: 12 };
}

// Where the ball sits, from 0 (just thrown) to 1 (at rest). Exported so the resting pocket can be checked.
export function ballAt(progress, landed, wheelAngle, throwAngle = 0) {
  const ease = 1 - (1 - progress) ** 3;
  const rest = wheelAngle + pocketAngle(landed);
  const start = rest + TAU * 5 + ((((throwAngle - rest) % TAU) + TAU) % TAU);
  const drop = Math.max(0, (progress - 0.62) / 0.38);
  const bounce = drop > 0 && drop < 1 ? Math.abs(Math.sin(drop * Math.PI * 3)) * (1 - drop) * 0.07 : 0;
  return { angle: rest + (start - rest) * (1 - ease), radius: 0.84 - 0.29 * drop + bounce };
}

export function createVaultRoulette({ context, getSave, commit, onUpdate, onResize }) {
  const art = new window.Image();
  art.src = '/assets/world/roulette-wheel-pro.png';
  let wheel = null; // the finished wheel, painted once
  let wheelHasArt = false;

  const state = { open: false, zoom: 0 };
  let spin = null; // { from, startedAt, landed, throwAngle, tick, done }
  let wheelAngle = 0;
  let ball = { angle: pocketAngle(0), radius: 0.55 };
  let result = null; // { number, text, hit }
  let bet = 'red';
  let number = 7;
  let chip = 0;
  let more = false;
  let notice = '';
  let dealer = { text: '', until: 0 };
  const quotes = PATRON_LINES.map(() => ({ text: '', until: 0 }));
  const reduced = () => Boolean(getSave().settings.reducedMotion);

  function paintWheel() {
    const size = 1000;
    const c = size / 2;
    const r = size / 2 - 4;
    wheel = document.createElement('canvas');
    wheel.width = size;
    wheel.height = size;
    const ctx = wheel.getContext('2d');
    ctx.save();
    ctx.beginPath();
    ctx.arc(c, c, r, 0, TAU);
    ctx.clip();
    wheelHasArt = Boolean(art.complete && art.naturalWidth);
    if (wheelHasArt) {
      const s = r / 420; // the painted wheel is 420 px across from its centre at (513, 519)
      ctx.drawImage(art, c - 513 * s, c - 519 * s, art.naturalWidth * s, art.naturalHeight * s);
    } else {
      ctx.fillStyle = '#5a2415';
      ctx.fillRect(0, 0, size, size);
    }
    ctx.restore();
    const outer = r * 0.79;
    const inner = r * 0.445;
    WHEEL_ORDER.forEach((n, i) => {
      const mid = i * POCKET - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(c, c, outer, mid - POCKET / 2, mid + POCKET / 2);
      ctx.arc(c, c, inner, mid + POCKET / 2, mid - POCKET / 2, true);
      ctx.closePath();
      ctx.fillStyle = FILL[colorOf(n)];
      ctx.fill();
      ctx.strokeStyle = '#e2b75a';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.save();
      ctx.translate(c, c);
      ctx.rotate(mid + Math.PI / 2);
      ctx.fillStyle = '#fff8e4';
      ctx.font = '700 40px "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(n), 0, -r * 0.715);
      ctx.restore();
    });
    ctx.strokeStyle = '#f0cd76';
    ctx.lineWidth = 7;
    for (const ring of [outer, r * 0.645, inner]) {
      ctx.beginPath();
      ctx.arc(c, c, ring, 0, TAU);
      ctx.stroke();
    }
  }

  function step(timestamp) {
    if (!spin) return;
    const t = Math.max(0, Math.min(1, (timestamp - spin.startedAt) / (reduced() ? 150 : SPIN_MS)));
    wheelAngle = spin.from + TAU * 2.2 * (1 - (1 - t) ** 3);
    ball = ballAt(t, spin.landed, wheelAngle, spin.throwAngle);
    const tick = Math.floor((1 - (1 - t) ** 3) * 26);
    if (tick !== spin.tick && t < 1) {
      spin.tick = tick;
      playSound('wheelTick', getSave().settings);
    }
    if (t < 1) return;
    const { done } = spin;
    spin = null;
    wheelAngle %= TAU;
    ball.angle %= TAU;
    done();
  }

  function patronsSay(hit) {
    const until = performance.now() + 2800;
    quotes.forEach((quote, i) => {
      const lines = hit === null ? PATRON_LINES[i]
        : hit ? ['Nice hit!', 'Drinks on you!', 'What a spin!'] : ['Close one!', 'Next spin is ours!', 'Tough bounce!'];
      quote.text = hit === null ? lines[Math.floor(Math.random() * lines.length)] : lines[i];
      quote.until = until;
    });
  }

  function throwBall() {
    if (spin || !state.open) return;
    const save = getSave();
    if (chip > save.credits) {
      chip = 0;
      notice = 'Not enough Bread for that chip. Switched to Free.';
      paintBar();
      return;
    }
    const wager = chip;
    const landed = Math.floor(Math.random() * 37);
    const { hit, mult } = evalVaultBet(landed, bet, number);
    const payout = hit ? (wager > 0 ? wager * mult : 95) : (wager === 0 ? 15 : 0);
    const ticket = hit && (landed >= 28 || bet === 'straight') ? 1 : 0;
    const next = structuredClone(save);
    next.credits = next.credits - wager + payout;
    next.tickets += ticket;
    if (!commit(next)) return;
    result = null;
    notice = '';
    spin = {
      from: wheelAngle,
      startedAt: performance.now(),
      landed,
      throwAngle: ball.angle,
      tick: 0,
      done() {
        rouletteHistory.unshift(landed);
        rouletteHistory.length = Math.min(rouletteHistory.length, 20);
        result = { number: landed, hit, text: payout ? `+${payout} Bread${ticket ? ' +1 Ticket' : ''}` : 'Try again' };
        dealer = { text: `${colorOf(landed)[0].toUpperCase()}${colorOf(landed).slice(1)} ${landed}!`, until: performance.now() + 3500 };
        patronsSay(hit);
        playSound(hit ? 'winBig' : 'wheelLand', getSave().settings);
        onUpdate();
        paintBar();
      },
    };
    patronsSay(null);
    playSound('spinStart', save.settings);
    paintBar();
  }

  const bar = document.createElement('div');
  bar.id = 'vault-roulette-hud';
  bar.className = 'vault-bar hidden';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Roulette bets');

  const betName = () => bet === 'straight' ? `#${number}` : MORE_BETS.find(([id]) => id === bet)?.[1];

  function paintBar() {
    if (!state.open) return;
    const held = bar.contains(document.activeElement) ? document.activeElement.dataset.key : null;
    const { credits } = getSave();
    const betButton = ([id, label]) => `<button type="button" class="felt-btn ${id === 'red' || id === 'black' ? id : ''} ${bet === id ? 'selected' : ''}" data-key="${id}" data-bet="${id}" aria-pressed="${bet === id}">${label}</button>`;
    bar.innerHTML = `
      <div class="vault-row">
        ${more
    ? `<button type="button" class="felt-btn" data-key="more" aria-label="Back to colors">‹</button>${MORE_BETS.map(betButton).join('')}<label class="vault-number ${bet === 'straight' ? 'selected' : ''}"># <input type="number" inputmode="numeric" min="0" max="36" value="${number}" data-key="number" aria-label="Bet on one number, 0 to 36"></label>`
    : `${MAIN_BETS.map(betButton).join('')}<button type="button" class="felt-btn ${betName() ? 'selected' : ''}" data-key="more">${betName() ?? 'More'} ›</button>`}
        <button type="button" class="felt-btn vault-close" data-key="close" aria-label="Leave the wheel">✕</button>
      </div>
      <div class="vault-row">
        ${CHIPS.map(amount => `<button type="button" class="chip-btn ${chip === amount ? 'selected' : ''}" data-key="chip${amount}" data-chip="${amount}" aria-pressed="${chip === amount}" ${amount > credits ? 'disabled' : ''}>${amount || 'Free'}</button>`).join('')}
        <button type="button" class="spin-button vault-spin" data-key="spin" data-main ${spin ? 'disabled' : ''}>${spin ? 'SPINNING' : 'SPIN'}</button>
      </div>
      <p class="vault-notice ${notice ? '' : 'sr-only'}" aria-live="polite">${notice || (result ? `${colorOf(result.number)} ${result.number}. ${result.text}` : '')}</p>`;
    bar.querySelectorAll('[data-bet]').forEach(button => button.addEventListener('click', () => {
      bet = button.dataset.bet;
      paintBar();
    }));
    bar.querySelectorAll('[data-chip]').forEach(button => button.addEventListener('click', () => {
      chip = Number(button.dataset.chip);
      notice = '';
      paintBar();
    }));
    bar.querySelector('[data-key="more"]').addEventListener('click', () => {
      more = !more;
      paintBar();
    });
    // Typing must not rebuild the bar, or a tablet would drop its keyboard
    const input = bar.querySelector('[data-key="number"]');
    input?.addEventListener('input', () => {
      number = Math.max(0, Math.min(36, Math.floor(Number(input.value)) || 0));
      bet = 'straight';
      bar.querySelectorAll('[data-bet]').forEach(button => {
        button.classList.remove('selected');
        button.setAttribute('aria-pressed', 'false');
      });
      input.parentElement.classList.add('selected');
    });
    input?.addEventListener('change', () => { input.value = number; });
    bar.querySelector('[data-key="close"]').addEventListener('click', close);
    bar.querySelector('[data-key="spin"]').addEventListener('click', throwBall);
    if (held) bar.querySelector(`[data-key="${held}"]`)?.focus({ preventScroll: true });
  }

  function open() {
    if (state.open) return;
    state.open = true;
    const screen = document.getElementById('world-screen');
    screen.querySelector('.world-frame').after(bar);
    screen.classList.add('at-roulette');
    bar.classList.remove('hidden');
    dealer = { text: 'Place your bets!', until: performance.now() + 4000 };
    paintBar();
    bar.querySelector('[data-main]').focus({ preventScroll: true });
    onResize();
  }

  function close() {
    if (!state.open) return;
    state.open = false;
    bar.classList.add('hidden');
    document.getElementById('world-screen').classList.remove('at-roulette');
    onResize();
  }

  // Walking out mid-spin: the bet is already saved, so show its result now
  function leave() {
    close();
    if (!spin) return;
    const { landed, done } = spin;
    spin = null;
    ball = ballAt(1, landed, wheelAngle);
    done();
  }

  // While she plays, the camera leans in until the wheel and the people around it fill the view
  function view(rect, width, height, dtMs) {
    const goal = state.open ? 1 : 0;
    state.zoom = reduced() ? goal : state.zoom + (goal - state.zoom) * (1 - Math.exp(-dtMs / 140));
    if (Math.abs(goal - state.zoom) < 0.002) state.zoom = goal;
    if (!state.zoom) return rect;
    const close = Math.max(rect.unit, Math.min(width / 6, height / 5.9));
    const unit = rect.unit + (close - rect.unit) * state.zoom;
    const w = unit * 18;
    const h = unit * 12;
    const aim = (size, full, centreTile, from) => {
      const target = full <= size ? (size - full) / 2 : Math.min(0, Math.max(size - full, size / 2 - centreTile * unit));
      return from + (target - from) * state.zoom;
    };
    return { x: aim(width, w, VAULT_WHEEL.x, rect.x), y: aim(height, h, VAULT_WHEEL.y - 0.25, rect.y), w, h, unit };
  }

  function draw(rect, timestamp, isTarget) {
    step(timestamp);
    if (!wheel || (!wheelHasArt && art.complete && art.naturalWidth)) paintWheel();
    const x = rect.x + VAULT_WHEEL.x * rect.unit;
    const y = rect.y + VAULT_WHEEL.y * rect.unit;
    const r = VAULT_WHEEL.r * rect.unit;
    context.save();
    context.fillStyle = 'rgba(0, 0, 0, 0.42)';
    context.beginPath();
    context.ellipse(x, y + r * 0.07, r * 1.03, r * 1.02, 0, 0, TAU);
    context.fill();
    context.save();
    context.translate(x, y);
    context.rotate(wheelAngle);
    context.drawImage(wheel, -r, -r, r * 2, r * 2);
    context.restore();
    if (isTarget && !state.open) {
      context.strokeStyle = '#ffe082';
      context.lineWidth = 4;
      context.beginPath();
      context.arc(x, y, r + 2, 0, TAU);
      context.stroke();
    }
    context.fillStyle = '#fffef2';
    context.strokeStyle = '#3a2a10';
    context.lineWidth = 1;
    context.beginPath();
    context.arc(x + Math.cos(ball.angle) * ball.radius * r, y + Math.sin(ball.angle) * ball.radius * r, Math.max(3, r * 0.034), 0, TAU);
    context.fill();
    context.stroke();
    if (result && !spin) {
      context.fillStyle = FILL[colorOf(result.number)];
      context.strokeStyle = '#f7dc6f';
      context.lineWidth = Math.max(2, r * 0.02);
      context.beginPath();
      context.arc(x, y, r * 0.38, 0, TAU);
      context.fill();
      context.stroke();
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillStyle = '#fff';
      context.font = `800 ${Math.round(r * 0.32)}px "DM Sans", sans-serif`;
      context.fillText(String(result.number), x, y - r * 0.07);
      context.fillStyle = result.hit ? '#ffe89a' : '#f1e6d2';
      context.font = `700 ${Math.round(r * 0.095)}px "DM Sans", sans-serif`;
      context.fillText(result.text, x, y + r * 0.19, r * 0.7);
    } else if (!spin && state.open) {
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillStyle = 'rgba(20, 10, 8, 0.82)';
      context.beginPath();
      context.roundRect(x - r * 0.3, y - r * 0.09, r * 0.6, r * 0.18, r * 0.09);
      context.fill();
      context.fillStyle = '#ffe8a3';
      context.font = `800 ${Math.round(r * 0.09)}px "DM Sans", sans-serif`;
      context.fillText('TAP TO SPIN', x, y);
    }
    context.restore();
  }

  function drawBubbles(rect, heroId, viewWidth) {
    const now = performance.now();
    context.save();
    const size = Math.max(11, Math.min(15, Math.round(rect.unit * 0.2)));
    context.font = `700 ${size}px "DM Sans", sans-serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    ACTORS.forEach((actor, i) => {
      if (actor.id === heroId) return;
      const line = i === 0 ? (spin ? 'No more bets!' : now < dealer.until ? dealer.text : '') : (now < quotes[i - 1].until ? quotes[i - 1].text : '');
      if (!line) return;
      const w = context.measureText(line).width + 14;
      const h = size + 9;
      const px = rect.x + actor.x * rect.unit;
      const half = rect.unit * 0.45;
      let left = px - w / 2;
      if (actor.side === 'left') left = px + half - w;
      if (actor.side === 'right') left = px - half;
      left = Math.max(4, Math.min(viewWidth - w - 4, left));
      const top = rect.y + (actor.side === 'below' ? actor.y + 0.22 : actor.y - 1.24) * rect.unit - (actor.side === 'below' ? 0 : h);
      context.fillStyle = i === 0 ? 'rgba(38, 14, 24, 0.94)' : 'rgba(18, 22, 30, 0.92)';
      context.strokeStyle = i === 0 ? '#f7dc6f' : 'rgba(212, 169, 79, 0.6)';
      context.lineWidth = 1.25;
      context.beginPath();
      context.roundRect(left, top, w, h, 8);
      context.fill();
      context.stroke();
      context.fillStyle = i === 0 ? '#ffe8a3' : '#f4eee2';
      context.fillText(line, left + w / 2, top + h / 2 + 0.5);
    });
    context.restore();
  }

  return {
    isOpen: () => state.open,
    bar,
    actors: heroId => ACTORS.filter(actor => actor.id !== heroId), // she is not also standing by the wheel
    open,
    close,
    leave,
    view,
    draw,
    drawBubbles,
    spin: throwBall,
    isOnWheel: (gx, gy) => Math.hypot(gx - VAULT_WHEEL.x, gy - VAULT_WHEEL.y) <= VAULT_WHEEL.r,
  };
}
