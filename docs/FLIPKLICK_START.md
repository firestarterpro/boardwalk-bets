# Flipklick Start Guide — Start Protocol Flipklick Launch

The fastest way to work on **Boardwalk Bets** (`firestarterpro/boardwalk-bets`) on branch **`flipklick`** is the reusable OpenCode startup protocol:

- **Exact trigger phrase:** `Start Protocol Flipklick Launch`
- **Slash command (OpenCode TUI):** `/flipklick-launch`
- **Launcher script (live status, menu A–F, and copy-ready prompts):** `node tools/flipklick-launch.mjs`
- **Generate live prompts anytime:**
  - `node tools/flipklick-launch.mjs --prompt copilot`
  - `node tools/flipklick-launch.mjs --prompt chatgpt`
  - `node tools/flipklick-launch.mjs --prompt codex`
  - `node tools/flipklick-launch.mjs --prompt all`

---

## One-Time Setup on Flipklick's PC

So **`Start Protocol Flipklick Launch`** works even from a **fresh OpenCode session started outside the repo folder**:

1. Ensure Git, Node.js, and GitHub CLI (`gh`) are installed and signed in as `flipklick`:
   ```powershell
   gh auth login --hostname github.com
   ```
2. Clone (if Desktop `"Boardwalk bets"` is not already cloned) and check out `flipklick`:
   ```powershell
   $d = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Boardwalk bets'
   git clone https://github.com/firestarterpro/boardwalk-bets.git "$d"
   cd "$d"
   git checkout -B flipklick origin/flipklick
   ```
3. Install the global OpenCode command, skill, and `AGENTS.md` trigger (idempotent — preserves existing OpenCode settings):
   ```powershell
   powershell -ExecutionPolicy Bypass -File tools\setup-flipklick-opencode.ps1
   ```
   This installs:
   - `~/.config/opencode/commands/flipklick-launch.md` (`/flipklick-launch`)
   - `~/.config/opencode/skills/flipklick-launch/SKILL.md` (`Start Protocol Flipklick Launch`)
   - Trigger block inside `~/.config/opencode/AGENTS.md`

After that, open any fresh OpenCode session on his PC and simply type:

```text
Start Protocol Flipklick Launch
```

---

## What the Protocol Does

1. Finds Desktop `"Boardwalk bets"` (or gives safe clone commands if missing — never overwrites files).
2. Checks `gh auth status` (expects `flipklick`), fetches `origin`, checks `git status --short`, and reports current branch/HEAD/open PRs without discarding uncommitted changes.
3. Loads live game truth: version, `public/sw.js` cache, 22 slot cabinets, 6 world scenes, 52 music tracks, 44 voice clips, `docs/MASTER_PLAN.md`, and optional side features (**Funk Brawls** and bounded virtual-credit **Pier & Prize Shops**, owner-approved 2026-12-23; planned **`Word Dice`**).
4. Presents choices **A–F**:
   - **A.** Play/test the game locally (`npm run check && npm run simulate`, then `npm run dev`).
   - **B.** Develop features using OpenCode (on `flipklick`, isolated from `firestarterpro`).
   - **C.** Collaborate through Microsoft Copilot (live copy-ready prompt).
   - **D.** Collaborate through ChatGPT/Codex (live copy-ready prompts).
   - **E.** Push changes to GitHub through a reviewed PR (`flipklick` → PR; no force-push or self-merge).
   - **F.** Prepare a shareable website preview (local/LAN preview steps only; **no deploy/publish without owner approval**).
5. Enforces safety rails: never triggers GitHub Actions, merges to `main`, deploys, changes permissions, or publishes without owner (`firestarterpro`) approval.

---

## Fallback Copy-Paste Prompts (Static Reference)

For always-current SHAs and asset counts, prefer `node tools/flipklick-launch.mjs --prompt all`.

### Microsoft Copilot (Windows app with GitHub access)
```text
Inspect firestarterpro/boardwalk-bets on branch `flipklick`.
Read README.md, AGENTS.md, docs/MASTER_PLAN.md, docs/CABINET_CATALOG.md, and docs/DECISIONS.md.
Summarize: (1) all 22 slot cabinets and where faces (public/assets/cabinets/) and symbols (public/assets/themes/<theme>/) live, (2) the 6 scenes, 6-chapter story, 3 word puzzles (+ Word Dice as a joint decision), 52 music tracks, 44 voice clips, and Funk Brawls (joint decision vs. MASTER_PLAN.md §19), and (3) talking points to review with firestarterpro.
Website-first noncommercial gift for Mom: no real money, no ads, no GitHub Actions, no merge to main or deploy.
```

### ChatGPT / Codex
```text
Work with firestarterpro/boardwalk-bets on branch `flipklick` (website-first gift for Mom; native ES-module JS, HTML5 Canvas, Web Audio, offline Service Worker, Cloudflare Worker gate).
22 cabinets across 10 themes, 3 grids, 30 core bonus tiers + Tennessee 5-tier ladder, 6 scenes, 6-chapter story (finishable at 0 credits), 3 word puzzles (Word Dice is planned), 52 music tracks, 44 voice clips.
Owner-approved 2026-12-23: Funk Brawls (public/src/brawl/brawl.js) is an approved optional side game, and bounded virtual-credit Pier & Prize Shops are approved (reconciled in docs/MASTER_PLAN.md §19).
Paths: public/assets/cabinets/, public/assets/themes/<theme>/, public/assets/characters/{portraits,walking,brawl}/, public/assets/{music,voices}/, public/src/{core,slots,world,brawl,audio}/.
Run `npm run check && npm run simulate` after edits. Never trigger GitHub Actions, merge to main, deploy, or change permissions without owner approval.
```
