# Play Store + App Store review analysis

## HDFC Bank App: Banking & Cards (1★ + 2★, last 200 days)

Public **1-star and 2-star reviews with comments** for:

- **Android:** [`com.hdfcbank.android.now`](https://play.google.com/store/apps/details?id=com.hdfcbank.android.now&hl=en_IN&gl=IN)
- **iOS:** [HDFC Bank App: Banking & Cards](https://apps.apple.com/in/app/hdfc-bank-app-banking-cards/id6504402552) (`6504402552` / `com.hdfcbank.ios.now`)

### Open first

- **`hdfc-reviews/dashboard.html`** — interactive dashboard + **iOS + Console** section + fix playbook
- **`hdfc-reviews/FIX-PLAN.md`** — backlog summary
- **`hdfc-reviews/low-star.csv`** — Android comments
- **`hdfc-reviews/ios-low-star.csv`** — iOS comments (public API)

### Rebuild

```bash
cd hdfc-reviews
npm install
node fetch-reviews.mjs                                    # Android, last 200 days, 1★+2★
node fetch-ios-reviews.mjs                                # iOS parity (public API ≤~500)
node fetch-play-console.mjs                               # optional; needs GOOGLE_PLAY_SERVICE_ACCOUNT_JSON
node categorize.mjs
node enrich-platforms.mjs                                 # cross-platform.json (replies/versions/iOS themes)
node build-dashboard-data.mjs && node generate-dashboard-html.mjs
```

### Play Console (fuller export)

Public Play already includes **developer replies** and **app version**. Device model / Android OS need Console credentials — see **`hdfc-reviews/PLAY-CONSOLE.md`**.

### Key artifacts

| File | Description |
|------|-------------|
| `dashboard.html` | Full intelligence + iOS/Console + fix playbook UI |
| `low-star.json` / `low-star-200d.json` | Android raw reviews |
| `ios-low-star.json` / `ios-low-star-200d.json` | iOS raw reviews |
| `cross-platform.json` | Parity summary (themes, replies, Console status) |
| `PLAY-CONSOLE.md` | How to bind Console for device/OS export |
| `FIX-PLAN.md` | Prioritized fix backlog |
