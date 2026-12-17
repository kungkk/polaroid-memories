# Polaroid Memories v6 — Full HD Ultra

An offline-first, single-file HTML slideshow editor. Open `index.html` in a modern desktop browser; no server, package installation, or external assets are required.

## v6 enhancements

### Editing and composition
- Undo / redo with up to 20 history checkpoints; keyboard shortcuts: `Ctrl+Z`, `Ctrl+Y`, and `Ctrl+Shift+Z`.
- Duplicate, remove, and reorder photos (move up/down in the photo gallery).
- Background editor: Cover, Contain, or Stretch; horizontal and vertical positioning; opacity; blur; reset background settings.
- Restore ivory removes the uploaded background image.

### Project files
- JSON saves use project schema version 2 and preserve photos, background settings, timing, resolution, and export quality.
- Older unversioned project JSON files remain importable and are migrated when saved again.
- Import validation checks the schema version, embedded image data, numeric photo geometry, frame ratios, project size, and photo count before replacing the current project.
- Export standalone HTML to create a self-contained playback file with the current project embedded.

### Video export
- 1080p and 4K output options, both targeting 60 FPS.
- H.264 quality presets:
  - Standard: 15 Mbps at 1080p / 45 Mbps at 4K
  - High: 25 Mbps at 1080p / 75 Mbps at 4K
  - Ultra: 35 Mbps at 1080p / 100 Mbps at 4K
- Preferred export uses WebCodecs H.264 frame-by-frame encoding and an MP4 muxer. It checks frame count/timestamps and validates the MP4 `ftyp`, `mdat`, and `moov` structure before download.
- A memory preflight estimates temporary output memory, asks before large exports, and blocks estimates above 1.2 GB.
- If the precision encoder is unavailable, the app can offer browser real-time recording. This fallback targets 60 FPS but is browser-timed and is **not guaranteed to be constant-frame-rate**.

## Run

1. Extract the ZIP (if using the ZIP package).
2. Open `index.html` in Chrome or another modern browser with Canvas and MediaRecorder support.
3. Add photos or load an existing project JSON.
4. Edit the collage and background, then save JSON, export video, or export a standalone HTML player.

Keep the browser tab visible during real-time video recording. High-resolution, long-duration exports can require substantial memory; choose a lower resolution or quality preset if the browser becomes unstable.

## Version history

| Version | Record |
|---|---|
| v5 baseline | Original uploaded source identified itself internally as “Polaroid Memories v5 — Full HD Ultra”; included photo collage editing, background image upload, timing controls, JSON save/load, standalone HTML export, and 60 FPS video-export paths. |
| v6 | Updated app identity and added background controls, undo/redo, photo duplication and layer ordering, validated versioned JSON projects, export quality presets, memory preflight, and MP4 structure/frame checks. |

## Validation status

- JavaScript syntax check: passed (`node --check`).
- Full browser interaction and end-to-end MP4 export: not yet independently verified in this environment. The headless Chromium smoke test did not complete, so test the downloaded build in your target browser before using it for a final production export.

## Files

- `index.html` — default entry point.
- `Polaroid_Memories_v6.html` — versioned copy of the same v6 application.

## Starter media

The distributed application starts with an empty photo gallery. No sample photos or background images are embedded in `index.html` or `Polaroid_Memories_v6.html`; add your own photos after opening the app.
