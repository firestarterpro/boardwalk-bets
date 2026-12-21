# Project log

Shared, append-only record of notes and changes so every collaborator, and every AI session, knows what happened since they last worked on the repo.

This log is not an authority. It cannot override `docs/MASTER_PLAN.md`, the build artifact, or `docs/DECISIONS.md`. Locked decisions still belong in `docs/DECISIONS.md`; mention them here and link to them.

## How to add an entry

- Add new entries at the top of the Entries section (newest first). Never edit or delete someone else's entry; add a follow-up entry instead.
- Every entry heading has a timestamp and an owner: `### YYYY-MM-DD HH:MM ±HH:MM | owner`.
  - Get the timestamp from the system clock, never by guessing (PowerShell: `Get-Date -Format 'yyyy-MM-dd HH:mm zzz'`; bash: `date '+%Y-%m-%d %H:%M %:z'`).
  - The owner is the GitHub username of the person the work is for (`git config user.name`), plus `via AI` when an AI agent made the change.
- Pick one type: `change`, `note`, `question`, or `decision`.
- Keep it short: what happened, why, which files, and anything the other person needs to do.

Template:

```markdown
### 2026-01-01 12:00 -06:00 | username (via AI)

- **Type:** change
- **Summary:** One or two sentences.
- **Files:** `path/one`, `path/two`
- **Branch/PR:** branch name or PR link
- **Needs attention:** Anything the other collaborator should review or answer, or "none".
```

## Entries

### 2026-12-20 18:58 -06:00 | flipklick (via AI)

- **Type:** note
- **Summary:** Reviewed the planned slot-machine behavior with flipklick. Confirmed the repository still contains planning documents only; no game code or playable slot implementation exists. Added a handoff with the shared slot rules and current implementation status.
- **Files:** `docs/PROJECT_LOG.md`, `handoffs/2026-12-20-slot-machine-review.md`
- **Branch/PR:** `docs/collaboration-log` (PR #1)
- **Needs attention:** firestarterpro, review the planned slot behavior in the handoff when convenient; no decision requested.

### 2026-12-20 17:58 -06:00 | flipklick (via AI)

- **Type:** change
- **Summary:** Added a Codex/ChatGPT handoff with the current phase, open items, the next gate (Phase 1 compatibility proof), and paste-ready ChatGPT Project instructions. Pointed the README start list at this newest handoff.
- **Files:** `handoffs/2026-12-20-codex-chatgpt-handoff.md`, `README.md`, `docs/PROJECT_LOG.md`
- **Branch/PR:** `docs/collaboration-log` (PR #1)
- **Needs attention:** firestarterpro, if you use ChatGPT Projects for this game, you can paste the same instructions block from the handoff.

### 2026-12-20 17:45 -06:00 | flipklick (via AI)

- **Type:** note
- **Summary:** Opened GitHub issues for collaboration improvements: first-slice task tracking (#2), a PR template (#3), protecting `main` (#4), cleaning up old branches (#5), a weekly check-in note (#6), and getting both of us onto the collaboration rules (#7).
- **Files:** `docs/PROJECT_LOG.md`
- **Branch/PR:** `docs/collaboration-log` (PR #1)
- **Needs attention:** firestarterpro, please answer #4 (only you can turn on branch protection) and #5 (keep or delete the old branches).

### 2026-12-20 17:41 -06:00 | flipklick (via AI)

- **Type:** change
- **Summary:** Added this shared project log and rules requiring every session to read recent entries on arrival and record its own changes with a timestamp and owner. Linked it from `AGENTS.md`, `CLAUDE.md`, and `README.md`.
- **Files:** `docs/PROJECT_LOG.md`, `AGENTS.md`, `CLAUDE.md`, `README.md`
- **Branch/PR:** `docs/collaboration-log`
- **Needs attention:** firestarterpro, please review the collaboration rules in `AGENTS.md` and approve or adjust them.
