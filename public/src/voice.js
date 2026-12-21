// Short, optional reactions. Featured recordings take precedence over the shared cast.
import { voiceFiles } from './voice-files.js';
import { setVoiceDucking } from './music.js';
const roles = {
  'slick-velvet':'a','captain-thunder':'a','foxy-circuit':'b','dj-smooth-t':'c','lady-starlight':'b',
  'sister-sparkle':'b','disco-darlene':'b','sassy-mae':'b','misty-shades':'b','roulette-rita':'b',
  'velvet-vanessa':'b','big-al':'a','bongo-benny':'c','professor-groove':'a','jive-time-jimmy':'c',
  'kung-fu-carl':'a','slick-rickshaw':'c','lucky-larry':'c','dice-rolling-duke':'a',
  'coin-cup-charlie':'c','sailor-sam':'a','contender':'a','tourist':'c','businessman':'a','soccer-mom':'b','nurse':'b'
};
const shared = {
  hello: { a:['base_a_hey','base_a_good_to_see'], b:['base_b_hello','base_b_happenin'], c:['base_c_right_on','base_c_solid'] },
  curious: { a:['base_a_dig_it'], b:['base_b_happenin'], c:['base_c_right_on'] },
  win: { a:['slot_oh_baby','base_a_hey'], b:['base_b_sweet','slot_look_at_that'], c:['base_c_solid','base_c_right_on'] },
  jackpot: { a:['slot_jackpot','slot_oh_baby'], b:['slot_jackpot','base_b_sweet'], c:['slot_jackpot','base_c_solid'] },
  bonus: { a:['bonus_cookin','bonus_groovy'], b:['bonus_groovy','slot_look_at_that'], c:['bonus_cookin','bonus_groovy'] },
  story: { a:['story_aha','base_a_dig_it'], b:['story_aha','base_b_hello'], c:['story_aha','base_c_right_on'] },
  challenge: { a:['fight_what','fight_lets_go'], b:['fight_what','fight_lets_go'], c:['fight_what','fight_lets_go'] },
  punch: { a:['fight_hah'], b:['fight_hah'], c:['fight_hah'] },
  kick: { a:['fight_hiyah'], b:['fight_hiyah'], c:['fight_hiyah'] },
  hit: { a:['fight_oof'], b:['fight_oof'], c:['fight_oof'] },
  finisher: { a:['fight_dynomite'], b:['fight_dynomite'], c:['fight_dynomite'] }
};
let current, lastAt = -Infinity, lastFile = '', serial = 0;
function normalize(id) { return String(id ?? '').replace(/-/g, '_'); }
function roleFor(id) {
  if (roles[id]) return roles[id];
  return ['a','b','c'][[...String(id ?? '')].reduce((n,c) => n + c.charCodeAt(0), 0) % 3];
}
export function playVoice(event, settings, { character = '', force = false } = {}) {
  if (typeof window === 'undefined' || !settings?.sound || settings.voice === false || document.hidden) return;
  const now = performance.now();
  const combat = ['punch','kick','hit'].includes(event);
  const gap = combat ? 1600 : ['hello','curious'].includes(event) ? 2500 : 3500;
  if (!force && (now - lastAt < gap || (current && !current.paused))) return;
  const id = normalize(character);
  const suffixes = { hello:['hello','welcome'], win:['win'], jackpot:['win'], bonus:['bonus'], story:['clue'], challenge:['challenge'] };
  const featured = (suffixes[event] ?? []).map(suffix => id + '_' + suffix).filter(name => id && voiceFiles.has(name));
  const role = roleFor(character);
  const candidates = [...featured, ...(shared[event]?.[role] ?? []).flatMap(stem => [stem + '_' + role, stem])].filter(name => voiceFiles.has(name));
  if (!candidates.length) return;
  const unique = [...new Set(candidates)];
  const pool = featured.length ? featured : unique.filter(name => name !== lastFile);
  const file = pool.length ? pool[Math.floor(Math.random() * pool.length)] : unique[0];
  const token = ++serial;
  if (current) { current.pause(); current.onended = null; }
  current = new window.Audio('/assets/voices/' + file + '.ogg');
  current.volume = Math.max(0, Math.min(1, (settings.volume ?? 0.7) * 0.85));
  const finish = () => { if (token === serial) { current = null; setVoiceDucking(false); } };
  current.onended = finish; current.onerror = finish;
  lastAt = now; lastFile = file;
  setVoiceDucking(true);
  current.play().catch(finish);
}
export function stopVoice() {
  serial++;
  if (current) current.pause();
  current = null;
  setVoiceDucking(false);
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) stopVoice(); });
