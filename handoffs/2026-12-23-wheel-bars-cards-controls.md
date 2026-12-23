# Handoff: big wheel, bars, card tables, controls

**Last updated:** 2026-12-23 13:49 Central

## State
- Branch `worktree-polish-2026-12-23`. Local change, not deployed. Service worker cache is v50.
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

## Waiting on the owner
Review of the older game code gave a list of confirmed bugs that are not fixed yet. The main ones: Reward Inbox claims leave the bonus full, no Save to File on tablets, pier shop doors throw her back out, 22 pictures missing offline, BET +/- contradicts the fixed prices, and the butterfly can remove a win.
