# Boardwalk Bets Gameplay Recovery — Truth Audit (2026-12-12)

> **Scope:** Independent audit of baseline commit `60f5acafe14ac9299f69888d88db6c3c43b628ae` on `codex/gameplay-recovery` against the authoritative `docs/MASTER_PLAN.md`.
> **Branch:** `feat/gameplay-reconstruction` (branched from `60f5aca`; `codex/gameplay-recovery` preserved untouched as historical baseline).

## 1. Reclassification of Commit `60f5aca`

Commit `60f5aca` ("Complete playable Boardwalk Bets website build") is **reclassified as a prototype / persistence-recovery baseline**, not a completed playable website.

What `60f5aca` genuinely proved:
- Versioned save schema (`v2`) with `v1` migration, export/import, backup-before-import, and cross-tab conflict detection.
- Deterministic outcome generation (`hash32`) and commit-before-presentation persistence with exactly-once award settlement (`settledAwards`).
- Service worker shell caching (`public/sw.js`) and offline relaunch mechanics.
- Basic top-down canvas world navigation across 5 scenes with keyboard/touch input and exact return-context persistence.

What `60f5aca` did **not** deliver:
- Visible reel spinning, staggered reel-by-reel stops, anticipation, or animated cascades.
- Complete cabinet presentation anchors (`topper_center`, `reel_window`, `character_anchor`, `bonus_overlay`, `primary_control`, `story_panel`).
- Interactive bonus mechanics (all 30 tiers used a 2-button text dialog + "Collect X credits").
- Distinct mechanical identity across the 20 cabinets.
- In-world staged campaign scenes and visible chapter-by-chapter world changes.
- Non-destructive exit during a pending bonus (leaving auto-settled the default prize).
- Mode-accurate UI (hard-coded `FREE PLAY` label, irrelevant BET control in Free Play, missing volume slider, missing paytable/worked examples, missing pattern tracing).

## 2. System-by-System Status Classification (Baseline `60f5aca`)

| System / Requirement | Baseline Status | Notes |
|---|---|---|
| Save schema (`v2`), `v1` migration, export/import, cross-tab guard | **Implemented, state/simulation verified** | Preserved and extended for new feature/story/activity state. |
| Deterministic commit-before-presentation & exactly-once settlement | **Implemented, state/simulation verified** | Preserved; must be wired to a proper multi-phase presentation engine. |
| Service worker offline cache & update flow | **Implemented, state/simulation verified** | Preserved; bump cache version on asset/code changes. |
| Visible reel spin, staggered stops, anticipation | **Missing** | `animateRound()` rendered final reels immediately and waited 850ms. |
| Animated cascades (clear, drop, refill, re-evaluate) | **Missing** | Engine computed cascade then jumped straight to final board. |
| Win-pattern SVG/board tracing & per-pattern breakdown | **Missing** | Only highlighted flat cell set with summary text. |
| Distinct visual badges for wilds, scatters, full lines, expanded wilds | **Missing** | Reported only in text strings. |
| Cabinet presentation anchors (`topper_center`, `reel_window`, `character_anchor`, `bonus_overlay`, `primary_control`, `story_panel`) | **Missing / Partial** | Only bare title, reel window, and controls existed. |
| Grid switcher (3×3 Classic, 3×5 Tower, 5×5 Grand Tower) | **Partially implemented** | Buried in a `<select>` that locked during bonus; generic cell layout. |
| Mode labels & Free Play bet hiding | **Partially implemented (buggy)** | `FREE PLAY` hard-coded; BET shown even when stake is 0. |
| Cabinet paytable, active patterns, award precedence, worked examples | **Missing** | Info modal showed only 3 simulation stats and 1 sentence. |
| Point-of-play feedback (credits, tickets, charge, streak, story) | **Missing** | Static text updates with no delta callouts or charge/streak feedback. |
| Audio system (reel stops, spin hum, win fanfares, bonus cues, volume) | **Placeholder** | Single sine-wave win beep and mute toggle; no volume control. |
| 30-tier bonus ladder interactive mechanics (wheels, portholes, crates, wild placement, drop sides, routes, cascading vault, etc.) | **Placeholder / Configuration-only** | 30 string tuples in `CORE_FEATURES` driving one generic 2-button modal. |
| Pending bonus preservation on cabinet exit | **Missing (buggy)** | `returnToWorld()` called `settleBonusForReturn()`, forfeiting player choice. |
| Super Spin variants (chosen symbol, previewed pattern, wild boost) | **Partially implemented** | Only center-wild Super Spin existed. |
| 20 meaningfully distinct playable cabinets | **Placeholder / Configuration-only** | 20 catalog entries, but most shared identical rules and generic emoji layouts. |
| In-world 6-chapter mystery campaign & visible world changes | **Placeholder / Configuration-only** | Resolved via 2 text buttons in Journal modal; only Observation Deck exit unlocked. |
| Optional activities (Boardwalk Words, Lucky Letter Wheel, Cargo Shuffle, Word Dice) | **Placeholder** | Single `<input>` text box and 4-button letter guess. |
| Approved production art | **Blocked (owner art approval)** | Using cohesive SVG/canvas/CSS replaceable placeholder art via `slots.json`. |
| Private Cloudflare deployment, signed Android APK, physical tablet validation | **Blocked (out of scope / hardware unavailable)** | Prepared for later phases; not claimed as validated. |

## 3. Evidence Matrix Standard

Throughout reconstruction, every cabinet and system will be tracked across separate evidence columns — never equating one with another:
1. **Implementation inspection**
2. **Automated state test**
3. **Mathematical simulation**
4. **Browser interaction**
5. **Visual verification** (intermediate spin frames, bonus UI, layout screenshots)
6. **Hands-on play review** (owner / human)
7. **Physical-tablet validation** (blocked: no physical tablet / ADB in this environment)
8. **Owner acceptance** (pending owner review)
