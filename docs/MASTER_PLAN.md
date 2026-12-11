# Boardwalk Bets - Authoritative Master Plan

Status: approved rebuilt baseline, 2026-12-06. This document supersedes the compressed 2026-12-06 plan while preserving approved material from the earlier Master Game Plan and Master Production Plan v3.

## 1. Layman's summary

Boardwalk Bets is a private casino-and-boardwalk adventure made for Mom. She explores a colorful waterfront and cruise-ship world, enters casinos, discovers physical slot cabinets, and opens each cabinet as a full-screen game. Slots are the main attraction. Story, exploration, characters, word games, prizes, and surprises support the slots rather than compete with them.

The first release path is a private website. It must support cached offline play plus save export/import. Around 20 or more distinct playable slot cabinets, the project advances to a personal Android app, without a public store release. AI completes the unfinished content and implementation, but it must preserve the owner's specific themes, winning systems, story backbone, art contract, and exclusions.

## 2. Locked release plan

1. Build and privately test the website first.
2. The website supports cached offline play after required assets have loaded.
3. Website saves are versioned and support local export/import for recovery and migration.
4. Build toward approximately 20 distinct playable slot cabinets. Grid sizes, presets, bonus rounds, minigames, and alternate stories do not count as extra cabinets.
5. At approximately 20 or more cabinets, package a personal Android app after save migration and signed-update behavior are proven.
6. No public distribution, app-store listing, advertising, real-money wager, paid credit, cash-out, or payment collection.
7. Preserve the surprise. Mom is not the cabinet-by-cabinet development tester.

## 3. Product priorities

1. Mom's enjoyment of the slot machines.
2. A polished, readable, generous casino experience.
3. Exploration, discovery, characters, and story.
4. Optional word and puzzle activities.
5. Technical sophistication only where it improves the experience.

Use Quick Hit Casino Slots as the strongest feel reference for anticipation, clear feature progress, energetic bonuses, and celebratory payoff. Cash Tornado is a secondary casino-energy reference. Never copy proprietary names, art, audio, text, layouts, or assets.

## 4. World and core loop

Core loop:

Continue -> restore saved location and pending state -> explore the boardwalk/boat -> enter a casino -> approach a physical machine -> see title and Play prompt -> open its dedicated full-screen cabinet -> play rounds and earn rewards/progress -> close -> return beside the same machine and facing when valid -> unlock discoveries, bonuses, areas, and story.

Cleared cabinets remain replayable. Clearing a cabinet can narratively mean beating its challenge or cleaning it out, but it never makes future spins secretly easier or harder.

World requirements:

- Pokemon-style top-down exploration as a navigation reference only; no combat or creature collection.
- Waterfront/boat world connecting casinos, attractions, shops, word-game destinations, and boat access.
- Distinct venue exteriors, signs, entrances, interiors, staff, decorations, and placed machines.
- Four-direction avatar movement, smooth motion, following camera, collision, doors, indoor/outdoor transitions, interaction prompts, and foreground layering.
- Keyboard and touch input for the website; touch-first layout for the eventual tablet app.
- Discovery journal with current objectives.
- Fast travel between discovered casinos.
- Favorite-machine shortcuts using the same cabinet implementation and state.
- Continue restores location, facing, return context, story, discoveries, credits, tickets, charge, and pending gameplay.
- Use a safe nearby fallback if a content update invalidates a saved map position.
- One venue may contain several cabinets; a cabinet may have multiple physical placements. Placement never creates a second copy of cabinet logic or progress.

## 5. Themes, cabinets, and catalog

Locked model:

- At least 10 distinct themes.
- Approximately 20 distinct playable slot cabinets before the Android packaging phase.
- Themes are content/mechanics families. Cabinets are playable representations of themes.
- One theme may support multiple cabinets, variants, reel sets, bonus structures, or stories.
- New cabinets must be meaningfully distinct, not simple recolors.

Named approved themes and reference pools:

1. America, Service, and Americana: America's 250th, tall ships, time capsule, Army/Navy/Marine milestones, Route 66, and older history. Remembrance remains separate from jackpot comedy.
2. NASA / Space and Astronauts: Mission Control, crewed and uncrewed missions, Starliner crew return, Blue Ghost, and Artemis II. Verify outcomes and dates; label announcements separately from completed events.
3. AI and Technology: prompts, portraits, video, sound, synthetic feeds, and what is worth keeping. A second AI cabinet is permitted when content supports it.
4. General Sports: championships, trades, and photo finishes.
5. Dallas Cowboys: a separate approved theme/cabinet family, not buried inside generic sports.
6. Internet and Social Trends: human-interest stories, collectibles, nostalgia, viral moments, with rumors distinguished from verified events.
7. Movies, Music, Television, and Games: recognizable performances, props, scenes, and game moments.
8. Dolly Parton / Country and Older Stars: explicitly preserved as named inspiration rather than generic entertainment filler.
9-10. AI selects at least two additional recipient-appropriate original themes and records the rationale.

Additional useful themes may expand the catalog toward 20 cabinets. Content is primarily U.S.-focused and excludes political, vulgar, and sexual material. Use named references rather than replacing every idea with generic cartoon substitutes, while keeping asset provenance and owner-managed rights decisions explicit.

## 6. Shared slot rules

All launch/core cabinet implementations support:

- 3x3 Classic, 3x5 Tower, and 5x5 Grand Tower, expressed as columns x rows.
- Portrait and landscape layouts.
- Rotation rearranges presentation but never changes the selected grid, committed outcome, board, payout, or earned bonus.
- Spin remains reachable without scrolling during normal play.
- Three in a row is the baseline match.
- Larger layouts may use displayed patterns, wilds, scatters, cascades, expanded symbols, and cabinet modifiers.
- Horizontal triples starting anywhere provide 3, 5, and 15 eligible horizontal positions for the three grids; these counts do not set hit rates.
- Define overlaps, wild substitution, multiple awards, award precedence, and worked examples before tuning.
- Select and persist the outcome before animation.
- Highlight winning cells, explain the matched pattern, and show the award.
- No artificial near-misses, expiration timers, forced slot autoplay for story progress, or celebration of a non-match as if it won.
- No hidden miss-compensation and no worn-out-machine odds. Independent base outcomes follow the selected explicit rules.

## 7. Rewards and prizes

Keep four systems separate:

1. Story points: every completed base round may advance chapters, including misses. Never spent or wagered.
2. Virtual credits: earned from matches, milestones, bonuses, jackpots, and word games. May support cosmetics or explicitly optional virtual wagers. Never purchasable, transferable, or redeemable. Free replenishment prevents a zero-balance dead end.
3. Bonus charge: banked progress toward themed bonus tiers. Qualifying streaks accelerate charge and may grow the displayed reward. A miss may end the streak multiplier but never wipes banked charge or earned tiers.
4. Spin Tickets: primarily earned through optional word activities and spent on special spins such as Super Spins, wild-boosted spins, or previewed scoring-pattern spins.

Mock credit bundles may parody microtransactions only if they clearly show they are free, collect no payment details, and never invoke a real checkout.

Presets:

- Easy Win: more frequent base matches with generally smaller awards.
- Super Bonus: shorter bonus paths and more access to special spins, boosters, and features.
- Casino Real Feel: less frequent base matches and wider payout variation under explicit independent rules.
- Free Play: no credits at risk; Easy Win odds are the provisional default.

Store match profile, bonus intensity, and credit-risk/stake behavior separately. Changes apply only to future rounds, never a committed round or earned bonus. Final weights, payout tables, thresholds, prize values, and ticket costs are AI/developer completion work and require mathematical simulation.

## 8. Core campaign and 30-tier backbone

The campaign backbone contains six core cabinet families with five themed bonus tiers each, for 30 core bonus tiers. The 10+ theme direction expands the catalog but does not erase this backbone.

Each core cabinet has:

- distinctive topper and match identity;
- five escalating bonus tiers;
- a mixture of pick-and-reveal, pattern changes, reel modifiers, wilds, cascades, wheels, route choices, and thematic mini-scenes;
- replay variation without changing what the controls mean;
- guaranteed required story items regardless of a player's choice;
- a Tier 5 major payoff that never gates the ending.

Preserved mechanic library for adapting to final themes:

- lit-row extra credits;
- choose a scoring pattern;
- place or expand a wild;
- wheel-based credits or decoration rewards;
- charge-built payout plus Super Spin;
- pick-an-object rewards;
- cascading matches and cascading vault finales;
- choose-a-side extra drops;
- recovery-route choices;
- diagonal-pattern activation;
- pattern-versus-wild choices;
- reveal tiles or supply crates;
- section-based wild boosters;
- signal-pattern reveals;
- vertically stretched wilds;
- chosen-symbol Super Spin modifiers;
- restore lights to reveal wilds.

AI maps, evolves, and tunes these mechanics for NASA, Cowboys, Dolly, Americana, and remaining themes rather than discarding them.

## 9. Story blueprint

AI writes the final names, cast, dialogue, room order, details, and finale while preserving this mystery spine:

1. Invitation: a host welcomes Mom and a signal/departure display fails; restoring it opens the first passage.
2. Missing marker: recovered evidence contradicts the displayed route.
3. False route: a relit beacon shows the route was deliberately diverted.
4. Transmitter: a rescue/recovery bonus reveals the message-sending device.
5. Reply: a chosen contact decodes the distress call and identifies the closed section; the contact may return.
6. Finale: clues lead to the missing crew member, reveal the motive, restore the route, and leave all cabinets replayable.

Every required scene has an active path with choices and a passive/default path reaching the same core unlocks and ending. Choices may change dialogue, details, contacts, and optional events. Jackpot luck, winning streaks, wagers, and word-game victory never gate campaign completion. Completing chapters visibly changes the world.

## 10. Word and puzzle activities

Optional inspiration pool:

- Unblock Me -> Cargo Shuffle sliding/spatial puzzle.
- Wordscapes -> Boardwalk Words letter-link activity.
- Wordzee -> Word Dice.
- Wheel of Fortune-style reveal play -> Lucky Letter Wheel.
- Wordle-like and crossword-tile concepts remain candidate references.

Word activities are world destinations/interactions with their own rules template and reward adapter. They never use slot grids or count as cabinets. They provide no-cost paths to credits and/or Spin Tickets. Optional virtual-credit wager modes must be clearly selected and never gate standard rewards, story, slots, or free play. Multiplayer is outside required scope.

## 11. Save, recovery, offline, and updates

- Use versioned content definitions and save formats with stable cabinet, round, award, placement, and story IDs.
- Persist committed round and pending-feature state before presentation.
- Reopening restores the same round or feature and settles each award exactly once.
- Rotation, backgrounding, closing, network loss, duplicate input, or returning through a shortcut never rerolls or double-posts an award.
- Website supports cached offline play after necessary assets load.
- Website supports save export/import for recovery and migration.
- Test fresh saves and existing saves through content updates.
- Define temporary network-loss behavior even when running from cached content.
- Android packaging begins around 20+ cabinets only after save migration and signed-update preservation are verified.

Staged fake glitches may reveal only an already-earned bonus. They must never resemble payment trouble, lost saves, or a repair task, and cannot be farmed by refresh. A real-fault make-good remains optional and requires a separate qualifying-incident rule.

## 12. UI, accessibility, and graphics contract

Logical game/cabinet canvas: 1280x800, 16:10.

World art:

- Tile: 64x64.
- Character frame: 64x96 transparent PNG.
- Character sheet: 512x384, 8 frames x 4 directions (down, left, right, up).
- Character collision footprint: 40x28 around the feet.
- Ground-contact anchor: bottom-center between the feet.
- Portrait: 512x512.
- World cabinet: 128x192 with 96x48 footprint.

Cabinet art:

- Symbol master: 256x256 transparent PNG; runtime reference 128x128.
- Topper: 1024x192.
- Theme/feature art: 512x512.
- Bonus overlay: 1280x800.
- Large bonus illustration: 1024x1024.
- Story illustration: 960x540.
- Button/icon masters: up to 256x256.
- Standard VFX sprite: 128x128.

Required cabinet anchors:

- topper_center
- reel_window
- character_anchor
- bonus_overlay
- primary_control
- story_panel

Buttons, live text, dynamic values, reel outcomes, and win highlights remain engine/UI elements and are never baked into the artwork. Guides, dots, centerlines, safe zones, and bounds live on non-exported layers. Asset manifests record file, intended slot, focal point, ground/contact anchor where applicable, scale/crop rules, variants, and provenance.

Provide large touch targets, readable text, clear contrast, mute/volume controls, and reduced-motion behavior. Validate character readability, collision, foreground layering, cabinet recognition, all three grids, and tap comfort before mass-producing assets.

## 13. Engine and implementation decision

The engine and stack are deliberately not locked. Do not assume Godot, React/TypeScript/Vite, GDevelop, Flutter/Flame, or any recovered proposal is automatically correct.

Before selection, run a compatibility decision against:

- website-first delivery;
- cached offline browser play;
- save export/import;
- responsive portrait/landscape slot UI;
- top-down world navigation, collision, camera, foreground layers, and touch controls;
- deterministic committed outcomes and exactly-once rewards;
- data-driven expansion toward 20+ cabinets;
- eventual personal Android packaging and signed updates;
- modest 2020-era tablet performance;
- local/private deployment and maintainability.

Record the decision, rejected alternatives, evidence, and migration implications before implementation locks the project to a stack.

## 14. Cabinet production record

Every cabinet definition includes:

1. Identity: stable ID, title, theme/category, core/expansion status, promise, references, factual checks, exclusions, dependencies.
2. Rules: supported grids, eligible patterns, symbols, weights/generation, wilds/scatters, overlap policy, award precedence, and worked examples.
3. Rewards: credits, story points, charge, streak rules, ticket eligibility, zero-credit behavior, stable award IDs.
4. Bonus ladder: trigger, player action, passive/default path, reward, streak effect, saved state, assets, and acceptance for each tier.
5. Story: opening, objectives, choices, defaults, guaranteed items, completion, and world changes.
6. Presentation: orientations, topper, anchors, symbols, audio, animation, readable controls, and reduced-motion equivalent.
7. World integration: placement IDs, prompts, venues, unlocks, favorite launch, return context, shared state across placements.
8. Reliability: round phases, committed outcomes, save version, recovery, settlement, duplicate input, update compatibility, evidence.

## 15. Autonomous-build contract

AI/developer authority applies to gaps, not to replacing approved decisions.

AI may autonomously complete:

- exact prize values and probabilities;
- payout tables and symbol weights;
- final cabinet names and remaining themes;
- cast, dialogue, scenes, and visual details within the story spine;
- theme-specific combinations of preserved mechanics;
- code organization, scene/component structure, data formats, and tests;
- placeholder art and replaceable production assets;
- tuning through simulations and representative play.

AI must preserve the named themes, slot-first priority, reward separation, six-core/30-tier backbone, story spine, grid rules, recovery rules, website-first path, cached offline play, save export/import, 20+ Android transition, graphics contract, and scope exclusions.

Stop only for spending, secrets, destructive data changes, public deployment/distribution, or a genuine product contradiction. Do not trigger GitHub Actions/CI.

## 16. Scope exclusions and optional concepts

Not automatically approved:

- combat or creature collection;
- character stats or equipment;
- extensive inventories or shopping systems;
- clothing, decorations, or souvenir collections;
- extra currencies;
- online multiplayer;
- bespoke animation/audio for every bonus tier;
- shared scrapbook;
- real-money behavior of any kind.

Preserved but optional concepts:

- Boardwalk Press;
- Deck-to-Deck Relay;
- Wordroom Blueprint;
- Same Board, Different Rules;
- The Bonus That Took the Scenic Route;
- real-fault make-good.

Optional concepts add no required scope until explicitly selected.

## 17. Delivery order

1. Confirm this plan and create canonical records for themes, cabinets, bonuses, stories, venues, placements, assets, and saves.
2. Perform engine/stack compatibility evaluation and record the decision.
3. Build a website vertical slice: boardwalk/boat area, one casino, two substantially different cabinets, touch/keyboard movement, save/export/import, cached offline launch, one five-tier-compatible bonus flow, deterministic recovery.
4. Validate outside -> casino -> machine -> play -> exit -> outside -> reload, including exact return location and pending rewards.
5. Lock the shared cabinet/reward/save contracts and simulation tooling.
6. Author the campaign and complete the six-core/30-tier plan using final named themes.
7. Scale to at least 10 themes and approximately 20 cabinets.
8. Add selected word/puzzle activities and Spin Ticket integrations.
9. Finish website accessibility, offline caching, update compatibility, recovery, and private access.
10. At 20+ cabinets, validate Android packaging, migration, signed installation, signed updates, and tablet performance.
11. Add Christmas/gift presentation only after the normal game is stable.

## 18. Acceptance

The website phase is accepted when:

- the private website launches and caches required play assets;
- cached offline play works as defined;
- saves are versioned and export/import works;
- exploration, cabinet launch, exact return, favorites, journal, and fast travel work;
- all supported grids and orientations preserve outcomes;
- reduced motion, mute, keyboard, and touch paths work;
- both active and passive story paths can finish with zero credits and no lucky wins;
- interrupted spins, bonuses, ticket use, payouts, rotation, backgrounding, and temporary network loss cause no lost or duplicate rewards;
- existing saves survive content updates;
- at least 10 themes remain the minimum catalog direction and cabinet production is scaling toward 20+.

The Android phase is accepted when:

- around 20+ distinct cabinets are present;
- website-to-app recovery/migration behavior is defined and tested;
- the personal Android build installs and signed updates preserve progress;
- the target tablet remains responsive, readable, and easy to navigate;
- no runtime development-service connection or public store is required.

## 19. Evidence and progress

Track completion as accepted baseline effort points divided by the current baseline total. Use 1, 2, 3, 5, 8 estimates for verifiable leaf tasks. Shared systems count once. Cabinet-specific work counts per cabinet. Optional work is excluded until approved. Adding approved scope may lower the percentage. Every accepted item records evidence rather than subjective percent-done claims.
