# Boardwalk Bets

A private, noncommercial **website-first** casino-and-boardwalk adventure being built as a Christmas gift for the owner's mother. The website is the first delivery path; a personal Android app follows around 20+ distinct playable slot cabinets after compatibility, save migration, and signed-update behavior are proven.

## Authority

`docs/MASTER_PLAN.md` is the authoritative product specification.

`artifacts/BOARDWALK_BETS_DEVELOPER_BUILD_ARTIFACT.md` is the developer-ready execution artifact derived from it.

If another repository file conflicts with the master plan, the master plan wins and the conflicting file must be corrected.

## Product north star

Make a joyful, easy-to-use casino adventure where original slot machines are the main attraction. The boardwalk/boat world, story, characters, discoveries, and optional puzzles give those machines context and variety.

## Locked direction

- Website first.
- Cached offline website play after required assets load.
- Versioned saves with export/import for recovery and migration.
- At least 10 distinct themes, scaling toward approximately 20 distinct playable cabinets.
- Cabinets represent themes; one theme may support multiple cabinet variants.
- Six core cabinet families retain a five-tier bonus ladder, for 30 core bonus tiers.
- Named directions include Americana/service, NASA/space, AI/tech, general sports, Dallas Cowboys, Internet/social trends, movies/music/TV/games, and Dolly Parton/country/older stars.
- Quick Hit Casino Slots informs celebration, anticipation, clarity, and bonus energy only. Nothing proprietary is copied.
- AI completes the unfinished content and implementation without replacing approved mechanics, themes, story direction, rewards, or graphics contracts.
- Engine/stack selection occurs only after documented compatibility checks. No engine is currently assumed.
- Android packaging begins around 20+ cabinets after migration, signed-update, and target-tablet validation.
- Normal game first; a Christmas gift presentation is final polish.
- No real money, purchases, cash-out, ads, or payment UI.
- No GitHub Actions or CI.

## Experience priorities

1. Mom has fun playing slots.
2. Casino play feels polished, generous, readable, and exciting.
3. Exploration and story make machines worth discovering.
4. Side games provide optional variety and Spin Tickets.
5. Architecture serves the experience rather than becoming the experience.

## Required first implementation slice

Build a **website vertical slice**, not an Android-first or engine-assumed slice:

- one boardwalk/boat area;
- one casino;
- two substantially different slot cabinets;
- approach, full-screen play, exit, and exact world return;
- keyboard and touch controls;
- committed outcomes and exactly-once rewards;
- versioned save plus export/import;
- cached offline relaunch;
- one representative escalating bonus flow;
- probability simulation and end-to-end recovery checks.

## Ecosystem role

Boardwalk Bets may use the owner's shared development ecosystem while remaining standalone at runtime:

- Storage Index: project discovery and current context.
- Spawning Pool / Arbiter: controlled authority and sensitive local configuration relationships.
- Oracle: coding and AI reference knowledge.
- Dark Swarm: bounded research and synthesis.
- Evolution Chamber: original visual asset transformation and production.
- Science Facility: reviewed media evidence, cataloguing, and consumer manifests.
- Patch Probe: deterministic, approval-gated changes when applicable.
- Observatory: model usage and build-resource visibility.

## Run the local website

Run this from PowerShell and open the URL printed by the server. Leave PowerShell running while you play.

```powershell
node 'C:\Templar Archives\Boardwalk Bets\tools\serve.mjs'
```

Walk north from the boardwalk to board the ship. The corridor connects Seafarer Casino and Promenade Casino. Use the journal to continue the six-chapter mystery, revisit discovered destinations, and launch favorite cabinets. Story progress comes from completed spins, including misses in Free Play. Boardwalk Words, Lucky Letter Wheel, and Cargo Shuffle award optional Spin Tickets.

The website has 22 cabinets across 10 themes, 30 core bonus tiers, and three reel grids. Use the save controls to download or import a portable save. Export a save before changing the local server port, because browser storage is scoped to the exact address and port.

## Start here

1. Read `AGENTS.md`.
2. Read `docs/MASTER_PLAN.md`.
3. Read `artifacts/BOARDWALK_BETS_DEVELOPER_BUILD_ARTIFACT.md`.
4. Read `docs/DECISIONS.md`.
5. Treat `handoffs/2026-12-06-autonomous-bootstrap.md` as superseded historical context only.
6. Website stack is documented in `docs/WEBSITE_STACK.md` and `docs/DECISIONS.md`; keep Android packaging open until 20+ cabinet validation.
