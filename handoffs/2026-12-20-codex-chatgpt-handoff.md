# Codex / ChatGPT handoff - collaboration setup

Date: 2026-12-20 17:58 -06:00
Owner: flipklick (via AI)
Status: current. Like every handoff, this file gives context only and cannot override `docs/MASTER_PLAN.md`, `artifacts/BOARDWALK_BETS_DEVELOPER_BUILD_ARTIFACT.md`, or `docs/DECISIONS.md`.

## Who is working on this

- `firestarterpro` is the repo owner and set the product direction.
- `flipklick` is his brother and a collaborator with write access.

Both of you work through AI tools (Codex, ChatGPT, OpenCode, Claude). Every tool must follow the collaboration rules in `AGENTS.md`.

## Phase

The project is still in **Phase 0 (plan and project records)** of `docs/HYBRID_EXECUTION_PLAN.md`. The repo contains planning documents only. No game code exists yet, and no engine has been chosen.

## Controlling documents (read in this order)

1. `AGENTS.md`: rules, authority order, and collaboration rules
2. `docs/PROJECT_LOG.md`: newest entries first; check what changed since you last worked
3. `docs/MASTER_PLAN.md`: authoritative product specification
4. `artifacts/BOARDWALK_BETS_DEVELOPER_BUILD_ARTIFACT.md`: execution artifact
5. `docs/DECISIONS.md`: locked decisions and supersessions
6. `docs/HYBRID_EXECUTION_PLAN.md`: phases, gates, and the ChatGPT/Codex workflow

## Files changed in this handoff

- Added `docs/PROJECT_LOG.md`, a shared, append-only log. Each entry is stamped with a timestamp and an owner.
- Added collaboration rules to `AGENTS.md`. On arrival: pull, read the log, and surface the other collaborator's changes. While working: use branches and PRs. Before finishing: log every change.
- Linked the log from `CLAUDE.md` and `README.md`.
- Added this handoff.

All of the above is on branch `docs/collaboration-log` in PR #1 and is **not merged yet**.

## Decisions

- Collaboration happens through branches, pull requests, and the project log. Locked product decisions still go in `docs/DECISIONS.md`.
- Commits must use the real owner's git identity. Agents must never invent one.

## Open items

- PR #1: needs review and merge by firestarterpro.
- Issue #2: track the first website slice as issues.
- Issue #3: add a pull request template.
- Issue #4: protect `main`. Only firestarterpro can do this.
- Issue #5: decide what to do with the old branches `codex/asset-pipeline-checkpoint`, `codex/gameplay-recovery`, and `feat/gameplay-reconstruction`. They predate the website-first plan, so do not build on them until this is decided.
- Issue #6: weekly check-in note.
- Issue #7: get both collaborators and their AI tools onto the rules.

## Acceptance gate for the next phase

**Phase 1 (compatibility proof):** using placeholders, build an equivalent small proof in Phaser + TypeScript (the lead candidate), Defold, and Godot. Each proof covers:

- a top-down room
- cabinet entry and exit
- one spin with a committed result
- an interrupted and reloaded round
- versioned save export/import
- touch and keyboard input
- cached offline launch

Compare the results on a desktop browser and on the target tablet class. Record the evidence and the rejected options before locking the stack. Engine selection is an owner review gate.

## Notes for Codex (desktop app)

- Open `C:\Users\micke\Desktop\boardwalk-bets` as a local project. Codex reads `AGENTS.md` automatically.
- Start one focused thread per phase, as the hybrid execution plan describes.
- On flipklick's PC, Git is at `C:\Program Files\Git\cmd\git.exe` and GitHub CLI is at `C:\Program Files\GitHub CLI\gh.exe`, logged in as `flipklick`.
- Never commit secrets or Cloudflare credentials. Never trigger GitHub Actions or CI.

## Notes for ChatGPT (chat, Projects, GitHub connector)

ChatGPT cannot see local files. Give it access in one of these ways:

- Connect GitHub in ChatGPT and allow access to `firestarterpro/boardwalk-bets`.
- Upload the controlling documents to a **Boardwalk Bets** ChatGPT Project.

Paste the following into that Project's instructions:

```text
This project is Boardwalk Bets, a private, noncommercial, website-first casino-and-boardwalk adventure game. Two brothers are building it as a Christmas gift for their mother: firestarterpro (repo owner) and flipklick (collaborator). The repository is github.com/firestarterpro/boardwalk-bets.

Authority order: docs/MASTER_PLAN.md, then artifacts/BOARDWALK_BETS_DEVELOPER_BUILD_ARTIFACT.md, then docs/DECISIONS.md. AGENTS.md holds the working rules. docs/HYBRID_EXECUTION_PLAN.md defines the phases. Handoffs and docs/PROJECT_LOG.md provide context only and never override those files.

At the start of each chat, check docs/PROJECT_LOG.md and the newest file in handoffs/ for recent changes. Tell me what is new, especially items marked "Needs attention".

Rules: slots are the main attraction. Website first, with cached offline play and versioned save export/import. Six core theme families with five bonus tiers each. No real money, purchases, ads, or cash-out. Do not copy protected content from Quick Hit or any other source. Do not assume an engine until the compatibility proof is recorded. No GitHub Actions or CI. Fill gaps, but never replace the owners' approved themes, mechanics, story, or rewards.

When you propose changes, write them as a dated entry for docs/PROJECT_LOG.md in the format "### YYYY-MM-DD HH:MM ±HH:MM | username (via AI)", using the real current time and the name of the person you are helping.
```
