# Handoff: big wheel, bars, card tables, controls

**Last updated:** 2026-12-23 14:44 Central

## State
- Branch `worktree-polish-2026-12-23`. Owner approved merge and deploy on 2026-12-23. Service worker cache is v50.
- `npm run check` and `npm run simulate` pass. Played in a browser at tablet portrait, phone landscape and desktop sizes. Not tried on a real tablet.

## New files
- `public/src/world/vault-roulette.js`: wheel, ball, bet bar, camera. The number is drawn and saved first, then the ball is steered to it.
- `public/src/world/card-games.js` (rules) and `card-tables.js` (screens).
- `public/src/world/ship-bar.js`: drinks and bartender tips.
- `public/src/core/focus-nav.js`: keyboard highlight for the top layer.

## Why it works this way
- `openModal` settles an unfinished card hand before another pop-up replaces it.
- Walking saves once a second and when she stops, instead of every frame.
- The touch stick must keep its build-up below the start threshold, or a gentle push never moves her.
- Bartenders use `counterY` in `npcs.js` to show only above the painted counter.

## Older bugs fixed in the second pass
- **Inbox:** claiming uses `revealBonus`, the same pay-once path as playing, so the meter empties and Tier 3 opens the Vault.
- **Saves:** Save to File is in the Main Menu. Loading a file asks first and keeps the old game under Last Adventure. Damaged files are repaired or refused without stopping the game.
- **Settings:** every change is kept at once. The button says Done.
- **Slots:** fixed prices replace BET +/-. The butterfly never breaks a landed win. Free Play pays by the layout's price. Tennessee has its Wild on every spin.
- **Fights:** all buttons fit on phones. The special fills about twice as fast. A failed save no longer claims a reward.
- **Rooms:** pier shop doors drop her clear of the exit. Shop counters can be tapped.
- **Offline:** 22 pictures added, and `tools/check.mjs` now fails if code names a picture that is not saved. Stalled Wi-Fi falls back to the saved game after 3.5 seconds. The old copy stays until the new one is complete.

## Measured
- Tennessee over 3,000 spins a layout: wins on 29 to 67% of spins, returns 104 to 126%.
- Big-table roulette: arrow matched the result color 40 of 40.
- Service worker checked with a simulated network, not a real tablet with bad Wi-Fi.

## Left as is
- Bonus mode still gives a bonus nearly every spin (owner choice).
- New room paintings are optional.
