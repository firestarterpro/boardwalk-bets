# Boardwalk Bets - Authoritative Master Plan

Status: owner-approved recovered baseline, 2026-12-12. This document supersedes earlier compressed plans and AI-generated placeholder theme rosters.

## 1. Product and release path

Boardwalk Bets is a private, noncommercial casino-and-boardwalk adventure made for Mom. She explores a colorful waterfront and cruise-ship world, enters casinos, discovers physical slot cabinets, and opens each cabinet as a full-screen game. Slots are the main attraction. Story, exploration, characters, word games, prizes, and surprises support the slots rather than displace them.

Release path:

1. Build and privately test the website first.
2. Support cached offline website play after required assets load.
3. Use versioned saves with export/import for recovery and migration.
4. Scale toward approximately 20 distinct playable slot cabinets. Grid sizes, presets, bonus rounds, minigames, and alternate stories do not count as separate cabinets.
5. Package a personal Android app around 20+ cabinets after migration, signed updates, compatibility, and target-tablet behavior are proven.
6. No public store, advertising, purchases, real-money wagers, cash-out, payment collection, or paid credits.
7. Preserve the surprise. Mom is not the cabinet-by-cabinet development tester.

## 2. Product priorities

1. Mom's enjoyment of the slot machines.
2. Polished, readable, generous casino play.
3. Exploration, discovery, characters, and story.
4. Optional word and puzzle activities.
5. Architecture only where it improves the experience.

Quick Hit Casino Slots is a feel reference for anticipation, clear feature progress, energetic bonuses, and celebratory payoff. It is not a source for copied proprietary content.

## 3. World and core loop

Continue -> restore location and pending state -> explore the boardwalk/boat -> enter a casino -> approach a physical cabinet -> open its full-screen game -> play and earn rewards/progress -> close -> return beside the same placement -> unlock discoveries, bonuses, areas, and story.

Requirements:

- Top-down exploration with movement, collision, camera, doors, prompts, foreground layers, and indoor/outdoor transitions.
- Keyboard and touch website controls; touch-first eventual tablet layout.
- Journal/objectives, discoveries, fast travel, and favorite-machine shortcuts.
- Cleared cabinets remain replayable.
- Chapter completion visibly changes the boat and opens somewhere new.
- Continue restores location, facing, return context, story, discoveries, credits, tickets, charge, and pending gameplay.
- A content update uses a safe nearby fallback if a saved world position becomes invalid.
- A cabinet may have multiple physical placements without duplicating its logic or progress.
- The narrative may say a machine was cleaned out, but past outcomes never make future base spins secretly due, hot, or cold.

## 4. Owner-selected theme families

These are owner-selected directions. They must not be replaced by AI-generated placeholder themes.

1. **America, Service, and Americana**
   - America's 250th, tall ships, time capsule, military milestones, Route 66, and older American history.
   - Service and remembrance remain respectful and separate from jackpot comedy.

2. **NASA / Space and Astronauts**
   - Mission Control, crewed and uncrewed missions, Starliner crew return, Blue Ghost, and Artemis II.
   - Verify outcomes and dates; distinguish announcements from completed events.

3. **AI and Technology**
   - Prompts, portraits, video, sound, synthetic feeds, evolving tools, and what is worth preserving.
   - The family may support more than one cabinet when the material justifies distinct mechanics.

4. **General Sports and Dallas Cowboys**
   - General sports includes championships, trades, races, photo finishes, and other memorable competition.
   - Dallas Cowboys/football is an explicitly approved focused expansion, not disposable generic filler.

5. **Internet and Social Trends**
   - Human-interest stories, collectibles, nostalgia, viral moments, internet behavior, and recognizable social trends.
   - Distinguish verified events from rumors and invented claims.

6. **Movies, Music, Television, and Games**
   - Recognizable performances, props, scenes, music, television, games, and entertainment moments.
   - Dolly Parton, country music, and older stars are explicitly preserved named directions inside this family and may justify dedicated cabinets.

Catalog model:

- These six are the core campaign families.
- A theme family may support multiple cabinets, variants, reel sets, bonus structures, or stories.
- Target at least 10 distinct themes and approximately 20 distinct cabinets before Android packaging.
- New cabinets must be meaningfully distinct, not recolors.
- Additional themes are allowed, but AI fills gaps rather than replacing these approved directions.
- Content is primarily U.S.-focused and excludes political, vulgar, and sexual material.

## 5. Theme Development Standard

Each core campaign cabinet is developed through the same complete design chain:

**theme/reference -> symbol and pattern vocabulary -> signature mechanic -> five escalating themed bonus tiers -> Tier 5 jackpot/celebration -> story integration -> visible world change -> replay variation**

Required cabinet development:

1. **Theme promise:** why this subject is recognizable and worth playing.
2. **Symbol/pattern language:** themed symbols, winning shapes, wild/scatter behavior, and readable pattern names.
3. **Signature mechanic:** at least one rule that changes how the player reads or interacts with the board, not merely the cabinet skin.
4. **Five-tier bonus ladder:** each tier states its trigger, player action, passive/default path, award, streak/charge effect, saved state, and presentation.
5. **Tier 5 payoff:** a major themed jackpot or celebration that is rewarding but never required to finish the campaign.
6. **Story role:** opening, objective, guaranteed clue/item, completion beat, and permanent world change.
7. **Replay variation:** content can vary without forcing the player to relearn the controls.
8. **Production mapping:** identify reused systems versus genuinely custom code, art, animation, UI, and audio.
9. **Simulation/tuning:** finalize odds, thresholds, overlaps, and awards only after mathematical simulation and recovery tests.

Tall-grid philosophy:

- 3x5 and 5x5 are not cosmetic enlargements. They provide visible space for more eligible matches, themed patterns, modifiers, wild behavior, and combinations.
- Every win must clearly show what matched, why it counted, and what it awarded.
- More cells do not automatically imply a particular hit rate; symbol generation and scoring rules determine probability.

## 6. Shared slot rules

All core cabinets support:

- 3x3 Classic, 3x5 Tower, and 5x5 Grand Tower, expressed as columns x rows.
- Portrait and landscape layouts.
- Rotation changes presentation only, never the committed board, rules, payout, or earned bonus.
- Spin remains reachable without scrolling during normal play.
- Three in a row is the baseline match.
- Larger layouts may add displayed patterns, wilds, scatters, cascades, expanded symbols, and themed modifiers.
- Overlaps, wild substitution, multiple awards, award precedence, and worked examples are defined before tuning.
- The result is selected and persisted before animation.
- No artificial near-misses, expiration pressure, disguised losses, hidden pity odds, or worn-out-machine math.

## 7. Rewards, progression, presets, and tickets

Keep four systems separate:

1. **Story points:** ordinary completed rounds advance chapters, including misses. Never spent or wagered.
2. **Virtual credits:** earned from matches, milestones, bonuses, jackpots, and word games. Never purchasable, transferable, or redeemable. Optional bounded prize-shop purchases spend virtual credits only without affecting story points, bonus charge, or Spin Tickets. Zero balance cannot strand the player.
3. **Bonus charge:** banked progress through the five-tier cabinet ladder. Qualifying streaks accelerate charge and may grow the displayed reward. A miss may end the streak multiplier but never removes banked charge or earned tiers.
4. **Spin Tickets:** primarily earned through optional word activities and redeemed for special spins such as Super Spins, wild-boosted spins, or previewed-pattern spins.

Presets:

- Easy Win: more frequent base matches with generally smaller awards.
- Super Bonus: shorter paths to bonus features and special spins.
- Casino Real Feel: less frequent base matches and wider award variation under explicit independent rules.
- Free Play: no credits at risk; match profile remains independently selectable.

Match profile, bonus intensity, and credit-risk behavior are separate settings. Changes apply only to future rounds.

## 8. Six-core / 30-tier campaign backbone

The six core theme families receive five themed bonus tiers each, establishing a 30-tier campaign backbone. This architecture is approved; the individual tier content remains theme-design work until documented and accepted.

Recommended reusable mechanic library, adopted as implementation guidance:

- pick-and-reveal;
- reward wheel;
- chosen or temporary scoring pattern;
- placed, expanded, or stretched wild;
- Super Spin and chosen-symbol modifier;
- cascades/tumbling symbols;
- choose-a-side extra drops;
- route or story choice;
- diagonal/lucky-shape activation;
- pattern-versus-wild choice;
- reveal tiles, crates, signals, records, clues, or other themed objects;
- section-based boosters;
- restore-lights or restore-system reveals;
- charge-built payout or vault-style finale.

Usage rules:

- Reuse stable controls and reward logic while changing the themed objects, audiovisual treatment, narrative meaning, and selected combinations.
- Guaranteed story items appear regardless of which valid option is selected.
- Core campaign cabinets use the full five-tier treatment.
- Expansion cabinets do not automatically require five tiers or a full story chapter; their scope depends on their purpose.

The AI-suggested identities **Neon Junction, Treasure Reef, Moonlight Mesa, Dino After Dark, Signal from Sector 9, and The Midnight Mall** are not canonical themes. Their useful mechanics may be adapted through the mechanic library without carrying forward those names or settings.

## 9. Story contract

The boat/cruise-ship setting is canonical. Earlier train/terminal stories are historical scaffolding only.

The final campaign must:

- connect the six core cabinets through one coherent boat/boardwalk progression;
- give each chapter an opening, ordinary-play objective, guaranteed reveal, completion beat, and visible permanent world change;
- provide active choices and a passive/default route reaching the same core unlocks and ending;
- allow choices to affect dialogue, clues, contacts, optional scenes, or replay details;
- keep jackpot celebrations separate from required story progression;
- remain finishable with zero credits, no lucky wins, no wagers, and no word-game victories;
- leave cleared cabinets available for replay.

Earlier AI-generated mystery beats may be mined for ideas, but no train-based plot or placeholder cabinet story overrides the boat premise or owner-selected themes.

## 10. Word and puzzle activities

Word and puzzle games are optional world destinations, never requirements for slots or the ending. Candidate inspirations include letter-link, Wordle-like, crossword-tile, sliding/spatial, word-dice, and letter-reveal games.

They may award credits and Spin Tickets. Optional virtual-credit modes must be clearly selected and cannot gate standard rewards, story, slots, or free play. Multiplayer is outside required scope.

## 11. Save, recovery, offline, and updates

- Use versioned content and save formats with stable cabinet, round, award, placement, story, and asset IDs.
- Persist each committed round and pending feature before presentation.
- Reopening restores the same result and settles each award exactly once.
- Rotation, backgrounding, closing, network loss, duplicate input, and shortcuts never reroll or double-post an award.
- Website supports cached offline play after required assets load.
- Website supports export/import for recovery and migration.
- Existing saves must survive content updates.
- Staged fake glitches may reveal only an already-earned bonus, must not resemble lost data or payment trouble, and cannot be farmed by reload.
- A real-fault make-good remains optional and requires a distinct qualifying-incident rule.

## 12. Graphics and accessibility contract

Logical cabinet canvas: 1280x800, 16:10.

Core asset references:

- Tile: 64x64.
- Character frame: 64x96 transparent PNG.
- Character sheet: 512x384, 8 frames x 4 directions.
- Portrait: 512x512.
- World cabinet: 128x192 with 96x48 footprint.
- Symbol master: 256x256; runtime reference 128x128.
- Topper: 1024x192.
- Theme/feature art: 512x512.
- Bonus overlay: 1280x800.
- Large bonus illustration: 1024x1024.
- Story illustration: 960x540.

Required anchors: `topper_center`, `reel_window`, `character_anchor`, `bonus_overlay`, `primary_control`, `story_panel`.

Buttons, live text, dynamic values, reel outcomes, meters, fight announcements, and win highlights remain live UI and are not baked into artwork. Guides, dots, centerlines, safe zones, and bounds are non-exported production layers. Provide readable text, large differentiated touch targets, contrast, mute/volume controls, and reduced-motion behavior.

## 13. Engine and implementation decision

The engine/stack is not assumed. Compare candidates against website-first delivery, cached offline browser play, export/import, responsive portrait/landscape slot UI, top-down world systems, deterministic recovery, data-driven 20+ cabinet scaling, eventual Android packaging/signed updates, modest-tablet performance, and private maintainability.

Record the decision and rejected alternatives before implementation locks the project to a stack.

## 14. Cabinet production record

Every cabinet definition records:

1. Identity, family, core/expansion status, promise, references, exclusions, dependencies.
2. Symbols, supported grids, eligible patterns, generation/weights, wilds/scatters, overlaps, award precedence, worked examples.
3. Credits, story points, charge, streak rules, ticket eligibility, zero-credit behavior, stable award IDs.
4. Bonus tiers or expansion scope, including triggers, actions, defaults, rewards, saved state, assets, and acceptance.
5. Story opening, objectives, choices, guaranteed items, completion, and world changes.
6. Orientations, topper, anchors, symbols, UI, audio, animation, and reduced-motion equivalent.
7. Placements, prompts, venues, unlocks, favorite launch, and return context.
8. Round phases, save version, recovery, settlement, duplicate-input behavior, update compatibility, and evidence.

## 15. AI authority and provenance

AI fills gaps; it does not replace owner decisions.

AI may complete exact values, payout tables, cabinet names within approved families, new expansion themes, cast/dialogue, art details, implementation structure, and simulation-based tuning.

Source labels for recovered planning:

- **OWNER-LOCKED:** directly stated or later explicitly approved by the owner.
- **AI-PROPOSED / ADOPTED:** an AI proposal the owner has now approved as useful guidance.
- **IDEA BANK:** potentially useful, not canonical or required.
- **SUPERSEDED:** historical material that must not direct current work.

The six owner-selected theme families, tall-grid philosophy, five-tier core structure, separated reward systems, story progression guarantees, release path, recovery rules, and boat setting are OWNER-LOCKED.

The reusable bonus-mechanic library, guaranteed required-story-item rule, reuse-controls/change-content principle, and reduced expansion-cabinet scope are AI-PROPOSED / ADOPTED.

The six earlier placeholder themes and train/terminal story are IDEA BANK or SUPERSEDED, not canonical.

## 16. Delivery order

1. Maintain canonical theme, cabinet, bonus, story, venue, placement, asset, and save records.
2. Complete the engine/stack compatibility decision.
3. Build a website vertical slice with one boardwalk/boat area, one casino, two substantially different owner-selected-theme cabinets, touch/keyboard controls, committed outcomes, exact recovery, versioned saves, export/import, cached offline relaunch, and representative escalating bonus flow.
4. Validate outside -> casino -> machine -> play -> reward -> exit -> return -> reload.
5. Lock shared cabinet/reward/save contracts and simulation tooling.
6. Complete the six core cabinet records and all 30 themed bonus tiers.
7. Scale to at least 10 themes and approximately 20 distinct cabinets.
8. Add selected word/puzzle activities and Spin Ticket integrations.
9. Finish accessibility, caching, updates, recovery, and private access.
10. At 20+ cabinets, validate Android packaging, migration, signed installation/updates, and tablet performance.
11. Add the Christmas/gift presentation after the normal game is stable.

## 17. Acceptance

Website phase requires private launch, cached offline play, versioned saves, export/import, full exploration/cabinet/return loop, all supported grids/orientations, keyboard/touch, reduced motion, active/passive story completion without lucky wins, exactly-once settlement, update-compatible saves, at least 10 theme direction, and progress toward 20 cabinets.

Android phase requires approximately 20+ distinct cabinets, tested migration/recovery, personal signed installation and updates preserving progress, acceptable target-tablet performance, and no runtime development-service or public-store dependency.

## 18. Evidence and progress

Track accepted work with recorded evidence. Shared systems count once; cabinet-specific work counts per cabinet. Optional work is excluded until approved. Adding approved scope may lower the percentage. Do not claim completion from subjective percentages alone. Effort-point tracking uses `1, 2, 3, 5, 8` estimates for verifiable leaf tasks.

---

## 19. Audit Reconciliations & Canonical Clarifications (2026-12-12)

- **Family, Theme, and Cabinet Model:**
  - **6 Owner-Locked Core Families** (each with one designated core cabinet carrying a 5-tier interactive bonus ladder): `harbor` (America/Service/Americana), `mission` (NASA/Space), `signal` (AI/Tech), `starboard` (General Sports), `internet` (Internet/Social Trends), `entertainment` (Movies/Music/TV/Games).
  - **10 Total Themes:** the 6 core families + **Dallas Cowboys** (`owner-locked-expansion` of Sports: `sunday`, `rivalry`) + **Dolly Parton / Country & Older Stars** (`owner-locked-expansion` of Entertainment: `starlight`, `radio`) + **Seaside Garden** (`ai-original-provisional`: `garden`, `butterfly`) + **Great American Road Trip** (`ai-original-provisional`: `roadtrip`, `motel`).
  - **20 Playable Cabinets:** 6 core + 14 expansion.
- **Re-Adopted Boat Mystery Spine:** 1. Invitation / Departure Display -> 2. Missing Marker -> 3. False Route / Relit Beacon -> 4. Playable Transmitter Recovery -> 5. Radio Contact Reply -> 6. Observation Deck Finale.
- **Presets & Settings:** The 4 presets (`Easy Win`, `Super Bonus`, `Casino Real Feel`, `Free Play`) are bundles of 3 independently stored settings (`matchProfile`, `bonusIntensity`, `creditRisk`).
- **Spin Tickets & Zero-Credit Replenishment:** Spin Tickets are earned from optional word/puzzle activities (`Boardwalk Words`, `Lucky Letter Wheel`, `Cargo Shuffle`, `Word Dice`) and bonus-tier ticket rewards. At zero credits in virtual-bet mode, free credit replenishment prevents any dead end.
- **Slice vs Website Scope:** The vertical slice proves a representative 5-tier flow on two contrasting core cabinets (`mission` and `harbor`); full website acceptance includes all 6 core cabinets, 20 distinct cabinets, offline PWA caching, export/import, and recovery.
- **World & Sprite Reference Contract:** Character collision footprint is `40x28` around the feet with bottom-center ground-contact anchor; directional sprite sheet order is `down, left, right, up` (`512x384`, 8 frames x 4 directions).
- **Scope Exclusions & Optional Concepts (Updated 2026-12-23):** Optional **Funk Brawls** (`public/src/brawl/brawl.js`), an **extensive virtual-credit Pier Shopping District** (multi-stall boardwalk boutiques, cabin/speakeasy decorations, cosmetics, and collectible souvenirs using existing credits only), **Velvet Vault speakeasy slot placements & regal styling**, and a **professional casino Roulette UI** (standard emerald felt + regal Velvet Vault burgundy-velvet felt) are **OWNER-APPROVED** side experiences. None gate story completion, core slot play, or zero-credit recovery. Kung Fu Carl remains stationed beside the Velvet Vault door using his existing character art. Extensive RPG character stats, equipment economies, extra currencies, creature collection, online multiplayer, and real-money behavior remain excluded. Named real-world references retain explicit provenance/rights-review notes.
- **December 25 Milestone:** The 2026-12-14 pre-Christmas scope limitation remains historical; the December 23 Funk Brawls, UX, and pier-shop expansions are **not** automatically required before December 25.
- **AI Stop Conditions:** Stop only for spending money, adding/exposing secrets, destructive data loss, public deployment/distribution, merging to `main`, or physical hardware requirements.
- **December 25 Milestone:** Deliver the playable private website slice + Christmas gift reveal by Dec 25, with full catalog polish and personal Android packaging continuing after.
