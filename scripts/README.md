# event-photos

```bash
python3 scripts/mirror-event-photos.py
```

Pulls remote stills into `public/event-photos/` and points `src/events.ts` at them. Re-run anytime; existing files are skipped.

# payload baseline

```bash
npm run build
node scripts/baseline-payload.mjs
```

Writes `.audit/baseline-payload.json` (gitignored). Reports `public/` bytes, unused-asset guesses, and a `/` cold-load estimate from `dist/`.

# recompress media

```bash
node scripts/compress-media.mjs --dry-run
node scripts/compress-media.mjs
```

Needs `sharp` and `ffmpeg-static` (devDependencies). Re-encodes clips (CRF 35) and downscales/re-JPEGs event stills and clip posters in place. Skips a file when the new size is not at least 5% smaller.

# fix invariants

`scripts/fix-invariants.json` lists distinct bug-fix rules mined from git history for property tests. Summary: `scripts/fix-invariants.md`.
