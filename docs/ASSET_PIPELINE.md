# Artwork slot pipeline

`public/assets/slots.json` is the stable catalog for replaceable artwork. It maps each world, character, cabinet theme, and overlay slot to its expected dimensions, current source, status, and provenance. The existing game can keep drawing its own placeholders while production art is staged.

## Commands

```powershell
node tools/asset-pipeline.mjs list
node tools/asset-pipeline.mjs stage theme.americana.topper "C:\path\to\approved-art.png"
```

`stage` preserves the supplied source and copies it to `public/assets/production/`. It updates the selected slot’s `src`, `status`, and provenance in `slots.json`. Slot IDs stay stable; the generated filename is derived from the ID.

The command copies files as-is. Compare the actual file with the slot’s target dimensions and focal point before staging. The website reads world art, the walking sheet, cabinet backgrounds, and toppers from the slot manifest. The existing portrait, symbol, and overlay sources remain available for future approved artwork. The walking sheet runtime accepts the supplied reference or an aligned 512×384 production sheet. Keep changing labels and results in the UI.

When releasing changed assets, increment the shell cache version in `public/sw.js`. The service worker stages the manifest and its referenced assets before switching to the new cache.

## Current supplied references

- Boardwalk/ship, corridor, and casino floor images are retained as scene references.
- The four-character portrait and directional sprite sheets are references; production sprite extraction and frame alignment remain to be done.
- The Egyptian cabinet image is a replaceable presentation placeholder. Reel symbols, reels, and controls remain live UI.
- Ten theme families have topper, background, and symbol slots. All 22 cabinets have staged symbol art (256 px PNG). The sources were resized before staging.
