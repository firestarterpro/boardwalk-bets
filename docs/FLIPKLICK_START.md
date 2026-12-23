# Flipklick Start Guide — Copy-Paste Prompts

Use these prompts in order so your local folder, Copilot 365, and ChatGPT all see the **exact same organized game** (22 slot cabinets, 6 world scenes, music, voices, 30 core bonus tiers + Tennessee 5-tier ladder, 3 word puzzles, and Funk Brawls).

- **GitHub repo:** `https://github.com/firestarterpro/boardwalk-bets`
- **Your branch:** `flipklick` (you have `write` push access; open PRs back to `main` or `feat/gameplay-reconstruction` when ready)
- **No GitHub Actions / CI:** Always run `npm run check && npm run simulate` locally at the end of a change.

---

## 1. OpenCode (fresh session — run FIRST on your PC)

Paste this into a fresh OpenCode session:

```text
Set up or update my local copy of firestarterpro/boardwalk-bets in the "Boardwalk bets" folder on my Desktop.

1. Find my Desktop path (PowerShell: [Environment]::GetFolderPath('Desktop')) and check the "Boardwalk bets" folder.
   - If it is not a git repo yet (or is empty), clone https://github.com/firestarterpro/boardwalk-bets.git into it.
   - If it already exists as a git repo, run git status first. Do NOT discard any local uncommitted changes without asking me.
2. Fetch origin and switch to the `flipklick` branch (git fetch origin && git checkout -B flipklick origin/flipklick, ONLY if working tree is clean or after stashing with my approval).
3. Read AGENTS.md, CLAUDE.md, README.md, docs/CABINET_CATALOG.md, and docs/MASTER_PLAN.md.
4. Run `npm run check && npm run simulate` and report the exact PASS/FAIL lines.
5. Summarize the organized folder tree so I know where to edit:
   - Slot machine faces/frames: public/assets/cabinets/
   - Theme symbols, toppers, and backgrounds: public/assets/themes/<theme>/
   - Character portraits, walking sheets, and fighters: public/assets/characters/
   - Slot code & cabinet UI: public/src/slots/
   - Core game logic & math: public/src/core/
   - World, story, NPCs & word puzzles: public/src/world/
   - Music & voices: public/assets/music/, public/assets/voices/, public/src/audio/
6. Do NOT push, merge to main, deploy, or trigger GitHub Actions. Tell me when it's ready to start `npm run dev` and edit features (like updating slot machine faces).
```

---

## 2. Copilot 365 (Windows app with GitHub access)

Paste this into a fresh Copilot 365 chat:

```text
Inspect the GitHub repository firestarterpro/boardwalk-bets (branch `main` or `flipklick` — both now contain the organized playable game).

Read:
- README.md
- AGENTS.md
- docs/MASTER_PLAN.md
- docs/CABINET_CATALOG.md
- docs/DECISIONS.md

Then give me a clear summary of:
1. All 22 playable slot cabinets grouped by theme family, and where each cabinet's face image and symbols live under public/assets/.
2. All ship/boardwalk scenes (including pier and prize shop), the 6-chapter mystery story, the 3 built word puzzles (+ Word Dice still planned), the music/voice systems, and Funk Brawls (owner-approved 2026-12-23 as an optional side game).
3. The exact folder map so I can talk through updates (like redesigning slot machine faces, symbols, or bonus screens) with firestarterpro accurately.

Remember: this is a private, noncommercial website-first Christmas gift for Mom (no real money, no ads, no GitHub Actions).
```

---

## 3. ChatGPT (Director & brainstorming engine)

Paste this into a fresh ChatGPT session (or Project instructions):

```text
You are my director and brainstorming partner for **Boardwalk Bets**, a private, noncommercial cruise-ship casino adventure made as a Christmas gift for firestarterpro's mom.

Current verified project facts (GitHub: firestarterpro/boardwalk-bets, branches `main` and `flipklick`):
- Stack: dependency-free native ES-module JS, HTML5 Canvas, CSS, Web Audio, offline Service Worker (`public/sw.js`), Cloudflare Worker password gate (`worker/index.js`). Android packaging waits until after website stability at 20+ cabinets.
- Scale: 22 playable slot cabinets across 10 themes (6 owner-locked core families + expansion themes + Tennessee Talkin' & Encore), 3 grids (3×3 Classic, 3×5 Tower, 5×5 Grand Tower), 30 core interactive bonus tiers + Tennessee 5-tier ladder.
- World & extras: 6 connected scenes (boardwalk, corridor, casino, lounge, deck, vip), 6-chapter boat mystery finishable at 0 credits, 16 playable stars, 3 word puzzles (Boardwalk Words, Lucky Letter Wheel, Cargo Shuffle; Word Dice is planned), music (42 tracks) & voice (44 clips) systems, Christmas welcome card.
- Owner-approved 2026-12-23: Funk Brawls (`public/src/brawl/brawl.js`) is an approved optional side game, and bounded virtual-credit prize shops are approved (reconciled in `docs/MASTER_PLAN.md` §19).
- Key rules: Quick Hit Casino Slots is a feel reference only (no copied IP). No real money, ads, purchases, or GitHub Actions. Slots are the main attraction.

Folder layout:
- Cabinet faces: `public/assets/cabinets/`
- Theme symbols/toppers/backgrounds: `public/assets/themes/<theme>/`
- Characters: `public/assets/characters/{portraits,walking,brawl}/`
- Code: `public/src/{core,slots,world,brawl,audio}/`

Help me brainstorm, prioritize, and write clear implementation briefs that I can hand straight to OpenCode on my `flipklick` branch. Always separate verified facts from new ideas, and ask clarifying questions only when a decision changes gameplay or owner-locked rules.
```
