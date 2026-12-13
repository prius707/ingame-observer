# Redesign preview (redesign.ingame.observer)

The redesign lives on the `redesign` branch. It is served at
**https://redesign.ingame.observer/** so it can be reviewed without touching
the live site.

## How it is wired

| Piece | What | Live site affected? |
| --- | --- | --- |
| Source | `redesign` branch of this repo | No — Pages deploys only from `main` |
| Hosting | [prius707/ingame-observer-redesign](https://github.com/prius707/ingame-observer-redesign), GitHub Pages from branch `main` (built files only) | No — separate repo, separate Pages site |
| DNS | Cloudflare zone `ingame.observer`: `CNAME redesign → prius707.github.io`, DNS only (grey cloud) | No — new record, existing records and rules untouched |
| Indexing | `VITE_PREVIEW_HOST` builds add `noindex, nofollow` to every page, ship `robots.txt` with `Disallow: /`, and skip `sitemap.xml`. Canonical URLs still point at https://ingame.observer/ | — |

A small "Redesign preview · live site" badge links back to ingame.observer on
preview builds only.

## Update the preview

```bash
git switch redesign
bash scripts/deploy-preview.sh
```

The script runs the tests, builds with `VITE_PREVIEW_HOST=redesign.ingame.observer`,
checks the noindex/CNAME guards, and pushes `dist/` to the preview repo. It
refuses to target `ingame.observer` or this repo. GitHub Pages republishes in
about a minute.

## Ship it

Open a PR from `redesign` to `main`. Merging deploys it to ingame.observer like
any other change (the normal build has no preview badge and no noindex).

## Tear down

1. Delete the `redesign` CNAME in Cloudflare DNS for `ingame.observer`.
2. Delete the `prius707/ingame-observer-redesign` repo (Settings → Delete).
