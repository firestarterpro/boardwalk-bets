# Boardwalk Bets

Private, noncommercial cruise-ship casino adventure made for Mom. Explore the ship, talk to the cast, play **22 slot machines across 10 themes**, complete the 6-chapter boat mystery, and enjoy optional word puzzles and Funk Brawls.

- **Website first:** Dependency-free ES-module JavaScript, HTML5 Canvas, CSS, Web Audio, Service Worker (`public/sw.js`), and Cloudflare Worker password gate (`worker/index.js`).
- **Offline & portable:** Saves locally with versioned v2 format + export/import (`boardwalk-bets-save`).
- **No real money:** No ads, purchases, cash-out, or public store requirements.
- **No GitHub Actions / CI:** Local verification only (`npm run check && npm run simulate`).

---

## Repository Map

```text
boardwalk-bets/
├── README.md                  # This overview, map, and quick start
├── AGENTS.md                  # Rules for all contributors & AI agents
├── CLAUDE.md                  # Entry stub for Claude, OpenCode, Codex, Copilot
├── package.json               # Scripts: dev, check, simulate, deploy
├── wrangler.jsonc             # Cloudflare Worker config (owner-only manual deploy)
├── worker/index.js            # Shared-password gate for private website access
├── tools/
│   ├── flipklick-launch.mjs   # "Start Protocol Flipklick Launch" status, menu & live prompts
│   ├── setup-flipklick-opencode.ps1 # One-time global OpenCode command/skill installer
│   ├── serve.mjs              # Local dev server (serves .ogg audio + static files)
│   ├── check.mjs              # Static checks (syntax, imports, sw.js, art paths, 22 cabinets)
│   ├── simulate.mjs           # Headless game math, recovery, bays, NPC & save tests
│   ├── asset-pipeline.mjs     # Replaceable artwork slot tooling
│   ├── generate-temp-voices.ps1
│   └── index-voices.mjs
├── artifacts/
│   └── BOARDWALK_BETS_DEVELOPER_BUILD_ARTIFACT.md
├── docs/
│   ├── MASTER_PLAN.md         # Authoritative product spec (incl. Section 19)
│   ├── DECISIONS.md           # Locked decisions & supersessions
│   ├── CABINET_CATALOG.md     # All 22 slot machines, bonus ladders & open gaps
│   ├── WEBSITE_STACK.md       # Website stack comparison & rationale
│   ├── ASSET_PIPELINE.md      # How art slots map to files
│   ├── AUDIO_PLAYBACK.md
│   ├── VOICE_CAST_SCRIPT.md
│   ├── FLIPKLICK_START.md     # Copy-paste prompts for OpenCode, Copilot 365 & ChatGPT
│   └── archive/               # Superseded docs, listed in INDEX.md
├── CHANGELOG.md               # Short release history
├── handoffs/                  # Latest release handoffs (+ archive/ for older snapshots)
└── public/
    ├── index.html             # Single-page shell
    ├── styles.css             # UI, cabinet & brawl styles
    ├── sw.js                  # Offline PWA cache (bump CACHE on every deploy)
    ├── manifest.webmanifest
    ├── src/
    │   ├── core/              # app.js, game.js, content.js, storage.js, startup.js
    │   ├── slots/             # cabinet-ui.js, bonus-ui.js, symbols.js, tennessee.js
    │   ├── world/             # world-maps.js, world-campaign.js, npcs.js, heroes.js, christmas.js
    │   ├── brawl/             # brawl.js (Funk Showdown minigame)
    │   └── audio/             # audio.js, music.js, voice.js, voice-files.js
    └── assets/
        ├── cabinets/          # 21 slot machine face/frame images (cabinet-*.png)
        ├── themes/            # 11 theme folders: symbols, toppers & backgrounds
        │   ├── americana/     # Harbor Lights, Tall Ship Signal
        │   ├── country/       # Starlight & Song, Country Radio
        │   ├── cowboys/       # Sunday at Sea, Sunday Rivalry
        │   ├── entertainment/ # Marquee Memories, High Score Arcade
        │   ├── garden/        # Seaside Garden, Butterfly Conservatory
        │   ├── internet/      # Good News Travels, Keepsake Feed
        │   ├── roadtrip/      # Great American Road Trip, Neon Motor Inn
        │   ├── space/         # Mission Control, Moon Relay
        │   ├── sports/        # Starboard Showdown, Finish Line
        │   ├── technology/    # Signal & Spark, Portrait Lab
        │   └── tennessee/     # Tennessee Talkin' & Encore symbols, stage & host art
        ├── characters/
        │   ├── portraits/     # 16 cast portraits
        │   ├── walking/       # 16 directional sprite sheets (512×384)
        │   └── brawl/         # 16 fighter cutouts
        ├── world/             # 6 room/ship backgrounds, pit felt, brawl arena, banner
        ├── story/             # Story illustrations, overlays, menu cruise backdrop, UI icons
        ├── music/             # 52 OGG tracks + tracks.json
        ├── voices/            # 44 OGG voice clips + manifest.json
        ├── fonts/ / icons/ / reference/
        └── slots.json         # Art-slot catalog mapping logical IDs → asset files
```

### Where to Edit Common Things
- **Slot machine cabinet faces/frames:** `public/assets/cabinets/cabinet-<id>.png`
- **Slot symbols, toppers, backgrounds:** `public/assets/themes/<theme>/` (and `public/assets/slots.json`)
- **Character portraits, walking sheets, fighter art:** `public/assets/characters/{portraits,walking,brawl}/`
- **Cabinet math, paytables, bonus rules:** `public/src/core/content.js`, `public/src/core/game.js`, `public/src/slots/`
- **Word puzzles & 6-chapter story:** `public/src/world/world-campaign.js`
- **Music & character voices:** `public/assets/music/`, `public/assets/voices/`, `public/src/audio/`
- **Christmas card copy:** `public/src/world/christmas.js`

---

## Features and status

Checked against this clone on 2026-12-23: `npm run check` and `npm run simulate` both passed. Neither plays the game in a browser; browser and touch checks are the dated ones in [the v0.3.0 release note](handoffs/2026-12-15-release-v0.3.0.md), and no real Android device has been tested.

| Feature | Status | Evidence |
|---|---|---|
| 22 slot cabinets on 3 grids, payouts and progressives | working | `public/src/core/`, `public/src/slots/`; `simulate` |
| Bonus ladders: 30 core tiers plus the Tennessee 5-tier ladder | working | `public/src/core/content.js`; `simulate` |
| Ship exploration, 6-chapter story, playable stars | working | `public/src/world/`; `simulate` (story finishes at 0 credits) |
| Word puzzles: Boardwalk Words, Lucky Letter Wheel, Cargo Shuffle | working | `public/src/world/world-campaign.js` |
| Word Dice | planned | `docs/MASTER_PLAN.md` §19 |
| Funk Brawls | working; owner-approved optional side game (2026-12-23, MASTER_PLAN §19) | `public/src/brawl/brawl.js` |
| Music and voices | working; some voices are temporary synthesized clips | `public/src/audio/`, [audio notes](docs/AUDIO_PLAYBACK.md) |
| Saves (v2) with export/import and recovery | working | `public/src/core/storage.js`; `simulate` |
| Offline play (service worker) | working | `public/sw.js`; `check`, v0.3.0 note |
| Shared-password website gate | working in code; live site not checked here | `worker/index.js`, [decisions](docs/DECISIONS.md) |
| Christmas welcome card | working | `public/src/world/christmas.js` |
| Android app | parked until 20+ cabinets are validated on a device | [decisions](docs/DECISIONS.md) |

---

## Run & Verify Locally

```bash
npm run dev       # Starts local server (node tools/serve.mjs)
npm run check     # Static syntax, imports, offline list, art paths & 22-cabinet check
npm run simulate  # Headless math, recovery, bays, NPC & save simulation
```

## Collaboration Workflow

- `main` holds the current organized playable game (so Copilot 365, ChatGPT, and GitHub browsing always show the real project).
- `firestarterpro` (owner, `admin`) develops on `feat/gameplay-reconstruction` (local checkout: `C:\Templar Archives\Robotics Facility\Boardwalk Bets`).
- `flipklick` (collaborator, `write`) develops on the `flipklick` branch in a separate clone/worktree and opens PRs back for review.
- New to the repo? Say **`Start Protocol Flipklick Launch`** (or `/flipklick-launch`) in OpenCode after running the one-time setup `powershell -ExecutionPolicy Bypass -File tools/setup-flipklick-opencode.ps1`, or see [docs/FLIPKLICK_START.md](docs/FLIPKLICK_START.md).
