import { BONUS_EFFECTS, CORE_BONUS_TIERS } from './content.js';
import { GRIDS, hash32 } from './game.js';
import { playSound } from './audio.js';

// Dedicated interactive Bonus Overlay controller for the required `bonus_overlay` anchor.
// Supports all 8 preserved mechanic families plus accessible default/passive completion.

export function renderBonusOverlay({
  overlayEl,
  cabinet,
  prize,
  gridId,
  settings,
  onSettle,
  onClose,
}) {
  const tierDef = CORE_BONUS_TIERS[cabinet.id]?.[prize.tier - 1] ?? null;
  const mechanic = prize.mechanic ?? tierDef?.mechanic ?? 'portholes';
  const reduced = Boolean(settings.reducedMotion);

  overlayEl.innerHTML = '';
  overlayEl.classList.remove('hidden');
  overlayEl.dataset.mechanic = mechanic;
  overlayEl.dataset.tier = String(prize.tier);

  const card = document.createElement('div');
  card.className = 'bonus-stage-card';
  card.innerHTML = `
    <div class="bonus-stage-header">
      <div>
        <p class="eyebrow">TIER ${prize.tier} BONUS Â· ${cabinet.title.toUpperCase()}</p>
        <h2 class="bonus-stage-title">${prize.title}</h2>
        <p class="bonus-stage-prompt">${tierDef?.prompt ?? 'Complete the bonus feature to claim your reward.'}</p>
      </div>
      <div class="bonus-stage-header-actions">
        <button type="button" class="quiet-button bonus-defer-btn" title="Save this bonus for later">Play Later</button>
      </div>
    </div>
    <div class="bonus-stage-body" id="bonus-stage-body"></div>
    <div class="bonus-stage-footer">
      <span class="bonus-guaranteed">Guaranteed base: <strong>${prize.amount.toLocaleString()} credits</strong>${prize.streakBonus ? ` (includes +${prize.streakBonus} streak boost)` : ''}</span>
      <button type="button" class="quiet-button bonus-default-btn">Quick Collect (${prize.amount} cr)</button>
    </div>
  `;
  overlayEl.append(card);

  const body = card.querySelector('#bonus-stage-body');
  let settled = false;

  const finish = (choiceIndex, extra = {}) => {
    if (settled) return;
    settled = true;
    playSound('wheelLand', settings);
    onSettle(choiceIndex, extra);
  };

  card.querySelector('.bonus-defer-btn').addEventListener('click', () => {
    playSound('uiClick', settings);
    overlayEl.classList.add('hidden');
    onClose?.();
  });

  card.querySelector('.bonus-default-btn').addEventListener('click', () => {
    finish(null, {});
  });

  switch (mechanic) {
    case 'wheel':
      mountWheel(body, tierDef, prize, settings, reduced, finish);
      break;
    case 'portholes':
      mountPortholes(body, tierDef, prize, settings, reduced, finish);
      break;
    case 'drop_side':
      mountDropSide(body, tierDef, prize, settings, reduced, finish);
      break;
    case 'pattern_select':
      mountPatternSelect(body, tierDef, prize, settings, finish);
      break;
    case 'wild_place':
      mountWildPlace(body, tierDef, prize, gridId, settings, finish);
      break;
    case 'route_choice':
      mountRouteChoice(body, tierDef, prize, settings, reduced, finish);
      break;
    case 'restore_lights':
      mountRestoreLights(body, tierDef, prize, settings, finish);
      break;
    case 'pattern_vs_wild':
      mountPatternVsWild(body, tierDef, prize, settings, finish);
      break;
    case 'vault_cascade':
      mountVaultCascade(body, tierDef, prize, settings, reduced, finish);
      break;
    case 'launch_sequence':
      mountLaunchSequence(body, tierDef, prize, settings, reduced, finish);
      break;
    case 'matrix_finale':
      mountMatrixFinale(body, prize, settings, reduced, finish);
      break;
    case 'grand_wheel':
      mountWheel(body, tierDef, prize, settings, reduced, finish);
      break;
    case 'drop_finale':
      mountDropFinale(body, prize, settings, reduced, finish);
      break;
    case 'encore_pick':
      mountEncorePick(body, prize, settings, reduced, finish);
      break;
    default:
      mountPortholes(body, tierDef, prize, settings, reduced, finish);
  }
}

function mountPortholes(body, tierDef, prize, settings, reduced, finish) {
  const items = tierDef?.items ?? ['Port A', 'Port B', 'Port C', 'Port D'];
  const theme = tierDef?.objectTheme ?? 'porthole';
  const grid = document.createElement('div');
  grid.className = `bonus-object-grid theme-${theme}`;

  items.forEach((label, idx) => {
    const optIndex = idx % prize.options.length;
    const option = prize.options[optIndex];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `bonus-object-tile object-${theme}`;
    btn.dataset.objectIndex = String(idx);
    btn.innerHTML = `
      <span class="object-frame">
        <span class="object-shutter">${theme === 'porthole' ? 'âš“' : theme === 'crate' ? 'ðŸ“¦' : theme === 'signal' ? 'ðŸ“»' : 'ðŸŽµ'}</span>
        <span class="object-reveal hidden">
          <strong>+${option.amount}</strong>
          <small>${option.effect ? BONUS_EFFECTS[option.effect] : 'Bonus Credits'}</small>
        </span>
      </span>
      <span class="object-label">${label}</span>
    `;
    btn.addEventListener('click', () => {
      if (grid.dataset.picked) return;
      grid.dataset.picked = '1';
      playSound('objectReveal', settings);
      btn.classList.add('opened', 'selected');
      btn.querySelector('.object-shutter').classList.add('hidden');
      btn.querySelector('.object-reveal').classList.remove('hidden');
      // Reveal other tiles softly so the player sees the board
      grid.querySelectorAll('.bonus-object-tile').forEach((other) => {
        if (other !== btn) {
          other.classList.add('dimmed');
          other.querySelector('.object-shutter').classList.add('hidden');
          other.querySelector('.object-reveal').classList.remove('hidden');
        }
      });
      window.setTimeout(() => finish(optIndex, {}), reduced ? 120 : 850);
    });
    grid.append(btn);
  });

  body.append(grid);
}

function mountWheel(body, tierDef, prize, settings, reduced, finish) {
  const wedges = tierDef?.wedges ?? prize.options.map((o, i) => ({
    label: o.label,
    amount: o.amount,
    effect: o.effect,
    color: i % 2 ? '#2c5364' : '#7d4c32',
  }));
  const count = wedges.length;
  const sliceDeg = 360 / count;
  const targetIndex = (prize.seed ?? hash32(prize.id)) % count;

  const paths = wedges.map((w, i) => {
    const startAngle = (i * sliceDeg - 90) * (Math.PI / 180);
    const endAngle = ((i + 1) * sliceDeg - 90) * (Math.PI / 180);
    const x1 = 120 + 112 * Math.cos(startAngle);
    const y1 = 120 + 112 * Math.sin(startAngle);
    const x2 = 120 + 112 * Math.cos(endAngle);
    const y2 = 120 + 112 * Math.sin(endAngle);
    const midAngle = ((i + 0.5) * sliceDeg - 90) * (Math.PI / 180);
    const tx = 120 + 70 * Math.cos(midAngle);
    const ty = 120 + 70 * Math.sin(midAngle);
    const rot = (i + 0.5) * sliceDeg;
    return `
      <path d="M120,120 L${x1.toFixed(1)},${y1.toFixed(1)} A112,112 0 0,1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${w.color}" stroke="#e8c87e" stroke-width="2"/>
      <text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" fill="#fff5dc" font-size="9.5" font-weight="700" text-anchor="middle" dominant-baseline="middle" transform="rotate(${rot.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})">${w.label}</text>
    `;
  }).join('');

  body.innerHTML = `
    <div class="wheel-arena">
      <div class="wheel-pointer" aria-hidden="true">â–¼</div>
      <div class="wheel-disc-wrap">
        <svg class="wheel-svg" id="bonus-wheel-svg" viewBox="0 0 240 240" aria-label="Prize wheel">
          <circle cx="120" cy="120" r="116" fill="#182026" stroke="#f0cf84" stroke-width="4"/>
          ${paths}
          <circle cx="120" cy="120" r="22" fill="#231c1e" stroke="#f0cf84" stroke-width="3"/>
          <text x="120" y="121" fill="#ffe7a8" font-size="11" font-weight="700" text-anchor="middle" dominant-baseline="middle">SPIN</text>
        </svg>
      </div>
      <div class="wheel-controls">
        <button type="button" class="spin-button wheel-spin-btn">SPIN THE WHEEL</button>
        <p class="wheel-status" aria-live="polite">Press Spin to launch the wheel!</p>
      </div>
    </div>
  `;

  const wheelSvg = body.querySelector('#bonus-wheel-svg');
  const spinBtn = body.querySelector('.wheel-spin-btn');
  const status = body.querySelector('.wheel-status');

  spinBtn.addEventListener('click', () => {
    spinBtn.disabled = true;
    const landingCenter = targetIndex * sliceDeg + sliceDeg / 2;
    const finalAngle = (reduced ? 0 : 1080) + (360 - landingCenter);
    status.textContent = 'Spinning the prize wheel...';
    playSound('spinStart', settings);

    if (reduced) {
      wheelSvg.style.transform = `rotate(${finalAngle}deg)`;
      const landed = wedges[targetIndex];
      status.textContent = `Landed on ${landed.label}!`;
      window.setTimeout(() => finish(targetIndex % prize.options.length, {}), 180);
      return;
    }

    wheelSvg.style.transition = 'transform 2.2s cubic-bezier(0.14, 0.85, 0.22, 1)';
    wheelSvg.style.transform = `rotate(${finalAngle}deg)`;

    let ticks = 0;
    const tickTimer = window.setInterval(() => {
      ticks++;
      playSound('wheelTick', settings);
      if (ticks >= 12) clearInterval(tickTimer);
    }, 150);

    window.setTimeout(() => {
      clearInterval(tickTimer);
      const landed = wedges[targetIndex];
      status.textContent = `Landed on ${landed.label}!`;
      window.setTimeout(() => finish(targetIndex % prize.options.length, {}), 650);
    }, 2250);
  });
}

function mountDropSide(body, tierDef, prize, settings, reduced, finish) {
  const sides = tierDef?.sides ?? prize.options.map((o, i) => ({
    label: o.label,
    detail: o.effect ? BONUS_EFFECTS[o.effect] : 'Instant credits',
    amount: o.amount,
    effect: o.effect,
  }));

  body.innerHTML = `
    <div class="drop-board">
      <div class="drop-chutes">
        ${sides.map((s, i) => `
          <div class="drop-lane" data-lane="${i}">
            <button type="button" class="drop-trigger-btn" data-lane="${i}">
              <strong>${s.label}</strong>
              <span>${s.detail}</span>
            </button>
            <div class="drop-track">
              <div class="drop-peg-row"><span>â—</span><span>â—</span><span>â—</span></div>
              <div class="drop-peg-row"><span>â—</span><span>â—</span></div>
              <div class="drop-peg-row"><span>â—</span><span>â—</span><span>â—</span></div>
              <div class="drop-token hidden">âœ¦</div>
            </div>
            <div class="drop-pocket">+${s.amount} cr${s.effect ? ` Â· ${BONUS_EFFECTS[s.effect]}` : ''}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  body.querySelectorAll('.drop-trigger-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.lane);
      body.querySelectorAll('.drop-trigger-btn').forEach(b => (b.disabled = true));
      const lane = body.querySelector(`.drop-lane[data-lane="${idx}"]`);
      const token = lane.querySelector('.drop-token');
      lane.classList.add('active');
      token.classList.remove('hidden');
      playSound('spinStart', settings);
      if (!reduced) {
        token.classList.add('dropping');
      } else {
        token.classList.add('landed');
      }
      window.setTimeout(() => {
        lane.querySelector('.drop-pocket').classList.add('won');
        finish(idx % prize.options.length, {});
      }, reduced ? 140 : 1050);
    });
  });
}

function mountPatternSelect(body, tierDef, prize, settings, finish) {
  const patterns = tierDef?.patterns ?? [
    { id: 'diagonal', label: 'Diagonal Relay', detail: 'Activates diagonal lines', amount: prize.amount, effect: 'diagonal' },
    { id: 'zigzag', label: 'V-Orbit Wave', detail: 'Activates V-wave pattern', amount: prize.amount + 15, effect: 'zigzag' },
    { id: 'double', label: 'High-Gain 2Ã—', detail: 'Doubles next spin line wins', amount: prize.amount, effect: 'double' },
  ];

  const miniGrid = (id) => {
    const lit = id === 'diagonal'
      ? new Set(['0:0', '1:1', '2:2', '0:2', '2:0'])
      : id === 'zigzag'
      ? new Set(['0:0', '1:1', '2:0', '0:2', '2:2'])
      : new Set(['0:1', '1:1', '2:1']);
    let html = '<div class="mini-pattern-grid">';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        html += `<span class="${lit.has(`${c}:${r}`) ? 'lit' : ''}"></span>`;
      }
    }
    return html + '</div>';
  };

  const wrap = document.createElement('div');
  wrap.className = 'pattern-choice-grid';
  patterns.forEach((p, idx) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'pattern-choice-card';
    card.innerHTML = `
      ${miniGrid(p.id)}
      <strong>${p.label}</strong>
      <small>${p.detail}</small>
      <span class="pattern-reward">+${p.amount} cr</span>
    `;
    card.addEventListener('click', () => {
      playSound('objectReveal', settings);
      card.classList.add('selected');
      finish(idx % prize.options.length, { fallbackEffect: p.effect });
    });
    wrap.append(card);
  });
  body.append(wrap);
}

function mountLaunchSequence(body, tierDef, prize, settings, reduced, finish) {
  const stages = tierDef?.stages ?? ['Fuel Pressurization', 'Telemetry Lock', 'Main Engine Ignition'];
  const boosts = [60, 90, 150];
  let step = 0;
  let extra = 0;
  body.innerHTML = `
    <div class="vault-cascade-stage">
      <div class="vault-chambers">
        ${stages.map((s, i) => `<button type="button" class="vault-chamber-btn" data-stage="${i}" ${i !== 0 ? 'disabled' : ''}>
          <span class="vault-door-icon">${i === 2 ? 'ðŸš€' : 'ðŸ›°ï¸'}</span>
          <strong>${s}</strong>
          <small>${i === 0 ? 'Engage Stage 1' : 'Standby'}</small>
        </button>`).join('')}
      </div>
      <div class="vault-meter">
        <span>Orbital Jackpot Pool: <strong id="launch-total">${prize.amount}</strong> cr</span>
        <span class="vault-mult" id="launch-mult">T-3</span>
      </div>
    </div>
  `;
  const btns = [...body.querySelectorAll('.vault-chamber-btn')];
  btns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('cracked')) return;
      btn.classList.add('cracked');
      btn.disabled = true;
      extra += boosts[idx] ?? 60;
      step++;
      body.querySelector('#launch-total').textContent = (prize.amount + extra).toLocaleString();
      body.querySelector('#launch-mult').textContent = step === 3 ? 'LIFTOFF!' : `T-${3 - step}`;
      btn.querySelector('small').textContent = `+${boosts[idx]} cr`;
      playSound(step === 3 ? 'winBig' : 'chargeGain', settings, { charge: step });
      if (btns[idx + 1]) {
        btns[idx + 1].disabled = false;
        btns[idx + 1].querySelector('small').textContent = `Engage Stage ${idx + 2}`;
      } else {
        const optIdx = prize.options.findIndex(o => o.effect);
        window.setTimeout(() => finish(optIdx >= 0 ? optIdx : 0, { bonusCredits: extra }), reduced ? 150 : 700);
      }
    });
  });
}

function mountMatrixFinale(body, prize, settings, reduced, finish) {
  let picks = 0;
  let extra = 0;
  body.innerHTML = `
    <div class="vault-cascade-stage">
      <div class="lights-panel" style="grid-template-columns:repeat(3,1fr)">
        ${Array.from({ length: 9 }, (_, i) => `<button type="button" class="light-breaker" data-node="${i}"><span class="breaker-lamp"></span><strong>Node ${i + 1}</strong><small>DARK</small></button>`).join('')}
      </div>
      <div class="vault-meter">
        <span>Matrix Pool: <strong id="matrix-total">${prize.amount}</strong> cr</span>
        <span class="vault-mult" id="matrix-count">0 / 4</span>
      </div>
    </div>
  `;
  body.querySelectorAll('.light-breaker').forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('lit') || picks >= 4) return;
      btn.classList.add('lit');
      picks++;
      const gain = 45 + ((idx % 3) * 20);
      extra += gain;
      btn.querySelector('small').textContent = `+${gain} cr âœ¦`;
      body.querySelector('#matrix-total').textContent = (prize.amount + extra).toLocaleString();
      body.querySelector('#matrix-count').textContent = `${picks} / 4`;
      playSound(picks === 4 ? 'winBig' : 'objectReveal', settings);
      if (picks >= 4) {
        const optIdx = prize.options.findIndex(o => o.effect);
        window.setTimeout(() => finish(optIdx >= 0 ? optIdx : 0, { bonusCredits: extra }), reduced ? 150 : 650);
      }
    });
  });
}

function mountDropFinale(body, prize, settings, reduced, finish) {
  const chutes = ['Viral Clip', 'Trending Post', 'Golden Share'];
  const gains = [70, 95, 110];
  let dropped = 0;
  let extra = 0;
  body.innerHTML = `
    <div class="vault-cascade-stage">
      <div class="vault-chambers">
        ${chutes.map((c, i) => `<button type="button" class="vault-chamber-btn" data-chute="${i}">
          <span class="vault-door-icon">ðŸ’Ž</span>
          <strong>${c}</strong>
          <small>Drop Token</small>
        </button>`).join('')}
      </div>
      <div class="vault-meter">
        <span>Cascade Drop Total: <strong id="drop-total">${prize.amount}</strong> cr</span>
        <span class="vault-mult" id="drop-count">0 / 3</span>
      </div>
    </div>
  `;
  body.querySelectorAll('.vault-chamber-btn').forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('cracked')) return;
      btn.classList.add('cracked');
      btn.disabled = true;
      dropped++;
      extra += gains[idx];
      btn.querySelector('small').textContent = `+${gains[idx]} cr!`;
      body.querySelector('#drop-total').textContent = (prize.amount + extra).toLocaleString();
      body.querySelector('#drop-count').textContent = `${dropped} / 3`;
      playSound(dropped === 3 ? 'winBig' : 'cascadeDrop', settings);
      if (dropped >= 3) {
        const optIdx = prize.options.findIndex(o => o.effect);
        window.setTimeout(() => finish(optIdx >= 0 ? optIdx : 0, { bonusCredits: extra }), reduced ? 150 : 650);
      }
    });
  });
}

function mountEncorePick(body, prize, settings, reduced, finish) {
  const acts = ['Act I Â· Opening', 'Act II Â· Spotlight', 'Act III Â· Grand Curtain'];
  const gains = [65, 85, 130];
  let opened = 0;
  let extra = 0;
  body.innerHTML = `
    <div class="vault-cascade-stage">
      <div class="vault-chambers">
        ${acts.map((a, i) => `<button type="button" class="vault-chamber-btn" data-act="${i}">
          <span class="vault-door-icon">ðŸŽŸï¸</span>
          <strong>${a}</strong>
          <small>Open Envelope</small>
        </button>`).join('')}
      </div>
      <div class="vault-meter">
        <span>Encore Finale Pool: <strong id="encore-total">${prize.amount}</strong> cr</span>
        <span class="vault-mult" id="encore-count">0 / 3</span>
      </div>
    </div>
  `;
  body.querySelectorAll('.vault-chamber-btn').forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('cracked')) return;
      btn.classList.add('cracked');
      btn.disabled = true;
      opened++;
      extra += gains[idx];
      btn.querySelector('.vault-door-icon').textContent = 'ðŸŒŸ';
      btn.querySelector('small').textContent = `+${gains[idx]} cr Encore!`;
      body.querySelector('#encore-total').textContent = (prize.amount + extra).toLocaleString();
      body.querySelector('#encore-count').textContent = `${opened} / 3`;
      playSound(opened === 3 ? 'winBig' : 'objectReveal', settings);
      if (opened >= 3) {
        const optIdx = prize.options.findIndex(o => o.effect);
        window.setTimeout(() => finish(optIdx >= 0 ? optIdx : 0, { bonusCredits: extra }), reduced ? 150 : 650);
      }
    });
  });
}

