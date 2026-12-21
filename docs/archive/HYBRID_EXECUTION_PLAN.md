# Boardwalk Bets - Hybrid Execution Plan

Status: planning baseline, 2026-12-11
Authority: `docs/MASTER_PLAN.md`
Scope: turn the approved master plan into a sequenced build, decision process, and ChatGPT/Codex workflow. This plan does not change product requirements.

## Agreed approach

- Build collaboratively at major creative gates; AI handles routine implementation and fills approved gaps.
- The owner reviews milestone builds and major story/cabinet direction. The owner and brother verify and approve the supplied assets near integration, after gameplay works with replaceable placeholders.
- The first release is a private website at **https://BoardwalkBets.templararchives.org**, hosted and managed by the owner through Cloudflare.
- Use placeholders while deciding the engine and building functionality.
- Lead with **Phaser + TypeScript** because the first product is a browser game. Keep **Defold** and **Godot** as alternatives until a small compatibility proof confirms the lead. Do not treat this planning score as test evidence.
- Keep this game private, noncommercial, and standalone at runtime. Development integrations are optional.

## Authority and constraints

Follow the authority order in `AGENTS.md`. `docs/MASTER_PLAN.md` remains authoritative; this plan sequences its work. Preserve website-first delivery, cached offline play, versioned save export/import, named themes, the six-core/30-tier campaign, four reward systems, graphics contract, exclusions, and eventual Android criteria. Do not trigger GitHub Actions or CI.

## Decision process: five candidates, retain three, score integrated leaves

At each unresolved technical gate, document five plausible candidates, eliminate two with reasons, and retain three branches. Carry the retained branches through dependent decisions, pruning on both individual fit and compatibility with earlier choices. Score complete end-to-end leaves, not isolated technologies. Scores are provisional 1-5 planning judgments; the compatibility proof supplies actual evidence before a stack is locked.

### Gate 1: engine/framework

Candidates: Phaser + TypeScript; Defold; Godot; PixiJS + custom game systems; GDevelop.

Initial shortlist:

1. **Phaser + TypeScript — lead.** Browser-native game framework; fits website-first delivery and modular game logic. Android packaging requires a later packaging decision.
2. **Defold — fallback.** Exports to HTML5 and Android; compare browser caching, save migration, maintainability, and tablet behavior.
3. **Godot — fallback.** Full 2D engine with web and Android routes; prove web-export, offline, and target-browser constraints.

PixiJS is a capable rendering foundation but requires more custom game infrastructure. GDevelop is a rapid visual-authoring candidate but must prove the complex deterministic cabinet and save model remains maintainable. These two do not advance unless new evidence changes the ranking.

### Gate 2: app structure

Compare five candidates within each retained engine: one unified runtime; accessible HTML shell around game scenes; separate world and cabinet modules sharing one state core; separate mini-apps linked through save transfer; visual-editor project with code extensions. Prefer a unified state domain and modular world/cabinet scenes. Reject any leaf that duplicates cabinet state or makes save/recovery cross application boundaries.

### Gate 3: cabinet architecture

Compare: shared configurable cabinet runtime; shared runtime plus feature modules; separate implementation per cabinet; cabinet scripting language; generated cabinet code. Prefer shared rules and reusable feature modules, with explicit data definitions. Each of six core families must still feel distinct. Do not count variants, grids, bonuses, or stories as additional cabinets.

### Gate 4: offline and saves

Compare: versioned browser database plus JSON export/import; engine-native save plus portable interchange; browser database with Android storage adapter; remote-first save; unversioned local file. Prefer offline local saves with a versioned portable format. Validate imported data and protect the current save before replacement. Define first-visit behavior: the site requires an initial online load of required assets; after successful caching, offline launch is supported. Confirm Cloudflare deployment and cache behavior in the compatibility proof.

### Gate 5: outcomes and rewards

Compare: committed-round state machine plus stable award IDs; seed replay alone; idempotent award ledger; server-authoritative outcomes; animation-driven outcomes. Prefer saving the selected outcome and pending feature before animation, then settling each stable award exactly once. Network access is never required to spin or settle a local game round.

### Gate 6: content and art production

Compare: placeholder-first data-driven content; finalize all art first; one bespoke scene per cabinet; shared templates with theme-specific data/art; generated content directly in code. Prefer replaceable placeholders and shared templates, without forcing visual sameness. Asset review occurs later with the owner and brother; record provenance, approved use, role, dimensions, and adaptation needs.

### Integrated end-tree ranking

| Leaf | Integrated route | Provisional grade | Why |
|---|---|---:|---|
| A | Phaser + TypeScript; shared runtime; accessible HTML shell where useful; local versioned saves and portable export; committed outcomes; placeholder-first content | 4.6/5 | Best alignment with first release being a website; good separation of rules, presentation, and content. |
| B | Defold; unified scenes; data-driven cabinets; local saves plus portable interchange; custom offline/cache proof | 4.2/5 | Strong cross-platform path, with browser behavior and project authoring requiring proof. |
| C | Godot; reusable scenes/resources; versioned save module; prove web and offline constraints early | 4.0/5 | Strong full-engine workflow; browser-export constraints are a material compatibility question. |

A leads; B and C are fallbacks. The grades are not test results. Re-score after the compatibility proof, using: website fit 25%, offline/save 20%, gameplay systems 15%, reward/recovery reliability 15%, Android migration 10%, maintainability 10%, asset replacement 5%.

## Phases, outputs, and gates

### 0. Plan and project records
Create canonical records for themes, cabinets, bonuses, story, venues, placements, assets, saves, and progress evidence. Keep this plan subordinate to the master plan. Define a cabinet as distinct only when its identity, core play promise, rules/mechanics, and presentation are meaningfully different; a recolor or grid/bonus variant does not qualify.

**Gate:** records reflect the approved plan, with six core families mapped to named themes and remaining catalog slots identified.

### 1. Compatibility proof
Using placeholders, build a small equivalent proof for Phaser, Defold, and Godot: a top-down room, cabinet entry/exit, one spin with committed result, interrupted/reloaded round, versioned save export/import, touch/keyboard input, and cached offline launch. Compare on an ordinary modern browser and the target tablet class. No production game content or final art is required.

**Gate:** choose the highest-scoring complete route; record evidence, tradeoffs, migration implications, and rejected options before locking the stack.

### 2. Website vertical slice
Build one boardwalk/boat area, one casino, and two substantially different cabinets. Implement movement, collision, camera, interaction prompts, placement-aware return, one complete five-tier bonus ladder using the shared tier system, save/export/import, offline relaunch, and deterministic recovery.

**Gate:** prove outside -> venue -> machine -> play/bonus -> exit beside same placement -> leave -> reload, retaining location, credits, tickets, story, and pending state without duplicate or lost rewards.

### 3. Shared game contracts and simulation
Lock cabinet schema, grid/pattern rules, overlaps, wild/scatter handling, award precedence, stable IDs, reward separation, round phases, save migrations, and simulation inputs. Simulate all presets and check that expected return/payout behavior is understandable and aligns with each preset. Story completion remains possible with zero credits and no lucky wins.

**Gate:** worked scoring examples and simulation results support every launch cabinet; changes affect only future rounds, never committed outcomes or earned bonuses.

### 4. Campaign and catalog
Complete the six-core/30-tier campaign and story spine, map the core families to the approved named themes, draft at least 10 distinct themes and a catalog path toward approximately 20 distinct cabinets. Define optional word/puzzle activities and Spin Ticket adapters after core slot loops are stable.

**Gate:** every core tier has active and passive paths, saved state, rewards, guaranteed required story items, and acceptance criteria; Tier 5 does not gate the ending.

### 5. Expand the website game
Scale reusable systems and cabinet content. Complete exploration, journal, discoveries, favorites, fast travel, touch/keyboard paths, all grids/orientations, reduced motion, audio controls, zero-credit recovery, temporary network-loss behavior, offline caching, and content-update compatibility.

**Gate:** website acceptance criteria in `docs/MASTER_PLAN.md` are met; saves survive versioned content updates.

### 6. Asset verification and integration
Near completion, the owner and brother review all supplied assets together. Decide which assets are approved, their intended roles, provenance/credit expectations, and required edits. Match approved assets to the graphics contract and manifest. Keep placeholders for rejected or unfinished items.

**Gate:** no asset is integrated as final without documented provenance, intended use, and fit; no gameplay behavior depends on a specific unverified image.

### 7. Private website release
Deploy to **BoardwalkBets.templararchives.org** using the owner's Cloudflare account. Configure private access appropriate for the recipient, TLS/custom domain, caching of required game assets, and offline launch after first successful load. Keep deployment credentials out of GitHub. Test online first load, private access, offline relaunch, save export/import, and update behavior.

**Gate:** owner verifies the private link and access on intended devices before sharing with Mom.

### 8. Android transition and gift finish
At approximately 20+ distinct cabinets, compare packaging options for a private Android app. Prove website-to-app save migration, signed installation/update preservation, and tablet responsiveness. Add Christmas/gift presentation only after the normal game is stable.

**Gate:** satisfy Android acceptance criteria in the master plan. No public store or runtime development-service dependency.

## Collaboration and review cadence

Hybrid means AI proceeds independently on routine coding, placeholder art, content drafts within approved themes, simulations, documentation, and reversible technical decisions. Request owner review at: (1) engine selection after evidence; (2) first playable vertical slice; (3) campaign/cabinet direction before catalog expansion; (4) asset approval with brother; (5) private website access before sharing; (6) Android packaging choice if it changes deployment or signing responsibilities.

For reviews, show the working build or concrete artifact, explain what changed, state the decision needed, and describe how each option affects the finished game. Avoid asking about routine implementation details.

## ChatGPT/Codex app workflow

- Keep a **Boardwalk Bets project** as the durable home for project instructions, this plan, and the master plan.
- Use this current conversation as planning/decision history; do not turn it into implementation.
- In Codex desktop, open the repository as a local project when ready to build. ChatGPT’s GitHub connector can read/write repository content, but it does not create the local working folder used by Codex.
- Start one focused Codex thread per phase. Begin with the compatibility proof, then continue in the same repo/project for the vertical slice and later phases.
- Each phase handoff names the phase, controlling docs, files changed, decisions, evidence, acceptance gate, and next phase.
- Keep `AGENTS.md` as the shared repository rules. Do not duplicate or contradict the master plan.
- For collaborative reviews, use the Codex thread to prepare a concrete review package; owner chooses at the listed gates. Do not send messages to the brother on the owner's behalf without explicit authorization.

## Remaining owner-only inputs

No additional owner input is required to complete the planning baseline. During implementation, the owner must provide or confirm Cloudflare private-access configuration when deployment is prepared, approve deployment before it is made available, and join the brother for asset verification. The owner decides when this plan should be copied into a separate ChatGPT project or when implementation begins.
