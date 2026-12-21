# Boardwalk Bets playable website

> **Reclassification Notice (2026-12-12):** Commit `60f5aca` described below is **reclassified as a prototype / persistence-recovery baseline**, not a completed playable website. Its persistence, simulation, and offline-shell work are preserved, while its gameplay presentation, interactive bonus mechanics, cabinet differentiation, and in-world campaign staging are being reconstructed on `feat/gameplay-reconstruction`. See `handoffs/2026-12-12-gameplay-recovery-truth.md` for the full audit.

The playable website has 20 cabinets across 10 themes and two casino venues. Each cabinet supports 3×3, 3×5, and 5×5 grids. Six core cabinets have five named bonus tiers each. The wider catalog includes horizontal, diagonal, and vertical scoring, scatter and full-line awards, roaming wilds, and one-step cascades. Base virtual-stake payouts are calibrated per cabinet, grid, and profile.

The journal advances the six-chapter story through active and default paths. Completed spins count even on a miss. The transmitter recovery scene is guaranteed when the story milestone is reached. The finale unlocks the observation deck. The journal also offers travel to discovered venues and shortcuts to favorite cabinets. Optional word activities award tickets for wild-assisted Super Spins. Free Play and free credit replenishment are available.

The game reads replaceable world scenes, walking sheet, backgrounds, and toppers from the artwork slot catalog. The packaged build includes the existing supplied references and cabinet color treatments. Production art approval remains with the owner.

## Verified

- Node syntax and simulation checks cover 20 cabinets across all three grids, 30 committed bonus choices, legacy saves, non-duplicate awards, failed writes, and both zero-credit story paths.
- Local Chromium launched and spun all 20 cabinets at 390×844. It exercised keyboard and touch navigation, favorites, venue travel, the finale unlock, the word-ticket-to-Super-Spin path, bonus choices, legacy import, malformed import, and offline launch. Committed boards survived portrait/landscape resize, reload, and close-and-return.
- A local server switched from the `b2ee217` shell to the playable website while a round was pending. Chromium staged and activated the new service worker, recovered the original round exactly once, and relaunched offline on the updated cache.

No private-host deployment or signed Android release was performed. The local ADB daemon failed to start, so the physical target tablet could not be validated in this session. The engine comparison records the rationale for retaining native web and the evidence still needed for Android packaging.
