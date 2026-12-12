# Artwork slot pipeline

`public/assets/slots.json` is the stable catalog for replaceable artwork. It maps each world, character, cabinet theme, and overlay slot to its expected dimensions, current source, status, and provenance. The existing game can keep drawing its own placeholders while production art is staged.

## Commands

```powershell
node tools/asset-pipeline.mjs list
node tools/asset-pipeline.mjs stage theme.americana.topper "C:\path\to\approved-art.png"
```

`stage` preserves the supplied source and copies it to `public/assets/production/`. It updates the selected slot’s `src`, `status`, and provenance in `slots.json`. Slot IDs stay stable; the generated filename is derived from the ID.

The command copies files as-is. It does not resize, crop, slice sprite sheets, optimize images, or connect staged artwork to runtime rendering. Compare the actual file with the slot’s target dimensions and focal point, then make runtime integration as a separate change. Do not stage unapproved artwork as final art.

## Current supplied references

- Boardwalk/ship, corridor, and casino floor images are retained as scene references.
- The four-character portrait and directional sprite sheets are references; production sprite extraction and frame alignment remain to be done.
- The Egyptian cabinet image is a replaceable presentation placeholder. Reel symbols, reels, and controls remain live UI.
- Ten theme families have topper, background, and symbol slots. Production art is still absent for those slots.
