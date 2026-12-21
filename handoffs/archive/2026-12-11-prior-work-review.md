# Boardwalk Bets prior work review

Reviewed December 11, 2026 against the current checkout, prior handoffs, and authoritative plan.

## Work on the asset checkpoint branch

| Commit | Work recorded |
| --- | --- |
| `58f8c92` | Added stable artwork slots, a placeholder atlas, five JPEG references and one Egyptian cabinet PNG, a staging CLI, artwork documentation, and the scaffolding checkpoint. |
| `cfb5afb` | Recorded publication of the asset checkpoint. |
| `0150714` | Added the gameplay architecture handoff and updated the scaffolding checkpoint. Local HEAD and the local origin tracking ref both point here. |

The staging CLI lists slots and copies a supplied file into the production asset directory while updating its slot and provenance. Image processing and staged-slot runtime lookup are pending. The working prototype already uses direct paths for three scene images, a walking sheet, and the cabinet placeholder. The earlier asset inventory describes the geometry-only checkpoint and should be reconciled when the manifests are integrated.

The scaffolding handoff records that experimental reel-layout changes were backed out while preserving the earlier prototype. It records no tests after the owner directed that pass to stop testing, and no pull request or deployment.

## Prototype present in the working tree

| Area | Work present and maturity |
| --- | --- |
| Site and world | Dependency-free browser shell and local Node server. Canvas scenes, keyboard and touch bindings, door and cabinet interactions, and return context. Exact return, collision quality, and browser input behavior remain open. |
| Cabinets and rewards | Six runtime IDs, timed 3×3 spins, horizontal scoring, saved pending rounds and award IDs, and separate progression through a shared five-step bonus. Distinct rules, larger grids, and complete feature recovery remain open. |
| Campaign and side play | Six family sketches, ten theme entries, six chapter outlines, journal counters, and a word activity. The 30 authored tier labels and chapter outlines still need executable mechanics and story transitions. |
| Saves | Version 1 local persistence, JSON export/import, and recovery prompts. Nested validation, migration, safe replacement, and stale-writer behavior need review. |
| Offline and presentation | Service-worker shell list, responsive styles, settings, reduced-motion and sound paths. Offline install, relaunch, and updates need browser evidence, as do orientation, accessibility, and tablet behavior. |
| Records and tooling | README and decision updates, asset and cabinet inventories, dev server, syntax command, and simulation harness. The decision log records native web as a reversible bootstrap. The engine comparison stays open. |

The prototype files and documentation updates are uncommitted. The earlier prototype handoff reports successful syntax and simulation checks, two 100,000-spin base-game samples, HTTP 200 responses for four local routes, and a diff check. Those results belong to that earlier checkpoint. Its browser session could not reach loopback. The scaffolding handoff reports a stale Storage Index location via the earlier prototype record. This review used local Git and source reads with no new runtime tests or remote operations.

## Recommended sequence

1. Preserve and checkpoint the existing prototype on a focused gameplay branch. Keep its baseline separate from repairs so collaborators can audit both.
2. Reproduce the current browser slice and record observed failures. Close the documented compatibility decision before costly stack commitments while keeping portable game and save rules independent of rendering.
3. Define committed round, bonus, settlement, and save migration contracts. Exercise reload, duplicate input, stale writers, import, and update recovery at each durable transition.
4. Complete one casino and two mechanically distinct cabinets, with all three grids, readable portrait and landscape play, valid approach and return, and a representative five-tier bonus. Prove keyboard, touch, offline relaunch, and save recovery in the actual browser.
5. Expand the six families and 30 tiers after the shared contracts hold. Give the chapter-four transmitter reveal a guaranteed default route, then extend the catalog and optional activities. Integrate approved art through the stable slots as gameplay surfaces become ready.
