<!-- stack-sync: rules header v1 -->
# Boardwalk Bets agent rules

Import and follow `firestarterpro/stacks-attacks/AGENTS.md`. These additions are project-specific.

## Authority order

1. `docs/MASTER_PLAN.md` is authoritative.
2. `artifacts/BOARDWALK_BETS_DEVELOPER_BUILD_ARTIFACT.md` is the execution artifact.
3. `docs/DECISIONS.md` records locked decisions and supersessions.
4. `docs/HYBRID_EXECUTION_PLAN.md` records hybrid execution and hosting context (website stack superseded by `docs/DECISIONS.md`).
5. `README.md` is the concise entry point.
6. Older handoffs are historical and cannot override the files above.

If sources conflict, follow the higher authority and correct the stale source. Do not silently average incompatible plans.

## Collaboration: firestarterpro and flipklick

- The canonical GitHub repository is `firestarterpro/boardwalk-bets` until a transfer is independently confirmed. `FirestartedProfessionally` is a planned collaboration organization, not an assumed current repository owner.
- The implementation currently lives on `feat/gameplay-reconstruction`, not the documentation-only `main`. `flipklick` is the dedicated development branch created from `feat/gameplay-reconstruction` at `635e337`. Never conclude game code is absent after inspecting `main` alone.
- `firestarterpro` is the repository owner (`admin`) who directs the product and approves consequential changes; `flipklick` is a collaborator (`write` push access) who contributes game work on `flipklick` and opens PRs back to `feat/gameplay-reconstruction`. Do not merge directly into `main` or deploy without explicit owner approval.
- Before editing, fetch and inspect remote branches, current checkout, `git status`, recent commits and open PRs. Read this file, the master plan, decisions, and relevant current handoffs. Read the shared Stacks Attacks rules where accessible. If Storage Index is unavailable, state that and use verified GitHub/local evidence; do not claim a scan ran.
- Keep the owner's local `C:\Templar Archives\Boardwalk Bets` checkout and its uncommitted audio/music/voice changes untouched. On another machine, use a separate clone or worktree. Never reset, force-push, clean, discard, or overwrite anyone else's work.
- Each agent must identify the actual GitHub account, branch, machine and worktree it is using. Git commit identity must reflect the real contributor; do not equate `git config user.name` with verified GitHub identity. Clearly attribute human decisions versus agent proposals and work.
- Use branches and PRs for reviewable changes; avoid competing writes to the same files. Check for new commits/PRs before work, and report changes, conflicts, tests and remaining issues at handoff. PRs are proposals until merged; local edits are not pushed work.
- Record important decisions in `docs/DECISIONS.md` only with owner approval. Handoffs and collaboration logs provide context, never replace master-plan authority. Coordinate with PR #1 (`docs/collaboration-log`); do not blindly merge its outdated claim that no game code exists.
- Do not silently discard or reimplement existing gameplay. Reconcile actual game code and authoritative decisions, including the Funk Brawls conflict, before changing features.
- No secrets in Git, no GitHub Actions/CI, no unapproved deployments, repository transfers, permission changes, or deletions. Run appropriate local checks at the completed checkpoint and distinguish reported checks from independently verified ones.

## Product rules

- This is a private, noncommercial Christmas gift for the owner's mother.
- Delivery is **website first**, with cached offline play and versioned save export/import.
- Android packaging begins around 20+ distinct playable cabinets after compatibility, migration, signed-update, and tablet validation.
- The game contains no real money, cash-out, purchases, ads, payment fields, or public-distribution requirement.
- Slots are the main attraction. Exploration, story, and side games support them rather than displace them.
- Ship at least 10 distinct themes and scale toward approximately 20 distinct playable cabinets. Cabinets are physical/playable presentations of themes; a theme may support multiple variants.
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
