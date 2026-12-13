#!/usr/bin/env bash
# Build this checkout for the redesign preview host and push the static output
# to the separate preview repo (GitHub Pages, branch main, legacy build).
#
# It never touches the live site: ingame.observer only deploys from this
# repo's main branch through .github/workflows/deploy-pages.yml.
#
# Usage: bash scripts/deploy-preview.sh [host] [owner/repo]
#   host        default redesign.ingame.observer
#   owner/repo  default prius707/ingame-observer-redesign
# Needs: npm, git with push access to the preview repo (e.g. `gh auth setup-git`).
set -euo pipefail

HOST="${1:-redesign.ingame.observer}"
REPO="${2:-prius707/ingame-observer-redesign}"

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

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

npm test
rm -rf dist
VITE_PREVIEW_HOST="$HOST" npm run build

# The preview must never be indexed or claim the live hostname.
grep -q 'name="robots" content="noindex, nofollow"' dist/index.html || {
  echo "preview build is missing noindex" >&2
  exit 1
}
[[ "$(cat dist/CNAME)" == "$HOST" ]] || {
  echo "dist/CNAME is not $HOST" >&2
  exit 1
}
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
cat > "$TMP/site/README.md" <<EOF
# ingame.observer — redesign preview

Built output only — do not edit here. Source: the \`${BRANCH}\` branch of
[prius707/ingame-observer](https://github.com/prius707/ingame-observer/tree/${BRANCH})
(\`${SHA}\`${DIRTY}), deployed with \`bash scripts/deploy-preview.sh\`.

Served at https://${HOST}/ by GitHub Pages (branch \`main\`). Every page is
\`noindex\`; canonical URLs point at the live site, https://ingame.observer/.
Safe to delete this repo (and the \`${HOST%%.*}\` DNS record) once the preview
is no longer needed.
EOF

cd "$TMP/site"
git add -A
if git diff --cached --quiet; then
  echo "preview already up to date (${BRANCH}@${SHA})"
  exit 0
fi
git commit --quiet -m "Preview build from ${BRANCH}@${SHA}${DIRTY}"
git push --quiet origin HEAD:main
echo "pushed ${BRANCH}@${SHA}${DIRTY} -> https://${HOST}/ (GitHub Pages rebuilds in ~1 min)"
