# Changelog

This repository deploys continuously to GitHub Pages from `main` (`.github/workflows/deploy-pages.yml`) and does not currently publish git tags or versioned releases (`package.json` version is `1.0.0`). Notable changes below are summarized from git history on `main`.

## Unreleased — redesign (`redesign` branch, preview at https://prius707.github.io/redesign/)

A ground-up redesign for people hiring an observer. The hard-sell slider and everything built around it are gone.

- **Concept.** The observer is the camera inside the game. Stills sit in monochrome, and colour, the red tally and viewfinder corners mean "on air". Fonts are still self-hosted: Archivo (variable width, upright and italic) for everything, with italic for emphasis inside headlines, and IBM Plex Mono for labels. Work Sans and Libre Caslon Text were removed. Instrument Serif was tried and dropped because it was hard to read.
- **Home.**
  - Hero: "I frame the fight." over a monochrome arena with a live camera frame that shows it in colour. The frame trails the pointer, drifts on its own when idle, and a five-camera switcher cuts between recent finals: Champions Shanghai 2026, Paris 2025 and Seoul 2024, and the Katowice 2019 and Boston 2018 Majors, with an Auto toggle. Reduced motion holds the frame still and turns off auto cuts.
  - Below the hero:
    - At a glance: 18/18, 4 Majors, total events, 15+ years.
    - "Every VCT international. 18 for 18." A wall of every Masters, LOCK//IN and Champions since 2021, one column per year.
    - Sports Emmy: the win plus four nominations, each opening its photo.
    - The job.
    - "Four Majors deep." Counter-Strike stages.
    - "Reviews are mixed.": co-stream quotes linked to their clips.
    - Partners and the Riot patch 3.04 credit.
- **Every page** ends with a "Let's go live." booking footer (except Book and Privacy).
- **Events.** "161 events and counting": a stat row, sticky filters (game, Internationals & Majors, Sports Emmy), a year index, monochrome photo tiles with the `<dialog>` lightbox, and a compact list for events without stills.
- **Clips.** "The co-stream has notes." Player, now-playing panel with the quote, and playlist. The fake chat column is gone.
- **CV.** A paper sheet on screen that prints as the same sheet: profile, experience, partners, recognition, and Internationals & Majors from the data.
- **Book.** "Put me on your broadcast." on one line, then one contact line: email, Discord (`prius`) and X, with copy buttons. Below that sit the basics and the optional `mailto:` composer styled as a call sheet. Nothing is sent from the page. The Discord username is also on the CV and in the booking footer.
- **Privacy.** Restyled. It now says the site stores nothing in the browser, since the slider's `sessionStorage` is gone, and the 7TV emote line was dropped. 404: "Missed the play.", with the s1mple 1v2 clip.
- **Removed:**
  - The pitch slider (`PITCHES`, `src/sliderPos.ts`, Fader).
  - The chat ticker (`src/chatLines.ts`, `public/emotes/`).
  - The mascot (`public/mascot/`).
  - The getcoleman.com credit line, along with the slider it credited.
- **Data helpers** in `src/eventInsights.ts`: `vctSeasons`, `vctInternationals`, `vctInternationalParts`, `csMajors`, `CS_STAGES`, `placedWithPhotos`, `isHighlightEvent`. Hero stills are pinned in `src/heroScenes.ts`.
- **New share card** (`public/og-image.jpg?v=5`) from `scripts/og-card.html`, matching the hero.
- **Preview hosting.** Previews can run under a sub-path (`VITE_PREVIEW=1 VITE_BASE=/redesign/`), so the preview lives at https://prius707.github.io/redesign/ without a custom domain. Routing strips the base and canonicals keep naming the live site.
- **Tests.** `tests/redesign.test.ts` pins 18 internationals (2021–2026, two stops and a Champions each), the four Majors, the hero stills against the event data, Emmy counts, thumbnails, quote-to-clip links and the booking mailto.
- **Performance & chunk-recovery polish (2026-12-18):**
  - Localized `HomeSections` lazy-chunk error recovery so the hero stays mounted on failure, and added a **Reload page** button to `ChunkErrorBoundary` so stale deploy chunks recover cleanly even on the home route.
  - Stopped the `ObserverHero` `requestAnimationFrame` loop once settled when Auto is off, diffed timecode DOM writes (and skipped them on narrow viewports where the timecode is hidden), matched the JS `860px` breakpoint to `home.css` and observed `copyRef`, gated background camera-plate warming on Auto or switcher focus/hover, synchronized `.switcher__bar` progress with hero visibility, shrunk the fixed `body::after` grain layer from `inset: -50%` (4× viewport) to `inset: 0`, and replaced the uncompressed 329 KB `public/404/s1mple-1v2.jpg` with the 44 KB compressed still.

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
