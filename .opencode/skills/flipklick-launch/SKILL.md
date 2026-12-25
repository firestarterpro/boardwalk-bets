---
name: Start Protocol Flipklick Launch
description: Trigger when the user says "Start Protocol Flipklick Launch" to safely locate/update the Desktop Boardwalk bets repo on branch flipklick, verify GitHub auth, load rules/assets/master plan, and offer choices A-F with live Copilot/ChatGPT/Codex prompts.
---
# Start Protocol Flipklick Launch

Use this protocol whenever the user says **`Start Protocol Flipklick Launch`** or runs **`/flipklick-launch`** for `firestarterpro/boardwalk-bets`.

## Steps

1. **Locate checkout safely:** Look for `"Boardwalk bets"` (or `"Boardwalk Bets"` / `"boardwalk-bets"`) on the user's Desktop (`[Environment]::GetFolderPath('Desktop')`, `OneDrive\Desktop`, or `~/Desktop`). Never delete or overwrite existing files.
   - If not cloned yet, run or display:
     ```powershell
     $d = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Boardwalk bets'
     git clone https://github.com/firestarterpro/boardwalk-bets.git "$d"
     cd "$d"
     git checkout -B flipklick origin/flipklick
     ```
2. **Run launcher:** Inside the checkout, run:
   ```powershell
   node tools/flipklick-launch.mjs
   ```
   This safely checks `gh auth status` (expecting `flipklick`), fetches `origin`, reports `git status --short`, current branch, remote commits, open PRs, live cabinet/scene/music/voice counts, Service Worker cache version, and joint decisions.
3. **Read governing docs:** `AGENTS.md`, `CLAUDE.md`, `README.md`, `docs/MASTER_PLAN.md`, and `docs/CABINET_CATALOG.md`.
4. **Keep work isolated:** Always work on `flipklick`. Keep `firestarterpro` and `flipklick`'s work separate. Never reset, clean, force-push, or overwrite uncommitted edits.
5. **Preserve Master Plan & joint decisions:** Do not automatically change or remove:
   - **Funk Brawls** (`public/src/brawl/brawl.js` / `brawlPerk`) vs. `docs/MASTER_PLAN.md` §19 combat exclusion.
   - **`Word Dice`** (listed in `docs/MASTER_PLAN.md` §19, not yet built).
6. **Offer exact choices (A–F):**
   - **A.** Play/test the game locally (`npm run check && npm run simulate`, then `npm run dev`).
   - **B.** Develop features using OpenCode (edit on `flipklick`).
   - **C.** Collaborate through Microsoft Copilot (`node tools/flipklick-launch.mjs --prompt copilot`).
   - **D.** Collaborate through ChatGPT/Codex (`node tools/flipklick-launch.mjs --prompt chatgpt` and `--prompt codex`).
   - **E.** Push changes to GitHub through a reviewed PR (`flipklick` → PR; no self-merge or force-push).
   - **F.** Prepare a shareable website preview (local LAN/preview checklist only; no deploy or publish without owner approval).
7. **Hard safety limits:** Do **not** trigger GitHub Actions, merge to `main`, deploy, change repository permissions, or publish a website without explicit `firestarterpro` approval.
