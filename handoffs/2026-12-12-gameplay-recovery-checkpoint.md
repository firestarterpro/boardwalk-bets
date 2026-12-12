# Boardwalk Bets gameplay recovery checkpoint

The inherited website was preserved separately in `514880a` on `codex/gameplay-recovery`. This pass retains the native-web prototype and addresses the first shared gameplay contracts.

- Version 2 saves keep the grid, reels, winning cells, debit, and award of each committed round. Pending version 1 rounds migrate with their original reels and payout. Pending bonus amounts are captured before reveal. Save import validates before replacement and preserves the previous browser save.
- Failed round writes leave the live wallet, sequence, and pending state intact. A stale loaded snapshot is checked before every tracked write. This check is not a cross-tab transaction and simultaneous writers have not been stress-tested.
- The cabinet controller restricts duplicate and out-of-phase inputs, cancels stale presentation timers on import and world return, and preserves return location and facing. Cabinet placements now have stable IDs.
- Harbor Lights and Starboard Showdown support all three grids. Starboard also pays diagonal triples. The five-tier reward ladder still uses the shared prototype mechanic. Payouts remain provisional.
- The service worker stages the revised shell and waits for previous clients before replacing their cache.

## Evidence

- Syntax, simulation, and whitespace checks passed. The simulation covers failed writes, stale snapshot rejection, legacy pending rounds, overlap scoring, duplicate settlement, and each five-tier progression.
- Local headless Chromium verified keyboard movement through both doors, the touch directional pad, opening both cabinets, all three grids, Spin in view at 1024×600 and 600×1024, a committed result unchanged after resize, reload recovery, exact cabinet return, and offline reload and play.
- Browser import testing migrated and settled a version 1 pending round with no return context, retained the pre-import storage snapshot, and rejected malformed reels without replacing the active save.

## Open acceptance

The compatibility comparison, distinct cabinet bonus mechanics, full campaign, live service-worker update test, and physical tablet validation remain open. No deployment was performed.
