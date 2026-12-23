# FlipKlick: current game status and how to contribute assets

**For:** `flipklick` and any OpenCode/Codex/ChatGPT assistant helping him.  
**Source of status:** GitHub PR #11 and owner-provided AGY report dated 2026-12-23. This is a collaboration handoff, **not** a replacement for `docs/MASTER_PLAN.md`, the build artifact, or `docs/DECISIONS.md`.

## Start here: the game has progressed

**Do not follow the December 20 handoff's claim that this repo is planning-only.** That snapshot was outdated. The owner now has a playable website-first game with 22 slot cabinets and active development on `feat/gameplay-reconstruction`.

- `main` is the default game branch, not necessarily the newest unmerged work.
- `feat/gameplay-reconstruction` is the owner's active branch; **draft PR #11** contains the newest owner/AGY work. As of the 2026-12-23 report, PR #11 head is `e37c5a0`, **not merged or deployed**.
- `flipklick` is your own collaborator branch. Keep your work separate and open a PR for review. Never force-push or overwrite the owner's work.
- Before editing, fetch and inspect the current branches/PRs. Do not copy old files over newer work. If your contribution needs assets or paths added in PR #11, base a fresh feature branch on its latest head *after checking with the owner*, or submit an asset-only PR that clearly states the expected target.

### What's been built or staged in the owner's draft PR #11

- New Gemini/Meta art: upgraded slot symbols, cabinet/backdrop assets, roulette art, shop art, and currency/story icons.
- Four Velvet Vault speakeasy slot cabinets, stationary Kung Fu Carl, professional roulette UI, and two Pier Shop rooms with 16 virtual-Bread items.
- Earlier work in the draft includes save-schema compatibility, skippable entry scenes, a reward inbox, and Funk Brawls work. **Funk Brawls versus the master-plan combat exclusion and unfinished Word Dice remain owner decisions**, not permission to invent new scope.
- AGY reported `npm run check` and `npm run simulate` passing locally. These are **agent-reported tests**, not proof of live deployment.

### Latest owner feedback (not yet verified as implemented)

- Simplify the menu and explain Bread, Credits, Tickets, modes, and buttons.
- **Device-local automatic saving**; no new online account system or cross-device profile sync.
- Standard slot grid costs: 3x3 = 9, 3x5 = 15, 5x5 = 25 credits per spin; actual costs should appear on Spin buttons.
- Free Play / Bonus / Casino mode selection with accurate explanations and quick switching.
- Clear story-character guidance and one/two-word action labels.
- More distinctive cabinet music/vibes and readable win feedback. These are planned improvements, not automatically approved new art specifications.

## Uploading your own art, music, or other assets

1. **On your PC**, open the Boardwalk Bets checkout. Run `git status`, `git branch --show-current`, `git fetch origin`, and inspect the latest PRs before editing. Keep any uncommitted work intact.
2. Use `Start Protocol Flipklick Launch` in OpenCode, or `/flipklick-launch`; see `docs/FLIPKLICK_START.md`. Confirm `gh auth status` shows **flipklick**.
3. Make a descriptive feature branch from your intended starting point (normally `flipklick`), such as `flipklick/assets-<short-topic>`. Do **not** commit directly to `main` or the owner's `feat/gameplay-reconstruction`.
4. Place **production-ready** files under the existing asset structure, using the closest matching folder:
   - Cabinet frames/faces: `public/assets/cabinets/`
   - Slot symbols and themed assets: `public/assets/themes/<theme>/`
   - Character portraits, walking, or brawl art: `public/assets/characters/`
   - World/backdrops: `public/assets/world/`
   - Cutscenes: `public/assets/cutscenes/`
   - Music: `public/assets/music/`
   - Voice clips: `public/assets/voices/`
   - Shop/menu art: `public/assets/shop-menus/`
   - UI icons: `public/assets/icons/`
   The owner branch also has `public/assets/reference/` for non-production references. Check existing filenames and manifests before adding or replacing anything.
5. **Do not replace existing assets with the same filename without review.** Prefer clear, unique, lowercase-hyphenated filenames. For new cabinet or theme assets, state which cabinet/theme they belong to and whether code or `public/assets/slots.json` needs updating.
6. Include a brief asset inventory in your PR: filename/path, purpose, origin/rights or AI generation source, dimensions/format when relevant, and whether it is ready to integrate or only a candidate. Never upload credentials, personal photos/data without permission, or third-party copyrighted assets without rights.
7. For large files, check size and GitHub limits before committing; don't upload huge ZIP archives or raw generations when only selected production assets are needed. Keep originals outside the repo if appropriate and add only final usable files.
8. Run `npm run check && npm run simulate` **once after changes**, if applicable. If the assets are not wired into the game yet, explicitly say **asset-only; not playable/integrated**.
9. Commit with your own Git identity, push your branch, and open a PR to `firestarterpro/boardwalk-bets`. Request the owner's review. **Do not self-merge, deploy, or run GitHub Actions.**

### Example commands (run inside your existing checkout, after verifying it is clean)

```powershell
git fetch origin
git status
git branch --show-current
git switch flipklick
git pull --ff-only origin flipklick
git switch -c flipklick/assets-my-art
git add public/assets
git status --short
git commit -m "assets: add FlipKlick art contribution"
git push -u origin flipklick/assets-my-art
gh pr create --repo firestarterpro/boardwalk-bets --base flipklick --head flipklick/assets-my-art --title "Assets: FlipKlick contribution" --body "Asset-only contribution. List paths, source/rights, and intended cabinets. No merge or deployment requested."
```

If your checkout is dirty, **stop before switching branches or pulling** and ask OpenCode to preserve your edits. If the desired target is the owner's draft PR #11 instead of `flipklick`, coordinate the PR base before creating it. GitHub branch names and current game files can change, so fetch first.

## Quick note to the owner

Tell `firestarterpro` which assets you uploaded and send the PR link. The owner or AGY can then integrate approved assets into the game, update references/manifests, run tests, and decide when to merge/deploy. Your asset PR does **not** automatically change the live website.
