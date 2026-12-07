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
| `rebuild.mjs` | Cross-platform rebuild script (Windows + Mac) |
| `rebuild.cmd` / `rebuild.sh` | Thin wrappers for Windows / Mac |
| `low-star.json` / `low-star-200d.json` | Android raw reviews |
| `ios-low-star.json` / `ios-low-star-200d.json` | iOS raw reviews |
| `cross-platform.json` | Parity summary (themes, replies, Console status) |
| `PLAY-CONSOLE.md` | How to bind Console for device/OS export |
| `FIX-PLAN.md` | Prioritized fix backlog |
