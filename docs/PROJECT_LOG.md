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

### 2026-12-20 17:41 -06:00 | flipklick (via AI)

- **Type:** change
- **Summary:** Added this shared project log and rules requiring every session to read recent entries on arrival and record its own changes with a timestamp and owner. Linked it from `AGENTS.md`, `CLAUDE.md`, and `README.md`.
- **Files:** `docs/PROJECT_LOG.md`, `AGENTS.md`, `CLAUDE.md`, `README.md`
- **Branch/PR:** `docs/collaboration-log`
- **Needs attention:** firestarterpro, please review the collaboration rules in `AGENTS.md` and approve or adjust them.
