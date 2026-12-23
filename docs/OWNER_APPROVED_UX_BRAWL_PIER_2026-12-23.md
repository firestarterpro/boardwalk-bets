# Boardwalk Bets: owner-approved UX, fighting, and pier scope

Decision recorded: 2026-12-23 (US Central; exact decision time unknown). Status: OWNER-LOCKED direction, implementation pending. This addendum is proposed for incorporation into `docs/MASTER_PLAN.md` and `docs/DECISIONS.md` after review. Existing game code is not changed by this document.

## Authority and invariants

These newer owner decisions supersede the **combat exclusion** and narrow the **shop/inventory exclusions** in `docs/MASTER_PLAN.md` section 19. Preserve the six core families, 30 core bonus tiers, website-first native ES-module/Canvas stack, deterministic committed slot outcomes, exactly-once reward settlement, save compatibility, no real-money economy, zero-credit recovery, and slots-first priority. Funk Brawls is now explicitly approved as an optional side game, not a replacement for slots or a story gate. No copied Street Fighter art, audio, dialogue, characters, or UI assets: the owner's reference screenshots specify a retro arcade *feel* only.

## Phase 1: UX and bug fixes, first milestone

1. **Cabinet-entry sequence:** Short player walk-up and cabinet power-on presentation (target roughly 1–1.5 seconds), immediately skippable by click, tap, or keyboard. Owner chose **every entry, skippable** (option 1B), with persistent `skip this machine` and `skip all machines` preferences accessible both in each machine menu and global game settings. Define global override and per-machine precedence clearly, and allow restoring animation. Skip must never duplicate or reroll entry, round, reward, or progress. Honor reduced motion.
2. **Queued reward inbox:** Replace interruptive earned-tier reward modals with a nonblocking badge/tray and count of pending earned rewards. Players can inspect/claim later. Persist pending awards with stable IDs; prevent duplicate claims; preserve exactly-once settlement, offline recovery, and progress guarantees. Do not require opening the tray to progress the story.
3. **Kung Fu Carl reachability:** Keep Carl accessible for the secret room by preventing roaming NPCs from blocking his interaction space, and/or prioritizing his trigger with a slightly larger effective radius. Verify world collision and interaction behavior; avoid blocking ordinary NPC access.
4. **Funk Brawls cleanup and expansion:** Extend `public/src/brawl/brawl.js`, do not replace the engine. Improve facing based on relative fighter X, use standardized hit/hurt boxes independent of art dimensions, retain character portrait/cutout in fight HUD, and provide safe fallback visuals for missing art. Make clearly labeled, differentiated touch controls for Punch, Kick, Dodge, Run, Special, Pause (relative sizing: large attacks, medium Dodge/Run, prominent Special, small Pause). Support keyboard and accessible layouts. Give each playable fighter a distinct named signature move with identifiable gameplay behavior, visual treatment, and a unique complementary on-screen move callout; provide unique victory dialogue. Keep moves data-driven and balanced; avoid claiming unverified existing animations. Add an arcade-inspired KO/time-up finish, winner pose, and results menu with portraits, winner/loser, earned/lost/net virtual credits or other actually changed rewards, Rematch, and Return. No fabricated deductions, negative balance dead ends, or real-money wagering. Respect reduced motion and audio settings.

## Phase 2: separate content milestone after Phase 1 is stable

5. **Pier and prize shops:** Add walkable outdoor pier area(s) and enterable shop interiors using existing world/door/return patterns. Use **existing virtual credits** (owner option 2A), not a new ticket currency. Proposed starter categories: character cosmetics, cabin decorations, collectible souvenirs; exact catalog and prices remain implementation design, not separately owner-locked. Inventory should be bounded and lightweight, rather than a broad equipment/stat economy. No purchases needed for story completion, normal slots, zero-credit recovery, or core unlocks. Persist purchases and avoid duplicate deductions.

## Collaboration and delivery

Owner selected **both phases as separate milestones** (option 3B). Keep Phase 1 stabilization before Phase 2 content. Brother's work belongs on `flipklick` and should be proposed via PR, not silently merged. Before implementation inspect actual branch state, `public/src/core/`, `public/src/slots/`, `public/src/world/`, `public/src/brawl/brawl.js`, assets, saves, and existing handlers. No new framework or scene graph assumption. Local `npm run check && npm run simulate`; no GitHub Actions, CI, deployment, or merge without owner approval.

## Reconciliation required in canonical files

- `docs/MASTER_PLAN.md` section 19: change broad `Combat ... clothing shops, extra currencies ... excluded` language to distinguish **approved optional Funk Brawls and bounded credit-only prize shops** from still-excluded extensive stats/equipment, extra currencies, multiplayer, and real-money systems.
- `AGENTS.md` and `docs/FLIPKLICK_START.md`: remove the stale claim that Funk Brawls approval is pending, after the canonical master plan is reconciled.
- `docs/DECISIONS.md`: record owner approvals and date separately from engineering verification.
- Section 7: clarify credit spending at optional prize shops without altering story points, bonus charge, or Spin Tickets.
- Section 12: ensure responsive touch controls, readable text, reduced-motion equivalents, and live text for fight announcements.
- The 2026-12-14 pre-Christmas scope limitation remains historical; these new features are **not automatically required before December 25**. Schedule and delivery impact require review.

## Acceptance criteria

- Cutscene preferences persist, are reversible, and work per machine and globally; skip is instant and does not affect outcomes.
- Rewards accumulate unobtrusively and settle once across reload/claim.
- Carl can be interacted with even near roaming NPCs.
- All available fighters have functional, recognizable signature moves/callouts; controls are legible and distinct; missing art cannot crash a fight; result balances match real saved state.
- Pier shops use only existing virtual credits; purchases persist once, and story/slots remain accessible without shop purchases.
- Verify the two phases independently with local checks and focused manual browser/device checks; report unverified behavior honestly.
