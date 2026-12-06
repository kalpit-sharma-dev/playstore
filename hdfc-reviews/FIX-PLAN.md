# HDFC Bank App — 1★ + 2★ Play Store issues (last 200 days)

**App:** [HDFC Bank App: Banking & Cards](https://play.google.com/store/apps/details?id=com.hdfcbank.android.now&hl=en_IN&gl=IN) (`com.hdfcbank.android.now`)  
**Window:** last **200 days** (Asia/Calcutta)  
**Dataset:** public low-star reviews with comments — see `low-star.json` / `dashboard.html` for live counts  

> Note: Play’s public API returns the reviews it exposes for scraping/display — not a private full dump of every rating.

## Open first

1. **`dashboard.html`** — full intelligence UI + fix playbook  
2. **`low-star.csv`** — every 1★ + 2★ comment  
3. This file — backlog summary  

```bash
cd hdfc-reviews
npm install
node fetch-reviews.mjs          # DAYS=200
node categorize.mjs
node build-dashboard-data.mjs && node generate-dashboard-html.mjs
```

## What to fix (priority)

### P0
- Slow open / false network / loading hangs  
- Login / MPIN / biometric / auth loops  
- Crash / won’t open / reinstall folklore  

### P1
- Post-update regressions  
- Card PIN / rewards CTA / bill-pay  
- UPI pending vs failed clarity  

### P2
- UX lag simplification  
- Support ticket status + outage banners  

Each item in the dashboard **Fix playbook** includes: root causes, verification steps, owner actions, done-when criteria, telemetry names, and customer evidence quotes.
