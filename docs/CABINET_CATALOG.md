# Boardwalk Bets Cabinet Catalog & Production Records

> **Authoritative Reference:** `docs/MASTER_PLAN.md`  
> **Branch:** `feat/gameplay-reconstruction`  
> **Note:** Production artwork is currently represented by cohesive SVG/canvas/CSS placeholders and two staged 1024×192 toppers (`theme.space.topper`, `theme.americana.topper`) via `public/assets/slots.json`.

## 1. Shared Engine & Presentation Contract

- **Grids Supported (all 22 cabinets):** `3×3 Classic` (3 horizontal slots), `3×5 Tower` (5 horizontal slots), `5×5 Grand Tower` (15 horizontal slots).
- **Round Phases:** `idle` → `committing` → `spinning` (visible reel strip scroll) → `stopping` (staggered reel-by-reel stops with early-match anticipation) → `evaluating` (SVG pattern tracing + per-pattern breakdown) → `cascading` (clear, drop, refill, 2× re-eval) → `celebrating` / `feature-pending` / `feature-playing` → `idle`.
- **Award Precedence:**
  1. Ordinary line triples (horizontal, diagonal, vertical, V-wave)
  2. Lit-Row +50% boost (where applicable)
  3. Scatter awards (3+ scatter symbols anywhere)
  4. Full-Line bonuses (full matching row or column)
  5. Cascade refills (2× cascade multiplier on refill wins)
- **Overlap & Wilds:** Each distinct winning line pays once; a cell may contribute to multiple overlapping lines. Wild Beacons (`✦`) substitute for any ordinary symbol in line matches (never Scatters).
- **Required Anchors:** `topper_center`, `reel_window`, `character_anchor`, `bonus_overlay`, `primary_control`, `story_panel`.
- **Non-Destructive Exit:** Leaving a cabinet settles any committed base spin, but **preserves** any earned `pendingPrize` so the player can return later to play it.

---

## 2. Core Campaign Cabinets (6 Owner-Locked Families · 30 Interactive Bonus Tiers)

| ID | Cabinet | Owner-Locked Family | Distinct Gameplay Promise | Super Spin Mode | 5-Tier Interactive Bonus Ladder |
|---|---|---|---|---|---|
| `harbor` | **Harbor Lights** | America, Service, & Americana | Horizontal triples + Lit Center Row (+50%) + Roaming Harbor Wilds | `chosen-symbol` (player picks symbol to boost) | 1. Light the Pier (`portholes`) · 2. Harbor Prize Wheel (`wheel`) · 3. Signal Lamp Drop (`drop_side`) · 4. Captain's Chart (`pattern_vs_wild`) · 5. Harbor Grand Vault (`vault_cascade`) |
| `mission` | **Mission Control** | NASA / Space & Astronauts | Horizontal triples + Animated Cascades (2×) + Orbital Relay Scatters (`🛰️`) | `expanded-wild` (full-column wild on reel 2) | 1. Power the Console (`restore_lights`) · 2. Telemetry Band (`pattern_select`) · 3. Antenna Alignment (`wild_place` stretched wild) · 4. Return Signal (`route_choice`) · 5. Mission Reply Vault (`vault_cascade`) |
| `signal` | **Signal & Spark** | AI & Technology | Horizontal + Vertical triples + Full-Line Archive Bonus | `preview-pattern` (activates diagonal + V-wave) | 1. Wake the Archive (`portholes` crates) · 2. Select a Prompt (`wild_place` section) · 3. Restore the Index (`restore_lights`) · 4. Signal Path (`route_choice`) · 5. Transmitter Vault (`vault_cascade`) |
| `starboard` | **Starboard Showdown** | General Sports | Horizontal + Diagonal triples + Full-Line Trophy Bonus | `center-wild` (center wild beacon) | 1. Replay Booth Drop (`drop_side`) · 2. Photo Finish Wheel (`wheel`) · 3. Scoreboard Surge (`restore_lights`) · 4. Timing Wire Wild (`pattern_vs_wild`) · 5. Overtime Trophy Vault (`vault_cascade`) |
| `internet` | **Good News Travels** | Internet & Social Trends | Horizontal + Diagonal + Vertical triples + 5-tier viral bonus ladder | `preview-pattern` (activates diagonal + V-wave) | 1. Viral Feed Cards (`portholes`) · 2. Trending Pattern (`pattern_select`) · 3. Boosted Post Wild (`wild_place`) · 4. Fact-Check Route (`route_choice`) · 5. Viral Gold Vault (`vault_cascade`) |
| `entertainment` | **Marquee Memories** | Movies, Music, TV, & Games | Horizontal + Diagonal triples + Premiere Lit Row + 5-tier marquee ladder | `chosen-symbol` (player picks symbol to boost) | 1. Cinema Reel Pick (`portholes`) · 2. Box Office Wheel (`wheel`) · 3. Marquee Spotlights (`restore_lights`) · 4. Encore or Star Wild (`pattern_vs_wild`) · 5. Premiere Grand Vault (`vault_cascade`) |

---

## 3. Expansion Cabinets (14 Distinct Cabinets Across Approved & Provisional Themes)

| ID | Cabinet | Family / Provenance | Venue | Distinct Gameplay Promise | Super Spin Mode |
|---|---|---|---|---|---|
| `sunday` | **Sunday at Sea** | Dallas Cowboys (`owner-locked-expansion` of Sports) | Seafarer | Horizontal + Diagonal triples + Red-Zone Lit Row + Star Scatters (`⭐`) | `chosen-symbol` |
| `starlight` | **Starlight & Song** | Dolly Parton / Country (`owner-locked-expansion` of Entertainment) | Seafarer | Horizontal + Vertical triples + Encore Cascades (2×) | `preview-pattern` |
| `keepsakes` | **Keepsake Feed** | Internet & Social (`owner-locked`) | Seafarer | Horizontal triples + High-Value Scatters (`💾`, 5-unit) | `chosen-symbol` |
| `arcade` | **High Score Arcade** | Movies/Music/TV/Games (`owner-locked`) | Seafarer | Horizontal + Vertical triples + Arcade Cascades (2×) | `expanded-wild` |
| `garden` | **Seaside Garden** | Seaside Garden (`ai-original-provisional`) | Promenade | Horizontal + Vertical triples + Petal Cascades (2×) | `expanded-wild` |
| `roadtrip` | **Great American Road Trip** | Road Trip (`ai-original-provisional`) | Promenade | All-direction triples + 2× Highway Line Bonus | `center-wild` |
| `tallships` | **Tall Ship Signal** | Americana (`owner-locked`) | Promenade | Horizontal triples + Flag Scatters (`🚩`) + Lit Row | `chosen-symbol` |
| `moon` | **Moon Relay** | NASA & Space (`owner-locked`) | Promenade | Guaranteed Roaming Wild every spin + Vertical & Horizontal | `expanded-wild` |
| `synth` | **Portrait Lab** | AI & Technology (`owner-locked`) | Promenade | All-direction triples + Full-Line Studio Bonus | `preview-pattern` |
| `track` | **Finish Line** | General Sports (`owner-locked`) | Promenade | Horizontal triples + Sprint Cascades (2×) + Lit Row | `center-wild` |
| `rivalry` | **Sunday Rivalry** | Dallas Cowboys (`owner-locked-expansion`) | Promenade | Horizontal + Diagonal triples + Helmet Scatters (`⛑️`) | `chosen-symbol` |
| `radio` | **Country Radio** | Dolly / Country & Older Stars (`owner-locked-expansion`) | Promenade | Horizontal + Vertical triples + Full-Column Encore Bonus | `preview-pattern` |
| `butterfly` | **Butterfly Conservatory** | Seaside Garden (`ai-original-provisional`) | Promenade | Roaming Wild every spin + Diagonals + Butterfly Scatters (`🦋`) | `center-wild` |
| `motel` | **Neon Motor Inn** | Road Trip (`ai-original-provisional`) | Promenade | Roaming Wild every spin + Full-Line Neon Bonus + Lit Row | `expanded-wild` |

---

## 4. Honest Evidence Matrix

| System / Scope | Impl. Inspection | Automated State Test | Math Simulation | Browser Interaction | Visual Verification | Hands-On Play Review | Physical Tablet | Owner Acceptance |
|---|---|---|---|---|---|---|---|---|
| Shared Slot Engine & 6 Anchors | **PASS** | **PASS** | **PASS** | **PASS** (Mission Control & Harbor Lights) | **PASS** (Desktop `1280×800` & Mobile `390×844` screenshots) | Pending | Blocked (no tablet/ADB) | Pending |
| Mission Control (6-anchor, 3 grids, cascades, Tier 1–5) | **PASS** | **PASS** | **PASS** (4k×3 grids) | **PASS** (Spin phases, 3 grids, Paytable, Tier 1 preserve + settle) | **PASS** (Screenshots) | Pending | Blocked | Pending |
| Harbor Lights (Lit row, portholes, wheel, Chosen-Symbol) | **PASS** | **PASS** | **PASS** (4k×3 grids) | **PASS** (Tier 1 portholes, Chosen-Symbol, 390×844 & 1280×800) | **PASS** (Screenshots) | Pending | Blocked | Pending |
| Remaining 18 Cabinets (rules, 30-tier backbone, scales) | **PASS** | **PASS** (all 20×3 grids & 30 tiers) | **PASS** (4k×3 grids each) | Partial (all 20 reachable on floor) | Partial | Pending | Blocked | Pending |
| 6-Chapter In-World Campaign & 3 Optional Activities | **PASS** | **PASS** (both 0-credit paths) | N/A | **PASS** (Boardwalk Words in browser) | **PASS** (Boardwalk & Casino floor screenshots) | Pending | Blocked | Pending |
| Save/Load, Offline SW (`v10`), Mode Labels, Audio/Volume | **PASS** | **PASS** (`v1`→`v2`, export/import, concurrency) | N/A | **PASS** (Settings, Casino Real Feel, Volume, Reduce Motion) | **PASS** | Pending | Blocked | Pending |


---

## 5. Featured Expansion Cabinet: Tennessee Talkin’: Cinderella • Mother Goose (`tennessee`)

- **ID / Family / Venue:** `tennessee` · `entertainment` (`country` theme, `owner-locked-expansion`) · Promenade Casino (`promenade-tennessee`, `x: 13.6, y: 5.5`).
- **Character Approach:** Original fictional Tennessee storyteller/showperson (~60% original country-show archetype, ~40% broad rhinestone-country inspiration). No real-world performer name, likeness, or copyrighted lyrics.
- **Visual Progression:** `0: Backwoods` → `1: Honky-Tonk` → `2: Rhinestone` → `3: Cinderella` (persisted in `save.cabinets.tennessee.stageLevel`, driven by bonus tier).
- **Symbols:**
  - Standard (6): `tt-guitar`, `tt-mic`, `tt-boot`, `tt-hat`, `tt-fiddle`, `tt-horseshoe`
  - Premium / Feature (5): `tt-goose` (top premium), `tt-butterfly` (Butterfly Transformation), `tt-egg` (Golden Egg Mystery), `tt-storybook` (Scatter, 3+ anywhere), `tt-wild` (Rhinestone Wild)
- **Rules & Precedence:** Horizontal, Diagonal, and Vertical triples across `3×3 Classic`, `3×5 Tower`, and `5×5 Grand Tower`. Rhinestone Wild (`tt-wild`) substitutes for standard symbols and `tt-goose` only—excluded from `tt-storybook`, `tt-egg`, and `tt-butterfly`. Butterfly Transformation commits 1–3 upward symbol upgrades (`TENNESSEE_UPGRADE_MAP`) before animation. Golden Egg commits a deterministic mystery reward (`credits`, `double`, `charge`, `ticket`, `major`) before cracking and settles exactly once via `revealGoldenEgg()`.
- **5-Tier Bonus Ladder (`FEATURED_BONUS_TIERS.tennessee`):**
  1. **Backwoods Beginnings** (`portholes`)
  2. **Honky-Tonk Spark** (`wheel`)
  3. **Rhinestone Rush** (`wild_place` stretched Rhinestone Wild)
  4. **Mother Goose Tales** (`storybook_collector` — *The Golden Goose* playable end-to-end + 4 data-defined planned slots)
  5. **Cinderella Finale** (`cinderella_finale` — 3-act crystal stage finale)
- **Bounded Story Role:** `The Backstage Storybook Page` (5 ordinary spins on `tennessee`, including misses and Free Play; 2 active choices + 1 passive default all unlock the permanent Promenade Stage Marquee & golden spotlights).

---

## 6. Open Product Items (2026-12-21)

- **Funk Brawls (`public/src/brawl/brawl.js` / `brawlPerk`) vs. `docs/MASTER_PLAN.md` §19:** `MASTER_PLAN.md` §19 excludes combat and character stats, while the current build includes optional live Funk Brawls and 16 hero perks. Status: **pending owner decision** (do not delete without explicit approval).
- **`Word Dice`:** Listed in `docs/MASTER_PLAN.md` §19 as a 4th optional word/puzzle activity alongside `Boardwalk Words`, `Lucky Letter Wheel`, and `Cargo Shuffle`. Status: **planned / not yet implemented**.
- **`tennessee-encore` (22nd cabinet):** Added alongside `tennessee`, bringing the playable total to **22 cabinets**.
