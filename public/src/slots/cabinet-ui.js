import { playVoice } from '../audio/voice.js';
import { setMusic } from '../audio/music.js';
import { BONUS_EFFECTS, CABINET_RULES, CABINET_SUBTYPES, CORE_BONUS_TIERS, CORE_FEATURES, STORY, getBonusTiers } from '../core/content.js';
import { CABINETS, GRIDS, getModeLabel, isWildSymbol, nextBonusTier, nextStory, simulate } from '../core/game.js';
import { getHeroCabinetAffinity, getPlayableHero } from '../world/heroes.js';
import { getStoryLeadProfile } from '../world/npcs.js';
import { DEFAULT_PROGRESSIVES } from '../core/storage.js';
import { playSound } from '../audio/audio.js';
import { getSymbolLabel, renderCharacterPortraitSVG, renderSymbolHTML, resolveThemeSymbolSrc } from './symbols.js';
import { renderBonusOverlay } from './bonus-ui.js';
import { TENNESSEE_STORY_ROLE, TENNESSEE_TALES, getTennesseeStage, pickTennesseeLine } from './tennessee.js';

// Shared Slot Cabinet presentation & animation controller.
// Implements explicit round phases, visible reel spin, staggered reel-by-reel stops,
// anticipation, SVG win-pattern tracing, animated cascades, and all 6 required anchors.

const LINE_COLORS = ['#ffe082', '#7ee8ff', '#ff9ec7', '#8ef5a8', '#ffb36b', '#c6a8ff'];

export function createCabinetController({
  getSave,
  writeSave,
  onSettleRound,
  onRevealBonus,
  onRevealEgg,
  onOpenStory,
  onOpenTennesseeStory,
  onOpenModal,
  onUpdateWallet,
}) {
  const $ = (id) => document.getElementById(id);

  let activeCabinetId = null;
  let currentArtwork = null;
  let phase = 'idle'; // idle | committing | spinning | stopping | evaluating | cascading | celebrating | feature-pending | feature-playing | complete
  let timers = [];
  let spinToken = 0;
  let selectedSuperSymbol = null;

  function clearTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  }

  function schedule(fn, ms) {
    const id = window.setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function setPhase(nextPhase) {
    phase = nextPhase;
    const screen = $('cabinet-screen');
    if (screen) screen.dataset.phase = nextPhase;
    const badge = $('phase-indicator');
    if (badge) {
      const labels = {
        idle: 'Ready',
        committing: 'Locking round…',
        spinning: 'Spinning reels…',
        stopping: 'Stopping reels…',
        evaluating: 'Checking patterns…',
        cascading: 'Cascade drop!',
        celebrating: 'Winner!',
        'feature-pending': 'Bonus Ready!',
        'feature-playing': 'Playing Bonus',
        complete: 'Settled',
      };
      badge.textContent = labels[nextPhase] ?? nextPhase;
      badge.dataset.phase = nextPhase;
    }
  }

  function getPhase() {
    return phase;
  }

  function currentGridId(save, id = activeCabinetId) {
    return save.cabinets[id]?.grid ?? CABINETS[id]?.defaultGrid ?? 'classic';
  }

  function showFloatFeedback(text, kind = 'credits') {
    const host = $('feedback-floats');
    if (!host) return;
    const item = document.createElement('span');
    item.className = `float-pill float-${kind}`;
    item.textContent = text;
    host.append(item);
    window.setTimeout(() => item.remove(), 1700);
  }

  function applyCabinetTheme(cabinet, artwork) {
    currentArtwork = artwork ?? currentArtwork;
    const art = $('cabinet-art');
    if (art && !art.querySelector('.compass-corner')) {
      ['tl', 'tr', 'bl', 'br'].forEach((pos) => {
        const c = document.createElement('span');
        c.className = `compass-corner ${pos}`;
        c.setAttribute('aria-hidden', 'true');
        art.prepend(c);
      });
    }
    const rw = $('reel-window');
    if (rw) {
      const frameSrc = artwork?.['cabinet.reel-frame']?.src;
      if (frameSrc) rw.style.setProperty('--reel-frame-img', `url("${frameSrc}")`);
      rw.classList.add('has-uniform-frame');
    }
    const p = cabinet.palette ?? { accent: '#d7b778', accent2: '#63849a', bg1: '#2e2736', bg2: '#181c24', frame: '#d0aa64' };
    art.style.setProperty('--machine-accent', p.accent);
    art.style.setProperty('--machine-accent2', p.accent2);
    art.style.setProperty('--machine-bg1', p.bg1);
    art.style.setProperty('--machine-bg2', p.bg2);
    art.style.setProperty('--machine-frame', p.frame);

    const theme = cabinet.theme ?? cabinet.id;
    // The country sign says 'Tennessee Talkin’', so only the two Tennessee machines wear it.
    const topperSrc = (theme !== 'country' || cabinet.isTennesseeTheme) && artwork?.[`theme.${theme}.topper`]?.src?.startsWith('/assets/')
      ? artwork[`theme.${theme}.topper`].src
      : null;
    const topperImg = $('cabinet-topper');
    if (topperImg) {
      topperImg.classList.toggle('hidden', !topperSrc);
      if (topperSrc) topperImg.src = topperSrc;
    }

    // Character anchor & full-stage Tennessee Talkin' presentation
    const charAnchor = $('character-anchor');
    const topperCenter = $('cabinet-topper-center');
    const isTT = Boolean(cabinet.isTennesseeTheme);
    art.classList.toggle('is-tennessee-cabinet', isTT);
    art.classList.toggle('is-tennessee-encore', Boolean(cabinet.encoreShowcase));
    art.dataset.subtype = String(cabinet.subtype ?? 1);

    const bgSrc = !isTT && artwork?.[`theme.${theme}.background`]?.src?.startsWith('/assets/')
      ? artwork[`theme.${theme}.background`].src
      : null;
    if (bgSrc) {
      art.style.setProperty('--machine-bg-img', `url("${bgSrc}")`);
      art.classList.add('has-theme-bg');
    } else {
      art.style.removeProperty('--machine-bg-img');
      art.classList.remove('has-theme-bg');
    }

    if (topperCenter) {
      const save = getSave();
      const sub = CABINET_SUBTYPES[cabinet.subtype ?? 1] ?? CABINET_SUBTYPES[1];
      const diff = Math.max(1, Math.min(5, cabinet.difficulty ?? 2));
      const aff = getHeroCabinetAffinity(save?.settings?.avatarIndex ?? 0, cabinet.id);
      let metaStrip = topperCenter.querySelector('.cabinet-meta-strip');
      if (!metaStrip) {
        metaStrip = document.createElement('div');
        metaStrip.className = 'cabinet-meta-strip';
        topperCenter.append(metaStrip);
      }
      metaStrip.innerHTML = `
        <span class="meta-pill meta-subtype">${sub.short.replace(/^Subtype \d+ · /, '')}</span>
        <span class="meta-pill meta-diff" title="Difficulty ${diff}/5">${'★'.repeat(diff)}${'☆'.repeat(5 - diff)}</span>
        <span class="meta-pill meta-aff aff-${aff.tier}">${aff.label}</span>
      `;
      if (!topperCenter.querySelector('.sunburst-line')) {
        const sb = document.createElement('div');
        sb.className = 'sunburst-line';
        sb.setAttribute('aria-hidden', 'true');
        topperCenter.append(sb);
      }
    }

    renderProgressiveMeters(cabinet);

    if (topperCenter) {
      let crest = topperCenter.querySelector('.tt-feature-crest');
      if (isTT) {
        if (!crest) {
          crest = document.createElement('div');
          crest.className = 'tt-feature-crest';
          crest.innerHTML = '<span>🦋 Butterfly Transform</span><span>🥚 Golden Egg</span><span>💎 Rhinestone Wild</span><span>📖 Mother Goose</span>';
          topperCenter.append(crest);
        }
      } else if (crest) {
        crest.remove();
      }
    }

    if (charAnchor) {
      if (isTT) {
        const save = getSave();
        const tier = save?.bonuses?.[cabinet.id]?.tier ?? 0;
        const forceCinderella = Boolean(cabinet.encoreShowcase && tier < 4 && phase === 'feature-playing') || (phase === 'feature-playing' && save?.bonuses?.[cabinet.id]?.pendingPrize?.tier === 5);
        const stage = getTennesseeStage(cabinet.encoreShowcase ? Math.max(2, tier) : tier, forceCinderella);
        const isReturn = (save?.cabinets?.[cabinet.id]?.visits ?? 0) > 1;
        const line = pickTennesseeLine(isReturn ? 'returnVisit' : 'entry', save?.storyPoints ?? 0);
        charAnchor.classList.add('is-tennessee-stage');
        charAnchor.innerHTML = `
          <div class="tt-stage-spotlight stage-${stage.id}">
            <img class="tt-stage-char" src="${stage.characterSrc}" alt="Tennessee Talkin’ ${stage.label} Performer">
            <div class="tt-stage-ladder" aria-label="Stage progression">
              <span class="${stage.level >= 0 ? 'on' : ''}">Backwoods</span>
              <span class="${stage.level >= 1 ? 'on' : ''}">Honky-Tonk</span>
              <span class="${stage.level >= 2 ? 'on' : ''}">Rhinestone</span>
              <span class="${stage.level >= 3 ? 'on' : ''}">Cinderella</span>
            </div>
          </div>
          <div class="char-bubble tt-speech-bubble" aria-live="polite">
            <strong class="char-name">${cabinet.encoreShowcase ? 'Cinderella Encore' : 'Tennessee Talkin’'} · ${stage.label}</strong>
            <p id="character-line" class="char-line">${line}</p>
          </div>
        `;
      } else {
        charAnchor.classList.remove('is-tennessee-stage');
        const leadMap = { host: 'host', harbor: 'harbor', tech: 'tech', cowboys: 'cowboys', crew: 'crew', sports: 'harbor' };
        const lead = getStoryLeadProfile(leadMap[cabinet.characterRole] ?? 'host');
        const hero = getPlayableHero(getSave()?.settings?.avatarIndex ?? 0);
        charAnchor.innerHTML = `
          <div class="char-avatar"><img class="char-portrait-img" src="${lead.portraitSrc}" alt="${lead.name}"></div>
          <div class="char-bubble">
            <strong class="char-name">${lead.name} · ${lead.role}</strong>
            <p id="character-line" class="char-line">${cabinet.promise ?? cabinet.subtitle}</p>
            <small class="char-hero-tag">Playing as: ${hero.name}</small>
          </div>
        `;
      }
    }
  }

  // Jackpot meters above the reels: redrawn when a spin is committed and again when it settles
  function renderProgressiveMeters(cabinet = CABINETS[activeCabinetId]) {
    const reelStage = $('reel-window')?.parentElement;
    if (!reelStage || !cabinet) return;
    let progBar = reelStage.querySelector('.progressive-meter-bar');
    if (cabinet.subtype !== 3) {
      progBar?.remove();
      return;
    }
    const pool = getSave()?.progressives ?? DEFAULT_PROGRESSIVES;
    if (!progBar) {
      progBar = document.createElement('div');
      progBar.className = 'progressive-meter-bar';
      reelStage.prepend(progBar);
    }
    progBar.innerHTML = `
      <div class="prog-tier"><span>MINOR</span><strong>${(pool.minor ?? 500).toLocaleString()}</strong></div>
      <div class="prog-tier prog-major"><span>MAJOR</span><strong>${(pool.major ?? 2500).toLocaleString()}</strong></div>
      <div class="prog-tier prog-grand"><span>GRAND</span><strong>${(pool.grand ?? 10000).toLocaleString()}</strong></div>
    `;
  }

  function setCharacterLine(text) {
    const el = $('character-line');
    if (el) el.textContent = text;
  }

  function renderGridSwitcher(save, locked) {
    const currentGrid = currentGridId(save);
    const wrap = $('grid-pills');
    if (!wrap) return;
    wrap.querySelectorAll('button[data-grid]').forEach((btn) => {
      const isSelected = btn.dataset.grid === currentGrid;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
      btn.disabled = locked;
    });
    const select = $('grid-select');
    if (select) {
      select.value = currentGrid;
      select.disabled = locked;
    }
    const rw = $('reel-window');
    if (rw) rw.dataset.grid = currentGrid;
  }

  function renderModeAndStake(save, bet) {
    const modeLabel = $('round-label');
    const isFree = save.settings.creditRisk === 'free';
    const modeShort = isFree
      ? 'FREE PLAY'
      : save.settings.bonusIntensity === 'quick' || save.settings.matchProfile === 'super'
      ? 'BONUS'
      : save.settings.matchProfile === 'real' ? 'CASINO' : 'EASY WIN';
    if (modeLabel) {
      modeLabel.textContent = `${modeShort} ▾`;
      modeLabel.setAttribute('aria-label', `Active game mode: ${modeShort}. Click to change mode.`);
    }
    const stakeBox = $('stake-control');
    if (stakeBox) {
      stakeBox.classList.toggle('hidden', isFree);
    }
    const freeTag = $('free-play-badge');
    if (freeTag) {
      freeTag.classList.toggle('hidden', !isFree);
    }
    const betVal = $('bet-value');
    if (betVal) betVal.textContent = String(bet);
    lastBet = bet;
    if (!$('spin')?.classList.contains('bonus-ready-cta')) paintSpinPrice(save);
  }

  // The price stays on the Spin button through every redraw
  let lastBet = 9;
  function paintSpinPrice(save) {
    const bet = lastBet;
    const isFree = save.settings.creditRisk === 'free';
    const spinBtn = $('spin');
    if (spinBtn) {
      const lowFunds = !isFree && (save.credits ?? 0) < bet;
      spinBtn.innerHTML = isFree
        ? 'SPIN · FREE PLAY <span>↻</span>'
        : `SPIN · ${bet} CREDITS <span>↻</span>`;
      spinBtn.classList.toggle('insufficient-credits', lowFunds);
      spinBtn.title = isFree
        ? 'Free Play: 0 credits spent, full rewards and story progress'
        : lowFunds
        ? `Need ${bet} Credits (you have ${save.credits ?? 0}) — click for free virtual credits or Free Play`
        : `Spin this reel layout for ${bet} virtual Credits`;
    }
  }

  function renderStoryPanel(save) {
    const panel = $('story-panel');
    if (!panel) return;
    if (CABINETS[activeCabinetId]?.isTennesseeTheme) {
      const cab = save.cabinets[activeCabinetId] ?? {};
      const spins = cab.storySpins ?? 0;
      // Both Tennessee machines share one story scene.
      const done = ['tennessee', 'tennessee-encore'].some(id => save.cabinets[id]?.storyComplete);
      const ready = spins >= TENNESSEE_STORY_ROLE.objectiveSpins && !done;
      const pct = Math.min(100, Math.round((spins / TENNESSEE_STORY_ROLE.objectiveSpins) * 100));
      panel.innerHTML = `
        <div class="story-panel-inner">
          <span class="story-badge${done ? ' done' : ready ? ' ready' : ''}">TENNESSEE STORY · ${done ? 'MARQUEE LIT' : TENNESSEE_STORY_ROLE.guaranteedItem.toUpperCase()}</span>
          <div class="story-bar-wrap">
            <div class="story-bar-track"><div class="story-bar-fill" style="width:${pct}%"></div></div>
            <span class="story-panel-text">${done ? 'The Tennessee stage is lit for good. Keep on playing!' : ready ? 'Storybook Page recovered! Open scene now.' : `${spins}/${TENNESSEE_STORY_ROLE.objectiveSpins} spins to recover ${TENNESSEE_STORY_ROLE.guaranteedItem}<span class="misses-note"> (misses count)</span>`}</span>
          </div>
          ${ready ? '<button type="button" class="bonus-button story-jump-btn">Open Story Scene</button>' : ''}
        </div>
      `;
      const jump = panel.querySelector('.story-jump-btn');
      if (jump) jump.addEventListener('click', () => onOpenTennesseeStory?.(activeCabinetId));
      return;
    }
    const chapter = nextStory(save);
    if (!chapter) {
      panel.innerHTML = `
        <div class="story-panel-inner">
          <span class="story-badge done">★ CASE CLOSED</span>
          <span class="story-panel-text">All 6 chapters complete. Play as long as you like!</span>
        </div>
      `;
      return;
    }
    const needed = (chapter.index + 1) * 5;
    const remaining = Math.max(0, needed - save.storyPoints);
    const pct = Math.min(100, Math.round((save.storyPoints / needed) * 100));
    panel.innerHTML = `
      <div class="story-panel-inner">
        <span class="story-badge${chapter.ready ? ' ready' : ''}">CH ${chapter.chapter} · ${chapter.title}</span>
        <div class="story-bar-wrap">
          <div class="story-bar-track"><div class="story-bar-fill" style="width:${pct}%"></div></div>
          <span class="story-panel-text">${chapter.ready ? 'Scene ready! Visit the world or open now.' : `${save.storyPoints}/${needed} Story Points (${remaining} spin${remaining === 1 ? '' : 's'} to next clue · misses count)`}</span>
        </div>
        ${chapter.ready ? '<button type="button" class="bonus-button story-jump-btn">Play Story Scene</button>' : ''}
      </div>
    `;
    const jump = panel.querySelector('.story-jump-btn');
    if (jump) jump.addEventListener('click', () => onOpenStory?.(chapter));
  }

  // The machine's own picture inside a line of text or a small button, instead of the phone's emoji.
  function inlineSymbol(sym, cabinet) {
    const src = resolveThemeSymbolSrc(sym, cabinet.theme, currentArtwork);
    return src ? `<img class="sym-inline" src="${src}" alt="${getSymbolLabel(sym)}">` : sym;
  }

  function inlineSymbols(text, cabinet) {
    return [...new Set([...cabinet.symbols, '✦'])].reduce((out, sym) => sym.startsWith('tt-') ? out : out.replaceAll(sym, inlineSymbol(sym, cabinet)), text);
  }

  function renderSuperSpinBar(save, locked) {
    const cabinet = CABINETS[activeCabinetId];
    const btn = $('ticket-spin');
    const picker = $('super-symbol-picker');
    if (!cabinet || !btn) return;

    const mode = cabinet.superSpinMode ?? 'center-wild';
    const modeNames = {
      'center-wild': 'Super Spin · Center Wild',
      'chosen-symbol': 'Super Spin · Chosen Symbol',
      'preview-pattern': 'Super Spin · Diagonal+V Pattern',
      'expanded-wild': 'Super Spin · Expanded Wild',
    };
    btn.innerHTML = `Super Spin<span class="super-mode">${(modeNames[mode] ?? '').slice('Super Spin'.length)}</span> (1 🎟)`;
    btn.disabled = !save.tickets || locked;

    if (picker) {
      if (mode === 'chosen-symbol' && save.tickets > 0) {
        selectedSuperSymbol = cabinet.symbols.includes(selectedSuperSymbol) ? selectedSuperSymbol : cabinet.symbols[0];
        picker.classList.remove('hidden');
        picker.innerHTML = `<span class="super-pick-label">Boost:</span>` + cabinet.symbols.map((sym) =>
          `<button type="button" class="super-sym-btn${sym === selectedSuperSymbol ? ' active' : ''}" data-sym="${sym}" title="Boost ${getSymbolLabel(sym)}" aria-label="Boost ${getSymbolLabel(sym)}" ${locked ? 'disabled' : ''}>${inlineSymbol(sym, cabinet)}</button>`
        ).join('');
        picker.querySelectorAll('.super-sym-btn').forEach((b) => {
          b.addEventListener('click', () => {
            selectedSuperSymbol = b.dataset.sym;
            renderSuperSpinBar(getSave(), locked);
          });
        });
      } else {
        picker.classList.add('hidden');
        picker.innerHTML = '';
      }
    }
  }

  function renderBonusTrack(save) {
    if (!activeCabinetId) return;
    const bonus = save.bonuses[activeCabinetId];
    const cabinet = CABINETS[activeCabinetId];
    const tier = bonus.tier;
    const bonusTiers = getBonusTiers(activeCabinetId);
    const nextTierNumber = nextBonusTier(bonus);
    const nextTier = bonusTiers?.[nextTierNumber - 1];
    const modifier = save.cabinets[activeCabinetId]?.modifier;
    const isLocked = Boolean(save.pendingRound || phase === 'spinning' || phase === 'stopping' || phase === 'cascading');

    const pipsEl = $('bonus-pips');
    if (pipsEl) {
      pipsEl.innerHTML = Array.from({ length: 5 }, (_, index) => {
        const isNext = index + 1 === nextTierNumber;
        return `<i class="bonus-pip${index < tier ? ' earned' : ''}${isNext ? ' next' : ''}" title="Tier ${index + 1}">${index < tier && !isNext ? '✦' : index + 1}</i>`;
      }).join('');
      pipsEl.classList.toggle('hidden', !bonusTiers);
    }

    const chargeFill = $('charge-bar-fill');
    if (chargeFill) {
      const pct = bonusTiers ? Math.min(100, (bonus.charge / 4) * 100) : 0;
      chargeFill.style.width = `${pct}%`;
      chargeFill.parentElement.classList.toggle('hidden', !bonusTiers);
    }

    const streakBadge = $('streak-badge');
    if (streakBadge) {
      if (bonus.streak > 0) {
        streakBadge.innerHTML = `🔥 <span class="streak-word">Streak </span>${bonus.streak}${bonusTiers ? `<span class="streak-more"> (+${Math.min(bonus.streak, 4) * 15} cr bonus)</span>` : ''}`;
        streakBadge.classList.remove('hidden');
      } else {
        streakBadge.classList.add('hidden');
      }
    }

    const caption = $('bonus-caption');
    if (caption) {
      if (bonus.pendingPrize) {
        caption.textContent = `★ Tier ${bonus.pendingPrize.tier}: ${bonus.pendingPrize.title} READY!`;
      } else if (modifier) {
        caption.textContent = `Active boost: ${BONUS_EFFECTS[modifier]}`;
      } else if (bonusTiers && tier >= 5) {
        caption.textContent = `All 5 cleared! Next round: Tier ${nextTierNumber} · ${bonus.charge}/4 charged`;
      } else if (nextTier) {
        caption.textContent = `Next bonus: ${nextTier.title ?? nextTier[0]} · ${bonus.charge}/4 charged`;
      } else {
        caption.textContent = cabinet.promise ?? cabinet.subtitle;
      }
    }

    const resolveBtn = $('resolve-bonus');
    if (resolveBtn) {
      resolveBtn.classList.toggle('hidden', Boolean(save.pendingRound) || !bonus.pendingPrize);
      if (bonus.pendingPrize) {
        resolveBtn.textContent = `Play Tier ${bonus.pendingPrize.tier}: ${bonus.pendingPrize.title}`;
      }
    }

    // Primary Spin button adapts when a bonus is pending so the player is NEVER stuck!
    const spinBtn = $('spin');
    if (spinBtn) {
      if (bonus.pendingPrize && !save.pendingRound && !isLocked) {
        spinBtn.disabled = false;
        spinBtn.classList.add('bonus-ready-cta');
        spinBtn.innerHTML = `✦ PLAY TIER ${bonus.pendingPrize.tier} BONUS`;
      } else {
        spinBtn.classList.remove('bonus-ready-cta');
        paintSpinPrice(save);
        spinBtn.disabled = isLocked;
      }
    }

    renderGridSwitcher(save, isLocked || Boolean(bonus.pendingPrize));
    renderSuperSpinBar(save, isLocked || Boolean(bonus.pendingPrize));
    renderStoryPanel(save);
  }

  // Symbols are sized to the reel window the layout actually gave us, so every grid fits every screen
  function syncReelTileMetrics(rw, cols, rows) {
    const style = window.getComputedStyle(rw);
    const inner = (size, ...edges) => size - edges.reduce((sum, edge) => sum + (parseFloat(style[edge]) || 0), 0);
    const boxW = rw.clientWidth ? inner(rw.clientWidth, 'paddingLeft', 'paddingRight') : 640;
    const boxH = rw.clientHeight ? inner(rw.clientHeight, 'paddingTop', 'paddingBottom') : 340;
    const gap = Math.min(boxW, boxH) < 280 ? 4 : Math.min(boxW, boxH) < 340 ? 6 : 10;
    const fit = Math.floor(Math.min((boxW - gap * (cols - 1)) / cols, (boxH - gap * (rows - 1)) / rows));
    const tile = Math.max(24, Math.min(150, fit));
    rw.style.setProperty('--columns', cols);
    rw.style.setProperty('--rows', rows);
    rw.style.setProperty('--tile-size', `${tile}px`);
    rw.style.setProperty('--tile-gap', `${gap}px`);
  }

  // Turning the tablet, or the browser bar sliding away, changes the reel window
  const reelWindow = $('reel-window');
  if (reelWindow && 'ResizeObserver' in window) {
    new ResizeObserver(() => {
      const cols = Number(reelWindow.style.getPropertyValue('--columns'));
      const rows = Number(reelWindow.style.getPropertyValue('--rows'));
      if (activeCabinetId && cols && rows && reelWindow.clientHeight) syncReelTileMetrics(reelWindow, cols, rows);
    }).observe(reelWindow);
  }

  function renderBoard(reels, options = {}) {
    const rw = $('reel-window');
    if (!rw) return;
    const cabinet = CABINETS[activeCabinetId];
    const cols = reels.length;
    const rows = reels[0].length;
    const litRow = options.litRow ?? (cabinet?.litRow ? Math.floor(rows / 2) : null);
    const winningCells = new Set((options.winningLines ?? []).flat(1).map(c => c.join(':')));
    const scatterCells = new Set((options.scatterCells ?? []).map(c => c.join(':')));
    const clearedCells = new Set((options.clearedCells ?? []).map(c => c.join(':')));
    const dropping = Boolean(options.dropping);

    syncReelTileMetrics(rw, cols, rows);
    rw.dataset.stoppedCols = String(cols);

    const existingOverlay = $('pattern-overlay');
    const colEls = reels.map((column, c) => {
      const colEl = document.createElement('div');
      colEl.className = 'reel-column stopped';
      colEl.dataset.col = String(c);
      const strip = document.createElement('div');
      strip.className = 'reel-strip';
      column.forEach((symbol, r) => {
        const key = `${c}:${r}`;
        const cell = document.createElement('div');
        const classes = ['reel-cell'];
        if (litRow === r) classes.push('lit-row-cell');
        if (winningCells.has(key)) classes.push('winner');
        if (scatterCells.has(key)) classes.push('scatter-hit');
        if (clearedCells.has(key)) classes.push('clearing');
        if (dropping) classes.push('dropping');
        cell.className = classes.join(' ');
        cell.dataset.col = String(c);
        cell.dataset.row = String(r);
        cell.innerHTML = renderSymbolHTML(symbol, { isScatter: cabinet?.scatter === symbol, theme: cabinet?.theme, artwork: currentArtwork });
        strip.append(cell);
      });
      colEl.append(strip);
      return colEl;
    });

    rw.replaceChildren(...colEls);
    const svg = existingOverlay ?? document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'pattern-overlay';
    svg.setAttribute('class', 'pattern-overlay');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '';
    rw.append(svg);

    if ((options.lineDetails?.length ?? 0) > 0 || (options.fullLineDetails?.length ?? 0) > 0) {
      drawPatternLines(svg, cols, rows, options.lineDetails ?? [], options.fullLineDetails ?? []);
    }
  }

  function drawPatternLines(svg, cols, rows, lineDetails, fullLineDetails) {
    svg.setAttribute('viewBox', `0 0 ${cols * 100} ${rows * 100}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    const parts = [];

    lineDetails.forEach((detail, idx) => {
      const color = LINE_COLORS[idx % LINE_COLORS.length];
      const pts = detail.cells.map(([c, r]) => `${c * 100 + 50},${r * 100 + 50}`).join(' ');
      parts.push(`<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.82" class="pattern-trace-line"/>`);
      detail.cells.forEach(([c, r]) => {
        parts.push(`<circle cx="${c * 100 + 50}" cy="${r * 100 + 50}" r="11" fill="${color}" fill-opacity="0.35" stroke="${color}" stroke-width="3"/>`);
      });
    });

    fullLineDetails.forEach((fl) => {
      const pts = fl.cells.map(([c, r]) => `${c * 100 + 50},${r * 100 + 50}`).join(' ');
      parts.push(`<polyline points="${pts}" fill="none" stroke="#fff3a8" stroke-width="10" stroke-dasharray="14 8" stroke-linecap="round" stroke-opacity="0.9"/>`);
    });

    svg.innerHTML = parts.join('');
  }

  function renderWinBreakdown(round, cascadePhase = false) {
    const el = $('win-breakdown');
    if (!el) return;
    const chips = [];
    const details = cascadePhase && round.cascade ? round.cascade.lineDetails : (round.lineDetails ?? []);

    details.forEach((d, idx) => {
      const color = LINE_COLORS[idx % LINE_COLORS.length];
      const kindLabel = d.kind === 'diagonal' ? 'Diagonal' : d.kind === 'vertical' ? 'Vertical' : d.kind === 'zigzag' ? 'V-Wave' : 'Row';
      chips.push(`<span class="win-chip" style="--chip-color:${color}">${getSymbolLabel(d.symbol)} ${kindLabel}${d.litRow ? ' · LIT ROW' : ''}${d.hasWild ? ' · WILD' : ''} <strong>+${d.award}</strong></span>`);
    });

    if (!cascadePhase && round.scatterAward > 0) {
      chips.push(`<span class="win-chip chip-scatter">✦ ${round.scatterCells.length}× Scatter <strong>+${round.scatterAward}</strong></span>`);
    }
    if (!cascadePhase && round.fullLineAward > 0) {
      chips.push(`<span class="win-chip chip-full">★ Full Line <strong>+${round.fullLineAward}</strong></span>`);
    }
    if (cascadePhase && round.cascade?.amount > 0) {
      chips.push(`<span class="win-chip chip-cascade">⚡ 2× Cascade Bonus <strong>+${round.cascade.amount}</strong></span>`);
    }
    if (!cascadePhase && round.heroBonusAward > 0) {
      chips.push(`<span class="win-chip chip-hero">${round.heroAffinity?.label ?? '★ Hero Bonus'} <strong>+${round.heroBonusAward}</strong></span>`);
    }
    if (round.progressiveHit?.amount > 0) {
      chips.unshift(`<span class="win-chip chip-prog">🏆 ${jackpotName(round)} <strong>+${round.progressiveHit.amount.toLocaleString()}</strong></span>`);
    }

    el.innerHTML = chips.join('');
    el.scrollLeft = 0;
    el.classList.toggle('hidden', chips.length === 0);
  }

  function renderIdleReels(save) {
    if (!activeCabinetId) return;
    const cabinet = CABINETS[activeCabinetId];
    const grid = GRIDS[currentGridId(save)];
    const idleReels = Array.from({ length: grid.columns }, (_, c) =>
      Array.from({ length: grid.rows }, (_, r) => cabinet.symbols[(c + r) % cabinet.symbols.length])
    );
    renderBoard(idleReels, {});
    const breakdown = $('win-breakdown');
    if (breakdown) {
      breakdown.innerHTML = '';
      breakdown.classList.add('hidden');
    }
  }

  function showWinMessage(text, kind = '') {
    const el = $('win-message');
    if (!el) return;
    el.textContent = text;
    el.className = `win-message visible ${kind}`;
  }

  function buildSpinningReels(round) {
    const rw = $('reel-window');
    const cabinet = CABINETS[round.cabinetId];
    const cols = round.reels.length;
    const rows = round.reels[0].length;
    const litRow = round.litRow ?? null;

    syncReelTileMetrics(rw, cols, rows);
    rw.dataset.stoppedCols = '0';

    const colEls = round.reels.map((finalCol, c) => {
      const colEl = document.createElement('div');
      colEl.className = 'reel-column is-spinning';
      colEl.dataset.col = String(c);

      const strip = document.createElement('div');
      strip.className = 'reel-strip spinning-strip';

      // Build cycling filler symbols + final committed symbols for genuine visible vertical spin
      const fillerCount = rows * 3;
      const cells = [];
      for (let i = 0; i < fillerCount; i++) {
        const sym = cabinet.symbols[(c * 3 + i) % cabinet.symbols.length];
        const cell = document.createElement('div');
        cell.className = 'reel-cell spin-blur-cell';
        cell.innerHTML = renderSymbolHTML(sym, { isScatter: cabinet.scatter === sym, theme: cabinet.theme, artwork: currentArtwork });
        cells.push(cell);
      }
      finalCol.forEach((sym, r) => {
        const cell = document.createElement('div');
        cell.className = `reel-cell final-cell${litRow === r ? ' lit-row-cell' : ''}`;
        cell.dataset.col = String(c);
        cell.dataset.row = String(r);
        cell.innerHTML = renderSymbolHTML(sym, { isScatter: cabinet.scatter === sym, theme: cabinet.theme, artwork: currentArtwork });
        cells.push(cell);
      });

      strip.append(...cells);
      colEl.append(strip);
      return colEl;
    });

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'pattern-overlay';
    svg.setAttribute('class', 'pattern-overlay');
    svg.setAttribute('aria-hidden', 'true');
    rw.replaceChildren(...colEls, svg);
  }

  function hasEarlyAnticipation(round) {
    if (round.reels.length < 3) return false;
    const col0 = round.reels[0];
    const col1 = round.reels[1];
    for (let r = 0; r < col0.length; r++) {
      if (col0[r] === col1[r] || isWildSymbol(col0[r]) || isWildSymbol(col1[r])) return true;
    }
    const cabinet = CABINETS[round.cabinetId];
    if (cabinet.scatter) {
      const earlyScatters = [...col0, ...col1].filter(s => s === cabinet.scatter).length;
      if (earlyScatters >= 2) return true;
    }
    return false;
  }

  function animateRound(round, recovering = false) {
    clearTimers();
    const myToken = ++spinToken;
    const save = getSave();
    const reduced = Boolean(save.settings.reducedMotion);
    const cols = round.reels.length;

    $('bonus-overlay')?.classList.add('hidden');
    $('win-breakdown')?.classList.add('hidden');
    setPhase('spinning');
    renderBonusTrack(save);
    renderProgressiveMeters();
    showWinMessage(recovering ? 'Picking up your saved spin…' : 'Reels spinning, good luck!');
    setCharacterLine(
      CABINETS[round.cabinetId]?.isTennesseeTheme
        ? pickTennesseeLine('spinStart', round.sequence)
        : (recovering ? 'Welcome back! Resuming your saved spin.' : 'Watch the reels lock in!')
    );

    playSound('spinStart', save.settings);

    if (reduced) {
      // Reduced-motion readable sequential reveal (column-by-column without rapid scroll)
      const rw = $('reel-window');
      rw.dataset.stoppedCols = '0';
      renderBoard(round.reels, { litRow: round.litRow });
      const colEls = [...rw.querySelectorAll('.reel-column')];
      colEls.forEach(el => el.classList.add('rm-hidden-col'));

      colEls.forEach((colEl, c) => {
        schedule(() => {
          if (myToken !== spinToken || activeCabinetId !== round.cabinetId) return;
          setPhase('stopping');
          colEl.classList.remove('rm-hidden-col');
          colEl.classList.add('rm-revealed-col');
          rw.dataset.stoppedCols = String(c + 1);
          playSound('reelStop', getSave().settings, { column: c });
          showWinMessage(`Reel ${c + 1} of ${cols} locked…`);
        }, 110 * (c + 1));
      });

      schedule(() => finalizeRound(round, myToken, true), 110 * cols + 150);
      return;
    }

    // Normal motion: genuine spinning strips + staggered reel-by-reel stops + anticipation
    buildSpinningReels(round);
    const anticipate = hasEarlyAnticipation(round);
    const baseStop = 420;
    const stepStop = 260;

    for (let c = 0; c < cols; c++) {
      const extraDelay = anticipate && c >= 2 ? 220 : 0;
      const stopAt = baseStop + c * stepStop + extraDelay;

      if (anticipate && c === 2) {
        schedule(() => {
          if (myToken !== spinToken || activeCabinetId !== round.cabinetId) return;
          const rw = $('reel-window');
          rw.querySelectorAll('.reel-column.is-spinning').forEach(el => el.classList.add('anticipation'));
          playSound('anticipation', getSave().settings);
          showWinMessage('Match building — watch the remaining reels!');
        }, baseStop + stepStop + 30);
      }

      schedule(() => {
        if (myToken !== spinToken || activeCabinetId !== round.cabinetId) return;
        setPhase('stopping');
        const rw = $('reel-window');
        const colEl = rw.querySelector(`.reel-column[data-col="${c}"]`);
        if (colEl) {
          colEl.classList.remove('is-spinning', 'anticipation');
          colEl.classList.add('stopped', 'landing-bounce');
          const strip = colEl.querySelector('.reel-strip');
          if (strip) {
            // Keep only the final committed cells so the column locks cleanly on exact outcomes
            const finals = [...strip.querySelectorAll('.final-cell')];
            strip.classList.remove('spinning-strip');
            strip.replaceChildren(...finals);
          }
        }
        rw.dataset.stoppedCols = String(c + 1);
        playSound('reelStop', getSave().settings, { column: c });
      }, stopAt);
    }

    const allStoppedAt = baseStop + (cols - 1) * stepStop + (anticipate ? 220 : 0) + 180;
    schedule(() => finalizeRound(round, myToken, false), allStoppedAt);
  }

  function finalizeRound(round, myToken, reduced) {
    if (myToken !== spinToken || activeCabinetId !== round.cabinetId) return;
    setPhase('evaluating');
    const settledOk = onSettleRound(round.id);
    if (!settledOk) {
      setPhase('idle');
      renderBonusTrack(getSave());
      return;
    }

    const save = getSave();
    if (round.butterflyTransform && !reduced) {
      renderBoard(round.butterflyTransform.preReels, { litRow: round.litRow });
      showWinMessage('🦋 Butterfly Transformation! Upgrading symbols…', 'feature');
      setCharacterLine(pickTennesseeLine('transformation', round.sequence));
      schedule(() => {
        if (myToken !== spinToken || activeCabinetId !== round.cabinetId) return;
        completeFinalizeDisplay(round, myToken, reduced);
      }, 620);
      return;
    }
    completeFinalizeDisplay(round, myToken, reduced);
  }

  function completeFinalizeDisplay(round, myToken, reduced) {
    const save = getSave();
    const jackpot = round.progressiveHit?.amount ?? 0;
    const totalWin = round.baseAward + jackpot;
    renderProgressiveMeters();
    renderBoard(round.reels, {
      litRow: round.litRow,
      winningLines: round.winningLines,
      lineDetails: round.lineDetails,
      scatterCells: round.scatterCells,
      fullLineDetails: round.fullLineDetails,
    });
    renderWinBreakdown(round, false);

    // Point-of-play floating feedback
    showFloatFeedback('+1 Story', 'story');
    if (round.butterflyTransform) {
      showFloatFeedback(`🦋 ${round.butterflyTransform.targets.length}× Upgraded!`, 'charge');
    }
    if (round.chargeAfter > round.chargeBefore && getBonusTiers(round.cabinetId)) {
      showFloatFeedback(`Charge ${round.chargeAfter}/4`, 'charge');
      playSound('chargeGain', save.settings, { charge: round.chargeAfter });
    }
    if (totalWin > 0) {
      showFloatFeedback(`+${totalWin.toLocaleString()} Credits`, 'credits');
      if (round.streakAfter > 1) showFloatFeedback(`Streak ×${round.streakAfter}!`, 'streak');
      playSound(totalWin >= 60 ? 'winBig' : 'winSmall', save.settings);
      if (totalWin >= 60 || jackpot) playVoice(jackpot ? 'jackpot' : 'win', save.settings, { character: getPlayableHero(save.settings.avatarIndex ?? 0).id });
      if (round.scatterAward > 0) playSound('scatterHit', save.settings);
    }

    const initialSummary = buildWinSummary(round, false);
    showWinMessage(initialSummary, jackpot ? 'feature' : totalWin ? 'positive' : 'soft');
    if (CABINETS[round.cabinetId]?.isTennesseeTheme) {
      const trigger = totalWin >= 100 ? 'largeWin' : totalWin >= 35 ? 'mediumWin' : totalWin > 0 ? 'smallWin' : 'loss';
      setCharacterLine(pickTennesseeLine(trigger, round.sequence));
    } else {
      setCharacterLine(jackpot
        ? `You hit the ${jackpotName(round)}! That is ${jackpot.toLocaleString()} Bread, all yours!`
        : totalWin ? `Nice hit! ${initialSummary}` : 'Every spin moves your story forward!');
    }
    onUpdateWallet();

    // Animated cascade sequence if applicable
    if (round.cascade && round.cascade.clearedCells?.length) {
      schedule(() => {
        if (myToken !== spinToken || activeCabinetId !== round.cabinetId) return;
        setPhase('cascading');
        showWinMessage('Matched symbols clearing for Cascade Drop!', 'feature');
        playSound('cascadeClear', getSave().settings);
        renderBoard(round.reels, {
          litRow: round.litRow,
          clearedCells: round.cascade.clearedCells,
        });

        schedule(() => {
          if (myToken !== spinToken || activeCabinetId !== round.cabinetId) return;
          playSound('cascadeDrop', getSave().settings);
          renderBoard(round.cascade.reels, {
            litRow: round.litRow,
            winningLines: round.cascade.winningLines,
            lineDetails: round.cascade.lineDetails,
            dropping: true,
          });
          renderWinBreakdown(round, true);
          const jackpotLead = jackpot ? `${jackpotName(round)}! +${jackpot.toLocaleString()} · ` : '';
          const cascadeMsg = round.cascade.amount > 0
            ? `${jackpotLead}2× Cascade Hit! +${round.cascade.amount.toLocaleString()} cr · Total ${totalWin.toLocaleString()} credits`
            : `${jackpotLead}Cascade dropped! Total win: ${totalWin.toLocaleString()} credits`;
          showWinMessage(cascadeMsg, jackpot ? 'feature' : 'positive');
          if (round.cascade.amount > 0) {
            playSound('winBig', getSave().settings);
          }
          finishEvaluation(round, myToken);
        }, reduced ? 160 : 480);
      }, reduced ? 180 : 720);
      return;
    }

    finishEvaluation(round, myToken);
  }

  function finishEvaluation(round, myToken) {
    if (myToken !== spinToken || activeCabinetId !== round.cabinetId) return;
    const save = getSave();
    const pendingEgg = save.cabinets[round.cabinetId]?.pendingEgg;
    if (pendingEgg) {
      openGoldenEggOverlay(pendingEgg);
      return;
    }
    const pendingPrize = save.bonuses[round.cabinetId]?.pendingPrize;
    setMusic('cabinet', round.cabinetId, pendingPrize?.tier ?? save.bonuses[round.cabinetId]?.tier ?? 0, save.settings);
    if (pendingPrize) {
      setPhase('feature-pending');
      playSound('bonusUnlock', save.settings);
      playVoice('bonus', save.settings, { character: getPlayableHero(save.settings.avatarIndex ?? 0).id });
      showWinMessage(`✦ Tier ${pendingPrize.tier} Unlocked: ${pendingPrize.title}! Press Play Bonus!`, 'feature');
      setCharacterLine(
        CABINETS[round.cabinetId]?.isTennesseeTheme
          ? pickTennesseeLine('featureTrigger', pendingPrize.tier)
          : `Bonus ready! Open "${pendingPrize.title}" right now or come back to it anytime.`
      );
    } else {
      setPhase(round.baseAward > 0 ? 'celebrating' : 'idle');
      const skipCelebration = () => {
        if (myToken === spinToken && phase === 'celebrating') setPhase('idle');
      };
      $('reel-window')?.addEventListener('click', skipCelebration, { once: true });
      schedule(skipCelebration, 900);
    }
    renderBonusTrack(save);
    onUpdateWallet();
  }

  function openGoldenEggOverlay(egg) {
    const overlay = $('bonus-overlay');
    if (!overlay) return;
    const save = getSave();
    const reduced = Boolean(save.settings.reducedMotion);
    let step = reduced ? 3 : 0;
    const states = ['Waiting', 'Glowing', 'Glowing Brighter', 'Reveal!'];
    setPhase('feature-playing');
    overlay.classList.remove('hidden');
    overlay.innerHTML = `
      <div class="bonus-stage-card egg-mystery-card" data-egg-step="${step}">
        <div class="bonus-stage-header">
          <div>
            <p class="eyebrow">GOLDEN EGG MYSTERY</p>
            <h2 class="bonus-stage-title">Tap the Golden Egg to Crack It!</h2>
            <p class="bonus-stage-prompt" id="egg-state-label">State: ${states[step]}</p>
          </div>
          <button type="button" class="quiet-button" id="egg-skip-btn">Reveal Now</button>
        </div>
        <div class="egg-stage-body">
          <button type="button" class="egg-crack-btn" id="egg-crack-btn" aria-label="Crack Golden Egg">
            <img class="egg-art-img" src="/assets/themes/tennessee/tennessee-sym-golden-egg.png" alt="Golden Egg">
            <span class="egg-crack-overlay"></span>
          </button>
          <p class="egg-reward-banner hidden" id="egg-reward-banner">${egg.label}</p>
        </div>
      </div>
    `;

    const settleEgg = () => {
      const settled = onRevealEgg?.(activeCabinetId);
      overlay.classList.add('hidden');
      if (settled) {
        showFloatFeedback(settled.label, 'credits');
        showWinMessage(`🥚 ${settled.label}`, 'positive');
        setCharacterLine(pickTennesseeLine('majorCelebration', settled.amount));
      }
      setPhase('idle');
      renderBonusTrack(getSave());
      onUpdateWallet();
    };

    const card = overlay.querySelector('.egg-mystery-card');
    const stateLabel = overlay.querySelector('#egg-state-label');
    const banner = overlay.querySelector('#egg-reward-banner');
    const crackBtn = overlay.querySelector('#egg-crack-btn');
    const skipBtn = overlay.querySelector('#egg-skip-btn');

    if (reduced) {
      banner.classList.remove('hidden');
      skipBtn.textContent = 'Collect Reward';
    }

    crackBtn.addEventListener('click', () => {
      if (step < 3) {
        step++;
        card.dataset.eggStep = String(step);
        stateLabel.textContent = `State: ${states[step]}`;
        playSound(step === 3 ? 'winBig' : 'objectReveal', getSave().settings);
        if (step === 3) {
          banner.classList.remove('hidden');
          skipBtn.textContent = 'Collect Reward';
        }
      } else {
        settleEgg();
      }
    });

    skipBtn.addEventListener('click', settleEgg);
  }

  function jackpotName(round) {
    return `${String(round.progressiveHit.tier ?? '').toUpperCase()} JACKPOT`.trim();
  }

  function buildWinSummary(round, includeCascade = true) {
    const jackpotLead = round.progressiveHit?.amount > 0 ? `${jackpotName(round)}! +${round.progressiveHit.amount.toLocaleString()} Bread` : '';
    if (!round.baseAward) return jackpotLead || 'Stay cool, baby—every spin moves the picture forward! (+1 Story)';
    const parts = [];
    const lineCount = round.winningLines.length + (includeCascade ? (round.cascade?.winningLines.length ?? 0) : 0);
    if (lineCount) parts.push(`${lineCount} line${lineCount === 1 ? '' : 's'}`);
    if (round.scatterAward) parts.push(`scatter +${round.scatterAward}`);
    if (round.fullLineAward) parts.push(`full line +${round.fullLineAward}`);
    if (includeCascade && round.cascade?.amount) parts.push(`cascade +${round.cascade.amount}`);
    const hype = round.baseAward >= 80 ? 'DYN-O-MITE!' : 'SOLID!';
    if (jackpotLead) return `${jackpotLead} · plus ${round.baseAward.toLocaleString()} Bread${lineCount ? ` on ${lineCount} line${lineCount === 1 ? '' : 's'}` : ''}`;
    return `${hype} ${round.baseAward.toLocaleString()} Bread · ${parts.join(' · ')}`;
  }

  function openBonusFeature() {
    if (!['idle', 'feature-pending', 'celebrating'].includes(phase)) return; // let the win finish first
    const save = getSave();
    if (!activeCabinetId || save.pendingRound) return;
    const prize = save.bonuses[activeCabinetId]?.pendingPrize;
    if (!prize) return;
    setPhase('feature-playing');
    renderBonusOverlay({
      overlayEl: $('bonus-overlay'),
      cabinet: CABINETS[activeCabinetId],
      prize,
      gridId: currentGridId(save),
      settings: save.settings,
      artwork: currentArtwork,
      onSettle: (choiceIndex, extra) => {
        const reward = onRevealBonus(activeCabinetId, choiceIndex, extra);
        setMusic('cabinet', activeCabinetId, getSave().bonuses[activeCabinetId]?.tier ?? 0, getSave().settings);
        $('bonus-overlay').classList.add('hidden');
        if (reward) {
          showFloatFeedback(`+${reward.amount.toLocaleString()} Credits`, 'credits');
          if (reward.effect === 'ticket') showFloatFeedback('+1 Spin Ticket', 'ticket');
          showWinMessage(
            `Tier ${reward.tier} Complete · +${reward.amount.toLocaleString()} credits${reward.effect ? ` + ${BONUS_EFFECTS[reward.effect]}` : ''}`,
            'positive'
          );
          setCharacterLine(`Awesome! You cleared Tier ${reward.tier} (${reward.title}).`);
        }
        setPhase('idle');
        applyCabinetTheme(CABINETS[activeCabinetId], currentArtwork);
        renderBonusTrack(getSave());
        onUpdateWallet();
      },
      onClose: () => {
        setPhase('feature-pending');
        renderBonusTrack(getSave());
      },
    });
  }

  function openPaytableModal() {
    const save = getSave();
    const cabinet = CABINETS[activeCabinetId];
    if (!cabinet) return;
    const gridId = currentGridId(save);
    const grid = GRIDS[gridId];
    const stats = simulate(activeCabinetId, 4_000, 10, save.settings.matchProfile, save.settings.creditRisk, gridId);
    const tiers = getBonusTiers(activeCabinetId);

    const activePatterns = ['Three in a row across'];
    if (cabinet.diagonals) activePatterns.push('Three on a diagonal');
    if (cabinet.vertical) activePatterns.push('Three in a column');
    if (cabinet.litRow) activePatterns.push('The glowing middle row pays 50% more');
    if (cabinet.scatter) activePatterns.push(`Scatter: 3 or more ${getSymbolLabel(cabinet.scatter)} anywhere`);
    if (cabinet.fullLine) activePatterns.push('A whole matching row or column pays a bonus');
    if (cabinet.cascade) activePatterns.push('Winning symbols drop away, and wins on the new ones count double');
    if (cabinet.wild || cabinet.wildMode === 'roaming') activePatterns.push('One Wild lands on every spin');

    const symbolCards = cabinet.symbols.map(sym => `
      <div class="paytable-sym">
        ${renderSymbolHTML(sym, { isScatter: cabinet.scatter === sym, theme: cabinet.theme, artwork: currentArtwork })}
        <strong>${getSymbolLabel(sym)}</strong>
        <small>${cabinet.scatter === sym ? 'Pays anywhere (3 or more)' : 'Pays in a line'}</small>
      </div>
    `).join('');

    const tierHtml = tiers
      ? `<div class="paytable-section">
          <h3>5-Tier Interactive Bonus Ladder</h3>
          <ol class="paytable-tiers">${tiers.map((t, i) => `<li><strong>Tier ${i + 1}: ${t.title}</strong> — ${t.prompt}</li>`).join('')}</ol>
        </div>`
      : '';

    onOpenModal(
      `${cabinet.title} · Paytable & Rules`,
      `
        <p class="modal-lede">${cabinet.promise ?? cabinet.subtitle}</p>
        <div class="paytable-section">
          <h3>Symbols (${grid.label})</h3>
          <div class="paytable-sym-grid">${symbolCards}</div>
        </div>
        <div class="paytable-section">
          <h3>Ways to win</h3>
          <ul class="paytable-list">${activePatterns.map(p => `<li>${p}</li>`).join('')}</ul>
        </div>
        <div class="paytable-section">
          <h3>For example</h3>
          <p class="paytable-example">${inlineSymbols(cabinet.workedExample ?? 'Three matching symbols in a line win a prize.', cabinet)}</p>
        </div>
        <div class="paytable-section">
          <h3>How wins add up</h3>
          <ul class="paytable-list">${CABINET_RULES.awardOrder.map(r => `<li>${r}</li>`).join('')}</ul>
          <p class="paytable-note">${CABINET_RULES.overlap} ${CABINET_RULES.wildRule}</p>
        </div>
        ${tierHtml}
        <div class="paytable-stats">
          <div class="journal-stat"><span>Spins that win something (${grid.short})</span><strong>${(stats.hitRate * 100).toFixed(1)}%</strong></div>
          <div class="journal-stat"><span>Base return (${save.settings.creditRisk === 'free' ? 'Free Play' : save.settings.matchProfile})</span><strong>${stats.returnRate === null ? 'Free Play' : (stats.returnRate * 100).toFixed(1) + '%'}</strong></div>
          ${stats.scatterRate ? `<div class="journal-stat"><span>Spins with a scatter prize</span><strong>${(stats.scatterRate * 100).toFixed(1)}%</strong></div>` : ''}
          ${stats.cascadeRate ? `<div class="journal-stat"><span>Spins with a second-drop win</span><strong>${(stats.cascadeRate * 100).toFixed(1)}%</strong></div>` : ''}
        </div>
      `,
      [],
      'CABINET PAYTABLE & RULES'
    );
  }

  return {
    open(id, save, bet, artwork) {
      clearTimers();
      spinToken++;
      activeCabinetId = id;
      selectedSuperSymbol = CABINETS[id]?.symbols?.[0] ?? null;
      const cabinet = CABINETS[id];
      document.body.classList.add('in-cabinet');
      // 'Tennessee Talkin’: Cinderella Encore' shows only its second half on the smallest screens
      const [lead, ...rest] = cabinet.title.split(': ');
      if (rest.length) $('cabinet-title').innerHTML = `<span class="title-lead">${lead}: </span>${rest.join(': ')}`;
      else $('cabinet-title').textContent = cabinet.title;
      $('cabinet-kicker').textContent = cabinet.kicker;
      $('cabinet-subtitle').textContent = cabinet.subtitle;
      $('bonus-overlay')?.classList.add('hidden');
      applyCabinetTheme(cabinet, artwork);
      renderModeAndStake(save, bet);
      renderIdleReels(save);
      if (save.pendingRound?.cabinetId === id) {
        animateRound(save.pendingRound, true);
      } else if (save.cabinets[id]?.pendingEgg) {
        openGoldenEggOverlay(save.cabinets[id].pendingEgg);
      } else if (save.bonuses[id]?.pendingPrize) {
        setPhase('feature-pending');
        showWinMessage(`✦ Tier ${save.bonuses[id].pendingPrize.tier} Bonus waiting: ${save.bonuses[id].pendingPrize.title}`, 'feature');
        renderBonusTrack(save);
      } else {
        setPhase('idle');
        showWinMessage(window.matchMedia('(pointer: coarse)').matches ? 'Tap Spin to play!' : 'Press Spin or Space/Enter to play!', 'soft');
        renderBonusTrack(save);
      }
    },
    closeBonusOverlay() {
      const ov = $('bonus-overlay');
      if (!ov || ov.classList.contains('hidden')) return false;
      ov.classList.add('hidden');
      const waiting = getSave();
      const egg = waiting.cabinets[activeCabinetId]?.pendingEgg;
      if (phase === 'feature-playing') setPhase(waiting.bonuses[activeCabinetId]?.pendingPrize ? 'feature-pending' : 'idle');
      if (egg) showWinMessage('Your Golden Egg is waiting. Press Spin to open it.', 'feature');
      renderBonusTrack(getSave());
      return true;
    },
    close() {
      clearTimers();
      spinToken++;
      activeCabinetId = null;
      document.body.classList.remove('in-cabinet');
      setPhase('idle');
      $('bonus-overlay')?.classList.add('hidden');
    },
    getActiveId: () => activeCabinetId,
    getPhase,
    getSuperOptions: () => ({
      superVariant: CABINETS[activeCabinetId]?.superSpinMode ?? 'center-wild',
      chosenSymbol: selectedSuperSymbol,
    }),
    animateRound,
    renderIdleReels,
    renderBonusTrack,
    renderModeAndStake,
    renderStoryPanel,
    openBonusFeature,
    openGoldenEggOverlay,
    openPaytableModal,
    applyCabinetTheme,
    showWinMessage,
  };
}
