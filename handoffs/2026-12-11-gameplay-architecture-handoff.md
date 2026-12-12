# Boardwalk Bets gameplay architecture handoff — 2026-12-11

## Assignment

Continue the website game autonomously. Ken assigned the next chat to address the game-loop architecture, world movement/physics, gameplay state machines, and difficult bugs. The current pass was limited to scaffolding and the artwork pipeline. Do not turn ordinary architecture choices, fixes, or validation milestones into owner-approval pauses. Stop only at the project's consequential-action boundaries.

Ken asked that progress be checkpointed locally and published to GitHub so other agents can audit it. Keep future changes on a focused branch and record each meaningful checkpoint. Do not discard the existing dirty local worktree.

## Authority and product constraints

Read `AGENTS.md`, `docs/MASTER_PLAN.md`, `artifacts/BOARDWALK_BETS_DEVELOPER_BUILD_ARTIFACT.md`, and `docs/DECISIONS.md` before substantial changes. The master plan and developer artifact define the product. Decisions log records the website-first native-web prototype route as reversible; it does not close the required compatibility decision.

Keep the approved direction: website first, cached offline play, versioned export/import saves, 10+ themes scaling toward 20+ cabinets, six core families with five bonus tiers each (30 total), slots as the main attraction, optional word activities, and no real-money/purchase/cash-out mechanics. Preserve the supplied art and replaceable-slot contract. Ken expects autonomous implementation and does not want to be asked to approve routine architecture or a finished phase.

## Current code map

- `public/src/app.js`: current monolithic browser controller. It owns canvas world rendering, keyboard/touch movement, interaction prompts, scene transitions, cabinet screens, round animation and recovery dialogs, save import/export, settings, journal, and word activity.
- `public/src/game.js`: cabinet/board definitions, deterministic 3×3 outcome generation, horizontal triple scoring, round commit/settle, five-step bonus settlement, and independent-round simulation.
- `public/src/storage.js`: version-1 local save, basic validation/normalization, local persistence, and JSON import/export. Review migration, nested validation, import replacement, and pending-state recovery against the master plan.
- `public/src/content.js`: six campaign families, ten theme entries, six story headings, shared five-prize ladder, and a declarative sketch of the wider cabinet rules. It is not yet a complete executable catalog.
- `public/sw.js`: static shell cache and fetch fallback. Cache completeness/update behavior needs source review and browser evidence.
- `public/assets/manifest.json`, `public/assets/slots.json`, `docs/ASSET_PIPELINE.md`, and `tools/asset-pipeline.mjs`: replaceable asset catalog/staging scaffold. Staging does not resize art or integrate it into runtime rendering.
- `tools/serve.mjs` and `tools/simulate.mjs`: local server and simulation/recovery harness.

## Known implementation boundary

The prototype currently has six cabinet IDs and a 3×3 line game, but its slot loop is still preliminary: simple timed presentation, horizontal triples, and one shared five-step reward path. The catalog's six campaign entries and ten theme entries are data sketches, not complete cabinet/story gameplay. The world/cabinet interaction and recovery flows need architectural review; do not infer that physics, interruption cases, offline behavior, or responsive/accessibility behavior have passed acceptance just because a prior prototype checkpoint ran a simulation.

The authoritative plan describes the target 3×3, 3×5, and 5×5 cabinet grids, themed feature mechanics, six distinct five-tier paths, six story chapters with active/default paths, optional word activities, recoverable committed actions, and safe world return. Preserve those contracts while reshaping the loop and state ownership.

## Immediate handoff sequence

1. Inspect the current dirty local tree and the above authority documents; do not reset or overwrite local work.
2. Trace input → committed action → presentation → durable settlement → recovery for both world interaction and cabinet rounds. Identify the state invariants before refactoring.
3. Make the smallest cohesive architecture changes that support deterministic round recovery, exactly-once rewards, world collision/approach/return, and cabinet-specific play. Keep gameplay definitions data-driven.
4. Bring the six-family/30-tier campaign and optional activities into the executable content model without making story progress depend on luck, credits, wagers, or puzzle wins.
5. Continue the asset pipeline with replaceable art slots; preserve all supplied source images and provenance.
6. Checkpoint locally and publish focused changes to GitHub. Report exactly what was verified and what remains open.

## Local and GitHub state at handoff

- Working path: `C:\Templar Archives\Boardwalk Bets`.
- Published branch: `codex/asset-pipeline-checkpoint` at `origin`, currently containing asset-pipeline commits `58f8c92` and `cfb5afb`.
- The published branch intentionally contains only the asset slot pipeline, its reference images, and checkpoint notes. Broader prototype implementation files remain as pre-existing uncommitted local work; the working tree is dirty. In this checkout those files are present for inspection. Preserve them and do not mistake the narrow remote branch for the complete local prototype.
- After Ken asked this pass not to test, no checks or tests were run. Earlier prototype evidence is recorded in `handoffs/2026-12-11-website-prototype.md`; it applies to the earlier checkpoint and must not be presented as verification of later changes.
- No deployment, public release, or pull request was performed.
