#!/usr/bin/env bash
# Publish the Neon Bay preview to gh-pages:/preview/neonbay/ ONLY if every gate passes.
#
#   GHP_DIR=/path/to/gh-pages-clone scripts/deploy-preview.sh          # dry run (default)
#   GHP_DIR=/path/to/gh-pages-clone scripts/deploy-preview.sh --push   # commit and push
#
# Gate, in order: tsc, unit tests, build of the patched preview, then `npm run test:devices`
# against that exact built artifact served under its real base path. Any failure exits non-zero
# before gh-pages is touched. The live site files are never modified (checked before commit).
set -euo pipefail

PUSH=0; [[ "${1:-}" == "--push" ]] && PUSH=1
: "${GHP_DIR:?set GHP_DIR to a clone of the gh-pages branch}"
REPO="$(git rev-parse --show-toplevel)"
cd "$REPO"
[[ -z "$(git status --porcelain)" ]] || { echo "refusing: working tree not clean" >&2; exit 1; }
SHA="$(git rev-parse --short HEAD)"
PORT="$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1",0)); print(s.getsockname()[1])')"
BASE_PATH="/pstack-academy/preview/neonbay"
WORK="$(mktemp -d)"
SERVER_PID=""
cleanup() {
  [[ -n "$SERVER_PID" ]] && kill "$SERVER_PID" 2>/dev/null || true
  git -C "$REPO" worktree remove --force "$WORK/src" 2>/dev/null || true
  rm -rf "$WORK"
}
trap cleanup EXIT

echo "== gate 1/4: tsc + unit tests"
npx tsc --noEmit
npm test --silent

echo "== gate 2/4: build preview from $SHA"
git worktree add --detach "$WORK/src" HEAD >/dev/null
ln -s "$REPO/node_modules" "$WORK/src/node_modules"
python3 scripts/preview-patch.py "$WORK/src"
( cd "$WORK/src" && npm run build >/dev/null )
mkdir -p "$WORK/serve$BASE_PATH"
cp -a "$WORK/src/.output/public/." "$WORK/serve$BASE_PATH/"

echo "== gate 3/4: test:devices against the built artifact"
python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$WORK/serve" >/dev/null 2>&1 &
SERVER_PID=$!
for _ in $(seq 20); do
  curl -fsS "http://127.0.0.1:$PORT$BASE_PATH/games/" >/dev/null 2>&1 && break
  sleep 0.5
done
PAGE="$(curl -fsS "http://127.0.0.1:$PORT$BASE_PATH/games/" || true)"
grep -q "noindex" <<<"$PAGE" || { echo "refusing: preview server did not serve the built artifact" >&2; exit 1; }
PLAYWRIGHT_BASE_URL="http://127.0.0.1:$PORT$BASE_PATH/" GAMES_PATH="games/" npm run test:devices
node scripts/device-matrix-report.mjs

echo "== gate 4/4: gh-pages clone is clean and only preview/neonbay will change"
[[ -z "$(git -C "$GHP_DIR" status --porcelain)" ]] || { echo "refusing: $GHP_DIR has uncommitted changes" >&2; exit 1; }
[[ "$(git -C "$GHP_DIR" rev-parse --abbrev-ref HEAD)" == "gh-pages" ]] || { echo "refusing: $GHP_DIR is not on gh-pages" >&2; exit 1; }
if [[ $PUSH -eq 0 ]]; then
  echo "dry run: would replace $GHP_DIR/preview/neonbay ($(diff -rq "$GHP_DIR/preview/neonbay" "$WORK/serve$BASE_PATH" 2>/dev/null | wc -l) differing entries). Use --push to publish."
  exit 0
fi
rm -rf "${GHP_DIR:?}/preview/neonbay"
mkdir -p "$GHP_DIR/preview/neonbay"
cp -a "$WORK/serve$BASE_PATH/." "$GHP_DIR/preview/neonbay/"
cp "$GHP_DIR/preview/neonbay/games/index.html" "$GHP_DIR/preview/neonbay/games.html"
git -C "$GHP_DIR" add -A preview/neonbay
if git -C "$GHP_DIR" status --porcelain | grep -v ' preview/neonbay/' | grep -q .; then
  echo "refusing: change outside preview/neonbay" >&2; exit 1
fi
git -C "$GHP_DIR" commit -m "Update /preview/neonbay from $SHA (device gate passed)"
git -C "$GHP_DIR" push origin gh-pages
