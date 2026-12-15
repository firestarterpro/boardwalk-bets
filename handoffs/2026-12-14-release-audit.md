# Release audit: Boardwalk Dynamite (2026-12-14)

- **Audited:** `feat/gameplay-reconstruction` at `1caa37a`. The live site (`boardwalk-bets-shell-v34`) is byte-identical for 178 of 179 public files; the other is `/index.html`, which redirects to `/`.
- **Method:** six area auditors, three adversarial verifiers, plus headless Chrome runs (66 cabinet/grid layouts at 6 screen sizes, all 40 bonus rounds through the real buttons, offline tests local and live).
- **Not tested:** a real Android device. Nothing was changed, committed or deployed during the audit.
- **Verdict:** not ready for final deploy. 9 distinct blockers.

## Blockers (deduplicated)

| # | Blocker | Where | Finding ids |
|---|---|---|---|
| 1 | Phone upright: controls cover the reels on every cabinet and grid | `public/styles.css:2159` | ui-a11y-copy-2 |
| 2 | Phone sideways / short tablet: reels cropped, SPIN off-screen | `public/styles.css:1353` | ui-a11y-copy-3 (see also 1280x800, ui-a11y-copy SPIN finding) |
| 3 | Main menu cannot scroll on short screens, so Continue can be unreachable | `public/styles.css:1375` | ui-a11y-copy-7 |
| 4 | First offline launch fails on the live site (cached `/index.html` is a redirect) | `public/sw.js:4` | offline-deploy-1 |
| 5 | 8 of 40 bonus rounds open empty (`mountWildPlace`, `mountRouteChoice` deleted in `33975b7`; originals in `636cc7c`) | `public/src/bonus-ui.js:92` | slot-math-bonus-1 |
| 6 | Garbled characters instead of icons on most bonus screens | `public/src/bonus-ui.js:147` | save-economy-1, slot-math-bonus-2, ui-a11y-copy-1 |
| 7 | Dev button visible above 700px; swaps the real save with no confirmation | `public/index.html:30` | save-economy-2, world-story-3, ui-a11y-copy-5 |
| 8 | Story scenes use the old cast, plot and wrong faces | `public/src/content.js:170` | world-story-1, ui-a11y-copy-4 |
| 9 | Developer/placeholder wording printed on every cabinet | `public/index.html:155` | ui-a11y-copy-6 |

## Corrections to the art handoff

- `sports wild` (`media_1797302297027_53d060b1.png`) is a byte-for-byte copy of the football. The real one is `media_1797302280997_18f89588.png`.
- Register no `theme.country.sym.*` slot until `tt-*` symbols are excluded in `resolveThemeSymbolSrc`, or both Tennessee cabinets lose their own art.
- Files alone change nothing: 71 new slots and 46 symbol-name entries are needed.

## Blocker details

### save-economy-1: Bonus screens show garbled characters instead of icons
- `public/src/bonus-ui.js:147` · effort small · verified
- **What happens:** The first Harbor Lights bonus (Tier 1 portholes) shows junk such as a black-diamond question mark followed by 'x' where the anchor, crate, radio and music icons belong. The same junk appears as the prize-wheel pointer, the drop-board pegs and token, and the launch, matrix, drop and encore finale icons. All 8 cabinets that have bonuses contain at least one affected tier, so she will see it on her first or second bonus.
- **Fix:** Restore these glyphs and save as UTF-8. Line 147: ⚓ 📦 📻 🎵. 208: ▼. 280-282: ●. 283: ✦. 318: 'High-Gain 2×'. 493: 🚀 for the last stage, 🛰️ for the others. 548: ✦. 569: 💎. 608: 🎟️. 626: 🌟. 636cc7c has the first set clean. 33975b7 has the rest double-encoded but decodable, and I checked the byte patterns. Remove the stray control characters too, bump the sw.js cache version, and add a U+FFFD check to npm run check.

### save-economy-2: 'Dev' button is visible on tablets and swaps out the real save with one tap
- `public/index.html:30` · effort tiny · verified
- **What happens:** On any screen wider than 700px (a tablet, or a phone in landscape) the header shows a 'Dev' button. Inside, 'Disposable Test Save' replaces her game immediately with no confirmation. 'Restore Real Save' works only the first time, because the old backup is never cleared. If the pair is used again later, Restore silently puts back the weeks-old save and everything since then is gone.
- **Fix:** Give #dev-toggle the 'hidden' class in index.html. Reveal it and call initDevHarness() only when new URLSearchParams(location.search).has('dev'). Put Shift+D and F9 behind the same check. Keep the panel markup, because the Shift+D handler calls $('dev-harness') unguarded and would throw if the panel were deleted. Remove the -real-backup key after a successful restore.

### slot-math-bonus-1: Eight bonus rounds open to an empty screen because two bonus handlers were deleted
- `public/src/bonus-ui.js:92` · effort small · verified
- **What happens:** The player earns a bonus and taps Play. The card says 'Click a column on the orbital grid...' or 'Select a deep-space recovery route...', but there is nothing to tap. Only Quick Collect and Play Later work. Quick Collect pays the base credits and silently loses the promised wild, double or ticket. Affected: Mission Control T3 and T4, Signal & Spark T2 and T4, Good News Travels T3 and T4, Tennessee T3, Tennessee Encore T3. Three of the six core cabinets are hit twice each, normally within the first 15 spins.
- **Fix:** Restore both functions from 636cc7c:public/src/bonus-ui.js, which has no broken characters. Change the Signal T2 effect to 'section_wild' and use cabinet.defaultGrid as the fallback at cabinet-ui.js:958. In the same edit, restore the corrupted icons on the listed lines from 636cc7c, and choose new icons where no older version exists. Then click through all 40 tiers once.

### slot-math-bonus-2: Garbled characters on most bonus screens, including the first bonus on the first cabinet
- `public/src/bonus-ui.js:147` · effort tiny · verified
- **What happens:** Black-diamond question marks and stray letters appear where icons should be. They show on all four portholes in Harbor Lights T1, the tiles in Marquee Memories T1 and Tennessee T1, the pointer on every prize wheel, the pegs and token in every chute drop, the Mission T5 launch icons, the Signal T5 node text ('+45 cr' plus junk), the Good News Travels T5 icons and the Marquee T5 envelopes.
- **Fix:** Use the glyph list in this finding, bump the sw.js cache version, and add a U+FFFD check over public/.

### offline-deploy-1: First offline launch fails on the live site: cached index.html is a redirected response
- `public/sw.js:4` · effort tiny · verified
- **What happens:** Open the live game once, let it finish caching, go offline and launch it: Chrome shows its 'can't be reached' page instead of the game. The same trap comes back after every cache-version bump, until the game has been loaded online once more. The obvious gift test (set up the tablet, turn on airplane mode, open the game) hits it.
- **Fix:** Remove './index.html' from APP_SHELL and use new URL('./', self.location.href) as the navigation key. './' is already precached and is not redirected, and tools/serve.mjs also serves it. Bump the CACHE version. After deploying, test on the tablet: one online load, wait for caching, airplane mode, relaunch.

### world-story-1: Every story scene shows the old cast: wrong names and wrong faces
- `public/src/content.js:170` · effort small · verified
- **What happens:** The game introduces Slick Velvet, Captain Thunder, Foxy Circuit and Lady Starlight. When a chapter completes, the text is about Host Clara, Capt. Hale, Ada and Chief Navigator Elena, who exist nowhere else. The portraits are wrong too: Slick Velvet appears as the Tourist hero, Captain Thunder as the Businessman, DJ Smooth T as the Soccer Mom, and both Foxy Circuit and Lady Starlight as the Nurse. The finale also contradicts the plot. Elena says she diverted the ship herself, seconds after the scene says the Square Syndicate was busted.
- **Fix:** Rewrite the 12 STORY_SCENES strings with the current cast and the Stolen Groove / Square Syndicate plot. Fix the 'Ada' line at world-campaign.js:304. Pass getStoryLeadProfile(chapter.npcRole).portraitSrc as the third argument at world-campaign.js:234, and update the labels in symbols.js.

### world-story-3: A visible 'Dev' button can replace her saved game in two taps
- `public/index.html:30` · effort tiny · verified
- **What happens:** On any screen wider than 700 px the top bar shows a 'Dev' button. It opens a test panel where 'Disposable Test Save' instantly swaps her game for a fake one, with no question asked. A backup is kept, but only 'Restore Real Save' in the same panel brings it back.
- **Fix:** Hide the Dev button by default and wire up the harness only when the URL has ?dev=1. Put Shift+D and F9 behind the same check.

### ui-a11y-copy-1: Bonus screens show broken characters where icons should be
- `public/src/bonus-ui.js:147` · effort small · verified
- **What happens:** The first bonus on Harbor Lights, Marquee Memories and Tennessee Talkin' opens with four pick tiles whose covers are garbage characters (a question-mark diamond plus stray letters). The prize wheel pointer is garbage too, so she cannot see where the wheel landed. Drop pegs, the drop token, launch-stage icons, a credits label and the encore envelopes are also broken.
- **Fix:** Use the glyph list from slot-math-bonus-2, bump the sw.js cache version, and add a U+FFFD check.

### ui-a11y-copy-2: Phone portrait: reels are covered by the Spin controls and cut off, with no way to scroll to them
- `public/styles.css:2159` · effort medium · verified
- **What happens:** Opening any slot machine on a phone held upright: the title, host card and controls use up the machine frame, the reel area is squeezed to almost nothing, and the reels paint underneath the bet/Spin panel and are clipped at the bottom. She can press Spin but cannot properly see the result. Same for 3x3, 3x5 and 5x5 because the reel window is a fixed 268px on phones.
- **Fix:** At 700px and below: .cabinet-art and .cabinet-main-stage get flex:0 0 auto, overflow:visible and min-height:auto. Make .cabinet-controls position:fixed at the bottom with the safe-area inset, and add matching bottom padding to .cabinet-screen. Raise .primary-control above the story panel (both are z-index 2 now). Also make .bonus-overlay position:fixed; inset:0, because it is centred inside .cabinet-art and would open off-screen once that box is taller than the phone. Hide the subtitle, meta pills and sunburst line so reels and Spin fit together.

### ui-a11y-copy-3: Landscape on phones and short tablets: reels are squeezed into a 205px column and cropped, Spin is far below the screen
- `public/styles.css:1353` · effort small · verified
- **What happens:** Holding a phone sideways (915x412), or using a tablet whose browser area is 620px tall or less (about 1007x600), the left and right reels are cut off on every machine, and the Spin button is far below the visible area, so reels and Spin are never on screen together.
- **Fix:** Put a new landscape max-height 620px block at the end of styles.css, after lines 1654 and 2207, or it will be overridden. In it, set .cabinet-main-stage and the Tennessee version to one column, and give #reel-window.has-uniform-frame a height of about 55dvh with !important. Hide the topper, subtitle, pills and sunburst strip, and keep the controls in view. In syncReelTileMetrics, compute the tile size from the real reel window width and height, with a minimum below the current 40px for 5 rows.

### ui-a11y-copy-4: Story scenes name a different cast and plot from the story cards, with the wrong faces
- `public/src/content.js:170` · effort small · verified
- **What happens:** After 5 spins the first story scene appears. The card says Slick Velvet but the text says 'Host Clara points to...', and the picture is the straw-hat Tourist (a playable hero). Later scenes mention Capt. Hale, Ada and Chief Navigator Elena, people who appear nowhere else. The ending says Elena diverted the ship herself, which contradicts the Stolen Groove theft plot told in the chapter cards.
- **Fix:** Rewrite the STORY_SCENES strings and world-campaign.js:304 to the current cast and theft plot. Pass getStoryLeadProfile(chapter.npcRole ?? 'host').portraitSrc as the third argument at line 234. Update the label presets in symbols.js, which are used as alt text. All text only, so saves are unaffected.

### ui-a11y-copy-5: Dev button and test panel are visible on tablets and can replace her save with one tap
- `public/index.html:30` · effort tiny · verified
- **What happens:** On any screen wider than 700px a 'Dev' button sits in the top bar next to Save. It opens a testing panel. One tap on 'Disposable Test Save' swaps her real progress for a test save with no confirmation. The only way back is a restore button in the same panel.
- **Fix:** Delete the button, panel and hotkeys, or only create them when the URL has `?dev=1`.

### ui-a11y-copy-6: Developer and placeholder wording is printed on every slot machine
- `public/index.html:155` · effort tiny · verified
- **What happens:** Under every machine she reads 'Placeholders labeled for replaceable art pipeline'. Every machine also has a pill reading 'Subtype 1 · Classic'. Sunday at Sea's heading says 'DALLAS COWBOYS · FOCUSED EXPANSION', and Tennessee's storybook bonus says 'Future Expansions' and 'Coming Soon'.
- **Fix:** Disclaimer: 'Just for fun · No purchases · No cash value'. Pills: 'Classic', 'Video', 'Progressive'. Drop 'FOCUSED EXPANSION', the Coming Soon tray and the two SCENE kickers; replace passive/committed/deterministic with plain words.

### ui-a11y-copy-7: First screen (main menu) cannot scroll, so buttons are unreachable on short screens
- `public/styles.css:1375` · effort tiny · verified
- **What happens:** On a phone held sideways the menu banner and text fill the screen and the Continue button starts at the bottom edge; nothing scrolls, so she cannot start the game until she rotates. On a 600px-tall tablet view Settings, Save and Import are cut off. On a small upright phone the last button is clipped, more so with the browser address bar showing.
- **Fix:** Add overflow-y:auto and overscroll-behavior:contain to .main-menu. The grid row grows to the card height, so the top is not clipped. For max-height 620px, hide the eyebrow and subtitle, shrink the banner and reduce the card padding so Continue is visible without scrolling.

## Should fix

### save-economy-3: Dismissing the 'could not be read' message destroys the original save
- `public/src/app.js:1543` · effort tiny · verified
- **What happens:** If the stored save is ever unreadable, the game says 'Your original data has not been overwritten yet' and offers Import or Start Fresh (Keep Backup). If she taps the X or outside the box and takes one step, the unreadable save is overwritten by a new 500-credit game and no backup exists.
- **Fix:** In the catch of loadSaveWithStatus, when serialized is not null, write it to `${SAVE_KEY}-corrupt-backup` inside its own try/catch so a storage error cannot break startup. Keep the two existing buttons. Making the modal non-dismissable is optional once the backup exists.

### save-economy-4: 'Roll Tape! (New Movie)' promises a backup that she cannot restore, and a second press erases it
- `public/src/app.js:1649` · effort small · verified
- **What happens:** The main menu opens on every normal launch with 'Roll Tape! (New Movie)' beside 'Keep On Truckin''. There is one confirm, and it says progress 'will be backed up in browser storage'. Nothing in the game can bring that backup back. If she presses it, sees 500 credits and tries again, the second press overwrites both hidden copies with the empty game and months of play are gone for good.
- **Fix:** Add a main-menu button, shown only when -before-new exists, that runs the backup through validateSave and then replaceSave. Skip overwriting -before-new when the current save has 0 story points and no cabinets played. Restoring through replaceSave overwrites -before-import, which is fine.

### save-economy-5: Saving anything in Settings resets her chosen hero
- `public/src/app.js:1152` · effort tiny · verified
- **What happens:** She picks Soccer Mom, later opens Settings to change the volume or play mode and taps Save Settings. Her character immediately becomes Boardwalk Contender and stays that way, and the lucky-cabinet win bonuses change with it. It happens on every settings save.
- **Fix:** Start the object with the existing settings: `const settings = { ...save.settings, matchProfile: ... }`.

### save-economy-6: With the game open in both the installed app and a browser tab, the older one silently stops working
- `public/src/app.js:876` · effort small · verified
- **What happens:** If she installs the app and also opens the link in Chrome, whichever copy is stale refuses every save. Walking still works, but doors and cabinets do nothing. If she is already in a cabinet, Spin and the leave button only show 'The saved game changed or could not be read. Reload or import a save file.' The world-screen message is in a footer that phones hide, so she sees nothing at all. An installed app has no reload button. Table games and brawls still announce winnings that were never saved.
- **Fix:** Do not reload from the storage event itself. Export a small helper from storage.js, such as isStale(save), because the snapshot map is private. On visibilitychange to visible, focus and pageshow, call location.reload() if the stored text differs from the snapshot. As a fallback, when writeSave fails with this error, open one modal with a Reload button. In playPit and finishBrawl, show reward text only if writeSave returned true.

### save-economy-7: Cinderella Encore says its story page is ready, but the scene can never be completed there
- `public/src/world-campaign.js:402` · effort small · verified
- **What happens:** After 5 spins on Cinderella Encore the panel says 'Storybook Page recovered! Open scene now' with an 'Open Story Scene' button. Tapping it says '5 more spins to recover Backstage Storybook Page'. More spins there never help. Even after she finishes the scene on the other Tennessee cabinet, the Encore button stays forever and only shows 'Logged'.
- **Fix:** Pass activeCabinetId from cabinet-ui.js:299 through the app.js onOpenTennesseeStory callback into openTennesseeStoryScene. Use it for the save.cabinets lookup and as the 4th argument of completeTennesseeStory. No save change is needed, because storyComplete is already stored per cabinet.

### save-economy-9: The 10,000+ GRAND progressive pays about every third spin on Rivalry and is barely announced
- `public/src/game.js:462` · effort small · verified
- **What happens:** On Rivalry at its default 5x5 grid, about 1 spin in 3 hits the GRAND jackpot. After 300 spins she has roughly a million credits, so every other reward stops mattering. The big message still says only something like 'DYN-O-MITE! 80 Bread' and the jackpot is just a small chip under the reels. The MINOR/MAJOR/GRAND meter does not grow or reset until she re-enters the cabinet or finishes a bonus.
- **Fix:** In makeRound, require a deterministic hash32 gate for GRAND and MAJOR, like the one MINOR already has, and ignore fullLineDetails for MAJOR when the grid has 3 columns. Re-simulate all 6 progressive cabinets on all 3 grids. Add the jackpot amount to buildWinSummary and redraw the meter after each settle. Saves are unaffected because progressiveHit is stored on the round.

### save-economy-10: The Mother Goose Storybook bonus pays 155 less than the total on screen
- `public/src/bonus-ui.js:691` · effort tiny · verified
- **What happens:** In the Tier 4 bonus on both Tennessee cabinets she collects all 5 pages and the screen counts up to, for example, 'Storybook Pool: 705 cr'. The result then says '+550 credits'.
- **Fix:** Raise the revealBonus cap from 300 to 500 and drop the Math.min at bonus-ui.js:691. That also fixes the Matrix finale. No doc or simulate.mjs assertion depends on 300, and saves are unaffected.

### slot-math-bonus-3: GRAND jackpot hits on roughly every third spin of Sunday Rivalry, and jackpots make credits meaningless
- `public/src/game.js:462` · effort small · verified
- **What happens:** At its default 5x5 grid, Sunday Rivalry pays the 10,000+ GRAND on 28.6% of Easy spins and 40.6% of Real spins, while an ordinary win averages 9 credits. 200 Free Play spins took 500 credits to 640,544. Tennessee Encore at its default grid pays GRAND on 7-10% of spins (200 spins ended at 158,006). Neon Motor Inn on 3x3 pays the 2,500 MAJOR on 24% of spins. The size of the bet does not matter: a 1-credit bet wins the same jackpot.
- **Fix:** Use a seeded roll on a winning spin with fixed odds per tier. The owner should choose the odds: 1 in 2,500 for GRAND may mean she never sees one, so something like 1 in 300-600 suits a gift better. Keep progressiveHit stored on the committed round so already-saved pending rounds settle unchanged. 'npm run simulate' does not assert jackpot rates, so add a check.

### slot-math-bonus-4: Starboard Showdown's Tier 5 wheel lands on one prize and credits a different one, every time
- `public/src/game.js:574` · effort tiny · verified
- **What happens:** The finale wheel stops and says 'Landed on +650 Credits!', then the player is credited 500 and a ticket. It is always wrong, usually lower, and often the wrong side prize. This is the last bonus on a core campaign cabinet.
- **Fix:** Accept 'grand_wheel' in buildBonusOptions. Also, in mountWheel, build the wedges from prize.options when prize.options.length differs from tierDef.wedges.length, so a Tier 5 prize already waiting in a save shows what it pays.

### slot-math-bonus-5: Mother Goose Tales shows 155 more credits than it pays
- `public/src/bonus-ui.js:691` · effort tiny · verified
- **What happens:** In Tennessee T4 and Encore T4 the player collects five keepsakes and the Storybook Pool reads 705. The game then says +550 and credits 550. It happens to everyone who finishes this bonus.
- **Fix:** Raise the revealBonus cap to 500 and remove the Math.min at bonus-ui.js:691.

### slot-math-bonus-6: 'Guaranteed base' is not guaranteed: playing a bonus often pays less than Quick Collect
- `public/src/game.js:573` · effort small · verified
- **What happens:** With a winning streak the bonus card promises, for example, 'Guaranteed base: 310 credits (includes +60 streak boost)'. Choosing either Captain's Chart card then pays 270 or 250. Signal T1 promises 110 and pays 55-75. The streak badge's '+60 cr bonus' is lost whenever she plays the bonus instead of skipping it. This affects wheels, pattern picks, chute drops, two-card choices and, once restored, route choices.
- **Fix:** In revealBonus, when prize.mechanic is wheel, pattern_select, drop_side, route_choice or pattern_vs_wild and an option was chosen, add (prize.streakBonus ?? 0) to the amount. Do not add it for portholes, wild_place, restore_lights or the finales, whose options already include it. Raise Starboard T4 from 240 to 250. If grand_wheel later gets its real wedges as options, add it to the list too.

### slot-math-bonus-7: Bonuses run out for good after about 14 spins per cabinet, while the screen says 'Replayable!'
- `public/src/game.js:474` · effort medium · verified
- **What happens:** Each laddered cabinet gives five bonuses in 11-18 spins (6-10 in Super Bonus mode) and then never gives another. The charge bar climbs to 4/4 one last time and stays full forever, with the caption 'All 5 bonus tiers completed · Replayable!'. All 40 bonuses in the game can be used up in well under an hour. The wheels, vaults and storybook then never come back unless she starts a new game.
- **Fix:** Add an optional laps counter per cabinet and keep tier at 5. In makeRound and applyRound, use (laps % 5) as the prize tier index once tier is 5, and increase laps in revealBonus. Update validateSave in the same commit to accept prize.tier 1-5 when bonus.tier is 5 and to default a missing laps to 0. Ship save-economy-3 with it, because an older cached build would reject such a save. Minimum option: change the caption and hide the charge bar at Tier 5.

### slot-math-bonus-8: Jackpot wins are barely announced and the jackpot meters do not move
- `public/src/cabinet-ui.js:936` · effort small · verified
- **What happens:** She wins 10,000 credits and the headline reads 'SOLID! 9 Bread · 5 lines', with a '+9 Credits' float and often the small-win sound. The jackpot is only a small chip under the reels. The MINOR/MAJOR/GRAND meters above the reels stay frozen as she spins and still show the old amount after a jackpot is won. They refresh only when the cabinet is reopened or a bonus finishes.
- **Fix:** When round.progressiveHit exists, lead the message with the jackpot name and amount, float baseAward + jackpot, play winBig, and keep the jackpot chip during the cascade phase. Move the meter drawing into its own function and call it after commit and after settle. Presentation only, so settlement and awardId stay unchanged.

### slot-math-bonus-9: Golden Egg pop-up interrupts most Tennessee spins
- `public/src/game.js:335` · effort small · verified
- **What happens:** On Tennessee Encore at its default 5x5 grid, 91% of spins stop for a full-screen 'Tap the Golden Egg' card. That takes four taps plus one to collect, or one tap on 'Reveal Now'. On Tennessee at 3x3 it is about 59% of spins. A surprise meant to feel special becomes a chore and interrupts the reels nearly every time. Eggs also pay several times more than the reels do (12,335 credits against 1,716 in 200 Encore spins).
- **Fix:** Do not double the standard symbols; that changes the tuned line hit rates and payouts. Instead require several visible eggs at game.js:335: 2 on 3x3, 3 on 3x5, 4 on 5x5. I measured that at 19%, 15% and 19% of spins; one more egg per grid gives about 4-7%. This is easy to explain on the paytable, has no hidden odds, and old saves with a pendingEgg still settle.

### slot-math-bonus-10: The paytable describes the wrong grid on 13 of 22 cabinets
- `public/src/cabinet-ui.js:989` · effort tiny · verified
- **What happens:** On any cabinet that starts on 3x5 or 5x5, the paytable says 'Symbols (3 × 3 Classic)' and gives 3x3 odds until she changes the grid by hand. Sunday Rivalry's paytable says a 27.6% hit rate while the board she is playing hits 91.5% of the time.
- **Fix:** Use save.cabinets[id]?.grid ?? cabinet.defaultGrid ?? 'classic' on lines 958 and 989. Also cut the live simulation on line 991 from 20,000 spins to about 4,000. On the correct 5x5 grid, 20,000 spins takes 0.3-0.4 s on this PC and will be a noticeable freeze on a modest tablet.

### slot-math-bonus-11: Saving Settings resets the chosen hero to Boardwalk Contender
- `public/src/app.js:1152` · effort tiny · verified
- **What happens:** She picks Soccer Mom, later turns the sound down and taps Save Settings. Her character becomes the Contender again and her lucky-cabinet bonus disappears, for example +25% on Harbor Lights.
- **Fix:** Start the object at app.js:1152 with ...save.settings.

### slot-math-bonus-12: Charge and streak bonus messages appear on 14 cabinets that have no bonus
- `public/src/cabinet-ui.js:776` · effort tiny · verified
- **What happens:** On cabinets such as Sunday at Sea, Moon Relay or Seaside Garden the game floats 'Charge 1/4 ... 4/4' and shows 'Streak 4 (+60 cr bonus)', then nothing happens, because these cabinets have no bonus rounds. The 'Hot Hands' reward from winning a brawl is also used up there for nothing, with the message 'Bonus started at 2/4 charge!'.
- **Fix:** Show the charge float and the streak credit text only when getBonusTiers(id) exists and tier is below 5. Add the same condition to the Hot Hands check in app.js.

### offline-deploy-2: Network-first with no timeout: the game hangs on weak or dead Wi-Fi although everything is cached
- `public/sw.js:55` · effort small · verified
- **What happens:** If the tablet is connected to Wi-Fi that has no working internet, every file waits for a network timeout before the cached copy is used, one module level after another, so the game looks frozen or blank. If the server returns an error page, the player gets that error even though a good copy is cached. If Wi-Fi drops during the first launch after a deploy, new and old modules are mixed and written back into the same cache, which can produce 'The game could not start'.
- **Fix:** Use cache-first on the versioned cache, as proposed. Have the deploy script change the CACHE value automatically, because with cache-first a forgotten bump means the update never reaches her. If the new worker tolerates failed images during install, the page must also call its fill step, or some art could be missing offline after the old cache is deleted.

### offline-deploy-3: One failed image out of 173 files cancels all offline support, and nobody is told
- `public/sw.js:37` · effort small · verified
- **What happens:** On slow or flaky Wi-Fi a single failed image makes the whole 24.6 MB install fail. Nothing works offline, and the next visit downloads everything again from zero. The game still says 'Your adventure is saved on this device', so the owner may hand over a tablet that is not ready for offline play. The download takes about 40 s at 5 Mbps, 100 s at 2 Mbps and over 3 minutes at 1 Mbps, competing with the game's own 6.5 MB of startup images.
- **Fix:** Keep addAll for the code and slots.json only. Cache images one at a time, skip ones already cached, use cache:'no-cache', and retry missing ones on each launch by messaging the worker. Report the remaining count in the main menu, which is visible on phones. Do not make the install wait on the images.

### offline-deploy-4: The 'Install Fullscreen App' button can never appear, because the manifest has no icons
- `public/manifest.webmanifest:1` · effort small · verified
- **What happens:** The install button in the main menu stays hidden forever on Android Chrome. Adding the game from Chrome's own menu gives a generic icon instead of Boardwalk Dynamite art. There is no favicon or Apple touch icon either. When installed, 'standalone' keeps the Android status bar, so the word 'Fullscreen' would also be wrong.
- **Fix:** As proposed: add 192, 512 and maskable 512 PNG icons to the manifest, plus icon and apple-touch-icon links in index.html. Changing display to fullscreen is optional. If it stays standalone, reword the button to 'Install App'.

### offline-deploy-5: No deploy config in the repo; an earlier tool already published the game into another site's Cloudflare project
- `package.json:6` · effort tiny · verified
- **What happens:** Deploys depend on someone typing the right flags, and an earlier AI session published test copies into the wrong Cloudflare project. Those copies are a cleanup item for the owner.
- **Fix:** Add wrangler.jsonc with name 'boardwalk-bets', the public assets folder, the custom domain and workers_dev set explicitly, plus one 'npm run deploy' script. Also recycle .wrangler/cache/pages.json in this repo. Delete the two stray Pages deployments only after the owner agrees.

### offline-deploy-6: Fonts come from Google at runtime, so they block startup and disappear offline
- `public/styles.css:1` · effort tiny · verified
- **What happens:** Offline, the title and all text can fall back to plain system fonts, so the game looks different from what the owner approved. On dead Wi-Fi the stylesheet waits for fonts.googleapis.com, which delays both styling and the start of the game.
- **Fix:** Save the two latin woff2 files in public/assets/fonts, replace the @import with two @font-face rules (font-display: swap), and add both files to the precache.

### offline-deploy-7: Old name 'BOARDWALK BETS' still shows in pop-ups and the About box
- `public/src/app.js:969` · effort tiny · verified
- **What happens:** Any pop-up that does not set its own heading shows 'BOARDWALK BETS' above the title, and the About box is titled 'About Boardwalk Bets'. Importing a wrong file says 'This file is not a Boardwalk Bets save.' The recipient will see the old name in a game called Boardwalk Dynamite.
- **Fix:** Change app.js:969, app.js:1697, storage.js:217, the download name at app.js:1212, and index.html:217 for tidiness. Leave SAVE_KEY, the application tag 'boardwalk-bets' and the sw.js cache prefix unchanged.

### world-story-2: On a wide tablet, tapping a door can leave her stuck beside it
- `public/src/app.js:1479` · effort small · verified
- **What happens:** Above 700 px wide (10-inch tablets, and most tablets held sideways) there is no thumbstick, so tapping is the only touch control for walking. The hero walks in a straight line and gives up at the first obstacle. Coming back from the Promenade Casino and tapping the Seafarer Casino door wedges her beside the velvet rope, and tapping again does nothing. The same happens arriving from the VIP room. Tapping the Observation Deck door (the finale door) from the casino entrance opens the Tennessee Talkin' machine every time. Workaround: tap open carpet first, or use Fast Travel.
- **Fix:** In the canvas pointerdown handler, before setting tapWalkTarget, treat a tap within about 1.2 tiles of an open exit as travel to it, with the same finale and vipGate checks. To show the stick on coarse-pointer devices, move its size and style rules out of the max-width:700px block. They exist only there, so changing display alone would show an unstyled control.

### world-story-4: Tapping a slot machine often opens the one next to it
- `public/src/app.js:1462` · effort tiny · verified
- **What happens:** For 9 of the 22 cabinets, 37-43% of the machine's picture opens its left-hand neighbour. Tapping High Score Arcade dead centre opens Keepsake Feed, and tapping Keepsake Feed dead centre opens Country Radio. Also affected: Mission Control, Starboard Showdown, Marquee Memories, Starlight & Song, Moon Relay, Finish Line and Country Radio.
- **Fix:** Sort the matching bays by the smaller of (distance to the machine / 0.9) and (distance to its front mat / 0.75), then take the nearest. Ranking by machine position alone could get taps on the front mats wrong. I tested the combined ranking on the mats and it was 100% correct for every cabinet.

### world-story-5: Characters steal taps meant for story clues and the star machine
- `public/src/app.js:1424` · effort small · verified
- **What happens:** Any tap within 1.25 tiles of a character opens that character's card, even when she taps a machine or clue directly. The share of time a tap is stolen: Harbor Beacon 74%, Route Chart 65%, Service Cabinet 56%, Tennessee Talkin' 42%, Cinderella Encore 41%, Departure Display 37%. Characters also stop moving while she stands close, so waiting does not clear the way.
- **Fix:** Test story props, cabinets and pit tables first with tight radii, then characters at about 0.6 tiles. Reordering matters most at the route chart, where a 0.6 radius alone still blocks 43% of taps.

### world-story-6: Clues say 'Complete 1 more spin' forever when an earlier chapter is waiting
- `public/src/world-campaign.js:258` · effort tiny · verified
- **What happens:** If she plays slots first, then taps the Harbor Beacon before seeing Slick Velvet, it says 'Complete 1 more spin' to unlock the scene. She spins once, comes back, and it says the same thing every time. The real reason is that Chapter 1 is waiting on the boardwalk, and the clue never says so.
- **Fix:** If chapter.index > save.storyPath.length, show 'First finish Chapter N: title, at venue'. Add a button for that chapter only when nextStory(save).ready is true. Otherwise show the spins left for that earlier chapter.

### world-story-7: Cinderella Encore's story can never be finished
- `public/src/world-campaign.js:402` · effort small · verified
- **What happens:** After 5 spins on Cinderella Encore, the panel says 'Storybook Page recovered! Open scene now.' The button opens a scene that says '5 more spins to recover' the page. More Encore spins never help. If Tennessee Talkin' is already finished, the scene says 'Logged' but the Encore button stays lit forever.
- **Fix:** Pass activeCabinetId through onOpenTennesseeStory into openTennesseeStoryScene. Use it for both the spin count and the fourth argument of completeTennesseeStory, which already exists. Treat the story as done if either cabinet has storyComplete, so the same scene is not offered twice, and adjust the 'on Tennessee Talkin'' wording for Encore.

### world-story-8: Cabinets are drawn half-size on top of other painted slot machines
- `public/src/world-maps.js:136` · effort small · verified
- **What happens:** Both casino backgrounds already have slot machines painted in. The real cabinets are drawn smaller and off to the side over them, so nearly every slot bank looks like two machines overlapping. Only the two Tennessee showpieces look right.
- **Fix:** Move both x and approachX of the wall bays to the painted machine centres (Seafarer left is about 0.9 and 1.84 tiles), and enlarge the sprites to cover the painted machines. Extend the alcove walk strips, which currently start at x=1.2, so canStandAt still accepts the mats. Old saved locations are re-validated by safeWorldLocation, so saves are safe.

### world-story-9: On a tablet the first screen gives keyboard instructions only
- `public/index.html:39` · effort small · verified
- **What happens:** After 'Keep On Truckin'', a tablet shows 'W A S D Move · Enter / E Interact' and nothing says she can tap to walk. The line that should send her to the ship is replaced by 'Talk to Sailor Sam · Press Enter or tap Interact', because he stands beside the starting spot and freezes while she is near.
- **Fix:** Hide the WASD pill and show 'Tap where you want to walk. Tap a machine to play.' under a (pointer: coarse) media query; the code has no touch detection today. Let the boarding directions win over 'Talk to' until 'corridor' is in save.discovered. Move Sailor Sam's first stop away from the start, and check Misty Shades too, whose stop is (9, 9.5).

### world-story-10: Doors point the wrong way and key places have no sign
- `public/src/app.js:370` · effort small · verified
- **What happens:** The way out of Seafarer, Promenade and the Observation Deck is at the bottom of the screen but is marked with an up arrow. Both VIP doors also point up instead of sideways. The Boardwalk Words booth, the Observation Deck door and the VIP vault door have no label. When a chapter is waiting in another area, the on-screen hint never says where to go.
- **Fix:** In drawDoorIndicators choose the arrow from the exit position (bottom is down, left edge is left, right edge is right, otherwise up). Add the missing signs to the working drawCorridorSigns approach, which uses the 18x12 grid, and delete drawSceneHotspots. Make sceneGuidance name the venue of a ready chapter elsewhere, and add a corridor entry to VENUES for that name.

### world-story-11: Each chapter announces its ending before she chooses
- `public/src/world-campaign.js:352` · effort small · verified
- **What happens:** Opening a ready chapter first shows the result, for example 'The gangway marquee lights up 24-karat gold and the corridor passage opens!', and then asks her to flip the breaker. The finale says the Syndicate 'is busted' before she has done anything. No chapter except 4 and 5 has an opening.
- **Fix:** Add a one or two sentence 'opening' to each STORY entry and show it before the choice. Show 'unlock' on the completion card. Do this together with the cast rewrite.

### world-story-13: The planned Christmas gift reveal does not exist
- `docs/MASTER_PLAN.md:301` · effort small · verified
- **What happens:** The plan calls for a Christmas gift reveal by Dec 25. The game has no greeting, no message and no holiday touch. Mom would land straight on the normal menu.
- **Fix:** Add a one-time opening card before the main menu with the owner's message and a 'Come aboard' button. Remember it in a separate localStorage key so saves are untouched.

### world-story-14: Boardwalk Words rejects everyday words
- `public/src/world-campaign.js:374` · effort tiny · verified
- **What happens:** The booth asks for any word of 3 or more letters, then refuses SHE, HER, CAN, CAR, ONE, HIP, BACON, RANCH, ACORN, ONCE and many more that can be spelled from the tiles. It tells her the word 'isn't in this puzzle's word list'.
- **Fix:** Expand the five answer lists with all common words of 3 or more letters that the tiles can spell. The per-puzzle reward stays one-time, so nothing becomes farmable.

### world-story-15: 'Quick 21 Blackjack' has no cards
- `public/src/app.js:1786` · effort small · verified
- **What happens:** The table promises blackjack. Tapping 'Deal Quick 21' prints 'WINNER! +57 Bread' or 'Close call!' with no cards, total or choice. The roulette and VIP tables also never show a number. It reads as broken or unfinished, and every press pays.
- **Fix:** Cheap version: rename to 'Lucky Deal' and 'Lucky Wheel', show two drawn cards or a landed number that matches the result, and drop 'Close call'. A real hit/stand game is a medium job.

### world-story-16: Developer wording and the old name still show on screen
- `public/index.html:155` · effort tiny · verified
- **What happens:** Under every cabinet she reads 'Placeholders labeled for replaceable art pipeline'. The About box is titled 'About Boardwalk Bets', and the out-of-credits box is headed 'BOARDWALK BETS'. The Mother Goose bonus lists four tales as 'Future Expansions · Coming Soon'.
- **Fix:** Trim the disclaimer to 'Just for fun · No purchases · No cash value', rename the visible strings to Boardwalk Dynamite, and remove the Coming Soon tray. Keep the internal 'boardwalk-bets' save identifiers unchanged.

### ui-a11y-copy-8: Saving Settings silently resets her chosen character
- `public/src/app.js:1153` · effort tiny · verified
- **What happens:** She picks the Nurse, later opens Settings to change the volume and taps Save Settings: her character is now Boardwalk Contender. Happens every time, and the character also affects machine advantages.
- **Fix:** Start the object with the existing settings: `const settings = { ...save.settings, matchProfile: ... }`.

### ui-a11y-copy-9: 10-inch tablet landscape: Spin button sits below the visible screen
- `public/styles.css:415` · effort small · verified
- **What happens:** On a 1280x800 tablet she must scroll down to reach Spin, and then the machine title and part of the reels scroll away. The plan (section 6) says Spin must be reachable without scrolling.
- **Fix:** Give the subtitle its own class and restore 12px/3px; lower the reel window from 360px to about `min(360px, 42vh)` with height-aware tiles; at max-height 820px hide the sunburst strip and shrink the topper. Do this together with the two layout blockers.

### ui-a11y-copy-10: Android Back button leaves the game
- `public/src/app.js:969` · effort small · verified
- **What happens:** Inside a machine, bonus, dialog or brawl, pressing or swiping Back (the normal Android way to close something) closes the whole game or goes to the previous website. Progress is saved, but she lands back at the main menu and will think it crashed.
- **Fix:** As proposed, reusing the existing Escape logic. Push the state from the tap that opens the layer, because Chrome can skip history entries added without a user gesture. Remove the entry when a layer is closed by its own button so entries do not pile up.

### ui-a11y-copy-11: Bottom of the phone screen is cut off while the browser address bar is showing
- `public/styles.css:40` · effort tiny · verified
- **What happens:** In a normal Chrome tab on a phone, the bottom of the walking thumbstick and the 'Case File & Map' button fall behind the bottom edge and the page cannot scroll. It is fine when installed to the home screen.
- **Fix:** In the phone block add `min-height:100dvh` to html, body and .game-shell.

### ui-a11y-copy-12: Touch tablets get keyboard-only instructions
- `public/src/app.js:304` · effort small · verified
- **What happens:** On a tablet the game says 'W A S D Move · Enter / E Interact', 'Press Enter or tap Interact' (no button has that name), 'Hit the Floor (Esc)' and 'Throw Hands! [F / Enter]'. The thumbstick is hidden above 700px, including on a phone held sideways, and nothing tells her she can tap the floor to walk.
- **Fix:** Choose by `(pointer: coarse)` instead of width: hide the keyboard pill and key hints, show the touch controls, and say 'Tap where you want to walk. Tap a machine to play.'

### ui-a11y-copy-13: Old name 'Boardwalk Bets' still appears to the player
- `public/src/app.js:969` · effort tiny · verified
- **What happens:** She sees 'BOARDWALK BETS' above the 'Ready for another spin?' dialog, in the About title, in the save file name and in the wrong-file message, while everything else says Boardwalk Dynamite.
- **Fix:** Same as offline-deploy-7. Changing the download filename is safe, because import checks the application tag inside the file and not the name.

### ui-a11y-copy-14: No app icon: install button likely never appears and the home-screen icon is generic
- `public/manifest.webmanifest:1` · effort small · verified
- **What happens:** 'Install Fullscreen App' stays hidden, and adding the game to the home screen gives a plain letter tile. For a gift, the icon is the first thing she sees.
- **Fix:** Add 192, 512 and 512-maskable PNG icons cut from the banner art, list them in the manifest, add link rel=icon and apple-touch-icon, and add them to the service worker shell list.

### ui-a11y-copy-15: Brawl screen does not fit phones
- `public/styles.css:1857` · effort small · verified
- **What happens:** On an upright phone the opponent's picture runs off the right edge, and shifts further when the warning text appears. Held sideways, the fight buttons are below the screen and it does not scroll. The Block button is small although it is timing-critical.
- **Fix:** At 700px and below, set .brawl-avatar to about 96px and the arena columns to minmax(0,1fr) auto minmax(0,1fr), with a fixed-width centre slot or the warning moved above the arena. Let the header wrap. For all sizes add max-height:94dvh and overflow-y:auto to .brawl-card, and min-height 48px to the Block button. The existing phone rule sets grid columns on .brawl-controls, which is a flex box, so add display:grid there. Place the rules after line 1857.

### ui-a11y-copy-16: First two minutes are confusing for a new player
- `public/index.html:167` · effort small · verified
- **What happens:** On a brand-new save the biggest button is 'Keep On Truckin’' (Continue), and starting new is 'Roll Tape! (New Movie)'. Nothing explains how to play. She then picks a hero from cards full of LUCK/STRAT/PERC/PAT numbers and has to find the first slot machine through two other rooms with only a small prompt.
- **Fix:** Keep it small. Add plain subtitles under the two slang buttons ('Continue', 'Start a new game'). On touch screens replace the WASD hint with 'Tap the floor to walk. Tap a machine to play.' The shortcut to the slots and the one-time card are optional extras.

### ui-a11y-copy-17: First thing next to her is a person, not the way to the slots
- `public/src/app.js:1422` · effort small · verified
- **What happens:** At the very start she stands beside Sailor Sam, so the first prompt is to talk to him, which leads to a fight option. Near machines, a tap close to a wandering character opens their dialog instead of the slot.
- **Fix:** Prefer machines and exits over characters when both are in range, cut the tap radius to about 0.6 tiles, and move Sailor Sam's first stop at least 3 tiles from the start point.

### ui-a11y-copy-19: Decorative wood frame covers the story text
- `public/styles.css:1477` · effort small · verified
- **What happens:** In story scenes the frame's small portrait box sits over the character's face and the start of every text line, and the bottom border hides the last line. On a tablet roughly a third of the story paragraph's area is under wood.
- **Fix:** Apply the frame to the illustration only, by wrapping the image in its own positioned box, or drop the overlay from story cards. Padding the whole stage cannot clear the built-in portrait box, because the frame stretches with the text height.

### ui-a11y-copy-20: Many labels are too small to read comfortably
- `public/src/app.js:478` · effort small · verified
- **What happens:** Machine name plates on the casino floor are drawn at about 7.5px, people's names at 8px and signs at 9px, so she cannot read which machine is which without walking up to it. Bet labels are 9px and symbol tags 8px.
- **Fix:** Show name plates at 12-13px only for the targeted or nearest few machines. Machines sit as close as 0.85 tiles (about 37px), so 12px labels on all of them would overlap. Then raise .stake-control, .free-play-badge and .cabinet-balance labels, .sym-tag, .feature-track, .story-panel-text and .win-chip to 12px.

### ui-a11y-copy-22: Save problems and 'saved' messages are invisible on phones
- `public/src/app.js:881` · effort small · verified
- **What happens:** If the phone cannot store her progress, or after she exports a save file, the message is written to a footer that phones hide. She gets no warning that progress is not being kept.
- **Fix:** In writeSave's catch, when no cabinet is open, show a dialog with the message and a Reload button, once per failure streak, because move() saves on every step. A small toast is enough for 'Save file downloaded'.

### art-integration-1: Adding the country symbols would overwrite the art on both Tennessee cabinets
- `public/src/symbols.js:99` · effort tiny · verified
- **What happens:** Not live today. It happens the moment theme.country.sym.guitar, .mic or .wild is registered for Starlight & Song and Country Radio. Both Tennessee Talkin' cabinets also use theme 'country', so their jeweled guitar, vintage mic and Rhinestone Wild are silently replaced by the plain country versions on the two flagship cabinets.
- **Fix:** Make it in the same change as the country art. At the top of resolveThemeSymbolSrc, return null when symbol starts with 'tt-', so the Tennessee imageSrc always wins. Add one assertion to the check script.

### art-integration-2: Symbols in 14 of 22 cabinets are placeholders, and the new art cannot appear without 71 slots and 46 slug entries
- `public/src/symbols.js:56` · effort medium · verified
- **What happens:** The player sees phone emoji in coloured boxes (or simple drawn icons) on both cabinets of the sports, cowboys, country, internet, entertainment, garden and roadtrip themes, plus the telescope on Moon Relay and the bulb on Signal & Spark. Copying the PNGs in changes nothing, with no error, because most of these emoji have no slug. Win chips also print the raw emoji as the symbol name.
- **Fix:** Add the slot ids and slug entries as listed. An EXTRA_SYMBOL_META slug overrides the built-in one, so any symbol already used by the space, technology or americana themes (moon, rocket, star, camera) must keep its current slug. Add plain names for every emoji symbol even if the art slips. Resize before staging, and bump the cache version.

### art-integration-6: Story pop-ups show the wrong person's face beside the name
- `public/src/world-campaign.js:234` · effort tiny · verified
- **What happens:** Every chapter names one character and shows another. 'Slick Velvet' appears with the hero Tourist woman's portrait, 'Captain Thunder' with the Businessperson, 'Foxy Circuit' and 'Lady Starlight' both with the Nurse, and 'DJ Smooth T' with the Soccer Parent. These are also the faces the player picks from as her own hero.
- **Fix:** Pass getStoryLeadProfile(chapter.npcRole ?? 'host').portraitSrc as the third argument at line 234. Also update the old names in the symbols.js label presets, because the alt text would still say 'Clara · Boardwalk Host'.

### art-integration-7: Story pictures and some story text still use the old cast, and two pictures repeat
- `public/src/world-campaign.js:223` · effort small · verified
- **What happens:** The invitation chapter names Slick Velvet but shows a uniformed captain. The transmitter chapter names Foxy Circuit but shows a different woman in nurse-style clothes. Chapters 2 and 3 share one picture, and so do chapters 4 and 5. Four matching new pictures exist but have no slot or mapping. The outcome text still says Clara, Capt. Hale, Ada and Elena.
- **Fix:** First the part that needs no new art: rewrite the six STORY_SCENES pairs and the transmitter line with the current names, and pass getStoryLeadProfile(chapter.npcRole).portraitSrc as the third argument of renderCharacterPortraitSVG in openStagedStoryScene (its alt text also needs the new name). Then add the four new pictures and the marker and reply slots as proposed. The frame is 16:9 with object-fit cover, so check that heads are not cropped.

### art-integration-8: New art must be shrunk first or the offline download grows by about half
- `public/sw.js:36` · effort small · verified
- **What happens:** On first visit the tablet downloads every registered image before offline play is ready, and one failed file fails the whole install. That is already about 23 MB. Raw symbols, hosts and scenes would add well over 15 MB, so offline play would take longer to become ready and be more likely to fail on weak wifi.
- **Fix:** Make resizing a step of art-integration-2: symbols at 256px (palette PNG where it looks clean), hosts at 512px, and scenes and backdrops as JPG. Bump CACHE once for the release. Fix offline-deploy-3 first, so that download size no longer decides whether offline play works.

### art-integration-10: Every cabinet says 'Placeholders labeled for replaceable art pipeline'
- `public/index.html:155` · effort tiny · verified
- **What happens:** A developer note is printed under the reels on all 22 cabinets in a finished Christmas gift.
- **Fix:** Shorten it to 'Just for fun · No purchases · No cash value'.

## Polish

### save-economy-8: Starting a new game from inside a cabinet leaves her at a broken machine
- `public/src/app.js:1649` · effort tiny · verified
- **What happens:** The Main Menu button stays available while she is at a slot machine. If she starts a new game from there, the old machine stays on screen. Spin shows 'Cannot read properties of undefined (reading 'nextSequence')' and changing the grid shows 'Cabinet progress for harbor is invalid.' Leaving the cabinet recovers it.
- **Fix:** Call showWorld() in the mm-new handler after `save = fresh`, and in the dev save handlers if they stay.

### save-economy-11: The whole save is rewritten on every walking frame, and it grows with every spin forever
- `public/src/app.js:744` · effort small · verified
- **What happens:** Every animation frame while walking copies, validates and stores the full save, up to 60 times a second. The save keeps an entry for every award ever paid. After a few months of regular play, walking would start to stutter on a modest tablet and each spin would hitch.
- **Fix:** Throttle only the walking save to about once a second, plus on stop and on visibilitychange hidden. save.location is already updated in memory, so any other save includes it. Leave settledAwards alone for now. If it is trimmed later, keep ids tied to any pending round, bonus or egg.

### save-economy-12: Some Golden Egg rewards do nothing or disappear
- `public/src/game.js:666` · effort small · not independently verified
- **What happens:** When an egg and a bonus arrive on the same spin, the egg's '+1 Bonus Charge' is wiped when the bonus is collected, and '2x Next Spin' is replaced if the bonus grants its own boost. After Tier 5, '+1 Bonus Charge' has no effect at all. With a keyboard, pressing Esc on an egg and spinning again drops the new round's egg. The credits part of each opened egg is always paid.
- **Fix:** If a charge egg lands while a bonus is pending or tier is 5, pay extra credits instead. When a boost is already stored, convert the second one to a ticket. In spin(), reopen the egg if pendingEgg exists rather than starting a round.

### save-economy-13: Save and recovery pop-ups still use the old name 'Boardwalk Bets'
- `public/src/app.js:969` · effort tiny · not independently verified
- **What happens:** The heading above several pop-ups, including 'Could not load that save' and 'Ready for another spin?', reads BOARDWALK BETS. So do the About box title and the wrong-file message 'This file is not a Boardwalk Bets save.'
- **Fix:** Change only the visible text. Keep the 'boardwalk-bets' application tag and the 'boardwalk-bets-save' storage key exactly as they are so old saves and exports still load.

### slot-math-bonus-13: Payout tuning is far off on seven cabinets
- `public/src/content.js:1054` · effort small · verified
- **What happens:** With virtual betting on, most cabinets return about 80-115%. Sunday at Sea returns 334-472%, Starlight & Song 245-471%, Signal & Spark 178-394%, Mission Control 268-364% and Harbor Lights up to 214%, so a bet there cannot lose over time. The paytable prints these numbers even under 'Casino Real Feel'. The two Tennessee cabinets go the other way at 40-70% from the reels alone, with wins on only 12-14% of 3x3 spins.
- **Fix:** Optional and an owner choice. Multiply each off-target PAYOUT_SCALES entry by target / measured return, because payout is close to linear in the scale. Do it only after the jackpot change, and leave Tennessee alone unless egg rewards are reduced too.

### slot-math-bonus-14: Easy Win hits less often than Casino Real Feel on three cabinets
- `public/src/game.js:110` · effort small · not independently verified
- **What happens:** Settings calls Easy Win 'frequent matches', but on Mission Control, Sunday at Sea and Sunday Rivalry it wins slightly less often than Real on every grid. Mission on 3x5 hits 78.7% on Easy and 84.5% on Real. Super Bonus has exactly the same hit rate as Easy everywhere and pays only a little more.
- **Fix:** When the scatter is not symbols[0], add an extra scatter to the Easy and Super pool as well, then rescale those three cabinets.

### slot-math-bonus-15: Cascade wins list their credits twice
- `public/src/cabinet-ui.js:547` · effort tiny · not independently verified
- **What happens:** After a cascade the chips show each refill line with its credits and then a '2× Cascade Bonus' chip with the same total again, so the chips add up to double what was paid. It shows on Mission, Starlight, Garden, Finish Line and Arcade. The headline total is correct.
- **Fix:** Drop the amount from the cascade chip, or label it as the cascade total.

### slot-math-bonus-16: Some bonus rewards do nothing or are announced wrongly
- `public/src/bonus-ui.js:385` · effort small · not independently verified
- **What happens:** The switch-flipping bonus always ends with 'Wild Beacon & prize unlocked!', but Mission T1 gives a ticket and Signal T3 gives diagonal scoring. 'Diagonal scoring on your next spin' is offered on cabinets that always score diagonals, so it has no effect. That includes one of the two choices in Marquee T4 and one of three in Good News Travels T2. The vault's ×2, ×3, ×4 counter multiplies nothing.
- **Fix:** Build the status text from the option's effect via BONUS_EFFECTS. Replace 'diagonal' with 'zigzag' or 'double' on those five tiers and update their labels. Change the vault counter to '1 / 3'.

### slot-math-bonus-17: The advertised Rhinestone Wild never appears on ordinary Tennessee spins
- `public/src/tennessee.js:22` · effort small · not independently verified
- **What happens:** Both Tennessee cabinets advertise 'Rhinestone Wild' on the crest, in the promise and in the worked example, but it appears only on a Super Spin or after certain bonus rewards. The paytable does not picture it either. Starlight & Song's subtitle also promises 'spotlight wilds' that do not exist in its ordinary spins.
- **Fix:** Set wildMode: 'roaming' on both Tennessee cabinets, which also lifts their low hit rate, and retune. Or reword the text to say the wild comes from Super Spins and bonuses.

### slot-math-bonus-18: Many symbols have no name, and Cowboys stars are called 'Harbor Star'
- `public/src/symbols.js:127` · effort small · not independently verified
- **What happens:** Where a name should be, the paytable and win chips show just the emoji again on 11 cabinets, including the core cabinets Marquee Memories and Good News Travels. On Sunday at Sea, Sunday Rivalry, Signal & Spark and Starboard the star is labelled 'Harbor Star'. In the paytable the first symbol always says 'Primary · Higher weight', which is untrue in Real mode and hides that it is the scatter on Tall Ship Signal, Keepsake Feed and Butterfly Conservatory.
- **Fix:** Add names for the missing emoji to EXTRA_SYMBOL_META, rename the star to 'Lucky Star', and check for the scatter before the index in the paytable label.

### slot-math-bonus-19: Lit-row rules text does not match what is paid
- `public/src/game.js:356` · effort tiny · not independently verified
- **What happens:** The rules say a lit-row line pays +50%. On Easy a single lit-row line pays 62 against 35 for a plain line (+77%), and on Real 65 against 44 (+48%). Starlight, Country Radio, Seaside Garden and Road Trip also have a lit middle row on 3x3 that their paytables never mention.
- **Fix:** Pay half of one line's value per lit hit, or change the text to 'extra credits'. List the lit row in the paytable whenever the engine lights it.

### slot-math-bonus-20: On tall grids, many bet 'wins' are really losses, and Super Spins ignore the bet
- `public/src/cabinet-ui.js:944` · effort small · not independently verified
- **What happens:** With virtual betting on, Butterfly Conservatory at 5x5 celebrates 'SOLID!' on 99.6% of spins, but only 31.7% pay back more than the bet, so credits drop while the game cheers. The master plan rules out 'disguised losses'. A Super Spin also always pays as if the bet were 10, even when she bets 50.
- **Fix:** When baseAward is below round.bet, use a quieter message such as 'Got back 6 of 10' and no celebration. Pass the selected bet as the unit for ticket spins.

### offline-deploy-8: The new art will grow the download from 24.6 MB to about 32 MB, or near 50 MB if staged unresized
- `tools/asset-pipeline.mjs:48` · effort medium · verified
- **What happens:** The first-time download on the tablet gets longer and more likely to fail. The stage command copies images without resizing, so 512px symbols and 1024px hosts would ship at full size.
- **Fix:** When staging new art, resize to the slot's target size and save as WebP. Leave the existing 131 PNGs as they are before the gift: their paths are written directly in many source files, and the saving is a one-time download.

### offline-deploy-9: The site also answers on plain http, where offline play and the normal save do not exist
- `public/src/startup.js:1` · effort tiny · not independently verified
- **What happens:** If the game is opened through an http:// link, there is no service worker and no install, and it uses a separate save from the https version, so progress looks missing. Current Chrome usually upgrades to https by itself, so this is unlikely.
- **Fix:** Put https:// in the gift link or QR code. Optionally add at the top of startup.js: if (location.protocol === 'http:' && location.hostname.endsWith('templararchives.org')) location.replace(location.href.replace('http:', 'https:')). The zone-wide 'Always Use HTTPS' switch also works, but affects the owner's other sites.

### world-story-12: After the finale there is no celebration and no next goal
- `public/src/app.js:991` · effort small · verified
- **What happens:** The finale ends in the same small box as every other chapter, with no reward. The journal then says only 'The ship is back on course! Every cabinet remains replayable.' The whole story takes 30 spins, so she could reach this point in her first sitting.
- **Fix:** If done, record any gift under a fixed settledAwards id so it pays only once. Grant it outside completeStory, or update tools/simulate.mjs, whose check 14 requires credits to stay 0 after the whole story. Saves that already finished the story need the same one-time grant.

### world-story-17: The VIP vault opens silently and is missing from Fast Travel
- `public/src/game.js:643` · effort small · not independently verified
- **What happens:** Clearing a Tier 3 bonus unlocks the Velvet Vault, but nothing tells her. Walking into the locked door gives no response. Once unlocked and visited, the vault is still not in the Fast Travel list.
- **Fix:** Show 'The Velvet Vault is open!' when the unlock flips. Show a locked message at the door naming both ways in. Add vip to VENUES, gated on vipUnlocked.

### world-story-18: Starting a new game from inside a cabinet breaks the Spin button
- `public/src/app.js:1662` · effort tiny · not independently verified
- **What happens:** If she opens the Main Menu while at a machine and starts a new game, she stays at the old machine. Pressing Spin shows 'Cannot read properties of undefined (reading 'nextSequence')'. Leaving the cabinet fixes it.
- **Fix:** Call showWorld() in the mm-new handler, and in the corrupt-save Start Fresh handler at app.js:1558.

### world-story-19: The hero keeps walking behind a brawl
- `public/src/app.js:970` · effort tiny · not independently verified
- **What happens:** If she taps somewhere to walk, then taps a character and starts a brawl, the hero keeps walking underneath. She can end up through a door or inside a cabinet when the fight ends.
- **Fix:** Set tapWalkTarget = null in openModal and add the brawl overlay to the canMove check.

### world-story-20: She can walk on the ocean on the Observation Deck
- `public/src/world-maps.js:79` · effort tiny · not independently verified
- **What happens:** In the finale scene, the hero can walk through the rails and stand on open water at the upper left and right of the bow.
- **Fix:** Replace it with three or four rectangles that follow the hull, then rerun flood.mjs.

### world-story-21: The full save is rewritten on every walking frame
- `public/src/app.js:745` · effort small · not independently verified
- **What happens:** Walking validates and writes the entire save about 60 times a second. The save grows with every spin, so after long play walking may get choppy on a modest tablet.
- **Fix:** Save the position at most twice a second while walking, and also when she stops, uses a door or the page is hidden.

### world-story-22: The plan names a fourth puzzle, Word Dice, that was never built
- `docs/MASTER_PLAN.md:296` · effort small · not independently verified
- **What happens:** She has three activities and 8 one-time puzzles in total, then nothing new. The fourth activity in the plan does not exist.
- **Fix:** Drop Word Dice from the plan, or add 5 to 10 more word puzzles and phrases to the existing lists, which is cheaper than a new game.

### ui-a11y-copy-18: The same money is called Bread, Credits and cr
- `public/src/cabinet-ui.js:945` · effort small · verified
- **What happens:** The top bar says 'Bread 500', the machine says 'YOUR CREDITS', wins float up as '+N Credits' and the summary says Bread. She may think these are separate balances. 'Case File & Map' also opens 'Your Adventure Journal', which has no map, and the journal can say 'Scene ready in corridor:'.
- **Fix:** Pick one word and use it everywhere. Rename the button 'Story Journal' (or add a map). Add corridor and VIP names to VENUES.

### ui-a11y-copy-21: Frequently used buttons are smaller than a comfortable touch size
- `public/styles.css:688` · effort small · verified
- **What happens:** Bet plus and minus, the grid size buttons, the dialog close button and the bonus button are 34px, top-bar icons are 32px on phones, and the Super Spin symbol choices are 28px. Mis-taps are likely, especially on bet size next to Spin.
- **Fix:** Inside @media (pointer: coarse), set a 44px minimum on bet buttons, grid pills, dialog close, bonus buttons and Super Spin symbols. Check that the grid pills and icon row still fit at 360px wide, because larger buttons add height above the reels and could worsen the Spin position problem.

### ui-a11y-copy-23: Story scene shows the outcome before she chooses
- `public/src/world-campaign.js:352` · effort tiny · not independently verified
- **What happens:** The reward line for the chapter is displayed above the choice buttons, so the choice has no suspense.
- **Fix:** Show the unlock line only after a choice is made.

### ui-a11y-copy-24: The device's Reduce Motion setting is ignored
- `public/styles.css:1368` · effort tiny · not independently verified
- **What happens:** If her phone is set to reduce animations, the game still runs all reel and celebration motion until she finds the in-game switch. Brawl shaking ignores even that switch.
- **Fix:** On a new save, default reducedMotion from matchMedia('(prefers-reduced-motion: reduce)'). Add the brawl and pit-wheel animations to the reduce-motion rules.

### ui-a11y-copy-25: Rotating the device leaves the reels cropped until the next spin
- `public/src/app.js:1483` · effort tiny · not independently verified
- **What happens:** Turning the tablet or phone while at a machine leaves tiles at the old size, so side reels can be cut off until she spins again.
- **Fix:** Call the tile sizing function from the resize handler when a machine is open.

### ui-a11y-copy-26: Paytable describes the wrong reel size on machines that start at 3x5 or 5x5
- `public/src/cabinet-ui.js:989` · effort tiny · not independently verified
- **What happens:** Opening the paytable before changing the grid on 13 machines shows 3x3 odds although the machine is showing 3x5 or 5x5. The same fallback at line 958 may offer 3 wild columns instead of 5 in a Tennessee Encore bonus. The paytable also pauses briefly when opened.
- **Fix:** Use `?? cabinet.defaultGrid ?? 'classic'` in both places and cut the paytable simulation to about 4,000 rounds.

### ui-a11y-copy-27: Dialogs do not hold keyboard or screen-reader focus, and live text is noisy
- `public/src/app.js:969` · effort small · not independently verified
- **What happens:** Only matters with a keyboard or TalkBack: focus can move behind an open dialog, is not returned on close, and the walking prompt is rewritten every frame.
- **Fix:** Set `inert` on the game shell while a dialog is open, restore focus on close, and update the prompt only when its text changes.

### ui-a11y-copy-28: Spin button and other gold buttons have weak text contrast
- `public/styles.css:646` · effort tiny · not independently verified
- **What happens:** Cream text on the gold top half of Spin, the menu button and the phone action button is hard to read in bright light.
- **Fix:** Use the Tennessee dark brown text (#241106) on gold buttons, or darken the gold.

### art-integration-3: The handoff's 'sports wild' file is actually the football
- `public/assets/slots.json:1` · effort tiny · verified
- **What happens:** If the handoff is followed as written, Starboard Showdown shows the same football picture for the football symbol and for the Wild. Wins would look wrong because only the tiny WILD tag tells them apart. Finish Line would show a football as its Wild.
- **Fix:** If the sports pack is staged, use media_1797302280997_18f89588.png for theme.sports.sym.wild. The slug 'wild' is the one resolveThemeSymbolSrc looks up for the Wild symbol.

### art-integration-4: Drive filenames do not match the names the code looks up
- `public/src/symbols.js:79` · effort tiny · verified
- **What happens:** If the cowboys and country files are staged under their own names (football, stadium, mic, music, star), those symbols stay as emoji or drawn icons. The studio microphone also cannot use the slug 'mic', because in Country Radio's theme that slug already belongs to the hand microphone.
- **Fix:** Name the slots ball, arena, spot and note, and also add code entries in EXTRA_SYMBOL_META. Five symbols have no slug at all, so no slot name can work for them: the studio microphone, rescue helmet, radio, record and sliders (for example studio, rescue, radio, record, sliders). Each key must match the exact emoji used in content.js, including its variation character. New slot ids must also be added to slots.json first, because the stage command rejects unknown ids.

### art-integration-5: Many new symbols are navy and sink into the dark navy tile
- `public/styles.css:1493` · effort tiny · verified
- **What happens:** At the real size (48 to 62 px) the game controller, film reel, floppy, gas pump, VHS tape, mountain, helmet, telescope and studio microphone lose their outline; only their gold details show. This is hardest on the small screens this gift targets. The shipped anchor already has the problem.
- **Fix:** .sym-token-art:not([data-symbol^="tt-"]) { background: radial-gradient(circle at 50% 42%, #7894b8, #263650 78%); } This covers both the reels and the paytable and leaves the Tennessee symbols alone.

### art-integration-9: Super Spin symbol buttons show emoji instead of the cabinet's art
- `public/src/cabinet-ui.js:350` · effort tiny · verified
- **What happens:** On Harbor Lights, Marquee Memories, Sunday at Sea, Tall Ship Signal, Sunday Rivalry and Keepsake Feed, the Boost picker shows phone emoji that do not match the pictures on the reels. On older Android versions the knot on Tall Ship Signal can appear as an empty box, because that emoji was added in 2020.
- **Fix:** Use renderSymbolHTML(sym, { theme: cabinet.theme, artwork: currentArtwork }) inside the button and make the buttons about 40px. .sym-token sizes itself at 92% of its parent, so it will fit, and leaving out isScatter avoids the scatter badge.

### art-integration-11: Two pink flowers in Butterfly Conservatory are hard to tell apart
- `public/assets/slots.json:1` · effort tiny · not independently verified
- **What happens:** If the handoff art is used as listed, blossom and hibiscus are both pink five-petal flowers in the same cabinet. At 48 px a player can think three match when they do not.
- **Fix:** Use the unused red rose 1797302968280_b1bb88d5 for the hibiscus slot and name it 'Rose'.

### art-integration-12: The Space cabinets' Wild reads 'WILD / Single Space / Wild'
- `public/assets/slots.json:1` · effort tiny · not independently verified
- **What happens:** Mission Control and Moon Relay show a Wild badge with leftover prompt wording baked into the picture. It is small at play size but readable on a tablet.
- **Fix:** Paint over the two lower text lines with the badge's navy, or reuse another theme's clean badge.

### art-integration-13: Several cabinets show the wrong host, and some symbol names do not fit
- `public/src/cabinet-ui.js:223` · effort tiny · not independently verified
- **What happens:** Mission Control, Moon Relay, Marquee Memories, Starlight & Song and Country Radio all fall back to Slick Velvet, because the mission and country roles are missing from the map. Win chips call the football star 'Harbor Star' and the arcade rocket 'Artemis Rocket'. Tennessee's pattern list prints the raw id 'tt-storybook'.
- **Fix:** Add mission: 'crew' and country: 'cowboys' to leadMap. Rename the star to 'Gold Star' and the rocket to 'Rocket'. Use getSymbolLabel(cabinet.scatter) on line 998.

### art-integration-14: The Golden Egg crack effect is an empty element
- `public/src/cabinet-ui.js:887` · effort tiny · not independently verified
- **What happens:** Tapping the Golden Egg shows no crack or glow on the egg. The code has a place for one, but nothing is drawn there, and a finished glow image is waiting.
- **Fix:** Add a ui.egg-crack slot and a CSS rule that shows the image over the egg as steps advance. Respect reduced motion.

## Checked and working

- (save-economy) Commit before presentation: in the real app.js the pending round was already in storage before any reel animation started.
- (save-economy) Exactly-once awards: 15,840 rounds across all 22 cabinets, 3 grids, 3 profiles and both credit modes, reloading from storage after commit, settle, egg and bonus. There were 0 failures and no double payment of base awards, progressives, eggs or bonuses.
- (save-economy) Every cabinet and grid combination produces a round that passes save validation, and the save survived export and import after every one of those rounds.
- (save-economy) Leaving a cabinet mid-spin credits the committed award (107 of 107 in the test), and an earned bonus is still there when she returns.
- (save-economy) Reloading with an unfinished spin or a pending bonus shows a recovery prompt. A pending Golden Egg reopens when its cabinet is entered.
- (save-economy) The real exported v2 save imports, reloads cleanly and plays on.
- (save-economy) A v1 save reconstructed from the original prototype's format imports and migrates to 22 cabinets with credits intact.
- (save-economy) Cabinet ids have not been renamed in any commit where they could be extracted, and the rename to Boardwalk Dynamite left the storage key and 'boardwalk-bets' export tag unchanged, so old saves stay compatible.
- (save-economy) Both buttons on the unreadable-save prompt keep the raw data: Start Fresh and Import each left a byte-identical copy in a backup key.
- (save-economy) A stale tab cannot overwrite newer progress through normal play; every such save is refused. Importing or starting a new game from a stale tab does replace it, after copying the stored save to a backup key.
- (save-economy) By code reading: brawl rewards pay once per fight, and word, letter-wheel and cargo rewards pay once per puzzle id. Each is saved before the win is shown.
- (save-economy) By code reading: story chapters advance once each and never require a win or credits.
- (save-economy) A failed storage write leaves the in-memory game unchanged, as covered by the existing simulate check.
- (slot-math-bonus) Settlement: thousands of full commit and settle loops on 15 cabinets credited exactly the base award plus the jackpot, with no mismatch. Awards are tied to awardId.
- (slot-math-bonus) RNG: no board ever repeated on consecutive spins, and only 1 repeat within 10 spins across 5 streams of 20,000. Distinct-board counts match a Math.random comparison (19,299 vs 19,198 on 3x3 Harbor).
- (slot-math-bonus) RNG: symbol frequencies match the intended weights, and neighbouring cells, neighbouring reels and consecutive spins match at the rate chance predicts. The Math.sin seeding shows no visible pattern.
- (slot-math-bonus) All 22 cabinets produce valid rounds on 3x3, 3x5 and 5x5 in all three profiles.
- (slot-math-bonus) The win breakdown on the first screen adds up to the award in every Free Play and bet-10 round tested. The only mismatches (up to 15 credits) were at a 1-credit bet, on about 3.5% of those rounds.
- (slot-math-bonus) 32 of the 40 bonus tiers can be finished, settle exactly once and cannot trap the player. Quick Collect and Play Later work on all 40, including the 8 broken ones.
- (slot-math-bonus) Ordinary prize wheels (the five 'wheel' tiers) land on the wedge they credit, and the pointer angle is right.
- (slot-math-bonus) Vault, launch, drop, encore and Cinderella finales show the same total they credit.
- (slot-math-bonus) Restoring the two deleted bonus handlers from commit 636cc7c works with the current engine, tested in a scratch copy.
- (slot-math-bonus) Golden Egg rewards, Butterfly upgrades and bonus modifiers are fixed before the animation and stored in the round.
- (slot-math-bonus) Super Spin modes do what their labels say, and the chosen-symbol boost works.
- (slot-math-bonus) The save stays small: about 27 KB after 1,000 more spins.
- (slot-math-bonus) The repo is unchanged: still clean at 1caa37a.
- (offline-deploy) Live site equals repo HEAD 1caa37a: I fetched all 179 files in public/ and 178 are byte-identical. The only exception is /index.html, which redirects 307 to /; the body at / has the same size as the repo file (12,808 bytes).
- (offline-deploy) Content types are correct: .webmanifest application/manifest+json, .js text/javascript, .css, .json, .png, .jpg, .svg.
- (offline-deploy) Cache headers on every file are 'public, max-age=0, must-revalidate', and an If-None-Match request returned 304, so the browser will notice a new sw.js.
- (offline-deploy) Unknown paths return an empty 404, not the game page.
- (offline-deploy) Nothing private was reachable: docs/MASTER_PLAN.md, handoffs/, AGENTS.md, CLAUDE.md, README.md, package.json, debug.log, .git/HEAD, .git/config, tools/serve.mjs and artifacts/ all return 404.
- (offline-deploy) Every file the game requests from its own origin is in the precache: 54 asset paths found in JS, CSS and HTML, all slots.json sources, and all 15 modules. The only external runtime request is Google Fonts.
- (offline-deploy) Precache is 173 entries and 24.58 MB, with no listed file missing on disk.
- (offline-deploy) A failed update install keeps the old worker and old cache, because old caches are deleted only in activate.
- (offline-deploy) Missing world, cabinet and walking images do not stop the game: app.js checks complete/naturalWidth and loadArtwork catches errors.
- (offline-deploy) Wrangler 4.40.0 is installed inside the Trust Ladder and Pet House projects, and 4.173.1 is in the npx cache. It is logged in by OAuth with workers write permission. No global install exists.
- (offline-deploy) Latest live version of boardwalk-bets is 9043c0cc-033a-4823-9170-cfdbad410dfd (2026-12-15 02:31 UTC); the one before it is 3408edf4-c52c-4e94-af6a-709b727128be.
- (offline-deploy) The repo was not changed: git status is clean and HEAD is still 1caa37a.
- (world-story) Full campaign: all 6 chapters can be played in the world from start to finale with 0 credits, using a mix of active and passive choices. The journal and the regular cabinets also offer each ready chapter directly (real app.js driven in node).
- (world-story) Reachability: a flood fill at the real step size and footprint reached every cabinet, door, NPC stop, story clue, table and booth from every arrival point in all 6 scenes. No spawn is blocked and none triggers a door or cabinet on arrival.
- (world-story) All 22 cabinets return her to the right scene beside the machine on exit, with no instant re-entry. Walking away does not recapture her.
- (world-story) Brawls cannot trap her. Doing nothing loses in about 11 seconds and costs nothing, the exit button works, a 5-minute hidden tab causes no damage, and no animation loop, timer or key listener is left behind.
- (world-story) The three activities can be finished with taps alone: 5 word puzzles, 2 letter-wheel phrases, and Cargo Shuffle in 5 taps. Each reward pays once; re-checking a solved word pays nothing.
- (world-story) Chapter 4 (three radio bands) and Chapter 5 (choose a contact) work by touch and cannot double-complete.
- (world-story) World loops: exactly two animation loops run, drawing stops while a cabinet is open, time steps are capped after a hidden tab, and a held key stops when the window loses focus.
- (world-story) Reloading mid-spin offers 'Continue saved spin', finishes it, and returns her to the same machine.
- (world-story) Every hard-coded portrait, walking, brawl and table image exists on disk and is in the offline cache list.
- (world-story) The VIP vault has two working unlock routes (beat Kung-Fu Carl, or clear any Tier 3 bonus), and the corridor hint and Carl both mention one.
- (world-story) The repo was clean at 1caa37a before and after. Nothing in it was changed.
- (ui-a11y-copy) Branding is consistent in the page title, manifest name, main menu, banner art, story title (The Case of the Stolen Groove) and ship name (S.S. Golden Groove).
- (ui-a11y-copy) Every public source file except bonus-ui.js is free of broken characters (encoding scan).
- (ui-a11y-copy) The save key, export tag and cache prefix still use the old name, which is correct for save compatibility.
- (ui-a11y-copy) Every image path used in code exists on disk and is covered by the offline cache list (slots.json plus the service worker shell list).
- (ui-a11y-copy) 800x1280 upright tablet keeps Spin on screen for the machines calculated (Spin ends at y 923 to 992); calculated from CSS.
- (ui-a11y-copy) Layer order is correct: brawl above dialogs, dialogs above the menu, bonus overlay inside the machine. Dialog cards scroll when tall.
- (ui-a11y-copy) New Adventure asks for confirmation and backs up the old save; the damaged-save screen offers import or a fresh start with a backup.
- (ui-a11y-copy) Running out of credits offers free credits or Free Play, so she is never stuck; default mode is Free Play, Easy Win.
- (ui-a11y-copy) A pending bonus turns the Spin button into 'PLAY TIER n BONUS', can be deferred or quick-collected, and survives leaving the machine.
- (ui-a11y-copy) Sound starts at 70% with a mute button and volume slider, is created or resumed on interaction, and there is no autoplaying music.
- (ui-a11y-copy) The in-game Reduce Motion switch covers reels, cascades, bonus wheel, beacon and sparkles.
- (ui-a11y-copy) Escape closes dialog, bonus overlay, machine and brawl.
- (ui-a11y-copy) No political, vulgar or sexual text found; drinks are mocktails and fight wording is mild.
- (ui-a11y-copy) The repo was not changed: git status is clean and HEAD is still 1caa37a.
- (art-integration) Every symbol in all 22 cabinets now has a usable image. The suspected gaps are covered: telescope is 1797302002064_76ce1205 and the idea bulb is 1797301958389_8daf385c, both among the uploads.
- (art-integration) All 124 uploaded symbols are 512x512 RGBA with transparent backgrounds. No white fringes or accidental crops; the white areas flagged by script are real art (letter, clouds, bee wings, cup).
- (art-integration) I viewed every handoff-labelled symbol. All labels are correct except 'sports wild'.
- (art-integration) ui_shared_cabinet_frame.png centre is fully transparent (alpha 0); the opening is 654x782 inside 960x1280.
- (art-integration) All 15 host poses are transparent 1024x1024. Within each host, feet stay within about 12 px and identity is consistent, so poses can be swapped in place. Raised-arm bonus poses are 4 to 9% shorter.
- (art-integration) All props and effects are transparent and undamaged.
- (art-integration) Emoji variation selectors in content.js match the existing keys in symbols.js. New keys must keep the same FE0F form (listed in extra).
- (art-integration) A symbol image that fails to load falls back to the drawn icon or emoji, so a bad file does not break the reels.
- (art-integration) Anything registered in slots.json is automatically included in the offline download.
- (art-integration) All 10 theme backgrounds, the pit table art, both toppers, the world maps and all brawl cutouts in the audit folder already ship.
- (art-integration) The repo was not changed: HEAD is still 1caa37a with a clean working tree.
