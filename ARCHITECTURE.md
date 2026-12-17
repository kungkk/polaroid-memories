# Polaroid Memories — Architecture and Test Guide

## Source-of-truth policy

- `index.html` is the canonical application source.
- `Polaroid_Memories_v6.html` is the versioned release mirror and must remain byte-for-byte identical to `index.html`.
- Make application changes in `index.html`, then copy the complete file to the release mirror in the same change.
- The application remains a self-contained HTML file. Do not add runtime CDN dependencies, external scripts, stylesheets, or module imports: the standalone export and offline workflow depend on this property.

## Runtime boundaries

The inline application script is kept self-contained, with explicit section boundaries:

1. Rendering and timeline playback.
2. Image import validation and decoding.
3. Video encoding and export cancellation.
4. MP4 structure and browser playback validation.
5. Export memory preflight.
6. Project serialization, loading, undo and redo.
7. Editing operations and UI wiring.

These are logical boundaries inside the offline bundle, not separately loaded JavaScript modules. Splitting them into external ES modules would break the current single-file distribution unless a build-and-bundle pipeline is introduced and separately approved.

## Regression checks

Requirements: Node.js 22+ and npm. Browser tests additionally require Playwright Chromium.

```sh
npm install
npm test
npx playwright install chromium
npm run test:e2e
```

The Node suite checks source/mirror parity, offline packaging, JavaScript syntax, unique canonical render/persistence functions, single event bindings, and the presence of editing, project and export reliability gates.

The Playwright suite exercises photo editing history, project loading and invalid-project rejection, plus export cancellation and editor recovery. A passing CI run is the browser-level acceptance evidence; local static checks alone are not a substitute.
