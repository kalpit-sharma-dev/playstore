# Play Store + App Store review analysis

## HDFC Bank App: Banking & Cards (1★ + 2★, last 200 days)

Public **1-star and 2-star reviews with comments** for:

- **Android:** [`com.hdfcbank.android.now`](https://play.google.com/store/apps/details?id=com.hdfcbank.android.now&hl=en_IN&gl=IN)
- **iOS:** [HDFC Bank App: Banking & Cards](https://apps.apple.com/in/app/hdfc-bank-app-banking-cards/id6504402552) (`6504402552` / `com.hdfcbank.ios.now`)

### Open first

- **`hdfc-reviews/dashboard.html`** — interactive dashboard (Android / iOS / Compare / Versions / Fix playbook)
- **`hdfc-reviews/FIX-PLAN.md`** — backlog summary
- **`hdfc-reviews/low-star.csv`** — Android comments
- **`hdfc-reviews/ios-low-star.csv`** — iOS comments (public API)
- **`hdfc-reviews/GO-HOST.md`** — single Go binary host (embedded seed, works offline)

---

## Go host (recommended for shared URL / Kubernetes)

One binary serves the same UI. Review JSON is **embedded at build time** (no PVC / mkdir / runtime internet). Rebuild the image to refresh data.

```bash
cd hdfc-reviews
./scripts/sync-seed.sh
go build -o bin/service ./cmd/hdfc-reviews
export ADMIN_TOKEN=change-me ADDR=:8080 BASE_PATH=/digital-banking-telemetry FETCH_ON_START=false
./bin/service
# open http://localhost:8080/digital-banking-telemetry/
```

Docker / K8s examples: `hdfc-reviews/Dockerfile`, `hdfc-reviews/deploy/k8s.yaml`. Full notes: **`hdfc-reviews/GO-HOST.md`**.

---

## Run everything (Windows + Mac)

Requires [Node.js](https://nodejs.org) 18+.

```bash
cd hdfc-reviews
npm install
npm run rebuild
```

Then open **`hdfc-reviews/dashboard.html`** in a browser.

### One-shot helpers

| Platform | Command |
|----------|---------|
| **Any (recommended)** | `cd hdfc-reviews && npm run rebuild` |
| **Mac / Linux** | `cd hdfc-reviews && ./rebuild.sh` |
| **Windows (CMD / double-click)** | `hdfc-reviews\rebuild.cmd` |
| **Windows PowerShell** | `cd hdfc-reviews; .\rebuild.cmd` |

### Useful flags / scripts

```bash
cd hdfc-reviews

# Full refresh: fetch Android + iOS, categorize, build dashboard
npm run rebuild

# Rebuild dashboard from existing JSON only (no network fetch)
npm run rebuild:skip-fetch

# Full rebuild and try to open dashboard.html
npm run rebuild:open
# or:
node rebuild.mjs --open

# Also attempt Play Console device/OS export (needs secret)
node rebuild.mjs --with-console

# Fetch only / dashboard only
npm run fetch
npm run dashboard
```

`rebuild.mjs` is the single cross-platform entrypoint used by all of the above.

---

## Manual step-by-step (same pipeline)

```bash
cd hdfc-reviews
npm install
node fetch-reviews.mjs                 # Android, last 200 days, 1★+2★
node fetch-ios-reviews.mjs             # iOS parity (public API ≤~500)
node fetch-play-console.mjs            # optional; needs GOOGLE_PLAY_SERVICE_ACCOUNT_JSON
node categorize.mjs
node enrich-platforms.mjs
node build-dashboard-data.mjs
node generate-dashboard-html.mjs
```

### Play Console (device model / OS)

Public Play already includes **developer replies** and **app version**. Device model / Android OS need Console credentials — see **`hdfc-reviews/PLAY-CONSOLE.md`**.

### Key artifacts

| File | Description |
|------|-------------|
| `dashboard.html` | Full intelligence + platforms + fix playbook UI |
| `cmd/hdfc-reviews` | Go single-binary host (API + daily fetch + durable store) |
| `GO-HOST.md` | Env vars, import/refresh API, ephemeral K8s notes |
| `deploy/k8s.yaml` | Example Deployment + Secret (no volumes) |
| `rebuild.mjs` | Cross-platform rebuild script (Windows + Mac) |
| `rebuild.cmd` / `rebuild.sh` | Thin wrappers for Windows / Mac |
| `low-star.json` / `low-star-200d.json` | Android raw reviews |
| `ios-low-star.json` / `ios-low-star-200d.json` | iOS raw reviews |
| `cross-platform.json` | Parity summary (themes, replies, Console status) |
| `PLAY-CONSOLE.md` | How to bind Console for device/OS export |
| `FIX-PLAN.md` | Prioritized fix backlog |
