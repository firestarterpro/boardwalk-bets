import { playVoice } from '../audio/voice.js';
import { setMusic } from '../audio/music.js';
import { playSound } from '../audio/audio.js';
import { persistSave } from '../core/storage.js';
import { renderCharacterPortraitSVG } from '../slots/symbols.js';
import { getPlayableHero } from '../world/heroes.js';

const FUNK_HITS = ['RIGHT ON!', 'SOLID!', 'OUTTA SIGHT!', 'DYN-O-MITE!', 'CAN YA DIG IT!', 'SUPERFLY!'];

// Data-driven signature moves & dialogue for every playable hero.
export const FIGHTER_SIGNATURES = Object.freeze({
  contender: { name: 'Boardwalk Uppercut', callout: 'BOARDWALK UPPERCUT!!', effect: 'flurry', damage: 22, color: '#f5b041', victoryLine: 'That’s how we keep the groove alive on the pier!', defeatLine: 'Good spar—next round is mine.' },
  tourist: { name: 'Flashbulb Pop', callout: 'SAY CHEESE—FLASH!!', effect: 'stun', damage: 17, color: '#fff3a1', victoryLine: 'Got the winning snapshot right there!', defeatLine: 'Wait—let me adjust my lens!' },
  businessman: { name: 'Hostile Takeover', callout: 'HOSTILE TAKEOVER!!', effect: 'armor_break', damage: 21, color: '#5dade2', victoryLine: 'Pleasure doing business with you. Next dividend: mine.', defeatLine: 'Back to the spreadsheet—rematch?' },
  'soccer-mom': { name: 'Whistle Blitz', callout: 'BLOW THE WHISTLE!!', effect: 'burst', damage: 20, color: '#58d68d', victoryLine: 'Hydrate up and we’ll run it back anytime!', defeatLine: 'Halftime! Grab some orange slices.' },
  nurse: { name: 'Vital Pulse', callout: 'STAT—VITAL PULSE!!', effect: 'heal', damage: 16, color: '#ec7063', victoryLine: 'Diagnosis: clean victory and steady hands.', defeatLine: 'Checking vitals—I’ll bounce right back.' },
  'slick-velvet': { name: 'Velvet Spin-Kick', callout: 'VELVET SPIN-KICK!!', effect: 'flurry', damage: 21, color: '#af7ac5', victoryLine: 'Smooth as silk, sharp as a vinyl needle.', defeatLine: 'Almost wrinkled the velvet! Run it back.' },
  'lady-starlight': { name: 'Disco Supernova', callout: 'DISCO SUPERNOVA!!', effect: 'burst', damage: 23, color: '#f7dc6f', victoryLine: 'Spotlight stays right where it belongs—on me!', defeatLine: 'Keep the mirrorball spinning, darling.' },
  'captain-thunder': { name: 'Thunder Clap', callout: 'THUNDER CLAP!!', effect: 'stun', damage: 22, color: '#3498db', victoryLine: 'All aboard the Victory Express!', defeatLine: 'Rough seas! Steady the helm.' },
  'foxy-circuit': { name: 'Tape-Spin Flurry', callout: 'REWIND & STRIKE!!', effect: 'counter_boost', damage: 19, color: '#eb984e', victoryLine: 'Fast-forward straight to the win column!', defeatLine: 'Tape jammed—give me one more take.' },
  'dj-smooth-t': { name: 'Bassline Drop', callout: 'DROP THE BASS!!', effect: 'armor_break', damage: 21, color: '#1abc9c', victoryLine: 'Feel that groove echo down the whole deck.', defeatLine: 'Needle skipped—let me spin it again.' },
  'velvet-vanessa': { name: 'Curtain Call', callout: 'CURTAIN CALL!!', effect: 'counter_boost', damage: 19, color: '#d98880', victoryLine: 'Standing ovation, darling. Take a bow.', defeatLine: 'Encore! I’m not leaving the stage yet.' },
  'sailor-sam': { name: 'Anchor Hook', callout: 'DROP THE ANCHOR!!', effect: 'stun', damage: 21, color: '#48c9b0', victoryLine: 'Smooth sailing all the way back to harbor!', defeatLine: 'Good squall—ready to chart another round.' },
  'lucky-larry': { name: 'Jackpot Jab', callout: 'JACKPOT JAB!!', effect: 'drain', damage: 18, color: '#f4d03f', victoryLine: 'Odds favored me from the opening bell!', defeatLine: 'House edge got me that time.' },
  'roulette-rita': { name: 'Wheel Whirl', callout: 'SPIN THE WHEEL!!', effect: 'burst', damage: 20, color: '#e74c3c', victoryLine: 'Red, black, or gold—it all lands on Rita!', defeatLine: 'One more spin and the table turns.' },
  'dice-duke': { name: 'High-Roller Slam', callout: 'SEVEN OUT—SLAM!!', effect: 'flurry', damage: 22, color: '#f39c12', victoryLine: 'Called the shot and rolled boxcars!', defeatLine: 'Snake eyes—pass me the dice for a rematch.' },
  'coin-charlie': { name: 'Silver Dollar Toss', callout: 'HEADS I WIN!!', effect: 'heal', damage: 18, color: '#bdc3c7', victoryLine: 'Every coin in the cup rings true!', defeatLine: 'Tails that time—flip again!' },
});

export function getFighterSignature(heroId) {
  const sig = FIGHTER_SIGNATURES[heroId] ?? FIGHTER_SIGNATURES.contender;
  return { ...sig, name: sig.name.trim() };
}

function safePortraitHtml(src, alt, cls = '') {
  const cleanAlt = String(alt ?? 'Fighter').replace(/"/g, '&quot;');
  const fallback = `<div class="brawl-fallback-avatar ${cls}" aria-label="${cleanAlt}">${cleanAlt.slice(0, 2).toUpperCase()}</div>`;
  if (!src) return fallback;
  return `<img class="brawl-cutout-img ${cls}" src="${src}" alt="${cleanAlt}" onerror="this.outerHTML='<div class=&quot;brawl-fallback-avatar ${cls}&quot;>${cleanAlt.slice(0, 2).toUpperCase()}</div>'">`;
}

// Normalize portrait facing direction toward the opponent using relative X positions.
function fighterSprite(visual, source, side) {
  const facesRight = /(?:tourist|businessman|soccer-mom|hero-nurse)/i.test(source ?? '');
  const flip = side === 'player' ? !facesRight : facesRight;
  return `<div class="fighter-sprite ${side} ${flip ? 'flip-body' : ''}" data-side="${side}" data-facing="${side === 'player' ? 'right' : 'left'}">
    <div class="brawl-hurtbox" aria-hidden="true"></div>
    <div class="brawl-hitbox" aria-hidden="true"></div>
    <div class="fighter-body">${visual}</div>
    <svg class="fighter-strike" viewBox="0 0 200 200" aria-hidden="true">
      <g class="strike-arm" stroke="#49302a" stroke-width="3" stroke-linejoin="round">
        <path d="M105 72 L139 65 L170 59 L175 76 L143 84 L110 89 Z" fill="#d59a4d"/>
        <path d="M166 58 Q173 49 182 53 L195 58 Q200 66 194 75 L177 80 L168 74 Z" fill="#c98960"/>
      </g>
      <g class="strike-leg" stroke="#49302a" stroke-width="3" stroke-linejoin="round">
        <path d="M100 121 L136 124 L173 111 L180 127 L141 143 L106 141 Z" fill="#556a87"/>
        <path d="M171 110 L184 106 L198 110 L198 120 L181 130 L174 126 Z" fill="#845333"/>
      </g>
    </svg>
  </div>`;
}

function strike(box, type) {
  const sprite = box?.querySelector?.('.fighter-sprite');
  if (!sprite) return;
  sprite.classList.remove('strike-punch', 'strike-kick', 'strike-special');
  void sprite.offsetWidth;
  const cls = type === 'special' ? 'strike-special' : type === 'kick' ? 'strike-kick' : 'strike-punch';
  sprite.classList.add(cls);
  clearTimeout(sprite.strikeTimer);
  sprite.strikeTimer = setTimeout(() => sprite.classList.remove('strike-punch', 'strike-kick', 'strike-special'), 320);
}

export function openLiveBrawl({ opponent, save, writeSave, onComplete, onUpdateWallet, artwork = null }) {
  const overlay = document.getElementById('brawl-overlay');
  if (!overlay) return;

  const touch = window.matchMedia('(pointer: coarse)').matches;
  const reducedMotion = Boolean(save.settings?.reducedMotion);
  const hero = getPlayableHero(save.settings?.avatarIndex ?? 0);
  const sig = getFighterSignature(hero.id);
  const perkId = hero.brawlPerk?.id ?? 'combo';
  const oppMaxHp = opponent.hp ?? 40;
  const playerMaxHp = perkId === 'vital' ? 52 : 42;
  const baseReward = opponent.reward ?? 50;
  const winBread = perkId === 'cashout' ? Math.round(baseReward * 1.35) : baseReward;

  let playerHp = playerMaxHp;
  let oppHp = oppMaxHp;
  let playerX = 0.22; // normalized arena position 0..1
  let oppX = 0.78;
  let roundTimeMs = 60000;
  let finisher = 0; // 0..100
  let combo = 0;
  let counterUntil = 0;
  let dodgeUntil = 0;
  let runBuffUntil = 0;
  let oppStunUntil = 0;
  let armorBreakUntil = 0;
  let attackCooldownUntil = 0;
  let aiState = 'idle'; // idle | telegraph
  let aiTimer = 1100;
  let paused = false;
  let ended = false;
  let rafId = 0;
  let lastTs = performance.now();

  const oppVisual = opponent.brawlCutoutSrc
    ? safePortraitHtml(opponent.brawlCutoutSrc, opponent.name, 'opponent')
    : renderCharacterPortraitSVG(opponent.npcRole ?? 'sports', artwork, opponent.portraitSrc ?? null).html;
  const playerVisual = safePortraitHtml(hero.brawlCutout || hero.portrait, hero.name, 'player');

  overlay.innerHTML = `
    <div class="brawl-card ${reducedMotion ? 'reduced' : ''}" role="document">
      <div class="brawl-header">
        <div>
          <p class="eyebrow">FUNK SHOWDOWN · ${opponent.style?.toUpperCase() ?? 'STREET BRAWL'} · ${sig.name.toUpperCase()}</p>
          <h2 class="brawl-title">${hero.name} vs. ${opponent.name}</h2>
          <small class="brawl-sub">${opponent.role} · KO Reward: +${winBread} Bread, +1 🎟 &amp; 🔥 Hot Hands</small>
        </div>
        <div class="brawl-header-actions">
          <div class="brawl-timer" id="brawl-timer" aria-label="Round timer">60</div>
          <button type="button" class="quiet-button brawl-btn-pause" id="brawl-pause" aria-label="Pause fight">⏸ PAUSE <kbd>P</kbd></button>
        </div>
      </div>

      <div class="brawl-callout hidden" id="brawl-callout" aria-live="assertive"></div>
      <div class="brawl-telegraph hidden" id="brawl-telegraph">⚠️ INCOMING: ${opponent.signatureMove ?? 'Big Swing'}!</div>

      <div class="brawl-arena" id="brawl-arena">
        <div class="brawl-fighter" id="brawl-player-box" style="left: 6%;">
          <div class="brawl-hp-wrap">
            <span>YOU</span>
            <div class="brawl-hp-bar"><div class="brawl-hp-fill player" id="brawl-player-hp" style="width:100%"></div></div>
            <strong id="brawl-player-hp-txt">${playerHp}/${playerMaxHp}</strong>
          </div>
          <div class="brawl-avatar">${fighterSprite(playerVisual, hero.brawlCutout, 'player')}</div>
          <span class="brawl-badge hidden" id="brawl-combo-badge">×0 COMBO</span>
        </div>

        <div class="brawl-center-fx" id="brawl-fx">
          <div class="brawl-floats" id="brawl-floats"></div>
        </div>

        <button type="button" class="brawl-fighter brawl-opp-target" id="brawl-opp-box" style="right: 6%;" title="Tap to punch!">
          <div class="brawl-hp-wrap">
            <span>${opponent.name.toUpperCase()}</span>
            <div class="brawl-hp-bar"><div class="brawl-hp-fill opp" id="brawl-opp-hp" style="width:100%"></div></div>
            <strong id="brawl-opp-hp-txt">${oppHp}/${oppMaxHp}</strong>
          </div>
          <div class="brawl-avatar">${fighterSprite(oppVisual, opponent.brawlCutoutSrc ?? opponent.portraitSrc, 'opponent')}</div>
          <span class="brawl-tap-hint">TAP TO STRIKE!</span>
        </button>

        <div class="brawl-pause-overlay hidden" id="brawl-pause-overlay">
          <h3>PAUSED</h3>
          <p>${hero.name} · Special: <strong>${sig.name}</strong></p>
          <div class="brawl-pause-buttons">
            <button type="button" class="spin-button" id="brawl-resume">▶ RESUME</button>
            <button type="button" class="quiet-button" id="brawl-retreat">↩ RETURN TO SHIP</button>
          </div>
        </div>
      </div>

      <div class="brawl-meter-row">
        <span>SPECIAL METER · ${sig.name.toUpperCase()}</span>
        <div class="brawl-meter-track"><div class="brawl-meter-fill" id="brawl-finisher-fill" style="width:0%;background:${sig.color}"></div></div>
        <strong id="brawl-finisher-pct">0%</strong>
      </div>

      <div class="brawl-controls-grid" aria-label="Fight controls">
        <button type="button" class="spin-button brawl-btn-punch" id="brawl-punch">🤜 PUNCH <kbd>Space</kbd></button>
        <button type="button" class="spin-button brawl-btn-kick" id="brawl-kick">🦵 KICK <kbd>K</kbd></button>
        <button type="button" class="bonus-button brawl-btn-dodge" id="brawl-dodge">🕶️ DODGE <kbd>D</kbd></button>
        <button type="button" class="bonus-button brawl-btn-run" id="brawl-run">💨 RUN <kbd>R</kbd></button>
        <button type="button" class="bonus-button brawl-btn-finisher" id="brawl-finisher" disabled style="--sig-color:${sig.color}">⚡ SPECIAL: ${sig.name.toUpperCase()} <kbd>F</kbd></button>
      </div>

      <p class="brawl-status" id="brawl-status" aria-live="polite">${touch
        ? `Tap PUNCH, KICK, or ${opponent.name}! DODGE when they wind up!`
        : `Space: Punch · K: Kick · Shift: Dodge · R: Run · F: Special · P: Pause`}</p>

      <div class="brawl-results hidden" id="brawl-results" role="region" aria-label="Fight results"></div>
    </div>
  `;
  overlay.classList.remove('hidden');
  setMusic('fight', '', 1, save.settings);
  playVoice('challenge', save.settings, { character: opponent.id, force: true });

  const pHpFill = overlay.querySelector('#brawl-player-hp');
  const pHpTxt = overlay.querySelector('#brawl-player-hp-txt');
  const oHpFill = overlay.querySelector('#brawl-opp-hp');
  const oHpTxt = overlay.querySelector('#brawl-opp-hp-txt');
  const finFill = overlay.querySelector('#brawl-finisher-fill');
  const finPct = overlay.querySelector('#brawl-finisher-pct');
  const finBtn = overlay.querySelector('#brawl-finisher');
  const timerEl = overlay.querySelector('#brawl-timer');
  const calloutEl = overlay.querySelector('#brawl-callout');
  const comboBadge = overlay.querySelector('#brawl-combo-badge');
  const telegraphEl = overlay.querySelector('#brawl-telegraph');
  const floatsEl = overlay.querySelector('#brawl-floats');
  const statusEl = overlay.querySelector('#brawl-status');
  const playerBox = overlay.querySelector('#brawl-player-box');
  const oppBox = overlay.querySelector('#brawl-opp-box');
  const pauseOverlay = overlay.querySelector('#brawl-pause-overlay');
  const resultsEl = overlay.querySelector('#brawl-results');

  function updateFacing() {
    const pSprite = playerBox.querySelector('.fighter-sprite');
    const oSprite = oppBox.querySelector('.fighter-sprite');
    if (pSprite) pSprite.dataset.facing = playerX <= oppX ? 'right' : 'left';
    if (oSprite) oSprite.dataset.facing = oppX >= playerX ? 'left' : 'right';
  }

  function showCallout(text, color = '#f5b041', ms = 1100) {
    calloutEl.textContent = text;
    calloutEl.style.borderColor = color;
    calloutEl.style.color = color;
    calloutEl.classList.remove('hidden');
    clearTimeout(calloutEl._timer);
    calloutEl._timer = setTimeout(() => calloutEl.classList.add('hidden'), reducedMotion ? 600 : ms);
  }

  function spawnFloat(text, kind = 'hit') {
    const span = document.createElement('span');
    span.className = `brawl-float-pill ${kind}`;
    span.textContent = text;
    while (floatsEl.childElementCount >= 3) floatsEl.firstElementChild.remove();
    floatsEl.append(span);
    window.setTimeout(() => span.remove(), 900);
  }

  function syncBars() {
    pHpFill.style.width = `${Math.max(0, Math.round((playerHp / playerMaxHp) * 100))}%`;
    pHpTxt.textContent = `${Math.max(0, playerHp)}/${playerMaxHp}`;
    oHpFill.style.width = `${Math.max(0, Math.round((oppHp / oppMaxHp) * 100))}%`;
    oHpTxt.textContent = `${Math.max(0, oppHp)}/${oppMaxHp}`;
    finFill.style.width = `${finisher}%`;
    finPct.textContent = `${finisher}%`;
    finBtn.disabled = finisher < 100 || ended || paused;
    timerEl.textContent = String(Math.max(0, Math.ceil(roundTimeMs / 1000)));
    if (combo >= 2) {
      comboBadge.textContent = `×${combo} COMBO`;
      comboBadge.classList.remove('hidden');
    } else {
      comboBadge.classList.add('hidden');
    }
    updateFacing();
  }

  function setPaused(nextPaused) {
    if (ended) return;
    paused = nextPaused;
    pauseOverlay.classList.toggle('hidden', !paused);
    if (paused) pauseOverlay.querySelector('#brawl-resume').focus({ preventScroll: true });
    else {
      lastTs = performance.now();
      document.activeElement?.blur?.();
    }
    syncBars();
  }

  function renderResults({ won, reason, creditsEarned, ticketsEarned, saved }) {
    const winnerName = won ? hero.name : opponent.name;
    const loserName = won ? opponent.name : hero.name;
    const quote = won ? sig.victoryLine : sig.defeatLine;
    const netCredits = creditsEarned; // Losses never deduct virtual credits.
    telegraphEl.classList.add('hidden');
    overlay.querySelector('.brawl-card').classList.add('is-over'); // the result takes the fight's place
    resultsEl.innerHTML = `
      <div class="brawl-results-banner ${won ? 'win' : 'loss'}">${reason} — ${winnerName.toUpperCase()} WINS!</div>
      <div class="brawl-results-portraits">
        <div class="brawl-result-fighter ${won ? 'winner pose' : 'defeated'}">
          ${safePortraitHtml(hero.portrait || hero.brawlCutout, hero.name, 'result-portrait')}
          <strong>${hero.name}</strong>
          <small>${won ? 'WINNER' : 'CHALLENGER'}</small>
        </div>
        <div class="brawl-result-fighter ${!won ? 'winner pose' : 'defeated'}">
          ${safePortraitHtml(opponent.portraitSrc || opponent.brawlCutoutSrc, opponent.name, 'result-portrait')}
          <strong>${opponent.name}</strong>
          <small>${!won ? 'WINNER' : 'DEFEATED'}</small>
        </div>
      </div>
      <blockquote class="brawl-result-quote">“${quote}”</blockquote>
      <div class="brawl-results-ledger">
        <div><span>Rewards Earned</span><strong>+${creditsEarned} Bread${ticketsEarned ? `, +${ticketsEarned} 🎟` : ''}</strong></div>
        <div><span>Losses / Deductions</span><strong>0 Bread</strong></div>
        <div><span>Net Balance Change</span><strong>${netCredits >= 0 ? `+${netCredits}` : netCredits} Bread</strong></div>
        ${won && saved && opponent.id === 'kung-fu-carl' ? '<div class="brawl-vault-note">🔑 Velvet Vault UNLOCKED!</div>' : ''}
        ${won && !saved ? '<div class="brawl-vault-note">This win could not be saved, so no reward was added.</div>' : ''}
      </div>
      <div class="brawl-results-actions">
        <button type="button" class="spin-button" id="brawl-return">RETURN</button>
        <button type="button" class="spin-button brawl-rematch" id="brawl-rematch">REMATCH</button>
      </div>
      <p class="brawl-results-meta">${loserName} can rematch anytime with no Bread lost.</p>
    `;
    resultsEl.classList.remove('hidden');
    // Punches still being mashed when the fight ends must not press these
    const readyAt = performance.now() + 700;
    resultsEl.querySelector('#brawl-return').focus({ preventScroll: true });
    resultsEl.querySelector('#brawl-rematch').addEventListener('click', () => {
      if (performance.now() < readyAt) return;
      openLiveBrawl({ opponent, save, writeSave, onComplete, onUpdateWallet, artwork });
    });
    resultsEl.querySelector('#brawl-return').addEventListener('click', () => {
      if (performance.now() < readyAt) return;
      overlay.classList.add('hidden');
      onComplete?.({ won, retreated: false, opponentId: opponent.id });
    });
  }

  function finishBrawl(won, retreated = false, reason = 'KO!') {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKey, true);

    if (retreated) {
      overlay.classList.add('hidden');
      onComplete?.({ won: false, retreated: true, opponentId: opponent.id });
      return;
    }

    let creditsEarned = 0;
    let ticketsEarned = 0;
    const next = structuredClone(save);
    next.brawls ??= { wins: 0, fights: 0, defeated: [] };
    next.brawls.fights += 1;
    if (won) {
      creditsEarned = winBread;
      ticketsEarned = 1;
      next.brawls.wins += 1;
      next.credits += creditsEarned;
      next.tickets = (next.tickets ?? 0) + ticketsEarned;
      next.hotHands = true;
      if (opponent.id === 'kung-fu-carl') next.vipUnlocked = true;
      if (!next.brawls.defeated.includes(opponent.id)) {
        next.brawls.defeated.push(opponent.id);
      }
    }
    const saved = writeSave(() => persistSave(next, save));
    if (saved) {
      Object.assign(save, next);
      onUpdateWallet?.();
    } else {
      creditsEarned = 0; // nothing was added, so do not say it was
      ticketsEarned = 0;
    }

    playSound(won ? 'brawlKo' : 'uiClick', save.settings);
    if (won && save.settings?.sound && !reducedMotion) navigator.vibrate?.([35, 30, 50]);
    showCallout(reason, won ? '#f7dc6f' : '#ec7063', 1400);
    statusEl.textContent = won
      ? `${reason} ${hero.name} wins!${saved ? ` +${creditsEarned} Bread, +${ticketsEarned} 🎟 & 🔥 Hot Hands!` : ''}`
      : `${reason} ${opponent.name} takes this round—0 Bread lost!`;

    window.setTimeout(() => {
      renderResults({ won, reason, creditsEarned, ticketsEarned, saved });
    }, reducedMotion ? 250 : 650);
  }

  function performAttack(kind) {
    if (ended || paused) return;
    const now = performance.now();
    const isSpecial = kind === 'special';
    if (!isSpecial && now < attackCooldownUntil) return;
    if (isSpecial && finisher < 100) return;

    const runBonus = now < runBuffUntil ? 2 : 0;
    const isCounter = now < counterUntil;
    const armorBonus = now < armorBreakUntil ? 3 : 0;
    const comboBonus = perkId === 'combo' && combo >= 2 ? 2 : 0;
    let dmg = 0;

    if (isSpecial) {
      finisher = 0;
      counterUntil = 0;
      dmg = sig.damage + armorBonus;
      attackCooldownUntil = now + 260;
      if (sig.effect === 'stun') oppStunUntil = now + 2200;
      if (sig.effect === 'heal') playerHp = Math.min(playerMaxHp, playerHp + 10);
      if (sig.effect === 'drain') playerHp = Math.min(playerMaxHp, playerHp + 6);
      if (sig.effect === 'armor_break') armorBreakUntil = now + 6000;
      if (sig.effect === 'counter_boost') counterUntil = now + 3000;
      if (sig.effect === 'burst') finisher = Math.min(100, finisher + 20);
      showCallout(sig.callout, sig.color, 1300);
      spawnFloat(`⚡ ${sig.name}! -${dmg}`, 'finisher');
      statusEl.textContent = `${hero.name} unleashes ${sig.name}! (-${dmg} HP)`;
      playSound('brawlFinisher', save.settings);
    } else if (kind === 'kick') {
      attackCooldownUntil = now + 240;
      const base = 7 + (combo % 3) + comboBonus + runBonus + armorBonus;
      dmg = isCounter ? Math.round(base * 1.8) : base;
      finisher = Math.min(100, finisher + (perkId === 'meter' ? 40 : 30));
      spawnFloat(isCounter ? `COUNTER KICK! -${dmg}` : `POWER KICK! -${dmg}`, isCounter ? 'counter' : 'hit');
      playSound('brawlPunch', save.settings);
    } else {
      attackCooldownUntil = now + 150;
      const base = 5 + (combo % 4) + comboBonus + runBonus + armorBonus;
      dmg = isCounter ? base * 2 + (perkId === 'vital' ? 4 : 0) : base;
      finisher = Math.min(100, finisher + (perkId === 'meter' ? 34 : 25));
      spawnFloat(isCounter ? `COUNTER ×2! -${dmg}` : `${FUNK_HITS[combo % FUNK_HITS.length]} -${dmg}`, isCounter ? 'counter' : 'hit');
      playSound('brawlPunch', save.settings);
    }

    oppHp = Math.max(0, oppHp - dmg);
    combo += 1;
    strike(playerBox, kind);
    playVoice(isSpecial ? 'finisher' : kind, save.settings, { character: hero.id, force: isSpecial });
    if (!reducedMotion) {
      playerBox.classList.add('lunging');
      oppBox.classList.add('hit-shake');
      window.setTimeout(() => {
        playerBox.classList.remove('lunging');
        oppBox.classList.remove('hit-shake');
      }, 150);
    }
    syncBars();
    if (oppHp <= 0) finishBrawl(true, false, 'KO!');
  }

  function doDodge() {
    if (ended || paused) return;
    const now = performance.now();
    dodgeUntil = now + 760;
    playerBox.classList.add('blocking');
    statusEl.textContent = 'DODGING! Evade active—ready to counter!';
    spawnFloat('DODGE!', 'counter');
    window.setTimeout(() => playerBox.classList.remove('blocking'), 760);
  }

  function doRun() {
    if (ended || paused) return;
    const now = performance.now();
    runBuffUntil = now + 1800;
    playerX = playerX < 0.34 ? 0.38 : 0.22;
    playerBox.style.left = playerX > 0.3 ? '16%' : '6%';
    statusEl.textContent = 'RUSHING IN! Next strikes hit harder!';
    spawnFloat('RUSH!', 'hit');
    updateFacing();
  }

  function loop(ts) {
    if (ended) return;
    if (paused) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    const dt = Math.min(50, ts - lastTs);
    lastTs = ts;
    roundTimeMs = Math.max(0, roundTimeMs - dt);
    if (roundTimeMs <= 0) {
      const pPct = playerHp / playerMaxHp;
      const oPct = oppHp / oppMaxHp;
      finishBrawl(pPct >= oPct, false, 'TIME UP!');
      return;
    }

    if (ts >= oppStunUntil) {
      aiTimer -= dt;
      if (aiState === 'idle' && aiTimer <= 0) {
        aiState = 'telegraph';
        aiTimer = 820;
        telegraphEl.classList.remove('hidden');
        oppBox.classList.add('winding-up');
        statusEl.textContent = `⚠️ ${opponent.name} winds up ${opponent.signatureMove ?? 'a haymaker'}! ${touch ? 'Tap DODGE!' : 'Press D to dodge!'}`;
      } else if (aiState === 'telegraph' && aiTimer <= 0) {
        aiState = 'idle';
        aiTimer = 1050 + ((oppHp * 37) % 500);
        telegraphEl.classList.add('hidden');
        oppBox.classList.remove('winding-up');

        const attack = oppHp % 2 ? 'kick' : 'punch';
        strike(oppBox, attack);
        playVoice(attack, save.settings, { character: opponent.id });
        const dodged = ts < dodgeUntil;
        const rawDmg = 7 + ((oppHp + combo) % 5);
        const dmg = dodged ? Math.max(0, Math.floor(rawDmg * 0.15)) : rawDmg;
        playerHp = Math.max(0, playerHp - dmg);
        setMusic('fight', '', Math.min(3, 1 + Math.floor((1 - Math.min(playerHp / playerMaxHp, oppHp / oppMaxHp)) * 3)), save.settings);

        if (dodged) {
          counterUntil = ts + (perkId === 'counter' ? 2300 : 1600);
          finisher = Math.min(100, finisher + 25);
          spawnFloat('EVADED! COUNTER ×2!', 'counter');
          statusEl.textContent = 'DODGED! Counter window open—strike now!';
          playSound('brawlBlock', save.settings);
        } else {
          combo = 0;
          spawnFloat(`-${dmg} HP`, 'enemy');
          if (!reducedMotion) {
            playerBox.classList.add('hit-shake');
            window.setTimeout(() => playerBox.classList.remove('hit-shake'), 160);
          }
        }
        syncBars();
        if (playerHp <= 0) {
          finishBrawl(false, false, 'KO!');
          return;
        }
      }
    }

    timerEl.textContent = String(Math.max(0, Math.ceil(roundTimeMs / 1000)));
    rafId = requestAnimationFrame(loop);
  }

  function onKey(e) {
    if (ended || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (e.key === 'Escape' || k === 'p') {
      e.preventDefault();
      e.stopPropagation();
      setPaused(!paused);
      return;
    }
    if (paused) return;
    if (e.key === ' ' || e.key === 'Enter' || k === 'j' || k === 'z') {
      e.preventDefault();
      e.stopPropagation();
      performAttack('punch');
    } else if (k === 'k' || k === 'x') {
      e.preventDefault();
      e.stopPropagation();
      performAttack('kick');
    } else if (e.key === 'Shift' || k === 'd') {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) doDodge();
    } else if (k === 'r') {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) doRun();
    } else if (k === 'f' || k === 'c') {
      e.preventDefault();
      e.stopPropagation();
      performAttack('special');
    }
  }

  document.activeElement?.blur?.();
  overlay.querySelector('#brawl-punch').addEventListener('click', () => performAttack('punch'));
  overlay.querySelector('#brawl-kick').addEventListener('click', () => performAttack('kick'));
  oppBox.addEventListener('click', () => performAttack('punch'));
  overlay.querySelector('#brawl-dodge').addEventListener('click', doDodge);
  overlay.querySelector('#brawl-run').addEventListener('click', doRun);
  finBtn.addEventListener('click', () => performAttack('special'));
  overlay.querySelector('#brawl-pause').addEventListener('click', () => setPaused(!paused));
  overlay.querySelector('#brawl-resume').addEventListener('click', () => setPaused(false));
  overlay.querySelector('#brawl-retreat').addEventListener('click', () => finishBrawl(false, true));
  window.addEventListener('keydown', onKey, true);
  syncBars();
  rafId = requestAnimationFrame(loop);
}
