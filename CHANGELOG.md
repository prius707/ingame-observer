# Changelog

This repository deploys continuously to GitHub Pages from `main` (`.github/workflows/deploy-pages.yml`) and does not currently publish git tags or versioned releases (`package.json` version is `1.0.0`). Notable changes below are summarized from git history on `main`.

## 2026-12-25

- **Security hardening and edge-case tests (`src/paths.ts`, `src/sliderPos.ts`, `src/clips.ts`, `src/htmlMeta.ts`, `scripts/mirror-event-photos.py`):**
  - Reject percent-encoded traversal (`%2e%2e`, `%2f`) and query/fragment characters in same-origin asset paths. The live host decodes those sequences, so a crafted `event-photos/%2e%2e/...` URL previously escaped the photo folder.
  - Accept only decimal digit strings when restoring the slider from `sessionStorage`, and refuse `https` credit URLs that embed credentials.
  - Escape `>` in build-time HTML meta, keep JSON-LD from closing its script tag, and refuse unsafe clip slugs when writing static pages.
  - Restrict the photo-mirror script to allowlisted HTTPS image hosts.
- **Audit fixes (`src/App.tsx`, `src/sliderPos.ts`, `src/pages/ClipsPage.tsx`, `src/App.css`, `vite.config.ts`):**
  - If the slider is on max while flashing is impossible (narrow screen or reduced motion) and the viewport later widens or motion is re-enabled, drop to the photosensitivity warning step instead of starting the invert unwarned. The drop happens during render so the first widened frame cannot queue an invert flash before the warning step.
  - Emit `clips.html` so GitHub Pages can serve `/clips` with 200 OK, matching `/cv` and `/events`.
  - Raise home-page `.site-credit` contrast to WCAG AA, enlarge mobile event photo credits above 8px, and skip smooth clip-strip scrolling when `prefers-reduced-motion` is set.
  - Bump Vite to 8.3.8 for GHSA-p4f5-76q4-ffq7 (dev-server RCE when `--host` is set).

## 2026-12-18

- **Accessibility, chunk recovery & asset polish (`src/App.tsx`, `src/App.css`, `public/404/s1mple-1v2.jpg`):**
  - Gated `.stamp-c` flashing on `flashMode` (preventing unwarned flashes on narrow/mobile screens) and slowed the flash cadence from `0.3s` (3.33 Hz) to `0.7s` (1.43 Hz) to stay safely below the WCAG 2.3.1 3 Hz threshold.
  - Stopped global `ArrowUp`/`ArrowDown` from hijacking home-page vertical scrolling and routed global `ArrowLeft`/`ArrowRight` through `nextPitchPos` so keyboard navigation respects the photosensitivity guard.
  - Added a **Reload page** button to `ChunkErrorBoundary` so stale lazy-loaded chunks recover cleanly after deployments.
  - Replaced the uncompressed 329 KB `public/404/s1mple-1v2.jpg` still with the 44 KB compressed version from `public/clips/s1mple-1v2.jpg`.

## 2026-12-16

- Rewrote `INSTALL.md` as a step-by-step guide for someone with no coding experience. It covers editing on github.com, installing on Windows or Mac with GitHub Desktop and Node.js, publishing and undoing a change, running a private copy on the Unraid server with Docker, setting up GitHub Pages and Cloudflare again from zero, common errors, a glossary and a command cheat sheet. The Docker command now pulls the newest `node:22` image and clones inside the container, so the server doesn't need Git (#47).
- Added the missing changelog entries for #43 to #46.

## 2026-12-05

- Added a post-quantum readiness audit, `docs/pq-audit-2026-12.md`. It inventories the algorithms in the repo, records live TLS and certificate checks, notes Node version needs, and lists what has to wait for GitHub and Cloudflare. `scripts/mirror-event-photos.py` now requires TLS 1.3 and names fallback files with SHA-256 instead of SHA-1. No existing file names or URLs changed (#46).

## 2026-11-28

- Recompressed the clips (CRF 35) and event stills, shrinking the shipped `public/` folder from about 46 MiB to about 21 MiB with no page code changes. Added `scripts/compress-media.mjs` (with `--dry-run`; it keeps the original unless the new file is at least 5% smaller), `scripts/baseline-payload.mjs` (measures `public/` and the home page's first-load size from `dist/`, fonts included) and `scripts/fix-invariants.json` / `.md` (bug-fix rules mined from git history). Added `sharp` and `ffmpeg-static` as devDependencies (#43).
- Code-split every page except Home, so the Events page and its data load only when opened. The main JavaScript went from 269 KB to 215 KB, with Events in its own ~36 KB file. A page that is still loading shows a fallback, and one that fails to load shows an error that clears when you go to another page (#44).
- Added property tests (`tests/invariants.test.ts`) for `assetPath()` with hostile input, unique event rows per year, self-hosted event photos, clip files and posters on disk, chat emotes matching their files, flag codes and route paths. Moved the slider's step logic into `nextPitchPos` and `initialPitchPos` (`src/sliderPos.ts`), so the slider never lands on the flashing step without showing the photosensitivity warning first, including on first load (#45).

## 2026-11-26

- Fixed site bugs, accessibility/SEO issues, and split `src/App.tsx` into per-page modules (`src/pages/`, `src/components/`, `src/clipsData.ts`) (#42):
  - Separated Events hover vs. pinned still state across desktop, mobile, keyboard, and `prefers-reduced-motion`, fixed `BOOK` button contrast in invert mode, fixed `.page-footer` z-index, and removed a ref read during render.
  - Preserved video volume/mute and updated document/OG metadata across clip changes without hijacking `ArrowUp`/`ArrowDown` or focused `<video>` controls.
  - Improved chat ticker contrast (WCAG AA), reduced-motion/screen-reader handling, marquee seam, photosensitivity pause on direct jumps to max, mobile drawer focus trap, and `Skip to content` with hash URLs.
  - Hardened `assetPath()` against protocol-relative `//` URLs, injected static `Person` JSON-LD and per-clip OG metadata at build time, generated `sitemap.xml` and extensionless `.html` routes for GitHub Pages, fixed `public/_headers` comment syntax, preserved `scripts/event-photo-map.json` on re-runs, removed unused assets and `NEW_REPO.md`, added PR/lint checks to CI, and expanded unit tests (`tests/*.test.ts`).
- Added `CHANGELOG.md`.
- Updated `.gitignore` to ignore `.env` and `.env.*` files while keeping `.env.example` allowed.

## 2026-11-19

- Added `INSTALL.md` covering GitHub Pages setup, optional Docker preview on a Linux/Unraid server, and local Node 22 development (#41).
- Fixed a blank-page bug when restoring a fractional slider position from `sessionStorage` by restricting `parseSavedPitch()` (`src/sliderPos.ts`) to whole-number indices, added `node:test` coverage (`tests/sliderPos.test.ts`, `npm test`), and ran tests in the Pages deploy workflow before build (#40).
- Clarified in `README.md` that the repository is intentionally public for GitHub Free Pages (#40).

## 2026-10-27

- Replaced the Masters Santiago event still with a locally mirrored front-facing trophy-lift photo (#38).

## 2026-10-26

- Centered photosensitivity warning copy inside its container (#37).
- Swapped Masters London and Masters Santiago stills for locally mirrored official trophy-lift photos (#36).
- Added a CSS scrim, backing, and text shadow when hover stills appear on the Events page so headings, filters, years, and Emmy tags stay readable over bright photos (#33).
- Applied Liquipedia audit fixes to the Events list: merged duplicate 2026 Americas Stage 2 rows, corrected venue flags, moved the 2020 BLAST London still to Spring Regular Season, and removed misattributed ESL Pro League Americas photos (#35).
- Removed duplicate showmatch entries (`Ludwig x Tarik Invitational 2 Showmatch` and `Red Bull Home Ground #4 Showmatch`) already covered by their parent events (#34).

## 2026-10-22

- Added 92 missing Liquipedia broadcast events (38 VALORANT, 53 Counter-Strike, plus THE CS MINOR) and locally mirrored trophy stills for Champions Shanghai and Spotlight (#32).
- Added Champions Shanghai 2026 with a locally mirrored trophy-lift photo and replaced regional-indicator emoji with self-hosted flag SVGs (`public/flags/`) for Windows compatibility (#31).
- Upgraded Vite to `8.3.5` to patch advisories, pinned GitHub Actions to commit SHAs, dropped `id-token: write` from the build job, and switched CI to `npm@11` for `npm audit --audit-level=high` (#30).

## 2026-09-16

- Hardened URL handling and CSP defenses, and tightened hiring copy (#29).

## 2026-09-09

- Added the VCT Americas Stage 2 São Paulo finals trophy lift and restored the six-row 2026 Events ordering (#25, #26).

## 2026-09-05

- Added `/discord` (`public/discord/index.html`) redirecting to the Discord invite (#24).

## 2026-09-04

- Tightened booking CTAs, added `/contact`, generated per-page SEO titles/descriptions/canonicals, improved 404 recovery links, re-encoded large clip MP4s to 480p/30, and compressed large event stills and the favicon (#20, #23).
- Updated `/privacy` and `docs/cloudflare-headers.md` to reflect GitHub Pages + Cloudflare hosting, Cloudflare Email Routing, and Cloudflare Web Analytics being disabled on the zone (#23).
- Replaced the burger menu overlay with header navigation links and set the browser tab title to `prius - freelance observer` (#21, #22).

## 2026-09-03

- Made dark mode the default on CV, Clips, and Events (#17).
- Standardized game naming to Counter-Strike across copy and the OG preview image (`public/og-image.jpg`) (#14, #16).
- Noted current Riot Games work alongside consulting (#15) and rewrote hard-sell slider copy (#13).
- Shipped path-based routes, booking `mailto:` links, and a dark overlay menu (#18, #19).

## 2026-09-02

- Enlarged home sell copy and updated the 404 page with the s1mple 1v2 clip (#11).

## 2026-08-30

- Initial release of the `ingame.observer` React + TypeScript + Vite hiring site with the **Less Hard Sell → More Hard Sell** slider, CV, Clips, Events, and Privacy views.
- Self-hosted event stills, added `public/.well-known/security.txt`, CSP/referrer protections, animated 7TV favicon, travel country flags, dark mode toggle, Liquipedia icon, and `dj@ingame.observer` contact details.
