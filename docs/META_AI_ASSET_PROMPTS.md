# Boardwalk Bets — AI Artwork Generation Packet (Gemini AI & Meta AI)

**Updated:** 2026-12-23 | **Purpose:** Prioritized, copy-ready prompts for the artwork that will materially elevate Boardwalk Bets — split by whether **Gemini AI** or **Meta AI** produces the cleanest result for each asset.

**Rules:**
- Do **not** copy Street Fighter or third-party casino logos/screenshots.
- Do **not** bake dynamic UI numbers, prices, buttons, or live text into generated images.
- **No new art needed for Kung Fu Carl:** Carl stays stationed by the Velvet Vault door and reuses his existing walk sheet, portrait, and brawl cutout.

---

## Asset Status & Tool Routing Summary

| Asset | Recommended Tool | Priority | Status |
| --- | --- | --- | --- |
| Existing 16 cast portraits, walk sheets & brawl cutouts (incl. Carl) | *Reused* | — | **In repo** |
| Existing Atlantic Boardwalk pier with 8 striped-awning stalls | *Reused* | — | **In repo** |
| **1. Regal Speakeasy Slot Cabinet Frame** | **Gemini AI** | **P1 (Highest)** | Awaiting generation |
| **2. Professional Roulette Wheel (Top-Down)** | **Gemini AI** | **P1 (Highest)** | Awaiting generation |
| **3. Roulette Felt Table Backdrops (Emerald + Velvet Speakeasy)** | **Gemini AI** | **P1 (Highest)** | Awaiting generation |
| **4. Velvet Vault Speakeasy Room Backdrop** | **Meta AI** | **P1 (High)** | Awaiting generation |
| **5. Pier Shop Interiors (Boutique + Souvenir Emporium)** | **Meta AI** | **P2 (High)** | Awaiting generation |
| **6. Extensive Pier Shop Item Icons (4×4 Grid / 16 Items)** | **Gemini AI** | **P2 (Medium)** | Awaiting generation |
| **7. Arcade Fight-Result Stage Backdrop** | **Meta AI** | **P2 (Medium)** | Awaiting generation |
| **8. Cabinet Power-On Light Beam Overlay** | **Gemini AI** | **P3 (Polish)** | Awaiting generation |

---

## Part 1 — Best for **Gemini AI** (Symmetry, UI Precision, Clean Icon Grids)

### 1. Regal Speakeasy Slot Cabinet Frame (Velvet Vault)
- **Intended use:** World cabinet skin & full-screen cabinet surround for slot machines placed behind the Velvet Vault secret door.
- **Dimensions / Aspect:** `1024 × 1024` (1:1) for world cabinet / `1280 × 800` (16:10) for full-screen surround
- **Background:** Transparent PNG (or solid pure `#FFFFFF` for easy cutout)
- **Suggested filename:** `public/assets/cabinets/cabinet-speakeasy-frame.png`
- **Cleanup:** Cut out inner reel window to transparent so live reels render cleanly inside.
- **Copy-ready Gemini AI prompt:**
  > Ornate vintage 1920s-meets-1970s luxury speakeasy slot machine cabinet frame, front view, perfectly symmetrical, polished dark mahogany wood, deep burgundy tufted velvet side panels, brushed antique brass and art-deco gold filigree trim, warm glowing amber glass marquee bulbs at the top, clean empty dark rectangular center screen window, painterly 2D casino game illustration with crisp dark ink outlines, isolated on a plain solid white background, no symbols inside the screen, no text, no numbers, no watermark.

### 2. Professional Casino Roulette Wheel (Top-Down)
- **Intended use:** Large centerpiece spinning wheel for the upgraded Roulette / Lucky Wheel UI (both Seafarer/Promenade and Velvet Vault).
- **Dimensions / Aspect:** `1024 × 1024` (1:1)
- **Background:** Transparent PNG (or solid `#FFFFFF` for circular cutout)
- **Suggested filename:** `public/assets/world/roulette-wheel-pro.png`
- **Cleanup:** Circular alpha mask around outer mahogany rim so CSS rotation spins smoothly on center axis.
- **Copy-ready Gemini AI prompt:**
  > High-detail top-down orthographic view of a luxury European casino roulette wheel, perfectly centered circular symmetry, rich polished mahogany wood outer bowl, gleaming brushed brass turret and cross-spokes in the center, crisp alternating crimson red, jet black, and emerald green numbered pocket ring, subtle metallic specular highlights, realistic upscale 2D casino game UI artwork, isolated on pure solid white background, no floating text, no hand, no watermark.

### 3. Roulette Felt Table Surfaces (2 Variants: Emerald Casino & Velvet Speakeasy)
- **Intended use:** Background surface beneath the live interactive Roulette betting grid and chip tray.
- **Dimensions / Aspect:** `1280 × 720` (16:9)
- **Background:** Opaque JPG
- **Suggested filenames:**
  - `public/assets/world/roulette-felt-emerald.jpg` (Seafarer & Promenade)
  - `public/assets/world/roulette-felt-speakeasy.jpg` (Velvet Vault)
- **Copy-ready Gemini AI prompt (Speakeasy Velvet variant — swap "deep burgundy velvet" for "rich emerald green baize felt" for standard casinos):**
  > Top-down flat-lay casino table surface texture in deep burgundy velvet felt framed by a warm dark mahogany wood rail with inlaid brushed gold art-deco corner pinstripes, subtle soft overhead table spotlight vignette, ultra-clean uncluttered center area designed to sit behind live UI betting squares, upscale speakeasy casino aesthetic, no text, no numbers, no chips, no cards, no watermark.

### 4. Extensive Pier Shop Item Icons (16-Item `4 × 4` Pack)
- **Intended use:** Crisp item cards for the expanded Pier Shopping District (Boutique Cosmetics, Cabin & Speakeasy Decor, Collectible Souvenirs, Showtime Keepsakes).
- **Dimensions / Aspect:** `1536 × 1536` (1:1, `4 × 4` grid — slice into `384 × 384` icons)
- **Background:** Solid pure white `#FFFFFF` (for clean icon slicing)
- **Suggested filenames:** `public/assets/world/shop-items/<item-id>.png`
- **Copy-ready Gemini AI prompt:**
  > Clean stylized 2D game inventory icon sheet arranged in a neat, evenly spaced 4x4 grid on a pure solid white background: Row 1 (Cosmetics): retro sunset gold sunglasses, striped nautical silk scarf, sparkling chrome star lapel pin, velvet speakeasy fedora with gold band; Row 2 (Cabin & Speakeasy Decor): warm neon amber anchor lamp, vintage 45-RPM vinyl wall clock, sunny coastal flower planter, brass art-deco speakeasy table lamp; Row 3 (Souvenirs): engraved brass maritime compass, boardwalk lighthouse snowglobe, miniature wooden cruise ship in a bottle, vintage Atlantic boardwalk brass token; Row 4 (Showtime Keepsakes): golden disco microphone trophy, velvet VIP velvet-rope pass, embroidered captain's wheel patch, glowing mini jukebox music box. Consistent warm cel-shaded 2D game illustration style with crisp dark brown ink outlines, generous white padding around every icon, no text, no prices, no borders, no watermark.

---

## Part 2 — Best for **Meta AI** (Wide Atmospheric Rooms & Backdrops)

### 5. Velvet Vault — Regal Speakeasy Room Backdrop
- **Intended use:** Upgraded `vip` room backdrop behind the secret door, with spacious alcoves for regal slot machines and the center Velvet Roulette table.
- **Dimensions / Aspect:** `1280 × 854` (3:2 matching the `18 × 12` tile world maps)
- **Background:** Opaque JPG
- **Suggested filename:** `public/assets/world/world-velvet-vault-speakeasy.jpg`
- **Cleanup:** Keep east doorway (`x ≈ 16.5, y ≈ 5.8`), center table zone (`x ≈ 9, y ≈ 5.9`), and north/west machine alcoves clear for live sprites.
- **Copy-ready Meta AI prompt:**
  > Top-down angled 2D adventure game room interior of an exclusive hidden 1920s-meets-1970s cruise-ship speakeasy lounge called the Velvet Vault, rich patterned burgundy and gold carpet, dark mahogany wall paneling with glowing art-deco brass sconces, velvet curtains framing cozy wall alcoves along the top and left walls for slot machines, an open doorway on the far right wall, warm golden chandelier light over the center floor, painterly cozy 2D pixel-inspired illustration style matching a colorful classic casino adventure game, no characters, no slot machines drawn in, no text, no UI, no watermark.

### 6. Pier Shop Interiors (2 Enterable Stalls: Boutique & Souvenir Emporium)
- **Intended use:** Enterable interior rooms when players step into the striped-awning pier shops on the Atlantic Boardwalk.
- **Dimensions / Aspect:** `1280 × 854` (3:2 matching world maps)
- **Background:** Opaque JPG
- **Suggested filenames:**
  - `public/assets/world/world-pier-emporium.jpg` (Souvenirs & Cabin Decor)
  - `public/assets/world/world-pier-boutique.jpg` (Cosmetics & Showtime Keepsakes)
- **Copy-ready Meta AI prompt (Souvenir Emporium):**
  > Top-down angled 2D game room interior of a cozy sunlit boardwalk souvenir and curio emporium on a seaside pier, warm honey-wood plank floors, glass display cases and wall shelves stocked with miniature ships, snowglobes, brass compasses, vinyl records, and nautical lamps, sunlit coastal windows showing turquoise sea outside, inviting wooden sales counter near the top center, wide open center floor for character walking, warm painterly 2D game background style matching a sunny boardwalk casino adventure, no characters, no price tags, no text, no UI, no watermark.

### 7. Arcade Fight-Result Stage Backdrop
- **Intended use:** Dramatic background behind the Funk Brawls KO / TIME UP victory pose and results ledger.
- **Dimensions / Aspect:** `1280 × 720` (16:9)
- **Background:** Opaque JPG
- **Suggested filename:** `public/assets/world/brawl-results-bg.jpg`
- **Copy-ready Meta AI prompt:**
  > Dramatic retro 1970s funk boardwalk arcade victory backdrop, warm golden sunburst rays radiating from center over deep navy and burgundy velvet stage curtains, subtle floating gold confetti sparkles and warm stage spotlights, completely original composition with a darker uncluttered middle zone for readable UI overlays, no characters, no text, no logos, no watermark.

---

## Optional Polish (P3 — Gemini AI)

### 8. Cabinet Power-On Light Beam Overlay
- **Intended use:** Optional additive glow during the 1.2s slot entry cutscene.
- **Dimensions / Aspect:** `1280 × 800` (16:10)
- **Background:** Pure black `#000000` (blended via CSS `mix-blend-mode: screen`)
- **Suggested filename:** `public/assets/story/cabinet-power-beam.png`
- **Copy-ready Gemini AI prompt:**
  > Vertical warm golden and amber arcade cabinet power-on light flare rising from the bottom center, soft volumetric glow with delicate golden dust sparkles, clean minimalist light effect on pure solid black background, no machine, no text, no logos.

---

## Part 3 — Round 2 Currency HUD & Ornamentation Prompts (Meta AI)

> **Audit note:** Gemini Batch 17 already delivered high-res `256×256` transparent icons for `ui-bread-coin.png`, `ui-ticket.png`, and `ui-story-star.png`, which are now live in the top Currency HUD. Keep them as-is unless you want an alternate Meta AI cohesive set below. **Bread and Credits are the exact same single balance (`save.credits`)** — do not create separate conflicting currencies.

### 9. Bread Currency Icon (Alternate / Upgrade)
- **Intended use:** Top Currency HUD & Cabinet balance icon representing virtual Bread (Credits)
- **Dimensions / Aspect:** `256 × 256` (1:1) | **Background:** Transparent PNG (or solid white)
- **Suggested filename:** `public/assets/story/ui-bread-coin.png`
- **Copy-ready Meta AI prompt:**
  > Crisp 2.5D jeweled gold casino coin icon with a subtle embossed boardwalk sun-and-wave emblem in the center, warm brass rim highlights, clean thick dark brown ink outline, centered with generous padding on pure solid white background, no text, no dollar sign, no numbers, no watermark.

### 10. Credit / Spin Stake Indicator Badge
- **Intended use:** Optional graphic emblem beside `SPIN · 9/15/25 CREDITS` and stake bar
- **Dimensions / Aspect:** `256 × 256` (1:1) | **Background:** Transparent PNG (or solid white)
- **Suggested filename:** `public/assets/story/ui-credit-chip.png`
- **Copy-ready Meta AI prompt:**
  > Upscale retro 1970s boardwalk casino chip icon in deep navy and brushed gold with ivory edge stripes, warm painterly 2.5D sheen and crisp ink outline, isolated on pure solid white background, no numbers, no text, no watermark.

### 11. Spin Ticket Icon (Alternate / Upgrade)
- **Intended use:** Top Currency HUD & Super Spin button icon
- **Dimensions / Aspect:** `256 × 256` (1:1) | **Background:** Transparent PNG (or solid white)
- **Suggested filename:** `public/assets/story/ui-ticket.png`
- **Copy-ready Meta AI prompt:**
  > Ornate gilded vintage carnival-and-cruise admission ticket icon in warm gold and crimson with scalloped stub edges and a small embossed star in the center, 2.5D jeweled game UI style with crisp dark outline, isolated on pure solid white background, no text, no numbers, no watermark.

### 12. Story Progress Compass-Star Icon (Alternate / Upgrade)
- **Intended use:** Top Currency HUD & Chapter progress indicator
- **Dimensions / Aspect:** `256 × 256` (1:1) | **Background:** Transparent PNG (or solid white)
- **Suggested filename:** `public/assets/story/ui-story-star.png`
- **Copy-ready Meta AI prompt:**
  > Glowing golden nautical compass rose star icon inlaid with warm turquoise enamel accents, 2.5D jeweled game UI badge style with clean dark outline, isolated on pure solid white background, no text, no watermark.

### 13. Coordinated HUD Ornamentation Bar
- **Intended use:** Optional decorative brass/art-deco corner trim for the top Currency HUD pill
- **Dimensions / Aspect:** `1024 × 128` (8:1) | **Background:** Transparent PNG (or pure black for screen blend)
- **Suggested filename:** `public/assets/story/hud-trim-artdeco.png`
- **Copy-ready Meta AI prompt:**
  > Sleek horizontal vintage art-deco brushed gold and warm brass filigree border frame with subtle corner flourishes, symmetrical and minimal with an empty transparent center band for live UI text, upscale 1970s cruise-ship casino aesthetic, isolated on pure black background, no text, no logos.
