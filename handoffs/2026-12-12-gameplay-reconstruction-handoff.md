# Boardwalk Bets Gameplay Reconstruction Handoff — 2026-12-12

- **Branch:** `feat/gameplay-reconstruction` (branched from `codex/gameplay-recovery` at `60f5aca`, which is preserved untouched as the historical baseline)
- **Authoritative Plan:** `docs/MASTER_PLAN.md`
- **Truth Audit:** `handoffs/2026-12-12-gameplay-recovery-truth.md`

## 1. Architectural Decisions Made
1. **Modular ES-Module Architecture (No Build Step Required):** Kept native ES modules with zero external runtime dependencies so offline service-worker caching (`public/sw.js`, `boardwalk-bets-shell-v10`) remains deterministic and fast on modest tablets, while separating concerns cleanly into:
   - `public/src/audio.js` — Web Audio synthesizer with mute, continuous volume (`0..1`), and 15 distinct cues.
   - `public/src/symbols.js` — High-contrast vector SVG symbol tokens and character portraits, leaving dynamic UI/highlights out of artwork.
   - `public/src/bonus-ui.js` — Dedicated `bonus_overlay` controller implementing 9 distinct interactive mechanics (`portholes`, `wheel`, `drop_side`, `pattern_select`, `wild_place`, `route_choice`, `restore_lights`, `pattern_vs_wild`, `vault_cascade`).
   - `public/src/cabinet-ui.js` — Explicit round phase machine (`idle` → `committing` → `spinning` → `stopping` → `evaluating` → `cascading` → `celebrating` / `feature-pending` / `feature-playing`), real animated reel strips, staggered stops, anticipation, reduced-motion sequential reveal, SVG win-pattern tracing, floating delta feedback, and full paytable modal.
   - `public/src/world-campaign.js` — In-world story props/NPCs per chapter, visible world changes (sweeping beacon beam, celebration starlight, playable 3-band Transmitter Recovery console, Promenade Radio Console contact selection), and 3 playable non-slot activities (`Boardwalk Words`, `Lucky Letter Wheel`, `Cargo Shuffle`).
2. **Non-Destructive Cabinet Exit:** Leaving a cabinet settles any committed base spin, but **preserves** any earned `pendingPrize` so players can return later to play it.
3. **Mode-Accurate UI:** `getModeLabel(settings)` dynamically reflects `FREE PLAY · EASY WIN`, `FREE PLAY · SUPER BONUS`, `FREE PLAY · CASINO REAL FEEL`, `EASY WIN`, `SUPER BONUS`, or `CASINO REAL FEEL`. Free Play hides the irrelevant `BET` control and displays a `NO RISK · FREE PLAY` badge.

## 2. Verification Summary
- `npm.cmd run check`: **PASS** (all 11 JS/SW modules).
- `npm.cmd run simulate`: **PASS** (20 cabinets × 3 grids, 30 interactive bonus tiers across 9 mechanics, Super Spin variants, stretched wilds, cascades, lit rows, zero-credit active/passive story paths, `v1`→`v2` save migration, export/import, and cross-tab concurrency guard).
- **Live Browser Verification (`http://127.0.0.1:4173/`):**
  - Verified 0 console/page errors and 0 failed network requests.
  - Verified intermediate spin phases (`spinning` → `stopping` with `stoppedCols` incrementing `0 → 1 → 2 → 3`) on Mission Control.
  - Verified `3×3 Classic`, `3×5 Tower`, and `5×5 Grand` grid switching with `#spin` above the fold at `1280×800` and `390×844`.
  - Verified non-destructive exit (`Play Later` → `Back to floor` → re-enter → complete `Power the Console` 3-switch bonus).
  - Verified Harbor Lights `Light the Pier` portholes, `Chosen Symbol` Super Spin picker, Settings (`Casino Real Feel`, Volume, Reduce Motion), and `Boardwalk Words` (`SHIP` → +1 Spin Ticket).
  - Fixed mobile `390px` topbar overflow, `Journal & Travel ↗` wrapping, and Settings volume-row wrapping in `public/styles.css`.

## 3. Continuation Instructions (Remaining External / Hardware Phases)
1. **Production Art:** Stage remaining toppers/backgrounds/symbols via `node tools/asset-pipeline.mjs stage <slot-id> <path>` and bump `CACHE` in `public/sw.js`.
2. **Private Hosting:** Deploy `public/` behind private Cloudflare Access when authorized by the owner.
3. **Android Tablet Packaging:** Package and validate on the physical 2020-era Android tablet with ADB, signed APK/updates, and save migration testing.
