#!/usr/bin/env bash
# Copy latest scraped JSON into the embed package, then rebuild.
# Run on a machine WITH internet before Jenkins/Docker build.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "Syncing seed JSON into internal/seeddata/ ..."
# Prefer all-ratings scrapes; fall back to legacy low-star filenames.
if [[ -f all-ratings.json ]]; then
  cp -f all-ratings.json internal/seeddata/android.json
elif [[ -f low-star.json ]]; then
  cp -f low-star.json internal/seeddata/android.json
else
  echo "Missing all-ratings.json / low-star.json" >&2
  exit 1
fi
if [[ -f ios-all-ratings.json ]]; then
  cp -f ios-all-ratings.json internal/seeddata/ios.json
elif [[ -f ios-low-star.json ]]; then
  cp -f ios-low-star.json internal/seeddata/ios.json
else
  echo "Missing ios-all-ratings.json / ios-low-star.json" >&2
  exit 1
fi
ls -lh internal/seeddata/android.json internal/seeddata/ios.json

echo "Done. Commit seeddata + rebuild:"
echo "  go build -o bin/service ./cmd/hdfc-reviews"
