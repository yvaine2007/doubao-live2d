#!/usr/bin/env bash
# doubao-live2d one-shot dependency installer (macOS / Linux).
# Usage: bash scripts/install-deps.sh
set -e
SCRIPTS="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPTS"

echo "== npm install (sharp + playwright) =="
npm install

echo "== npx playwright install chromium (QA screenshots + demo video) =="
npx playwright install chromium

echo ""
echo "== env check =="
node check-env.mjs || true

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo ""
  echo "[NOTE] ffmpeg not found. Only needed for demo-video / BGM export."
  echo "       install: macOS 'brew install ffmpeg'  Debian/Ubuntu 'sudo apt install ffmpeg'"
fi