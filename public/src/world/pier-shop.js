// Extensive virtual-credit Pier Shopping District catalog for Boardwalk Bets (Phase 2).
// Uses existing save.credits ONLY — no extra currency, no RPG stats or equipment.
// Optional side activity: never gates slots, story completion, or zero-credit recovery.

export const SHOP_CATEGORIES = Object.freeze([
  { id: 'cosmetics', label: 'Boardwalk Boutique · Cosmetics', store: 'boutique' },
  { id: 'decorations', label: 'Cabin & Speakeasy Decor', store: 'emporium' },
  { id: 'collectibles', label: 'Souvenir & Curio Emporium', store: 'emporium' },
  { id: 'keepsakes', label: 'Showtime & Arcade Keepsakes', store: 'boutique' },
]);

export const SHOP_ITEMS = Object.freeze([
  // Cosmetics (Boardwalk Boutique)
  { id: 'cosmetic-gold-shades', category: 'cosmetics', name: 'Sunset Gold Shades', price: 120, icon: '/assets/world/shop-items/sunglasses-sunset-gold.png', desc: 'Retro boardwalk sunglasses flair for your cabin card.' },
  { id: 'cosmetic-sailor-scarf', category: 'cosmetics', name: 'Harbor Silk Scarf', price: 150, icon: '/assets/world/shop-items/scarf-nautical-silk.png', desc: 'Classic nautical silk scarf accent for promenade strolls.' },
  { id: 'cosmetic-disco-pin', category: 'cosmetics', name: 'Starlight Lapel Pin', price: 180, icon: '/assets/world/shop-items/pin-chrome-star.png', desc: 'Sparkling chrome pin celebrating the main stage.' },
  { id: 'cosmetic-velvet-fedora', category: 'cosmetics', name: 'Velvet Speakeasy Fedora', price: 260, icon: '/assets/world/shop-items/fedora-velvet-speakeasy.png', desc: 'Gold-banded velvet hat styled for the Velvet Vault.' },
  // Cabin & Speakeasy Decor (Souvenir Emporium)
  { id: 'decor-neon-anchor', category: 'decorations', name: 'Neon Anchor Lamp', price: 200, icon: '/assets/world/shop-items/lamp-anchor-neon.png', desc: 'Warm amber anchor lamp for your ship cabin.' },
  { id: 'decor-vinyl-clock', category: 'decorations', name: 'Soul Vinyl Wall Clock', price: 240, icon: '/assets/world/shop-items/clock-vinyl-45.png', desc: '45-RPM record wall clock tuned to boardwalk time.' },
  { id: 'decor-porthole-planter', category: 'decorations', name: 'Seaside Garden Planter', price: 160, icon: '/assets/world/shop-items/planter-coastal-flowers.png', desc: 'Sunny coastal blooms for your cabin sill.' },
  { id: 'decor-brass-lamp', category: 'decorations', name: 'Art-Deco Speakeasy Lamp', price: 280, icon: '/assets/world/shop-items/lamp-brass-art-deco.png', desc: 'Brushed brass table lamp straight from the Velvet Vault.' },
  // Collectible Souvenirs (Souvenir Emporium)
  { id: 'collect-brass-compass', category: 'collectibles', name: 'Captain’s Brass Compass', price: 250, icon: '/assets/world/shop-items/compass-maritime-brass.png', desc: 'Engraved keepsake from the Observation Deck.' },
  { id: 'collect-pier-snowglobe', category: 'collectibles', name: 'Boardwalk Pier Snowglobe', price: 220, icon: '/assets/world/shop-items/snowglobe-lighthouse.png', desc: 'Miniature lighthouse pier under swirling gold flakes.' },
  { id: 'collect-ship-bottle', category: 'collectibles', name: 'Cruise Ship in a Bottle', price: 290, icon: '/assets/world/shop-items/ship-in-bottle.png', desc: 'Handcrafted miniature of the Boardwalk Dynamite.' },
  { id: 'collect-vip-token', category: 'collectibles', name: 'Boardwalk Brass Token', price: 300, icon: '/assets/world/shop-items/token-boardwalk-brass.png', desc: 'Numbered brass token celebrating your voyage.' },
  // Showtime & Arcade Keepsakes (Boardwalk Boutique)
  { id: 'keep-disco-mic', category: 'keepsakes', name: 'Golden Disco Mic Trophy', price: 320, icon: '/assets/world/shop-items/trophy-disco-microphone.png', desc: 'Gleaming trophy from the Starlight Stage.' },
  { id: 'keep-velvet-pass', category: 'keepsakes', name: 'VIP Velvet-Rope Pass', price: 350, icon: '/assets/world/shop-items/pass-vip-velvet-rope.png', desc: 'Commemorative backstage velvet pass for high rollers.' },
  { id: 'keep-captains-patch', category: 'keepsakes', name: 'Captain’s Wheel Patch', price: 190, icon: '/assets/world/shop-items/patch-captains-wheel.png', desc: 'Embroidered gold-thread crest for true mariners.' },
  { id: 'keep-mini-jukebox', category: 'keepsakes', name: 'Mini Jukebox Music Box', price: 380, icon: '/assets/world/shop-items/jukebox-mini-music-box.png', desc: 'Glowing tabletop jukebox playing boardwalk classics.' },
]);

export function purchaseShopItem(save, itemId) {
  const item = SHOP_ITEMS.find(entry => entry.id === itemId);
  if (!item) return { ok: false, reason: 'Item not found.' };
  const owned = save.inventory?.owned ?? [];
  const awardKey = `shop-purchase-${item.id}`;
  if (owned.includes(item.id) || save.settledAwards?.includes(awardKey)) {
    return { ok: false, reason: 'You already own this keepsake.' };
  }
  if ((save.credits ?? 0) < item.price) {
    return { ok: false, reason: `Need ${item.price} Bread (you have ${save.credits ?? 0}).` };
  }
  const next = structuredClone(save);
  next.credits -= item.price;
  next.inventory ??= { owned: [] };
  next.inventory.owned = [...owned, item.id];
  next.settledAwards ??= [];
  next.settledAwards.push(awardKey);
  return { ok: true, item, nextSave: next };
}
