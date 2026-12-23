import { STORY, STORY_CONTACTS, STORY_SCENES } from '../core/content.js';
import { completeStory, completeTennesseeStory, nextStory } from '../core/game.js';
import { persistSave } from '../core/storage.js';
import { playSound } from '../audio/audio.js';
import { renderCharacterPortraitSVG } from '../slots/symbols.js';
import { TENNESSEE_STORY_ROLE } from '../slots/tennessee.js';
import { getStoryLeadProfile } from './npcs.js';
import { openLiveBrawl } from '../brawl/brawl.js';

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
      label: 'Slick Velvet’s Departure Board',
      prompt: done >= 1 ? 'Look at the Departure Board' : 'Talk to Slick Velvet at the Departure Board',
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
      label: 'Captain’s Chart',
      prompt: done >= 2 ? 'Look at the Captain’s Chart' : 'Talk to Captain Thunder about his compass',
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
      label: 'Harbor Beacon',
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
        label: done >= 4 ? 'Open Locker' : 'Hidden Locker',
        prompt: done >= 4 ? 'Look inside the open locker' : 'Open the hidden locker with Foxy Circuit',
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
      label: 'Radio Console',
      prompt: done >= 5 ? 'Hear the radio message again' : 'Talk to DJ Smooth T at the Radio Console',
      status: done >= 5 ? 'restored' : chapter?.index === 4 && chapter.ready ? 'ready' : 'active-clue',
      icon: done >= 5 ? '📡' : '🎙️',
    });
    props.push({
      id: 'prop-cargo-shuffle',
      kind: 'activity-cargo',
      x: 13.5,
      y: 9.2,
      label: 'Cargo Shuffle',
      prompt: 'Play Cargo Shuffle puzzle (earn Spin Tickets)',
      status: 'activity',
      icon: '📦',
    });
  }

  if (scene === 'deck') {
    props.push({
      id: 'prop-starlight-helm',
      kind: 'story-prop',
      chapterIndex: 5,
      x: 9,
      y: 4.9,
      label: 'Lady Starlight',
      prompt: done >= 6 ? 'Celebrate with Lady Starlight' : 'Meet Lady Starlight at the wheel',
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
  const labels = [];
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
    const fontPx = Math.max(12, Math.round(unit * 0.15));
    ctx.font = `600 ${fontPx}px system-ui`;
    ctx.textAlign = 'center';
    const textW = ctx.measureText(prop.label).width + 10;
    const pillH = fontPx + 6;
    // The map can be wider than a phone screen, so keep the tag inside the part that shows.
    const left = Math.max(rx, 0);
    const right = Math.min(rx + width, ctx.canvas.clientWidth || rx + width);
    const labelX = px > left && px < right ? Math.min(right - textW / 2 - 2, Math.max(left + textW / 2 + 2, px)) : px;
    let labelY = py + Math.max(16, unit * 0.34);
    // On small screens two neighbours can collide: drop the second label one line.
    if (labels.some(l => Math.abs(l.x - labelX) < (l.w + textW) / 2 && Math.abs(l.y - labelY) < pillH)) labelY += pillH + 2;
    labels.push({ x: labelX, y: labelY, w: textW });
    ctx.fillStyle = 'rgba(14, 20, 26, 0.84)';
    ctx.beginPath();
    ctx.roundRect(labelX - textW / 2, labelY, textW, pillH, 5);
    ctx.fill();
    ctx.fillStyle = prop.status === 'ready' ? '#ffe8a3' : '#ece4d4';
    ctx.fillText(prop.label, labelX, labelY + fontPx);
    ctx.restore();
  }
}

// First slot that has a picture wins. The beacon picture has no people in it, so it never shows the wrong face.
const STORY_ART_SLOTS = {
  invitation: ['story.invitation'],
  marker: ['story.marker', 'story.beacon'],
  'false-route': ['story.beacon'],
  transmitter: ['story.transmitter'],
  reply: ['story.reply', 'story.beacon'],
  finale: ['story.finale'],
};

// How to open a scene that is still waiting on spins.
function spinsLeftHtml(save, chapter) {
  const left = (chapter.index + 1) * 5 - save.storyPoints;
  if (left <= 0) return 'Finish the spin you have going, then come right back.';
  return `Spin any slot machine <strong>${left} more time${left === 1 ? '' : 's'}</strong> to open Chapter ${chapter.chapter}. Every spin counts, win or lose, and Free Play counts too.`;
}

// Chapter 5 is remembered by which friend answered the radio.
function chapterText(chapter, path, contactId) {
  const contactLine = chapter.id === 'reply' ? STORY_CONTACTS.find(c => c.id === contactId)?.line : null;
  return contactLine ?? STORY_SCENES[chapter.index][path === 'active' ? 0 : 1];
}

// Interactive staged story scene modal (works both from in-world prop interaction AND from Journal/Story Panel)
export function openStagedStoryScene({ chapter, save, writeSave, openModal, closeModal, onComplete, artwork = null }) {
  const lead = getStoryLeadProfile(chapter.npcRole ?? 'host');
  const portrait = renderCharacterPortraitSVG(chapter.npcRole ?? 'host', artwork, lead.portraitSrc);
  const storySrc = (STORY_ART_SLOTS[chapter.id] ?? []).map(slot => artwork?.[slot]?.src).find(src => src?.startsWith('/assets/')) ?? null;
  const storyImgHtml = storySrc ? `<img class="story-illustration-img" src="${storySrc}" alt="${chapter.title}" onerror="this.remove()">` : '';

  if (save.storyPath.length > chapter.index) {
    openModal(
      `Chapter ${chapter.chapter}: ${chapter.title}`,
      `<div class="story-scene-stage">
        ${storyImgHtml}
        <div class="story-npc-card">${portrait.html}<div><strong>${chapter.npcName}</strong><p class="story-world-tag">✦ ${chapter.worldChange}</p></div></div>
        <p class="modal-lede">${chapterText(chapter, save.storyPath[chapter.index], save.storyContact)}</p>
        <p class="modal-lede"><strong>${chapter.unlock}</strong></p>
      </div>`,
      [{ label: 'Close', run: closeModal }],
      'THE STORY SO FAR'
    );
    return;
  }

  if (!chapter.ready) {
    // The chapter she really needs may be an earlier one waiting somewhere else.
    const first = nextStory(save);
    const waiting = first && chapter.index > first.index;
    const hint = waiting
      ? `First finish <strong>Chapter ${first.chapter}: ${first.title}</strong>, at ${first.place}.</p><p class="modal-lede">${first.ready ? 'It is ready for you right now.' : spinsLeftHtml(save, first)}`
      : spinsLeftHtml(save, chapter);
    const actions = [{ label: 'Keep Exploring', className: waiting && first.ready ? 'quiet-button' : undefined, run: closeModal }];
    if (waiting && first.ready) {
      actions.unshift({
        label: `Play Chapter ${first.chapter} Now`,
        run: () => openStagedStoryScene({ chapter: first, save, writeSave, openModal, closeModal, onComplete, artwork }),
      });
    }
    openModal(
      `Chapter ${chapter.chapter}: ${chapter.title}`,
      `<div class="story-scene-stage">
        <div class="story-npc-card">${portrait.html}<div><strong>${chapter.npcName}</strong><p>At ${chapter.place}</p></div></div>
        <p class="modal-lede">${hint}</p>
      </div>`,
      actions,
      'NOT QUITE YET'
    );
    return;
  }

  const finishChapter = (path, contactId = null) => {
    let ok = false;
    if (!writeSave(() => { ok = completeStory(save, chapter.id, path, contactId); }) || !ok) return;
    playSound('storyAdvance', save.settings);
    openModal(
      `${chapter.title} · Complete!`,
      `<div class="story-scene-stage">
        ${storyImgHtml}
        <div class="story-npc-card">${portrait.html}<div><strong>${chapter.npcName}</strong><p class="story-world-tag">✦ ${chapter.worldChange}</p></div></div>
        <p class="modal-lede">${chapterText(chapter, path, contactId)}</p>
        <p class="modal-lede"><strong>${chapter.unlock}</strong></p>
      </div>`,
      [{ label: 'Continue Adventure', run: () => { closeModal(); onComplete?.(); } }],
      `CHAPTER ${chapter.chapter} COMPLETE`
    );
  };

  // Chapter 4: set three dials to open the locker
  if (chapter.id === 'transmitter') {
    openModal(
      `Chapter ${chapter.chapter}: ${chapter.title}`,
      `<div class="story-scene-stage">
        <div class="story-npc-card">${portrait.html}<div><strong>${chapter.npcName}</strong><p>At ${chapter.place}</p></div></div>
        <p class="modal-lede">${chapter.opening}</p>
        <div class="transmitter-console" id="tx-console">
          <button type="button" class="tx-band" data-band="0">Dial 1 · Bass <small>TAP</small></button>
          <button type="button" class="tx-band" data-band="1">Dial 2 · Middle <small>TAP</small></button>
          <button type="button" class="tx-band" data-band="2">Dial 3 · Treble <small>TAP</small></button>
        </div>
        <p id="tx-status" class="modal-lede" aria-live="polite">Tap all three dials to open the locker, or borrow the spare key.</p>
      </div>`,
      [
        { label: chapter.passive, className: 'quiet-button', run: () => finishChapter('passive') },
      ],
      `CHAPTER ${chapter.chapter}`
    );
    let locked = 0;
    document.querySelectorAll('#tx-console .tx-band').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.classList.contains('locked')) return;
        btn.classList.add('locked');
        btn.querySelector('small').textContent = 'SET ✓';
        locked++;
        playSound('chargeGain', save.settings, { charge: locked });
        const st = document.getElementById('tx-status');
        if (st) st.textContent = locked < 3 ? `${locked} of 3 dials set. Keep going!` : 'Click! The locker is opening…';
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
      `Chapter ${chapter.chapter}: ${chapter.title}`,
      `<div class="story-scene-stage">
        <div class="story-npc-card">${portrait.html}<div><strong>${chapter.npcName}</strong><p>At ${chapter.place}</p></div></div>
        <p class="modal-lede">${chapter.opening}</p>
      </div>`,
      [
        ...STORY_CONTACTS.map(c => ({ label: `Call ${c.name}`, run: () => finishChapter('active', c.id) })),
        { label: chapter.passive, className: 'quiet-button', run: () => finishChapter('passive', 'harbor-master') },
      ],
      `CHAPTER ${chapter.chapter}`
    );
    return;
  }

  // Standard scene: do it yourself, let your friend do it, or have a friendly spar first
  openModal(
    `Chapter ${chapter.chapter}: ${chapter.title}`,
    `<div class="story-scene-stage">
      <div class="story-npc-card">${portrait.html}<div><strong>${chapter.npcName}</strong><p>At ${chapter.place}</p></div></div>
      <p class="modal-lede">${chapter.opening}</p>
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
    `CHAPTER ${chapter.chapter}`
  );
}

// ============================================================================
// UPGRADED OPTIONAL ACTIVITIES (Non-slot, no-cost Spin Tickets + credits)
// ============================================================================

const WORD_PUZZLES = [
  { id: 'ship', letters: ['S', 'H', 'I', 'P', 'S'], hint: 'A vessel that carries passengers across the harbor.', answers: ['SHIP', 'SHIPS', 'HIP', 'HIPS', 'HIS', 'HISS', 'SIP', 'SIPS', 'SIS'] },
  { id: 'tide', letters: ['T', 'I', 'D', 'E'], hint: 'The Atlantic rises and falls with it.', answers: ['TIDE', 'TIE', 'DIE', 'DIET', 'EDIT', 'TIED'] },
  { id: 'shore', letters: ['S', 'H', 'O', 'R', 'E'], hint: 'Where the boardwalk meets the sea.', answers: ['SHORE', 'HORSE', 'SHOE', 'ROSE', 'HERO', 'HERS', 'SORE', 'HOSE', 'HOES', 'ORES', 'ROES', 'HER', 'SHE', 'HOE', 'ORE', 'ROE'] },
  { id: 'anchor', letters: ['A', 'N', 'C', 'H', 'O', 'R'], hint: 'Holds the casino ship steady at the pier.', answers: ['ANCHOR', 'RANCHO', 'RANCH', 'ROACH', 'ACORN', 'NACHO', 'ARCH', 'CHAR', 'CORN', 'HORN', 'ORCA', 'ROAN', 'ARC', 'CAN', 'CAR', 'CHA', 'CON', 'NAH', 'NOR', 'OAR', 'ORC', 'RAN'] },
  { id: 'beacon', letters: ['B', 'E', 'A', 'C', 'O', 'N'], hint: 'A guiding light for ships at night.', answers: ['BEACON', 'OCEAN', 'CANOE', 'BACON', 'ACNE', 'AEON', 'BANE', 'BEAN', 'BONE', 'CANE', 'CONE', 'ONCE', 'ACE', 'BAN', 'BOA', 'CAB', 'CAN', 'COB', 'CON', 'ECO', 'EON', 'NAB', 'ONE'] },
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

// Tennessee Talkin’ side story. Both Tennessee machines lead to it, and finishing it on either one counts.
export function openTennesseeStoryScene({ save, writeSave, openModal, closeModal, onComplete, cabinetId = 'tennessee' }) {
  const cab = save.cabinets[cabinetId] ?? {};
  const spins = cab.storySpins ?? 0;
  const machine = cabinetId === 'tennessee-encore' ? 'Cinderella Encore' : 'Tennessee Talkin’';
  const finished = ['tennessee', 'tennessee-encore'].map(id => save.cabinets[id]).find(c => c?.storyComplete);
  const finish = (path, choiceId) => {
    let ok = false;
    if (!writeSave(() => { ok = completeTennesseeStory(save, path, choiceId, cabinetId); }) || !ok) return;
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

  if (finished) {
    // Finished on the other machine: mark this one too, so its button does not stay lit. There is no second reward.
    if (!cab.storyComplete && spins >= TENNESSEE_STORY_ROLE.objectiveSpins) {
      writeSave(() => completeTennesseeStory(save, finished.storyPath === 'active' ? 'active' : 'passive', finished.storyChoice ?? null, cabinetId));
    }
    openModal(
      `${TENNESSEE_STORY_ROLE.title} · Complete!`,
      `<p class="modal-lede">${TENNESSEE_STORY_ROLE.worldChange}</p>`,
      [{ label: 'Close', run: () => { closeModal(); onComplete?.(); } }],
      'TENNESSEE TALKIN’ STORY'
    );
    return;
  }

  if (spins < TENNESSEE_STORY_ROLE.objectiveSpins) {
    const left = TENNESSEE_STORY_ROLE.objectiveSpins - spins;
    openModal(
      TENNESSEE_STORY_ROLE.title,
      `<p class="modal-lede">A golden page from Mother Goose’s storybook has fluttered off somewhere in the casino. Spin ${machine} <strong>${left} more time${left === 1 ? '' : 's'}</strong> and it will turn up. Every spin counts, win or lose, and Free Play counts too.</p>`,
      [{ label: 'Keep Spinning', run: closeModal }],
      'TENNESSEE TALKIN’ STORY'
    );
    return;
  }

  openModal(
    TENNESSEE_STORY_ROLE.title,
    `<p class="modal-lede">You found the <strong>${TENNESSEE_STORY_ROLE.guaranteedItem}</strong>! How would you like to celebrate?</p>`,
    [
      ...TENNESSEE_STORY_ROLE.choices.map(c => ({ label: c.label, run: () => finish(c.path, c.id) })),
      { label: TENNESSEE_STORY_ROLE.passive.label, className: 'quiet-button', run: () => finish('passive', TENNESSEE_STORY_ROLE.passive.id) },
    ],
    'TENNESSEE TALKIN’ STORY'
  );
}

// 1. Boardwalk Words: tap letter tiles to spell a word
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
    `JUST FOR FUN · PUZZLE ${index + 1} OF ${WORD_PUZZLES.length}`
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
      feedback.textContent = word.length < 3
        ? 'Tap three letters or more, then check your word.'
        : `“${word}” is not one of our words. Try another one!`;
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
    'JUST FOR FUN · LUCKY LETTER WHEEL'
  );

  const board = document.getElementById('phrase-board');
  const feedback = document.getElementById('ll-feedback');
  const bonusTag = document.getElementById('ll-bonus-tag');

  const renderPhrase = () => {
    // Each word stays in one piece, so lines only break between words.
    board.innerHTML = entry.phrase.split(' ').map(word => `<span class="phrase-word">${word.split('').map(ch =>
      `<span class="phrase-cell${revealed.has(ch) ? ' shown' : ''}">${revealed.has(ch) ? ch : ''}</span>`
    ).join('')}</span>`).join('');
  };
  renderPhrase();

  document.getElementById('ll-spin')?.addEventListener('click', (e) => {
    const prizes = [15, 25, 40, 50];
    wheelBonus = prizes[Math.floor(Math.random() * prizes.length)];
    playSound('wheelTick', save.settings);
    bonusTag.textContent = `Solve it now for +${wheelBonus} extra free credits!`;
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
    'JUST FOR FUN · CARGO SHUFFLE'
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
