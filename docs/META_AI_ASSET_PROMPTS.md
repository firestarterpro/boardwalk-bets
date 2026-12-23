# Boardwalk Bets — Meta AI Artwork Generation Packet

**Created:** 2026-12-23 | **Purpose:** Copy-ready prompts for missing or high-impact original artwork.  
**Rule:** Do **not** copy Street Fighter characters, logos, screenshots, or copyrighted IP. Do **not** bake dynamic UI text, buttons, prices, or numbers into generated images.

---

## Asset Status Summary

| Category | Status | Notes |
| --- | --- | --- |
| Existing 16 hero/NPC portraits & brawl cutouts | **Reused** | `public/assets/characters/{portraits,brawl}/` |
| Existing 21 cabinet faces & 11 theme folders | **Reused** | `public/assets/cabinets/`, `public/assets/themes/` |
| Existing 6 ship/world backgrounds | **Reused** | `public/assets/world/` |
| Kung Fu Carl portrait & brawl cutout | **Awaiting Meta AI** | Currently falls back to `captain-thunder` art |
| Pier exterior & Prize Shop interior | **Awaiting Meta AI** | Highest visible Phase 2 upgrade |
| Shop signs & souvenir icons | **Awaiting Meta AI** | Uses clean text/emoji cards until generated |
| Fight-result & KO background | **Awaiting Meta AI** | Uses styled CSS backdrop until generated |
| Cabinet power-on glow overlay | **Awaiting Meta AI** | Uses CSS beam animation until generated |

---

## Priority 1 — High-Impact Missing Art

### 1. Kung Fu Carl — Fighter Cutout
- **Intended use:** Funk Brawls opponent & Velvet Vault guard
- **Dimensions / Aspect:** `512 × 512` (1:1)
- **Background:** Transparent PNG (or solid pure `#FFFFFF` for easy cutout)
- **Suggested filename:** `public/assets/characters/brawl/brawl-kung-fu-carl.png`
- **Cleanup:** Remove solid background if generated opaque; trim to character bounds, bottom-center anchor.
- **Copy-ready Meta AI prompt:**
  > Stylized 1970s retro boardwalk cartoon illustration of a charismatic dojo bouncer named Kung Fu Carl, confident playful martial arts stance, mustard-gold and burgundy vintage tracksuit with white stripes, headband, expressive grin, clean thick dark brown ink outlines, warm cel-shaded coloring matching classic Saturday morning soul-funk animation, full upper-to-lower body isolated on a plain solid white background, no text, no logos, no watermark.

### 2. Exterior Boardwalk Pier Background
- **Intended use:** Walkable Phase 2 exterior `pier` scene backdrop
- **Dimensions / Aspect:** `1280 × 720` (16:9)
- **Background:** Opaque PNG/JPG
- **Suggested filename:** `public/assets/world/world-pier-exterior.jpg`
- **Cleanup:** Resize/compress to ~250–400 KB JPG.
- **Copy-ready Meta AI prompt:**
  > Wide top-down slightly angled cozy coastal boardwalk pier at golden hour sunset, warm wooden planks stretching beside sparkling turquoise ocean water, colorful vintage striped awnings, string lights glowing amber, a charming retro prize shop storefront on the right with open doorway, cheerful nautical railings and potted palms, painterly 2D game background art style matching a warm sunny cruise-ship casino adventure, clear open walking path across the center, no characters, no UI, no readable text, no watermark.

### 3. Prize Shop Interior Background
- **Intended use:** Enterable Phase 2 `shop` interior backdrop
- **Dimensions / Aspect:** `1280 × 720` (16:9)
- **Background:** Opaque PNG/JPG
- **Suggested filename:** `public/assets/world/world-prize-shop.jpg`
- **Cleanup:** Resize/compress to ~250–400 KB JPG.
- **Copy-ready Meta AI prompt:**
  > Cozy bright interior of a vintage seaside boardwalk prize and souvenir shop, polished warm wood floors, display shelves holding colorful snowglobes, brass compasses, sunglasses, vinyl record clocks, and nautical scarves, warm amber pendant lamps and sunlit porthole windows showing ocean blue, inviting counter at the top center, clean 2D painted game background style with open center floor for player movement, no characters, no price tags, no readable text, no watermark.

### 4. Arcade Fight-Result Background
- **Intended use:** Backdrop behind KO / TIME UP victory pose & results ledger
- **Dimensions / Aspect:** `1280 × 720` (16:9)
- **Background:** Opaque JPG
- **Suggested filename:** `public/assets/world/brawl-results-bg.jpg`
- **Cleanup:** Keep center area slightly darker/low-contrast for readable live UI text.
- **Copy-ready Meta AI prompt:**
  > Dramatic retro 1970s funk boardwalk arcade victory backdrop, warm golden sunburst rays radiating from center over deep navy and burgundy velvet curtain edges, floating subtle confetti sparkles and vintage stage spotlights, high-energy classic arcade feel, completely original composition with an uncluttered dark-tinted center band for UI overlays, no characters, no text, no logos, no watermark.

---

## Priority 2 — Polish & Collectibles

### 5. Cabinet Power-On Beam Overlay
- **Intended use:** Optional additive overlay during 1.2s slot entry cutscene
- **Dimensions / Aspect:** `1280 × 800` (16:10)
- **Background:** Transparent PNG (or pure black `#000000` for screen blend)
- **Suggested filename:** `public/assets/story/cabinet-power-beam.png`
- **Copy-ready Meta AI prompt:**
  > Vertical golden and warm amber retro arcade cabinet power-on light flare, soft volumetric glow rising from the bottom center with delicate dust motes and subtle lens sparkle, clean minimalist light effect on pure black background, no machine text, no symbols, no logos.

### 6. Souvenir Icon Sheet — Starter 9 Items
- **Intended use:** Prize Shop item preview icons (`cosmetic-*`, `decor-*`, `collect-*`)
- **Dimensions / Aspect:** `512 × 512` each (1:1), or `3 × 3` grid at `1536 × 1536`
- **Background:** Solid pure white or transparent PNG
- **Suggested filenames:** `public/assets/world/shop-items/<item-id>.png`
- **Copy-ready Meta AI prompt:**
  > Clean stylized 2D game item icon pack in a crisp 3x3 grid on pure white background: (1) retro sunset gold sunglasses, (2) striped nautical silk scarf, (3) sparkling chrome star lapel pin, (4) warm neon amber anchor lamp, (5) vintage 45-RPM vinyl record wall clock, (6) sunny coastal flower planter, (7) engraved brass maritime compass, (8) miniature boardwalk lighthouse snowglobe, (9) commemorative gold cruise-ship coin token. Thick clean ink outlines, warm cel-shaded colors, generous padding between icons, no text, no labels, no watermark.
