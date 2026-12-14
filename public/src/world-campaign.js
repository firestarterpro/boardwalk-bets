import { STORY, STORY_CONTACTS, STORY_SCENES } from './content.js';
import { completeStory, completeTennesseeStory, nextStory } from './game.js';
import { persistSave } from './storage.js';
import { playSound } from './audio.js';
import { renderCharacterPortraitSVG } from './symbols.js';
import { TENNESSEE_STORY_ROLE } from './tennessee.js';
import { getStoryLeadProfile } from './npcs.js';
import { openLiveBrawl } from './brawl.js';

// In-world campaign props and NPCs that visibly change the boardwalk/ship world as chapters complete.
export function getWorldStoryProps(scene, save) {
  const done = save.storyPath.length;
  const chapter = nextStory(save);
  const props = [];

  if (scene === 'boardwalk') {
    props.push({
      id: 'prop-departure-display',
      kind: 'story-prop',
      chapterIndex: 0,
      x: 11.3,
      y: 6.0,
      label: done >= 1 ? 'Departure Display (Online)' : 'Slick Velvet & Departure Display',
      prompt: done >= 1 ? 'Inspect the restored Departure Display' : 'Talk to Slick Velvet at the Departure Display',
      status: done >= 1 ? 'restored' : chapter?.index === 0 && chapter.ready ? 'ready' : 'active-clue',
      icon: done >= 1 ? '🧭' : '⚠️',
    });
  }

  if (scene === 'corridor') {
    props.push({
      id: 'prop-route-chart',
      kind: 'story-prop',
      chapterIndex: 1,
      x: 6.0,
      y: 4.9,
      label: done >= 2 ? 'Ship Chart (Contradiction Logged)' : 'Captain Thunder & Route Chart',
      prompt: done >= 2 ? 'Review Captain Thunder’s Route Chart' : 'Inspect the Crooked Compass with Captain Thunder',
      status: done >= 2 ? 'restored' : chapter?.index === 1 && chapter.ready ? 'ready' : 'active-clue',
      icon: done >= 2 ? '🗺️' : '📍',
    });
  }

  if (scene === 'casino') {
    props.push({
      id: 'prop-harbor-beacon',
      kind: 'story-prop',
      chapterIndex: 2,
      x: 7.6,
      y: 3.4,
      label: done >= 3 ? 'Harbor Beacon (Lit)' : 'Dark Harbor Beacon',
      prompt: done >= 3 ? 'Admire the sweeping Harbor Beacon' : 'Relight the Harbor Beacon',
      status: done >= 3 ? 'restored' : chapter?.index === 2 && chapter.ready ? 'ready' : 'active-clue',
      icon: done >= 3 ? '🔦' : '💡',
    });

    if (done >= 3 || (chapter?.index === 3)) {
      props.push({
        id: 'prop-service-cabinet',
        kind: 'story-prop',
        chapterIndex: 3,
        x: 10.3,
        y: 3.2,
        label: done >= 4 ? 'Service Cabinet (Transmitter Recovered)' : 'Locked Service Cabinet',
        prompt: done >= 4 ? 'Inspect the opened Service Cabinet' : 'Recover the Transmitter from the Service Cabinet',
        status: done >= 4 ? 'restored' : chapter?.index === 3 && chapter.ready ? 'ready' : 'active-clue',
        icon: done >= 4 ? '📻' : '🔐',
      });
    }
  }

  if (scene === 'lounge') {
    props.push({
      id: 'prop-radio-console',
      kind: 'story-prop',
      chapterIndex: 4,
      x: 3.6,
      y: 4.2,
      label: done >= 5 ? 'Radio Console (Decoded)' : 'Promenade Radio Console',
      prompt: done >= 5 ? 'Replay the decoded Radio Reply' : 'Use the Radio Console to contact a decoder',
      status: done >= 5 ? 'restored' : chapter?.index === 4 && chapter.ready ? 'ready' : 'active-clue',
      icon: done >= 5 ? '📡' : '🎙️',
    });
    props.push({
      id: 'prop-cargo-shuffle',
      kind: 'activity-cargo',
      x: 13.5,
      y: 9.2,
      label: 'Cargo Shuffle Table',
      prompt: 'Play Cargo Shuffle puzzle (earn Spin Tickets)',
      status: 'activity',
      icon: '📦',
    });
  }

  if (scene === 'deck') {
    props.push({
      id: 'prop-elena-helm',
      kind: 'story-prop',
      chapterIndex: 5,
      x: 9,
      y: 4.5,
      label: done >= 6 ? 'Lady Starlight · Groove Restored!' : 'Lady Starlight',
      prompt: done >= 6 ? 'Celebrate with Lady Starlight' : 'Meet Lady Starlight at the Helm',
      status: done >= 6 ? 'restored' : 'ready',
      icon: done >= 6 ? '🌟' : '⚓',
    });
  }

  return props;
}

// Draw staged story props and chapter-driven world changes on the 3:2 world rect
export function drawWorldStoryLayer(ctx, scene, rect, save, timestamp) {
  const { x: rx, y: ry, w: width, h: height, unit } = rect;
  const done = save.storyPath.length;
  const props = getWorldStoryProps(scene, save);

  // Chapter-driven environmental effects
  if (scene === 'boardwalk' && done >= 1) {
    ctx.save();
    const grad = ctx.createRadialGradient(rx + width * 0.5, ry + height * 0.3, 10, rx + width * 0.5, ry + height * 0.3, width * 0.4);
    grad.addColorStop(0, 'rgba(255, 224, 130, 0.22)');
    grad.addColorStop(1, 'rgba(255, 224, 130, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(rx, ry, width, height);
    ctx.restore();
  }

  if (scene === 'casino' && done >= 3) {
    // Sweeping golden Harbor Beacon beam from the painted lighthouse (7.6, 3.0)
    ctx.save();
    const bx = rx + (7.6 / 18) * width;
    const by = ry + (3.0 / 12) * height;
    const angle = save.settings.reducedMotion ? 0.5 : Math.sin(timestamp / 1100) * 0.85 + Math.PI / 2;
    ctx.translate(bx, by);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 0, -height * 0.45);
    beam.addColorStop(0, 'rgba(255, 225, 130, 0.35)');
    beam.addColorStop(1, 'rgba(255, 225, 130, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-width * 0.1, -height * 0.45);
    ctx.lineTo(width * 0.1, -height * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  if ((scene === 'lounge' || scene === 'casino') && (save.cabinets?.tennessee?.storyComplete || save.cabinets?.['tennessee-encore']?.storyComplete)) {
    ctx.save();
    const mx = rx + ((scene === 'casino' ? 9.0 : 8.85) / 18) * width;
    const my = ry + ((scene === 'casino' ? 5.85 : 4.25) / 12) * height;
    const grad = ctx.createRadialGradient(mx, my, 4, mx, my, unit * 1.4);
    grad.addColorStop(0, 'rgba(255, 215, 110, 0.38)');
    grad.addColorStop(1, 'rgba(255, 215, 110, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(mx - unit * 1.5, my - unit * 1.5, unit * 3, unit * 3);
    ctx.restore();
  }

  if (scene === 'deck' && done >= 6) {
    ctx.save();
    for (let i = 0; i < 14; i++) {
      const sx = rx + (((i * 137) % 100) / 100) * width;
      const sy = ry + (((i * 73) % 45) / 100) * height;
      const alpha = save.settings.reducedMotion ? 0.65 : 0.35 + 0.45 * Math.abs(Math.sin(timestamp / 500 + i));
      ctx.fillStyle = `rgba(255, 234, 165, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Draw interactive prop/NPC badges in the world
  for (const prop of props) {
    const px = rx + (prop.x / 18) * width;
    const py = ry + (prop.y / 12) * height;
    const pulse = prop.status === 'ready' && !save.settings.reducedMotion
      ? 1 + 0.1 * Math.sin(timestamp / 240)
      : 1;

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(pulse, pulse);

    const ringColor = prop.status === 'ready' ? '#ffe082'
      : prop.status === 'restored' ? '#7ce8a8'
      : prop.status === 'activity' ? '#89c9ff'
      : '#e88b6b';

    ctx.fillStyle = 'rgba(16, 24, 30, 0.88)';
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = prop.status === 'ready' ? 3 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(14, unit * 0.3), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.font = `${Math.max(14, Math.round(unit * 0.3))}px system-ui`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(prop.icon, 0, 1);
    ctx.restore();

    // Label pill
    ctx.save();
    ctx.font = `600 ${Math.max(9, Math.round(unit * 0.15))}px system-ui`;
    ctx.textAlign = 'center';
    const textW = ctx.measureText(prop.label).width + 10;
    ctx.fillStyle = 'rgba(14, 20, 26, 0.84)';
    ctx.beginPath();
    ctx.roundRect(px - textW / 2, py + Math.max(16, unit * 0.34), textW, 17, 5);
    ctx.fill();
    ctx.fillStyle = prop.status === 'ready' ? '#ffe8a3' : '#ece4d4';
    ctx.fillText(prop.label, px, py + Math.max(16, unit * 0.34) + 12);
    ctx.restore();
  }
}

const STORY_ART_SLOTS = {
  invitation: 'story.invitation',
  marker: 'story.beacon',
  'false-route': 'story.beacon',
  transmitter: 'story.transmitter',
  reply: 'story.transmitter',
  finale: 'story.finale',
};

// Interactive staged story scene modal (works both from in-world prop interaction AND from Journal/Story Panel)
export function openStagedStoryScene({ chapter, save, writeSave, openModal, closeModal, onComplete, artwork = null }) {
  const portrait = renderCharacterPortraitSVG(chapter.npcRole ?? 'host', artwork);
  const storySlot = STORY_ART_SLOTS[chapter.id];
  const storySrc = storySlot && artwork?.[storySlot]?.src?.startsWith('/assets/') ? artwork[storySlot].src : null;
  const overlaySrc = artwork?.['overlay.story']?.src?.startsWith('/assets/') ? artwork['overlay.story'].src : null;
  const storyImgHtml = storySrc ? `<img class="story-illustration-img" src="${storySrc}" alt="${chapter.title}">` : '';
  const overlayHtml = overlaySrc ? `<img class="overlay-frame-art story-frame-art" src="${overlaySrc}" alt="" aria-hidden="true">` : '';

  if (save.storyPath.length > chapter.index) {
    const pathIdx = save.storyPath[chapter.index] === 'active' ? 0 : 1;
    openModal(
      `${chapter.title} · Completed`,
      `<div class="story-scene-stage">
        ${overlayHtml}
        ${storyImgHtml}
        <div class="story-npc-card">${portrait.html}<div><strong>${chapter.npcName}</strong><p class="story-world-tag">World change: ${chapter.worldChange}</p></div></div>
        <p class="modal-lede">${STORY_SCENES[chapter.index][pathIdx]}</p>
      </div>`,
      [{ label: 'Close', run: closeModal }],
      `CHAPTER ${chapter.chapter} · LOGGED`
    );
    return;
  }

  if (!chapter.ready) {
    const needed = (chapter.index + 1) * 5;
    const left = Math.max(1, needed - save.storyPoints);
    openModal(
      `Chapter ${chapter.chapter}: ${chapter.title}`,
      `<div class="story-scene-stage">
        ${overlayHtml}
        ${storyImgHtml}
        <div class="story-npc-card">${portrait.html}<div><strong>${chapter.npcName}</strong><p>${chapter.propLabel}</p></div></div>
        <p class="modal-lede">Complete <strong>${left} more spin${left === 1 ? '' : 's'}</strong> on any slot cabinet to unlock this scene. Free Play and misses always count!</p>
      </div>`,
      [{ label: 'Keep Exploring', run: closeModal }],
      'STORY OBJECTIVE'
    );
    return;
  }

  const finishChapter = (path, contactId = null) => {
    let ok = false;
    if (!writeSave(() => { ok = completeStory(save, chapter.id, path, contactId); }) || !ok) return;
    playSound('storyAdvance', save.settings);
    const contactLine = contactId ? STORY_CONTACTS.find(c => c.id === contactId)?.line : null;
    const sceneText = contactLine ?? STORY_SCENES[chapter.index][path === 'active' ? 0 : 1];
    openModal(
      `${chapter.title} · Complete!`,
      `<div class="story-scene-stage">
        ${overlayHtml}
        ${storyImgHtml}
        <div class="story-npc-card">${portrait.html}<div><strong>${chapter.npcName}</strong><p class="story-world-tag">✦ ${chapter.worldChange}</p></div></div>
        <p class="modal-lede">${sceneText}</p>
      </div>`,
      [{ label: 'Continue Adventure', run: () => { closeModal(); onComplete?.(); } }],
      `CHAPTER ${chapter.chapter} COMPLETE`
    );
  };

  // Chapter 4: Playable Transmitter Recovery mini-console!
  if (chapter.id === 'transmitter') {
    openModal(
      'Chapter 4: Recover the Transmitter',
      `<div class="story-scene-stage">
        <div class="story-npc-card">${portrait.html}<div><strong>${chapter.npcName}</strong><p>Align all 3 frequency bands to unlock the Service Cabinet and recover the distress transmitter.</p></div></div>
        <div class="transmitter-console" id="tx-console">
          <button type="button" class="tx-band" data-band="0">Band 1 · 121.5 MHz <small>LOCK</small></button>
          <button type="button" class="tx-band" data-band="1">Band 2 · Harbor Pulse <small>LOCK</small></button>
          <button type="button" class="tx-band" data-band="2">Band 3 · Seal Key <small>LOCK</small></button>
        </div>
        <p id="tx-status" class="modal-lede">Tap all three frequency bands to unlock the transmitter, or use Ada’s passive service note below.</p>
      </div>`,
      [
        { label: chapter.passive, className: 'quiet-button', run: () => finishChapter('passive') },
      ],
      'PLAYABLE RECOVERY SCENE'
    );
    let locked = 0;
    document.querySelectorAll('#tx-console .tx-band').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.classList.contains('locked')) return;
        btn.classList.add('locked');
        btn.querySelector('small').textContent = 'LOCKED ✓';
        locked++;
        playSound('chargeGain', save.settings, { charge: locked });
        const st = document.getElementById('tx-status');
        if (st) st.textContent = locked < 3 ? `${locked}/3 bands locked…` : 'Transmitter unlocked! Recovering device…';
        if (locked >= 3) {
          window.setTimeout(() => finishChapter('active'), 360);
        }
      });
    });
    return;
  }

  // Chapter 5: Choose a Contact on the Radio Console!
  if (chapter.id === 'reply') {
    openModal(
      'Chapter 5: Choose Your Radio Contact',
      `<div class="story-scene-stage">
        <div class="story-npc-card">${portrait.html}<div><strong>${chapter.npcName}</strong><p>Pick who decodes the distress call on the Promenade Radio Console.</p></div></div>
        <p class="modal-lede">Each contact decodes the signal in their own way and unlocks the sealed Observation Deck.</p>
      </div>`,
      [
        ...STORY_CONTACTS.map(c => ({ label: `Call ${c.name}`, run: () => finishChapter('active', c.id) })),
        { label: chapter.passive, className: 'quiet-button', run: () => finishChapter('passive', 'harbor-master') },
      ],
      'CHAPTER 5 · RADIO REPLY'
    );
    return;
  }

  // Standard staged scene with interactive Active path + Passive/Default path + optional Spar
  const lead = getStoryLeadProfile(chapter.npcRole ?? 'host');
  openModal(
    `Chapter ${chapter.chapter}: ${chapter.title}`,
    `<div class="story-scene-stage">
      <div class="story-npc-card">${portrait.html}<div><strong>${chapter.npcName}</strong><p>${chapter.propLabel}</p></div></div>
      <p class="modal-lede">${chapter.unlock}</p>
    </div>`,
    [
      { label: chapter.active, run: () => finishChapter('active') },
      { label: chapter.passive, className: 'quiet-button', run: () => finishChapter('passive') },
      {
        label: `🥊 Spar with ${lead.name}!`,
        className: 'bonus-button',
        run: () => {
          closeModal();
          openLiveBrawl({ opponent: lead, save, writeSave, artwork, onUpdateWallet: onComplete });
        },
      },
    ],
    `CHAPTER ${chapter.chapter} · IN-WORLD SCENE`
  );
}

// ============================================================================
// UPGRADED OPTIONAL ACTIVITIES (Non-slot, no-cost Spin Tickets + credits)
// ============================================================================

const WORD_PUZZLES = [
  { id: 'ship', letters: ['S', 'H', 'I', 'P', 'S'], hint: 'A vessel that carries passengers across the harbor.', answers: ['SHIP', 'SHIPS', 'HIPS', 'HIS', 'SIP'] },
  { id: 'tide', letters: ['T', 'I', 'D', 'E'], hint: 'The Atlantic rises and falls with it.', answers: ['TIDE', 'TIE', 'DIE', 'DIET', 'EDIT', 'TIED'] },
  { id: 'shore', letters: ['S', 'H', 'O', 'R', 'E'], hint: 'Where the boardwalk meets the sea.', answers: ['SHORE', 'HORSE', 'SHOE', 'ROSE', 'HERO', 'SORE', 'HOSE'] },
  { id: 'anchor', letters: ['A', 'N', 'C', 'H', 'O', 'R'], hint: 'Holds the casino ship steady at the pier.', answers: ['ANCHOR', 'ROACH', 'CHAR', 'CORN', 'HORN', 'OAR', 'ARC'] },
  { id: 'beacon', letters: ['B', 'E', 'A', 'C', 'O', 'N'], hint: 'A guiding light for ships at night.', answers: ['BEACON', 'OCEAN', 'CANOE', 'CONE', 'BONE', 'BEAN'] },
];

function awardActivity(save, writeSave, onUpdate, id, ticketReward = 1, creditReward = 25) {
  const completed = save.activities.wordGamesCompleted;
  if (completed.includes(id)) {
    return 'Solved! (You already claimed this puzzle’s Spin Ticket.)';
  }
  const next = {
    ...save,
    tickets: save.tickets + ticketReward,
    credits: save.credits + creditReward,
    activities: { ...save.activities, wordGamesCompleted: [...completed, id] },
  };
  if (!writeSave(() => persistSave(next, save))) return 'Could not save reward. Try again.';
  Object.assign(save, next);
  playSound('winSmall', save.settings);
  onUpdate?.();
  return `Solved! +${ticketReward} Spin Ticket & +${creditReward} free credits!`;
}

// 1. Boardwalk Words — Interactive clickable letter-tile board
export function openTennesseeStoryScene({ save, writeSave, openModal, closeModal, onComplete }) {
  const cab = save.cabinets.tennessee ?? {};
  const spins = cab.storySpins ?? 0;
  const finish = (path, choiceId) => {
    let ok = false;
    if (!writeSave(() => { ok = completeTennesseeStory(save, path, choiceId); }) || !ok) return;
    playSound('storyAdvance', save.settings);
    const chosen = TENNESSEE_STORY_ROLE.choices.find(c => c.id === choiceId)?.result ?? TENNESSEE_STORY_ROLE.passive.result;
    openModal(
      `${TENNESSEE_STORY_ROLE.title} · Complete!`,
      `<div class="story-scene-stage">
        <p class="story-world-tag">✦ ${TENNESSEE_STORY_ROLE.worldChange}</p>
        <p class="modal-lede">${chosen}</p>
      </div>`,
      [{ label: 'Continue', run: () => { closeModal(); onComplete?.(); } }],
      'TENNESSEE TALKIN’ STORY'
    );
  };

  if (cab.storyComplete) {
    openModal(
      `${TENNESSEE_STORY_ROLE.title} · Logged`,
      `<p class="modal-lede">${TENNESSEE_STORY_ROLE.worldChange}</p>`,
      [{ label: 'Close', run: closeModal }],
      'TENNESSEE TALKIN’ STORY'
    );
    return;
  }

  if (spins < TENNESSEE_STORY_ROLE.objectiveSpins) {
    const left = TENNESSEE_STORY_ROLE.objectiveSpins - spins;
    openModal(
      TENNESSEE_STORY_ROLE.title,
      `<p class="modal-lede">${TENNESSEE_STORY_ROLE.opening}</p><p class="modal-lede"><strong>${left} more spin${left === 1 ? '' : 's'}</strong> to recover ${TENNESSEE_STORY_ROLE.guaranteedItem}.</p>`,
      [{ label: 'Keep Spinning', run: closeModal }],
      'TENNESSEE TALKIN’ STORY'
    );
    return;
  }

  openModal(
    TENNESSEE_STORY_ROLE.title,
    `<p class="modal-lede">You recovered the <strong>${TENNESSEE_STORY_ROLE.guaranteedItem}</strong>! Choose how to celebrate on the Promenade Stage:</p>`,
    [
      ...TENNESSEE_STORY_ROLE.choices.map(c => ({ label: c.label, run: () => finish(c.path, c.id) })),
      { label: TENNESSEE_STORY_ROLE.passive.label, className: 'quiet-button', run: () => finish('passive', TENNESSEE_STORY_ROLE.passive.id) },
    ],
    'TENNESSEE TALKIN’ STORY'
  );
}

export function openBoardwalkWords({ save, writeSave, openModal, onUpdate, index = 0 }) {
  const puzzle = WORD_PUZZLES[index % WORD_PUZZLES.length];
  let chosenIndices = [];

  openModal(
    'Boardwalk Words',
    `<div class="activity-stage">
      <p class="modal-lede">${puzzle.hint} Tap letter tiles to spell a word (3+ letters) for a free Spin Ticket.</p>
      <div class="word-tray" id="word-tray" aria-live="polite">_ _ _ _</div>
      <div class="letter-tiles" id="letter-tiles">
        ${puzzle.letters.map((ch, i) => `<button type="button" class="letter-tile" data-idx="${i}">${ch}</button>`).join('')}
      </div>
      <div class="activity-sub-actions">
        <button type="button" class="quiet-button" id="word-clear">Clear</button>
        <button type="button" class="modal-button" id="word-submit">Check Word</button>
      </div>
      <p id="word-feedback" class="activity-feedback" aria-live="polite"></p>
    </div>`,
    [
      { label: 'Next Puzzle', className: 'quiet-button', run: () => openBoardwalkWords({ save, writeSave, openModal, onUpdate, index: (index + 1) % WORD_PUZZLES.length }) },
      { label: 'Lucky Letter Wheel', className: 'quiet-button', run: () => openLuckyLetterWheel({ save, writeSave, openModal, onUpdate }) },
      { label: 'Cargo Shuffle', className: 'quiet-button', run: () => openCargoShuffle({ save, writeSave, openModal, onUpdate }) },
    ],
    `OPTIONAL ACTIVITY · PUZZLE ${index + 1}/${WORD_PUZZLES.length}`
  );

  const tray = document.getElementById('word-tray');
  const feedback = document.getElementById('word-feedback');

  const syncTray = () => {
    const word = chosenIndices.map(i => puzzle.letters[i]).join('');
    tray.textContent = word || '_ '.repeat(puzzle.letters.length).trim();
    document.querySelectorAll('#letter-tiles .letter-tile').forEach((btn) => {
      const idx = Number(btn.dataset.idx);
      btn.classList.toggle('used', chosenIndices.includes(idx));
    });
  };

  document.querySelectorAll('#letter-tiles .letter-tile').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      if (chosenIndices.includes(idx)) {
        chosenIndices = chosenIndices.filter(x => x !== idx);
      } else {
        chosenIndices.push(idx);
      }
      playSound('uiClick', save.settings);
      syncTray();
    });
  });

  document.getElementById('word-clear')?.addEventListener('click', () => {
    chosenIndices = [];
    syncTray();
  });

  document.getElementById('word-submit')?.addEventListener('click', () => {
    const word = chosenIndices.map(i => puzzle.letters[i]).join('');
    if (!puzzle.answers.includes(word)) {
      feedback.textContent = `"${word || '—'}" isn’t in this puzzle’s word list. Try another combination!`;
      return;
    }
    const legacy = puzzle.id === 'ship' && puzzle.answers.some(w => save.activities.wordGamesCompleted.includes(`boardwalk-words-${w}`));
    feedback.textContent = legacy
      ? 'Correct! You already earned this puzzle’s ticket.'
      : awardActivity(save, writeSave, onUpdate, puzzle.id, 1, 25);
  });
}

// 2. Lucky Letter Wheel — Spinning bonus wheel + interactive phrase reveal board
const PHRASES = [
  { id: 'lucky-letter-beacon', phrase: 'HARBOR BEACON', hint: 'Guides ships safely to the pier.' },
  { id: 'lucky-letter-apollo', phrase: 'MISSION CONTROL', hint: 'NASA’s flight operations center.' },
];

export function openLuckyLetterWheel({ save, writeSave, openModal, onUpdate, phraseIdx = 0 }) {
  const entry = PHRASES[phraseIdx % PHRASES.length];
  const revealed = new Set([' ', 'R', 'N', 'O']);
  let wheelBonus = 0;

  openModal(
    'Lucky Letter Wheel',
    `<div class="activity-stage">
      <p class="modal-lede">Hint: <strong>${entry.hint}</strong> Spin for a bonus, then reveal letters to complete the phrase!</p>
      <div class="phrase-board" id="phrase-board"></div>
      <div class="activity-sub-actions">
        <button type="button" class="bonus-button" id="ll-spin">Spin Letter Bonus</button>
        <span id="ll-bonus-tag" class="activity-tag">Spin for extra free credits</span>
      </div>
      <div class="letter-keyboard" id="ll-keys">
        ${'ABCDEGHILMNOSTU'.split('').map(ch => `<button type="button" class="kb-key" data-ch="${ch}">${ch}</button>`).join('')}
      </div>
      <p id="ll-feedback" class="activity-feedback" aria-live="polite"></p>
    </div>`,
    [
      { label: 'Next Phrase', className: 'quiet-button', run: () => openLuckyLetterWheel({ save, writeSave, openModal, onUpdate, phraseIdx: (phraseIdx + 1) % PHRASES.length }) },
      { label: 'Boardwalk Words', className: 'quiet-button', run: () => openBoardwalkWords({ save, writeSave, openModal, onUpdate }) },
      { label: 'Cargo Shuffle', className: 'quiet-button', run: () => openCargoShuffle({ save, writeSave, openModal, onUpdate }) },
    ],
    'OPTIONAL ACTIVITY · LUCKY LETTER WHEEL'
  );

  const board = document.getElementById('phrase-board');
  const feedback = document.getElementById('ll-feedback');
  const bonusTag = document.getElementById('ll-bonus-tag');

  const renderPhrase = () => {
    board.innerHTML = entry.phrase.split('').map(ch =>
      ch === ' '
        ? '<span class="phrase-space"></span>'
        : `<span class="phrase-cell${revealed.has(ch) ? ' shown' : ''}">${revealed.has(ch) ? ch : ''}</span>`
    ).join('');
  };
  renderPhrase();

  document.getElementById('ll-spin')?.addEventListener('click', (e) => {
    const prizes = [15, 25, 40, 50];
    wheelBonus = prizes[Math.floor(Math.random() * prizes.length)];
    playSound('wheelTick', save.settings);
    bonusTag.textContent = `Active solve bonus: +${wheelBonus} free credits!`;
    e.target.disabled = true;
  });

  document.querySelectorAll('#ll-keys .kb-key').forEach((btn) => {
    const ch = btn.dataset.ch;
    if (revealed.has(ch)) btn.disabled = true;
    btn.addEventListener('click', () => {
      btn.disabled = true;
      if (entry.phrase.includes(ch)) {
        revealed.add(ch);
        playSound('objectReveal', save.settings);
        renderPhrase();
        const solved = entry.phrase.split('').every(c => revealed.has(c));
        if (solved) {
          feedback.textContent = awardActivity(save, writeSave, onUpdate, entry.id, 1, 25 + wheelBonus);
        } else {
          feedback.textContent = `Nice! "${ch}" is on the board.`;
        }
      } else {
        playSound('uiClick', save.settings);
        feedback.textContent = `No "${ch}" in this phrase — keep trying!`;
      }
    });
  });
}

// 3. Cargo Shuffle — Playable 4×4 sliding block puzzle (Unblock Me inspiration)
export function openCargoShuffle({ save, writeSave, openModal, onUpdate }) {
  // 4x4 grid. Goal: slide Golden Trunk ('T', row 1, len 2 horizontal) to col 2 (exit on right of row 1).
  // Blocking crates: V1 (col 2, row 0..1 vertical), H1 (col 0..1, row 2 horizontal), V2 (col 3, row 1..2 vertical).
  const blocks = [
    { id: 'T', label: '★ TRUNK', x: 0, y: 1, w: 2, h: 1, gold: true },
    { id: 'A', label: 'CRATE A', x: 2, y: 0, w: 1, h: 2 },
    { id: 'B', label: 'CRATE B', x: 0, y: 2, w: 2, h: 1 },
    { id: 'C', label: 'CRATE C', x: 3, y: 1, w: 1, h: 2 },
  ];
  let moves = 0;
  let won = false;

  openModal(
    'Cargo Shuffle',
    `<div class="activity-stage">
      <p class="modal-lede">Slide the blocking crates so the <strong>★ Golden Trunk</strong> reaches the Dock Exit on the right!</p>
      <div class="cargo-board" id="cargo-board"></div>
      <p id="cargo-feedback" class="activity-feedback" aria-live="polite">Tap any crate to slide it into an open space. Moves: 0</p>
    </div>`,
    [
      { label: 'Reset Puzzle', className: 'quiet-button', run: () => openCargoShuffle({ save, writeSave, openModal, onUpdate }) },
      { label: 'Boardwalk Words', className: 'quiet-button', run: () => openBoardwalkWords({ save, writeSave, openModal, onUpdate }) },
    ],
    'OPTIONAL ACTIVITY · CARGO SHUFFLE'
  );

  const board = document.getElementById('cargo-board');
  const feedback = document.getElementById('cargo-feedback');

  const occupied = (ignoreId) => {
    const set = new Set();
    for (const b of blocks) {
      if (b.id === ignoreId) continue;
      for (let dx = 0; dx < b.w; dx++) for (let dy = 0; dy < b.h; dy++) set.add(`${b.x + dx}:${b.y + dy}`);
    }
    return set;
  };

  const canPlace = (b, nx, ny, occ) => {
    if (nx < 0 || ny < 0 || nx + b.w > 4 || ny + b.h > 4) return false;
    for (let dx = 0; dx < b.w; dx++) for (let dy = 0; dy < b.h; dy++) {
      if (occ.has(`${nx + dx}:${ny + dy}`)) return false;
    }
    return true;
  };

  const trySlide = (b) => {
    if (won) return;
    const occ = occupied(b.id);
    const dirs = b.w > 1 ? [[1, 0], [-1, 0]] : [[0, 1], [0, -1]];
    for (const [dx, dy] of dirs) {
      if (canPlace(b, b.x + dx, b.y + dy, occ)) {
        b.x += dx;
        b.y += dy;
        moves++;
        playSound('uiClick', save.settings);
        render();
        if (b.gold && b.x === 2) {
          won = true;
          feedback.textContent = awardActivity(save, writeSave, onUpdate, 'cargo-shuffle-dock-1', 1, 35);
        } else {
          feedback.textContent = `Moves: ${moves} — slide crates to clear row 2!`;
        }
        return;
      }
    }
    feedback.textContent = `${b.label} is blocked — move another crate first!`;
  };

  const render = () => {
    board.innerHTML = '<div class="cargo-exit-tag">EXIT →</div>';
    for (const b of blocks) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `cargo-block${b.gold ? ' gold-trunk' : ''}`;
      el.style.gridColumn = `${b.x + 1} / span ${b.w}`;
      el.style.gridRow = `${b.y + 1} / span ${b.h}`;
      el.textContent = b.label;
      el.addEventListener('click', () => trySlide(b));
      board.append(el);
    }
  };
  render();
}
