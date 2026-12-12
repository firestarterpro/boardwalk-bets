# Boardwalk Bets Cabinet Catalog & Production Records

> **Authoritative Reference:** `docs/MASTER_PLAN.md`  
> **Branch:** `feat/gameplay-reconstruction`  
> **Note:** Production artwork is currently represented by cohesive SVG/canvas/CSS placeholders and two staged 1024×192 toppers (`theme.space.topper`, `theme.americana.topper`) via `public/assets/slots.json`.

## 1. Shared Engine & Presentation Contract

- **Grids Supported (all 20 cabinets):** `3×3 Classic` (3 horizontal slots), `3×5 Tower` (5 horizontal slots), `5×5 Grand Tower` (15 horizontal slots).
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

## 2. Core Campaign Cabinets (6 Families · 30 Interactive Bonus Tiers)

| ID | Cabinet | Theme | Distinct Gameplay Promise | Super Spin Mode | 5-Tier Interactive Bonus Ladder |
|---|---|---|---|---|---|
| `harbor` | **Harbor Lights** | Americana & Tall Ships | Horizontal triples + Lit Center Row (+50%) + Roaming Harbor Wilds | `chosen-symbol` (player picks symbol to boost) | 1. Light the Pier (`portholes`) · 2. Harbor Prize Wheel (`wheel`) · 3. Signal Lamp Drop (`drop_side`) · 4. Captain's Chart (`pattern_vs_wild`) · 5. Harbor Grand Vault (`vault_cascade`) |
| `mission` | **Mission Control** | NASA & Space | Horizontal triples + Animated Cascades (2×) + Orbital Relay Scatters (`🛰️`) | `expanded-wild` (full-column wild on reel 2) | 1. Power the Console (`restore_lights`) · 2. Telemetry Band (`pattern_select`) · 3. Antenna Alignment (`wild_place` stretched wild) · 4. Return Signal (`route_choice`) · 5. Mission Reply Vault (`vault_cascade`) |
| `signal` | **Signal & Spark** | AI & Technology | Horizontal + Vertical triples + Full-Line Archive Bonus | `preview-pattern` (activates diagonal + V-wave) | 1. Wake the Archive (`portholes` crates) · 2. Select a Prompt (`wild_place` section) · 3. Restore the Index (`restore_lights`) · 4. Signal Path (`route_choice`) · 5. Transmitter Vault (`vault_cascade`) |
| `starboard` | **Starboard Showdown** | General Sports | Horizontal + Diagonal triples + Full-Line Trophy Bonus | `center-wild` (center wild beacon) | 1. Replay Booth Drop (`drop_side`) · 2. Photo Finish Wheel (`wheel`) · 3. Scoreboard Surge (`restore_lights`) · 4. Timing Wire Wild (`pattern_vs_wild`) · 5. Overtime Trophy Vault (`vault_cascade`) |
| `sunday` | **Sunday at Sea** | Dallas Cowboys | Horizontal + Diagonal triples + Red-Zone Lit Row + Star Scatters (`⭐`) | `chosen-symbol` (player picks symbol to boost) | 1. Tune the Radio (`portholes` signals) · 2. Call the Play (`pattern_select`) · 3. Broadcast Wilds (`wild_place`) · 4. Follow the Signal (`route_choice`) · 5. Championship Vault (`vault_cascade`) |
| `starlight` | **Starlight & Song** | Dolly Parton / Country | Horizontal + Vertical triples + Encore Cascades (2×) | `preview-pattern` (activates diagonal + V-wave) | 1. Open the Songbook (`portholes` tiles) · 2. Chorus Wheel (`wheel`) · 3. Stage Spotlights (`restore_lights`) · 4. Harmony or Wild (`pattern_vs_wild`) · 5. Grand Encore Vault (`vault_cascade`) |

---

## 3. Expansion Cabinets (14 Distinct Cabinets Across 10 Themes)

| ID | Cabinet | Theme | Venue | Distinct Gameplay Promise | Super Spin Mode |
|---|---|---|---|---|---|
| `internet` | **Good News Travels** | Internet & Social | Promenade | Horizontal + Diagonal + Vertical triples | `preview-pattern` |
| `entertainment` | **Marquee Memories** | Movies/Music/TV/Games | Promenade | Horizontal + Diagonal triples + Premiere Lit Row | `chosen-symbol` |
| `garden` | **Seaside Garden** | Seaside Garden (Original) | Promenade | Horizontal + Vertical triples + Petal Cascades (2×) | `expanded-wild` |
| `roadtrip` | **Great American Road Trip** | Road Trip (Original) | Promenade | All-direction triples + 2× Highway Line Bonus | `center-wild` |
| `tallships` | **Tall Ship Signal** | Americana | Promenade | Horizontal triples + Flag Scatters (`🚩`) + Lit Row | `chosen-symbol` |
| `moon` | **Moon Relay** | NASA & Space | Promenade | Guaranteed Roaming Wild every spin + Vertical & Horizontal | `expanded-wild` |
| `synth` | **Portrait Lab** | AI & Technology | Promenade | All-direction triples + Full-Line Studio Bonus | `preview-pattern` |
| `track` | **Finish Line** | General Sports | Promenade | Horizontal triples + Sprint Cascades (2×) + Lit Row | `center-wild` |
| `rivalry` | **Sunday Rivalry** | Dallas Cowboys | Promenade | Horizontal + Diagonal triples + Helmet Scatters (`⛑️`) | `chosen-symbol` |
| `radio` | **Country Radio** | Country & Older Stars | Promenade | Horizontal + Vertical triples + Full-Column Encore Bonus | `preview-pattern` |
| `keepsakes` | **Keepsake Feed** | Internet & Social | Seafarer | Horizontal triples + High-Value Scatters (`💾`, 5-unit) | `chosen-symbol` |
| `arcade` | **High Score Arcade** | Movies/Music/TV/Games | Seafarer | Horizontal + Vertical triples + Arcade Cascades (2×) | `expanded-wild` |
| `butterfly` | **Butterfly Conservatory** | Seaside Garden | Seafarer | Roaming Wild every spin + Diagonals + Butterfly Scatters (`🦋`) | `center-wild` |
| `motel` | **Neon Motor Inn** | Road Trip | Seafarer | Roaming Wild every spin + Full-Line Neon Bonus + Lit Row | `expanded-wild` |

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
