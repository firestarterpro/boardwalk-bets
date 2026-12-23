 // Contextual music. Audio starts after the first user gesture on browsers that require it.
const numbered = [
  '01_menu_loop','02_room_explore_E_dorian','03_tension_E_dorian','04_combat_E_dorian',
  '05_level2_combat_A_dorian','06_level3_explore_D_dorian','07_boss_F_dorian_faster',
  '08_character_select_groove','09_combat_B_lead_variation','10_breakdown_drums_bass_clav',
  '11_shop_half_time','12_puzzle_room_clockwork','13_secret_room','14_pause_filtered',
  '15_underwater_room','16_desert_temple_phrygian','17_ice_sky_lydian','18_sewer_night_minor',
  '19_chase_escape','20_boss_phase2','21_boss_phase3_enrage','22_victory_loop_major',
  '23_credits_ending','24_original_combat_into_jazz_breakdown','25_explore_into_piano_breakdown',
  '26_jazz_breakdown_16bar_loop','27_extended_32bar_trading_fours','28_jazz_breakdown_half_time',
  '29_jazz_breakdown_16bar_backing_no_solo'
];
const cabinetTracks = {
  harbor: 2, mission: 15, signal: 12, starboard: 19, internet: 9, entertainment: 27,
  sunday: 5, starlight: 26, garden: 6, roadtrip: 16, tallships: 10, moon: 17,
  synth: 3, track: 20, rivalry: 21, radio: 28, keepsakes: 13, arcade: 24,
  butterfly: 25, motel: 18, tennessee: 29, 'tennessee-encore': 23
};
const rooms = {
  boardwalk: 'sunday_soul_garden_ringtone',
  corridor: 'boardwalk_10_bar_shop_organ_groove',
  casino: 'boardwalk_02_casino_floor_explore_E_blues',
  lounge: 'boardwalk_07_lounge_soul_jazz_breakdown',
  deck: 'boardwalk_08_deck_night_blues_halftime',
  vip: 13,
  emporium: 11,
  boutique: 'boardwalk_10_bar_shop_organ_groove',
};

export const MUSIC_VIBES = Object.freeze([
  { id: 'auto', label: 'Machine Default (Per-Cabinet Identity)' },
  { id: 'soul', label: 'Boardwalk Soul & Funk' },
  { id: 'jazz', label: 'Smooth Lounge Jazz' },
  { id: 'blues', label: 'Late-Night Blues' },
  { id: 'arcade', label: 'High-Energy Arcade' },
  { id: 'chill', label: 'Calm & Low-Distraction' },
]);

const VIBE_POOLS = {
  soul: ['boardwalk_01_title_menu_soul_92', 'sunday_soul_garden_ringtone', 'boardwalk_04_bonus_groove_leslie_organ', 'cool_cat_theme', 'mamas_theme', 'whole_crew_theme'],
  jazz: ['boardwalk_07_lounge_soul_jazz_breakdown', '26_jazz_breakdown_16bar_loop', '27_extended_32bar_trading_fours', '28_jazz_breakdown_half_time', '29_jazz_breakdown_16bar_backing_no_solo'],
  blues: ['boardwalk_02_casino_floor_explore_E_blues', 'boardwalk_06_showdown_F_blues_112', 'boardwalk_08_deck_night_blues_halftime', 'midnight_rain_groove_ringtone'],
  arcade: ['05_level2_combat_A_dorian', '07_boss_F_dorian_faster', '09_combat_B_lead_variation', '19_chase_escape', '24_original_combat_into_jazz_breakdown'],
  chill: ['11_shop_half_time', '14_pause_filtered', '15_underwater_room', '17_ice_sky_lydian', '25_explore_into_piano_breakdown'],
};

function stablePick(pool, key) {
  let h = 0;
  const str = String(key ?? 'default');
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return pool[h % pool.length];
}

let ctx, bus, active, desired = null, revision = 0, unlocked = false, ducked = false;
const buffers = new Map();
function nameOf(track) { return typeof track === 'number' ? numbered[track - 1] : track; }
export function musicSelection(mode, id, tier = 0, vibe = 'auto') {
  const safeTier = Math.max(0, Math.min(5, Number(tier) || 0));
  const pool = VIBE_POOLS[vibe];
  const track = mode === 'cabinet'
    ? (safeTier >= 5 ? 'boardwalk_09_jackpot_big_win_major'
      : safeTier >= 2 ? 'boardwalk_04_bonus_groove_leslie_organ'
      : pool ? stablePick(pool, id)
      : (cabinetTracks[id] ?? 'boardwalk_03_cabinet_tension_near_miss'))
    : mode === 'fight'
    ? (safeTier >= 2 ? 'boardwalk_06_showdown_F_blues_112' : 'boardwalk_05_brawl_funk')
    : mode === 'menu'
    ? 'boardwalk_01_title_menu_soul_92'
    : (pool && vibe === 'chill' ? stablePick(pool, id) : (rooms[id] ?? 'boardwalk_02_casino_floor_explore_E_blues'));
  return { track: nameOf(track), tier: safeTier, mode, vibe };
}
async function apply() {
  if (!unlocked || !desired) return;
  const token = ++revision;
  const { selection, settings } = desired;
  const volume = settings.sound && settings.music !== false ? Math.max(0, Math.min(1, settings.volume ?? 0.7)) * 0.22 * (ducked ? 0.38 : 1) : 0;
  if (!ctx) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ctx = new Audio(); bus = ctx.createGain(); bus.gain.value = 0; bus.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
  bus.gain.setTargetAtTime(document.hidden ? 0 : volume, ctx.currentTime, 0.12);
  if (!volume || document.hidden) return;
  if (active?.track !== selection.track) {
    let promise = buffers.get(selection.track);
    if (!promise) {
      promise = fetch('/assets/music/' + selection.track + '.ogg')
        .then(r => { if (!r.ok) throw Error('Music unavailable'); return r.arrayBuffer(); })
        .then(data => ctx.decodeAudioData(data));
      buffers.set(selection.track, promise);
      if (buffers.size > 4) buffers.delete(buffers.keys().next().value);
      promise.catch(() => buffers.delete(selection.track));
    }
    let buffer;
    try { buffer = await promise; } catch { return; }
    if (token !== revision) return;
    const source = ctx.createBufferSource(), gain = ctx.createGain(), filter = ctx.createBiquadFilter();
    source.buffer = buffer; source.loop = true; filter.type = 'lowpass';
    filter.frequency.value = selection.mode === 'cabinet' ? 4200 + selection.tier * 3000 : 18000;
    source.connect(filter); filter.connect(gain); gain.connect(bus);
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(1, now + 0.6);
    source.playbackRate.value = 1 + selection.tier * 0.025;
    source.start();
    if (active) {
      const old = active;
      old.gain.gain.cancelScheduledValues(now); old.gain.gain.setTargetAtTime(0, now, 0.15);
      old.source.stop(now + 0.8);
      old.source.onended = () => { old.source.disconnect(); old.filter.disconnect(); old.gain.disconnect(); };
    }
    active = { track: selection.track, source, gain, filter };
  } else {
    active.filter.frequency.setTargetAtTime(selection.mode === 'cabinet' ? 4200 + selection.tier * 3000 : 18000, ctx.currentTime, 0.2);
    active.source.playbackRate.setTargetAtTime(1 + selection.tier * 0.025, ctx.currentTime, 0.25);
  }
}
export function setMusic(mode, id, tier, settings) {
  desired = { selection: musicSelection(mode, id, tier, settings?.musicVibe ?? 'auto'), settings: { ...settings } };
  if (typeof window !== 'undefined') void apply().catch(() => {});
}
if (typeof window !== 'undefined') {
  const unlock = () => { unlocked = true; void apply().catch(() => {}); };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock);
  document.addEventListener('visibilitychange', () => {
    if (ctx && bus) bus.gain.setTargetAtTime(document.hidden ? 0 : (desired?.settings.sound && desired.settings.music !== false ? (desired.settings.volume ?? 0.7) * 0.22 * (ducked ? 0.38 : 1) : 0), ctx.currentTime, 0.12);
    if (!document.hidden) void apply().catch(() => {});
  });
}

export function setVoiceDucking(on) {
  ducked = Boolean(on);
  if (ctx && bus && desired) {
    const settings = desired.settings;
    const level = settings.sound && settings.music !== false && !document.hidden
      ? Math.max(0, Math.min(1, settings.volume ?? 0.7)) * 0.22 * (ducked ? 0.38 : 1) : 0;
    bus.gain.setTargetAtTime(level, ctx.currentTime, 0.12);
  }
}
