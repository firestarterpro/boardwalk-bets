// Bounded virtual-credit Prize Shop catalog for Boardwalk Bets (Phase 2).
// Uses existing save.credits ONLY — no extra currency, no RPG stats or equipment.
// Optional side activity: never gates slots, story completion, or zero-credit recovery.

export const SHOP_CATEGORIES = Object.freeze([
  { id: 'cosmetics', label: 'Character Cosmetics' },
  { id: 'decorations', label: 'Cabin Decorations' },
  { id: 'collectibles', label: 'Collectible Souvenirs' },
]);

export const SHOP_ITEMS = Object.freeze([
  { id: 'cosmetic-gold-shades', category: 'cosmetics', name: 'Sunset Gold Shades', price: 120, desc: 'Retro boardwalk sunglasses flair for your cabin card.' },
  { id: 'cosmetic-sailor-scarf', category: 'cosmetics', name: 'Harbor Silk Scarf', price: 150, desc: 'Classic nautical scarf accent for promenade strolls.' },
  { id: 'cosmetic-disco-pin', category: 'cosmetics', name: 'Starlight Lapel Pin', price: 180, desc: 'Sparkling chrome pin celebrating the main stage.' },
  { id: 'decor-neon-anchor', category: 'decorations', name: 'Neon Anchor Lamp', price: 200, desc: 'Warm amber anchor lamp for your ship cabin.' },
  { id: 'decor-vinyl-clock', category: 'decorations', name: 'Soul Vinyl Wall Clock', price: 240, desc: '45-RPM record wall clock tuned to boardwalk time.' },
  { id: 'decor-porthole-planter', category: 'decorations', name: 'Seaside Garden Planter', price: 160, desc: 'Sunny coastal blooms for your cabin sill.' },
  { id: 'collect-brass-compass', category: 'collectibles', name: 'Captain’s Brass Compass', price: 250, desc: 'Engraved keepsake from the Observation Deck.' },
  { id: 'collect-pier-snowglobe', category: 'collectibles', name: 'Boardwalk Pier Snowglobe', price: 220, desc: 'Miniature lighthouse pier under swirling gold flakes.' },
  { id: 'collect-vip-token', category: 'collectibles', name: 'Commemorative Ship Token', price: 300, desc: 'Numbered brass token celebrating your voyage.' },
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
