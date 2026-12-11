# Boardwalk Bets - Developer Build Artifact

Artifact version: 1.0, rebuilt 2026-12-06
Authority: `docs/MASTER_PLAN.md`

## Mission

Build a private website-first casino-and-boardwalk adventure for Mom. Slots are the star. The website must support cached offline play and save export/import. Grow the catalog to at least 10 themes and approximately 20 distinct playable cabinets, then package a personal Android app after compatibility, migration, and signed-update behavior are proven.

## Product in plain English

Mom walks around a colorful boardwalk and boat, enters casinos, approaches machines, and opens each one as a full-screen slot game. She wins virtual credits, story progress, bonus charge, and special-spin tickets. Six core cabinet families deliver 30 escalating bonus tiers and a light mystery campaign. Word and puzzle games provide optional variety. There is no real money, advertising, cash-out, paid currency, public store, combat, or required multiplayer.

## Immutable product requirements

- Website first.
- Cached offline website play after required assets load.
- Versioned save plus export/import.
- Android packaging around 20+ distinct cabinets, not before compatibility and migration validation.
- At least 10 distinct themes; cabinets represent themes and may share theme families.
- Named themes preserved: Americana/service, NASA/space, AI/tech, general sports, Dallas Cowboys, Internet/social trends, movies/music/TV/games, Dolly Parton/country/older stars, plus at least two AI-selected appropriate themes.
- Slots outrank story, exploration, minigames, and architectural cleverness.
- Six core cabinet families, five bonus tiers each, 30 core tiers.
- 3x3, 3x5, and 5x5 grids in portrait and landscape.
- Three-in-a-row baseline with explicit pattern, overlap, wild, and award rules.
- Outcome selected and persisted before animation.
- Rewards settle exactly once through close, reload, rotation, backgrounding, and network interruption.
- Story can finish at zero credits without lucky wins.
- No hidden pity odds, artificial near-misses, expiration timers, or worn-out-machine logic.
- Engine/stack chosen only after documented compatibility evaluation.
- No GitHub Actions/CI.

## Required reward systems

- Story points: base rounds advance story, including misses; never spent.
- Credits: matches, milestones, bonuses, jackpots, word games; always free/nonredeemable; zero never strands the player.
- Bonus charge: banked tier progress; streaks accelerate/grow it; misses may reset multiplier but never erase banked progress.
- Spin Tickets: optional word-game rewards for Super Spins, wild boosts, or previewed scoring patterns.

Presets: Easy Win, Super Bonus, Casino Real Feel, Free Play. Store match profile, bonus intensity, and credit risk separately. Apply changes only to future rounds.

## Preserved winning-mechanic library

Use and evolve: lit-row awards, selected scoring patterns, placed/expanded wilds, reward wheels, charge-built payouts, Super Spins, pick-and-reveal prizes, cascades, vault finales, choose-a-side drops, route choices, diagonal patterns, pattern-versus-wild choices, reveal tiles/crates, section wild boosters, signal reveals, stretched wilds, chosen-symbol modifiers, and restore-lights wild reveals.

AI supplies the final values, odds, tables, combinations, theme mapping, and simulation evidence.

## Story spine

Invitation -> missing marker -> false route -> transmitter -> decoded reply -> missing-crew finale and restored route. AI writes final names, cast, dialogue, scenes, and details. Every required scene has active and passive/default paths with identical core unlocks and ending. Required story items appear regardless of choice. Tier 5 never gates the ending.

## World contract

Continue restores exact world state. The player explores a top-down boardwalk/boat, enters venues, approaches placed machines, plays full-screen, and returns beside the same placement. Include collision, camera, foreground layers, doors, prompts, touch/keyboard controls, journal, discoveries, fast travel, favorites, indoor/outdoor transitions, safe fallback positions, and version-compatible saved return context.

## Graphics Contract v1

- Logical canvas: 1280x800.
- Tile: 64x64.
- Character frame: 64x96.
- Character sheet: 512x384, 8x4 frames, rows down/left/right/up.
- Character collision: 40x28 at feet; anchor bottom-center.
- Portrait: 512x512.
- World cabinet: 128x192; footprint 96x48.
- Symbol master: 256x256; runtime reference 128x128.
- Topper: 1024x192.
- Theme art: 512x512.
- Bonus overlay: 1280x800.
- Large bonus art: 1024x1024.
- Story art: 960x540.
- Button/icon master: up to 256x256.
- VFX sprite: 128x128.

Anchors: `topper_center`, `reel_window`, `character_anchor`, `bonus_overlay`, `primary_control`, `story_panel`.

Do not bake buttons, changing text, outcomes, values, meters, or win highlights into art. Strip guide layers. Every asset manifest records focal point, crop/scale behavior, variants, intended slot, and provenance.

## Engine decision gate

Compare candidate stacks against website-first delivery, offline caching, save export/import, top-down 2D world systems, responsive slot UI, deterministic state recovery, data-driven 20+ cabinet expansion, Android packaging, signed updates, modest-tablet performance, and private maintainability. Record evidence and rejected choices before implementation locks in a stack.

## First implementation slice

Deliver one boardwalk/boat area, one casino, two substantially different cabinets, full approach/play/return flow, touch and keyboard movement, versioned save, export/import, cached offline relaunch, all grid/layout contracts represented or testable, deterministic committed outcomes, exactly-once awards, one representative escalating bonus flow, and offline probability simulation.

End-to-end proof:

outside -> enter casino -> approach machine -> play -> trigger/resolve reward -> exit -> return beside machine -> leave casino -> reload -> recover exact location, progress, credits, tickets, and pending state.

## Cabinet definition schema

Every cabinet must document identity, factual references, exclusions, supported grids, symbols, generation/weights, patterns, overlaps, wilds/scatters, worked scoring, rewards, streak rules, stable award IDs, five-tier ladder when core, story paths, guaranteed items, assets/audio/reduced motion, world placements, favorite launch, return behavior, save/recovery phases, update compatibility, and acceptance evidence.

## AI autonomy

AI completes gaps rather than rewriting owner decisions. It may invent final cabinet names, remaining themes, cast/dialogue, exact values, payout tables, art details, code structure, and tuning. It must preserve the named themes, core loop, rewards, mechanics library, mystery spine, 30-tier backbone, website/offline/export path, 20+ Android transition, graphics contract, and exclusions.

Stop only for spending, secrets, destructive data changes, public deployment/distribution, or a material product contradiction.

## Definition of done

Website phase: private website, cached offline play, export/import, version-compatible saves, complete exploration loop, reliable rewards/recovery, accessible responsive play, 10+ themes minimum, and catalog scaling toward 20+ cabinets.

Android phase: approximately 20+ distinct cabinets, tested migration/recovery, personal signed installation and updates preserving progress, acceptable performance on the target tablet, and no dependency on development services or a public store.
