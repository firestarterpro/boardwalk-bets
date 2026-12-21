# Boardwalk Dynamite audio

Music is from the supplied funk packs. Context changes crossfade between room, cabinet and fight tracks. Cabinet tiers open the filter and increase playback speed. Music, voices and effects follow the game audio controls. Browser audio begins after a user gesture.

The eight base audition clips are from the supplied ZIP. Remaining shared reactions currently use temporary Windows synthesized voices. They are intended for replacement by the recorded cast. Base C Far Out is still absent and is not required for playback.

## Replacing recordings

Convert the final WAVs to Ogg Vorbis with ffmpeg, preserving their filename stems, and put the resulting .ogg files in public/assets/voices. Featured names follow docs/VOICE_CAST_SCRIPT.md, with hyphens in character IDs converted to underscores. Shared fight clips use _a, _b and _c. Alternate takes use _alt1 and _alt2 and are not selected automatically.

Run node tools/index-voices.mjs after adding files. It updates the runtime index and offline manifest. Increase the service worker cache version when deploying changed audio. The game automatically prefers available featured lines and falls back to shared reactions.

tools/generate-temp-voices.ps1 creates missing temporary clips using installed Windows voices and ffmpeg. Existing files are preserved.
