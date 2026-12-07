#!/usr/bin/env bash
# macOS / Linux helper
set -euo pipefail
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is required. Install from https://nodejs.org then retry."
  exit 1
fi
if [[ ! -d node_modules ]]; then
  echo "Installing dependencies..."
  npm install
fi
exec node rebuild.mjs "$@"
