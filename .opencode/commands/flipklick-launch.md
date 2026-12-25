---
description: Run Start Protocol Flipklick Launch for Boardwalk Bets (branch flipklick)
---
Execute **Start Protocol Flipklick Launch** for `firestarterpro/boardwalk-bets` (collaborator account: `flipklick`, branch: `flipklick`).

1. Locate Flipklick's Desktop `"Boardwalk bets"` folder (`[Environment]::GetFolderPath('Desktop')`, `OneDrive\Desktop`, or `~/Desktop`). If missing or not a git checkout, do NOT overwrite existing files; provide the safe clone commands for `https://github.com/firestarterpro/boardwalk-bets.git` and branch `flipklick`.
2. If the checkout exists, run `node tools/flipklick-launch.mjs` (do not discard or reset uncommitted changes). If `gh` is not signed in as `flipklick`, help run `gh auth login --hostname github.com` or `gh auth switch --user flipklick`.
3. Read `AGENTS.md`, `CLAUDE.md`, `README.md`, `docs/MASTER_PLAN.md`, and `docs/CABINET_CATALOG.md`.
4. Confirm you are on branch `flipklick` (only switch if clean or after approval). Never overwrite `firestarterpro`'s work or any local uncommitted changes.
5. Flag the two joint decisions clearly without changing them:
   - **Funk Brawls** (`public/src/brawl/brawl.js` / `brawlPerk`) vs. `docs/MASTER_PLAN.md` §19 combat exclusion.
   - **`Word Dice`** (listed in `docs/MASTER_PLAN.md` §19, planned / not yet implemented).
6. Present these exact choices and wait for Flipklick's pick:
   - **A.** Play/test the game locally (`npm run check && npm run simulate`, then `npm run dev`).
   - **B.** Develop features using OpenCode (edit on `flipklick`).
   - **C.** Collaborate through Microsoft Copilot (run `node tools/flipklick-launch.mjs --prompt copilot` and return the copy-ready prompt).
   - **D.** Collaborate through ChatGPT/Codex (run `node tools/flipklick-launch.mjs --prompt chatgpt` and `--prompt codex` and return the copy-ready prompts).
   - **E.** Push changes to GitHub through a reviewed PR (`flipklick` → agreed review branch; never force-push or merge).
   - **F.** Prepare a shareable website preview (local/LAN preview steps only; do NOT deploy or publish).
7. Hard rules: never trigger GitHub Actions, merge to `main`, deploy, change permissions, or publish a website without explicit owner (`firestarterpro`) approval.

Extra context from user (if any): $ARGUMENTS
