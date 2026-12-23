# Boardwalk Bets — Music Library Audit & Generation Prompts

**Created:** 2026-12-23 | **Existing library:** 52 `.ogg` tracks in `public/assets/music/tracks.json`.  
**Rules:** Original royalty-free music only. Never mimic or copy copyrighted melodies, recordings, or recognizable commercial songs. All tracks must loop cleanly and respect mute, volume, and calm/low-distraction settings.

---

## 1. Existing Tracks Reused (Live in `public/src/audio/music.js`)

| Context / Vibe | Reused Existing Tracks |
| --- | --- |
| **Main Menu** | `boardwalk_01_title_menu_soul_92.ogg` |
| **World Rooms** | `sunday_soul_garden_ringtone.ogg` (Boardwalk), `boardwalk_10_bar_shop_organ_groove.ogg` (Corridor & Boutique), `boardwalk_02_casino_floor_explore_E_blues.ogg` (Seafarer), `boardwalk_07_lounge_soul_jazz_breakdown.ogg` (Promenade), `boardwalk_08_deck_night_blues_halftime.ogg` (Observation Deck), `13_secret_room.ogg` (Velvet Vault), `11_shop_half_time.ogg` (Pier Emporium) |
| **Per-Cabinet Machine Defaults (all 22)** | Mapped individually via `cabinetTracks` across `02`–`29` + `boardwalk_03` / `04` (bonus) / `09` (Tier 5 jackpot) |
| **Funk Brawls** | `boardwalk_05_brawl_funk.ogg`, `boardwalk_06_showdown_F_blues_112.ogg` |
| **Player-Selectable Music Vibes** | `auto` (Machine Default), `soul` (Boardwalk Soul & Funk), `jazz` (Smooth Lounge Jazz), `blues` (Late-Night Blues), `arcade` (High-Energy Arcade), `chill` (Calm & Low-Distraction) |

---

## 2. Identified Music Gaps (Worth Generating Next)

These **5 original seamless loop tracks** would give the biggest thematic upgrade where cabinets currently reuse generic dungeon/jazz loops:

### Track 1 — Country & Warm Acoustic Stage Loop (`starlight`, `radio`, `tennessee`)
- **Target filename:** `public/assets/music/boardwalk_11_country_acoustic_stage.ogg`
- **Specs:** 60–90s seamless loop, ~104 BPM, warm major key, instrumental only
- **Copy-ready prompt:**
  > Warm uplifting 1970s Nashville acoustic country instrumental loop, gentle fingerpicked acoustic guitar, bright mandolin accents, brushed snare drums, upright bass, warm pedal steel swells, cheerful coastal concert-stage feel, completely original melody, seamless loop, no vocals, no lyrics.

### Track 2 — Retro NASA / Space Synth Telemetry Loop (`mission`, `moon`, `signal`)
- **Target filename:** `public/assets/music/boardwalk_12_space_telemetry_synth.ogg`
- **Specs:** 60–90s seamless loop, ~108 BPM, Lydian major, instrumental only
- **Copy-ready prompt:**
  > Optimistic retro 1970s analog space-age synth groove, warm Moog-style arpeggios, shimmering Rhodes electric piano chords, soft funk bassline, subtle vintage telemetry chime pulses, inspiring NASA golden-era atmosphere, completely original composition, seamless loop, no vocals.

### Track 3 — Velvet Vault Speakeasy Swing Loop (`vip` room & regal speakeasy slots)
- **Target filename:** `public/assets/music/boardwalk_13_velvet_speakeasy_swing.ogg`
- **Specs:** 60–90s seamless loop, ~98 BPM, smoky minor-to-major jazz, instrumental only
- **Copy-ready prompt:**
  > Classy hidden 1920s-meets-1970s luxury speakeasy lounge jazz loop, walking upright bass, warm muted brass swells, cozy brushed ride cymbal, sultry vintage grand piano comping, intimate velvet casino VIP atmosphere, completely original composition, seamless loop, no vocals.

### Track 4 — Sunny Pier Shop & Seaside Promenade Loop (`emporium`, `boutique`, `garden`, `butterfly`)
- **Target filename:** `public/assets/music/boardwalk_14_sunny_pier_marimba_bossa.ogg`
- **Specs:** 60–90s seamless loop, ~96 BPM, bright major, low-distraction
- **Copy-ready prompt:**
  > Breezy coastal boardwalk afternoon instrumental loop, warm nylon-string acoustic guitar, light wooden marimba, soft brushed shaker percussion, gentle seaside bossa-nova groove, relaxing and cheerful shopping atmosphere, completely original melody, seamless loop, no vocals.

### Track 5 — Great American Road Trip Cruise Groove (`roadtrip`, `motel`, `tallships`)
- **Target filename:** `public/assets/music/boardwalk_15_highway_sunset_organ.ogg`
- **Specs:** 60–90s seamless loop, ~112 BPM, warm Americana rock-soul, instrumental only
- **Copy-ready prompt:**
  > Classic golden-hour American highway road trip instrumental groove, warm Hammond B3 organ chords, clean twangy electric rhythm guitar, steady laid-back driving drums, sunny nostalgic Route 66 boardwalk feel, completely original composition, seamless loop, no vocals.
