#!/usr/bin/env bash
# Copy latest scraped JSON into the embed package, then rebuild.
# Run on a machine WITH internet before Jenkins/Docker build.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "Syncing seed JSON into internal/seeddata/ ..."
cp -f low-star.json internal/seeddata/android.json
cp -f ios-low-star.json internal/seeddata/ios.json
ls -lh internal/seeddata/android.json internal/seeddata/ios.json

echo "Done. Commit seeddata + rebuild:"
echo "  go build -o bin/service ./cmd/hdfc-reviews"
