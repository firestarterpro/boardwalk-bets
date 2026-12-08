# Boardwalk Bets master plan

Status: approved autonomous-build baseline, 2026-12-06.

## 1. Product

Private single-player casino adventure for the owner's mother. A top-down cruise ship connects themed casinos, characters, discoveries, optional side games, and tall slot cabinets. There is no combat or collecting requirement, no real money, no public sale, and no store-launch requirement.

The formal outcome is a finished, personally signed Android app that can be installed and updated without losing progress.

## 2. Creative authority

AI authors the story, characters, dialogue, room order, progression, and finale from this plan. It should make ordinary creative decisions without returning for approval. Important decisions and assumptions go in the decision log.

Use the easiest attractive avatar implementation. Do not require or delay work for a likeness.

Build a normal launch experience first. A Christmas gift opening or presentation is deferred until the game itself is ready.

## 3. Slot-first structure

Slots are the most enjoyable and important part of the game for the recipient.

- Deliver at least 10 distinct themes.
- A theme is a content/mechanics family. A cabinet is its physical representation in the ship.
- A theme may produce multiple cabinet variants, reel sets, bonus patterns, grid presentations, or difficulty/pacing presets.
- Additional high-quality themes are welcome when the shared engine makes them inexpensive.
- Exploration, story, and puzzles must support slot discovery and replay rather than compete for development priority.

Initial approved theme pool includes Americana/service, space/astronauts, AI/technology, sports, Internet/social trends, and movies/music/TV/games. The builder chooses at least four additional original, recipient-appropriate themes and documents them. Content stays U.S.-focused where relevant and excludes political, vulgar, and sexual material. Remembrance is not mixed with jackpot comedy.

## 4. Recipient preference references

Use these only as interaction and pacing evidence, never as assets or clone targets:

- Quick Hit Casino Slots: primary feel reference for anticipation, clear feature progress, energetic bonuses, and celebratory payoff.
- Cash Tornado Slots: secondary casino-energy reference.
- Unblock Me: sliding spatial-puzzle inspiration.
- Wordscapes: relaxed word-link inspiration.
- Wordzee: dice-and-word inspiration.
- Wheel of Fortune mobile game: wheel, reveal, and phrase-solving inspiration.

Original side-game candidates: Cargo Shuffle, Boardwalk Words, Word Dice, Lucky Letter Wheel, and Bonus Blitz. The builder may consolidate these after testing. Canon PRINT is excluded.

## 5. Shared slot platform

Support 3x3, 3x5, and 5x5 grids. Rotation changes presentation only, never a committed outcome. Winning patterns are visibly highlighted.

Keep story points, virtual credits, bonus charge, and Spin Tickets separate. Misses may advance story and bonus charge; they never remove banked progression. Zero credits cannot strand the player.

Provide Easy Win, Super Bonus, Casino Real Feel, and Free Play presets. Match behavior, bonus intensity, and credit risk are separate controls. Changes apply beginning with the next round. Scoring and probabilities require explicit rules and offline simulation before acceptance.

Commit every outcome before presentation. Reopening restores the same round and settles each award exactly once. Reloading cannot reroll or farm staged surprises.

## 6. World and story

The player explores the ship, enters casinos, approaches a cabinet, plays full-screen, and returns beside the same machine. Include Continue, discovered-casino fast travel, favorite-machine shortcuts, a discovery journal, and visible world changes after chapters.

Every story scene has interactive and passive paths that reach the same unlocks and ending. Jackpot luck never gates campaign completion.

## 7. Accessibility and tablet use

Target a low-end 2020-era Android tablet. Use large touch targets, readable type, clear contrast, restrained menus, straightforward recovery, and obvious navigation. Measure the physical target device before locking dimensions. Performance and save/update behavior are acceptance requirements.

## 8. Ecosystem integration

Boardwalk Bets consumes the shared ecosystem during development while remaining standalone at runtime.

- Storage Index supplies authoritative project identity and searchable context.
- Spawning Pool / Arbiter supplies controlled relationships for local authority or sensitive configuration; secrets never enter this repo.
- Oracle supplies coding and AI knowledge.
- Dark Swarm supplies bounded research when needed.
- Evolution Chamber produces or transforms original game visuals.
- Science Facility catalogues and reviews media evidence and exports path-free consumer manifests.
- Patch Probe applies deterministic reviewed changes where appropriate.
- Observatory measures model/resource usage and may advise model choice.

Integrations use documented contracts, degrade safely, and must not make the shipped tablet game dependent on development services.

## 9. Autonomous operating contract

The lead agent may select the engine implementation details, scene structure, save format, folder organization, testing framework, exact art workflow, animation timing, and tuning workflow. Godot 4 is the preferred starting point unless verified constraints justify another choice.

The agent must:

- research unfamiliar implementation details;
- reuse shared systems rather than duplicate their ownership;
- create original placeholders when final assets are unavailable;
- keep a dated decision log and current handoff;
- fix ordinary failures and continue;
- test once at the end of a coherent work session;
- avoid CI and GitHub Actions;
- stop only for spending, secrets, destructive data changes, deployment/public release, or a genuine product contradiction.

## 10. Delivery sequence

1. Register the project in shared indexing and establish the private repository locally.
2. Build an Android vertical slice: one explorable casino, two slot themes, saves, touch controls, and one bonus flow.
3. Validate layout, performance, interruption recovery, and signed install/update on the target tablet.
4. Lock the shared slot template and simulation/tuning workflow.
5. Author the campaign spine and theme roadmap.
6. Scale to at least 10 themes and their cabinet variants.
7. Add optional side games and Spin Tickets without gating the core game.
8. Complete content, accessibility, recovery, update testing, and final recipient polish.
9. Add Christmas presentation only after the normal game is accepted.

## 11. Acceptance

- At least 10 distinct slot themes are playable and clearly differentiated.
- Normal play, story progression, and ending remain possible at zero credits and without lucky wins.
- All supported grids/orientations preserve outcome rules.
- Continue restores ship location.
- Interrupted rounds, bonuses, and ticket rewards never disappear or duplicate.
- Signed updates retain saves.
- The target tablet remains readable, responsive, and easy to navigate.
- Runtime requires no development-service connection.
