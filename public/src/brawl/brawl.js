import { playVoice } from '../audio/voice.js';
import { setMusic } from '../audio/music.js';
import { playSound } from '../audio/audio.js';
import { persistSave } from '../core/storage.js';
import { renderCharacterPortraitSVG } from '../slots/symbols.js';
import { getPlayableHero } from '../world/heroes.js';

const FUNK_HITS = ['RIGHT ON!', 'SOLID!', 'OUTTA SIGHT!', 'DYN-O-MITE!', 'CAN YA DIG IT!', 'SUPERFLY!'];
const HERO_CUTOUTS = [
  '/assets/characters/brawl/brawl-player-contender.png',
  '/assets/characters/brawl/brawl-slick-velvet.png',
  '/assets/characters/brawl/brawl-captain-thunder.png',
  '/assets/characters/brawl/brawl-foxy-circuit.png',
  '/assets/characters/brawl/brawl-dj-smooth-t.png',
  '/assets/characters/brawl/brawl-lady-starlight.png',
];

// The source portraits have different facing directions. Normalize them toward the opponent.
function fighterSprite(visual, source, side) {
  const facesRight = /(?:tourist|businessman|soccer-mom|hero-nurse)/i.test(source ?? '');
  const flip = side === 'player' ? !facesRight : facesRight;
  return `<div class="fighter-sprite ${side} ${flip ? 'flip-body' : ''}">
    <div class="fighter-body">${visual}</div>
    <svg class="fighter-strike" viewBox="0 0 200 200" aria-hidden="true">
      <g class="strike-arm" stroke="#49302a" stroke-width="3" stroke-linejoin="round">
        <path d="M105 72 L139 65 L170 59 L175 76 L143 84 L110 89 Z" fill="#d59a4d"/>
        <path d="M166 58 Q173 49 182 53 L195 58 Q200 66 194 75 L177 80 L168 74 Z" fill="#c98960"/>
        <path d="M180 58 L179 67 M187 60 L186 68" fill="none"/>
      </g>
      <g class="strike-leg" stroke="#49302a" stroke-width="3" stroke-linejoin="round">
        <path d="M100 121 L136 124 L173 111 L180 127 L141 143 L106 141 Z" fill="#556a87"/>
        <path d="M171 110 L184 106 L198 110 L198 120 L181 130 L174 126 Z" fill="#845333"/>
      </g>
    </svg>
  </div>`;
}

function strike(box, type) {
  const sprite = box.querySelector('.fighter-sprite');
  if (!sprite) return;
  sprite.classList.remove('strike-punch', 'strike-kick');
  void sprite.offsetWidth;
  sprite.classList.add(type === 'kick' ? 'strike-kick' : 'strike-punch');
  clearTimeout(sprite.strikeTimer);
  sprite.strikeTimer = setTimeout(() => sprite.classList.remove('strike-punch', 'strike-kick'), 300);
}

export function openLiveBrawl({ opponent, save, writeSave, onComplete, onUpdateWallet, artwork = null }) {
  const overlay = document.getElementById('brawl-overlay');
  if (!overlay) return;

  const touch = window.matchMedia('(pointer: coarse)').matches;
  const hero = getPlayableHero(save.settings?.avatarIndex ?? 0);
  const perkId = hero.brawlPerk?.id ?? 'combo';
  const oppMaxHp = opponent.hp ?? 40;
  const playerMaxHp = perkId === 'vital' ? 50 : 40;
  let playerHp = playerMaxHp;
  let oppHp = oppMaxHp;
  let finisher = 0; // 0..100
  let combo = 0;
  let counterUntil = 0;
  let blockUntil = 0;
  let punchCooldownUntil = 0;
  let aiState = 'idle'; // idle | telegraph
  let aiTimer = 1100;
  let ended = false;
  let rafId = 0;
  let lastTs = performance.now();
  const baseReward = opponent.reward ?? 50;
  const winBread = perkId === 'cashout' ? Math.round(baseReward * 1.35) : baseReward;
  const oppVisual = opponent.brawlCutoutSrc
    ? `<img class="brawl-cutout-img" src="${opponent.brawlCutoutSrc}" alt="${opponent.name}">`
    : renderCharacterPortraitSVG(opponent.npcRole ?? 'sports', artwork, opponent.portraitSrc ?? null).html;
  const playerVisual = hero.brawlCutout
    ? `<img class="brawl-cutout-img player" src="${hero.brawlCutout}" alt="${hero.name}">`
    : `<img class="brawl-cutout-img player" src="${hero.portrait}" alt="${hero.name}">`;

  overlay.innerHTML = `
    <div class="brawl-card" role="document">
      <div class="brawl-header">
        <div>
          <p class="eyebrow">FUNK SHOWDOWN · ${opponent.style?.toUpperCase() ?? 'STREET BRAWL'} · ${hero.brawlPerk?.name ?? 'HERO PERK'}</p>
          <h2 class="brawl-title">${hero.name} vs. ${opponent.name}</h2>
          <small class="brawl-sub">${opponent.role} · KO Reward: +${winBread} Bread, +1 🎟 &amp; 🔥 Hot Hands</small>
        </div>
        <button type="button" class="quiet-button" id="brawl-retreat">✌️ Slide Out Smooth <kbd>(Esc)</kbd></button>
      </div>

      <div class="brawl-telegraph hidden" id="brawl-telegraph">⚠️ INCOMING: ${opponent.signatureMove ?? 'Big Swing'}!</div>
      <div class="brawl-arena" id="brawl-arena">
        <div class="brawl-fighter" id="brawl-player-box">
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

        <button type="button" class="brawl-fighter brawl-opp-target" id="brawl-opp-box" title="Tap rapidly to punch!">
          <div class="brawl-hp-wrap">
            <span>${opponent.name.toUpperCase()}</span>
            <div class="brawl-hp-bar"><div class="brawl-hp-fill opp" id="brawl-opp-hp" style="width:100%"></div></div>
            <strong id="brawl-opp-hp-txt">${oppHp}/${oppMaxHp}</strong>
          </div>
          <div class="brawl-avatar">${fighterSprite(oppVisual, opponent.brawlCutoutSrc ?? opponent.portraitSrc, 'opponent')}</div>
          <span class="brawl-tap-hint">TAP TO PUNCH!</span>
        </button>
      </div>

      <div class="brawl-meter-row">
        <span>DYN-O-MITE METER</span>
        <div class="brawl-meter-track"><div class="brawl-meter-fill" id="brawl-finisher-fill" style="width:0%"></div></div>
        <strong id="brawl-finisher-pct">0%</strong>
      </div>

      <div class="brawl-controls">
        <button type="button" class="spin-button brawl-btn-punch" id="brawl-punch">🤜 LAY THE SMACK <kbd>Space</kbd></button>
        <button type="button" class="bonus-button brawl-btn-block" id="brawl-block">🕶️ STAY SLICK <kbd>Shift</kbd></button>
        <button type="button" class="bonus-button brawl-btn-finisher" id="brawl-finisher" disabled>💥 DYN-O-MITE UPPERCUT! <kbd>F</kbd></button>
      </div>
      <p class="brawl-status" id="brawl-status" aria-live="polite">${touch
        ? `Tap ${opponent.name} to throw hands! Tap STAY SLICK when they wind up!`
        : `Tap ${opponent.name} or press Space to throw hands! Press Shift when they wind up!`}</p>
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
  const comboBadge = overlay.querySelector('#brawl-combo-badge');
  const telegraphEl = overlay.querySelector('#brawl-telegraph');
  const floatsEl = overlay.querySelector('#brawl-floats');
  const statusEl = overlay.querySelector('#brawl-status');
  const playerBox = overlay.querySelector('#brawl-player-box');
  const oppBox = overlay.querySelector('#brawl-opp-box');

  function spawnFloat(text, kind = 'hit') {
    const span = document.createElement('span');
    span.className = `brawl-float-pill ${kind}`;
    span.textContent = text;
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
    finBtn.disabled = finisher < 100 || ended;
    if (combo >= 2) {
      comboBadge.textContent = `×${combo} COMBO`;
      comboBadge.classList.remove('hidden');
    } else {
      comboBadge.classList.add('hidden');
    }
  }

  function finishBrawl(won, retreated = false) {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKey, true);

    let saved = retreated;
    if (!retreated) {
      const next = structuredClone(save);
      next.brawls ??= { wins: 0, fights: 0, defeated: [] };
      next.brawls.fights += 1;
      if (won) {
        next.brawls.wins += 1;
        next.credits += winBread;
        next.tickets = (next.tickets ?? 0) + 1;
        next.hotHands = true;
        if (opponent.id === 'kung-fu-carl') next.vipUnlocked = true;
        if (!next.brawls.defeated.includes(opponent.id)) {
          next.brawls.defeated.push(opponent.id);
        }
      }
      saved = writeSave(() => persistSave(next, save));
      if (saved) {
        Object.assign(save, next);
        onUpdateWallet?.();
      }
    }

    if (retreated) {
      overlay.classList.add('hidden');
      onComplete?.({ won: false, retreated: true, opponentId: opponent.id });
      return;
    }

    playSound(won ? 'brawlKo' : 'uiClick', save.settings);
    if (won && save.settings?.sound && !save.settings?.reducedMotion) navigator.vibrate?.([35, 30, 50]);
    statusEl.textContent = won && !saved
      ? 'You won the round, but the prize could not be saved. Reload the game and try again.'
      : won
      ? `JIVE TURKEY KO’D! +${winBread} Bread, +1 🎟 & 🔥 Hot Hands!${opponent.id === 'kung-fu-carl' ? ' Velvet Vault UNLOCKED!' : ''}`
      : `${opponent.name} got the best of that round—dust yourself off, no Bread lost!`;

    window.setTimeout(() => {
      overlay.classList.add('hidden');
      onComplete?.({ won, retreated: false, opponentId: opponent.id });
    }, 1150);
  }

  function doPunch(isFinisher = false) {
    if (ended) return;
    const now = performance.now();
    if (!isFinisher && now < punchCooldownUntil) return;
    if (isFinisher && finisher < 100) return;

    punchCooldownUntil = now + 155;
    const isCounter = now < counterUntil;
    const comboBonus = perkId === 'combo' && combo >= 2 ? 2 : 0;
    const base = isFinisher ? 20 : (5 + (combo % 4) + comboBonus);
    const dmg = isCounter && !isFinisher ? base * 2 + (perkId === 'vital' ? 4 : 0) : base;

    oppHp = Math.max(0, oppHp - dmg);
    combo += 1;
    if (isFinisher) {
      finisher = 0;
      counterUntil = 0;
      spawnFloat(`💥 DYN-O-MITE! -${dmg}`, 'finisher');
      playSound('brawlFinisher', save.settings);
    } else {
      const meterGain = perkId === 'meter' ? 20 : 15;
      finisher = Math.min(100, finisher + meterGain);
      const shout = isCounter ? `COUNTER ×2! -${dmg}` : `${FUNK_HITS[combo % FUNK_HITS.length]} -${dmg}`;
      spawnFloat(shout, isCounter ? 'counter' : 'hit');
      playSound('brawlPunch', save.settings);
      if (save.settings?.sound && !save.settings?.reducedMotion) navigator.vibrate?.(16);
    }

    const attack = isFinisher || combo % 2 === 0 ? 'kick' : 'punch';
    strike(playerBox, attack);
    playVoice(isFinisher ? 'finisher' : attack, save.settings, { character: hero.id });
    playerBox.classList.add('lunging');
    oppBox.classList.add('hit-shake');
    window.setTimeout(() => {
      playerBox.classList.remove('lunging');
      oppBox.classList.remove('hit-shake');
    }, 150);

    syncBars();
    if (oppHp <= 0) finishBrawl(true, false);
  }

  function doBlock() {
    if (ended) return;
    const now = performance.now();
    blockUntil = now + 680;
    playerBox.classList.add('blocking');
    statusEl.textContent = 'STAYING SLICK! Guard up—ready to counter!';
    window.setTimeout(() => playerBox.classList.remove('blocking'), 680);
  }

  function loop(ts) {
    if (ended) return;
    const dt = Math.min(50, ts - lastTs);
    lastTs = ts;
    aiTimer -= dt;

    if (aiState === 'idle' && aiTimer <= 0) {
      aiState = 'telegraph';
      aiTimer = 820;
      telegraphEl.classList.remove('hidden');
      oppBox.classList.add('winding-up');
      statusEl.textContent = `⚠️ ${opponent.name} winds up ${opponent.signatureMove ?? 'a haymaker'}! ${touch ? 'Tap STAY SLICK!' : 'Hit Shift / STAY SLICK!'}`;
    } else if (aiState === 'telegraph' && aiTimer <= 0) {
      aiState = 'idle';
      aiTimer = 1050 + ((oppHp * 37) % 500);
      telegraphEl.classList.add('hidden');
      oppBox.classList.remove('winding-up');

      const attack = oppHp % 2 ? 'kick' : 'punch';
      strike(oppBox, attack);
      playVoice(attack, save.settings, { character: opponent.id });
      const blocked = ts < blockUntil;
      const rawDmg = 7 + ((oppHp + combo) % 5);
      const dmg = blocked ? Math.max(1, Math.floor(rawDmg * 0.2)) : rawDmg;
      playerHp = Math.max(0, playerHp - dmg);
      setMusic('fight', '', Math.min(3, 1 + Math.floor((1 - Math.min(playerHp / playerMaxHp, oppHp / oppMaxHp)) * 3)), save.settings);

      if (blocked) {
        counterUntil = ts + (perkId === 'counter' ? 2200 : 1500);
        finisher = Math.min(100, finisher + 25);
        spawnFloat('DON’T JIVE ME! COUNTER ×2!', 'counter');
        statusEl.textContent = 'BLOCKED! Counter window open—LAY THE SMACK!';
        playSound('brawlBlock', save.settings);
      } else {
        combo = 0;
        spawnFloat(`-${dmg} HP`, 'enemy');
        playerBox.classList.add('hit-shake');
        window.setTimeout(() => playerBox.classList.remove('hit-shake'), 160);
      }

      syncBars();
      if (playerHp <= 0) {
        finishBrawl(false, false);
        return;
      }
    }

    rafId = requestAnimationFrame(loop);
  }

  function onKey(e) {
    if (ended) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      finishBrawl(false, true);
      return;
    }
    const k = e.key.toLowerCase();
    if (e.key === ' ' || e.key === 'Enter' || k === 'j' || k === 'z') {
      e.preventDefault();
      e.stopPropagation();
      doPunch(false);
    } else if (e.key === 'Shift' || k === 'k' || k === 'x') {
      e.preventDefault();
      e.stopPropagation();
      doBlock();
    } else if (k === 'f' || k === 'c') {
      e.preventDefault();
      e.stopPropagation();
      doPunch(true);
    }
  }

  document.activeElement?.blur?.();
  overlay.querySelector('#brawl-punch').addEventListener('click', () => doPunch(false));
  oppBox.addEventListener('click', () => doPunch(false));
  overlay.querySelector('#brawl-block').addEventListener('click', doBlock);
  finBtn.addEventListener('click', () => doPunch(true));
  overlay.querySelector('#brawl-retreat').addEventListener('click', () => finishBrawl(false, true));
  window.addEventListener('keydown', onKey, true);
  rafId = requestAnimationFrame(loop);
}
