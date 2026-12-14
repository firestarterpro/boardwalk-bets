# Boardwalk Bets Asset Inventory

All files are prototype placeholders authored for this repository. No Copilot final assets are present or approved. Every slot remains replaceable through `public/assets/manifest.json`.

| Slot group | Contract | Current placeholder | Provenance | Replacement rule |
|---|---|---|---|---|
| World floor and walking avatar | 64×64 tile, 64×96 frame, 512×384 sheet, bottom center anchor, 40×28 footprint | Canvas drawn geometry | Original prototype drawing | Replace through the world manifest while preserving collision and anchor data |
| Harbor Lights topper, theme and symbols | 1024×192, 512×512 and 256×256 masters | CSS gradients and original placeholder atlas | Original repository generated design | Replace individual slots and retain dynamic reels and UI outside artwork |
| Starboard Showdown topper, theme and symbols | 1024×192, 512×512 and 256×256 masters | CSS gradients and original placeholder atlas | Original repository generated design | Replace individual slots and retain dynamic reels and UI outside artwork |
| Bonus and story overlays | 1280×800 overlay, 1024×1024 feature illustration, 960×540 story art | Text and CSS component | Original UI placeholder | Preserve live labels, meter, rewards and controls as engine elements |
| Portrait and topper anchors | 512×512 portrait, declared anchors | No portrait, `topper_center`, `reel_window`, `character_anchor`, `bonus_overlay`, `primary_control`, `story_panel` in manifest | Placeholder contract | Add approved image with provenance and focal point before production art integration |


## Tennessee Talkin’: Cinderella • Mother Goose — 16-Asset Audit (2026-12-12)

Source Drive folder: `1vmoCTNBrX-i5vnklVYlB7O04f-MdwEOl` (`Boardwalk Bets Production Art v1/02-gemini-outputs/masters/tennessee-talkin`). Raw masters preserved untouched; optimized runtime derivatives generated into `public/assets/production/` and registered in `public/assets/slots.json`.

| Source Filename | Intended Use | Source Dims | Alpha / Transparency | Crop Safety & Contamination | Runtime Derivative | Final Repo Path | Blocker |
|---|---|---|---|---|---|---|---|
| `01charactermaster.png` | Honky-Tonk / Rhinestone performer | `1331×1996` | RGBA (75.2% transparent, clean edges) | Safe margins, zero contamination | `400×600` RGBA PNG | `/assets/production/tennessee-character-master.png` | None |
| `02characterbackwoods.png` | Backwoods performer state | `1664×2496` | RGBA (76.3% transparent, clean edges) | Normalized to `400×600` to match Master/Cinderella | `400×600` RGBA PNG | `/assets/production/tennessee-character-backwoods.png` | None |
| `03charactercinderella.png` | Cinderella finale performer | `1331×1996` | RGBA (60.4% transparent, clean edges) | Safe margins, zero contamination | `400×600` RGBA PNG | `/assets/production/tennessee-character-cinderella.png` | None |
| `04tennesseetalkincabinet.png` | World cabinet & showcase | `1331×1996` | RGBA (42.1% transparent) | Safe margins, clean silhouette | `128×192` + `400×600` PNG | `/assets/production/cabinet-tennessee.png` | None |
| `05emptycharacterstage.jpg` | Character stage backdrop | `2720×1530` | **Opaque RGB JPEG** | Clean proscenium stage; works as opaque backdrop behind transparent character PNGs | `960×540` RGB JPEG | `/assets/production/tennessee-stage.jpg` | None as backdrop; transparent PNG needed only if layered over dynamic world |
| `06mothergoosestorybook.png` | Storybook scatter & Tier 4 | `1638×1638` | RGBA (38.2% trans, 22% glow) | Tight right/bottom glow; readable at 64–256px | `256×256` RGBA PNG | `/assets/production/tennessee-sym-storybook.png` | None |
| `07butterflytransform.png` | Butterfly Transform symbol | `1638×1638` | RGBA (46.4% trans, 16.5% glow) | Safe margins, high readability | `256×256` RGBA PNG | `/assets/production/tennessee-sym-butterfly.png` | None |
| `08rhinestone_wild.png` | Rhinestone Wild symbol | `1638×1638` | RGBA (47.9% trans) | Safe margins, crisp WILD text | `256×256` RGBA PNG | `/assets/production/tennessee-sym-wild.png` | None |
| `09goldenegg.png` | Golden Egg Mystery symbol | `1638×1638` | RGBA (47.3% trans, 12.9% glow) | Safe margins, high readability | `256×256` RGBA PNG | `/assets/production/tennessee-sym-golden-egg.png` | None |
| `10jeweledguitar.png` | Standard symbol: Guitar | `1638×1638` | RGBA (74.8% trans) | Safe margins, high readability | `256×256` RGBA PNG | `/assets/production/tennessee-sym-guitar.png` | None |
| `11vintagemic.png` | Standard symbol: Vintage Mic | `1638×1638` | RGBA (74.5% trans) | Safe margins, high readability | `256×256` RGBA PNG | `/assets/production/tennessee-sym-mic.png` | None |
| `12cinderellaboot.png` | Standard symbol: Boot | `1638×1638` | RGBA (65.8% trans) | Safe margins, high readability | `256×256` RGBA PNG | `/assets/production/tennessee-sym-boot.png` | None |
| `13mothergoose.png` | Premium symbol: Mother Goose | `1638×1638` | RGBA (71.6% trans) | Safe margins, high readability | `256×256` RGBA PNG | `/assets/production/tennessee-sym-goose.png` | None |
| `14rhinestonehat.png` | Standard symbol: Hat | `1638×1638` | RGBA (62.9% trans) | Safe margins, high readability | `256×256` RGBA PNG | `/assets/production/tennessee-sym-hat.png` | None |
| `15jeweledfiddle.png` | Standard symbol: Fiddle | `1638×1638` | RGBA (77.3% trans) | Safe margins, high readability | `256×256` RGBA PNG | `/assets/production/tennessee-sym-fiddle.png` | None |
| `16rhinestonehorseshoe.png` | Standard symbol: Horseshoe | `1638×1638` | RGBA (58.2% trans, 15.7% glow) | Safe margins, high readability | `256×256` RGBA PNG | `/assets/production/tennessee-sym-horseshoe.png` | None |
