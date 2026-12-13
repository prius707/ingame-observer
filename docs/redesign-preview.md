# Redesign preview

The redesign lives on the `redesign` branch. It is served at
**https://prius707.github.io/redesign/** so it can be reviewed without touching
the live site.

## How it is wired

| Piece | What | Live site affected? |
| --- | --- | --- |
| Source | `redesign` branch of this repo | No — Pages deploys only from `main` |
| Hosting | [prius707/redesign](https://github.com/prius707/redesign), GitHub Pages from branch `main` (built files only), served at `https://prius707.github.io/redesign/` | No — separate repo, separate Pages site, no custom domain |
| Build | `VITE_PREVIEW=1 VITE_BASE=/redesign/`: every route and asset lives under `/redesign/`. Canonical URLs still point at https://ingame.observer/ | — |
| Indexing | Every page gets `noindex, nofollow`, `robots.txt` says `Disallow: /`, and no `sitemap.xml` ships | — |

A small "Preview" pill next to the wordmark links back to ingame.observer on
preview builds only. The live build refuses a non-root `VITE_BASE`, so this
mode can't leak into ingame.observer.

## Update the preview

```bash
git switch redesign
bash scripts/deploy-preview.sh
```

The script runs the tests and builds for `/redesign/`. It checks that every page
is noindex, that there is no CNAME, and that assets load from `/redesign/`, then
pushes `dist/` to the preview repo. It refuses to target `ingame.observer` or
this repo. GitHub Pages republishes in about a minute.

### Optional: a custom preview hostname

To serve it at e.g. `https://redesign.ingame.observer/` instead:

1. In Cloudflare (zone `ingame.observer`), add `CNAME redesign → prius707.github.io`
   with the proxy set to DNS only (grey cloud).
2. Run `bash scripts/deploy-preview.sh prius707/redesign redesign.ingame.observer`.
   That build uses base `/` and ships a `CNAME` file.
3. Once GitHub has issued the certificate, run
   `gh api -X PUT repos/prius707/redesign/pages -F https_enforced=true`.

The github.io address then redirects to the custom host.

## Ship it

Open a PR from `redesign` to `main`. Merging deploys it to ingame.observer like
any other change (the normal build has no preview pill, no noindex, base `/`).

## Tear down

Delete the `prius707/redesign` repo (Settings → Delete). If you added the
optional `redesign` DNS record, delete that too.
