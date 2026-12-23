# 2026-12-23 Portfolio audit (docs only)

Includes PR 8 (`CHANGELOG.md`, the archive index and the 52-track count), plus:

## Changed
- README: added "Features and status".
- Fixed two moved source paths in `docs/DECISIONS.md` and the cabinet count in `docs/CABINET_CATALOG.md`.
- Archived the finished character art prompt to `docs/archive/`.
- No game code, assets or collaboration rules changed. `npm run check` and `npm run simulate` passed.

## Flags for the owner
- The GitHub repository is public. `docs/DECISIONS.md` (2026-12-14) records that as intended; visibility was not changed.
- `AGENTS.md`, `README.md`, `docs/DECISIONS.md` and two archived handoffs contain local Windows folder paths.
- `flipklick` has an unmerged commit touching README, AGENTS, CLAUDE, FLIPKLICK_START and `tracks.json`.
- `docs/FLIPKLICK_START.md` still says 42 tracks; left alone because that branch rewrites the file.
