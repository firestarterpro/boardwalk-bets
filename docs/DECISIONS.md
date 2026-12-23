# Decision log

## 2026-12-23 (addendum): Velvet Vault speakeasy, stationary Carl, professional roulette UI, and extensive pier shops

- **Kung Fu Carl:** Keep Carl permanently stationed beside the Velvet Vault west door in the Ship Corridor (no wide corridor patrol) and reuse his existing art; no new standalone Carl artwork is required.
- **Velvet Vault Speakeasy:** Place selected slot machines behind the Velvet Vault secret door with a **regal speakeasy presentation** (dark mahogany, burgundy velvet, brushed brass/gold trim), alongside the upgraded Velvet Vault roulette table.
- **Professional Roulette Gaming UI:** Replace the minimal Lucky Wheel modal with a full, professional casino roulette UI (large mahogany/brass wheel, ball animation honoring `reducedMotion`, felt betting grid for Red/Black, Odd/Even, Dozens, High/Low, and Straight numbers, recent-numbers marquee, free-spin/zero-credit safe play). Standard casinos use emerald felt; Velvet Vault uses regal burgundy-velvet & gold felt.
- **Extensive Pier Shop District:** Expand the Phase 2 pier shop beyond a small 9-item list into a richer multi-stall boardwalk shopping promenade leveraging the existing striped-awning storefronts on the Atlantic Boardwalk (Boutique Cosmetics, Cabin & Speakeasy Decor, Collectible Souvenirs, Showtime Keepsakes) — still spending existing virtual Bread only, with no new currency and no RPG stats.
- **Artwork Routing:** Split recommended AI art generation between **Gemini AI** (symmetric UI frames, roulette wheel/felt, crisp item icon grids) and **Meta AI** (wide atmospheric room/shop/stage backdrops). See `docs/META_AI_ASSET_PROMPTS.md`.

## 2026-12-23: owner-approved UX, Funk Brawls, and pier prize-shop scope

- **Supersession:** Explicitly approves optional **Funk Brawls** (`public/src/brawl/brawl.js`) and **bounded virtual-credit prize shops** (cosmetics, cabin decorations, collectible souvenirs), superseding the old combat exclusion and narrowing the shop/inventory exclusions in `docs/MASTER_PLAN.md` §19.
- **Unchanged invariants:** Six core families, 30 core bonus tiers, slots-first priority, website-first native ES-module/Canvas stack, deterministic committed slot outcomes, exactly-once reward settlement, save compatibility, zero-credit story recovery, and no real-money transactions.
- **Phase 1 (UX & Brawl):** Short skippable cabinet-entry cutscenes (global + per-machine skip preferences), nonblocking queued reward inbox tray using existing `pendingPrize` / `settledAwards`, Kung Fu Carl reachability fix, and Funk Brawls overhaul (Punch/Kick/Dodge/Run/Special/Pause controls, continuous facing, standardized hitboxes, per-fighter signature moves/callouts/victory dialogue, arcade KO/TIME UP results screen with Rematch/Return).
- **Phase 2 (Pier & Prize Shops):** Walkable exterior pier and enterable prize shops spending existing virtual credits only (no new currency, no RPG stats/equipment).
- **Delivery:** Both phases are separate milestones; the 2026-12-14 December 25 scope limitation remains historical and these expansions are not automatically required before December 25. Source record: `docs/OWNER_APPROVED_UX_BRAWL_PIER_2026-12-23.md`.

## 2026-12-14: release audit answers (owner interview, round 1)

- **Scope before December 25:** all audit blockers, the main should-fix items, the missing cabinet symbols and the story pictures. Host poses and extra effects stay out.
- **Christmas card:** shown once per device before the main menu, with no names. The words live at the top of `public/src/world/christmas.js` and the owner edits them there. Opening `/?card=1` previews the card and leaves it waiting for the next normal launch.
- **Access:** one shared password page, hidden from search engines. This replaces the earlier Cloudflare Access plan, because an expired Access login breaks pictures and app installation. `worker/index.js` checks the password on the server and remembers each device for 400 days. The password is the Cloudflare secret `SITE_PASSWORD` and is never written in this repository. With no secret set, nobody gets in.
- **GitHub repository:** stays public, so the password protects the website, not the source. Nothing private, no password and no personal names go in this repository.
- **Bonuses:** after Tier 5 a cabinet starts again at Tier 1. `bonus.tier` stays at 5 as the highest tier cleared, and the optional `bonus.laps` counts the rounds after that.
- **Display title:** Boardwalk Dynamite. The `boardwalk-bets` spelling stays in the save key, export tag, offline cache prefix, Worker name and address, because existing saves depend on it.
- **Cast:** The Case of the Stolen Groove cast in `public/src/world/npcs.js` is the only one.
- **Assumptions the owner can change:** GRAND jackpot about 1 in 400 spins, MAJOR about 1 in 80, MINOR about 1 in 25; the developer panel opens only with `?dev=1`.

## 2026-12-12: actual website stack, expansion alignment, and hosting (Audit C.9 & C.16)

- **Actual Website Stack:** The website build uses dependency-free native ES-module JavaScript, HTML5 Canvas, CSS, Web Audio, and a Service Worker (`public/sw.js`). This supersedes the earlier Phaser lead in `docs/HYBRID_EXECUTION_PLAN.md` for the website phase; Android packaging remains a separate later evaluation.
- **Expansion Alignment:** Dallas Cowboys (`sunday`, `rivalry`) and Dolly Parton / Country & Older Stars (`starlight`, `radio`) moved from separate top-level core slots to owner-locked focused expansions inside General Sports and Movies/Music/TV/Games respectively, each with dedicated cabinets.
- **Private Hosting:** Private Cloudflare Access remains the planned private website hosting path (deferred until local acceptance is complete).
- **Baseline Date Note:** The authoritative rebuilt baseline labeled `2026-12-06` was committed on `2026-12-11`.

## 2026-12-12: owner theme recovery and development model finalized

This entry corrects attribution errors found while reviewing the owner's earlier development conversations.

### Owner-locked theme families

The six core campaign families are:

1. America, Service, and Americana.
2. NASA / Space and Astronauts.
3. AI and Technology.
4. General Sports, with Dallas Cowboys/football as an explicitly approved focused expansion.
5. Internet and Social Trends.
6. Movies, Music, Television, and Games, explicitly preserving Dolly Parton, country, and older stars.

These directions came from the owner and must not be replaced by AI-generated placeholder themes.

### Owner-locked theme-development model

- Every core cabinet supports 3x3, 3x5, and 5x5.
- Tall layouts exist to provide more readable matching opportunities, combinations, patterns, boosters, and themed mechanics, not merely a taller skin.
- Each of the six core campaign cabinets receives five escalating themed bonus tiers, creating the 30-tier backbone.
- Story points, credits, bonus charge, and Spin Tickets remain separate.
- Base play, including misses, advances the campaign; streaks accelerate bonus charge without erasing banked progress after a miss.
- Every chapter supports active and passive progression and visibly changes the boat/world when completed.
- Jackpot luck never gates story completion.
- Website first; scale toward 20+ distinct cabinets; personal Android app afterward.

### AI-proposed ideas now adopted as guidance

- Build a reusable mechanic library instead of 30 unrelated bonus engines.
- Reuse stable controls/reward logic while changing themed objects, audiovisual treatment, story meaning, and mechanic combinations.
- Guaranteed story items are awarded regardless of valid player choice.
- The six campaign cabinets receive the full five-tier/story treatment; expansion cabinets do not automatically require it.

### Demoted or superseded AI material

The following AI-generated identities are not canonical themes: Neon Junction, Treasure Reef, Moonlight Mesa, Dino After Dark, Signal from Sector 9, and The Midnight Mall. Their useful mechanics may remain in the idea bank.

The train/terminal story is superseded. The boat/cruise-ship world is canonical.

## 2026-12-12: retain native web for the website build

The comparison in `docs/WEBSITE_STACK.md` records the website choice and remaining Android questions. Local browser evidence covers the offline shell, recovery, responsive cabinet controls, and playable world loop. The stack choice is scoped to the website. A signed app, tablet validation, final art approval, and private deployment remain separate acceptance work.

## 2026-12-11: begin website implementation autonomously

The owner clarified that compatibility and vertical-slice milestones are engineering gates, not approval gates. Continue implementation through ordinary repairs and validation, using replaceable art placeholders. Pause only at the already documented consequential boundaries.

## 2026-12-11: initial implementation route

The checkout at `C:\Templar Archives\Boardwalk Bets` is clean on `main` at `8a107a4`. Native ES modules and Node 24 execute without third-party dependencies. Continue building the website slice on this route while capturing practical browser evidence.

## 2026-12-06: authoritative rebuilt baseline

- Website first, with cached offline play after required assets load.
- Versioned saves support export/import for recovery and migration.
- Android packaging begins around 20+ distinct playable cabinets after compatibility, migration, signed-update, and tablet validation.
- Engine/stack is not selected. A documented compatibility comparison must occur before implementation locks in a technology.
- At least 10 distinct themes are required; cabinets represent themes and the catalog scales toward approximately 20 cabinets.
- Slots remain the product priority.
- Preserve the six-core-cabinet, five-tier-each, 30-tier campaign backbone.
- Preserve the four reward systems: story points, credits, bonus charge, and Spin Tickets.
- AI completes unresolved values, content, art, dialogue, tuning, and implementation details without replacing approved owner decisions.
- The avatar uses the easiest attractive implementation; likeness work is not required.
- Normal launch first; Christmas presentation is deferred to final polish.
- Development may use the shared repository ecosystem, but the website and eventual app remain standalone at runtime.
- No CI or GitHub Actions.

### Superseded statements

- Android-first delivery.
- A Godot Android vertical slice as the first build.
- Godot 4 as the preferred starting engine.
- Tablet validation before the website vertical slice.
- Local-only saves without export/import.


## 2026-12-12: Tennessee Talkin’: Cinderella • Mother Goose cabinet integration

- **Cabinet Placement & Scope:** Added `tennessee` (`Tennessee Talkin’: Cinderella • Mother Goose`) as an `owner-locked-expansion` cabinet in `EXPANSION_CABINETS` (`Promenade Casino` bay `promenade-tennessee`), preserving the 6 core campaign families and 30 core tiers untouched while giving Tennessee Talkin’ its own 5-tier progression (`FEATURED_BONUS_TIERS.tennessee`).
- **Stage Backdrop (`05emptycharacterstage.jpg`):** Retained as an opaque `960×540` RGB JPEG stage layer inside `character_anchor` behind transparent `400×600` RGBA character PNGs (`Backwoods`, `Master`, `Cinderella`), avoiding unnecessary alpha re-synthesis.
- **Data Separation:** Isolated Tennessee Talkin’ dialogue, stage tiers, Butterfly upgrade map, Golden Egg rewards, Mother Goose Storybook tales (Golden Goose playable + 4 data-defined planned slots), and bounded story role in `public/src/tennessee.js`.
- **Save Compatibility:** Kept `SAVE_VERSION = 2` with optional `tennessee` fields (`stageLevel`, `visits`, `storySpins`, `storyComplete`, `pendingEgg`) and `pendingRound` extensions (`butterflyTransform`, `goldenEgg`) so existing v1/v2 saves remain 100% compatible.

## 2026-12-23: Big Vault wheel, card tables, bars, touch stick and fight ending

- **Velvet Vault roulette:** the table is gone. One large wheel stands in the room, is tapped to spin, and has a two-row bet bar under the picture. Number bets still pay 12x.
- **Card tables:** blackjack in the Seafarer Casino and Velvet Vault, five-card draw against the house in the Promenade Casino. Bets settle when a hand ends, and leaving mid-hand stands. A free hand never costs Bread. The Seafarer's lower table keeps Lucky Deal.
- **Bars:** the Seafarer Bar (Bongo Benny) and the Velvet Vault Bar (Top-Shelf Teddy) sell drinks for a little Bread, with a toast and a tip.
- **Tables the paintings lack are drawn in code.** New room paintings are optional.
- **Controls:** the touch stick tops out at 68% of keyboard speed. Enter presses the main button, Tab and the arrows move the highlight. The fight result replaces the fight, with Return first.
- **Tennessee Wild:** both Tennessee machines place a Rhinestone Wild on every spin. The butterfly may add a win but never remove one.
- **Free Play wins** are sized by the layout's price (9, 15 or 25), so big layouts pay fairly. Bonus mode keeps its near-constant bonuses.
- **Bets are fixed by layout.** The BET + and - buttons are gone.
- **Settings save as they change.** Loading a save file asks first and keeps the current game under Last Adventure.
- **Machines open on purpose only:** Enter, the Play button, or a tap on the machine. Walking onto its mat no longer opens it. Doors still work by walking through.
