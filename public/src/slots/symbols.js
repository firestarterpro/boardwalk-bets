// Replaceable vector symbol & emblem renderer for Boardwalk Bets.
// Provides high-contrast, themed placeholder tokens that never bake dynamic UI or highlights into art,
// while supporting staged production symbol sheets from public/assets/slots.json.

export const WILD_SYMBOL = '✦';

export const SYMBOL_META = {
  // Wild
  '✦': { name: 'Wild Beacon', short: 'WILD', color: '#f8d57e', bg: '#4e2f16', border: '#ffe59b', isWild: true, svg: '<polygon points="32,6 39,24 58,32 39,40 32,58 25,40 6,32 25,24" fill="#ffe59b" stroke="#fff9e2" stroke-width="2"/><circle cx="32" cy="32" r="7" fill="#fff7d6"/>' },

  // Harbor Lights (Americana / Boardwalk)
  '⚓': { name: 'Harbor Anchor', short: 'ANCHOR', color: '#f3d79b', bg: '#1e3547', border: '#d9b56c', svg: '<circle cx="32" cy="14" r="5" fill="none" stroke="#f3d79b" stroke-width="3.5"/><path d="M32 19v31M20 27h24M14 39c0 10 8 15 18 15s18-5 18-15" fill="none" stroke="#f3d79b" stroke-width="4" stroke-linecap="round"/><path d="M11 41l4-5 5 4M53 41l-4-5-5 4" fill="none" stroke="#f3d79b" stroke-width="3" stroke-linecap="round"/>' },
  '🗼': { name: 'Pier Lighthouse', short: 'BEACON', color: '#ffd28e', bg: '#3c2529', border: '#e59d6c', svg: '<polygon points="24,54 27,22 37,22 40,54" fill="#f2e6cf"/><rect x="25" y="15" width="14" height="7" rx="2" fill="#ffd28e"/><polygon points="23,15 32,7 41,15" fill="#c75447"/><path d="M26 30h12M25 40h14" stroke="#c75447" stroke-width="4"/><path d="M10 18l13 1M54 18l-13 1" stroke="#ffe59b" stroke-width="3" stroke-linecap="round"/>' },
  '🐚': { name: 'Boardwalk Shell', short: 'SHELL', color: '#f7c5b4', bg: '#263844', border: '#e3a592', svg: '<path d="M32 52c-14 0-22-10-20-23 2-11 10-17 20-17s18 6 20 17c2 13-6 23-20 23z" fill="#f7c5b4" stroke="#fff0e8" stroke-width="2"/><path d="M32 14v36M22 17l7 33M42 17l-7 33M15 24l12 26M49 24l-12 26" stroke="#b66b5b" stroke-width="2"/>' },
  '⭐': { name: 'Lucky Star', short: 'STAR', color: '#ffe082', bg: '#2b2442', border: '#f4c762', svg: '<polygon points="32,8 39,23 56,25 43,37 46,54 32,46 18,54 21,37 8,25 25,23" fill="#ffe082" stroke="#fff4cc" stroke-width="2"/>' },

  // Mission Control (NASA / Space)
  '🚀': { name: 'Rocket', short: 'ROCKET', color: '#ff9b73', bg: '#162442', border: '#7eb7ff', svg: '<path d="M32 8c9 8 12 20 10 34H22c-2-14 1-26 10-34z" fill="#eef4ff" stroke="#7eb7ff" stroke-width="2"/><circle cx="32" cy="25" r="5" fill="#3a7bd5" stroke="#bfe0ff" stroke-width="2"/><path d="M22 36l-8 10 9-2M42 36l8 10-9-2" fill="#e05a47"/><path d="M27 44l5 12 5-12z" fill="#ffb84d"/>' },
  '🌙': { name: 'Moon', short: 'MOON', color: '#dbe9ff', bg: '#19223b', border: '#9eb8e6', svg: '<path d="M40 12a20 20 0 1 0 11 35 16 16 0 1 1-11-35z" fill="#e6f0ff" stroke="#a6c4f0" stroke-width="2"/><circle cx="24" cy="28" r="3" fill="#b3c7e6"/><circle cx="29" cy="40" r="2.2" fill="#b3c7e6"/>' },
  '🛰️': { name: 'Orbital Relay', short: 'RELAY', color: '#7ee8ff', bg: '#13283d', border: '#58c7e0', svg: '<rect x="26" y="24" width="12" height="16" rx="2" fill="#dce8f5" stroke="#7ee8ff" stroke-width="2"/><rect x="8" y="26" width="14" height="12" rx="1" fill="#2c7bb6" stroke="#7ee8ff" stroke-width="1.8"/><rect x="42" y="26" width="14" height="12" rx="1" fill="#2c7bb6" stroke="#7ee8ff" stroke-width="1.8"/><path d="M22 32h4M38 32h4M32 40v8M26 50c4-4 8-4 12 0" stroke="#7ee8ff" stroke-width="2.5" stroke-linecap="round" fill="none"/>' },
  '🪐': { name: 'Deep Space Ring', short: 'ORBIT', color: '#f5c784', bg: '#211c3b', border: '#d9a466', svg: '<circle cx="32" cy="32" r="13" fill="#e6a96b"/><ellipse cx="32" cy="32" rx="24" ry="7" transform="rotate(-22 32 32)" fill="none" stroke="#ffe1a8" stroke-width="3.5"/>' },

  // Signal & Spark (AI / Tech)
  '✨': { name: 'Neural Spark', short: 'SPARK', color: '#8ef5e4', bg: '#142d35', border: '#5cd6c4', svg: '<path d="M32 8l5 17 17 5-17 5-5 17-5-17-17-5 17-5z" fill="#8ef5e4" stroke="#e0fff9" stroke-width="1.8"/><circle cx="49" cy="15" r="3" fill="#ffe082"/>' },
  '💡': { name: 'Idea Bulb', short: 'IDEA', color: '#ffe27a', bg: '#262b3d', border: '#e8c45a', svg: '<path d="M32 10c-9 0-15 6-15 15 0 6 4 10 7 14v5h16v-5c3-4 7-8 7-14 0-9-6-15-15-15z" fill="#ffe27a" stroke="#fff5cc" stroke-width="2"/><rect x="25" y="45" width="14" height="6" rx="2" fill="#9fb2c9"/><path d="M27 54h10" stroke="#c8d6e5" stroke-width="3" stroke-linecap="round"/>' },
  '📡': { name: 'Signal Dish', short: 'DISH', color: '#89c9ff', bg: '#17273b', border: '#61a8e8', svg: '<path d="M18 20c0 14 11 24 25 24" fill="none" stroke="#dce9f7" stroke-width="5" stroke-linecap="round"/><path d="M29 33l14-14M32 42l-8 12h20l-6-11" stroke="#89c9ff" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M40 12c6 1 11 6 12 12" fill="none" stroke="#8ef5e4" stroke-width="2.5" stroke-linecap="round"/>' },

  // Starboard Showdown & Cowboys (Sports)
  '🏈': { name: 'Pigskin Pass', short: 'BALL', color: '#d98850', bg: '#1e3329', border: '#e0a96d', svg: '<ellipse cx="32" cy="32" rx="22" ry="13" transform="rotate(-25 32 32)" fill="#a8552a" stroke="#f0c397" stroke-width="2.2"/><path d="M23 36l18-8M27 31l3 6M32 29l3 6M37 27l3 6" stroke="#fff5e6" stroke-width="2.2" stroke-linecap="round"/>' },
  '🏆': { name: 'Champion Cup', short: 'TROPHY', color: '#ffd970', bg: '#2c2538', border: '#f0be4d', svg: '<path d="M20 14h24v12c0 9-5 15-12 15s-12-6-12-15V14z" fill="#ffd970" stroke="#fff3c4" stroke-width="2"/><path d="M20 18h-7c0 8 3 12 7 12M44 18h7c0 8-3 12-7 12" fill="none" stroke="#ffd970" stroke-width="3"/><path d="M32 41v9M22 52h20" stroke="#f0be4d" stroke-width="4" stroke-linecap="round"/>' },
  '🪖': { name: 'Gridiron Helmet', short: 'HELMET', color: '#a8c8e8', bg: '#1c2b3d', border: '#8cb6de', svg: '<path d="M16 34c0-11 7-19 17-19 10 0 16 7 16 17v8H34l-3-7H16z" fill="#8cb6de" stroke="#e4f1ff" stroke-width="2"/><path d="M34 34h16M38 40h11" stroke="#dce9f7" stroke-width="3" stroke-linecap="round"/>' },
  '🏟️': { name: 'Star Stadium', short: 'ARENA', color: '#9ecbff', bg: '#192840', border: '#7eb2f0', svg: '<ellipse cx="32" cy="38" rx="23" ry="12" fill="#2c4d75" stroke="#cfe5ff" stroke-width="2.2"/><ellipse cx="32" cy="34" rx="16" ry="7" fill="#3a8c57"/><path d="M14 22l4 10M50 22l-4 10M32 14v12" stroke="#ffe082" stroke-width="3" stroke-linecap="round"/>' },

  // Starlight & Song (Country / Dolly)
  '🎸': { name: 'Acoustic Guitar', short: 'GUITAR', color: '#f2a86b', bg: '#381e2c', border: '#e8b67d', svg: '<path d="M46 12l6 6-17 17c2 6-1 13-7 16-7 3-14-1-16-8-2-6 2-12 8-14 3-1 5-1 8 0z" fill="#d97c43" stroke="#ffe1b8" stroke-width="2"/><circle cx="24" cy="40" r="4" fill="#381e2c" stroke="#ffe1b8" stroke-width="1.5"/>' },
  '🎤': { name: 'Stage Mic', short: 'MIC', color: '#e6d8f5', bg: '#2f1f3b', border: '#d9a5ff', svg: '<rect x="24" y="10" width="16" height="24" rx="8" fill="#d6c8e8" stroke="#fff" stroke-width="2"/><path d="M18 28c0 8 6 14 14 14s14-6 14-14M32 42v10M23 52h18" fill="none" stroke="#f0c8ff" stroke-width="3" stroke-linecap="round"/>' },
  '🌟': { name: 'Spotlight Star', short: 'SPOT', color: '#ffe98c', bg: '#3a2436', border: '#ffcf66', svg: '<polygon points="32,7 38,23 55,24 41,35 46,52 32,42 18,52 23,35 9,24 26,23" fill="#ffe98c" stroke="#fff8d6" stroke-width="2"/><circle cx="32" cy="31" r="5" fill="#fff"/>' },
  '🎵': { name: 'Encore Note', short: 'NOTE', color: '#ff9ec7', bg: '#331c2e', border: '#f584b4', svg: '<path d="M24 46V18l24-5v28" fill="none" stroke="#ff9ec7" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="19" cy="46" r="6" fill="#ff9ec7"/><circle cx="43" cy="41" r="6" fill="#ff9ec7"/>' },

  // Tennessee Talkin': Cinderella • Mother Goose
  'tt-wild': { name: 'Rhinestone Wild', short: 'WILD', color: '#ffe98c', bg: '#4a203e', border: '#ffd36b', isWild: true, imageSrc: '/assets/themes/tennessee/tennessee-sym-wild.png', svg: '<polygon points="32,6 39,24 58,32 39,40 32,58 25,40 6,32 25,24" fill="#ffe59b" stroke="#fff9e2" stroke-width="2"/>' },
  'tt-goose': { name: 'Mother Goose', short: 'GOOSE', color: '#fff3d6', bg: '#3b1e38', border: '#f5b878', imageSrc: '/assets/themes/tennessee/tennessee-sym-goose.png', svg: '<circle cx="32" cy="32" r="18" fill="#fff3d6" stroke="#f5b878" stroke-width="2.5"/>' },
  'tt-storybook': { name: 'Mother Goose Storybook', short: 'BOOK', color: '#ff9ec7', bg: '#3a1b34', border: '#ff8ec2', imageSrc: '/assets/themes/tennessee/tennessee-sym-storybook.png', svg: '<rect x="16" y="12" width="32" height="40" rx="4" fill="#ff9ec7" stroke="#ffe082" stroke-width="2.5"/>' },
  'tt-butterfly': { name: 'Butterfly Transform', short: 'TRANSFORM', color: '#8ef5e4', bg: '#261e42', border: '#7ee8ff', isTransform: true, imageSrc: '/assets/themes/tennessee/tennessee-sym-butterfly.png', svg: '<ellipse cx="22" cy="32" rx="12" ry="16" fill="#8ef5e4"/><ellipse cx="42" cy="32" rx="12" ry="16" fill="#ff9ec7"/>' },
  'tt-egg': { name: 'Golden Egg Mystery', short: 'EGG', color: '#ffe082', bg: '#3b2416', border: '#ffd36b', isEgg: true, imageSrc: '/assets/themes/tennessee/tennessee-sym-golden-egg.png', svg: '<ellipse cx="32" cy="34" rx="16" ry="21" fill="#ffe082" stroke="#fff4cc" stroke-width="2.5"/>' },
  'tt-guitar': { name: 'Jeweled Guitar', short: 'GUITAR', color: '#f2a86b', bg: '#381e2c', border: '#e8b67d', imageSrc: '/assets/themes/tennessee/tennessee-sym-guitar.png', svg: '<circle cx="28" cy="38" r="14" fill="#d97c43" stroke="#ffe1b8" stroke-width="2"/>' },
  'tt-mic': { name: 'Vintage Mic', short: 'MIC', color: '#e6d8f5', bg: '#2f1f3b', border: '#d9a5ff', imageSrc: '/assets/themes/tennessee/tennessee-sym-mic.png', svg: '<rect x="24" y="10" width="16" height="26" rx="8" fill="#d6c8e8" stroke="#fff" stroke-width="2"/>' },
  'tt-boot': { name: 'Cinderella Boot', short: 'BOOT', color: '#cfe8ff', bg: '#222745', border: '#9ecbff', imageSrc: '/assets/themes/tennessee/tennessee-sym-boot.png', svg: '<path d="M22 14h16v26l10 6v6H20V14z" fill="#cfe8ff" stroke="#fff" stroke-width="2"/>' },
  'tt-hat': { name: 'Rhinestone Hat', short: 'HAT', color: '#ff9ec7', bg: '#3a1d30', border: '#ff85b8', imageSrc: '/assets/themes/tennessee/tennessee-sym-hat.png', svg: '<ellipse cx="32" cy="40" rx="22" ry="8" fill="#ff9ec7"/><path d="M20 38c2-12 6-18 12-18s10 6 12 18z" fill="#ff85b8"/>' },
  'tt-fiddle': { name: 'Jeweled Fiddle', short: 'FIDDLE', color: '#f5b878', bg: '#38201e', border: '#e8a864', imageSrc: '/assets/themes/tennessee/tennessee-sym-fiddle.png', svg: '<ellipse cx="32" cy="38" rx="13" ry="16" fill="#c96f38" stroke="#ffe1b8" stroke-width="2"/>' },
  'tt-horseshoe': { name: 'Rhinestone Horseshoe', short: 'SHOE', color: '#ffe59b', bg: '#26233d', border: '#ffd36b', imageSrc: '/assets/themes/tennessee/tennessee-sym-horseshoe.png', svg: '<path d="M18 18v18a14 14 0 0 0 28 0V18" fill="none" stroke="#ffe59b" stroke-width="6" stroke-linecap="round"/>' },
};

// Generic fallback SVG badge for expansion symbols so every single symbol in all 20 cabinets
// renders inside a crisp, framed casino medallion with consistent contrast and legibility.
const EXTRA_SYMBOL_META = {
  '🚩': { slug: 'flag', name: 'Signal Flag' },
  '⛵': { slug: 'boat', name: 'Clipper Boat' },
  '🧭': { slug: 'compass', name: 'Brass Compass' },
  '🌊': { slug: 'waves', name: 'Harbor Waves' },
  '🪢': { slug: 'knot', name: 'Maritime Knot' },
  '⚓': { slug: 'anchor', name: 'Harbor Anchor' },
  '🗼': { slug: 'beacon', name: 'Pier Beacon' },
  '🐚': { slug: 'shell', name: 'Boardwalk Shell' },
  '⭐': { slug: 'star', name: 'Lucky Star' },
  '✦': { slug: 'wild', name: 'Wild' },
  '🖼️': { slug: 'frame', name: 'Portrait Frame' },
  '🖌️': { slug: 'brush', name: 'Digital Brush' },
  '🤖': { slug: 'bot', name: 'Studio Bot' },
  '🎛️': { slug: 'controls', name: 'Control Deck' },
  '📷': { slug: 'camera', name: 'Snapshot Camera' },
  '🖥️': { slug: 'monitor', name: 'Studio Monitor' },
  '🔭': { slug: 'telescope', name: 'Space Telescope' },
  '🌌': { slug: 'galaxy', name: 'Cosmic Spiral' },
  // Good News Travels & Keepsake Feed
  '💌': { slug: 'letter', name: 'Love Letter' },
  '📣': { slug: 'megaphone', name: 'Megaphone' },
  '🌈': { slug: 'rainbow', name: 'Rainbow' },
  '💬': { slug: 'chat', name: 'Kind Words' },
  '💾': { slug: 'floppy', name: 'Floppy Disk' },
  '📼': { slug: 'vhs', name: 'Home Video' },
  '📱': { slug: 'phone', name: 'Phone' },
  '📚': { slug: 'books', name: 'Story Books' },
  '📸': { slug: 'flashcam', name: 'Flash Camera' },
  // Marquee Memories & High Score Arcade
  '🎬': { slug: 'filmreel', name: 'Film Reel' },
  '🎙️': { slug: 'studio', name: 'Studio Mic' },
  '📺': { slug: 'tv', name: 'Retro TV' },
  '🎮': { slug: 'controller', name: 'Game Pad' },
  '🎟️': { slug: 'ticket', name: 'Movie Ticket' },
  '🕹️': { slug: 'joystick', name: 'Joystick' },
  '👾': { slug: 'alien', name: 'Space Invader' },
  '🧩': { slug: 'puzzle', name: 'Puzzle Piece' },
  '💎': { slug: 'gem', name: 'Diamond' },
  // Seaside Garden & Butterfly Conservatory
  '🌻': { slug: 'sunflower', name: 'Sunflower' },
  '🦋': { slug: 'butterfly', name: 'Butterfly' },
  '🌷': { slug: 'tulip', name: 'Tulip' },
  '🐝': { slug: 'bee', name: 'Honeybee' },
  '🌿': { slug: 'herb', name: 'Garden Herbs' },
  '🌼': { slug: 'blossom', name: 'Blossom' },
  '🍃': { slug: 'leaves', name: 'Leaves' },
  '🌺': { slug: 'hibiscus', name: 'Rose' },
  // Road Trip & Neon Motor Inn
  '🚙': { slug: 'car', name: 'Road Car' },
  '🚘': { slug: 'car', name: 'Road Car' },
  '🗺️': { slug: 'map', name: 'Road Map' },
  '⛽': { slug: 'gaspump', name: 'Gas Pump' },
  '🏞️': { slug: 'mountain', name: 'Mountain View' },
  '📍': { slug: 'roadsign', name: 'Route 66 Sign' },
  '🌵': { slug: 'cactus', name: 'Cactus' },
  '🏨': { slug: 'hotel', name: 'Motor Inn' },
  '🛎️': { slug: 'bell', name: 'Front Desk Bell' },
  '🗝️': { slug: 'key', name: 'Room Key' },
  // Finish Line, Sunday Rivalry & Country Radio
  '🏁': { slug: 'flag', name: 'Checkered Flag' },
  '👟': { slug: 'shoe', name: 'Running Shoe' },
  '🏅': { slug: 'medal', name: 'Gold Medal' },
  '⏱️': { slug: 'timer', name: 'Stopwatch' },
  '🎽': { slug: 'jersey', name: 'Jersey' },
  '🎉': { slug: 'confetti', name: 'Confetti' },
  '⛑️': { slug: 'helmet', name: 'Helmet' },
  '📻': { slug: 'radio', name: 'Radio' },
  '💿': { slug: 'record', name: 'Record' },
  '🎚️': { slug: 'sliders', name: 'Sound Mixer' },
};

export function resolveThemeSymbolSrc(symbol, theme, artwork) {
  if (!theme || !artwork) return null;
  // Tennessee symbols share the country theme, so their own artwork must always win.
  if (symbol.startsWith('tt-')) return null;
  const slug = EXTRA_SYMBOL_META[symbol]?.slug ?? SYMBOL_META[symbol]?.short?.toLowerCase();
  if (!slug) return null;
  const slot = artwork[`theme.${theme}.sym.${slug}`];
  return slot?.src?.startsWith('/assets/') ? slot.src : null;
}

export function renderSymbolHTML(symbol, opts = {}) {
  const meta = SYMBOL_META[symbol];
  const extra = EXTRA_SYMBOL_META[symbol];
  const label = meta?.name ?? extra?.name ?? symbol;
  const isWild = symbol === WILD_SYMBOL || meta?.isWild;
  const isScatter = Boolean(opts.isScatter);
  const isTransform = Boolean(meta?.isTransform);
  const isEgg = Boolean(meta?.isEgg);
  const badge = isWild ? '<span class="sym-tag sym-tag-wild">WILD</span>'
    : isScatter ? '<span class="sym-tag sym-tag-scatter">SCATTER</span>'
    : isTransform ? '<span class="sym-tag sym-tag-transform">UPGRADE</span>'
    : isEgg ? '<span class="sym-tag sym-tag-egg">MYSTERY</span>'
    : '';

  const stagedImg = resolveThemeSymbolSrc(symbol, opts.theme, opts.artwork) ?? meta?.imageSrc;

  if (stagedImg) {
    const fallbackSvg = meta?.svg
      ? `<svg class="sym-svg hidden" viewBox="0 0 64 64" aria-hidden="true">${meta.svg}</svg>`
      : `<span class="sym-glyph hidden" aria-hidden="true">${symbol}</span>`;
    return `<div class="sym-token sym-token-art${isWild ? ' is-wild' : ''}${isScatter ? ' is-scatter' : ''}" style="--sym-bg:${meta?.bg ?? '#182436'};--sym-border:${meta?.border ?? '#d7b778'};--sym-color:${meta?.color ?? '#ffe8a3'}" data-symbol="${symbol}" title="${label}" aria-label="${label}">
      <img class="sym-img" src="${stagedImg}" alt="${label}" loading="eager" onerror="this.style.display='none';this.nextElementSibling?.classList.remove('hidden')">
      ${fallbackSvg}
      ${badge}
    </div>`;
  }

  if (meta) {
    return `<div class="sym-token${isWild ? ' is-wild' : ''}${isScatter ? ' is-scatter' : ''}" style="--sym-bg:${meta.bg};--sym-border:${meta.border};--sym-color:${meta.color}" data-symbol="${symbol}" title="${label}">
      <svg class="sym-svg" viewBox="0 0 64 64" aria-hidden="true">${meta.svg}</svg>
      ${badge}
    </div>`;
  }

  // Polished themed medallion for expansion symbols
  const hue = (Array.from(symbol).reduce((acc, ch) => acc + ch.codePointAt(0), 0) * 37) % 360;
  return `<div class="sym-token sym-token-medallion${isWild ? ' is-wild' : ''}${isScatter ? ' is-scatter' : ''}" style="--sym-bg:hsl(${hue} 34% 20%);--sym-border:hsl(${hue} 62% 64%);--sym-color:hsl(${hue} 80% 88%)" data-symbol="${symbol}" title="${label}">
    <span class="sym-glyph" aria-hidden="true">${symbol}</span>
    ${badge}
  </div>`;
}

export function getSymbolLabel(symbol) {
  return SYMBOL_META[symbol]?.name ?? EXTRA_SYMBOL_META[symbol]?.name ?? symbol;
}

const ROLE_PORTRAIT_SLOT = {
  host: 'portrait.tourist',
  mission: 'portrait.businessperson',
  harbor: 'portrait.businessperson',
  sports: 'portrait.soccer_parent',
  cowboys: 'portrait.soccer_parent',
  crew: 'portrait.nurse',
  tech: 'portrait.nurse',
  country: 'portrait.nurse',
};

// Character portrait renderer for character_anchor & story dialogue (uses staged slots.json art or customSrc with SVG fallback)
export function renderCharacterPortraitSVG(role = 'host', artwork = null, customSrc = null) {
  const presets = {
    host: { bg: '#223b45', ring: '#e8c47a', coat: '#a94f45', hair: '#57362b', label: 'Slick Velvet · Boardwalk MC' },
    mission: { bg: '#162945', ring: '#7ec8ff', coat: '#2f5d96', hair: '#3b2d29', label: 'Cmdr. Vance · Mission Control' },
    harbor: { bg: '#1f3640', ring: '#e6b86e', coat: '#2b5266', hair: '#6b5344', label: 'Captain Thunder · Commodore' },
    tech: { bg: '#152e36', ring: '#6ef0d8', coat: '#2b6166', hair: '#2c2638', label: 'Foxy Circuit · Tape-Reel Tech' },
    sports: { bg: '#1c332b', ring: '#ffd36b', coat: '#31634a', hair: '#4a3328', label: 'Coach Ray · Booth Caller' },
    cowboys: { bg: '#172845', ring: '#a8c8f5', coat: '#27477a', hair: '#5c4230', label: 'DJ Smooth T · Radio King' },
    country: { bg: '#3a1e30', ring: '#f5b878', coat: '#9c436b', hair: '#e8c77b', label: 'Jolene · Stage Radio' },
    crew: { bg: '#1d3447', ring: '#ffe082', coat: '#38637a', hair: '#453129', label: 'Lady Starlight · Chief Navigator' },
  };
  const p = presets[role] ?? presets.host;
  const slot = ROLE_PORTRAIT_SLOT[role] ?? 'portrait.tourist';
  const stagedSrc = customSrc ?? artwork?.[slot]?.src;
  if (stagedSrc && stagedSrc.startsWith('/assets/')) {
    return {
      label: p.label,
      html: `<img class="char-portrait-img" src="${stagedSrc}" alt="${p.label}">`,
    };
  }
  return {
    label: p.label,
    html: `<svg class="char-portrait-svg" viewBox="0 0 80 80" aria-hidden="true">
      <defs><radialGradient id="cg-${role}" cx="50%" cy="35%" r="65%"><stop offset="0%" stop-color="${p.ring}" stop-opacity="0.3"/><stop offset="100%" stop-color="${p.bg}"/></radialGradient></defs>
      <circle cx="40" cy="40" r="37" fill="url(#cg-${role})" stroke="${p.ring}" stroke-width="2.5"/>
      <path d="M18 72c3-16 12-22 22-22s19 6 22 22z" fill="${p.coat}"/>
      <path d="M33 50l7 8 7-8" fill="none" stroke="${p.ring}" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="40" cy="31" r="13" fill="#f0cfa8"/>
      <path d="M27 29c0-10 6-16 13-16s13 6 13 16c-3-5-8-7-13-7s-10 2-13 7z" fill="${p.hair}"/>
      <circle cx="35.5" cy="31.5" r="1.6" fill="#231c18"/>
      <circle cx="44.5" cy="31.5" r="1.6" fill="#231c18"/>
      <path d="M36 37.5c2.2 2 5.8 2 8 0" fill="none" stroke="#8f5343" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
  };
}
