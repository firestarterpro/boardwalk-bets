# Boardwalk Bets - Developer Build Artifact

Artifact version: 1.1, theme recovery finalized 2026-12-12
Authority: `docs/MASTER_PLAN.md`

## Mission

Build a private website-first casino-and-boardwalk adventure for Mom. Slots are the star. Support cached offline website play and versioned save export/import. Scale toward at least 10 themes and approximately 20 distinct playable cabinets, then package a personal Android app after compatibility, migration, signed-update, and tablet behavior are proven.

## Owner-selected core campaign families

1. America, Service, and Americana: America 250, tall ships, time capsule, military milestones, Route 66, and older history; remembrance is separate from jackpot comedy.
2. NASA / Space and Astronauts: Mission Control, crewed/uncrewed missions, Starliner return, Blue Ghost, Artemis II; distinguish announcements from completed events.
3. AI and Technology: prompts, portraits, video, sound, synthetic feeds, evolving tools; multiple cabinets allowed when mechanics are truly distinct.
4. General Sports and Dallas Cowboys: general competition plus an explicitly approved Cowboys/football-focused expansion.
5. Internet and Social Trends: human-interest stories, nostalgia, viral moments, collectibles, and trends; separate verified events from rumors.
6. Movies, Music, Television, and Games: broad entertainment family explicitly preserving Dolly Parton, country, and older stars.

Do not replace these with the earlier AI-generated themes Neon Junction, Treasure Reef, Moonlight Mesa, Dino After Dark, Signal from Sector 9, or The Midnight Mall. Those identities are idea-bank material only.

## Theme Development Standard

For each core cabinet implement:

`theme/reference -> symbols and patterns -> signature mechanic -> five escalating bonus tiers -> Tier 5 payoff -> story integration -> visible world change -> replay variation`

Each record must define the theme promise, recognizable symbols, pattern vocabulary, one board-relevant signature mechanic, all five tier triggers/actions/defaults/rewards/save states, story clue/item, completion change, shared versus custom production work, and simulation evidence.

Tall grids are functional: 3x5 and 5x5 must visibly create more eligible matching/pattern/modifier opportunities rather than simply adding decorative cells. Clearly highlight what matched, why it counted, and what it awarded.

## Immutable product requirements

- Website first; cached offline play; versioned save plus export/import.
- Approximately 20+ cabinets before Android packaging.
- Slots outrank story, exploration, side games, and infrastructure cleverness.
- Six core families, five bonus tiers each, 30 core tiers.
- 3x3, 3x5, and 5x5 in portrait and landscape.
- Outcome selected and persisted before animation.
- Story points, credits, bonus charge, and Spin Tickets remain separate.
- Story advances without wins; streaks accelerate charge; misses never remove banked progress.
- Rewards settle exactly once through close, reload, rotation, backgrounding, duplicate input, and network interruption.
- Story can finish at zero credits without lucky wins, wagers, jackpots, or word-game victories.
- No hidden pity odds, artificial near-misses, expiration pressure, disguised losses, or worn-out-machine logic.
- Boat/cruise-ship setting is canonical; train/terminal stories are superseded.
- No purchases, ads, real-money behavior, cash-out, public store, or CI/Actions.

## Adopted shared mechanic library

Use a small stable systems library and vary theme, presentation, order, and combinations:

- pick-and-reveal;
- reward wheel;
- selected/temporary scoring pattern;
- placed, expanded, or stretched wilds;
- Super Spins and chosen-symbol modifiers;
- cascades and tumbling symbols;
- choose-a-side drops;
- route/story choices;
- lucky shapes and diagonals;
- pattern-versus-wild decisions;
- themed tile/object/clue reveals;
- section boosters;
- restore-system reveals;
- charge-built or vault-style finales.

Required story items are guaranteed regardless of valid bonus choice. Expansion cabinets do not automatically inherit the full five-tier campaign scope.

## World and story contract

Continue restores exact world state. The player explores a top-down boardwalk/boat, enters venues, approaches placed cabinets, plays full-screen, and returns beside the same placement. Include collision, camera, foreground layers, doors, prompts, touch/keyboard controls, journal, discoveries, fast travel, favorites, safe fallbacks, and saved return context.

Each campaign chapter has an opening, ordinary-play objective, guaranteed reveal, completion beat, and permanent visible world change. It supports active choices and passive defaults with identical core unlocks and ending. Jackpot scenes are celebrations, not gates.

## Rewards and presets

- Story points: ordinary completed rounds advance story, including misses.
- Credits: free/nonredeemable rewards; zero cannot strand the player.
- Bonus charge: banked tier progress; streaks accelerate/grow it; misses may reset the multiplier but not banked progress.
- Spin Tickets: optional word-game rewards for special spins.

Presets are Easy Win, Super Bonus, Casino Real Feel, and Free Play. Store match behavior, bonus intensity, and credit risk separately. Apply changes only to future rounds.

## Graphics Contract

Logical cabinet canvas: 1280x800. Tile: 64x64. Character frame: 64x96. Character sheet: 512x384. Portrait: 512x512. World cabinet: 128x192 with 96x48 footprint. Symbol master: 256x256, runtime reference 128x128. Topper: 1024x192. Theme art: 512x512. Bonus overlay: 1280x800. Large bonus art: 1024x1024. Story art: 960x540.

Anchors: `topper_center`, `reel_window`, `character_anchor`, `bonus_overlay`, `primary_control`, `story_panel`.

Do not bake buttons, changing text, outcomes, values, meters, or win highlights into art. Strip guide layers. Record focal point, crop/scale behavior, variants, intended slot, and provenance.

## Engine decision gate

Compare candidate stacks against website-first delivery, offline caching, export/import, responsive slot UI, top-down 2D world systems, deterministic recovery, data-driven 20+ cabinet expansion, Android packaging/signed updates, modest-tablet performance, and private maintainability. Record evidence and rejected choices before locking a stack.

## First implementation slice

Deliver one boardwalk/boat area, one casino, two substantially different owner-selected-theme cabinets, approach/play/return flow, touch and keyboard movement, versioned save, export/import, cached offline relaunch, deterministic committed outcomes, exactly-once awards, one representative escalating bonus flow, and probability/recovery simulation.

## Cabinet definition schema

Every cabinet documents identity/family/status, references and exclusions, all supported grids, symbols and weights, patterns and overlaps, wild/scatter behavior, worked scoring, all reward systems, streak rules, stable IDs, five tiers when core, story paths and guaranteed items, presentation/reduced motion, world placements/return context, save phases, recovery, update compatibility, and acceptance evidence.

## AI autonomy and source discipline

AI fills gaps rather than rewriting owner decisions. It may invent exact values, payout tables, cabinet names inside approved families, expansion themes, cast/dialogue, art details, implementation structure, and simulation-based tuning.

Label recovered material as OWNER-LOCKED, AI-PROPOSED / ADOPTED, IDEA BANK, or SUPERSEDED. Never present an AI proposal as the owner's original decision without direct approval evidence.

## Definition of done

Website phase: private launch, cached offline play, export/import, version-compatible saves, complete exploration loop, reliable settlement/recovery, accessible responsive play, six fully developed core cabinets/30 tiers, at least 10 themes direction, and catalog scaling toward 20+ cabinets.

Android phase: approximately 20+ distinct cabinets, tested migration/recovery, personal signed installation and updates preserving progress, acceptable target-tablet performance, and no dependency on a public store or development service.
