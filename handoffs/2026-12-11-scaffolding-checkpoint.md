# Boardwalk Bets build checkpoint — 2026-12-11

## Scope set for the next pass

Ken directed this pass toward scaffolding, boilerplate, asset pipelines, and simple scripts. A separate chat will take ownership of gameplay loop architecture, physics, state machines, and difficult game bugs. Do not reopen those engine decisions in this pass. Ken also asked for local checkpoints so later agents can audit progress.

## Checkpoint A — scope transition

- The experimental reel-layout edits made immediately before this clarification were removed from `public/src/game.js`, `public/src/storage.js`, `public/src/app.js`, `public/index.html`, `public/styles.css`, and `tools/simulate.mjs`.
- Existing implementation work in those files was preserved.
- Checks had been attempted before the scope change; no checks are being run under the new instruction.

## Checkpoint B — asset pipeline scaffold

- `public/assets/slots.json` declares stable IDs for three scene images, supplied character references, the replaceable cabinet frame, ten theme families, and story/bonus overlays.
- `tools/asset-pipeline.mjs` provides `list` and `stage <slot-id> <source-image>`; staging copies an image and updates the slot manifest while retaining the source.
- `docs/ASSET_PIPELINE.md` records the command usage, dimensions policy, approval boundary, and which supplied images are references rather than production-ready cutouts.
- The pipeline does not image-process assets or wire staged files into runtime presentation. That runtime integration can be assigned with the game architecture work.

## Verification and publication

- No verification was performed after the user's instruction not to test this pass.
- GitHub publication was requested and authorized. Keep unrelated pre-existing local build work out of the focused scaffold commits.
- Focused checkpoint commit `58f8c92` (`Add replaceable artwork slot pipeline`) is published on `origin/codex/asset-pipeline-checkpoint`.
- Branch link: https://github.com/firestarterpro/boardwalk-bets/tree/codex/asset-pipeline-checkpoint
- No pull request was opened; the branch is available for the next agent to inspect or extend.

## Checkpoint C — gameplay chat handoff

- Added `handoffs/2026-12-11-gameplay-architecture-handoff.md` with authority documents, current source map, known limits, scope boundaries, and next-chat sequence.
- It explicitly warns that the pushed branch contains only the focused asset work while broader pre-existing implementation files remain dirty in the local checkout.
- No gameplay files were changed and no tests were run in this checkpoint.
