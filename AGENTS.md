<!-- stack-sync: rules header v1 -->
# Boardwalk Bets agent rules

Import and follow `firestarterpro/stacks-attacks/AGENTS.md`. These additions are project-specific.

## Authority order

1. `docs/MASTER_PLAN.md` is authoritative.
2. `artifacts/BOARDWALK_BETS_DEVELOPER_BUILD_ARTIFACT.md` is the execution artifact.
3. `docs/DECISIONS.md` records locked decisions and supersessions.
4. `docs/WEBSITE_STACK.md` records the website stack decision.
5. `README.md` is the concise entry point and directory map.
6. Older handoffs and `docs/archive/` are historical and cannot override the files above.

If sources conflict, follow the higher authority and correct the stale source. Do not silently average incompatible plans.

## Collaboration: firestarterpro and flipklick

- Canonical GitHub repository: `firestarterpro/boardwalk-bets`.
- Branches:
  - `main`: live, organized playable game (default branch for browsing, Copilot 365, and ChatGPT).
  - `feat/gameplay-reconstruction`: owner (`firestarterpro`, `admin`) active development branch (local checkout: `C:\Templar Archives\Robotics Facility\Boardwalk Bets`).
  - `flipklick`: collaborator (`flipklick`, `write` push access) development branch. Use a separate clone or worktree; open PRs back for review.
- Before editing, fetch and inspect remote branches, current checkout, `git status`, recent commits, and open PRs. Never reset, force-push, clean, discard, or overwrite someone else's uncommitted work.
- Identify the actual GitHub account, branch, machine, and worktree being used. Keep human decisions distinct from AI proposals and work.
- Run `npm run check && npm run simulate` once when work is complete. Do not trigger GitHub Actions or CI. No unapproved deployments, repository transfers, permission changes, or secrets in Git.
- Approved optional side features (do not silently delete code; keep slots-first priority):
  - **Funk Brawls (`public/src/brawl/brawl.js` / `brawlPerk`)** — **OWNER-APPROVED 2026-12-23** as an optional side game (reconciled in `docs/MASTER_PLAN.md` §19).
  - **Pier & Prize Shops** — **OWNER-APPROVED 2026-12-23** as bounded virtual-credit-only shops (cosmetics, cabin decorations, collectibles; no extra currency).
  - **`Word Dice`** (listed in `docs/MASTER_PLAN.md` §19) — planned, not yet implemented.
- **Startup protocol for `flipklick`:** When the user says **`Start Protocol Flipklick Launch`** (or runs `/flipklick-launch`), load `.opencode/skills/flipklick-launch/SKILL.md` (command: `.opencode/commands/flipklick-launch.md`), run `node tools/flipklick-launch.mjs`, verify `flipklick` auth/branch without overwriting uncommitted edits, present choices **A–F**, and generate live prompts for Copilot, ChatGPT, and Codex. One-time global install for fresh OpenCode sessions: `tools/setup-flipklick-opencode.ps1`. Details: `docs/FLIPKLICK_START.md`.

## Product rules

- This is a private, noncommercial Christmas gift for the owner's mother.
- Delivery is **website first**, with cached offline play and versioned save export/import.
- Android packaging begins around 20+ distinct playable cabinets after compatibility, migration, signed-update, and tablet validation.
- The game contains no real money, cash-out, purchases, ads, payment fields, or public-distribution requirement.
- Slots are the main attraction. Exploration, story, and side games support them rather than displace them.
- Ship at least 10 distinct themes and scale toward approximately 20 distinct playable cabinets (currently 22 cabinets implemented).
- Preserve the six-core-cabinet, five-tier-each, 30-tier campaign backbone.
- Preserve named directions including Americana/service, NASA/space, AI/tech, general sports, Dallas Cowboys, Internet/social trends, movies/music/TV/games, and Dolly Parton/country/older stars.
- Quick Hit Casino Slots is a feel reference only. Do not copy protected art, names, sounds, layouts, text, or proprietary content.
- AI completes gaps. It must not replace approved themes, mechanics, rewards, story spine, graphics contract, release path, or exclusions.
- Choose the easiest attractive avatar implementation; no likeness is required.
- Build the normal game first. A Christmas gift presentation is deferred to final polish.
- Make reversible creative and technical decisions autonomously. Record meaningful decisions; do not stop for ordinary implementation choices.
- Prioritize: Mom's slot fun > polished casino play > exploration/story > side games > infrastructure cleverness.
- Preserve committed outcomes and exactly-once rewards across interruptions and updates.
- Story completion must not require lucky wins, credits, wagers, jackpots, or word-game victories.
- Target readable touch-first use on a modest 2020-era Android tablet while preserving keyboard and touch website controls.
- Website stack is locked in `docs/DECISIONS.md` and `docs/WEBSITE_STACK.md` (dependency-free native ES-module JS, HTML5 Canvas, CSS, Web Audio, Service Worker, Cloudflare Workers); Android packaging remains open until compatibility, migration, signed-update, and tablet validation around 20+ cabinets.
- Do not assume Godot, React/TypeScript/Vite, GDevelop, Flutter/Flame, or any unapproved Android wrapper before that Android packaging decision.
- No secrets in the repository. Do not trigger GitHub Actions or CI.
