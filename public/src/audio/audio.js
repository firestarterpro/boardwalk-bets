// Procedural Web Audio sound engine for Boardwalk Bets.
// Supports mute toggle, continuous master volume (0..1), and distinct casino/world cues.

let audioCtx = null;

function getContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function effectiveGain(settings) {
  if (!settings?.sound) return 0;
  const vol = Number.isFinite(settings.volume) ? settings.volume : 0.7;
  return Math.max(0, Math.min(1, vol));
}

function playTone(ctx, { freq, endFreq = null, duration = 0.12, type = 'sine', gain = 0.08, delay = 0 }) {
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
  }
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.linearRampToValueAtTime(Math.max(0.0002, gain), start + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playSound(kind, settings, detail = {}) {
  const master = effectiveGain(settings);
  if (master <= 0) return;
  const ctx = getContext();
  if (!ctx) return;

  switch (kind) {
    case 'uiClick':
      playTone(ctx, { freq: 520, endFreq: 660, duration: 0.055, type: 'triangle', gain: 0.05 * master });
      break;
    case 'spinStart':
      playTone(ctx, { freq: 210, endFreq: 340, duration: 0.12, type: 'triangle', gain: 0.07 * master });
      playTone(ctx, { freq: 320, endFreq: 480, duration: 0.11, type: 'sine', gain: 0.05 * master, delay: 0.06 });
      break;
    case 'reelTick':
      playTone(ctx, { freq: 180 + (detail.step ?? 0) * 14, duration: 0.028, type: 'square', gain: 0.018 * master });
      break;
    case 'reelStop': {
      const col = detail.column ?? 0;
      const base = 240 + col * 58;
      playTone(ctx, { freq: base, endFreq: base * 0.72, duration: 0.085, type: 'triangle', gain: 0.085 * master });
      playTone(ctx, { freq: base * 1.5, duration: 0.045, type: 'sine', gain: 0.035 * master, delay: 0.015 });
      break;
    }
    case 'anticipation':
      playTone(ctx, { freq: 440, endFreq: 660, duration: 0.24, type: 'sine', gain: 0.065 * master });
      playTone(ctx, { freq: 554, endFreq: 830, duration: 0.24, type: 'triangle', gain: 0.045 * master, delay: 0.08 });
      break;
    case 'winSmall': {
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((f, i) => playTone(ctx, { freq: f, duration: 0.16, type: 'triangle', gain: 0.075 * master, delay: i * 0.075 }));
      break;
    }
    case 'winBig': {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((f, i) => playTone(ctx, { freq: f, duration: 0.22, type: i % 2 ? 'sine' : 'triangle', gain: 0.085 * master, delay: i * 0.07 }));
      break;
    }
    case 'scatterHit':
      [698.46, 880, 1174.66].forEach((f, i) => playTone(ctx, { freq: f, duration: 0.18, type: 'sine', gain: 0.08 * master, delay: i * 0.06 }));
      break;
    case 'cascadeClear':
      playTone(ctx, { freq: 720, endFreq: 380, duration: 0.16, type: 'sine', gain: 0.065 * master });
      break;
    case 'cascadeDrop':
      playTone(ctx, { freq: 310, endFreq: 490, duration: 0.11, type: 'triangle', gain: 0.065 * master });
      break;
    case 'chargeGain':
      playTone(ctx, { freq: 420 + (detail.charge ?? 1) * 75, endFreq: 520 + (detail.charge ?? 1) * 90, duration: 0.12, type: 'sine', gain: 0.055 * master });
      break;
    case 'bonusUnlock':
      [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => playTone(ctx, { freq: f, duration: 0.24, type: 'triangle', gain: 0.09 * master, delay: i * 0.08 }));
      break;
    case 'wheelTick':
      playTone(ctx, { freq: 640, endFreq: 480, duration: 0.03, type: 'triangle', gain: 0.055 * master });
      break;
    case 'wheelLand':
      [587.33, 739.99, 880, 1174.66].forEach((f, i) => playTone(ctx, { freq: f, duration: 0.22, type: 'sine', gain: 0.085 * master, delay: i * 0.065 }));
      break;
    case 'objectReveal':
      playTone(ctx, { freq: 460, endFreq: 760, duration: 0.14, type: 'triangle', gain: 0.075 * master });
      break;
    case 'storyAdvance':
      [392, 493.88, 587.33, 783.99].forEach((f, i) => playTone(ctx, { freq: f, duration: 0.26, type: 'sine', gain: 0.075 * master, delay: i * 0.1 }));
      break;
    case 'brawlPunch':
      playTone(ctx, { freq: 175, endFreq: 68, duration: 0.075, type: 'sawtooth', gain: 0.11 * master });
      break;
    case 'brawlBlock':
      playTone(ctx, { freq: 720, endFreq: 980, duration: 0.08, type: 'triangle', gain: 0.085 * master });
      break;
    case 'brawlFinisher':
      playTone(ctx, { freq: 220, endFreq: 880, duration: 0.18, type: 'sawtooth', gain: 0.12 * master });
      playTone(ctx, { freq: 120, endFreq: 55, duration: 0.22, type: 'triangle', gain: 0.13 * master, delay: 0.05 });
      break;
    case 'brawlKo':
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(ctx, { freq: f, duration: 0.24, type: 'triangle', gain: 0.1 * master, delay: i * 0.065 }));
      break;
    default:
      playTone(ctx, { freq: 520, duration: 0.1, type: 'sine', gain: 0.05 * master });
  }
}
