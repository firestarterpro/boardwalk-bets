<!-- stack-sync: rules header v1 -->
# Boardwalk Bets agent rules

Import and follow `firestarterpro/stacks-attacks/AGENTS.md`. These additions are project-specific.

## Authority order

1. `docs/MASTER_PLAN.md` is authoritative.
2. `artifacts/BOARDWALK_BETS_DEVELOPER_BUILD_ARTIFACT.md` is the execution artifact.
3. `docs/DECISIONS.md` records locked decisions and supersessions.
4. `README.md` is the concise entry point.
5. Older handoffs are historical and cannot override the files above.

If sources conflict, follow the higher authority and correct the stale source. Do not silently average incompatible plans.

`docs/PROJECT_LOG.md` is the shared collaboration log. It records context, not authority, and cannot override the files above.

## Collaboration rules

Two people (`firestarterpro` and `flipklick`) work on this repo, often through AI agents. Every session follows these steps.

On arrival, before any edits:

1. Run `git pull` and `git status`. Do not overwrite or discard uncommitted work you did not create.
2. Read the newest entries in `docs/PROJECT_LOG.md` and review `git log` for commits since you last worked here.
3. Tell the person you are helping about anything new from the other collaborator, especially entries marked **Needs attention**, before starting the task.

While working:

- Work on a branch and open a pull request instead of pushing directly to `main`, unless the person explicitly asks otherwise.
- Commits must carry the real owner's git identity. If `git config user.name` or `user.email` is empty, stop and ask; never invent one.

Before finishing:

- Add an entry at the top of the Entries section of `docs/PROJECT_LOG.md` for every meaningful change, note, open question, or decision, using the format described in that file.
- Every entry must include a timestamp taken from the system clock (with UTC offset) and the owner's GitHub username, plus `via AI` when an agent did the work.
- Record locked decisions in `docs/DECISIONS.md` too; the log entry links to them.
- Commit the log entry together with the change it describes.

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
- Engine/stack selection is open until a documented compatibility comparison covers website-first delivery, cached offline play, export/import, world systems, responsive slot UI, deterministic recovery, 20+ cabinet scaling, and eventual Android packaging.
- Do not assume Godot, React/TypeScript/Vite, GDevelop, Flutter/Flame, or any recovered stack before that decision.
- No secrets in the repository. Do not trigger GitHub Actions or CI.
