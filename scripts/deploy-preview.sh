#!/usr/bin/env bash
# Build this checkout as a noindex preview and push the static output to the
# separate preview repo (GitHub Pages, branch main, legacy build).
#
# It never touches the live site: ingame.observer only deploys from this
# repo's main branch through .github/workflows/deploy-pages.yml.
#
# Usage: bash scripts/deploy-preview.sh [owner/repo] [custom-host]
#   owner/repo   default prius707/redesign
#   custom-host  optional, e.g. redesign.ingame.observer (needs its DNS record).
#                Without it the preview is served from GitHub Pages at
#                https://<owner>.github.io/<repo>/, so the build uses /<repo>/
#                as its base path and ships no CNAME.
# Needs: npm, git with push access to the preview repo (e.g. `gh auth setup-git`).
set -euo pipefail

REPO="${1:-prius707/redesign}"
HOST="${2:-}"
OWNER="${REPO%%/*}"
NAME="${REPO#*/}"

case "$HOST" in
  ingame.observer | www.ingame.observer | prius.observer | www.prius.observer)
    echo "refusing: $HOST is a live hostname" >&2
    exit 1
    ;;
esac
if [[ "$REPO" == "prius707/ingame-observer" ]]; then
  echo "refusing: $REPO is the live site's repo" >&2
  exit 1
fi
if [[ ! "$REPO" =~ ^[A-Za-z0-9-]+/[A-Za-z0-9-]+$ ]]; then
  echo "owner/repo must be letters, digits and dashes: $REPO" >&2
  exit 1
fi

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

npm test
rm -rf dist
if [[ -n "$HOST" ]]; then
  BASE="/"
  URL="https://${HOST}/"
  VITE_PREVIEW_HOST="$HOST" npm run build
else
  BASE="/${NAME}/"
  URL="https://${OWNER}.github.io/${NAME}/"
  VITE_PREVIEW=1 VITE_BASE="$BASE" npm run build
fi

# The preview must never be indexed or claim the live hostname.
grep -q 'name="robots" content="noindex, nofollow"' dist/index.html || {
  echo "preview build is missing noindex" >&2
  exit 1
}
if [[ -n "$HOST" ]]; then
  [[ "$(cat dist/CNAME)" == "$HOST" ]] || {
    echo "dist/CNAME is not $HOST" >&2
    exit 1
  }
else
  [[ ! -e dist/CNAME ]] || {
    echo "dist/CNAME must not exist for a github.io preview" >&2
    exit 1
  }
  grep -q "src=\"${BASE}assets/" dist/index.html || {
    echo "dist/index.html does not load its scripts from ${BASE}" >&2
    exit 1
  }
fi
[[ -f dist/.nojekyll ]] || {
  echo "dist/.nojekyll missing (Pages would drop .well-known/)" >&2
  exit 1
}

SHA="$(git rev-parse --short HEAD)"
BRANCH="$(git rev-parse --abbrev-ref HEAD)"
DIRTY=""
git diff --quiet HEAD -- || DIRTY=" (+ uncommitted changes)"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
git clone --quiet --depth 1 "https://github.com/${REPO}.git" "$TMP/site"

# Replace everything except .git with the fresh build.
find "$TMP/site" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -R dist/. "$TMP/site/"
cat > "$TMP/site/README.md" <<README
# ingame.observer — redesign preview

Built output only — do not edit here. Source: the \`${BRANCH}\` branch of
[prius707/ingame-observer](https://github.com/prius707/ingame-observer/tree/${BRANCH})
(\`${SHA}\`${DIRTY}), deployed with \`bash scripts/deploy-preview.sh\`.

Served at ${URL} by GitHub Pages (branch \`main\`). Every page is
\`noindex\`; canonical URLs point at the live site, https://ingame.observer/.
Safe to delete this repo once the preview is no longer needed.
README

cd "$TMP/site"
git add -A
if git diff --cached --quiet; then
  echo "preview already up to date (${BRANCH}@${SHA}) -> ${URL}"
  exit 0
fi
git commit --quiet -m "Preview build from ${BRANCH}@${SHA}${DIRTY}"
git push --quiet origin HEAD:main
echo "pushed ${BRANCH}@${SHA}${DIRTY} -> ${URL} (GitHub Pages rebuilds in ~1 min)"
